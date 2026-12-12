/** Pure 3D attenuation maths (unit-tested; no Web Audio). Units: metres, Hz, seconds. */
import type { Vec3 } from './types';

export const SPEED_OF_SOUND_MPS = 343;

export function dist(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** Inverse-distance gain, 1 inside refDistance, never above 1. Hard zero beyond maxDistance. */
export function distanceGain(d: number, refDistance: number, rolloff = 1, maxDistance = 2000): number {
  if (d >= maxDistance) return 0;
  const g = refDistance / (refDistance + rolloff * (Math.max(d, refDistance) - refDistance));
  // Fade the last 10 % before maxDistance so sounds never pop out.
  const edge = Math.min(1, (maxDistance - d) / (maxDistance * 0.1));
  return g * edge;
}

/** Air absorption lowpass: 20 kHz at 0 m to about 1.2 kHz at 800 m (gunplay doc J.2 layer 10). */
export function airCutoffHz(d: number): number {
  return Math.max(900, Math.min(20000, 20000 / (1 + d / 50)));
}

/** Occlusion 0 (clear line) to 1 (behind a wall): a cheap lowpass plus gain drop. */
export function occlusionCutoffHz(airHz: number, occlusion: number): number {
  const o = Math.max(0, Math.min(1, occlusion));
  return Math.max(250, airHz * (1 - 0.92 * o));
}
export function occlusionGain(occlusion: number): number {
  return 1 - 0.45 * Math.max(0, Math.min(1, occlusion));
}

/** Close-to-distant crossfade weight for loud sounds (0 = close layers only, 1 = distant report). */
export function distantMix(d: number, near = 25, far = 250): number {
  const t = Math.max(0, Math.min(1, (d - near) / (far - near)));
  return t * t * (3 - 2 * t);
}

/** Reverb send relative to the dry level: grows with distance so far sounds are mostly tail. */
export function reverbSendForDistance(d: number, refDistance: number): number {
  return Math.min(1.6, 0.6 + 0.4 * Math.sqrt(Math.max(0, d) / Math.max(1, refDistance)) * 0.5);
}

/** Equal-power stereo pan from listener orientation (x-z plane): -1 left, +1 right. */
export function panFor(listener: Vec3, forward: Vec3, source: Vec3): number {
  const dx = source.x - listener.x, dz = source.z - listener.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-3) return 0;
  const fl = Math.hypot(forward.x, forward.z) || 1;
  const fx = forward.x / fl, fz = forward.z / fl;
  // Right vector of forward in a Y-up frame: (−fz, 0, fx).
  const rx = -fz, rz = fx;
  return Math.max(-1, Math.min(1, (dx * rx + dz * rz) / len));
}

/** Score used for voice stealing: higher survives. Distance costs 6 points per doubling. */
export function voiceScore(priority: number, d: number, refDistance: number): number {
  return priority - 6 * Math.log2(Math.max(1, d / Math.max(0.1, refDistance)));
}
