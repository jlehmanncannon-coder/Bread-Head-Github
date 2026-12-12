/**
 * Everything placement needs to ask about a point, beyond the terrain itself: distance to the
 * nearest river bank / lake shore, clearance from roads and rails, settlement pads, sub-region
 * weights, the water level, forest clearings, farm fields. Pure (no three.js): runs in workers.
 */
import { Simplex2 } from '../../sim/noise';
import { hash2f } from '../../sim/rng';
import { smoothstep } from '../../sim/math';
import type { Terrain } from '../../sim/terrain';
import type { Point2 } from '../../sim/worldDef';
import type { FieldRecipe, Recipe, VegPlan } from './biomes';

interface Seg { ax: number; az: number; bx: number; bz: number; ha: number; hb: number }

/** Grid of line segments with a per-segment half width; nearest distance to the EDGE, within `reach`. */
class EdgeIndex {
  private cells = new Map<number, Seg[]>();
  constructor(readonly reach: number, readonly cell = 128) {}
  add(s: Seg): void {
    const r = this.reach + Math.max(s.ha, s.hb);
    const x0 = Math.floor((Math.min(s.ax, s.bx) - r) / this.cell), x1 = Math.floor((Math.max(s.ax, s.bx) + r) / this.cell);
    const z0 = Math.floor((Math.min(s.az, s.bz) - r) / this.cell), z1 = Math.floor((Math.max(s.az, s.bz) + r) / this.cell);
    for (let cz = z0; cz <= z1; cz++) for (let cx = x0; cx <= x1; cx++) {
      const k = (cx + 4096) * 8192 + cz + 4096;
      let a = this.cells.get(k);
      if (!a) this.cells.set(k, (a = []));
      a.push(s);
    }
  }
  /** Distance from (x,z) to the nearest segment edge (negative inside), capped at reach. Writes the tangent of the nearest into `tan`. */
  dist(x: number, z: number, tan?: { x: number; z: number }): number {
    const a = this.cells.get((Math.floor(x / this.cell) + 4096) * 8192 + Math.floor(z / this.cell) + 4096);
    let best = this.reach;
    if (!a) return best;
    for (const s of a) {
      const dx = s.bx - s.ax, dz = s.bz - s.az;
      const l2 = dx * dx + dz * dz;
      let t = l2 > 0 ? ((x - s.ax) * dx + (z - s.az) * dz) / l2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = s.ax + dx * t - x, ez = s.az + dz * t - z;
      const d = Math.sqrt(ex * ex + ez * ez) - (s.ha + (s.hb - s.ha) * t);
      if (d < best) {
        best = d;
        if (tan) { const l = Math.sqrt(l2) || 1; tan.x = dx / l; tan.z = dz / l; }
      }
    }
    return best;
  }
}

interface Poly { px: Float64Array; pz: Float64Array; minX: number; maxX: number; minZ: number; maxZ: number }
function makePoly(points: Point2[]): Poly {
  const px = new Float64Array(points.map((p) => p[0])), pz = new Float64Array(points.map((p) => p[1]));
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < px.length; i++) { minX = Math.min(minX, px[i]); maxX = Math.max(maxX, px[i]); minZ = Math.min(minZ, pz[i]); maxZ = Math.max(maxZ, pz[i]); }
  return { px, pz, minX, maxX, minZ, maxZ };
}
/** Signed distance to a closed polygon: negative inside. */
export function polySignedDistance(r: Poly, x: number, z: number): number {
  const px = r.px, pz = r.pz, n = px.length;
  let inside = false, best = Infinity;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = px[j], az = pz[j], bx = px[i], bz = pz[i];
    if ((bz > z) !== (az > z) && x < ((ax - bx) * (z - bz)) / (az - bz) + bx) inside = !inside;
    const dx = bx - ax, dz = bz - az;
    const l2 = dx * dx + dz * dz;
    let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + dx * t - x, ez = az + dz * t - z;
    best = Math.min(best, ex * ex + ez * ez);
  }
  const d = Math.sqrt(best);
  return inside ? -d : d;
}

export const enum Crop { None = 0, Pasture = 1, Wheat = 2, Corn = 3, Fallow = 4, Orchard = 5 }

/** Blend width of sub-region borders (m). */
const SUB_BLEND = 70;

export class VegContext {
  readonly noise: Simplex2;
  readonly water = new EdgeIndex(160, 128);
  readonly roads = new EdgeIndex(30, 128);
  private readonly allLakes: { poly: Poly; surface: number; wet: boolean }[];
  private readonly allPads: { x: number; z: number; r: number }[];
  private readonly subs: { poly: Poly; parent: number; recipe: Recipe }[];
  /** Subsets near the current focus area (see focus()). */
  private lakes: { poly: Poly; surface: number; wet: boolean }[];
  private pads: { x: number; z: number; r: number }[];
  private subIdx: number[];
  readonly seed: number;

  constructor(readonly terrain: Terrain, readonly plan: VegPlan) {
    this.seed = plan.seed;
    this.noise = new Simplex2(plan.seed * 7 + 13);
    for (const sp of terrain.splines) {
      const idx = sp.def.kind === 'river' ? this.water : this.roads;
      for (let i = 0; i < sp.xs.length - 1; i++) {
        idx.add({ ax: sp.xs[i], az: sp.zs[i], bx: sp.xs[i + 1], bz: sp.zs[i + 1], ha: sp.half[i], hb: sp.half[i + 1] });
      }
    }
    this.allLakes = terrain.lakes.map((l) => ({ poly: makePoly(l.def.polygon_m), surface: l.def.surface_m, wet: l.def.has_water !== false }));
    this.allPads = (terrain.def.plateaus ?? []).filter((p) => p.mode === 'pad').map((p) => ({ x: p.centre_m[0], z: p.centre_m[1], r: p.radius_m }));
    this.subs = plan.subs.map((s) => ({ poly: makePoly(s.polygon), parent: s.parent, recipe: s.recipe }));
    this.lakes = this.allLakes; this.pads = this.allPads; this.subIdx = this.subs.map((_, i) => i);
  }

  /**
   * Restrict lake, pad and sub-region lookups to those near the box [x0,x1]x[z0,z1] (plus margins).
   * Queries outside the box stay correct only within the margin; call focus(null) to reset.
   */
  focus(box: [number, number, number, number] | null): void {
    if (!box) { this.lakes = this.allLakes; this.pads = this.allPads; this.subIdx = this.subs.map((_, i) => i); return; }
    const [x0, z0, x1, z1] = box;
    const m = 260;
    const hit = (p: Poly, mm: number) => p.maxX >= x0 - mm && p.minX <= x1 + mm && p.maxZ >= z0 - mm && p.minZ <= z1 + mm;
    this.lakes = this.allLakes.filter((l) => hit(l.poly, m));
    this.pads = this.allPads.filter((p) => p.x + p.r + m >= x0 && p.x - p.r - m <= x1 && p.z + p.r + m >= z0 && p.z - p.r - m <= z1);
    this.subIdx = this.subs.map((_, i) => i).filter((i) => hit(this.subs[i].poly, m));
  }

  /** Distance to the nearest river bank or lake shore (m, 0 at the waterline, capped at 160). */
  waterDistance(x: number, z: number): number {
    let d = Math.max(0, this.water.dist(x, z));
    for (const l of this.lakes) {
      if (!l.wet) continue;
      if (x < l.poly.minX - d || x > l.poly.maxX + d || z < l.poly.minZ - d || z > l.poly.maxZ + d) continue;
      d = Math.min(d, Math.abs(polySignedDistance(l.poly, x, z)));
    }
    return d;
  }

  /** Water surface height at (x,z): river, lake or sea, whichever is highest (river/lake only where present). */
  waterLevel(x: number, z: number, riverWater: number): number {
    let w = Math.max(this.terrain.seaLevel, riverWater);
    for (const l of this.lakes) {
      if (!l.wet || x < l.poly.minX || x > l.poly.maxX || z < l.poly.minZ || z > l.poly.maxZ) continue;
      if (polySignedDistance(l.poly, x, z) < 0) w = Math.max(w, l.surface);
    }
    return w;
  }

  /** Distance beyond road/rail edges (m, capped at 30; negative on the road). */
  roadDistance(x: number, z: number, tan?: { x: number; z: number }): number { return this.roads.dist(x, z, tan); }

  /** 1 inside a settlement pad, fading to 0 just outside. */
  padMask(x: number, z: number): number {
    let m = 0;
    for (const p of this.pads) {
      const dx = x - p.x, dz = z - p.z;
      if (Math.abs(dx) > p.r + 40 || Math.abs(dz) > p.r + 40) continue;
      m = Math.max(m, smoothstep(p.r + 25, p.r * 0.85, Math.sqrt(dx * dx + dz * dz)));
    }
    return m;
  }

  /** Sub-region weights at (x,z): returns the strongest sub-region index (into plan.subs) or -1, weight in out.w. */
  subRegion(x: number, z: number, out: { w: number }): number {
    out.w = 0;
    const wx = x + this.noise.noise(x * 0.004 + 3.3, z * 0.004) * 45, wz = z + this.noise.noise(x * 0.004, z * 0.004 - 7.1) * 45;
    let best = -1;
    for (const i of this.subIdx) {
      const p = this.subs[i].poly;
      if (wx < p.minX - SUB_BLEND || wx > p.maxX + SUB_BLEND || wz < p.minZ - SUB_BLEND || wz > p.maxZ + SUB_BLEND) continue;
      const w = smoothstep(SUB_BLEND, -SUB_BLEND, polySignedDistance(p, wx, wz));
      if (w > out.w) { out.w = w; best = i; }
    }
    return best;
  }

  subRecipe(i: number): Recipe { return this.subs[i].recipe; }
  subParent(i: number): number { return this.subs[i].parent; }

  /** Forest clearing strength in [0,1] (1 = open meadow inside a forest). */
  clearing(x: number, z: number): number {
    const n = this.noise.noise(x * 0.0055 + 11.1, z * 0.0055 - 4.2) * 0.7 + this.noise.noise(x * 0.016 - 2.3, z * 0.016 + 8.8) * 0.3;
    return smoothstep(0.34, 0.5, n);
  }

  /** Patch mask in [0,1] for a species' groves/drifts. `cover` is the fraction of land inside patches. */
  patch(x: number, z: number, scale: number, cover: number, salt: number): number {
    const f = 1 / scale;
    const ox = (salt * 97.13) % 1000, oz = (salt * 61.7) % 1000;
    const n = this.noise.noise(x * f + ox, z * f + oz) * 0.75 + this.noise.noise(x * f * 2.7 - oz, z * f * 2.7 + ox) * 0.25;
    const t = (0.5 - cover) * 0.9; // simplex is roughly symmetric around 0 with sd ~0.35 here
    return smoothstep(t - 0.07, t + 0.07, n);
  }

  /** Farm field at (x,z) for a recipe with fields: crop and the field-local coordinates. */
  field(f: FieldRecipe, x: number, z: number, out: { u: number; v: number; fu: number; fv: number }): Crop {
    const c = Math.cos(f.angle), s = Math.sin(f.angle);
    const u = x * c + z * s, v = -x * s + z * c;
    const iu = Math.floor(u / f.w), iv = Math.floor(v / f.l);
    out.u = u - iu * f.w; out.v = v - iv * f.l; out.fu = iu; out.fv = iv;
    const h = hash2f(iu, iv, this.seed + 4242);
    if (h < f.wheat) return Crop.Wheat;
    if (h < f.wheat + f.corn) return Crop.Corn;
    if (h < f.wheat + f.corn + f.fallow) return Crop.Fallow;
    if (h < f.wheat + f.corn + f.fallow + f.orchard) return Crop.Orchard;
    return Crop.Pasture;
  }
}
