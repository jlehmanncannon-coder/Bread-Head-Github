import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { buy, createEconomyState, economyDailyTick, economyDay, gunsmithLevel, listShop, quote, restockShop, sell, shelf, shopsIn, SIGNET_MAX_C } from '../../src/economy';
import { addItem, countItem, createInventory, fitUpgrade, receiveFreshNotesShim } from './shim';
import { ports, rules } from './fixtures';

const r = rules();
const iports = r.invPorts({ now: () => 0 });

describe('shelves and the daily restock', () => {
  it('restock is deterministic per (seed, shop, day) and gated by chapter and story flags', () => {
    const shop = r.world.byId['grand_terminus:gunsmith']!;
    const a = restockShop(shop, r.cat, 10, { chapter: 7, worldSeed: 1, storyFlag: () => true });
    const b = restockShop(shop, r.cat, 10, { chapter: 7, worldSeed: 1, storyFlag: () => true });
    expect(a).toEqual(b);
    const c = restockShop(shop, r.cat, 11, { chapter: 7, worldSeed: 1, storyFlag: () => true });
    expect(c).not.toEqual(a);
    const early = restockShop(shop, r.cat, 10, { chapter: 1, worldSeed: 1, storyFlag: () => false });
    expect(early.stock.ostrander_m93).toBeUndefined(); // chapter_2_started gate
    expect(early.stock.nordvik_side_gate).toBeUndefined(); // story flag
    expect(a.stock.ostrander_m93).toBeGreaterThan(0);
    for (const q of Object.values(a.stock)) expect(Number.isInteger(q)).toBe(true);
  });
  it('the daily tick (04:00) restocks every shop once per day and emits shop_restocked', () => {
    const bus = new EventBus();
    let n = 0;
    bus.on('shop_restocked', () => n++);
    const st = createEconomyState();
    const pt = ports({ bus });
    economyDailyTick(r, st, null, pt);
    expect(n).toBe(r.world.shops.length);
    economyDailyTick(r, st, null, pt);
    expect(n).toBe(r.world.shops.length);
    pt.t += 86400;
    economyDailyTick(r, st, null, pt);
    expect(n).toBe(2 * r.world.shops.length);
    expect(economyDay(4 * 3600)).toBe(0);
    expect(economyDay(4 * 3600 - 1)).toBe(-1);
  });
});

describe('buying', () => {
  it('debits the wallet with a reason, adds the item, decrements stock, emits purchase', () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('purchase', (e) => seen.push(`${e.item}:${e.total_c}`));
    const st = createEconomyState();
    const inv = createInventory(5000);
    const pt = ports({ bus });
    const before = shelf(r, st, 'adequate:general_store', pt).stock.beans_tin!;
    const res = buy(r, st, inv, 'adequate:general_store', 'beans_tin', pt, { count: 3 });
    expect(res).toMatchObject({ ok: true, price_c: 10, total_c: 30 });
    expect(res.use).toEqual({ fed: 25 });
    expect(inv.wallet.cash_c).toBe(4970);
    expect(inv.wallet.ledger.at(-1)!.reason).toBe('buy:general_store:food:beans_tin');
    expect(countItem(inv, 'beans_tin', iports)).toBe(3);
    expect(shelf(r, st, 'adequate:general_store', pt).stock.beans_tin).toBe(before - 3);
    expect(seen).toEqual(['beans_tin:30']);
  });
  it('refuses: cannot afford, out of stock, no room, rep gate; and changes nothing', () => {
    const st = createEconomyState();
    const pt = ports();
    const poor = createInventory(5);
    expect(buy(r, st, poor, 'adequate:gunsmith', 'bellweather_arbiter', pt).reason).toBe('cannot_afford');
    expect(poor.wallet.cash_c).toBe(5);
    const rich = createInventory(10_000_000);
    expect(buy(r, st, rich, 'adequate:general_store', 'ostrander_m93', pt).reason).toBe('not_in_stock');
    expect(buy(r, st, rich, 'adequate:general_store', 'beans_tin', pt, { count: 75 }).reason).toMatch(/no_room|not_in_stock/);
    const gt = 'grand_terminus:gunsmith';
    const part = listShop(r, st, gt, pt).find((x) => (x.item.gate?.min_gunsmith_rep ?? 0) >= 3)!;
    expect(part.locked).not.toBeNull();
    expect(buy(r, st, rich, gt, part.item.item_id, pt, { weaponCategory: 'rifle' }).reason).toBe('needs_rep');
  });
  it('gunsmith reputation is Territory-wide: 1 point per $1 at any gunsmith (D19); levels 0/200/600/1400/3000', () => {
    const st = createEconomyState();
    expect(gunsmithLevel(st)).toBe(1);
    st.gunsmith_rep = 199;
    expect(gunsmithLevel(st)).toBe(1);
    st.gunsmith_rep = 200;
    expect(gunsmithLevel(st)).toBe(2);
    st.gunsmith_rep = 3000;
    expect(gunsmithLevel(st)).toBe(5);
    const s2 = createEconomyState();
    const inv = createInventory(100000);
    buy(r, s2, inv, 'adequate:gunsmith', 'bellweather_arbiter', ports());
    expect(s2.gunsmith_rep).toBe(17);
  });
  it('On the Account (signet, 7.2/D13): no money spent, net-zero ledger entries, Trail +20 +1/$10, Polish +10, ledger mark; only upper shops, <= $500', () => {
    const st = createEconomyState();
    const inv = createInventory(0);
    const pt = ports({ gangWatching: () => ['chr_x'] });
    const res = buy(r, st, inv, 'grand_terminus:gunsmith', 'ostrander_m93', pt, { payWith: 'signet' });
    expect(res.ok).toBe(true);
    expect(inv.wallet.cash_c).toBe(0);
    expect(inv.wallet.ledger.map((l) => l.reason)).toEqual(['on_the_account:gunsmith:weapon:ostrander_m93', 'on_the_account:gunsmith:weapon:ostrander_m93']);
    expect(res.effects[0]).toEqual({ kind: 'trail', region: 'the_gilded_delta', delta: 20 + Math.floor(res.total_c / 1000) });
    expect(res.effects.map((e) => (e.kind === 'custom' ? e.type : e.kind))).toEqual(['trail', 'polish', 'signet_ledger_mark', 'cover_deed', 'cover_deed', 'fortune_drawn']);
    expect(buy(r, st, inv, 'adequate:general_store', 'beans_tin', pt, { payWith: 'signet' }).reason).toBe('not_signet_shop');
    expect(SIGNET_MAX_C).toBe(50000);
    const pricey = listShop(r, st, 'grand_terminus:gunsmith', pt).find((x) => (x.price_c ?? 0) > SIGNET_MAX_C);
    if (pricey) expect(buy(r, st, inv, 'grand_terminus:gunsmith', pricey.item.item_id, pt, { payWith: 'signet' }).reason).toBe('signet_limit');
  });
  it('Fresh H.T. Notes spend at shops: Trail +5 per $100 spent (accumulated, no rounding loss)', () => {
    const st = createEconomyState();
    const inv = createInventory(0);
    receiveFreshNotesShim(inv, 50000);
    const pt = ports();
    let trail = 0;
    for (let i = 0; i < 12; i++) {
      const res = buy(r, st, inv, 'adequate:gunsmith', 'bellweather_arbiter', pt, { payWith: 'notes' });
      if (!res.ok) break;
      for (const e of res.effects) if (e.kind === 'trail') trail += e.delta;
    }
    expect(trail).toBe(Math.floor(st.notes_spent_acc_c / 10000) * 5);
    expect(inv.wallet.cash_c).toBe(0);
  });
});

describe('selling', () => {
  it('a weapon sells at 40% x condition; its parts come off first', () => {
    const st = createEconomyState();
    const inv = createInventory(0);
    const pt = ports();
    const { weapon_uids } = addItem(inv, 'bellweather_arbiter', 1);
    addItem(inv, 'barrel_cut_down', 1);
    fitUpgrade(inv, weapon_uids![0]!, 'barrel_cut_down');
    inv.weapons[0]!.condition = 0.5;
    const res = sell(r, st, inv, 'adequate:gunsmith', 'bellweather_arbiter', pt);
    expect(res).toMatchObject({ ok: true, total_c: Math.floor(1700 * 0.4 * 0.75) });
    expect(inv.parts.barrel_cut_down).toBe(1);
    expect(inv.wallet.ledger.at(-1)!.reason).toBe('sell:gunsmith:weapon:bellweather_arbiter');
  });
  it('pelts by quality; stolen goods only at fences', () => {
    const st = createEconomyState();
    const inv = createInventory(0);
    const pt = ports();
    addItem(inv, 'pelt_wolf', 1, { quality: 3 });
    expect(sell(r, st, inv, 'adequate:butcher', 'pelt_wolf', pt, { quality: 3 }).total_c).toBe(640);
    addItem(inv, 'jewellery_haul', 2, { stolen: true });
    expect(sell(r, st, inv, 'humble_pie:jeweller', 'jewellery_haul', pt, { stolen: true }).reason).toBe('not_wanted');
    expect(sell(r, st, inv, 'adequate:fence', 'jewellery_haul', pt, { stolen: true, count: 2 }).ok).toBe(true);
    expect(sell(r, st, inv, 'adequate:fence', 'jewellery_haul', pt, { stolen: true }).reason).toBe('none_owned');
  });
  it('quote and listShop give the shop screen what it needs', () => {
    const st = createEconomyState();
    const q = quote(r, st, 'adequate:general_store', 'beans_tin', ports());
    expect(q).toMatchObject({ price_c: 10, locked: null });
    expect(shopsIn(r, 'adequate').map((s) => s.type)).toContain('gunsmith');
  });
  it('economy state survives a JSON round trip', () => {
    const st = createEconomyState();
    const inv = createInventory(10000);
    buy(r, st, inv, 'adequate:general_store', 'beans_tin', ports());
    expect(JSON.parse(JSON.stringify(st))).toEqual(st);
  });
});
