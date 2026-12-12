import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Rng } from '../../src/core';
import { formatReport, runCampaign, SIM_REGIONS_BY_CHAPTER, SIM_WISHLIST, deliverHunters, robStore, createEconomyState, sellQuote, minBuyAnywhere, notesBuyIn, launderAtFence, buy, sell, priceOf } from '../../src/economy';
import { createInventory, receiveFreshNotesShim } from './shim';
import { loadData } from '../helpers/data';
import { ports, rules } from './fixtures';

const r = rules();
const camp = loadData('systems/economy.json').camp;
const progression = loadData('systems/progression.json');

describe('campaign economy simulation (11.5)', () => {
  const report = runCampaign({ rules: r, camp, progression });
  it('the wallet stays inside the target band ([0.5x, 2x] of 11.5) at the end of every chapter', () => {
    const lines = formatReport(report);
    writeFileSync(resolve(__dirname, 'campaign_report.txt'), lines + '\n' + firstAvailability());
    for (const c of report.chapters) expect({ ch: c.chapter, w: c.wallet_end_c, ok: c.in_band }).toEqual({ ch: c.chapter, w: c.wallet_end_c, ok: true });
  });
  it('no negative balances or fractional cents anywhere in the run; the Ch1-4 wish list is affordable', () => {
    expect(report.negative_balance_seen).toBe(false);
    expect(report.fractional_cents_seen).toBe(false);
    const early = report.never_bought.filter((id) => (SIM_WISHLIST.find((w) => w.item === id)?.chapter ?? 9) <= 4);
    expect(early).toEqual([]);
  });
  it('is deterministic for a seed and changes with the seed', () => {
    expect(runCampaign({ rules: r, camp, progression })).toEqual(report);
    expect(runCampaign({ rules: r, camp, progression, seed: 7 }).chapters.map((c) => c.wallet_end_c)).not.toEqual(report.chapters.map((c) => c.wallet_end_c));
  }, 30000);
  it('robust across 12 seeds: Chapters 2-7 always in band; Chapter 1 (5 h, one strongbox can be half its income) in band for at least 10 of 12', () => {
    let ch1 = 0;
    for (let seed = 1; seed <= 12; seed++) {
      for (const c of runCampaign({ rules: r, camp, progression, seed }).chapters) {
        if (c.chapter === 1) ch1 += c.in_band ? 1 : 0;
        else expect([seed, c.chapter, c.in_band]).toEqual([seed, c.chapter, true]);
      }
    }
    expect(ch1).toBeGreaterThanOrEqual(10);
  }, 120000);
});

/** Which chapter first puts each gunsmith tier in reach (D51 region gates) — the stall check. */
function firstAvailability(): string {
  const out = ['First chapter each gunsmith tier is reachable (DECISIONS D51 region gates):'];
  for (const tier of [1, 2, 3]) {
    const ch = SIM_REGIONS_BY_CHAPTER.findIndex((regs) => r.world.shops.some((s) => s.type === 'gunsmith' && s.tier >= tier && regs.includes(s.region)));
    out.push(`  tier ${tier}: chapter ${ch}`);
  }
  const ch2Tier2 = Object.values(r.cat.items).filter((i) => i.gate?.min_chapter === 2 && (i.gate?.min_gunsmith_tier ?? 1) >= 2 && !i.gate?.shops?.length).map((i) => i.item_id);
  out.push(`  Chapter-2 items that need a tier-2+ gunsmith (so wait until Ch4): ${ch2Tier2.join(', ') || 'none'}`);
  return out.join('\n') + '\n';
}

describe('exploit search', () => {
  it('round trips through every shop that both sells and buys an item lose money', () => {
    const st = createEconomyState();
    const pt = ports({ decency: () => 100, polish: () => 100, standing: () => 100 });
    for (const shop of r.world.shops.filter((s) => Object.keys(s.buys).length)) {
      for (const id of shop.possible.slice(0, 40)) {
        const item = r.cat.items[id]!;
        if (item.container === 'none' || item.category === 'horse') continue;
        const inv = createInventory(10_000_000);
        const res = buy(r, st, inv, shop.id, id, pt, item.category === 'upgrade' ? { weaponCategory: 'melee' } : {});
        if (!res.ok) continue;
        st.gunsmith_rep = 5000;
        sell(r, st, inv, shop.id, id, pt);
        expect(inv.wallet.cash_c).toBeLessThan(10_000_000);
      }
    }
  });
  it('camp freebies and laundering cannot be turned into profit', () => {
    for (const shop of r.world.shops) for (const id of ['tonic_common', 'c45_colt_standard', 'coffee_cup', 'saloon_meal']) expect(sellQuote(r.pricer, id, shop, { decency: 0 })).toBeNull();
    const inv = createInventory(0);
    receiveFreshNotesShim(inv, 10000);
    launderAtFence(inv, 10000, 'big_lonesome', {});
    expect(inv.wallet.cash_c + inv.wallet.fresh_notes_c).toBeLessThan(10000);
    const inv2 = createInventory(0);
    receiveFreshNotesShim(inv2, 10000);
    notesBuyIn(inv2, 10000, 'faro', 'adequate', new Rng(1), {});
    expect(inv2.wallet.fresh_notes_c).toBe(0); // 1:1 only; the money came from Wire Home, which costs Trail
  });
  it('CLOSED (D58): hunters delivered to a sheriff pay less with each group the same day in the same region', () => {
    const eco = loadData('systems/economy.json');
    const st = createEconomyState();
    const rng = new Rng(11);
    const pays = [0, 1, 2, 3, 4].map(() => deliverHunters(eco.bounty_hunting, st, 'big_lonesome', 10, rng, 3));
    expect(pays.map((p) => p.mult)).toEqual([1, 0.5, 0.25, 0, 0]);
    // A day's farming is capped at 1.75 groups' worth, well under an hour of bounty hunting at the Ch1-2 top rate ($120/h).
    const maxDay = 1.75 * 3 * 4000;
    expect(pays.reduce((a, p) => a + p.pay_c, 0)).toBeLessThanOrEqual(maxDay);
    // Next day, or another region, pays in full again.
    expect(deliverHunters(eco.bounty_hunting, st, 'big_lonesome', 11, rng, 2).mult).toBe(1);
    expect(deliverHunters(eco.bounty_hunting, st, 'buttermilk_valley', 11, rng, 2).mult).toBe(1);
  });
  it('CLOSED (D58): a store-robbery circuit in one region halves the haul with each repeat inside 7 days', () => {
    const eco = loadData('systems/economy.json');
    const st = createEconomyState();
    const stores = r.world.shops.filter((s) => s.type === 'general_store' && SIM_REGIONS_BY_CHAPTER[1]!.includes(s.region));
    let total = 0;
    stores.forEach((s, i) => (total += robStore(eco, st, s.id, s.region, 0, new Rng(i), { safe: true }).haul.cash_c));
    expect(stores.length).toBeGreaterThanOrEqual(5);
    // One lap of every reachable store is now worth less than Chapter 1's target earnings.
    expect(total).toBeLessThan(eco.money_curve[0].earned_c);
    // The first store in a region still pays in full; a week later the region has forgotten.
    const fresh = createEconomyState();
    const a = robStore(eco, fresh, stores[0]!.id, stores[0]!.region, 0, new Rng(1), { safe: true }).haul.cash_c;
    const b = robStore(eco, fresh, stores[0]!.id, stores[0]!.region, 8, new Rng(1), { safe: true }).haul.cash_c;
    expect(b).toBe(a);
  });
  it('the cheapest buy is always above the best sell, for every stocked item at extreme Decency', () => {
    for (const decency of [-100, 100]) {
      for (const id of Object.keys(r.world.stockedAt)) {
        const floor = minBuyAnywhere(r.pricer, r.cat.items[id]!, { decency, polish: 100, standingIn: () => 100 });
        for (const shop of r.world.shops) {
          const q = sellQuote(r.pricer, id, shop, { decency, polish: 100, standingIn: () => 100, gunsmithLevel: 5, quality: 3 });
          if (q && floor !== null) expect(q.offer_c).toBeLessThan(floor);
        }
      }
    }
    expect(priceOf(r.pricer, 'beans_tin', 'adequate:general_store', { decency: 0 })).toBe(10);
  });
});
