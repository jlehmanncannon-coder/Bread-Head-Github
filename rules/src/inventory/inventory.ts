/**
 * Containers: the satchel (slot-based, no weight; systems.md 11.7), saddlebags (tack.json `inventory_slots`),
 * horse cargo slots for pelts, and stashes (camp chest, hotel room, post office). Plus the records that are not
 * slot-limited here: weapons with fitted parts, ammo rounds, loose parts, outfits and tack.
 */
import type { EventBus } from '../core';
import './events';
import type { InventoryPorts, SatchelData } from './ports';
import type {
  CargoState,
  ContainerClass,
  ContainerRef,
  InventoryState,
  ItemDef,
  StashState,
  Stack,
  WeaponRecord,
} from './types';
import { createWallet } from './wallet';

export interface AddOptions {
  stolen?: boolean;
  quality?: number;
  /** Containers to try, in order. Default: satchel, saddlebags, cargo. */
  into?: ContainerRef[];
  reason?: string;
}

export interface AddResult {
  added: number;
  placed: { where: string; count: number }[];
  overflow: number;
  /** For weapons: the uids created. */
  weapon_uids?: string[];
}

export function createInventory(cash_c = 0): InventoryState {
  return {
    wallet: createWallet(cash_c),
    satchel: { tier: 0, stacks: [] },
    saddlebags: null,
    cargo: { small: 0, medium: 0, large: 0, stacks: [] },
    stashes: {},
    weapons: [],
    next_weapon: 1,
    ammo: {},
    parts: {},
    outfits: [],
    tack: [],
  };
}

const SATCHEL_CLASSES: ContainerClass[] = ['consumable', 'valuable', 'pelt_small', 'pelt_medium', 'pelt_large', 'document', 'keepsake'];
export const isSlotItem = (def: ItemDef): boolean => SATCHEL_CLASSES.includes(def.container);

const sameKind = (s: Stack, id: string, stolen: boolean, quality?: number) =>
  s.id === id && !!s.stolen === stolen && (s.quality ?? 0) === (quality ?? 0);

const refName = (r: ContainerRef): string => (r.kind === 'stash' ? `stash:${r.id}` : r.kind);

/** Satchel limit for a class: max stacks for consumables, max item count otherwise; Infinity for documents. */
export function satchelLimit(cls: ContainerClass, tier: number, data: SatchelData): { stacks?: number; count?: number } {
  switch (cls) {
    case 'consumable':
      return { stacks: data.consumable_stacks + data.upgrade_stacks * Math.min(tier, data.upgrade_tiers) };
    case 'valuable':
      return { count: data.valuables };
    case 'pelt_small':
      return { count: data.pelts.small };
    case 'pelt_medium':
      return { count: data.pelts.medium };
    case 'pelt_large':
      return { count: data.pelts.large };
    case 'keepsake':
      return { count: data.keepsakes };
    case 'document':
      return {};
    default:
      return { count: 0 };
  }
}

function stacksOfClass(stacks: Stack[], cls: ContainerClass, items: InventoryPorts['items']): Stack[] {
  return stacks.filter((s) => items(s.id)?.container === cls);
}

/** Put up to `count` into a stack list with a stack cap and an optional limit on number of stacks. */
function fillStacks(stacks: Stack[], def: ItemDef, count: number, stolen: boolean, quality: number | undefined, maxStacks: number, classStacks: Stack[]): number {
  let left = count;
  const size = Math.max(1, def.stack_size);
  for (const s of stacks) {
    if (left <= 0) break;
    if (!sameKind(s, def.item_id, stolen, quality)) continue;
    const room = size - s.count;
    if (room <= 0) continue;
    const put = Math.min(room, left);
    s.count += put;
    left -= put;
  }
  let used = classStacks.length;
  while (left > 0 && used < maxStacks) {
    const put = Math.min(size, left);
    const st: Stack = { id: def.item_id, count: put };
    if (stolen) st.stolen = true;
    if (quality) st.quality = quality;
    stacks.push(st);
    classStacks.push(st);
    used++;
    left -= put;
  }
  return count - left;
}

function addToSatchel(inv: InventoryState, def: ItemDef, count: number, stolen: boolean, quality: number | undefined, ports: InventoryPorts, data: SatchelData): number {
  const lim = satchelLimit(def.container, inv.satchel.tier, data);
  const classStacks = stacksOfClass(inv.satchel.stacks, def.container, ports.items);
  if (lim.stacks !== undefined) return fillStacks(inv.satchel.stacks, def, count, stolen, quality, lim.stacks, classStacks);
  let room = Infinity;
  if (lim.count !== undefined) room = lim.count - classStacks.reduce((n, s) => n + s.count, 0);
  const put = Math.max(0, Math.min(room, count));
  if (put > 0) fillStacks(inv.satchel.stacks, def, put, stolen, quality, Infinity, classStacks);
  return put;
}

const SADDLEBAG_OK: ContainerClass[] = ['consumable', 'valuable', 'pelt_small', 'pelt_medium', 'document', 'keepsake'];

function addToCargo(cargo: CargoState, def: ItemDef, count: number, stolen: boolean, quality: number | undefined, items: InventoryPorts['items']): number {
  const size = def.container === 'pelt_small' ? 'small' : def.container === 'pelt_medium' ? 'medium' : def.container === 'pelt_large' ? 'large' : null;
  if (!size) return 0;
  const used = stacksOfClass(cargo.stacks, def.container, items).reduce((n, s) => n + s.count, 0);
  const put = Math.max(0, Math.min(cargo[size] - used, count));
  if (put > 0) fillStacks(cargo.stacks, def, put, stolen, quality, Infinity, []);
  return put;
}

function addToStash(stash: StashState, def: ItemDef, count: number, stolen: boolean, quality: number | undefined): number {
  return fillStacks(stash.stacks, def, count, stolen, quality, stash.slots ?? Infinity, [...stash.stacks]);
}

function emit(bus: EventBus | undefined, type: 'item_gained' | 'item_lost', id: string, count: number, where: string, stolen: boolean, reason?: string) {
  if (!bus || count <= 0) return;
  const ev: { id: string; count: number; where: string; stolen?: boolean; reason?: string } = { id, count, where };
  if (stolen) ev.stolen = true;
  if (reason) ev.reason = reason;
  bus.emit(type, ev);
}

/** Add items. Slot items fill containers in order; the rest of the item kinds go to their records. */
export function addItem(inv: InventoryState, id: string, count: number, ports: InventoryPorts, data: SatchelData, opts: AddOptions = {}): AddResult {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`count must be a non-negative integer, got ${count}`);
  const def = ports.items(id);
  if (!def) throw new Error(`unknown item ${id}`);
  const stolen = !!opts.stolen;
  const res: AddResult = { added: 0, placed: [], overflow: 0 };
  const note = (where: string, n: number) => {
    if (n <= 0) return;
    res.added += n;
    res.placed.push({ where, count: n });
    emit(ports.bus, 'item_gained', id, n, where, stolen, opts.reason);
  };
  switch (def.container) {
    case 'weapon': {
      res.weapon_uids = [];
      for (let i = 0; i < count; i++) {
        const w: WeaponRecord = { uid: `w${inv.next_weapon++}`, weapon_id: id, fitted: [], condition: 1, stolen, location: 'carried' };
        inv.weapons.push(w);
        res.weapon_uids.push(w.uid);
      }
      note('weapons', count);
      return res;
    }
    case 'ammo': {
      const rounds = count * (def.rounds_per_box ?? 1);
      inv.ammo[id] = (inv.ammo[id] ?? 0) + rounds;
      note('ammo', count);
      return res;
    }
    case 'upgrade':
      inv.parts[id] = (inv.parts[id] ?? 0) + count;
      note('parts', count);
      return res;
    case 'outfit':
      if (count > 0 && !inv.outfits.includes(id)) inv.outfits.push(id);
      note('outfits', count);
      return res;
    case 'tack':
      for (let i = 0; i < count; i++) inv.tack.push(id);
      note('tack', count);
      return res;
    case 'none':
      return res;
    default:
      break;
  }
  let left = count;
  const order: ContainerRef[] = opts.into ?? [{ kind: 'satchel' }, { kind: 'saddlebags' }, { kind: 'cargo' }];
  for (const ref of order) {
    if (left <= 0) break;
    let put = 0;
    if (ref.kind === 'satchel') put = addToSatchel(inv, def, left, stolen, opts.quality, ports, data);
    else if (ref.kind === 'saddlebags') {
      if (inv.saddlebags && SADDLEBAG_OK.includes(def.container))
        put = fillStacks(inv.saddlebags.stacks, def, left, stolen, opts.quality, inv.saddlebags.slots, [...inv.saddlebags.stacks]);
    } else if (ref.kind === 'cargo') put = addToCargo(inv.cargo, def, left, stolen, opts.quality, ports.items);
    else {
      const st = inv.stashes[ref.id];
      if (st) put = addToStash(st, def, left, stolen, opts.quality);
    }
    left -= put;
    note(refName(ref), put);
  }
  res.overflow = left;
  return res;
}

/** Can `count` of this item be added without overflow? Pure (works on a copy). */
export function canAdd(inv: InventoryState, id: string, count: number, ports: InventoryPorts, data: SatchelData, opts: AddOptions = {}): boolean {
  const copy = JSON.parse(JSON.stringify(inv)) as InventoryState;
  return addItem(copy, id, count, { items: ports.items }, data, opts).overflow === 0;
}

export interface RemoveOptions {
  /** Which kind to take: only stolen, only clean, or either (clean first). Default 'any'. */
  stolen?: boolean | 'any';
  quality?: number;
  from?: ContainerRef[];
  reason?: string;
}

function stackLists(inv: InventoryState, from?: ContainerRef[]): { where: string; stacks: Stack[] }[] {
  const refs: ContainerRef[] = from ?? [
    { kind: 'satchel' },
    { kind: 'saddlebags' },
    { kind: 'cargo' },
  ];
  const out: { where: string; stacks: Stack[] }[] = [];
  for (const r of refs) {
    if (r.kind === 'satchel') out.push({ where: 'satchel', stacks: inv.satchel.stacks });
    else if (r.kind === 'saddlebags' && inv.saddlebags) out.push({ where: 'saddlebags', stacks: inv.saddlebags.stacks });
    else if (r.kind === 'cargo') out.push({ where: 'cargo', stacks: inv.cargo.stacks });
    else if (r.kind === 'stash' && inv.stashes[r.id]) out.push({ where: `stash:${r.id}`, stacks: inv.stashes[r.id]!.stacks });
  }
  return out;
}

/** Remove up to `count`; returns how many were removed. */
export function removeItem(inv: InventoryState, id: string, count: number, ports: InventoryPorts, opts: RemoveOptions = {}): number {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`count must be a non-negative integer, got ${count}`);
  const def = ports.items(id);
  if (!def) throw new Error(`unknown item ${id}`);
  let left = count;
  const lost = (where: string, n: number, stolen = false) => emit(ports.bus, 'item_lost', id, n, where, stolen, opts.reason);
  switch (def.container) {
    case 'weapon': {
      const pool = inv.weapons
        .filter((w) => w.weapon_id === id && (opts.stolen === undefined || opts.stolen === 'any' || w.stolen === opts.stolen))
        .sort((a, b) => a.fitted.length - b.fitted.length || Number(a.stolen) - Number(b.stolen));
      const take = pool.slice(0, left);
      for (const w of take) inv.weapons.splice(inv.weapons.indexOf(w), 1);
      lost('weapons', take.length);
      return take.length;
    }
    case 'ammo': {
      const rpb = def.rounds_per_box ?? 1;
      const have = inv.ammo[id] ?? 0;
      const boxes = Math.min(count, Math.floor(have / rpb));
      inv.ammo[id] = have - boxes * rpb;
      lost('ammo', boxes);
      return boxes;
    }
    case 'upgrade': {
      const n = Math.min(inv.parts[id] ?? 0, count);
      inv.parts[id] = (inv.parts[id] ?? 0) - n;
      if (inv.parts[id] === 0) delete inv.parts[id];
      lost('parts', n);
      return n;
    }
    case 'outfit': {
      const i = inv.outfits.indexOf(id);
      if (i < 0 || count === 0) return 0;
      inv.outfits.splice(i, 1);
      lost('outfits', 1);
      return 1;
    }
    case 'tack': {
      let n = 0;
      while (n < count) {
        const i = inv.tack.indexOf(id);
        if (i < 0) break;
        inv.tack.splice(i, 1);
        n++;
      }
      lost('tack', n);
      return n;
    }
    case 'none':
      return 0;
    default:
      break;
  }
  const passes: boolean[] = opts.stolen === true ? [true] : opts.stolen === false ? [false] : [false, true];
  for (const wantStolen of passes) {
    for (const { where, stacks } of stackLists(inv, opts.from)) {
      for (let i = stacks.length - 1; i >= 0 && left > 0; i--) {
        const s = stacks[i]!;
        if (s.id !== id || !!s.stolen !== wantStolen) continue;
        if (opts.quality !== undefined && (s.quality ?? 0) !== opts.quality) continue;
        const take = Math.min(s.count, left);
        s.count -= take;
        left -= take;
        if (s.count === 0) stacks.splice(i, 1);
        lost(where, take, wantStolen);
      }
    }
  }
  return count - left;
}

export interface CountOptions {
  stolen?: boolean | 'any';
  quality?: number;
  from?: ContainerRef[];
}

/** How many of an item are owned (boxes for ammo, records for weapons). */
export function countItem(inv: InventoryState, id: string, ports: Pick<InventoryPorts, 'items'>, opts: CountOptions = {}): number {
  const def = ports.items(id);
  if (!def) return 0;
  const okStolen = (s: boolean) => opts.stolen === undefined || opts.stolen === 'any' || opts.stolen === s;
  switch (def.container) {
    case 'weapon':
      return inv.weapons.filter((w) => w.weapon_id === id && okStolen(w.stolen)).length;
    case 'ammo':
      return Math.floor((inv.ammo[id] ?? 0) / (def.rounds_per_box ?? 1));
    case 'upgrade':
      return inv.parts[id] ?? 0;
    case 'outfit':
      return inv.outfits.includes(id) ? 1 : 0;
    case 'tack':
      return inv.tack.filter((t) => t === id).length;
    case 'none':
      return 0;
    default:
      break;
  }
  let n = 0;
  for (const { stacks } of stackLists(inv, opts.from))
    for (const s of stacks)
      if (s.id === id && okStolen(!!s.stolen) && (opts.quality === undefined || (s.quality ?? 0) === opts.quality)) n += s.count;
  return n;
}

/** Move up to `count` between containers. Returns how many moved. */
export function moveItem(inv: InventoryState, id: string, count: number, from: ContainerRef, to: ContainerRef, ports: InventoryPorts, data: SatchelData, stolen = false): number {
  const quiet: InventoryPorts = { items: ports.items };
  const have = countItem(inv, id, quiet, { from: [from], stolen });
  const n = Math.min(have, count);
  const probe = addItem(JSON.parse(JSON.stringify(inv)) as InventoryState, id, n, quiet, data, { into: [to], stolen });
  const movable = probe.added;
  if (movable <= 0) return 0;
  // Preserve quality: move stack by stack.
  let left = movable;
  const src = stackLists(inv, [from])[0];
  if (!src) return 0;
  for (let i = src.stacks.length - 1; i >= 0 && left > 0; i--) {
    const s = src.stacks[i]!;
    if (s.id !== id || !!s.stolen !== stolen) continue;
    const take = Math.min(s.count, left);
    const added = addItem(inv, id, take, quiet, data, { into: [to], stolen, quality: s.quality }).added;
    s.count -= added;
    left -= added;
    if (s.count === 0) src.stacks.splice(i, 1);
  }
  return movable - left;
}

/** Equip saddlebags (from owned tack). Existing contents move to the new bags; whatever does not fit goes to the satchel or is returned as overflow. */
export function setSaddlebags(inv: InventoryState, tackId: string | null, ports: InventoryPorts, data: SatchelData): { overflow: Stack[] } {
  const old = inv.saddlebags?.stacks ?? [];
  if (tackId === null) inv.saddlebags = null;
  else {
    const def = ports.items(tackId);
    if (!def || def.container !== 'tack' || !def.inventory_slots) throw new Error(`${tackId} is not saddlebags`);
    inv.saddlebags = { tack_id: tackId, slots: def.inventory_slots, stacks: [] };
  }
  const overflow: Stack[] = [];
  const quiet: InventoryPorts = { items: ports.items };
  for (const s of old) {
    const r = addItem(inv, s.id, s.count, quiet, data, { into: [{ kind: 'saddlebags' }, { kind: 'satchel' }], stolen: !!s.stolen, quality: s.quality });
    if (r.overflow > 0) overflow.push({ ...s, count: r.overflow });
  }
  return { overflow };
}

/** Horse cargo slots, from the horse agent (`cargo_slots`). Shrinking keeps what is there; it just blocks new pelts. */
export function setCargoSlots(inv: InventoryState, slots: { small: number; medium: number; large: number }): void {
  inv.cargo.small = slots.small;
  inv.cargo.medium = slots.medium;
  inv.cargo.large = slots.large;
}

export function addStash(inv: InventoryState, id: string, slots: number | null): void {
  if (!inv.stashes[id]) inv.stashes[id] = { slots, stacks: [] };
  else inv.stashes[id]!.slots = slots;
}

export function setSatchelTier(inv: InventoryState, tier: number, data: SatchelData): void {
  inv.satchel.tier = Math.max(0, Math.min(data.upgrade_tiers, Math.floor(tier)));
}

/** Gunplay fired or loaded rounds: take them from the owned count. Returns rounds actually taken. */
export function spendRounds(inv: InventoryState, ammoId: string, rounds: number): number {
  const have = inv.ammo[ammoId] ?? 0;
  const take = Math.max(0, Math.min(have, Math.floor(rounds)));
  inv.ammo[ammoId] = have - take;
  return take;
}

// ---- weapons ------------------------------------------------------------------------------------

export function findWeapon(inv: InventoryState, uid: string): WeaponRecord | undefined {
  return inv.weapons.find((w) => w.uid === uid);
}

/** Fit a loose part onto an owned weapon. */
export function fitUpgrade(inv: InventoryState, uid: string, upgradeId: string, ports: InventoryPorts): boolean {
  const w = findWeapon(inv, uid);
  if (!w || (inv.parts[upgradeId] ?? 0) <= 0) return false;
  if (ports.canFitUpgrade && !ports.canFitUpgrade(w.weapon_id, upgradeId, w.fitted)) return false;
  inv.parts[upgradeId]! -= 1;
  if (inv.parts[upgradeId] === 0) delete inv.parts[upgradeId];
  w.fitted.push(upgradeId);
  ports.bus?.emit('item_lost', { id: upgradeId, count: 1, where: 'parts', reason: `fitted:${uid}` });
  return true;
}

/** Take a part off a weapon back into loose parts. */
export function removeUpgrade(inv: InventoryState, uid: string, upgradeId: string, ports: InventoryPorts): boolean {
  const w = findWeapon(inv, uid);
  if (!w) return false;
  const i = w.fitted.indexOf(upgradeId);
  if (i < 0) return false;
  w.fitted.splice(i, 1);
  inv.parts[upgradeId] = (inv.parts[upgradeId] ?? 0) + 1;
  ports.bus?.emit('item_gained', { id: upgradeId, count: 1, where: 'parts', reason: `unfitted:${uid}` });
  return true;
}

/** Remove one specific weapon record (for selling a particular gun). */
export function removeWeapon(inv: InventoryState, uid: string, ports: Pick<InventoryPorts, 'bus'>, reason?: string): WeaponRecord | undefined {
  const i = inv.weapons.findIndex((w) => w.uid === uid);
  if (i < 0) return undefined;
  const [w] = inv.weapons.splice(i, 1);
  emit(ports.bus, 'item_lost', w!.weapon_id, 1, 'weapons', w!.stolen, reason);
  return w;
}

/** All stacks the player has on him (satchel, saddlebags, cargo), for the satchel screen. */
export function carriedStacks(inv: InventoryState): { where: string; stack: Stack }[] {
  return stackLists(inv).flatMap(({ where, stacks }) => stacks.map((stack) => ({ where, stack })));
}

/** Free space summary for the satchel screen. */
export function satchelUsage(inv: InventoryState, ports: Pick<InventoryPorts, 'items'>, data: SatchelData): Record<string, { used: number; limit: number | null; unit: 'stacks' | 'items' }> {
  const out: Record<string, { used: number; limit: number | null; unit: 'stacks' | 'items' }> = {};
  for (const cls of SATCHEL_CLASSES) {
    const lim = satchelLimit(cls, inv.satchel.tier, data);
    const stacks = stacksOfClass(inv.satchel.stacks, cls, ports.items);
    if (lim.stacks !== undefined) out[cls] = { used: stacks.length, limit: lim.stacks, unit: 'stacks' };
    else out[cls] = { used: stacks.reduce((n, s) => n + s.count, 0), limit: lim.count ?? null, unit: 'items' };
  }
  return out;
}
