/**
 * Performance: step 500 live projectiles (a crank-gun set piece is 150-250, B.8) and report ms per 60 Hz step
 * (two 120 Hz substeps, each with a swept segment query per projectile). Target: under 0.5 ms for ballistics itself.
 * The WorldQuery here is a cheap ground plane plus three figures, so the number is the module's own cost, not Rapier's.
 */
import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { loadData } from '../helpers/data';
import { buildArsenal, createBallisticsSim, fireShot, humanRig, liveCount, makeGustWind, resolveLoadById, stepBallistics } from '../../src/ballistics';
import { TestWorld } from './world';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

describe('performance', () => {
  it('steps 500 live projectiles', () => {
    const sim = createBallisticsSim(1024);
    const world = new TestWorld();
    world.ground = { y: -50, material: 'earth' };
    for (let i = 0; i < 3; i++) world.rigs.push(humanRig(10 + i, { x: 2000, y: 0, z: i * 5 }, 0));
    const loads = ['crankworth_battery_gun', 'thackeray_m73_homesteader', 'bellweather_arbiter', 'nordvik_side_gate', 'gristmill_trapdoor'].map((w) => resolveLoadById(arsenal, w));
    for (let i = 0; i < 500; i++) {
      const load = loads[i % loads.length]!;
      fireShot(sim, { load, origin: { x: 0, y: 2, z: (i % 50) * 0.5 }, aim: { x: 1, y: 0.02 + (i % 7) * 0.003, z: 0 }, ownerId: 1, seed: i + 1, spreadDeg: 0.5 });
    }
    expect(liveCount(sim)).toBe(500);
    const bus = new EventBus(); // a bus with no listeners: emits are cheap
    const ctx = { world, bus, wind: makeGustWind({ baseX: 2, baseZ: 3 }) };
    // Warm up the JIT.
    for (let i = 0; i < 30; i++) stepBallistics(sim, 1 / 60, ctx);
    const N = 60;
    let best = Infinity;
    let total = 0;
    for (let i = 0; i < N; i++) {
      const t0 = performance.now();
      stepBallistics(sim, 1 / 60, ctx);
      const dt = performance.now() - t0;
      total += dt;
      best = Math.min(best, dt);
    }
    const mean = total / N;
    expect(liveCount(sim)).toBe(500);
    // eslint-disable-next-line no-console
    console.log(`[ballistics perf] 500 live projectiles: mean ${mean.toFixed(3)} ms, best ${best.toFixed(3)} ms per 60 Hz step (2 substeps)`);
    // Generous ceiling so a slow CI box does not flake; the report states the measured number.
    expect(mean).toBeLessThan(5);
  });
});
