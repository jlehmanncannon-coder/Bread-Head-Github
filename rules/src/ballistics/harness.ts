/**
 * Scenario harness for tests and tuning: fire weapon X with ammunition Y at distance D and read drop, time of flight,
 * retained energy, penetration and damage by zone; or fire a live round through the pool at a blocky figure.
 */
import { EventBus, type Vec3 } from '../core';
import { baseImpactDamage } from '../damage/formula';
import { ZONE_MULT } from '../damage/tuning';
import { resolveLoadById, type Arsenal, type ProjectileLoad } from './data';
import type { ProjectileHitEvent } from './events';
import { BoxRigHitTester, humanRig, type FigureRig } from './geometry';
import { sortHits, type WorldHit, type WorldQuery } from './ports';
import { createBallisticsSim, fireShot, stepBallistics, zeroElevation } from './sim';
import { flyToRanges } from './trajectory';
import { PEN_K } from './tuning';

export const DEFAULT_SCENARIO_RANGES_M = [10, 25, 50, 100, 200, 400] as const;

export interface ScenarioOptions {
  weaponId: string;
  /** Default: the weapon's default ammunition. */
  ammoId?: string;
  secondary?: boolean;
  distancesM?: readonly number[];
  /** Override the zero distance, m. */
  zeroRangeM?: number;
  /** Override the sight height, m (the B.5 worked examples use 0.016 / 0.020 / 0.022). */
  sightHeightM?: number;
  /** Full-value crosswind for the drift column, m/s. Default 4 (B.5). */
  crosswindMps?: number;
  /** Upgrade velocity multiplier. */
  velocityMult?: number;
}

/** Damage to a human figure per zone class for one projectile, no armour, difficulty 1. */
export interface ZoneDamage {
  head: number;
  torso: number;
  buckle: number;
  arm: number;
  hand: number;
  leg: number;
}

export interface ScenarioRow {
  distanceM: number;
  reached: boolean;
  tofS: number;
  speedMps: number;
  /** Per projectile, J. */
  energyJ: number;
  /** Drop below the bore line when launched level, m (positive is down). */
  boreDropM: number;
  /** Point of impact relative to the line of sight with the zero, m (negative is low). */
  poiM: number;
  /** Lateral drift in the crosswind with the same zero, m. */
  driftM: number;
  /** B.6 penetration budget, mm of pine. */
  penetrationMm: number;
  /** Per projectile. */
  damage: ZoneDamage;
  /** Pattern radius for pellet loads, m. */
  patternRadiusM: number;
  /** Torso shots (all pellets landing) to drop a 100 HP outlaw. */
  torsoShotsToKill100: number;
}

export interface ScenarioResult {
  weaponId: string;
  ammoId: string;
  load: ProjectileLoad;
  muzzleSpeedMps: number;
  zeroRangeM: number;
  sightHeightM: number;
  zeroElevationRad: number;
  pellets: number;
  rows: ScenarioRow[];
}

export function zoneDamage(load: ProjectileLoad, energyJ: number, ricocheted = false): ZoneDamage {
  const base = baseImpactDamage({ energyJ, woundFactor: load.woundFactor, damageMult: load.damageMult, pellet: load.projectilesPerShot > 1, ricocheted });
  return {
    head: base * ZONE_MULT.head,
    torso: base * ZONE_MULT.torso,
    buckle: base * ZONE_MULT.buckle,
    arm: base * ZONE_MULT.arm,
    hand: base * ZONE_MULT.hand,
    leg: base * ZONE_MULT.leg,
  };
}

export function runScenario(arsenal: Arsenal, o: ScenarioOptions): ScenarioResult {
  const load = resolveLoadById(arsenal, o.weaponId, o.ammoId, o.secondary);
  const ranges = [...(o.distancesM ?? DEFAULT_SCENARIO_RANGES_M)].sort((a, b) => a - b);
  const v0 = load.muzzleVelocityMps * (o.velocityMult ?? 1);
  const sh = o.sightHeightM ?? load.sightHeightM;
  const zr = o.zeroRangeM ?? load.zeroRangeM;
  const theta = zeroElevation(null, load, v0, sh, zr);
  const level = flyToRanges({ speedMps: v0, kd: load.kd, elevationRad: 0 }, ranges);
  const zeroed = flyToRanges({ speedMps: v0, kd: load.kd, elevationRad: theta }, ranges);
  const windy = flyToRanges({ speedMps: v0, kd: load.kd, elevationRad: theta, windZ: o.crosswindMps ?? 4 }, ranges);
  const pellets = load.projectilesPerShot;
  const rows = ranges.map((r, i): ScenarioRow => {
    const L = level[i]!;
    const Z = zeroed[i]!;
    const W = windy[i]!;
    const E = L.reached ? 0.5 * load.massKg * L.speedMps * L.speedMps : 0;
    const dmg = zoneDamage(load, E);
    const torsoAll = dmg.torso * pellets;
    return {
      distanceM: r,
      reached: L.reached && Z.reached,
      tofS: L.tofS,
      speedMps: L.speedMps,
      energyJ: E,
      boreDropM: -L.y,
      poiM: Z.y - sh,
      driftM: W.z,
      penetrationMm: ((PEN_K * E) / (load.diameterM * 1000)) * load.penetrationMult,
      damage: dmg,
      patternRadiusM: pellets > 1 ? r * Math.tan((load.patternDeg * Math.PI) / 180) : 0,
      torsoShotsToKill100: torsoAll > 0 ? Math.ceil(100 / torsoAll - 1e-9) : Infinity,
    };
  });
  return { weaponId: o.weaponId, ammoId: load.ammoId, load, muzzleSpeedMps: v0, zeroRangeM: zr, sightHeightM: sh, zeroElevationRad: theta, pellets, rows };
}

const pad = (s: string, n: number) => (s.length >= n ? s : ' '.repeat(n - s.length) + s);
const num = (v: number, d: number, w: number) => pad(Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d) : '-', w);

/** A fixed-width text table of every weapon with ballistics and its default ammunition, for designers. */
export function formatArsenalTable(arsenal: Arsenal, ranges: readonly number[] = DEFAULT_SCENARIO_RANGES_M): string {
  const lines: string[] = [];
  lines.push('ARSENAL BALLISTICS TABLE (generated by tests/ballistics/arsenal-table.test.ts; do not edit by hand)');
  lines.push('Sea level, no wind except the drift column (4 m/s full-value crosswind). Damage per projectile vs a human, no armour, difficulty 1.');
  lines.push('tof s | speed m/s | energy J | bore drop m | POI m (vs sight line, weapon zero) | drift m | pen mm pine | head/torso/arm/leg dmg | torso shots to kill 100 HP (all pellets)');
  lines.push('');
  for (const w of arsenal.weapons.values()) {
    if (!w.ballistics || !w.default_ammo_id) continue;
    const res = runScenario(arsenal, { weaponId: w.id, distancesM: ranges });
    lines.push(
      `${w.id} + ${res.ammoId}: v0 ${res.muzzleSpeedMps.toFixed(0)} m/s, ${(res.load.massKg * 1000).toFixed(2)} g, BC ${res.load.bcG1}, zero ${res.zeroRangeM} m, sight ${res.sightHeightM} m` +
        (res.pellets > 1 ? `, ${res.pellets} pellets, pattern ${res.load.patternDeg.toFixed(2)} deg` : '') +
        `, wound x${res.load.woundFactor}`,
    );
    lines.push(`  ${pad('m', 5)} ${pad('tof', 7)} ${pad('speed', 6)} ${pad('energy', 7)} ${pad('drop', 7)} ${pad('POI', 7)} ${pad('drift', 6)} ${pad('pen', 5)} ${pad('head', 6)} ${pad('torso', 6)} ${pad('arm', 5)} ${pad('leg', 5)} ${pad('STK', 4)}${res.pellets > 1 ? pad('pat r', 7) : ''}`);
    for (const r of res.rows) {
      if (!r.reached) {
        lines.push(`  ${pad(String(r.distanceM), 5)}   (does not reach)`);
        continue;
      }
      lines.push(
        `  ${pad(String(r.distanceM), 5)} ${num(r.tofS, 3, 7)} ${num(r.speedMps, 0, 6)} ${num(r.energyJ, 0, 7)} ${num(r.boreDropM, 2, 7)} ${num(r.poiM, 2, 7)} ${num(r.driftM, 2, 6)} ${num(r.penetrationMm, 0, 5)} ${num(r.damage.head, 1, 6)} ${num(r.damage.torso, 1, 6)} ${num(r.damage.arm, 1, 5)} ${num(r.damage.leg, 1, 5)} ${pad(Number.isFinite(r.torsoShotsToKill100) ? String(r.torsoShotsToKill100) : '-', 4)}` +
          (res.pellets > 1 ? num(r.patternRadiusM, 2, 7) : ''),
      );
    }
    lines.push('');
  }
  return lines.join('\n');
}

/* ------------------------------------------------------------------ live range */

/** A tiny world for the range: flat ground at y = 0 plus figure rigs. Useful for tests and the client's range scene. */
export class RangeWorld implements WorldQuery {
  readonly rigs: FigureRig[] = [];
  private readonly tester = new BoxRigHitTester();
  constructor(public groundMaterial = 'earth') {}

  sweep(q: Parameters<WorldQuery['sweep']>[0], out: WorldHit[]): number {
    let n = 0;
    for (const rig of this.rigs) {
      if (rig.targetId === q.ownerId || n >= out.length) continue;
      n += this.tester.sweepRig(rig, q.ax, q.ay, q.az, q.dx, q.dy, q.dz, q.length, out, n);
    }
    if (q.ay > 0 && q.by <= 0 && n < out.length) {
      const t = (q.ay / (q.ay - q.by)) * q.length;
      const h = out[n++]!;
      h.distance = t;
      h.px = q.ax + q.dx * t;
      h.py = 0;
      h.pz = q.az + q.dz * t;
      h.nx = 0;
      h.ny = 1;
      h.nz = 0;
      h.material = this.groundMaterial;
      h.thicknessM = 0;
      h.colliderId = 1;
      h.targetId = -1;
      h.zone = null;
      h.blockHp = -1;
    }
    sortHits(out, n);
    return n;
  }

  volumeExit(): number {
    return -1;
  }
}

export interface FigureShotOptions {
  weaponId: string;
  ammoId?: string;
  distanceM: number;
  /** Height of the aim point on the figure, m (torso centre 1.15, head 1.57). */
  aimHeightM?: number;
  /** Shooter eye height, m. Default 1.6. */
  eyeHeightM?: number;
  spreadDeg?: number;
  seed?: number;
}

/** Fire a live round through the pool at a standing figure on the range and collect what it hit. */
export function shootFigure(arsenal: Arsenal, o: FigureShotOptions): { hits: ProjectileHitEvent[]; load: ProjectileLoad } {
  const load = resolveLoadById(arsenal, o.weaponId, o.ammoId);
  const sim = createBallisticsSim(64);
  const world = new RangeWorld();
  world.rigs.push(humanRig(7, { x: o.distanceM, y: 0, z: 0 }, -Math.PI / 2));
  const bus = new EventBus();
  const hits: ProjectileHitEvent[] = [];
  bus.on('projectile_hit', (e) => hits.push(e));
  const eye: Vec3 = { x: 0, y: o.eyeHeightM ?? 1.6, z: 0 };
  const target: Vec3 = { x: o.distanceM, y: o.aimHeightM ?? 1.15, z: 0 };
  fireShot(sim, { load, origin: eye, aim: { x: target.x - eye.x, y: target.y - eye.y, z: 0 }, ownerId: 1, seed: o.seed ?? 1, spreadDeg: o.spreadDeg ?? 0 }, { bus });
  for (let i = 0; i < 60 * 12 && sim.store.count > 0; i++) stepBallistics(sim, 1 / 60, { world, bus });
  return { hits, load };
}
