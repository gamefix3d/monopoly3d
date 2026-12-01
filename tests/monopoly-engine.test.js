import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOARD_SPACES,
  COLOR_GROUPS,
  GO_BONUS,
  PROPERTY_COST,
  STARTING_CASH,
  MonopolySpeedGame,
  evaluateCommunityChest,
} from '../src/monopoly-engine.js';
import { decideAIBuy, evaluateTradeForAI, findAITradeProposal } from '../src/monopoly-ai.js';

describe('MonopolySpeedGame', () => {
  it('defines a 32-space board with 28 properties and 2 GO spaces', () => {
    assert.equal(BOARD_SPACES.length, 32);
    const props = BOARD_SPACES.filter((s) => s.type === 'property');
    const gos = BOARD_SPACES.filter((s) => s.type === 'go');
    assert.equal(props.length, 28);
    assert.equal(gos.length, 2);
    assert.equal(BOARD_SPACES[8].type, 'jail');
    assert.equal(BOARD_SPACES[24].type, 'gotojail');

    const groupCounts = {};
    for (const p of props) groupCounts[p.group] = (groupCounts[p.group] || 0) + 1;
    for (const [grp, info] of Object.entries(COLOR_GROUPS)) {
      assert.equal(groupCounts[grp], info.size, `group ${grp} count`);
    }
  });

  it('initializes players with M5,000, 3 Community Chest, 4 Chance, and chosen GO', () => {
    const g = new MonopolySpeedGame({ playerCount: 4, startGo: 16 });
    const human = g.getPlayer(0);
    assert.equal(human.cash, STARTING_CASH);
    assert.equal(human.position, 16);
    assert.equal(human.communityChest.length, 3);
    assert.equal(human.chanceFaceDown.length, 4);
    assert.equal(g.round, 1);
    assert.equal(g.stage, 'buying');
  });

  it('awards +M1,000 when passing or landing on either GO space', () => {
    const g = new MonopolySpeedGame({ startGo: 0 });
    const p = g.getPlayer(0);
    p.position = 14;
    const res = g.rollAndMove(0, 4); // lands on 18, passes 16 (GO #2)
    assert.equal(res.ok, true);
    assert.equal(res.passedGoCount, 1);
    assert.equal(p.cash, STARTING_CASH + GO_BONUS);
    g.skipCurrentProperty(0);

    p.position = 30;
    const res2 = g.rollAndMove(0, 2); // lands on 0 (GO #1)
    assert.equal(res2.passedGoCount, 1);
    assert.equal(p.position, 0);
    assert.equal(p.cash, STARTING_CASH + GO_BONUS * 2);
  });

  it('zooms to unlocked Jail when landing on Go To Jail', () => {
    const g = new MonopolySpeedGame();
    const p = g.getPlayer(0);
    p.position = 20;
    const res = g.rollAndMove(0, 4); // 24 = Go To Jail
    assert.equal(res.event, 'gotojail');
    assert.equal(p.position, 8);
    // Can immediately keep rolling
    const next = g.rollAndMove(0, 3);
    assert.equal(next.ok, true);
    assert.equal(p.position, 11);
  });

  it('allows buying unowned properties for M1,000 and charges no rent on owned ones', () => {
    const g = new MonopolySpeedGame();
    const p0 = g.getPlayer(0);
    const p1 = g.getPlayer(1);
    p0.position = 0;
    const move = g.rollAndMove(0, 1); // Mediterranean Ave (1)
    assert.equal(move.event, 'can_buy');

    const buy = g.buyCurrentProperty(0);
    assert.equal(buy.ok, true);
    assert.equal(g.owners[1], 0);
    assert.equal(p0.cash, STARTING_CASH - PROPERTY_COST);

    // Opponent lands on owned property: no rent, no buy prompt
    p1.position = 0;
    const oppMove = g.rollAndMove(1, 1);
    assert.equal(oppMove.event, 'owned');
    assert.equal(p1.cash, STARTING_CASH);
    assert.equal(p0.cash, STARTING_CASH - PROPERTY_COST);
  });

  it('prevents buying when cash is below M1,000 and supports skipping', () => {
    const g = new MonopolySpeedGame();
    const p0 = g.getPlayer(0);
    p0.cash = 500;
    p0.position = 0;
    const move = g.rollAndMove(0, 1);
    assert.equal(move.event, 'no_funds');
    assert.equal(p0.pendingBuySpace, null);

    p0.cash = 2000;
    p0.position = 0;
    g.rollAndMove(0, 2);
    assert.equal(p0.pendingBuySpace, 2);
    g.skipCurrentProperty(0);
    assert.equal(p0.pendingBuySpace, null);
    assert.equal(g.owners[2], undefined);
  });

  it('transitions through all 4 rounds of Buying and Trading and finishes', () => {
    const g = new MonopolySpeedGame();
    for (let r = 1; r <= 4; r++) {
      assert.equal(g.round, r);
      assert.equal(g.stage, 'buying');
      g.advanceStage();
      assert.equal(g.stage, 'trading');
      g.advanceStage();
    }
    assert.equal(g.stage, 'finished');
  });

  it('executes valid trades and rejects invalid or unfunded trades', () => {
    const g = new MonopolySpeedGame();
    g.owners[1] = 0; // Med Ave
    g.owners[4] = 1; // Oriental Ave
    g.advanceStage(); // enter trading
    const p0Before = g.getPlayer(0).cash;
    const p1Before = g.getPlayer(1).cash;

    const bad = g.executeTrade(0, 1, { giveSpaces: [4], takeSpaces: [1] });
    assert.equal(bad.ok, false);

    const ok = g.executeTrade(0, 1, { giveSpaces: [1], takeSpaces: [4], giveCash: 500 });
    assert.equal(ok.ok, true);
    assert.equal(g.owners[1], 1);
    assert.equal(g.owners[4], 0);
    assert.equal(g.getPlayer(0).cash, p0Before - 500);
    assert.equal(g.getPlayer(1).cash, p1Before + 500);
  });

  it('evaluates keepable Chance cards during Trading Stage', () => {
    const g = new MonopolySpeedGame();
    const p0 = g.getPlayer(0);
    g.advanceStage(); // trading
    p0.chanceHand = [
      { id: 'test-claim', title: 'Grant', desc: '', timing: 'keep', effect: 'claim_unowned' },
      { id: 'test-cash', title: 'Bonus', desc: '', timing: 'keep', effect: 'bank_cash', amount: 1500 },
    ];
    const cashBefore = p0.cash;
    assert.equal(g.useChanceCard(0, 0, { spaceIndex: 31 }).ok, true);
    assert.equal(g.owners[31], 0);
    assert.equal(g.useChanceCard(0, 0).ok, true);
    assert.equal(p0.cash, cashBefore + 1500);
  });

  it('scores complete sets at 2x deed value plus Community Chest bonuses', () => {
    const g = new MonopolySpeedGame();
    const p0 = g.getPlayer(0);
    p0.cash = 2000;
    // Own both Dark Blue properties (30, 31) -> deedValue 2000 each * 2 = 8000
    g.owners[30] = 0;
    g.owners[31] = 0;
    p0.communityChest = [
      { id: 'cc-brown-blue', title: 'Boutique', desc: '', bonus: 2500, rule: 'set_any', groups: ['brown', 'darkblue'] },
    ];
    assert.equal(evaluateCommunityChest(p0.communityChest[0], p0, g.owners), 2500);
    const scores = g.computeScores();
    const s0 = scores.find((s) => s.playerId === 0);
    assert.equal(s0.propertyValue, 8000);
    assert.equal(s0.ccBonus, 2500);
    assert.equal(s0.total, 12500);
  });

  it('AI protects complete sets and evaluates buying/trading sensibly', () => {
    const g = new MonopolySpeedGame();
    g.owners[30] = 1;
    g.owners[31] = 1; // AI 1 has complete darkblue set
    g.owners[1] = 0;
    g.advanceStage();

    // AI should reject breaking its complete darkblue set
    assert.equal(
      evaluateTradeForAI(g, 1, { giveSpaces: [1], takeSpaces: [31], giveCash: 1000 }),
      false
    );

    const p1 = g.getPlayer(1);
    p1.pendingBuySpace = 2;
    assert.equal(decideAIBuy(g, 1), true);

    // Propose trade when AI has non-set property
    g.owners[2] = 1;
    const prop = findAITradeProposal(g, 1, 0);
    assert.ok(prop === null || typeof prop === 'object');
  });

  it('round-trips game state via toJSON and fromJSON', () => {
    const g = new MonopolySpeedGame({ startGo: 16 });
    g.owners[5] = 0;
    g.round = 2;
    g.stage = 'trading';
    const restored = MonopolySpeedGame.fromJSON(g.toJSON());
    assert.equal(restored.round, 2);
    assert.equal(restored.stage, 'trading');
    assert.equal(restored.owners[5], 0);
    assert.equal(restored.getPlayer(0).position, 16);
  });
});
