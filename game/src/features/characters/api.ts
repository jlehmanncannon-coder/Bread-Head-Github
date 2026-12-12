/**
 * Contract for everything that is a figure: the player and every NPC. Health, hit zones, wounds,
 * reactions, spawning. Owner: the characters lead (extend it additively; do not remove or rename).
 * Other features import TYPES from here and call game.api.characters.
 */
import type { Vec3 } from '../../sim/math';

export type HitZone = 'head' | 'hat' | 'torso' | 'arm_l' | 'arm_r' | 'hand_l' | 'hand_r' | 'leg_l' | 'leg_r' | 'weapon'
  /** Added: the belt-buckle sub-zone on the front of the torso (gunplay C.2: trousers drop). */
  | 'buckle';

export interface FigureHit {
  entityId: number;
  zone: HitZone;
  /** 0..1 along the swept segment. */
  t: number;
  point: Vec3;
  normal: Vec3;
  /** Added: true when the segment struck a hat lying loose in the world (entityId is its owner). Damage on it only knocks it about. */
  loose?: boolean;
}

export interface DamageEvent {
  targetId: number;
  /** Who is responsible, if anyone (for law, Decency and AI). */
  sourceId?: number;
  zone: HitZone;
  /** Joules at impact, from the ballistics rules; the damage rules turn it into harm. */
  energy_j?: number;
  /** Direct damage for melee, falls, trample and scripted hits. */
  damage?: number;
  /** Detective-agency tools never kill. */
  nonlethal?: boolean;
  kind: 'bullet' | 'pellet' | 'arrow' | 'blade' | 'blunt' | 'explosion' | 'fire' | 'fall' | 'trample' | 'net' | 'scripted';
  point: Vec3;
  direction: Vec3;
  weaponId?: string;
  ammoId?: string;
  // ---- added: pass-through to the damage rules (@rules/damage ProjectileHitInput); gunplay fills them from the resolved load.
  /** C.1 wound factor (bullets 1.0, arrows ~4). Default 1. */
  woundFactor?: number;
  /** ammo.damage_mult. Default 1. */
  damageMult?: number;
  /** A shotgun pellet (x0.4). Defaults to kind === 'pellet'. */
  pellet?: boolean;
  ricocheted?: boolean;
  /** Projectile momentum at impact, N·s (stagger knockback). */
  impulseNs?: number;
  staggerAdd?: number;
  hatKnockMult?: number;
  bleedChance?: number;
  moraleHitAdd?: number;
  /** Path length before the hit (birdshot turns nonlethal beyond `nonlethalBeyondM`). */
  distanceM?: number;
  nonlethalBeyondM?: number;
  /** Pellets of one shot share it. */
  shotId?: number;
  /** Explosions: falloff inputs for the rules' applyBlast (centre damage is `damage`). */
  blast?: { radiusM: number; distanceM: number; selfInflicted?: boolean };
  /** Melee extras (rules MeleeHitInput). */
  melee?: { staggerS?: number; disarmChance?: number; hatFlick?: boolean; knockoutChanceHead?: number; blocked?: boolean };
}

/** Added: wound state for AI and HUD, straight from the damage rules (seconds left on each effect). */
export interface FigureWounds {
  morale: number;
  hatOn: boolean;
  holdsWeapon: boolean;
  surrendered: boolean;
  trousersDown: boolean;
  bleedStacks: number;
  flinchS: number;
  staggerS: number;
  stunS: number;
  knockdownS: number;
  armWingS: number;
  limpS: number;
  kneelS: number;
  crawlOnly: boolean;
  downedS: number;
  /** Rules helpers: can pull a trigger now, movement and spread multipliers, NPC aim error from a flinch. */
  canFire: boolean;
  moveSpeedMult: number;
  spreadMult: number;
  aimErrorDeg: number;
}

export interface FigureStatus {
  entityId: number;
  alive: boolean;
  downed: boolean;
  health: number;
  maxHealth: number;
  /** Faction id from data/ai/factions.json once it exists; 'player', 'civilian', 'outlaw', 'law', 'plunkett', 'gang'... */
  faction: string;
  /** Added: wounds and limb effects, for AI and HUD. */
  wounds?: FigureWounds;
}

export interface SpawnFigureOptions {
  /** World position of the feet; y is snapped to the ground when omitted. */
  at: { x: number; y?: number; z: number };
  yaw?: number;
  faction?: string;
  /** Outfit id from the kit wardrobe's OUTFITS, when available. */
  outfit?: string;
  name?: string;
  health?: number;
  /** Seed for looks. */
  seed?: number;
  tags?: string[];
  // ---- added
  /** Damage profile: an archetype id from data/ai/archetypes.json, or a @rules/damage PROFILES key. Default from faction. */
  profile?: string;
  /** Role used to pick clothes ('townsfolk', 'rancher', 'lawman', 'outlaw', 'agent', 'gentry', ...). Default from faction. */
  role?: string;
  /** What is in the right hand when no gunplay feature equips it: a placeholder prop. Default none. */
  holding?: 'pistol' | 'long' | null;
  /** Build a full mesh rig instead of joining the instanced crowd (cutscenes, close-ups). Default false. */
  detailed?: boolean;
}

/** Added: a hat lying in the world. */
export interface LooseHat {
  ownerId: number;
  pos: Vec3;
  resting: boolean;
}

export interface CharactersApi {
  /** Nearest figure struck by the segment a to b (world metres), or null. Used by projectiles and melee. */
  sweep(a: Vec3, b: Vec3, excludeEntityId?: number): FigureHit | null;
  /** Figures whose body is within `radius` of the segment (near misses, explosions). */
  near(a: Vec3, b: Vec3, radius: number): number[];
  /** Apply harm through the damage rules and play the reaction. Returns the status afterwards. */
  damage(event: DamageEvent): FigureStatus | null;
  status(entityId: number): FigureStatus | null;
  /** Create an NPC figure (rig, body, animator, health). Behaviour comes from whoever writes its motorInput. */
  spawn(options: SpawnFigureOptions): number;
  despawn(entityId: number): void;
  /** The local player's entity id. */
  readonly playerId: number;
  /** All living figures within `radius` of a point, nearest first. */
  around(point: Vec3, radius: number): number[];

  // ---- added (additive extensions)
  /** Every zone surface the segment crosses, nearest first (the hat, then the head behind it...). For penetration. */
  sweepAll(a: Vec3, b: Vec3, excludeEntityId?: number, max?: number): FigureHit[];
  /** Kill outright (scripts, tests). */
  kill(entityId: number, direction?: Vec3, sourceId?: number): void;
  /** Bring a downed (or dead, in tests) figure back up with some health. */
  revive(entityId: number): FigureStatus | null;
  /** The rules' damage state, read-only, for AI decisions (morale, timers). */
  wounds(entityId: number): FigureWounds | null;
  /** Additive pose requests from AI or gunplay: raise the weapon arm toward a pitch (radians, > 0 looks down). */
  setPose(entityId: number, pose: { aim?: number; aimPitch?: number; handsUp?: number; cower?: number }): void;
  /** Hats lying loose in the world. */
  looseHats(): LooseHat[];
  /** Put a figure's hat back on if it lies within `reach` metres (default 1.5). Returns true on success. */
  pickUpHat(entityId: number, reach?: number): boolean;
  /** Player: incoming-hit directions for the HUD (angle relative to the camera yaw, radians; age s; strength 0..1). */
  hitIndicators(): { angle: number; age: number; strength: number }[];
  /** Systems hook: while true, HP 0 becomes an agency capture instead of a death (systems.md 2.5). */
  setAgencyEncounter(active: boolean): void;
  /** Draw calls and instance counts of the crowd renderer. */
  renderStats(): { figures: number; drawn: number[]; drawCalls: number; triangles: number; cpuMs: number };
}

declare module '../../game/features' {
  interface FeatureApis { characters?: CharactersApi }
}

declare module '../../sim/events' {
  interface GameEvents {
    'figure:spawned': { entityId: number; faction: string };
    'figure:hit': { targetId: number; sourceId?: number; zone: HitZone; damage: number; lethal: boolean; point: Vec3 };
    'figure:downed': { entityId: number; sourceId?: number };
    'figure:died': { entityId: number; sourceId?: number; zone: HitZone };
    'figure:hat_off': { entityId: number; point: Vec3 };
    'figure:disarmed': { entityId: number };
    // ---- added
    /** Every limb effect and state change from the damage rules (flinch, stagger, limp, kneel, bleed, knockdown, surrender...). */
    'figure:effect': { entityId: number; sourceId?: number; effect: string; zone: HitZone | null; durationS: number; value: number };
    'figure:revived': { entityId: number };
    'figure:despawned': { entityId: number };
    /** Nonlethal harm that could not lower HP further (agency at 1 HP): systems turns it into Snare. */
    'figure:snared': { entityId: number; amount: number; sourceId?: number };
    /** The local player was hurt: direction is a unit vector from the player toward where the hit came from. */
    'player:hurt': { damage: number; health: number; direction: Vec3; sourceId?: number; zone: HitZone | null };
    /** HP 0: systems.md 2.5 "Knocked Flat". */
    'player:knocked_flat': { outcome: 'respawn' | 'mission_restart' | 'agency_capture' | 'winded'; respawnAt: string; doctorFeeC: number; timeSkipH: number };
    'player:respawned': { x: number; y: number; z: number };
  }
}
