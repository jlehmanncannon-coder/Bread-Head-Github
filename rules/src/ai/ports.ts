/**
 * Ports: everything the AI needs from outside its own folder. Integration (the game client, or the headless
 * arena in arena/) implements these. Nothing here imports another area.
 *
 *   world      line of sight and ray queries, terrain height
 *   nav        navigation (owned by the `nav` area): paths, steering targets, reachability, links, lanes
 *   figures    who is around: position, velocity, stance, faction, body parts
 *   cover      cover candidates (points generated from tagged colliders and terrain lips; we score them)
 *   env        light, weather, rooms, masking
 *   weapons    reading a weapon's state; firing goes out as a `fire` Command (see dispatch.ts)
 *   ballistics flight-time / drop tables for lead and holdover
 *
 * Per-tick facts (sounds, hits, near misses, deaths, deeds, the player's input and camera) arrive as TickInputs.
 */
import type { Vec3 } from '../core';
import type {
  CaptureTool,
  CoverPoint,
  EntityId,
  LightKey,
  MountGait,
  PlayerCoverState,
  QualityLevel,
  Stance,
} from './types';

// ---------------------------------------------------------------------------------------------
// World queries
// ---------------------------------------------------------------------------------------------

export interface RayResult {
  /** True if solid geometry blocks the segment. */
  blocked: boolean;
  /** Number of smoke puffs the segment passes through (each multiplies visibility by 0.4). */
  smoke: number;
  /** Fraction 0..1 along the segment of the first block (1 when clear). */
  t: number;
  colliderId: string | null;
}

export interface WorldQuery {
  /**
   * Cast a segment against world geometry (not characters). Implementations must sort hits by
   * (time of impact, collider id) so ties are stable (b.5 rule 6). The AI counts each call against its budget.
   */
  ray(from: Vec3, to: Vec3): RayResult;
  terrainHeight(x: number, z: number): number;
}

// ---------------------------------------------------------------------------------------------
// Navigation (the nav area implements this; d.*)
// ---------------------------------------------------------------------------------------------

export type PathPriority = 0 | 1 | 2 | 3 | 4; // 0 cover move under fire, 1 flank/rush, 2 search/regroup, 3 civilians, 4 travel

export interface PathOptions {
  priority: PathPriority;
  mounted?: boolean;
  /** Multiply the exposure cost (flank routes ×2, retreat ×1.5). */
  exposureMult?: number;
  /** Threat position used for exposure costs, if any. */
  threat?: Vec3 | null;
}

export type PathStatus = 'pending' | 'ready' | 'partial' | 'failed' | 'none';

export interface OffMeshLink {
  id: string;
  kind: 'door' | 'stairs' | 'ladder' | 'vault' | 'jump_down' | 'window' | 'ford' | 'bridge' | 'coupler' | string;
  /** Traversal time (s) at normal gait. */
  cost_s: number;
}

export interface SteerTarget {
  /** Look-ahead point to steer toward this tick (1.2 m on foot). */
  point: Vec3;
  /** Set when the agent is at a link entry and must traverse it. */
  link: OffMeshLink | null;
  /** Remaining path length estimate (m). */
  remaining_m: number;
  arrived: boolean;
}

export interface LaneProbe {
  /** Free walking distance along the direction before a blocker (capped at maxM). */
  freeM: number;
  /** What stops the lane within 8 m, if anything. */
  blockedBy: 'wall' | 'water' | null;
  /** A road or building door lies on the lane. */
  roadOrDoor: boolean;
  /** The lane leads to cover. */
  leadsToCover: boolean;
}

export interface Navigator {
  /** Ask for a path for `agentId` to `goal` (idempotent while the goal is unchanged). Sliced by the nav budget. */
  requestPath(agentId: EntityId, from: Vec3, goal: Vec3, opts: PathOptions): PathStatus;
  /** Status of the agent's current request. */
  pathStatus(agentId: EntityId): PathStatus;
  /** The steering target for this tick along the agent's path, or null when it has none. */
  steer(agentId: EntityId, from: Vec3): SteerTarget | null;
  cancelPath(agentId: EntityId): void;
  /** Cheap reachability (same region label). */
  reachable(from: Vec3, to: Vec3): boolean;
  /** Path length if cached or cheaply known, else null (the AI then uses Euclid × 1.3). */
  pathDistance(from: Vec3, to: Vec3): number | null;
  /** Nearest walkable point within `radius`, or null. */
  nearestWalkable(p: Vec3, radius: number): Vec3 | null;
  /** Escape-lane probe for the Plunkett corral (j.4.2): region and cost lookups along a line, no rays. */
  probeLane(from: Vec3, dirX: number, dirZ: number, maxM: number): LaneProbe;
  /** Panic flow field direction (d.8) at `p` away from `source`; null if no field. */
  fleeDirection(p: Vec3, source: Vec3): { x: number; z: number } | null;
  /** Room id of a position (0 outdoors), from the nav layer it stands on (c.3 occlusion). */
  roomId(p: Vec3): number;
}

// ---------------------------------------------------------------------------------------------
// Figures: everyone the brain can sense
// ---------------------------------------------------------------------------------------------

export type FigureKind = 'player' | 'npc' | 'animal';
export type FigureMotion = 'still' | 'walk' | 'run' | 'sprint' | 'mounted_walk' | 'mounted_trot' | 'mounted_gallop';

export interface Figure {
  id: EntityId;
  kind: FigureKind;
  faction: string;
  pos: Vec3;
  vel: Vec3;
  yaw: number;
  stance: Stance | 'swimming' | 'underwater';
  motion: FigureMotion;
  alive: boolean;
  /** Mounted on a horse (size ×1.5, eye height 2.65 m). */
  mounted: boolean;
  mountGait?: MountGait;
  /** Carrying a lantern or otherwise lit at night. */
  lit: boolean;
  /** Crouched in grass or scrub (sight ×0.5). */
  inFoliage: boolean;
  /** Children are untargetable (l). */
  isChild?: boolean;
  /** A member of the player's gang (Plunkett discretion rule, j.4 rule 4). */
  isGangMember?: boolean;
  /** Health fraction if known. */
  hpFrac?: number;
  downed?: boolean;
  surrendered?: boolean;
  /**
   * Optional world-space body-part sample points (head, torso, arm_l, arm_r, leg_l, leg_r). When absent the AI
   * uses perception.json sample offsets rotated by yaw and scaled for stance.
   */
  parts?: Vec3[];
  /** Muzzle flash in the last 1.5 s (shooter counts as lit). */
  firedRecently?: boolean;
}

export interface FigureSource {
  /** All figures that can matter this tick, in a stable order (the AI sorts by id anyway). */
  all(): readonly Figure[];
  get(id: EntityId): Figure | null;
}

// ---------------------------------------------------------------------------------------------
// Cover candidates
// ---------------------------------------------------------------------------------------------

export interface CoverSource {
  /** Cover points within `radius` of `center` (nav-tile cover lists, plus tables flipped this fight). */
  near(center: Vec3, radius: number): readonly CoverPoint[];
  get(id: number): CoverPoint | null;
}

// ---------------------------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------------------------

export type Weather = 'clear' | 'rain' | 'heavy_rain' | 'fog' | 'snow' | 'dust_storm';

export interface EnvironmentPort {
  light(): LightKey;
  weather(): Weather;
  /** Interior lighting at a point: 'lit', 'dark' or null when outdoors. */
  interior(p: Vec3): 'lit' | 'dark' | null;
  /** Sound masking multiplier at a point (thunder 0.5, train 0.4, heavy rain 0.7, saloon 0.6...). 1 = none. */
  masking(p: Vec3): number;
}

// ---------------------------------------------------------------------------------------------
// Weapons and ballistics
// ---------------------------------------------------------------------------------------------

export interface NpcWeaponState {
  weaponId: string | null;
  ammoId: string | null;
  slot: 'primary' | 'secondary';
  magazine: number;
  capacity: number;
  reloading: boolean;
  /** Seconds until the action can fire again (cycle). */
  readyIn_s: number;
  /** Full reload time estimate for this weapon (s). */
  reload_s: number;
  hasSecondary: boolean;
  thrownLeft: number;
  /** The weapon slot is lost (disarm). */
  disarmed: boolean;
}

export interface WeaponPort {
  state(npcId: EntityId): NpcWeaponState;
}

export interface BallisticTable {
  step_m: number;
  /** Time of flight to each distance step (index i = i × step_m). */
  tof_s: number[];
  /** Point of impact relative to the sight line (m, negative below). */
  poi_m: number[];
}

export interface BallisticsPort {
  table(weaponId: string, ammoId: string | null): BallisticTable | null;
}

// ---------------------------------------------------------------------------------------------
// Per-tick inputs (event intake, b.3 stage 1)
// ---------------------------------------------------------------------------------------------

export interface SoundEvent {
  pos: Vec3;
  /** Radius in metres before hearing multipliers (gunshot: the weapon's noise_radius_m). */
  radius: number;
  kind: 'gunshot' | 'footstep' | 'horse' | 'reload' | 'explosion' | 'bark' | 'whistle' | 'bell' | 'scream' | 'door' | 'glass' | 'body_fall' | 'other';
  sourceId: EntityId | null;
}

export interface HitEvent {
  victimId: EntityId;
  shooterId: EntityId | null;
  damage: number;
  zone: 'head' | 'torso' | 'arm' | 'leg' | 'hand' | 'hat' | 'buckle' | 'other';
  pos: Vec3;
  dir: Vec3;
  lethal: boolean;
  killed: boolean;
  downed: boolean;
  /** Effects reported by damage: stagger, arm_wing, limp, disarm, bleed, hat_off, buckle, salt... */
  effects: string[];
  /** The projectile passed through the victim's cover (penetration). */
  throughCover: boolean;
  /** Time on the sim clock (world s) when the hit landed. */
  t: number;
}

export interface NearMissEvent {
  victimId: EntityId;
  shooterId: EntityId | null;
  closestPoint: Vec3;
  dist: number;
  lethal: boolean;
  /** Hit the victim's cover rather than air (+0.3 suppression). */
  coverHit: boolean;
}

export interface ExplosionEvent {
  pos: Vec3;
  radius: number;
  killed: EntityId[];
}

export interface DeedEvent {
  deedId: string;
  actorId: EntityId;
  pos: Vec3;
  /** How loud / visible: 'shot', 'killing', 'theft', 'brandish'... (systems decides what is a crime). */
  kind: string;
  soundRadius: number;
}

export interface SignalEvent {
  kind: 'whistle' | 'bell' | 'telegraph';
  pos: Vec3;
  radius: number;
  faction: string | null;
}

export interface PlayerCamera {
  pos: Vec3;
  /** Unit forward vector. */
  forward: Vec3;
  hFovDeg: number;
  vFovDeg: number;
}

export interface PlayerInput {
  id: EntityId;
  pos: Vec3;
  vel: Vec3;
  hp: number;
  hpMax: number;
  /** Snare meter 0..100 (systems owns it; we read it for BAGGED). */
  snare: number;
  coverState: PlayerCoverState;
  coverNormal: { x: number; z: number } | null;
  /** Head position when peeking or leaning (peek-spot memory). */
  peekPos: Vec3 | null;
  aimOrigin: Vec3;
  aimDir: Vec3;
  ads: boolean;
  scoped: boolean;
  reloading: boolean;
  weaponEmpty: boolean;
  /** Last shot fired by the player this tick, if any. */
  firedThisTick: boolean;
  gildedHour: boolean;
  sprinting: boolean;
  mounted: boolean;
  /** Player holds the surrender input (f.23). */
  surrendering: boolean;
  /** Restrained by a net, lasso or bolas (systems). */
  restrained: boolean;
  camera: PlayerCamera;
  /** Region Response Tier toward the law (systems), 0..4. */
  lawTier: number;
  /** An agency encounter is running (j.4). */
  agencyEncounter: boolean;
  /** A hostile mission/encounter makes outlaws hostile (factions dyn:encounter_hostile). */
  hostileEncounter: boolean;
  /** A bounty-hunter contract targets the player. */
  hunterContract: boolean;
  /** Robbing or boarding an H.T. train without a ticket. */
  robbingTrain: boolean;
  /** Region id (for Trail effects from the agency camera). */
  region: string;
  /** The player's horse, if any (escape-lane value, j.4.2). */
  horsePos: Vec3 | null;
}

/** Outcome of a capture tool the client resolved (net, lasso, bolas, phial, parcel gun). */
export interface CaptureHitEvent {
  agentId: EntityId;
  tool: CaptureTool;
  hit: boolean;
}

export interface TickInputs {
  /** Real seconds this frame (the client uses 1/60). */
  dt: number;
  /** World time scale (Gilded Hour; 1 normally). */
  worldScale: number;
  /** Quality level chosen by the governor and recorded in replays (b.5 rule 3). */
  quality?: QualityLevel;
  player: PlayerInput | null;
  sounds: SoundEvent[];
  hits: HitEvent[];
  nearMisses: NearMissEvent[];
  explosions: ExplosionEvent[];
  deaths: EntityId[];
  /** Colliders whose blocks were destroyed (cover points to recompute / invalidate). */
  blocksDestroyed: string[];
  deeds: DeedEvent[];
  signals: SignalEvent[];
  /** Companion commands (k.4): follow, hold (point), cover (point), quiet, loud. */
  companionCommands?: { npc: EntityId | null; cmd: 'follow' | 'hold' | 'cover' | 'quiet' | 'loud'; point?: Vec3 }[];
  /** The duel signal fired this step (m). */
  duelSignal?: boolean;
  /** Capture tools that landed or missed this step. */
  captureHits: CaptureHitEvent[];
  /** Dangers announced by other systems (dynamite landings, fire pools). */
  dangers: { pos: Vec3; radius: number; duration_s: number; kind: 'dynamite' | 'firebomb' | 'explosion' | 'predator' }[];
}

export function emptyInputs(dt: number, player: PlayerInput | null): TickInputs {
  return {
    dt,
    worldScale: 1,
    player,
    sounds: [],
    hits: [],
    nearMisses: [],
    explosions: [],
    deaths: [],
    blocksDestroyed: [],
    deeds: [],
    signals: [],
    captureHits: [],
    dangers: [],
  };
}

// ---------------------------------------------------------------------------------------------
// Bundle
// ---------------------------------------------------------------------------------------------

export interface AiPorts {
  world: WorldQuery;
  nav: Navigator;
  figures: FigureSource;
  cover: CoverSource;
  env: EnvironmentPort;
  weapons: WeaponPort;
  ballistics: BallisticsPort;
}

// ---------------------------------------------------------------------------------------------
// Output side: the client applies commands through these (see dispatch.ts)
// ---------------------------------------------------------------------------------------------

export interface FireRequest {
  slot: 'primary' | 'secondary';
  origin: Vec3;
  dir: Vec3;
  lethal: boolean;
  damageMult: number;
  floorHp?: number;
  shotId: number;
}

/** Weapon inputs the client already has for the player, reused for NPCs. */
export interface WeaponControl {
  fire(npcId: EntityId, req: FireRequest): void;
  reload(npcId: EntityId, slot: 'primary' | 'secondary'): void;
  switchTo(npcId: EntityId, slot: 'primary' | 'secondary'): void;
  throwItem(npcId: EntityId, item: string, origin: Vec3, target: Vec3, fuse_s: number): void;
  useCaptureTool(npcId: EntityId, tool: CaptureTool, targetId: EntityId, aimPoint: Vec3): void;
}

/** Motor inputs the client already has for the player, reused for NPCs. */
export interface MotorControl {
  move(npcId: EntityId, to: Vec3, gait: string): void;
  stop(npcId: EntityId): void;
  face(npcId: EntityId, at: Vec3): void;
  stance(npcId: EntityId, stance: Stance): void;
  useLink(npcId: EntityId, linkId: string): void;
  ride(npcId: EntityId, to: Vec3, gait: MountGait): void;
}
