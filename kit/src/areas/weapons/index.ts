import type { KitArea, KitEntry, KitModel } from '../../core';
import { WEAPONS } from './data';
import type { WeaponOptions } from './look';
import { buildWeaponModel } from './weapons';
import { weaponVariants } from './variants';
import { gearEntries } from './gear';
import { demoEntries } from './demo';

export { applyPartMotion, poseWeapon, poseBow } from './rig';
export type { PartMotion } from './rig';
export type { WeaponOptions } from './look';
export { UPGRADE_VISUALS } from './look';
export { REQUIRED_PARTS, requiredPartsFor, BUDGETS, BUDGET_EXCEPTIONS, budgetFor } from './rules';

/** Kit entry id for a weapon id from data/weapons/weapons.json. */
export function weaponEntryId(weaponId: string): string {
  return `weapon_${weaponId}`;
}

/** Build a weapon by its data id. Options: finish, grip, sights, upgrades (upgrades.json ids), condition, pose... */
export function buildWeapon(weaponId: string, options: Partial<WeaponOptions> = {}, seed = 1): KitModel {
  return buildWeaponModel(weaponId, options, seed);
}

const weaponEntries: KitEntry<WeaponOptions>[] = WEAPONS.map((w) => ({
  id: weaponEntryId(w.id),
  name: w.name,
  category: `weapon/${w.category}`,
  tags: [w.action_type, ...w.tags],
  variants: weaponVariants(w),
  build: (options = {}, seed = 1) => buildWeaponModel(w.id, options, seed),
}));

export const entries: KitArea['entries'] = [...weaponEntries, ...gearEntries, ...demoEntries];
export { familyOfCaliber } from './gear';
