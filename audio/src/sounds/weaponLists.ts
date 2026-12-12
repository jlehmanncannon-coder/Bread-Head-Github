import { WEAPONS } from './weaponProfile';

/** Every weapon in data/weapons/weapons.json gets a weapon_fire variant (all 45). */
export const FIREARM_IDS: string[] = WEAPONS.map((w) => w.id);

/** Grouping for the demo soundboard. */
export function weaponsByCategory(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const w of WEAPONS) (out[w.category] ??= []).push(w.id);
  return out;
}
