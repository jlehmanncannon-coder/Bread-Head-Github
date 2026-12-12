/**
 * Contract for everything that is a figure: the player and every NPC. Health, hit zones, wounds,
 * reactions, spawning. Owner: the characters lead (extend it additively; do not remove or rename).
 * Other features import TYPES from here and call game.api.characters.
 */
import type { Vec3 } from '../../sim/math';

export type HitZone = 'head' | 'hat' | 'torso' | 'arm_l' | 'arm_r' | 'hand_l' | 'hand_r' | 'leg_l' | 'leg_r' | 'weapon';

export interface FigureHit {
  entityId: number;
  zone: HitZone;
  /** 0..1 along the swept segment. */
  t: number;
  point: Vec3;
  normal: Vec3;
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
}

export interface FigureStatus {
  entityId: number;
  alive: boolean;
  downed: boolean;
  health: number;
  maxHealth: number;
  /** Faction id from data/ai/factions.json once it exists; 'player', 'civilian', 'outlaw', 'law', 'plunkett', 'gang'... */
  faction: string;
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
  }
}
