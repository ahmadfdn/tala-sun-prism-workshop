// Offline WebAudio foley synthesizer: chimes, water quench, furnace roar, footsteps, and prism chord.

export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setMuted(next) {
      muted = Boolean(next);
    },
    isMuted() {
      return muted;
    },
    playStep() {
      playTone(135, 0.06, 'triangle', 0.04);
    },
    playPickup() {
      playTone(523.25, 0.14, 'triangle', 0.07, 0);
      playTone(659.25, 0.18, 'sine', 0.07, 0.06);
    },
    playChime() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, i) => playTone(n, 0.9, 'sine', 0.055, i * 0.09));
    },
    playWater() {
      playTone(392, 0.25, 'sine', 0.06, 0);
      playTone(293.66, 0.35, 'triangle', 0.05, 0.08);
    },
    playKiln() {
      playTone(110, 0.45, 'sawtooth', 0.045, 0);
      playTone(220, 0.35, 'triangle', 0.05, 0.05);
    },
    playPrismChord() {
      const chord = [440, 554.37, 659.25, 880, 1108.73];
      chord.forEach((f, i) => playTone(f, 1.3, 'sine', 0.045, i * 0.04));
    },
  };
}
