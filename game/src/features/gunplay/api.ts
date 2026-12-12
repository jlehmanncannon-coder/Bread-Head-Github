/**
 * Contract for weapons in the client. Owner: the gunplay lead (extend additively; do not remove or rename).
 * Other features import TYPES from here and call game.api.gunplay.
 */
import type { Vec3 } from '../../sim/math';

export interface WeaponHudState {
  weaponId: string | null;
  name: string;
  /** Rounds ready to fire, and capacity. */
  loaded: number;
  capacity: number;
  /** Spare rounds of the loaded ammunition type. */
  reserve: number;
  ammoId: string | null;
  aiming: boolean;
  reloading: boolean;
  /** Current spread cone half-angle in radians, for the crosshair. */
  spread_rad: number;
  /** 0..1 Gilded Hour meter and whether it is active. */
  gildedHour: { active: boolean; charge: number };
}

/** What a non-player shooter (AI) asks for; the same rules run for everyone. */
export interface ShooterIntent {
  /** Unit vector the muzzle should point along. */
  aimDir: Vec3;
  trigger: boolean;
  aim: boolean;
  reload: boolean;
}

export interface GunplayApi {
  /** Give a figure a weapon (by id from data/weapons/weapons.json) and make it the one in hand. */
  equip(entityId: number, weaponId: string, options?: { ammoId?: string; rounds?: number; upgrades?: string[] }): void;
  unequip(entityId: number): void;
  /** Drive an NPC's weapon for this step. The player's weapon is driven by input. */
  setIntent(entityId: number, intent: ShooterIntent): void;
  /** What the player is holding, for the HUD. */
  hud(): WeaponHudState;
  /** World position and direction of a figure's muzzle right now, or null if unarmed. */
  muzzle(entityId: number): { pos: Vec3; dir: Vec3 } | null;
  /** Extra aim sway from outside (the horse feature sets this while mounted). */
  setMountSway(entityId: number, sway: number): void;
}

declare module '../../game/features' {
  interface FeatureApis { gunplay?: GunplayApi }
}

declare module '../../sim/events' {
  interface GameEvents {
    /** A shot left a muzzle. Loudness in metres of earshot, for AI hearing, law witnesses and horses. */
    'weapon:fired': { shooterId: number; weaponId: string; pos: Vec3; dir: Vec3; loudness_m: number };
    'weapon:dry_fire': { shooterId: number; weaponId: string };
    'weapon:reload': { shooterId: number; weaponId: string; phase: 'start' | 'round' | 'done' | 'cancel' };
    'weapon:equipped': { entityId: number; weaponId: string | null };
    /** A projectile struck the static world (not a figure). */
    'projectile:impact': { point: Vec3; normal: Vec3; material: string; energy_j: number; ricochet: boolean; shooterId?: number };
    /** A projectile passed close to a figure without hitting. */
    'projectile:near_miss': { entityId: number; point: Vec3; shooterId?: number };
    'gilded_hour:changed': { active: boolean };
  }
}
