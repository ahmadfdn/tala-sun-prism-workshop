// Single source of truth for game state, inventory, puzzle flags, and exact HUD/Summary metrics.

import { INVENTORY_SLOTS, SCENE_ORDER } from './config.js';

export function createInitialState() {
  return {
    scene: 'courtyard',
    visitedScenes: { courtyard: true, furnace: false, terrace: false },
    tala: {
      x: 615,
      y: 516,
      targetX: 615,
      targetY: 516,
      facing: -1,
      walking: false,
      walkPhase: 0,
      speed: 250,
      pendingAction: null,
    },
    cursor: {
      x: 640,
      y: 360,
      visible: true,
      hoveredHotspot: null,
      hoveredSlot: -1,
      hoveredHudButton: null,
      label: 'Terracotta Courtyard',
      verb: 'walk',
    },
    inventory: ['sketchbook', 'beeswax_seal'],
    selectedItem: null,
    flags: {
      spokenToOrin: false,
      hasSluiceKey: false,
      sluiceUnlocked: false,
      tookAmberBlank: false,
      readLedger: false,
      tookAshFlux: false,
      blankAnnealed: false,
      quenchMethod: null, // 'cistern' | 'sand'
      prismRestored: false,
      louverOiled: false,
      prismSeated: false,
      eastMirrorAngle: 0, // 0 | 30 | 60 (target: 30)
      crownMirrorAligned: false,
      solsticeAwakened: false,
    },
    memories: {
      checked_sundial_first: false,
      rang_wind_chimes: false,
      quenched_in_cistern: false,
      studied_glass_ledger: false,
    },
    lookCounts: {},
    dialogue: {
      speaker: 'Master Orin',
      speakerId: 'orin',
      text: 'The solstice beam fades across the ridge, Tala. Inspect the courtyard—every stone and shadow still keeps yesterday’s lesson.',
      memoryTag: null,
      choices: null,
    },
    ui: {
      revealHotspots: false,
      journalOpen: false,
      muted: false,
      finaleOpen: false,
      toastText: '',
      toastTimer: 0,
      beamFlash: 0,
      chimeRingTimer: 0,
    },
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (state.inventory.includes(itemId)) return false;
  if (state.inventory.length >= INVENTORY_SLOTS) return false;
  state.inventory.push(itemId);
  return true;
}

export function removeItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx === -1) return false;
  state.inventory.splice(idx, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
  return true;
}

export function selectItem(state, itemId) {
  if (!itemId || !hasItem(state, itemId)) {
    state.selectedItem = null;
    return;
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}

export function visitScene(state, sceneId) {
  if (!SCENE_ORDER.includes(sceneId)) return;
  state.scene = sceneId;
  state.visitedScenes[sceneId] = true;
}

export function recordLook(state, hotspotId) {
  const next = (state.lookCounts[hotspotId] ?? 0) + 1;
  state.lookCounts[hotspotId] = next;
  return next;
}

export function getRunMetrics(state) {
  const f = state.flags;
  const puzzlesSolved =
    (f.sluiceUnlocked && f.tookAmberBlank ? 1 : 0) +
    (f.blankAnnealed ? 1 : 0) +
    (f.prismRestored ? 1 : 0) +
    (f.solsticeAwakened ? 1 : 0);

  const memoryValues = Object.values(state.memories);
  const memoriesCount = memoryValues.filter(Boolean).length;
  const scenesVisited = Object.values(state.visitedScenes).filter(Boolean).length;
  const reReadsCount = Object.values(state.lookCounts).filter((count) => count >= 2).length;

  return {
    puzzlesSolved,
    totalPuzzles: 4,
    memoriesCount,
    totalMemories: memoryValues.length,
    scenesVisited,
    totalScenes: SCENE_ORDER.length,
    reReadsCount,
    inventoryCount: state.inventory.length,
  };
}
