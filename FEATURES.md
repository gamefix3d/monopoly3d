# Monopoly 3D — Implemented Features

- **3D Speed Monopoly Board (`src/renderer.js`)**:
  - 32-space square board (`GO #1`, `JAIL`, `GO #2`, `GO TO JAIL`, and 28 Title Deeds across 8 color sets, 4 Railroads, and 2 Utilities).
  - Real-time ownership markers on properties, 4 round indicator lights, and 4 color-coded 3D dice animated in the center.
  - 4 distinct 3D player tokens (Top Hat, Sports Car, Gem, Crown) with hopping movement animations and orbit/zoom camera controls.
- **Monopoly Speed Rules (`src/monopoly-engine.js`)**:
  - 4 timed rounds, each with a Buying Stage (25s → 22s → 18s → 15s) and Trading Stage (20s → 24s → 28s → 32s), plus Pause/Resume and Next Stage controls.
  - Starting cash of `M5,000`, choice of starting corner (`GO #1` or `GO #2`), `+M1,000` on passing/landing on either GO, unlocked Jail on `Go To Jail`, and `M1,000` flat property cost with no rent.
  - 16 Chance cards (immediate and keepable) and 12 Community Chest end-game bonus cards.
  - Final net worth scoring with `2×` Title Deed multiplier for complete sets.
- **AI & Trading (`src/monopoly-ai.js`, `src/main.js`)**:
  - 2–4 player matches against AI bots that roll, buy, use Chance cards, evaluate offers, and propose swaps.
  - Save/Load games in `localStorage`, Board & Token appearance presets (`src/themes.js`), keyboard shortcuts (`Space`, `B`, `P`), and Rules tab.
