// Scene background loader, state-reactive prop overlays, refracted prism beams, and hotspot beacons.

import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE, UI_FONT_SANS } from './config.js';
import { SCENE_DATA } from './storyData.js';

export function loadSceneAssets() {
  const images = {};
  let loadedCount = 0;
  const entries = Object.values(SCENE_DATA);
  const readyPromise = Promise.all(
    entries.map(
      (scene) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            images[scene.id] = img;
            loadedCount++;
            resolve(img);
          };
          img.onerror = () => {
            images[scene.id] = null;
            loadedCount++;
            resolve(null);
          };
          img.src = scene.bgAsset;
        }),
    ),
  );
  return {
    images,
    readyPromise,
    isReady: () => loadedCount === entries.length,
  };
}

export function renderSceneBackground(ctx, assets, state) {
  const img = assets.images[state.scene];
  if (img) {
    ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, '#c87e42');
    grad.addColorStop(1, '#6f381f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}

export function renderDynamicProps(ctx, state, time) {
  const f = state.flags;

  if (state.scene === 'courtyard') {
    // Cistern spring water sparkle
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rx = 468 + Math.sin(time * 1.6 + i * 1.9) * 58;
      const ry = 362 + Math.cos(time * 1.3 + i * 1.4) * 8;
      const alpha = 0.35 + 0.35 * Math.sin(time * 3.1 + i);
      ctx.fillStyle = `rgba(255, 248, 200, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    // Cistern sluice state: locked glint vs open flow
    if (f.sluiceUnlocked) {
      ctx.fillStyle = 'rgba(42, 85, 118, 0.72)';
      ctx.beginPath();
      ctx.ellipse(462, 448, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.sunGold;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (!f.tookAmberBlank) {
      const glint = 0.45 + 0.4 * Math.sin(time * 3.4);
      ctx.fillStyle = `rgba(255, 210, 102, ${glint.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(462, 448, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chime shimmer when rung
    if (state.ui.chimeRingTimer > 0) {
      const ringA = Math.min(1, state.ui.chimeRingTimer * 0.5) * 0.6;
      ctx.strokeStyle = `rgba(255, 228, 142, ${ringA.toFixed(2)})`;
      ctx.lineWidth = 2;
      const r = 24 + (2.0 - state.ui.chimeRingTimer) * 28;
      ctx.beginPath();
      ctx.arc(716, 165, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (state.scene === 'furnace') {
    // Living glory-hole fire pulse
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.55 + 0.18 * Math.sin(time * 6.5) + 0.08 * Math.cos(time * 11.2);
    const fire = ctx.createRadialGradient(376, 366, 12, 376, 366, 108);
    fire.addColorStop(0, `rgba(255, 248, 200, ${(pulse * 0.75).toFixed(2)})`);
    fire.addColorStop(0.5, `rgba(255, 172, 60, ${(pulse * 0.45).toFixed(2)})`);
    fire.addColorStop(1, 'rgba(255, 110, 20, 0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.arc(376, 366, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Olive-ash bowl indicator before pickup
    if (!f.tookAshFlux) {
      const ashPulse = 0.35 + 0.25 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(220, 240, 200, ${ashPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(762, 404, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (state.scene === 'terrace') {
    // Copper louver wheel sheen
    ctx.save();
    if (f.louverOiled) {
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(148, 466, 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // East Mirror angle badge
    ctx.fillStyle = 'rgba(35, 20, 13, 0.82)';
    ctx.strokeStyle = f.eastMirrorAngle === 30 ? PALETTE.sunGold : PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(380, 304, 48, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = f.eastMirrorAngle === 30 ? PALETTE.sunGold : PALETTE.parchment;
    ctx.font = `700 12px ${UI_FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${f.eastMirrorAngle}°`, 404, 315);

    // Seated Sun-Prism inside central solstice cradle
    if (f.prismSeated) {
      const bob = Math.sin(time * 2.4) * 3;
      const px = 645;
      const py = 406 + bob;
      ctx.save();
      const glow = ctx.createRadialGradient(px, py, 4, px, py, 44);
      glow.addColorStop(0, 'rgba(255, 248, 195, 0.92)');
      glow.addColorStop(0.55, 'rgba(255, 185, 64, 0.45)');
      glow.addColorStop(1, 'rgba(255, 185, 64, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe585';
      ctx.strokeStyle = '#6c3b14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py - 20);
      ctx.lineTo(px + 16, py + 8);
      ctx.lineTo(px - 16, py + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.moveTo(px, py - 15);
      ctx.lineTo(px + 6, py + 3);
      ctx.lineTo(px - 3, py + 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

export function renderPrismBeams(ctx, state, time) {
  if (state.scene !== 'terrace') return;
  const f = state.flags;
  if (!f.louverOiled) return;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  function drawBeam(x1, y1, x2, y2, width, colorA, colorB) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = width * 2.2;
    ctx.globalAlpha = 0.25 + 0.08 * Math.sin(time * 4);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.lineWidth = width;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawFlare(fx, fy, radius, tint) {
    const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, radius);
    g.addColorStop(0, 'rgba(255, 252, 225, 0.95)');
    g.addColorStop(0.4, tint);
    g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Incoming western sunlight to East Mirror
  drawBeam(40, 295, 405, 360, 8, 'rgba(255, 232, 145, 0.75)', 'rgba(255, 206, 102, 0.85)');
  drawFlare(405, 360, 28, 'rgba(255, 214, 110, 0.65)');

  // East Mirror deflected beam
  if (f.eastMirrorAngle === 30) {
    drawBeam(405, 360, 645, 404, 8, 'rgba(255, 224, 125, 0.88)', 'rgba(255, 190, 75, 0.92)');
  } else if (f.eastMirrorAngle === 60) {
    drawBeam(405, 360, 600, 175, 5, 'rgba(255, 224, 125, 0.65)', 'rgba(255, 190, 75, 0.1)');
  } else {
    drawBeam(405, 360, 495, 480, 5, 'rgba(255, 224, 125, 0.6)', 'rgba(255, 190, 75, 0.1)');
  }

  // Refracted spectrum from seated Sun-Prism to Crown Mirror
  if (f.eastMirrorAngle === 30 && f.prismSeated) {
    drawFlare(645, 404, 38, 'rgba(255, 218, 115, 0.75)');
    drawBeam(645, 404, 902, 282, 10, 'rgba(255, 240, 160, 0.92)', 'rgba(255, 165, 95, 0.88)');
    drawBeam(645, 408, 902, 288, 3.5, 'rgba(130, 210, 255, 0.65)', 'rgba(165, 240, 220, 0.58)');
    drawBeam(645, 400, 902, 276, 3.5, 'rgba(255, 145, 110, 0.55)', 'rgba(255, 200, 130, 0.5)');
  }

  // Full solstice valley beam from Crown Mirror across the valley ridge
  if (f.solsticeAwakened) {
    drawFlare(902, 282, 46, 'rgba(255, 232, 145, 0.88)');
    drawBeam(902, 282, 1280, 165, 14, 'rgba(255, 246, 185, 0.96)', 'rgba(255, 210, 110, 0.4)');
    drawBeam(902, 287, 1280, 178, 4, 'rgba(145, 225, 255, 0.55)', 'rgba(145, 225, 255, 0.15)');
    drawBeam(902, 282, 340, 195, 7, 'rgba(255, 218, 130, 0.6)', 'rgba(255, 245, 200, 0.12)');
  }

  ctx.restore();
}

export function renderHotspotHighlights(ctx, state, time) {
  const scene = SCENE_DATA[state.scene];
  if (!scene || state.ui.finaleOpen) return;
  const hoveredId = state.cursor.hoveredHotspot?.id ?? null;
  const revealAll = state.ui.revealHotspots;

  for (let i = 0; i < scene.hotspots.length; i++) {
    const hs = scene.hotspots[i];
    const isHovered = hs.id === hoveredId;

    // Always draw a crisp subtle diegetic golden beacon diamond so usable hotspots read clearly
    const bx = hs.beacon.x;
    const by = hs.beacon.y;
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.8 + i * 1.1);

    ctx.save();
    const radius = isHovered ? 16 : revealAll ? 14 : 10;
    const glow = ctx.createRadialGradient(bx, by, 2, bx, by, radius * 1.7);
    glow.addColorStop(0, `rgba(255, 232, 145, ${(isHovered ? 0.85 : 0.42 * pulse).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(255, 195, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, radius * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Crisp miniature diamond pip
    const d = isHovered ? 6.5 : 4.8;
    ctx.translate(bx, by);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = isHovered ? '#fff6cc' : `rgba(255, 224, 130, ${(0.72 + 0.25 * pulse).toFixed(2)})`;
    ctx.strokeStyle = 'rgba(43, 24, 14, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-d, -d, d * 2, d * 2);
    ctx.strokeRect(-d, -d, d * 2, d * 2);
    ctx.restore();

    if (isHovered || revealAll) {
      const { x, y, w, h } = hs.bounds;
      ctx.save();
      ctx.strokeStyle = isHovered ? 'rgba(255, 232, 145, 0.9)' : 'rgba(255, 214, 120, 0.55)';
      ctx.lineWidth = isHovered ? 2.2 : 1.5;
      ctx.setLineDash(isHovered ? [] : [6, 5]);
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.stroke();

      if (revealAll && !isHovered) {
        const labelW = ctx.measureText(hs.name).width + 18;
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(35, 20, 13, 0.86)';
        ctx.strokeStyle = PALETTE.brass;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - labelW / 2, by - 32, labelW, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.parchment;
        ctx.font = `600 12px ${UI_FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hs.name, bx, by - 21);
      }
      ctx.restore();
    }
  }
}
