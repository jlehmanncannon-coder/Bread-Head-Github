import { describe, expect, it, vi } from 'vitest';
import { Rng } from '../../src/core';
import { createLegendary, deriveStats, fromTemplate } from '../../src/genetics';
import {
  addOwned,
  addTrainingXp,
  applyLean,
  buckSchedule,
  buyHorse,
  buyerBondLevel,
  capacity,
  classifyLean,
  doctorVisit,
  enterEvent,
  fairOfferFraction,
  insure,
  insuranceClaim,
  keepTamedHorse,
  moveHorse,
  newStable,
  purchasePriceCents,
  saleQuote,
  sellHorse,
  shopStock,
  simulateRace,
  tamingProfile,
  tamingTier,
  valueCents,
  vetCartedBillCents,
  vetHealCents,
  warinessRate,
  xpForNextPoint,
} from '../../src/stable';
import { adult, makeCtx, T, breeds } from './ctx';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

describe('ownership and capacity (§h.11)', () => {
  it('roster 5 slots, paddock from the ranch, picket line of 2, global cap 39 with retired counting half', () => {
    const { ctx, caps } = makeCtx({ roster: 5, paddock: 0 });
    const s = newStable('c', 'w', 0);
    for (let i = 0; i < 5; i++) expect(buyHorse(ctx, s, adult(`r${i}`, 'female'), 10000, 0).ok).toBe(true);
    expect(buyHorse(ctx, s, adult('r5', 'female'), 10000, 0).reason).toBe('no_room');
    expect(moveHorse(ctx, s, 'r0', 'paddock', 0).reason).toBe('no_ranch');
    caps.paddock = 6;
    expect(moveHorse(ctx, s, 'r0', 'paddock', 0).ok).toBe(true);
    expect(buyHorse(ctx, s, adult('r5', 'female'), 10000, 0).ok).toBe(true);
    expect(moveHorse(ctx, s, 'r1', 'camp', 0).ok).toBe(true);
    expect(moveHorse(ctx, s, 'r2', 'camp', 0).ok).toBe(true);
    expect(moveHorse(ctx, s, 'r3', 'camp', 0).reason).toBe('picket_line_full');
    const c = capacity(ctx, s, 0);
    expect([c.roster_used, c.paddock_used, c.camp, c.global_weight]).toEqual([5, 1, 2, 6]);
    const old = adult('old', 'female', 'mustang', {}, -200);
    caps.paddock = 24;
    addOwned(ctx, s, old, 0, 'paddock');
    expect(capacity(ctx, s, 0).global_weight).toBe(6.5);
    expect(buyHorse(makeCtx({ cash: 50 }).ctx, newStable('x', 'w'), adult('p', 'male'), 100, 0).reason).toBe('cannot_afford');
  });
  it('a tamed horse starts at bond 1 with 50 XP, or 0 with 30 XP if lassoed', () => {
    const { ctx } = makeCtx();
    const s = newStable('t', 'w', 0);
    const a = adult('wild1', 'male');
    keepTamedHorse(ctx, s, a, false, 0);
    expect(a.bond_xp).toBe(150);
    const b = adult('wild2', 'male');
    keepTamedHorse(ctx, s, b, true, 0);
    expect(b.bond_xp).toBe(30);
  });
});

describe('selling, vet and insurance', () => {
  it('sale price = value x vendor buy ratio x breeder reputation; bond does not transfer; horse fair 60 to 110%', () => {
    const { ctx, events } = makeCtx();
    const s = newStable('sell', 'w', 0);
    const h = adult('h1', 'male', 'arabian');
    addOwned(ctx, s, h, 0);
    h.bond_xp = 1500;
    const v = valueCents(ctx, s, 'h1', 0);
    const q = saleQuote(ctx, s, 'h1', 0, { kind: 'stable', stableId: 'x' });
    expect(q.price_cents).toBe(Math.round(v * 0.6));
    expect(q.buyer_bond_level).toBe(2);
    expect(buyerBondLevel(300)).toBe(1);
    for (let b = 0; b < 4; b++) {
      const f = fairOfferFraction(s, 'h1', 7, b);
      expect(f).toBeGreaterThanOrEqual(0.6);
      expect(f).toBeLessThan(1.1);
    }
    const r = sellHorse(ctx, s, 'h1', 0, { kind: 'stable', stableId: 'adequate_stable' });
    expect(r.effects).toEqual([{ kind: 'money', cents: q.price_cents, reason: 'horse_sale:h1' }]);
    expect(s.status['h1']).toBe('sold');
    expect(s.book['h1']).toBeDefined(); // stays in the pedigree book
    expect(events.at(-1)!.type).toBe('horse.sold');
    expect(sellHorse(ctx, s, 'h1', 0, { kind: 'stable', stableId: 'x' }).ok).toBe(false);
  });
  it('vet bill 5% of value clamped $5 to $60; heal $5 + 1%; insurance only in Hardcore, never for a horse its owner shot', () => {
    const { ctx } = makeCtx();
    expect(vetCartedBillCents(ctx, 5000)).toBe(500);
    expect(vetCartedBillCents(ctx, 50000)).toBe(2500);
    expect(vetCartedBillCents(ctx, 500000)).toBe(6000);
    expect(vetHealCents(ctx, 50000)).toBe(1000);
    const s = newStable('ins', 'w', 0);
    addOwned(ctx, s, adult('h1', 'female'), 0);
    addOwned(ctx, s, adult('h2', 'female'), 0);
    expect(insure(s, 'h1', 0)).toBe(false);
    s.hardcore = true;
    expect(insure(s, 'h1', 0)).toBe(true);
    expect(insure(s, 'h2', 0)).toBe(true);
    const v = valueCents(ctx, s, 'h1', 0);
    expect(insuranceClaim(ctx, s, 'h1', 0, false)).toEqual([{ kind: 'money', cents: Math.round(v * 0.75), reason: 'horse_insurance:h1' }]);
    expect(insuranceClaim(ctx, s, 'h2', 0, true)).toEqual([]);
  });
});

describe('the horse doctor and training', () => {
  it('a doctor visit charges the price, reveals genotypes and announces discoveries', () => {
    const { ctx, events } = makeCtx();
    const s = newStable('doc', 'w', 0);
    addOwned(ctx, s, adult('h1', 'female', 'paint_horse'), 0);
    const r = doctorVisit(ctx, s, 'h1', 'colour_panel', 0);
    expect(r.effects).toEqual([{ kind: 'money', cents: -4000, reason: 'horse_doctor:colour_panel' }]);
    expect(r.revealed.length).toBe(14);
    expect(events.some((e) => e.type === 'horse.trait_discovered' && e.payload.source === 'doctor')).toBe(true);
  });
  it('training: XP to +1 point = 40 x (1 + current points), scaled by willingness, capped at 12', () => {
    const { ctx } = makeCtx();
    const s = newStable('tr', 'w', 0);
    const h = adult('h1', 'male');
    addOwned(ctx, s, h, 0);
    expect(xpForNextPoint(0)).toBe(40);
    expect(xpForNextPoint(11)).toBe(480);
    const mult = deriveStats(T, { horse: h, nowDay: 0 }).training_rate_mult;
    expect(addTrainingXp(ctx, s, 'h1', 'speed', 40 / mult + 1e-9, 0)).toBe(1);
    expect(addTrainingXp(ctx, s, 'h1', 'speed', 1e6, 0)).toBe(11);
    expect(h.training.points.speed).toBe(12);
  });
});

describe('shows and races', () => {
  it('race sim: the reference-ish horse runs 2400 m in a plausible time; faster stock wins more often', () => {
    const fast = deriveStats(T, { horse: adult('f', 'male', 'thoroughbred'), nowDay: 0 });
    const r = simulateRace(fast, 2400, new Rng(1));
    expect(r.finished).toBe(true);
    expect(r.time_s).toBeGreaterThan(2400 / 18);
    expect(r.time_s).toBeLessThan(2400 / 9);
    const slow = deriveStats(T, { horse: adult('s', 'male', 'shire'), nowDay: 0 });
    let wins = 0;
    for (let i = 0; i < 50; i++) if (simulateRace(fast, 2400, new Rng(i)).time_s < simulateRace(slow, 2400, new Rng(1000 + i)).time_s) wins++;
    expect(wins).toBeGreaterThan(45);
  });
  it('entering an event: placings, purse split, entry fee, records, bond for a win, show_placed event, deterministic', () => {
    const run = () => {
      const m = makeCtx();
      const s = newStable('show', 'w', 0);
      const h = createLegendary(T, breeds, { worldSeed: 1, legendId: 'legend_bankers_folly', uid: 'champ', birthDay: -20 });
      addOwned(m.ctx, s, h, 0);
      return { r: enterEvent(m.ctx, s, { eventId: 'terminus_cup', uid: 'champ', nowDay: 6.5 }), h, events: m.events };
    };
    const { r, h, events } = run();
    expect(r.placings.length).toBe(6);
    for (let i = 1; i < r.placings.length; i++) expect(r.placings[i - 1]!.score).toBeGreaterThanOrEqual(r.placings[i]!.score);
    const expectedPrize = r.place <= 3 ? Math.round(25000 * [0.6, 0.25, 0.15][r.place - 1]!) : 0;
    expect(r.prize_cents).toBe(expectedPrize);
    expect(r.effects[0]).toEqual({ kind: 'money', cents: -200, reason: 'entry:terminus_cup' });
    expect(h.records.races.length).toBe(1);
    expect(h.records.races[0]!.major).toBe(true);
    expect(events.at(-1)!.type).toBe('horse.show_placed');
    expect(run().r).toEqual(r);
    // other event kinds score without throwing
    const m = makeCtx();
    const s = newStable('show2', 'w', 0);
    addOwned(m.ctx, s, adult('x', 'male', 'clydesdale'), 0);
    for (const id of ['prairie_dash', 'scorch_endurance', 'county_fair_halter', 'cattle_cutting', 'log_pull', 'hill_climb']) {
      const res = enterEvent(m.ctx, s, { eventId: id, uid: 'x', nowDay: 24 });
      expect(res.place).toBeGreaterThanOrEqual(1);
    }
    const live = enterEvent(m.ctx, s, { eventId: 'prairie_dash', uid: 'x', nowDay: 27, liveScore: 1e9 });
    expect(live.place).toBe(1);
  });
});

describe('taming numbers (§i.1)', () => {
  it('tiers, windows, Will and temperament pace', () => {
    const legend = createLegendary(T, breeds, { worldSeed: 1, legendId: 'legend_sawdust', uid: 'l', birthDay: -20 });
    expect(tamingTier(T, legend, deriveStats(T, { horse: legend, nowDay: 0 }))).toBe('legendary');
    const p = tamingProfile('fine', 'hot', { settleMult: 1.15 });
    expect([p.tell_window_ms, p.feint_chance, p.will_start]).toEqual([350, 0.1, 120]);
    expect(p.buck_interval_ms[0]).toBeCloseTo(595, 9);
    expect(tamingProfile('common', 'bold').will_start).toBe(120);
    const a = tamingProfile('legendary', 'calm', { assisted: true });
    expect([a.tell_window_ms, a.feint_chance]).toEqual([560, 0]);
    expect(warinessRate({ moving: true, inEyeline: false, crouched: true, runningOrRidingWithin30m: false })).toBe(4);
    expect(warinessRate({ moving: false, inEyeline: true, crouched: false, runningOrRidingWithin30m: false })).toBe(-3);
  });
  it('a clean taming of a common horse takes 8 clean leans (inside the doc 8 to 14 bucks); wrong leans throw', () => {
    const p = tamingProfile('common', 'steady');
    const bucks = buckSchedule('wild7', 0, p);
    expect(buckSchedule('wild7', 0, p)).toEqual(bucks);
    let st = { will: p.will_start, balance: p.balance_start, tamed: false, thrown: false };
    let n = 0;
    for (const b of bucks) {
      const side = b.lurch === 'left' ? 'right' : 'left';
      expect(classifyLean(b.at_ms + 50, side, b)).toBe('clean');
      st = applyLean(st, 'clean', p);
      n++;
      if (st.tamed) break;
    }
    expect(n).toBe(8);
    let w = { will: 100, balance: 50, tamed: false, thrown: false };
    for (let i = 0; i < 3; i++) w = applyLean(w, 'wrong', p);
    expect(w.thrown).toBe(true);
    const b0 = bucks[0]!;
    expect(classifyLean(b0.at_ms - 10, 'left', b0)).toBe('mash');
    expect(classifyLean(null, null, b0)).toBe('none');
  });
});

describe('buying', () => {
  it('shop stock: 4 to 8 horses per vendor per 2 game days, deterministic; papered breeders sell papers', () => {
    const { ctx } = makeCtx();
    const a = shopStock(ctx, 'w', 'adequate_stable', 'big_lonesome', 10.2);
    expect(a.length).toBeGreaterThanOrEqual(4);
    expect(a.length).toBeLessThanOrEqual(8);
    expect(shopStock(ctx, 'w', 'adequate_stable', 'big_lonesome', 11.9).map((x) => x.horse)).toEqual(a.map((x) => x.horse));
    expect(shopStock(ctx, 'w', 'grand_terminus', 'the_gilded_delta', 10).every((x) => x.horse.origin.papered)).toBe(true);
    for (const x of a) expect(x.price_cents).toBe(x.value_cents);
  });
  it('price grows with stats and coat rarity; Biscuit is worth papered Akhal-Teke money', () => {
    const { ctx } = makeCtx();
    const b = fromTemplate(T, breeds, 'horse_biscuit', { uid: 'b', nowDay: 100 });
    const pb = purchasePriceCents(ctx, b, 100, 'x');
    expect(pb.rarity_bits).toBeGreaterThan(5);
    const plain = { ...b, genome: { ...b.genome, special: b.genome.special.map(() => [0, 0] as [number, number]), coat: b.genome.coat.map((p, i) => (i === T.locus['cream']!.index ? ([0, 0] as [number, number]) : p)) } };
    expect(purchasePriceCents(ctx, plain, 100, 'x').price_cents).toBeLessThan(pb.price_cents);
  });
});
