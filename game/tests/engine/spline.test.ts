import { describe, expect, it } from 'vitest';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { Terrain, TerrainSample } from '../../src/sim/terrain';
import { monotonicDownhill, sampleCatmullRom, smoothProfile } from '../../src/sim/spline';
import type { WorldDef } from '../../src/sim/worldDef';

function worldWith(splines: WorldDef['splines']): Terrain {
  return new Terrain({ ...makePlaceholderWorld(), splines });
}
const natural = worldWith([]);

describe('spline sampling', () => {
  it('Catmull-Rom passes through control points', () => {
    const pts: [number, number][] = [[0, 0], [100, 50], [200, 0], [300, 80]];
    const s = sampleCatmullRom(pts, 5);
    for (const p of pts) expect(s.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6)).toBe(true);
    for (let i = 1; i < s.length; i++) expect(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])).toBeLessThan(10);
  });
  it('profile helpers: running min and box filter', () => {
    expect(Array.from(monotonicDownhill(new Float64Array([5, 7, 3, 4, 1])))).toEqual([5, 5, 3, 3, 1]);
    const v = smoothProfile(new Float64Array([0, 0, 10, 0, 0]), new Float64Array([0, 1, 2, 3, 4]), 2);
    expect(v[2]).toBeCloseTo(10 / 3);
    expect(v[0]).toBe(0);
  });
});

describe('spline carving and flattening', () => {
  it('a river carves a bed below the natural terrain and flows downhill', () => {
    const t = worldWith([{ id: 'test_river', kind: 'river', width_m: 20, falloff_m: 30, depth_m: 4, points_m: [[6000, 2000], [7000, 5000], [8000, 7000]] }]);
    const sp = t.splines[0];
    for (let i = 1; i < sp.target.length; i++) expect(sp.target[i]).toBeLessThanOrEqual(sp.target[i - 1] + 1e-9);
    const s = new TerrainSample(t.regions.length);
    for (const k of [10, 50, 100, 200]) {
      const x = sp.xs[k], z = sp.zs[k];
      t.sample(x, z, s);
      expect(s.height).toBeLessThanOrEqual(natural.height(x, z) - 0.5);
      expect(s.height).toBeCloseTo(Math.min(natural.height(x, z), sp.target[k]), 1);
      expect(s.river).toBeGreaterThan(0.9);
      expect(s.riverWater).toBeGreaterThan(s.height);
    }
    // far from the river nothing changes
    expect(t.height(2000, 9000)).toBe(natural.height(2000, 9000));
  });

  it('a road flattens across its width and blends back over the falloff', () => {
    const t = worldWith([{ id: 'test_road', kind: 'road', width_m: 8, falloff_m: 20, smoothing_m: 200, points_m: [[9000, 4000], [11500, 4200]] }]);
    const x = 10500, zc = 4000 + (200 * 1500) / 2500; // on the straight segment
    const h0 = t.height(x, zc), h1 = t.height(x, zc + 2.5), h2 = t.height(x, zc - 2.5);
    // across the road the surface is level (within the gentle along-road grade)
    expect(Math.abs(h1 - h0)).toBeLessThan(0.3);
    expect(Math.abs(h2 - h0)).toBeLessThan(0.3);
    // beyond the falloff it is the natural terrain
    expect(t.height(x, zc + 40)).toBe(natural.height(x, zc + 40));
    const s = new TerrainSample(t.regions.length);
    expect(t.sample(x, zc, s).road).toBeGreaterThan(0.9);
  });

  it('is continuous across the spline edge', () => {
    const t = worldWith([{ id: 'test_rail', kind: 'rail', width_m: 8, falloff_m: 30, points_m: [[3000, 6500], [9000, 6800]] }]);
    let worst = 0;
    for (let dz = -50; dz <= 50; dz += 0.05) {
      const z = 6650 + dz;
      worst = Math.max(worst, Math.abs(t.height(6000, z + 0.05) - t.height(6000, z)));
    }
    expect(worst).toBeLessThan(0.5);
  });
});
