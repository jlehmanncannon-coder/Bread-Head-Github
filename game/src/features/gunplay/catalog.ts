/**
 * The arsenal data (data/weapons/*.json), parsed once and indexed for the two rules areas that read it:
 * weapons (handling) and ballistics (projectile loads). The client never reads a number out of these
 * files itself except names and categories for menus.
 */
import weaponsJson from '../../../../data/weapons/weapons.json';
import ammoJson from '../../../../data/weapons/ammo.json';
import { buildCatalog, type Catalog, type WeaponsJson, type AmmoJson } from '@rules/weapons';
import { buildArsenal, resolveLoadById, type Arsenal, type ProjectileLoad, type WeaponsFile, type AmmoFile } from '@rules/ballistics';

export interface WeaponListing {
  id: string;
  name: string;
  category: string;
  actionType: string;
  slot: string;
  handedness: string;
  /** Has a ballistic projectile (guns, bows, thrown); melee and the lasso do not. */
  shoots: boolean;
}

export class Arsenals {
  readonly catalog: Catalog;
  readonly arsenal: Arsenal;
  readonly list: WeaponListing[];
  /** weapon -> ammo -> load (primary); nested maps so a lookup never builds a key string. */
  private loads = new Map<string, Map<string, ProjectileLoad | null>>();
  private loads2 = new Map<string, Map<string, ProjectileLoad | null>>();

  constructor() {
    this.catalog = buildCatalog(weaponsJson as unknown as WeaponsJson, ammoJson as unknown as AmmoJson);
    this.arsenal = buildArsenal(weaponsJson as unknown as WeaponsFile, ammoJson as unknown as AmmoFile);
    this.list = (weaponsJson as unknown as { weapons: { id: string; name: string; category: string; action_type: string; slot: string; handedness: string; ballistics: unknown }[] }).weapons
      .map((w) => ({ id: w.id, name: w.name, category: w.category, actionType: w.action_type, slot: w.slot, handedness: w.handedness, shoots: !!w.ballistics }));
  }

  /** Projectile load for a (weapon, ammo) pair, cached; null when the pair has no projectile. */
  load(weaponId: string, ammoId: string, secondary = false): ProjectileLoad | null {
    const top = secondary ? this.loads2 : this.loads;
    let byAmmo = top.get(weaponId);
    if (!byAmmo) top.set(weaponId, (byAmmo = new Map()));
    let l = byAmmo.get(ammoId);
    if (l === undefined) {
      try { l = resolveLoadById(this.arsenal, weaponId, ammoId, secondary); } catch { l = null; }
      byAmmo.set(ammoId, l);
    }
    return l;
  }

  name(id: string): string { return this.catalog.weapons[id]?.name ?? id; }
}
