/** Vegetation models: Buttermilk Valley (see types.ts). Palette: design/art.md, buttermilk_valley (foliage #5c9e3c, apples #e65a50, wheat #e6ca62). */
import { broadleaf, leafBox, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

export const models: ModelSet = {
  orchard_tree: {
    // pruned round-ish crown on a short trunk; v0 apples, v1 peach blossom, v2 pears, v3 green apples
    build(b, v, lod, rng) {
      const acc = [{ color: '#e65a50', count: 10, size: 0.2 }, { color: '#f0b4c8', count: 14, size: 0.24 }, { color: '#d8d060', count: 9, size: 0.2 }, { color: '#a8c850', count: 9, size: 0.2 }][v];
      broadleaf(b, rng, lod, {
        height: 4.6, trunkH: 0.32, trunkR: 0.2, trunkColor: '#6e5440', color: vary(v === 1 ? '#6aa848' : '#5c9e3c', rng, 0.05), colorAlt: '#66a842',
        crownR: 2.0, crownH: 2.6, clusters: 6, clusterSize: 0.85, limbs: 3, ragged: 0.15, fork: 0.8, accents: [acc],
      });
    },
  },
  white_oak: {
    // broad, flat-topped crown, heavy grey-brown trunk
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 14, trunkH: 0.36, trunkR: 0.75, trunkColor: '#6a5a4a',
        color: vary('#5a9038', rng, 0.05), colorAlt: '#64983e', crownR: 6.4 + v * 0.3, crownH: 6, clusters: 10, clusterSize: 0.58,
        limbs: 5, flat: 0.7, ragged: 0.25, fork: 0.7, flare: 0.35,
      });
    },
  },
  hedgerow: {
    // a 6 m segment along local X: a dense green bar with bumps, the odd flower and a hawthorn post
    build(b, v, lod, rng) {
      const c = vary('#4e8a36', rng, 0.05);
      leafBox(b, [6.2, 1.25, 1.2], [0, 0.62, 0], c);
      if (lod === 0) {
        for (let i = 0; i < 4; i++) leafBox(b, [1.4 + rng.next() * 0.6, 0.55, 1.0], [-2.4 + i * 1.6 + rng.next() * 0.3, 1.3 + rng.next() * 0.15, (rng.next() - 0.5) * 0.2], i % 2 ? shade(c, 1.07) : c, [0, rng.next() * 0.3, 0]);
        const fc = v ? '#f4f1ea' : '#e65a50';
        for (let i = 0; i < 6; i++) b.box([0.12, 0.12, 0.12], [-2.8 + rng.next() * 5.6, 0.6 + rng.next() * 0.9, (rng.next() < 0.5 ? -1 : 1) * 0.62], fc);
        if (v === 1) trunk(b, 0.18, 2.8, '#6e5440', { x: 1.8, rTop: 0.1, sides: 4 });
      } else if (lod === 1) leafBox(b, [5.6, 0.5, 1.0], [0, 1.4, 0], shade(c, 1.05));
    },
  },
  topiary: {
    // Harrowgate estate: v0 ball on a stem, v1 cone, v2 rabbit, v3 the regrettable bust of Grandfather
    build(b, v, lod) {
      const g = '#4a8a3a', pot = '#b08a6a';
      b.box([1.0, 0.5, 1.0], [0, 0.25, 0], pot);
      if (lod === 2) { leafBox(b, [1.2, 1.9, 1.2], [0, 1.45, 0], g); return; }
      if (v === 0) {
        b.box([0.18, 0.9, 0.18], [0, 0.9, 0], '#6e5440');
        leafBox(b, [1.3, 1.3, 1.3], [0, 1.9, 0], g, [0, 0.785, 0]);
        if (lod === 0) leafBox(b, [1.0, 1.0, 1.0], [0, 1.9, 0], g, [0.785, 0, 0.785]);
      } else if (v === 1) {
        b.prism(0.75, 2.2, lod === 0 ? 8 : 4, [0, 1.6, 0], g, { radiusTop: 0, capColor: shade(g, 1.12) });
      } else if (v === 2) {
        leafBox(b, [0.9, 0.8, 1.3], [0, 0.95, 0], g);
        leafBox(b, [0.6, 0.6, 0.6], [0, 1.55, 0.55], g);
        if (lod === 0) { leafBox(b, [0.15, 0.6, 0.12], [-0.15, 2.1, 0.55], g); leafBox(b, [0.15, 0.6, 0.12], [0.15, 2.1, 0.55], g); leafBox(b, [0.3, 0.3, 0.3], [0, 0.9, -0.7], shade(g, 1.15)); }
      } else {
        // a stern head with mutton-chop whiskers on a plinth
        leafBox(b, [1.0, 0.7, 0.6], [0, 0.85, 0], g);
        leafBox(b, [0.8, 0.9, 0.75], [0, 1.6, 0], g);
        if (lod === 0) {
          leafBox(b, [0.95, 0.15, 0.85], [0, 2.1, 0], shade(g, 0.9));
          leafBox(b, [0.2, 0.45, 0.35], [-0.5, 1.45, 0.1], shade(g, 0.92)); leafBox(b, [0.2, 0.45, 0.35], [0.5, 1.45, 0.1], shade(g, 0.92));
          leafBox(b, [0.18, 0.25, 0.2], [0, 1.6, 0.45], shade(g, 1.08));
        }
      }
    },
  },
  corn: {
    // a 3.2 m row segment along local X: stalks with leaves, tassels and the odd cob
    build(b, v, lod, rng) {
      const stalk = vary('#6a9a40', rng, 0.05);
      if (lod === 0) {
        for (let i = 0; i < 3; i++) {
          const x = -1.07 + i * 1.07 + (rng.next() - 0.5) * 0.15, h = 2.0 + rng.next() * 0.4 - v * 0.2;
          b.box([0.07, h, 0.07], [x, h / 2, 0], stalk);
          b.box([0.6, 0.04, 0.14], [x, h * (0.5 + (i % 2) * 0.15), 0], shade(stalk, 1.08), { rot: [0, rng.next() * 3, i % 2 ? -0.45 : 0.45] });
          if (i % 2 === 0) b.box([0.05, 0.3, 0.05], [x, h + 0.15, 0], '#d8c070');
          else b.box([0.1, 0.22, 0.1], [x + 0.07, h * 0.55, 0.05], '#e6ca62');
        }
      } else {
        leafBox(b, [3.2, 2.0, 0.5], [0, 1.0, 0], stalk);
        b.box([3.0, 0.25, 0.2], [0, 2.1, 0], '#d8c070');
      }
    },
  },
  poppies: {
    build(b, v, lod, rng) {
      const red = v ? '#e65a50' : '#e04a3a';
      leafBox(b, [0.9, 0.22, 0.8], [0, 0.11, 0], '#6a9a40', [0, rng.next(), 0]);
      if (lod === 0) {
        for (let i = 0; i < 8; i++) {
          const x = (rng.next() - 0.5) * 0.8, z = (rng.next() - 0.5) * 0.7, h = 0.3 + rng.next() * 0.25;
          b.box([0.03, h, 0.03], [x, h / 2, z], '#5e8a34');
          b.box([0.16, 0.08, 0.16], [x, h, z], i === 5 ? '#f4f1ea' : red, { rot: [0, rng.next(), 0] });
        }
      } else b.box([0.8, 0.1, 0.7], [0, 0.35, 0], red);
    },
  },
};
