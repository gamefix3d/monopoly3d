# Monopoly 3D — Agent Guide

## Tech Stack & Setup
- **Engine & UI**: Vanilla ES modules, Three.js (`^0.186.1`), Tailwind CSS v4 (`@tailwindcss/vite`), Vite (`^8.3.2`).
- **Tests**: Node built-in test runner (`npm test` -> `node --test "tests/*.test.js"`).
- **Build**: `npm run build` (uses `VITE_BASE` env var when bundled into `gamefix3d.github.io`).

## Architecture
- `src/monopoly-engine.js`: Pure, deterministic Speed Monopoly state machine (`MonopolySpeedGame`), board definition (`BOARD_SPACES`, `COLOR_GROUPS`), Chance/Community Chest decks, trade execution, and scoring.
- `src/monopoly-ai.js`: AI buying, Chance card usage, and trade evaluation/proposal heuristics.
- `src/renderer.js`: Three.js 3D board, CanvasTexture property tiles, animated center dice, 3D tokens, and orbit camera.
- `src/themes.js`: `localStorage`-persisted Board Theme and Token Style presets.
- `src/main.js`: Game loop, timer, AI bot ticker, UI bindings, and Save/Load.

## Documentation & Workflow Rules
- See [FEATURES.md](./FEATURES.md) for all implemented features and [BACKLOG.md](./BACKLOG.md) for prioritized future improvements.
- Whenever a backlog feature is implemented, update both `FEATURES.md` and `BACKLOG.md`, and add unit tests in `tests/`.

## Focus mode
- `src/focus.js` (identical in every game; self-initialising via `import './focus.js'` in `main.js`): header `Focus` button / `Alt+F`, `Esc` or `Exit focus` to leave, `?focus` / remembered preference (`localStorage['gf3d.focus']`). While focused the header and `<aside>` are hidden and every `[data-focus-keep]` node inside `<main>` is MOVED (same node, ids and listeners intact) into `#gf3d-focus-dock` under the field, then moved back on exit.
- Rules for tagging in `index.html`: tag the OUTERMOST wrapper of each side-panel control group a player needs *during play* (roll/deal/bet/draw/score sheet/hand/sliders/new game…); never tag mode/side/difficulty/theme pickers, P2P panel, logs, tips or rules. If game code toggles `hidden` on a container, tag the container (not its children). Keep the dock compact (< ~15% of the height; tag rows, not whole big cards) and remember the dock has `.hidden {display:none!important}`.
- Controls deliberately not needed while focused go in `gamefix3d.github.io/e2e/p2p/focus-skip/<id>.json` (array of CSS selectors; defaults skip selects, `[id^="mode-"]`, `[data-diff]`, `[id^="side-"]`, `[data-p2p]`).
- Tests: `tests/focus.test.js` (key handling, nesting). Browser check: `node e2e/p2p/focus.mjs <id> http://localhost:<port>/<id>/` from the shell repo (field grows, controls reachable/hit-testable, nodes restored on exit, no scroll/errors).

## Sound effects
- `src/sfx.js` (identical in every game, imported from `main.js`): `sfx.play(name, { vol, rate, delay, throttleMs })`. Names: click select deselect move place stone slide capture clack flip deal shuffle chip chips dice bounce hit pop good bad error turn check chime cash coin tick flag reveal whoosh explode wheel ratchet twist buy jail lock puck goal pocket strike. Recipes are plain data (`recipe(name)`), so they are unit-tested (`tests/sfx.test.js`) with a fake AudioContext. Global mute + header toggle persist in `localStorage['gf3d.sound']`; `endgame.js` respects it. Every ordinary button gets a soft click automatically (`data-sfx="off"` opts out).
- Add sounds at gameplay moments (after the animation lands, for human + AI + remote moves); no sounds on pure re-renders. Run `node e2e/p2p/sound.mjs <id> <url>` (spec in `e2e/p2p/sound/<id>.json`; `?e2e` logs names to `window.__sfxLog`).

