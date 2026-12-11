// Synthesised retro sound effects and a soft ambient chiptune loop (Web Audio, no audio files needed).
import { load, save } from './storage';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
export const audioState = { sfx: load('sfx', true), music: load('music', true) };
const listeners = new Set<() => void>();
export const onAudioChange = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
const emit = () => listeners.forEach((f) => f());

function ac() {
  if (!ctx) {
    try {
      const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new A();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
    } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, dur: number, { type = 'square' as OscillatorType, vol = 0.06, at = 0, slide = 0, dest = null as AudioNode | null } = {}) {
  const a = ac(); if (!a || !master) return;
  const t = a.currentTime + at;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest ?? master);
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

// ---------- Ambient music: slow arpeggios over soft pad chords ----------
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]];
let timer: number | null = null;
let step = 0;
let nextTime = 0;
function schedule() {
  const a = ctx; if (!a || !musicGain) return;
  while (nextTime < a.currentTime + 0.4) {
    const chord = CHORDS[Math.floor(step / 16) % CHORDS.length];
    const i = step % 16;
    if (i === 0) chord.forEach((f) => tone(f / 2, 3.2, { type: 'triangle', vol: 0.035, at: nextTime - a.currentTime, dest: musicGain }));
    if (i % 2 === 0) {
      const pat = [0, 1, 2, 1, 2, 0, 1, 2];
      const f = chord[pat[(i / 2) % 8]] * (i >= 8 ? 2 : 1) * 2;
      tone(f, 0.25, { type: 'sine', vol: 0.03, at: nextTime - a.currentTime, dest: musicGain });
    }
    step++;
    nextTime += 0.2;
  }
}
function startMusic() {
  const a = ac(); if (!a || !musicGain || timer !== null) return;
  nextTime = a.currentTime + 0.1;
  musicGain.gain.cancelScheduledValues(a.currentTime);
  musicGain.gain.linearRampToValueAtTime(0.55, a.currentTime + 2);
  timer = window.setInterval(schedule, 100);
}
function stopMusic() {
  if (timer !== null) { clearInterval(timer); timer = null; }
  if (ctx && musicGain) musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
}

/** Call from a user gesture (click / key) to unlock audio and start music if enabled. */
export function unlockAudio() { ac(); if (audioState.music) startMusic(); }

export function setSfx(on: boolean) { audioState.sfx = on; save('sfx', on); emit(); if (on) sfx.blip(); }
export function setMusic(on: boolean) { audioState.music = on; save('music', on); emit(); if (on) startMusic(); else stopMusic(); }
