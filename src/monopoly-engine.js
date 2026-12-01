export const STARTING_CASH = 5000;
export const PROPERTY_COST = 1000;
export const GO_BONUS = 1000;
export const TOTAL_ROUNDS = 4;

export const BUYING_DURATIONS = [25, 22, 18, 15];
export const TRADING_DURATIONS = [20, 24, 28, 32];

export const COLOR_GROUPS = {
  brown: { name: 'Brown', color: '#8b4513', size: 2, deedValue: 1200 },
  lightblue: { name: 'Light Blue', color: '#38bdf8', size: 3, deedValue: 1300 },
  pink: { name: 'Pink', color: '#ec4899', size: 3, deedValue: 1400 },
  orange: { name: 'Orange', color: '#f97316', size: 3, deedValue: 1500 },
  red: { name: 'Red', color: '#ef4444', size: 3, deedValue: 1600 },
  yellow: { name: 'Yellow', color: '#eab308', size: 3, deedValue: 1700 },
  green: { name: 'Green', color: '#22c55e', size: 3, deedValue: 1800 },
  darkblue: { name: 'Dark Blue', color: '#3b82f6', size: 2, deedValue: 2000 },
  railroad: { name: 'Railroad', color: '#94a3b8', size: 4, deedValue: 1400 },
  utility: { name: 'Utility', color: '#a855f7', size: 2, deedValue: 1500 },
};

export const BOARD_SPACES = [
  { index: 0, type: 'go', name: 'GO #1', short: 'GO' },
  { index: 1, type: 'property', group: 'brown', name: 'Mediterranean Ave', short: 'Med Ave' },
  { index: 2, type: 'property', group: 'brown', name: 'Baltic Ave', short: 'Baltic' },
  { index: 3, type: 'property', group: 'railroad', name: 'Reading Railroad', short: 'Reading RR' },
  { index: 4, type: 'property', group: 'lightblue', name: 'Oriental Ave', short: 'Oriental' },
  { index: 5, type: 'property', group: 'lightblue', name: 'Vermont Ave', short: 'Vermont' },
  { index: 6, type: 'property', group: 'lightblue', name: 'Connecticut Ave', short: 'Connect.' },
  { index: 7, type: 'property', group: 'utility', name: 'Electric Company', short: 'Electric' },

  { index: 8, type: 'jail', name: 'Jail (Unlocked)', short: 'JAIL' },
  { index: 9, type: 'property', group: 'pink', name: 'St. Charles Place', short: 'St. Charles' },
  { index: 10, type: 'property', group: 'pink', name: 'States Ave', short: 'States' },
  { index: 11, type: 'property', group: 'pink', name: 'Virginia Ave', short: 'Virginia' },
  { index: 12, type: 'property', group: 'railroad', name: 'Pennsylvania RR', short: 'Penn RR' },
  { index: 13, type: 'property', group: 'orange', name: 'St. James Place', short: 'St. James' },
  { index: 14, type: 'property', group: 'orange', name: 'Tennessee Ave', short: 'Tennessee' },
  { index: 15, type: 'property', group: 'orange', name: 'New York Ave', short: 'New York' },

  { index: 16, type: 'go', name: 'GO #2', short: 'GO #2' },
  { index: 17, type: 'property', group: 'red', name: 'Kentucky Ave', short: 'Kentucky' },
  { index: 18, type: 'property', group: 'red', name: 'Indiana Ave', short: 'Indiana' },
  { index: 19, type: 'property', group: 'red', name: 'Illinois Ave', short: 'Illinois' },
  { index: 20, type: 'property', group: 'railroad', name: 'B. & O. Railroad', short: 'B&O RR' },
  { index: 21, type: 'property', group: 'yellow', name: 'Atlantic Ave', short: 'Atlantic' },
  { index: 22, type: 'property', group: 'yellow', name: 'Ventnor Ave', short: 'Ventnor' },
  { index: 23, type: 'property', group: 'yellow', name: 'Marvin Gardens', short: 'Marvin' },

  { index: 24, type: 'gotojail', name: 'Go To Jail', short: 'TO JAIL' },
  { index: 25, type: 'property', group: 'green', name: 'Pacific Ave', short: 'Pacific' },
  { index: 26, type: 'property', group: 'green', name: 'North Carolina Ave', short: 'N. Carolina' },
  { index: 27, type: 'property', group: 'green', name: 'Pennsylvania Ave', short: 'Penn Ave' },
  { index: 28, type: 'property', group: 'railroad', name: 'Short Line', short: 'Short Line' },
  { index: 29, type: 'property', group: 'utility', name: 'Water Works', short: 'Water' },
  { index: 30, type: 'property', group: 'darkblue', name: 'Park Place', short: 'Park Pl' },
  { index: 31, type: 'property', group: 'darkblue', name: 'Boardwalk', short: 'Boardwalk' },
];

export const COMMUNITY_CHEST_DECK = [
  { id: 'cc-brown-blue', title: 'Boutique Portfolio', desc: '+M2,500 if you own a Brown or Dark Blue set', bonus: 2500, rule: 'set_any', groups: ['brown', 'darkblue'] },
  { id: 'cc-railroads', title: 'Rail Baron', desc: '+M2,000 if you own 2 or more Railroads', bonus: 2000, rule: 'group_min', group: 'railroad', min: 2 },
  { id: 'cc-utilities', title: 'Power & Water', desc: '+M2,000 if you own both Utilities', bonus: 2000, rule: 'set_any', groups: ['utility'] },
  { id: 'cc-warm', title: 'Midtown Mogul', desc: '+M2,500 if you own an Orange or Red set', bonus: 2500, rule: 'set_any', groups: ['orange', 'red'] },
  { id: 'cc-cool', title: 'Uptown Tycoon', desc: '+M2,500 if you own a Light Blue or Green set', bonus: 2500, rule: 'set_any', groups: ['lightblue', 'green'] },
  { id: 'cc-yellow-pink', title: 'Boardwalk & Vine', desc: '+M2,500 if you own a Pink or Yellow set', bonus: 2500, rule: 'set_any', groups: ['pink', 'yellow'] },
  { id: 'cc-six-deeds', title: 'Landlord', desc: '+M1,500 if you own at least 6 properties', bonus: 1500, rule: 'total_deeds', min: 6 },
  { id: 'cc-eight-deeds', title: 'Real Estate Empire', desc: '+M2,500 if you own at least 8 properties', bonus: 2500, rule: 'total_deeds', min: 8 },
  { id: 'cc-cash-hoard', title: 'Liquid Assets', desc: '+M1,500 if you finish with at least M4,000 cash', bonus: 1500, rule: 'min_cash', min: 4000 },
  { id: 'cc-two-sets', title: 'Double Monopoly', desc: '+M3,000 if you own 2 or more complete sets', bonus: 3000, rule: 'min_sets', min: 2 },
  { id: 'cc-diverse', title: 'Diversified', desc: '+M1,500 if you own properties in 4+ different groups', bonus: 1500, rule: 'min_groups', min: 4 },
  { id: 'cc-one-set', title: 'First Monopoly', desc: '+M1,500 if you own at least 1 complete set', bonus: 1500, rule: 'min_sets', min: 1 },
];

export const CHANCE_DECK = [
  { id: 'ch-dividend', title: 'Bank Dividend', desc: 'Collect M1,000 from the Bank immediately.', timing: 'immediate', effect: 'bank_cash', amount: 1000 },
  { id: 'ch-tax-refund', title: 'Tax Refund', desc: 'Collect M1,000 from the Bank immediately.', timing: 'immediate', effect: 'bank_cash', amount: 1000 },
  { id: 'ch-windfall', title: 'Market Windfall', desc: 'Collect M1,500 from the Bank immediately.', timing: 'immediate', effect: 'bank_cash', amount: 1500 },
  { id: 'ch-steal-rich', title: 'Hostile Takeover', desc: 'Take M1,000 from the richest opponent immediately.', timing: 'immediate', effect: 'steal_cash', amount: 1000 },
  { id: 'ch-fee-all', title: 'Brokerage Fee', desc: 'Collect M500 from every opponent immediately.', timing: 'immediate', effect: 'collect_each', amount: 500 },
  { id: 'ch-claim-free-1', title: 'Eminent Domain', desc: 'Claim any 1 unowned property for free (keep or use now).', timing: 'keep', effect: 'claim_unowned' },
  { id: 'ch-claim-free-2', title: 'Foreclosure Auction', desc: 'Claim any 1 unowned property for free (keep or use now).', timing: 'keep', effect: 'claim_unowned' },
  { id: 'ch-forced-swap-1', title: 'Forced Swap', desc: 'Swap 1 of your properties with any opponent’s property.', timing: 'keep', effect: 'forced_swap' },
  { id: 'ch-forced-swap-2', title: 'Executive Trade', desc: 'Swap 1 of your properties with any opponent’s property.', timing: 'keep', effect: 'forced_swap' },
  { id: 'ch-snatch-1', title: 'Acquire Deed', desc: 'Buy 1 property from any opponent for M1,000.', timing: 'keep', effect: 'buy_from_opponent', cost: 1000 },
  { id: 'ch-bonus-cash', title: 'Speed Bonus', desc: 'Cash in during any Trading Stage for +M1,500.', timing: 'keep', effect: 'bank_cash', amount: 1500 },
  { id: 'ch-set-boost', title: 'Golden Title', desc: 'Cash in during any Trading Stage for +M2,000.', timing: 'keep', effect: 'bank_cash', amount: 2000 },
  { id: 'ch-dividend-2', title: 'IPO Payout', desc: 'Collect M1,000 from the Bank immediately.', timing: 'immediate', effect: 'bank_cash', amount: 1000 },
  { id: 'ch-steal-2', title: 'Rent Rebate', desc: 'Take M1,000 from the richest opponent immediately.', timing: 'immediate', effect: 'steal_cash', amount: 1000 },
  { id: 'ch-claim-free-3', title: 'City Grant', desc: 'Claim any 1 unowned property for free.', timing: 'keep', effect: 'claim_unowned' },
  { id: 'ch-fee-all-2', title: 'Consulting Fee', desc: 'Collect M500 from every opponent immediately.', timing: 'immediate', effect: 'collect_each', amount: 500 },
];

function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getGroupSpaceIndices(group) {
  return BOARD_SPACES.filter((s) => s.group === group).map((s) => s.index);
}

export function evaluateCommunityChest(card, player, owners) {
  const owned = BOARD_SPACES.filter((s) => s.type === 'property' && owners[s.index] === player.id);
  const groupCounts = {};
  for (const s of owned) {
    groupCounts[s.group] = (groupCounts[s.group] || 0) + 1;
  }
  const completeSets = Object.keys(COLOR_GROUPS).filter(
    (g) => (groupCounts[g] || 0) >= COLOR_GROUPS[g].size
  );

  switch (card.rule) {
    case 'set_any':
      return card.groups.some((g) => completeSets.includes(g)) ? card.bonus : 0;
    case 'group_min':
      return (groupCounts[card.group] || 0) >= card.min ? card.bonus : 0;
    case 'total_deeds':
      return owned.length >= card.min ? card.bonus : 0;
    case 'min_cash':
      return player.cash >= card.min ? card.bonus : 0;
    case 'min_sets':
      return completeSets.length >= card.min ? card.bonus : 0;
    case 'min_groups':
      return Object.keys(groupCounts).length >= card.min ? card.bonus : 0;
    default:
      return 0;
  }
}

export class MonopolySpeedGame {
  constructor(options = {}) {
    this.rng = options.rng || Math.random;
    this.playerCount = Math.min(4, Math.max(2, options.playerCount || 4));
    this.reset(options);
  }

  reset(options = {}) {
    const startGo = options.startGo === 16 ? 16 : 0;
    const names = ['You', 'Bot Alice', 'Bot Bob', 'Bot Clara'];
    const tokenShapes = ['hat', 'car', 'gem', 'crown'];
    const ccDeck = shuffle(COMMUNITY_CHEST_DECK, this.rng);
    const chDeck = shuffle(CHANCE_DECK, this.rng);

    this.players = Array.from({ length: this.playerCount }, (_, idx) => ({
      id: idx,
      name: names[idx],
      isAI: idx !== 0,
      shape: tokenShapes[idx],
      position: idx === 0 ? startGo : (idx % 2 === 0 ? 0 : 16),
      cash: STARTING_CASH,
      lastRoll: null,
      pendingBuySpace: null,
      communityChest: ccDeck.slice(idx * 3, idx * 3 + 3),
      chanceFaceDown: chDeck.slice(idx * 4, idx * 4 + 4),
      chanceHand: [],
    }));

    this.owners = {}; // spaceIndex -> playerId
    this.round = 1; // 1..4
    this.stage = 'buying'; // 'buying' | 'trading' | 'finished'
    this.timeLeft = BUYING_DURATIONS[0];
    this.paused = false;
    this.log = ['Round 1 Buying Stage started! Roll & buy properties fast.'];
    this.pendingTradeOffer = null; // AI -> human offer during trading
  }

  getPlayer(id) {
    return this.players.find((p) => p.id === id) || null;
  }

  addLog(msg) {
    this.log.unshift(msg);
    if (this.log.length > 40) this.log.length = 40;
  }

  getOwnedSpaces(playerId) {
    return BOARD_SPACES.filter((s) => s.type === 'property' && this.owners[s.index] === playerId);
  }

  getCompleteSets(playerId) {
    const owned = this.getOwnedSpaces(playerId);
    const counts = {};
    for (const s of owned) counts[s.group] = (counts[s.group] || 0) + 1;
    return Object.keys(COLOR_GROUPS).filter((g) => (counts[g] || 0) >= COLOR_GROUPS[g].size);
  }

  rollAndMove(playerId, forcedRoll = null) {
    if (this.stage !== 'buying' || this.paused) {
      return { ok: false, reason: 'not-buying' };
    }
    const p = this.getPlayer(playerId);
    if (!p) return { ok: false, reason: 'invalid-player' };
    if (p.pendingBuySpace !== null) {
      return { ok: false, reason: 'pending-buy' };
    }

    const roll = forcedRoll !== null ? forcedRoll : Math.floor(this.rng() * 6) + 1;
    p.lastRoll = roll;

    const from = p.position;
    let passedGoCount = 0;
    for (let step = 1; step <= roll; step++) {
      const idx = (from + step) % BOARD_SPACES.length;
      if (idx === 0 || idx === 16) {
        passedGoCount++;
      }
    }

    const landed = (from + roll) % BOARD_SPACES.length;
    p.position = landed;

    if (passedGoCount > 0) {
      const bonus = passedGoCount * GO_BONUS;
      p.cash += bonus;
      this.addLog(`${p.name} passed/landed on GO (+M${bonus.toLocaleString()}).`);
    }

    const space = BOARD_SPACES[landed];
    let event = 'moved';

    if (space.type === 'gotojail') {
      p.position = 8;
      event = 'gotojail';
      this.addLog(`${p.name} landed on Go To Jail and zoomed to Jail (unlocked).`);
    } else if (space.type === 'property') {
      const owner = this.owners[landed];
      if (owner === undefined) {
        if (p.cash >= PROPERTY_COST) {
          p.pendingBuySpace = landed;
          event = 'can_buy';
        } else {
          event = 'no_funds';
        }
      } else {
        event = 'owned';
      }
    }

    return {
      ok: true,
      playerId,
      roll,
      from,
      to: p.position,
      passedGoCount,
      space,
      event,
    };
  }

  buyCurrentProperty(playerId) {
    if (this.stage !== 'buying') return { ok: false, reason: 'not-buying' };
    const p = this.getPlayer(playerId);
    if (!p || p.pendingBuySpace === null) return { ok: false, reason: 'nothing-to-buy' };

    const spaceIdx = p.pendingBuySpace;
    if (this.owners[spaceIdx] !== undefined) {
      p.pendingBuySpace = null;
      return { ok: false, reason: 'already-owned' };
    }
    if (p.cash < PROPERTY_COST) {
      p.pendingBuySpace = null;
      return { ok: false, reason: 'insufficient-funds' };
    }

    p.cash -= PROPERTY_COST;
    this.owners[spaceIdx] = playerId;
    p.pendingBuySpace = null;
    const space = BOARD_SPACES[spaceIdx];
    this.addLog(`${p.name} bought ${space.name} for M${PROPERTY_COST.toLocaleString()}.`);
    return { ok: true, spaceIndex: spaceIdx, space };
  }

  skipCurrentProperty(playerId) {
    const p = this.getPlayer(playerId);
    if (!p || p.pendingBuySpace === null) return { ok: false };
    p.pendingBuySpace = null;
    return { ok: true };
  }

  tick(dtSeconds) {
    if (this.paused || this.stage === 'finished') return { changed: false };
    this.timeLeft = Math.max(0, this.timeLeft - dtSeconds);
    if (this.timeLeft <= 0) {
      return this.advanceStage();
    }
    return { changed: false };
  }

  advanceStage() {
    if (this.stage === 'finished') return { changed: false, stage: 'finished' };

    if (this.stage === 'buying') {
      for (const p of this.players) p.pendingBuySpace = null;
      this.stage = 'trading';
      this.timeLeft = TRADING_DURATIONS[this.round - 1];
      this.pendingTradeOffer = null;
      this.addLog(`Round ${this.round} Trading Stage! Flipping Chance cards…`);
      const flipped = this._flipChanceCardsForAll();
      return { changed: true, stage: 'trading', round: this.round, flipped };
    }

    // Trading -> next round's Buying, or Finished after Round 4
    this.pendingTradeOffer = null;
    if (this.round >= TOTAL_ROUNDS) {
      this.stage = 'finished';
      this.timeLeft = 0;
      this.addLog('Round 4 Trading ended! Counting final scores…');
      return { changed: true, stage: 'finished', round: this.round };
    }

    this.round += 1;
    this.stage = 'buying';
    this.timeLeft = BUYING_DURATIONS[this.round - 1];
    this.addLog(`Round ${this.round} Buying Stage started!`);
    return { changed: true, stage: 'buying', round: this.round };
  }

  _flipChanceCardsForAll() {
    const flipped = [];
    for (const p of this.players) {
      const card = p.chanceFaceDown.shift();
      if (!card) continue;
      if (card.timing === 'immediate') {
        this._applyChanceEffect(p, card);
        flipped.push({ playerId: p.id, card, kept: false });
      } else {
        p.chanceHand.push(card);
        this.addLog(`${p.name} drew a keepable Chance card.`);
        flipped.push({ playerId: p.id, card, kept: true });
      }
    }
    return flipped;
  }

  _applyChanceEffect(player, card, params = {}) {
    switch (card.effect) {
      case 'bank_cash': {
        player.cash += card.amount;
        this.addLog(`${player.name} used ${card.title}: +M${card.amount.toLocaleString()} from Bank.`);
        return { ok: true };
      }
      case 'steal_cash': {
        const opponents = this.players.filter((o) => o.id !== player.id);
        opponents.sort((a, b) => b.cash - a.cash);
        const target = opponents[0];
        if (!target) return { ok: false };
        const stolen = Math.min(card.amount, target.cash);
        target.cash -= stolen;
        player.cash += stolen;
        this.addLog(`${player.name} used ${card.title}: took M${stolen.toLocaleString()} from ${target.name}.`);
        return { ok: true };
      }
      case 'collect_each': {
        let total = 0;
        for (const o of this.players) {
          if (o.id === player.id) continue;
          const paid = Math.min(card.amount, o.cash);
          o.cash -= paid;
          total += paid;
        }
        player.cash += total;
        this.addLog(`${player.name} used ${card.title}: collected M${total.toLocaleString()} total.`);
        return { ok: true };
      }
      case 'claim_unowned': {
        const idx = params.spaceIndex;
        if (idx === undefined || BOARD_SPACES[idx]?.type !== 'property' || this.owners[idx] !== undefined) {
          return { ok: false, reason: 'invalid-space' };
        }
        this.owners[idx] = player.id;
        this.addLog(`${player.name} used ${card.title}: claimed ${BOARD_SPACES[idx].name}!`);
        return { ok: true };
      }
      case 'forced_swap': {
        const giveIdx = params.giveSpaceIndex;
        const takeIdx = params.takeSpaceIndex;
        if (this.owners[giveIdx] !== player.id) return { ok: false, reason: 'not-owner' };
        const otherId = this.owners[takeIdx];
        if (otherId === undefined || otherId === player.id) return { ok: false, reason: 'invalid-target' };
        this.owners[giveIdx] = otherId;
        this.owners[takeIdx] = player.id;
        this.addLog(`${player.name} used ${card.title}: swapped ${BOARD_SPACES[giveIdx].short} for ${BOARD_SPACES[takeIdx].short}.`);
        return { ok: true };
      }
      case 'buy_from_opponent': {
        const takeIdx = params.takeSpaceIndex;
        const otherId = this.owners[takeIdx];
        const cost = card.cost || 1000;
        if (otherId === undefined || otherId === player.id) return { ok: false, reason: 'invalid-target' };
        if (player.cash < cost) return { ok: false, reason: 'insufficient-funds' };
        player.cash -= cost;
        this.getPlayer(otherId).cash += cost;
        this.owners[takeIdx] = player.id;
        this.addLog(`${player.name} used ${card.title}: bought ${BOARD_SPACES[takeIdx].short} for M${cost.toLocaleString()}.`);
        return { ok: true };
      }
      default:
        return { ok: false };
    }
  }

  useChanceCard(playerId, handIndex, params = {}) {
    if (this.stage !== 'trading') return { ok: false, reason: 'not-trading' };
    const p = this.getPlayer(playerId);
    if (!p || handIndex < 0 || handIndex >= p.chanceHand.length) return { ok: false, reason: 'invalid-card' };
    const card = p.chanceHand[handIndex];
    const res = this._applyChanceEffect(p, card, params);
    if (res.ok) {
      p.chanceHand.splice(handIndex, 1);
    }
    return res;
  }

  executeTrade(fromId, toId, offer = {}) {
    if (this.stage !== 'trading') return { ok: false, reason: 'not-trading' };
    if (fromId === toId) return { ok: false, reason: 'same-player' };
    const from = this.getPlayer(fromId);
    const to = this.getPlayer(toId);
    if (!from || !to) return { ok: false, reason: 'invalid-player' };

    const giveSpaces = offer.giveSpaces || [];
    const takeSpaces = offer.takeSpaces || [];
    const giveCash = Math.max(0, offer.giveCash || 0);
    const takeCash = Math.max(0, offer.takeCash || 0);

    if (giveSpaces.length === 0 && takeSpaces.length === 0) {
      return { ok: false, reason: 'empty-trade' };
    }
    if (from.cash < giveCash || to.cash < takeCash) {
      return { ok: false, reason: 'insufficient-funds' };
    }
    for (const s of giveSpaces) {
      if (this.owners[s] !== fromId) return { ok: false, reason: 'not-owner-give' };
    }
    for (const s of takeSpaces) {
      if (this.owners[s] !== toId) return { ok: false, reason: 'not-owner-take' };
    }

    from.cash = from.cash - giveCash + takeCash;
    to.cash = to.cash - takeCash + giveCash;
    for (const s of giveSpaces) this.owners[s] = toId;
    for (const s of takeSpaces) this.owners[s] = fromId;

    const giveNames = giveSpaces.map((s) => BOARD_SPACES[s].short).concat(giveCash ? [`M${giveCash}`] : []);
    const takeNames = takeSpaces.map((s) => BOARD_SPACES[s].short).concat(takeCash ? [`M${takeCash}`] : []);
    this.addLog(`Trade: ${from.name} gave [${giveNames.join(', ')}] ↔ ${to.name} gave [${takeNames.join(', ')}].`);
    return { ok: true };
  }

  computeScores() {
    return this.players
      .map((p) => {
        const owned = this.getOwnedSpaces(p.id);
        const completeSets = this.getCompleteSets(p.id);
        let propertyValue = 0;
        for (const s of owned) {
          const base = COLOR_GROUPS[s.group].deedValue;
          const mult = completeSets.includes(s.group) ? 2 : 1;
          propertyValue += base * mult;
        }

        const ccDetails = p.communityChest.map((card) => ({
          id: card.id,
          title: card.title,
          desc: card.desc,
          earned: evaluateCommunityChest(card, p, this.owners),
        }));
        const ccBonus = ccDetails.reduce((acc, c) => acc + c.earned, 0);
        const total = p.cash + propertyValue + ccBonus;

        return {
          playerId: p.id,
          name: p.name,
          cash: p.cash,
          propertyCount: owned.length,
          completeSets,
          propertyValue,
          ccBonus,
          ccDetails,
          total,
        };
      })
      .sort((a, b) => b.total - a.total);
  }

  toJSON() {
    return {
      playerCount: this.playerCount,
      players: this.players,
      owners: this.owners,
      round: this.round,
      stage: this.stage,
      timeLeft: this.timeLeft,
      paused: this.paused,
      log: this.log,
    };
  }

  static fromJSON(data, options = {}) {
    const game = new MonopolySpeedGame({ ...options, playerCount: data.playerCount });
    game.players = data.players;
    game.owners = data.owners || {};
    game.round = data.round || 1;
    game.stage = data.stage || 'buying';
    game.timeLeft = typeof data.timeLeft === 'number' ? data.timeLeft : BUYING_DURATIONS[0];
    game.paused = Boolean(data.paused);
    game.log = Array.isArray(data.log) ? data.log : [];
    game.pendingTradeOffer = null;
    return game;
  }
}
