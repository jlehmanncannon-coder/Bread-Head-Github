/**
 * Source-filter animal voices: a pitched source (with contour, vibrato, roughness) plus breath
 * noise, through a parallel bank of gliding formant bandpasses. Horses and wildlife use it.
 */
import { pulseWave, type Synth } from '../engine/synth';

export interface Formant {
  f: number;
  q: number;
  g: number;
  /** Glide target and time (local seconds from the call start). */
  fEnd?: number;
  fTime?: number;
}

export interface VocalSpec {
  at?: number;
  /** Pitch contour [time, Hz]. */
  f0: ReadonlyArray<readonly [number, number]>;
  /** Amplitude envelope [time, level]; must end at 0. */
  amp: ReadonlyArray<readonly [number, number]>;
  source?: 'saw' | 'pulse' | 'sine' | 'triangle';
  duty?: number;
  formants: Formant[];
  /** Breath noise relative level. */
  breath?: number;
  vib?: { rate: number; depth: number };
  /** Amplitude roughness (growl, rattle in a call). */
  rough?: { rate: number; depth: number };
  gain?: number;
  dest?: AudioNode;
  /** Linear frequency glides (default exponential). */
  lin?: boolean;
}

export function vocal(s: Synth, v: VocalSpec): number {
  const at = v.at ?? 0;
  const ctx = s.ctx;
  const input = ctx.createGain();
  const out = v.dest ?? s.out;
  for (const fm of v.formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = fm.q;
    bp.frequency.setValueAtTime(s.F(fm.f), s.T(at));
    if (fm.fEnd) bp.frequency.exponentialRampToValueAtTime(s.F(fm.fEnd), s.T(at + (fm.fTime ?? 0.3)));
    const g = ctx.createGain();
    g.gain.value = fm.g;
    input.connect(bp).connect(g).connect(out);
  }
  const gain = v.gain ?? 1;
  const src = v.source ?? 'saw';
  const end = s.tone({
    at,
    type: src === 'saw' ? 'sawtooth' : src === 'pulse' ? undefined : src,
    wave: src === 'pulse' ? pulseWave(ctx, v.duty ?? 0.25) : undefined,
    fPoints: v.f0,
    fLin: v.lin,
    env: v.amp,
    gain,
    vib: v.vib,
    am: v.rough,
    dest: input,
  });
  if (v.breath) s.noise({ at, color: 'pink', env: v.amp, gain: gain * v.breath * 2.5, dest: input });
  return end;
}

/** Shift every point of a contour by a factor (per-trigger pitch variation). */
export const scale = (pts: ReadonlyArray<readonly [number, number]>, k: number, tk = 1): Array<[number, number]> => pts.map(([t, f]) => [t * tk, f * k]);
