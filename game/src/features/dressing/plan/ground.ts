/**
 * Ground queries for planning: height, water, distance to roads and rails, settlement pads, slope and
 * region. Wraps the engine Terrain (pure), so it runs in tests and in the browser alike.
 */
import { SplineIndex, type BakedSpline, type SplineHit } from '../../../sim/spline';
import { TerrainSample, type Terrain } from '../../../sim/terrain';
import type { Territory, TSettlement } from './data';

export interface FreeOpts {
  /** Required clearance from road edges, metres (default 2). */
  road?: number;
  /** Required clearance from the rail bed edge, metres (default 3). */
  rail?: number;
  /** Extra clearance outside settlement pads, metres (default 15). Negative allows the pad rim. */
  pad?: number;
  /** Maximum slope (rise over run) at the spot (default 0.45). */
  slope?: number;
  /** Allow the spot to be in water (default false). */
  wet?: boolean;
}

export class Ground {
  readonly sea: number;
  private readonly idx: SplineIndex;
  private readonly hits = new Map<number, SplineHit>();
  private readonly s: TerrainSample;
  private readonly pads: TSettlement[];

  constructor(readonly terrain: Terrain, readonly world: Territory) {
    this.sea = terrain.seaLevel;
    this.idx = new SplineIndex(terrain.splines, 128);
    this.s = new TerrainSample(terrain.regions.length);
    this.pads = world.settlements;
  }

  height(x: number, z: number): number { return this.terrain.height(x, z); }

  /** Water surface at (x, z): river, lake or sea; -Infinity if dry land. */
  water(x: number, z: number): number {
    const s = this.terrain.sample(x, z, this.s);
    let w = s.riverWater;
    if (s.lake > 0.3) {
      for (const l of this.terrain.lakes) {
        if (l.def.has_water === false) continue;
        if (x < l.minX - 40 || x > l.maxX + 40 || z < l.minZ - 40 || z > l.maxZ + 40) continue;
        w = Math.max(w, l.def.surface_m);
      }
    }
    if (s.height < this.sea + 0.05) w = Math.max(w, this.sea);
    return w;
  }

  /** True if the ground at (x, z) is under water (or within `margin` metres of being so). */
  wet(x: number, z: number, margin = 0.15): boolean {
    return this.water(x, z) > this.height(x, z) - margin;
  }

  /** Clearance from the nearest road or rail core edge (metres; negative = on it). Infinity if none near. */
  clearance(x: number, z: number, kind: 'road' | 'rail' | 'river'): number {
    let best = Infinity;
    this.idx.query(x, z, (sp: BakedSpline, hit) => {
      if (sp.def.kind !== kind) return;
      const half = sp.half[hit.seg] + (sp.half[hit.seg + 1] - sp.half[hit.seg]) * hit.t;
      best = Math.min(best, hit.dist - half);
    }, this.hits);
    return best;
  }

  /** The settlement whose pad contains (x, z) with `margin`, if any. */
  padAt(x: number, z: number, margin = 0): TSettlement | null {
    for (const p of this.pads) {
      const r = p.pad_radius_m + margin;
      const dx = x - p.centre[0], dz = z - p.centre[1];
      if (dx * dx + dz * dz < r * r) return p;
    }
    return null;
  }

  /** The settlement whose town radius contains (x, z) with `margin`, if any. */
  townAt(x: number, z: number, margin = 0): TSettlement | null {
    for (const p of this.pads) {
      const r = Math.max(p.radius_m, p.pad_radius_m) + margin;
      const dx = x - p.centre[0], dz = z - p.centre[1];
      if (dx * dx + dz * dz < r * r) return p;
    }
    return null;
  }

  slope(x: number, z: number, e = 1.5): number {
    const h = this.height(x, z);
    return Math.hypot(this.height(x + e, z) - h, this.height(x, z + e) - h) / e;
  }

  region(x: number, z: number): string { return this.terrain.biome(x, z).id; }

  /** Is a footprint of radius r at (x, z) dry, off roads and rails, outside pads and not too steep? */
  free(x: number, z: number, r: number, o: FreeOpts = {}): boolean {
    const road = o.road ?? 2, rail = o.rail ?? 3, pad = o.pad ?? 15, maxSlope = o.slope ?? 0.45;
    if (x < 5 || z < 5 || x > this.world.bounds.x_max_m - 5 || z > this.world.bounds.z_max_m - 5) return false;
    if (this.padAt(x, z, pad + r)) return false;
    const pts: [number, number][] = r > 0.5 ? [[x, z], [x + r, z], [x - r, z], [x, z + r], [x, z - r]] : [[x, z]];
    for (const [px, pz] of pts) {
      if (!o.wet && this.wet(px, pz, 0.3)) return false;
      if (this.clearance(px, pz, 'road') < road) return false;
      if (this.clearance(px, pz, 'rail') < rail) return false;
    }
    if (!o.wet && this.clearance(x, z, 'river') < r * 0.5) return false;
    if (maxSlope < 50 && this.slope(x, z, Math.max(1.5, r * 0.7)) > maxSlope) return false;
    return true;
  }

  /** Spiral out from (x, z) to the nearest free spot within maxDist; null if none. */
  findFree(x: number, z: number, r: number, o: FreeOpts = {}, maxDist = 80, step = 6): [number, number] | null {
    if (this.free(x, z, r, o)) return [x, z];
    for (let d = step; d <= maxDist; d += step) {
      const n = Math.max(6, Math.round((2 * Math.PI * d) / step));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + d * 0.37;
        const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
        if (this.free(px, pz, r, o)) return [px, pz];
      }
    }
    return null;
  }
}
