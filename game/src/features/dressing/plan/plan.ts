/**
 * The whole-world dressing plan: every planner's pieces, bucketed into 250 m tiles, plus the track
 * ranges per tile. Deterministic: same world data and terrain, same plan.
 */
import type { Terrain } from '../../../sim/terrain';
import type { Territory } from './data';
import { Ground } from './ground';
import { planRail, type RailPlan } from './rail';
import { planRoads, type RoadPlan } from './roads';
import { planLand } from './land';
import { planPois } from './pois';
import { TILE, TILES_X, TILES_Z, tileIndex, type Perch, type Piece, type SmokeSource, type TrackRange } from './types';

export interface TileBucket {
  index: number;
  tx: number; tz: number;
  pieces: Piece[];
  tracks: TrackRange[];
}

export interface WorldPlan {
  ground: Ground;
  rail: RailPlan;
  roads: RoadPlan;
  tiles: (TileBucket | null)[];
  pieces: Piece[];
  smoke: SmokeSource[];
  perches: Perch[];
  problems: string[];
  /** POI id -> pieces made for it. */
  poiPieces: Map<string, Piece[]>;
  ms: Record<string, number>;
}

export function planWorld(terrain: Terrain, world: Territory): WorldPlan {
  const ms: Record<string, number> = {};
  const t = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let t0 = t();
  const ground = new Ground(terrain, world);
  const rail = planRail(ground, world);
  ms.rail = t() - t0; t0 = t();
  const roads = planRoads(ground, world, rail);
  ms.roads = t() - t0; t0 = t();
  const land = planLand(ground, world, rail, roads);
  ms.land = t() - t0; t0 = t();
  const pois = planPois(ground, world, rail, roads);
  ms.pois = t() - t0; t0 = t();

  const pieces: Piece[] = [...rail.pieces, ...roads.pieces, ...land.pieces, ...pois.pieces];
  const tiles: (TileBucket | null)[] = new Array(TILES_X * TILES_Z).fill(null);
  const bucket = (i: number): TileBucket => {
    let b = tiles[i];
    if (!b) tiles[i] = b = { index: i, tx: i % TILES_X, tz: Math.floor(i / TILES_X), pieces: [], tracks: [] };
    return b;
  };
  for (const p of pieces) bucket(tileIndex(p.x, p.z)).pieces.push(p);

  // track ranges: split each path where it crosses tile borders, at exact arc lengths shared by both sides
  rail.paths.forEach((p, pi) => {
    let cur = tileIndex(p.xs[0], p.zs[0]);
    let s0 = 0;
    for (let i = 1; i < p.n; i++) {
      const ti = tileIndex(p.xs[i], p.zs[i]);
      if (ti === cur) continue;
      // border between samples i-1 and i: find the crossing fraction on X or Z
      const ax = p.xs[i - 1], az = p.zs[i - 1], bx = p.xs[i], bz = p.zs[i];
      let f = 0.5;
      const txa = Math.floor(ax / TILE), txb = Math.floor(bx / TILE), tza = Math.floor(az / TILE), tzb = Math.floor(bz / TILE);
      if (txa !== txb) f = (Math.max(txa, txb) * TILE - ax) / (bx - ax);
      else if (tza !== tzb) f = (Math.max(tza, tzb) * TILE - az) / (bz - az);
      const sb = p.s[i - 1] + (p.s[i] - p.s[i - 1]) * Math.min(1, Math.max(0, f));
      bucket(cur).tracks.push({ path: pi, s0, s1: sb });
      s0 = sb;
      cur = ti;
    }
    bucket(cur).tracks.push({ path: pi, s0, s1: p.length });
  });
  ms.bucket = t() - t0;

  const perches: Perch[] = [];
  for (const p of pieces) {
    const top = p.p?.perch as number | undefined;
    if (top === undefined) continue;
    perches.push({ x: p.x, y: (p.y ?? ground.height(p.x, p.z)) + top, z: p.z });
  }
  const problems = [...rail.problems, ...roads.problems, ...pois.problems];
  return {
    ground, rail, roads, tiles, pieces, smoke: [...rail.smoke, ...roads.smoke, ...land.smoke, ...pois.smoke], perches, problems,
    poiPieces: pois.byPoi, ms,
  };
}
