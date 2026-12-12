import { test } from 'vitest';
import { selectChunks, DEFAULT_LOD } from '../src/sim/lod';
import { buildChunkMesh } from '../src/sim/chunkMesh';
import { makePlaceholderWorld } from '../src/sim/placeholderWorld';
import { Terrain } from '../src/sim/terrain';
const log = (s: string) => process.stderr.write(s + '\n');
test('probe', () => {
  for (const [min, f, vd] of [[128, 1.6, 9000], [128, 1.3, 9000], [128, 2, 9000], [64, 1.6, 9000]]) {
    const c = selectChunks(7000, 6000, 2, { ...DEFAULT_LOD, minSize: min, lodFactor: f, viewDistance: vd });
    const by: Record<number, number> = {}; c.forEach((x) => (by[x.size] = (by[x.size] ?? 0) + 1));
    log(`${min} ${f} ${vd}: ${c.length} ${JSON.stringify(by)}`);
  }
  const t = new Terrain(makePlaceholderWorld());
  for (const res of [32, 64]) { const t0 = performance.now(); const m = buildChunkMesh(t, 7000, 6000, 128, res); log(`res ${res} ms ${performance.now() - t0} bytes ${m.bytes}`); }
}, 100000);
