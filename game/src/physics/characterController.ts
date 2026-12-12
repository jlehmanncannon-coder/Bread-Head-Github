/**
 * Kinematic capsule character on Rapier's KinematicCharacterController: slopes, steps,
 * snap-to-ground, capsule height changes (stand / crouch / slide) with a headroom check.
 * Driven from the fixed step. Positions in/out are WORLD metres at the feet; internally local to the floating origin.
 *
 * Capsule (systems.md 2.3): radius 0.35 m, 1.8 m standing, 1.1 m crouched, 0.8 m sliding; automatic step-up 0.5 m;
 * walkable to 55 degrees (the motor slides the figure down anything steeper).
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import type { Vec3 } from '../sim/math';
import type { ColliderMeta, PhysicsWorld } from './physicsWorld';

export interface CharacterBodyParams {
  radius: number; standHeight: number; crouchHeight: number;
  maxSlopeDeg: number; stepHeight: number; snapDistance: number;
}

export const DEFAULT_BODY: CharacterBodyParams = {
  radius: 0.35, standHeight: 1.8, crouchHeight: 1.1, maxSlopeDeg: 55, stepHeight: 0.5, snapDistance: 0.4,
};

/** Result of probeGround. */
export interface GroundProbe {
  /** Distance from the feet down to the ground (Infinity when nothing within range). */
  dist: number;
  nx: number; ny: number; nz: number;
  meta: ColliderMeta | null;
}

export class CharacterBody {
  readonly body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  readonly controller: RAPIER.KinematicCharacterController;
  crouched = false;
  private halfHeight: number;
  private snapOn = true;
  /** Optional metadata attached to every capsule this body creates (set by the characters feature, kept across height changes). */
  meta: ColliderMeta | null = null;

  constructor(private pw: PhysicsWorld, feet: Vec3, readonly p: CharacterBodyParams = DEFAULT_BODY) {
    const R = pw.R;
    this.halfHeight = this.capsuleHalf(p.standHeight);
    this.body = pw.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(
      feet.x - pw.origin.x, feet.y + this.halfHeight + p.radius, feet.z - pw.origin.z));
    this.collider = pw.world.createCollider(R.ColliderDesc.capsule(this.halfHeight, p.radius).setFriction(0), this.body);
    const c = pw.world.createCharacterController(0.02);
    c.setUp({ x: 0, y: 1, z: 0 });
    c.setMaxSlopeClimbAngle((p.maxSlopeDeg * Math.PI) / 180);
    c.setMinSlopeSlideAngle(((p.maxSlopeDeg + 5) * Math.PI) / 180);
    c.enableAutostep(p.stepHeight, 0.2, false);
    c.enableSnapToGround(p.snapDistance);
    c.setSlideEnabled(true);
    c.setApplyImpulsesToDynamicBodies(true);
    this.controller = c;
  }

  private capsuleHalf(height: number): number { return Math.max(0.02, (height - 2 * this.p.radius) / 2); }

  /** Current capsule height, metres. */
  get height(): number { return 2 * (this.halfHeight + this.p.radius); }

  /** Feet position in world metres. */
  feet(out: Vec3): Vec3 {
    const t = this.body.translation();
    out.x = t.x + this.pw.origin.x;
    out.y = t.y - this.halfHeight - this.p.radius;
    out.z = t.z + this.pw.origin.z;
    return out;
  }

  /** Resolve a desired displacement. Returns grounded flag and the applied displacement. */
  move(desired: Vec3): { grounded: boolean; actual: Vec3 } {
    this.controller.computeColliderMovement(this.collider, desired);
    const m = this.controller.computedMovement();
    const t = this.body.translation();
    const next = { x: t.x + m.x, y: t.y + m.y, z: t.z + m.z };
    this.body.setTranslation(next, true);
    this.body.setNextKinematicTranslation(next);
    return { grounded: this.controller.computedGrounded(), actual: { x: m.x, y: m.y, z: m.z } };
  }

  /** Move without collision (scripted traversals whose path was checked beforehand). */
  moveFree(desired: Vec3): { grounded: boolean; actual: Vec3 } {
    const t = this.body.translation();
    const next = { x: t.x + desired.x, y: t.y + desired.y, z: t.z + desired.z };
    this.body.setTranslation(next, true);
    this.body.setNextKinematicTranslation(next);
    return { grounded: false, actual: { x: desired.x, y: desired.y, z: desired.z } };
  }

  /** Snap-to-ground on or off (off while swimming or climbing). */
  setSnap(on: boolean): void {
    if (on === this.snapOn) return;
    this.snapOn = on;
    if (on) this.controller.enableSnapToGround(this.p.snapDistance); else this.controller.disableSnapToGround();
  }

  /**
   * Change the capsule height, keeping the feet where they are. Growing fails (returns false) without headroom.
   */
  setHeight(height: number): boolean {
    const newHalf = this.capsuleHalf(height);
    if (Math.abs(newHalf - this.halfHeight) < 1e-4) return true;
    const R = this.pw.R;
    const t = this.body.translation();
    const feetY = t.y - this.halfHeight - this.p.radius;
    const centre = { x: t.x, y: feetY + newHalf + this.p.radius + 0.01, z: t.z };
    if (newHalf > this.halfHeight) {
      const shape = new R.Capsule(newHalf, this.p.radius * 0.95);
      const hit = this.pw.world.intersectionWithShape(centre, { x: 0, y: 0, z: 0, w: 1 }, shape, undefined, undefined, this.collider, this.body);
      if (hit) return false;
    }
    this.pw.world.removeCollider(this.collider, false);
    this.halfHeight = newHalf;
    this.collider = this.pw.world.createCollider(R.ColliderDesc.capsule(newHalf, this.p.radius).setFriction(0), this.body);
    if (this.meta) this.pw.setMeta(this.collider, this.meta);
    this.body.setTranslation(centre, true);
    this.body.setNextKinematicTranslation(centre);
    this.crouched = height <= this.p.crouchHeight + 1e-3;
    return true;
  }

  /** Try to switch capsule height between standing and crouched. Standing up fails (returns false) without headroom. */
  setCrouched(crouch: boolean): boolean {
    if (crouch === this.crouched && Math.abs(this.height - (crouch ? this.p.crouchHeight : this.p.standHeight)) < 1e-3) return true;
    return this.setHeight(crouch ? this.p.crouchHeight : this.p.standHeight);
  }

  /** Would a capsule of this height (and slightly smaller radius) fit with its feet at a world position? */
  fitsAt(feet: Vec3, height = this.p.standHeight): boolean {
    const R = this.pw.R;
    const half = this.capsuleHalf(height);
    const r = this.p.radius * 0.92;
    const centre = { x: feet.x - this.pw.origin.x, y: feet.y + half + this.p.radius + 0.03, z: feet.z - this.pw.origin.z };
    const hit = this.pw.world.intersectionWithShape(centre, { x: 0, y: 0, z: 0, w: 1 }, new R.Capsule(half, r), undefined, undefined, this.collider, this.body);
    return !hit;
  }

  /** Short ray straight down from just above the feet: ground distance, normal and what it is. */
  probeGround(out: GroundProbe, range = 0.6): GroundProbe {
    const t = this.body.translation();
    const feetY = t.y - this.halfHeight - this.p.radius;
    const R = this.pw.R;
    const ray = new R.Ray({ x: t.x, y: feetY + 0.25, z: t.z }, { x: 0, y: -1, z: 0 });
    const hit = this.pw.world.castRayAndGetNormal(ray, 0.25 + range, true, undefined, undefined, this.collider, this.body);
    if (!hit) { out.dist = Infinity; out.nx = 0; out.ny = 1; out.nz = 0; out.meta = null; return out; }
    out.dist = hit.timeOfImpact - 0.25;
    out.nx = hit.normal.x; out.ny = hit.normal.y; out.nz = hit.normal.z;
    out.meta = this.pw.metaOf(hit.collider);
    return out;
  }

  /** Place the feet at a world position. */
  teleport(feet: Vec3): void {
    const p = { x: feet.x - this.pw.origin.x, y: feet.y + this.halfHeight + this.p.radius, z: feet.z - this.pw.origin.z };
    this.body.setTranslation(p, true);
    this.body.setNextKinematicTranslation(p);
  }
}
