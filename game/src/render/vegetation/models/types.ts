/**
 * The contract every plant and rock model file implements.
 *
 * A model builds ONE variant at ONE level of detail into a PartBuilder (from @kit/core: flat-shaded,
 * vertex-coloured triangles). Conventions:
 *  - origin at the base centre on the ground, +Y up, metres, at instance scale 1 (the species'
 *    nominal `height` in species.ts);
 *  - lod 0 = near (full model; budget in MODEL_BUDGET), lod 1 = mid (simplified, same silhouette and
 *    colours), lod 2 = far (a handful of boxes/prisms: keep the silhouette and the trunk if it reads);
 *  - closed shapes only (boxes, prisms, wedges, gables): the plant material is single-sided. For thin
 *    flat things (leaves, pads, blades) use thin boxes;
 *  - colours as sRGB hex from design/art.md section 2 (foliage +-8% value per variant; top faces of
 *    foliage +12%, bottom -15%: use `leafBox`); rocks in neutral grey around STONE_BASE_HEX (#b4b4b4)
 *    because the region's stone colour is multiplied in per instance;
 *  - deterministic: use only the given `rng` (seeded per species/variant/lod), never Math.random.
 */
import type { PartBuilder } from '@kit/core/builder';
import type { Rng } from '@kit/core/random';

export type Lod = 0 | 1 | 2;

export interface ModelSpec {
  build(b: PartBuilder, variant: number, lod: Lod, rng: Rng): void;
}

export type ModelSet = Record<string, ModelSpec>;

/** Triangle budgets per variant: [near, mid, far] by size class. */
export const MODEL_BUDGET = {
  giantTree: [900, 220, 60],
  tree: [520, 160, 48],
  smallTree: [340, 110, 40],
  shrub: [220, 64, 24],
  plant: [240, 64, 24],
  rock: [130, 48, 24],
  /** Crops and other things placed in their thousands. */
  crop: [110, 24, 0],
} as const;
