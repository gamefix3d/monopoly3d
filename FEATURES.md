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
- **Focus mode**: the header's `Focus` button (or `Alt+F`) hides the header and side panel so only the game field fills the screen; the gameplay controls that normally live in the side panel (marked `data-focus-keep`) move into a compact dock under the field, and `Exit focus` / `Esc` restores everything. Works on narrow screens, mirrors the online status and the Sound toggle in the focus bar, and `?focus` (or the remembered preference) opens straight into it.
- **Sound effects**: synthesised gameplay sounds (no audio files) for every meaningful moment — selections, moves, captures, dice, cards, chips, scoring, special events — plus a soft click on every button, the end-game jingles, and a header `Sound` toggle that is remembered across games (`localStorage['gf3d.sound']`).
