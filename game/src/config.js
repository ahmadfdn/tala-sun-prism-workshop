// Core constants, palette tokens, scene IDs, and keyboard map for Tala & the Sun-Prism Workshop.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const UI_FONT_SERIF = 'Georgia, "Palatino Linotype", serif';
export const UI_FONT_SANS = '"Trebuchet MS", "Segoe UI", sans-serif';

export const PALETTE = {
  espresso: '#23140d',
  walnut: '#3b2216',
  terracotta: '#b95c36',
  ochre: '#d99345',
  amberGlow: '#ffb940',
  sunGold: '#ffe48e',
  oliveSage: '#6e844d',
  cobalt: '#2b679b',
  parchment: '#fbf0d8',
  parchmentSoft: '#edd9b3',
  brass: '#c98e3b',
  inkDark: '#2b180e',
  inkMuted: '#684730',
  memoryMint: '#3f7c66',
};

export const SCENE_ORDER = ['courtyard', 'furnace', 'terrace'];

export const SCENE_LABELS = {
  courtyard: 'Terracotta Courtyard',
  furnace: 'Amber Furnace Hall',
  terrace: 'Valley Prism Terrace',
};

export const INVENTORY_SLOTS = 6;

export const LAYOUT = {
  hudTopY: 14,
  dialogueBox: { x: 154, y: 522, w: 972, h: 102 },
  inventoryBar: { x: 256, y: 634, w: 768, h: 74, slotW: 114, slotH: 60, gap: 10 },
};

export const KEY_SHORTCUTS = {
  REVEAL_HOTSPOTS: 'Tab',
  TOGGLE_JOURNAL: 'KeyJ',
  TOGGLE_MUTE: 'KeyM',
  ADVANCE: ['Space', 'Enter'],
  CLEAR_SELECTION: 'Escape',
};
