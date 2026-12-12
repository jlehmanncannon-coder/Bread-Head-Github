/**
 * CPU-side budgets (Node, single thread). Run: npm run bench
 * Prints a table; asserts only loose ceilings so it doubles as a regression tripwire.
 */
import { expect, test } from 'vitest';
import { makePlaceholderWorld } from '../src/sim/placeholderWorld';
import { Terrain } from '../src/sim/terrain';
import { buildChunkMesh } from '../src/sim/chunkMesh';
import { generateScatterTile, SCATTER_LAYERS, SCATTER_STRIDE } from '../src/sim/scatter';
import { selectChunks } from '../src/sim/lod';
import { DEFAULT_MOTOR, emptyMotorInput, motorPostMove, motorStep, newMotorState } from '../src/sim/characterMotor';
import { Animator } from '../src/sim/animation';
import { initRapier, PhysicsWorld } from '../src/physics/physicsWorld';
import { FloatingOrigin } from '../src/sim/origin';

const out = (s: string) => process.stderr.write(s + '\n');
function time(n: number, fn: (i: number) => void): number {
  for (let i = 0; i < Math.min(n, 5); i++) fn(i); // warm-up
  const t0 = performance.now();
  for (let i = 0; i < n; i++) fn(i);
  return (performance.now() - t0) / n;
}

test('engine CPU budgets', async () => {
  let t0 = performance.now();
  const def = makePlaceholderWorld();
  const genMs = performance.now() - t0;
  t0 = performance.now();
  const terrain = new Terrain(def);
  const initMs = performance.now() - t0;
  const heightUs = time(20000, (i) => terrain.height((i * 137.1) % 14000, (i * 91.7) % 12000)) * 1000;
  const chunk64 = time(20, (i) => buildChunkMesh(terrain, 5000 + i * 128, 3000, 128, 64));
  const chunk32 = time(20, (i) => buildChunkMesh(terrain, 5000 + i * 128, 3000, 128, 32));
  const m = buildChunkMesh(terrain, 5000, 3000, 128, 64);
  const large = time(6, (i) => generateScatterTile(terrain, 1024 + i * 256, 1024, 256, SCATTER_LAYERS[0].kinds));
  const small = time(10, (i) => generateScatterTile(terrain, 7000 + i * 64, 6000, 64, SCATTER_LAYERS[1].kinds));
  const forestTile = generateScatterTile(terrain, 1024, 1024, 256, SCATTER_LAYERS[0].kinds);
  const chunks = selectChunks(7000, 6000, 2);
  const selectMs = time(50, () => selectChunks(7000 + Math.random() * 10, 6000, 2));
  const tris = chunks.length * (64 * 64 * 2 + 4 * 64 * 2);

  const R = await initRapier();
  const origin = new FloatingOrigin();
  origin.set(7000, 6000);
  const pw = new PhysicsWorld(R, terrain, origin);
  t0 = performance.now();
  pw.updateTiles(7000, 6000, Infinity);
  const physAllMs = performance.now() - t0;
  const tileMs = physAllMs / pw.tileCount;

  const s = newMotorState(); s.grounded = true;
  const inp = emptyMotorInput(); inp.moveY = 1; inp.sprint = true;
  const motorUs = time(100000, () => { const d = motorStep(s, inp, 1 / 60, DEFAULT_MOTOR); motorPostMove(s, true, d, d, 1 / 60); }) * 1000;
  const anim = new Animator();
  const animUs = time(100000, () => anim.update({ speed: 5, grounded: true, vy: 0, crouching: false, seated: false, lookPitch: 0 }, 1 / 60)) * 1000;

  const rows: [string, string][] = [
    ['placeholder WorldDef generation', `${genMs.toFixed(1)} ms`],
    ['Terrain init (bake splines)', `${initMs.toFixed(1)} ms`],
    ['height(x,z) sample', `${heightUs.toFixed(2)} us`],
    ['chunk mesh 128 m @ 64x64 (LOD0, 2 m)', `${chunk64.toFixed(2)} ms`],
    ['chunk mesh 128 m @ 32x32', `${chunk32.toFixed(2)} ms`],
    ['chunk memory (64x64 + skirts)', `${(m.bytes / 1024).toFixed(1)} KiB, ${m.triangles} tris`],
    ['LOD selection (whole view)', `${selectMs.toFixed(3)} ms -> ${chunks.length} chunks, ${(tris / 1e6).toFixed(2)}M tris loaded`],
    ['scatter tile 256 m (trees/rocks/cacti)', `${large.toFixed(2)} ms (forest tile: ${forestTile.length / SCATTER_STRIDE} instances)`],
    ['scatter tile 64 m (grass/shrubs)', `${small.toFixed(2)} ms`],
    ['physics heightfield tile 32 m @ 2 m', `${tileMs.toFixed(2)} ms (${pw.tileCount} tiles around player)`],
    ['motor step', `${motorUs.toFixed(3)} us`],
    ['animator update', `${animUs.toFixed(3)} us`],
  ];
  out('\n' + rows.map(([a, b]) => `${a.padEnd(42)} ${b}`).join('\n') + '\n');
  expect(chunk64).toBeLessThan(200);
  expect(heightUs).toBeLessThan(50);
}, 120000);
