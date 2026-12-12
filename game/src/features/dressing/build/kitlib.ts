/**
 * Kit lookup. Loads the kit areas dressing places from (props, rural, vehicles, rail), each on its
 * own so one area mid-edit cannot take the others down, and finds models by id.
 *
 * Stand-ins: where a model the land needs does not exist in the kit yet (track pieces, water towers,
 * telegraph poles, tunnel portals...), dressing draws its own. `WANTED` lists the kit ids each
 * stand-in will give way to: once an id appears in the kit, `kitOr()` uses it instead. One line.
 */
import type * as THREE from 'three';

export interface KitModelLike {
  root: THREE.Object3D;
  colliders: { shape: 'box'; center: [number, number, number]; size: [number, number, number]; rotY?: number; tag?: string; material?: string }[];
  anchors: Record<string, THREE.Object3D>;
  parts: Record<string, THREE.Object3D>;
  meta: Record<string, unknown>;
}
export interface KitEntryLike { id: string; build(options?: Record<string, unknown>, seed?: number): KitModelLike }

/** Stand-in recipe -> kit ids that replace it as soon as they exist (first match wins). */
export const WANTED: Record<string, string[]> = {
  water_tower: ['rail_water_tower', 'prop_rail_water_tower'],
  tpole: ['rail_telegraph_pole', 'prop_telegraph_pole'],
  portal: ['rail_tunnel_portal'],
  buffer: ['rail_buffer_stop', 'rail_bumper'],
  switch_stand: ['rail_switch_stand', 'rail_turnout_stand'],
  crossbuck: ['rail_crossbuck', 'prop_rail_crossbuck'],
  whistle: ['rail_whistle_board', 'prop_whistle_board'],
  section_house: ['rail_section_house'],
  stock_tank: ['rural_stock_tank', 'prop_stock_tank'],
  haystack: ['rural_haystack', 'prop_haystack', 'prop_hay_stack'],
  stook: ['rural_stook', 'prop_hay_stook'],
  boot: ['prop_lost_boot', 'prop_boot'],
  skull: ['prop_cow_skull', 'prop_skull'],
  bones: ['prop_bones', 'prop_cattle_skeleton'],
  tailings: ['rural_tailings', 'rural_mine_tailings'],
  charcoal: ['rural_charcoal_pile', 'rural_charcoal_kiln'],
  fish_trap: ['rural_fish_trap', 'prop_fish_trap'],
};

const AREAS: Record<string, () => Promise<{ entries: KitEntryLike[] }>> = {
  props: () => import('@kit/areas/props') as unknown as Promise<{ entries: KitEntryLike[] }>,
  rural: () => import('@kit/areas/rural') as unknown as Promise<{ entries: KitEntryLike[] }>,
  vehicles: () => import('@kit/areas/vehicles') as unknown as Promise<{ entries: KitEntryLike[] }>,
  rail: () => import('@kit/areas/rail') as unknown as Promise<{ entries: KitEntryLike[] }>,
};

export class KitLib {
  readonly entries = new Map<string, KitEntryLike>();
  readonly failedAreas: string[] = [];
  readonly used = new Set<string>();
  readonly standins = new Set<string>();
  /** Builds that threw: id -> message. */
  readonly errors = new Map<string, string>();

  static async load(): Promise<KitLib> {
    const lib = new KitLib();
    for (const [name, load] of Object.entries(AREAS)) {
      try {
        const mod = await load();
        for (const e of mod.entries ?? []) if (e && typeof e.id === 'string') lib.entries.set(e.id, e);
      } catch (e) {
        lib.failedAreas.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
        console.warn(`[dressing] kit area ${name} failed to load; its pieces use stand-ins`, e);
      }
    }
    return lib;
  }

  has(id: string): boolean { return this.entries.has(id); }

  /** Build a kit model, or null if the id is missing or its build throws. */
  build(id: string, opts: Record<string, unknown> = {}, seed = 1): KitModelLike | null {
    const e = this.entries.get(id);
    if (!e) return null;
    try {
      const m = e.build(opts, seed);
      this.used.add(id);
      return m;
    } catch (err) {
      if (!this.errors.has(id)) this.errors.set(id, err instanceof Error ? err.message : String(err));
      return null;
    }
  }

  /** The kit replacement for a stand-in recipe, if one has landed. */
  replacement(recipe: string): string | null {
    for (const id of WANTED[recipe] ?? []) if (this.entries.has(id)) return id;
    return null;
  }
}
