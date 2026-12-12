/**
 * The seam between the client horse and whatever decides how it moves. The rules package's
 * `stepHorse` (@rules/horse) is the source of truth; `rulesDriver.ts` adapts it to this interface.
 * Everything in the client (rig, rider, camera, HUD, events) reads only `HorseFrame`.
 */
import type { Vec3 } from '../../sim/math';
import type { AnimGait, Lead } from './gait';
import type { LegDrive } from './pose';

/** Rider input for one fixed step. Same fields as the rules' HorseInput (§b.9). */
export interface RideInput {
  steerMode: 'camera' | 'rein';
  desiredHeading: number | null;
  steer: number;
  moveHeld: boolean;
  gait: AnimGait | null;
  gaitUp: boolean;
  gaitDown: boolean;
  push: boolean;
  brake: boolean;
  sidestep: number;
  jump: boolean;
  holdOn: boolean;
  calm: boolean;
  cruiseToggle: boolean;
  cinematic: boolean;
  aiming: boolean;
  ambleEnabled?: boolean;
}

export function emptyRideInput(): RideInput {
  return {
    steerMode: 'camera', desiredHeading: null, steer: 0, moveHeld: false, gait: null, gaitUp: false, gaitDown: false,
    push: false, brake: false, sidestep: 0, jump: false, holdOn: false, calm: false, cruiseToggle: false, cinematic: false, aiming: false,
  };
}

export type ActionName = 'none' | 'jump' | 'drop' | 'refuse' | 'stagger' | 'stumble' | 'crash' | 'fall' | 'startle' | 'rear' | 'bolt' | 'whip_around' | 'jolt' | 'cliff_refuse';
export type RiderPhase = 'none' | 'mounting' | 'mounted' | 'dismounting' | 'thrown';

/** One-off things that happened this step (a subset of the rules' HorseCue, plus what we need). */
export type FrameCue =
  | { type: 'hoofbeat'; leg: number; surface: string; intensity: number; pos: Vec3 }
  | { type: 'gait_changed'; from: string; to: string }
  | { type: 'spooked'; level: string; fear: number }
  | { type: 'rider_thrown'; reason: string; launch: Vec3 }
  | { type: 'jump'; height: number }
  | { type: 'landed'; dropM: number; hard: boolean }
  | { type: 'refuse'; reason: string }
  | { type: 'skid' }
  | { type: 'collision'; kind: string; vN: number }
  | { type: 'snort' } | { type: 'nicker' } | { type: 'winded' }
  | { type: 'mounted'; variant: string } | { type: 'dismounted'; variant: string }
  | { type: 'cruise'; on: boolean }
  | { type: 'other'; name: string };

/** What the client reads after each step. */
export interface HorseFrame {
  pos: Vec3;
  vel: Vec3;
  heading: number;
  yawRate: number;
  speed: number;
  /** Body roll (rad, + leans left), ground pitch (rad, + nose up), rider roll. */
  lean: number;
  pitch: number;
  riderLean: number;
  gait: AnimGait;
  selectedGait: AnimGait;
  action: ActionName;
  /** 0..1 through the current action. */
  actionU: number;
  airborne: boolean;
  stamina: number;
  staminaMax: number;
  winded: boolean;
  fear: number;
  hpFrac: number;
  bondLevel: number;
  mountSway: number;
  stridePhase: number;
  strideHz: number;
  lead: Lead;
  suspension: boolean;
  cruise: boolean;
  roadFollow: boolean;
  brainMode: string;
  waterState: string;
  rider: { phase: RiderPhase; variant: string | null; side: 'left' | 'right' | 'rear' | 'above' | null; t: number; dur: number };
  cues: FrameCue[];
  /** Per-leg hoof targets when the driver animates the stride itself (the rules do); else null. */
  legs: LegDrive[] | null;
  prevGait: AnimGait;
  blend: number;
  /** Optional presentation extras from the rules' anim frame. */
  anim?: { earYaw: [number, number] | null; earsPinned: boolean; grazing: boolean; exertion: number; tired: number; riderPitch: number | null; riderPostUp: boolean };
}

export interface MountRequest {
  riderPos: Vec3;
  riderVel: Vec3;
  riderFacing: number;
  /** Player height above the saddle (drop-in). */
  heightAboveSaddle: number;
  instant?: boolean;
}

export interface Stimulus { id: string; pos?: { x: number; y?: number; z: number } }

export interface DriverContext {
  probe: import('./probe').HorseTerrainProbe;
  gameTime: number;
  isNight: boolean;
  player?: { pos: Vec3; vel: Vec3; facing: number; onFoot: boolean; crouched?: boolean };
  stimuli: Stimulus[];
  riderShots: number;
  combatActive: boolean;
}

export interface HorseDriver {
  readonly kind: 'rules' | 'placeholder';
  readonly frame: HorseFrame;
  step(input: RideInput, dt: number, ctx: DriverContext): HorseFrame;
  mount(req: MountRequest): { ok: boolean; reason?: string; dur: number; side: 'left' | 'right' | 'rear' | 'above'; variant: string };
  dismount(kind: 'tap' | 'hold', cameraYaw: number, instant?: boolean): { ok: boolean; reason?: string; dur: number; side: 'left' | 'right' };
  whistle(ctx: DriverContext): { result: string };
  follow(on: boolean): void;
  hitch(post: Vec3 | null): boolean;
  /** Teleport (spawn, lab resets). */
  place(pos: Vec3, heading: number): void;
  /** Gallop speed for the HUD and checks (m/s). */
  readonly topSpeed: number;
  /** Stats used (height, breed). */
  readonly heightM: number;
  serialize?(): unknown;
  /** Chase-camera values from the rules (§c.1), when the driver provides them. */
  readonly camera?: { distanceM: number; heightOverSaddleM: number; fovDeg: number; lookAheadM: number; recenterDelayS: number | null; yawLagS: number; shakeM: number; fpStabilise: number } | null;
}
