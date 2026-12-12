/**
 * Synthesis toolkit. A Synth wraps one triggered sound: it owns an output gain, maps the
 * sound's local time (seconds at normal speed) onto context time with a playback rate (slow
 * motion stretches time and lowers pitch together, like a slowed tape), and builds layers
 * from noise, oscillators, modal resonators, FM pairs and buffers.
 *
 * Every layer's envelope ends at exactly zero, so nothing clicks when it stops.
 */
import { Rng } from './rng';
import type { SoundHandle, SoundParams } from './types';

export type NoiseColor = 'white' | 'pink' | 'brown';

/** Envelope: percussive {a, h, d} (d = time to -60 dB) or explicit [time, value] points. */
export type Env = { a?: number; h?: number; d: number; peak?: number; lin?: boolean } | ReadonlyArray<readonly [number, number]>;

export interface FilterSpec {
  type: BiquadFilterType;
  f: number;
  q?: number;
  gain?: number;
  /** Glide the cutoff to fEnd over fTime seconds (local time) from the layer start. */
  fEnd?: number;
  fTime?: number;
}

interface LayerBase {
  at?: number;
  env: Env;
  gain?: number;
  filters?: FilterSpec[];
  dest?: AudioNode;
  pan?: number;
  /** Soft saturation drive (1 = gentle, 4 = hard). */
  drive?: number;
}

export interface NoiseLayer extends LayerBase {
  color?: NoiseColor;
  /** Extra playback rate for the noise buffer (lower = darker grain). */
  rate?: number;
}

export interface ToneLayer extends LayerBase {
  type?: OscillatorType;
  wave?: PeriodicWave;
  /** Start frequency (Hz). Optional when fPoints is given. */
  f?: number;
  /** Frequency glide: to fEnd over fTime (exponential unless fLin). */
  fEnd?: number;
  fTime?: number;
  fLin?: boolean;
  /** Explicit frequency contour [time, Hz]. Overrides fEnd. */
  fPoints?: ReadonlyArray<readonly [number, number]>;
  detune?: number;
  /** Vibrato: rate Hz, depth in cents. */
  vib?: { rate: number; depth: number };
  /** Amplitude modulation: rate Hz, depth 0..1. */
  am?: { rate: number; depth: number; type?: OscillatorType };
}

const NOISE = new WeakMap<BaseAudioContext, Record<NoiseColor, AudioBuffer>>();
const CURVES = new Map<number, Float32Array<ArrayBuffer>>();
const WAVES = new WeakMap<BaseAudioContext, Map<string, PeriodicWave>>();

/** Shared 4-second noise loops per context (fixed seed: identical offline and live). */
export function noiseBuffers(ctx: BaseAudioContext): Record<NoiseColor, AudioBuffer> {
  let n = NOISE.get(ctx);
  if (n) return n;
  const len = Math.floor(ctx.sampleRate * 4);
  const rng = new Rng(0x5eed);
  const make = (gen: () => number): AudioBuffer => {
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let sum = 0;
    for (let i = 0; i < len; i++) {
      d[i] = gen();
      sum += d[i];
    }
    const mean = sum / len;
    let sq = 0;
    for (let i = 0; i < len; i++) {
      d[i] -= mean;
      sq += d[i] * d[i];
    }
    const k = 0.35 / Math.sqrt(sq / len);
    for (let i = 0; i < len; i++) d[i] = Math.max(-1, Math.min(1, d[i] * k));
    // Crossfade the loop seam so looping noise never clicks.
    const fade = 512;
    for (let i = 0; i < fade; i++) {
      const w = i / fade;
      d[i] = d[i] * w + d[len - fade + i] * (1 - w);
    }
    return b;
  };
  const white = make(() => rng.next() * 2 - 1);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  const pink = make(() => {
    const w = rng.next() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    const o = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
    b6 = w * 0.115926;
    return o;
  });
  let last = 0;
  const brown = make(() => {
    last = (last + 0.02 * (rng.next() * 2 - 1)) * 0.998;
    return last;
  });
  n = { white, pink, brown };
  NOISE.set(ctx, n);
  return n;
}

/** tanh soft-clip curve normalised so ±1 maps to ±1. */
export function softClipCurve(drive: number): Float32Array<ArrayBuffer> {
  const key = Math.round(drive * 100);
  let c = CURVES.get(key);
  if (c) return c;
  const n = 2048;
  c = new Float32Array(n);
  const norm = Math.tanh(drive);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(drive * x) / norm;
  }
  CURVES.set(key, c);
  return c;
}

/** PeriodicWave from harmonic amplitudes (cached per context). */
export function harmonicWave(ctx: BaseAudioContext, key: string, amps: number[]): PeriodicWave {
  let m = WAVES.get(ctx);
  if (!m) WAVES.set(ctx, (m = new Map()));
  let w = m.get(key);
  if (w) return w;
  const real = new Float32Array(amps.length + 1);
  const imag = new Float32Array(amps.length + 1);
  amps.forEach((a, i) => (imag[i + 1] = a));
  w = ctx.createPeriodicWave(real, imag);
  m.set(key, w);
  return w;
}

/** Pulse wave with the given duty cycle (reed and nasal sources). */
export function pulseWave(ctx: BaseAudioContext, duty: number, harmonics = 40): PeriodicWave {
  const amps: number[] = [];
  for (let k = 1; k <= harmonics; k++) amps.push((2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty));
  return harmonicWave(ctx, 'pulse' + duty.toFixed(3), amps);
}

export class Synth {
  readonly ctx: BaseAudioContext;
  readonly out: GainNode;
  readonly rng: Rng;
  readonly params: SoundParams;
  t0: number;
  rate: number;
  /** Latest local end time of any layer. */
  end = 0;
  private sources: AudioScheduledSourceNode[] = [];
  private subs: SoundHandle[] = [];
  private stopped = false;

  constructor(ctx: BaseAudioContext, dest: AudioNode, params: SoundParams, rng: Rng) {
    this.ctx = ctx;
    this.rng = rng;
    this.params = params;
    this.t0 = params.when ?? ctx.currentTime;
    this.rate = Math.max(0.05, params.rate ?? 1);
    this.out = ctx.createGain();
    this.out.gain.value = params.gain ?? 1;
    this.out.connect(dest);
  }

  num(key: string, def: number): number {
    const v = this.params[key];
    return typeof v === 'number' && Number.isFinite(v) ? v : def;
  }
  str(key: string, def: string): string {
    const v = this.params[key];
    return typeof v === 'string' ? v : def;
  }
  bool(key: string, def: boolean): boolean {
    const v = this.params[key];
    return typeof v === 'boolean' ? v : def;
  }

  /** Local time -> context time. */
  T(t: number): number {
    return this.t0 + t / this.rate;
  }
  /** Context time -> local time. */
  L(ctxTime: number): number {
    return (ctxTime - this.t0) * this.rate;
  }
  /** Frequency under the current playback rate. */
  F(f: number): number {
    return Math.min(f * this.rate, this.ctx.sampleRate * 0.45);
  }

  setRate(r: number): void {
    const now = this.L(this.ctx.currentTime);
    this.rate = Math.max(0.05, r);
    this.t0 = this.ctx.currentTime - now / this.rate;
  }

  private mark(localEnd: number): void {
    if (localEnd > this.end) this.end = localEnd;
  }

  /** Apply an envelope to a param starting at local time `at`. Returns local end time. */
  envelope(param: AudioParam, at: number, env: Env, scale = 1): number {
    const T = (t: number) => this.T(t);
    param.setValueAtTime(0, T(at));
    if (Array.isArray(env)) {
      const pts = env as ReadonlyArray<readonly [number, number]>;
      let last = 0;
      for (const [t, v] of pts) {
        param.linearRampToValueAtTime(v * scale, T(at + t));
        last = t;
      }
      const endv = pts.length ? pts[pts.length - 1][1] : 0;
      if (endv !== 0) {
        param.linearRampToValueAtTime(0, T(at + last + 0.01));
        last += 0.01;
      }
      return at + last;
    }
    const e = env as { a?: number; h?: number; d: number; peak?: number; lin?: boolean };
    const a = Math.max(0.0005, e.a ?? 0.001);
    const h = e.h ?? 0;
    const p = Math.max(1e-6, (e.peak ?? 1) * scale);
    param.linearRampToValueAtTime(p, T(at + a));
    if (h > 0) param.setValueAtTime(p, T(at + a + h));
    const de = Math.max(0.002, e.d);
    if (e.lin) param.linearRampToValueAtTime(0, T(at + a + h + de));
    else {
      param.exponentialRampToValueAtTime(p * 0.001, T(at + a + h + de));
      param.linearRampToValueAtTime(0, T(at + a + h + de + 0.008));
    }
    return at + a + h + de + (e.lin ? 0 : 0.008);
  }

  /** Build a chain of filters into `dest`; returns the chain input. */
  filters(specs: FilterSpec[] | undefined, dest: AudioNode, at = 0): AudioNode {
    if (!specs || !specs.length) return dest;
    let next: AudioNode = dest;
    for (let i = specs.length - 1; i >= 0; i--) {
      const s = specs[i];
      const f = this.ctx.createBiquadFilter();
      f.type = s.type;
      f.frequency.setValueAtTime(this.F(s.f), this.T(at));
      if (s.fEnd !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(10, this.F(s.fEnd)), this.T(at + (s.fTime ?? 0.1)));
      if (s.q !== undefined) f.Q.value = s.q;
      if (s.gain !== undefined) f.gain.value = s.gain;
      f.connect(next);
      next = f;
    }
    return next;
  }

  /** A grouping node: gain -> optional filters/pan -> dest. Use to route several layers together. */
  group(o: { gain?: number; filters?: FilterSpec[]; pan?: number; dest?: AudioNode; drive?: number } = {}): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = o.gain ?? 1;
    let tail: AudioNode = o.dest ?? this.out;
    if (o.pan !== undefined) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, o.pan));
      p.connect(tail);
      tail = p;
    }
    if (o.drive) {
      const w = this.ctx.createWaveShaper();
      w.curve = softClipCurve(o.drive);
      w.connect(tail);
      tail = w;
    }
    g.connect(this.filters(o.filters, tail));
    return g;
  }

  private layerOut(o: LayerBase, at: number): { amp: GainNode; input: AudioNode } {
    const amp = this.ctx.createGain();
    amp.gain.value = 0;
    let tail: AudioNode = o.dest ?? this.out;
    if (o.pan !== undefined) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, o.pan));
      p.connect(tail);
      tail = p;
    }
    if (o.drive) {
      const w = this.ctx.createWaveShaper();
      w.curve = softClipCurve(o.drive);
      w.connect(tail);
      tail = w;
    }
    amp.connect(tail);
    const input = this.filters(o.filters, amp, at);
    return { amp, input };
  }

  noise(o: NoiseLayer): number {
    const at = o.at ?? 0;
    const buf = noiseBuffers(this.ctx)[o.color ?? 'white'];
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.playbackRate.value = (o.rate ?? 1) * Math.min(1, this.rate);
    const { amp, input } = this.layerOut(o, at);
    src.connect(input);
    const end = this.envelope(amp.gain, at, o.env, o.gain ?? 1);
    src.start(this.T(at), this.rng.range(0, buf.duration - 0.05));
    src.stop(this.T(end) + 0.01);
    this.sources.push(src);
    this.mark(end);
    return end;
  }

  tone(o: ToneLayer): number {
    const at = o.at ?? 0;
    const osc = this.ctx.createOscillator();
    if (o.wave) osc.setPeriodicWave(o.wave);
    else osc.type = o.type ?? 'sine';
    const fr = osc.frequency;
    if (o.fPoints && o.fPoints.length) {
      fr.setValueAtTime(this.F(o.fPoints[0][1]), this.T(at + o.fPoints[0][0]));
      for (let i = 1; i < o.fPoints.length; i++) {
        const [t, f] = o.fPoints[i];
        if (o.fLin) fr.linearRampToValueAtTime(this.F(f), this.T(at + t));
        else fr.exponentialRampToValueAtTime(Math.max(1, this.F(f)), this.T(at + t));
      }
    } else {
      fr.setValueAtTime(this.F(o.f ?? 440), this.T(at));
      if (o.fEnd !== undefined) {
        const tt = this.T(at + (o.fTime ?? 0.1));
        if (o.fLin) fr.linearRampToValueAtTime(this.F(o.fEnd), tt);
        else fr.exponentialRampToValueAtTime(Math.max(1, this.F(o.fEnd)), tt);
      }
    }
    if (o.detune) osc.detune.value = o.detune;
    const { amp, input } = this.layerOut(o, at);
    let srcOut: AudioNode = osc;
    const end = this.envelope(amp.gain, at, o.env, o.gain ?? 1);
    if (o.am) {
      const amg = this.ctx.createGain();
      amg.gain.value = 1 - o.am.depth / 2;
      const lfo = this.ctx.createOscillator();
      lfo.type = o.am.type ?? 'sine';
      lfo.frequency.value = o.am.rate * this.rate;
      const lg = this.ctx.createGain();
      lg.gain.value = o.am.depth / 2;
      lfo.connect(lg).connect(amg.gain);
      osc.connect(amg);
      srcOut = amg;
      lfo.start(this.T(at));
      lfo.stop(this.T(end) + 0.01);
      this.sources.push(lfo);
    }
    if (o.vib) {
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = o.vib.rate * this.rate;
      const lg = this.ctx.createGain();
      lg.gain.value = o.vib.depth;
      lfo.connect(lg).connect(osc.detune);
      lfo.start(this.T(at));
      lfo.stop(this.T(end) + 0.01);
      this.sources.push(lfo);
    }
    srcOut.connect(input);
    osc.start(this.T(at));
    osc.stop(this.T(end) + 0.01);
    this.sources.push(osc);
    this.mark(end);
    return end;
  }

  /** Struck resonator: a bank of decaying sines (metal, glass, wood, bells). */
  modal(o: { at?: number; freqs: number[]; decays: number[] | number; amps?: number[]; gain?: number; dest?: AudioNode; pan?: number; a?: number }): number {
    let end = 0;
    o.freqs.forEach((f, i) => {
      const d = Array.isArray(o.decays) ? o.decays[i] ?? o.decays[o.decays.length - 1] : o.decays;
      const a = o.amps ? o.amps[i] ?? 0.5 : 1 / (i + 1);
      end = Math.max(end, this.tone({ f, at: o.at, env: { a: o.a ?? 0.0008, d }, gain: a * (o.gain ?? 1), dest: o.dest, pan: o.pan }));
    });
    return end;
  }

  /** Two-operator FM (bells, brass casings, shop bells). */
  fm(o: { at?: number; fc: number; ratio: number; index: number; indexEnd?: number; env: Env; gain?: number; dest?: AudioNode; filters?: FilterSpec[]; pan?: number }): number {
    const at = o.at ?? 0;
    const car = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    car.frequency.value = this.F(o.fc);
    mod.frequency.value = this.F(o.fc * o.ratio);
    const mg = this.ctx.createGain();
    const depth = o.index * o.fc * o.ratio * this.rate;
    mg.gain.setValueAtTime(depth, this.T(at));
    const { amp, input } = this.layerOut(o, at);
    const end = this.envelope(amp.gain, at, o.env, o.gain ?? 1);
    mg.gain.exponentialRampToValueAtTime(Math.max(1, (o.indexEnd ?? o.index * 0.2) * o.fc * o.ratio * this.rate), this.T(end));
    mod.connect(mg).connect(car.frequency);
    car.connect(input);
    car.start(this.T(at));
    mod.start(this.T(at));
    car.stop(this.T(end) + 0.01);
    mod.stop(this.T(end) + 0.01);
    this.sources.push(car, mod);
    this.mark(end);
    return end;
  }

  /** Play a pre-computed buffer (plucked strings, clicks computed sample by sample). */
  buffer(o: LayerBase & { buffer: AudioBuffer; playbackRate?: number; exactStart?: boolean }): number {
    const at = o.at ?? 0;
    const src = this.ctx.createBufferSource();
    src.buffer = o.buffer;
    src.playbackRate.value = (o.playbackRate ?? 1) * this.rate;
    const { amp, input } = this.layerOut(o, at);
    src.connect(input);
    const end = this.envelope(amp.gain, at, o.env, o.gain ?? 1);
    src.start(this.T(at));
    src.stop(this.T(end) + 0.01);
    this.sources.push(src);
    this.mark(end);
    return end;
  }

  /** A gain node whose gain is modulated by an LFO (tremolo for noise beds, insect buzz). */
  lfoGain(o: { at: number; end: number; rate: number; depth: number; type?: OscillatorType; dest?: AudioNode }): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = 1 - o.depth / 2;
    const lfo = this.ctx.createOscillator();
    lfo.type = o.type ?? 'sine';
    lfo.frequency.value = o.rate * this.rate;
    const lg = this.ctx.createGain();
    lg.gain.value = o.depth / 2;
    lfo.connect(lg).connect(g.gain);
    g.connect(o.dest ?? this.out);
    lfo.start(this.T(o.at));
    lfo.stop(this.T(o.end) + 0.02);
    this.sources.push(lfo);
    return g;
  }

  /** Run another SoundFn inside this one at local time `at` (ambience events, composites). */
  sub(fn: import('./types').SoundFn, at: number, params: SoundParams = {}, dest?: AudioNode): number {
    const h = fn(this.ctx, dest ?? this.out, { ...params, when: this.T(at), rate: this.rate }, this.rng.fork(Math.floor(at * 1000) + 17));
    h.tick?.(h.endTime === Infinity ? this.T(at + 30) : h.endTime);
    const end = Number.isFinite(h.endTime) ? this.L(h.endTime) : at;
    this.mark(end);
    this.subs.push(h);
    return end;
  }

  /**
   * Play a buffer with no gain envelope, starting exactly at local time `at` (sample-accurate
   * when the context time is a whole sample). The buffer must start and end cleanly itself.
   */
  bufferRaw(at: number, buffer: AudioBuffer, gain = 1, dest?: AudioNode): number {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(dest ?? this.out);
    src.start(this.T(at));
    this.sources.push(src);
    const end = at + buffer.duration;
    this.mark(end);
    return end;
  }

  /** Short noise click (mechanisms): bandpassed burst of `ms` milliseconds. */
  click(at: number, hz: number, gain: number, ms = 3, q = 3): number {
    return this.noise({ at, env: { a: 0.0003, d: ms / 1000 }, gain, filters: [{ type: 'bandpass', f: hz, q }] });
  }

  /** Mark the sound as lasting at least until local time t (for tails produced elsewhere). */
  extend(t: number): void {
    this.mark(t);
  }

  handle(extra: Partial<SoundHandle> = {}): SoundHandle {
    const self = this;
    return {
      get endTime() {
        return self.T(self.end);
      },
      stop(when?: number) {
        if (self.stopped) return;
        self.stopped = true;
        const t = Math.max(when ?? self.ctx.currentTime, self.ctx.currentTime);
        const g = self.out.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(0, t + 0.04);
        for (const h of self.subs) h.stop(t);
        for (const s of self.sources) {
          try {
            s.stop(t + 0.05);
          } catch {
            /* already stopped */
          }
        }
        self.end = Math.min(self.end, self.L(t + 0.05));
      },
      setRate(r: number) {
        self.setRate(r);
      },
      ...extra,
    } as SoundHandle;
  }
}

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const dbToGain = (db: number): number => Math.pow(10, db / 20);
export const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** Wrap a body that builds layers on a Synth into a SoundFn. */
export function oneShot(body: (s: Synth) => void): import('./types').SoundFn {
  return (ctx, dest, p, rng) => {
    const s = new Synth(ctx, dest, p, rng);
    body(s);
    return s.handle();
  };
}
