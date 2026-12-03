import './style.css';
import './focus.js';
import { showEndgame, hideEndgame } from './endgame.js';
import { sfx } from './sfx.js';
import {
  BOARD_SPACES,
  COLOR_GROUPS,
  MonopolySpeedGame,
  evaluateCommunityChest,
} from './monopoly-engine.js';
import {
  decideAIBuy,
  evaluateTradeForAI,
  findAITradeProposal,
  runAITradingAction,
} from './monopoly-ai.js';
import { MonopolyRenderer } from './renderer.js';
import {
  BOARD_THEMES,
  TOKEN_STYLES,
  loadThemePrefs,
  saveThemePrefs,
} from './themes.js';

const SAVES_KEY = 'monopoly3d.saves.v1';

let prefs = loadThemePrefs();
let game = new MonopolySpeedGame({ playerCount: 4, startGo: 0 });
const canvas = document.getElementById('board');
const renderer = new MonopolyRenderer(canvas, prefs);

// DOM elements
const statusPill = document.getElementById('status-pill');
const timerPill = document.getElementById('timer-pill');
const rollPill = document.getElementById('roll-pill');
const cashPill = document.getElementById('cash-pill');

const buyingControls = document.getElementById('buying-controls');
const btnRoll = document.getElementById('btn-roll');
const buyPrompt = document.getElementById('buy-prompt');
const buySpaceName = document.getElementById('buy-space-name');
const buySpaceGroup = document.getElementById('buy-space-group');
const btnBuy = document.getElementById('btn-buy');
const btnPass = document.getElementById('btn-pass');

const tradingControls = document.getElementById('trading-controls');
const incomingOffer = document.getElementById('incoming-offer');
const incomingOfferText = document.getElementById('incoming-offer-text');
const btnAcceptOffer = document.getElementById('btn-accept-offer');
const btnDeclineOffer = document.getElementById('btn-decline-offer');
const tradeTarget = document.getElementById('trade-target');
const tradeCash = document.getElementById('trade-cash');
const tradeGive = document.getElementById('trade-give');
const tradeTake = document.getElementById('trade-take');
const btnProposeTrade = document.getElementById('btn-propose-trade');
const chanceHandEl = document.getElementById('chance-hand');

const resultsPanel = document.getElementById('results-panel');
const winnerBanner = document.getElementById('winner-banner');
const finalStandings = document.getElementById('final-standings');

const playersList = document.getElementById('players-list');
const ccList = document.getElementById('cc-list');
const logList = document.getElementById('log-list');

const btnPause = document.getElementById('btn-pause');
const btnSkipStage = document.getElementById('btn-skip-stage');
const btnReset = document.getElementById('btn-reset');
let endgameShown = false;
const startGoSelect = document.getElementById('start-go-select');
const playerCountSelect = document.getElementById('player-count-select');

const themeBoard = document.getElementById('theme-board');
const themeTokens = document.getElementById('theme-tokens');

const btnSaveGame = document.getElementById('btn-save-game');
const savedList = document.getElementById('saved-list');
const btnDeleteGame = document.getElementById('btn-delete-game');

// Tabs
for (const tab of document.querySelectorAll('[data-tab]')) {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    for (const t of document.querySelectorAll('[data-tab]')) {
      t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
    }
    document.getElementById('panel-play').classList.toggle('hidden', target !== 'play');
    document.getElementById('panel-rules').classList.toggle('hidden', target !== 'rules');
    document.getElementById('panel-rules').classList.toggle('flex', target === 'rules');
  });
}

// Theme dropdowns
for (const t of BOARD_THEMES) {
  const opt = document.createElement('option');
  opt.value = t.id;
  opt.textContent = t.name;
  if (t.id === prefs.boardId) opt.selected = true;
  themeBoard.appendChild(opt);
}
for (const s of TOKEN_STYLES) {
  const opt = document.createElement('option');
  opt.value = s.id;
  opt.textContent = s.name;
  if (s.id === prefs.tokensId) opt.selected = true;
  themeTokens.appendChild(opt);
}

themeBoard.addEventListener('change', () => {
  prefs.boardId = themeBoard.value;
  saveThemePrefs(prefs);
  renderer.setTheme(prefs.boardId, prefs.tokensId);
  renderAll();
});
themeTokens.addEventListener('change', () => {
  prefs.tokensId = themeTokens.value;
  saveThemePrefs(prefs);
  renderer.setTheme(prefs.boardId, prefs.tokensId);
  renderAll();
});

function populateTradeSelectors() {
  const prevTarget = Number(tradeTarget.value || 1);
  tradeTarget.innerHTML = '';
  for (const p of game.players) {
    if (p.id === 0) continue;
    const opt = document.createElement('option');
    opt.value = String(p.id);
    opt.textContent = p.name;
    if (p.id === prevTarget) opt.selected = true;
    tradeTarget.appendChild(opt);
  }
  const targetId = Number(tradeTarget.value || 1);

  const myOwned = game.getOwnedSpaces(0);
  tradeGive.innerHTML = '<option value="">Give property…</option>';
  for (const s of myOwned) {
    const opt = document.createElement('option');
    opt.value = String(s.index);
    opt.textContent = `${s.short} (${COLOR_GROUPS[s.group].name})`;
    tradeGive.appendChild(opt);
  }

  const theirOwned = game.getOwnedSpaces(targetId);
  tradeTake.innerHTML = '<option value="">Take property…</option>';
  for (const s of theirOwned) {
    const opt = document.createElement('option');
    opt.value = String(s.index);
    opt.textContent = `${s.short} (${COLOR_GROUPS[s.group].name})`;
    tradeTake.appendChild(opt);
  }
}

tradeTarget.addEventListener('change', populateTradeSelectors);

function renderAll() {
  const human = game.getPlayer(0);
  const stageLabel = game.stage === 'buying' ? 'Buying' : game.stage === 'trading' ? 'Trading' : 'Finished';
  statusPill.textContent = game.stage === 'finished'
    ? 'Game Complete!'
    : `Round ${game.round}/4 · ${stageLabel}${game.paused ? ' (Paused)' : ''}`;

  timerPill.textContent = `${Math.ceil(game.timeLeft)}s`;
  timerPill.classList.toggle('hidden', game.stage === 'finished');
  cashPill.textContent = `M${human.cash.toLocaleString()}`;

  if (human.lastRoll) {
    rollPill.textContent = `🎲 ${human.lastRoll}`;
    rollPill.classList.remove('hidden');
  } else {
    rollPill.classList.add('hidden');
  }

  // Stage panels
  buyingControls.classList.toggle('hidden', game.stage !== 'buying');
  tradingControls.classList.toggle('hidden', game.stage !== 'trading');
  resultsPanel.classList.toggle('hidden', game.stage !== 'finished');

  if (game.stage === 'buying') {
    const canRoll = !game.paused && human.pendingBuySpace === null;
    btnRoll.disabled = !canRoll;
    if (human.pendingBuySpace !== null) {
      const sp = BOARD_SPACES[human.pendingBuySpace];
      buyPrompt.classList.remove('hidden');
      buySpaceName.textContent = sp.name;
      buySpaceGroup.textContent = COLOR_GROUPS[sp.group].name;
      buySpaceGroup.style.color = COLOR_GROUPS[sp.group].color;
    } else {
      buyPrompt.classList.add('hidden');
    }
  } else if (game.stage === 'trading') {
    populateTradeSelectors();
    if (game.pendingTradeOffer) {
      const o = game.pendingTradeOffer;
      const from = game.getPlayer(o.fromId);
      const giveName = o.giveSpaces.map((i) => BOARD_SPACES[i].short).join(', ');
      const takeName = o.takeSpaces.map((i) => BOARD_SPACES[i].short).join(', ');
      incomingOfferText.textContent = `${from.name} offers ${giveName} for your ${takeName}.`;
      incomingOffer.classList.remove('hidden');
    } else {
      incomingOffer.classList.add('hidden');
    }

    chanceHandEl.innerHTML = '';
    if (human.chanceHand.length === 0) {
      chanceHandEl.innerHTML = '<p class="text-zinc-500 text-[11px]">No keepable Chance cards right now.</p>';
    } else {
      human.chanceHand.forEach((card, idx) => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 rounded-lg bg-white/5 px-2.5 py-1.5';
        row.innerHTML = `<div><div class="font-semibold text-zinc-200">${card.title}</div><div class="text-[10px] text-zinc-400">${card.desc}</div></div>`;
        const useBtn = document.createElement('button');
        useBtn.className = 'btn-primary btn-xs shrink-0';
        useBtn.dataset.sfx = 'off';
        useBtn.textContent = 'Use';
        useBtn.addEventListener('click', () => handleUseChanceCard(idx, card));
        row.appendChild(useBtn);
        chanceHandEl.appendChild(row);
      });
    }
  } else if (game.stage === 'finished') {
    const scores = game.computeScores();
    winnerBanner.textContent = `🏆 ${scores[0].name} wins with M${scores[0].total.toLocaleString()}!`;
    finalStandings.innerHTML = scores
      .map(
        (s, i) =>
          `<div class="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
            <span>#${i + 1} <strong>${s.name}</strong> (${s.propertyCount} deeds, ${s.completeSets.length} sets)</span>
            <span class="mono font-bold text-emerald-300">M${s.total.toLocaleString()}</span>
          </div>`
      )
      .join('');
    if (!endgameShown) {
      endgameShown = true;
      const humanWon = scores[0].id === 0;
      const humanRank = scores.findIndex((s) => s.id === 0) + 1;
      showEndgame({
        container: document.getElementById('board-section'),
        outcome: humanWon ? 'win' : 'loss',
        title: humanWon ? 'Monopoly Tycoon!' : `${scores[0].name} Wins`,
        subtitle: humanWon
          ? `You won Speed Monopoly with M${scores[0].total.toLocaleString()}!`
          : `You finished #${humanRank} · ${scores[0].name} led with M${scores[0].total.toLocaleString()}`,
        stats: scores.slice(0, 3).map((s, i) => ({
          label: `#${i + 1} ${s.name}`,
          value: `M${s.total.toLocaleString()}`,
        })),
        onPlayAgain: () => btnReset.click(),
      });
    }
  }

  // Standings
  playersList.innerHTML = game.players
    .map((p, i) => {
      const deeds = game.getOwnedSpaces(p.id).length;
      const sets = game.getCompleteSets(p.id).length;
      const col = renderer.tokenStyle.colors[i];
      return `<div class="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
        <div class="flex items-center gap-2">
          <span class="inline-block w-2.5 h-2.5 rounded-full" style="background:${col}"></span>
          <span class="font-semibold">${p.name}</span>
          <span class="text-[10px] text-zinc-400">${deeds} deeds · ${sets} sets</span>
        </div>
        <span class="mono font-bold text-zinc-200">M${p.cash.toLocaleString()}</span>
      </div>`;
    })
    .join('');

  // Community chest goals
  ccList.innerHTML = human.communityChest
    .map((c) => {
      const earned = evaluateCommunityChest(c, human, game.owners);
      return `<div class="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-2.5 py-1.5">
        <div>
          <div class="font-semibold ${earned > 0 ? 'text-emerald-300' : 'text-zinc-200'}">${c.title}</div>
          <div class="text-[10px] text-zinc-400">${c.desc}</div>
        </div>
        <span class="mono text-[11px] font-bold ${earned > 0 ? 'text-emerald-300' : 'text-zinc-500'}">${earned > 0 ? '✓' : `M${c.bonus}`}</span>
      </div>`;
    })
    .join('');

  // Log
  logList.innerHTML = game.log.map((m) => `<li>• ${m}</li>`).join('');

  btnPause.textContent = game.paused ? '▶ Resume' : '⏸ Pause';
  renderer.syncPlayers(game.players);
  renderer.syncBoardState(game.owners, game.round);
}

function handleUseChanceCard(idx, card) {
  let params = {};
  if (card.effect === 'claim_unowned') {
    const unowned = BOARD_SPACES.find((s) => s.type === 'property' && game.owners[s.index] === undefined);
    if (!unowned) {
      game.addLog('No unowned properties left to claim.');
      sfx.play('error', { vol: 0.7 });
      renderAll();
      return;
    }
    params = { spaceIndex: unowned.index };
  } else if (card.effect === 'forced_swap') {
    const myFirst = game.getOwnedSpaces(0)[0];
    const oppFirst = BOARD_SPACES.find((s) => s.type === 'property' && game.owners[s.index] !== undefined && game.owners[s.index] !== 0);
    if (!myFirst || !oppFirst) {
      game.addLog('Need at least 1 property of your own and 1 opponent property to swap.');
      sfx.play('error', { vol: 0.7 });
      renderAll();
      return;
    }
    params = { giveSpaceIndex: myFirst.index, takeSpaceIndex: oppFirst.index };
  } else if (card.effect === 'buy_from_opponent') {
    const oppFirst = BOARD_SPACES.find((s) => s.type === 'property' && game.owners[s.index] !== undefined && game.owners[s.index] !== 0);
    if (!oppFirst) {
      game.addLog('No opponent properties available to acquire.');
      sfx.play('error', { vol: 0.7 });
      renderAll();
      return;
    }
    params = { takeSpaceIndex: oppFirst.index };
  }
  const res = game.useChanceCard(0, idx, params);
  if (!res.ok) sfx.play('error', { vol: 0.7 });
  else if (card.effect === 'forced_swap') sfx.play('whoosh');
  else if (card.effect === 'claim_unowned' || card.effect === 'buy_from_opponent') buySfx();
  else { sfx.play('cash'); sfx.play('chime', { delay: 0.12, vol: 0.7 }); }
  renderAll();
}

// Die settles (~0.42s), the token hops once (0.34s): tick for each square crossed, then the landing sounds.
function rollSfx(res, { ai = false } = {}) {
  const v = ai ? 0.35 : 1;
  sfx.play('dice', { vol: ai ? 0.4 : 1 });
  const steps = Math.min(res.roll, 6);
  const span = 0.3;
  for (let i = 0; i < steps; i++) sfx.play('tick', { vol: ai ? 0.25 : 0.6, rate: 1 + i * 0.03, delay: 0.1 + (i * span) / steps, throttleMs: 20 });
  const land = 0.1 + span + 0.04;
  if (res.event === 'gotojail') {
    sfx.play('jail', { vol: v, delay: land });
    sfx.play('bad', { vol: v * 0.7, delay: land + 0.1 });
  } else if (res.passedGoCount > 0) {
    sfx.play('cash', { vol: v, delay: land });
  }
}

function buySfx(ai = false) {
  sfx.play('buy', { vol: ai ? 0.45 : 1 });
  if (!ai) sfx.play('coin', { delay: 0.15 });
}

// Chance cards flipped when the buying stage ends, and the stage start itself.
function stageSfx(prevStage, res) {
  if (!res?.changed || game.stage === prevStage) return;
  if (game.stage === 'trading') {
    sfx.play('turn');
    (res.flipped || []).forEach((f, i) => {
      sfx.play('flip', { vol: f.playerId === 0 ? 1 : 0.5, delay: 0.15 + i * 0.08 });
      if (f.playerId === 0) sfx.play(f.kept ? 'chime' : 'cash', { delay: 0.45 });
    });
  } else if (game.stage === 'buying') {
    sfx.play('turn');
  }
}

function humanRoll() {
  const res = game.rollAndMove(0);
  if (!res.ok) { if (res.reason === 'pending-buy') sfx.play('error', { vol: 0.7 }); return; }
  rollSfx(res);
  renderer.animateDie(0, res.roll);
  renderer.animateMove(0, res.to, game.players);
  renderAll();
}

btnRoll.addEventListener('click', humanRoll);
btnBuy.addEventListener('click', () => {
  const r = game.buyCurrentProperty(0);
  if (r.ok) buySfx(); else sfx.play('error', { vol: 0.7 });
  renderAll();
});
btnPass.addEventListener('click', () => {
  if (game.skipCurrentProperty(0).ok) sfx.play('deselect');
  renderAll();
});

btnProposeTrade.addEventListener('click', () => {
  const toId = Number(tradeTarget.value);
  const giveIdx = tradeGive.value ? Number(tradeGive.value) : null;
  const takeIdx = tradeTake.value ? Number(tradeTake.value) : null;
  const giveCash = Number(tradeCash.value || 0);

  if (takeIdx === null && giveIdx === null) { sfx.play('error', { vol: 0.7 }); return; }
  const offer = {
    giveSpaces: giveIdx !== null ? [giveIdx] : [],
    takeSpaces: takeIdx !== null ? [takeIdx] : [],
    giveCash,
    takeCash: 0,
  };

  if (evaluateTradeForAI(game, toId, offer)) {
    if (game.executeTrade(0, toId, offer).ok) { sfx.play('chime'); sfx.play('coin', { delay: 0.12 }); }
    else sfx.play('error', { vol: 0.7 });
  } else {
    sfx.play('bad', { vol: 0.6 });
    game.addLog(`${game.getPlayer(toId).name} declined your trade offer.`);
  }
  renderAll();
});

btnAcceptOffer.addEventListener('click', () => {
  if (!game.pendingTradeOffer) return;
  const o = game.pendingTradeOffer;
  if (game.executeTrade(o.fromId, o.toId, o).ok) { sfx.play('chime'); sfx.play('coin', { delay: 0.12 }); }
  else sfx.play('error', { vol: 0.7 });
  game.pendingTradeOffer = null;
  renderAll();
});
btnDeclineOffer.addEventListener('click', () => {
  sfx.play('deselect');
  game.pendingTradeOffer = null;
  renderAll();
});

btnPause.addEventListener('click', () => {
  game.paused = !game.paused;
  renderAll();
});
btnSkipStage.addEventListener('click', () => {
  const prev = game.stage;
  stageSfx(prev, game.advanceStage());
  renderAll();
});
btnReset.addEventListener('click', () => {
  hideEndgame(document.getElementById('board-section'));
  endgameShown = false;
  sfx.play('shuffle', { vol: 0.7 });
  game = new MonopolySpeedGame({
    playerCount: Number(playerCountSelect.value),
    startGo: Number(startGoSelect.value),
  });
  renderAll();
});

startGoSelect.addEventListener('change', () => btnReset.click());
playerCountSelect.addEventListener('change', () => btnReset.click());

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    humanRoll();
  } else if (e.key === 'b' || e.key === 'B') {
    if (game.buyCurrentProperty(0).ok) buySfx();
    else sfx.play('error', { vol: 0.7 });
    renderAll();
  } else if (e.key === 'p' || e.key === 'P') {
    if (game.skipCurrentProperty(0).ok) sfx.play('deselect');
    renderAll();
  }
});

// Save / Load
function refreshSaves() {
  let saves = {};
  try {
    saves = JSON.parse(localStorage.getItem(SAVES_KEY) || '{}');
  } catch {
    saves = {};
  }
  savedList.innerHTML = '<option value="">Load saved…</option>';
  for (const key of Object.keys(saves).sort().reverse()) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = key;
    savedList.appendChild(opt);
  }
  btnDeleteGame.classList.add('hidden');
}

btnSaveGame.addEventListener('click', () => {
  const label = `R${game.round} ${game.stage} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  let saves = {};
  try {
    saves = JSON.parse(localStorage.getItem(SAVES_KEY) || '{}');
  } catch {
    saves = {};
  }
  saves[label] = game.toJSON();
  sfx.play('good', { vol: 0.5 });
  localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
  refreshSaves();
  savedList.value = label;
  btnDeleteGame.classList.remove('hidden');
});

savedList.addEventListener('change', () => {
  const key = savedList.value;
  btnDeleteGame.classList.toggle('hidden', !key);
  if (!key) return;
  try {
    const saves = JSON.parse(localStorage.getItem(SAVES_KEY) || '{}');
    if (saves[key]) {
      game = MonopolySpeedGame.fromJSON(saves[key]);
      sfx.play('place', { vol: 0.8 });
      renderAll();
    }
  } catch {
    // ignore
  }
});

btnDeleteGame.addEventListener('click', () => {
  const key = savedList.value;
  if (!key) return;
  try {
    const saves = JSON.parse(localStorage.getItem(SAVES_KEY) || '{}');
    delete saves[key];
    localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
  } catch {
    // ignore
  }
  refreshSaves();
});

// Real-time game loop + AI bots
let aiAccum = 0;
let lastTick = performance.now();

setInterval(() => {
  const now = performance.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;

  if (game.paused || game.stage === 'finished') return;

  const prevTime = Math.ceil(game.timeLeft);
  const prevStage = game.stage;
  const res = game.tick(dt);
  stageSfx(prevStage, res);
  if (res.changed || Math.ceil(game.timeLeft) !== prevTime) {
    renderAll();
  }

  aiAccum += dt;
  if (aiAccum >= 1.35) {
    aiAccum = 0;
    if (game.stage === 'buying') {
      for (const p of game.players) {
        if (!p.isAI) continue;
        if (p.pendingBuySpace !== null) {
          if (decideAIBuy(game, p.id)) { if (game.buyCurrentProperty(p.id).ok) buySfx(true); }
          else game.skipCurrentProperty(p.id);
        } else {
          const move = game.rollAndMove(p.id);
          if (move.ok) {
            rollSfx(move, { ai: true });
            renderer.animateDie(p.id, move.roll);
            renderer.animateMove(p.id, move.to, game.players);
          }
        }
      }
      renderAll();
    } else if (game.stage === 'trading') {
      const aiPlayers = game.players.filter((p) => p.isAI);
      const actor = aiPlayers[Math.floor(Math.random() * aiPlayers.length)];
      if (actor) {
        if (runAITradingAction(game, actor.id)) sfx.play('coin', { vol: 0.5 });
        if (!game.pendingTradeOffer && Math.random() < 0.45) {
          const prop = findAITradeProposal(game, actor.id, 0);
          if (prop) { game.pendingTradeOffer = prop; sfx.play('turn'); }
        }
        renderAll();
      }
    }
  }
}, 200);

refreshSaves();
renderAll();

// Automation hook used by end-to-end tests (only active with ?e2e in the URL).
if (new URLSearchParams(window.location.search).has('e2e')) {
  window.__gf3d = { get game() { return game; }, roll: humanRoll, rollForced: (n) => {
    const res = game.rollAndMove(0, n);
    if (!res.ok) return res;
    rollSfx(res);
    renderer.animateDie(0, res.roll);
    renderer.animateMove(0, res.to, game.players);
    renderAll();
    return res;
  } };
}
