/** Damage model: C.1 formula and its worked claims, C.2–C.6 effects and states, melee, blasts, hunting, hit roll. */
import { describe, expect, it } from 'vitest';
import { EventBus, Rng, type Effect } from '../../src/core';
import { loadData } from '../helpers/data';
import { buildArsenal, runScenario, shootFigure } from '../../src/ballistics';
import {
  applyBlast,
  applyCrush,
  applyMeleeHit,
  applyMoraleEvent,
  applyProjectileHit,
  baseImpactDamage,
  blastDamageAt,
  canFire,
  cleanKillInputs,
  createDamageState,
  flinchAimErrorDeg,
  hitRollDifficultyMult,
  hogtie,
  minGapBetweenPlayerHitsS,
  moveSpeedMult,
  npcDamageScale,
  npcHitChance,
  peltQuality,
  PROFILES,
  rollNpcHit,
  spreadMult,
  stepDamageState,
  wantsFallBack,
  wantsSurrender,
  ZONE_MULT,
  ZONES,
  type DamageContext,
  type ProjectileHitInput,
} from '../../src/damage';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
const presets = loadData('ai/difficulty.json').presets;

const hit = (zone: string, energyJ: number, extra: Partial<ProjectileHitInput> = {}): ProjectileHitInput => ({
  zone,
  energyJ,
  woundFactor: 1,
  damageMult: 1,
  pellet: false,
  ricocheted: false,
  nonlethal: false,
  ownerId: 1,
  ...extra,
});
const ctx = (seed = 1, extra: Partial<DamageContext> = {}): DamageContext => ({ rng: new Rng(seed), ...extra });
/** Energy that gives exactly `d` torso damage with K = 2.25. */
const eFor = (d: number) => (d / 2.25) ** 2;

describe('C.1 formula', () => {
  it('K sqrt(E) x wound x ammo x zone x armour x difficulty; pellets x0.4; ricochet x0.5', () => {
    expect(baseImpactDamage({ energyJ: 602, woundFactor: 1, damageMult: 1, pellet: false, ricocheted: false })).toBeCloseTo(55.2, 1);
    expect(baseImpactDamage({ energyJ: 400, woundFactor: 4, damageMult: 0.5, pellet: true, ricocheted: true })).toBeCloseTo(2.25 * 20 * 4 * 0.5 * 0.4 * 0.5, 9);
    expect(ZONE_MULT).toMatchObject({ head: 3, torso: 1, arm: 0.55, hand: 0.3, leg: 0.6, buckle: 0.5, hat: 0, held_weapon: 0 });
    expect(blastDamageAt(220, 4.5, 0)).toBe(220);
    expect(blastDamageAt(220, 4.5, 2.25)).toBeCloseTo(110, 9);
    expect(blastDamageAt(150, 4, 4)).toBe(0);
  });

  it('shots to kill a 100 HP outlaw at near range: .38 Long x3, .45 Colt x2, .44-40 rifle x2, .45-70 x1, buckshot within 10 m x1, head x1 any firearm', () => {
    const stk = (w: string, d = 10) => runScenario(arsenal, { weaponId: w, distancesM: [d] }).rows[0]!.torsoShotsToKill100;
    expect(stk('bellweather_swingside')).toBe(3);
    expect(stk('bellweather_arbiter')).toBe(2);
    expect(stk('thackeray_m73_homesteader')).toBe(2);
    expect(stk('gristmill_trapdoor')).toBe(1);
    expect(stk('kettleby_coach_gun', 10)).toBe(1);
    // A.2 #7 / C.1: "a head shot kills with any firearm within its effective range". It holds for every firearm
    // except these (doc/data mismatch, reported): their single-projectile head damage is under 100 at 10 m.
    const KNOWN_SHORT = ['ironbark_navy_conversion', 'kettleby_pocket_persuader', 'kettleby_sparrow_22', 'kettleby_signal_pistol', 'plunkett_parcel_gun'];
    const short: string[] = [];
    for (const w of arsenal.weapons.values()) {
      if (!w.ballistics || !w.default_ammo_id || !['sidearm', 'repeater', 'rifle', 'long_rifle', 'shotgun', 'special'].includes(w.category)) continue;
      const res = runScenario(arsenal, { weaponId: w.id, distancesM: [10, w.effective_range_m ?? 10] });
      if (res.pellets > 1) continue; // pellet loads kill with several pellets in the head
      if (res.rows.some((r) => r.damage.head < 100)) short.push(w.id);
    }
    expect(short.sort()).toEqual([...KNOWN_SHORT].sort());
  });

  it('C.1a time-to-kill data: Arbiter 2 / agent 3, Swingside 4 vs agent, 73 3 vs coated hunter, Quickstep 5 vs hunter', () => {
    const shots = (w: string, hp: number, armour = 1, d = 10) => {
      const torso = runScenario(arsenal, { weaponId: w, distancesM: [d] }).rows[0]!.damage.torso * armour;
      return Math.ceil(hp / torso);
    };
    expect(shots('bellweather_arbiter', 100)).toBe(2);
    expect(shots('thackeray_m73_homesteader', 100)).toBe(2);
    expect(shots('bellweather_arbiter', 120)).toBe(3);
    expect(shots('bellweather_swingside', 120)).toBe(4);
    expect(shots('thackeray_m73_homesteader', 160, 0.9)).toBe(3);
    expect(shots('bellweather_quickstep', 160, 0.9)).toBe(5);
  });
});

describe('zones and comedy hooks (C.2, C.6)', () => {
  it('head: instant death if damage >= HP and never downed', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    const o = applyProjectileHit(s, hit('head', eFor(40)), ctx());
    expect(o.damage).toBeCloseTo(120, 6);
    expect(o.killed).toBe(true);
    expect(s.status).toBe('dead');
  });

  it('hat: no damage, hat off, 1.2 s stop, morale -15 (and -10 for the hit), trick event', () => {
    const bus = new EventBus();
    const tricks: string[] = [];
    bus.on('gunplay.trick', (e) => tricks.push(e.kind));
    const s = createDamageState(2, PROFILES.outlaw);
    const o = applyProjectileHit(s, hit('hat', 500), ctx(1, { bus }));
    expect(o.damage).toBe(0);
    expect(s.hatOn).toBe(false);
    expect(s.stunS).toBeCloseTo(1.2, 9);
    expect(s.morale).toBe(100 - 10 - 15);
    expect(s.hp).toBe(100);
    expect(tricks).toEqual(['hat']);
  });

  it('belt buckle: x0.5, trousers drop, 2.5 s stun, morale -20', () => {
    const s = createDamageState(2, PROFILES.lawman);
    const o = applyProjectileHit(s, hit('buckle', eFor(40)), ctx());
    expect(o.damage).toBeCloseTo(20, 6);
    expect(s.trousersDown).toBe(true);
    expect(s.stunS).toBeCloseTo(2.5, 9);
    expect(canFire(s)).toBe(false);
  });

  it('hand and held weapon disarm 100 % (held weapon deals 0); morale -25; the player is never disarmed', () => {
    const a = createDamageState(2, PROFILES.outlaw);
    expect(applyProjectileHit(a, hit('held_weapon', 600), ctx()).damage).toBe(0);
    expect(a.holdsWeapon).toBe(false);
    expect(a.morale).toBe(100 - 10 - 25);
    const b = createDamageState(3, PROFILES.outlaw);
    expect(applyProjectileHit(b, hit('hand_r', eFor(50)), ctx()).damage).toBeCloseTo(15, 6);
    expect(b.holdsWeapon).toBe(false);
    const p = createDamageState(1, PROFILES.player);
    applyProjectileHit(p, hit('hand_r', 400), ctx());
    expect(p.holdsWeapon).toBe(true);
  });

  it('arm wing at >= 20 (spread x2 for 4 s); at >= 30 a 35 % chance to drop the weapon', () => {
    let drops = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = createDamageState(2, PROFILES.boss);
      applyProjectileHit(s, hit('arm_r', eFor(40 / 0.55)), ctx(seed));
      expect(s.armWingS).toBe(4);
      expect(spreadMult(s)).toBe(2);
      if (!s.holdsWeapon) drops++;
    }
    expect(drops / 400).toBeGreaterThan(0.29);
    expect(drops / 400).toBeLessThan(0.41);
    const light = createDamageState(2, PROFILES.boss);
    applyProjectileHit(light, hit('arm_l', eFor(19 / 0.55)), ctx());
    expect(light.armWingS).toBe(0);
  });

  it('limp at >= 15 (x0.6 for 8 s); a second leg hit within 8 s kneels 3 s, then crawl only', () => {
    const s = createDamageState(2, PROFILES.boss);
    applyProjectileHit(s, hit('leg_l', eFor(20 / 0.6)), ctx());
    expect(moveSpeedMult(s)).toBe(0.6);
    stepDamageState(s, 5, { inCombat: true });
    applyProjectileHit(s, hit('leg_r', eFor(20 / 0.6)), ctx());
    expect(s.kneelS).toBe(3);
    expect(moveSpeedMult(s)).toBe(0);
    stepDamageState(s, 3, { inCombat: true });
    expect(s.crawlOnly).toBe(true);
    expect(moveSpeedMult(s)).toBe(0.2);
  });

  it('stagger: >= 25 damage, 0.15 + 0.01 d s capped at 0.8, knockback 0.002 x impulse; the player never staggers from hits', () => {
    const s = createDamageState(2, PROFILES.boss);
    const bus = new EventBus();
    let knock = 0;
    bus.on('zone_effect', (e) => e.effect === 'stagger' && (knock = e.value));
    applyProjectileHit(s, hit('torso', eFor(30), { impulseNs: 4 }), ctx(1, { bus }));
    expect(s.plates.length).toBe(4); // boss torso hits are absorbed by plates: no stagger
    const t = createDamageState(3, PROFILES.lawman);
    applyProjectileHit(t, hit('torso', eFor(30), { impulseNs: 4 }), ctx(1, { bus }));
    expect(t.staggerS).toBeCloseTo(0.45, 9);
    expect(knock).toBeCloseTo(0.008, 9);
    const u = createDamageState(4, { ...PROFILES.bounty_hunter, maxHp: 1000 });
    applyProjectileHit(u, hit('torso', eFor(200)), ctx());
    expect(u.staggerS).toBeCloseTo(0.8, 9);
    const p = createDamageState(1, PROFILES.player);
    applyProjectileHit(p, hit('torso', eFor(60)), ctx());
    expect(p.staggerS).toBe(0);
    // Rock salt forces a stagger with its extra seconds.
    const v = createDamageState(5, PROFILES.outlaw);
    applyProjectileHit(v, hit('torso', eFor(5), { staggerAdd: 1, nonlethal: true, pellet: true }), ctx());
    expect(v.staggerS).toBeCloseTo(0.15 + 0.01 * 2.25 * Math.sqrt(eFor(5)) * 0.4 + 1, 6);
  });

  it('flinch on any hit: +3 deg decaying over 0.5 s', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    applyProjectileHit(s, hit('leg_l', 50), ctx());
    expect(flinchAimErrorDeg(s)).toBeCloseTo(3, 9);
    stepDamageState(s, 0.25, { inCombat: true });
    expect(flinchAimErrorDeg(s)).toBeCloseTo(1.5, 9);
  });
});

describe('downed, death, nonlethal (C.3)', () => {
  it('non-head hit to 0 with overflow < 25 downs a bandit for 8 s, then death unless hogtied', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    applyProjectileHit(s, hit('torso', eFor(90)), ctx(3));
    const o = applyProjectileHit(s, hit('torso', eFor(20)), ctx(3));
    expect(o.downed).toBe(true);
    expect(s.status).toBe('downed');
    expect(spreadMult(s)).toBe(3);
    stepDamageState(s, 7.9, { inCombat: true });
    expect(s.status).toBe('downed');
    stepDamageState(s, 0.2, { inCombat: true });
    expect(s.status).toBe('dead');
    const t = createDamageState(3, PROFILES.outlaw);
    applyProjectileHit(t, hit('torso', eFor(110)), ctx(3));
    hogtie(t);
    stepDamageState(t, 30, { inCombat: false });
    expect(t.status).toBe('downed');
  });

  it('overflow >= 25 kills outright; any hit on a downed figure kills; bosses and the player are never downed', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    expect(applyProjectileHit(s, hit('torso', eFor(130)), ctx()).killed).toBe(true);
    const b = createDamageState(3, { ...PROFILES.boss, plates: 0, maxHp: 50 });
    expect(applyProjectileHit(b, hit('torso', eFor(55)), ctx()).killed).toBe(true);
    const d = createDamageState(4, PROFILES.outlaw);
    applyProjectileHit(d, hit('torso', eFor(105)), ctx(5));
    expect(d.status).toBe('downed');
    expect(applyProjectileHit(d, hit('leg_l', eFor(5)), ctx()).killed).toBe(true);
  });

  it('40 % of downed figures toss the gun and surrender', () => {
    let n = 0;
    for (let seed = 1; seed <= 500; seed++) {
      const s = createDamageState(2, PROFILES.outlaw);
      applyProjectileHit(s, hit('torso', eFor(105)), ctx(seed));
      if (s.surrendered) n++;
    }
    expect(n / 500).toBeGreaterThan(0.34);
    expect(n / 500).toBeLessThan(0.46);
  });

  it('nonlethal floors HP at 1 and knocks down for 6 s below 25 HP; morale -20 plus wax extra', () => {
    const s = createDamageState(2, PROFILES.plunkett_agent);
    applyProjectileHit(s, hit('torso', eFor(100), { nonlethal: true }), ctx());
    expect(s.hp).toBe(20);
    expect(s.knockdownS).toBe(6);
    applyProjectileHit(s, hit('head', eFor(100), { nonlethal: true, moraleHitAdd: 10 }), ctx());
    expect(s.hp).toBe(1);
    expect(s.status).toBe('alive');
    expect(s.morale).toBe(100 - 30 - 40);
    // Birdshot is nonlethal to humans beyond 25 m, lethal to animals.
    const h = createDamageState(3, PROFILES.thug);
    applyProjectileHit(h, hit('head', eFor(100), { nonlethalBeyondM: 25, distanceM: 30 }), ctx());
    expect(h.status).toBe('alive');
    const deer = createDamageState(4, PROFILES.medium_game);
    applyProjectileHit(deer, hit('animal_head', eFor(100), { nonlethalBeyondM: 25, distanceM: 30 }), ctx());
    expect(deer.status).toBe('dead');
  });

  it('bleed: 2 HP/s for 10 s, stacks to 3, morale -10 per stack; batching-independent', () => {
    const run = (dts: number[]) => {
      const s = createDamageState(2, { ...PROFILES.outlaw, maxHp: 200 });
      for (let i = 0; i < 4; i++) applyProjectileHit(s, hit('leg_l', 50, { bleedChanceAdd: 1 }), ctx(i));
      let t = 0;
      let i = 0;
      while (t < 12 - 1e-9) {
        const dt = dts[i++ % dts.length]!;
        stepDamageState(s, dt, { inCombat: true });
        t += dt;
      }
      return s;
    };
    const a = run([1 / 60]);
    const b = run([0.5, 0.25, 0.25]);
    expect(a.bleeds.length).toBe(0);
    const direct = 4 * 2.25 * Math.sqrt(50) * 0.6;
    expect(a.hp).toBeCloseTo(200 - direct - 3 * 2 * 10, 6);
    expect(b.hp).toBeCloseTo(a.hp, 6);
  });

  it('morale: recovery +2/s only out of combat; fall back below 40, surrender below 15; external hooks', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    applyMoraleEvent(s, 'leader_downed');
    applyMoraleEvent(s, 'ally_downed');
    expect(s.morale).toBe(40);
    applyMoraleEvent(s, 'grand_finale');
    expect(wantsFallBack(s)).toBe(true);
    expect(wantsSurrender(s)).toBe(true);
    stepDamageState(s, 10, { inCombat: true });
    expect(s.morale).toBe(10);
    stepDamageState(s, 10, { inCombat: false });
    expect(s.morale).toBe(30);
  });
});

describe('the player', () => {
  it('150 HP (cap 180 from data), NPC damage x difficulty from data, 149 body cap, health Effect to systems', () => {
    const player = loadData('systems/player.json').pools.health;
    expect(PROFILES.player.maxHp).toBe(player.base);
    const p = createDamageState(1, { ...PROFILES.player, maxHp: player.max }, player.base);
    expect(p.hp).toBe(150);
    const effects: Effect[] = [];
    const sink = { apply: (e: Effect) => effects.push(e) };
    const purist = npcDamageScale(presets, 'purist');
    expect(purist).toBe(1);
    expect(npcDamageScale(presets, 'hand')).toBe(0.5);
    const o = applyProjectileHit(p, hit('torso', eFor(400)), ctx(1, { difficultyMult: purist, effects: sink }));
    expect(o.damage).toBe(149);
    expect(p.hp).toBe(1);
    expect(effects).toEqual([{ kind: 'health', delta: -149 }]);
    const q = createDamageState(1, PROFILES.player);
    expect(applyProjectileHit(q, hit('head', eFor(60)), ctx(1, { difficultyMult: purist })).killed).toBe(true);
  });
});

describe('armour, plates, horses, animals', () => {
  it("bounty hunter's coat x0.9 on the torso only; boss plates absorb torso hits until broken", () => {
    const h = createDamageState(2, PROFILES.bounty_hunter);
    expect(applyProjectileHit(h, hit('torso', eFor(50)), ctx()).damage).toBeCloseTo(45, 6);
    expect(applyProjectileHit(h, hit('leg_l', eFor(50)), ctx()).damage).toBeCloseTo(30, 6);
    const b = createDamageState(3, PROFILES.boss);
    applyProjectileHit(b, hit('torso', eFor(50)), ctx());
    expect(b.hp).toBe(500);
    applyProjectileHit(b, hit('torso', eFor(50)), ctx());
    expect(b.plates.length).toBe(3);
    applyProjectileHit(b, hit('head', eFor(10)), ctx());
    expect(b.hp).toBe(470);
  });

  it('horse zones (C.4): buck over 60 body damage, fall at leg >= 40, saddlebag and reins', () => {
    const bus = new EventBus();
    const fx: string[] = [];
    bus.on('zone_effect', (e) => fx.push(e.effect));
    const h = createDamageState(9, PROFILES.horse);
    expect(h.maxHp).toBe(250);
    expect(applyProjectileHit(h, hit('horse_head', eFor(10)), ctx(1, { bus })).damage).toBeCloseTo(25, 6);
    applyProjectileHit(h, hit('horse_body', eFor(61)), ctx(1, { bus }));
    applyProjectileHit(h, hit('horse_leg_fl', eFor(40 / 0.7)), ctx(1, { bus }));
    applyProjectileHit(h, hit('saddlebag', 400), ctx(1, { bus }));
    applyProjectileHit(h, hit('tack', 400), ctx(1, { bus }));
    expect(fx).toEqual(expect.arrayContaining(['buck', 'horse_fall', 'rider_thrown', 'saddlebag_cut', 'reins_cut']));
    expect(h.panicS).toBe(3);
  });

  it('animals (C.5): multipliers by size; hunting inputs; pelt quality', () => {
    const small = createDamageState(1, PROFILES.small_game);
    expect(applyProjectileHit(small, hit('animal_head', eFor(4)), ctx()).damage).toBeCloseTo(4, 6);
    const bear = createDamageState(2, PROFILES.large_game);
    expect(applyProjectileHit(bear, hit('animal_head', eFor(10)), ctx()).damage).toBeCloseTo(12, 6);
    expect(applyProjectileHit(bear, hit('animal_vitals', eFor(10)), ctx()).damage).toBeCloseTo(20, 6);
    const deer = createDamageState(3, PROFILES.medium_game);
    applyProjectileHit(deer, hit('animal_vitals', 900, { ammoId: 'c44_40_standard', shotId: 1 }), ctx());
    const k = cleanKillInputs(deer);
    expect(k).toMatchObject({ size: 'medium', firstZone: 'animal_vitals', firstAmmoId: 'c44_40_standard', maxEnergyJ: 900, anyPellet: false });
    expect(peltQuality('medium', [{ energyJ: 900, pellet: false, shotId: 1 }])).toBe(1);
    expect(peltQuality('medium', [{ energyJ: 2250, pellet: false, shotId: 1 }])).toBeCloseTo(0.85, 9);
    expect(peltQuality('medium', [{ energyJ: 900, pellet: false, shotId: 1 }, { energyJ: 900, pellet: false, shotId: 2 }])).toBeCloseTo(0.8, 9);
    const pellets = Array.from({ length: 9 }, () => ({ energyJ: 200, pellet: true, shotId: 7 }));
    expect(peltQuality('medium', pellets)).toBeCloseTo(0.7, 9);
    expect(peltQuality('small', pellets)).toBe(1);
  });
});

describe('melee, blasts, crush', () => {
  it('melee: fixed damage, block x0.3, cane disarm 60 %, skillet knockout 50 % on the head, nonlethal floor', () => {
    const s = createDamageState(2, PROFILES.outlaw);
    expect(applyMeleeHit(s, { damage: 70, sourceId: 1, blocked: true }, ctx()).damage).toBeCloseTo(21, 9);
    let disarms = 0;
    let kos = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const a = createDamageState(2, PROFILES.outlaw);
      applyMeleeHit(a, { damage: 30, sourceId: 1, disarmChance: 0.6, hatFlick: true, nonlethal: true, staggerS: 0.8 }, ctx(seed));
      if (!a.holdsWeapon) disarms++;
      expect(a.hatOn).toBe(false);
      expect(a.staggerS).toBe(0.8);
      const b = createDamageState(3, PROFILES.outlaw);
      applyMeleeHit(b, { damage: 25, sourceId: 1, zone: 'head', knockoutChanceHead: 0.5, nonlethal: true }, ctx(seed + 1000));
      if (b.knockdownS > 0) kos++;
    }
    expect(disarms / 400).toBeGreaterThan(0.53);
    expect(disarms / 400).toBeLessThan(0.67);
    expect(kos / 400).toBeGreaterThan(0.43);
    expect(kos / 400).toBeLessThan(0.57);
    const c = createDamageState(4, { ...PROFILES.outlaw, maxHp: 30 });
    applyMeleeHit(c, { damage: 55, sourceId: 1, nonlethal: true }, ctx());
    expect(c.hp).toBe(1);
  });

  it('blasts fall off linearly, may stagger the player, self-inflicted at 60 %; chandelier 80 + 2 s stun', () => {
    const p = createDamageState(1, PROFILES.player);
    const o = applyBlast(p, { centreDamage: 220, radiusM: 4.5, distanceM: 2.25, sourceId: 1, selfInflicted: true }, ctx());
    expect(o.damage).toBeCloseTo(66, 6);
    expect(p.staggerS).toBeGreaterThan(0);
    const s = createDamageState(2, PROFILES.lawman);
    applyCrush(s, 80, 2, -1, ctx());
    expect(s.hp).toBe(50);
    expect(s.stunS).toBe(2);
  });
});

describe('events and integration with ballistics', () => {
  it('a live round from the pool, applied to a figure, emits damage_dealt, zone_effect and the gunplay.hit contract', () => {
    const { hits } = shootFigure(arsenal, { weaponId: 'bellweather_arbiter', distanceM: 15, aimHeightM: 1.15 });
    const bus = new EventBus();
    const seen: string[] = [];
    const contract: unknown[] = [];
    bus.on('damage_dealt', (e) => seen.push(`dealt:${e.zone}:${e.marker}`));
    bus.on('zone_effect', (e) => seen.push(`fx:${e.effect}`));
    bus.on('gunplay.hit', (e) => contract.push(e));
    const s = createDamageState(7, PROFILES.outlaw);
    const h = hits[0]!;
    applyProjectileHit(s, { ...h, zone: h.zone! }, ctx(1, { bus }));
    expect(seen).toEqual(['fx:flinch', 'dealt:torso:body', 'fx:stagger']);
    expect(contract).toEqual([{ target: 7, zone: 'torso', damage: expect.closeTo(54, 0), nonlethal: false, shooter: 1, weapon_id: 'bellweather_arbiter' }]);
    expect(Object.keys(ZONES).length).toBe(27);
  });

  it('state is plain data and survives JSON', () => {
    const s = createDamageState(2, PROFILES.boss);
    applyProjectileHit(s, hit('leg_l', 900, { bleedChanceAdd: 1 }), ctx());
    const copy = JSON.parse(JSON.stringify(s));
    stepDamageState(s, 3, { inCombat: true });
    stepDamageState(copy, 3, { inCombat: true });
    expect(copy).toEqual(s);
  });
});

describe('K.3 hit roll (AI contract, D42)', () => {
  it('P_hit from distance, effective range and terms; difficulty values come from data', () => {
    const mHand = hitRollDifficultyMult(presets, 'hand');
    expect(mHand).toBe(1);
    expect(hitRollDifficultyMult(presets, 'greenhorn')).toBe(0.7);
    // '73 (effective 120 m) at 20 m, standing: about 0.47 before AI terms.
    const p = npcHitChance({ distanceM: 20, effectiveRangeM: 120, mDiff: mHand });
    expect(p).toBeCloseTo(0.55 * Math.exp(-20 / (40 * (120 / 45))), 9);
    expect(npcHitChance({ distanceM: 20, effectiveRangeM: 120, mCover: 0 })).toBe(0);
    expect(npcHitChance({ distanceM: 20, effectiveRangeM: 120, extraMults: [0.6, 0.5] })).toBeCloseTo(p * 0.3, 9);
  });

  it('the minimum gap between player hits turns an early hit into a miss; the unseen first shot always misses', () => {
    const gap = minGapBetweenPlayerHitsS(presets, 'hand');
    expect(gap).toBeGreaterThan(0);
    expect(rollNpcHit({ pHit: 1, rng: new Rng(1), nowS: 10, lastPlayerHitS: 10 - gap / 2, minGapS: gap })).toEqual({ hit: false, reason: 'hit_spacing' });
    expect(rollNpcHit({ pHit: 1, rng: new Rng(1), nowS: 10, lastPlayerHitS: 10 - gap * 2, minGapS: gap })).toEqual({ hit: true, reason: 'hit' });
    expect(rollNpcHit({ pHit: 1, rng: new Rng(1), nowS: 10, lastPlayerHitS: -Infinity, minGapS: gap, unseenFirstShot: true }).hit).toBe(false);
    expect(rollNpcHit({ pHit: 0, rng: new Rng(1), nowS: 10, lastPlayerHitS: -Infinity, minGapS: 0 }).reason).toBe('roll_miss');
  });
});
