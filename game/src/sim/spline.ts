/**
 * Splines (rivers, roads, rails): Catmull-Rom sampling to a dense polyline, nearest-point
 * queries through a uniform spatial hash, and the carve/flatten profile.
 */
import type { Point2, SplineDef } from './worldDef';

/** Sample a centripetal Catmull-Rom curve through `pts` at roughly `step_m` spacing. */
export function sampleCatmullRom(pts: Point2[], step_m: number): Point2[] {
  return sampleCatmullRomParam(pts, step_m).pts;
}

/** As sampleCatmullRom, plus `u`: the fractional control-point index of every sample. */
export function sampleCatmullRomParam(pts: Point2[], step_m: number): { pts: Point2[]; u: number[] } {
  if (pts.length < 2) return { pts: pts.slice(), u: pts.map((_, i) => i) };
  const out: Point2[] = [];
  const u: number[] = [];
  const n = pts.length;
  const P = (i: number): Point2 => {
    if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]];
    if (i >= n) return [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]];
    return pts[i];
  };
  for (let i = 0; i < n - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(1, Math.ceil(segLen / step_m));
    // centripetal parameterisation (alpha = 0.5) avoids cusps and self-intersections
    const tj = (a: Point2, b: Point2, t: number) => t + Math.max(1e-4, Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5));
    const t0 = 0, t1 = tj(p0, p1, t0), t2 = tj(p1, p2, t1), t3 = tj(p2, p3, t2);
    for (let s = 0; s < steps; s++) {
      const t = t1 + ((t2 - t1) * s) / steps;
      const lerpP = (a: Point2, b: Point2, ta: number, tb: number): Point2 => {
        const u = (t - ta) / (tb - ta);
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      };
      const A1 = lerpP(p0, p1, t0, t1), A2 = lerpP(p1, p2, t1, t2), A3 = lerpP(p2, p3, t2, t3);
      const B1 = lerpP(A1, A2, t0, t2), B2 = lerpP(A2, A3, t1, t3);
      out.push(lerpP(B1, B2, t1, t2));
      u.push(i + s / steps);
    }
  }
  out.push([pts[n - 1][0], pts[n - 1][1]]);
  u.push(n - 1);
  return { pts: out, u };
}

/** Linear interpolation of a per-control-point array at fractional index u. */
export function atControl(values: number[], u: number): number {
  const i = Math.min(Math.floor(u), values.length - 2), t = u - i;
  return values[i] + (values[i + 1] - values[i]) * t;
}

/** A spline baked for fast queries. */
export interface BakedSpline {
  def: SplineDef;
  index: number;
  xs: Float64Array;
  zs: Float64Array;
  /** cumulative arc length at each sample */
  s: Float64Array;
  /** target height at each sample (bed for rivers, deck for roads/rails); filled by terrain */
  target: Float64Array;
  /** water surface height at each sample (rivers only) */
  water: Float64Array;
  /** fractional control-point index of each sample (for per-point authored data) */
  u: Float64Array;
  /** half width of the core at each sample */
  half: Float64Array;
  /** widest half width */
  halfWidth: number;
  reach: number; // max half width + falloff
  length: number;
}

export function bakeSpline(def: SplineDef, index: number, step_m = 10): BakedSpline {
  const { pts, u: uu } = sampleCatmullRomParam(def.points_m, step_m);
  const n = pts.length;
  const xs = new Float64Array(n), zs = new Float64Array(n), s = new Float64Array(n), u = new Float64Array(uu), half = new Float64Array(n);
  let maxHalf = 0;
  for (let i = 0; i < n; i++) {
    xs[i] = pts[i][0]; zs[i] = pts[i][1];
    if (i > 0) s[i] = s[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
    half[i] = (def.widths_m ? atControl(def.widths_m, u[i]) : def.width_m) / 2;
    maxHalf = Math.max(maxHalf, half[i]);
  }
  return {
    def, index, xs, zs, s, u, half,
    target: new Float64Array(n), water: new Float64Array(n),
    halfWidth: maxHalf, reach: maxHalf + def.falloff_m, length: s[n - 1],
  };
}

/** Box-filter `values` over a window of `window_m` metres of arc length. */
export function smoothProfile(values: Float64Array, s: Float64Array, window_m: number): Float64Array {
  const n = values.length;
  const out = new Float64Array(n);
  if (window_m <= 0 || n < 3) { out.set(values); return out; }
  const half = window_m / 2;
  let lo = 0, hi = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    while (hi < n && s[hi] <= s[i] + half) sum += values[hi++];
    while (s[lo] < s[i] - half) sum -= values[lo++];
    out[i] = sum / (hi - lo);
  }
  return out;
}

/** Running minimum from the source: a river never flows uphill. */
export function monotonicDownhill(values: Float64Array): Float64Array {
  const out = new Float64Array(values.length);
  let m = Infinity;
  for (let i = 0; i < values.length; i++) { m = Math.min(m, values[i]); out[i] = m; }
  return out;
}

export interface SplineHit { dist: number; seg: number; t: number }

/** Uniform grid of spline segments for nearest queries within each spline's reach. */
export class SplineIndex {
  private cells = new Map<number, number[]>(); // packed (spline<<20 | seg)
  constructor(public readonly splines: BakedSpline[], private readonly cell_m = 128) {
    for (const sp of splines) {
      for (let i = 0; i < sp.xs.length - 1; i++) {
        const minX = Math.min(sp.xs[i], sp.xs[i + 1]) - sp.reach, maxX = Math.max(sp.xs[i], sp.xs[i + 1]) + sp.reach;
        const minZ = Math.min(sp.zs[i], sp.zs[i + 1]) - sp.reach, maxZ = Math.max(sp.zs[i], sp.zs[i + 1]) + sp.reach;
        for (let cz = Math.floor(minZ / cell_m); cz <= Math.floor(maxZ / cell_m); cz++) {
          for (let cx = Math.floor(minX / cell_m); cx <= Math.floor(maxX / cell_m); cx++) {
            const key = this.key(cx, cz);
            let arr = this.cells.get(key);
            if (!arr) this.cells.set(key, (arr = []));
            arr.push(sp.index * 1048576 + i);
          }
        }
      }
    }
  }
  private key(cx: number, cz: number): number { return (cx + 4096) * 8192 + (cz + 4096); }

  /** For every spline with a segment near (x,z), call fn with the nearest hit on that spline. */
  query(x: number, z: number, fn: (sp: BakedSpline, hit: SplineHit) => void, scratch: Map<number, SplineHit>): void {
    const arr = this.cells.get(this.key(Math.floor(x / this.cell_m), Math.floor(z / this.cell_m)));
    if (!arr) return;
    scratch.clear();
    for (let k = 0; k < arr.length; k++) {
      const packed = arr[k];
      const si = Math.floor(packed / 1048576), seg = packed - si * 1048576;
      const sp = this.splines[si];
      const ax = sp.xs[seg], az = sp.zs[seg], bx = sp.xs[seg + 1], bz = sp.zs[seg + 1];
      const dx = bx - ax, dz = bz - az;
      const len2 = dx * dx + dz * dz;
      let t = len2 > 0 ? ((x - ax) * dx + (z - az) * dz) / len2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = ax + dx * t - x, pz = az + dz * t - z;
      const d = Math.sqrt(px * px + pz * pz);
      if (d > sp.reach) continue;
      const prev = scratch.get(si);
      if (!prev || d < prev.dist) scratch.set(si, { dist: d, seg, t });
    }
    // apply in spline order for determinism
    if (scratch.size) {
      const keys = [...scratch.keys()].sort((a, b) => a - b);
      for (const si of keys) fn(this.splines[si], scratch.get(si)!);
    }
  }
}

/** Interpolate a baked per-sample array at a hit. */
export const atHit = (arr: Float64Array, hit: SplineHit): number => arr[hit.seg] + (arr[hit.seg + 1] - arr[hit.seg]) * hit.t;
