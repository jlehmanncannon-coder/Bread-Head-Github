import { beforeAll, describe, expect, it } from 'vitest';
import { initRapier, PhysicsWorld, type Rapier } from '../../src/physics/physicsWorld';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { Terrain } from '../../src/sim/terrain';
import { FloatingOrigin } from '../../src/sim/origin';

let R: Rapier;
const terrain = new Terrain(makePlaceholderWorld());
beforeAll(async () => { R = await initRapier(); });

describe('terrain heightfield colliders', () => {
  it('match Terrain.height at grid points (orientation check) incl. after rebase', () => {
    const origin = new FloatingOrigin();
    origin.set(6000, 2000); // mountainous, uneven ground
    const pw = new PhysicsWorld(R, terrain, origin);
    pw.updateTiles(6010, 2010, Infinity);
    pw.step();
    for (const [x, z] of [[6002, 2004], [5990, 2030], [6050, 1990], [6031.5, 2010.25]]) {
      const d = pw.raycast(x, 3000, z, 0, -1, 0, 5000);
      expect(d).not.toBeNull();
      const hitY = 3000 - d!;
      // exact on grid nodes, close between them (same diagonal as the render mesh)
      expect(Math.abs(hitY - terrain.height(x, z))).toBeLessThan(Number.isInteger(x) && x % 2 === 0 && z % 2 === 0 ? 0.01 : 0.6);
    }
    const shift = origin.set(7000, 2000);
    pw.rebase(shift.dx, shift.dz);
    pw.step();
    const d = pw.raycast(6002, 3000, 2004, 0, -1, 0, 5000);
    expect(Math.abs(3000 - d! - terrain.height(6002, 2004))).toBeLessThan(0.01);
  });
});
