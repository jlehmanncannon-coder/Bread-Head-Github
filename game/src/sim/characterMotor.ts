/**
 * Character locomotion logic (pure). Turns intent into a desired displacement per fixed step;
 * the physics adapter (physics/characterController.ts) resolves collisions and reports back.
 */
import { approach, clamp, lerpAngle, type Vec3 } from './math';

export interface MotorParams {
  walkSpeed: number; runSpeed: number; sprintSpeed: number; crouchSpeed: number;
  groundAccel: number; groundDecel: number; airAccel: number;
  jumpSpeed: number; gravity: number; maxFallSpeed: number;
  /** Body turn rate toward movement direction, rad/s (third person). */
  turnRate: number;
  coyoteTime: number; jumpBuffer: number;
  standHeight: number; crouchHeight: number;
}

export const DEFAULT_MOTOR: MotorParams = {
  walkSpeed: 1.5, runSpeed: 5, sprintSpeed: 7, crouchSpeed: 1.6,
  groundAccel: 45, groundDecel: 38, airAccel: 8,
  jumpSpeed: 5.2, gravity: 20, maxFallSpeed: 55,
  turnRate: 14, coyoteTime: 0.12, jumpBuffer: 0.12,
  standHeight: 1.8, crouchHeight: 1.2,
};

export interface MotorInput {
  /** Stick/keys: x right, y forward, each -1..1. */
  moveX: number; moveY: number;
  /** Camera yaw the move is relative to. */
  viewYaw: number;
  sprint: boolean; walk: boolean; crouch: boolean;
  /** True on the step the jump was pressed (from PressLatch). */
  jump: boolean;
  /** Body faces the view direction (first person / aiming) instead of the move direction. */
  faceView: boolean;
}

export interface MotorState {
  vel: Vec3;
  grounded: boolean;
  crouching: boolean;
  /** Body yaw, radians (see Transform.yaw). */
  facing: number;
  timeSinceGrounded: number;
  jumpBufferLeft: number;
  /** Set by the physics adapter when there is no headroom to stand. */
  standBlocked: boolean;
  /** Seconds in the air (0 when grounded). */
  airTime: number;
}

export const newMotorState = (): MotorState => ({
  vel: { x: 0, y: 0, z: 0 }, grounded: false, crouching: false, facing: 0,
  timeSinceGrounded: 0, jumpBufferLeft: 0, standBlocked: false, airTime: 0,
});

export const emptyMotorInput = (): MotorInput => ({
  moveX: 0, moveY: 0, viewYaw: 0, sprint: false, walk: false, crouch: false, jump: false, faceView: false,
});

/** Horizontal speed the input asks for. */
export function targetSpeed(input: MotorInput, crouching: boolean, p: MotorParams = DEFAULT_MOTOR): number {
  const mag = Math.min(1, Math.hypot(input.moveX, input.moveY));
  if (mag < 0.01) return 0;
  if (crouching) return p.crouchSpeed * mag;
  if (input.walk) return p.walkSpeed * mag;
  if (input.sprint && mag > 0.5) return p.sprintSpeed;
  // analog stick: gentle tilt walks, full tilt runs
  return mag < 0.6 ? p.walkSpeed + (p.runSpeed - p.walkSpeed) * Math.max(0, (mag - 0.25) / 0.35) : p.runSpeed;
}

/**
 * Advance the motor by dt and return the desired displacement for this step.
 * Call `motorPostMove` afterwards with the collision result.
 */
export function motorStep(s: MotorState, input: MotorInput, dt: number, p: MotorParams = DEFAULT_MOTOR): Vec3 {
  // crouch (stay crouched while there is no headroom)
  s.crouching = input.crouch || (s.crouching && s.standBlocked);

  // horizontal
  const sin = Math.sin(input.viewYaw), cos = Math.cos(input.viewYaw);
  // forward = (-sin, -cos), right = (cos, -sin)
  let wx = input.moveX * cos - input.moveY * sin;
  let wz = -input.moveX * sin - input.moveY * cos;
  const wl = Math.hypot(wx, wz);
  if (wl > 1e-6) { wx /= wl; wz /= wl; }
  const speed = targetSpeed(input, s.crouching, p);
  const tx = wx * speed, tz = wz * speed;
  const accel = s.grounded ? (speed > 0.01 ? p.groundAccel : p.groundDecel) : p.airAccel;
  const dvx = tx - s.vel.x, dvz = tz - s.vel.z;
  const dl = Math.hypot(dvx, dvz);
  const maxDv = accel * dt;
  if (dl <= maxDv) { s.vel.x = tx; s.vel.z = tz; } else { s.vel.x += (dvx / dl) * maxDv; s.vel.z += (dvz / dl) * maxDv; }

  // facing
  if (input.faceView) s.facing = input.viewYaw;
  else if (speed > 0.01) {
    const want = Math.atan2(-wx, -wz);
    s.facing = lerpAngle(s.facing, want, clamp(p.turnRate * dt, 0, 1));
  }

  // vertical
  s.jumpBufferLeft = input.jump ? p.jumpBuffer : Math.max(0, s.jumpBufferLeft - dt);
  const canJump = (s.grounded || s.timeSinceGrounded < p.coyoteTime) && !s.crouching;
  if (s.jumpBufferLeft > 0 && canJump && s.vel.y <= 0.01) {
    s.vel.y = p.jumpSpeed;
    s.grounded = false;
    s.timeSinceGrounded = p.coyoteTime; // consume coyote time
    s.jumpBufferLeft = 0;
  } else if (s.grounded) {
    s.vel.y = -1; // keep contact so snap-to-ground works on slopes
  } else {
    s.vel.y = Math.max(-p.maxFallSpeed, s.vel.y - p.gravity * dt);
  }
  return { x: s.vel.x * dt, y: s.vel.y * dt, z: s.vel.z * dt };
}

/** Feed back the collision outcome: grounded flag and the displacement actually applied. */
export function motorPostMove(s: MotorState, grounded: boolean, desired: Vec3, actual: Vec3, dt: number): void {
  // blocked horizontally: bleed velocity so we do not keep pushing into walls
  if (dt > 0) {
    if (Math.abs(desired.x) > 1e-6) s.vel.x = approach(s.vel.x, actual.x / dt, Math.abs(s.vel.x));
    if (Math.abs(desired.z) > 1e-6) s.vel.z = approach(s.vel.z, actual.z / dt, Math.abs(s.vel.z));
    if (s.vel.y > 0 && actual.y < desired.y * 0.5) s.vel.y = 0; // bumped head
  }
  if (grounded && s.vel.y <= 0.01) {
    s.grounded = true;
    s.timeSinceGrounded = 0;
    s.airTime = 0;
  } else {
    s.grounded = false;
    s.timeSinceGrounded += dt;
    s.airTime += dt;
  }
}
