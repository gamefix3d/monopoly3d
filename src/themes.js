export const BOARD_THEMES = [
  { id: 'classic', name: 'Classic Mint', deck: 0xcde6d0, frame: 0x111827, trim: 0x10b981, center: 0xd9efe0, border: 0x1f2937 },
  { id: 'obsidian', name: 'Obsidian Gold', deck: 0x1b2232, frame: 0x090b10, trim: 0xf59e0b, center: 0x131926, border: 0x475569 },
  { id: 'walnut', name: 'Walnut & Brass', deck: 0xefe3c8, frame: 0x2b1910, trim: 0xd97706, center: 0xe6d6b5, border: 0x5c3a21 },
  { id: 'midnight', name: 'Midnight Felt', deck: 0x163b2f, frame: 0x081712, trim: 0x34d399, center: 0x112d24, border: 0x2c6652 },
];

export const TOKEN_STYLES = [
  {
    id: 'metallic',
    name: 'Polished Metal',
    roughness: 0.2,
    metalness: 0.78,
    colors: ['#ef4444', '#3b82f6', '#eab308', '#a855f7'],
  },
  {
    id: 'gloss',
    name: 'Classic Enamel',
    roughness: 0.24,
    metalness: 0.14,
    colors: ['#f43f5e', '#0ea5e9', '#10b981', '#f97316'],
  },
  {
    id: 'matte',
    name: 'Matte Ceramic',
    roughness: 0.6,
    metalness: 0.05,
    colors: ['#dc2626', '#2563eb', '#d97706', '#7c3aed'],
  },
  {
    id: 'neon',
    name: 'Neon Crystal',
    roughness: 0.14,
    metalness: 0.28,
    colors: ['#fb7185', '#38bdf8', '#fde047', '#c084fc'],
  },
];

const PREFS_KEY = 'monopoly3d.themePrefs.v1';

export function getBoardTheme(id) {
  return BOARD_THEMES.find((t) => t.id === id) || BOARD_THEMES[0];
}

export function getTokenStyle(id) {
  return TOKEN_STYLES.find((s) => s.id === id) || TOKEN_STYLES[0];
}

export function loadThemePrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { boardId: BOARD_THEMES[0].id, tokensId: TOKEN_STYLES[0].id };
    const parsed = JSON.parse(raw);
    return {
      boardId: getBoardTheme(parsed?.boardId).id,
      tokensId: getTokenStyle(parsed?.tokensId).id,
    };
  } catch {
    return { boardId: BOARD_THEMES[0].id, tokensId: TOKEN_STYLES[0].id };
  }
}

export function saveThemePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      boardId: getBoardTheme(prefs?.boardId).id,
      tokensId: getTokenStyle(prefs?.tokensId).id,
    }));
  } catch {
    // ignore storage failures
  }
}
