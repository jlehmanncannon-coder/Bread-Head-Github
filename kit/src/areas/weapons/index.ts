import type { KitArea, KitEntry, KitModel } from '../../core';
import { WEAPONS, weaponById } from './data';
import type { WeaponOptions } from './look';
import { buildRevolver } from './revolver';
import { REVOLVERS } from './specs';

export function weaponEntryId(weaponId: string): string {
  return `weapon_${weaponId}`;
}

export function buildWeapon(weaponId: string, options: Partial<WeaponOptions> = {}, seed = 1): KitModel {
  const w = weaponById(weaponId);
  if (!w) throw new Error(`Unknown weapon id "${weaponId}"`);
  const r = REVOLVERS[w.id];
  if (r) return buildRevolver(w, r, options, seed);
  throw new Error(`No builder for ${w.id}`);
}

const weaponEntries: KitEntry<WeaponOptions>[] = WEAPONS.filter((w) => REVOLVERS[w.id]).map((w) => ({
  id: weaponEntryId(w.id),
  name: w.name,
  category: `weapon/${w.category}`,
  build: (options = {}, seed = 1) => buildWeapon(w.id, options, seed),
}));

export const entries: KitArea['entries'] = [...weaponEntries];
