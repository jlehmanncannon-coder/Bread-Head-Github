import * as THREE from 'three';
import type { ColorInput, PartBuilder, Vec3 } from '../../core';

/** 2D outline point in the XZ plane. */
export type P2 = [number, number];

/**
 * Rounded-rectangle outline (8 points: a rectangle with chamfered corners), ordered the way
 * PartBuilder.prism orders its points (from +Z turning toward +X), which loft() expects.
 */
export function rr(w: number, d: number, c: number, cx = 0, cz = 0): P2[] {
  const x = w / 2, z = d / 2;
  const k = Math.min(c, x * 0.95, z * 0.95);
  return [
    [x - k, z], [x, z - k], [x, -z + k], [x - k, -z],
    [-x + k, -z], [-x, -z + k], [-x, z - k], [-x + k, z],
  ].map(([a, b]) => [a! + cx, b! + cz] as P2);
}

/** Regular n-gon outline (radius to the corners), optionally squashed in z. Same ordering as rr(). */
export function ngon(n: number, r: number, zScale = 1, phase = Math.PI / n): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * Math.PI * 2;
    out.push([Math.sin(a) * r, Math.cos(a) * r * zScale]);
  }
  return out;
}

export function scaleP(pts: P2[], sx: number, sz = sx, dx = 0, dz = 0): P2[] {
  return pts.map(([x, z]) => [x * sx + dx, z * sz + dz] as P2);
}

export interface LoftOpts {
  capTop?: boolean;
  capBottom?: boolean;
  topColor?: ColorInput;
  bottomColor?: ColorInput;
  /** Shift the top outline (for a crown leaning forward or a sloped top). */
  topShift?: Vec3;
}

/**
 * Side walls between two convex outlines of the same length (bottom at y0, top at y1), with optional caps.
 * Cheap: n*2 side triangles plus n per cap.
 */
export function loft(pb: PartBuilder, bottom: P2[], top: P2[], y0: number, y1: number, color: ColorInput, opts: LoftOpts = {}): void {
  const n = bottom.length;
  const s = opts.topShift ?? [0, 0, 0];
  const B = bottom.map(([x, z]) => [x, y0, z] as Vec3);
  const T = top.map(([x, z]) => [x + s[0], y1 + s[1], z + s[2]] as Vec3);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    pb.quad(B[i]!, B[j]!, T[j]!, T[i]!, color);
  }
  const centroid = (P: Vec3[]): Vec3 => {
    const c: Vec3 = [0, 0, 0];
    for (const p of P) { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; }
    return c;
  };
  if (opts.capTop !== false) {
    const c = centroid(T);
    for (let i = 0; i < n; i++) pb.tri(c, T[i]!, T[(i + 1) % n]!, opts.topColor ?? color);
  }
  if (opts.capBottom !== false) {
    const c = centroid(B);
    for (let i = 0; i < n; i++) pb.tri(c, B[(i + 1) % n]!, B[i]!, opts.bottomColor ?? color);
  }
}

/** A flat slab with an outline, thickness t, centred on y. */
export function slab(pb: PartBuilder, outline: P2[], y: number, t: number, color: ColorInput, opts: LoftOpts = {}): void {
  loft(pb, outline, outline, y - t / 2, y + t / 2, color, opts);
}

const _m = new THREE.Matrix4();
const _e = new THREE.Euler();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();

/** Euler (XYZ) that maps local +Y onto `dir` and local +Z as close as possible onto `normal`. */
export function aim(dir: Vec3, normal: Vec3 = [0, 0, -1]): Vec3 {
  _y.set(...dir).normalize();
  _z.set(...normal);
  _z.addScaledVector(_y, -_z.dot(_y));
  if (_z.lengthSq() < 1e-8) _z.set(1, 0, 0).addScaledVector(_y, -_y.x);
  _z.normalize();
  _x.crossVectors(_y, _z).normalize();
  _m.makeBasis(_x, _y, _z);
  _e.setFromRotationMatrix(_m, 'XYZ');
  return [_e.x, _e.y, _e.z];
}

/**
 * A strap: a box running from a to b, `w` wide and `t` thick, its flat face toward `normal`.
 * The workhorse for belts, bandoliers, braids, chains and laces.
 */
export function strap(pb: PartBuilder, a: Vec3, b: Vec3, w: number, t: number, color: ColorInput, normal: Vec3 = [0, 0, -1], extend = 0): void {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(d[0], d[1], d[2]);
  if (len < 1e-6) return;
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  pb.box([w, len + extend, t], mid, color, { rot: aim(d, normal) });
}

/** A polyline of straps through the points (joints overlap slightly so they read as one cord). */
export function cord(pb: PartBuilder, pts: Vec3[], w: number, t: number, color: ColorInput, normal: Vec3 = [0, 0, -1]): void {
  for (let i = 0; i + 1 < pts.length; i++) strap(pb, pts[i]!, pts[i + 1]!, w, t, color, normal, Math.min(w, t) * 0.6);
}

/** Area-weighted centroid of a mesh's triangles (a fair centre of mass for a thin shell). */
export function meshCentroid(mesh: THREE.Mesh): Vec3 {
  const p = mesh.geometry.getAttribute('position');
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  let sx = 0, sy = 0, sz = 0, total = 0;
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const area = e1.subVectors(b, a).cross(e2.subVectors(c, a)).length() / 2;
    sx += ((a.x + b.x + c.x) / 3) * area;
    sy += ((a.y + b.y + c.y) / 3) * area;
    sz += ((a.z + b.z + c.z) / 3) * area;
    total += area;
  }
  if (total <= 0) return [0, 0, 0];
  const r = (v: number) => Math.round((v / total) * 1000) / 1000;
  return [r(sx), r(sy), r(sz)];
}

/**
 * A flat ring (frame, lens rim, cockade) facing -Z: n-gon with outer radius r, rim width w, depth d,
 * centred at `c`. Walls inside and out, so it reads from every angle. Optional disc fills the hole.
 */
export function ringZ(pb: PartBuilder, c: Vec3, r: number, w: number, d: number, color: ColorInput, opts: { n?: number; yScale?: number; disc?: ColorInput } = {}): void {
  const n = opts.n ?? 8;
  const ys = opts.yScale ?? 1;
  const outer = ngon(n, r, ys);
  const inner = ngon(n, r - w, ys);
  pb.push(c, [-Math.PI / 2, 0, 0]);
  loft(pb, outer, outer, -d / 2, d / 2, color, { capTop: false, capBottom: false });
  loft(pb, [...inner].reverse(), [...inner].reverse(), -d / 2, d / 2, color, { capTop: false, capBottom: false });
  loft(pb, outer, inner, d / 2, d / 2, color, { capTop: false, capBottom: false });
  loft(pb, inner, outer, -d / 2, -d / 2, color, { capTop: false, capBottom: false });
  if (opts.disc !== undefined) loft(pb, inner, inner, -d * 0.2, d * 0.2, opts.disc);
  pb.pop();
}

/** A flat outline (x, y) extruded `d` deep along Z and centred on z: plates, badges, panels in the XY plane. */
export function plate(pb: PartBuilder, outlineXY: P2[], c: Vec3, d: number, color: ColorInput, rot: Vec3 = [0, 0, 0]): void {
  pb.push(c, rot);
  pb.push([0, 0, 0], [-Math.PI / 2, 0, 0]);
  loft(pb, outlineXY, outlineXY, -d / 2, d / 2, color);
  pb.pop();
  pb.pop();
}
