import * as THREE from 'three';
import type { ColorInput, PartBuilder, Vec3 } from '../../core';

/**
 * Geometry helpers for weapons. Guns are long thin things seen mostly from the side, so most
 * shapes here are authored as 2D profiles in the YZ plane (side view) and extruded across X.
 * A point in a profile is [y, z] (up, forward-is-negative), optionally [y, z, halfWidthX].
 */
export type YZ = [number, number] | [number, number, number];

const EPS = 1e-9;

/** A flat convex polygon, oriented so its normal points along `outward`. */
export function face(pb: PartBuilder, pts: Vec3[], color: ColorInput, outward: Vec3): void {
  if (pts.length < 3) return;
  // Newell normal of the polygon as given.
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const ok = nx * outward[0] + ny * outward[1] + nz * outward[2] >= 0;
  const p = ok ? pts : [...pts].reverse();
  for (let i = 1; i < p.length - 1; i++) pb.tri(p[0]!, p[i]!, p[i + 1]!, color);
}

function area2(pts: YZ[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, q = pts[(i + 1) % pts.length]!;
    a += p[0] * q[1] - p[1] * q[0];
  }
  return a / 2;
}

function cross2(o: YZ, a: YZ, b: YZ): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

function inTri(p: YZ, a: YZ, b: YZ, c: YZ): boolean {
  const d1 = cross2(a, b, p), d2 = cross2(b, c, p), d3 = cross2(c, a, p);
  return d1 > EPS && d2 > EPS && d3 > EPS;
}

/** Ear-clipping triangulation of a simple polygon that is counter-clockwise in (y, z). */
function earClip(pts: YZ[]): [number, number, number][] {
  const idx = pts.map((_, i) => i);
  const out: [number, number, number][] = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 500) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const ia = idx[(i + idx.length - 1) % idx.length]!, ib = idx[i]!, ic = idx[(i + 1) % idx.length]!;
      const a = pts[ia]!, b = pts[ib]!, c = pts[ic]!;
      if (cross2(a, b, c) <= EPS) continue; // reflex or flat
      let inside = false;
      for (const j of idx) {
        if (j === ia || j === ib || j === ic) continue;
        if (inTri(pts[j]!, a, b, c)) { inside = true; break; }
      }
      if (inside) continue;
      out.push([ia, ib, ic]);
      idx.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (idx.length >= 3) for (let i = 1; i < idx.length - 1; i++) out.push([idx[0]!, idx[i]!, idx[i + 1]!]);
  return out;
}

export interface SlabOpts {
  /** Centre of the slab across X. */
  x?: number;
  /** Colour of the rim (the extruded edge faces). */
  rim?: ColorInput;
  /** Per-edge rim colours (edge i runs from point i to point i+1, in the order given). */
  rimColors?: (ColorInput | undefined)[];
  /** Colour of the -X face if different. */
  back?: ColorInput;
  /** Skip the side faces (+X / -X) entirely, for pieces only seen edge-on. */
  noSides?: boolean;
}

/**
 * A side-profile polygon extruded across X: the workhorse for frames, receivers, stocks and grips.
 * `pts` is the outline in [y, z] (any winding, must not self-intersect). `hx` is the half width;
 * a point may carry its own half width as a third number for tapered stocks.
 */
export function slab(pb: PartBuilder, pts: YZ[], hx: number, color: ColorInput, opts: SlabOpts = {}): void {
  const x0 = opts.x ?? 0;
  let p = pts;
  let rimCols = opts.rimColors;
  if (area2(p) < 0) {
    p = [...p].reverse();
    if (rimCols) {
      // edge i (i -> i+1) becomes edge n-2-i in the reversed order
      const n = pts.length;
      const r: (ColorInput | undefined)[] = [];
      for (let i = 0; i < n; i++) r[(n - 2 - i + n) % n] = rimCols[i];
      rimCols = r;
    }
  }
  const w = (q: YZ) => (q.length > 2 ? (q as number[])[2]! : hx);
  const P = (q: YZ, s: number): Vec3 => [x0 + s * w(q), q[0], q[1]];
  if (!opts.noSides) {
    for (const [a, b, c] of earClip(p)) {
      pb.tri(P(p[a]!, 1), P(p[b]!, 1), P(p[c]!, 1), color);
      pb.tri(P(p[a]!, -1), P(p[c]!, -1), P(p[b]!, -1), opts.back ?? color);
    }
  }
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!;
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < EPS) continue;
    const col = rimCols?.[i] ?? opts.rim ?? color;
    pb.quad(P(a, -1), P(b, -1), P(b, 1), P(a, 1), col);
  }
}

export interface TubeOpts {
  /** Radius at z1 if different (taper). */
  r1?: number;
  phase?: number;
  /** Vertical squash (1 = round). */
  sy?: number;
  /** Cap colours; null leaves that end open. */
  cap0?: ColorInput | null;
  cap1?: ColorInput | null;
  /** Colour per side, for flutes, stripes or wear. */
  sideColor?: (i: number) => ColorInput;
}

/** A prism whose axis runs along Z, from z0 to z1, centred at (x, y). Barrels, tubes, cylinders. */
export function tubeZ(pb: PartBuilder, r: number, z0: number, z1: number, x: number, y: number, sides: number, color: ColorInput, o: TubeOpts = {}): void {
  const r1 = o.r1 ?? r;
  const ph = o.phase ?? Math.PI / sides;
  const sy = o.sy ?? 1;
  const ring = (rad: number, z: number): Vec3[] => {
    const out: Vec3[] = [];
    for (let i = 0; i < sides; i++) {
      const a = ph + (i / sides) * Math.PI * 2;
      out.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * sy, z]);
    }
    return out;
  };
  const A = ring(r, z0), B = ring(r1, z1);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const a = (i + 0.5) / sides * Math.PI * 2 + ph;
    face(pb, [A[i]!, A[j]!, B[j]!, B[i]!], o.sideColor ? o.sideColor(i) : color, [Math.cos(a), Math.sin(a), 0]);
  }
  const dir = z1 > z0 ? 1 : -1;
  if (o.cap0 !== null && r > EPS) face(pb, A, o.cap0 ?? color, [0, 0, -dir]);
  if (o.cap1 !== null && r1 > EPS) face(pb, B, o.cap1 ?? color, [0, 0, dir]);
}

/** Same as tubeZ but along X (pins, crank axles, bolt knobs sticking out sideways). */
export function tubeX(pb: PartBuilder, r: number, x0: number, x1: number, y: number, z: number, sides: number, color: ColorInput, o: TubeOpts = {}): void {
  pb.push([0, y, z], [0, Math.PI / 2, 0]);
  // after yaw +90deg, local +Z maps to world +X and local X maps to world -Z
  tubeZ(pb, r, x0, x1, 0, 0, sides, color, o);
  pb.pop();
}

/** Same as tubeZ but along Y (upright posts, bottle bodies). */
export function tubeY(pb: PartBuilder, r: number, y0: number, y1: number, x: number, z: number, sides: number, color: ColorInput, o: TubeOpts = {}): void {
  pb.push([x, 0, z], [-Math.PI / 2, 0, 0]);
  // after pitch -90deg, local +Z maps to world +Y
  tubeZ(pb, r, y0, y1, 0, 0, sides, color, o);
  pb.pop();
}

/** A box from profile point a to profile point b (thickness t in the profile plane, width w across X). */
export function seg(pb: PartBuilder, a: YZ, b: YZ, w: number, t: number, color: ColorInput, x = 0, extend = 0): void {
  const dy = b[0] - a[0], dz = b[1] - a[1];
  const len = Math.hypot(dy, dz);
  if (len < EPS) return;
  const th = Math.atan2(-dy, dz);
  pb.box([w, t, len + extend * 2], [x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], color, { rot: [th, 0, 0] });
}

/** A chain of seg() boxes through the points, overlapping slightly at the joints. */
export function chain(pb: PartBuilder, pts: YZ[], w: number, t: number, color: ColorInput, x = 0): void {
  for (let i = 0; i < pts.length - 1; i++) seg(pb, pts[i]!, pts[i + 1]!, w, t, color, x, t * 0.35);
}

/** Box spanning z0..z1 centred at (x, y). */
export function bar(pb: PartBuilder, x: number, y: number, z0: number, z1: number, w: number, h: number, color: ColorInput, opts?: { faceColors?: (ColorInput | undefined)[]; rot?: Vec3 }): void {
  pb.box([w, h, Math.abs(z1 - z0)], [x, y, (z0 + z1) / 2], color, opts);
}

/** A thin flat strip lying on a side face (x = const, normal along side), from a to b. Engraving, inlay, stripes. */
export function line(pb: PartBuilder, x: number, side: 1 | -1, a: YZ, b: YZ, width: number, color: ColorInput): void {
  const dy = b[0] - a[0], dz = b[1] - a[1];
  const len = Math.hypot(dy, dz);
  if (len < EPS) return;
  const ny = (-dz / len) * width * 0.5, nz = (dy / len) * width * 0.5;
  face(pb, [
    [x, a[0] + ny, a[1] + nz],
    [x, b[0] + ny, b[1] + nz],
    [x, b[0] - ny, b[1] - nz],
    [x, a[0] - ny, a[1] - nz],
  ], color, [side, 0, 0]);
}

/** A small flat disc on a side face (gems, screws, medallions). */
export function dot(pb: PartBuilder, x: number, side: 1 | -1, y: number, z: number, r: number, color: ColorInput, sides = 6): void {
  const pts: Vec3[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    pts.push([x, y + Math.cos(a) * r, z + Math.sin(a) * r]);
  }
  face(pb, pts, color, [side, 0, 0]);
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Mix two hex colours. */
export function mix(a: number, b: number, t: number): number {
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
  const bl = Math.round(lerp(a & 255, b & 255, t));
  return (r << 16) | (g << 8) | bl;
}

/** Points along a quadratic curve a -> c with control b, for rope, slings and curved grips. */
export function curve(a: YZ, b: YZ, c: YZ, n: number): YZ[] {
  const out: YZ[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
  }
  return out;
}

/** A flat disc facing +Z (dir 1) or -Z (dir -1): chamber mouths, cartridge heads, lenses. */
export function discZ(pb: PartBuilder, x: number, y: number, z: number, r: number, color: ColorInput, dir: 1 | -1, sides = 6): void {
  const pts: Vec3[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]);
  }
  face(pb, pts, color, [0, 0, dir]);
}

const _z = new THREE.Vector3(0, 0, 1);

/** A box from 3D point a to 3D point b (square section w x h), for legs, ropes and braces. */
export function seg3(pb: PartBuilder, a: Vec3, b: Vec3, w: number, h: number, color: ColorInput, faceColors?: (ColorInput | undefined)[]): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  if (len < EPS) return;
  const q = new THREE.Quaternion().setFromUnitVectors(_z, d.normalize());
  const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
  pb.box([w, h, len + Math.min(w, h) * 0.4], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], color, { rot: [e.x, e.y, e.z], ...(faceColors ? { faceColors } : {}) });
}

/** A closed ring of n seg3 boxes in the plane spanned by u and v around centre c. Rope loops, coils. */
export function ring(pb: PartBuilder, c: Vec3, u: Vec3, v: Vec3, r: number, n: number, t: number, color: ColorInput, wobble?: (i: number) => number): void {
  const P = (i: number): Vec3 => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (wobble ? wobble(i % n) : 1);
    return [c[0] + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * rr, c[1] + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * rr, c[2] + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * rr];
  };
  for (let i = 0; i < n; i++) seg3(pb, P(i), P(i + 1), t, t, color);
}

/** A flat washer (rope coil, hoop) around the Z axis: square rope section t, n sides. 4n quads. */
export function washerZ(pb: PartBuilder, cx: number, cy: number, cz: number, r: number, t: number, n: number, color: ColorInput): void {
  const P = (i: number, rr: number, z: number): Vec3 => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z];
  };
  const ro = r + t / 2, ri = r - t / 2, z0 = cz - t / 2, z1 = cz + t / 2;
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const out: Vec3 = [Math.cos(a), Math.sin(a), 0];
    face(pb, [P(i, ro, z0), P(j, ro, z0), P(j, ro, z1), P(i, ro, z1)], color, out);
    face(pb, [P(i, ri, z0), P(j, ri, z0), P(j, ri, z1), P(i, ri, z1)], color, [-out[0], -out[1], 0]);
    face(pb, [P(i, ri, z1), P(j, ri, z1), P(j, ro, z1), P(i, ro, z1)], color, [0, 0, 1]);
    face(pb, [P(i, ri, z0), P(j, ri, z0), P(j, ro, z0), P(i, ro, z0)], color, [0, 0, -1]);
  }
}
