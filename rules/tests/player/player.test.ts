import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  addFed, addGrime, applyFall, applyPlayerEffect, canSprint, consume, createNervePool, createPlayer, damage, doctorFee, eat, fallDamageFrac,
  fedCeiling, gain, gainFrom, grimePalaverMod, healthCap, nerveCap, outfitById, outfitEffects, playerConfig, resolveDeath, revive,
  setCapBonus, skipTime, spend, spendStamina, statuses, stifleSlip, tickPlayer, WINDED, type DeathContext,
} from '../../src/player';
import { loadData } from '../helpers/data';

const cfg = playerConfig(loadData('systems/player.json'));
const fresh = (d: Parameters<typeof createPlayer>[1] = 'hand') => createPlayer(cfg, d);
const run = (s: ReturnType<typeof fresh>, seconds: number, input = {}) => {
  for (let i = 0; i < seconds * 60; i++) tickPlayer(s, cfg, 1 / 60, input);
};

describe('pools (2.1, BRIEF 10, DECISIONS D7/D37)', () => {
  it('health 150 with cap 180 via Habits; stamina and nerve 100 -> 150', () => {
    const s = fresh();
    expect(s.health).toBe(150);
    expect(healthCap(s, cfg)).toBe(150);
    setCapBonus(s, cfg, { health: 30, stamina: 50, nerve: 50 });
    expect(healthCap(s, cfg)).toBe(180);
    setCapBonus(s, cfg, { health: 999 });
    expect(healthCap(s, cfg)).toBe(180);
    expect(nerveCap(s, cfg)).toBe(150);
  });
  it('health regen 15 HP/s after 5 s on Hand; per-preset numbers', () => {
    const s = fresh();
    damage(s, cfg, 100, 'shot');
    run(s, 4.9);
    expect(s.health).toBeCloseTo(50, 5);
    run(s, 1.1);
    expect(s.health).toBeGreaterThan(50 + 15 * 0.9);
    expect(s.health).toBeLessThan(50 + 15 * 1.2);
    for (const [d, rate, delay] of [['greenhorn', 20, 4], ['old_hand', 10, 6]] as const) {
      const p = fresh(d);
      damage(p, cfg, 100, 'x');
      run(p, delay + 1);
      expect(p.health).toBeCloseTo(50 + rate * 1, 0);
    }
    const purist = fresh('purist');
    damage(purist, cfg, 100, 'x');
    run(purist, 20);
    expect(purist.health).toBe(50);
  });
  it('regen stops at the Fed ceiling (>=60 100%, 30-59 75%, 1-29 55%, 0 40%); greenhorn ignores it', () => {
    const s = fresh();
    for (const [fed, frac] of [[60, 1], [59, 0.75], [30, 0.75], [29, 0.55], [1, 0.55], [0, 0.4]] as const) {
      s.fed = fed;
      expect(fedCeiling(s, cfg)).toBe(frac);
    }
    s.fed = 10;
    damage(s, cfg, 140, 'x');
    run(s, 30);
    expect(s.health).toBeCloseTo(150 * 0.55, 0);
    const g = fresh('greenhorn');
    g.fed = 0;
    expect(fedCeiling(g, cfg)).toBe(1);
  });
  it('stamina: sprint 10/s; regen 20/s after 1 s; x1.25 rested; one-off costs; struggle free; at 0 no sprint', () => {
    const s = fresh();
    run(s, 2, { sprinting: true });
    expect(s.stamina).toBeCloseTo(80, 5);
    run(s, 0.98);
    expect(s.stamina).toBeCloseTo(80, 5);
    run(s, 0.5);
    expect(s.stamina).toBeCloseTo(90, 0);
    s.stamina = 50;
    s.rested_game_s = 3600;
    run(s, 1);
    expect(s.stamina).toBeCloseTo(50 + 25, 0);
    s.stamina = 100;
    spendStamina(s, cfg, 'dive_roll');
    spendStamina(s, cfg, 'melee_light');
    spendStamina(s, cfg, 'melee_heavy');
    spendStamina(s, cfg, 'grapple');
    expect(s.stamina).toBe(100 - 15 - 6 - 14 - 10);
    expect(spendStamina(s, cfg, 'struggle')).toBe(true);
    expect(s.stamina).toBe(55);
    run(s, 10, { sprinting: true });
    expect(s.stamina).toBe(0);
    expect(canSprint(s)).toBe(false);
  });
  it('swimming: fast swim -8/s, normal swim +5/s; wrong clothes x0.75 regen', () => {
    const s = fresh();
    run(s, 1, { fast_swimming: true });
    expect(s.stamina).toBeCloseTo(92, 5);
    run(s, 1, { swimming: true });
    expect(s.stamina).toBeCloseTo(97, 5);
    s.stamina = 0;
    s.outfit = 'outfit_white_tie';
    s.since_stamina_spend_s = 0;
    run(s, 3, { climate: 'hot' });
    expect(s.stamina).toBeCloseTo(20 * 0.75 * 2, 0);
  });
  it('breath 20 s, then drowning 10 HP/s; refills in 3 s', () => {
    const s = fresh();
    run(s, 20, { submerged: true });
    expect(s.health).toBeCloseTo(150, 0);
    run(s, 2, { submerged: true });
    expect(s.health).toBeCloseTo(130, 0);
    run(s, 3);
    expect(s.breath_s).toBeCloseTo(20, 5);
  });
});

describe('Nerve (owner of the pool; interface spend/gain/value/cap)', () => {
  it('spend returns what was spent and never goes below 0; gain caps at cap', () => {
    const s = fresh();
    const pool = createNervePool(s, cfg);
    expect(pool.value).toBe(100);
    expect(pool.cap).toBe(100);
    expect(pool.spend(30, 'gilded_hour')).toBe(30);
    expect(pool.spend(500, 'gilded_hour')).toBe(70);
    expect(pool.value).toBe(0);
    expect(pool.gain(500, 'coffee')).toBe(100);
  });
  it('passive 0.4/s only to 40% of cap', () => {
    const s = fresh();
    s.nerve = 0;
    run(s, 10);
    expect(s.nerve).toBeCloseTo(4, 5);
    run(s, 200);
    expect(s.nerve).toBeCloseTo(40, 5);
  });
  it('data sources: coffee 35, cigar 20 + 0.6/s for 60 s, chew 25, card win 10, fine meal 40, brandy 25, clean outfit 15, hot bath full', () => {
    const s = fresh();
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'coffee')).toBe(35);
    expect(gainFrom(s, cfg, 'chew')).toBe(25);
    expect(gainFrom(s, cfg, 'card_win')).toBe(10);
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'cigar')).toBe(20);
    s.nerve = 50;
    run(s, 60);
    expect(s.nerve).toBeCloseTo(50 + 36, 1);
    run(s, 10);
    expect(s.nerve).toBeCloseTo(86, 1);
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'fine_meal')).toBe(40);
    expect(gainFrom(s, cfg, 'brandy')).toBe(25);
    expect(gainFrom(s, cfg, 'clean_outfit')).toBe(15);
    expect(gainFrom(s, cfg, 'hot_bath')).toBe(20);
    expect(s.nerve).toBe(100);
  });
  it('cooldowns: watch glance 120 s, bravado 25 s', () => {
    const s = fresh();
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'watch_glance')).toBe(15);
    expect(gainFrom(s, cfg, 'watch_glance')).toBe(0);
    run(s, 119);
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'watch_glance')).toBe(0);
    run(s, 1.1);
    expect(gainFrom(s, cfg, 'watch_glance')).toBe(15);
    s.nerve = 0;
    expect(gainFrom(s, cfg, 'bravado')).toBe(12);
    run(s, 24);
    expect(gainFrom(s, cfg, 'bravado')).toBe(0);
    run(s, 1.1);
    expect(gainFrom(s, cfg, 'bravado')).toBe(12);
  });
  it('style events (precise hit, hat, rope, gunplay.*) share +30 per rolling 10 s (D12)', () => {
    const s = fresh();
    s.nerve = 0;
    let got = 0;
    got += gain(s, cfg, 6, 'precise_hit');
    got += gain(s, cfg, 10, 'hat');
    got += gain(s, cfg, 15, 'rope');
    got += gain(s, cfg, 15, 'gunplay.ricochet_kill');
    expect(got).toBe(30);
    run(s, 10.1);
    s.nerve = 0;
    expect(gain(s, cfg, 12, 'style:buckle')).toBe(12);
  });
  it('stifling a slip costs 10; sleep >= 6 h refills', () => {
    const s = fresh();
    s.nerve = 9;
    expect(stifleSlip(s, cfg)).toBe(false);
    s.nerve = 25;
    expect(stifleSlip(s, cfg)).toBe(true);
    expect(s.nerve).toBe(15);
    skipTime(s, cfg, 6, { sleeping: true });
    expect(s.nerve).toBe(100);
  });
  it('announces pool_changed for discrete changes', () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('pool_changed', (e) => seen.push(`${e.pool}:${e.delta}`));
    const s = fresh();
    spend(s, cfg, 10, 'gilded_hour', bus);
    damage(s, cfg, 20, 'shot', bus);
    expect(seen).toEqual(['nerve:-10', 'health:-20']);
  });
});

describe('food, rest, grime (2.2)', () => {
  it('Fed decays 8 per game hour; meals snack 25, stew 60, saloon 70, fine dining 100', () => {
    const s = fresh();
    run(s, 120); // 120 real s = 1 game hour
    expect(s.fed).toBeCloseTo(92, 5);
    s.fed = 0;
    expect(eat(s, cfg, 'snack')).toBe(25);
    expect(eat(s, cfg, 'camp_stew')).toBe(60);
    expect(eat(s, cfg, 'saloon_meal')).toBe(15);
    expect(() => eat(s, cfg, 'caviar')).toThrow();
    const o = fresh('old_hand');
    run(o, 120);
    expect(o.fed).toBeCloseTo(100 - 8 * 1.3, 5);
  });
  it('sleep >= 4 h: Rested for 12 h; < 4 h: none', () => {
    const s = fresh();
    skipTime(s, cfg, 3, { sleeping: true });
    expect(s.rested_game_s).toBe(0);
    skipTime(s, cfg, 4, { sleeping: true });
    expect(s.rested_game_s).toBe(12 * 3600);
    expect(statuses(s, cfg)).toContain('rested');
  });
  it('grime: +1/game h outdoors, brawl 5, swamp 10, mud 15, river wash -50, bath 0; >= 50 shifts Palaver', () => {
    const s = fresh();
    run(s, 240, { outdoors: true });
    expect(s.grime).toBeCloseTo(2, 5);
    addGrime(s, cfg, 'brawl');
    addGrime(s, cfg, 'swamp_swim');
    addGrime(s, cfg, 'mud_roll');
    expect(s.grime).toBeCloseTo(32, 5);
    addGrime(s, cfg, 'mud_roll');
    addGrime(s, cfg, 'mud_roll');
    expect(grimePalaverMod(s, cfg, 'upper')).toBe(-15);
    expect(grimePalaverMod(s, cfg, 'low')).toBe(5);
    addGrime(s, cfg, 'river_wash');
    expect(s.grime).toBeCloseTo(12, 5);
    addGrime(s, cfg, 'bath');
    expect(s.grime).toBe(0);
    s.outfit = 'outfit_trapper_buckskins';
    run(s, 240, { outdoors: true });
    expect(s.grime).toBe(0);
  });
  it('tonics: common +50; fine +100 and +10% cap for 1 game hour, Polish +4 handed to Cover', () => {
    const s = fresh();
    damage(s, cfg, 120, 'x');
    consume(s, cfg, { health: 50 }, 'tonic_common');
    expect(s.health).toBe(80);
    const fx = consume(s, cfg, { health: 100, health_cap_bonus_frac: 0.1, health_cap_bonus_game_h: 1, polish: 4 }, 'tonic_fine');
    expect(healthCap(s, cfg)).toBeCloseTo(165, 5);
    expect(s.health).toBe(165);
    expect(fx).toEqual([{ kind: 'custom', type: 'polish', data: { delta: 4, source: 'tonic_fine' } }]);
    run(s, 120);
    expect(healthCap(s, cfg)).toBe(150);
    expect(s.health).toBe(150);
  });
  it('addFed clamps to 0..100', () => {
    const s = fresh();
    expect(addFed(s, 50, 'x')).toBe(0);
  });
});

describe('outfits', () => {
  it('formal never matches the description and adds Trail; disguises multiply recognition time', () => {
    expect(outfitEffects(outfitById('outfit_white_tie'))).toMatchObject({ never_matches_description: true, adds_agency_trail: true, cover_risk_in_camp: true });
    expect(outfitEffects(outfitById('outfit_disguise_kit')).recognition_mult).toBe(2);
    expect(outfitEffects(outfitById('outfit_theatrical_disguise')).recognition_mult).toBe(4);
    expect(outfitEffects(outfitById('outfit_sheepskin_coat'), 'cold').wrong_for_weather).toBe(false);
    expect(outfitEffects(outfitById('outfit_sheepskin_coat'), 'hot').stamina_regen_mult).toBe(0.75);
  });
});

describe('falls (2.6)', () => {
  it('piecewise linear through the data points; roll adds 2 m; deep water cancels up to 25 m', () => {
    expect(fallDamageFrac(cfg, 4)).toBe(0);
    expect(fallDamageFrac(cfg, 6)).toBeCloseTo(0.13, 9);
    expect(fallDamageFrac(cfg, 7)).toBeCloseTo(0.24, 9);
    expect(fallDamageFrac(cfg, 10)).toBeCloseTo(0.65, 9);
    expect(fallDamageFrac(cfg, 12)).toBe(1);
    expect(fallDamageFrac(cfg, 8, { rolled: true })).toBeCloseTo(0.13, 9);
    expect(fallDamageFrac(cfg, 20, { water_depth_m: 2 })).toBe(0);
    expect(fallDamageFrac(cfg, 30, { water_depth_m: 3 })).toBe(1);
    const s = fresh();
    expect(applyFall(s, cfg, 12).died).toBe(true);
    const t = fresh();
    expect(applyFall(t, cfg, 6).dealt).toBeCloseTo(19.5, 5);
  });
});

describe('death and respawn (2.5)', () => {
  const base: DeathContext = { in_mission: false, agency_encounter: false, cash_c: 10000, doctor_m: 1500, camp_m: 100 };
  it('doctor fee 5% of cash, min $1, max $40, never more than he has', () => {
    expect(doctorFee(cfg, 10000)).toBe(500);
    expect(doctorFee(cfg, 1000)).toBe(100);
    expect(doctorFee(cfg, 200000)).toBe(4000);
    expect(doctorFee(cfg, 50)).toBe(50);
  });
  it('respawn point: doctor within 2 km, else camp within 4 km, else road; 4 game hours', () => {
    expect(resolveDeath(cfg, base)).toMatchObject({ outcome: 'respawn', respawn_at: 'doctor', time_skip_game_h: 4 });
    expect(resolveDeath(cfg, { ...base, doctor_m: 2500, camp_m: 3900 }).respawn_at).toBe('camp');
    expect(resolveDeath(cfg, { ...base, doctor_m: null, camp_m: 9000 }).respawn_at).toBe('road');
  });
  it('wanted: 25% of the region bounty as legal fees, Tier reset; agency saves him; missions restart free', () => {
    const r = resolveDeath(cfg, { ...base, wanted: { region: 'the_scorch', bounty_c: 8000 } });
    expect(r.legal_fee_c).toBe(2000);
    expect(r.tier_reset).toBe(true);
    expect(r.effects).toEqual([{ kind: 'bounty', region: 'the_scorch', cents: -2000 }]);
    expect(resolveDeath(cfg, { ...base, agency_encounter: true, in_mission: true })).toMatchObject({ outcome: 'agency_capture', doctor_fee_c: 0 });
    expect(resolveDeath(cfg, { ...base, in_mission: true })).toMatchObject({ outcome: 'mission_restart', doctor_fee_c: 0, time_skip_game_h: 0 });
  });
  it('D49 Winded: gang mission with a companion within 20 m, once per checkpoint, back at 30% HP', () => {
    const ctx = { ...base, in_mission: true, in_gang_mission: true, companion_m: 15 };
    const r = resolveDeath(cfg, ctx);
    expect(r.outcome).toBe('winded');
    expect(resolveDeath(cfg, { ...ctx, winded_used: true }).outcome).toBe('mission_restart');
    expect(resolveDeath(cfg, { ...ctx, companion_m: 25 }).outcome).toBe('mission_restart');
    const s = fresh();
    damage(s, cfg, 999, 'x');
    const bus = new EventBus();
    let died = 0;
    bus.on('player_died', () => died++);
    revive(s, cfg, r, bus);
    expect(s.health).toBeCloseTo(150 * WINDED.hp_frac, 5);
    expect(died).toBe(1);
  });
});

describe('effects, determinism, save', () => {
  it('handles health and nerve effects only', () => {
    const s = fresh();
    applyPlayerEffect(s, cfg, { kind: 'health', delta: -40 });
    applyPlayerEffect(s, cfg, { kind: 'nerve', delta: -30 });
    applyPlayerEffect(s, cfg, { kind: 'money', cents: 100 });
    expect([s.health, s.nerve]).toEqual([110, 70]);
  });
  it('same inputs, same state; JSON round trip', () => {
    const a = fresh();
    const b = fresh();
    for (const s of [a, b]) {
      damage(s, cfg, 70, 'x');
      run(s, 30, { sprinting: true, outdoors: true });
      gain(s, cfg, 6, 'precise_hit');
    }
    expect(a).toEqual(b);
    expect(JSON.parse(JSON.stringify(a))).toEqual(a);
    expect(statuses(a, cfg)).toContain('winded');
  });
});
