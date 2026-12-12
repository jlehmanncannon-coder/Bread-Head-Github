/**
 * Deterministic Markov chains (design/nature.md l.3). The transition matrices are data (weather.json); this module
 * steps them, checks them and computes their stationary distribution.
 */
import { Rng, seedFrom } from '../core';
import type { WeatherStateId } from './types';

/** The adjacency graph of l.3: weather only steps between neighbouring states. */
export const WEATHER_ADJACENCY: readonly [WeatherStateId, WeatherStateId][] = [
  ['clear', 'cloudy'],
  ['clear', 'fog'],
  ['clear', 'scorching'],
  ['clear', 'muggy'],
  ['clear', 'dust_storm'],
  ['cloudy', 'overcast'],
  ['cloudy', 'fog'],
  ['cloudy', 'dust_storm'],
  ['cloudy', 'supercell'],
  ['cloudy', 'muggy'],
  ['cloudy', 'storm'],
  ['cloudy', 'snow'],
  ['overcast', 'rain'],
  ['overcast', 'snow'],
  ['overcast', 'fog'],
  ['overcast', 'storm'],
  ['rain', 'storm'],
  ['rain', 'fog'],
  ['rain', 'snow'],
  ['storm', 'supercell'],
  ['storm', 'muggy'],
  ['snow', 'blizzard'],
];

export function areAdjacent(a: WeatherStateId, b: WeatherStateId): boolean {
  if (a === b) return true;
  return WEATHER_ADJACENCY.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** Pick the next index from a probability row with a uniform draw u in [0, 1). */
export function stepRow(row: readonly number[], u: number): number {
  let acc = 0;
  for (let j = 0; j < row.length; j++) {
    acc += row[j]!;
    if (u < acc) return j;
  }
  // Rounding: fall back to the last state with non-zero probability.
  for (let j = row.length - 1; j >= 0; j--) if (row[j]! > 0) return j;
  return row.length - 1;
}

/** The uniform draw for a block: rng('weather', world_seed, region_id, block). */
export function blockDraw(worldSeed: number, region: string, block: number): number {
  return new Rng(seedFrom('weather', worldSeed, region, block)).next();
}

/** Stationary distribution by power iteration. */
export function stationaryDistribution(P: readonly (readonly number[])[], iterations = 20000, tol = 1e-13): number[] {
  const n = P.length;
  let v = new Array<number>(n).fill(1 / n);
  for (let it = 0; it < iterations; it++) {
    const w = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) w[j]! += v[i]! * P[i]![j]!;
    let diff = 0;
    for (let j = 0; j < n; j++) diff += Math.abs(w[j]! - v[j]!);
    v = w;
    if (diff < tol) break;
  }
  return v;
}

/** Mean residence time in blocks of each state: 1 / (1 - P_ii). */
export function meanResidenceBlocks(P: readonly (readonly number[])[]): number[] {
  return P.map((row, i) => 1 / Math.max(1e-12, 1 - row[i]!));
}

/** Nearest state (BFS on the adjacency graph) that exists in `present`, used when a season's chain lacks the current state. */
export function nearestPresentState(from: WeatherStateId, present: readonly WeatherStateId[]): WeatherStateId {
  if (present.includes(from)) return from;
  const seen = new Set<WeatherStateId>([from]);
  let frontier: WeatherStateId[] = [from];
  while (frontier.length) {
    const next: WeatherStateId[] = [];
    for (const s of frontier) {
      for (const [a, b] of WEATHER_ADJACENCY) {
        const n = a === s ? b : b === s ? a : null;
        if (!n || seen.has(n)) continue;
        if (present.includes(n)) return n;
        seen.add(n);
        next.push(n);
      }
    }
    frontier = next;
  }
  return present[0]!;
}
