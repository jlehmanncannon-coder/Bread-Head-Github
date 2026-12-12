/**
 * Deterministic math for AI decision code (b.5 rule 5). Only + − × ÷ and sqrt (IEEE-exact) are used, so results are
 * bit-identical on every JavaScript engine. `Math.exp`, `Math.sin`, `Math.hypot` and friends are not guaranteed to be.
 * Polynomial / series versions: max error well under 1e-9 over the ranges AI code uses.
 */
import type { Vec3 } from '../core';

const LN2_HI = 0.6931471803691238;
const LN2_LO = 1.9082149292705877e-10;
const LN2 = LN2_HI + LN2_LO;
export const PI = 3.141592653589793;
export const HALF_PI = PI / 2;
const PIO2_HI = 1.5707963267341256;
const PIO2_LO = 6.077100506506192e-11;

function roundHalfAway(x: number): number {
  return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5);
}

/** e^x. */
export function dexp(x: number): number {
  if (x !== x) return x;
  if (x > 700) x = 700;
  if (x < -700) return 0;
  const k = roundHalfAway(x / LN2);
  const r = x - k * LN2_HI - k * LN2_LO;
  // Taylor to degree 13 on |r| <= 0.347.
  let term = 1;
  let sum = 1;
  for (let i = 1; i <= 13; i++) {
    term = (term * r) / i;
    sum += term;
  }
  let p = sum;
  if (k > 0) for (let i = 0; i < k; i++) p *= 2;
  else for (let i = 0; i < -k; i++) p *= 0.5;
  return p;
}

/** Natural log for x > 0. */
export function dlog(x: number): number {
  if (!(x > 0)) return -Infinity;
  let k = 0;
  let m = x;
  while (m > 1.4142135623730951) {
    m *= 0.5;
    k++;
  }
  while (m < 0.7071067811865476) {
    m *= 2;
    k--;
  }
  // log(m) = 2 atanh(s), s = (m-1)/(m+1), |s| <= 0.1716
  const s = (m - 1) / (m + 1);
  const s2 = s * s;
  let term = s;
  let sum = 0;
  for (let i = 1; i <= 31; i += 2) {
    sum += term / i;
    term *= s2;
  }
  return 2 * sum + k * LN2_HI + k * LN2_LO;
}

function sinPoly(r: number): number {
  const r2 = r * r;
  // r - r^3/3! + ... up to r^17
  let term = r;
  let sum = r;
  for (let i = 1; i <= 8; i++) {
    term = (-term * r2) / ((2 * i) * (2 * i + 1));
    sum += term;
  }
  return sum;
}

function cosPoly(r: number): number {
  const r2 = r * r;
  let term = 1;
  let sum = 1;
  for (let i = 1; i <= 8; i++) {
    term = (-term * r2) / ((2 * i - 1) * (2 * i));
    sum += term;
  }
  return sum;
}

function reduce(x: number): { n: number; r: number } {
  const n = roundHalfAway(x / HALF_PI);
  const r = x - n * PIO2_HI - n * PIO2_LO;
  return { n: ((n % 4) + 4) % 4, r };
}

export function dsin(x: number): number {
  const { n, r } = reduce(x);
  switch (n) {
    case 0:
      return sinPoly(r);
    case 1:
      return cosPoly(r);
    case 2:
      return -sinPoly(r);
    default:
      return -cosPoly(r);
  }
}

export function dcos(x: number): number {
  const { n, r } = reduce(x);
  switch (n) {
    case 0:
      return cosPoly(r);
    case 1:
      return -sinPoly(r);
    case 2:
      return -cosPoly(r);
    default:
      return sinPoly(r);
  }
}

const TAN_PI_12 = 0.2679491924311227;
const INV_SQRT3 = 0.5773502691896258;

function atanSmall(t: number): number {
  // Series on |t| <= tan(pi/12) = 0.268
  const t2 = t * t;
  let term = t;
  let sum = 0;
  for (let i = 1; i <= 41; i += 2) {
    sum += term / i;
    term = -term * t2;
  }
  return sum;
}

/** atan for |t| <= 1. */
function atanUnit(t: number): number {
  const neg = t < 0;
  let a = neg ? -t : t;
  let base = 0;
  if (a > TAN_PI_12) {
    a = (a - INV_SQRT3) / (1 + a * INV_SQRT3);
    base = PI / 6;
  }
  const v = base + atanSmall(a);
  return neg ? -v : v;
}

export function datan(t: number): number {
  if (t > 1) return HALF_PI - atanUnit(1 / t);
  if (t < -1) return -HALF_PI - atanUnit(1 / t);
  return atanUnit(t);
}

/** atan2(y, x) in (-PI, PI]. */
export function datan2(y: number, x: number): number {
  if (x === 0 && y === 0) return 0;
  if (x > 0) return datan(y / x);
  if (x < 0) return y >= 0 ? datan(y / x) + PI : datan(y / x) - PI;
  return y > 0 ? HALF_PI : -HALF_PI;
}

export function dacos(c: number): number {
  const x = c > 1 ? 1 : c < -1 ? -1 : c;
  return datan2(Math.sqrt(1 - x * x), x);
}

// ------------------------------------------------------------------------------- vector helpers (no Math.hypot)

export const vlen = (a: Vec3): number => Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
export const vdist = (a: Vec3, b: Vec3): number => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};
export const vdist2 = (a: Vec3, b: Vec3): number => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return dx * dx + dy * dy + dz * dz;
};
export const hdist = (a: Vec3, b: Vec3): number => {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
};
export const vnorm = (a: Vec3): Vec3 => {
  const l = vlen(a);
  return l > 1e-12 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 0, z: 0 };
};
export const vsub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const vadd = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const vscale = (a: Vec3, s: number): Vec3 => ({ x: a.x * s, y: a.y * s, z: a.z * s });
export const vdot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const vcopy = (a: Vec3): Vec3 => ({ x: a.x, y: a.y, z: a.z });
export const vlerp = (a: Vec3, b: Vec3, t: number): Vec3 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

/** Unit XZ direction from a to b (zero vector if coincident). */
export function hdir(a: Vec3, b: Vec3): { x: number; z: number } {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const l = Math.sqrt(dx * dx + dz * dz);
  return l > 1e-9 ? { x: dx / l, z: dz / l } : { x: 0, z: 0 };
}

/** Angle in degrees between two directions (any length). */
export function angleBetweenDeg(a: Vec3, b: Vec3): number {
  const la = vlen(a);
  const lb = vlen(b);
  if (la < 1e-12 || lb < 1e-12) return 180;
  return (dacos(vdot(a, b) / (la * lb)) * 180) / PI;
}

/** Angle in degrees between a ray (origin, dir) and the direction from origin to p. */
export function angleToPointDeg(origin: Vec3, dir: Vec3, p: Vec3): number {
  return angleBetweenDeg(dir, vsub(p, origin));
}

/** Closest distance from point p to the segment ab. */
export function pointSegmentDist(p: Vec3, a: Vec3, b: Vec3): number {
  const ab = vsub(b, a);
  const l2 = vdot(ab, ab);
  let t = l2 > 1e-12 ? vdot(vsub(p, a), ab) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return vdist(p, vadd(a, vscale(ab, t)));
}

/** Closest distance from point p to the ray origin + s*dir, s >= 0 (dir need not be unit). */
export function pointRayDist(p: Vec3, origin: Vec3, dir: Vec3): number {
  const l2 = vdot(dir, dir);
  let t = l2 > 1e-12 ? vdot(vsub(p, origin), dir) / l2 : 0;
  if (t < 0) t = 0;
  return vdist(p, vadd(origin, vscale(dir, t)));
}

/** Rotate a direction by a small yaw (around Y) and pitch offset, in radians. */
export function rotateDir(d: Vec3, yawRad: number, pitchRad: number): Vec3 {
  const cy = dcos(yawRad);
  const sy = dsin(yawRad);
  const x1 = d.x * cy - d.z * sy;
  const z1 = d.x * sy + d.z * cy;
  const h = Math.sqrt(x1 * x1 + z1 * z1);
  const cp = dcos(pitchRad);
  const sp = dsin(pitchRad);
  const nh = h * cp - d.y * sp;
  const ny = h * sp + d.y * cp;
  const k = h > 1e-12 ? nh / h : 0;
  return { x: x1 * k, y: ny, z: z1 * k };
}

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const dclamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export function dsmoothstep(a: number, b: number, v: number): number {
  const t = clamp01(a === b ? 0 : (v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export const DEG2RAD = PI / 180;
