import type { WeaponData } from './data';

/** Moving parts every weapon of an action type must have (the tests hold the models to this). */
export const REQUIRED_PARTS: Record<string, string[]> = {
  single_action_revolver: ['trigger', 'hammer', 'cylinder'],
  double_action_revolver: ['trigger', 'hammer', 'cylinder'],
  semi_auto_pistol: ['trigger', 'slide'],
  break_action_pistol: ['trigger', 'hammer', 'barrel_group'],
  lever: ['trigger', 'hammer', 'lever'],
  pump: ['trigger', 'pump', 'bolt'],
  bolt: ['trigger', 'bolt'],
  single_shot_block: ['trigger', 'hammer', 'breech_block'],
  muzzleloader: ['trigger', 'hammer', 'ramrod'],
  break_action: ['trigger', 'barrel_group'],
  bow: ['limb_top', 'limb_bottom', 'string'],
  crank_gun: ['crank', 'barrel_cluster', 'hopper', 'yoke'],
  lasso: ['loop'],
  thrown: [],
  melee: [],
};

/** Required parts for one weapon: its action type plus what its tags and reload type imply. */
export function requiredPartsFor(w: WeaponData): string[] {
  const out = new Set(REQUIRED_PARTS[w.action_type] ?? []);
  const t = new Set(w.tags);
  const revolver = t.has('revolver');
  if (t.has('gate_loaded') || w.reload_type === 'tube_gate' && !t.has('smoothbore') && w.action_type === 'lever' || w.reload_type === 'side_gate_single') out.add('loading_gate');
  if (revolver && t.has('gate_loaded') && !t.has('no_barrel_mods')) out.add('ejector_rod');
  if (revolver && t.has('eject_all')) out.add(w.action_type === 'double_action_revolver' ? 'crane' : 'barrel_group');
  if (t.has('detachable_magazine')) out.add('magazine');
  if (t.has('manual_hammer')) out.add('hammer');
  if (t.has('butt_tube')) out.add('magazine');
  if (w.reload_type === 'tube_front') out.add('magazine_sleeve');
  if (w.action_type === 'lever' && t.has('smoothbore')) out.add('breech_block');
  if (w.action_type === 'lever' && !t.has('smoothbore') && !t.has('butt_tube')) out.add('bolt');
  return [...out];
}

/** Triangle budgets. */
export const BUDGETS = { weapon: 600, weapon_large: 900, gear: 150 } as const;

/**
 * Known exceptions, with the reason. Everything else must fit its budget.
 * Ids are entry ids; a ':variant' suffix limits the exception to one variant.
 */
export const BUDGET_EXCEPTIONS: Record<string, { limit: number; why: string }> = {
  weapon_ht_presentation_arbiter: {
    limit: 820,
    why: 'the gilded presentation piece: full-coverage engraving on both sides, an H.T. monogram in raised letters, gold medallions and rubies on the ivory, and a silk tassel. Embarrassment costs triangles.',
  },
};

export function budgetFor(entryId: string, weaponId: string | null, options: { sights?: string; engraving?: string } = {}): number {
  const exc = BUDGET_EXCEPTIONS[entryId];
  // engraved lettering (the Nickname engraving) is real geometry: allow it on top of the gun's budget
  const lettering = options.engraving === 'nickname' ? NICKNAME_ALLOWANCE : 0;
  if (exc) return exc.limit + lettering;
  if (weaponId === null) return BUDGETS.gear;
  if (weaponId === 'crankworth_battery_gun') return BUDGETS.weapon_large + lettering;
  if (options.sights === 'scope_short' || options.sights === 'scope_long') return BUDGETS.weapon_large + lettering;
  return BUDGETS.weapon + lettering;
}

/** Extra triangles allowed for the Nickname engraving's raised letters (about 70 for "CASH"). */
export const NICKNAME_ALLOWANCE = 90;
