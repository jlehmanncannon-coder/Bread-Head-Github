import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
import { emptyFlow, fallsFromWorldJson, WaterModel } from '../../src/sim/waterFlow';
import { buildInlandArrays } from '../../src/render/water/inlandMesh';
import { bakeSeaDepth } from '../../src/render/water/seaMesh';
import { bakeLakeHorizons } from '../../src/render/water/horizon';
import { makeWaterPatternData } from '../../src/render/water/pattern';

const WORLD = new URL('../../../data/world/world.json', import.meta.url);
const hasWorld = existsSync(WORLD);

describe.skipIf(!hasWorld)('water model over data/world/world.json', () => {
  const text = hasWorld ? readFileSync(WORLD, 'utf8') : '{}';
  const def = parseWorldDef(text, 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const terrain = new Terrain(def);
  const t0 = performance.now();
  const model = new WaterModel(terrain, { falls: fallsFromWorldJson(JSON.parse(text)) });
  const modelMs = performance.now() - t0;

  it('builds quickly and finds the named falls', () => {
    expect(modelMs).toBeLessThan(1500); // cold JIT in tests; ~70 ms warm
    expect(model.rivers.length).toBeGreaterThanOrEqual(6);
    expect(model.falls.map((f) => f.id)).toEqual(expect.arrayContaining(['chilblain_falls', 'peril_falls', 'shavings_rapids']));
    const ch = model.falls.find((f) => f.id === 'chilblain_falls')!;
    expect(ch.kind).toBe('falls');
    expect(ch.dropActual).toBeGreaterThan(10);
  });

  it('never puts a river surface in the air or under its own bed', () => {
    for (const r of model.rivers) {
      const sp = r.spline;
      for (let i = 0; i < sp.xs.length; i += 5) {
        const g = terrain.height(sp.xs[i], sp.zs[i]);
        expect(r.surface[i]).toBeGreaterThan(g);
        if (r.surface[i] <= model.seaLevel + 0.01) continue; // the river has become the sea
        // never more than the authored depth (+ smoothing slack) above the real ground
        expect(r.surface[i] - g).toBeLessThan(Math.max(0.25, sp.water[i] - sp.target[i]) + 0.6);
        expect(Number.isFinite(r.tau[i])).toBe(true);
      }
    }
  });

  it('flowAt: the Dawdle flows downstream, slowly, and deep in its middle', () => {
    const r = model.rivers.find((x) => x.id === 'dawdle_river')!;
    const i = Math.floor(r.spline.xs.length * 0.75);
    const x = r.spline.xs[i], z = r.spline.zs[i];
    const f = model.flowAt(x, z);
    expect(f.kind).toBe('river');
    expect(f.id).toBe('dawdle_river');
    expect(f.depth).toBeGreaterThan(0.5);
    const tx = r.spline.xs[i + 1] - r.spline.xs[i - 1], tz = r.spline.zs[i + 1] - r.spline.zs[i - 1];
    expect(f.dirX * tx + f.dirZ * tz).toBeGreaterThan(0);
    expect(f.speed).toBeGreaterThan(0.2);
    expect(f.speed).toBeLessThan(2.5);
    expect(Math.hypot(f.vx, f.vz)).toBeCloseTo(f.speed, 5);
  });

  it('flowAt: mountain streams run faster than the lowland river; falls are marked', () => {
    const ch = model.falls.find((f) => f.id === 'chilblain_falls')!;
    const r = model.rivers.find((x) => x.id === 'dawdle_river')!;
    const m = Math.floor((ch.top + ch.bottom) / 2);
    const f = model.flowAt(r.spline.xs[m], r.spline.zs[m]);
    expect(f.kind).toBe('river');
    expect(f.falls).toBeGreaterThan(0.5);
    expect(f.speed).toBeGreaterThan(3);
  });

  it('flowAt: lakes are still, the sea is the sea, dry land is dry', () => {
    const lake = model.lakes.find((l) => l.id === 'lake_hush')!;
    const cx = lake.polygon.reduce((a, p) => a + p[0], 0) / lake.polygon.length, cz = lake.polygon.reduce((a, p) => a + p[1], 0) / lake.polygon.length;
    const f = model.flowAt(cx, cz);
    expect(f.kind).toBe('lake');
    expect(f.speed).toBe(0);
    expect(f.depth).toBeGreaterThan(2);
    expect(model.flowAt(13500, 6000).kind).toBe('sea');
    const dry = model.flowAt(7150, 6050, emptyFlow());
    expect(dry.kind).toBe('none');
    expect(dry.depth).toBe(0);
  });

  it('flowAt is cheap', () => {
    const out = emptyFlow();
    const t = performance.now();
    for (let i = 0; i < 5000; i++) model.flowAt(6000 + (i * 37) % 6000, 3000 + (i * 91) % 7000, out);
    expect((performance.now() - t) / 5000).toBeLessThan(0.05); // ms
  });

  it('wetBank is 1 at the waterline and 0 well above it', () => {
    const r = model.rivers.find((x) => x.id === 'dawdle_river')!;
    const i = Math.floor(r.spline.xs.length * 0.85);
    const x = r.spline.xs[i], z = r.spline.zs[i];
    expect(model.wetBank(x, z, r.surface[i] + 0.1)).toBeGreaterThan(0.9);
    expect(model.wetBank(x, z, r.surface[i] + 3)).toBe(0);
  });

  it('builds one merged river+lake mesh, a sea depth map and lake horizons without NaN', { timeout: 30000 }, () => {
    const b = buildInlandArrays(model, terrain);
    const pos = b.position;
    for (let i = 0; i < pos.length; i++) expect(Number.isFinite(pos[i])).toBe(true);
    expect(b.triangles).toBeGreaterThan(10000);
    expect(b.triangles).toBeLessThan(400000);
    console.log(`inland: ${b.vertices} verts, ${b.triangles} tris, ${b.ms.toFixed(0)} ms; model ${modelMs.toFixed(0)} ms`);
    const sea = bakeSeaDepth(terrain, 40);
    const hz = bakeLakeHorizons(model, terrain);
    console.log(`sea depth ${sea.nx}x${sea.nz} ${sea.ms.toFixed(0)} ms; horizons ${hz.ms.toFixed(0)} ms`);
    const t = performance.now(); makeWaterPatternData(); console.log(`pattern ${(performance.now() - t).toFixed(0)} ms`);
    console.log(JSON.stringify(model.falls.map((f) => [f.id, f.kind, f.dropAuthored, +f.dropActual.toFixed(1), f.x1.toFixed(0), f.z1.toFixed(0)])));
    console.log(JSON.stringify(model.lakes.map((l) => [l.id, l.level.toFixed(1), l.authoredLevel])));
  });
});
