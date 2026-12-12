/**
 * Input, context and output of stepHorse.
 */
import type { EventBus, Vec3 } from '../core';
import type { HorseStats, Navigator, RoadProbe, SurfaceId, TerrainProbe } from './ports';
import type { TackData, TackEffects } from './tack';
import type { Gait, HorseTunables } from './tunables';
import type { ActionKind, BrainMode, Lead, MountVariant } from './state';
import type { StimulusId } from './fear';

/**
 * Abstract rider input for one step (§b.9). Keyboard and gamepad both map onto this; see controls.ts for helpers.
 * Edge fields ("pressed this frame") are booleans that are true for exactly one step.
 */
export interface HorseInput {
  /** 'camera': point where you want to go (default). 'rein': yaw the horse directly. */
  steerMode: 'camera' | 'rein';
  /** Camera mode: world yaw the player wants to travel toward, or null when no direction is held. */
  desiredHeading: number | null;
  /** Rein mode (and camera mode while aiming): -1..1, + = right. Already shaped (stick curve or keyboard ramp). */
  steer: number;
  /** Any move key or stick beyond the halt dead zone is held. Without it (and without cruise) the horse halts. */
  moveHeld: boolean;
  /** Absolute gait selection (gamepad stick tier, mouse wheel result), or null to keep the current selection. */
  gait: Gait | null;
  /** Gait ladder taps. */
  gaitUp: boolean;
  gaitDown: boolean;
  /** Push (extended gallop) button held. */
  push: boolean;
  /** Brake held (at halt this reverses). */
  brake: boolean;
  /** Sidestep -1 left, 0, +1 right. */
  sidestep: number;
  /** Jump pressed this step (also Hold On during a tell window). */
  jump: boolean;
  /** Explicit Hold On pressed this step (if bound separately). */
  holdOn: boolean;
  /** Calm (pat the neck) held. */
  calm: boolean;
  /** Cruise toggle pressed this step. */
  cruiseToggle: boolean;
  /** Cinematic travel engaged (client handles the 1 s hold and the waypoint). */
  cinematic: boolean;
  /** Player is aiming: the camera no longer steers the horse (§b.9). */
  aiming: boolean;
  /** Use amble instead of trot when the horse can (q > 0). */
  ambleEnabled?: boolean;
}

export function emptyInput(): HorseInput {
  return {
    steerMode: 'camera',
    desiredHeading: null,
    steer: 0,
    moveHeld: false,
    gait: null,
    gaitUp: false,
    gaitDown: false,
    push: false,
    brake: false,
    sidestep: 0,
    jump: false,
    holdOn: false,
    calm: false,
    cruiseToggle: false,
    cinematic: false,
    aiming: false,
  };
}

/** A stimulus that reached the horse this step (§d.4). The caller sends sustained sources every step. */
export interface Stimulus {
  id: StimulusId;
  /** Source position, for falloff, ears and bolt direction. */
  pos?: { x: number; y?: number; z: number };
  /** Predator kind for "predator first seen" (cougar ×1.5, bear ×2). */
  predator?: 'wolf' | 'cougar' | 'bear' | 'other';
  /** Whether the source is outside the horse's forward view (blinkers peripheral multiplier). */
  peripheral?: boolean;
}

/** Damage the horse took this step (gunplay/AI decide amounts; §d.5 suggests rifle 35, pistol 20). */
export interface HorseHit {
  amount: number;
  kind: 'bullet' | 'bite' | 'melee' | 'explosion' | 'other';
  /** True when the player shot their own horse (abuse, no insurance). */
  byOwner?: boolean;
  pos?: { x: number; z: number };
}

export interface Threat {
  id: string;
  pos: Vec3;
  kind: 'predator' | 'enemy' | 'lawman' | 'wolf';
}

/** What the horse knows about the player this step (on foot or riding). */
export interface PlayerView {
  pos: Vec3;
  vel: Vec3;
  /** Yaw the player faces. */
  facing: number;
  onFoot: boolean;
  /** Player is downed (for Stand Over at bond 5). */
  downed?: boolean;
  crouched?: boolean;
}

/** Everything a step needs besides state and input. */
export interface HorseContext {
  stats: HorseStats;
  /** Resolved tack effects (resolveTack); defaults to neutral. Changes only when tack changes. */
  tack?: TackEffects;
  /** Raw tack data, needed only by helpers that resolve loadouts. */
  tackData?: TackData;
  terrain: TerrainProbe;
  roads?: RoadProbe;
  nav?: Navigator;
  bus?: EventBus;
  tunables?: HorseTunables;
  /** Game time in game seconds (core/time). Drives daily caps, care decay and night. */
  gameTime: number;
  isNight?: boolean;
  /** Desert heat at midday without shade (stamina × 1.3 unless the linen cooler). */
  hot?: boolean;
  cold?: boolean;
  /** Inside town limits: pedestrians get the long probe and the 6 m slow-down. */
  inTown?: boolean;
  /** systems/gunplay set this during fights. */
  combatActive?: boolean;
  /** Region id the horse is in (bond XP for new regions). */
  region?: string;
  /** Map waypoint for road forks and cinematic travel. */
  waypoint?: { x: number; z: number } | null;
  player?: PlayerView;
  threats?: readonly Threat[];
  stimuli?: readonly Stimulus[];
  hits?: readonly HorseHit[];
  /** A rattlesnake struck the horse this step (snakebite injury). */
  snakebite?: boolean;
  /** The rider was lassoed off this step. */
  lassoed?: boolean;
  /** The horse is in the loaded (streamed-in) area. Default true. */
  loaded?: boolean;
  /** Hardcore Horses setting (§d.8). */
  /** Hardcore Horses (§d.8). Ignored in v1: owned horses are always downed, never killed (coordinator ruling). */
  hardcore?: boolean;
  /** The rider fired this step (own shot fear, gun-broke). */
  riderShots?: number;
}

export type HoofId = 'LH' | 'LF' | 'RH' | 'RF';

/** One-off cues for audio, VFX, HUD and the client's state machines, emitted in the step output. */
export type HorseCue =
  | { type: 'hoofbeat'; leg: HoofId; surface: SurfaceId; intensity: number; pos: Vec3; loud: boolean }
  | { type: 'gait_changed'; from: Gait; to: Gait }
  | { type: 'skid'; speed: number; surface: SurfaceId }
  | { type: 'jump'; height: number; manual: boolean; hop: boolean }
  | { type: 'landed'; dropM: number; hard: boolean }
  | { type: 'refuse'; reason: 'too_high' | 'too_slow' | 'cliff' | 'lame' | 'slope' | 'current'; dropM?: number }
  | { type: 'collision'; kind: 'bump' | 'stagger' | 'crash' | 'glancing' | 'horse' | 'soft'; vN: number; speed: number; obstacleId: string; overridden: boolean }
  | { type: 'trample'; victim: string; vN: number; damage: number; result: 'shove' | 'knockdown' | 'ragdoll' | 'launch' }
  | { type: 'stumble'; hazard: string }
  | { type: 'spooked'; level: 'startle' | 'rear' | 'bolt' | 'flee'; fear: number }
  | { type: 'tell'; window: number }
  | { type: 'rider_thrown'; reason: ThrowReason; launch: Vec3 }
  | { type: 'rider_jolt' }
  | { type: 'snort' }
  | { type: 'nicker' }
  | { type: 'kick'; target: string; damage: number }
  | { type: 'winded' }
  | { type: 'second_wind' }
  | { type: 'injury'; injury: 'bleeding' | 'lameness' | 'snakebite' | 'bramble' | 'thrown_shoe' }
  | { type: 'downed' }
  | { type: 'revived'; hpFrac: number }
  | { type: 'carted' }
  | { type: 'dead' }
  | { type: 'mounted'; variant: MountVariant }
  | { type: 'dismounted'; variant: MountVariant }
  | { type: 'mount_interrupted' }
  | { type: 'cruise'; on: boolean }
  | { type: 'whip_around' }
  | { type: 'swim'; on: boolean }
  | { type: 'abandoned' }
  | { type: 'arrived' }
  | { type: 'soft_break'; id: string }
  | { type: 'bags_wet' }
  | { type: 'shake_off' }
  | { type: 'bond_level_up'; from: number; to: number }
  | { type: 'abuse'; reason: string; xpLost: number }
  | { type: 'cinematic'; on: boolean; reason?: string }
  | { type: 'road_follow'; on: boolean };

export type ThrowReason = 'crash' | 'fall' | 'forced_drop' | 'big_hit' | 'lassoed' | 'fear' | 'stumble' | 'swim_exhausted' | 'downed';

/** Per-step readable output (the client draws this). */
export interface HorseOutput {
  pos: Vec3;
  /** World velocity (m/s). */
  vel: Vec3;
  heading: number;
  yawRate: number;
  speed: number;
  /** Visual body roll and pitch (rad, smoothed), rider roll. */
  lean: number;
  pitch: number;
  riderLean: number;
  gait: Gait;
  selectedGait: Gait;
  action: ActionKind;
  airborne: boolean;
  /** Stamina HUD hooks (§b.5). */
  stamina: number;
  staminaMaxFrac: number;
  winded: boolean;
  drainState: 'regen' | 'flat' | 'drain' | 'heavy';
  /** Grip usage 0..1+ of the friction circle; skid flag. */
  gripUsage: number;
  skidding: boolean;
  slipAngle: number;
  hpFrac: number;
  hpBand: 'normal' | 'sore' | 'lame' | 'downed';
  fear: number;
  cruise: boolean;
  roadFollow: boolean;
  cinematic: boolean;
  waterState: string;
  brainMode: BrainMode;
  mountSway: number;
  strideHz: number;
  stridePhase: number;
  suspension: boolean;
  lead: Lead;
  cues: HorseCue[];
}
