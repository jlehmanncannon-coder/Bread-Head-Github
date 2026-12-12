/**
 * Pure 2D geometry for the planner (x east, z south, metres). No three.js, no DOM.
 */
export type Vec2 = [number, number];

/** An oriented rectangle: centre, half sizes along its local axes, and yaw (three.js rotation.y). */
export interface OBB { x: number; z: number; hw: number; hd: number; yaw: number }

/**
 * Local axes of a yawed rectangle. A model's local +X maps to (cos, -sin) and its local +Z to (sin, cos)
 * in world (x, z) when rotated by yaw about +Y (three.js convention).
 */
export function axes(yaw: number): { ux: Vec2; uz: Vec2 } {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { ux: [c, -s], uz: [s, c] };
}

/** World point of a local (lx, lz) offset in a yawed frame centred at (x, z). */
export function toWorld(x: number, z: number, yaw: number, lx: number, lz: number): Vec2 {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [x + lx * c + lz * s, z - lx * s + lz * c];
}

/** Yaw that turns a model's front (-Z) toward the world direction (fx, fz). */
export function yawFacing(fx: number, fz: number): number {
  return Math.atan2(-fx, -fz);
}

export function corners(b: OBB): Vec2[] {
  return [
    toWorld(b.x, b.z, b.yaw, -b.hw, -b.hd), toWorld(b.x, b.z, b.yaw, b.hw, -b.hd),
    toWorld(b.x, b.z, b.yaw, b.hw, b.hd), toWorld(b.x, b.z, b.yaw, -b.hw, b.hd),
  ];
}

/** Separating-axis test. `gap` grows both boxes by that much on every side. */
export function obbOverlap(a: OBB, b: OBB, gap = 0): boolean {
  const A = axes(a.yaw), B = axes(b.yaw);
  const dx = b.x - a.x, dz = b.z - a.z;
  const ahw = a.hw + gap, ahd = a.hd + gap, bhw = b.hw + gap, bhd = b.hd + gap;
  for (const ax of [A.ux, A.uz, B.ux, B.uz]) {
    const d = Math.abs(dx * ax[0] + dz * ax[1]);
    const ra = ahw * Math.abs(A.ux[0] * ax[0] + A.ux[1] * ax[1]) + ahd * Math.abs(A.uz[0] * ax[0] + A.uz[1] * ax[1]);
    const rb = bhw * Math.abs(B.ux[0] * ax[0] + B.ux[1] * ax[1]) + bhd * Math.abs(B.uz[0] * ax[0] + B.uz[1] * ax[1]);
    if (d > ra + rb) return false;
  }
  return true;
}

/** Distance from a point to segment ab, and the segment parameter. */
export function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number): { d: number; t: number } {
  const dx = bx - ax, dz = bz - az;
  const L = dx * dx + dz * dz;
  let t = L > 0 ? ((px - ax) * dx + (pz - az) * dz) / L : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px, qz = az + dz * t - pz;
  return { d: Math.sqrt(qx * qx + qz * qz), t };
}

/** Distance from a point to an OBB (0 inside). */
export function pointObbDist(px: number, pz: number, b: OBB): number {
  const { ux, uz } = axes(b.yaw);
  const dx = px - b.x, dz = pz - b.z;
  const lx = Math.abs(dx * ux[0] + dz * ux[1]) - b.hw;
  const lz = Math.abs(dx * uz[0] + dz * uz[1]) - b.hd;
  const ox = Math.max(lx, 0), oz = Math.max(lz, 0);
  return Math.hypot(ox, oz);
}

/** Minimum distance between segment ab and an OBB (0 when they touch). */
export function segObbDist(ax: number, az: number, bx: number, bz: number, b: OBB): number {
  // segment endpoints into box space
  const { ux, uz } = axes(b.yaw);
  const la: Vec2 = [(ax - b.x) * ux[0] + (az - b.z) * ux[1], (ax - b.x) * uz[0] + (az - b.z) * uz[1]];
  const lb: Vec2 = [(bx - b.x) * ux[0] + (bz - b.z) * ux[1], (bx - b.x) * uz[0] + (bz - b.z) * uz[1]];
  // clip test: does the segment cross the box?
  if (segHitsRect(la, lb, b.hw, b.hd)) return 0;
  let best = Math.min(rectDist(la, b.hw, b.hd), rectDist(lb, b.hw, b.hd));
  for (const c of [[-b.hw, -b.hd], [b.hw, -b.hd], [b.hw, b.hd], [-b.hw, b.hd]] as Vec2[]) {
    best = Math.min(best, segDist(c[0], c[1], la[0], la[1], lb[0], lb[1]).d);
  }
  return best;
}

function rectDist(p: Vec2, hw: number, hd: number): number {
  const ox = Math.max(Math.abs(p[0]) - hw, 0), oz = Math.max(Math.abs(p[1]) - hd, 0);
  return Math.hypot(ox, oz);
}

function segHitsRect(a: Vec2, b: Vec2, hw: number, hd: number): boolean {
  let t0 = 0, t1 = 1;
  const d: Vec2 = [b[0] - a[0], b[1] - a[1]];
  const clip = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return clip(-d[0], a[0] + hw) && clip(d[0], hw - a[0]) && clip(-d[1], a[1] + hd) && clip(d[1], hd - a[1]) && t0 <= t1;
}

export function pointInPolygon(x: number, z: number, poly: readonly Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]!, [xj, zj] = poly[j]!;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** A polygon prepared for fast inside tests: bounds plus edges bucketed into horizontal bands. */
export class FastPolygon {
  private x0 = Infinity; private z0 = Infinity; private x1 = -Infinity; private z1 = -Infinity;
  private bands: number[][] = [];
  private readonly band: number;
  constructor(readonly poly: readonly Vec2[], band = 40) {
    this.band = band;
    for (const [x, z] of poly) { this.x0 = Math.min(this.x0, x); this.z0 = Math.min(this.z0, z); this.x1 = Math.max(this.x1, x); this.z1 = Math.max(this.z1, z); }
    const n = Math.max(1, Math.ceil((this.z1 - this.z0) / band) + 1);
    for (let i = 0; i < n; i++) this.bands.push([]);
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const za = poly[i]![1], zb = poly[j]![1];
      const b0 = Math.floor((Math.min(za, zb) - this.z0) / band), b1 = Math.floor((Math.max(za, zb) - this.z0) / band);
      for (let b = b0; b <= b1; b++) this.bands[b]!.push(i);
    }
  }
  contains(x: number, z: number): boolean {
    if (x < this.x0 || x > this.x1 || z < this.z0 || z > this.z1) return false;
    const list = this.bands[Math.floor((z - this.z0) / this.band)];
    if (!list) return false;
    const poly = this.poly;
    let inside = false;
    for (const i of list) {
      const j = i === 0 ? poly.length - 1 : i - 1;
      const [xi, zi] = poly[i]!, [xj, zj] = poly[j]!;
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
}

/** Cumulative arc lengths of a polyline. */
export function arcLengths(pts: readonly Vec2[]): number[] {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return out;
}

/** Point and unit tangent at arc length s along a polyline (clamped). */
export function pointAt(pts: readonly Vec2[], arc: readonly number[], s: number): { p: Vec2; t: Vec2 } {
  const total = arc[arc.length - 1]!;
  s = Math.max(0, Math.min(total, s));
  let i = 1;
  while (i < pts.length - 1 && arc[i]! < s) i++;
  const a = pts[i - 1]!, b = pts[i]!;
  const L = arc[i]! - arc[i - 1]! || 1;
  const u = (s - arc[i - 1]!) / L;
  const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], t: [tx, tz] };
}

/** Closest point on a polyline: distance, arc length, tangent. */
export function closestOnPolyline(pts: readonly Vec2[], x: number, z: number): { d: number; s: number; t: Vec2; p: Vec2 } {
  let best = { d: Infinity, s: 0, t: [1, 0] as Vec2, p: [x, z] as Vec2 };
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const h = segDist(x, z, a[0], a[1], b[0], b[1]);
    if (h.d < best.d && L > 0) {
      best = { d: h.d, s: acc + h.t * L, t: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], p: [a[0] + (b[0] - a[0]) * h.t, a[1] + (b[1] - a[1]) * h.t] };
    }
    acc += L;
  }
  return best;
}

/** Resample a polyline at a fixed spacing (keeps both ends). */
export function resample(pts: readonly Vec2[], step: number): Vec2[] {
  if (pts.length < 2) return pts.slice() as Vec2[];
  const arc = arcLengths(pts);
  const total = arc[arc.length - 1]!;
  const n = Math.max(1, Math.round(total / step));
  const out: Vec2[] = [];
  for (let i = 0; i <= n; i++) out.push(pointAt(pts, arc, (total * i) / n).p);
  return out;
}

/** Sub-polyline between arc lengths s0 and s1. */
export function slice(pts: readonly Vec2[], s0: number, s1: number, step = 4): Vec2[] {
  const arc = arcLengths(pts);
  const out: Vec2[] = [];
  const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / step));
  for (let i = 0; i <= n; i++) out.push(pointAt(pts, arc, s0 + ((s1 - s0) * i) / n).p);
  return out;
}

export function polygonArea(poly: readonly Vec2[]): number {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j]![0] + poly[i]![0]) * (poly[j]![1] - poly[i]![1]);
  return Math.abs(a / 2);
}

export function centroid(poly: readonly Vec2[]): Vec2 {
  let x = 0, z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return [x / poly.length, z / poly.length];
}

/** Clip a segment to a convex-or-not polygon by sampling: returns runs of the segment inside. */
export function segmentRunsInside(a: Vec2, b: Vec2, poly: readonly Vec2[], step = 4): [Vec2, Vec2][] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.ceil(L / step));
  const runs: [Vec2, Vec2][] = [];
  let start: Vec2 | null = null, last: Vec2 | null = null;
  for (let i = 0; i <= n; i++) {
    const p: Vec2 = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const inside = pointInPolygon(p[0], p[1], poly);
    if (inside) { if (!start) start = p; last = p; } else if (start && last) { runs.push([start, last]); start = last = null; }
  }
  if (start && last) runs.push([start, last]);
  return runs;
}

/** Uniform grid of items for neighbour queries. */
export class Grid2<T> {
  private cells = new Map<number, T[]>();
  constructor(private readonly cell: number) {}
  private key(ix: number, iz: number): number { return (ix + 32768) * 65536 + (iz + 32768); }
  insert(item: T, x0: number, z0: number, x1: number, z1: number): void {
    const c = this.cell;
    for (let ix = Math.floor(x0 / c); ix <= Math.floor(x1 / c); ix++) {
      for (let iz = Math.floor(z0 / c); iz <= Math.floor(z1 / c); iz++) {
        const k = this.key(ix, iz);
        let a = this.cells.get(k);
        if (!a) this.cells.set(k, (a = []));
        a.push(item);
      }
    }
  }
  query(x0: number, z0: number, x1: number, z1: number, out: Set<T> = new Set()): Set<T> {
    const c = this.cell;
    for (let ix = Math.floor(x0 / c); ix <= Math.floor(x1 / c); ix++) {
      for (let iz = Math.floor(z0 / c); iz <= Math.floor(z1 / c); iz++) {
        const a = this.cells.get(this.key(ix, iz));
        if (a) for (const t of a) out.add(t);
      }
    }
    return out;
  }
}

/** Axis-aligned bounds of an OBB. */
export function obbBounds(b: OBB): [number, number, number, number] {
  const c = corners(b);
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of c) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  return [x0, z0, x1, z1];
}

/** Small deterministic hash -> [0, 1). */
export function hash01(...n: (number | string)[]): number {
  let h = 2166136261 >>> 0;
  for (const v of n) {
    const s = String(v);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Tiny seeded PRNG (mulberry32). */
export class Prng {
  private s: number;
  constructor(seed: number | string) { this.s = Math.floor(hash01(seed) * 4294967296) >>> 0; }
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number { return a + (b - a) * this.next(); }
  int(a: number, b: number): number { return Math.floor(this.range(a, b + 1)); }
  pick<T>(arr: readonly T[]): T { return arr[Math.floor(this.next() * arr.length) % arr.length]!; }
  chance(p: number): boolean { return this.next() < p; }
}
