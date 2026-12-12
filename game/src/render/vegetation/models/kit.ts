/**
 * Small helpers shared by the vegetation model files (on top of @kit/core's PartBuilder).
 */
import * as THREE from 'three';
import type { PartBuilder } from '@kit/core/builder';
import type { Rng } from '@kit/core/random';

type V3 = [number, number, number];
const _c = new THREE.Color();

/** Scale a colour's value (HSV-ish, done in sRGB): k = 1.12 is +12%. */
export function shade(hex: string, k: number): string {
  _c.set(hex);
  const r = Math.min(1, _c.r ** (1 / 2.2) * k), g = Math.min(1, _c.g ** (1 / 2.2) * k), b = Math.min(1, _c.b ** (1 / 2.2) * k);
  return '#' + [r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

/** Mix two sRGB hex colours. */
export function mix(a: string, b: string, t: number): string {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  const f = (x: number, y: number) => Math.round(((x ** (1 / 2.2)) * (1 - t) + (y ** (1 / 2.2)) * t) * 255);
  return '#' + [f(ca.r, cb.r), f(ca.g, cb.g), f(ca.b, cb.b)].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

/** A random value shift of +-amt (0.08 = +-8%) for per-variant colour variety. */
export function vary(hex: string, rng: Rng, amt = 0.06): string { return shade(hex, 1 + (rng.next() - 0.5) * 2 * amt); }

/** Foliage block: top face +12% value, bottom -15% (art.md section 4). */
export function leafBox(b: PartBuilder, size: V3, center: V3, hex: string, rot?: V3): void {
  const top = shade(hex, 1.12), bottom = shade(hex, 0.85);
  b.box(size, center, hex, { rot, faceColors: [undefined, undefined, top, bottom, undefined, undefined] });
}

/** Upright tapered trunk from y0 to y0 + h. */
export function trunk(b: PartBuilder, r: number, h: number, hex: string, opts: { y0?: number; rTop?: number; sides?: number; x?: number; z?: number; rot?: V3 } = {}): void {
  const y0 = opts.y0 ?? 0;
  b.prism(r, h, opts.sides ?? 6, [opts.x ?? 0, y0 + h / 2, opts.z ?? 0], hex, { radiusTop: opts.rTop ?? r * 0.75, rot: opts.rot, capColor: shade(hex, 1.15) });
}

/** A straight branch (thin box) from point a to point b. */
export function limb(bld: PartBuilder, a: V3, b: V3, w: number, hex: string): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // orient local +Y along (dx,dy,dz): yaw about Y then pitch about local X... using Euler XYZ is awkward,
  // so build via a matrix stack: rotate Z (tilt) then Y (heading).
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.acos(Math.max(-1, Math.min(1, dy / len)));
  bld.push(c, [0, yaw, 0]);
  bld.box([w, len, w], [0, 0, 0], hex, { rot: [pitch, 0, 0] });
  bld.pop();
}
