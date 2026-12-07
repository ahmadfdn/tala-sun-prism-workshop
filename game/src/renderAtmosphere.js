// Live atmospheric Canvas 2D effects: god-rays, floating petals/motes, kiln embers, and reduced-motion guard.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function createAtmosphere() {
  const motes = [];
  for (let i = 0; i < 36; i++) {
    motes.push({
      x: ((i * 197) % CANVAS_WIDTH),
      y: ((i * 113) % 560),
      r: 1.6 + (i % 3) * 0.9,
      vx: 8 + (i % 5) * 4,
      vy: -10 - (i % 4) * 5,
      phase: i * 0.7,
      kind: i % 4 === 0 ? 'petal' : 'mote',
    });
  }
  return { motes, reduced: prefersReducedMotion() };
}

export function updateAtmosphere(atmo, dt, sceneId) {
  if (atmo.reduced) return;
  for (const m of atmo.motes) {
    if (sceneId === 'furnace') {
      // Rising amber kiln embers
      m.y += (m.vy * 1.6) * dt;
      m.x += Math.sin(m.phase + m.y * 0.02) * 14 * dt;
      if (m.y < 110) {
        m.y = 465;
        m.x = 290 + ((m.x + 170) % 210);
      }
    } else {
      // Sunlit pollen & olive petals drifting gently right-and-down
      m.x += m.vx * dt;
      m.y += Math.sin(m.phase + m.x * 0.015) * 9 * dt + 4 * dt;
      if (m.x > CANVAS_WIDTH + 20) m.x = -20;
      if (m.y > 540) m.y = 60;
      if (m.y < 40) m.y = 500;
    }
    m.phase += dt * 1.4;
  }
}

export function renderAtmosphere(ctx, atmo, state, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Diagonal golden-hour god-rays
  const sway = atmo.reduced ? 0 : Math.sin(time * 0.45) * 14;
  const rays = state.scene === 'terrace'
    ? [[120, 0, 290, 0, 620, 560, 390, 560], [420, 0, 560, 0, 960, 560, 740, 560]]
    : [[520, 0, 670, 0, 940, 560, 740, 560], [740, 0, 860, 0, 1140, 560, 970, 560]];

  for (let i = 0; i < rays.length; i++) {
    const [x1, y1, x2, y2, x3, y3, x4, y4] = rays[i];
    const g = ctx.createLinearGradient(x1, 0, x3, 540);
    g.addColorStop(0, i === 0 ? 'rgba(255, 240, 175, 0.14)' : 'rgba(255, 224, 130, 0.10)');
    g.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x1 + sway, y1);
    ctx.lineTo(x2 + sway, y2);
    ctx.lineTo(x3 + sway * 1.3, y3);
    ctx.lineTo(x4 + sway * 1.3, y4);
    ctx.closePath();
    ctx.fill();
  }

  // Floating particles
  for (const m of atmo.motes) {
    const shimmer = atmo.reduced ? 0.55 : 0.4 + 0.4 * Math.sin(time * 2.2 + m.phase);
    if (state.scene === 'furnace') {
      ctx.fillStyle = `rgba(255, 168, 64, ${shimmer.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.kind === 'petal' && state.scene === 'courtyard') {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.phase * 0.6);
      ctx.fillStyle = `rgba(255, 205, 155, ${(shimmer * 0.78).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = `rgba(255, 238, 165, ${(shimmer * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
