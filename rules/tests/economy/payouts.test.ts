import { describe, expect, it } from 'vitest';
import { Rng } from '../../src/core';
import {
  bountyPay, bountyPayoffCost, burgleMansion, byChapter, chapterBand, codFee, createEconomyState, economyDailyTick, FAIR_OFFER_RANGE, generatePosters,
  heatFor, horseFairOffers, horseStableOffer, hunterDeliveryPay, jailCost, launderAtFence, launderViaJeweller, lawmanBribeCost, notesBuyIn,
  payBounty, peltIdFor, peltQuality, robBank, robStagecoach, robStore, robTrain, splitHaul, stashRent, STABLE_HORSE_BUY_RATIO, targetBribe,
  targetCurve, ticketPrice, normaliseRegionId,
} from '../../src/economy';
import { createInventory, receiveFreshNotesShim } from './shim';
import { loadData } from '../helpers/data';
import { ports, rules } from './fixtures';

const eco = loadData('systems/economy.json');
const law = loadData('systems/law.json');
const within = (v: number, [lo, hi]: number[]) => v >= lo! && v <= hi!;

describe('robbery (11.6, 14.3)', () => {
  it('store: till $8-$40 in 6 s; safe adds $20-$80 and 12 s; 7-day cooldown per store', () => {
    const st = createEconomyState();
    const rng = new Rng(1);
    const a = robStore(eco, st, 'adequate:general_store', 'big_lonesome', 10, rng);
    expect(within(a.haul.cash_c, [800, 4000])).toBe(true);
    expect(a.time_s).toBe(6);
    expect(robStore(eco, st, 'adequate:general_store', 'big_lonesome', 16, rng).reason).toBe('cooldown');
    const b = robStore(eco, st, 'adequate:general_store', 'big_lonesome', 17, rng, { safe: true });
    expect(within(b.haul.cash_c, [2800, 12000])).toBe(true);
    expect(b.time_s).toBe(18);
    expect(a.heat).toMatchObject({ crime: 'robbery_store', base_bounty_c: 4000, tier_added: 3, report: 'owner' });
    expect(law.crimes.find((c: { id: string }) => c.id === 'robbery_store').bounty_c).toBe(4000);
  });
  it('shotgun chance is 25% at courage 0.5, scales with courage', () => {
    let hits = 0;
    for (let i = 0; i < 4000; i++) if (robStore(eco, createEconomyState(), 's', 'r', 0, new Rng(i), { safe: true }).shotgun) hits++;
    expect(hits / 4000).toBeGreaterThan(0.22);
    expect(hits / 4000).toBeLessThan(0.28);
    let none = 0;
    for (let i = 0; i < 500; i++) if (robStore(eco, createEconomyState(), 's', 'r', 0, new Rng(i), { safe: true, courage: 0 }).shotgun) none++;
    expect(none).toBe(0);
  });
  it('stagecoach types: passenger 3-6 x $2-$30 + jewellery; mail draft $20-$100 at 20%; strongbox $80-$400 with 1-3 guards', () => {
    for (let i = 0; i < 300; i++) {
      const p = robStagecoach(eco, 'passenger', 'big_lonesome', new Rng(i));
      expect(within(p.haul.cash_c, [600, 18000])).toBe(true);
      const s = robStagecoach(eco, 'strongbox', 'big_lonesome', new Rng(i));
      expect(within(s.haul.cash_c, [8000, 40000])).toBe(true);
      expect(within(s.guards!, [1, 3])).toBe(true);
      const m = robStagecoach(eco, 'mail', 'big_lonesome', new Rng(i));
      expect(m.haul.cash_c === 0 || within(m.haul.cash_c, [2000, 10000])).toBe(true);
    }
  });
  it('trains: none before Ch3; per-robbery range by chapter; +2 guards for 3 days on a line; H.T. property has no bounty but Trail +20, Dossier +3, gang Hunch -3', () => {
    const st = createEconomyState();
    expect(robTrain(eco, st, 'l', 'big_lonesome', 2, 0, new Rng(1)).reason).toBe('not_yet');
    const a = robTrain(eco, st, 'l', 'big_lonesome', 3, 0, new Rng(1));
    expect(within(a.haul.cash_c, [30000, 90000])).toBe(true);
    expect(a.extra_guards).toBe(0);
    const b = robTrain(eco, st, 'l', 'big_lonesome', 5, 2, new Rng(2), { ht: true, gangOnJob: ['chr_a', 'chr_b'] });
    expect(within(b.haul.cash_c, [60000, 200000])).toBe(true);
    expect(b.extra_guards).toBe(2);
    expect(b.heat).toMatchObject({ base_bounty_c: 0, tier_added: 2, ht_property: true });
    expect(b.heat!.effects).toEqual([
      { kind: 'trail', region: 'big_lonesome', delta: 20 },
      { kind: 'dossier', delta: 3 },
      { kind: 'hunch', member: 'chr_a', delta: -3, reason: 'robbed_ht' },
      { kind: 'hunch', member: 'chr_b', delta: -3, reason: 'robbed_ht' },
    ]);
  });
  it('banks: from Ch3, vault by chapter, 30-day cooldown, Tier by entry', () => {
    const st = createEconomyState();
    expect(robBank(eco, st, 'b', 'r', 2, 0, 'drill', new Rng(1)).reason).toBe('not_yet');
    const a = robBank(eco, st, 'b', 'r', 4, 0, 'drill', new Rng(1));
    expect(within(a.haul.cash_c, [80000, 150000])).toBe(true);
    expect(a.tier_at_start).toBe(2);
    expect(a.time_s).toBe(60);
    expect(robBank(eco, st, 'b', 'r', 4, 29, 'drill', new Rng(1)).reason).toBe('cooldown');
    const c = robBank(eco, st, 'b', 'r', 7, 30, 'dynamite', new Rng(1));
    expect(within(c.haul.cash_c, [150000, 300000])).toBe(true);
    expect(c.tier_at_start).toBe(3);
  });
  it('mansions: night only, $100-$600 as jewellery to fence', () => {
    expect(burgleMansion(eco, 'buttermilk_valley', false, new Rng(1)).reason).toBe('daytime');
    const m = burgleMansion(eco, 'buttermilk_valley', true, new Rng(1));
    expect(within(m.haul.items[0]!.count, [10, 60])).toBe(true);
  });
  it('gang split 40/30/30 with remainders to the Kitty; solo 100%; found-on-the-job notes up to $200 wash 1:1', () => {
    expect(splitHaul(eco, 10001, { gangJob: true })).toMatchObject({ kitty_c: 4001, cash_c: 3000, others_c: 3000 });
    expect(splitHaul(eco, 10000, { gangJob: true, extraKitty_c: 1000 })).toMatchObject({ kitty_c: 5000, cash_c: 2000 });
    expect(splitHaul(eco, 10000, { gangJob: false })).toMatchObject({ kitty_c: 0, cash_c: 10000 });
    const s = splitHaul(eco, 10000, { gangJob: true, stashNotes_c: 20000 });
    expect(s.cash_c).toBe(23000);
    expect(s.effects).toEqual([]);
    expect(splitHaul(eco, 10000, { gangJob: true, stashNotes_c: 20001 }).effects.length).toBe(1);
  });
  it('heat descriptors match law.json crime rows', () => {
    for (const [crime, id] of [['robbery_stagecoach', 'robbery_stagecoach'], ['robbery_train', 'robbery_train'], ['robbery_bank', 'robbery_bank']] as const) {
      const row = law.crimes.find((c: { id: string }) => c.id === id);
      expect(heatFor(crime, false, 'r').base_bounty_c).toBe(row.bounty_c);
      expect(heatFor(crime, false, 'r').tier_added).toBe(row.tier_added);
    }
  });
});

describe('bounty hunting (11.8, 8.6)', () => {
  const bh = eco.bounty_hunting;
  it('3 posters per region per week, deterministic, rewards inside their tier, whole dollars', () => {
    const a = generatePosters(bh, 'big_lonesome', 4, 9);
    expect(a).toEqual(generatePosters(bh, 'big_lonesome', 4, 9));
    expect(a.length).toBe(3);
    for (let w = 0; w < 50; w++)
      for (const p of generatePosters(bh, 'the_scorch', w, 9, 5)) {
        expect(within(p.reward_c, bh.tiers[p.tier])).toBe(true);
        expect(p.reward_c % 100).toBe(0);
        if (p.tier === 'notorious') expect(p.gimmick).not.toBeNull();
      }
  });
  it('alive 100%, dead 50%, dead-or-alive poster 75%; bribe 50%; hunters delivered $10-$40 each', () => {
    expect(bountyPay(bh, { reward_c: 8000, dead_or_alive: false }, true)).toBe(8000);
    expect(bountyPay(bh, { reward_c: 8000, dead_or_alive: false }, false)).toBe(4000);
    expect(bountyPay(bh, { reward_c: 8000, dead_or_alive: true }, false)).toBe(6000);
    expect(bountyPay(bh, { reward_c: 8000, dead_or_alive: false }, true, 1.25)).toBe(10000);
    expect(targetBribe(bh, { reward_c: 8000 })).toBe(4000);
    expect(within(hunterDeliveryPay(new Rng(3), 3), [3000, 12000])).toBe(true);
  });
});

describe('hunting (11.9)', () => {
  it('start 2 stars; +1 damage class; +1 vitals; -1 over 2 hits; clamp 1..3; Trail Sense floor', () => {
    const h = eco.hunting;
    expect(peltQuality(h, { damage_class_matches: false, vital_hit: false, hits: 1 })).toBe(2);
    expect(peltQuality(h, { damage_class_matches: true, vital_hit: false, hits: 1 })).toBe(3);
    expect(peltQuality(h, { damage_class_matches: true, vital_hit: true, hits: 1 })).toBe(3);
    expect(peltQuality(h, { damage_class_matches: false, vital_hit: false, hits: 3 })).toBe(1);
    expect(peltQuality(h, { damage_class_matches: false, vital_hit: false, hits: 3, pelt_floor: 2 })).toBe(2);
    expect(peltIdFor('wolf')).toBe('pelt_wolf');
    expect(peltIdFor('coyote', 'medium')).toBe('pelt_deer');
    expect(peltIdFor('bear', 'large', true)).toBe('pelt_legendary');
  });
});

describe('laundering Fresh H.T. Notes (7.3)', () => {
  it('fence 75% instantly with Trail +5; jeweller route 80% after a game day; tables 1:1', () => {
    const inv = createInventory(0);
    receiveFreshNotesShim(inv, 50000);
    const f = launderAtFence(inv, 10000, 'big_lonesome', {});
    expect(f).toMatchObject({ ok: true, cash_c: 7500, effects: [{ kind: 'trail', region: 'big_lonesome', delta: 5 }] });
    const st = createEconomyState();
    const j = launderViaJeweller(st, inv, 10000, 0, {});
    expect(j).toMatchObject({ ok: true, cash_c: 8000, ready_day: 1 });
    expect(inv.wallet.cash_c).toBe(7500);
    const pt = ports({ chapter: () => 1 });
    pt.t = 4 * 3600 + 86400;
    economyDailyTick(rules(), st, inv, pt);
    expect(inv.wallet.cash_c).toBe(15500);
    const t = notesBuyIn(inv, 5000, 'faro', 'adequate', new Rng(1), {});
    expect(t.cash_c).toBe(5000);
    expect(inv.wallet.fresh_notes_c).toBe(25000);
    expect(launderAtFence(inv, 999999, 'x', {}).ok).toBe(false);
  });
});

describe('bills, fines, travel (8.7, 8.8, 10.6, 14.2)', () => {
  it('bounty payoff: bounty + $5, x1.25 out of region, -10/20/30% at bands 5/6/7, not while Tier > 0', () => {
    expect(bountyPayoffCost(10000, { otherRegion: false, decencyBand: 4, tier: 0 })).toBe(10500);
    expect(bountyPayoffCost(10000, { otherRegion: true, decencyBand: 4, tier: 0 })).toBe(13125);
    expect(bountyPayoffCost(10000, { otherRegion: false, decencyBand: 7, tier: 0 })).toBe(7350);
    expect(bountyPayoffCost(10000, { otherRegion: false, decencyBand: 4, tier: 1 })).toBeNull();
    expect(bountyPayoffCost(10000, { otherRegion: false, decencyBand: 6, tier: 0 }, law.clearing)).toBe(8400);
    const inv = createInventory(20000);
    const r = payBounty(inv, 'the_scorch', 10000, { otherRegion: false, decencyBand: 4, tier: 0 }, {});
    expect(r.effects[0]).toEqual({ kind: 'bounty', region: 'the_scorch', cents: -10000 });
    expect(inv.wallet.cash_c).toBe(9500);
  });
  it('lawman bribe $10 x Tier, halved in Hickory Hollows, Tier 1-2 and bounty <= $50; jail 10% max $100; C.O.D. 10%', () => {
    expect(lawmanBribeCost(2, 3000, 'big_lonesome')).toBe(2000);
    expect(lawmanBribeCost(2, 3000, 'hickory_hollows')).toBe(1000);
    expect(lawmanBribeCost(3, 3000, 'big_lonesome')).toBeNull();
    expect(lawmanBribeCost(1, 6000, 'big_lonesome')).toBeNull();
    expect(jailCost(50000)).toBe(5000);
    expect(jailCost(500000)).toBe(10000);
    expect(codFee([1700, 2500])).toBe(420);
  });
  it('tickets $0.02/km, min $0.25, first class x3; stash $0.25/day', () => {
    expect(ticketPrice(eco.trains, 5)).toBe(25);
    expect(ticketPrice(eco.trains, 100)).toBe(200);
    expect(ticketPrice(eco.trains, 100, true)).toBe(600);
    expect(stashRent(3)).toBe(75);
  });
  it('horse sales: stable ratio, fair offers 60-110%, papered +20%, bought horses capped below the stable price', () => {
    expect(horseStableOffer({ value_c: 25000, origin: 'bred' })).toBe(25000 * STABLE_HORSE_BUY_RATIO);
    expect(horseStableOffer({ value_c: 25000, origin: 'bred', papered: true })).toBe(15000);
    for (const o of horseFairOffers({ value_c: 25000, origin: 'bred' }, new Rng(4))) expect(within(o, [25000 * FAIR_OFFER_RANGE[0]! - 1, 25000 * FAIR_OFFER_RANGE[1]!])).toBe(true);
    for (const o of horseFairOffers({ value_c: 25000, origin: 'bought', min_stable_price_c: 20000, breeder_rep: 1 }, new Rng(4))) expect(o).toBeLessThan(20000);
  });
});

describe('money curve and chapters', () => {
  it('seven chapters with the doc totals: earned $12,520, spent $10,800, final wallet $1,720', () => {
    const t = targetCurve(eco.money_curve, 7);
    expect(t.length).toBe(7);
    expect(t.reduce((a, c) => a + c.earned_c, 0)).toBe(1252000);
    expect(t.reduce((a, c) => a + c.spent_c, 0)).toBe(1080000);
    expect(t[6]!.wallet_end_c).toBe(172000);
    expect(t.map((c) => c.wallet_end_c)).toEqual([7000, 29000, 55000, 80000, 110000, 130000, 172000]);
    const six = targetCurve(eco.money_curve, 6);
    expect(six.length).toBe(6);
    expect(six[5]!.wallet_end_c).toBe(172000);
  });
  it('income brackets: Ch1-2, Ch3-4, Ch5-7 (ch7 key when present)', () => {
    expect(chapterBand(2)).toBe('ch1_2');
    expect(chapterBand(4)).toBe('ch3_4');
    expect(byChapter(eco.income_targets_per_real_h_c.bounties, 7)).toEqual(eco.income_targets_per_real_h_c.bounties.ch7);
    expect(byChapter(eco.income_per_event_c.bank_small, 7)).toEqual(eco.income_per_event_c.bank_small.ch5_6);
  });
  it('region ids normalise to world.json', () => {
    const canon = ['the_whisperpines', 'big_lonesome'];
    expect(normaliseRegionId('whisperpines', canon)).toBe('the_whisperpines');
    expect(normaliseRegionId('the_big_lonesome', canon)).toBe('big_lonesome');
    expect(normaliseRegionId('atlantis', canon)).toBeNull();
  });
});
