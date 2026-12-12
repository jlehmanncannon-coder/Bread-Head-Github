/**
 * The projectile pool: determinism (two runs, step batching), JSON round-trip mid-flight, every weapon and ammunition
 * combination, pellet patterns, sight zeroing, wind, recycling when full.
 */
import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { loadData } from '../helpers/data';
import {
  buildArsenal,
  createBallisticsSim,
  fireShot,
  flyToRanges,
  humanRig,
  liveCount,
  listProjectiles,
  makeGustWind,
  resolveLoad,
  resolveLoadById,
  restoreBallistics,
  snapshotBallistics,
  stepBallistics,
  zeroElevation,
  type BallisticsSim,
  type StepContext,
} from '../../src/ballistics';
import { TestWorld } from './world';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

/** A busy scene: walls of several materials, ground, two figures, a gusting wind, near-miss figures. */
function scene(): TestWorld {
  const w = new TestWorld();
  w.ground = { y: 0, material: 'stone' };
  w.wallX(10, 30, 0.025, 'pine');
  w.wallX(11, 60, 0.004, 'glass');
  w.wallX(12, 150, 0.3, 'adobe', false);
  w.rigs.push(humanRig(5, { x: 45, y: 0, z: 0.3 }, -Math.PI / 2));
  w.rigs.push(humanRig(6, { x: 90, y: 0, z: -0.4 }, -Math.PI / 2));
  w.figurePoints.push({ id: 5, x: 45, y: 1.2, z: 0.3, isPlayer: false }, { id: 6, x: 90, y: 1.2, z: -0.4, isPlayer: false });
  return w;
}

function volley(sim: BallisticsSim, bus?: EventBus): void {
  let seed = 100;
  for (const wid of ['bellweather_arbiter', 'thackeray_m73_homesteader', 'gristmill_trapdoor', 'kettleby_coach_gun', 'nordvik_side_gate', 'whisperpine_self_bow', 'territory_blasting_stick']) {
    const load = resolveLoadById(arsenal, wid);
    for (let k = 0; k < 3; k++)
      fireShot(sim, { load, origin: { x: 0, y: 1.6, z: k * 0.2 }, aim: { x: 1, y: -0.004 * k, z: 0.002 * k }, ownerId: 1, seed: seed++, spreadDeg: 0.8 }, { bus });
  }
}

function trace(sim: BallisticsSim): string {
  return JSON.stringify(listProjectiles(sim).map((p) => [p.id, p.pos.x, p.pos.y, p.pos.z, p.vel.x, p.vel.y, p.vel.z, p.ricochets, p.surfaces]));
}

function recordEvents(bus: EventBus): string[] {
  const out: string[] = [];
  for (const t of ['projectile_hit', 'projectile_penetrated', 'projectile_ricocheted', 'projectile_expired', 'projectile_near_miss', 'projectile_exploded'])
    bus.on(t, (e: unknown) => out.push(t + JSON.stringify(e)));
  return out;
}

function ctx(world: TestWorld, bus?: EventBus): StepContext {
  return { world, bus, wind: makeGustWind({ baseX: 1.5, baseZ: 3, phase: 0.4 }) };
}

describe('determinism', () => {
  it('same seed, same results across two runs (positions and every event)', () => {
    const runOnce = () => {
      const sim = createBallisticsSim(128);
      const bus = new EventBus();
      const evs = recordEvents(bus);
      const w = scene();
      volley(sim, bus);
      const traces: string[] = [];
      for (let i = 0; i < 300; i++) {
        stepBallistics(sim, 1 / 60, ctx(w, bus));
        if (i % 30 === 0) traces.push(trace(sim));
      }
      return { traces, evs };
    };
    const a = runOnce();
    const b = runOnce();
    expect(a.evs.length).toBeGreaterThan(20);
    expect(b.traces).toEqual(a.traces);
    expect(b.evs).toEqual(a.evs);
  });

  it('identical across different step batching (1/120, 1/60, 1/30, and irregular frames)', () => {
    const runWith = (dts: number[]) => {
      const sim = createBallisticsSim(128);
      const bus = new EventBus();
      const evs = recordEvents(bus);
      const w = scene();
      volley(sim, bus);
      let t = 0;
      let i = 0;
      while (t < 3 - 1e-9) {
        const dt = dts[i++ % dts.length]!;
        stepBallistics(sim, dt, ctx(w, bus));
        t += dt;
      }
      return { trace: trace(sim), evs, substeps: sim.substep };
    };
    const base = runWith([1 / 60]);
    for (const dts of [[1 / 120], [1 / 30], [1 / 144, 1 / 72, 1 / 48, 1 / 72, 1 / 144, 1 / 48]]) {
      const r = runWith(dts);
      expect(r.substeps).toBe(base.substeps);
      expect(r.trace).toBe(base.trace);
      expect(r.evs).toEqual(base.evs);
    }
  });

  it('state survives a JSON round-trip mid-flight and continues identically', () => {
    const w = scene();
    const sim = createBallisticsSim(128);
    volley(sim);
    for (let i = 0; i < 20; i++) stepBallistics(sim, 1 / 60 + (i % 3) * 0.001, ctx(w));
    expect(liveCount(sim)).toBeGreaterThan(10);
    const json = JSON.stringify(snapshotBallistics(sim));
    const copy = restoreBallistics(JSON.parse(json));
    expect(trace(copy)).toBe(trace(sim));
    const busA = new EventBus();
    const busB = new EventBus();
    const ea = recordEvents(busA);
    const eb = recordEvents(busB);
    for (let i = 0; i < 200; i++) {
      stepBallistics(sim, 1 / 60, ctx(w, busA));
      stepBallistics(copy, 1 / 60, ctx(w, busB));
      if (i === 50) {
        // Fire more into both mid-way: slots differ after restore but ids and order must not.
        volley(sim, busA);
        volley(copy, busB);
      }
    }
    expect(trace(copy)).toBe(trace(sim));
    expect(eb).toEqual(ea);
  });
});

describe('every weapon and ammunition combination', () => {
  it('spawns and flies 3 s without NaN, against walls, ground and figures', () => {
    let combos = 0;
    for (const w of arsenal.weapons.values()) {
      if (!w.ballistics) continue;
      const ammoIds = [...w.compatible_ammo_ids];
      const variants: [string, boolean][] = ammoIds.map((a) => [a, false]);
      if (w.secondary) variants.push([w.secondary.default_ammo_id, true]);
      for (const [aid, secondary] of variants) {
        const load = resolveLoad(w, arsenal.ammo.get(aid)!, secondary);
        const sim = createBallisticsSim(64);
        const world = scene();
        const bus = new EventBus();
        const bad: string[] = [];
        const check = (e: Record<string, unknown>) => {
          const walk = (v: unknown, path: string) => {
            if (typeof v === 'number' && !Number.isFinite(v) && !(path.endsWith('ttl') || v === Infinity)) bad.push(path);
            else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
          };
          walk(e, '');
        };
        for (const t of ['projectile_spawned', 'projectile_hit', 'projectile_penetrated', 'projectile_ricocheted', 'projectile_expired', 'projectile_near_miss']) bus.on(t, check);
        const r = fireShot(sim, { load, origin: { x: 0, y: 1.6, z: 0 }, aim: { x: 1, y: 0.01, z: 0 }, ownerId: 1, seed: combos + 1, spreadDeg: 1, tracer: true }, { bus });
        expect(r.count, `${w.id}+${aid}`).toBe(load.projectilesPerShot);
        expect(Number.isFinite(r.zeroElevationRad), `${w.id}+${aid}`).toBe(true);
        for (let i = 0; i < 180; i++) {
          stepBallistics(sim, 1 / 60, ctx(world, bus));
          for (const p of listProjectiles(sim)) {
            for (const v of [p.pos.x, p.pos.y, p.pos.z, p.vel.x, p.vel.y, p.vel.z]) expect(Number.isFinite(v), `${w.id}+${aid}`).toBe(true);
          }
        }
        expect(bad, `${w.id}+${aid}`).toEqual([]);
        combos++;
      }
    }
    // 41 weapons with ballistics across their compatible ammunition, plus the Grapeshot's shot barrel.
    expect(combos).toBeGreaterThanOrEqual(90);
  });
});

describe('pellet patterns', () => {
  const buck = resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_buckshot');
  const dirs = (seed: number, opts: { spreadDeg?: number; patternMult?: number; pelletCountMult?: number } = {}) => {
    const sim = createBallisticsSim(64);
    fireShot(sim, { load: buck, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed, zeroRangeM: 0, applySightOffset: false, ...opts });
    return listProjectiles(sim).map((p) => {
      const s = Math.hypot(p.vel.x, p.vel.y, p.vel.z);
      return { x: p.vel.x / s, y: p.vel.y / s, z: p.vel.z / s, speed: s };
    });
  };

  it('9 pellets for 12-gauge buckshot (12 for 10-gauge, 16 birdshot), x2 for both barrels', () => {
    expect(dirs(1).length).toBe(9);
    expect(dirs(1, { pelletCountMult: 2 }).length).toBe(18);
    expect(resolveLoadById(arsenal, 'kettleby_farmhand_goose_gun').projectilesPerShot).toBe(12);
    expect(resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_birdshot').projectilesPerShot).toBe(16);
  });

  it('is deterministic from the seed and differs between seeds', () => {
    expect(dirs(42)).toEqual(dirs(42));
    expect(dirs(42)).not.toEqual(dirs(43));
  });

  it('every pellet is inside the cone (pellet_spread_deg x ammo spread_mult x choke) and the disk is filled uniformly', () => {
    const cone = 2.0; // Coach Gun 2 deg, buckshot spread_mult 1
    let inner = 0;
    let total = 0;
    for (let seed = 1; seed <= 400; seed++) {
      for (const d of dirs(seed)) {
        const ang = (Math.acos(Math.min(1, d.x)) * 180) / Math.PI;
        expect(ang).toBeLessThanOrEqual(cone + 1e-9);
        if (ang < cone / Math.SQRT2) inner++;
        total++;
      }
    }
    // Uniform disk: half the pellets fall within r / sqrt(2).
    expect(inner / total).toBeGreaterThan(0.46);
    expect(inner / total).toBeLessThan(0.54);
    for (const d of dirs(7, { patternMult: 0.5 })) expect((Math.acos(Math.min(1, d.x)) * 180) / Math.PI).toBeLessThanOrEqual(1 + 1e-9);
    // Birdshot spread_mult 1.25 widens the pattern.
    expect(resolveLoadById(arsenal, 'kettleby_coach_gun', 'g12_birdshot').patternDeg).toBeCloseTo(2.5, 12);
  });

  it('bullet spread sigma is centre-weighted (|u2 + u3 - 1|) and offsets the pattern centre', () => {
    const colt = resolveLoadById(arsenal, 'bellweather_arbiter');
    let inner = 0;
    const N = 2000;
    for (let seed = 1; seed <= N; seed++) {
      const sim = createBallisticsSim(4);
      fireShot(sim, { load: colt, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed, spreadDeg: 1, zeroRangeM: 0 });
      const p = listProjectiles(sim)[0]!;
      const ang = (Math.acos(p.vel.x / Math.hypot(p.vel.x, p.vel.y, p.vel.z)) * 180) / Math.PI;
      expect(ang).toBeLessThanOrEqual(1 + 1e-9);
      if (ang < 0.5) inner++;
    }
    // Triangular radial density: P(r < 0.5) = 0.75.
    expect(inner / N).toBeGreaterThan(0.71);
    expect(inner / N).toBeLessThan(0.79);
  });
});

describe('B.3 sight zeroing', () => {
  it('the zeroed trajectory crosses the sight line at the zero distance for every weapon', () => {
    for (const w of arsenal.weapons.values()) {
      if (!w.ballistics || !w.default_ammo_id) continue;
      const load = resolveLoadById(arsenal, w.id);
      const th = zeroElevation(null, load, load.muzzleVelocityMps, load.sightHeightM, load.zeroRangeM);
      const s = flyToRanges({ speedMps: load.muzzleVelocityMps, kd: load.kd, elevationRad: th }, [load.zeroRangeM])[0]!;
      expect(Math.abs(s.y - load.sightHeightM), w.id).toBeLessThan(1e-6);
    }
  });

  it('a fired round lands on the aim point at the zero range (first person, sight offset applied)', () => {
    const load = resolveLoadById(arsenal, 'thackeray_m73_homesteader');
    const sim = createBallisticsSim(4);
    const world = new TestWorld();
    world.wallX(10, 100, 0.5, 'steel');
    const bus = new EventBus();
    let hitY = NaN;
    bus.on('projectile_hit', (e) => (hitY = e.point.y));
    fireShot(sim, { load, origin: { x: 0, y: 1.6, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1 }, { bus });
    for (let i = 0; i < 60; i++) stepBallistics(sim, 1 / 60, { world, bus });
    expect(Math.abs(hitY - 1.6)).toBeLessThan(0.002);
  });

  it('scoped weapons use 0.045 m; adjustable sights change the zero; the cache is keyed by velocity', () => {
    const load = resolveLoadById(arsenal, 'vandermeer_hide_rifle');
    const sim = createBallisticsSim(4);
    const a = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1 });
    const b = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, zeroRangeM: 500 });
    const c = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, scoped: true });
    const d = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, velocityMult: 1.08 });
    expect(b.zeroElevationRad).toBeGreaterThan(a.zeroElevationRad * 3);
    expect(c.zeroElevationRad).toBeGreaterThan(a.zeroElevationRad);
    expect(d.zeroElevationRad).toBeLessThan(a.zeroElevationRad);
    expect(Object.keys(sim.zeroCache).length).toBe(4);
  });

  it('bow draw (launchSpeedMult) slows the arrow but keeps the full-draw zero', () => {
    const load = resolveLoadById(arsenal, 'whisperpine_self_bow');
    const sim = createBallisticsSim(4);
    const full = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1 });
    const half = fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, launchSpeedMult: 0.35 + 0.65 * 0.5 });
    expect(half.zeroElevationRad).toBe(full.zeroElevationRad);
    expect(half.speedMps).toBeCloseTo(55 * 0.675, 9);
  });
});

describe('wind (B.4)', () => {
  it('a 4 m/s crosswind drifts a .45-70 about 0.30 m at 200 m in the pool, same as the harness', () => {
    const load = resolveLoadById(arsenal, 'gristmill_trapdoor');
    const sim = createBallisticsSim(4);
    const world = new TestWorld();
    world.wallX(10, 200, 0.5, 'steel', true, 100);
    const bus = new EventBus();
    let z = NaN;
    bus.on('projectile_hit', (e) => (z = e.point.z));
    fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, applySightOffset: false, zeroRangeM: 100 }, { bus });
    for (let i = 0; i < 60; i++) stepBallistics(sim, 1 / 60, { world, bus, wind: makeGustWind({ baseX: 0, baseZ: 4, steady: true }) });
    expect(Math.abs(z - 0.3)).toBeLessThan(0.015);
  });

  it('gusts follow 1 + 0.3 sin(2 pi t / 11) + 0.2 sin(2 pi t / 4.3 + phi); base is clamped at 8 m/s; local exposure scales it', () => {
    const out = new Float64Array(3);
    makeGustWind({ baseX: 20, baseZ: 0, steady: true }).sample(0, 0, 0, 0, out);
    expect(out[0]).toBeCloseTo(8, 12);
    makeGustWind({ baseX: 2, baseZ: 0, phase: 0.5 }).sample(0, 0, 0, 1.7, out);
    expect(out[0]).toBeCloseTo(2 * (1 + 0.3 * Math.sin((2 * Math.PI * 1.7) / 11) + 0.2 * Math.sin((2 * Math.PI * 1.7) / 4.3 + 0.5)), 12);
    makeGustWind({ baseX: 2, baseZ: 0, steady: true, local: () => 0 }).sample(0, 0, 0, 1, out);
    expect(out[0]).toBe(0);
  });
});

describe('pool capacity (B.8)', () => {
  it('recycles the oldest non-player projectile when full and never allocates past capacity', () => {
    const load = resolveLoadById(arsenal, 'bellweather_arbiter');
    const sim = createBallisticsSim(8);
    const bus = new EventBus();
    const recycled: number[] = [];
    bus.on('projectile_expired', (e) => e.reason === 'recycled' && recycled.push(e.id));
    fireShot(sim, { load, origin: { x: 0, y: 100, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, isPlayer: true }, { bus, playerId: 1 });
    for (let i = 0; i < 7; i++) fireShot(sim, { load, origin: { x: 0, y: 100, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 2, seed: i + 2 }, { bus, playerId: 1 });
    expect(liveCount(sim)).toBe(8);
    fireShot(sim, { load, origin: { x: 0, y: 100, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 2, seed: 99 }, { bus, playerId: 1 });
    expect(liveCount(sim)).toBe(8);
    expect(recycled).toEqual([2]); // the player's id 1 survives
    expect(listProjectiles(sim).some((p) => p.id === 1)).toBe(true);
  });
});
