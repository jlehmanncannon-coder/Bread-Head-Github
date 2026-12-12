/**
 * Terminal behaviour: anti-tunnelling (B.9), penetration (B.6), ricochet (B.7), flesh over-penetration, thin props,
 * incendiary, explosive, net and thrown rounds, nonlethal flags and near misses.
 */
import { describe, expect, it } from 'vitest';
import { EventBus, type Vec3 } from '../../src/core';
import { loadData } from '../helpers/data';
import {
  buildArsenal,
  createBallisticsSim,
  fireShot,
  humanRig,
  liveCount,
  listProjectiles,
  localBox,
  MATERIALS,
  resolveLoad,
  resolveLoadById,
  stepBallistics,
  type BallisticsSim,
  type ProjectileLoad,
  type ShotRequest,
} from '../../src/ballistics';
import { TestWorld } from './world';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

type Ev = { type: string; e: any };
function run(sim: BallisticsSim, world: TestWorld, shots: Omit<ShotRequest, 'ownerId' | 'seed'>[], o: { seed?: number; steps?: number; dt?: number } = {}): Ev[] {
  const bus = new EventBus();
  const evs: Ev[] = [];
  for (const t of ['projectile_spawned', 'projectile_hit', 'projectile_penetrated', 'projectile_ricocheted', 'projectile_expired', 'projectile_near_miss', 'projectile_exploded', 'projectile_ignited', 'projectile_netted'])
    bus.on(t, (e: unknown) => evs.push({ type: t, e }));
  shots.forEach((s, i) => fireShot(sim, { ownerId: 1, seed: (o.seed ?? 1) + i, ...s }, { bus }));
  const steps = o.steps ?? 600;
  for (let i = 0; i < steps && liveCount(sim) > 0; i++) stepBallistics(sim, o.dt ?? 1 / 60, { world, bus });
  return evs;
}
const of = (evs: Ev[], type: string) => evs.filter((x) => x.type === type).map((x) => x.e);
const level = (load: ProjectileLoad, origin: Vec3, aim: Vec3 = { x: 1, y: 0, z: 0 }): Omit<ShotRequest, 'ownerId' | 'seed'> => ({ load, origin, aim, zeroRangeM: 0, applySightOffset: false });

/** Fastest launch speed of any weapon x compatible ammunition in the data. */
function fastest(): { load: ProjectileLoad; v: number } {
  let best: { load: ProjectileLoad; v: number } | null = null;
  for (const w of arsenal.weapons.values()) {
    if (!w.ballistics) continue;
    for (const aid of w.compatible_ammo_ids) {
      const load = resolveLoad(w, arsenal.ammo.get(aid)!);
      if (!best || load.muzzleVelocityMps > best.v) best = { load, v: load.muzzleVelocityMps };
    }
  }
  return best!;
}

describe('B.9 anti-tunnelling', () => {
  it('the fastest round in the data never passes a 5 cm steel wall, from any spawn phase or distance', () => {
    const { load, v } = fastest();
    expect(v).toBeGreaterThan(600);
    for (let k = 0; k < 40; k++) {
      const world = new TestWorld();
      const x0 = 3 + k * 0.737; // spawn phase relative to the 120 Hz chords varies
      world.wallX(10, x0, 0.05, 'steel', true);
      const sim = createBallisticsSim(16);
      const evs = run(sim, world, [level(load, { x: 0, y: 1, z: 0 })], { steps: 120 });
      const hits = of(evs, 'projectile_hit');
      expect(hits.length).toBe(1);
      expect(hits[0].colliderId).toBe(10);
      expect(hits[0].point.x).toBeCloseTo(x0, 6);
      expect(of(evs, 'projectile_expired')[0].reason).toBe('stopped');
    }
  });

  it('a 5 cm hardwood wall is penetrated (not skipped) and the exit is 5 cm further on', () => {
    const { load } = fastest();
    const world = new TestWorld();
    world.wallX(10, 7.3, 0.05, 'hardwood', true);
    const evs = run(createBallisticsSim(16), world, [level(load, { x: 0, y: 1, z: 0 })], { steps: 30 });
    const pen = of(evs, 'projectile_penetrated');
    expect(pen.length).toBe(1);
    expect(pen[0].entry.x).toBeCloseTo(7.3, 6);
    expect(pen[0].exit.x - pen[0].entry.x).toBeCloseTo(0.05, 6);
  });

  it('a figure sprinting across the path is caught by testing its previous pose too', () => {
    const load = resolveLoadById(arsenal, 'gristmill_trapdoor');
    // Find when the bullet crosses x = 40, then put the figure there only in the previous pose.
    const world = new TestWorld();
    const rigNow = humanRig(5, { x: 40, y: 0, z: 1.0 }, -Math.PI / 2);
    const rigPrev = humanRig(5, { x: 40, y: 0, z: 0 }, -Math.PI / 2);
    world.rigs.push({ ...rigNow, prevBoxes: rigPrev.boxes });
    const hits = of(run(createBallisticsSim(16), world, [level(load, { x: 0, y: 1.15, z: 0 })], { steps: 30 }), 'projectile_hit');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].targetId).toBe(5);
    expect(hits[0].zone).toBe('torso');
  });
});

describe('B.6 penetration', () => {
  it('.45 Colt through a 25 mm pine wall: E_out = E (1 - C/P), deflected within 1 + 3 C/P deg', () => {
    const load = resolveLoadById(arsenal, 'bellweather_arbiter');
    for (let seed = 1; seed <= 20; seed++) {
      const world = new TestWorld();
      world.wallX(10, 5, 0.025, 'pine');
      world.wallX(11, 20, 1, 'stone', false);
      const evs = run(createBallisticsSim(8), world, [level(load, { x: 0, y: 1, z: 0 })], { seed });
      const pen = of(evs, 'projectile_penetrated')[0];
      const E = pen.energyInJ;
      const P = (2 * E) / (load.diameterM * 1000);
      const C = 1.0 * 25;
      expect(pen.energyOutJ).toBeCloseTo(E * (1 - C / P), 6);
      const stop = of(evs, 'projectile_hit').find((h: any) => h.colliderId === 11);
      expect(stop).toBeTruthy();
      // Deflection angle from the exit point to the next impact.
      const d = { x: stop.point.x - pen.exit.x, y: stop.point.y - pen.exit.y, z: stop.point.z - pen.exit.z };
      const angleDeg = (Math.atan(Math.abs(d.z) / d.x) * 180) / Math.PI;
      expect(angleDeg).toBeLessThanOrEqual(1 + (3 * C) / P + 0.01);
    }
  });

  it('brick 100 mm stops a .45 Colt; steel stops even the .577 at point-blank (never penetrates)', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const w1 = new TestWorld();
    w1.wallX(10, 5, 0.1, 'brick');
    expect(of(run(createBallisticsSim(8), w1, [level(colt, { x: 0, y: 1, z: 0 })]), 'projectile_penetrated').length).toBe(0);
    const express = resolveLoadById(arsenal, 'pomfrey_express_double');
    const w2 = new TestWorld();
    w2.wallX(10, 1, 0.001, 'steel');
    const evs = run(createBallisticsSim(8), w2, [level(express, { x: 0, y: 1, z: 0 })]);
    expect(of(evs, 'projectile_penetrated').length).toBe(0);
    expect(of(evs, 'projectile_hit')[0].outcome).toBe('stopped');
  });

  it('at most 3 surfaces are penetrated; the 4th stops the round', () => {
    const load = resolveLoadById(arsenal, 'nordvik_side_gate');
    const world = new TestWorld();
    for (let i = 0; i < 6; i++) world.wallX(10 + i, 5 + i * 2, 0.004, 'glass');
    const evs = run(createBallisticsSim(8), world, [level(load, { x: 0, y: 1, z: 0 })]);
    expect(of(evs, 'projectile_penetrated').length).toBe(3);
    expect(of(evs, 'projectile_hit').length).toBe(4);
    expect(of(evs, 'projectile_hit')[3].outcome).toBe('stopped');
    expect(of(evs, 'projectile_hit')[0].outcome).toBe('shattered');
  });

  it('volumes use the reverse exit cast: 30 cm of water stops a .45 Colt, 10 cm of hay does not', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const water = new TestWorld();
    water.wallX(10, 5, 0.3, 'water', false);
    // Steep entry so it does not skip off the water.
    expect(of(run(createBallisticsSim(8), water, [level(colt, { x: 0, y: 1, z: 0 })]), 'projectile_penetrated').length).toBe(0);
    const hay = new TestWorld();
    hay.wallX(10, 5, 0.1, 'hay', false);
    const pen = of(run(createBallisticsSim(8), hay, [level(colt, { x: 0, y: 1, z: 0 })]), 'projectile_penetrated');
    expect(pen.length).toBe(1);
    expect(pen[0].thicknessM).toBeCloseTo(0.1, 6);
  });

  it('destructible blocks take K sqrt(E) (zone 1, no difficulty) and report destruction against their HP', () => {
    const load = resolveLoadById(arsenal, 'bellweather_arbiter');
    const world = new TestWorld();
    world.wallX(10, 5, 0.025, 'pine', true, 20, 40);
    const h = of(run(createBallisticsSim(8), world, [level(load, { x: 0, y: 1, z: 0 })]), 'projectile_hit')[0];
    expect(h.blockDamage).toBeCloseTo(2.25 * Math.sqrt(h.energyJ), 6);
    expect(h.blockDestroyed).toBe(true);
  });
});

describe('B.7 ricochet', () => {
  const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
  function graze(load: ProjectileLoad, angleDeg: number, seed: number, mat = 'stone') {
    const world = new TestWorld();
    world.ground = { y: 0, material: mat };
    const a = (angleDeg * Math.PI) / 180;
    return run(createBallisticsSim(8), world, [{ load, origin: { x: 0, y: 2, z: 0 }, aim: { x: Math.cos(a), y: -Math.sin(a), z: 0 }, zeroRangeM: 0, applySightOffset: false }], { seed, steps: 300 });
  }

  it('steep hits never ricochet; grazing hits on stone ricochet with p = 0.9 (1 - a/a_c)', () => {
    let n = 0;
    for (let s = 1; s <= 200; s++) n += of(graze(colt, 25, s), 'projectile_ricocheted').length;
    expect(n).toBe(0);
    let r = 0;
    const N = 400;
    for (let s = 1; s <= N; s++) r += of(graze(colt, 4.5, s), 'projectile_ricocheted').length > 0 ? 1 : 0;
    // Gravity steepens the 4.5 deg launch slightly by impact; p is about 0.9 * (1 - 4.6/18) = 0.67.
    expect(r / N).toBeGreaterThan(0.55);
    expect(r / N).toBeLessThan(0.78);
  });

  it('outgoing speed is v (0.5 + 0.3 (1 - a/a_c)), elevation 0.6 a, yaw within +-5 deg; damage flag set', () => {
    for (let s = 1; s <= 60; s++) {
      const evs = graze(colt, 3, s);
      const ric = of(evs, 'projectile_ricocheted')[0];
      if (!ric) continue;
      const frac = 1 - ric.grazingDeg / 18;
      expect(ric.speedOutMps).toBeCloseTo(ric.speedInMps * (0.5 + 0.3 * frac), 6);
      const elev = (Math.asin(ric.outDir.y) * 180) / Math.PI;
      expect(elev).toBeCloseTo(ric.grazingDeg * 0.6, 6);
      const yaw = (Math.atan2(ric.outDir.z, ric.outDir.x) * 180) / Math.PI;
      expect(Math.abs(yaw)).toBeLessThanOrEqual(5 + 1e-9);
      expect(ric.spark).toBe(true);
      const later = of(evs, 'projectile_hit').filter((h: any) => h.outcome !== 'ricocheted');
      for (const h of later) expect(h.ricocheted).toBe(true);
    }
  });

  it('at most 1 ricochet (2 for hardened); never on cloth, glass or hay; ricochet_mult scales the critical angle', () => {
    const hard = resolveLoadById(arsenal, 'bellweather_arbiter', 'c45_colt_hardened');
    expect(hard.maxRicochets).toBe(2);
    const twoWalls = (load: ProjectileLoad, seed: number) => {
      const world = new TestWorld();
      world.ground = { y: 0, material: 'steel' };
      world.colliders.push({ id: 77, box: localBox({ x: 0, y: 1, z: 0 }, 0, { x: 0, y: 0.5, z: 0 }, { x: 200, y: 0.1, z: 200 }), material: 'steel', thicknessM: 0 });
      const a = (1 * Math.PI) / 180;
      return run(createBallisticsSim(8), world, [{ load, origin: { x: 0, y: 0.5, z: 0 }, aim: { x: Math.cos(a), y: -Math.sin(a), z: 0 }, zeroRangeM: 0, applySightOffset: false }], { seed, steps: 300 });
    };
    let maxStd = 0;
    let maxHard = 0;
    for (let s = 1; s <= 60; s++) {
      maxStd = Math.max(maxStd, of(twoWalls(colt, s), 'projectile_ricocheted').length);
      maxHard = Math.max(maxHard, of(twoWalls(hard, s), 'projectile_ricocheted').length);
    }
    expect(maxStd).toBe(1);
    expect(maxHard).toBe(2);
    for (const m of ['cloth', 'glass', 'hay'] as const) expect(MATERIALS[m].ricochetDeg).toBe(0);
    // Wax (ricochet x0.2): stone's 18 deg becomes 3.6 deg, so a 4.5 deg graze never ricochets.
    const wax = resolveLoadById(arsenal, 'bellweather_arbiter', 'c45_colt_wax');
    let w = 0;
    for (let s = 1; s <= 100; s++) w += of(graze(wax, 4.5, s), 'projectile_ricocheted').length;
    expect(w).toBe(0);
  });
});

describe('figures: zones, over-penetration, hats', () => {
  it('.45-70 over-penetrates a torso (600 J) and hits a second figure with less energy; .45 Colt stops', () => {
    const t = resolveLoadById(arsenal, 'gristmill_trapdoor');
    const world = new TestWorld();
    world.rigs.push(humanRig(5, { x: 20, y: 0, z: 0 }, -Math.PI / 2, { weaponHand: null }));
    world.rigs.push(humanRig(6, { x: 24, y: 0, z: 0 }, -Math.PI / 2, { weaponHand: null }));
    const hits = of(run(createBallisticsSim(8), world, [level(t, { x: 0, y: 1.15, z: 0 })]), 'projectile_hit');
    expect(hits.map((h: any) => [h.targetId, h.zone, h.outcome])).toEqual([
      [5, 'torso', 'overpenetrated'],
      [6, 'torso', 'overpenetrated'],
    ]);
    expect(hits[1].energyJ).toBeLessThan(hits[0].energyJ - 600 + 1);
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const w2 = new TestWorld();
    w2.rigs.push(humanRig(5, { x: 20, y: 0, z: 0 }, -Math.PI / 2, { weaponHand: null }));
    w2.rigs.push(humanRig(6, { x: 24, y: 0, z: 0 }, -Math.PI / 2, { weaponHand: null }));
    const h2 = of(run(createBallisticsSim(8), w2, [level(colt, { x: 0, y: 1.15, z: 0 })]), 'projectile_hit');
    expect(h2.map((h: any) => [h.targetId, h.outcome])).toEqual([[5, 'stopped']]);
  });

  it('the hat is a pass-through zone: the bullet keeps 95 % of its energy and hits the head behind', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const world = new TestWorld();
    world.rigs.push(humanRig(5, { x: 10, y: 0, z: 0 }, -Math.PI / 2));
    // Aim slightly downward through the hat brim into the head.
    const hits = of(run(createBallisticsSim(8), world, [{ load: colt, origin: { x: 0, y: 1.8, z: 0 }, aim: { x: 10, y: -0.1, z: 0 }, zeroRangeM: 0, applySightOffset: false }]), 'projectile_hit');
    expect(hits[0].zone).toBe('hat');
    expect(hits[0].outcome).toBe('passed');
    expect(hits[1].zone).toBe('head');
    expect(hits[1].energyJ / hits[0].energyJ).toBeGreaterThan(0.93);
    expect(hits[1].energyJ / hits[0].energyJ).toBeLessThan(0.951);
  });

  it('never hits its own shooter, even point-blank inside its own rig', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const world = new TestWorld();
    world.rigs.push(humanRig(1, { x: 0, y: 0, z: 0 }, Math.PI / 2));
    const hits = of(run(createBallisticsSim(8), world, [level(colt, { x: 0, y: 1.15, z: 0 })], { steps: 10 }), 'projectile_hit');
    expect(hits.length).toBe(0);
  });

  it('hit events carry what damage needs (energy, impulse, pellet, wound factor, distance)', () => {
    const { hits, load } = { ...(() => {
      const load = resolveLoadById(arsenal, 'whisperpine_self_bow', 'arrow_broadhead');
      const world = new TestWorld();
      world.rigs.push(humanRig(5, { x: 10, y: 0, z: 0 }, -Math.PI / 2));
      return { hits: of(run(createBallisticsSim(8), world, [{ load, origin: { x: 0, y: 1.15, z: 0 }, aim: { x: 1, y: 0, z: 0 } }]), 'projectile_hit'), load };
    })() };
    expect(hits[0].outcome).toBe('stuck');
    expect(hits[0].woundFactor).toBe(4);
    expect(hits[0].bleedChanceAdd).toBe(0.5);
    expect(hits[0].impulseNs).toBeCloseTo(load.massKg * hits[0].speedMps, 9);
    expect(hits[0].distanceM).toBeGreaterThan(9.5);
  });
});

describe('thin props, incendiary, explosive, net, thrown', () => {
  it('ropes are cut by one bullet or three pellets (cut weight), and the round flies on', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const world = new TestWorld();
    world.colliders.push({ id: 50, capsule: { p0: { x: 5, y: 0, z: 0 }, p1: { x: 5, y: 3, z: 0 }, r: 0.05 }, material: 'rope', thicknessM: 0 });
    world.wallX(51, 10, 1, 'stone', false);
    const hits = of(run(createBallisticsSim(8), world, [level(colt, { x: 0, y: 1, z: 0 })]), 'projectile_hit');
    expect(hits[0].material).toBe('rope');
    expect(hits[0].ropeCutWeight).toBe(1);
    expect(hits[1].colliderId).toBe(51);
    const buck = resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_buckshot');
    const w2 = new TestWorld();
    w2.colliders.push({ id: 50, capsule: { p0: { x: 3, y: 0, z: -2 }, p1: { x: 3, y: 0, z: 2 }, r: 2 }, material: 'rope', thicknessM: 0 });
    const ph = of(run(createBallisticsSim(32), w2, [level(buck, { x: 0, y: 1, z: 0 })], { steps: 5 }), 'projectile_hit').filter((h: any) => h.material === 'rope');
    expect(ph.length).toBe(9);
    for (const h of ph) expect(h.ropeCutWeight).toBeCloseTo(1 / 3, 12);
  });

  it('lanterns ignite on any hit; incendiary shells ignite hay; powder kegs explode when the block breaks', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const w1 = new TestWorld();
    w1.wallX(10, 5, 0.002, 'lantern');
    const e1 = run(createBallisticsSim(8), w1, [level(colt, { x: 0, y: 1, z: 0 })]);
    expect(of(e1, 'projectile_ignited')[0].cause).toBe('lantern');
    const phos = resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_phosphorus');
    const w2 = new TestWorld();
    w2.wallX(10, 5, 1, 'hay', false);
    const e2 = run(createBallisticsSim(32), w2, [level(phos, { x: 0, y: 1, z: 0 })]);
    expect(of(e2, 'projectile_ignited').length).toBeGreaterThan(0);
    expect(of(e2, 'projectile_spawned')[0].tracerVisible).toBe(true);
    const w3 = new TestWorld();
    w3.wallX(10, 5, 0.02, 'powder_keg', true, 4, 20);
    const ex = of(run(createBallisticsSim(8), w3, [level(colt, { x: 0, y: 1, z: 0 })]), 'projectile_exploded');
    expect(ex[0]).toMatchObject({ cause: 'keg', radiusM: 4, centreDamage: 150 });
  });

  it('a blasting stick bounces, comes to rest and explodes when its fuse runs out', () => {
    const stick = resolveLoadById(arsenal, 'territory_blasting_stick');
    expect(stick.kind).toBe('thrown');
    expect(stick.fuseS).toBe(3.5);
    const world = new TestWorld();
    world.ground = { y: 0, material: 'earth' };
    const evs = run(createBallisticsSim(8), world, [{ load: stick, origin: { x: 0, y: 1.5, z: 0 }, aim: { x: 1, y: 0.3, z: 0 }, fuseS: 2.0 }], { steps: 400 });
    expect(of(evs, 'projectile_hit').some((h: any) => h.outcome === 'bounced')).toBe(true);
    const ex = of(evs, 'projectile_exploded');
    expect(ex.length).toBe(1);
    expect(ex[0]).toMatchObject({ cause: 'fuse', radiusM: 4.5, centreDamage: 220 });
    expect(ex[0].timeS).toBeCloseTo(2.0, 1);
    expect(ex[0].pos.y).toBeGreaterThanOrEqual(-0.01);
  });

  it('the firebomb shatters into a fire area; the net bursts and entangles; the knife sticks', () => {
    const fb = resolveLoadById(arsenal, 'hollows_moonshine_firebomb');
    const w = new TestWorld();
    w.ground = { y: 0, material: 'earth' };
    const e1 = run(createBallisticsSim(8), w, [{ load: fb, origin: { x: 0, y: 1.5, z: 0 }, aim: { x: 1, y: 0.2, z: 0 } }]);
    expect(of(e1, 'projectile_ignited')[0]).toMatchObject({ cause: 'firebomb', radiusM: 3, durationS: 12 });
    const net = resolveLoadById(arsenal, 'plunkett_parcel_gun');
    const w2 = new TestWorld();
    w2.rigs.push(humanRig(5, { x: 8, y: 0, z: 0 }, -Math.PI / 2));
    const e2 = run(createBallisticsSim(8), w2, [{ load: net, origin: { x: 0, y: 1.3, z: 0 }, aim: { x: 1, y: 0, z: 0 } }]);
    expect(of(e2, 'projectile_netted')[0]).toMatchObject({ targetId: 5, radiusM: 1.6, entangleS: 6 });
    const knife = resolveLoadById(arsenal, 'muleskinner_throwing_knife');
    const w3 = new TestWorld();
    w3.wallX(10, 6, 0.05, 'pine');
    const h3 = of(run(createBallisticsSim(8), w3, [{ load: knife, origin: { x: 0, y: 1.5, z: 0 }, aim: { x: 1, y: 0, z: 0 } }]), 'projectile_hit');
    expect(h3[0].outcome).toBe('stuck');
  });

  it('nonlethal comes from ammo (wax, rock salt) or from the shot request (the agency)', () => {
    const wax = resolveLoadById(arsenal, 'bellweather_arbiter', 'c45_colt_wax');
    expect(wax.nonlethal).toBe(true);
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const w = new TestWorld();
    w.rigs.push(humanRig(5, { x: 10, y: 0, z: 0 }, -Math.PI / 2));
    const a = of(run(createBallisticsSim(8), w, [level(colt, { x: 0, y: 1.15, z: 0 })]), 'projectile_hit')[0];
    expect(a.nonlethal).toBe(false);
    const b = of(run(createBallisticsSim(8), w, [{ ...level(colt, { x: 0, y: 1.15, z: 0 }), nonlethal: true }]), 'projectile_hit')[0];
    expect(b.nonlethal).toBe(true);
    const bird = resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_birdshot');
    expect(bird.nonlethalBeyondM).toBe(25);
  });
});

describe('near misses', () => {
  it('a projectile passing within 1.5 m of a figure reports exactly one near miss with the closest distance', () => {
    const t = resolveLoadById(arsenal, 'nordvik_side_gate');
    const world = new TestWorld();
    world.figurePoints.push({ id: 9, x: 50, y: 1, z: 1.2, isPlayer: true });
    world.figurePoints.push({ id: 10, x: 80, y: 1, z: 3, isPlayer: false });
    const evs = run(createBallisticsSim(8), world, [level(t, { x: 0, y: 1, z: 0 })], { steps: 60 });
    const nm = of(evs, 'projectile_near_miss');
    expect(nm.length).toBe(1);
    expect(nm[0].figureId).toBe(9);
    expect(nm[0].distanceM).toBeCloseTo(Math.hypot(1.2, 1 - nm[0].point.y), 3);
    expect(nm[0].supersonic).toBe(true);
    expect(nm[0].isPlayer).toBe(true);
  });
});

describe('despawn rules (B.8)', () => {
  it('ttl, slow and pellet-energy expiry; below terrain; beyond 1.6 km from the player', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    const empty = new TestWorld();
    // An arrow straight up slows below 4 m/s near the apex, long before its 10 s ttl.
    const arrow = resolveLoadById(arsenal, 'whisperpine_self_bow');
    const up = of(run(createBallisticsSim(8), empty, [{ load: arrow, origin: { x: 0, y: 1, z: 0 }, aim: { x: 0, y: 1, z: 0 }, zeroRangeM: 0 }], { steps: 600 }), 'projectile_expired');
    expect(up[0].reason).toBe('slow');
    const flat = of(run(createBallisticsSim(8), empty, [level(colt, { x: 0, y: 1000, z: 0 })], { steps: 600 }), 'projectile_expired');
    expect(flat[0].reason).toBe('ttl');
    expect(flat[0].timeS).toBeCloseTo(4, 1);
    const bird = resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_birdshot');
    const be = of(run(createBallisticsSim(64), empty, [level(bird, { x: 0, y: 1000, z: 0 })], { steps: 600 }), 'projectile_expired');
    expect(be.every((e: any) => e.reason === 'low_energy')).toBe(true);
    const sim = createBallisticsSim(8);
    const terrain = new TestWorld();
    (terrain as any).terrainHeight = () => 5;
    const bt = of(run(sim, terrain, [level(colt, { x: 0, y: 1, z: 0 })], { steps: 10 }), 'projectile_expired');
    expect(bt[0].reason).toBe('below_terrain');
    const s2 = createBallisticsSim(8);
    const bus = new EventBus();
    const ex: any[] = [];
    bus.on('projectile_expired', (e) => ex.push(e));
    const nord = resolveLoadById(arsenal, 'nordvik_side_gate');
    fireShot(s2, { ...level(nord, { x: 0, y: 500, z: 0 }), ownerId: 1, seed: 1 }, { bus });
    for (let i = 0; i < 600 && liveCount(s2); i++) stepBallistics(s2, 1 / 60, { world: empty, bus, playerPos: { x: 0, y: 500, z: 0 } });
    expect(ex[0].reason).toBe('too_far');
    expect(listProjectiles(s2).length).toBe(0);
  });
});

describe('INTERFACES.md contract events and generic nonlethal tools', () => {
  it('emits gunplay.near_miss, gunplay.block_destroyed and the rope gunplay.trick with the contract payloads', () => {
    const t = resolveLoadById(arsenal, 'nordvik_side_gate');
    const world = new TestWorld();
    world.figurePoints.push({ id: 9, x: 50, y: 1, z: 1.0, isPlayer: true });
    world.colliders.push({ id: 50, capsule: { p0: { x: 30, y: 0, z: 0 }, p1: { x: 30, y: 3, z: 0 }, r: 0.05 }, material: 'rope', thicknessM: 0 });
    world.wallX(60, 80, 0.025, 'pine', true, 20, 10);
    const evs = run(createBallisticsSim(8), world, [level(t, { x: 0, y: 1, z: 0 })], { steps: 60 });
    // run() records only projectile_* events; fire again with a contract listener.
    const bus = new EventBus();
    const got: Record<string, any[]> = {};
    for (const k of ['gunplay.near_miss', 'gunplay.block_destroyed', 'gunplay.trick']) bus.on(k, (e: unknown) => (got[k] ??= []).push(e));
    const sim = createBallisticsSim(8);
    fireShot(sim, { ...level(t, { x: 0, y: 1, z: 0 }), ownerId: 1, seed: 1 }, { bus });
    for (let i = 0; i < 60 && liveCount(sim); i++) stepBallistics(sim, 1 / 60, { world, bus });
    expect(of(evs, 'projectile_near_miss').length).toBe(1);
    expect(got['gunplay.near_miss']).toEqual([{ projectile_id: 1, shooter: 1, target: 9, pos: expect.any(Object), closest_m: expect.closeTo(1, 2) }]);
    expect(got['gunplay.block_destroyed']).toEqual([{ block_id: 60, pos: expect.objectContaining({ x: expect.closeTo(80, 6) }), by: 1 }]);
    expect(got['gunplay.trick']).toEqual([{ kind: 'rope', target: 50, by: 1 }]);
  });

  it('a future thrown net, bolas or phial works from data alone: nonlethal tag, entangle_s, shatter without fire', () => {
    const thrownNet = { id: 'plunkett_thrown_net', category: 'thrown', caliber_id: 'thrown', default_ammo_id: 'x', compatible_ammo_ids: ['x'], tags: ['nonlethal'],
      ballistics: { muzzle_velocity_mps: 12, sight_height_m: 0, zero_range_m: 8 }, damage: { wound_factor: 0 }, thrown: {} };
    const netAmmo = { id: 'x', caliber_id: 'thrown', variant: 'self', projectiles_per_shot: 1, projectile_mass_kg: 1, projectile_diameter_m: 0.1, projectile_bc_g1: 0.1,
      velocity_mult: 1, damage_mult: 0, penetration_mult: 0, spread_mult: 1, ricochet_mult: 0, effects: ['entangle_s:5', 'net_radius_m:1.2'] };
    const load = resolveLoad(thrownNet, netAmmo);
    expect(load.nonlethal).toBe(true);
    const world = new TestWorld();
    world.rigs.push(humanRig(5, { x: 6, y: 0, z: 0 }, -Math.PI / 2));
    const evs = run(createBallisticsSim(8), world, [{ load, origin: { x: 0, y: 1.2, z: 0 }, aim: { x: 1, y: 0, z: 0 } }]);
    expect(of(evs, 'projectile_hit')[0]?.targetId).toBe(5);
    expect(of(evs, 'projectile_netted')[0]).toMatchObject({ targetId: 5, entangleS: 5, radiusM: 1.2 });
    const phial = { ...thrownNet, id: 'plunkett_phial', thrown: { shatter_on_impact: true } };
    const phialAmmo = { ...netAmmo, effects: ['drowsy_s:20', 'cloud_radius_m:2'] };
    const pl = resolveLoad(phial, phialAmmo);
    const w2 = new TestWorld();
    w2.ground = { y: 0, material: 'earth' };
    const e2 = run(createBallisticsSim(8), w2, [{ load: pl, origin: { x: 0, y: 1.5, z: 0 }, aim: { x: 1, y: 0.2, z: 0 } }]);
    const h = of(e2, 'projectile_hit')[0];
    expect(h.outcome).toBe('shattered');
    expect(h.effects).toMatchObject({ drowsy_s: 20, cloud_radius_m: 2 });
    expect(h.nonlethal).toBe(true);
    expect(of(e2, 'projectile_ignited').length).toBe(0);
  });
});
