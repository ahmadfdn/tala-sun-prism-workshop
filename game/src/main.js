// Game bootstrap, main animation loop, actor stepping, and deterministic URL preset hook.

import { createAudioEngine } from './audio.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { attachInput, updateHoverState } from './input.js';
import { applyPresetState } from './puzzles.js';
import { createAtmosphere, renderAtmosphere, updateAtmosphere } from './renderAtmosphere.js';
import { renderCharacters } from './renderCharacters.js';
import {
  loadSceneAssets,
  renderDynamicProps,
  renderHotspotHighlights,
  renderPrismBeams,
  renderSceneBackground,
} from './renderScene.js';
import {
  renderContextualCursor,
  renderDialogueBar,
  renderFinaleCard,
  renderHUD,
  renderInventoryStrip,
  renderJournalModal,
} from './renderUI.js';
import { createInitialState } from './state.js';

function updateCharacterMovement(state, dt) {
  const t = state.tala;
  if (!t.walking) return;
  const dx = t.targetX - t.x;
  const dy = t.targetY - t.y;
  const dist = Math.hypot(dx, dy);
  const step = t.speed * dt;
  if (dist <= step) {
    t.x = t.targetX;
    t.y = t.targetY;
    t.walking = false;
    const action = t.pendingAction;
    t.pendingAction = null;
    if (action) action();
  } else {
    t.x += (dx / dist) * step;
    t.y += (dy / dist) * step;
    t.walkPhase += dt * 4.5;
  }
}

export async function startGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const audio = createAudioEngine();
  const assets = loadSceneAssets();
  const atmosphere = createAtmosphere();

  let state = createInitialState();
  const params = new URLSearchParams(window.location.search);
  const preset = params.get('preset');
  if (preset) {
    applyPresetState(state, preset);
  }
  updateHoverState(state);

  function resetGame() {
    const fresh = createInitialState();
    Object.assign(state, fresh);
    updateHoverState(state);
  }

  attachInput(canvas, state, audio, resetGame);

  // Expose read-only inspection helper for offline verification & playtests
  window.__SUN_PRISM_STATE__ = () => state;

  await assets.readyPromise;

  let lastTs = performance.now();
  let elapsed = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    elapsed += dt;

    if (state.ui.toastTimer > 0) state.ui.toastTimer = Math.max(0, state.ui.toastTimer - dt);
    if (state.ui.chimeRingTimer > 0) state.ui.chimeRingTimer = Math.max(0, state.ui.chimeRingTimer - dt);

    updateCharacterMovement(state, dt);
    updateAtmosphere(atmosphere, dt, state.scene);

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderSceneBackground(ctx, assets, state);
    renderDynamicProps(ctx, state, elapsed);
    renderPrismBeams(ctx, state, elapsed);
    renderAtmosphere(ctx, atmosphere, state, elapsed);
    renderCharacters(ctx, state, elapsed);
    renderHotspotHighlights(ctx, state, elapsed);
    renderHUD(ctx, state);
    renderDialogueBar(ctx, state);
    renderInventoryStrip(ctx, state);
    renderJournalModal(ctx, state);
    renderFinaleCard(ctx, state);
    renderContextualCursor(ctx, state);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

startGame();
