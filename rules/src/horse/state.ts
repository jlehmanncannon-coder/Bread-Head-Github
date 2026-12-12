/**
 * Horse state: plain JSON-serialisable data. No classes, no functions, no Maps.
 * One HorseState per horse; the client keeps it and passes it back every step.
 */
import type { Vec3 } from '../core';
import type { Gait } from './tunables';
import type { TreatId } from './ports';
import type { TackLoadout } from './tack';

export type Lead = 'left' | 'right';

/** Ridden set pieces and reactions (§b.8). 'none' means normal locomotion. */
export type ActionKind =
  | 'none'
  | 'jump'
  | 'drop'
  | 'refuse'
  | 'stagger'
  | 'stumble'
  | 'crash'
  | 'fall'
  | 'startle'
  | 'rear'
  | 'bolt'
  | 'whip_around'
  | 'jolt'
  | 'cliff_refuse';

export interface ActionState {
  kind: ActionKind;
  /** Time spent in this action and its planned duration (s). */
  t: number;
  dur: number;
  /** Jump/drop: take-off height, arc height above the straight line, airtime, landing estimate. */
  takeoffY?: number;
  arc?: number;
  /** Heading the action started with (whip-around, bolt) or the threat bearing for a bolt. */
  yaw?: number;
  /** Vertical speed for free fall after a drop. */
  vy?: number;
  /** Whether this jump is a walk hop. */
  hop?: boolean;
  /** Speed on entry. */
  v0?: number;
}

export type RiderPhase = 'none' | 'mounting' | 'mounted' | 'dismounting' | 'thrown';
export type MountVariant = 'standard' | 'rear_vault' | 'running' | 'drop_in' | 'dismount' | 'bail_out' | 'transfer' | 'combat_hop';

export interface RiderState {
  phase: RiderPhase;
  variant: MountVariant | null;
  side: 'left' | 'right' | 'rear' | 'above' | null;
  t: number;
  dur: number;
  /** Throw recovery bookkeeping (§b.7.8). */
  thrownT: number;
  /** Player input already pressed during the throw recovery (shortens get-up). */
  thrownFastGetUp: boolean;
  /** Mass of the current rider and kit beyond the tack (kg). */
  riderMassKg: number;
}

export type BrainMode =
  | 'ridden'
  | 'idle'
  | 'waiting'
  | 'grazing'
  | 'following'
  | 'called'
  | 'led'
  | 'hitched'
  | 'fleeing'
  | 'sheltering'
  | 'returning'
  | 'standing_over'
  | 'downed'
  | 'carted'
  | 'stabled'
  | 'dead';

export interface BrainState {
  mode: BrainMode;
  /** Point the brain is heading to, if any. */
  target: Vec3 | null;
  /** Anchor for waiting/drift, the hitch post, or the flee origin. */
  anchor: Vec3 | null;
  /** Time in the current mode (s), and seconds the player has stood still (follow), etc. */
  t: number;
  idleT: number;
  whistleCooldown: number;
  /** Streamed-in recall: seconds until the horse is guaranteed to arrive. */
  arrivalT: number | null;
  /** Game seconds the player has been far away (abandonment). */
  farGameS: number;
  /** Seconds left in the downed window, and real seconds until a carted horse can be fetched. */
  downedT: number;
  cartedT: number;
  /** Weave phase for the return-from-shelter path. */
  weave: number;
  /** Graze drift target choice counter (seeded). */
  driftN: number;
}

export interface FearEventRecord {
  type: string;
  t: number;
}

export interface FearState {
  value: number;
  /** Seconds since the last fear event (decay starts after 0.5 s). */
  sinceEvent: number;
  recent: FearEventRecord[];
  /** Gun-broke 0..0.8 (§d.4). */
  gunBroke: number;
  /** Where the last big fright came from. */
  source: { x: number; z: number } | null;
  /** Peak fear since the horse was last below the calm-XP floor (for "calm from 50 to below 30"). */
  peak: number;
  /** Whether the rider was calming when fear crossed down through 30. */
  calmedByRider: boolean;
  /** Throw tell window (s left) and whether Hold On was pressed in it. */
  tellT: number;
  holdOnPressed: boolean;
  kickCooldown: number;
  /** Seconds in the current "dangerous event" (bolt recovered etc.) */
  boltRecovered: boolean;
}

export interface BondState {
  xp: number;
  level: number;
  /** Game day index the daily counters belong to. */
  day: number;
  dayXp: number;
  /** Per-source daily counts (base XP or uses). */
  daily: Record<string, number>;
  /** Game hour index for the riding cap, and riding XP in that hour. */
  hour: number;
  hourRideXp: number;
  /** Ridden metres not yet converted to XP (weighted: cruise half). */
  rideMetres: number;
  regions: string[];
  lastPatGameS: number;
  lastBrushGameS: number;
  /** Forced drops of 3 m or more today (abuse after three). */
  forcedDropsToday: number;
  /** Game seconds at hunger 0 (abuse at 2 game days). */
  starvingGameS: number;
  secondWindGameS: number;
}

export interface InjuryState {
  bleeding: boolean;
  lame: boolean;
  /** Game seconds of rest accumulated after liniment (cures lameness at 3600). */
  lameRestGameS: number;
  liniment: boolean;
  snakebiteGameS: number;
  brambleGameS: number;
}

export interface CareState {
  hunger: number;
  cleanliness: number;
  hooves: number;
  energy: number;
  /** km ridden today, for the hunger rate. */
  kmToday: number;
  /** km on the current shoes. */
  shoeKm: number;
  glossyUntilGameS: number;
  /** Horse tonic: no stamina drain until this sim time. */
  tonicT: number;
  favouriteTreat: TreatId | null;
  favouriteKnown: boolean;
  /** Last game time care decay was applied. */
  lastGameS: number;
}

export interface CargoState {
  /** Long guns stored per scabbard slot (weapon ids), null = empty. */
  longGuns: (string | null)[];
  /** Inventory mass in kg (inventory owner sets it). */
  inventoryKg: number;
  /** Hogtied body or carcass stowed across the saddle (systems R-M5). */
  stowed: { id: string; massKg: number } | null;
  /** Whether bag contents got wet since last checked (inventory decides what wet means). */
  wet: boolean;
}

export interface AnimState {
  /** Stride phase 0..1 of the animated gait. */
  phase: number;
  /** Animated gait (from actual speed with hysteresis) and the pending swap. */
  gait: Gait;
  pending: Gait | null;
  /** Blend 0..1 from the previous gait's offsets to the current (0.25 s). */
  blend: number;
  prevGait: Gait;
  strideHz: number;
  lead: Lead;
  pendingLead: Lead | null;
  /** Seconds the current turn sign has been held (lead change after 0.6 s). */
  turnHoldT: number;
  turnSign: number;
  /** Smoothed body lean and pitch (rad), rider lean. */
  lean: number;
  pitch: number;
  riderLean: number;
  /** Support spring offset and velocity (m, m/s). */
  springY: number;
  springV: number;
  /** Ear yaw (deg) for left and right ear. */
  earL: number;
  earR: number;
  /** Idle timers (sim seconds until next): tail swish, blink, weight shift, skin twitch. */
  nextSwish: number;
  nextBlink: number;
  nextShift: number;
  nextTwitch: number;
  swishT: number;
  blinkT: number;
  shiftT: number;
  cockedHind: 'LH' | 'RH' | null;
  shiverT: number;
  /** Seconds since the last loud sound and its bearing (ears). */
  soundT: number;
  soundYaw: number;
  /** Time since a gallop ended (nostril flare). */
  postGallopT: number;
  /** For the per-leg plant events: last leg phases. */
  legPhase: number[];
}

export interface HorseState {
  version: 1;
  id: string;
  owned: boolean;
  /** Sim seconds this horse has been stepped. */
  t: number;
  /** Seeded generator state for cosmetic idle timers and seeded choices. */
  rng: number;

  // kinematics
  pos: Vec3;
  /** Heading yaw (rad). */
  heading: number;
  /** Yaw rate (rad/s). */
  yawRate: number;
  /** Signed forward speed (m/s); negative while reversing. */
  speed: number;
  /** Direction of travel (rad). Equals heading except in a skid. */
  velYaw: number;
  /** Lateral (sidestep / startle hop) speed, + = right. */
  lateral: number;
  /** Vertical speed (m/s) while airborne. */
  vy: number;
  grounded: boolean;
  /** Last longitudinal acceleration applied (m/s², signed), for the grip circle. */
  aLong: number;

  // control
  selectedGait: Gait;
  /** Gait the locomotion is running this step (after caps). */
  gait: Gait;
  cruise: boolean;
  pushHeldT: number;
  steerRamp: number;
  /** Rein-mode course (rad) that avoidance offsets from. */
  course: number;
  forwardHoldT: number;
  /** The player forced a refused drop: the horse walks off the edge and the landing table applies. */
  forcedDrop: boolean;
  /** Obstacle cleared by the current/last jump, and when. */
  jumpedId: string | null;
  jumpedT: number;
  /** A manual jump press is buffered this long so the player never needs exact timing (§b.6). */
  jumpBufferT: number;
  reverseHeldT: number;
  ambleEnabled: boolean;

  skidT: number;
  /** 1 after a skid until the player's turn request comes back inside the grip cap (one skid per over-ask). */
  skidCooldown: number;
  action: ActionState;
  /** Distance travelled since the last landing or refusal (auto-jump run-up). */
  runUp: number;
  /** Auto-avoid: current heading offset (rad), override timers. */
  avoidOffset: number;
  avoidOverrideT: number;
  avoidOverrideId: string | null;
  avoidBlocked: boolean;
  /** Ids of soft props already broken, so they cost speed once. */
  brokenSoft: string[];
  /** Persons already trampled in this contact (id -> sim time). */
  trampled: Record<string, number>;
  waterState: 'dry' | 'splash' | 'wade' | 'deep_wade' | 'transition' | 'swim';
  swimZeroT: number;
  slideBack: boolean;

  // body
  stamina: number;
  regenDelay: number;
  windedT: number;
  /** After winded: gallop needs S >= 25, push S >= 40 (latched until reached). */
  gallopLocked: boolean;
  pushLocked: boolean;
  hp: number;
  injuries: InjuryState;
  inCombatT: number;

  fear: FearState;
  bond: BondState;
  care: CareState;
  rider: RiderState;
  brain: BrainState;
  cargo: CargoState;
  anim: AnimState;
  tack: TackLoadout;

  /** Odometer (m) by category for bond, care, energy and shoes. */
  odo: { total: number; fast: number };
  /** Bookkeeping for metrics and HUD. */
  lastCollisionT: number;
  /** Obstacle currently in contact (collision cues fire once per contact). */
  contactId: string | null;
  /** Road follow active this step; cinematic travel on, and its stamina-managed gait (canter while recovering). */
  roadFollow: boolean;
  cinematic: boolean;
  cinematicRecover: boolean;
  /** Stamina at the end of the previous step (drain state for the HUD). */
  lastStamina: number;
  /** Annoyance timer for pinned ears with a new rider (s). */
  annoyedT: number;
  /** Agent holding the reins (AI reins_grabbed), cleared when the hold ends. */
  heldBy: string | null;
  /** Where the horse is boarded (systems board_at), if anywhere. */
  boardedAt: { stableId: string; paidBy: string } | null;
}
