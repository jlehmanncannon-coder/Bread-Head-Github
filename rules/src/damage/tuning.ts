/**
 * Damage tunables (design/gunplay.md C.1–C.6 and L.1). Mirrors the doc's master table; change numbers there first.
 */
import type { ZoneClass } from './zones';

/** C.1: damage = K * sqrt(E) * wound * ammo.damage_mult * zone * armour * difficulty. */
export const DAMAGE_K = 2.25;
/** C.1: each shotgun pellet additionally x0.4. */
export const PELLET_DAMAGE_FACTOR = 0.4;
/** B.7: a ricocheted (deformed) slug does half damage. */
export const RICOCHET_DAMAGE_MULT = 0.5;

/** C.2 and C.4 zone multipliers (L.1 ZONE_MULT). Animal zones are by size class: see ANIMAL_ZONE_MULT. */
export const ZONE_MULT: Readonly<Record<ZoneClass, number>> = {
  hat: 0,
  head: 3.0,
  torso: 1.0,
  buckle: 0.5,
  arm: 0.55,
  hand: 0.3,
  leg: 0.6,
  held_weapon: 0,
  horse_head: 2.5,
  horse_neck: 1.5,
  horse_body: 1.0,
  horse_leg: 0.7,
  saddlebag: 0,
  tack: 0,
  animal_head: 3.0,
  animal_vitals: 2.0,
  animal_body: 1.0,
  animal_leg: 0.6,
};

export type AnimalSize = 'small' | 'medium' | 'large';

/** C.5: small game takes 1.0 anywhere; medium head 3.0; large head 1.2 (thick skull). */
export const ANIMAL_ZONE_MULT: Readonly<Record<AnimalSize, Record<'animal_head' | 'animal_vitals' | 'animal_body' | 'animal_leg', number>>> = {
  small: { animal_head: 1.0, animal_vitals: 1.0, animal_body: 1.0, animal_leg: 1.0 },
  medium: { animal_head: 3.0, animal_vitals: 2.0, animal_body: 1.0, animal_leg: 0.6 },
  large: { animal_head: 1.2, animal_vitals: 2.0, animal_body: 1.0, animal_leg: 0.6 },
};

/** C.5 ideal impact energy band for a clean pelt, J. */
export const PELT_ENERGY_BAND_J: Readonly<Record<AnimalSize, [number, number]>> = {
  small: [40, 300],
  medium: [300, 1500],
  large: [1500, 3500],
};
export const PELT_OVER_BAND_PENALTY_PER_50PCT = 0.15;
export const PELT_EXTRA_HIT_PENALTY = 0.2;
export const PELT_PELLET_PENALTY = 0.3;

/** C.1 health table (proposal; systems owns final values). */
/** BRIEF 10: base 150; the Hide habit raises the cap to 180 (DECISIONS D37). Systems owns the pool. */
export const PLAYER_HP = 150;
export const PLAYER_HP_CAP = 180;
export const NPC_HP = {
  thug: 90,
  outlaw: 100,
  plunkett_agent: 120,
  lawman: 130,
  bounty_hunter: 160,
  boss: 500,
} as const;
export const HORSE_HP = 250;
export const BOSS_PLATE_HP = 80;
/** C.1: the bounty hunter's leather coat. */
export const COAT_TORSO_ARMOUR_MULT = 0.9;
/** C.1: no single NPC body hit may deal more than this to the player. */
export const NPC_BODY_HIT_CAP_VS_PLAYER = 149;

/**
 * K.3 NPC damage to the player is per difficulty preset (Greenhorn, Hand, Old Hand, Purist; ids owned by systems).
 * Never hard-code preset names: read the scale from data with `npcDamageScale` (hitroll.ts).
 */

/** C.3 limb effects and states. */
export const FLINCH_S = 0.5;
export const FLINCH_AIM_ERROR_DEG = 3;
export const FLINCH_SHOT_DELAY_S = 0.3;
export const STAGGER_MIN_DAMAGE = 25;
export const STAGGER_BASE_S = 0.15;
export const STAGGER_PER_DAMAGE_S = 0.01;
export const STAGGER_CAP_S = 0.8;
export const KNOCKBACK_M_PER_NS = 0.002;
export const ARM_WING_MIN_DAMAGE = 20;
export const ARM_WING_S = 4;
export const ARM_WING_SPREAD_MULT = 2;
export const ARM_DROP_MIN_DAMAGE = 30;
export const ARM_DROP_CHANCE = 0.35;
export const LIMP_MIN_DAMAGE = 15;
export const LIMP_S = 8;
export const LIMP_SPEED_MULT = 0.6;
export const KNEEL_S = 3;
export const BLEED_HP_PER_S = 2;
export const BLEED_S = 10;
export const BLEED_MAX_STACKS = 3;
export const DOWNED_OVERFLOW_MAX = 25;
export const DOWNED_S = 8;
export const DOWNED_SURRENDER_CHANCE = 0.4;
export const NONLETHAL_KNOCKDOWN_HP = 25;
export const NONLETHAL_KNOCKDOWN_S = 6;
/** C.6 */
export const HAT_STOP_S = 1.2;
export const TROUSERS_STUN_S = 2.5;
export const CHANDELIER_DAMAGE = 80;
export const CHANDELIER_STUN_S = 2;
export const CHANDELIER_RADIUS_M = 1.5;
export const SELF_BLAST_FRACTION = 0.6;
/** D.13 */
export const MELEE_BLOCK_MULT = 0.3;
export const QUICK_MELEE_DAMAGE = 25;
/** C.4 horse effects. */
export const HORSE_BUCK_MIN_DAMAGE = 60;
export const HORSE_BUCK_THROW_CHANCE = 0.5;
export const HORSE_FALL_LEG_DAMAGE = 40;
export const HORSE_REIN_PANIC_S = 3;

/** C.3 morale table and thresholds (AI uses them in K.6). */
export const MORALE = {
  start: 100,
  hit: -10,
  hatOff: -15,
  disarmed: -25,
  trousers: -20,
  allyDowned: -20,
  leaderDowned: -40,
  grandFinale: -30,
  nonlethalHit: -20,
  bleedStack: -10,
  recoveryPerS: 2,
  fallBackBelow: 40,
  surrenderBelow: 15,
} as const;

/** B.6 explosive sources. */
export const BLAST_STICK_DAMAGE = 220;
export const BLAST_STICK_RADIUS_M = 4.5;
export const POWDER_KEG_DAMAGE = 150;
export const POWDER_KEG_RADIUS_M = 4;
