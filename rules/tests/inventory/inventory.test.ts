import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  addItem, applyInventoryEffect, canAdd, carriedStacks, charge, countItem, createInventory, createWallet, credit, debit, fitUpgrade,
  LEDGER_SIZE, moveItem, payDebts, removeItem, removeUpgrade, satchelUsage, setCargoSlots, setSaddlebags, setSatchelTier, addStash,
  spendRounds, totalDebt, totalsBy, type InventoryPorts, type ItemDef,
} from '../../src/inventory';
import { loadData } from '../helpers/data';

const satchel = loadData('systems/economy.json').satchel;
const mk = (id: string, container: ItemDef['container'], stack = 10, extra: Partial<ItemDef> = {}): ItemDef => ({
  item_id: id, name: id, category: 'food', container, base_price_c: 10, shop_tags: [], class: 'low', legal: true, signet_eligible: false, stack_size: stack, source: 'supplement', ...extra,
});
const ITEMS: Record<string, ItemDef> = {
  beans: mk('beans', 'consumable'),
  coffee: mk('coffee', 'consumable'),
  ring: mk('ring', 'valuable', 5),
  rabbit: mk('rabbit', 'pelt_small', 1),
  deer: mk('deer', 'pelt_medium', 1),
  bear: mk('bear', 'pelt_large', 1),
  letter: mk('letter', 'document', 1),
  watch: mk('watch', 'keepsake', 1),
  gun: mk('gun', 'weapon', 1, { category: 'weapon' }),
  box: mk('box', 'ammo', 1, { category: 'ammo', rounds_per_box: 50 }),
  part: mk('part', 'upgrade', 1, { category: 'upgrade' }),
  suit: mk('suit', 'outfit', 1, { category: 'outfit' }),
  bags: mk('bags', 'tack', 1, { category: 'tack', inventory_slots: 2 }),
  meal: mk('meal', 'none', 1, { category: 'service' }),
};
const ports = (bus?: EventBus): InventoryPorts => ({ items: (id) => ITEMS[id], ...(bus ? { bus } : {}) });

describe('wallet', () => {
  it('integer cents only, never negative, every move has a reason and lands in the ledger', () => {
    const w = createWallet(100);
    expect(() => credit(w, 1.5, 'x')).toThrow();
    expect(() => credit(w, -1, 'x')).toThrow();
    expect(() => credit(w, 5, '')).toThrow();
    expect(debit(w, 101, 'buy:x')).toBe(false);
    expect(w.cash_c).toBe(100);
    expect(debit(w, 40, 'buy:shop:food:beans')).toBe(true);
    credit(w, 10, 'income:bounty');
    expect(w.cash_c).toBe(70);
    expect(w.ledger.map((l) => l.delta_c)).toEqual([-40, 10]);
    expect(w.ledger[0]!.balance_c).toBe(60);
    expect(totalsBy(w, 1)).toEqual({ buy: { in_c: 0, out_c: 40 }, income: { in_c: 10, out_c: 0 } });
  });
  it('fresh notes are a separate balance', () => {
    const w = createWallet(0, 500);
    expect(debit(w, 100, 'x')).toBe(false);
    expect(debit(w, 100, 'x', undefined, 'notes')).toBe(true);
    expect(w.fresh_notes_c).toBe(400);
    expect(totalsBy(w, 1, 'notes')).toEqual({ x: { in_c: 0, out_c: 100 } });
  });
  it('unrefusable bills become debts instead of negative balances', () => {
    const w = createWallet(30);
    const r = charge(w, 100, 'fine:brawl');
    expect(r.paid_c).toBe(30);
    expect(w.cash_c).toBe(0);
    expect(totalDebt(w)).toBe(70);
    credit(w, 50, 'income:x');
    expect(payDebts(w)).toBe(50);
    expect(totalDebt(w)).toBe(20);
    credit(w, 50, 'income:x');
    payDebts(w);
    expect(totalDebt(w)).toBe(0);
    expect(w.cash_c).toBe(30);
  });
  it('ledger is a ring buffer; totals stay exact', () => {
    const w = createWallet();
    for (let i = 0; i < LEDGER_SIZE + 50; i++) credit(w, 1, 'income:x');
    expect(w.ledger.length).toBe(LEDGER_SIZE);
    expect(w.totals['income:x']!.in_c).toBe(LEDGER_SIZE + 50);
  });
  it('emits money_changed', () => {
    const bus = new EventBus();
    const seen: number[] = [];
    bus.on('money_changed', (e) => seen.push(e.delta_c));
    const w = createWallet(10);
    credit(w, 5, 'a', { bus });
    debit(w, 3, 'b', { bus });
    expect(seen).toEqual([5, -3]);
  });
});

describe('satchel (11.7)', () => {
  it('consumables: 6 stacks of 10, +2 stacks per upgrade tier (max 3)', () => {
    const inv = createInventory();
    const r = addItem(inv, 'beans', 75, ports(), satchel);
    expect(r.added).toBe(60);
    expect(r.overflow).toBe(15);
    setSatchelTier(inv, 9, satchel);
    expect(inv.satchel.tier).toBe(3);
    expect(addItem(inv, 'coffee', 100, ports(), satchel).added).toBe(60);
    expect(satchelUsage(inv, ports(), satchel).consumable).toEqual({ used: 12, limit: 12, unit: 'stacks' });
  });
  it('valuables 20, pelts 20/6/2, keepsakes 12, documents unlimited', () => {
    const inv = createInventory();
    expect(addItem(inv, 'ring', 30, ports(), satchel).added).toBe(20);
    expect(addItem(inv, 'rabbit', 25, ports(), satchel).added).toBe(20);
    expect(addItem(inv, 'deer', 9, ports(), satchel).added).toBe(6);
    expect(addItem(inv, 'bear', 3, ports(), satchel).added).toBe(2);
    expect(addItem(inv, 'watch', 13, ports(), satchel).added).toBe(12);
    expect(addItem(inv, 'letter', 500, ports(), satchel).added).toBe(500);
  });
  it('stolen and clean, and different pelt qualities, never share a stack', () => {
    const inv = createInventory();
    addItem(inv, 'beans', 3, ports(), satchel);
    addItem(inv, 'beans', 3, ports(), satchel, { stolen: true });
    expect(inv.satchel.stacks.length).toBe(2);
    addItem(inv, 'rabbit', 1, ports(), satchel, { quality: 3 });
    addItem(inv, 'rabbit', 1, ports(), satchel, { quality: 1 });
    expect(countItem(inv, 'rabbit', ports(), { quality: 3 })).toBe(1);
    expect(countItem(inv, 'beans', ports(), { stolen: true })).toBe(3);
    expect(removeItem(inv, 'beans', 4, ports())).toBe(4); // clean first, then stolen
    expect(countItem(inv, 'beans', ports(), { stolen: true })).toBe(2);
  });
  it('saddlebags and horse cargo take the overflow; large pelts only on cargo', () => {
    const inv = createInventory();
    addItem(inv, 'bags', 1, ports(), satchel);
    setSaddlebags(inv, 'bags', ports(), satchel);
    setCargoSlots(inv, { small: 0, medium: 0, large: 1 });
    expect(addItem(inv, 'beans', 85, ports(), satchel).added).toBe(80);
    expect(addItem(inv, 'bear', 4, ports(), satchel).added).toBe(3);
    expect(carriedStacks(inv).some((c) => c.where === 'cargo')).toBe(true);
    expect(canAdd(inv, 'bear', 1, ports(), satchel)).toBe(false);
  });
  it('stashes and moving between containers', () => {
    const inv = createInventory();
    addStash(inv, 'camp_chest', 10);
    addItem(inv, 'watch', 1, ports(), satchel);
    expect(moveItem(inv, 'watch', 1, { kind: 'satchel' }, { kind: 'stash', id: 'camp_chest' }, ports(), satchel)).toBe(1);
    expect(countItem(inv, 'watch', ports())).toBe(0);
    expect(countItem(inv, 'watch', ports(), { from: [{ kind: 'stash', id: 'camp_chest' }] })).toBe(1);
  });
});

describe('records: weapons, ammo, parts, outfits, tack', () => {
  it('weapon ownership with fitted parts', () => {
    const inv = createInventory();
    const { weapon_uids } = addItem(inv, 'gun', 2, ports(), satchel);
    expect(weapon_uids).toEqual(['w1', 'w2']);
    addItem(inv, 'part', 1, ports(), satchel);
    expect(fitUpgrade(inv, 'w1', 'part', ports())).toBe(true);
    expect(inv.weapons[0]!.fitted).toEqual(['part']);
    expect(fitUpgrade(inv, 'w2', 'part', ports())).toBe(false);
    expect(fitUpgrade(inv, 'w2', 'part', { ...ports(), canFitUpgrade: () => false })).toBe(false);
    expect(removeUpgrade(inv, 'w1', 'part', ports())).toBe(true);
    expect(inv.parts.part).toBe(1);
  });
  it('ammo is counted in rounds; boxes add rounds_per_box', () => {
    const inv = createInventory();
    addItem(inv, 'box', 2, ports(), satchel);
    expect(inv.ammo.box).toBe(100);
    expect(spendRounds(inv, 'box', 30)).toBe(30);
    expect(countItem(inv, 'box', ports())).toBe(1);
    expect(spendRounds(inv, 'box', 500)).toBe(70);
  });
  it('outfits are owned once; services are not stored', () => {
    const inv = createInventory();
    addItem(inv, 'suit', 2, ports(), satchel);
    expect(inv.outfits).toEqual(['suit']);
    expect(addItem(inv, 'meal', 1, ports(), satchel).added).toBe(0);
  });
});

describe('effects', () => {
  it('handles money and item, ignores the rest; overdrafts become debt', () => {
    const bus = new EventBus();
    const gained: string[] = [];
    bus.on('item_gained', (e) => gained.push(e.id));
    const inv = createInventory(100);
    const p = ports(bus);
    applyInventoryEffect(inv, { kind: 'money', cents: 250, reason: 'income:mission' }, p, satchel);
    applyInventoryEffect(inv, { kind: 'money', cents: -500, reason: 'fine:x' }, p, satchel);
    applyInventoryEffect(inv, { kind: 'item', id: 'beans', count: 3 }, p, satchel);
    applyInventoryEffect(inv, { kind: 'item', id: 'beans', count: -1 }, p, satchel);
    applyInventoryEffect(inv, { kind: 'cover', delta: 5 }, p, satchel);
    expect(inv.wallet.cash_c).toBe(0);
    expect(totalDebt(inv.wallet)).toBe(150);
    expect(countItem(inv, 'beans', p)).toBe(2);
    expect(gained).toEqual(['beans']);
  });
  it('state survives a JSON round trip', () => {
    const inv = createInventory(1234);
    addItem(inv, 'gun', 1, ports(), satchel);
    addItem(inv, 'rabbit', 2, ports(), satchel, { quality: 3, stolen: true });
    charge(inv.wallet, 5000, 'fine:x');
    expect(JSON.parse(JSON.stringify(inv))).toEqual(inv);
  });
});
