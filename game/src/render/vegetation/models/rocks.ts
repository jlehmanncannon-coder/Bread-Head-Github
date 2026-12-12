/**
 * Vegetation models: rocks shared by every region (see types.ts). Authored in neutral greys around
 * #b4b4b4; the region's stone colour is multiplied in per instance, so the same boulder is granite in
 * the Hollerhorns, red sandstone in the Scorch and black clinker in the Clinker Hills.
 * Facets get three values (top light, sides mid, a darker strata band) per art.md section 1 and 4.
 */
import type { PartBuilder } from '@kit/core/builder';
import type { Rng } from '@kit/core/random';
import type { ModelSet } from './types';

const TOP = '#cfcfcf', SIDE = '#b4b4b4', DARK = '#989898', BAND = '#a6a6a6';

/** An angular rock: a box with a chipped corner wedge and a strata band. */
function chunk(b: PartBuilder, rng: Rng, size: [number, number, number], at: [number, number, number], lod: number, rot: [number, number, number]): void {
  b.box(size, at, SIDE, { rot, faceColors: [SIDE, DARK, TOP, DARK, BAND, SIDE] });
  if (lod === 0) {
    // strata band and a chipped corner
    b.box([size[0] * 1.02, size[1] * 0.16, size[2] * 1.02], [at[0], at[1] - size[1] * 0.12, at[2]], BAND, { rot });
    b.box([size[0] * 0.45, size[1] * 0.45, size[2] * 0.45], [at[0] + size[0] * 0.32, at[1] + size[1] * 0.32, at[2] + size[2] * 0.3], TOP, { rot: [rot[0] + 0.6, rot[1] + 0.5, rot[2] + 0.4] });
  }
  void rng;
}

export const models: ModelSet = {
  boulder: {
    // v0 squat block, v1 split pair, v2 tall leaning slab, v3 rounded heap
    build(b, v, lod, rng) {
      if (v === 0) chunk(b, rng, [2.2, 1.3, 1.8], [0, 0.6, 0], lod, [0.06, 0.3, 0.05]);
      else if (v === 1) {
        chunk(b, rng, [1.4, 1.5, 1.5], [-0.55, 0.7, 0], lod, [0.05, 0.2, -0.08]);
        chunk(b, rng, [1.2, 1.2, 1.3], [0.75, 0.55, 0.1], lod, [-0.04, 0.5, 0.1]);
      } else if (v === 2) chunk(b, rng, [1.3, 2.2, 1.1], [0, 1.0, 0], lod, [0.12, 0.6, 0.14]);
      else {
        chunk(b, rng, [2.0, 1.1, 1.9], [0, 0.5, 0], lod, [0, 0.785, 0]);
        if (lod < 2) b.box([1.3, 0.8, 1.2], [0.1, 1.2, -0.1], TOP, { rot: [0.1, 0.3, 0.05] });
      }
    },
  },
  rocks_small: {
    // a scatter of 3-6 small stones
    build(b, v, lod, rng) {
      const n = lod === 0 ? 3 + v * 1.5 : 2;
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2, r = i === 0 ? 0 : 0.3 + rng.next() * 0.5, s = 0.18 + rng.next() * 0.3;
        b.box([s * 1.3, s, s * 1.1], [Math.cos(a) * r, s * 0.4, Math.sin(a) * r], i % 2 ? SIDE : BAND, { rot: [rng.next() * 0.4, rng.next() * 3, rng.next() * 0.3], faceColors: [undefined, DARK, TOP, undefined, undefined, DARK] });
      }
    },
  },
  outcrop: {
    // stepped layered slabs breaking out of a slope (ridges, hilltops)
    build(b, v, lod, rng) {
      const n = lod === 0 ? 5 : lod === 1 ? 3 : 2;
      let y = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const w = (8 - v) * (1 - t * 0.45) * (0.85 + rng.next() * 0.3), d = 5.5 * (1 - t * 0.4) * (0.85 + rng.next() * 0.3), h = (5 / n) * (0.85 + rng.next() * 0.35);
        b.box([w, h, d], [(rng.next() - 0.5) * 1.2 + t * 0.8, y + h / 2, (rng.next() - 0.5) * 1.0], i % 2 ? BAND : SIDE, { rot: [(rng.next() - 0.5) * 0.1, rng.next() * 0.5, (rng.next() - 0.5) * 0.12], faceColors: [SIDE, DARK, TOP, DARK, BAND, DARK] });
        y += h * 0.92;
      }
      if (lod === 0) b.box([2.2, 1.6, 2.0], [-3.2, 0.6, 1.8], SIDE, { rot: [0.2, 0.5, 0.1], faceColors: [undefined, DARK, TOP, undefined, undefined, DARK] });
    },
  },
  scree: {
    // a flat spill of angular stones on steep ground
    build(b, v, lod, rng) {
      const n = lod === 0 ? 7 + v * 2 : 2;
      for (let i = 0; i < n; i++) {
        const x = (rng.next() - 0.5) * 3, z = (rng.next() - 0.5) * 2.2, s = 0.15 + rng.next() * 0.25;
        b.box([s * (lod ? 6 : 1.5), s * 0.8, s * (lod ? 4 : 1.2)], [x * (lod ? 0.3 : 1), s * 0.3, z * (lod ? 0.3 : 1)], i % 3 ? TOP : SIDE, { rot: [rng.next() * 0.5, rng.next() * 3, rng.next() * 0.5] });
      }
    },
  },
};
