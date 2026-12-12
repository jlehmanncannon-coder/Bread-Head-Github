/** Small scalar/vector helpers. Pure: no three.js, no DOM. */

export interface Vec2 { x: number; z: number }
export interface Vec3 { x: number; y: number; z: number }

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const saturate = (v: number): number => clamp(v, 0, 1);
export const smoothstep = (e0: number, e1: number, v: number): number => {
  const t = saturate((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const vec3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });
export const copyVec3 = (out: Vec3, a: Vec3): Vec3 => { out.x = a.x; out.y = a.y; out.z = a.z; return out; };
export const lerpVec3 = (out: Vec3, a: Vec3, b: Vec3, t: number): Vec3 => {
  out.x = a.x + (b.x - a.x) * t;
  out.y = a.y + (b.y - a.y) * t;
  out.z = a.z + (b.z - a.z) * t;
  return out;
};

/** Wrap an angle to (-PI, PI]. */
export const wrapAngle = (a: number): number => {
  const TWO_PI = Math.PI * 2;
  a = a % TWO_PI;
  if (a <= -Math.PI) a += TWO_PI;
  else if (a > Math.PI) a -= TWO_PI;
  return a;
};
/** Shortest-path angle interpolation. */
export const lerpAngle = (a: number, b: number, t: number): number => a + wrapAngle(b - a) * t;

/** Move `current` toward `target` by at most `maxDelta`. */
export const approach = (current: number, target: number, maxDelta: number): number => {
  if (current < target) return Math.min(current + maxDelta, target);
  return Math.max(current - maxDelta, target);
};

/** Frame-rate independent exponential smoothing factor for a half-life in seconds. */
export const dampFactor = (halfLife: number, dt: number): number => 1 - Math.pow(0.5, dt / Math.max(halfLife, 1e-6));

/** Parse "#rrggbb" to [r,g,b] in 0..1. */
export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) throw new Error(`invalid colour "${hex}" (expected #rrggbb)`);
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
