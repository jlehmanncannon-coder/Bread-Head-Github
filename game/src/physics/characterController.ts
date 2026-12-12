/**
 * Kinematic capsule character on Rapier's KinematicCharacterController: slopes, steps,
 * snap-to-ground, crouch (capsule swap with headroom check). Driven from the fixed step.
 * Positions in/out are WORLD metres at the feet; internally local to the floating origin.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import type { Vec3 } from '../sim/math';
import type { PhysicsWorld } from './physicsWorld';

export interface CharacterBodyParams {
  radius: number; standHeight: number; crouchHeight: number;
  maxSlopeDeg: number; stepHeight: number; snapDistance: number;
}

export const DEFAULT_BODY: CharacterBodyParams = {
  radius: 0.3, standHeight: 1.8, crouchHeight: 1.2, maxSlopeDeg: 50, stepHeight: 0.45, snapDistance: 0.4,
};

export class CharacterBody {
  readonly body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  readonly controller: RAPIER.KinematicCharacterController;
  crouched = false;
  private halfHeight: number;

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

  private capsuleHalf(height: number): number { return Math.max(0.05, (height - 2 * this.p.radius) / 2); }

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

  /** Try to switch capsule height. Standing up fails (returns false) without headroom. */
  setCrouched(crouch: boolean): boolean {
    if (crouch === this.crouched) return true;
    const R = this.pw.R;
    const newHalf = this.capsuleHalf(crouch ? this.p.crouchHeight : this.p.standHeight);
    const t = this.body.translation();
    const feetY = t.y - this.halfHeight - this.p.radius;
    const centre = { x: t.x, y: feetY + newHalf + this.p.radius + 0.01, z: t.z };
    if (!crouch) {
      const shape = new R.Capsule(newHalf, this.p.radius * 0.95);
      const hit = this.pw.world.intersectionWithShape(centre, { x: 0, y: 0, z: 0, w: 1 }, shape, undefined, undefined, this.collider, this.body);
      if (hit) return false;
    }
    this.pw.world.removeCollider(this.collider, false);
    this.halfHeight = newHalf;
    this.collider = this.pw.world.createCollider(R.ColliderDesc.capsule(newHalf, this.p.radius).setFriction(0), this.body);
    this.body.setTranslation(centre, true);
    this.body.setNextKinematicTranslation(centre);
    this.crouched = crouch;
    return true;
  }

  /** Place the feet at a world position. */
  teleport(feet: Vec3): void {
    const p = { x: feet.x - this.pw.origin.x, y: feet.y + this.halfHeight + this.p.radius, z: feet.z - this.pw.origin.z };
    this.body.setTranslation(p, true);
    this.body.setNextKinematicTranslation(p);
  }
}
