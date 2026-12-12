/**
 * Synthesised period instruments. Plucked strings use Karplus-Strong computed into buffers
 * (with an allpass for exact tuning), cached per context. Bowed and blown instruments are
 * oscillators through body or reed formants. Every note ends at zero (no clicks).
 */
import { midiToHz, pulseWave, harmonicWave, type Synth } from '../engine/synth';
import { Rng } from '../engine/rng';

export const INSTRUMENTS = ['guitar', 'banjo', 'fiddle', 'harmonica', 'piano', 'jaw_harp', 'double_bass', 'drums', 'accordion', 'cornet'] as const;
export type InstrumentId = (typeof INSTRUMENTS)[number];
export const DRUMS = ['kick', 'stomp', 'snare', 'brush', 'rim', 'shaker', 'tambourine', 'clap', 'spoons'] as const;

interface KsOpts {
  decay: number; // seconds to -60 dB (approx)
  bright: number; // 0..1 excitation brightness
  pick: number; // pick position 0..0.5 (comb on the excitation)
  damp: number; // loop lowpass blend 0..1 (0 = plain average)
}

const KS_CACHE = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();

/** Karplus-Strong plucked string into a buffer (deterministic). */
export function ksBuffer(ctx: BaseAudioContext, hz: number, dur: number, o: KsOpts, seed = 1): AudioBuffer {
  let m = KS_CACHE.get(ctx);
  if (!m) KS_CACHE.set(ctx, (m = new Map()));
  const key = `${hz.toFixed(2)}|${dur}|${o.decay}|${o.bright}|${o.pick}|${o.damp}|${seed}`;
  const hit = m.get(key);
  if (hit) return hit;
  const sr = ctx.sampleRate;
  const n = Math.ceil(sr * dur);
  const b = ctx.createBuffer(1, n, sr);
  const out = b.getChannelData(0);
  // Loop delay = sr/hz - 0.5 (averaging filter delay); integer part + allpass fraction.
  const total = sr / hz - 0.5;
  const N = Math.max(2, Math.floor(total));
  const frac = total - N;
  const C = (1 - frac) / (1 + frac);
  const line = new Float32Array(N);
  const rng = new Rng(seed * 9973 + Math.round(hz * 10));
  // Excitation: noise, lowpassed by brightness, combed by pick position.
  let lp = 0;
  const exc = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const w = rng.next() * 2 - 1;
    lp += (0.15 + 0.85 * o.bright) * (w - lp);
    exc[i] = lp;
  }
  const pickD = Math.max(1, Math.round(N * o.pick));
  let mean = 0;
  for (let i = 0; i < N; i++) {
    line[i] = exc[i] - (i >= pickD ? exc[i - pickD] : 0) * 0.9;
    mean += line[i];
  }
  mean /= N;
  for (let i = 0; i < N; i++) line[i] -= mean;
  // Loop gain per period for the requested decay.
  const g = Math.pow(0.001, 1 / (hz * o.decay));
  let idx = 0;
  let prev = 0;
  let apX = 0, apY = 0;
  let peak = 1e-9;
  for (let i = 0; i < n; i++) {
    const cur = line[idx];
    // Damped averaging lowpass in the loop.
    const avg = (1 - o.damp) * 0.5 * (cur + prev) + o.damp * (0.25 * cur + 0.5 * prev + 0.25 * apX);
    prev = cur;
    // First-order allpass for the fractional delay.
    const y = C * avg + apX - C * apY;
    apX = avg;
    apY = y;
    const v = y * g;
    line[idx] = v;
    idx = (idx + 1) % N;
    out[i] = cur;
    const a = Math.abs(cur);
    if (a > peak) peak = a;
  }
  // Normalise and fade the last 30 ms to zero.
  const k = 0.8 / peak;
  const f = Math.min(n, Math.floor(sr * 0.03));
  for (let i = 0; i < n; i++) out[i] *= k * (i >= n - f ? (n - i) / f : 1);
  m.set(key, b);
  return b;
}

export interface NoteOpts {
  pan?: number;
  /** Seed for per-note variation of plucks (KS excitation). */
  seed?: number;
}

/** Play one note. `at` and `dur` in the synth's local seconds; vel 0..1. Returns local end. */
export function playNote(s: Synth, inst: InstrumentId | string, at: number, pitch: number | string, dur: number, vel: number, dest: AudioNode, o: NoteOpts = {}): number {
  const v = Math.max(0.05, Math.min(1, vel));
  if (inst === 'drums' || typeof pitch === 'string') return drum(s, String(pitch), at, v, dest);
  const hz = midiToHz(pitch);
  const r = s.rng;
  switch (inst) {
    case 'guitar': {
      const decay = Math.min(4, 2.2 * Math.pow(220 / hz, 0.3));
      const b = ksBuffer(s.ctx, hz, Math.min(dur + 0.6, decay), { decay, bright: 0.35 + 0.4 * v, pick: 0.18, damp: 0.3 }, (o.seed ?? 1) % 4);
      return s.buffer({ at, buffer: b, env: [[0, 1], [Math.max(0.05, dur), 1], [Math.max(0.05, dur) + 0.12, 0]], gain: 0.55 * v, dest, filters: [{ type: 'peaking', f: 220, q: 1.2, gain: 5 }, { type: 'lowpass', f: 3500 + 3000 * v }], pan: o.pan });
    }
    case 'banjo': {
      const decay = Math.min(1.6, 0.9 * Math.pow(300 / hz, 0.2));
      const b = ksBuffer(s.ctx, hz, Math.min(dur + 0.4, decay), { decay, bright: 0.85, pick: 0.08, damp: 0.05 }, (o.seed ?? 1) % 4);
      s.noise({ at, env: { a: 0.0005, d: 0.008 }, gain: 0.06 * v, filters: [{ type: 'bandpass', f: 3000, q: 1 }], dest, pan: o.pan });
      return s.buffer({ at, buffer: b, env: [[0, 1], [Math.max(0.05, dur), 1], [Math.max(0.05, dur) + 0.08, 0]], gain: 0.5 * v, dest, filters: [{ type: 'peaking', f: 1100, q: 1.5, gain: 8 }, { type: 'highpass', f: 150 }], pan: o.pan });
    }
    case 'double_bass': {
      const decay = 1.8;
      const b = ksBuffer(s.ctx, hz, Math.min(dur + 0.3, decay), { decay, bright: 0.25 + 0.2 * v, pick: 0.25, damp: 0.6 }, (o.seed ?? 1) % 4);
      s.noise({ at, color: 'pink', env: { a: 0.001, d: 0.03 }, gain: 0.08 * v, filters: [{ type: 'lowpass', f: 600 }], dest });
      return s.buffer({ at, buffer: b, env: [[0, 1], [Math.max(0.05, dur), 1], [Math.max(0.05, dur) + 0.1, 0]], gain: 0.9 * v, dest, filters: [{ type: 'lowpass', f: 900 }, { type: 'peaking', f: 110, q: 1, gain: 4 }], pan: o.pan });
    }
    case 'piano': {
      // Upright, slightly out of tune: three detuned strings, hammer thump, decay by register.
      const sustain = Math.min(dur, 3);
      const decay = Math.min(4, 2.5 * Math.pow(262 / hz, 0.5));
      const amps = [1, 0.55, 0.35, 0.22, 0.14, 0.09, 0.06, 0.04, 0.025, 0.015];
      const wave = harmonicWave(s.ctx, 'piano', amps);
      const end = at + sustain + 0.18;
      const g = s.group({ dest, filters: [{ type: 'lowpass', f: Math.min(9000, hz * (3 + 9 * v)), fEnd: Math.max(hz * 2, 900), fTime: Math.min(1.5, decay), q: 0.5 }], pan: o.pan });
      const envPts: Array<[number, number]> = [[0, 0], [0.003, 1], [Math.min(sustain, decay) * 0.25, 0.55], [sustain, Math.max(0.05, Math.exp(-sustain / (decay * 0.5)))], [sustain + 0.18, 0]];
      for (const c of [-6, 1, 7]) s.tone({ at, wave, f: hz, detune: c + r.range(-1.5, 1.5), env: envPts, gain: 0.12 * v, dest: g });
      s.noise({ at, color: 'pink', env: { a: 0.0008, d: 0.03 }, gain: 0.1 * v, filters: [{ type: 'bandpass', f: Math.min(4000, hz * 4), q: 1 }], dest });
      return end;
    }
    case 'fiddle': {
      // Bowed: sawtooth with delayed vibrato, bow noise, body resonances.
      const a = 0.06;
      const len = Math.max(0.08, dur);
      const g = s.group({ dest, filters: [{ type: 'peaking', f: 450, q: 2, gain: 6 }, { type: 'peaking', f: 1050, q: 2, gain: 5 }, { type: 'peaking', f: 2900, q: 2, gain: 4 }, { type: 'lowpass', f: 5500 }, { type: 'highpass', f: 190 }], pan: o.pan });
      const env: Array<[number, number]> = [[0, 0], [a, 0.8], [Math.max(a + 0.01, len - 0.05), 0.65], [len + 0.1, 0]];
      s.tone({ at, type: 'sawtooth', fPoints: [[0, hz * 0.985], [0.05, hz], [len + 0.1, hz]], env, gain: 0.18 * v, dest: g, vib: len > 0.35 ? { rate: r.vary(5.6, 0.05), depth: 14 } : undefined });
      s.tone({ at, type: 'sawtooth', f: hz, detune: 6, env, gain: 0.06 * v, dest: g });
      s.noise({ at, env: env.map(([t, x]) => [t, x * 0.25] as [number, number]), gain: 0.25 * v, filters: [{ type: 'bandpass', f: Math.min(6000, hz * 3), q: 2 }], dest: g });
      return at + len + 0.1;
    }
    case 'harmonica': {
      const len = Math.max(0.08, dur);
      const g = s.group({ dest, filters: [{ type: 'bandpass', f: 1300, q: 0.7 }, { type: 'peaking', f: 2600, q: 2, gain: 6 }], pan: o.pan });
      const env: Array<[number, number]> = [[0, 0], [0.035, 0.9], [len, 0.75], [len + 0.08, 0]];
      s.tone({ at, wave: pulseWave(s.ctx, 0.3), fPoints: [[0, hz * 0.97], [0.06, hz], [len + 0.08, hz]], env, gain: 0.35 * v, dest: g, vib: len > 0.5 ? { rate: 5, depth: 12 } : undefined });
      s.noise({ at, env: env.map(([t, x]) => [t, x * 0.12] as [number, number]), filters: [{ type: 'bandpass', f: hz * 2, q: 3 }], dest: g });
      return at + len + 0.08;
    }
    case 'accordion': {
      const len = Math.max(0.08, dur);
      const g = s.group({ dest, filters: [{ type: 'lowpass', f: 2800 }, { type: 'peaking', f: 1200, q: 1, gain: 4 }], pan: o.pan });
      const env: Array<[number, number]> = [[0, 0], [0.04, 0.8], [len, 0.75], [len + 0.06, 0]];
      s.tone({ at, wave: pulseWave(s.ctx, 0.35), f: hz, detune: -4, env, gain: 0.18 * v, dest: g });
      s.tone({ at, wave: pulseWave(s.ctx, 0.35), f: hz, detune: 4, env, gain: 0.18 * v, dest: g });
      return at + len + 0.06;
    }
    case 'cornet': {
      const len = Math.max(0.08, dur);
      const g = s.group({ dest, filters: [{ type: 'lowpass', f: 1200 + 1800 * v, q: 1 }, { type: 'peaking', f: 1100, q: 1.5, gain: 4 }], pan: o.pan });
      const env: Array<[number, number]> = [[0, 0], [0.03, 0.9], [len, 0.7], [len + 0.07, 0]];
      s.tone({ at, type: 'sawtooth', fPoints: [[0, hz * 0.97], [0.04, hz], [len + 0.07, hz]], env, gain: 0.2 * v, dest: g, vib: len > 0.5 ? { rate: 5, depth: 8 } : undefined });
      return at + len + 0.07;
    }
    case 'jaw_harp': {
      // A fixed low drone (the key root) whose mouth resonance selects the overtone = the note.
      const root = 98; // drone at G2; pieces using the jaw harp are written around G
      const len = Math.max(0.1, dur);
      s.tone({ at, wave: pulseWave(s.ctx, 0.07, 60), f: root, env: [[0, 0], [0.004, 0.9], [0.12, 0.45], [len, 0.3], [len + 0.06, 0]], gain: 0.4 * v, dest, filters: [{ type: 'bandpass', f: hz, q: 9 }, { type: 'peaking', f: hz * 2, q: 6, gain: 6 }], pan: o.pan });
      return s.tone({ at, wave: pulseWave(s.ctx, 0.07, 60), f: root, env: [[0, 0], [0.004, 0.3], [len, 0.08], [len + 0.06, 0]], gain: 0.25 * v, dest, filters: [{ type: 'lowpass', f: 400 }], pan: o.pan });
    }
    default:
      return s.tone({ at, f: hz, env: [[0, 0], [0.01, 0.5], [dur, 0.4], [dur + 0.05, 0]], gain: 0.3 * v, dest });
  }
}

function drum(s: Synth, name: string, at: number, v: number, dest: AudioNode): number {
  const r = s.rng;
  switch (name) {
    case 'kick':
      s.noise({ at, env: { a: 0.0005, d: 0.01 }, gain: 0.25 * v, filters: [{ type: 'bandpass', f: 1800, q: 1 }], dest });
      return s.tone({ at, f: 115, fEnd: 48, fTime: 0.12, env: { a: 0.002, d: 0.3 }, gain: 0.9 * v, dest });
    case 'stomp':
      // Boot on a wooden stage.
      s.tone({ at, f: r.vary(150, 0.05), fEnd: 70, fTime: 0.06, env: { a: 0.002, d: 0.16 }, gain: 0.8 * v, dest });
      s.noise({ at, color: 'pink', env: { a: 0.001, d: 0.06 }, gain: 0.5 * v, filters: [{ type: 'bandpass', f: 400, q: 1.2 }], dest });
      return s.modal({ at, freqs: [r.vary(240, 0.05), 610], decays: [0.08, 0.04], gain: 0.25 * v, dest });
    case 'snare':
      s.tone({ at, f: 195, fEnd: 170, fTime: 0.05, env: { a: 0.001, d: 0.09 }, gain: 0.3 * v, dest });
      return s.noise({ at, env: { a: 0.0008, d: 0.16 }, gain: 0.55 * v, filters: [{ type: 'bandpass', f: 3200, q: 0.7 }], dest });
    case 'brush':
      return s.noise({ at, env: [[0, 0], [0.02, 0.35 * v], [0.16, 0]], filters: [{ type: 'bandpass', f: 4200, q: 0.6 }], dest });
    case 'rim':
      return s.modal({ at, freqs: [r.vary(1500, 0.03), 2650], decays: [0.03, 0.02], gain: 0.4 * v, dest });
    case 'shaker':
      return s.noise({ at, env: [[0, 0], [0.012, 0.25 * v], [0.06, 0]], filters: [{ type: 'highpass', f: 5000 }], dest });
    case 'tambourine':
      s.noise({ at, env: { a: 0.001, d: 0.12 }, gain: 0.25 * v, filters: [{ type: 'highpass', f: 6000 }], dest });
      return s.modal({ at, freqs: [5200, 6900, 8400].map((f) => r.vary(f, 0.03)), decays: 0.12, gain: 0.08 * v, dest });
    case 'clap':
      for (let i = 0; i < 3; i++) s.noise({ at: at + i * 0.009, env: { a: 0.0006, d: 0.012 }, gain: 0.4 * v, filters: [{ type: 'bandpass', f: 1300, q: 1 }], dest });
      return s.noise({ at: at + 0.027, env: { a: 0.0008, d: 0.08 }, gain: 0.4 * v, filters: [{ type: 'bandpass', f: 1300, q: 1 }], dest });
    case 'spoons':
      s.modal({ at, freqs: [r.vary(2400, 0.04), 4100], decays: 0.03, gain: 0.3 * v, dest });
      return s.modal({ at: at + 0.035, freqs: [r.vary(2200, 0.04), 3900], decays: 0.03, gain: 0.22 * v, dest });
    default:
      return s.noise({ at, env: { a: 0.001, d: 0.05 }, gain: 0.3 * v, dest });
  }
}
