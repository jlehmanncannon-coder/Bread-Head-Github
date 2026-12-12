/**
 * Small 2D helpers in the XZ plane. Yaw 0 faces -Z (north), +PI/2 faces +X (east).
 */
import type { Obstacle } from './ports';

export interface P2 {
  x: number;
  z: number;
}

export const fwd = (yaw: number): P2 => ({ x: Math.sin(yaw), z: -Math.cos(yaw) });
/** Right-hand side of a heading. */
export const right = (yaw: number): P2 => ({ x: Math.cos(yaw), z: Math.sin(yaw) });
export const yawOf = (dx: number, dz: number): number => Math.atan2(dx, -dz);

/** Distance from a point to an obstacle footprint (negative inside), plus the outward normal at the closest point. */
export function pointToShape(px: number, pz: number, o: Obstacle): { d: number; nx: number; nz: number } {
  const s = o.shape;
  if (s.type === 'circle') {
    const dx = px - s.x;
    const dz = pz - s.z;
    const l = Math.hypot(dx, dz);
    if (l < 1e-9) return { d: -s.r, nx: 1, nz: 0 };
    return { d: l - s.r, nx: dx / l, nz: dz / l };
  }
  // box: local axes. Local +x = right(yaw), local +z = -fwd(yaw)... use a plain rotation: ax = (cos, sin), az = (-sin, cos)
  const c = Math.cos(s.yaw);
  const sn = Math.sin(s.yaw);
  const dx = px - s.x;
  const dz = pz - s.z;
  const lx = dx * c + dz * sn;
  const lz = -dx * sn + dz * c;
  const qx = Math.abs(lx) - s.hx;
  const qz = Math.abs(lz) - s.hz;
  let nlx: number;
  let nlz: number;
  let d: number;
  if (qx > 0 || qz > 0) {
    const ox = Math.max(qx, 0);
    const oz = Math.max(qz, 0);
    d = Math.hypot(ox, oz);
    nlx = (ox / (d || 1)) * Math.sign(lx || 1);
    nlz = (oz / (d || 1)) * Math.sign(lz || 1);
  } else if (qx > qz) {
    d = qx;
    nlx = Math.sign(lx || 1);
    nlz = 0;
  } else {
    d = qz;
    nlx = 0;
    nlz = Math.sign(lz || 1);
  }
  return { d, nx: nlx * c - nlz * sn, nz: nlx * sn + nlz * c };
}

/** Distance from a segment to an obstacle (sampled along the segment, exact for circles). */
export function segmentToShape(ax: number, az: number, bx: number, bz: number, o: Obstacle): { d: number; t: number; nx: number; nz: number } {
  const s = o.shape;
  if (s.type === 'circle') {
    const vx = bx - ax;
    const vz = bz - az;
    const l2 = vx * vx + vz * vz;
    const t = l2 > 1e-12 ? Math.max(0, Math.min(1, ((s.x - ax) * vx + (s.z - az) * vz) / l2)) : 0;
    const r = pointToShape(ax + vx * t, az + vz * t, o);
    return { d: r.d, t, nx: r.nx, nz: r.nz };
  }
  const len = Math.hypot(bx - ax, bz - az);
  const n = Math.max(2, Math.ceil(len / 0.1));
  let best = { d: Infinity, t: 0, nx: 0, nz: 0 };
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = pointToShape(ax + (bx - ax) * t, az + (bz - az) * t, o);
    if (r.d < best.d - 1e-9) best = { d: r.d, t, nx: r.nx, nz: r.nz };
  }
  return best;
}

/**
 * Sweep a circle of radius `radius` from A along a direction for `length`; return the first distance along the
 * sweep at which it touches the obstacle, or null.
 */
export function sweepCircle(ax: number, az: number, yaw: number, length: number, radius: number, o: Obstacle): number | null {
  const f = fwd(yaw);
  const s = o.shape;
  if (s.type === 'circle') {
    // ray vs circle of radius r + radius
    const R = s.r + radius;
    const ox = ax - s.x;
    const oz = az - s.z;
    const b = ox * f.x + oz * f.z;
    const c = ox * ox + oz * oz - R * R;
    if (c <= 0) return 0;
    const disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    if (t < 0 || t > length) return null;
    return t;
  }
  const step = 0.1;
  for (let d = 0; d <= length + 1e-9; d += step) {
    if (pointToShape(ax + f.x * d, az + f.z * d, o).d <= radius) return d;
  }
  return null;
}

/** Width of an obstacle seen along a travel direction (extent perpendicular to it). */
export function widthAcross(o: Obstacle, travelYaw: number): number {
  const s = o.shape;
  if (s.type === 'circle') return 2 * s.r;
  const r = right(travelYaw);
  const c = Math.cos(s.yaw);
  const sn = Math.sin(s.yaw);
  // box axes in world
  const ax = { x: c, z: sn };
  const az = { x: -sn, z: c };
  return 2 * (s.hx * Math.abs(ax.x * r.x + ax.z * r.z) + s.hz * Math.abs(az.x * r.x + az.z * r.z));
}

/** Depth of an obstacle along a travel direction. */
export function depthAlong(o: Obstacle, travelYaw: number): number {
  return widthAcross(o, travelYaw + Math.PI / 2);
}

/** Angle (rad, 0..PI/2) between the travel direction and the box's face normal it approaches; 0 for circles. */
export function approachAngle(o: Obstacle, travelYaw: number): number {
  const s = o.shape;
  if (s.type === 'circle') return 0;
  const f = fwd(travelYaw);
  const c = Math.cos(s.yaw);
  const sn = Math.sin(s.yaw);
  // which face: the one whose normal is most aligned with travel
  const dx = Math.abs(f.x * c + f.z * sn);
  const dz = Math.abs(-f.x * sn + f.z * c);
  const cos = Math.max(dx, dz);
  return Math.acos(Math.min(1, cos));
}

export function obstacleCentre(o: Obstacle): P2 {
  return { x: o.shape.x, z: o.shape.z };
}
