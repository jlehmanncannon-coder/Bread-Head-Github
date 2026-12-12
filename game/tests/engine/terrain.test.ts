import { describe, expect, it } from 'vitest';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { Terrain } from '../../src/sim/terrain';
import { buildChunkMesh } from '../../src/sim/chunkMesh';
import { selectChunks, DEFAULT_LOD } from '../../src/sim/lod';
import type { WorldDef } from '../../src/sim/worldDef';

const world = makePlaceholderWorld();
const terrain = new Terrain(world);

/** Height of the render mesh at a local vertex (i, j) of a chunk. */
function vertexHeight(m: ReturnType<typeof buildChunkMesh>, res: number, i: number, j: number): number {
  return m.positions[(j * (res + 1) + i) * 3 + 1];
}

describe('terrain determinism', () => {
  it('same seed and WorldDef give identical heights, colours and meshes', () => {
    const a = new Terrain(makePlaceholderWorld(1893));
    const b = new Terrain(makePlaceholderWorld(1893));
    for (let k = 0; k < 500; k++) {
      const x = (k * 977.31) % 14000, z = (k * 613.7) % 12000;
      expect(a.height(x, z)).toBe(b.height(x, z));
      expect(a.biome(x, z).id).toBe(b.biome(x, z).id);
    }
    const ma = buildChunkMesh(a, 6400, 2560, 128, 16), mb = buildChunkMesh(b, 6400, 2560, 128, 16);
    expect(Array.from(ma.positions)).toEqual(Array.from(mb.positions));
    expect(Array.from(ma.colors)).toEqual(Array.from(mb.colors));
  });

  it('a different seed gives a different world', () => {
    const a = new Terrain(makePlaceholderWorld(1));
    const b = new Terrain(makePlaceholderWorld(2));
    let diff = 0;
    for (let k = 0; k < 100; k++) diff += Math.abs(a.height(k * 131, k * 97) - b.height(k * 131, k * 97));
    expect(diff / 100).toBeGreaterThan(1);
  });

  it('respects the brief: heights within sea floor .. ~1400 m, sea in the south-east, peaks in the north', () => {
    let max = -Infinity, maxZ = 0;
    for (let z = 0; z <= 12000; z += 100) for (let x = 0; x <= 14000; x += 100) {
      const h = terrain.height(x, z);
      if (h > max) { max = h; maxZ = z; }
    }
    expect(max).toBeGreaterThan(1100);
    expect(max).toBeLessThan(1600);
    expect(maxZ).toBeLessThan(4000);
    expect(terrain.height(13800, 11800)).toBeLessThan(0);
    expect(terrain.biome(2000, 10000).id).toBe('the_scorch');
    expect(terrain.biome(7000, 6500).id).toBe('big_lonesome');
  });
});

describe('height continuity', () => {
  it('is continuous: no jumps anywhere (incl. region borders, mesas, splines)', () => {
    // A jump shows up as a change that does not shrink with the step. For a continuous
    // function, a 10x smaller step gives a ~10x smaller change (even on steep mesa cliffs).
    let worst = 0;
    for (let k = 0; k < 4000; k++) {
      const x = 50 + ((k * 3571.3) % 13900), z = 50 + ((k * 2903.9) % 11900);
      const h = terrain.height(x, z);
      const d10 = Math.abs(terrain.height(x + 0.01, z) - h) + Math.abs(terrain.height(x, z + 0.01) - h);
      const d1 = Math.abs(terrain.height(x + 0.001, z) - h) + Math.abs(terrain.height(x, z + 0.001) - h);
      expect(d1).toBeLessThan(d10 * 0.2 + 1e-4);
      worst = Math.max(worst, d10);
    }
    // steepest slope found is a cliff, not a step: < 0.3 m per cm
    expect(worst).toBeLessThan(0.3);
  });

  it('adjacent chunks share identical edge vertices (same LOD)', () => {
    const res = 32, size = 128;
    for (const [x0, z0] of [[6400, 2560], [2048, 9216], [7168, 6016]]) {
      const a = buildChunkMesh(terrain, x0, z0, size, res);
      const east = buildChunkMesh(terrain, x0 + size, z0, size, res);
      const south = buildChunkMesh(terrain, x0, z0 + size, size, res);
      for (let t = 0; t <= res; t++) {
        expect(vertexHeight(a, res, res, t)).toBe(vertexHeight(east, res, 0, t));
        expect(vertexHeight(a, res, t, res)).toBe(vertexHeight(south, res, t, 0));
      }
      // colours match too (slope uses a 1-cell border so it is seamless)
      for (let t = 0; t <= res; t++) {
        const ia = (t * (res + 1) + res) * 3, ie = (t * (res + 1)) * 3;
        expect(Math.abs(a.colors[ia] - east.colors[ie])).toBeLessThanOrEqual(1);
      }
    }
  });

  it('coarse/fine chunk borders agree at shared vertices; skirts cover the gaps', () => {
    const res = 16;
    const fine = buildChunkMesh(terrain, 6400, 2560, 128, res);
    const coarse = buildChunkMesh(terrain, 6528, 2560, 256, res); // east neighbour, 2x coarser
    // every second fine edge vertex coincides with a coarse edge vertex
    for (let t = 0; t <= res; t += 2) {
      expect(vertexHeight(fine, res, res, t)).toBe(vertexHeight(coarse, res, 0, t / 2));
    }
    // skirts hang below the surface
    const surfVerts = (res + 1) * (res + 1);
    expect(fine.positions.length / 3).toBe(surfVerts + 4 * (res + 1));
    expect(fine.skirt[surfVerts]).toBe(1);
    expect(fine.positions[surfVerts * 3 + 1]).toBeLessThan(fine.positions[1]);
  });
});

describe('base grid interpolation', () => {
  const grid: WorldDef = { ...makePlaceholderWorld(), regions: makePlaceholderWorld().regions.map((r) => ({ ...r, noise: { ...r.noise, amplitude_m: 0, offset_m: 0, terrace_m: 0 } })), splines: [] };
  const flat = new Terrain(grid);
  it('passes exactly through grid samples', () => {
    const g = grid.base_elevation;
    for (const [c, r] of [[10, 10], [70, 20], [100, 90], [140, 120]]) {
      expect(flat.baseHeight(c * g.spacing_m, r * g.spacing_m)).toBeCloseTo(g.heights_m[r * g.cols + c], 6);
    }
  });
  it('is smooth (C1): slopes match across a cell boundary', () => {
    const x = 50 * 100, z = 4321;
    const e = 1e-3;
    const left = (flat.baseHeight(x, z) - flat.baseHeight(x - e, z)) / e;
    const right = (flat.baseHeight(x + e, z) - flat.baseHeight(x, z)) / e;
    expect(Math.abs(left - right)).toBeLessThan(1e-2);
  });
  it('clamps outside the world box instead of failing', () => {
    expect(Number.isFinite(flat.height(-5000, -5000))).toBe(true);
    expect(Number.isFinite(flat.height(30000, 30000))).toBe(true);
  });
});

describe('LOD selection', () => {
  it('produces a gap-free, non-overlapping cover with finest chunks near the camera', () => {
    const cx = 7000, cz = 6000;
    const chunks = selectChunks(cx, cz, 2);
    // the chunk under the camera is the finest level
    const under = chunks.find((c) => cx >= c.x0 && cx < c.x0 + c.size && cz >= c.z0 && cz < c.z0 + c.size)!;
    expect(under.size).toBe(DEFAULT_LOD.minSize);
    // at least 3 LOD rings
    expect(new Set(chunks.map((c) => c.size)).size).toBeGreaterThanOrEqual(3);
    // sample points: each covered exactly once within the view distance
    for (let k = 0; k < 300; k++) {
      const a = k * 2.399, r = (k / 300) * DEFAULT_LOD.viewDistance * 0.9;
      const px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r;
      const n = chunks.filter((c) => px >= c.x0 && px < c.x0 + c.size && pz >= c.z0 && pz < c.z0 + c.size).length;
      expect(n).toBe(1);
    }
    // view distance reaches distant mountains
    const far = Math.max(...chunks.map((c) => Math.hypot(c.x0 + c.size / 2 - cx, c.z0 + c.size / 2 - cz)));
    expect(far).toBeGreaterThan(6000);
  });
});
