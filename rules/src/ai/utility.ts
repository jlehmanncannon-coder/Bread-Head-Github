/**
 * Utility scoring (b.1.1): response curves, the consideration compensation factor, momentum and the tie band.
 *
 *   score(intent) = W × A × Π C'_i × momentum
 *   C'_i = C_i + (1 − C_i) × C_i × (1 − 1/n)
 */
import { clamp01, dexp } from './detMath';

export type Curve =
  | { kind: 'linear'; slope?: number; offset?: number }
  | { kind: 'inverse_linear' }
  | { kind: 'quadratic' }
  | { kind: 'inverse_quadratic' }
  | { kind: 'logistic'; centre: number; steepness?: number }
  | { kind: 'step'; at: number; lo?: number; hi?: number }
  | { kind: 'inverse_step'; at: number; lo?: number; hi?: number }
  | { kind: 'bell'; centre: number; width: number };

export function evalCurve(c: Curve, x: number): number {
  const v = clamp01(x);
  switch (c.kind) {
    case 'linear':
      return clamp01((c.slope ?? 1) * v + (c.offset ?? 0));
    case 'inverse_linear':
      return 1 - v;
    case 'quadratic':
      return v * v;
    case 'inverse_quadratic':
      return (1 - v) * (1 - v);
    case 'logistic': {
      const k = c.steepness ?? 10;
      return 1 / (1 + dexp(-k * (v - c.centre)));
    }
    case 'step':
      return v >= c.at ? (c.hi ?? 1) : (c.lo ?? 0);
    case 'inverse_step':
      return v >= c.at ? (c.lo ?? 0) : (c.hi ?? 1);
    case 'bell': {
      const d = (v - c.centre) / c.width;
      return dexp(-d * d);
    }
  }
}

/** Compensation for n considerations so four terms are not unfairly punished against two. */
export function compensate(c: number, n: number): number {
  if (n <= 1) return c;
  return c + (1 - c) * c * (1 - 1 / n);
}

/** Product of compensated considerations. */
export function combine(considerations: readonly number[]): number {
  const n = considerations.length;
  let p = 1;
  for (const c of considerations) {
    p *= compensate(clamp01(c), n);
    if (p === 0) return 0;
  }
  return p;
}

export interface ScoredOption<T> {
  id: T;
  score: number;
}

/**
 * Choose the best option. Ties are broken by order; among options within `tieBand` (fraction) of the best, pick
 * with the supplied uniform `u` (variety, still deterministic). Options with score <= 0 are never chosen.
 */
export function chooseOption<T>(options: readonly ScoredOption<T>[], tieBand: number, u: number): T | null {
  let best = -1;
  let bestIdx = -1;
  for (let i = 0; i < options.length; i++) {
    if (options[i]!.score > best) {
      best = options[i]!.score;
      bestIdx = i;
    }
  }
  if (bestIdx < 0 || best <= 0) return null;
  const band: number[] = [];
  for (let i = 0; i < options.length; i++) if (options[i]!.score >= best * (1 - tieBand)) band.push(i);
  if (band.length === 1) return options[bestIdx]!.id;
  const pick = band[Math.min(band.length - 1, Math.floor(u * band.length))]!;
  return options[pick]!.id;
}

/** Momentum factor (F9): ×1.15 for the current intent inside its commitment window. */
export function momentum(isCurrent: boolean, withinCommit: boolean, factor = 1.15): number {
  return isCurrent && withinCommit ? factor : 1;
}
