/** Vegetation models: the Whisperpines (see types.ts). Palette: design/art.md, the_whisperpines (foliage #24503c). */
import { conifer, leafBox, limb, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

const DEEP = '#24503c';
const MOSS = '#5f8a3f';
const BARK = '#7a4a34';

export const models: ModelSet = {
  whisperpine: {
    // the giants: 55-70 m, a 3 m reddish trunk bare to ~25 m with stubs, then big stacked slabs.
    // v0 classic spire, v1 broken top with a second leader, v2 wide old crown
    build(b, v, lod, rng) {
      const H = 62;
      conifer(b, rng, lod, {
        height: H, trunkR: 1.55, trunkColor: BARK, color: vary(DEEP, rng, 0.05), colorAlt: '#2c5a44',
        tiers: v === 2 ? 11 : 12, baseR: v === 2 ? 9.5 : 8, topR: v === 1 ? 3.2 : 1.6, crownBase: v === 2 ? 0.36 : 0.4,
        sides: 6, jitter: 0.14, overlap: 1.35, taper: 0.55, stubs: 7, flare: 1.1, deadTop: v === 1 ? 0.07 : 0,
      });
      if (v === 1 && lod === 0) {
        // a second leader beside the broken top
        trunk(b, 0.45, 9, BARK, { y0: H * 0.8, x: 1.6, rTop: 0.1, sides: 4 });
        b.prism(2.6, 5, 6, [1.6, H * 0.8 + 6, 0], shade(DEEP, 1.04), { radiusTop: 0.2 });
      }
    },
  },
  douglas_fir: {
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 32, trunkR: 0.65, trunkColor: '#6a4a36', color: vary('#2c5a3e', rng, 0.06), colorAlt: '#336446',
        tiers: 9 + v, baseR: 4.4 - v * 0.5, topR: 0.6, crownBase: 0.22 + v * 0.04, sides: v === 1 ? 5 : 6, jitter: 0.08, overlap: 1.5, taper: 0.28, stubs: 2,
      });
    },
  },
  redcedar: {
    // drooping skirts (wide flat tiers that hang), buttressed reddish trunk
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 26, trunkR: 0.85, trunkColor: '#8a4a30', color: vary('#3a6040', rng, 0.05), colorAlt: '#447048',
        tiers: 8, baseR: 5.2 - v * 0.6, topR: 0.9, crownBase: 0.12, sides: 6, jitter: 0.1, overlap: 1.25, taper: 0.7, flare: 0.6,
      });
    },
  },
  young_fir: {
    build(b, v, lod, rng) {
      conifer(b, rng, lod, {
        height: 6, trunkR: 0.14, trunkColor: '#6a4a36', color: vary('#3a6a44', rng, 0.06), colorAlt: '#447a4c',
        tiers: 5 - v, baseR: 1.6, topR: 0.25, crownBase: 0.08, sides: 5, jitter: 0.05, overlap: 1.5, taper: 0.25,
      });
    },
  },
  sword_fern: {
    // a rosette of arching fronds (thin tilted boxes)
    build(b, v, lod, rng) {
      const n = lod === 0 ? 7 + v : 3;
      const c = vary('#4f8a3c', rng, 0.06);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng.next() * 0.5;
        const l = 0.7 + rng.next() * 0.25;
        b.push([0, 0.05, 0], [0, a, 0]);
        b.box([0.16, 0.03, l], [0, l * 0.32, l * 0.42], i % 2 ? c : shade(c, 1.08), { rot: [-0.85 + rng.next() * 0.25, 0, 0] });
        b.pop();
      }
      if (lod > 0) leafBox(b, [0.7, 0.35, 0.7], [0, 0.18, 0], c, [0, 0.5, 0]);
    },
  },
  huckleberry: {
    build(b, v, lod, rng) {
      const c = vary('#4a7a38', rng, 0.05);
      leafBox(b, [0.9, 0.7, 0.8], [0, 0.4, 0], c, [0, v * 0.6, 0]);
      if (lod === 0) {
        leafBox(b, [0.6, 0.5, 0.6], [0.3, 0.75, 0.1], shade(c, 1.06), [0, 0.3, 0]);
        for (let i = 0; i < 7; i++) b.box([0.08, 0.08, 0.08], [(rng.next() - 0.5) * 0.9, 0.3 + rng.next() * 0.6, (rng.next() - 0.5) * 0.8 + (i % 2 ? 0.42 : -0.42)], '#3a4a8a');
      } else b.box([0.5, 0.1, 0.5], [0, 0.8, 0], '#3e5a70');
    },
  },
  fallen_log: {
    // lies along local X (12 m), moss on top, a broken root end and a snapped end
    build(b, v, lod, rng) {
      const L = 12 - v * 2, R = 0.55;
      const c = vary('#6a4a32', rng, 0.05);
      b.push([0, R * 0.85, 0], [0, 0, Math.PI / 2]);
      b.prism(R, L, lod === 0 ? 6 : 4, [0, 0, 0], c, { radiusTop: R * 0.8, capColor: '#c8a878' });
      b.pop();
      b.box([L * 0.85, 0.14, R * 1.1], [0.3, R * 1.72, 0], MOSS);
      if (lod === 0) {
        b.box([1.2, 1.6, 1.4], [-L / 2 - 0.3, 0.8, 0], shade(c, 0.85), { rot: [0.2, 0.3, 0] });
        limb(b, [L * 0.15, R * 1.2, 0], [L * 0.2, R * 1.2 + 1.3, 0.6], 0.15, shade(c, 0.9));
        b.box([0.5, 0.14, 0.5], [L * 0.3, R * 1.76, 0.3], '#6f9a48');
      }
    },
  },
  stump: {
    build(b, v, lod, rng) {
      const R = 0.7 + v * 0.15, h = 0.7 + rng.next() * 0.4;
      b.prism(R, h, lod === 0 ? 7 : 5, [0, h / 2, 0], vary('#6e4e36', rng, 0.05), { radiusTop: R * 0.92, capColor: '#d2b48a' });
      if (lod === 0) {
        for (let i = 0; i < 3; i++) {
          const a = rng.next() * Math.PI * 2;
          limb(b, [Math.cos(a) * R * 0.7, 0.25, Math.sin(a) * R * 0.7], [Math.cos(a) * (R + 0.7), -0.05, Math.sin(a) * (R + 0.7)], 0.22, '#5e4430');
        }
        if (v === 2) b.box([R * 0.9, 0.22, 0.25], [0, h + 0.1, 0], '#c8a878', { rot: [0, 0.4, 0.3] });
      }
    },
  },
  mossy_boulder: {
    build(b, v, lod, rng) {
      const s = [1.9, 1.5, 1.7][v];
      const c = vary('#707468', rng, 0.05);
      b.box([s * 1.2, s * 0.85, s], [0, s * 0.38, 0], c, { rot: [0.08, v * 0.7, 0.1] });
      if (lod === 0) {
        b.box([s * 0.7, s * 0.6, s * 0.7], [s * 0.35, s * 0.35, s * 0.25], shade(c, 1.08), { rot: [0.2, 0.4, 0.1] });
        b.box([s * 1.05, 0.16, s * 0.85], [0, s * 0.82, 0], MOSS, { rot: [0.05, v * 0.7, 0.08] });
        b.box([s * 0.4, 0.12, s * 0.5], [s * 0.4, s * 0.68, 0.2], '#6f9a48', { rot: [0.2, 0.4, 0.1] });
      } else b.box([s * 1.0, 0.18, s * 0.8], [0, s * 0.8, 0], MOSS, { rot: [0, v * 0.7, 0] });
    },
  },
  slash_pile: {
    // a heap of cut branches and offcuts
    build(b, v, lod, rng) {
      const c = '#7a5a40';
      if (lod === 0) {
        for (let i = 0; i < 9 + v * 2; i++) {
          const a = rng.next() * Math.PI, y = 0.2 + rng.next() * 0.8;
          b.box([3 + rng.next() * 1.5, 0.18, 0.18], [(rng.next() - 0.5) * 1.2, y, (rng.next() - 0.5) * 1.2], i % 3 ? c : '#8a6a4a', { rot: [0, a, (rng.next() - 0.5) * 0.4] });
        }
        leafBox(b, [1.2, 0.4, 1.0], [0.4, 1.0, 0.1], '#7a7a3a', [0, 0.5, 0]);
      } else {
        b.box([3.6, 1.1, 2.6], [0, 0.55, 0], c, { rot: [0, 0.4, 0] });
      }
    },
  },
};
