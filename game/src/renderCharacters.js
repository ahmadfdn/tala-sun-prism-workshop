// High-contrast storybook gouache characters with sunlit rim highlights and speaker portraits.

import { PALETTE } from './config.js';
import { SCENE_DATA } from './storyData.js';

function drawGroundedShadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(38, 18, 9, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, w, w * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTala(ctx, x, y, facing, walkPhase, walking, heldItem) {
  const bob = walking ? Math.abs(Math.sin(walkPhase * 2)) * 3.5 : Math.sin(walkPhase * 0.4) * 0.8;
  const stride = walking ? Math.sin(walkPhase * 2) * 10 : 0;
  const scale = 0.96 + ((y - 488) / 48) * 0.06;

  drawGroundedShadow(ctx, x, y, 24 * scale);

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;

  // Boots & lower legs
  for (const s of [-1, 1]) {
    const lx = s * stride * 0.55;
    ctx.fillStyle = '#4f2c1b';
    ctx.beginPath();
    ctx.roundRect(lx - 5.5, -24, 11, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b3920';
    ctx.beginPath();
    ctx.ellipse(lx + 2, -2, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cobalt layered skirt with subtle shadow fold
  const skirtG = ctx.createLinearGradient(-18, -76, 18, -22);
  skirtG.addColorStop(0, '#1f4f78');
  skirtG.addColorStop(1, '#316ea0');
  ctx.fillStyle = skirtG;
  ctx.beginPath();
  ctx.moveTo(-18, -22);
  ctx.quadraticCurveTo(-15, -52, -13, -76);
  ctx.lineTo(13, -76);
  ctx.quadraticCurveTo(17, -50, 21, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm ochre apprentice apron
  const apronG = ctx.createLinearGradient(-10, -108, 12, -26);
  apronG.addColorStop(0, '#e5a149');
  apronG.addColorStop(1, '#cc7b2e');
  ctx.fillStyle = apronG;
  ctx.beginPath();
  ctx.moveTo(-10, -25);
  ctx.lineTo(-9, -108);
  ctx.lineTo(11, -108);
  ctx.lineTo(14, -25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream linen blouse & neck
  ctx.fillStyle = '#f8ebd0';
  ctx.beginPath();
  ctx.roundRect(-14, -118, 28, 30, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#efc098';
  ctx.fillRect(-4, -125, 8, 9);

  // Leather satchel & strap
  ctx.strokeStyle = '#6c3519';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-11, -117);
  ctx.lineTo(13, -76);
  ctx.stroke();
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#8b4622';
  ctx.beginPath();
  ctx.roundRect(-17, -74, 15, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Arm
  ctx.fillStyle = '#efc098';
  ctx.beginPath();
  ctx.roundRect(6, -112, 9, 32, 4.5);
  ctx.fill();
  ctx.stroke();
  if (heldItem) {
    ctx.fillStyle = PALETTE.sunGold;
    ctx.beginPath();
    ctx.arc(13, -77, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Expressive head
  ctx.fillStyle = '#f0c097';
  ctx.beginPath();
  ctx.arc(0, -138, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm cheek & crisp eye/brow
  ctx.fillStyle = 'rgba(215, 110, 78, 0.35)';
  ctx.beginPath();
  ctx.ellipse(6, -133, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#28150b';
  ctx.beginPath();
  ctx.arc(7.5, -139, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4.5, -143.5);
  ctx.lineTo(10.5, -143);
  ctx.stroke();
  ctx.lineWidth = 2.2;

  // Chestnut hair crown + swept bangs + braided tail + brass hairpin
  ctx.fillStyle = '#4e2918';
  ctx.beginPath();
  ctx.arc(-2, -141, 17, Math.PI * 0.72, Math.PI * 2.02);
  ctx.quadraticCurveTo(8, -152, -15, -135);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-18, -126, 6, 12, 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.sunGold;
  ctx.beginPath();
  ctx.arc(-9, -148, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden rim highlight
  ctx.strokeStyle = 'rgba(255, 232, 145, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1, -138, 15, -0.7, 0.65);
  ctx.stroke();

  ctx.restore();
}

function drawOrin(ctx, x, y, facing, time) {
  const breath = Math.sin(time * 1.5) * 1;
  drawGroundedShadow(ctx, x, y, 25);

  ctx.save();
  ctx.translate(x, y - breath);
  ctx.scale(facing, 1);
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';

  // Carved walnut cane
  ctx.strokeStyle = '#5c341a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(19, -58);
  ctx.lineTo(23, 0);
  ctx.stroke();
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;

  // Tailored cream-ochre glassmaster coat
  const coatG = ctx.createLinearGradient(-18, -120, 18, -8);
  coatG.addColorStop(0, '#edd8ab');
  coatG.addColorStop(1, '#d3b57e');
  ctx.fillStyle = coatG;
  ctx.beginPath();
  ctx.moveTo(-19, -8);
  ctx.lineTo(-15, -118);
  ctx.lineTo(15, -118);
  ctx.lineTo(20, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Olive-sage shawl collar
  ctx.fillStyle = '#5e7a43';
  ctx.beginPath();
  ctx.moveTo(-15, -118);
  ctx.lineTo(0, -82);
  ctx.lineTo(15, -118);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Expressive head (upper face stays warm & completely uncovered!)
  ctx.fillStyle = '#e7b38b';
  ctx.beginPath();
  ctx.arc(0, -138, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neat tapered silver beard along jaw only
  ctx.fillStyle = '#eee6d6';
  ctx.beginPath();
  ctx.moveTo(-9, -130);
  ctx.quadraticCurveTo(2, -108, 14, -128);
  ctx.quadraticCurveTo(5, -123, -9, -130);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye & round copper spectacles
  ctx.fillStyle = '#28150b';
  ctx.beginPath();
  ctx.arc(7, -140, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b97434';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(7, -140, 5, 0, Math.PI * 2);
  ctx.stroke();

  // Silver hair crown
  ctx.fillStyle = '#dfd8ca';
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-1, -142, 16.5, Math.PI * 0.88, Math.PI * 2.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBram(ctx, x, y, facing, time) {
  const breath = Math.sin(time * 1.8 + 1) * 1.1;
  drawGroundedShadow(ctx, x, y, 27);

  ctx.save();
  ctx.translate(x, y - breath);
  ctx.scale(facing, 1);
  ctx.strokeStyle = '#28150b';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';

  // Heavy trousers & boots
  ctx.fillStyle = '#472c20';
  ctx.fillRect(-13, -54, 26, 52);
  ctx.strokeRect(-13, -54, 26, 52);

  // Terracotta tunic with rolled sleeves
  ctx.fillStyle = '#c86039';
  ctx.beginPath();
  ctx.roundRect(-19, -126, 38, 48, 8);
  ctx.fill();
  ctx.stroke();

  // Indigo leather glassblower apron
  const apG = ctx.createLinearGradient(-14, -118, 16, -14);
  apG.addColorStop(0, '#365a7e');
  apG.addColorStop(1, '#243f5a');
  ctx.fillStyle = apG;
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(-13, -118);
  ctx.lineTo(13, -118);
  ctx.lineTo(16, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#dfa074';
  ctx.beginPath();
  ctx.arc(0, -146, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye & brow
  ctx.fillStyle = '#28150b';
  ctx.beginPath();
  ctx.arc(7, -148, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Dark hair & tidy chin beard
  ctx.fillStyle = '#382217';
  ctx.beginPath();
  ctx.arc(-2, -150, 16.5, Math.PI * 0.85, Math.PI * 2.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-8, -138);
  ctx.quadraticCurveTo(4, -124, 14, -137);
  ctx.quadraticCurveTo(4, -133, -8, -138);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim highlight
  ctx.strokeStyle = 'rgba(255, 198, 92, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, -122);
  ctx.lineTo(-15, -18);
  ctx.stroke();

  ctx.restore();
}

export function renderCharacters(ctx, state, time) {
  const scene = SCENE_DATA[state.scene];
  const actors = [];

  // In finale, Orin, Tala, and Bram stand together left of the Finale Card (x < 770)
  if (state.scene === 'terrace' && state.flags.solsticeAwakened) {
    actors.push({ kind: 'orin', x: 305, y: 510, facing: 1 });
    actors.push({ kind: 'bram', x: 675, y: 510, facing: -1 });
  } else if (scene?.npcs) {
    for (const npc of scene.npcs) {
      actors.push({ kind: npc.id, x: npc.x, y: npc.y, facing: npc.facing });
    }
  }

  actors.push({
    kind: 'tala',
    x: state.tala.x,
    y: state.tala.y,
    facing: state.tala.facing,
  });

  actors.sort((a, b) => a.y - b.y);

  for (const a of actors) {
    if (a.kind === 'tala') {
      drawTala(ctx, a.x, a.y, a.facing, state.tala.walkPhase, state.tala.walking, state.selectedItem);
    } else if (a.kind === 'orin') {
      drawOrin(ctx, a.x, a.y, a.facing, time);
    } else if (a.kind === 'bram') {
      drawBram(ctx, a.x, a.y, a.facing, time);
    }
  }
}

export function renderSpeakerPortrait(ctx, speakerId, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = speakerId === 'orin' ? '#5c7242' : speakerId === 'bram' ? '#2c4c6b' : '#b85c35';
  ctx.fill();
  ctx.clip();

  // Head
  ctx.fillStyle = speakerId === 'bram' ? '#df9f74' : '#efbd95';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, r * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#26140b';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  if (speakerId === 'orin') {
    ctx.fillStyle = '#dfd8ca';
    ctx.beginPath();
    ctx.arc(cx, cy - 5, r * 0.56, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eee6d6';
    ctx.beginPath();
    ctx.arc(cx, cy + 16, r * 0.44, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#b97434';
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 2, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 2, 4.5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (speakerId === 'bram') {
    ctx.fillStyle = '#382217';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r * 0.58, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 17, r * 0.4, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#26140b';
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 2, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4e2918';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r * 0.6, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = PALETTE.sunGold;
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26140b';
    ctx.beginPath();
    ctx.arc(cx - 4, cy + 3, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  ctx.save();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
