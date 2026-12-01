import { BOARD_SPACES, COLOR_GROUPS, PROPERTY_COST } from './monopoly-engine.js';

function scorePropertyForPlayer(game, player, spaceIndex) {
  const space = BOARD_SPACES[spaceIndex];
  if (!space || space.type !== 'property') return 0;
  const groupInfo = COLOR_GROUPS[space.group];
  const ownedInGroup = BOARD_SPACES.filter(
    (s) => s.group === space.group && game.owners[s.index] === player.id
  ).length;

  // Higher value if it completes or advances a set
  let score = groupInfo.deedValue;
  if (ownedInGroup + 1 >= groupInfo.size) {
    score += groupInfo.deedValue * 1.8;
  } else if (ownedInGroup > 0) {
    score += 700;
  }

  // Community chest synergy
  for (const cc of player.communityChest) {
    if (cc.rule === 'set_any' && cc.groups.includes(space.group)) score += 900;
    if (cc.rule === 'group_min' && cc.group === space.group) score += 700;
    if (cc.rule === 'total_deeds') score += 300;
  }
  return score;
}

export function decideAIBuy(game, playerId) {
  const p = game.getPlayer(playerId);
  if (!p || p.pendingBuySpace === null) return false;
  if (p.cash < PROPERTY_COST) return false;
  // In Speed Monopoly, buying at M1,000 is almost always +EV since deed values are >= M1,200
  return true;
}

export function evaluateTradeForAI(game, aiId, offer) {
  const ai = game.getPlayer(aiId);
  if (!ai) return false;

  const giveSpaces = offer.takeSpaces || []; // spaces AI gives up
  const receiveSpaces = offer.giveSpaces || []; // spaces AI receives
  const giveCash = offer.takeCash || 0;
  const receiveCash = offer.giveCash || 0;

  if (ai.cash < giveCash) return false;

  // Never break an already complete set unless receiving a better complete set
  const currentComplete = game.getCompleteSets(aiId);
  for (const idx of giveSpaces) {
    const grp = BOARD_SPACES[idx]?.group;
    if (grp && currentComplete.includes(grp)) {
      return false;
    }
  }

  let gainValue = receiveCash;
  for (const idx of receiveSpaces) {
    gainValue += scorePropertyForPlayer(game, ai, idx);
  }

  let lossValue = giveCash;
  for (const idx of giveSpaces) {
    lossValue += scorePropertyForPlayer(game, ai, idx);
  }

  return gainValue >= lossValue * 0.95;
}

export function findAITradeProposal(game, aiId, targetId = 0) {
  const ai = game.getPlayer(aiId);
  const target = game.getPlayer(targetId);
  if (!ai || !target) return null;

  const aiSpaces = game.getOwnedSpaces(aiId);
  const targetSpaces = game.getOwnedSpaces(targetId);
  if (aiSpaces.length === 0 || targetSpaces.length === 0) return null;

  const aiComplete = game.getCompleteSets(aiId);
  const targetComplete = game.getCompleteSets(targetId);

  // Look for a 1-for-1 swap where AI gets closer to a set and doesn't break its own complete set
  let best = null;
  let bestGain = 150;

  for (const want of targetSpaces) {
    if (targetComplete.includes(want.group)) continue;
    const wantScore = scorePropertyForPlayer(game, ai, want.index);

    for (const give of aiSpaces) {
      if (aiComplete.includes(give.group)) continue;
      if (give.group === want.group) continue;
      const giveScore = scorePropertyForPlayer(game, ai, give.index);
      const net = wantScore - giveScore;
      if (net > bestGain) {
        bestGain = net;
        best = {
          fromId: aiId,
          toId: targetId,
          giveSpaces: [give.index],
          takeSpaces: [want.index],
          giveCash: 0,
          takeCash: 0,
        };
      }
    }
  }

  return best;
}

export function runAITradingAction(game, aiId) {
  const ai = game.getPlayer(aiId);
  if (!ai || game.stage !== 'trading') return false;

  // Use keepable Chance cards if helpful
  for (let i = 0; i < ai.chanceHand.length; i++) {
    const card = ai.chanceHand[i];
    if (card.effect === 'bank_cash') {
      game.useChanceCard(aiId, i);
      return true;
    }
    if (card.effect === 'claim_unowned') {
      const unowned = BOARD_SPACES.filter(
        (s) => s.type === 'property' && game.owners[s.index] === undefined
      );
      if (unowned.length > 0) {
        unowned.sort(
          (a, b) => scorePropertyForPlayer(game, ai, b.index) - scorePropertyForPlayer(game, ai, a.index)
        );
        game.useChanceCard(aiId, i, { spaceIndex: unowned[0].index });
        return true;
      }
    }
    if (card.effect === 'buy_from_opponent' && ai.cash >= (card.cost || 1000)) {
      const oppSpaces = BOARD_SPACES.filter(
        (s) => s.type === 'property' && game.owners[s.index] !== undefined && game.owners[s.index] !== aiId
      );
      if (oppSpaces.length > 0) {
        oppSpaces.sort(
          (a, b) => scorePropertyForPlayer(game, ai, b.index) - scorePropertyForPlayer(game, ai, a.index)
        );
        game.useChanceCard(aiId, i, { takeSpaceIndex: oppSpaces[0].index });
        return true;
      }
    }
  }

  // AI-to-AI trades occasionally
  const otherAIs = game.players.filter((p) => p.id !== aiId && p.isAI);
  for (const opp of otherAIs) {
    const proposal = findAITradeProposal(game, aiId, opp.id);
    if (proposal && evaluateTradeForAI(game, opp.id, {
      giveSpaces: proposal.giveSpaces,
      takeSpaces: proposal.takeSpaces,
      giveCash: 0,
      takeCash: 0,
    })) {
      game.executeTrade(aiId, opp.id, proposal);
      return true;
    }
  }

  return false;
}
