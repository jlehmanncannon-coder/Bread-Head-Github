/**
 * Reusable pure geometry for hit detection: segment versus oriented box (slab test), segment versus capsule,
 * and a BoxRigHitTester that turns a figure's named zone boxes into WorldHits (B.9 item 2, C.2, C.4, C.5).
 */
import type { Vec3 } from '../core';
import { ZONE_INDEX, ZONES, type RigKind, type ZoneId } from '../damage/zones';
import type { WorldHit } from './ports';

/** An oriented box: centre, three orthonormal axes, half extents along them. Plain data. */
export interface OrientedBox {
  c: Vec3;
  ax: Vec3;
  ay: Vec3;
  az: Vec3;
  /** Half extents along ax, ay, az. */
  h: Vec3;
}

/** Result record for the primitive tests (mutable, reusable). */
export interface SegmentHitResult {
  /** Distance along the segment, m. */
  t: number;
  nx: number;
  ny: number;
  nz: number;
}

export const makeSegmentHitResult = (): SegmentHitResult => ({ t: 0, nx: 0, ny: 0, nz: 0 });

/**
 * Segment (origin, unit direction, length) versus oriented box. Reports the entry distance and the entry face normal.
 * A segment that starts inside the box hits at t = 0 with the normal opposite the direction (a contact shot).
 */
export function segmentVsObb(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, len: number, box: OrientedBox, out: SegmentHitResult): boolean {
  const px = ox - box.c.x;
  const py = oy - box.c.y;
  const pz = oz - box.c.z;
  let tNear = -Infinity;
  let tFar = Infinity;
  let axis = -1;
  let sign = 1;
  for (let i = 0; i < 3; i++) {
    const a = i === 0 ? box.ax : i === 1 ? box.ay : box.az;
    const h = i === 0 ? box.h.x : i === 1 ? box.h.y : box.h.z;
    const o = px * a.x + py * a.y + pz * a.z;
    const r = dx * a.x + dy * a.y + dz * a.z;
    if (Math.abs(r) < 1e-12) {
      if (o < -h || o > h) return false;
      continue;
    }
    const inv = 1 / r;
    let t1 = (-h - o) * inv;
    let t2 = (h - o) * inv;
    let s = -1; // entering through the -h face means the normal points along -axis
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      s = 1;
    }
    if (t1 > tNear) {
      tNear = t1;
      axis = i;
      sign = s;
    }
    if (t2 < tFar) tFar = t2;
    if (tNear > tFar) return false;
  }
  if (tFar < 0 || tNear > len) return false;
  if (tNear < 0 || axis < 0) {
    out.t = 0;
    out.nx = -dx;
    out.ny = -dy;
    out.nz = -dz;
    return true;
  }
  const a = axis === 0 ? box.ax : axis === 1 ? box.ay : box.az;
  out.t = tNear;
  out.nx = a.x * sign;
  out.ny = a.y * sign;
  out.nz = a.z * sign;
  return true;
}

/**
 * Segment versus capsule (axis p0..p1, radius r). Ropes (B.9: radius 0.015 m, tested at 0.05 m) and limbs.
 * A segment starting inside hits at t = 0.
 */
export function segmentVsCapsule(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, len: number, p0: Vec3, p1: Vec3, r: number, out: SegmentHitResult): boolean {
  const bax = p1.x - p0.x;
  const bay = p1.y - p0.y;
  const baz = p1.z - p0.z;
  const oax = ox - p0.x;
  const oay = oy - p0.y;
  const oaz = oz - p0.z;
  const baba = bax * bax + bay * bay + baz * baz;
  const bard = bax * dx + bay * dy + baz * dz;
  const baoa = bax * oax + bay * oay + baz * oaz;
  const rdoa = dx * oax + dy * oay + dz * oaz;
  const oaoa = oax * oax + oay * oay + oaz * oaz;
  // Inside test: distance from the origin to the axis segment.
  const u = baba > 0 ? Math.max(0, Math.min(1, baoa / baba)) : 0;
  const ix = oax - bax * u;
  const iy = oay - bay * u;
  const iz = oaz - baz * u;
  if (ix * ix + iy * iy + iz * iz <= r * r) {
    out.t = 0;
    out.nx = -dx;
    out.ny = -dy;
    out.nz = -dz;
    return true;
  }
  let best = Infinity;
  // Cylinder body.
  const a = baba - bard * bard;
  if (a > 1e-12) {
    const b = baba * rdoa - baoa * bard;
    const c = baba * oaoa - baoa * baoa - r * r * baba;
    const h = b * b - a * c;
    if (h >= 0) {
      const t = (-b - Math.sqrt(h)) / a;
      const y = baoa + t * bard;
      if (t >= 0 && y > 0 && y < baba) best = t;
    }
  }
  // End caps.
  for (let k = 0; k < 2; k++) {
    const cx = k === 0 ? oax : ox - p1.x;
    const cy = k === 0 ? oay : oy - p1.y;
    const cz = k === 0 ? oaz : oz - p1.z;
    const b = dx * cx + dy * cy + dz * cz;
    const c = cx * cx + cy * cy + cz * cz - r * r;
    const h = b * b - c;
    if (h >= 0) {
      const t = -b - Math.sqrt(h);
      if (t >= 0 && t < best) best = t;
    }
  }
  if (!(best <= len)) return false;
  // Normal: hit point minus the closest point on the axis.
  const hx = oax + dx * best;
  const hy = oay + dy * best;
  const hz = oaz + dz * best;
  const w = baba > 0 ? Math.max(0, Math.min(1, (hx * bax + hy * bay + hz * baz) / baba)) : 0;
  let nx = hx - bax * w;
  let ny = hy - bay * w;
  let nz = hz - baz * w;
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl;
  ny /= nl;
  nz /= nl;
  out.t = best;
  out.nx = nx;
  out.ny = ny;
  out.nz = nz;
  return true;
}

/* ------------------------------------------------------------------ rigs */

export interface RigZoneBox extends OrientedBox {
  zone: ZoneId;
}

/** A figure, horse or animal as named zone boxes in world space, at the current and (optionally) previous frame pose. */
export interface FigureRig {
  targetId: number;
  kind: RigKind;
  boxes: RigZoneBox[];
  /** B.9: test the previous frame pose too, so a sprinting target crossing the path is caught. */
  prevBoxes?: RigZoneBox[] | null;
}

/** Collider id of a zone box: unique per (target, zone). */
export function rigColliderId(targetId: number, zone: ZoneId): number {
  return -(targetId * 64 + ZONE_INDEX[zone] + 2);
}

const tmpA = makeSegmentHitResult();

/**
 * Turns rig boxes into WorldHits. Stateless apart from scratch records; one instance can serve the whole world.
 *
 * For one rig and one segment it reports, in distance order: every pass-through zone (hat, saddlebag, tack) entered
 * before the first body zone, then the first body zone. A sub-zone inside its parent (vitals in the chest) replaces the
 * parent when the segment reaches it after entering the parent. Both poses are tested and the earlier hit wins.
 */
export class BoxRigHitTester {
  private readonly passT: number[] = [];
  private readonly passIdx: number[] = [];

  /**
   * Append this rig's hits on segment (o, d, len) to `out` starting at `start`; return the number appended.
   * Hits are written into the existing records of `out` (no allocation).
   */
  sweepRig(rig: FigureRig, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, len: number, out: WorldHit[], start: number): number {
    let n = this.sweepPose(rig, rig.boxes, ox, oy, oz, dx, dy, dz, len, out, start);
    if (rig.prevBoxes && rig.prevBoxes.length) {
      const bodyNow = n > 0 ? out[start + n - 1]!.distance : Infinity;
      // Use a scratch slot past the current results to test the previous pose.
      const room = out.length - start - n;
      if (room > 0) {
        const m = this.sweepPose(rig, rig.prevBoxes, ox, oy, oz, dx, dy, dz, len, out, start + n);
        const bodyPrev = m > 0 ? out[start + n + m - 1]!.distance : Infinity;
        if (m > 0 && bodyPrev < bodyNow) {
          // The previous pose hit earlier: move its results down over the current ones.
          for (let i = 0; i < m; i++) {
            const tmp = out[start + i]!;
            out[start + i] = out[start + n + i]!;
            out[start + n + i] = tmp;
          }
          n = m;
        }
      }
    }
    return n;
  }

  /** Convenience: the nearest body-zone hit of one rig, or null. Allocates the result. */
  nearest(rig: FigureRig, from: Vec3, to: Vec3): WorldHit | null {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const len = Math.hypot(dx, dy, dz);
    if (len <= 0) return null;
    const buf: WorldHit[] = [];
    for (let i = 0; i < 8; i++) buf.push({ distance: 0, px: 0, py: 0, pz: 0, nx: 0, ny: 0, nz: 0, material: 'flesh', thicknessM: 0, colliderId: -1, targetId: -1, zone: null, blockHp: -1 });
    const n = this.sweepRig(rig, from.x, from.y, from.z, dx / len, dy / len, dz / len, len, buf, 0);
    return n > 0 ? buf[n - 1]! : null;
  }

  private sweepPose(rig: FigureRig, boxes: RigZoneBox[], ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, len: number, out: WorldHit[], start: number): number {
    let bodyIdx = -1;
    let bodyT = Infinity;
    let bnx = 0;
    let bny = 0;
    let bnz = 0;
    this.passT.length = 0;
    this.passIdx.length = 0;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]!;
      if (!segmentVsObb(ox, oy, oz, dx, dy, dz, len, b, tmpA)) continue;
      const info = ZONES[b.zone];
      if (info.passEnergyFrac !== undefined) {
        this.passT.push(tmpA.t);
        this.passIdx.push(i);
      } else if (tmpA.t < bodyT) {
        bodyT = tmpA.t;
        bodyIdx = i;
        bnx = tmpA.nx;
        bny = tmpA.ny;
        bnz = tmpA.nz;
      }
    }
    // Sub-zone substitution (vitals inside the body).
    let bodyZone: ZoneId | null = bodyIdx >= 0 ? boxes[bodyIdx]!.zone : null;
    if (bodyZone) {
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i]!;
        if (ZONES[b.zone].parent !== bodyZone) continue;
        if (segmentVsObb(ox, oy, oz, dx, dy, dz, len, b, tmpA) && tmpA.t >= bodyT) {
          bodyZone = b.zone;
          break;
        }
      }
    }
    let n = 0;
    // Pass-through zones before the body hit, in order.
    for (;;) {
      let k = -1;
      for (let j = 0; j < this.passT.length; j++) if (this.passT[j]! < bodyT && (k < 0 || this.passT[j]! < this.passT[k]!)) k = j;
      if (k < 0 || start + n >= out.length) break;
      const b = boxes[this.passIdx[k]!]!;
      segmentVsObb(ox, oy, oz, dx, dy, dz, len, b, tmpA);
      this.write(out[start + n]!, rig.targetId, b.zone, tmpA.t, ox, oy, oz, dx, dy, dz, tmpA.nx, tmpA.ny, tmpA.nz);
      n++;
      this.passT[k] = Infinity;
    }
    if (bodyZone && start + n < out.length) {
      this.write(out[start + n]!, rig.targetId, bodyZone, bodyT, ox, oy, oz, dx, dy, dz, bnx, bny, bnz);
      n++;
    }
    return n;
  }

  private write(h: WorldHit, targetId: number, zone: ZoneId, t: number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, nx: number, ny: number, nz: number): void {
    h.distance = t;
    h.px = ox + dx * t;
    h.py = oy + dy * t;
    h.pz = oz + dz * t;
    h.nx = nx;
    h.ny = ny;
    h.nz = nz;
    h.material = ZONES[zone].material;
    h.thicknessM = 0;
    h.colliderId = rigColliderId(targetId, zone);
    h.targetId = targetId;
    h.zone = zone;
    h.blockHp = -1;
  }
}

/* ------------------------------------------------------------------ rig templates */

/**
 * Build a box in a figure's local frame (x right, y up, z forward; feet at `pos`, facing `yaw` about +Y,
 * yaw 0 faces +Z). `centre` and `size` (full extents) are local.
 */
export function localBox(pos: Vec3, yaw: number, centre: Vec3, size: Vec3): OrientedBox {
  const s = Math.sin(yaw);
  const c = Math.cos(yaw);
  const fz: Vec3 = { x: s, y: 0, z: c };
  const rx: Vec3 = { x: -c, y: 0, z: s }; // forward x up
  const up: Vec3 = { x: 0, y: 1, z: 0 };
  return {
    c: { x: pos.x + rx.x * centre.x + fz.x * centre.z, y: pos.y + centre.y, z: pos.z + rx.z * centre.x + fz.z * centre.z },
    ax: rx,
    ay: up,
    az: fz,
    h: { x: size.x / 2, y: size.y / 2, z: size.z / 2 },
  };
}

const zb = (zone: ZoneId, pos: Vec3, yaw: number, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number): RigZoneBox => ({
  zone,
  ...localBox(pos, yaw, { x: cx, y: cy, z: cz }, { x: sx, y: sy, z: sz }),
});

export interface HumanRigOptions {
  hat?: boolean;
  /** Hand holding a weapon, or null. Default right. */
  weaponHand?: 'right' | 'left' | null;
  /** Held weapon box size (w, h, d), m. Default a revolver 0.04 x 0.12 x 0.28. */
  weaponSize?: Vec3;
}

/** A standing 1.8 m figure with the C.2 box sizes (arms hanging, weapon held forward). For tests, the range and the harness. */
export function humanRig(targetId: number, pos: Vec3, yaw = 0, o: HumanRigOptions = {}): FigureRig {
  const hand = o.weaponHand === undefined ? 'right' : o.weaponHand;
  const ws = o.weaponSize ?? { x: 0.04, y: 0.12, z: 0.28 };
  const boxes: RigZoneBox[] = [
    zb('leg_l', pos, yaw, -0.105, 0.43, 0, 0.16, 0.86, 0.16),
    zb('leg_r', pos, yaw, 0.105, 0.43, 0, 0.16, 0.86, 0.16),
    zb('torso', pos, yaw, 0, 1.15, 0, 0.42, 0.58, 0.24),
    zb('buckle', pos, yaw, 0, 0.89, 0.13, 0.07, 0.06, 0.02),
    zb('head', pos, yaw, 0, 1.57, 0, 0.24, 0.26, 0.24),
    zb('arm_l', pos, yaw, -0.27, 1.14, 0, 0.12, 0.6, 0.12),
    zb('arm_r', pos, yaw, 0.27, 1.14, 0, 0.12, 0.6, 0.12),
    zb('hand_l', pos, yaw, -0.27, 0.79, 0, 0.1, 0.1, 0.1),
    zb('hand_r', pos, yaw, 0.27, 0.79, 0, 0.1, 0.1, 0.1),
  ];
  if (o.hat !== false) boxes.push(zb('hat', pos, yaw, 0, 1.74, 0, 0.32, 0.12, 0.32));
  if (hand) boxes.push(zb('held_weapon', pos, yaw, hand === 'right' ? 0.27 : -0.27, 0.79, 0.05 + ws.z / 2, ws.x, ws.y, ws.z));
  return { targetId, kind: 'human', boxes };
}

/** A horse, 1.6 m at the withers (C.4 zones). */
export function horseRig(targetId: number, pos: Vec3, yaw = 0, o: { saddlebags?: boolean; tack?: boolean } = {}): FigureRig {
  const boxes: RigZoneBox[] = [
    zb('horse_body', pos, yaw, 0, 1.25, 0, 0.6, 0.7, 1.6),
    zb('horse_neck', pos, yaw, 0, 1.55, 0.95, 0.3, 0.5, 0.5),
    zb('horse_head', pos, yaw, 0, 1.75, 1.4, 0.25, 0.3, 0.55),
    zb('horse_leg_fl', pos, yaw, -0.2, 0.45, 0.6, 0.14, 0.9, 0.14),
    zb('horse_leg_fr', pos, yaw, 0.2, 0.45, 0.6, 0.14, 0.9, 0.14),
    zb('horse_leg_hl', pos, yaw, -0.2, 0.45, -0.6, 0.14, 0.9, 0.14),
    zb('horse_leg_hr', pos, yaw, 0.2, 0.45, -0.6, 0.14, 0.9, 0.14),
  ];
  if (o.saddlebags !== false) {
    boxes.push(zb('saddlebag', pos, yaw, -0.36, 1.2, -0.45, 0.1, 0.3, 0.35));
    boxes.push(zb('saddlebag', pos, yaw, 0.36, 1.2, -0.45, 0.1, 0.3, 0.35));
  }
  if (o.tack !== false) boxes.push(zb('tack', pos, yaw, 0, 1.5, 1.25, 0.34, 0.03, 0.3));
  return { targetId, kind: 'horse', boxes };
}

/** A four-legged animal with body length L and shoulder height H (C.5 zones; vitals inside the chest). */
export function animalRig(targetId: number, pos: Vec3, yaw = 0, size: { lengthM: number; heightM: number } = { lengthM: 1.4, heightM: 1.0 }): FigureRig {
  const L = size.lengthM;
  const H = size.heightM;
  const legH = H * 0.5;
  const bodyH = H * 0.5;
  const w = Math.max(0.12, L * 0.3);
  const legW = Math.max(0.04, w * 0.25);
  const head = Math.max(0.1, H * 0.25);
  const by = legH + bodyH / 2;
  const boxes: RigZoneBox[] = [
    zb('animal_body', pos, yaw, 0, by, 0, w, bodyH, L),
    zb('animal_vitals', pos, yaw, 0, by, L * 0.22, w * 0.6, bodyH * 0.6, L * 0.25),
    zb('animal_head', pos, yaw, 0, legH + bodyH * 0.9, L / 2 + head / 2, head * 0.8, head, head),
    zb('animal_leg_fl', pos, yaw, -w / 3, legH / 2, L * 0.38, legW, legH, legW),
    zb('animal_leg_fr', pos, yaw, w / 3, legH / 2, L * 0.38, legW, legH, legW),
    zb('animal_leg_hl', pos, yaw, -w / 3, legH / 2, -L * 0.38, legW, legH, legW),
    zb('animal_leg_hr', pos, yaw, w / 3, legH / 2, -L * 0.38, legW, legH, legW),
  ];
  return { targetId, kind: 'animal', boxes };
}
