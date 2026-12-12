/** Vegetation models: Big Lonesome prairie (see types.ts for the contract). Palette: design/art.md, big_lonesome. */
import type { PartBuilder } from '@kit/core/builder';
import type { Rng } from '@kit/core/random';
import { broadleaf, bush, leafBox, limb, shade, trunk, vary } from './kit';
import type { ModelSet } from './types';

const FOLIAGE = '#6f8c3a';
const PAINTBRUSH = '#d9573a';

/** Wildflower drift: a loose cluster of stems with coloured heads. Variants are colours. */
function flowers(b: PartBuilder, rng: Rng, lod: number, colors: string[], stem: string, height: number, n: number): void {
  const pts: { x: number; z: number; h: number; c: string; s: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = rng.next() * Math.PI * 2, r = Math.sqrt(rng.next()) * 0.8;
    pts.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, h: height * (0.6 + rng.next() * 0.5), c: colors[Math.floor(rng.next() * colors.length)], s: 0.07 + rng.next() * 0.05 });
  }
  if (lod === 0) {
    for (const p of pts) {
      b.box([0.03, p.h, 0.03], [p.x, p.h / 2, p.z], stem);
      b.box([p.s * 1.6, p.s, p.s * 1.6], [p.x, p.h, p.z], p.c, { rot: [0, p.x * 3, 0] });
    }
    leafBox(b, [0.9, height * 0.35, 0.8], [0, height * 0.17, 0], shade(stem, 1.05), [0, 0.4, 0]);
  } else {
    // mid: a low mound of green with a cap of the main flower colour (reads as a colour drift)
    leafBox(b, [1.3, height * 0.45, 1.1], [0, height * 0.22, 0], stem, [0, 0.4, 0]);
    b.box([1.1, 0.1, 0.9], [0, height * 0.5, 0], pts[0].c, { rot: [0, 0.4, 0] });
  }
}

export const models: ModelSet = {
  cottonwood: {
    // tall, ragged pale-green crown on a pale furrowed trunk that forks
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 16, trunkH: 0.42 + v * 0.03, trunkR: 0.55, trunkColor: v === 1 ? '#8e8270' : '#9a8f7c',
        color: vary('#8aa04a', rng, 0.05), colorAlt: '#9cae56', crownR: 5.2 - v * 0.4, crownH: 8.5 + v, clusters: 9, clusterSize: 0.62,
        limbs: 4, ragged: 0.7, fork: v === 2 ? 0.7 : 0.85, lean: v === 1 ? 1.2 : 0, flare: 0.25,
      });
    },
  },
  bur_oak: {
    // squat, massive trunk, wide spreading crown wider than tall
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 11, trunkH: 0.32, trunkR: 0.6 + v * 0.05, trunkColor: '#5e4a36',
        color: vary('#5f7e34', rng, 0.05), colorAlt: '#6f8c3a', crownR: 6.2 + v * 0.4, crownH: 5.2, clusters: 9, clusterSize: 0.6,
        limbs: 5, flat: 0.55, ragged: 0.35, fork: 0.8, lean: v === 2 ? 0.8 : 0, flare: 0.3,
      });
    },
  },
  hero_oak: {
    // the lone landmark: huge dome on a short thick trunk with big limbs, seen from kilometres
    build(b, v, lod, rng) {
      broadleaf(b, rng, lod, {
        height: 15, trunkH: 0.3, trunkR: 1.0, trunkColor: '#5a4632',
        color: v === 0 ? '#6f8c3a' : '#7a9440', colorAlt: '#62822f', crownR: 9.5, crownH: 7.5, clusters: 13, clusterSize: 0.55,
        limbs: 6, flat: 0.35, ragged: 0.3, fork: 0.75, flare: 0.5,
      });
      if (lod === 0) {
        // exposed roots
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + 0.4;
          limb(b, [Math.cos(a) * 0.6, 0.5, Math.sin(a) * 0.6], [Math.cos(a) * 2.1, -0.1, Math.sin(a) * 2.1], 0.35, '#54412e');
        }
      }
    },
  },
  sagebrush: {
    build(b, v, lod, rng) {
      bush(b, rng, lod, { height: 0.85, radius: 0.55 + v * 0.08, color: vary('#8f9c78', rng, 0.05), colorAlt: '#a3a884', blobs: 4 + v, stem: '#6e5e48' });
      if (lod === 0 && v === 2) b.box([0.06, 0.3, 0.06], [0.2, 0.95, 0.1], '#c8b860');
    },
  },
  wildflowers: {
    build(b, v, lod, rng) {
      const sets = [[PAINTBRUSH, PAINTBRUSH, '#e8c640'], ['#e8c640', '#f0d860', '#f0ece0'], ['#8a6ac8', '#9a7ad8', '#f0ece0'], ['#f0ece0', '#e8c640', PAINTBRUSH]];
      flowers(b, rng, lod, sets[v % sets.length], '#6a8a3a', 0.55, 9);
    },
  },
  sunflower: {
    build(b, v, lod, rng) {
      const n = v === 2 ? 3 : v + 1;
      for (let i = 0; i < n; i++) {
        const x = i === 0 ? 0 : (rng.next() - 0.5) * 0.7, z = i === 0 ? 0 : (rng.next() - 0.5) * 0.7, h = 1.6 * (i === 0 ? 1 : 0.7 + rng.next() * 0.25);
        const face = rng.next() * Math.PI * 2;
        if (lod === 0) {
          b.box([0.07, h, 0.07], [x, h / 2, z], '#5e8a34');
          b.box([0.32, 0.05, 0.14], [x + 0.12, h * 0.55, z], '#5e8a34', { rot: [0, face, 0.4] });
          b.push([x, h, z], [0, face, 0]);
          b.box([0.46, 0.46, 0.08], [0, 0, 0.05], '#f0c030', { rot: [0.35, 0, Math.PI / 4] });
          b.box([0.2, 0.2, 0.06], [0, 0, 0.1], '#5a3a1a', { rot: [0.35, 0, 0] });
          b.pop();
        } else {
          b.box([0.1, h, 0.1], [x, h / 2, z], '#5e8a34');
          b.box([0.4, 0.4, 0.12], [x, h, z], '#f0c030', { rot: [0, face, 0] });
        }
      }
    },
  },
  tumbleweed: {
    // a resting tumbleweed: a tangle of thin tan bars in a rough ball
    build(b, v, lod, rng) {
      const R = 0.4 + v * 0.06, c = vary('#b89a68', rng, 0.06);
      if (lod === 0) {
        for (let i = 0; i < 9; i++) {
          const a1 = rng.next() * Math.PI * 2, a2 = rng.next() * Math.PI, l = R * (1.4 + rng.next() * 0.5);
          b.box([0.04, l, 0.04], [0, R * 0.95, 0], i % 3 ? c : shade(c, 0.85), { rot: [a2, a1, rng.next() * Math.PI] });
        }
        b.box([R * 1.2, R * 1.2, R * 1.2], [0, R * 0.95, 0], shade(c, 0.8), { rot: [0.5, 0.7, 0.2] });
      } else {
        b.box([R * 1.7, R * 1.6, R * 1.7], [0, R * 0.9, 0], c, { rot: [0.3, 0.7, 0.2] });
      }
      void trunk;
    },
  },
};
