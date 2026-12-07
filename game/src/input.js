// Pointer & keyboard input handler: instant click-to-walk/cancel, contextual tooltips, and shortcuts.

import { CANVAS_HEIGHT, CANVAS_WIDTH, KEY_SHORTCUTS, LAYOUT, SCENE_LABELS } from './config.js';
import { executeDialogueChoice, executeHotspotInteraction } from './puzzles.js';
import {
  getDialogueChoiceRects,
  getFinaleButtonRect,
  getHudButtonRects,
  getInventorySlotRects,
  getSceneTabRects,
} from './renderUI.js';
import { selectItem, visitScene } from './state.js';
import { ITEM_DATA, SCENE_DATA } from './storyData.js';

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function updateHoverState(state) {
  const { x, y } = state.cursor;
  state.cursor.hoveredHotspot = null;
  state.cursor.hoveredSlot = -1;
  state.cursor.hoveredHudButton = null;

  if (state.ui.finaleOpen) {
    const fBtn = getFinaleButtonRect();
    if (pointInRect(x, y, fBtn)) {
      state.cursor.hoveredHudButton = 'play_again';
      state.cursor.label = 'Restart Solstice Story';
      return;
    }
    for (const btn of getHudButtonRects()) {
      if (pointInRect(x, y, btn)) {
        state.cursor.hoveredHudButton = btn.id;
        state.cursor.label = btn.label;
        return;
      }
    }
    state.cursor.label = '';
    return;
  }

  for (const btn of getHudButtonRects()) {
    if (pointInRect(x, y, btn)) {
      state.cursor.hoveredHudButton = btn.id;
      state.cursor.label = btn.label;
      return;
    }
  }

  for (const tab of getSceneTabRects()) {
    if (state.visitedScenes[tab.id] && pointInRect(x, y, tab)) {
      state.cursor.hoveredHudButton = `scene_${tab.id}`;
      state.cursor.label = `Go to ${tab.label}`;
      return;
    }
  }

  for (const ch of getDialogueChoiceRects(state)) {
    if (pointInRect(x, y, ch)) {
      state.cursor.hoveredHudButton = `choice_${ch.id}`;
      state.cursor.label = ch.label;
      return;
    }
  }

  for (const slot of getInventorySlotRects()) {
    if (pointInRect(x, y, slot)) {
      state.cursor.hoveredSlot = slot.index;
      const itemId = state.inventory[slot.index];
      state.cursor.label = itemId
        ? `${state.selectedItem === itemId ? 'Selected' : 'Select'} · ${ITEM_DATA[itemId]?.name ?? itemId}`
        : 'Empty Satchel Slot';
      return;
    }
  }

  if (pointInRect(x, y, LAYOUT.dialogueBox) || pointInRect(x, y, LAYOUT.inventoryBar)) {
    state.cursor.label = '';
    return;
  }

  const scene = SCENE_DATA[state.scene];
  if (scene) {
    for (const hs of scene.hotspots) {
      if (pointInRect(x, y, hs.bounds)) {
        state.cursor.hoveredHotspot = hs;
        if (state.selectedItem && ITEM_DATA[state.selectedItem]) {
          state.cursor.label = `Use ${ITEM_DATA[state.selectedItem].name} → ${hs.name}`;
        } else {
          const verbWord =
            hs.verb === 'talk'
              ? 'Talk'
              : hs.verb === 'travel'
                ? 'Go'
                : hs.verb === 'look'
                  ? 'Inspect'
                  : 'Use';
          state.cursor.label = `${verbWord} · ${hs.name}`;
        }
        return;
      }
    }
  }

  state.cursor.label = state.selectedItem && ITEM_DATA[state.selectedItem]
    ? `Holding ${ITEM_DATA[state.selectedItem].name} (Click floor to walk)`
    : SCENE_LABELS[state.scene];
}

export function attachInput(canvas, state, audio, onReset) {
  function handleMove(ev) {
    const pos = toCanvasCoords(canvas, ev.clientX, ev.clientY);
    state.cursor.x = Math.max(0, Math.min(CANVAS_WIDTH, pos.x));
    state.cursor.y = Math.max(0, Math.min(CANVAS_HEIGHT, pos.y));
    state.cursor.visible = true;
    updateHoverState(state);
  }

  function handleClick(ev) {
    const pos = toCanvasCoords(canvas, ev.clientX, ev.clientY);
    state.cursor.x = pos.x;
    state.cursor.y = pos.y;
    updateHoverState(state);

    if (state.ui.journalOpen) {
      state.ui.journalOpen = false;
      return;
    }

    if (state.cursor.hoveredHudButton === 'play_again') {
      onReset();
      return;
    }

    if (state.cursor.hoveredHudButton === 'journal') {
      state.ui.journalOpen = !state.ui.journalOpen;
      return;
    }
    if (state.cursor.hoveredHudButton === 'hotspots') {
      state.ui.revealHotspots = !state.ui.revealHotspots;
      return;
    }
    if (state.cursor.hoveredHudButton === 'mute') {
      state.ui.muted = !state.ui.muted;
      audio?.setMuted(state.ui.muted);
      return;
    }
    if (state.cursor.hoveredHudButton?.startsWith('scene_')) {
      const target = state.cursor.hoveredHudButton.replace('scene_', '');
      if (target !== state.scene && state.visitedScenes[target]) {
        const prev = state.scene;
        visitScene(state, target);
        const dest = SCENE_DATA[target];
        const spawn = dest.entryPoints[prev] ?? dest.entryPoints.default;
        state.tala.x = spawn.x;
        state.tala.y = spawn.y;
        state.tala.targetX = spawn.x;
        state.tala.targetY = spawn.y;
        state.tala.facing = spawn.facing;
        state.tala.walking = false;
        state.tala.pendingAction = null;
        audio?.playStep();
      }
      return;
    }

    if (state.cursor.hoveredHudButton?.startsWith('choice_')) {
      const choiceId = state.cursor.hoveredHudButton.replace('choice_', '');
      executeDialogueChoice(state, choiceId, audio);
      updateHoverState(state);
      return;
    }

    if (state.cursor.hoveredSlot >= 0) {
      const itemId = state.inventory[state.cursor.hoveredSlot];
      if (itemId) {
        selectItem(state, itemId);
        audio?.playStep();
        updateHoverState(state);
      }
      return;
    }

    if (state.cursor.hoveredHotspot) {
      const hs = state.cursor.hoveredHotspot;
      const dist = Math.hypot(state.tala.x - hs.approach.x, state.tala.y - hs.approach.y);
      const selected = state.selectedItem;
      if (dist <= 28) {
        state.tala.walking = false;
        state.tala.pendingAction = null;
        state.tala.facing = hs.beacon.x >= state.tala.x ? 1 : -1;
        executeHotspotInteraction(state, hs.id, selected, audio);
      } else {
        state.tala.targetX = hs.approach.x;
        state.tala.targetY = hs.approach.y;
        state.tala.walking = true;
        state.tala.facing = hs.approach.x >= state.tala.x ? 1 : -1;
        state.tala.pendingAction = () => {
          state.tala.facing = hs.beacon.x >= state.tala.x ? 1 : -1;
          executeHotspotInteraction(state, hs.id, selected, audio);
        };
      }
      updateHoverState(state);
      return;
    }

    // Walk anywhere along floor (instant click-to-cancel any pending action)
    const scene = SCENE_DATA[state.scene];
    if (scene && pos.y < LAYOUT.dialogueBox.y) {
      const clampedX = Math.max(scene.walkBounds.minX, Math.min(scene.walkBounds.maxX, pos.x));
      const clampedY = Math.max(scene.walkBounds.minY, Math.min(scene.walkBounds.maxY, pos.y));
      state.tala.targetX = clampedX;
      state.tala.targetY = clampedY;
      state.tala.walking = true;
      state.tala.facing = clampedX >= state.tala.x ? 1 : -1;
      state.tala.pendingAction = null;
      audio?.playStep();
    }
  }

  function handleDoubleClick(ev) {
    const pos = toCanvasCoords(canvas, ev.clientX, ev.clientY);
    const scene = SCENE_DATA[state.scene];
    if (scene && !state.cursor.hoveredHotspot && pos.y < LAYOUT.dialogueBox.y) {
      state.tala.x = Math.max(scene.walkBounds.minX, Math.min(scene.walkBounds.maxX, pos.x));
      state.tala.y = Math.max(scene.walkBounds.minY, Math.min(scene.walkBounds.maxY, pos.y));
      state.tala.targetX = state.tala.x;
      state.tala.targetY = state.tala.y;
      state.tala.walking = false;
      state.tala.pendingAction = null;
    }
  }

  function handleKeyDown(ev) {
    if (ev.code === KEY_SHORTCUTS.REVEAL_HOTSPOTS) {
      ev.preventDefault();
      state.ui.revealHotspots = !state.ui.revealHotspots;
      return;
    }
    if (ev.code === KEY_SHORTCUTS.TOGGLE_JOURNAL) {
      state.ui.journalOpen = !state.ui.journalOpen;
      return;
    }
    if (ev.code === KEY_SHORTCUTS.TOGGLE_MUTE) {
      state.ui.muted = !state.ui.muted;
      audio?.setMuted(state.ui.muted);
      return;
    }
    if (ev.code === KEY_SHORTCUTS.CLEAR_SELECTION) {
      state.ui.journalOpen = false;
      state.selectedItem = null;
      updateHoverState(state);
      return;
    }
    if (ev.key >= '1' && ev.key <= '6') {
      const idx = Number(ev.key) - 1;
      const itemId = state.inventory[idx];
      if (itemId) {
        selectItem(state, itemId);
        updateHoverState(state);
      }
      return;
    }
    if (KEY_SHORTCUTS.ADVANCE.includes(ev.code)) {
      const choices = state.dialogue?.choices;
      if (choices?.length) {
        executeDialogueChoice(state, choices[0].id, audio);
        updateHoverState(state);
      }
    }
  }

  canvas.addEventListener('mousemove', handleMove);
  canvas.addEventListener('click', handleClick);
  canvas.addEventListener('dblclick', handleDoubleClick);
  window.addEventListener('keydown', handleKeyDown);
}
