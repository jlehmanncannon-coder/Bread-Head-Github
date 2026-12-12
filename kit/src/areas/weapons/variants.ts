import type { KitVariant } from '../../core';
import { compatibleUpgrades } from './data';
import type { WeaponData } from './data';
import { UPGRADE_VISUALS } from './look';
import type { WeaponOptions } from './look';

/**
 * Gallery variants for a weapon: every visible upgrade that fits it (from upgrades.json, by the same
 * compatibility rule as the game), plus extra finishes, woods, a neglected condition and action poses.
 */
export function weaponVariants(w: WeaponData): KitVariant<WeaponOptions>[] {
  const out: KitVariant<WeaponOptions>[] = [];
  const firearm = !['bow', 'thrown', 'melee', 'lasso'].includes(w.action_type);
  for (const u of compatibleUpgrades(w)) {
    if (!UPGRADE_VISUALS[u.id]) continue;
    out.push({ id: u.id, name: u.name, options: { upgrades: [u.id] } });
  }
  const has = (id: string) => out.some((v) => v.id === id);
  if (firearm && w.action_type !== 'crank_gun') {
    for (const f of ['brass', 'blackened', 'rusty'] as const) out.push({ id: `finish_${f}`, name: `Finish: ${f}`, options: { finish: f } });
    if (!has('finish_gold_wash')) out.push({ id: 'finish_gold', name: 'Finish: gold', options: { finish: 'gold' } });
    if (!has('finish_nickel')) out.push({ id: 'finish_nickel_plate', name: 'Finish: nickel', options: { finish: 'nickel' } });
  }
  if (w.tags.includes('has_stock') || w.action_type === 'bow') {
    for (const wd of ['cherry', 'maple', 'dark_walnut'] as const) out.push({ id: `wood_${wd}`, name: `Wood: ${wd.replace('_', ' ')}`, options: { wood: wd } });
  }
  if (w.tags.includes('revolver') || w.tags.includes('semi_auto') || w.tags.includes('derringer')) {
    out.push({ id: 'grip_wrapped', name: 'Grip: rawhide wrapped', options: { wrap: 'rawhide' } });
  }
  if (firearm && w.handedness === 'two_handed' && w.action_type !== 'crank_gun') out.push({ id: 'sling', name: 'With sling', options: { sling: true } });
  out.push({ id: 'neglected', name: 'Neglected (condition 0.15)', options: { condition: 0.15 } });
  if (w.action_type !== 'thrown' && w.action_type !== 'melee') {
    for (const p of ['cocked', 'open', 'loading'] as const) out.push({ id: `pose_${p}`, name: `Pose: ${p}`, options: { pose: p } });
  }
  return out;
}
