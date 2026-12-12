import { describe, expect, it } from 'vitest';
import { EventBus, SIM_DT } from '../../src/core';
import {
  abuseHorse,
  awardBond,
  awardBondXp,
  brushHorse,
  careFromTime,
  createHorse,
  derive,
  feedHorse,
  levelFromXp,
  neutralTack,
  patHorse,
  pickHorseHooves,
  referenceStats,
  resolveTack,
  shine,
  stableHand,
  unlocksFor,
  xpMultiplier,
  CARE_ITEMS,
  type ApiCtx,
} from '../../src/horse';
import { EAST, ride, rig, tackData } from './helpers';

const DAY = 86400;
const stats = referenceStats({ willingness: 50 });
const fresh = (xp = 0) => createHorse({ id: 'b', bondXp: xp, derived: derive(stats) });
const c = (gameTime: number, extra: Partial<ApiCtx> = {}): ApiCtx => ({ stats, gameTime, ...extra });

describe('bond levels and unlocks (§e.1)', { timeout: 60_000 }, () => {
  it('XP thresholds 0/100/300/700/1400/2500', () => {
    expect([0, 99, 100, 299, 300, 700, 1399, 1400, 2500, 9999].map((x) => levelFromXp(x))).toEqual([0, 0, 1, 1, 2, 3, 3, 4, 5, 5]);
  });
  it('unlocks and recall ranges by level', () => {
    expect([0, 1, 2, 3, 4, 5].map((l) => unlocksFor(l).recallRangeM)).toEqual([100, 150, 250, 400, 600, 2000]);
    expect(unlocksFor(1).standFast).toBe(true);
    expect(unlocksFor(2).easyNow && unlocksFor(2).crabwalk).toBe(true);
    expect(unlocksFor(3).hardPlant && unlocksFor(3).whipAround && unlocksFor(3).rearVault).toBe(true);
    expect(unlocksFor(4).steadyDeck && unlocksFor(4).takeABow).toBe(true);
    expect(unlocksFor(5).secondWind && unlocksFor(5).comeGetMe && unlocksFor(5).standOver && unlocksFor(5).deadToTheWorld).toBe(true);
    expect(unlocksFor(2).crabwalk).toBe(true);
    expect(unlocksFor(5).fearGainMult).toBeCloseTo(0.6, 9);
    expect(unlocksFor(5).throwResistBonus).toBe(25);
    expect(unlocksFor(5).statBonus).toBe(5);
    expect(unlocksFor(5).name).toBe('Kindred');
  });
});

describe('bond growth, caps and decay (§e.2)', { timeout: 60_000 }, () => {
  it('multiplier (0.7 + 0.006 willingness) × tack × glossy × condition', () => {
    const h = fresh();
    expect(xpMultiplier(stats, neutralTack(), h.care, 0)).toBeCloseTo(1.0, 9);
    const hack = resolveTack(tackData(), { bridle: 'bridle_bosal_hackamore' });
    expect(xpMultiplier(stats, hack, h.care, 0)).toBeCloseTo(1.25, 9);
    h.care.glossyUntilGameS = 100;
    expect(xpMultiplier(stats, neutralTack(), h.care, 0)).toBeCloseTo(1.05, 9);
  });
  it('daily cap of 250 XP across all sources', () => {
    const h = fresh();
    let total = 0;
    for (let i = 0; i < 50; i++) total += awardBond(h, 'race', 40, stats, neutralTack(), 1000 + i);
    expect(total).toBeCloseTo(250, 6);
    expect(awardBond(h, 'race', 40, stats, neutralTack(), DAY + 10)).toBeCloseTo(40, 6);
  });
  it('level 5 takes at least 10 game days', () => {
    const h = fresh();
    let days = 0;
    while (h.bond.level < 5) {
      for (let i = 0; i < 20; i++) awardBond(h, 'race', 40, stats, neutralTack(), days * DAY + i);
      days++;
    }
    expect(days).toBeGreaterThanOrEqual(10);
  });
  it('riding: 1 XP per 200 m, capped at 40 per game hour; cruise counts half', () => {
    const r = rig({ stats });
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 60);
    const metres = r.h.odo.total;
    expect(r.h.bond.xp).toBeCloseTo(Math.min(40, Math.floor(metres / 200)), 0);
    const cr = rig({ stats });
    ride(cr, { moveHeld: true, gait: 'canter', desiredHeading: EAST, cruiseToggle: true }, 0.1);
    ride(cr, { desiredHeading: EAST }, 60);
    expect(cr.h.bond.xp).toBeCloseTo(Math.floor((cr.h.odo.total - 0.3) / 400), 0);
  });
  it('pat: +1, 60 s cooldown, 10 per game day', () => {
    let h = fresh();
    let xp = 0;
    for (let i = 0; i < 30; i++) {
      const res = patHorse(h, c(i * 60 * 30));
      h = res.state;
      xp += res.result.xp;
    }
    expect(xp).toBeCloseTo(10, 6);
    let h2 = fresh();
    h2 = patHorse(h2, c(0)).state;
    expect(patHorse(h2, c(30 * 30)).result.xp).toBe(0);
  });
  it('feeding when hungry gives 4 once per day; the favourite treat 10 and a head toss', () => {
    let h = createHorse({ id: 'b', favouriteTreat: 'carrot', derived: derive(stats) });
    h.care.hunger = 50;
    const a = feedHorse(h, 'hay', c(0));
    expect(a.result.xp).toBeCloseTo(4, 1); // × condition (0.9 + 0.1 c)
    a.state.care.hunger = 40;
    const b = feedHorse(a.state, 'oats', c(10));
    expect(b.result.xp).toBe(0);
    const t = feedHorse(b.state, 'carrot', c(20));
    expect(t.result.xp).toBeGreaterThan(9.5); // 10 × glossy (1.05) × condition
    expect(t.result.xp).toBeLessThan(10.6);
    expect(t.result.beat).toBe('happy_head_toss');
    expect(t.state.care.favouriteKnown).toBe(true);
    h = t.state;
    expect(feedHorse(h, 'hay', c(DAY + 5)).result.xp).toBe(0); // not hungry: care only counts when needed
  });
  it('brush when dirty (8, once per half day) and hoof pick when needed (5)', () => {
    const h = fresh();
    h.care.cleanliness = 50;
    const b = brushHorse(h, 1, c(0));
    expect(b.result.xp).toBeCloseTo(8, 6);
    expect(b.state.care.cleanliness).toBe(100);
    b.state.care.cleanliness = 40;
    expect(brushHorse(b.state, 1, c(1000)).result.xp).toBe(0);
    expect(brushHorse(b.state, 1, c(43200 + 1)).result.xp).toBeCloseTo(8 * 1.05, 6); // Glossy from the first brush
    const p = fresh();
    p.care.hooves = 50;
    expect(pickHorseHooves(p, c(0)).result.xp).toBeCloseTo(5, 6);
  });
  it('no decay for absence; abuse costs XP and can drop at most one level', () => {
    let h = fresh(1450);
    expect(h.bond.level).toBe(4);
    const later = careFromTime(h, 30 * DAY, false, false, null);
    expect(later.starvingAbuse).toBe(true);
    expect(h.bond.xp).toBe(1450);
    const r = abuseHorse(h, 'shot', 100, c(0));
    expect(r.state.bond.level).toBe(3);
    h = fresh(800);
    const big = abuseHorse(h, 'shot', 1000, c(0));
    expect(big.state.bond.xp).toBe(700);
    const twice = abuseHorse(fresh(720), 'x', 100, c(0));
    expect(twice.to).toBe(2);
  });
  it('bond level-up event on the bus', () => {
    const bus = new EventBus();
    const seen: any[] = [];
    bus.on('horse.bond_level_up', (e) => seen.push(e));
    awardBondXp(fresh(95), 'race', c(0, { bus }));
    expect(seen).toEqual([{ uid: 'b', from: 0, to: 1 }]);
  });
});

describe('care (§e.3) and condition', { timeout: 60_000 }, () => {
  it('hunger −20 per game day (−35 after 10 km), energy +0.25/h when hitched', () => {
    const h = fresh();
    careFromTime(h, DAY, false, false, null);
    expect(h.care.hunger).toBeCloseTo(80, 6);
    h.care.kmToday = 12;
    careFromTime(h, DAY + DAY / 2, false, false, null);
    expect(h.care.hunger).toBeCloseTo(80 - 17.5, 6);
    h.care.energy = 0;
    careFromTime(h, DAY + DAY / 2 + 3600 * 2, true, false, null);
    expect(h.care.energy).toBeCloseTo(0.5, 6);
  });
  it('energy −0.01 per km at canter or faster, which shortens the stamina arc', () => {
    const r = rig({ stats });
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 150);
    expect(r.h.care.energy).toBeCloseTo(1 - 0.01 * (r.h.odo.fast / 1000), 3);
  });
  it('items: hay +40 hunger, oats +30/+30, tonic full stamina, liniment +100 HP, bandage stops bleeding', () => {
    let h = fresh();
    h.care.hunger = 10;
    h.stamina = 0;
    h.hp = 100;
    h.injuries.bleeding = true;
    h = feedHorse(h, 'hay', c(0)).state;
    expect(h.care.hunger).toBe(50);
    h = feedHorse(h, 'oats', c(1)).state;
    expect(h.care.hunger).toBe(80);
    expect(h.stamina).toBe(40);
    h = feedHorse(h, 'horse_tonic', c(2)).state;
    expect(h.stamina).toBeCloseTo(derive(stats).sMax, 6);
    h = feedHorse(h, 'liniment', c(3)).state;
    expect(h.hp).toBe(200);
    h = feedHorse(h, 'bandage', c(4)).state;
    expect(h.injuries.bleeding).toBe(false);
    expect(CARE_ITEMS.get_up_tonic!.price_c).toBe(300);
  });
  it('glossy after full care: +5% bond gain for a game day', () => {
    let h = fresh();
    h.care.cleanliness = 50;
    h = brushHorse(h, 1, c(100)).state;
    expect(h.care.glossyUntilGameS).toBe(100 + DAY);
  });
  it('stable hand does all care', () => {
    const h = fresh();
    h.care.hunger = h.care.cleanliness = h.care.hooves = 0;
    const s = stableHand(h, c(0));
    expect([s.care.hunger, s.care.cleanliness, s.care.hooves]).toEqual([100, 100, 100]);
  });
  it('shine = (0.35 + 0.65 metallic) × cleanliness/100, × 1.1 glossy, cap 1 (Biscuit clean = 1.0)', () => {
    const h = fresh();
    expect(shine(h, c(0))).toBeCloseTo(0.35, 9);
    expect(shine(h, c(0, { stats: referenceStats({ coat_finish: 'metallic' }) }))).toBeCloseTo(1.0, 9);
    h.care.cleanliness = 50;
    expect(shine(h, c(0, { stats: referenceStats({ coat_finish: 'metallic' }) }))).toBeCloseTo(0.5, 9);
    h.care.glossyUntilGameS = 10;
    expect(shine(h, c(0, { stats: referenceStats({ coat_finish: 'metallic' }) }))).toBeCloseTo(0.55, 9);
  });
  it('travel wears cleanliness and hooves; ironfoot barely wears', () => {
    const t = (iron: boolean) => {
      const r = rig({ stats: referenceStats({ special: { ironfoot: iron } }), terrain: undefined });
      const base = r.ctx.terrain;
      r.ctx.terrain = { obstacles: base.obstacles, sample: (x: number, z: number) => ({ ...base.sample(x, z), surface: 'stone' as const }) };
      ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 120);
      return r.h.care;
    };
    const a = t(false);
    const b = t(true);
    expect(a.hooves).toBeLessThan(100);
    expect(100 - b.hooves).toBeCloseTo((100 - a.hooves) * 0.25, 3);
    expect(a.cleanliness).toBeLessThan(100);
    void SIM_DT;
  });
});
