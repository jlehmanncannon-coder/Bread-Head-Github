/**
 * Cameras: third-person orbit (shoulder offset + collision), first-person (visible body),
 * debug fly-cam. Look is applied every rendered frame straight from input: no smoothing lag.
 * All positions are WORLD metres (float64); the three.js camera gets origin-relative values.
 */
import * as THREE from 'three';
import type { ActionMap } from '../sim/actions';
import { clamp, dampFactor, type Vec3 } from '../sim/math';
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
}

export const DEFAULT_CAMERA: CameraSettings = {
  fov: 70, tpDistance: 3.6, tpMinDistance: 1.4, tpMaxDistance: 9, shoulderOffset: 0.55, tpPivotHeight: 1.62,
  eyeHeight: 1.62, crouchEyeHeight: 1.08, fpForward: 0.17, flySpeed: 40, invertY: false,
};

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
  readonly settings: CameraSettings;
  /** Camera world position (float64). */
  readonly pos: Vec3 = { x: 0, y: 0, z: 0 };
  private distance: number;
  private zoom: number;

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

  /** Per-frame look from the action map (mouse deltas are already per-frame amounts). */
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

  /**
   * Place the camera. `feet` is the interpolated player feet position (world), `crouch` 0..1.
   */
  updateFollow(dt: number, feet: Vec3, crouch: number, terrain: Terrain, physics: PhysicsWorld, exclude: RAPIER.Collider | undefined): void {
    const s = this.settings;
    const f = this.forward({ x: 0, y: 0, z: 0 });
    if (this.mode === 'fp') {
      const eye = s.eyeHeight + (s.crouchEyeHeight - s.eyeHeight) * crouch;
      // slightly forward of the head centre so the body stays visible below without clipping the face
      this.pos.x = feet.x - Math.sin(this.yaw) * s.fpForward;
      this.pos.y = feet.y + eye;
      this.pos.z = feet.z - Math.cos(this.yaw) * s.fpForward;
    } else {
      const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
      const headY = feet.y + s.tpPivotHeight - 0.5 * crouch;
      const off = s.shoulderOffset * this.shoulder;
      const px = feet.x + rx * off, py = headY, pz = feet.z + rz * off;
      // collision: head -> shoulder pivot, then pivot -> camera
      let sideFrac = 1;
      const hs = physics.raycast(feet.x, headY, feet.z, rx * this.shoulder, 0, rz * this.shoulder, Math.abs(off) + 0.2, exclude);
      if (hs !== null) sideFrac = clamp((hs - 0.2) / Math.abs(off), 0, 1);
      const bx = feet.x + (px - feet.x) * sideFrac, bz = feet.z + (pz - feet.z) * sideFrac;
      let want = this.zoom;
      const hit = physics.raycast(bx, py, bz, -f.x, -f.y, -f.z, want + 0.3, exclude);
      if (hit !== null) want = Math.max(0.3, hit - 0.3);
      // pull in instantly, ease back out (no lag on rotation, only on recovering distance)
      this.distance = want < this.distance ? want : this.distance + (want - this.distance) * dampFactor(0.12, dt);
      this.pos.x = bx - f.x * this.distance;
      this.pos.y = py - f.y * this.distance;
      this.pos.z = bz - f.z * this.distance;
      // far terrain without colliders: keep above ground
      const g = terrain.height(this.pos.x, this.pos.z) + 0.35;
      if (this.pos.y < g) this.pos.y = g;
    }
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
    this.camera.position.set(this.pos.x - origin.x, this.pos.y, this.pos.z - origin.z);
    this.camera.rotation.set(this.pitch + this.offsetPitch, this.yaw + this.offsetYaw, this.offsetRoll, 'YXZ');
    const fov = this.settings.fov * this.fovScale;
    if (Math.abs(this.camera.fov - fov) > 1e-4) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    this.camera.updateMatrixWorld();
  }
}
