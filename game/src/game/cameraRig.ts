/**
 * Cameras: third-person orbit (shoulder offset + collision), first-person (visible body),
 * debug fly-cam. Look is applied every rendered frame straight from input: no smoothing lag, ever.
 * All positions are WORLD metres (float64); the three.js camera gets origin-relative values.
 *
 * On-foot exploration camera (systems.md 2.3.6): 3.2 m behind at run, 3.6 m at sprint, base FOV 70 with
 * +5 deg at sprint, position follows on a 0.08 s spring (rotation never lags), 0.25 m sphere-cast collision
 * that pulls in at once and eases out over 0.4 s, never auto-recentres.
 *
 * Channels other features write each frame (all additive, none of them touch the player's own yaw/pitch):
 *   offsetPitch / offsetYaw / offsetRoll   aim-affecting view offsets (recoil kick, sway) - gunplay
 *   fovScale / lookScale                   aim zoom and sensitivity - gunplay
 *   aimFraming                             over-the-shoulder aim framing, blended by weight - gunplay
 *   shakePitch / shakeYaw / shakeRoll      COSMETIC shake (rendered, never moves the aim) - movement
 *   posOffset, fovAdd, extraDistance, pivotDrop   bob, landing dip, sprint framing, low stances - movement
 */
import * as THREE from 'three';
import type { ActionMap } from '../sim/actions';
import { clamp, dampFactor, lerp, type Vec3 } from '../sim/math';
import type { FloatingOrigin } from '../sim/origin';
import type { Terrain } from '../sim/terrain';
import type { PhysicsWorld } from '../physics/physicsWorld';
import type RAPIER from '@dimforge/rapier3d-compat';

export type CameraMode = 'tp' | 'fp' | 'fly';

export interface CameraSettings {
  fov: number;
  tpDistance: number; tpMinDistance: number; tpMaxDistance: number;
  shoulderOffset: number; tpPivotHeight: number;
  eyeHeight: number; crouchEyeHeight: number;
  /** First-person eye offset forward of the body centre, metres. */
  fpForward: number;
  flySpeed: number;
  invertY: boolean;
  /** Third-person distance at a full sprint, metres (blended by `sprintBlend`). */
  sprintDistance: number;
  /** Extra FOV at a full sprint, degrees (blended by `sprintBlend`). */
  sprintFovBoost: number;
  /** Third-person position spring time constant, seconds (0 = rigid). */
  springTime: number;
  /** Collision sphere radius, metres. */
  collisionRadius: number;
  /** Seconds to ease back out after a collision pulled the camera in. */
  easeOutTime: number;
}

export const DEFAULT_CAMERA: CameraSettings = {
  fov: 70, tpDistance: 3.2, tpMinDistance: 1.4, tpMaxDistance: 9, shoulderOffset: 0.55, tpPivotHeight: 1.62,
  eyeHeight: 1.62, crouchEyeHeight: 1.0, fpForward: 0.17, flySpeed: 40, invertY: false,
  sprintDistance: 3.6, sprintFovBoost: 5, springTime: 0.08, collisionRadius: 0.25, easeOutTime: 0.4,
};

/** Over-the-shoulder aim framing (gunplay.md E.6), metres relative to the eye: right, up, back. */
export interface AimFraming { weight: number; right: number; up: number; back: number }

export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  mode: CameraMode = 'tp';
  /** Radians; 0 looks north (-Z). */
  yaw = 0;
  /** Radians; > 0 looks up. */
  pitch = -0.15;
  shoulder = 1;
  /**
   * Additive view offsets, radians, written by features every frame (recoil kick, sway, shake).
   * They change what is rendered and where shots go, but never the player's own yaw/pitch, so
   * recovery returns exactly to where the player was aiming.
   */
  offsetPitch = 0;
  offsetYaw = 0;
  offsetRoll = 0;
  /** Multiplies the field of view (aiming down sights < 1). Applied in apply(). */
  fovScale = 1;
  /** Multiplies look sensitivity (aiming, slow motion). Applied in applyLook(). */
  lookScale = 1;
  /** Cosmetic shake, radians: rendered only, never part of aimForward(). Written by the movement feature. */
  shakePitch = 0;
  shakeYaw = 0;
  shakeRoll = 0;
  /** Cosmetic camera position offset, world metres (head bob, landing dip). Rendered only. */
  readonly posOffset: Vec3 = { x: 0, y: 0, z: 0 };
  /** Degrees added to the FOV before fovScale (sprint boost). */
  fovAdd = 0;
  /** 0..1: how much of the sprint framing (distance and FOV) to use. */
  sprintBlend = 0;
  /** Metres added to the third-person distance (beyond the sprint framing). */
  extraDistance = 0;
  /** Metres to lower the pivot / eye beyond the crouch amount (slide, roll, swim, knocked flat). */
  pivotDrop = 0;
  /** Aim framing from gunplay; weight 0 = exploration framing, 1 = fully over the shoulder. */
  readonly aimFraming: AimFraming = { weight: 0, right: 0.45, up: 0.25, back: 1.6 };
  /** True when collision pulled the third-person camera so close that the head would fill the view. */
  tooClose = false;
  readonly settings: CameraSettings;
  /** Camera world position (float64). */
  readonly pos: Vec3 = { x: 0, y: 0, z: 0 };
  /** The spring-followed third-person anchor (feet), world metres. */
  readonly follow: Vec3 = { x: NaN, y: NaN, z: NaN };
  /** Current (collision-limited) third-person distance, metres. */
  get currentDistance(): number { return this.distance; }
  private distance: number;
  private zoom: number;
  private ball: RAPIER.Ball | null = null;

  constructor(aspect: number, settings: Partial<CameraSettings> = {}) {
    this.settings = { ...DEFAULT_CAMERA, ...settings };
    this.camera = new THREE.PerspectiveCamera(this.settings.fov, aspect, 0.1, 30000);
    this.camera.rotation.order = 'YXZ';
    this.zoom = this.settings.tpDistance;
    this.distance = this.zoom;
  }

  setFov(deg: number): void {
    this.settings.fov = clamp(deg, 40, 110);
    this.camera.fov = this.settings.fov;
    this.camera.updateProjectionMatrix();
  }

  /** Third-person orbit distance, metres. */
  setZoom(d: number): void { this.zoom = clamp(d, this.settings.tpMinDistance, this.settings.tpMaxDistance); this.distance = this.zoom; }

  /** Per-frame look from the action map (mouse deltas are already per-frame amounts). Never smoothed. */
  applyLook(actions: ActionMap): void {
    this.yaw -= actions.value('look_x') * this.lookScale;
    this.pitch -= actions.value('look_y') * this.lookScale * (this.settings.invertY ? -1 : 1);
    const lim = this.mode === 'tp' ? 1.25 : 1.5;
    this.pitch = clamp(this.pitch, -lim, lim);
    this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
    if (this.mode === 'tp') this.zoom = clamp(this.zoom + actions.value('zoom') * this.zoom, this.settings.tpMinDistance, this.settings.tpMaxDistance);
  }

  /** Where the view actually points this frame: forward including pitch AND the additive offsets. */
  aimForward(out: Vec3): Vec3 {
    const p = this.pitch + this.offsetPitch, y = this.yaw + this.offsetYaw;
    const cp = Math.cos(p);
    out.x = -Math.sin(y) * cp; out.y = Math.sin(p); out.z = -Math.cos(y) * cp;
    return out;
  }

  /** Forward vector including pitch (the player's intent, without recoil or sway offsets). */
  forward(out: Vec3): Vec3 {
    const cp = Math.cos(this.pitch);
    out.x = -Math.sin(this.yaw) * cp; out.y = Math.sin(this.pitch); out.z = -Math.cos(this.yaw) * cp;
    return out;
  }

  /** Forget the spring state (after teleports); the next updateFollow snaps. */
  snapFollow(): void { this.follow.x = NaN; }

  /**
   * Place the camera. `feet` is the interpolated player feet position (world), `crouch` 0..1.
   */
  updateFollow(dt: number, feet: Vec3, crouch: number, terrain: Terrain, physics: PhysicsWorld, exclude: RAPIER.Collider | undefined): void {
    const s = this.settings;
    const f = this.forward({ x: 0, y: 0, z: 0 });
    if (this.mode === 'fp') {
      const eye = s.eyeHeight + (s.crouchEyeHeight - s.eyeHeight) * crouch - this.pivotDrop;
      // slightly forward of the head centre so the body stays visible below without clipping the face
      this.pos.x = feet.x - Math.sin(this.yaw) * s.fpForward;
      this.pos.y = feet.y + eye;
      this.pos.z = feet.z - Math.cos(this.yaw) * s.fpForward;
      this.follow.x = feet.x; this.follow.y = feet.y; this.follow.z = feet.z;
      this.tooClose = false;
      return;
    }
    // position spring (rotation is never lagged)
    const fl = this.follow;
    if (!Number.isFinite(fl.x) || Math.hypot(feet.x - fl.x, feet.z - fl.z) > 6 || Math.abs(feet.y - fl.y) > 6 || s.springTime <= 0) {
      fl.x = feet.x; fl.y = feet.y; fl.z = feet.z;
    } else {
      const k = 1 - Math.exp(-dt / s.springTime);
      fl.x += (feet.x - fl.x) * k; fl.y += (feet.y - fl.y) * k; fl.z += (feet.z - fl.z) * k;
    }
    const aw = clamp(this.aimFraming.weight, 0, 1);
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    // the head is the real character (unlagged): collision checks start from it so the camera never ends up in a wall
    const headY = feet.y + s.tpPivotHeight - 0.5 * crouch - this.pivotDrop;
    const pivotY = fl.y + s.tpPivotHeight - 0.5 * crouch - this.pivotDrop + lerp(0, this.aimFraming.up, aw);
    const off = lerp(s.shoulderOffset, this.aimFraming.right, aw) * this.shoulder;
    const exclude2 = exclude;
    // head -> lagged anchor -> shoulder pivot, as one sphere sweep
    const ax = fl.x + rx * off, az = fl.z + rz * off;
    const dx = ax - feet.x, dy = pivotY - headY, dz = az - feet.z;
    const dl = Math.hypot(dx, dy, dz);
    let frac = 1;
    if (dl > 1e-4) {
      const hs = this.sweep(physics, feet.x, headY, feet.z, dx / dl, dy / dl, dz / dl, dl, exclude2);
      if (hs !== null) frac = clamp(hs / dl, 0, 1);
    }
    const bx = feet.x + dx * frac, by = headY + dy * frac, bz = feet.z + dz * frac;
    let want = lerp(this.zoom + (s.sprintDistance - s.tpDistance) * clamp(this.sprintBlend, 0, 1) + this.extraDistance, this.aimFraming.back, aw);
    want = Math.max(0, want);
    const hit = this.sweep(physics, bx, by, bz, -f.x, -f.y, -f.z, want, exclude2);
    if (hit !== null) want = Math.max(0, hit - 0.02);
    // pull in instantly, ease back out (no lag on rotation, only on recovering distance)
    this.distance = want < this.distance ? want : this.distance + (want - this.distance) * dampFactor(s.easeOutTime / 4.3, dt);
    this.pos.x = bx - f.x * this.distance;
    this.pos.y = by - f.y * this.distance;
    this.pos.z = bz - f.z * this.distance;
    this.tooClose = this.distance < 0.75;
    // far terrain without colliders: keep above ground
    const g = terrain.height(this.pos.x, this.pos.z) + 0.35;
    if (this.pos.y < g) this.pos.y = g;
  }

  /** Sphere sweep (collisionRadius) in WORLD coordinates; characters' capsules are ignored. Returns distance or null. */
  private sweep(physics: PhysicsWorld, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDist: number, exclude: RAPIER.Collider | undefined): number | null {
    if (maxDist <= 1e-4) return null;
    const R = physics.R;
    if (!this.ball) this.ball = new R.Ball(this.settings.collisionRadius);
    if (this.ball.radius !== this.settings.collisionRadius) this.ball = new R.Ball(this.settings.collisionRadius);
    const hit = physics.world.castShape(
      { x: ox - physics.origin.x, y: oy, z: oz - physics.origin.z }, { x: 0, y: 0, z: 0, w: 1 }, { x: dx, y: dy, z: dz }, this.ball,
      0, maxDist, true, undefined, undefined, exclude, undefined,
      (c) => { const b = c.parent(); return !b || !b.isKinematic(); });
    return hit ? hit.time_of_impact : null;
  }

  /** Free-fly debug camera. */
  updateFly(dt: number, actions: ActionMap, terrain: Terrain): void {
    const f = this.forward({ x: 0, y: 0, z: 0 });
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const mx = actions.value('move_x'), my = actions.value('move_y');
    const up = (actions.held('fly_up') ? 1 : 0) - (actions.held('fly_down') ? 1 : 0);
    this.settings.flySpeed = clamp(this.settings.flySpeed * (1 - actions.value('zoom')), 2, 2000);
    const v = this.settings.flySpeed * (actions.held('sprint') ? 6 : 1) * dt;
    this.pos.x += (f.x * my + rx * mx) * v;
    this.pos.y += (f.y * my + up) * v;
    this.pos.z += (f.z * my + rz * mx) * v;
    const g = terrain.height(this.pos.x, this.pos.z) + 1;
    if (this.pos.y < g) this.pos.y = g;
  }

  /** Write the three.js camera transform relative to the floating origin. */
  apply(origin: FloatingOrigin): void {
    const fly = this.mode === 'fly';
    const o = this.posOffset;
    this.camera.position.set(this.pos.x - origin.x + (fly ? 0 : o.x), this.pos.y + (fly ? 0 : o.y), this.pos.z - origin.z + (fly ? 0 : o.z));
    this.camera.rotation.set(
      this.pitch + this.offsetPitch + (fly ? 0 : this.shakePitch),
      this.yaw + this.offsetYaw + (fly ? 0 : this.shakeYaw),
      this.offsetRoll + (fly ? 0 : this.shakeRoll), 'YXZ');
    const fov = (this.settings.fov + (fly ? 0 : this.fovAdd + this.settings.sprintFovBoost * clamp(this.sprintBlend, 0, 1))) * this.fovScale;
    if (Math.abs(this.camera.fov - fov) > 1e-4) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    this.camera.updateMatrixWorld();
  }
}
