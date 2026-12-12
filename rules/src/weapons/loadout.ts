/**
 * Loadout (design/gunplay.md I.1 to I.3): where each gun is carried, Draw Points quick-select, reserve
 * ammunition per calibre with caps, throwables pouch, horse scabbards and saddlebags. Plain data.
 */
import type { AmmoSupply } from './ports';
import type { Catalog, CarrySlot } from './types';
import type { WeaponState } from './state';
import { roundsInGun } from './state';

export type HolsterSlot = 'right_hip' | 'left_hip' | 'sleeve' | 'back_a' | 'back_b' | 'belt_melee' | 'belt_lasso' | 'throwables' | 'scabbard_a' | 'scabbard_b';

/** Draw order shown by the Glance silhouette and used for "first available" picks. */
export const SLOT_ORDER: HolsterSlot[] = ['right_hip', 'left_hip', 'sleeve', 'back_a', 'back_b', 'throwables', 'belt_melee', 'belt_lasso', 'scabbard_a', 'scabbard_b'];
/** Slots on the hero's body (scabbards are on the horse). */
export const BODY_SLOTS: HolsterSlot[] = ['right_hip', 'left_hip', 'sleeve', 'back_a', 'back_b', 'throwables', 'belt_melee', 'belt_lasso'];

export type CaliberClass = 'pistol' | 'rifle' | 'shotgun' | 'arrow' | 'long_rifle' | 'thrown' | 'special';

/** I.3 reserve caps on the person (proposed). Specials: one box. Thrown: per type (I.1). */
export const RESERVE_CAPS: Record<Exclude<CaliberClass, 'special' | 'thrown'>, number> = { pistol: 72, rifle: 60, shotgun: 30, arrow: 24, long_rifle: 30 };
export const THROWN_CAPS: Record<string, number> = { thrown_throwing_knife: 6, thrown_trade_hatchet: 2, thrown_blasting_stick: 3, thrown_moonshine_firebomb: 2 };
export const SADDLE_MULT = 3;
export const SADDLE_TOPUP_S = 1;
export const SCABBARD_SWAP_S = 1;
export const SCABBARD_HOLD_S = 0.5;
export const MOUNTED_LONG_DRAW_S = 0.6;
export const THROWABLE_TYPES_MAX = 3;

export interface Loadout {
  v: 1;
  /** Weapon instances by slot. */
  slots: Partial<Record<HolsterSlot, WeaponState>>;
  /** Thrown weapon def ids in the pouch (up to 3 types) and which is selected. */
  throwables: string[];
  throwableSel: number;
  /** Reserve on the person, by ammo id (thrown items are counted by their ammo id too). */
  ammo: Record<string, number>;
  /** Saddlebags, by ammo id. */
  saddle: Record<string, number>;
}

export function createLoadout(): Loadout {
  return { v: 1, slots: {}, throwables: [], throwableSel: 0, ammo: {}, saddle: {} };
}

/** Effective carry slot after upgrades (sawn-off and saddle-cut move to the sidearm slot). */
export function carrySlotOf(cat: Catalog, w: WeaponState): CarrySlot {
  return w.mods.slot_override ?? cat.weapons[w.defId]!.slot;
}

export function slotAccepts(cat: Catalog, slot: HolsterSlot, w: WeaponState): boolean {
  const def = cat.weapons[w.defId];
  if (!def) return false;
  const cs = carrySlotOf(cat, w);
  switch (slot) {
    case 'right_hip':
    case 'left_hip':
      return cs === 'sidearm';
    case 'sleeve':
      return def.tags.includes('derringer');
    case 'back_a':
    case 'back_b':
    case 'scabbard_a':
    case 'scabbard_b':
      return cs === 'long';
    case 'belt_melee':
      return cs === 'melee';
    case 'belt_lasso':
      return cs === 'tool';
    case 'throwables':
      return cs === 'thrown';
  }
}

/** Put a weapon in a slot. Returns the weapon it displaced (or null). Throws if the slot cannot hold it. */
export function equip(cat: Catalog, lo: Loadout, slot: HolsterSlot, w: WeaponState): WeaponState | null {
  if (!slotAccepts(cat, slot, w)) throw new Error(`${w.defId} does not fit ${slot}`);
  const prev = lo.slots[slot] ?? null;
  lo.slots[slot] = w;
  if (slot === 'throwables' && !lo.throwables.includes(w.defId)) {
    if (lo.throwables.length >= THROWABLE_TYPES_MAX) lo.throwables.shift();
    lo.throwables.push(w.defId);
    lo.throwableSel = lo.throwables.indexOf(w.defId);
  }
  return prev;
}

// ---------------------------------------------------------------- calibres and caps

export function caliberClass(cat: Catalog, caliberId: string): CaliberClass {
  if (caliberId === 'arrow') return 'arrow';
  if (caliberId === 'thrown') return 'thrown';
  const users = Object.values(cat.weapons).filter((w) => w.caliber_id === caliberId);
  if (/^g\d/.test(caliberId) || users.some((w) => w.category === 'shotgun')) return 'shotgun';
  if (users.length && users.every((w) => w.category === 'special' && w.action_type !== 'crank_gun' && w.action_type !== 'single_action_revolver')) return 'special';
  if (users.some((w) => w.category === 'sidearm' || w.action_type === 'single_action_revolver')) return 'pistol';
  if (users.some((w) => w.category === 'repeater' || w.category === 'rifle' || w.action_type === 'crank_gun')) return 'rifle';
  if (users.some((w) => w.category === 'long_rifle')) return 'long_rifle';
  return 'special';
}

/** Cap on the person for a calibre (shared by every ammo id of that calibre). */
export function caliberCap(cat: Catalog, caliberId: string, ammoId?: string): number {
  const cls = caliberClass(cat, caliberId);
  if (cls === 'thrown') return ammoId ? THROWN_CAPS[ammoId] ?? 2 : 0;
  if (cls === 'special') {
    const box = Object.values(cat.ammo).find((a) => a.caliber_id === caliberId);
    return box ? box.rounds_per_box : 10;
  }
  return RESERVE_CAPS[cls];
}

/** Rounds carried per calibre (all variants summed). */
export function ammoByCaliber(cat: Catalog, lo: Loadout, where: 'person' | 'saddle' = 'person'): Record<string, number> {
  const out: Record<string, number> = {};
  const src = where === 'person' ? lo.ammo : lo.saddle;
  for (const [id, n] of Object.entries(src)) {
    const a = cat.ammo[id];
    if (!a || n <= 0) continue;
    const key = a.caliber_id === 'thrown' ? id : a.caliber_id;
    out[key] = (out[key] ?? 0) + n;
  }
  return out;
}

function capFor(cat: Catalog, ammoId: string, where: 'person' | 'saddle'): number {
  const a = cat.ammo[ammoId];
  if (!a) return 0;
  return caliberCap(cat, a.caliber_id, ammoId) * (where === 'saddle' ? SADDLE_MULT : 1);
}

function usedFor(cat: Catalog, lo: Loadout, ammoId: string, where: 'person' | 'saddle'): number {
  const a = cat.ammo[ammoId];
  if (!a) return 0;
  const src = where === 'person' ? lo.ammo : lo.saddle;
  if (a.caliber_id === 'thrown') return src[ammoId] ?? 0;
  let n = 0;
  for (const [id, c] of Object.entries(src)) if (cat.ammo[id]?.caliber_id === a.caliber_id) n += c;
  return n;
}

/** Add rounds (pickup, purchase). Returns how many did not fit. */
export function addAmmo(cat: Catalog, lo: Loadout, ammoId: string, n: number, where: 'person' | 'saddle' = 'person'): number {
  const room = Math.max(0, capFor(cat, ammoId, where) - usedFor(cat, lo, ammoId, where));
  const put = Math.min(room, Math.max(0, Math.floor(n)));
  const src = where === 'person' ? lo.ammo : lo.saddle;
  src[ammoId] = (src[ammoId] ?? 0) + put;
  return n - put;
}

/** The loadout's person reserve as the AmmoSupply port. */
export function loadoutSupply(lo: Loadout): AmmoSupply {
  return {
    count: (id) => lo.ammo[id] ?? 0,
    take: (id, n) => {
      const have = lo.ammo[id] ?? 0;
      const t = Math.max(0, Math.min(have, Math.floor(n)));
      lo.ammo[id] = have - t;
      return t;
    },
    give: (id, n) => {
      lo.ammo[id] = (lo.ammo[id] ?? 0) + n;
    },
  };
}

/**
 * Saddlebags top up the belt when the hero mounts or touches the horse (1 s). Returns rounds moved per ammo id
 * and the action time.
 */
export function saddleTopUp(cat: Catalog, lo: Loadout): { moved: Record<string, number>; duration_s: number } {
  const moved: Record<string, number> = {};
  for (const id of Object.keys(lo.saddle).sort()) {
    const have = lo.saddle[id] ?? 0;
    if (have <= 0) continue;
    const left = addAmmo(cat, lo, id, have, 'person');
    const m = have - left;
    if (m > 0) {
      lo.saddle[id] = left;
      moved[id] = m;
    }
  }
  return { moved, duration_s: Object.keys(moved).length ? SADDLE_TOPUP_S : 0 };
}

/** Stow rounds from the person into the saddlebags. Returns rounds that did not fit. */
export function stowToSaddle(cat: Catalog, lo: Loadout, ammoId: string, n: number): number {
  const have = lo.ammo[ammoId] ?? 0;
  const want = Math.min(have, n);
  const left = addAmmo(cat, lo, ammoId, want, 'saddle');
  lo.ammo[ammoId] = have - (want - left);
  return left;
}

/** Exchange a slung long gun with a scabbard gun (within 3 m, hold 0.5 s, then a 1.0 s action). */
export function swapWithScabbard(lo: Loadout, back: 'back_a' | 'back_b', scabbard: 'scabbard_a' | 'scabbard_b'): { duration_s: number } {
  const a = lo.slots[back];
  const b = lo.slots[scabbard];
  if (b) lo.slots[back] = b;
  else delete lo.slots[back];
  if (a) lo.slots[scabbard] = a;
  else delete lo.slots[scabbard];
  return { duration_s: SCABBARD_SWAP_S };
}

// ---------------------------------------------------------------- Draw Points (I.2)

export type DrawPoint =
  | 'right_hip'
  | 'left_hip'
  | 'sidearm_toggle'
  | 'back_a'
  | 'back_b'
  | 'long_toggle'
  | 'throwables'
  | 'melee'
  | 'lasso'
  | 'sleeve'
  | 'last'
  | 'holster'
  | 'dual';

/**
 * Which slot a Draw Point selects, given what is drawn now and the last weapon. Toggles alternate between
 * the two hips / the two back slings; a second tap on throwables cycles the type (mutates throwableSel).
 * Returns 'holster', 'dual' or a slot; null if there is nothing to draw.
 */
export function resolveDrawPoint(cat: Catalog, lo: Loadout, dp: DrawPoint, current: HolsterSlot | null, last: HolsterSlot | null, mounted = false): HolsterSlot | 'holster' | 'dual' | null {
  const has = (s: HolsterSlot) => !!lo.slots[s] && (!mounted || cat.weapons[lo.slots[s]!.defId]!.mounted.allowed);
  const back = (s: 'back_a' | 'back_b'): HolsterSlot | null => (has(s) ? s : mounted && has(s === 'back_a' ? 'scabbard_a' : 'scabbard_b') ? (s === 'back_a' ? 'scabbard_a' : 'scabbard_b') : null);
  switch (dp) {
    case 'holster':
      return 'holster';
    case 'dual':
      return has('right_hip') && has('left_hip') ? 'dual' : null;
    case 'last':
      return last && has(last) ? last : null;
    case 'right_hip':
    case 'left_hip':
    case 'sleeve':
      return has(dp) ? dp : null;
    case 'sidearm_toggle':
      if (current === 'right_hip' && has('left_hip')) return 'left_hip';
      if (current === 'left_hip' && has('right_hip')) return 'right_hip';
      return has('right_hip') ? 'right_hip' : has('left_hip') ? 'left_hip' : has('sleeve') ? 'sleeve' : null;
    case 'back_a':
    case 'back_b':
      return back(dp);
    case 'long_toggle': {
      const a = back('back_a');
      const b = back('back_b');
      if (current && current === a && b) return b;
      if (current && current === b && a) return a;
      return a ?? b;
    }
    case 'throwables':
      if (current === 'throwables' && lo.throwables.length > 1) {
        lo.throwableSel = (lo.throwableSel + 1) % lo.throwables.length;
        const id = lo.throwables[lo.throwableSel]!;
        const w = lo.slots.throwables;
        if (w && w.defId !== id) {
          // swap the in-hand item type: the unthrown item returns to the pouch
          for (const c of w.chambers) if (c.r === 'L' && c.a) lo.ammo[c.a] = (lo.ammo[c.a] ?? 0) + 1;
          w.defId = id;
          const def = cat.weapons[id]!;
          w.ammoId = def.default_ammo_id;
          const have = w.ammoId ? lo.ammo[w.ammoId] ?? 0 : 0;
          if (have > 0 && w.ammoId) {
            lo.ammo[w.ammoId] = have - 1;
            w.chambers = [{ r: 'L', a: w.ammoId }];
          } else w.chambers = [{ r: 'E', a: null }];
          w.thrown = { f: 0, t: 0, fuse: def.thrown?.fuse_s ?? 0, lit: false, sputtered: false };
        }
      }
      return has('throwables') ? 'throwables' : null;
    case 'melee':
      return has('belt_melee') ? 'belt_melee' : null;
    case 'lasso':
      return has('belt_lasso') ? 'belt_lasso' : null;
  }
}

export interface GlanceEntry {
  slot: HolsterSlot;
  weaponId: string;
  loaded: number;
  reserve: number;
  ammoId: string | null;
}

/** The Glance silhouette (I.2): every carried item at its body location with its ammo. */
export function quickSelectOrder(cat: Catalog, lo: Loadout, includeHorse = false): GlanceEntry[] {
  const out: GlanceEntry[] = [];
  for (const s of includeHorse ? SLOT_ORDER : BODY_SLOTS) {
    const w = lo.slots[s];
    if (!w) continue;
    const def = cat.weapons[w.defId];
    const cal = def?.caliber_id;
    let reserve = 0;
    if (cal) for (const [id, n] of Object.entries(lo.ammo)) if (cat.ammo[id]?.caliber_id === cal && (cal !== 'thrown' || id === w.ammoId)) reserve += n;
    out.push({ slot: s, weaponId: w.defId, loaded: roundsInGun(w), reserve, ammoId: w.ammoId });
  }
  return out;
}

/** Ammo type cycle (T / hold reload): the next compatible ammo id the hero carries, or the current one. */
export function nextAmmoType(cat: Catalog, lo: Loadout, w: WeaponState): string | null {
  const def = cat.weapons[w.defId];
  if (!def) return w.ammoId;
  const ids = def.compatible_ammo_ids.filter((id) => (lo.ammo[id] ?? 0) > 0 || id === w.ammoId);
  if (!ids.length) return w.ammoId;
  const i = w.ammoId ? ids.indexOf(w.ammoId) : -1;
  return ids[(i + 1) % ids.length]!;
}
