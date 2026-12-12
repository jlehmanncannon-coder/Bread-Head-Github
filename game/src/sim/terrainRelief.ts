/**
 * Terrain relief: shapes the 100 m base grid cannot hold (design/world.md: "the engine must add mesa and canyon
 * walls"). Pure and deterministic; used by Terrain.naturalHeight, so physics and visuals agree.
 *
 *   - mesa walls: a caprock rim, a near-vertical wall with strata benches, a concave talus apron at the foot,
 *     and buttress / alcove jitter in plan (replaces the smoothstep disc)
 *   - badland terraces: heights stepped into benches and risers where a region asks for it (the Scorch)
 *   - crags: sharp ridged detail above the tree line in the alpine region (peak silhouettes, aretes)
 *   - sea bluffs: the land drops to the beach as a cliff along coast segments marked "bluff"
 *
 * Roads, rails, rivers, settlement pads and lakes are applied after this, so they stay walkable.
 */
import { smoothstep } from './math';
import { Simplex2 } from './noise';
import type { CoastSegmentDef, PlateauDef, RegionDef } from './worldDef';

export interface ReliefRegion {
  /** 0..1 badland terracing (benches and risers). */
  terrace: number;
  /** Terrace step height, metres. */
  terraceStep: number;
  /** Crag amplitude in metres at full strength (alpine). */
  crag: number;
  /** Heights where crags start and are complete. */
  cragFrom: number; cragFull: number;
}

/** Relief recipe per region id (unknown regions get none). */
export const RELIEF: Record<string, ReliefRegion> = {
  the_scorch: { terrace: 0.75, terraceStep: 12, crag: 0, cragFrom: 0, cragFull: 1 },
  hollerhorn_mountains: { terrace: 0, terraceStep: 0, crag: 46, cragFrom: 520, cragFull: 1000 },
  the_whisperpines: { terrace: 0, terraceStep: 0, crag: 10, cragFrom: 450, cragFull: 800 },
  hickory_hollows: { terrace: 0, terraceStep: 0, crag: 5, cragFrom: 300, cragFull: 520 },
};

/** Fraction of a mesa's edge width taken by the wall (the rest is talus). */
const WALL = 0.36;
/** Share of the mesa's height that the wall drops (the talus drops the rest). */
const WALL_DROP = 0.74;

/**
 * Mesa profile: fraction of the mesa's rise above the ground at normalised distance t (0 = rim, 1 = foot).
 * Continuous and monotone; steep wall with three soft strata benches, then a concave talus apron.
 */
export function mesaProfile(t: number): number {
  if (t <= 0) return 1;
  if (t >= 1) return 0;
  if (t < WALL) {
    const u = t / WALL;
    const k = 3; // benches
    const q = u * k;
    const fl = Math.floor(q);
    const stepped = (fl + smoothstep(0.35, 1, q - fl)) / k;
    const v = u * 0.55 + stepped * 0.45;
    return 1 - WALL_DROP * v;
  }
  const s = (t - WALL) / (1 - WALL);
  return (1 - WALL_DROP) * (1 - s) * (1 - s);
}

interface MesaRuntime { def: PlateauDef; cx: number; cz: number; outer: number }
interface BluffRuntime { ax: number; az: number; bx: number; bz: number; minX: number; maxX: number; minZ: number; maxZ: number }

const BLUFF_REACH = 260;
/** How far beyond a mesa's edge the generator's soft cone is cut back to the plain, metres. */
const FOOT_REACH = 130;
const BLUFF_TOP = 22;

export class TerrainRelief {
  private readonly noise: Simplex2;
  private readonly regions: (ReliefRegion | null)[];
  private readonly mesas: MesaRuntime[];
  private readonly bluffs: BluffRuntime[];
  readonly any: boolean;

  /**
   * `ground(x, z)` gives the smooth ground height at a mesa's foot (the base grid): the world generator already
   * raised a soft cone under each mesa, which is cut back so the wall stands up from the plain.
   */
  constructor(seed: number, regions: RegionDef[], plateaus: PlateauDef[], coast: CoastSegmentDef[], private readonly ground: (x: number, z: number) => number = () => -Infinity) {
    this.noise = new Simplex2((seed * 31 + 7) >>> 0);
    this.regions = regions.map((r) => RELIEF[r.id] ?? null);
    this.mesas = plateaus.filter((p) => p.mode === 'mesa').map((p) => ({ def: p, cx: p.centre_m[0], cz: p.centre_m[1], outer: p.radius_m * 1.2 + p.edge_m + FOOT_REACH }));
    this.bluffs = coast.filter((c) => c.shore === 'bluff').map((c) => ({
      ax: c.from_m[0], az: c.from_m[1], bx: c.to_m[0], bz: c.to_m[1],
      minX: Math.min(c.from_m[0], c.to_m[0]) - BLUFF_REACH, maxX: Math.max(c.from_m[0], c.to_m[0]) + BLUFF_REACH,
      minZ: Math.min(c.from_m[1], c.to_m[1]) - BLUFF_REACH, maxZ: Math.max(c.from_m[1], c.to_m[1]) + BLUFF_REACH,
    }));
    this.any = this.regions.some((r) => r !== null) || this.mesas.length > 0 || this.bluffs.length > 0;
  }

  /** Region-driven relief (crags, terraces) and sea bluffs. `weights` are the normalised region weights. */
  apply(h: number, x: number, z: number, weights: Float64Array): number {
    let crag = 0, terr = 0, step = 0;
    for (let i = 0; i < this.regions.length; i++) {
      const w = weights[i];
      if (w <= 0) continue;
      const r = this.regions[i];
      if (!r) continue;
      if (r.crag > 0) crag += w * r.crag * smoothstep(r.cragFrom, r.cragFull, h);
      if (r.terrace > 0) { terr += w * r.terrace; step += w * r.terraceStep; }
    }
    const n = this.noise;
    if (crag > 0.01) {
      // ridged crags: sharp crests along aretes, cut gullies between
      const f = 1 / 210;
      const wx = x + n.noise(x * 0.004, z * 0.004) * 60, wz = z + n.noise(x * 0.004 + 9.3, z * 0.004 - 4.1) * 60;
      let a = 1 - Math.abs(n.noise(wx * f, wz * f));
      let v = a * a;
      a = 1 - Math.abs(n.noise(wx * f * 2.3 + 5.1, wz * f * 2.3 - 1.7));
      v += a * a * 0.45;
      a = 1 - Math.abs(n.noise(wx * f * 5.1 - 3.3, wz * f * 5.1 + 8.8));
      v += a * a * 0.18;
      h += (v / 1.63 - 0.42) * crag;
    }
    if (terr > 0.01 && step > 1) {
      // benches and risers, masked into patches so not every slope is stepped
      const mask = smoothstep(-0.15, 0.35, n.noise(x * 0.0016 + 2.7, z * 0.0016 - 6.1)) * terr;
      if (mask > 0.001) {
        const q = h / step;
        const fl = Math.floor(q);
        const stepped = (fl + smoothstep(0.62, 1, q - fl)) * step;
        h += (stepped - h) * mask * 0.85;
      }
    }
    for (const b of this.bluffs) {
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
      const dx = b.bx - b.ax, dz = b.bz - b.az;
      const l2 = dx * dx + dz * dz;
      let t = l2 > 0 ? ((x - b.ax) * dx + (z - b.az) * dz) / l2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = Math.hypot(b.ax + dx * t - x, b.az + dz * t - z);
      const k = smoothstep(BLUFF_REACH, BLUFF_REACH * 0.5, d);
      if (k <= 0 || h <= 0.3 || h >= BLUFF_TOP) continue;
      // lift the low coastal slope up to the bluff top, dropping to the beach over ~1.5 m of original height
      const lift = smoothstep(0.9, 4.2, h + n.noise(x * 0.02, z * 0.02) * 0.4);
      h += (BLUFF_TOP - h) * lift * k;
    }
    return h;
  }

  /** Mesa walls: cuts the generator's soft cone back to the plain and stands a wall on it; `h` if outside every mesa. */
  mesas_(h: number, x: number, z: number): number {
    const n = this.noise;
    let out: number | null = null;
    for (const p of this.mesas) {
      const dx = x - p.cx, dz = z - p.cz;
      if (Math.abs(dx) > p.outer || Math.abs(dz) > p.outer) continue;
      const R = p.def.radius_m, E = p.def.edge_m;
      const r0 = Math.sqrt(dx * dx + dz * dz);
      // plan shape: lobes, buttresses and alcoves
      const d = r0
        + n.noise(x * 0.007 + 5.5, z * 0.007 - 2.5) * R * 0.14
        + n.noise(x * 0.028 - 1.1, z * 0.028 + 3.7) * Math.min(14, E * 0.12);
      const t = (d - R) / E;
      const tEnd = 1 + FOOT_REACH / E;
      if (t >= tEnd) continue;
      // the plain at the foot in this direction, sampled beyond the generator's cone
      const inv = 1 / Math.max(1e-6, r0);
      const fr = R + E + FOOT_REACH;
      const foot = this.ground(p.cx + dx * inv * fr, p.cz + dz * inv * fr) + n.noise(x * 0.011, z * 0.011) * 2.5;
      const cut = smoothstep(tEnd, 1, t);
      let r = h > foot ? h + (foot - h) * cut : h;
      if (t < 1) {
        const top = p.def.elevation_m + n.noise(x * 0.02, z * 0.02) * 1.2;
        if (top > r) r = r + (top - r) * mesaProfile(t);
      }
      // overlapping mesas: walls win over a neighbour's cut-back (max of continuous parts stays continuous)
      out = out === null ? r : Math.max(out, r);
    }
    return out === null ? h : out;
  }
}
