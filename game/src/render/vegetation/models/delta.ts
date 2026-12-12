/** Vegetation models: the Gilded Delta (see types.ts). Palette: design/art.md, the_gilded_delta (foliage #4c8c4c, brass #e8b840). */
import { broadleaf, bush, leafBox, limb, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

const MOSS = '#8e9c6a';

export const models: ModelSet = {
  live_oak: {
    // massive low trunk, very wide flat crown on long near-horizontal limbs, grey moss strands
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 12, trunkH: 0.28, trunkR: 1.05, trunkColor: '#5e5246',
        color: vary('#4a7a40', rng, 0.05), colorAlt: '#548646', crownR: 9 + v * 0.5, crownH: 4.8, clusters: 12, clusterSize: 0.48,
        limbs: 6, flat: 0.75, ragged: 0.35, fork: 0.6, flare: 0.5,
        strands: { color: MOSS, count: v === 2 ? 4 : 9, length: 2.0 },
      });
    },
  },
  palmetto: {
    // a fibrous post (taller variants) with a fan of green slabs
    build(b, v, lod, rng) {
      const H = [0.4, 1.6, 2.6][v], c = vary('#5a8a3a', rng, 0.05);
      if (lod === 2) {
        if (H > 0.5) b.box([0.35, H, 0.35], [0, H / 2, 0], '#8a7a5a');
        leafBox(b, [2.0, 0.9, 2.0], [0, H + 0.4, 0], c, [0, 0.4, 0]);
        return;
      }
      if (H > 0.5) trunk(b, 0.18, H, '#8a7a5a', { rTop: 0.15, sides: lod ? 4 : 6 });
      const n = lod === 0 ? 9 : 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng.next() * 0.3, tilt = 0.5 + rng.next() * 0.5;
        b.push([0, H, 0], [0, a, 0]);
        b.box([0.75, 0.05, 1.1], [0, 0.35, 0.55], i % 2 ? c : shade(c, 1.1), { rot: [-tilt, 0, 0] });
        b.pop();
      }
    },
  },
  magnolia: {
    // dense glossy dark crown, white blossoms
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 11, trunkH: 0.25, trunkR: 0.4, trunkColor: '#6e665a', color: vary('#2f5a34', rng, 0.05), colorAlt: '#38663c',
        crownR: 3.4, crownH: 7.5, clusters: 8, clusterSize: 0.8, limbs: 3, ragged: 0.1,
        accents: [{ color: v ? '#f0d0d8' : '#f4f1ea', count: 12, size: 0.32 }],
      });
    },
  },
  willow: {
    // weeping: a rounded crown with long hanging curtains of drape
    build(b, v, lod, rng) {
      const c = vary('#7a9a4a', rng, 0.05);
      broadleaf(b, rng, lod, {
        height: 11, trunkH: 0.4, trunkR: 0.55, trunkColor: '#6a5e4a', color: c, colorAlt: '#86a454',
        crownR: 4.2 + v * 0.3, crownH: 4.5, clusters: 7, clusterSize: 0.7, limbs: 4, ragged: 0.2, lean: v === 1 ? 1.2 : 0, fork: 0.7,
      });
      const n = lod === 0 ? 14 : lod === 1 ? 6 : 1;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng.next() * 0.3, r = 3.6 + rng.next() * 1.0 + v * 0.3, l = 3.5 + rng.next() * 2.5;
        leafBox(b, [lod ? 1.4 : 0.6, l, lod ? 0.5 : 0.2], [Math.cos(a) * r, 8.8 - l / 2, Math.sin(a) * r], i % 2 ? c : shade(c, 1.08), [0, -a, 0]);
      }
    },
  },
  driftwood: {
    // pale twisted wood along local X on the beach
    build(b, v, lod, rng) {
      const c = vary('#c8b8a0', rng, 0.05);
      const L = 4 + v;
      limb(b, [-L / 2, 0.25, 0], [L / 2, 0.35, (rng.next() - 0.5) * 0.8], lod ? 0.5 : 0.4, c);
      if (lod === 0) {
        limb(b, [L * 0.2, 0.35, 0], [L * 0.35, 1.1, 0.6], 0.15, shade(c, 1.05));
        limb(b, [-L / 2, 0.25, 0], [-L / 2 - 0.6, 0.8, -0.4], 0.22, shade(c, 0.92));
        if (v === 2) b.box([1.0, 0.9, 0.9], [-L / 2 - 0.2, 0.45, 0], shade(c, 0.9), { rot: [0.2, 0.4, 0.1] });
      }
    },
  },
  coastal_scrub: {
    // wax-myrtle style dense rounded bush, a few berries
    build(b, v, lod, rng) {
      bush(b, rng, lod, { height: 1.6, radius: 1.1 + v * 0.15, color: vary('#5a7a40', rng, 0.05), colorAlt: '#66884a', blobs: 5, accents: { color: '#9aa8c0', count: 5, size: 0.1 }, stem: '#6a5a48' });
    },
  },
};
