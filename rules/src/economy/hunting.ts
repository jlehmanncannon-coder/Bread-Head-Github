/**
 * Hunting yields (systems.md 11.9): pelt quality and value. Nature owns species and spawns; this owns money.
 */
import { clamp } from '../core';
import type { EconomyJson } from './data';

export interface KillReport {
  /** The weapon's damage_class matches the species size (gunplay supplies). */
  damage_class_matches: boolean;
  vital_hit: boolean;
  hits: number;
  /** Trail Sense habit rank 1+: pelt floor 2 stars (15.1). */
  pelt_floor?: number;
}

/** Start at 2 stars; +1 matching damage class; +1 vital hit; -1 if more than 2 hits; clamp 1..3. */
export function peltQuality(h: EconomyJson['hunting'], k: KillReport): number {
  let q = h.quality_start;
  if (k.damage_class_matches) q += h.bonus_matching_damage_class;
  if (k.vital_hit) q += h.bonus_vital_hit;
  if (k.hits > h.penalty_over_hits) q -= 1;
  q = clamp(q, 1, 3);
  if (k.pelt_floor) q = Math.max(q, k.pelt_floor);
  return q;
}

/** Map a species size to its pelt item (11.1 rows). Nature can pass any species; size picks the row. */
export function peltIdFor(species: string, size?: 'small' | 'medium' | 'large', legendary = false): string {
  if (legendary) return 'pelt_legendary';
  const direct = `pelt_${species}`;
  if (['pelt_rabbit', 'pelt_deer', 'pelt_wolf', 'pelt_bear'].includes(direct)) return direct;
  return size === 'small' ? 'pelt_rabbit' : size === 'large' ? 'pelt_bear' : 'pelt_deer';
}
