import { shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { cord, strap } from './geom';
import { CLOTH, col, HAIR } from './palette';
import { jitter, wear, type WearOptions } from './wear';

/**
 * Hairstyles. Origin at the head centre ('head' attach: neck bone local (0, 0.22, 0)).
 * Head box: x +-0.18, y +-0.18, z +-0.166 (face at -Z). Ears stick out to x +-0.207 between
 * y -0.047 and 0.033, z +-0.065. Brows top out at y 0.095.
 * Under a hat (option underHat) everything above y 0.124 stays inside |x| <= 0.195, |z| <= 0.182,
 * and below y 0.20, so any crown hides it cleanly.
 */

interface HairCtx {
  pb: PartBuilder;
  o: WearOptions;
  rng: Rng;
  j: (a: number) => number;
  c: number;
  hi: number;
  lo: number;
  under: boolean;
}

const box = (h: HairCtx, size: Vec3, at: Vec3, color = h.c, rot?: Vec3) => h.pb.box(size, at, color, rot ? { rot } : undefined);

/** The close cap every style starts from: top, back to the nape, temples above the ears. */
function cap(h: HairCtx, opts: { nape?: number; temple?: boolean; fringe?: number } = {}): void {
  box(h, [0.384, 0.055, 0.352], [0, 0.1825, 0.005]);
  const nape = opts.nape ?? -0.07;
  box(h, [0.384, 0.175 - nape, 0.016], [0, (0.175 + nape) / 2, 0.174]);
  if (opts.temple !== false) {
    for (const s of [-1, 1]) {
      box(h, [0.014, 0.14, 0.3], [s * 0.187, 0.105, 0.02]);
      box(h, [0.014, 0.08, 0.1], [s * 0.187, 0.0, 0.12]); // behind the ear
    }
  }
  const fr = opts.fringe ?? 0.035;
  if (fr > 0) box(h, [0.37, fr, 0.014], [0, 0.18 - fr / 2, -0.17]);
}

interface HairDef {
  id: string;
  name: string;
  color: number;
  tags?: string[];
  defaults?: WearOptions;
  draw(h: HairCtx): void;
}

function hair(def: HairDef): KitEntry<WearOptions> {
  return wear({
    id: def.id,
    name: def.name,
    category: 'wardrobe/hair',
    tags: def.tags,
    attach: 'head',
    slot: 'hair',
    defaults: def.defaults,
    variants: [
      { id: 'under_hat', name: 'Under a hat', options: { underHat: true } },
      { id: 'grey', name: 'Grey', options: { color: 'hairGrey' } },
      { id: 'ginger', name: 'Ginger', options: { color: 'hairGinger' } },
    ],
    draw(pb, o, rng) {
      const c = col(o.color, def.color);
      def.draw({ pb, o, rng, j: jitter(rng, true), c, hi: shade(c, 0.14), lo: shade(c, -0.18), under: !!o.underHat });
      return { under_hat: !!o.underHat, palette: 'HAIR' };
    },
  });
}

const HAIRS: HairDef[] = [
  {
    id: 'wear_hair_short', name: 'Short crop', color: HAIR.hairChestnut,
    draw: (h) => cap(h, { fringe: 0.02 }),
  },
  {
    id: 'wear_hair_parted', name: 'Side parting', color: HAIR.hairBrown,
    draw: (h) => {
      cap(h, { fringe: 0.025 });
      // the heavy side sweeps over in a little wave; the light side lies flat
      const up = h.under ? 0 : 0.02;
      box(h, [0.25, 0.03 + up, 0.34], [0.065, 0.2 + up / 2, 0.0]);
      box(h, [0.24, 0.03 + up, 0.06], [0.06, 0.19 + up / 2, -0.175], h.hi, [0.15, 0, -0.08]);
      box(h, [0.012, 0.012, 0.3], [-0.062, 0.226, 0.0], h.lo);
    },
  },
  {
    id: 'wear_hair_slicked', name: 'Slicked back', color: HAIR.hairJet,
    draw: (h) => {
      cap(h, { nape: -0.09 });
      for (const x of [-0.1, -0.03, 0.04, 0.11]) box(h, [0.014, 0.006, 0.34], [x, 0.211, 0.01], h.hi);
      box(h, [0.3, 0.03, 0.03], [0, -0.095, 0.188], h.c, [0.5, 0, 0]);
    },
  },
  {
    id: 'wear_hair_center_part', name: 'Centre parting', color: HAIR.hairSandy,
    draw: (h) => {
      cap(h, { fringe: 0.02 });
      const up = h.under ? 0 : 0.02;
      for (const s of [-1, 1]) {
        box(h, [0.17, 0.025 + up, 0.33], [s * 0.1, 0.2 + up / 2 - 0.004, 0.0], h.c, [0, 0, s * -0.08]);
        box(h, [0.15, 0.05, 0.03], [s * 0.1, 0.17, -0.175], h.hi, [0, 0, s * -0.3]);
      }
    },
  },
  {
    id: 'wear_hair_long', name: 'Long and straight', color: HAIR.hairRaven,
    draw: (h) => {
      cap(h, { nape: -0.12, temple: false, fringe: 0.03 });
      box(h, [0.42, 0.26, 0.03], [0, -0.24, 0.185]);
      for (const s of [-1, 1]) {
        box(h, [0.013, 0.12, 0.34], [s * 0.188, 0.11, 0.0]);
        box(h, [0.03, 0.3, 0.3], [s * 0.214, -0.08, 0.025]); // covers the ears below the hat line
        box(h, [0.05, 0.16, 0.06], [s * 0.2, -0.29, 0.15], h.lo);
      }
    },
  },
  {
    id: 'wear_hair_bun', name: 'Bun', color: HAIR.hairChestnut, tags: ['ladies'],
    draw: (h) => {
      cap(h, { fringe: 0.015 });
      for (const s of [-1, 1]) box(h, [0.17, 0.05, 0.03], [s * 0.095, 0.165, -0.172], h.hi, [0, 0, s * -0.25]);
      if (h.under) box(h, [0.15, 0.1, 0.08], [0, -0.02, 0.21]);
      else {
        box(h, [0.16, 0.12, 0.13], [0, 0.17, 0.2]);
        box(h, [0.17, 0.02, 0.02], [0, 0.14, 0.27], h.lo);
      }
    },
  },
  {
    id: 'wear_hair_braids', name: 'Two braids', color: HAIR.hairFlaxen, tags: ['ladies'],
    draw: (h) => {
      cap(h, { fringe: 0.015 });
      box(h, [0.012, 0.01, 0.3], [0, 0.211, 0.0], h.lo);
      for (const s of [-1, 1]) {
        const pts: Vec3[] = [[s * 0.17, -0.03, 0.08], [s * 0.2, -0.2, 0.01], [s * 0.18, -0.25, -0.17], [s * 0.17, -0.34, -0.175], [s * 0.165, -0.43, -0.17]];
        for (let i = 0; i + 1 < pts.length; i++) strap(h.pb, pts[i]!, pts[i + 1]!, 0.055, 0.045, i % 2 ? h.lo : h.c, [0, 0, -1], 0.02);
        box(h, [0.06, 0.03, 0.05], [s * 0.165, -0.45, -0.17], CLOTH.crimson);
        box(h, [0.045, 0.05, 0.04], [s * 0.165, -0.49, -0.17], h.c);
      }
    },
  },
  {
    id: 'wear_hair_pigtails', name: 'Pigtails', color: HAIR.hairGinger, tags: ['ladies'],
    draw: (h) => {
      cap(h, { fringe: 0.03 });
      for (const s of [-1, 1]) {
        box(h, [0.05, 0.05, 0.05], [s * 0.21, 0.07, 0.07], CLOTH.sky);
        strap(h.pb, [s * 0.22, 0.07, 0.07], [s * 0.33, -0.05, 0.08], 0.07, 0.06, h.c, [0, 0, -1]);
        strap(h.pb, [s * 0.33, -0.05, 0.08], [s * 0.35, -0.13, 0.08], 0.05, 0.045, h.lo, [0, 0, -1]);
      }
    },
  },
  {
    id: 'wear_hair_bald_fringe', name: 'Bald with a fringe', color: HAIR.hairGrey,
    draw: (h) => {
      box(h, [0.384, 0.12, 0.016], [0, 0.01, 0.174]);
      for (const s of [-1, 1]) box(h, [0.014, 0.09, 0.2], [s * 0.187, 0.06, 0.075]);
      for (const s of [-1, 1]) box(h, [0.03, 0.03, 0.03], [s * 0.19, 0.11, 0.05 + h.j(0.03)], h.hi, [0, 0, s * 0.4]);
    },
  },
  {
    id: 'wear_hair_combover', name: 'Optimistic comb-over', color: HAIR.hairBrown, tags: ['comic'],
    draw: (h) => {
      box(h, [0.384, 0.12, 0.016], [0, 0.01, 0.174]);
      for (const s of [-1, 1]) box(h, [0.014, 0.1, 0.2], [s * 0.187, 0.06, 0.075]);
      box(h, [0.014, 0.08, 0.2], [0.188, 0.13, 0.04]);
      for (let i = 0; i < 4; i++) box(h, [0.36, 0.008, 0.026], [0.005, 0.184 + 0.001 * i, -0.11 + i * 0.07], i % 2 ? h.c : h.hi, [0, 0, -0.03]);
    },
  },
  {
    id: 'wear_hair_mutton_combo', name: 'Short hair with mutton chops', color: HAIR.hairAuburn,
    draw: (h) => {
      cap(h, { fringe: 0.02 });
      for (const s of [-1, 1]) {
        box(h, [0.022, 0.2, 0.1], [s * 0.19, -0.04, -0.01]);
        box(h, [0.022, 0.08, 0.12], [s * 0.19, -0.14, -0.03]);
        box(h, [0.08, 0.09, 0.03], [s * 0.15, -0.135, -0.172], h.c, [0, 0, s * 0.12]);
      }
    },
  },
  {
    id: 'wear_hair_wild', name: 'Wild prospector hair', color: HAIR.hairSilver, tags: ['comic'],
    draw: (h) => {
      cap(h, { nape: -0.14, temple: false });
      for (const s of [-1, 1]) box(h, [0.03, 0.22, 0.2], [s * 0.2, -0.02, 0.08]);
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + h.j(0.25);
        const top = !h.under && i % 3 === 0;
        const r = 0.2;
        const y = top ? 0.2 : -0.04 + h.j(0.12);
        const p: Vec3 = [Math.sin(a) * r, y, 0.04 + Math.cos(a) * r * 0.8];
        if (p[2] < -0.12) p[2] = 0.17; // nothing over the face
        box(h, [0.07, 0.05, 0.09], p, i % 2 ? h.hi : h.c, [h.j(0.6), a, h.j(0.6)]);
      }
    },
  },
  {
    id: 'wear_hair_curly', name: 'Curly top', color: HAIR.hairJet,
    draw: (h) => {
      cap(h, { fringe: 0.02 });
      const lift = h.under ? 0 : 1;
      for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
        const y = 0.2 + lift * (0.025 + 0.012 * (1 - Math.abs(ix)) + h.j(0.008));
        box(h, [0.125, h.under ? 0.02 : 0.07, 0.115], [ix * 0.125, h.under ? 0.19 : y - 0.02, iz * 0.115 + 0.005], (ix + iz) % 2 ? h.hi : h.c, [h.j(0.1), h.j(0.3), h.j(0.1)]);
      }
      for (const s of [-1, 1]) box(h, [0.04, 0.1, 0.1], [s * 0.195, 0.06, 0.08], h.c, [0, 0.2 * s, 0]);
    },
  },
  {
    id: 'wear_hair_pompadour', name: 'Pompadour', color: HAIR.hairRaven,
    draw: (h) => {
      cap(h);
      const up = h.under ? 0 : 1;
      box(h, [0.34, 0.03 + 0.07 * up, 0.16], [0, 0.2 + 0.035 * up, -0.1], h.c, [-0.25 * up, 0, 0]);
      box(h, [0.3, 0.03 + 0.03 * up, 0.04], [0, 0.19 + 0.06 * up, -0.17], h.hi, [-0.4 * up, 0, 0]);
    },
  },
  {
    id: 'wear_hair_bowl', name: 'Bowl cut', color: HAIR.hairSandy,
    draw: (h) => {
      cap(h, { temple: false });
      box(h, [0.37, 0.09, 0.016], [0, 0.135, -0.172]);
      for (const s of [-1, 1]) box(h, [0.014, 0.14, 0.34], [s * 0.188, 0.105, 0.0]);
      box(h, [0.37, 0.012, 0.012], [0, 0.093, -0.181], h.lo);
    },
  },
  {
    id: 'wear_hair_ponytail', name: 'Ponytail', color: HAIR.hairBrown,
    draw: (h) => {
      cap(h, { fringe: 0.02 });
      box(h, [0.07, 0.06, 0.04], [0, 0.02, 0.195], CLOTH.navyWool);
      cord(h.pb, [[0, 0.02, 0.2], [0, -0.14, 0.22], [0, -0.3, 0.21]], 0.07, 0.055, h.c, [0, 0, 1]);
      box(h, [0.05, 0.06, 0.04], [0, -0.33, 0.21], h.lo);
    },
  },
  {
    id: 'wear_hair_gibson', name: 'Gibson updo', color: HAIR.hairChestnut, tags: ['ladies'],
    draw: (h) => {
      if (h.under) {
        cap(h, { fringe: 0.02 });
        box(h, [0.14, 0.09, 0.07], [0, -0.03, 0.2]);
        return;
      }
      cap(h, { temple: false });
      box(h, [0.42, 0.1, 0.39], [0, 0.18, 0.01]);
      box(h, [0.4, 0.08, 0.07], [0, 0.15, -0.175], h.hi);
      for (const s of [-1, 1]) box(h, [0.04, 0.16, 0.3], [s * 0.2, 0.1, 0.03]);
      box(h, [0.14, 0.07, 0.12], [0, 0.26, 0.04], h.c);
      box(h, [0.04, 0.012, 0.02], [0.05, 0.28, -0.03], 0xd9c79a, [0, 0, 0.5]); // a pin
    },
  },
  {
    id: 'wear_hair_ringlets', name: 'Ringlets', color: HAIR.hairGinger, tags: ['ladies'],
    draw: (h) => {
      cap(h, { fringe: 0.03, temple: false });
      if (!h.under) box(h, [0.32, 0.05, 0.25], [0, 0.205, 0.03], h.c);
      for (const s of [-1, 1]) {
        box(h, [0.014, 0.12, 0.34], [s * 0.188, 0.11, 0.0]);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) {
          box(h, [0.05, 0.055, 0.05], [s * (0.21 + k * 0.01), 0.0 - i * 0.06, 0.02 + k * 0.09], (i + k) % 2 ? h.lo : h.hi, [0, 0.4 * i, 0]);
        }
      }
    },
  },
];

export const hairs: KitEntry<WearOptions>[] = HAIRS.map(hair);
