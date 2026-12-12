/** Camera cone test for the arena's player (horizontal and vertical half-angles). */
import type { Vec3 } from '../../core';
import { datan2 } from '../detMath';

export function inPlayerFrustumRaw(forward: Vec3, eye: Vec3, p: Vec3, hFovDeg: number, vFovDeg: number): boolean {
  const fh = Math.sqrt(forward.x * forward.x + forward.z * forward.z);
  if (fh < 1e-9) return false;
  const hx = forward.x / fh;
  const hz = forward.z / fh;
  const vx = p.x - eye.x;
  const vz = p.z - eye.z;
  const along = vx * hx + vz * hz;
  if (along <= 0) return false;
  const lateral = -vx * hz + vz * hx;
  const hAng = (Math.abs(datan2(lateral, along)) * 180) / Math.PI;
  const vAng = (Math.abs(datan2(p.y + 1.2 - eye.y, along)) * 180) / Math.PI;
  return hAng <= hFovDeg / 2 && vAng <= vFovDeg / 2;
}
