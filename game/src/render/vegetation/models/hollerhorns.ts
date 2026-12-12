/** Vegetation models: Hollerhorn Mountains (see types.ts). Palette: design/art.md, hollerhorn_mountains (foliage #2f5c44, accent #b06ad6). */
import { broadleaf, conifer, leafBox, shade, vary } from './kit';
import type { ModelSet } from './types';

const SNOW = '#eef2f4';

export const models: ModelSet = {
  lodgepole_pine: {
    // tall straight pole, short crown in the top third: three stacked dark-green blocks shrinking upward
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 18, trunkR: 0.32, trunkColor: '#6a5038', color: vary('#36604a', rng, 0.06), colorAlt: '#3e6c50',
        tiers: 5 + v, baseR: 2.2 - v * 0.2, topR: 0.5, crownBase: 0.48 - v * 0.06, sides: 4, jitter: 0.12, overlap: 1.4, taper: 0.55, stubs: 3,
      });
    },
  },
  subalpine_fir: {
    // narrow spire, nearly to the ground
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 14, trunkR: 0.25, trunkColor: '#5e4836', color: vary('#2c5640', rng, 0.05), colorAlt: '#335e48',
        tiers: 8, baseR: 1.7 - v * 0.2, topR: 0.2, crownBase: 0.06, sides: 5, jitter: 0.05, overlap: 1.5, taper: 0.45,
      });
    },
  },
  aspen: {
    // white trunk with black dashes, yellow-green (v2 golden) cube crown, slim and tall
    build(b, v, lod, rng) {
      const crown = v === 2 ? '#e0b840' : v === 1 ? '#b0c050' : '#a8b848';
      broadleaf(b, rng, lod, {
        height: 13, trunkH: 0.45, trunkR: 0.22, trunkColor: '#e8e4d8', color: vary(crown, rng, 0.05), colorAlt: shade(crown, 1.08),
        crownR: 2.3, crownH: 6.5, clusters: 6, clusterSize: 0.85, limbs: 2, ragged: 0.25,
      });
      if (lod === 0) for (let i = 0; i < 5; i++) {
        const y = 0.8 + i * 1.05 + rng.next() * 0.3, a = rng.next() * Math.PI * 2;
        b.box([0.2, 0.07, 0.06], [Math.cos(a) * 0.2, y, Math.sin(a) * 0.2], '#2e2a26', { rot: [0, -a, 0] });
      }
    },
  },
  krummholz: {
    // stunted, wind-flagged pine near the tree line: low, lopsided, branches only on the lee side
    build(b, v, lod, rng) {
      const c = vary('#3a5c40', rng, 0.06);
      if (lod < 2) b.box([0.22, 2.6, 0.22], [0, 1.3, 0], '#5a4636', { rot: [0, 0, 0.12] });
      const blobs = lod === 0 ? 4 : 2;
      for (let i = 0; i < blobs; i++) {
        const y = 0.5 + i * 0.7, w = (2.4 - i * 0.45) * (v ? 0.85 : 1);
        leafBox(b, [w, 0.75, w * 0.7], [w * 0.32 + 0.1, y, (rng.next() - 0.5) * 0.3], i % 2 ? shade(c, 1.06) : c, [0, (rng.next() - 0.5) * 0.4, 0]);
      }
      if (lod === 2) leafBox(b, [1.2, 2.6, 1], [0.4, 1.3, 0], c);
    },
  },
  snow_fir: {
    // snow-laden fir above the snow line: white caps on every tier
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 12, trunkR: 0.25, trunkColor: '#5a4636', color: vary('#2f5c44', rng, 0.05), colorAlt: '#36644a',
        tiers: 6, baseR: 1.9 - v * 0.15, topR: 0.25, crownBase: 0.1, sides: 5, jitter: 0.06, overlap: 1.35, taper: 0.4, snow: SNOW,
      });
      if (lod < 2) b.prism(0.5, 0.6, 5, [0, 11.7, 0], SNOW, { radiusTop: 0 });
    },
  },
  alpine_flowers: {
    // a cushion of tiny cubes in purple / yellow / white
    build(b, v, lod, rng) {
      const cols = [['#b06ad6', '#c88ae6', '#f4f1ea'], ['#f0e070', '#e8c640', '#f4f1ea'], ['#f4f1ea', '#b06ad6', '#f0e070']][v];
      leafBox(b, [0.9, 0.14, 0.8], [0, 0.07, 0], '#6f9a50', [0, rng.next(), 0]);
      if (lod === 0) {
        for (let i = 0; i < 10; i++) {
          const s = 0.1 + rng.next() * 0.08;
          b.box([s, s, s], [(rng.next() - 0.5) * 0.8, 0.14 + rng.next() * 0.16, (rng.next() - 0.5) * 0.7], cols[i % 3]);
        }
      } else b.box([0.7, 0.12, 0.6], [0, 0.2, 0], cols[0]);
    },
  },
};
