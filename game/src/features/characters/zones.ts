/**
 * Hit zones of the blocky figure as oriented boxes (pure: no three.js, no DOM).
 *
 * Every box is defined in the space of one rig bone (render/characterRig.ts), with sizes taken from the
 * boxes the rig actually draws, so what you see is what you hit. Each time zones are needed they are
 * rebuilt from that figure's current animated bone matrices (`computeZoneBoxes`), so a raised arm is hit
 * where it is drawn, and a shot through the gap between the arm and the torso, or between the legs, misses.
 *
 * Bone matrices are column-major 4x4 (three.js `Matrix4.elements` layout), one per `BONE` slot.
 */
import type { HitZone } from './api';

/** Slots in a figure's bone-matrix array. 0..14 are the rig's bones, then the hat object and the held weapon. */
export const BONES = [
  'hips', 'torso', 'neck', 'armL', 'elbowL', 'wristL', 'armR', 'elbowR', 'wristR',
  'legL', 'kneeL', 'ankleL', 'legR', 'kneeR', 'ankleR', 'hat', 'weapon',
] as const;
export type BoneSlot = (typeof BONES)[number];
export const BONE_COUNT = BONES.length;
export const B: Readonly<Record<BoneSlot, number>> = Object.fromEntries(BONES.map((b, i) => [b, i])) as Record<BoneSlot, number>;

export interface ZoneBoxDef {
  zone: HitZone;
  bone: BoneSlot;
  /** Centre and half extents in bone space, metres. */
  c: [number, number, number];
  h: [number, number, number];
}

/**
 * Measured from the rig's boxes (characterRig.ts constructor; head size 0.36, hat at y 0.404 in neck space).
 * Comments give the rig boxes each zone covers.
 */
export const ZONE_BOXES: readonly ZoneBoxDef[] = [
  // head block, hair cap and back, sideburns, ears, nose, neck stub
  { zone: 'head', bone: 'neck', c: [0, 0.2, -0.0125], h: [0.205, 0.205, 0.1975] },
  // brim with its curled edges / crown, band and crease ridge (hat space = neck space while worn)
  { zone: 'hat', bone: 'hat', c: [0, 0.418, 0.005], h: [0.37, 0.034, 0.325] },
  { zone: 'hat', bone: 'hat', c: [0, 0.54, 0], h: [0.19, 0.117, 0.175] },
  // shirt, vest panels, broad shoulders, bandana collar
  { zone: 'torso', bone: 'torso', c: [0, 0.22, -0.005], h: [0.26, 0.22, 0.155] },
  // trousers top and belt
  { zone: 'torso', bone: 'hips', c: [0, 0.006, 0], h: [0.23, 0.0915, 0.14] },
  // the belt buckle sits proud of the belt, so a shot at it reaches it first
  { zone: 'buckle', bone: 'hips', c: [0, 0.065, -0.148], h: [0.0425, 0.0275, 0.009] },
  { zone: 'arm_l', bone: 'armL', c: [0, -0.125, 0], h: [0.0675, 0.15, 0.07] },
  { zone: 'arm_l', bone: 'elbowL', c: [0, -0.12, 0], h: [0.0675, 0.12, 0.07] },
  { zone: 'arm_r', bone: 'armR', c: [0, -0.125, 0], h: [0.0675, 0.15, 0.07] },
  { zone: 'arm_r', bone: 'elbowR', c: [0, -0.12, 0], h: [0.0675, 0.12, 0.07] },
  // hand with thumb
  { zone: 'hand_l', bone: 'wristL', c: [0, -0.06, -0.015], h: [0.055, 0.06, 0.075] },
  { zone: 'hand_r', bone: 'wristR', c: [0, -0.06, -0.015], h: [0.055, 0.06, 0.075] },
  // thigh / knee, shin and boot shaft / foot with heel
  { zone: 'leg_l', bone: 'legL', c: [0, -0.195, 0], h: [0.085, 0.215, 0.095] },
  { zone: 'leg_l', bone: 'kneeL', c: [0, -0.184, 0], h: [0.085, 0.186, 0.0925] },
  { zone: 'leg_l', bone: 'ankleL', c: [0, -0.045, -0.0475], h: [0.08, 0.045, 0.1575] },
  { zone: 'leg_r', bone: 'legR', c: [0, -0.195, 0], h: [0.085, 0.215, 0.095] },
  { zone: 'leg_r', bone: 'kneeR', c: [0, -0.184, 0], h: [0.085, 0.186, 0.0925] },
  { zone: 'leg_r', bone: 'ankleR', c: [0, -0.045, -0.0475], h: [0.08, 0.045, 0.1575] },
  // held weapon: socket space (grip at the origin, barrel along -Z). Length set per figure (weaponLength).
  { zone: 'weapon', bone: 'weapon', c: [0, 0.035, -0.15], h: [0.025, 0.06, 0.15] },
];
export const ZONE_BOX_COUNT = ZONE_BOXES.length;
export const WEAPON_BOX = ZONE_BOXES.findIndex((z) => z.zone === 'weapon');
export const HAT_BOXES = ZONE_BOXES.flatMap((z, i) => (z.zone === 'hat' ? [i] : []));

/** Floats per box in a zone buffer: centre 3, three unit axes 9, half extents 3. */
export const BOX_STRIDE = 15;

export interface ZoneOptions {
  /** World offset added to every matrix translation (the floating origin). */
  ox: number; oz: number;
  hatOn: boolean;
  /** 0 when nothing is held; otherwise the held weapon's length, m. */
  weaponLength: number;
  /** A wardrobe hat's own box in hat space [cx, cy, cz, hx, hy, hz]; replaces the rig hat's two boxes. */
  hatBox?: readonly number[] | null;
}

/**
 * Fill `out` (ZONE_BOX_COUNT * BOX_STRIDE floats) with world-space oriented boxes from bone matrices.
 * Boxes that do not exist right now (hat off, nothing held) get zero half extents and never hit.
 * Returns a bounding sphere [cx, cy, cz, r] of all live boxes in `sphere`.
 */
export function computeZoneBoxes(mats: ArrayLike<number>, o: ZoneOptions, out: Float64Array, sphere: Float64Array): void {
  let minx = Infinity, miny = Infinity, minz = Infinity, maxx = -Infinity, maxy = -Infinity, maxz = -Infinity;
  for (let i = 0; i < ZONE_BOX_COUNT; i++) {
    const def = ZONE_BOXES[i]!;
    const k = i * BOX_STRIDE;
    const dead = (def.zone === 'hat' && !o.hatOn) || (def.zone === 'weapon' && !(o.weaponLength > 0));
    if (dead) { for (let j = 0; j < BOX_STRIDE; j++) out[k + j] = 0; continue; }
    const m = B[def.bone] * 16;
    let cx = def.c[0], cy = def.c[1], cz = def.c[2];
    let hx = def.h[0], hy = def.h[1], hz = def.h[2];
    if (def.zone === 'weapon') { hz = o.weaponLength / 2; cz = -hz + 0.04; }
    if (def.zone === 'hat' && o.hatBox) {
      if (i !== HAT_BOXES[0]) { for (let j = 0; j < BOX_STRIDE; j++) out[k + j] = 0; continue; }
      cx = o.hatBox[0]!; cy = o.hatBox[1]!; cz = o.hatBox[2]!; hx = o.hatBox[3]!; hy = o.hatBox[4]!; hz = o.hatBox[5]!;
    }
    // centre
    out[k] = mats[m] * cx + mats[m + 4] * cy + mats[m + 8] * cz + mats[m + 12] + o.ox;
    out[k + 1] = mats[m + 1] * cx + mats[m + 5] * cy + mats[m + 9] * cz + mats[m + 13];
    out[k + 2] = mats[m + 2] * cx + mats[m + 6] * cy + mats[m + 10] * cz + mats[m + 14] + o.oz;
    // axes (normalised columns); a scaled bone scales the half extents instead
    for (let a = 0; a < 3; a++) {
      const x = mats[m + a * 4], y = mats[m + a * 4 + 1], z = mats[m + a * 4 + 2];
      const len = Math.hypot(x, y, z) || 1;
      out[k + 3 + a * 3] = x / len; out[k + 4 + a * 3] = y / len; out[k + 5 + a * 3] = z / len;
      if (a === 0) hx *= len; else if (a === 1) hy *= len; else hz *= len;
    }
    out[k + 12] = hx; out[k + 13] = hy; out[k + 14] = hz;
    // extent of the box along world axes, for the bounding volume
    for (let a = 0; a < 3; a++) {
      const e = Math.abs(out[k + 3 + a]) * hx + Math.abs(out[k + 6 + a]) * hy + Math.abs(out[k + 9 + a]) * hz;
      const c = out[k + a];
      if (a === 0) { minx = Math.min(minx, c - e); maxx = Math.max(maxx, c + e); }
      else if (a === 1) { miny = Math.min(miny, c - e); maxy = Math.max(maxy, c + e); }
      else { minz = Math.min(minz, c - e); maxz = Math.max(maxz, c + e); }
    }
  }
  sphere[0] = (minx + maxx) / 2; sphere[1] = (miny + maxy) / 2; sphere[2] = (minz + maxz) / 2;
  sphere[3] = Math.hypot(maxx - minx, maxy - miny, maxz - minz) / 2;
}

/** Result of a segment test against one figure's boxes. */
export interface ZoneRayHit {
  box: number;
  zone: HitZone;
  t: number;
  nx: number; ny: number; nz: number;
}

/**
 * Segment a->b against one figure's boxes. Returns the nearest entry (t in 0..1) or null.
 * A segment that starts inside a box reports that box at t = 0.
 */
export function segmentVsZones(boxes: Float64Array, ax: number, ay: number, az: number, bx: number, by: number, bz: number, out: ZoneRayHit, tMax = 1): ZoneRayHit | null {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  let best = tMax, bestBox = -1, bnx = 0, bny = 0, bnz = 0;
  for (let i = 0; i < ZONE_BOX_COUNT; i++) {
    const k = i * BOX_STRIDE;
    const hx = boxes[k + 12];
    if (!(hx > 0)) continue;
    const px = ax - boxes[k], py = ay - boxes[k + 1], pz = az - boxes[k + 2];
    let t0 = 0, t1 = best, axis = -1, sign = 0, ok = true;
    for (let a = 0; a < 3 && ok; a++) {
      const ux = boxes[k + 3 + a * 3], uy = boxes[k + 4 + a * 3], uz = boxes[k + 5 + a * 3];
      const h = boxes[k + 12 + a];
      const o = px * ux + py * uy + pz * uz;
      const d = dx * ux + dy * uy + dz * uz;
      if (Math.abs(d) < 1e-12) { if (o < -h || o > h) ok = false; continue; }
      const inv = 1 / d;
      let ta = (-h - o) * inv, tb = (h - o) * inv;
      let s = -1;
      if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; s = 1; }
      if (ta > t0) { t0 = ta; axis = a; sign = s; }
      if (tb < t1) t1 = tb;
      if (t0 > t1) ok = false;
    }
    if (!ok || t0 > best || (t0 === best && bestBox >= 0)) continue;
    best = t0; bestBox = i;
    if (axis < 0) { bnx = -dx; bny = -dy; bnz = -dz; }
    else {
      bnx = boxes[k + 3 + axis * 3] * sign; bny = boxes[k + 4 + axis * 3] * sign; bnz = boxes[k + 5 + axis * 3] * sign;
    }
  }
  if (bestBox < 0) return null;
  const nl = Math.hypot(bnx, bny, bnz) || 1;
  out.box = bestBox; out.zone = ZONE_BOXES[bestBox]!.zone; out.t = best;
  out.nx = bnx / nl; out.ny = bny / nl; out.nz = bnz / nl;
  return out;
}

/** Squared distance from point p to segment a->b. */
export function pointSegmentDist2(px: number, py: number, pz: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const l2 = dx * dx + dy * dy + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + dx * t - px, y = ay + dy * t - py, z = az + dz * t - pz;
  return x * x + y * y + z * z;
}

/** Does segment a->b pass within r of the sphere (c, sr)? */
export function segmentNearSphere(c: ArrayLike<number>, r: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
  const rr = c[3] + r;
  return pointSegmentDist2(c[0], c[1], c[2], ax, ay, az, bx, by, bz) <= rr * rr;
}

/** Rules zone id (rules/src/damage/zones.ts) for a contract zone. */
export function rulesZone(z: HitZone): string {
  return z === 'weapon' ? 'held_weapon' : z;
}
