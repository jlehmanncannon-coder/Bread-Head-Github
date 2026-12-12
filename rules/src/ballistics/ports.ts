/**
 * What ballistics needs from outside, as small interfaces. The client (or a test) implements them; ballistics never
 * imports the world, the physics engine or the weather.
 */
import type { EventBus } from '../core';
import type { MaterialId } from './materials';

/** A swept-segment query. Mutable and reused by the simulation: read it during the call, do not keep it. */
export interface SweepQuery {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  /** Unit direction a->b and length, m. */
  dx: number;
  dy: number;
  dz: number;
  length: number;
  /** The shooter: never report hits on this figure (its own rig, its own held weapon). */
  ownerId: number;
  projectileId: number;
  /** Projectile radius, m (ropes are tested at an inflated radius anyway). */
  radiusM: number;
}

/** One surface hit along a segment. Mutable records in a preallocated buffer: the port fills them, ballistics reads them. */
export interface WorldHit {
  /** Distance from the segment start, m (0..length). */
  distance: number;
  px: number;
  py: number;
  pz: number;
  /** Unit surface normal, facing against the projectile. */
  nx: number;
  ny: number;
  nz: number;
  material: MaterialId | string;
  /**
   * Real thickness of a thin collider, m (planks, panes, sheet iron). 0 for volumes: ballistics then asks
   * `volumeExit` for the exit (B.6), or treats the material's `defaultThicknessM` as the thickness.
   */
  thicknessM: number;
  /** Stable id of the struck collider (rig zone boxes included). Used to skip the back face of a penetrated collider. */
  colliderId: number;
  /** Figure, horse or animal id, or -1 for world geometry. */
  targetId: number;
  /** Hit zone if `targetId >= 0` (see damage/zones.ts), else null. */
  zone: string | null;
  /** Current HP of a destructible cover block (B.6), or -1 if the collider is not a block. */
  blockHp: number;
}

export function makeWorldHit(): WorldHit {
  return { distance: 0, px: 0, py: 0, pz: 0, nx: 0, ny: 1, nz: 0, material: 'earth', thicknessM: 0, colliderId: -1, targetId: -1, zone: null, blockHp: -1 };
}

export function copyWorldHit(src: WorldHit, dst: WorldHit): WorldHit {
  dst.distance = src.distance;
  dst.px = src.px;
  dst.py = src.py;
  dst.pz = src.pz;
  dst.nx = src.nx;
  dst.ny = src.ny;
  dst.nz = src.nz;
  dst.material = src.material;
  dst.thicknessM = src.thicknessM;
  dst.colliderId = src.colliderId;
  dst.targetId = src.targetId;
  dst.zone = src.zone;
  dst.blockHp = src.blockHp;
  return dst;
}

/** Sort the first n hits of a buffer by distance (insertion sort, stable, no allocation). */
export function sortHits(out: WorldHit[], n: number): void {
  for (let i = 1; i < n; i++) {
    const h = out[i]!;
    let j = i - 1;
    while (j >= 0 && out[j]!.distance > h.distance) {
      out[j + 1] = out[j]!;
      j--;
    }
    out[j + 1] = h;
  }
}

/** A figure close to a projectile's path, for near-miss detection. */
export interface NearFigure {
  id: number;
  /** A representative point (chest or head), m. */
  x: number;
  y: number;
  z: number;
  isPlayer: boolean;
}

export interface WorldQuery {
  /**
   * Swept segment test against everything solid: world colliders AND figure rigs (use BoxRigHitTester for rigs).
   * Fill `out[0..n)` with hits ordered by ascending distance (at most `out.length`), return n.
   * Report every surface the segment crosses, including several hits on one figure (the hat and the head);
   * ballistics resolves them in order and ignores what it no longer needs.
   */
  sweep(q: SweepQuery, out: WorldHit[]): number;
  /**
   * B.6: distance from an entry point to the far side of the volume collider `colliderId`, cast back along the
   * direction, up to `maxM`. Return -1 if no exit within `maxM` (the projectile then stops inside).
   */
  volumeExit?(px: number, py: number, pz: number, dx: number, dy: number, dz: number, maxM: number, colliderId: number): number;
  /** Terrain height at (x, z), for the "below terrain − 2 m" despawn rule (B.8). */
  terrainHeight?(x: number, z: number): number;
  /**
   * Figures within `radius` of the segment a->b (a coarse grid lookup is fine; ballistics computes the exact distance).
   * Fill `out` (preallocated records), return the count. Optional: without it there are no near-miss events.
   */
  figuresNear?(ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number, out: NearFigure[]): number;
}

/** Wind at a point and time (B.4). The weather owner supplies W_base and the local exposure. */
export interface WindField {
  /** Write the wind velocity (m/s) at (x, y, z) and world time t into out[0..2]. */
  sample(x: number, y: number, z: number, t: number, out: Float64Array): void;
}

/** Per-step inputs that are not state. */
export interface StepContext {
  world: WorldQuery;
  /** Where events go. Without a bus nothing is emitted (and nothing is allocated for events). */
  bus?: EventBus | null;
  wind?: WindField | null;
  /** Player position for the 1.6 km despawn rule. */
  playerPos?: { x: number; y: number; z: number } | null;
  /** Player figure id: the pool recycles the oldest non-player projectile when full (B.8). */
  playerId?: number;
}
