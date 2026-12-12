/**
 * Tack stacking (design/horses.md §i.4, tack.json `stacking`): every `*_mult` multiplies across equipped items,
 * every `*_add*` sums, surface maps multiply per surface, missing = neutral. Loadout caps apply after stacking.
 * Broken tack (durability 0) works at half its effects: a mult m becomes 1 + (m - 1) / 2, an add halves.
 */
import type { TackData, TackItem } from './data';

export interface TackStack {
  /** Product of every `*_mult` key (caps applied to gallop, drain, turn, accel). */
  mult: Record<string, number>;
  /** Sum of every `*_add*` key (throw resist capped) and of plain numeric keys (inventory_slots, volume_l, ...). */
  add: Record<string, number>;
  surface_speed_mult: Record<string, number>;
  surface_grip_mult: Record<string, number>;
  /** Lowest `max_jump_height_m` of any item (a hard cap, e.g. the pack saddle), or null. */
  max_jump_height_cap_m: number | null;
  /** False when any item says `rider_allowed: false`. */
  rider_allowed: boolean;
  /** Item-level fields: long-gun slots and saddlebag mounts from the saddle plus bag adds. */
  weapon_slots_long: number;
  item_ids: string[];
}

export const tackMult = (s: TackStack, key: string): number => s.mult[key] ?? 1;
export const tackAdd = (s: TackStack, key: string): number => s.add[key] ?? 0;

export function stackTack(items: readonly (TackItem & { broken?: boolean })[], caps?: TackData['loadout_caps']): TackStack {
  const s: TackStack = { mult: {}, add: {}, surface_speed_mult: {}, surface_grip_mult: {}, max_jump_height_cap_m: null, rider_allowed: true, weapon_slots_long: 0, item_ids: [] };
  for (const it of items) {
    s.item_ids.push(it.id);
    const half = it.broken ? 0.5 : 1;
    if (typeof it.weapon_slots_long === 'number') s.weapon_slots_long += it.weapon_slots_long;
    for (const [k, v] of Object.entries(it.effects ?? {})) {
      if (k === 'surface_speed_mult' || k === 'surface_grip_mult') {
        const map = s[k];
        for (const [surf, m] of Object.entries(v as Record<string, number>)) map[surf] = (map[surf] ?? 1) * (1 + (m - 1) * half);
      } else if (k === 'max_jump_height_m' && typeof v === 'number') {
        s.max_jump_height_cap_m = s.max_jump_height_cap_m === null ? v : Math.min(s.max_jump_height_cap_m, v);
      } else if (k === 'rider_allowed') {
        if (v === false) s.rider_allowed = false;
      } else if (typeof v === 'number') {
        if (k.endsWith('_mult') || k.includes('_mult_')) s.mult[k] = (s.mult[k] ?? 1) * (1 + (v - 1) * half);
        else s.add[k] = (s.add[k] ?? 0) + v * half;
      }
    }
  }
  s.weapon_slots_long += s.add['weapon_slots_long_add'] ?? 0;
  if (caps) {
    if (s.mult['gallop_speed_mult'] !== undefined) s.mult['gallop_speed_mult'] = Math.min(s.mult['gallop_speed_mult'], caps.gallop_speed_mult_max);
    if (s.mult['stamina_drain_mult'] !== undefined) s.mult['stamina_drain_mult'] = Math.max(s.mult['stamina_drain_mult'], caps.stamina_drain_mult_min);
    if (s.mult['turn_rate_mult'] !== undefined) s.mult['turn_rate_mult'] = Math.min(s.mult['turn_rate_mult'], caps.turn_rate_mult_max);
    if (s.mult['accel_mult'] !== undefined) s.mult['accel_mult'] = Math.min(s.mult['accel_mult'], caps.accel_mult_max);
    if (s.add['rider_throw_resist_add'] !== undefined) s.add['rider_throw_resist_add'] = Math.min(s.add['rider_throw_resist_add'], caps.rider_throw_resist_add_max);
  }
  return s;
}

/** Every item in tack.json by id. */
export function tackById(tack: TackData): Record<string, TackItem> {
  const out: Record<string, TackItem> = {};
  for (const slot of ['saddles', 'stirrups', 'bridles', 'blankets', 'saddlebags', 'horseshoes'] as const) for (const it of tack[slot]) out[it.id] = it;
  return out;
}
