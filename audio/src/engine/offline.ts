/**
 * Offline rendering through the real engine (same graph as live play).
 */
import type { EventDef } from './eventTypes';
import { AudioEngine, defaultsOf, type EngineOptions, type PlayOptions } from './mixer';
import { ENVIRONMENTS } from './reverb';
import { Rng } from './rng';
import type { EnvironmentId, SoundParams, Vec3 } from './types';

export interface RenderOptions {
  sampleRate?: number;
  /** Fixed length; default = sound length + reverb tail. Loops use this as their duration. */
  seconds?: number;
  seed?: number;
  environment?: EnvironmentId;
  position?: Vec3;
  occlusion?: number;
  timeScale?: number;
  maxSeconds?: number;
  engine?: EngineOptions;
  /** Context times a scene suspends at itself (the progressive scheduler avoids them). */
  reservedSuspends?: number[];
}

export interface RenderResult {
  buffer: AudioBuffer;
  /** Wall-clock milliseconds spent rendering. */
  renderMs: number;
  seconds: number;
  /** Context time the sound was scheduled at. */
  startAt: number;
}

const START = 0.05;
const STEP = 0.5;
const LOOKAHEAD = 1.0;

/** How long will this event last? Runs the sound function against a throwaway context. */
export function probeLength(def: EventDef, params: SoundParams, sampleRate: number, timeScale = 1, seed = 1): number {
  const ctx = new OfflineAudioContext(1, Math.ceil(sampleRate * 0.05), sampleRate);
  const g = ctx.createGain();
  const p: SoundParams = { ...defaultsOf(def), ...params, when: 0, rate: def.unscaled ? 1 : Math.sqrt(timeScale) };
  const h = def.play(ctx, g, p, new Rng(seed));
  h.tick?.(1e6);
  const e = h.endTime;
  return Number.isFinite(e) ? e : 6;
}

export async function renderEvent(registry: Record<string, EventDef>, id: string, params: SoundParams = {}, opts: RenderOptions = {}): Promise<RenderResult> {
  const def = registry[id];
  if (!def) throw new Error(`Unknown sound event: ${id}`);
  const sr = opts.sampleRate ?? 48000;
  const env = opts.environment ?? (params.environment as EnvironmentId | undefined) ?? 'open_plain';
  let seconds: number;
  const p: SoundParams = { ...params };
  if (def.loop) {
    const dur = opts.seconds ?? def.renderSeconds ?? 6;
    p.duration = dur;
    // Probe with the same seed so the render is exactly as long as the scheduled sound.
    const len = probeLength(def, p, sr, opts.timeScale ?? 1, opts.seed ?? 1);
    seconds = Math.max(dur, len) + (def.reverbSend ? ENVIRONMENTS[env].length : 0.05) + 0.3;
  } else {
    const dist = opts.position ? Math.hypot(opts.position.x, opts.position.y - 1.6, opts.position.z) : 0;
    const len = probeLength(def, { ...p, distance: dist }, sr, opts.timeScale ?? 1, opts.seed ?? 1) + (def.distanceAware ? dist / 343 : 0);
    seconds = opts.seconds ?? len + (def.reverbSend ? ENVIRONMENTS[env].length : 0.05) + 0.25;
  }
  seconds = Math.min(seconds, opts.maxSeconds ?? 30);
  return renderScene(
    registry,
    seconds,
    (engine) => {
      engine.play(id, p, { position: opts.position, occlusion: opts.occlusion, seed: opts.seed ?? 1 } as PlayOptions);
    },
    { ...opts, environment: env, sampleRate: sr },
  );
}

/** Render an arbitrary scene: `setup` gets a fresh engine on an OfflineAudioContext at t = 0.05 s. */
export async function renderScene(reg: Record<string, EventDef>, seconds: number, setup: (engine: AudioEngine, start: number) => void, opts: RenderOptions = {}): Promise<RenderResult> {
  const sr = opts.sampleRate ?? 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil(sr * (seconds + START)), sr);
  const engine = new AudioEngine(ctx, reg, { seed: opts.seed ?? 1893, environment: opts.environment ?? 'open_plain', ...opts.engine });
  if (opts.timeScale !== undefined && opts.timeScale !== 1) engine.setTimeScale(opts.timeScale, 0.001);
  // Plays are scheduled at START so filters and gains settle first.
  const origPlay = engine.play.bind(engine);
  engine.play = (id, params = {}, o = {}) => origPlay(id, params, { ...o, when: o.when ?? (params.when as number | undefined) ?? START });
  setup(engine, START);
  // Schedule progressively, exactly like live play: suspend every STEP seconds and let loops
  // schedule LOOKAHEAD ahead. (Scheduling a 20 s loop up front builds thousands of idle nodes
  // that all cost render time.)
  const total = seconds + START;
  engine.scheduleUntil(Math.min(total, START + LOOKAHEAD));
  const reserved = new Set<number>(opts.reservedSuspends ?? []);
  for (let ts = STEP; ts < total; ts += STEP) {
    const q = Math.round((ts * sr) / 128) * 128 / sr;
    if ([...reserved].some((r) => Math.abs(r - q) < 256 / sr)) continue;
    void ctx.suspend(q).then(() => {
      engine.update();
      engine.scheduleUntil(Math.min(total, q + LOOKAHEAD));
      void ctx.resume();
    });
  }
  const t = performance.now();
  const buffer = await ctx.startRendering();
  return { buffer, renderMs: performance.now() - t, seconds: seconds + START, startAt: START };
}
