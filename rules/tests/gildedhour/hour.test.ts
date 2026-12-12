/** The Gilded Hour (design/gunplay.md F; DECISIONS D8, D12, D13). */
import { describe, expect, it } from 'vitest';
import { EventBus, Rng } from '../../src/core';
import {
  createGildedHour, stepGildedHour, resolveShot, gildedModifiers, weaponModifiers, isOnTick, worldScaleFor, drainRate, accountRateC, tickIntervalFor, currentTell, consumeValet, grantChain,
  simpleNervePool, type GildedConfig, type GildedState,
} from '../../src/gildedhour';
import { loadData } from '../helpers/data';
import { buildCatalog, createWeapon, stepWeapon, defaultEnv, mapSupply, defaultReserve } from '../../src/weapons';

const DT = 1 / 60;
const cfg = (o: Partial<GildedConfig> = {}): GildedConfig => ({ tier: 1, preset: 'hand', ...o });

function activate(s: GildedState, c: GildedConfig, pool: ReturnType<typeof simpleNervePool>, bus?: EventBus) {
  return stepGildedHour(s, { togglePressed: true }, DT, c, pool, bus);
}

describe('F.1 core rules', () => {
  it('needs 35 Nerve to enter; 1.5 s re-entry cooldown; toggle exits', () => {
    const s = createGildedHour();
    expect(activate(s, cfg(), simpleNervePool(34)).started).toBe(false);
    const pool = simpleNervePool(100);
    expect(activate(s, cfg(), pool).started).toBe(true);
    expect(stepGildedHour(s, { togglePressed: true }, DT, cfg(), pool).ended).toBe(true);
    for (let i = 0; i < 80; i++) stepGildedHour(s, {}, DT, cfg(), pool);
    expect(activate(s, cfg(), pool).started).toBe(false);
    for (let i = 0; i < 20; i++) stepGildedHour(s, {}, DT, cfg(), pool);
    expect(activate(s, cfg(), pool).started).toBe(true);
  });
  it('world scale by preset (Greenhorn 0.30, Hand 0.40, Old Hand 0.55, Purist 0.70), override clamped; player ×1.8 / ×1.25, capped at 1', () => {
    expect(worldScaleFor(cfg({ preset: 'greenhorn' }))).toBe(0.3);
    expect(worldScaleFor(cfg({ preset: 'hand' }))).toBe(0.4);
    expect(worldScaleFor(cfg({ preset: 'old_hand' }))).toBe(0.55);
    expect(worldScaleFor(cfg({ preset: 'purist' }))).toBe(0.7);
    expect(worldScaleFor(cfg({ worldScaleOverride: 0.1 }))).toBe(0.3);
    const s = createGildedHour();
    const out = activate(s, cfg(), simpleNervePool(100));
    expect(out.mods.actionScale).toBeCloseTo(0.72, 9);
    expect(out.mods.moveScale).toBeCloseTo(0.5, 9);
    expect(out.mods.turnMult).toBe(0.8);
    expect(out.mods.goldenStreaks).toBe(true);
    const p = gildedModifiers(createGildedHour(), cfg({ preset: 'purist' }));
    expect(p.worldScale).toBe(1);
    const sp = createGildedHour();
    expect(activate(sp, cfg({ preset: 'purist' }), simpleNervePool(100)).mods.actionScale).toBe(1);
  });
  it('drain 12 × (1 + 0.15 t) per second: about 5.7 s from 100 with no shots; Nerve accounting is exact', () => {
    expect(drainRate(0)).toBe(12);
    expect(drainRate(2)).toBeCloseTo(15.6, 9);
    const pool = simpleNervePool(100);
    const bus = new EventBus();
    let end: { duration_s: number; nerve_spent: number } | null = null;
    bus.on('gunplay.gilded_hour_end', (e) => (end = e));
    const s = createGildedHour();
    activate(s, cfg(), pool, bus);
    let t = 0;
    while (s.active && t < 20) {
      stepGildedHour(s, {}, DT, cfg(), pool, bus);
      t += DT;
    }
    expect(t).toBeGreaterThan(5.5);
    expect(t).toBeLessThan(5.9);
    expect(pool.v).toBe(0);
    expect(end!.nerve_spent).toBeCloseTo(100, 9);
  });
  it('each shot costs 4 Nerve', () => {
    const pool = simpleNervePool(100);
    const s = createGildedHour();
    activate(s, cfg(), pool);
    const before = pool.v;
    stepGildedHour(s, { shots: [{ id: 'a', onTick: false }, { id: 'b', onTick: true }] }, DT, cfg(), pool);
    expect(before - pool.v).toBeCloseTo(8 + drainRate(DT) * DT, 6);
  });
  it('disabled in duels', () => {
    const s = createGildedHour();
    expect(activate(s, cfg({ inDuel: true }), simpleNervePool(100)).started).toBe(false);
  });
});

describe('F.1a the Tick', () => {
  it('ticks every 0.60 s at chain 0, 0.04 s tighter per step to 0.40 at chain 5+', () => {
    expect([0, 1, 2, 5, 6].map(tickIntervalFor)).toEqual([0.6, 0.56, 0.52, 0.4, 0.4].map((x) => expect.closeTo(x, 9)));
    const s = createGildedHour();
    const pool = simpleNervePool(100);
    activate(s, cfg(), pool);
    const ticks: number[] = [];
    let t = DT;
    for (let i = 0; i < 120; i++) {
      for (const off of stepGildedHour(s, {}, DT, cfg(), pool).ticks) ticks.push(t + off);
      t += DT;
    }
    expect(ticks[0]).toBeCloseTo(0.6, 9);
    expect(ticks[1]! - ticks[0]!).toBeCloseTo(0.6, 9);
  });
  it('window ±110 ms (Greenhorn ±150 ms)', () => {
    const s = createGildedHour();
    const pool = simpleNervePool(100);
    activate(s, cfg(), pool);
    const m = gildedModifiers(s, cfg());
    // one step has run since the activation tick
    const since = m.tick.since_s;
    expect(since).toBeCloseTo(DT, 12);
    expect(isOnTick(m, 0.109 - since)).toBe(true);
    expect(isOnTick(m, 0.111 - since)).toBe(false);
    expect(isOnTick(m, 0.6 - since - 0.109)).toBe(true);
    expect(isOnTick(m, 0.6 - since - 0.111)).toBe(false);
    expect(isOnTick(gildedModifiers(s, cfg({ preset: 'greenhorn' })), 0.149 - since)).toBe(true);
  });
  it('chain: +1 per on-tick hit; off-tick shot or miss resets (the Hour continues); ×2 rewards from chain 4; Grand Finale at 6', () => {
    const bus = new EventBus();
    const missed: number[] = [];
    bus.on('gunplay.tick_missed', (e) => missed.push(e.chain_lost));
    const pool = simpleNervePool(100);
    const s = createGildedHour();
    activate(s, cfg(), pool, bus);
    const hit = (id: string, trick: Parameters<typeof resolveShot>[1]['trick'] = null) => {
      pool.v = 100;
      stepGildedHour(s, { shots: [{ id, onTick: true }] }, DT, cfg(), pool, bus);
      return resolveShot(s, { shotId: id, hit: true, trick }, pool, bus);
    };
    hit('1');
    hit('2');
    expect(s.chain).toBe(2);
    stepGildedHour(s, { shots: [{ id: 'x', onTick: false }] }, DT, cfg(), pool, bus);
    expect(s.chain).toBe(0);
    expect(s.active).toBe(true);
    expect(missed).toEqual([2]);
    for (let i = 0; i < 3; i++) hit(`c${i}`);
    expect(hit('hat3', 'hat').trickAlways).toBe(true); // chain now 4: trick always, morale ×1.5
    expect(s.rewardsDoubled).toBe(true);
    pool.v = 50;
    const r = resolveShot(s, { shotId: 'nope', hit: true, trick: 'buckle' }, pool);
    expect(r.nerveGained).toBe(24);
    hit('5');
    hit('6');
    expect(s.chain).toBe(6);
    expect(s.finaleArmed).toBe(true);
    const f = hit('7', 'disarm');
    expect(f.finale).toEqual({ radius_m: 6, stun_s: 1.2, morale: -30 });
    expect(s.chain).toBe(0);
    pool.v = 100;
    stepGildedHour(s, { shots: [{ id: 'm', onTick: true }] }, DT, cfg(), pool, bus);
    hit('n');
    resolveShot(s, { shotId: 'm', hit: false }, pool, bus);
    expect(s.chain).toBe(0);
  });
  it('on-tick shots fire with zero bloom and zero kick (weapons integration)', () => {
    const cat = buildCatalog(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
    const s = createGildedHour();
    const pool = simpleNervePool(100);
    activate(s, cfg({ tier: 2 }), pool);
    const fire = (onTickOffset: number) => {
      const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
      w.bloom = 1;
      const m = { ...gildedModifiers(s, cfg({ tier: 2 })) };
      m.tick = { since_s: onTickOffset, until_s: 0.6 - onTickOffset, window_s: 0.11 };
      return stepWeapon(w, { fire: true, firePressed: true }, DT, { catalog: cat, rng: new Rng(1), supply: mapSupply(defaultReserve(cat, w.defId)), origin: { x: 0, y: 0, z: 0 }, dir: { x: 0, y: 0, z: -1 }, env: defaultEnv(), gilded: weaponModifiers(m) });
    };
    const on = fire(0.05);
    expect(on.shots[0]!.flags.onTick).toBe(true);
    expect(on.recoil.length).toBe(0);
    expect(on.shots[0]!.spread_deg).toBeCloseTo(0.9, 9);
    const off = fire(0.3);
    expect(off.shots[0]!.flags.onTick).toBeUndefined();
    expect(off.recoil[0]!.pitch_deg).toBeCloseTo(6.03 * 0.8, 9); // tier 2: kick ×0.8 off-tick
    expect(off.shots[0]!.spread_deg).toBeCloseTo(1.9, 9);
  });
});

describe('F.2 style refills (gunplay amounts, systems caps)', () => {
  it('trick amounts go through the port with gunplay.* sources, in or out of the Hour; plain kills pay 0', () => {
    const sources: string[] = [];
    const pool = { ...simpleNervePool(0), gain: (n: number, src: string) => (sources.push(`${src}:${n}`), n) };
    const s = createGildedHour();
    for (const t of ['head_shot', 'hat', 'disarm', 'buckle', 'rope', 'ricochet_kill', 'nonlethal_takedown', 'plain_kill'] as const) resolveShot(s, { shotId: t, hit: true, trick: t }, pool);
    expect(sources).toEqual(['gunplay.head_shot:6', 'gunplay.hat:10', 'gunplay.disarm:10', 'gunplay.buckle:12', 'gunplay.rope:15', 'gunplay.ricochet_kill:15', 'gunplay.nonlethal_takedown:8']);
    const m = resolveShot(s, { shotId: 'c', hit: true, trick: 'hat', nerveGainMult: 1.15, trickShotNerveMult: 1.15, bonusNerve: 5 }, simpleNervePool(0, 1000));
    expect(m.nerveGained).toBeCloseTo(10 * 1.15 * 1.15 + 5 * 1.15, 9);
  });
});

describe('F.3 tiers', () => {
  it('tier 2: sway ×0.3, recovery ×2, off-tick kick ×0.8; tiers never raise the Nerve cap', () => {
    const s = createGildedHour();
    const out = activate(s, cfg({ tier: 2 }), simpleNervePool(100));
    expect(weaponModifiers(out.mods)).toMatchObject({ swayMult: 0.3, recoveryMult: 2, offTickKickMult: 0.8 });
    const s1 = createGildedHour();
    expect(weaponModifiers(activate(s1, cfg({ tier: 1 }), simpleNervePool(100)).mods)).toMatchObject({ swayMult: 1, recoveryMult: 1, offTickKickMult: 1 });
  });
  it('tier 3: The Valet does the first reload of each activation (0.2 s)', () => {
    const cat = buildCatalog(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
    const s = createGildedHour();
    const out = activate(s, cfg({ tier: 3 }), simpleNervePool(100));
    expect(out.mods.valet).toBe(true);
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    for (const c of w.chambers) c.r = 'S';
    const ctx = { catalog: cat, rng: new Rng(1), supply: mapSupply(defaultReserve(cat, w.defId)), origin: { x: 0, y: 0, z: 0 }, dir: { x: 0, y: 0, z: -1 }, env: defaultEnv(), gilded: weaponModifiers(out.mods) };
    let consumed = false;
    for (let i = 0; i < 30; i++) consumed = stepWeapon(w, { fire: false, reloadPressed: i === 0 }, DT, ctx).valetConsumed || consumed;
    expect(consumed).toBe(true);
    expect(w.chambers.every((c) => c.r === 'L')).toBe(true);
    consumeValet(s);
    expect(gildedModifiers(s, cfg({ tier: 3 })).valet).toBe(false);
  });
  it('tier 4: tells move every 1.5 s; a tell hit on the tick is chain +2 and rewards ×1.5', () => {
    expect(currentTell('npc_1', 0)).toBe(currentTell('npc_1', 1.49));
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) seen.add(currentTell('npc_1', i * 1.5));
    expect(seen.size).toBe(4);
    const pool = simpleNervePool(100, 1000);
    const s = createGildedHour();
    activate(s, cfg({ tier: 4 }), pool);
    stepGildedHour(s, { shots: [{ id: 't', onTick: true }] }, DT, cfg({ tier: 4 }), pool);
    const r = resolveShot(s, { shotId: 't', hit: true, trick: 'hat', onTell: true }, pool);
    expect(s.chain).toBe(2);
    expect(r.nerveGained).toBe(15);
    grantChain(s, 3);
    expect(s.chain).toBe(3);
  });
  it('tier 5 On the Account: at 0 Nerve the family is billed $2/s doubling every 2 s, cap $64/s; Effects for the charge, the ledger mark, Trail and a gang money deed', () => {
    expect(accountRateC(0)).toBe(200);
    expect(accountRateC(2)).toBe(400);
    expect(accountRateC(4.5)).toBe(800);
    expect(accountRateC(100)).toBe(6400);
    const c5 = cfg({ tier: 5, onTheAccountUnlocked: true, region: 'big_lonesome' });
    const pool = simpleNervePool(40);
    const s = createGildedHour();
    activate(s, c5, pool);
    const effects = [];
    let t = 0;
    while (pool.v > 0) {
      effects.push(...stepGildedHour(s, {}, DT, c5, pool).effects);
      t += DT;
    }
    expect(s.active).toBe(true);
    for (let i = 0; i < Math.round(5 / DT); i++) effects.push(...stepGildedHour(s, { gangInView: i === 100 }, DT, c5, pool).effects);
    expect(s.active).toBe(true);
    expect(gildedModifiers(s, c5).onTheAccount).toBe(true);
    effects.push(...stepGildedHour(s, { togglePressed: true }, DT, c5, pool).effects);
    const custom = effects.filter((e) => e.kind === 'custom') as { kind: 'custom'; type: string; data?: Record<string, unknown> }[];
    const charged = custom.filter((e) => e.type === 'on_the_account' && e.data!.phase === 'charge').reduce((n, e) => n + (e.data!.cents as number), 0);
    // 2 s at $2, 2 s at $4, ~1 s at $8 ≈ $20 (2000 c) give or take a step
    expect(charged).toBeGreaterThan(1900);
    expect(charged).toBeLessThan(2100);
    expect(custom.filter((e) => e.type === 'on_the_account' && e.data!.phase === 'open').length).toBe(1);
    expect(custom.filter((e) => e.type === 'cover_money_deed').length).toBe(1);
    const trail = effects.find((e) => e.kind === 'trail') as { kind: 'trail'; region: string; delta: number };
    expect(trail.region).toBe('big_lonesome');
    expect(trail.delta).toBe(20 + Math.floor(charged / 1000));
    // never the wallet
    expect(effects.some((e) => e.kind === 'money')).toBe(false);
  });
  it('without the unlock flag the Hour simply ends at 0 Nerve', () => {
    const pool = simpleNervePool(40);
    const s = createGildedHour();
    activate(s, cfg({ tier: 5 }), pool);
    let reason: string | undefined;
    for (let i = 0; i < 600 && s.active; i++) reason = stepGildedHour(s, {}, DT, cfg({ tier: 5 }), pool).endReason ?? reason;
    expect(s.active).toBe(false);
    expect(reason).toBe('empty');
  });
  it('events: start {tier, world_scale}, end {duration_s, nerve_spent}', () => {
    const bus = new EventBus();
    const got: unknown[] = [];
    bus.on('gunplay.gilded_hour_start', (e) => got.push(e));
    bus.on('gunplay.gilded_hour_end', (e) => got.push(e));
    const s = createGildedHour();
    const pool = simpleNervePool(100);
    activate(s, cfg({ tier: 2 }), pool, bus);
    stepGildedHour(s, { togglePressed: true }, DT, cfg({ tier: 2 }), pool, bus);
    expect(got[0]).toEqual({ tier: 2, world_scale: 0.4 });
    expect(got[1]).toMatchObject({ duration_s: DT, reason: 'toggle' });
  });
  it('state is plain JSON and deterministic', () => {
    const s = createGildedHour();
    const pool = simpleNervePool(100);
    activate(s, cfg(), pool);
    for (let i = 0; i < 50; i++) stepGildedHour(s, {}, DT, cfg(), pool);
    const copy = JSON.parse(JSON.stringify(s)) as GildedState;
    const p2 = simpleNervePool(pool.v);
    for (let i = 0; i < 50; i++) {
      const a = stepGildedHour(s, {}, DT, cfg(), pool);
      const b = stepGildedHour(copy, {}, DT, cfg(), p2);
      expect(b).toEqual(a);
    }
  });
});
