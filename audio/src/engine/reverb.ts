/**
 * Procedural environment tails. Each environment is an impulse response built from:
 * early reflections, discrete echoes (terrain slap, canyon walls, facades) and a diffuse,
 * frequency-damped noise tail. One convolver is active; switching environment crossfades.
 */
import { Rng } from './rng';
import type { EnvironmentId } from './types';

export interface EnvironmentSpec {
  id: EnvironmentId;
  description: string;
  /** Diffuse tail decay time to -60 dB (s). */
  rt60: number;
  /** Diffuse tail level. */
  diffuse: number;
  /** Delay before the diffuse tail starts (s). */
  predelay: number;
  /** High-frequency damping 0..1: how fast highs die relative to lows. */
  damping: number;
  /** Discrete reflections: [time s, gain, lowpass Hz]. */
  echoes: Array<[number, number, number]>;
  /** IR length (s). */
  length: number;
  /** How much a sound's send is scaled in this environment. */
  sendScale: number;
}

export const ENVIRONMENTS: Record<EnvironmentId, EnvironmentSpec> = {
  open_plain: {
    id: 'open_plain',
    description: 'Open prairie: almost no diffuse field, sparse terrain slaps 0.25-1.2 s through a 2 kHz lowpass.',
    rt60: 0.5,
    diffuse: 0.05,
    predelay: 0.02,
    damping: 0.8,
    echoes: [
      [0.27, 0.22, 2000],
      [0.55, 0.14, 1700],
      [0.83, 0.1, 1400],
      [1.18, 0.07, 1100],
    ],
    length: 1.8,
    sendScale: 1,
  },
  canyon: {
    id: 'canyon',
    description: 'Canyon: 4 distinct wall echoes 0.3-0.9 s apart, each -6 dB, over a long thin tail.',
    rt60: 1.8,
    diffuse: 0.08,
    predelay: 0.03,
    damping: 0.6,
    echoes: [
      [0.38, 0.5, 3500],
      [0.95, 0.25, 2600],
      [1.6, 0.125, 2000],
      [2.3, 0.0625, 1500],
      [2.75, 0.04, 1200],
    ],
    length: 3.4,
    sendScale: 1.2,
  },
  forest: {
    id: 'forest',
    description: 'Forest: short diffuse scatter from trunks (0.8 s), darkened by foliage.',
    rt60: 0.8,
    diffuse: 0.28,
    predelay: 0.008,
    damping: 0.85,
    echoes: [
      [0.04, 0.12, 5000],
      [0.07, 0.1, 4500],
      [0.11, 0.08, 4000],
      [0.16, 0.06, 3500],
    ],
    length: 1.3,
    sendScale: 1,
  },
  street: {
    id: 'street',
    description: 'Town street: facade slapback 60-140 ms plus a short tail.',
    rt60: 0.9,
    diffuse: 0.14,
    predelay: 0.01,
    damping: 0.55,
    echoes: [
      [0.065, 0.42, 6000],
      [0.13, 0.28, 5000],
      [0.21, 0.14, 4000],
      [0.33, 0.08, 3000],
    ],
    length: 1.4,
    sendScale: 1,
  },
  interior: {
    id: 'interior',
    description: 'Small wooden room (saloon, store): early reflections and a 0.35 s tail.',
    rt60: 0.38,
    diffuse: 0.5,
    predelay: 0.003,
    damping: 0.5,
    echoes: [
      [0.007, 0.35, 8000],
      [0.012, 0.3, 7000],
      [0.019, 0.25, 6000],
      [0.027, 0.2, 5000],
    ],
    length: 0.7,
    sendScale: 0.8,
  },
  cave: {
    id: 'cave',
    description: 'Cave or mine: dense, dark, 2.4 s tail with strong early reflections.',
    rt60: 2.4,
    diffuse: 0.55,
    predelay: 0.012,
    damping: 0.75,
    echoes: [
      [0.018, 0.4, 3000],
      [0.041, 0.33, 2500],
      [0.067, 0.26, 2200],
      [0.12, 0.2, 2000],
    ],
    length: 3.2,
    sendScale: 1.1,
  },
};

/** Build a stereo impulse response (pure, deterministic). */
export function buildImpulse(spec: EnvironmentSpec, sampleRate: number, seed = 1): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const n = Math.floor(spec.length * sampleRate);
  const out: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] = [new Float32Array(n), new Float32Array(n)];
  for (let ch = 0; ch < 2; ch++) {
    const rng = new Rng(seed * 7919 + ch * 104729 + n);
    const d = out[ch];
    // Diffuse tail: noise x exponential decay, through a one-pole lowpass whose cutoff falls with time.
    // Normalised so the tail's total energy equals diffuse^2 (diffuse = reverberant/direct amplitude ratio).
    const pre = Math.floor(spec.predelay * sampleRate);
    const tail = new Float32Array(n);
    let lp = 0;
    let e = 0;
    for (let i = pre; i < n; i++) {
      const t = (i - pre) / sampleRate;
      const env = Math.exp((-6.9 * t) / spec.rt60);
      const bright = Math.max(0.03, 1 - spec.damping * Math.min(1, t / spec.rt60) - 0.2 * spec.damping);
      const w = rng.next() * 2 - 1;
      lp += bright * (w - lp);
      const fadeIn = Math.min(1, t / 0.01);
      tail[i] = lp * env * fadeIn;
      e += tail[i] * tail[i];
    }
    const k = spec.diffuse / Math.sqrt(e || 1);
    for (let i = 0; i < n; i++) d[i] += tail[i] * k;
    // Discrete echoes: a reflection is a delayed, lowpassed copy of the direct sound: a main tap
    // (amplitude = gain at low frequencies) plus a few small scattered taps, through a one-pole lowpass.
    for (const [time, gain, lpHz] of spec.echoes) {
      const t = time * (1 + (ch ? 0.012 : -0.012) * rng.next());
      const start = Math.floor(t * sampleRate);
      const spread = Math.floor((0.002 + time * 0.004) * sampleRate);
      const taps = new Float32Array(spread + 600);
      taps[0] = 0.8;
      for (let j = 0; j < 6; j++) taps[1 + Math.floor(rng.next() * spread)] += (rng.next() < 0.5 ? -1 : 1) * 0.25 * rng.next();
      const a = 1 - Math.exp((-2 * Math.PI * lpHz) / sampleRate);
      let y = 0;
      for (let k2 = 0; k2 < taps.length && start + k2 < n; k2++) {
        y += a * (taps[k2] - y);
        d[start + k2] += y * gain;
      }
    }
    // Fade the last 5 % so the IR never ends on a step.
    const f = Math.floor(n * 0.05);
    for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f;
  }
  return out;
}

/** The reverb unit: input -> active convolver (crossfaded) -> output. */
export class EnvironmentReverb {
  readonly input: GainNode;
  readonly output: GainNode;
  private ctx: BaseAudioContext;
  private slots: Array<{ conv: ConvolverNode; gain: GainNode; env: EnvironmentId | null }>;
  private active = 0;
  private cache = new Map<EnvironmentId, AudioBuffer>();
  current: EnvironmentId;

  constructor(ctx: BaseAudioContext, env: EnvironmentId) {
    this.ctx = ctx;
    this.input = ctx.createGain();
    this.output = ctx.createGain();
    this.slots = [0, 1].map(() => {
      const conv = ctx.createConvolver();
      conv.normalize = false;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      this.input.connect(conv);
      conv.connect(gain).connect(this.output);
      return { conv, gain, env: null as EnvironmentId | null };
    });
    this.current = env;
    this.load(0, env);
    this.slots[0].gain.gain.value = ENVIRONMENTS[env].sendScale;
  }

  private ir(env: EnvironmentId): AudioBuffer {
    let b = this.cache.get(env);
    if (b) return b;
    const [l, r] = buildImpulse(ENVIRONMENTS[env], this.ctx.sampleRate, 3);
    b = this.ctx.createBuffer(2, l.length, this.ctx.sampleRate);
    b.copyToChannel(l, 0);
    b.copyToChannel(r, 1);
    this.cache.set(env, b);
    return b;
  }

  private load(slot: number, env: EnvironmentId): void {
    const s = this.slots[slot];
    if (s.env === env) return;
    s.conv.buffer = this.ir(env);
    s.env = env;
  }

  set(env: EnvironmentId, fadeS = 1.0, when = this.ctx.currentTime): void {
    if (env === this.current) return;
    const next = 1 - this.active;
    // A convolver buffer can only be replaced when silent; the idle slot is silent.
    this.slots[next].conv = this.replaceConvolver(next);
    this.load(next, env);
    const a = this.slots[this.active].gain.gain;
    const b = this.slots[next].gain.gain;
    a.cancelScheduledValues(when);
    b.cancelScheduledValues(when);
    a.setValueAtTime(a.value, when);
    b.setValueAtTime(0, when);
    a.linearRampToValueAtTime(0, when + fadeS);
    b.linearRampToValueAtTime(ENVIRONMENTS[env].sendScale, when + fadeS);
    this.active = next;
    this.current = env;
  }

  private replaceConvolver(slot: number): ConvolverNode {
    const s = this.slots[slot];
    try {
      this.input.disconnect(s.conv);
    } catch {
      /* not connected */
    }
    s.conv.disconnect();
    const conv = this.ctx.createConvolver();
    conv.normalize = false;
    this.input.connect(conv);
    conv.connect(s.gain);
    s.env = null;
    return conv;
  }
}
