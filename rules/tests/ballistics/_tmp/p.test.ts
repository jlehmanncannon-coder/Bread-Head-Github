import { it } from 'vitest';
import { EventBus } from '../../../src/core';
import { loadData } from '../../helpers/data';
import { buildArsenal, createBallisticsSim, fireShot, makeGustWind, resolveLoadById, stepBallistics, type WorldQuery } from '../../../src/ballistics';
const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
function bench(label: string, world: WorldQuery, wind: boolean, bus: boolean) {
  const sim = createBallisticsSim(1024);
  const loads = ['crankworth_battery_gun', 'thackeray_m73_homesteader', 'bellweather_arbiter', 'nordvik_side_gate', 'gristmill_trapdoor'].map((w) => resolveLoadById(arsenal, w));
  for (let i = 0; i < 500; i++) fireShot(sim, { load: loads[i % 5]!, origin: { x: 0, y: 2, z: i * 0.5 }, aim: { x: 1, y: 0.03, z: 0 }, ownerId: 1, seed: i + 1 });
  const ctx = { world, bus: bus ? new EventBus() : null, wind: wind ? makeGustWind({ baseX: 2, baseZ: 3 }) : null };
  for (let i = 0; i < 60; i++) stepBallistics(sim, 1 / 60, ctx);
  const t0 = performance.now();
  for (let i = 0; i < 100; i++) stepBallistics(sim, 1 / 60, ctx);
  console.log(label, ((performance.now() - t0) / 100).toFixed(3), 'ms', sim.store.count);
}
it('bench', () => {
  const empty: WorldQuery = { sweep: () => 0 };
  for (let r = 0; r < 3; r++) {
    bench('empty no wind no bus', empty, false, false);
    bench('empty wind bus', empty, true, true);
  }
});
