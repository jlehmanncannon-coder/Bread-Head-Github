/**
 * The C.1 damage formula and its zone/armour factors. Pure functions, no state.
 */
import { ANIMAL_ZONE_MULT, DAMAGE_K, PELLET_DAMAGE_FACTOR, RICOCHET_DAMAGE_MULT, ZONE_MULT, type AnimalSize } from './tuning';
import type { ZoneInfo } from './zones';

/** What the damage model needs to know about one projectile impact. The ballistics `projectile_hit` event satisfies it. */
export interface ImpactDamageInput {
  /** Kinetic energy at impact on this target, J. */
  energyJ: number;
  /** C.1 wound factor of the weapon (bullets 1.0, arrows 4.0–4.2, throwing knife 4.5, hatchet 3.5). */
  woundFactor: number;
  /** ammo.damage_mult. */
  damageMult: number;
  /** Shotgun pellet: x0.4 (C.1). */
  pellet: boolean;
  /** Has ricocheted: x0.5 (B.7). */
  ricocheted: boolean;
}

/**
 * Base damage before zone, armour and difficulty: K * sqrt(E) * wound * ammo.damage_mult (* 0.4 pellet) (* 0.5 ricochet).
 * This is also what a destructible cover block takes (B.6: "C.1 formula, zone 1.0, no difficulty scale").
 */
export function baseImpactDamage(hit: ImpactDamageInput): number {
  if (!(hit.energyJ > 0)) return 0;
  let d = DAMAGE_K * Math.sqrt(hit.energyJ) * hit.woundFactor * hit.damageMult;
  if (hit.pellet) d *= PELLET_DAMAGE_FACTOR;
  if (hit.ricocheted) d *= RICOCHET_DAMAGE_MULT;
  return d;
}

/** Zone multiplier for a zone on a figure; animals use their size class (C.5). */
export function zoneMultiplier(zone: ZoneInfo, animalSize: AnimalSize | null = null): number {
  if (zone.rig === 'animal') {
    const size = animalSize ?? 'medium';
    return ANIMAL_ZONE_MULT[size][zone.cls as 'animal_head' | 'animal_vitals' | 'animal_body' | 'animal_leg'];
  }
  return ZONE_MULT[zone.cls];
}

/** Full C.1 formula. */
export function impactDamage(hit: ImpactDamageInput, zoneMult: number, armourMult = 1, difficultyMult = 1): number {
  return baseImpactDamage(hit) * zoneMult * armourMult * difficultyMult;
}

/** Linear blast falloff (B.6 keg, D.12 blasting stick): centre damage at 0 m, 0 at the radius. */
export function blastDamageAt(centreDamage: number, radiusM: number, distanceM: number): number {
  if (radiusM <= 0 || distanceM >= radiusM) return 0;
  return centreDamage * (1 - Math.max(0, distanceM) / radiusM);
}
