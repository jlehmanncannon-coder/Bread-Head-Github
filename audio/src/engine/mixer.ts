/**
 * The mixer. One AudioEngine per AudioContext (live) or OfflineAudioContext (renders): the same
 * code path for both.
 *
 *   voice -> distance gain -> lowpass (air + occlusion + rear) -> pan -> bus -+-> world lowpass -> master
 *                                                                \-> reverb send -> environment reverb -^
 *   master -> limiter (compressor) -> soft clip ceiling (-0.5 dBFS) -> destination
 */
import type { EventDef } from './eventTypes';
import { EnvironmentReverb } from './reverb';
import { Rng, hashString } from './rng';
import {
  airCutoffHz,
  dist,
  distanceGain,
  occlusionCutoffHz,
  occlusionGain,
  panFor,
  reverbSendForDistance,
  SPEED_OF_SOUND_MPS,
  voiceScore,
} from './spatial';
import { BUS_IDS, WORLD_BUSES, type BusId, type EnvironmentId, type SoundHandle, type SoundParams, type Vec3 } from './types';

export interface EngineOptions {
  /** Hard voice cap; beyond it the lowest-scoring voice is stolen or the request dropped. */
  maxVoices?: number;
  seed?: number;
  environment?: EnvironmentId;
  /** Lowpass applied to world buses during the Gilded Hour (gunplay doc F.5). */
  gildedLowpassHz?: number;
  /** Seconds scheduled ahead for loops (live only). */
  lookahead?: number;
  masterGain?: number;
  destination?: AudioNode;
}

export interface PlayOptions {
  position?: Vec3;
  /** 0 clear line of sight .. 1 fully behind a wall. */
  occlusion?: number;
  priority?: number;
  /** Context time to start (default now). */
  when?: number;
  /** Fixed seed for this trigger (default: engine sequence, so repeats vary). */
  seed?: number;
  bus?: BusId;
}

export const DEFAULT_BUS_GAINS: Record<BusId, number> = {
  weapons: 0.9,
  foley: 0.85,
  creatures: 0.8,
  ambience: 0.6,
  voice: 1,
  music: 0.55,
  interface: 0.7,
};

export class Voice {
  readonly def: EventDef;
  readonly handle: SoundHandle;
  readonly startTime: number;
  readonly priority: number;
  score: number;
  position?: Vec3;
  occlusion: number;
  distance: number;
  stopped = false;
  /** @internal */ nodes: { gain: GainNode; lp?: BiquadFilterNode; pan?: StereoPannerNode; send?: GainNode };
  private engine: AudioEngine;

  constructor(engine: AudioEngine, def: EventDef, handle: SoundHandle, startTime: number, priority: number, score: number, nodes: Voice['nodes'], distance: number, occlusion: number, position?: Vec3) {
    this.engine = engine;
    this.def = def;
    this.handle = handle;
    this.startTime = startTime;
    this.priority = priority;
    this.score = score;
    this.nodes = nodes;
    this.distance = distance;
    this.occlusion = occlusion;
    this.position = position;
  }
  get endTime(): number {
    return this.handle.endTime;
  }
  stop(when?: number): void {
    if (this.stopped) return;
    this.stopped = true;
    this.handle.stop(when);
  }
  update(params: SoundParams): void {
    this.handle.update?.(params);
  }
  setPosition(p: Vec3): void {
    this.position = p;
    this.engine.respatialise(this);
  }
  setOcclusion(o: number): void {
    this.occlusion = o;
    this.engine.respatialise(this);
  }
}

export class AudioEngine {
  readonly ctx: BaseAudioContext;
  readonly registry: Record<string, EventDef>;
  readonly master: GainNode;
  readonly limiter: DynamicsCompressorNode;
  readonly buses: Record<BusId, GainNode>;
  readonly reverb: EnvironmentReverb;
  readonly voices: Voice[] = [];
  maxVoices: number;
  lookahead: number;
  /** Stats for performance notes. */
  stats = { played: 0, stolen: 0, dropped: 0, peakVoices: 0 };

  private worldIn: GainNode;
  private worldLp: BiquadFilterNode;
  private seed: number;
  private counter = 0;
  private listenerPos: Vec3 = { x: 0, y: 1.6, z: 0 };
  private listenerFwd: Vec3 = { x: 0, y: 0, z: -1 };
  private timeScale = 1;
  private gildedHz: number;
  environment: EnvironmentId;

  constructor(ctx: BaseAudioContext, registry: Record<string, EventDef>, opts: EngineOptions = {}) {
    this.ctx = ctx;
    this.registry = registry;
    this.maxVoices = opts.maxVoices ?? 32;
    this.lookahead = opts.lookahead ?? 0.25;
    this.seed = opts.seed ?? 1893;
    this.gildedHz = opts.gildedLowpassHz ?? 900;
    this.environment = opts.environment ?? 'open_plain';

    this.master = ctx.createGain();
    this.master.gain.value = opts.masterGain ?? 0.8;
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -6;
    this.limiter.knee.value = 2;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.12;
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = ceilingCurve();
    // DC blocker: a 2nd-order highpass at 22 Hz removes net offset from asymmetric transients.
    const dcBlock = ctx.createBiquadFilter();
    dcBlock.type = 'highpass';
    dcBlock.frequency.value = 22;
    dcBlock.Q.value = 0.6;
    this.master.connect(dcBlock).connect(this.limiter).connect(ceiling).connect(opts.destination ?? ctx.destination);

    this.worldIn = ctx.createGain();
    this.worldLp = ctx.createBiquadFilter();
    this.worldLp.type = 'lowpass';
    this.worldLp.frequency.value = 20000;
    this.worldLp.Q.value = 0.5;
    this.worldIn.connect(this.worldLp).connect(this.master);

    this.reverb = new EnvironmentReverb(ctx, this.environment);
    this.reverb.output.connect(this.worldIn);

    const buses = {} as Record<BusId, GainNode>;
    for (const id of BUS_IDS) {
      const g = ctx.createGain();
      g.gain.value = DEFAULT_BUS_GAINS[id];
      g.connect(WORLD_BUSES.includes(id) ? this.worldIn : this.master);
      buses[id] = g;
    }
    this.buses = buses;
  }

  /** Playback rate applied to world sounds: sqrt(time scale) (gunplay doc F.5). */
  get rate(): number {
    return Math.sqrt(this.timeScale);
  }

  setListener(position: Vec3, forward: Vec3): void {
    this.listenerPos = { ...position };
    this.listenerFwd = { ...forward };
    for (const v of this.voices) if (v.position) this.respatialise(v);
  }

  setEnvironment(env: EnvironmentId, fadeS = 1): void {
    this.environment = env;
    this.reverb.set(env, fadeS);
  }

  /** World time scale: 1 normal, 0.3-0.7 in the Gilded Hour. */
  setTimeScale(scale: number, glideS = 0.25): void {
    const s = Math.max(0.1, Math.min(1, scale));
    this.timeScale = s;
    const now = this.ctx.currentTime;
    const f = this.worldLp.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(f.value, now);
    f.exponentialRampToValueAtTime(s >= 0.999 ? 20000 : this.gildedHz, now + glideS);
    for (const v of this.voices) if (!v.def.unscaled) v.handle.setRate?.(this.rate);
  }

  setBusGain(bus: BusId, gain: number, glideS = 0.05): void {
    const g = this.buses[bus].gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(gain, now + glideS);
  }

  /** Trigger an event. Returns null if it was culled (out of range, or lost voice stealing). */
  play(id: string, params: SoundParams = {}, opts: PlayOptions = {}): Voice | null {
    const def = this.registry[id];
    if (!def) throw new Error(`Unknown sound event: ${id}`);
    const now = this.ctx.currentTime;
    this.reap(now);
    const spatial = def.spatial ?? !(def.bus === 'interface' || def.bus === 'music');
    const ref = def.refDistance ?? 5;
    const maxD = def.maxDistance ?? 1500;
    const pos = spatial ? opts.position : undefined;
    const d = pos ? dist(this.listenerPos, pos) : typeof params.distance === 'number' ? params.distance : 0;
    if (pos && d >= maxD) {
      this.stats.dropped++;
      return null;
    }
    const priority = opts.priority ?? def.priority;
    const score = voiceScore(priority, d, ref);

    if (def.maxInstances) {
      const same = this.voices.filter((v) => v.def.id === id && !v.stopped);
      if (same.length >= def.maxInstances) {
        same.sort((a, b) => a.startTime - b.startTime);
        this.steal(same[0], now);
      }
    }
    const live = this.voices.filter((v) => !v.stopped);
    if (live.length >= this.maxVoices) {
      let victim = live[0];
      for (const v of live) if (v.score < victim.score || (v.score === victim.score && v.startTime < victim.startTime)) victim = v;
      if (victim.score <= score) this.steal(victim, now);
      else {
        this.stats.dropped++;
        return null;
      }
    }

    const bus = this.buses[opts.bus ?? def.bus];
    const gain = this.ctx.createGain();
    const nodes: Voice['nodes'] = { gain };
    if (spatial) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.4;
      const pan = this.ctx.createStereoPanner();
      gain.connect(lp).connect(pan).connect(bus);
      nodes.lp = lp;
      nodes.pan = pan;
    } else gain.connect(bus);
    if (def.reverbSend && WORLD_BUSES.includes(def.bus)) {
      const send = this.ctx.createGain();
      (nodes.pan ?? gain).connect(send).connect(this.reverb.input);
      nodes.send = send;
    }
    const delay = def.distanceAware ? d / SPEED_OF_SOUND_MPS : 0;
    const when = (opts.when ?? params.when ?? now) + delay;
    const full: SoundParams = { ...defaultsOf(def), ...params, when, distance: d, environment: params.environment ?? this.environment, rate: def.unscaled ? 1 : this.rate };
    const seed = opts.seed ?? (hashString(id) ^ Math.imul(this.seed + this.counter++, 0x9e3779b1)) >>> 0;
    const handle = def.play(this.ctx, gain, full, new Rng(seed));
    const voice = new Voice(this, def, handle, now, priority, score, nodes, d, opts.occlusion ?? 0, pos);
    this.applySpatial(voice, true);
    handle.tick?.(now + this.lookahead);
    this.voices.push(voice);
    this.stats.played++;
    this.stats.peakVoices = Math.max(this.stats.peakVoices, this.voices.filter((v) => !v.stopped).length);
    return voice;
  }

  /** Call once per frame (live). Schedules loops ahead and frees finished voices. */
  update(): void {
    const now = this.ctx.currentTime;
    for (const v of this.voices) if (!v.stopped) v.handle.tick?.(now + this.lookahead);
    this.reap(now);
  }

  /** Offline: schedule every live loop up to `until` (context time). */
  scheduleUntil(until: number): void {
    for (const v of this.voices) v.handle.tick?.(until);
  }

  stopAll(): void {
    for (const v of this.voices) v.stop();
  }

  get activeVoiceCount(): number {
    return this.voices.filter((v) => !v.stopped && v.endTime > this.ctx.currentTime).length;
  }

  /** @internal */
  respatialise(v: Voice): void {
    this.applySpatial(v, false);
  }

  private applySpatial(v: Voice, immediate: boolean): void {
    const def = v.def;
    const now = this.ctx.currentTime;
    const set = (p: AudioParam, val: number) => {
      if (immediate) p.setValueAtTime(val, now);
      else p.setTargetAtTime(val, now, 0.03);
    };
    let g = 1;
    let cutoff = 20000;
    if (v.position) {
      const d = dist(this.listenerPos, v.position);
      v.distance = d;
      v.score = voiceScore(v.priority, d, def.refDistance ?? 5);
      g = distanceGain(d, def.refDistance ?? 5, 1, def.maxDistance ?? 1500);
      if (!def.distanceAware) cutoff = airCutoffHz(d);
      // Sounds behind the listener are slightly duller.
      const dx = v.position.x - this.listenerPos.x, dz = v.position.z - this.listenerPos.z;
      const len = Math.hypot(dx, dz) || 1;
      const behind = -(dx * this.listenerFwd.x + dz * this.listenerFwd.z) / len;
      if (behind > 0) cutoff *= 1 - 0.35 * behind;
      if (v.nodes.pan) set(v.nodes.pan.pan, panFor(this.listenerPos, this.listenerFwd, v.position) * Math.min(1, d / 2));
    }
    cutoff = occlusionCutoffHz(cutoff, v.occlusion);
    g *= occlusionGain(v.occlusion);
    set(v.nodes.gain.gain, g);
    if (v.nodes.lp) set(v.nodes.lp.frequency, Math.min(20000, cutoff));
    if (v.nodes.send) {
      const sendLevel = (def.reverbSend ?? 0) * (v.position ? reverbSendForDistance(v.distance, def.refDistance ?? 5) / Math.max(0.05, g) : 1);
      // The send is taken post-gain, so divide by g to keep the tail level independent of distance.
      set(v.nodes.send.gain, Math.min(4, sendLevel));
    }
  }

  private steal(v: Voice, now: number): void {
    v.stop(now);
    this.stats.stolen++;
  }

  private reap(now: number): void {
    for (let i = this.voices.length - 1; i >= 0; i--) {
      const v = this.voices[i];
      if (v.endTime + 0.1 < now) {
        v.stopped = true;
        try {
          v.nodes.gain.disconnect();
          v.nodes.send?.disconnect();
        } catch {
          /* ignore */
        }
        this.voices.splice(i, 1);
      } else if (v.stopped && v.endTime < now) this.voices.splice(i, 1);
    }
  }
}

export function defaultsOf(def: EventDef): SoundParams {
  const p: SoundParams = {};
  for (const s of def.params) p[s.name] = s.default;
  return p;
}

/** Linear to 0.8, soft knee to a hard ceiling of about 0.94 (-0.5 dBFS). */
function ceilingCurve(): Float32Array<ArrayBuffer> {
  const n = 4096;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(x);
    const y = a < 0.8 ? a : 0.8 + 0.17 * Math.tanh((a - 0.8) / 0.17);
    c[i] = Math.sign(x) * y;
  }
  return c;
}
