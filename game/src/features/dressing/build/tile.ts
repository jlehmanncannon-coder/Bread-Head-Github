/**
 * Building one tile at one level of detail, as a resumable job (a generator that yields between
 * pieces), so the streamer can spread the work over frames.
 */
import type * as THREE from 'three';
import type { WorldPlan, TileBucket } from '../plan/plan';
import { TILE, type Lod } from '../plan/types';
import type { RailPath } from '../plan/rail';
import { BuildCtx, type ColliderSpec } from './ctx';
import type { KitLib } from './kitlib';
import { RECIPES } from './recipes';
import { Sink } from './sink';
import { buildTrackFar, buildTrackMid, buildTrackNear } from './track';

export interface TileResult {
  lod: Lod;
  /** Near: a geometry with positions relative to the tile corner. */
  geometry: THREE.BufferGeometry | null;
  /** Mid and far: raw arrays relative to `ox, oz`, tagged with the tile index (for cluster meshes). */
  arrays: ReturnType<Sink['arrays']> | null;
  colliders: ColliderSpec[];
  triangles: number;
  pieces: number;
  ms: number;
  errors: string[];
}

export const CLUSTER = 4; // tiles per cluster edge (1 km)

export function* tileJob(plan: WorldPlan, kit: KitLib, b: TileBucket, lod: Lod, origin?: { x: number; z: number }): Generator<void, TileResult> {
  const t0 = performance.now();
  let ms = 0;
  const ox = origin ? origin.x : b.tx * TILE, oz = origin ? origin.z : b.tz * TILE;
  const sink = new Sink(ox, oz, lod > 0, lod === 0);
  sink.tagValue = b.index;
  const colliders: ColliderSpec[] = [];
  const ctx = new BuildCtx(lod, sink, plan, kit, lod === 0 ? colliders : null);
  const errors: string[] = [];
  const isDouble = (c: RailPath) => !!plan.rail.lines.find((l) => l.id === c.line)?.double_track;
  try {
    if (lod === 0) buildTrackNear(ctx, plan.rail.paths, b.tracks);
    else if (lod === 1) buildTrackMid(ctx, plan.rail.centres, b.centres, plan.rail.paths, b.tracks, isDouble);
    else buildTrackFar(ctx, plan.rail.centres, b.centres, isDouble);
  } catch (e) { errors.push(`track: ${e instanceof Error ? e.message : String(e)}`); }
  ms += performance.now() - t0;
  let pieces = 0;
  for (const p of b.pieces) {
    if ((p.upTo ?? 0) < lod) continue;
    const r = RECIPES[p.kind];
    if (!r) continue;
    yield;
    const t1 = performance.now();
    try { r(ctx, p); pieces++; } catch (e) { errors.push(`${p.kind}@${p.src ?? ''}: ${e instanceof Error ? e.message : String(e)}`); }
    ms += performance.now() - t1;
  }
  const t2 = performance.now();
  const res: TileResult = {
    lod, geometry: lod === 0 ? sink.geometry() : null, arrays: lod > 0 ? sink.arrays() : null,
    colliders, triangles: sink.triangles, pieces, ms: 0, errors,
  };
  res.ms = ms + performance.now() - t2;
  return res;
}
