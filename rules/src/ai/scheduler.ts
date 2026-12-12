/**
 * The think scheduler (b.3): think rates by situation and LOD, interrupts, the per-tick think budget (oldest due first,
 * ties by slot), the 6-tick slip limit (beyond it the lowest-relevance thinks are skipped and keep their intent), and
 * the quality governor's level selection (wall-clock measured by the client, applied and recorded as an input).
 */
import type { QualityLevel } from './types';

export interface ThinkCandidate {
  slot: number;
  dueTick: number;
  relevance: number;
}

export interface ThinkSelection {
  run: number[];
  skip: number[];
}

/**
 * Pick which due thinks run this tick. Oldest due first, ties by slot, at most `budget`. Thinks that have slipped
 * `maxSlip` ticks must run; if even those exceed the budget, the lowest-relevance ones are skipped (rescheduled).
 */
export function selectThinks(cands: readonly ThinkCandidate[], tick: number, budget: number, maxSlip: number): ThinkSelection {
  const due = cands.filter((c) => c.dueTick <= tick);
  const overdue = due.filter((c) => tick - c.dueTick >= maxSlip);
  const rest = due.filter((c) => tick - c.dueTick < maxSlip);
  const byAge = (a: ThinkCandidate, b: ThinkCandidate) => a.dueTick - b.dueTick || a.slot - b.slot;
  const run: number[] = [];
  const skip: number[] = [];
  if (overdue.length > budget) {
    const ord = [...overdue].sort((a, b) => b.relevance - a.relevance || a.slot - b.slot);
    for (let i = 0; i < ord.length; i++) (i < budget ? run : skip).push(ord[i]!.slot);
  } else {
    for (const c of overdue.sort(byAge)) run.push(c.slot);
    const left = budget - run.length;
    const ord = [...rest].sort(byAge);
    for (let i = 0; i < ord.length && i < left; i++) run.push(ord[i]!.slot);
    // The others slip to the next tick (unless they would exceed maxSlip next tick: then they run first next tick).
  }
  run.sort((a, b) => a - b);
  return { run, skip };
}

/**
 * Quality governor (b.3, b.5 rule 3): given the measured average and p99 AI cost over the last period (ms), choose
 * the next level. Hysteresis: step up when over target, step down only when well under it.
 */
export function governQuality(level: QualityLevel, avgMs: number, p99Ms: number, targetMs = 2.3, capMs = 3.0): QualityLevel {
  if (avgMs > targetMs || p99Ms > capMs * 1.17) return Math.min(3, level + 1) as QualityLevel;
  if (avgMs < targetMs * 0.6 && p99Ms < capMs) return Math.max(0, level - 1) as QualityLevel;
  return level;
}

/** Ticks until the next think for an interval in seconds. */
export function intervalTicks(interval_s: number, dt: number): number {
  return Math.max(1, Math.round(interval_s / dt));
}
