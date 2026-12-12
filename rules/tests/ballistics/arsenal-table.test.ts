/**
 * Prints the whole arsenal's ballistics (drop, time of flight, retained energy, penetration, damage by zone) to a
 * snapshot file designers can read: tests/ballistics/__snapshots__/arsenal-table.txt.
 * When data or tuning changes on purpose, regenerate with `npx vitest run tests/ballistics -u`.
 */
import { describe, expect, it } from 'vitest';
import { loadData } from '../helpers/data';
import { buildArsenal, formatArsenalTable, runScenario, shootFigure } from '../../src/ballistics';

const arsenal = buildArsenal(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));

describe('arsenal table', () => {
  it('matches the snapshot file', async () => {
    const table = formatArsenalTable(arsenal);
    expect(table).toContain('bellweather_arbiter + c45_colt_standard');
    await expect(table).toMatchFileSnapshot('./__snapshots__/arsenal-table.txt');
  });

  it('runScenario covers any ammunition, not only the default', () => {
    const r = runScenario(arsenal, { weaponId: 'thackeray_m73_homesteader', ammoId: 'c44_40_express', distancesM: [100] });
    const std = runScenario(arsenal, { weaponId: 'thackeray_m73_homesteader', distancesM: [100] });
    expect(r.rows[0]!.damage.torso).toBeGreaterThan(std.rows[0]!.damage.torso);
    expect(r.rows[0]!.penetrationMm).toBeLessThan(std.rows[0]!.penetrationMm);
  });

  it('a live round through the pool hits the figure where the harness says', () => {
    const { hits } = shootFigure(arsenal, { weaponId: 'bellweather_arbiter', distanceM: 25, aimHeightM: 1.15 });
    expect(hits[0]!.zone).toBe('torso');
    const table = runScenario(arsenal, { weaponId: 'bellweather_arbiter', distancesM: [25] }).rows[0]!;
    expect(hits[0]!.energyJ).toBeCloseTo(table.energyJ, -1);
    const head = shootFigure(arsenal, { weaponId: 'gristmill_trapdoor', distanceM: 100, aimHeightM: 1.57 });
    expect(head.hits[0]!.zone).toBe('head');
  });
});
