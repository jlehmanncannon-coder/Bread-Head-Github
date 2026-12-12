/**
 * Performance: step 500 live projectiles (a crank-gun set piece is 150-250, B.8) and report ms per 60 Hz step
 * (two 120 Hz substeps, each with a swept segment query per projectile). Target: under 0.5 ms for ballistics itself.
 * Two worlds: an empty WorldQuery (the module's own cost) and the brute-force test world (ground plus 3 rigs, no
 * broadphase: 33 box tests per sweep), which shows how much a naive port adds.
 */
import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { loadData } from '../helpers/data';
import { buildArsenal, createBallisticsSim, fireShot, humanRig, liveCount, makeGustWind, resolveLoadById, stepBallistics, type WorldQuery } from '../../src/ballistics';
import { TestWorld } from './world';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

function bench(world: WorldQuery): { mean: number; best: number } {
  const sim = createBallisticsSim(1024);
  const loads = ['crankworth_battery_gun', 'thackeray_m73_homesteader', 'bellweather_arbiter', 'nordvik_side_gate', 'gristmill_trapdoor'].map((w) => resolveLoadById(arsenal, w));
  for (let i = 0; i < 500; i++) {
    fireShot(sim, { load: loads[i % loads.length]!, origin: { x: 0, y: 2, z: (i % 50) * 0.5 }, aim: { x: 1, y: 0.02 + (i % 7) * 0.003, z: 0 }, ownerId: 1, seed: i + 1, spreadDeg: 0.5 });
  }
  expect(liveCount(sim)).toBe(500);
  const ctx = { world, bus: new EventBus(), wind: makeGustWind({ baseX: 2, baseZ: 3 }) };
  for (let i = 0; i < 60; i++) stepBallistics(sim, 1 / 60, ctx); // JIT warm-up
  const N = 120;
  let best = Infinity;
  let total = 0;
  for (let i = 0; i < N; i++) {
    const t0 = performance.now();
    stepBallistics(sim, 1 / 60, ctx);
    const dt = performance.now() - t0;
    total += dt;
    best = Math.min(best, dt);
  }
  expect(liveCount(sim)).toBe(500);
  return { mean: total / N, best };
}

describe('performance', () => {
  it('steps 500 live projectiles', () => {
    const own = bench({ sweep: () => 0 });
    const world = new TestWorld();
    world.ground = { y: -50, material: 'earth' };
    for (let i = 0; i < 3; i++) world.rigs.push(humanRig(10 + i, { x: 2000, y: 0, z: i * 5 }, 0));
    const naive = bench(world);
    // eslint-disable-next-line no-console
    console.log(
      `[ballistics perf] 500 live projectiles, per 60 Hz step: module ${own.mean.toFixed(3)} ms (best ${own.best.toFixed(3)}); ` +
        `with brute-force test world ${naive.mean.toFixed(3)} ms (best ${naive.best.toFixed(3)})`,
    );
    // Generous ceilings so a slow CI box does not flake; the report states the measured numbers.
    expect(own.mean).toBeLessThan(2);
    expect(naive.mean).toBeLessThan(10);
  });
});
