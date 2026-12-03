// Emberfall Colony — audio: tiny synthesized sounds, no audio files.
// One clear job: make a short WebAudio bleep for each game event, and stay
// silent until the player has interacted (browsers require a gesture first).

let audioCtx = null;
let muted = false;

function ensureCtx() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  return audioCtx;
}

export function unlockAudio() {
  const ctx = ensureCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function bleep(freq, dur, type, gainValue) {
  if (window.__emberfallMuted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (err) {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playClick() { bleep(660, 0.06, 'triangle', 0.05); }
export function playBuild() { bleep(392, 0.12, 'square', 0.06); bleep(523, 0.16, 'square', 0.05); }
export function playError() { bleep(180, 0.18, 'sawtooth', 0.06); }
export function playEvent() { bleep(523, 0.1, 'sine', 0.06); bleep(784, 0.14, 'sine', 0.05); }
export function playDawn() { bleep(440, 0.2, 'sine', 0.05); bleep(587, 0.2, 'sine', 0.05); }
