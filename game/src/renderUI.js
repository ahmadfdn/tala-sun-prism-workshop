// HUD plaques, illustrated inventory icons, dialogue banner, contextual cursor, journal, and finale card.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INVENTORY_SLOTS,
  LAYOUT,
  PALETTE,
  SCENE_LABELS,
  SCENE_ORDER,
  UI_FONT_SANS,
  UI_FONT_SERIF,
} from './config.js';
import { getMemoryList, buildPersonalizedEpilogue } from './npcMemory.js';
import { renderSpeakerPortrait } from './renderCharacters.js';
import { getRunMetrics } from './state.js';
import { ITEM_DATA } from './storyData.js';

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function getHudButtonRects() {
  return [
    { id: 'journal', label: 'Journal [J]', x: 938, y: 14, w: 108, h: 32 },
    { id: 'hotspots', label: 'Glints [Tab]', x: 1054, y: 14, w: 108, h: 32 },
    { id: 'mute', label: 'Sound [M]', x: 1170, y: 14, w: 96, h: 32 },
  ];
}

export function getSceneTabRects() {
  return SCENE_ORDER.map((id, i) => ({
    id,
    label: SCENE_LABELS[id],
    x: 16 + i * 164,
    y: 52,
    w: 158,
    h: 26,
  }));
}

export function getDialogueChoiceRects(state) {
  const choices = state.dialogue?.choices;
  if (!choices || choices.length === 0) return [];
  const box = LAYOUT.dialogueBox;
  const rects = [];
  let cx = box.x + 106;
  const cy = box.y + box.h - 29;
  for (const ch of choices) {
    const w = Math.max(150, ch.label.length * 7.6 + 24);
    rects.push({ ...ch, x: cx, y: cy, w, h: 24 });
    cx += w + 10;
  }
  return rects;
}

export function getInventorySlotRects() {
  const bar = LAYOUT.inventoryBar;
  const rects = [];
  const startX = bar.x + (bar.w - (INVENTORY_SLOTS * bar.slotW + (INVENTORY_SLOTS - 1) * bar.gap)) / 2;
  const sy = bar.y + 7;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    rects.push({
      index: i,
      x: startX + i * (bar.slotW + bar.gap),
      y: sy,
      w: bar.slotW,
      h: bar.slotH,
    });
  }
  return rects;
}

export function getFinaleButtonRect() {
  return { x: 882, y: 450, w: 170, h: 36 };
}

export function renderItemIcon(ctx, itemId, cx, cy, size = 18) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.inkDark;
  ctx.lineWidth = 1.8;

  if (itemId === 'sketchbook') {
    ctx.fillStyle = '#a44a2a';
    ctx.beginPath();
    ctx.roundRect(-12, -13, 24, 26, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbf0d8';
    ctx.fillRect(-8, -9, 16, 18);
    ctx.strokeStyle = '#6f4c30';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(5, 4);
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
  } else if (itemId === 'beeswax_seal') {
    ctx.fillStyle = '#f2b83a';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const px = Math.cos(a) * 14;
      const py = Math.sin(a) * 12;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(-3, -3, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'sluice_key') {
    ctx.fillStyle = '#e8b648';
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b2216';
    ctx.beginPath();
    ctx.arc(-8, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b648';
    ctx.fillRect(-1, -2.5, 16, 5);
    ctx.strokeRect(-1, -2.5, 16, 5);
    ctx.fillRect(9, 2.5, 3, 5);
    ctx.fillRect(13, 2.5, 3, 4);
  } else if (itemId === 'amber_blank') {
    ctx.fillStyle = '#d47f2a';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(13, 4);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(3, 1);
    ctx.lineTo(-4, 5);
    ctx.stroke();
  } else if (itemId === 'ash_flux') {
    ctx.fillStyle = '#c46f43';
    ctx.beginPath();
    ctx.ellipse(0, 6, 14, 7, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c6d1b6';
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'hot_prism') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size);
    glow.addColorStop(0, '#fff9d0');
    glow.addColorStop(0.6, '#ff9830');
    glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf56';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(13, 9);
    ctx.lineTo(-13, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'sun_prism') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size);
    glow.addColorStop(0, 'rgba(255, 245, 180, 0.95)');
    glow.addColorStop(1, 'rgba(255, 195, 70, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe272';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(14, 9);
    ctx.lineTo(-14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(5, 4);
    ctx.lineTo(-3, 4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function renderHUD(ctx, state) {
  const metrics = getRunMetrics(state);
  ctx.save();

  // Top-left title & progress plaque
  ctx.fillStyle = 'rgba(35, 20, 13, 0.86)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(16, LAYOUT.hudTopY, 488, 34, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.sunGold;
  ctx.font = `700 15px ${UI_FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tala & the Sun-Prism Workshop', 28, LAYOUT.hudTopY + 17);

  ctx.fillStyle = PALETTE.parchmentSoft;
  ctx.font = `600 13px ${UI_FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `Puzzles ${metrics.puzzlesSolved}/${metrics.totalPuzzles} · Memories ${metrics.memoriesCount}/${metrics.totalMemories}`,
    492,
    LAYOUT.hudTopY + 17,
  );

  // Scene quick-travel tabs (only unlocked/visited scenes are clickable)
  for (const tab of getSceneTabRects()) {
    const active = state.scene === tab.id;
    const visited = state.visitedScenes[tab.id];
    const hovered = state.cursor.hoveredHudButton === `scene_${tab.id}`;
    ctx.fillStyle = active
      ? 'rgba(217, 147, 69, 0.92)'
      : visited
        ? hovered ? 'rgba(65, 38, 24, 0.92)' : 'rgba(35, 20, 13, 0.80)'
        : 'rgba(35, 20, 13, 0.45)';
    ctx.strokeStyle = active ? PALETTE.sunGold : visited ? 'rgba(201, 142, 59, 0.7)' : 'rgba(201, 142, 59, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? PALETTE.inkDark : visited ? PALETTE.parchment : 'rgba(251, 240, 216, 0.45)';
    ctx.font = `600 12px ${UI_FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(tab.label, tab.x + tab.w / 2, tab.y + tab.h / 2 + 1);
  }

  // Top-right action buttons
  for (const btn of getHudButtonRects()) {
    const isActive =
      (btn.id === 'journal' && state.ui.journalOpen) ||
      (btn.id === 'hotspots' && state.ui.revealHotspots) ||
      (btn.id === 'mute' && state.ui.muted);
    const isHovered = state.cursor.hoveredHudButton === btn.id;
    ctx.fillStyle = isActive
      ? 'rgba(217, 147, 69, 0.92)'
      : isHovered
        ? 'rgba(65, 38, 24, 0.92)'
        : 'rgba(35, 20, 13, 0.84)';
    ctx.strokeStyle = isActive || isHovered ? PALETTE.sunGold : PALETTE.brass;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive ? PALETTE.inkDark : PALETTE.parchment;
    ctx.font = `600 12px ${UI_FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = btn.id === 'mute' ? (state.ui.muted ? 'Muted [M]' : 'Sound [M]') : btn.label;
    ctx.fillText(text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }

  // Brief toast banner if active (top-center HUD gap, never occluding scene landmarks)
  if (state.ui.toastTimer > 0 && state.ui.toastText) {
    ctx.font = `700 12px ${UI_FONT_SANS}`;
    const tw = Math.max(200, ctx.measureText(state.ui.toastText).width + 36);
    ctx.fillStyle = 'rgba(35, 20, 13, 0.92)';
    ctx.strokeStyle = PALETTE.sunGold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(718 - tw / 2, LAYOUT.hudTopY, tw, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.sunGold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.ui.toastText, 718, LAYOUT.hudTopY + 17);
  }

  ctx.restore();
}

export function renderDialogueBar(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const box = LAYOUT.dialogueBox;

  ctx.save();
  // Warm parchment panel with brass border
  ctx.fillStyle = 'rgba(251, 240, 216, 0.96)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.stroke();

  // Inner ink hairline
  ctx.strokeStyle = 'rgba(104, 71, 48, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(box.x + 4, box.y + 4, box.w - 8, box.h - 8, 9);
  ctx.stroke();

  // Portrait medallion
  renderSpeakerPortrait(ctx, d.speakerId, box.x + 52, box.y + box.h / 2, 33);

  // Speaker header (measure width BEFORE changing font for memory pill)
  ctx.fillStyle = PALETTE.terracotta;
  ctx.font = `700 15px ${UI_FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(d.speaker, box.x + 102, box.y + 11);
  const speakerW = ctx.measureText(d.speaker).width;

  // Optional NPC Memory Echo pill
  if (d.memoryTag) {
    ctx.font = `700 11px ${UI_FONT_SANS}`;
    const tagW = ctx.measureText(d.memoryTag).width + 20;
    const tagX = box.x + 102 + speakerW + 14;
    ctx.fillStyle = '#dff0e7';
    ctx.strokeStyle = PALETTE.memoryMint;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tagX, box.y + 10, tagW, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#205543';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.memoryTag, tagX + 10, box.y + 20);
  }

  // Dialogue text (auto-wrapped up to 2 crisp lines with zero choice collision)
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `400 14px ${UI_FONT_SERIF}`;
  ctx.textBaseline = 'top';
  const textMaxW = box.w - 124;
  const lines = wrapLines(ctx, d.text, textMaxW);
  const lineLimit = 2;
  for (let i = 0; i < Math.min(lines.length, lineLimit); i++) {
    ctx.fillText(lines[i], box.x + 102, box.y + 33 + i * 18);
  }

  // Choice buttons if NPC asks (sits cleanly below line 2)
  const choiceRects = getDialogueChoiceRects(state);
  for (const ch of choiceRects) {
    const hovered = state.cursor.hoveredHudButton === `choice_${ch.id}`;
    ctx.fillStyle = hovered ? '#d99345' : '#3b2216';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(ch.x, ch.y, ch.w, ch.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hovered ? PALETTE.inkDark : PALETTE.parchment;
    ctx.font = `600 12px ${UI_FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch.label, ch.x + ch.w / 2, ch.y + ch.h / 2 + 1);
  }

  ctx.restore();
}

export function renderInventoryStrip(ctx, state) {
  const bar = LAYOUT.inventoryBar;
  const slots = getInventorySlotRects();

  ctx.save();
  // Walnut & brass tray
  ctx.fillStyle = 'rgba(42, 24, 15, 0.94)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bar.x, bar.y, bar.w, bar.h, 11);
  ctx.fill();
  ctx.stroke();

  for (const slot of slots) {
    const itemId = state.inventory[slot.index] ?? null;
    const isSelected = itemId && state.selectedItem === itemId;
    const isHovered = state.cursor.hoveredSlot === slot.index;

    ctx.fillStyle = isSelected
      ? 'rgba(255, 224, 130, 0.28)'
      : isHovered
        ? 'rgba(251, 240, 216, 0.16)'
        : 'rgba(25, 14, 9, 0.65)';
    ctx.strokeStyle = isSelected ? PALETTE.sunGold : isHovered ? '#e5b264' : 'rgba(201, 142, 59, 0.45)';
    ctx.lineWidth = isSelected ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();

    // Key number badge
    ctx.fillStyle = 'rgba(251, 240, 216, 0.45)';
    ctx.font = `700 10px ${UI_FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${slot.index + 1}`, slot.x + 6, slot.y + 4);

    if (itemId && ITEM_DATA[itemId]) {
      renderItemIcon(ctx, itemId, slot.x + slot.w / 2, slot.y + 23, 19);
      ctx.fillStyle = isSelected ? PALETTE.sunGold : PALETTE.parchment;
      ctx.font = `600 11px ${UI_FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(ITEM_DATA[itemId].shortLabel, slot.x + slot.w / 2, slot.y + slot.h - 4);
    }
  }

  ctx.restore();
}

export function renderJournalModal(ctx, state) {
  if (!state.ui.journalOpen) return;
  const metrics = getRunMetrics(state);
  const mems = getMemoryList(state);

  ctx.save();
  ctx.fillStyle = 'rgba(20, 11, 7, 0.62)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const px = 340;
  const py = 110;
  const pw = 600;
  const ph = 390;

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.terracotta;
  ctx.font = `700 21px ${UI_FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText("Tala's Workshop Journal", px + 28, py + 22);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 13px ${UI_FONT_SANS}`;
  ctx.fillText(
    `Puzzles: ${metrics.puzzlesSolved}/${metrics.totalPuzzles}   ·   Memories: ${metrics.memoriesCount}/${metrics.totalMemories}   ·   Scenes: ${metrics.scenesVisited}/${metrics.totalScenes}   ·   Re-reads: ${metrics.reReadsCount}`,
    px + 28,
    py + 52,
  );

  let ry = py + 90;
  for (const m of mems) {
    ctx.fillStyle = m.unlocked ? '#e3f1e9' : 'rgba(104, 71, 48, 0.08)';
    ctx.strokeStyle = m.unlocked ? PALETTE.memoryMint : 'rgba(104, 71, 48, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px + 28, ry, pw - 56, 56, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = m.unlocked ? '#215442' : PALETTE.inkMuted;
    ctx.font = `700 14px ${UI_FONT_SERIF}`;
    ctx.fillText(m.unlocked ? `✓ ${m.title}` : `? ${m.title}`, px + 44, ry + 10);

    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = `400 12px ${UI_FONT_SANS}`;
    ctx.fillText(m.unlocked ? m.summary : 'Explore and converse thoughtfully to awaken this memory.', px + 44, ry + 31);
    ry += 66;
  }

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 12px ${UI_FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('Press [J] or [Esc] to close journal', px + pw / 2, py + ph - 26);

  ctx.restore();
}

export function renderFinaleCard(ctx, state) {
  if (!state.ui.finaleOpen) return;
  const metrics = getRunMetrics(state);
  const epilogue = buildPersonalizedEpilogue(state);
  const btn = getFinaleButtonRect();

  ctx.save();
  const cx = 792;
  const cy = 114;
  const cw = 456;
  const ch = 392;

  ctx.fillStyle = 'rgba(251, 240, 216, 0.94)';
  ctx.strokeStyle = PALETTE.sunGold;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.terracotta;
  ctx.font = `700 22px ${UI_FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Solstice Sunbeam Awakened', cx + 24, cy + 20);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 12px ${UI_FONT_SANS}`;
  ctx.fillText('VALLEY PRISM TERRACE · WORKSHOP CHRONICLE', cx + 24, cy + 50);

  // Exact run summary grid (100% consistent with HUD & Journal)
  const stats = [
    ['Puzzles Restored', `${metrics.puzzlesSolved} / ${metrics.totalPuzzles}`],
    ['NPC Memories', `${metrics.memoriesCount} / ${metrics.totalMemories}`],
    ['Scenes Explored', `${metrics.scenesVisited} / ${metrics.totalScenes}`],
    ['Deep Re-Reads', `${metrics.reReadsCount}`],
  ];
  let sy = cy + 80;
  for (const [label, val] of stats) {
    ctx.fillStyle = 'rgba(185, 92, 54, 0.08)';
    ctx.beginPath();
    ctx.roundRect(cx + 24, sy, cw - 48, 30, 6);
    ctx.fill();

    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = `600 13px ${UI_FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, cx + 36, sy + 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.terracotta;
    ctx.fillText(val, cx + cw - 36, sy + 8);
    sy += 36;
  }

  // Personalized remembered epilogue
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `italic 14px ${UI_FONT_SERIF}`;
  ctx.textAlign = 'left';
  const lines = wrapLines(ctx, epilogue, cw - 48);
  for (let i = 0; i < Math.min(lines.length, 4); i++) {
    ctx.fillText(lines[i], cx + 24, sy + 10 + i * 20);
  }

  // Play Again button
  const hovered = state.cursor.hoveredHudButton === 'play_again';
  ctx.fillStyle = hovered ? '#d99345' : '#3b2216';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hovered ? PALETTE.inkDark : PALETTE.parchment;
  ctx.font = `700 13px ${UI_FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play Again', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);

  ctx.restore();
}

export function renderContextualCursor(ctx, state) {
  const c = state.cursor;
  if (!c.visible) return;

  ctx.save();
  // Crisp custom brass pointer arrow
  ctx.translate(c.x, c.y);
  ctx.fillStyle = state.selectedItem ? PALETTE.sunGold : PALETTE.parchment;
  ctx.strokeStyle = PALETTE.inkDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(15, 11);
  ctx.lineTo(8, 12);
  ctx.lineTo(11, 20);
  ctx.lineTo(7, 21);
  ctx.lineTo(4, 13);
  ctx.lineTo(0, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Contextual action tooltip pill
  if (c.label) {
    ctx.font = `600 12px ${UI_FONT_SANS}`;
    const padX = 10;
    const textW = ctx.measureText(c.label).width;
    const boxW = textW + padX * 2;
    const boxH = 24;
    let tx = 18;
    let ty = -8;
    if (c.x + tx + boxW > CANVAS_WIDTH - 12) tx = -boxW - 10;
    if (c.y + ty < 10) ty = 22;

    ctx.fillStyle = 'rgba(35, 20, 13, 0.92)';
    ctx.strokeStyle = state.selectedItem ? PALETTE.sunGold : PALETTE.brass;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(tx, ty, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.selectedItem ? PALETTE.sunGold : PALETTE.parchment;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.label, tx + padX, ty + boxH / 2 + 1);
  }

  ctx.restore();
}
