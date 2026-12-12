/** Time of day and sun position. Pure. */
import type { Vec3 } from './math';

export class DayClock {
  /** Hours in [0, 24). */
  hours: number;
  /** Real seconds per in-game day. 0 freezes time. */
  dayLength_s: number;
  constructor(hours = 10, dayLength_s = 24 * 60) { this.hours = hours; this.dayLength_s = dayLength_s; }
  advance(dt: number): void {
    if (this.dayLength_s <= 0) return;
    this.hours = (this.hours + (dt * 24) / this.dayLength_s) % 24;
    if (this.hours < 0) this.hours += 24;
  }
}

/**
 * Unit vector pointing TOWARD the sun. Sunrise ~6:00 in the east (+X), noon high in the
 * south (+Z), sunset ~18:00 in the west. A fixed 35 deg tilt keeps the noon sun off zenith.
 */
export function sunDirection(hours: number, out: Vec3 = { x: 0, y: 0, z: 0 }): Vec3 {
  const a = ((hours - 6) / 24) * Math.PI * 2; // 0 at 6:00, PI/2 at noon
  const tilt = (35 * Math.PI) / 180;
  const x = Math.cos(a);
  const up = Math.sin(a);
  out.x = x;
  out.y = up * Math.cos(tilt);
  out.z = up * Math.sin(tilt);
  const l = Math.hypot(out.x, out.y, out.z);
  out.x /= l; out.y /= l; out.z /= l;
  return out;
}

/** 0 at night, 1 in full day, smooth around sunrise/sunset. */
export function daylight(hours: number): number {
  const y = sunDirection(hours).y;
  const t = Math.min(1, Math.max(0, (y + 0.1) / 0.35));
  return t * t * (3 - 2 * t);
}
