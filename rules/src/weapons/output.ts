/** What a weapon step produces: shots, recoil, cues, events and the pose of every moving part. */
import type { Vec3 } from '../core';

export type ProjectileKind = 'bullet' | 'pellet' | 'arrow' | 'thrown' | 'lasso' | 'flare' | 'net';

export interface ProjectileSpec {
  /** Unit direction, already perturbed by spread (and by the pellet pattern for shot). */
  dir: Vec3;
  speed_mps: number;
}

/** One trigger event. Hand it to the ballistics area (ports.ProjectileSpawner). */
export interface Shot {
  id: string;
  shooter: string;
  weaponId: string;
  ammoId: string;
  kind: ProjectileKind;
  origin: Vec3;
  /** The aim direction the spread was applied around (after sway and recoil). */
  aimDir: Vec3;
  projectiles: ProjectileSpec[];
  projectile_mass_kg: number;
  projectile_diameter_m: number;
  projectile_bc_g1: number;
  damage_mult: number;
  penetration_mult: number;
  ricochet_mult: number;
  wound_factor: number;
  /** Ammo effect strings (nonlethal, ignite:1.0 ...) plus family extras (fuse_s:2.1 ...). */
  effects: string[];
  /** Real seconds after the start of the step at which the shot left (sub-step precision). */
  tOffset_s: number;
  /** Cone half-angle actually used (degrees). */
  spread_deg: number;
  noise_radius_m: number;
  smoke_mult: number;
  impulse_ns: number;
  weapon_category: string;
  flags: ShotFlags;
  /**
   * Bridge to ballistics.fireShot (ShotRequest), which samples spread itself: pass `aimDir`, `spread_deg`,
   * `seed`, `velocity_mult`, `launch_speed_mult`, `pattern_mult`, `pellet_count_mult`. Use EITHER that OR the
   * pre-perturbed `projectiles` above, never both, or spread is applied twice.
   */
  seed: number;
  /** Upgrade velocity multiplier only (the ammo's is in the ballistics load). */
  velocity_mult: number;
  scoped: boolean;
  launch_speed_mult: number;
  pattern_mult: number;
  pellet_count_mult: number;
  fuse_s?: number;
}

export interface ShotFlags {
  drawFire?: boolean;
  fanned?: boolean;
  doubleAction?: boolean;
  slamFire?: boolean;
  bothBarrels?: boolean;
  hangFire?: boolean;
  onTick?: boolean;
  clubForm?: boolean;
  setTrigger?: boolean;
  dual?: 'left' | 'right';
  secondary?: boolean;
  /** Thrown: 0..1 windup; bows: 0..1 draw. */
  power?: number;
  /** Blasting stick cooked off in the hand. */
  inHand?: boolean;
}

/** A camera/aim kick for this shot, in degrees. The arms layer applies it (aim.ts). */
export interface RecoilImpulse {
  pitch_deg: number;
  yaw_deg: number;
  recovery_frac: number;
  recovery_time_s: number;
  visual_kick_m: number;
  /** Cosmetic only (J.6): trauma added. */
  trauma: number;
  fov_punch_deg: number;
}

/** Discrete things that happened this step, for sound, rumble, particles and model cues. */
export type CueType =
  | 'shot'
  | 'dry_click'
  | 'hammer_cock'
  | 'hammer_fall'
  | 'cylinder_index'
  | 'gate_open'
  | 'gate_close'
  | 'eject'
  | 'insert'
  | 'action_open'
  | 'action_close'
  | 'lever_out'
  | 'lever_in'
  | 'pump_back'
  | 'pump_forward'
  | 'bolt_open'
  | 'bolt_close'
  | 'shell_drop'
  | 'mag_out'
  | 'mag_in'
  | 'cylinder_swap'
  | 'tube_swap'
  | 'toggle'
  | 'jam'
  | 'jam_clear'
  | 'misfire'
  | 'hang_fire'
  | 'draw'
  | 'holster'
  | 'string_draw'
  | 'string_release'
  | 'let_down'
  | 'nock'
  | 'windup'
  | 'throw'
  | 'fuse_lit'
  | 'fuse_sputter'
  | 'fuse_pinched'
  | 'cook_off'
  | 'melee_windup'
  | 'melee_active'
  | 'melee_recover'
  | 'lasso_twirl'
  | 'lasso_throw'
  | 'lasso_tension'
  | 'lasso_pulled'
  | 'lasso_hogtied'
  | 'lasso_release'
  | 'crank_spin'
  | 'crank_drum'
  | 'overheat'
  | 'phase'
  | 'no_ammo'
  | 'valet'
  | 'set_trigger';

export interface Cue {
  type: CueType;
  tOffset_s: number;
  detail?: string;
}

/**
 * The pose of the weapon model. `parts` are normalised 0..1 travel values for kit part names:
 *   hammer (0 down, 1 fully cocked; 0.5 half-cock), trigger, loading_gate, ejector_rod, lever, bolt,
 *   pump, barrel_group (break-open angle; crank barrel spin uses `crank`), breech_block, slide, string.
 * `cylinder` is in chamber steps (index + rotation fraction) and `crank` in turns: both are unbounded.
 */
export interface WeaponPose {
  weaponId: string;
  actionType: string;
  /** Family state name and progress 0..1 through it. */
  state: string;
  progress: number;
  carry: 'holstered' | 'drawing' | 'ready' | 'holstering';
  /** 0 holstered .. 1 drawn and up. */
  carryProgress: number;
  parts: Record<string, number>;
  cylinderIndex?: number;
  cylinderRotation?: number;
  /** Revolver chambers / break-action barrels / tube count. */
  chambers?: ('live' | 'spent' | 'empty')[];
  tubeCount?: number;
  /** Viewmodel-only dip in degrees (the lever throw never moves the aim). */
  viewmodelDip_deg: number;
  /** Purely visual kick (E.1). */
  visualKick_m: number;
  /** Arms the client should show (reload hand, support hand). */
  reloading: boolean;
  /** Hand opacity for The Valet's translucent glove (tier 3), 0 when absent. */
  valetHand: number;
}

/** Melee hit window for the damage area (D.13). Emitted every step the swing is active. */
export interface MeleeSwing {
  heavy: boolean;
  chainIndex: number;
  damage: number;
  reach_m: number;
  stagger: number;
  /** 0..1 through the active window. */
  progress: number;
  quick?: boolean;
  staggerTarget_s?: number;
}

export type WeaponEvent =
  | { type: 'shot_fired'; shot: Shot }
  | { type: 'dry_fire' }
  | { type: 'reload_started'; kind: string }
  | { type: 'round_loaded'; count: number; ammoId: string }
  | { type: 'reload_finished'; cancelled: boolean; reason?: string }
  | { type: 'jam'; cause: 'jam' | 'misfire' | 'overheat' }
  | { type: 'thrown_cooked_off' }
  | { type: 'lasso_thrown' }
  | { type: 'lasso_attach'; target: string }
  | { type: 'lasso_release'; target: string; reason: 'released' | 'cut' | 'hogtied' };

export interface WeaponStepOutput {
  shots: Shot[];
  recoil: RecoilImpulse[];
  cues: Cue[];
  events: WeaponEvent[];
  melee: MeleeSwing[];
  /** Request the locomotion owner to end a sprint (fire pressed while sprinting). */
  cancelSprint: boolean;
  /** Movement speed multiplier while this weapon is in its current state (bow draw, ADS move mult). */
  moveSpeedMult: number;
  /** Extra sway multiplier from the weapon (bow hold shake, Front-Loader hot barrel). */
  swayMult: number;
  /** Melee block held (D.13: melee damage taken × 0.3). */
  blocking: boolean;
  /** Thrown weapon ran out: switch back to the previous weapon. */
  requestSwitchBack: boolean;
  /** The Valet did this reload (tier 3): the Gilded Hour should mark it used. */
  valetConsumed: boolean;
  pose: WeaponPose;
}

export function emptyOutput(pose: WeaponPose): WeaponStepOutput {
  return {
    shots: [],
    recoil: [],
    cues: [],
    events: [],
    melee: [],
    cancelSprint: false,
    moveSpeedMult: 1,
    swayMult: 1,
    blocking: false,
    requestSwitchBack: false,
    valetConsumed: false,
    pose,
  };
}
