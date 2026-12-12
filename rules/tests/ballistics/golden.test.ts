/**
 * Golden tests: every worked example and table in design/gunplay.md B.2, B.5 and B.6, within the doc's tolerance
 * (bore drop 1 cm and time of flight 2 ms; the doc states it for 50, 100 and 200 m, and we hold 400 m to it too).
 * Columns the doc gives no tolerance for use the ones stated per test (they are rounded in the doc).
 */
import { describe, expect, it } from 'vitest';
import { loadData } from '../helpers/data';
import {
  buildArsenal,
  CD_LUT,
  CD_LUT_STEP,
  cdRef,
  cdRefExact,
  createBallisticsSim,
  fireShot,
  flyToRanges,
  kdFromBc,
  resolveLoadById,
  runScenario,
  stepBallistics,
  type WorldQuery,
} from '../../src/ballistics';
import { DAMAGE_K, PELLET_DAMAGE_FACTOR } from '../../src/damage';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

type Row = [range: number, tof: number, speed: number, energy: number, boreDrop: number, poi: number, drift: number, torso: number];

/** B.5 tables verbatim. Sight heights are the doc's (data differs for the Arbiter and the '73: see README). */
const TABLES: { name: string; weapon: string; ammo: string; sightHeight: number; zero: number; rows: Row[] }[] = [
  {
    name: 'Round 1: .45 Colt, Bellweather Arbiter',
    weapon: 'bellweather_arbiter',
    ammo: 'c45_colt_standard',
    sightHeight: 0.016,
    zero: 25,
    rows: [
      [50, 0.189, 258, 548, 0.17, -0.07, 0.02, 52.7],
      [100, 0.388, 246, 500, 0.72, -0.5, 0.07, 50.3],
      [200, 0.813, 225, 417, 3.06, -2.6, 0.29, 45.9],
      [400, 1.789, 188, 291, 13.96, -13.04, 1.23, 38.4],
    ],
  },
  {
    name: "Round 2: .44-40, Thackeray '73 Homesteader",
    weapon: 'thackeray_m73_homesteader',
    ammo: 'c44_40_standard',
    sightHeight: 0.02,
    zero: 100,
    rows: [
      [50, 0.14, 339, 746, 0.09, 0.1, 0.03, 61.5],
      [100, 0.293, 313, 635, 0.4, 0.0, 0.12, 56.7],
      [200, 0.632, 278, 502, 1.79, -0.97, 0.42, 50.4],
      [400, 1.427, 229, 339, 8.65, -7.01, 1.5, 41.4],
    ],
  },
  {
    name: 'Round 3: .45-70, Gristmill Trapdoor',
    weapon: 'gristmill_trapdoor',
    ammo: 'c45_70_standard',
    sightHeight: 0.022,
    zero: 100,
    rows: [
      [50, 0.127, 378, 1871, 0.08, 0.08, 0.02, 97.3],
      [100, 0.264, 352, 1630, 0.33, 0.0, 0.08, 90.8],
      [200, 0.564, 317, 1322, 1.44, -0.77, 0.3, 81.8],
      [400, 1.245, 274, 988, 6.75, -5.38, 1.08, 70.7],
    ],
  },
];

describe('B.2 drag model', () => {
  it('Cd_ref matches the B.2 table at every breakpoint and the LUT equals the exact curve', () => {
    const table: [number, number][] = [
      [0, 0.2],
      [0.8, 0.2],
      [0.95, 0.3],
      [1.05, 0.46],
      [1.2, 0.55],
      [1.5, 0.52],
      [2.0, 0.46],
      [3.0, 0.4],
    ];
    for (const [m, cd] of table) {
      expect(cdRefExact(m)).toBeCloseTo(cd, 12);
      expect(cdRef(m)).toBeCloseTo(cd, 12);
    }
    for (let m = 0; m <= 3.5; m += 0.0137) expect(cdRef(m)).toBeCloseTo(cdRefExact(m), 12);
    expect(CD_LUT.length * CD_LUT_STEP).toBeGreaterThanOrEqual(3);
    expect(kdFromBc(0.15)).toBeCloseTo((0.5 * Math.PI) / 4 / (0.15 * 703.07), 15);
  });
});

describe('B.5 worked examples', () => {
  for (const t of TABLES) {
    describe(t.name, () => {
      const res = runScenario(arsenal, { weaponId: t.weapon, ammoId: t.ammo, sightHeightM: t.sightHeight, zeroRangeM: t.zero, distancesM: t.rows.map((r) => r[0]) });
      t.rows.forEach(([range, tof, speed, energy, drop, poi, drift, torso], i) => {
        const r = res.rows[i]!;
        it(`${range} m: time of flight within 2 ms and bore drop within 1 cm`, () => {
          expect(r.reached).toBe(true);
          expect(Math.abs(r.tofS - tof)).toBeLessThanOrEqual(0.002);
          expect(Math.abs(r.boreDropM - drop)).toBeLessThanOrEqual(0.01);
        });
        it(`${range} m: POI and drift within 1.5 cm, speed within 1.5 m/s, energy within 1.2 %, torso damage within 0.6`, () => {
          expect(Math.abs(r.poiM - poi)).toBeLessThanOrEqual(0.015);
          expect(Math.abs(r.driftM - drift)).toBeLessThanOrEqual(0.015);
          expect(Math.abs(r.speedMps - speed)).toBeLessThanOrEqual(1.5);
          expect(Math.abs(r.energyJ - energy) / energy).toBeLessThanOrEqual(0.012);
          expect(Math.abs(r.damage.torso - torso)).toBeLessThanOrEqual(0.6);
        });
      });
    });
  }

  it('.30-40 reference: 0.837 s to 400 m and POI -2.32 m with a 100 m zero', () => {
    const r = runScenario(arsenal, { weaponId: 'nordvik_side_gate', ammoId: 'c30_40_standard', distancesM: [400], zeroRangeM: 100 }).rows[0]!;
    expect(Math.abs(r.tofS - 0.837)).toBeLessThanOrEqual(0.002);
    expect(Math.abs(r.poiM - -2.32)).toBeLessThanOrEqual(0.015);
  });

  it('arrows (55 m/s, game BC 0.08): drop 0.16 / 0.66 / 2.72 m at 10 / 20 / 40 m', () => {
    const s = flyToRanges({ speedMps: 55, kd: kdFromBc(0.08), elevationRad: 0 }, [10, 20, 40]);
    expect(Math.abs(-s[0]!.y - 0.16)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(-s[1]!.y - 0.66)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(-s[2]!.y - 2.72)).toBeLessThanOrEqual(0.01);
  });

  it('buckshot (365 m/s) still carries about 308 m/s at 40 m; a 2 deg pattern is about 1.4 m in radius there', () => {
    const load = resolveLoadById(arsenal, 'pomfrey_best_grade', 'g12_buckshot');
    expect(load.muzzleVelocityMps).toBe(365);
    const s = flyToRanges({ speedMps: 365, kd: load.kd, elevationRad: 0 }, [40])[0]!;
    expect(Math.abs(s.speedMps - 308)).toBeLessThanOrEqual(1.5);
    expect(40 * Math.tan((2 * Math.PI) / 180)).toBeCloseTo(1.4, 1);
    const coach = runScenario(arsenal, { weaponId: 'kettleby_coach_gun', distancesM: [40] }).rows[0]!;
    expect(coach.patternRadiusM).toBeCloseTo(1.4, 1);
  });

  it('the live pool flies exactly the same trajectory as the reference integrator', () => {
    const load = resolveLoadById(arsenal, 'gristmill_trapdoor');
    const sim = createBallisticsSim(8);
    const empty: WorldQuery = { sweep: () => 0 };
    fireShot(sim, { load, origin: { x: 0, y: 0, z: 0 }, aim: { x: 1, y: 0, z: 0 }, ownerId: 1, seed: 1, zeroRangeM: 0, applySightOffset: false });
    for (let i = 0; i < 60; i++) stepBallistics(sim, 1 / 60, { world: empty });
    // 120 substeps of 1/120 s = exactly 1 s of flight.
    const s = sim.store;
    const slot = s.live[0]!;
    const ref = flyToRanges({ speedMps: load.muzzleVelocityMps, kd: load.kd, elevationRad: 0 }, [s.px[slot]!])[0]!;
    expect(ref.tofS).toBeCloseTo(1, 6);
    expect(s.py[slot]!).toBeCloseTo(ref.y, 6);
  });
});

describe('B.6 penetration budget examples and C.1 data references', () => {
  it('P = 2 E / d at the muzzle: .45 Colt 105, .44-40 172, .45-70 379, .30-40 678 mm pine', () => {
    const cases: [string, number][] = [
      ['bellweather_arbiter', 105],
      ['thackeray_m73_homesteader', 172],
      ['gristmill_trapdoor', 379],
      ['nordvik_side_gate', 678],
    ];
    for (const [w, mm] of cases) {
      const r = runScenario(arsenal, { weaponId: w, distancesM: [0.001] }).rows[0]!;
      expect(Math.abs(r.penetrationMm - mm)).toBeLessThanOrEqual(1);
    }
  });

  it('weapons.json derived fields (muzzle_energy_j, muzzle_torso_damage_ref) match the C.1 formula for every weapon', () => {
    for (const w of arsenal.weapons.values()) {
      if (!w.ballistics || !w.default_ammo_id) continue;
      const load = resolveLoadById(arsenal, w.id);
      const E = 0.5 * load.massKg * load.muzzleVelocityMps ** 2;
      const n = load.projectilesPerShot;
      const dmg = DAMAGE_K * Math.sqrt(E) * load.woundFactor * load.damageMult * (n > 1 ? PELLET_DAMAGE_FACTOR * n : 1);
      expect(Math.abs(E * n - (w.ballistics as unknown as { muzzle_energy_j: number }).muzzle_energy_j), w.id).toBeLessThanOrEqual(1.5);
      expect(Math.abs(dmg - (w.damage as unknown as { muzzle_torso_damage_ref: number }).muzzle_torso_damage_ref), w.id).toBeLessThanOrEqual(0.2);
    }
  });
});
