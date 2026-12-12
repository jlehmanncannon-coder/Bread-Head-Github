/**
 * Loops: a set of cursors in the sound's local time, each with a step function that schedules
 * one event (or one chunk of a continuous bed) and returns the local time of the next one.
 * Live, the engine calls tick(now + lookahead) every frame; offline, the render calls
 * tick(end) once. The same scheduling code runs in both cases.
 */
import type { Synth } from './synth';
import type { SoundHandle, SoundParams } from './types';

export type StepFn = (t: number, endAt: number) => number;

export interface LoopOptions {
  /** Called on handle.update(params). Merge live parameters here. */
  onUpdate?: (p: SoundParams) => void;
  /** Extra local seconds after `duration` for tails. */
  tail?: number;
}

export function runLoop(s: Synth, steps: Array<{ start?: number; step: StepFn }>, opts: LoopOptions = {}): SoundHandle {
  const duration = s.params.duration;
  const endAt = typeof duration === 'number' && duration > 0 ? duration : Infinity;
  const cursors = steps.map((c) => ({ t: c.start ?? 0, step: c.step }));
  let stoppedAt = Infinity;
  const base = s.handle();
  const handle: SoundHandle = {
    get endTime() {
      if (endAt === Infinity && stoppedAt === Infinity) return Infinity;
      return Math.min(s.T(Math.min(endAt, stoppedAt) + (opts.tail ?? 0.2)), s.T(s.end) + 0.05);
    },
    stop(when?: number) {
      stoppedAt = s.L(when ?? s.ctx.currentTime);
      base.stop(when);
    },
    tick(until: number) {
      const lim = Math.min(s.L(until), endAt, stoppedAt);
      for (const c of cursors) {
        let guard = 0;
        while (c.t < lim && guard++ < 10000) {
          const n = c.step(c.t, endAt);
          c.t = n > c.t ? n : c.t + 0.01;
        }
      }
    },
    update(p: SoundParams) {
      opts.onUpdate?.(p);
    },
    setRate(r: number) {
      s.setRate(r);
    },
  };
  return handle;
}

/** Number param with live override. */
export function liveNum(state: SoundParams, key: string, def: number): number {
  const v = state[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : def;
}
