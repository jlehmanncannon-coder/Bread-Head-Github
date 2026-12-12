/**
 * Events the damage area announces on the core EventBus.
 */
import type { Vec3 } from '../core';
import type { ZoneClass } from './zones';

export type DamageSource = 'projectile' | 'melee' | 'blast' | 'crush' | 'bleed';

export interface DamageDealtEvent {
  targetId: number;
  /** Shooter or attacker id, -1 if none (bleed, environment). */
  sourceId: number;
  source: DamageSource;
  zone: string | null;
  zoneClass: ZoneClass | null;
  /** Damage after zone, armour, difficulty and caps (before the nonlethal floor). */
  damage: number;
  hpBefore: number;
  hpAfter: number;
  killed: boolean;
  downed: boolean;
  headshot: boolean;
  nonlethal: boolean;
  /** Absorbed by an armour plate (C.1 boss plates). */
  absorbed: boolean;
  energyJ: number;
  ammoId: string | null;
  weaponId: string | null;
  point: Vec3 | null;
  /** Hit marker hint (J.1): 'body' | 'head' | 'kill'. */
  marker: 'body' | 'head' | 'kill' | 'none';
}

export type ZoneEffectKind =
  | 'flinch'
  | 'stagger'
  | 'arm_wing'
  | 'weapon_dropped'
  | 'disarm'
  | 'limp'
  | 'kneel'
  | 'bleed'
  | 'downed'
  | 'killed'
  | 'knockdown'
  | 'knockout'
  | 'hat_off'
  | 'trousers_down'
  | 'plate_broken'
  | 'surrender'
  | 'buck'
  | 'rider_thrown'
  | 'horse_fall'
  | 'saddlebag_cut'
  | 'reins_cut';

export interface ZoneEffectEvent {
  targetId: number;
  sourceId: number;
  effect: ZoneEffectKind;
  zone: string | null;
  /** How long the effect lasts, s (0 for instantaneous). */
  durationS: number;
  /** Morale change caused by this effect (already applied). */
  moraleDelta: number;
  /** Effect-specific number: knockback metres for stagger, bleed stacks, spread multiplier, etc. */
  value: number;
  point: Vec3 | null;
  /** Direction of the hit (for the hat/weapon impulse along the bullet, C.6). */
  dir: Vec3 | null;
}

/** INTERFACES.md 2 / gunplay K.12: the contract event for any damaging (or zero-damage zone) hit. */
export interface GunplayHitEvent {
  target: number;
  zone: string | null;
  damage: number;
  nonlethal: boolean;
  shooter: number;
  weapon_id: string | null;
}

/** INTERFACES.md 2 / gunplay K.12: style events (Nerve gains, Feats, AI morale). */
export type TrickKind = 'hat' | 'disarm' | 'buckle' | 'rope' | 'ricochet' | 'cigar';
export interface GunplayTrickEvent {
  kind: TrickKind;
  target: number;
  /** Who did it (extra field beyond the contract). */
  by: number;
}

declare module '../core/events' {
  interface RuleEvents {
    'gunplay.hit': GunplayHitEvent;
    'gunplay.trick': GunplayTrickEvent;
    /** A figure, horse or animal took damage (or a hit that dealt 0, such as a hat). */
    damage_dealt: DamageDealtEvent;
    /** A limb effect, state change or comedy hook triggered (C.3, C.4, C.6). */
    zone_effect: ZoneEffectEvent;
  }
}

export {};
