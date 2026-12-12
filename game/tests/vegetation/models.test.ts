import { describe, expect, it } from 'vitest';
import { buildModel, hasModel } from '../../src/render/vegetation/models';
import { MODEL_BUDGET } from '../../src/render/vegetation/models/types';
import { getLodGeometry, lodBands } from '../../src/render/vegetation/library';
import { SPECIES } from '../../src/render/vegetation/species';

/** Size class -> triangle budget per variant [near, mid, far]. */
function budget(id: string, kind: string, height: number): readonly number[] {
  if (id === 'corn') return MODEL_BUDGET.crop;
  if (kind === 'tree') return height > 40 ? MODEL_BUDGET.giantTree : height > 8 ? MODEL_BUDGET.tree : MODEL_BUDGET.smallTree;
  if (kind === 'rock') return id === 'outcrop' || id === 'hoodoo' ? MODEL_BUDGET.tree : MODEL_BUDGET.rock;
  if (kind === 'cactus') return height > 3 ? MODEL_BUDGET.tree : MODEL_BUDGET.plant;
  if (kind === 'shrub') return MODEL_BUDGET.shrub;
  if (kind === 'wood') return MODEL_BUDGET.rock;
  return MODEL_BUDGET.plant;
}

describe('vegetation models', () => {
  for (let si = 0; si < SPECIES.length; si++) {
    const sp = SPECIES[si];
    it(`${sp.id}: every variant and LOD builds within budget and size`, () => {
      const bands = lodBands(si);
      const b = budget(sp.id, sp.kind, sp.height);
      for (let lod = 0 as 0 | 1 | 2; lod <= 2; lod = (lod + 1) as 0 | 1 | 2) {
        if (!bands[lod]) continue;
        for (let v = 0; v < sp.variants; v++) {
          const pb = buildModel(si, v, lod);
          const tris = pb.triangleCount;
          expect(tris, `${sp.id} v${v} lod${lod} has triangles`).toBeGreaterThan(0);
          expect(tris, `${sp.id} v${v} lod${lod} triangle budget`).toBeLessThanOrEqual(b[lod]);
          const mesh = pb.build();
          mesh.geometry.computeBoundingBox();
          const bb = mesh.geometry.boundingBox!;
          // sits on the ground (a little below for roots and sinking is fine) and is roughly the nominal height
          expect(bb.min.y, `${sp.id} v${v} lod${lod} base`).toBeGreaterThan(-Math.max(0.6, sp.height * 0.25));
          expect(bb.max.y, `${sp.id} v${v} lod${lod} top`).toBeGreaterThan(sp.height * 0.4);
          expect(bb.max.y, `${sp.id} v${v} lod${lod} top`).toBeLessThan(sp.height * 1.6 + 0.3);
        }
      }
      if (lod0(si)) expect(getLodGeometry(si, 0)!.trisPerVariant.length).toBe(sp.variants);
    });
  }
  it('reports which species still use the fallback model', () => {
    const missing = SPECIES.filter((s) => !hasModel(s.id)).map((s) => s.id);
    console.log(`fallback models: ${missing.length ? missing.join(', ') : 'none'}`);
  });
});

function lod0(si: number): boolean { return !!lodBands(si)[0]; }
