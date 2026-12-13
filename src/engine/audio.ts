// Synthesised retro sound effects (Web Audio, no audio files needed).
import { load, save } from './storage';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
export const audioState = { sfx: load('sfx', true) };
const listeners = new Set<() => void>();
export const onAudioChange = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
const emit = () => listeners.forEach((f) => f());

function ac() {
  if (!ctx) {
    try {
      const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new A();
      // louder overall level, with a compressor so stacked notes never distort
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
      comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 2.2; master.connect(comp);
    } catch { return null; }
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

// ---------- Unlocking audio ----------
// Browsers only allow sound after a user gesture. Laptops (keyboard/mouse), iPads and phones each fire different
// first events, so listen to all of them and keep trying until the audio context is actually running.
// On iOS/iPadOS a silent buffer must be played inside the gesture, and audioSession "playback" lets the
// effects play even when the device's silent switch is on.
let unlocked = false;
function unlockFromGesture() {
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  try { if (nav.audioSession) nav.audioSession.type = 'playback'; } catch { /* not supported */ }
  const a = ac(); if (!a) return;
  try {
    const src = a.createBufferSource(); src.buffer = a.createBuffer(1, 1, 22050);
    src.connect(a.destination); src.start(0);
  } catch { /* ignore */ }
  const done = () => {
    if (a.state !== 'running' || unlocked) return;
    unlocked = true;
    for (const ev of GESTURES) window.removeEventListener(ev, unlockFromGesture, true);
  };
  a.resume().then(done, () => {});
  done();
}
const GESTURES = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown'] as const;
if (typeof window !== 'undefined') {
  for (const ev of GESTURES) window.addEventListener(ev, unlockFromGesture, { capture: true, passive: true });
  // Safari suspends ("interrupted") audio when the tab is hidden; resume when it comes back
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });
}

function tone(freq: number, dur: number, { type = 'square' as OscillatorType, vol = 0.06, at = 0, slide = 0 } = {}) {
  const a = ac(); if (!a || !master) return;
  const t = a.currentTime + at;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur: number, { vol = 0.05, at = 0, from = 800, to = 3000 } = {}) {
  const a = ac(); if (!a || !master) return;
  const t = a.currentTime + at;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t);
}

const play = (f: () => void) => { if (audioState.sfx) f(); };
export const sfx = {
  blip: () => play(() => tone(880, 0.06, { vol: 0.03 })),
  select: () => play(() => { tone(660, 0.07, { vol: 0.04 }); tone(990, 0.09, { vol: 0.04, at: 0.06 }); }),
  open: () => play(() => { tone(523, 0.08, { vol: 0.04, type: 'triangle' }); tone(784, 0.12, { vol: 0.04, type: 'triangle', at: 0.07 }); }),
  close: () => play(() => { tone(784, 0.07, { vol: 0.035, type: 'triangle' }); tone(523, 0.1, { vol: 0.035, type: 'triangle', at: 0.06 }); }),
  deny: () => play(() => { tone(180, 0.12, { vol: 0.05 }); tone(140, 0.16, { vol: 0.05, at: 0.1 }); }),
  start: () => play(() => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, { vol: 0.05, at: i * 0.07 }))),
  warp: () => play(() => { tone(200, 1.0, { type: 'sawtooth', vol: 0.03, slide: 1400 }); noise(1.0, { vol: 0.05, from: 300, to: 5000 }); }),
  page: () => play(() => noise(0.22, { vol: 0.06, from: 2500, to: 900 })),
  unlock: () => play(() => [659, 784, 988, 1319].forEach((f, i) => tone(f, i === 3 ? 0.35 : 0.1, { vol: 0.05, at: i * 0.09, type: 'square' }))),
  type: () => play(() => tone(1200 + Math.random() * 200, 0.02, { vol: 0.012 })),
  complete: () => play(() => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.6 : 0.12, { vol: 0.05, at: i * 0.12, type: i % 2 ? 'triangle' : 'square' }))),
};

/** Call from a user gesture (click / key) to make sure audio is running. */
export function unlockAudio() { unlockFromGesture(); }

export function setSfx(on: boolean) { audioState.sfx = on; save('sfx', on); emit(); if (on) sfx.blip(); }
