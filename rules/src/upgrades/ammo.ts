/** Ammunition-type modifiers (H.7), read from ammo.json for shop cards and the preview. */
import type { Catalog } from '../weapons/types';
import { effectValue } from '../weapons/types';

export interface AmmoModifiers {
  ammoId: string;
  variant: string;
  velocity_mult: number;
  damage_mult: number;
  penetration_mult: number;
  spread_mult: number;
  smoke_mult: number;
  wear_mult: number;
  ricochet_mult: number;
  kick_mult: number;
  projectiles: number;
  nonlethal: boolean;
  effects: string[];
  price_c_per_round: number;
}

export function ammoModifiers(cat: Catalog, ammoId: string): AmmoModifiers | null {
  const a = cat.ammo[ammoId];
  if (!a) return null;
  const v = cat.variants[a.variant];
  const k = effectValue(a.effects, 'kick_mult') ?? (v ? effectValue(v.effects, 'kick_mult') : undefined);
  return {
    ammoId,
    variant: a.variant,
    velocity_mult: a.velocity_mult,
    damage_mult: a.damage_mult,
    penetration_mult: a.penetration_mult,
    spread_mult: a.spread_mult,
    smoke_mult: a.smoke_mult,
    wear_mult: a.wear_mult,
    ricochet_mult: a.ricochet_mult,
    kick_mult: typeof k === 'number' ? k : 1,
    projectiles: a.projectiles_per_shot,
    nonlethal: effectValue(a.effects, 'nonlethal') === true,
    effects: [...a.effects],
    price_c_per_round: a.rounds_per_box > 0 ? Math.round((a.price_usd_per_box * 100) / a.rounds_per_box) : 0,
  };
}

/** Ammo ids a weapon can load. */
export function ammoChoices(cat: Catalog, weaponId: string): string[] {
  return [...(cat.weapons[weaponId]?.compatible_ammo_ids ?? [])];
}
