/**
 * Deterministic math for navigation decisions (ai.md b.5 rule 5): only + - * / and sqrt, so results are
 * bit-identical on every JavaScript engine. Polynomial approximations, max error well under 1e-4.
 */

const PI = 3.141592653589793;
const HALF_PI = 1.5707963267948966;

/** atan on [-1, 1] (Abramowitz and Stegun 4.4.49, |err| <= 1e-5 rad). */
function atanUnit(x: number): number {
  const x2 = x * x;
  return x * (0.999866 + x2 * (-0.3302995 + x2 * (0.180141 + x2 * (-0.085133 + x2 * 0.0208351))));
}

export function datan(x: number): number {
  if (x > 1) return HALF_PI - atanUnit(1 / x);
  if (x < -1) return -HALF_PI - atanUnit(1 / x);
  return atanUnit(x);
}

/** atan2(y, x) in (-PI, PI]. */
export function datan2(y: number, x: number): number {
  if (x === 0 && y === 0) return 0;
  const ax = x < 0 ? -x : x;
  const ay = y < 0 ? -y : y;
  let a: number;
  if (ax >= ay) a = atanUnit(ay / ax);
  else a = HALF_PI - atanUnit(ax / ay);
  if (x < 0) a = PI - a;
  return y < 0 ? -a : a;
}

/** Wrap to (-PI, PI] with arithmetic only. */
export function dwrap(a: number): number {
  const TAU = 2 * PI;
  while (a > PI) a -= TAU;
  while (a <= -PI) a += TAU;
  return a;
}

/** sin on any angle (range-reduced, 11th-order Taylor on [-PI/2, PI/2], |err| < 1e-6). */
export function dsin(a: number): number {
  let x = dwrap(a);
  if (x > HALF_PI) x = PI - x;
  else if (x < -HALF_PI) x = -PI - x;
  const x2 = x * x;
  return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800))))));
}

export function dcos(a: number): number {
  return dsin(a + HALF_PI);
}

export function dtan(a: number): number {
  return dsin(a) / dcos(a);
}

export const DEG2RAD = PI / 180;
export const RAD2DEG = 180 / PI;

/** Unit directions around the circle, built with sqrt only. count is 8, 12 or 16. */
export function circleDirs(count: 8 | 12 | 16): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  for (let k = 0; k < count; k++) {
    const a = (k * 2 * PI) / count;
    out.push({ x: dcos(a), z: dsin(a) });
  }
  return out;
}

/** Integer hash mixing (deterministic, 32-bit). */
export function mix32(h: number, v: number): number {
  h ^= v | 0;
  h = Math.imul(h, 0x01000193);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return (h ^ (h >>> 15)) >>> 0;
}

/** Hash a float by its 32-bit float bits (stable for equal inputs). */
const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
export function mixFloat(h: number, v: number): number {
  f32[0] = v;
  return mix32(h, u32[0]!);
}

/** Length of (x, z) with + * and sqrt only (Math.hypot is not guaranteed bit-identical across engines). */
export const hyp = (x: number, z: number): number => Math.sqrt(x * x + z * z);
