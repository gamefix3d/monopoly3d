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
