/**
 * Counter-based named random streams (b.5 rule 1): rng(stream, worldSeed, key, counter) -> [0,1).
 * Stateless mixing of (seed, stream hash, key, counter), so a draw never depends on how many draws other systems
 * made, and the only state to save is the counters (kept inside AiState, so they survive a JSON round trip).
 */
import { hashString } from '../core';
import { dcos, dlog, PI } from './detMath';

const streamHashCache: Record<string, number> = {};
export function streamHash(stream: string): number {
  return (streamHashCache[stream] ??= hashString(stream));
}

function mix32(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Pure draw: same (seed, stream, key, counter) always gives the same float in [0, 1). */
export function rngAt(seed: number, stream: string, key: number, counter: number): number {
  let h = mix32((seed >>> 0) ^ 0x9e3779b9);
  h = mix32(h ^ streamHash(stream));
  h = mix32(h ^ (key >>> 0));
  h = mix32(h ^ Math.imul(counter >>> 0, 0x27d4eb2d));
  const lo = mix32(h ^ 0x165667b1);
  // 53-bit float from two 32-bit words
  return (h * 2097152 + (lo >>> 11)) / 9007199254740992;
}

/** Holder of a counter: NPCs (`rngCounter`), squads, or the world map of named counters. */
export interface CounterHolder {
  rngCounter: number;
}

/** Draw from a stream keyed by a holder, advancing its counter. */
export function draw(seed: number, stream: string, key: number, holder: CounterHolder): number {
  return rngAt(seed, stream, key, holder.rngCounter++);
}

/** Draw from a world-level named stream whose counter lives in `counters[stream|key]`. */
export function drawNamed(seed: number, counters: Record<string, number>, stream: string, key: number): number {
  const k = `${stream}|${key}`;
  const c = counters[k] ?? 0;
  counters[k] = c + 1;
  return rngAt(seed, stream, key, c);
}

export const rangeOf = (u: number, lo: number, hi: number): number => lo + (hi - lo) * u;

/** Standard normal from two uniforms (Box-Muller with deterministic log/cos). */
export function gaussianOf(u1: number, u2: number): number {
  const u = u1 < 1e-12 ? 1e-12 : u1;
  return Math.sqrt(-2 * dlog(u)) * dcos(2 * PI * u2);
}

/** Weighted pick from a record of weights using one uniform; keys are visited in the given order. */
export function weightedKey<K extends string>(keys: readonly K[], weights: Record<string, number>, u: number): K {
  let total = 0;
  for (const k of keys) total += Math.max(0, weights[k] ?? 0);
  let r = u * total;
  for (const k of keys) {
    r -= Math.max(0, weights[k] ?? 0);
    if (r < 0) return k;
  }
  return keys[keys.length - 1]!;
}
