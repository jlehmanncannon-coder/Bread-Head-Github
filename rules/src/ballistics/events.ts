/**
 * Events the ballistics area announces on the core EventBus. Each carries what the client needs for tracers,
 * impact effects by material, hit markers and sound. Payloads are fresh plain objects (safe to keep).
 */
import type { Vec3 } from '../core';
import type { ProjectileKind } from './data';
import type { ImpactFx } from './materials';

export interface ProjectileSpawnedEvent {
  id: number;
  shotId: number;
  /** 0..pelletCount-1 for shotgun pellets, 0 otherwise. */
  pelletIndex: number;
  pelletCount: number;
  ownerId: number;
  weaponId: string;
  ammoId: string;
  kind: ProjectileKind;
  pos: Vec3;
  vel: Vec3;
  speedMps: number;
  /** Draw the player's faint streak (J.4). */
  tracer: boolean;
  /** Bright trail that reveals the shooter (phosphorus). */
  tracerVisible: boolean;
  nonlethal: boolean;
  /** Launch elevation from sight zeroing, rad. */
  zeroElevationRad: number;
  timeS: number;
}

export type HitOutcome = 'stopped' | 'penetrated' | 'overpenetrated' | 'passed' | 'ricocheted' | 'bounced' | 'stuck' | 'shattered';

export interface ProjectileHitEvent {
  id: number;
  shotId: number;
  ownerId: number;
  weaponId: string;
  ammoId: string;
  kind: ProjectileKind;
  point: Vec3;
  normal: Vec3;
  /** Direction of travel at impact (unit). */
  dir: Vec3;
  material: string;
  fx: ImpactFx;
  colliderId: number;
  /** Figure, horse or animal id, -1 for world geometry. */
  targetId: number;
  zone: string | null;
  outcome: HitOutcome;
  speedMps: number;
  energyJ: number;
  /** Momentum at impact, N·s (stagger knockback, disarm impulse). */
  impulseNs: number;
  /** Path length travelled before this hit, m. */
  distanceM: number;
  /** Faster than sound at impact. */
  supersonic: boolean;
  // Damage inputs (satisfy damage's ProjectileHitInput).
  woundFactor: number;
  damageMult: number;
  pellet: boolean;
  ricocheted: boolean;
  nonlethal: boolean;
  nonlethalBeyondM?: number;
  bleedChanceAdd: number;
  staggerAdd: number;
  hatKnockMult: number;
  moraleHitAdd: number;
  /** B.6: damage dealt to a destructible cover block (C.1 formula, zone 1.0, no difficulty). */
  blockDamage: number;
  /** blockHp was given and blockDamage >= blockHp. */
  blockDestroyed: boolean;
  /** The load's parsed effects (shared, read-only): `entangle_s`, `drowsy_s`, `lure_radius_m`, ... for data-driven props. */
  effects: Readonly<Record<string, number>>;
  /** Ropes (C.6): 1 for a bullet, 1/3 for a pellet; a rope is cut when its total reaches 1. 0 otherwise. */
  ropeCutWeight: number;
  timeS: number;
}

export interface ProjectilePenetratedEvent {
  id: number;
  shotId: number;
  ownerId: number;
  entry: Vec3;
  exit: Vec3;
  material: string;
  fx: ImpactFx;
  thicknessM: number;
  targetId: number;
  zone: string | null;
  energyInJ: number;
  energyOutJ: number;
  /** Through-penetrations so far (max 3, flesh not counted). */
  surfaces: number;
  timeS: number;
}

export interface ProjectileRicochetedEvent {
  id: number;
  shotId: number;
  ownerId: number;
  point: Vec3;
  normal: Vec3;
  inDir: Vec3;
  outDir: Vec3;
  material: string;
  fx: ImpactFx;
  grazingDeg: number;
  speedInMps: number;
  speedOutMps: number;
  /** Stone or metal: spawn a spark (B.7). */
  spark: boolean;
  timeS: number;
}

export type ExpireReason = 'ttl' | 'slow' | 'low_energy' | 'below_terrain' | 'too_far' | 'stopped' | 'recycled' | 'exploded' | 'shattered' | 'netted';

export interface ProjectileExpiredEvent {
  id: number;
  shotId: number;
  ownerId: number;
  reason: ExpireReason;
  pos: Vec3;
  timeS: number;
}

export interface ProjectileNearMissEvent {
  id: number;
  ownerId: number;
  figureId: number;
  isPlayer: boolean;
  /** Closest approach to the figure's reference point, m. */
  distanceM: number;
  /** Closest point on the path. */
  point: Vec3;
  dir: Vec3;
  speedMps: number;
  /** Above the speed of sound: a crack, not a whoosh (J.2 layers 9, 12). */
  supersonic: boolean;
  weaponId: string;
  ammoId: string;
  timeS: number;
}

export interface ProjectileExplodedEvent {
  id: number;
  ownerId: number;
  weaponId: string;
  ammoId: string;
  pos: Vec3;
  radiusM: number;
  centreDamage: number;
  cause: 'fuse' | 'keg';
  timeS: number;
}

export interface ProjectileIgnitedEvent {
  id: number;
  ownerId: number;
  pos: Vec3;
  material: string;
  targetId: number;
  /** Fire area for firebombs, 0 for a point ignition. */
  radiusM: number;
  durationS: number;
  /** H.7 ignite strength (1.0 incendiary, 0.5 flare). */
  strength: number;
  cause: 'incendiary' | 'firebomb' | 'lantern' | 'oil_lamp';
  timeS: number;
}

export interface ProjectileNettedEvent {
  id: number;
  ownerId: number;
  pos: Vec3;
  targetId: number;
  radiusM: number;
  entangleS: number;
  timeS: number;
}

/** INTERFACES.md 2 / gunplay K.12 contract payloads. */
export interface GunplayNearMissEvent {
  projectile_id: number;
  shooter: number;
  target: number;
  pos: Vec3;
  closest_m: number;
}
export interface GunplayBlockDestroyedEvent {
  /** The block's collider id. */
  block_id: number;
  pos: Vec3;
  /** Shooter id. */
  by: number;
}

declare module '../core/events' {
  interface RuleEvents {
    'gunplay.near_miss': GunplayNearMissEvent;
    'gunplay.block_destroyed': GunplayBlockDestroyedEvent;
    projectile_spawned: ProjectileSpawnedEvent;
    projectile_hit: ProjectileHitEvent;
    projectile_penetrated: ProjectilePenetratedEvent;
    projectile_ricocheted: ProjectileRicochetedEvent;
    projectile_expired: ProjectileExpiredEvent;
    projectile_near_miss: ProjectileNearMissEvent;
    projectile_exploded: ProjectileExplodedEvent;
    projectile_ignited: ProjectileIgnitedEvent;
    projectile_netted: ProjectileNettedEvent;
  }
}

export {};
