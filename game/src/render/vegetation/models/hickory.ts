/** Vegetation models: Hickory Hollows (see types.ts). Palette: design/art.md, hickory_hollows (foliage #3e6c2c + autumn #d4762c). */
import { broadleaf, bush, leafBox, limb, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

export const models: ModelSet = {
  hickory: {
    // tall straight shaggy trunk, round crown; v0 green, v1 gold, v2 autumn orange
    build(b, v, lod, rng) {
      const crown = ['#3e6c2c', '#c8a038', '#d4762c'][v];
      broadleaf(b, rng, lod, {
        height: 20, trunkH: 0.45, trunkR: 0.55, trunkColor: '#6a5a4a', color: vary(crown, rng, 0.05), colorAlt: v === 0 ? '#4a7a32' : shade(crown, 1.1),
        crownR: 4.6, crownH: 9, clusters: 9, clusterSize: 0.68, limbs: 3, ragged: 0.3,
      });
      if (lod === 0) for (let i = 0; i < 5; i++) {
        const a = rng.next() * Math.PI * 2, y = 1 + rng.next() * 6;
        b.box([0.12, 0.7, 0.3], [Math.cos(a) * 0.5, y, Math.sin(a) * 0.5], '#857664', { rot: [0, -a, 0.1] });
      }
    },
  },
  maple: {
    // rounder, denser crown, warm colours: v0 scarlet, v1 orange, v2 summer green
    build(b, v, lod, rng) {
      const crown = ['#c84a30', '#e08a30', '#4a7a30'][v];
      broadleaf(b, rng, lod, {
        height: 16, trunkH: 0.33, trunkR: 0.5, trunkColor: '#5e4e42', color: vary(crown, rng, 0.05), colorAlt: shade(crown, v === 2 ? 1.08 : 1.12),
        crownR: 4.6, crownH: 8.5, clusters: 9, clusterSize: 0.75, limbs: 4, ragged: 0.15, fork: 0.75,
      });
    },
  },
  laurel: {
    // dense dark-green thicket with pink-white blossom clusters
    build(b, v, lod, rng) {
      bush(b, rng, lod, { height: 1.7, radius: 1.3 + v * 0.15, color: vary('#2f5a30', rng, 0.05), colorAlt: '#386638', blobs: 6, accents: { color: v === 2 ? '#f4f1ea' : '#f0c8d0', count: 8, size: 0.2 } });
    },
  },
  dogwood: {
    // small understory tree, flat tiers of white blossoms
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 6, trunkH: 0.35, trunkR: 0.16, trunkColor: '#5a4a3e', color: vary('#4a7a34', rng, 0.05), colorAlt: '#558038',
        crownR: 2.6, crownH: 2.8, clusters: 6, clusterSize: 0.7, limbs: 3, flat: 0.6, ragged: 0.4, lean: 0.4,
        accents: [{ color: v ? '#f0c8d0' : '#f4f1ea', count: 14, size: 0.26 }],
      });
    },
  },
  pawpaw: {
    // slender, few big drooping leaves (large flat boxes)
    build(b, v, lod, rng) {
      const c = vary('#4a8040', rng, 0.05);
      trunk(b, 0.12, 3.6, '#6a5a4a', { rTop: 0.07, sides: lod ? 4 : 5 });
      const n = lod === 0 ? 9 : lod === 1 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + v, y = 2.4 + (i % 3) * 0.7;
        const s = lod === 0 ? 1 : 1.8;
        leafBox(b, [0.9 * s, 0.08 * s * 3, 0.45 * s], [Math.cos(a) * 0.7, y, Math.sin(a) * 0.7], i % 2 ? shade(c, 1.07) : c, [0, -a, -0.35]);
      }
      if (lod === 0) b.box([0.15, 0.2, 0.15], [0.3, 3.1, 0.2], '#6a7a3a');
    },
  },
  bramble: {
    // arching canes, dark leaves, berries
    build(b, v, lod, rng) {
      const c = vary('#4a6a30', rng, 0.05);
      bush(b, rng, lod, { height: 0.9, radius: 0.8, color: c, colorAlt: '#56763a', blobs: 3, accents: { color: v ? '#5a2a4a' : '#8a2a3a', count: 6, size: 0.1 } });
      if (lod === 0) for (let i = 0; i < 4; i++) {
        const a = rng.next() * Math.PI * 2;
        limb(b, [0, 0.1, 0], [Math.cos(a) * 0.9, 1.1, Math.sin(a) * 0.9], 0.05, '#6a4a3a');
        limb(b, [Math.cos(a) * 0.9, 1.1, Math.sin(a) * 0.9], [Math.cos(a) * 1.3, 0.4, Math.sin(a) * 1.3], 0.05, '#6a4a3a');
      }
    },
  },
  dead_tree: {
    // bare grey branching posts (coal country, the Scorch)
    build(b, v, lod, rng) {
      const c = vary(v === 2 ? '#a49c8c' : '#8a8078', rng, 0.05);
      const H = 10;
      trunk(b, 0.35, H * 0.65, c, { rTop: 0.18, sides: lod ? 4 : 5 });
      const n = lod === 0 ? 6 : lod === 1 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng.next(), y0 = H * (0.3 + 0.08 * i), l = 2 + rng.next() * 2.5;
        const end: [number, number, number] = [Math.cos(a) * l, y0 + l * (0.8 + rng.next() * 0.4), Math.sin(a) * l];
        limb(b, [0, y0, 0], end, lod ? 0.3 : 0.18, c);
        if (lod === 0 && i % 2 === 0) limb(b, end, [end[0] * 1.3, end[1] + 1.3, end[2] * 1.3 + 0.4], 0.1, shade(c, 1.05));
      }
      if (lod === 0) limb(b, [0, H * 0.6, 0], [0.4, H, 0.2], 0.14, c);
      void leafBox;
    },
  },
};
