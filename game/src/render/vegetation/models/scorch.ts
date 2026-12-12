/** Vegetation models: the Scorch (see types.ts). Palette: design/art.md, the_scorch (foliage #5e8c52, accents #f2cf48 / #3cb8b2). Generic cactus forms. */
import type { PartBuilder } from '@kit/core/builder';
import { bush, leafBox, limb, shade, vary } from './kit';
import type { ModelSet } from './types';

const CACTUS = '#5e8c52';

/** A ribbed column: an 8-sided prism with lighter rib boxes. */
function column(b: PartBuilder, x: number, y0: number, z: number, r: number, h: number, c: string, lod: number): void {
  b.prism(r, h, lod ? 4 : 8, [x, y0 + h / 2, z], c, { radiusTop: r * 0.92, capColor: shade(c, 1.15), phase: 0.39 });
  if (lod === 0 && h > 1) for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    b.box([0.06, h * 0.92, 0.06], [x + Math.cos(a) * r * 0.98, y0 + h * 0.48, z + Math.sin(a) * r * 0.98], shade(c, 1.18));
  }
}

export const models: ModelSet = {
  saguaro: {
    // tall column with up-turned arms (generic column cactus); v3 is a young armless one
    build(b, v, lod, rng) {
      const H = 6 * [1, 1.1, 0.9, 0.7][v], r = 0.36, c = vary(CACTUS, rng, 0.05);
      const arms = [2, 3, 1, 0][v];
      if (lod === 2) {
        b.box([r * 1.8, H, r * 1.8], [0, H / 2, 0], c);
        for (let i = 0; i < arms; i++) {
          const a = (i / Math.max(1, arms)) * Math.PI * 2 + 0.5;
          b.box([r * 1.4, H * 0.3, r * 1.4], [Math.cos(a) * 1.1, H * 0.55, Math.sin(a) * 1.1], c);
        }
        return;
      }
      column(b, 0, 0, 0, r, H, c, lod);
      for (let i = 0; i < arms; i++) {
        const a = (i / Math.max(1, arms)) * Math.PI * 2 + rng.next() * 0.8;
        const y = H * (0.35 + rng.next() * 0.25), out = 0.9 + rng.next() * 0.4, up = H * (0.22 + rng.next() * 0.2);
        const dx = Math.cos(a), dz = Math.sin(a);
        // elbow out, then up
        b.box([out + r, r * 1.3, r * 1.3], [dx * (out / 2 + r * 0.5), y, dz * (out / 2 + r * 0.5)], c, { rot: [0, -a, 0] });
        column(b, dx * (out + r * 0.3), y, dz * (out + r * 0.3), r * 0.75, up, c, lod);
      }
      if (lod === 0) {
        b.box([0.22, 0.14, 0.22], [0, H + 0.05, 0], '#f4f1ea');
        b.box([0.1, 0.1, 0.1], [0, H + 0.14, 0], '#f2cf48');
      }
    },
  },
  barrel_cactus: {
    build(b, v, lod, rng) {
      const r = 0.38 + v * 0.06, h = 0.7 + v * 0.15, c = vary('#6a9a50', rng, 0.05);
      b.prism(r, h, lod ? 5 : 10, [0, h / 2, 0], c, { radiusTop: r * 0.75, capColor: shade(c, 1.2) });
      if (lod === 0) {
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + 0.3;
          b.box([0.12, 0.1, 0.12], [Math.cos(a) * r * 0.45, h + 0.04, Math.sin(a) * r * 0.45], v ? '#f2cf48' : '#e06a3a');
        }
        if (v === 1) b.prism(r * 0.6, h * 0.6, 8, [r * 1.3, h * 0.3, 0.2], c, { radiusTop: r * 0.45, capColor: shade(c, 1.2) });
      }
    },
  },
  prickly_pear: {
    // stacked paddles (flat ovals as thin boxes), magenta fruit
    build(b, v, lod, rng) {
      const c = vary('#6a9a50', rng, 0.05);
      const pads: [number, number, number, number, number][] = [];
      const grow = (x: number, y: number, z: number, a: number, depth: number) => {
        pads.push([x, y, z, a, depth]);
        if (depth >= 2 + (v === 2 ? 1 : 0)) return;
        const n = depth === 0 ? 2 + v % 2 : 1 + (rng.next() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const da = (rng.next() - 0.5) * 1.6;
          grow(x + Math.cos(a + da) * 0.25, y + 0.42, z + Math.sin(a + da) * 0.25, a + da + 0.6, depth + 1);
        }
      };
      grow(0, 0.25, 0, rng.next() * 3, 0);
      const list = lod === 0 ? pads : pads.slice(0, Math.min(3, pads.length));
      for (const [x, y, z, a, d] of list) {
        const s = (1 - d * 0.12) * (lod ? 1.2 : 1);
        b.box([0.5 * s, 0.55 * s, 0.1], [x, y, z], d % 2 ? shade(c, 1.07) : c, { rot: [0, a, (rng.next() - 0.5) * 0.4] });
      }
      if (lod === 0) for (let i = 0; i < 4; i++) {
        const p = pads[pads.length - 1 - (i % pads.length)];
        b.box([0.09, 0.12, 0.09], [p[0] + 0.1, p[1] + 0.3, p[2]], '#c03a6a');
      }
    },
  },
  yucca: {
    // a rosette of stiff sword leaves on a short trunk, with a cream flower spike
    build(b, v, lod, rng) {
      const c = vary('#7a9a60', rng, 0.05);
      if (v === 1 && lod < 2) b.box([0.2, 0.8, 0.2], [0, 0.4, 0], '#8a7a5a');
      const base = v === 1 ? 0.8 : 0;
      const n = lod === 0 ? 12 : 3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng.next() * 0.3, tilt = 0.3 + (i % 3) * 0.25;
        b.push([0, base + 0.1, 0], [0, a, 0]);
        b.box([0.08, 0.9, 0.03], [0, 0.45, 0.15], i % 2 ? c : shade(c, 1.1), { rot: [tilt, 0, 0] });
        b.pop();
      }
      if (lod < 2) {
        b.box([0.04, 1.0, 0.04], [0, base + 1.2, 0], '#7a8a50');
        b.box([0.22, 0.5, 0.22], [0, base + 1.6, 0], '#efe6c8');
      }
    },
  },
  creosote: {
    build(b, v, lod, rng) {
      bush(b, rng, lod, { height: 1.1, radius: 0.6 + v * 0.1, color: vary('#6e7a3a', rng, 0.05), colorAlt: '#7c8640', blobs: 4, accents: { color: '#f2cf48', count: 4, size: 0.07 }, stem: '#5a4a3a' });
    },
  },
  ocotillo: {
    // a cluster of thin whip-like sticks fanning out, red tips
    build(b, v, lod, rng) {
      const n = lod === 0 ? 9 + v * 2 : 4;
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2, spread = 0.4 + rng.next() * 0.9, h = 3.2 + rng.next() * 1.2;
        const top: [number, number, number] = [Math.cos(a) * spread, h, Math.sin(a) * spread];
        limb(b, [0, 0, 0], top, lod ? 0.12 : 0.07, i % 2 ? '#5a4a3a' : '#6a5a40');
        if (lod < 2) b.box([0.1, 0.35, 0.1], [top[0], top[1] + 0.12, top[2]], '#e04a30');
      }
      void leafBox;
    },
  },
  hoodoo: {
    // a stack of eroded rock drums with a harder cap stone (neutral grey strata; region stone is multiplied in)
    build(b, v, lod, rng) {
      const H = 9 * [1, 0.75, 1.2][v];
      let y = 0;
      const n = lod === 0 ? 6 : lod === 1 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const t = i / n, h = H / n;
        const r = 1.5 * (1 - t * 0.35) * (0.8 + rng.next() * 0.35) * (i % 2 ? 0.85 : 1);
        b.prism(r, h * 1.02, lod === 2 ? 4 : lod ? 5 : 7, [(rng.next() - 0.5) * 0.3, y + h / 2, (rng.next() - 0.5) * 0.3], i % 2 ? '#c4c4c4' : '#a8a8a8', { radiusTop: r * (0.82 + rng.next() * 0.2), capColor: '#bcbcbc', phase: rng.next() });
        y += h;
      }
      b.box([2.4, 0.8, 2.1], [0.2, H + 0.3, 0], '#8e8e8e', { rot: [0.05, rng.next(), 0.08] });
      if (lod === 0) b.box([1.7, 0.5, 1.5], [-0.3, H + 0.85, 0.1], '#9a9a9a', { rot: [0, rng.next(), 0.1] });
      if (lod === 0) b.prism(2.2, 0.8, 7, [0, 0.4, 0], '#b8b8b8', { radiusTop: 1.5 });
    },
  },
  bleached_log: {
    // sun-bleached log along local X with a snapped branch
    build(b, v, lod, rng) {
      const L = 6 - v, R = 0.35, c = vary('#d8ccb0', rng, 0.04);
      b.push([0, R * 0.8, 0], [0, 0, Math.PI / 2]);
      b.prism(R, L, lod ? 4 : 6, [0, 0, 0], c, { radiusTop: R * 0.75, capColor: '#b8a888' });
      b.pop();
      if (lod === 0) {
        limb(b, [L * 0.2, R, 0], [L * 0.32, R + 1.0, 0.5], 0.12, c);
        b.box([0.9, 0.9, 1.0], [-L / 2, 0.45, 0], shade(c, 0.9), { rot: [0.3, 0.2, 0] });
      }
    },
  },
};
