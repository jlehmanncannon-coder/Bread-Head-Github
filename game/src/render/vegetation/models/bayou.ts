/** Vegetation models: Mudcat Bayou (see types.ts). Palette: design/art.md, mudcat_bayou (foliage #3a5c30, moss #8e9c6a, accent #dcd24c). */
import { broadleaf, leafBox, limb, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

const MOSS = '#8e9c6a';

export const models: ModelSet = {
  bald_cypress: {
    // flared buttress base, knees around it, a tall trunk, flat feathery grey-green tiers, hanging moss
    build(b, v, lod, rng) {
      const H = 22, c = vary('#4a6a3a', rng, 0.05), bark = '#7a6a58';
      // flare: wide stepped base
      if (lod < 2) {
        trunk(b, 1.5, 1.6, shade(bark, 0.92), { rTop: 0.75, sides: lod ? 5 : 8 });
        trunk(b, 0.62, H * 0.75, bark, { y0: 1.4, rTop: 0.28, sides: lod ? 4 : 6 });
      } else b.box([1.4, H * 0.6, 1.4], [0, H * 0.3, 0], bark);
      if (lod === 0) {
        for (let i = 0; i < 6; i++) {
          const a = rng.next() * Math.PI * 2, r = 2 + rng.next() * 1.6, h = 0.35 + rng.next() * 0.35;
          b.prism(0.18, h, 4, [Math.cos(a) * r, h / 2, Math.sin(a) * r], shade(bark, 1.05), { radiusTop: 0.06 });
        }
      }
      // flat tiers, offset (feathery layers)
      const tiers = lod === 0 ? 5 : lod === 1 ? 3 : 2;
      for (let i = 0; i < tiers; i++) {
        const t = i / Math.max(1, tiers - 1);
        const y = H * (0.5 + t * 0.42), w = (5.2 - t * 2.6 + v * 0.3) * (lod === 2 ? 1.1 : 1);
        const ox = (rng.next() - 0.5) * 1.6, oz = (rng.next() - 0.5) * 1.6;
        leafBox(b, [w, lod === 2 ? 3.2 : 1.6 + (lod ? 0.8 : 0), w * 0.85], [ox, y, oz], i % 2 ? shade(c, 1.06) : c, [0, rng.next() * 1.5, 0]);
        if (lod === 0) limb(b, [0, y - 1.5, 0], [ox * 0.8, y - 0.4, oz * 0.8], 0.15, bark);
        // moss strands under the tier
        if (lod < 2 && (v !== 2 || i < 2)) {
          const n = lod === 0 ? 3 : 1;
          for (let k = 0; k < n; k++) {
            const a = rng.next() * Math.PI * 2, r = w * 0.35, l = 1.4 + rng.next() * 1.6;
            b.box([0.18, l, 0.18], [ox + Math.cos(a) * r, y - 0.8 - l / 2, oz + Math.sin(a) * r], MOSS);
          }
        }
      }
    },
  },
  tupelo: {
    // swollen base, sparse oval crown
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 16, trunkH: 0.5, trunkR: 0.45, trunkColor: '#6e6458', color: vary('#3e6a34', rng, 0.05), colorAlt: v ? '#b04a30' : '#4a7a3a',
        crownR: 3.2, crownH: 7, clusters: 6, clusterSize: 0.7, limbs: 3, ragged: 0.6, flare: 0.7,
      });
    },
  },
  cattail: {
    build(b, v, lod, rng) {
      const n = lod === 0 ? 6 + v : 3;
      for (let i = 0; i < n; i++) {
        const x = (rng.next() - 0.5) * 0.9, z = (rng.next() - 0.5) * 0.9, h = 1.5 + rng.next() * 0.5;
        b.box([0.05, h, 0.05], [x, h / 2, z], '#5a8a3a');
        if (i % 2 === 0) b.box([0.12, 0.32, 0.12], [x, h - 0.25, z], '#6a4228');
        if (lod === 0 && i % 2) b.box([0.08, h * 0.8, 0.03], [x + 0.06, h * 0.4, z], '#6a9a44', { rot: [0, rng.next() * 3, 0.12] });
      }
    },
  },
  reeds: {
    // a tall tan-green blade cluster (common reed), feathery tops
    build(b, v, lod, rng) {
      const n = lod === 0 ? 10 : 3;
      const c = ['#8a9a50', '#9aa458', '#7a9248'][v];
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2, r = Math.sqrt(rng.next()) * 0.6, h = 1.8 + rng.next() * 0.7;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        b.box([lod ? 0.12 : 0.05, h, lod ? 0.12 : 0.05], [x, h / 2, z], i % 3 ? c : shade(c, 1.1), { rot: [(rng.next() - 0.5) * 0.15, 0, (rng.next() - 0.5) * 0.15] });
        if (i % 3 === 0) b.box([0.12, 0.35, 0.12], [x, h + 0.1, z], '#c8b080');
      }
    },
  },
  lily_pads: {
    // floating pads (flat octagons) and a flower or two; sits ON the water surface
    build(b, v, lod, rng) {
      const n = lod === 0 ? 6 + v : 2;
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2, r = i === 0 ? 0 : 0.5 + rng.next() * 0.9, s = 0.3 + rng.next() * 0.25;
        b.prism(s, 0.04, lod ? 4 : 6, [Math.cos(a) * r, 0.02, Math.sin(a) * r], i % 2 ? '#4a8a3a' : '#5a9a44', { capColor: i % 2 ? '#5a9a46' : '#68a84e' });
      }
      if (lod === 0) {
        const fc = v === 1 ? '#e8a0c0' : v === 2 ? '#9a7ad0' : '#f4f1ea';
        b.box([0.16, 0.12, 0.16], [0.3, 0.08, 0.2], fc, { rot: [0, 0.6, 0] });
        b.box([0.08, 0.06, 0.08], [0.3, 0.16, 0.2], '#dcd24c');
      }
    },
  },
  snag: {
    // a dead grey trunk standing in the water, broken top, a stub or two
    build(b, v, lod, rng) {
      const c = vary('#8a8478', rng, 0.06);
      const H = 12 * (v === 2 ? 0.6 : 1);
      trunk(b, 0.5, H, c, { rTop: 0.25, sides: lod ? 4 : 6 });
      if (lod === 0) {
        trunk(b, 0.9, 0.8, shade(c, 0.9), { rTop: 0.5, sides: 6 });
        for (let i = 0; i < 2 + v; i++) {
          const a = rng.next() * Math.PI * 2, y = H * (0.4 + rng.next() * 0.45), l = 1 + rng.next() * 1.6;
          limb(b, [0, y, 0], [Math.cos(a) * l, y + l * 0.6, Math.sin(a) * l], 0.14, c);
        }
        b.box([0.5, 0.3, 0.5], [0, H + 0.1, 0], shade(c, 1.1), { rot: [0.3, 0.4, 0.2] });
      }
    },
  },
};
