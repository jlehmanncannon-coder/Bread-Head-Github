import { describe, expect, it } from 'vitest';
import { Rng } from '../../src/core';
import { fenceRate, minBuyAnywhere, peltValue, priceOf, sellQuote, type PriceContext } from '../../src/economy';
import { rules } from './fixtures';

const r = rules();
const p = r.pricer;
const ctx = (c: Partial<PriceContext> = {}): PriceContext => ({ decency: 0, ...c });

describe('priceOf: legal shops (11.2 formula, 5.4, 15.4)', () => {
  it('base x region multiplier', () => {
    expect(priceOf(p, 'beans_tin', 'adequate:general_store', ctx())).toBe(10);
    expect(priceOf(p, 'bellweather_arbiter', 'last_resort:gunsmith', ctx())).toBe(Math.round(1700 * 1.15));
    expect(priceOf(p, 'bellweather_arbiter', 'pickaxe:gunsmith', ctx())).toBe(Math.round(1700 * 1.1));
    expect(priceOf(p, 'saloon_meal', 'crawdad_landing:saloon', ctx())).toBe(Math.round(35 * 0.9));
    expect(priceOf(p, 'ostrander_m93', 'grand_terminus:gunsmith', ctx())).toBe(Math.round(5500 * 1.2));
  });
  it('Decency: x(1 - 0.001 x Decency), i.e. +-10%', () => {
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ decency: 100 }))).toBe(1530);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ decency: -100 }))).toBe(1870);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ decency: 50 }))).toBe(1615);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ decency: 400 }))).toBe(1530);
  });
  it('Polish >= 40 gives 5% off at fancy (upper-tier) shops only', () => {
    expect(priceOf(p, 'ostrander_m93', 'grand_terminus:gunsmith', ctx({ polish: 40 }))).toBe(Math.round(5500 * 1.2 * 0.95));
    expect(priceOf(p, 'ostrander_m93', 'grand_terminus:gunsmith', ctx({ polish: 39 }))).toBe(Math.round(5500 * 1.2));
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ polish: 100 }))).toBe(1700);
  });
  it('Regional Standing: +-5% at +-100; Town Talk and difficulty multiply; sales take 10% off their tag', () => {
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ standingIn: () => 100 }))).toBe(1615);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ standingIn: () => -100 }))).toBe(1785);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ townTalk: () => 1.1 }))).toBe(1870);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ difficultyMult: 0.5 }))).toBe(850);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ sale: { tag: 'weapons', frac: 0.1 } }))).toBe(1530);
    expect(priceOf(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ sale: { tag: 'food', frac: 0.1 } }))).toBe(1700);
  });
  it('upgrades: cost_usd_base x class_cost_factor of the weapon; none for thrown weapons', () => {
    expect(priceOf(p, 'barrel_cut_down', 'adequate:gunsmith', ctx({ weaponCategory: 'sidearm' }))).toBe(320);
    expect(priceOf(p, 'barrel_cut_down', 'adequate:gunsmith', ctx({ weaponCategory: 'long_rifle' }))).toBe(560);
    expect(priceOf(p, 'barrel_cut_down', 'adequate:gunsmith', ctx({ weaponCategory: 'thrown' }))).toBeNull();
  });
  it('every priced item costs at least 1 cent and always an integer', () => {
    const rng = new Rng(7);
    for (let i = 0; i < 3000; i++) {
      const shop = rng.pick(r.world.shops);
      if (!shop.possible.length) continue;
      const item = rng.pick(shop.possible);
      const v = priceOf(p, item, shop, ctx({ decency: rng.range(-100, 100), polish: rng.range(0, 100), standingIn: () => rng.range(-100, 100), weaponCategory: 'rifle' }));
      if (v === null) continue;
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('fences (5.4 inverse pricing, 11.2)', () => {
  it('saints pay more at a fence: x(1 + 0.0005 x Decency)', () => {
    expect(priceOf(p, 'dynamite_stick', 'adequate:fence', ctx({ decency: 100 }))).toBe(158);
    expect(priceOf(p, 'dynamite_stick', 'adequate:fence', ctx({ decency: -100 }))).toBe(143);
    expect(priceOf(p, 'dynamite_stick', 'adequate:fence', ctx({ polish: 100, standingIn: () => 100 }))).toBe(150);
  });
  it('Mild Peril black market: gunsmith stock at x1.5', () => {
    let x = 1700 * 1.15;
    x *= 1.5;
    expect(priceOf(p, 'bellweather_arbiter', 'mild_peril:fence', ctx())).toBe(Math.round(x));
  });
  it('stolen goods 55-70% (fixed per fence), worse for saints', () => {
    for (const f of r.world.shops.filter((s) => s.type === 'fence')) {
      const rate = fenceRate(f, [0.55, 0.7]);
      expect(rate).toBeGreaterThanOrEqual(0.55);
      expect(rate).toBeLessThanOrEqual(0.7);
    }
    const q0 = sellQuote(p, 'jewellery_haul', 'adequate:fence', ctx({ stolen: true }))!;
    const q100 = sellQuote(p, 'jewellery_haul', 'adequate:fence', ctx({ stolen: true, decency: 100 }))!;
    expect(q0.offer_c).toBe(Math.floor(1000 * q0.frac));
    expect(q100.offer_c).toBeLessThan(q0.offer_c);
  });
  it('legal shops never buy stolen goods', () => {
    expect(sellQuote(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ stolen: true }))).toBeNull();
  });
});

describe('sell quotes (11.2 buy fractions, 11.9 quality)', () => {
  it('gunsmith buys weapons at 40% x condition (0.5 + 0.5c)', () => {
    expect(sellQuote(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx())!.offer_c).toBe(680);
    expect(sellQuote(p, 'bellweather_arbiter', 'adequate:gunsmith', ctx({ condition: 0 }))!.offer_c).toBe(340);
  });
  it('pelts: butcher 100%, general store 70%; quality x0.5 / x1.0 / x1.6', () => {
    expect(sellQuote(p, 'pelt_deer', 'adequate:butcher', ctx({ quality: 3 }))!.offer_c).toBe(240);
    expect(sellQuote(p, 'pelt_deer', 'adequate:butcher', ctx({ quality: 2 }))!.offer_c).toBe(150);
    expect(sellQuote(p, 'pelt_deer', 'adequate:butcher', ctx({ quality: 1 }))!.offer_c).toBe(75);
    expect(sellQuote(p, 'pelt_deer', 'adequate:general_store', ctx({ quality: 3 }))!.offer_c).toBe(168);
    expect(sellQuote(p, 'pelt_bear', 'last_resort:general_store', ctx({ quality: 2 }))!.offer_c).toBe(Math.floor(1000 * 0.7 * 1.15));
    expect(peltValue(p, 'pelt_legendary', 3)).toBe(6400);
  });
  it('jeweller pays 85% for legal gold; part trade-in from gunsmith Regular (rep 2) at 50%', () => {
    expect(sellQuote(p, 'gold_ring', 'humble_pie:jeweller', ctx())!.offer_c).toBe(1020);
    expect(sellQuote(p, 'barrel_cut_down', 'adequate:gunsmith', ctx({ gunsmithLevel: 1 }))).toBeNull();
    expect(sellQuote(p, 'barrel_cut_down', 'adequate:gunsmith', ctx({ gunsmithLevel: 2 }))!.offer_c).toBeLessThanOrEqual(200);
  });
  it('shops that do not deal in an item do not buy it (tonics, ammo, food are never bought)', () => {
    for (const shop of r.world.shops) for (const id of ['tonic_common', 'c45_colt_standard', 'beans_tin', 'coffee_cup']) expect(sellQuote(p, id, shop, ctx())).toBeNull();
  });
});

describe('no-arbitrage cap (property test): buy-then-sell never profits within a shop or across the shop set', () => {
  it('for random contexts, every sell offer is below every possible buy price for that item', () => {
    const rng = new Rng(1893);
    const buyers = r.world.shops.filter((s) => Object.keys(s.buys).length > 0);
    const items = Object.keys(r.world.stockedAt);
    for (let trial = 0; trial < 25; trial++) {
      const standing: Record<string, number> = {};
      for (const reg of r.world.regions) standing[reg] = rng.range(-100, 100);
      const talk: Record<string, number> = {};
      const c = ctx({ decency: rng.range(-100, 100), polish: rng.range(0, 100), standingIn: (x) => standing[x]!, townTalk: (s) => (talk[s] ??= rng.range(0.9, 1.1)), quality: rng.int(1, 3), condition: rng.next(), gunsmithLevel: rng.int(1, 5) });
      for (let k = 0; k < 25; k++) {
        const item = rng.pick(items);
        const floor = minBuyAnywhere(p, r.cat.items[item]!, c)!;
        for (const shop of buyers) {
          for (const stolen of [false, true]) {
            const q = sellQuote(p, item, shop, { ...c, stolen });
            if (!q) continue;
            expect(q.offer_c).toBeLessThan(floor);
            for (const sellerId of r.world.stockedAt[item]!) {
              const sale = rng.chance(0.3) ? { tag: r.cat.items[item]!.shop_tags[0]!, frac: 0.1 } : null;
              const wc = rng.pick(['sidearm', 'repeater', 'rifle', 'long_rifle', 'shotgun', 'bow', 'special', 'melee']);
              const price = priceOf(p, item, sellerId, { ...c, sale, weaponCategory: wc });
              if (price !== null) expect(q.offer_c).toBeLessThan(price);
            }
          }
        }
      }
    }
  }, 60000);
  it('found and fixed: a Living Saint with Polish and Standing could buy gold at a jeweller below the 85% buy-back', () => {
    const saint = ctx({ decency: 100, polish: 100, standingIn: () => 100 });
    const buyAt = priceOf(p, 'gold_ring', 'humble_pie:jeweller', saint)!;
    const raw = Math.floor(1200 * 0.85);
    expect(raw).toBeGreaterThan(buyAt); // the loop the doc's numbers allow
    const q = sellQuote(p, 'gold_ring', 'humble_pie:jeweller', saint)!;
    expect(q.capped).toBe(true);
    expect(q.offer_c).toBeLessThan(buyAt);
  });
});
