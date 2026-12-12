/**
 * The gunplay data, read straight from data/weapons so the models follow the designer's numbers.
 * Only the fields the models need are typed here.
 */
import weaponsJson from '../../../../data/weapons/weapons.json';
import upgradesJson from '../../../../data/weapons/upgrades.json';
import ammoJson from '../../../../data/weapons/ammo.json';

export interface WeaponData {
  id: string;
  name: string;
  manufacturer_id?: string;
  category: string;
  action_type: string;
  handedness?: string;
  tags: string[];
  historical_basis?: string;
  blurb?: string;
  caliber_id?: string | null;
  weight_kg?: number;
  barrel_length_m: number;
  capacity?: number;
  reload_type?: string;
  upgrade_slots?: string[];
}

export interface UpgradeCompat {
  requires_any_tag?: string[];
  requires_all_tags?: string[];
  excludes_tags?: string[];
  categories?: string[];
  action_types?: string[];
}

export interface UpgradeData {
  id: string;
  slot: string;
  name: string;
  compat?: UpgradeCompat;
  legendary?: boolean;
}

export interface CaliberData {
  id: string;
  name: string;
  bullet_diameter_m: number;
  propellant?: string;
}

export interface AmmoData {
  id: string;
  caliber_id: string;
  variant?: string;
  name: string;
}

export const WEAPONS: WeaponData[] = ((weaponsJson as unknown as { weapons: WeaponData[] }).weapons ?? []).map((w) => ({
  ...w,
  tags: w.tags ?? [],
  barrel_length_m: w.barrel_length_m ?? 0,
}));

export const UPGRADES: UpgradeData[] = (upgradesJson as unknown as { upgrades: UpgradeData[] }).upgrades ?? [];
export const CALIBERS: CaliberData[] = (ammoJson as unknown as { calibers: CaliberData[] }).calibers ?? [];
export const AMMO: AmmoData[] = (ammoJson as unknown as { ammo: AmmoData[] }).ammo ?? [];

export function weaponById(id: string): WeaponData | undefined {
  return WEAPONS.find((w) => w.id === id);
}

export function upgradeById(id: string): UpgradeData | undefined {
  return UPGRADES.find((u) => u.id === id);
}

/** The same compatibility rule the game uses (design/gunplay.md L.4): tags, category, action type and slot. */
export function upgradeFits(u: UpgradeData, w: WeaponData): boolean {
  const c = u.compat ?? {};
  const tags = new Set(w.tags);
  if (w.upgrade_slots && !w.upgrade_slots.includes(u.slot)) return false;
  if (c.requires_any_tag?.length && !c.requires_any_tag.some((t) => tags.has(t))) return false;
  if (c.requires_all_tags?.length && !c.requires_all_tags.every((t) => tags.has(t))) return false;
  if (c.excludes_tags?.some((t) => tags.has(t))) return false;
  if (c.categories?.length && !c.categories.includes(w.category)) return false;
  if (c.action_types?.length && !c.action_types.includes(w.action_type)) return false;
  return true;
}

export function compatibleUpgrades(w: WeaponData): UpgradeData[] {
  return UPGRADES.filter((u) => upgradeFits(u, w));
}
