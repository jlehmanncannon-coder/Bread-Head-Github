/**
 * World probes for the movement verbs: ledges (vault / hop-up / climb), climbable surfaces, shelter.
 * All in WORLD metres. Characters' capsules (kinematic bodies) are ignored so a figure never vaults a person.
 *
 * Ledge rules (systems.md 2.3.4): obstacle height measured from the feet:
 *   <= 0.5 automatic step-up (nothing to do) | 0.5-1.2 and <= 0.8 deep: vault | 0.5-1.2 deeper: hop up |
 *   1.2-2.2: climb | > 2.2: nothing, no prompt. The ledge must be within 0.7 m ahead and 30 deg of facing.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import type { PhysicsWorld, ColliderMeta } from '../../physics/physicsWorld';
import type { CharacterBody } from '../../physics/characterController';
import type { MotorParams, Traverse } from '../../sim/characterMotor';
import type { Vec3 } from '../../sim/math';

export interface Hit { distance: number; x: number; y: number; z: number; nx: number; ny: number; nz: number; meta: ColliderMeta; collider: RAPIER.Collider }

export class Prober {
  /** Rays cast since construction (for the cost report). */
  rays = 0;
  private ray: RAPIER.Ray | null = null;
  constructor(readonly pw: PhysicsWorld) {}

  /** Ray in WORLD metres ignoring `exclude` and every character capsule. `dir` must be unit length. */
  cast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, exclude?: RAPIER.Collider): Hit | null {
    this.rays++;
    const R = this.pw.R;
    if (!this.ray) this.ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
    const r = this.ray;
    r.origin = { x: ox - this.pw.origin.x, y: oy, z: oz - this.pw.origin.z };
    r.dir = { x: dx, y: dy, z: dz };
    const hit = this.pw.world.castRayAndGetNormal(r, max, true, undefined, undefined, exclude, undefined,
      (c) => { const b = c.parent(); return !b || !b.isKinematic(); });
    if (!hit) return null;
    const d = hit.timeOfImpact;
    return { distance: d, x: ox + dx * d, y: oy + dy * d, z: oz + dz * d, nx: hit.normal.x, ny: hit.normal.y, nz: hit.normal.z, meta: this.pw.metaOf(hit.collider), collider: hit.collider };
  }
}

export interface LedgeOptions {
  /** Feet height of the ground the figure left (when airborne), for the "height above ground" rule. */
  groundY: number;
  airborne: boolean;
  /** Horizontal speed when the move starts (vault keeps 80% of it). */
  speed: number;
  /** Only vaults (auto-vault at sprint never climbs). */
  vaultOnly?: boolean;
  vaultMin: number; vaultMax: number; vaultDepthMax: number; climbMax: number;
  ahead: number; angleDeg: number;
}

export interface LedgeResult {
  kind: 'vault' | 'hop' | 'climb' | 'none';
  /** Obstacle height above the reference ground, m. */
  height: number;
  depth: number;
  traverse: Traverse | null;
  /** Why nothing happened (for the lab and tests). */
  reason: string;
}

const NONE = (reason: string, height = 0, depth = 0): LedgeResult => ({ kind: 'none', height, depth, traverse: null, reason });

/**
 * Look for a ledge in direction (dx, dz) (unit, horizontal) from the feet. Returns the traversal to start, if any.
 */
export function findLedge(pr: Prober, body: CharacterBody, feet: Vec3, dx: number, dz: number, p: MotorParams, o: LedgeOptions): LedgeResult {
  const r = body.p.radius;
  const ex = body.collider;
  const reach = r + o.ahead;
  // 1. the face: forward rays from the body axis at several heights
  let face: Hit | null = null;
  for (const h of [0.55, 0.85, 1.2, 1.7, 2.2]) {
    const hh = o.airborne ? h - 0.3 : h;
    if (hh < 0.15) continue;
    const hit = pr.cast(feet.x, feet.y + hh, feet.z, dx, 0, dz, reach, ex);
    if (hit && (!face || hit.distance < face.distance - 0.02)) face = hit;
  }
  if (!face) return NONE('no face');
  if (face.meta.tag === 'climbable') return NONE('climbable');
  const facing = -(face.nx * dx + face.nz * dz);
  if (facing < Math.cos((o.angleDeg * Math.PI) / 180)) return NONE('angle');
  if (Math.abs(face.ny) > 0.6) return NONE('not a wall');
  // face plane distance along dir from the body axis
  const dFace = face.distance;
  // 2. the top: straight down just past the face
  const topStartY = Math.max(feet.y, o.groundY) + o.climbMax + 0.6;
  const px = feet.x + dx * (dFace + 0.12), pz = feet.z + dz * (dFace + 0.12);
  const down = pr.cast(px, topStartY, pz, 0, -1, 0, topStartY - feet.y + 0.3, ex);
  if (!down || down.distance < 0.02) return NONE('too tall', o.climbMax + 0.6);
  if (down.ny < 0.7) return NONE('top not flat');
  const topY = down.y;
  const height = topY - o.groundY;
  const rel = topY - feet.y;
  if (height <= o.vaultMin - 0.02 && !o.airborne) return NONE('step', height);
  if (height > o.climbMax + 0.02) return NONE('too tall', height);
  if (o.airborne && (rel < -0.35 || rel > 1.75)) return NONE('out of reach', height);
  // 3. depth: from beyond the far side, back toward the face
  const back = 1.25;
  const bx = feet.x + dx * (dFace + back), bz = feet.z + dz * (dFace + back);
  const rev = pr.cast(bx, topY - 0.08, bz, -dx, 0, -dz, back, ex);
  const depth = !rev ? 0.05 : rev.distance < 0.02 ? back + 0.5 : back - rev.distance;
  const thin = depth <= o.vaultDepthMax;
  const facingYaw = Math.atan2(-dx, -dz);
  const off = (along: number, up: number) => ({ x: dx * along, y: up, z: dz * along });
  const fits = (along: number, y: number, h: number) => body.fitsAt({ x: feet.x + dx * along, y, z: feet.z + dz * along }, h);

  if (height <= o.vaultMax + 0.02 && thin) {
    // vault: over and down the far side
    const over = topY - feet.y + 0.14;
    const endAlong = dFace + depth + r + 0.22;
    // the body must pass over the top: clear line a little above it
    const clear = pr.cast(feet.x, topY + 0.35, feet.z, dx, 0, dz, endAlong + r, ex);
    if (clear) return NONE('no room over', height, depth);
    const land = pr.cast(feet.x + dx * endAlong, topY + 0.4, feet.z + dz * endAlong, 0, -1, 0, 6, ex);
    const landY = land ? land.y : topY - 6;
    if (!fits(endAlong, landY + 0.02, p.standHeight)) return NONE('no room beyond', height, depth);
    const keep = Math.max(o.speed * p.vaultKeep, 2.4);
    const t: Traverse = {
      kind: 'vault', t: 0, dur: p.vaultTime, commit: p.vaultCommit, canDrop: false, dirX: dx, dirZ: dz, facing: facingYaw,
      keys: [{ t: 0, ...off(0, 0) }, { t: 0.32, ...off(Math.max(0, dFace - r * 0.4), over) }, { t: 0.68, ...off(dFace + depth + 0.05, over) }, { t: 1, ...off(endAlong, landY - feet.y) }],
      exitVel: { x: dx * keep, y: 0, z: dz * keep },
      then: land && Math.abs(landY - (feet.y)) < 0.6 ? 'ground' : 'air',
    };
    return { kind: 'vault', height, depth, traverse: t, reason: 'ok' };
  }
  if (o.vaultOnly) return NONE('auto-vault only', height, depth);
  // hop up / climb: stand on top
  const standAlong = dFace + r + 0.12;
  if (!fits(standAlong, topY + 0.02, p.standHeight)) return NONE('no room on top', height, depth);
  const head = pr.cast(feet.x, feet.y + 0.5, feet.z, 0, 1, 0, topY - feet.y + p.standHeight - 0.2, ex);
  if (head) return NONE('ceiling', height, depth);
  const climb = height > o.vaultMax + 0.02;
  if (!climb) {
    const t: Traverse = {
      kind: 'hop', t: 0, dur: p.hopTime, commit: p.hopTime * 0.5, canDrop: false, dirX: dx, dirZ: dz, facing: facingYaw,
      keys: [{ t: 0, ...off(0, 0) }, { t: 0.45, ...off(Math.max(0, dFace - r * 0.6), rel + 0.12) }, { t: 1, ...off(standAlong, rel + 0.02) }],
      exitVel: { x: dx * Math.min(o.speed, 2.5), y: 0, z: dz * Math.min(o.speed, 2.5) },
      then: 'ground',
    };
    return { kind: 'hop', height, depth, traverse: t, reason: 'ok' };
  }
  // climb up the face, then over the lip; time scales with how much is left to climb when caught mid-air
  const atWall = Math.max(0, dFace - r - 0.03);
  const dur = o.airborne ? Math.max(0.3, p.climbTime * Math.min(1, Math.max(0.4, rel / 1.6))) : p.climbTime;
  const t: Traverse = {
    kind: 'climb', t: 0, dur, commit: Math.min(p.climbCommit, dur * 0.5), canDrop: true, dirX: dx, dirZ: dz, facing: facingYaw,
    keys: [{ t: 0, ...off(0, 0) }, { t: 0.15, ...off(atWall * 0.8, Math.max(0, rel - 1.4) * 0.5) }, { t: 0.55, ...off(atWall, rel - 0.55) },
      { t: 0.8, ...off(atWall + 0.15, rel + 0.12) }, { t: 1, ...off(standAlong, rel + 0.02) }],
    exitVel: { x: 0, y: 0, z: 0 },
    then: 'ground',
  };
  return { kind: 'climb', height, depth, traverse: t, reason: 'ok' };
}

/** A climbable surface (world tag `climbable`) straight ahead within reach: its outward normal, or null. */
export function findClimbable(pr: Prober, body: CharacterBody, feet: Vec3, dx: number, dz: number, heights = [0.9, 1.4]): { nx: number; nz: number; dist: number } | null {
  for (const h of heights) {
    const hit = pr.cast(feet.x, feet.y + h, feet.z, dx, 0, dz, body.p.radius + 0.45, body.collider);
    if (hit && hit.meta.tag === 'climbable' && -(hit.nx * dx + hit.nz * dz) > 0.6) {
      const l = Math.hypot(hit.nx, hit.nz) || 1;
      return { nx: hit.nx / l, nz: hit.nz / l, dist: hit.distance };
    }
  }
  return null;
}

export interface ShelterSpot {
  kind: 'low' | 'high';
  nx: number; nz: number;
  /** Feet position to snap to. */
  x: number; y: number; z: number;
  dist: number;
  coverHandle: number;
}

const isCover = (m: ColliderMeta) => m.tag === 'cover_low' || m.tag === 'cover_high';

/**
 * Best shelter within range: rays in a ring at knee height; only colliders tagged cover_low / cover_high.
 * Prefers cover in front of the camera and close by.
 */
export function findShelter(pr: Prober, body: CharacterBody, feet: Vec3, viewYaw: number, range: number, lowMax: number, crouchH: number): ShelterSpot | null {
  const r = body.p.radius;
  const fx = -Math.sin(viewYaw), fz = -Math.cos(viewYaw);
  let best: ShelterSpot | null = null, bestScore = Infinity;
  const N = 24;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const dx = Math.sin(a), dz = Math.cos(a);
    const hit = pr.cast(feet.x, feet.y + 0.5, feet.z, dx, 0, dz, range + r, body.collider);
    if (!hit || !isCover(hit.meta) || Math.abs(hit.ny) > 0.5) continue;
    const l = Math.hypot(hit.nx, hit.nz) || 1;
    const nx = hit.nx / l, nz = hit.nz / l;
    // stand square to the face, at the foot of the ray hit
    const x = hit.x + nx * (r + 0.05), z = hit.z + nz * (r + 0.05);
    const dist = Math.hypot(x - feet.x, z - feet.z);
    const ahead = dx * fx + dz * fz;
    const score = dist + (1 - ahead) * 0.9;
    if (score >= bestScore) continue;
    // kind: the tag decides; a chest-height ray confirms
    const chest = pr.cast(feet.x, feet.y + 1.35, feet.z, dx, 0, dz, hit.distance + 0.4, body.collider);
    let kind: 'low' | 'high' = hit.meta.tag === 'cover_high' ? 'high' : 'low';
    if (kind === 'high' && !chest) kind = 'low';
    const g = pr.cast(x, feet.y + 1.0, z, 0, -1, 0, 2.5, body.collider);
    const y = g ? g.y : feet.y;
    if (!body.fitsAt({ x, y: y + 0.02, z }, kind === 'low' ? crouchH : body.p.standHeight)) continue;
    void lowMax;
    best = { kind, nx, nz, x, y, z, dist, coverHandle: hit.collider.handle };
    bestScore = score;
  }
  return best;
}

/**
 * While sheltering: is the cover still there, which way can the figure keep sliding, and is it at an edge?
 * Returns null when the cover is gone (the figure leaves shelter).
 */
export function updateShelterEdges(pr: Prober, body: CharacterBody, feet: Vec3, nx: number, nz: number, peekOffset: number):
  { canNeg: boolean; canPos: boolean; nx: number; nz: number } | null {
  const r = body.p.radius;
  const tx = -nz, tz = nx;
  // where the figure would be without the peek step-out
  const bx = feet.x - tx * peekOffset, bz = feet.z - tz * peekOffset;
  const back = pr.cast(bx, feet.y + 0.5, bz, -nx, 0, -nz, r + 0.5, body.collider);
  if (!back || !isCover(back.meta)) return null;
  const l = Math.hypot(back.nx, back.nz) || 1;
  const side = (s: number) => {
    const h = pr.cast(bx + tx * s * (r + 0.05), feet.y + 0.5, bz + tz * s * (r + 0.05), -nx, 0, -nz, r + 0.5, body.collider);
    return !!h && isCover(h.meta);
  };
  return { canNeg: side(-1), canPos: side(1), nx: back.nx / l, nz: back.nz / l };
}
