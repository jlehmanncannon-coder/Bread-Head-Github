import { shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { strap } from './geom';
import { col, HAIR, mix, SKIN } from './palette';
import { jitter, wear, type WearOptions } from './wear';

/**
 * Facial hair. Origin at the centre of the face plane ('face' attach: neck bone local (0, 0.22, -0.1656)).
 * -Z is out of the face. Nose: y -0.064..0.006, out to z -0.046. Mouth line y -0.108. Chin (head bottom) y -0.18.
 * Jaw sides x +-0.18; ears start 10 cm behind the face plane (z +0.10). The chest is 3 cm behind the face
 * plane (z +0.031), so anything hanging below the chin stays at z <= 0.
 */

interface FhCtx {
  pb: PartBuilder;
  o: WearOptions;
  rng: Rng;
  j: (a: number) => number;
  c: number;
  hi: number;
  lo: number;
}

const box = (h: FhCtx, size: Vec3, at: Vec3, color = h.c, rot?: Vec3) => h.pb.box(size, at, color, rot ? { rot } : undefined);

interface FhDef {
  id: string;
  name: string;
  color: number;
  tags?: string[];
  draw(h: FhCtx): void;
}

function facehair(def: FhDef): KitEntry<WearOptions> {
  return wear({
    id: def.id,
    name: def.name,
    category: 'wardrobe/face_hair',
    tags: def.tags,
    attach: 'face',
    slot: 'face_hair',
    variants: [
      { id: 'grey', name: 'Grey', options: { color: 'hairGrey' } },
      { id: 'ginger', name: 'Ginger', options: { color: 'hairGinger' } },
      { id: 'jet', name: 'Jet', options: { color: 'hairJet' } },
    ],
    draw(pb, o, rng) {
      const c = col(o.color, def.color);
      def.draw({ pb, o, rng, j: jitter(rng, true), c, hi: shade(c, 0.14), lo: shade(c, -0.18) });
      return { palette: 'HAIR' };
    },
  });
}

/** A plain moustache bar over the upper lip. */
const tache = (h: FhCtx, w = 0.17, t = 0.035, y = -0.075) => box(h, [w, t, 0.028], [0, y, -0.014]);
/** Sideburns from the temple to the jaw, in front of the ears. */
const burns = (h: FhCtx, bottom = -0.12, wide = 0.1) => {
  for (const s of [-1, 1]) box(h, [0.016, 0.04 - bottom, wide], [s * 0.188, (0.04 + bottom) / 2, 0.05 + (0.1 - wide) / 2]);
};
/** Beard over the jaw: front, sides and under the chin. */
const beard = (h: FhCtx, bottom = -0.21) => {
  box(h, [0.37, -0.06 - bottom, 0.03], [0, (bottom - 0.06) / 2, -0.012]);
  burns(h, bottom + 0.02);
  box(h, [0.37, 0.035, 0.12], [0, -0.193, 0.045]);
  for (const s of [-1, 1]) box(h, [0.1, 0.07, 0.03], [s * 0.14, -0.06, -0.01]); // cheeks
};

const FH: FhDef[] = [
  {
    id: 'wear_fh_handlebar', name: 'Handlebar moustache', color: HAIR.hairChestnut,
    draw: (h) => {
      tache(h, 0.16);
      for (const s of [-1, 1]) {
        strap(h.pb, [s * 0.075, -0.078, -0.016], [s * 0.135, -0.085, -0.02], 0.03, 0.026, h.c, [0, 0, -1], 0.01);
        strap(h.pb, [s * 0.135, -0.085, -0.02], [s * 0.165, -0.045, -0.02], 0.022, 0.022, h.c, [0, 0, -1], 0.01);
        box(h, [0.02, 0.025, 0.02], [s * 0.158, -0.03, -0.02], h.hi, [0, 0, s * -0.6]);
      }
    },
  },
  {
    id: 'wear_fh_walrus', name: 'Walrus moustache', color: HAIR.hairBrown,
    draw: (h) => {
      box(h, [0.23, 0.07, 0.038], [0, -0.09, -0.018]);
      for (const s of [-1, 1]) box(h, [0.07, 0.06, 0.034], [s * 0.085, -0.135, -0.016], h.c, [0, 0, s * 0.1]);
      for (const x of [-0.06, 0, 0.06]) box(h, [0.012, 0.075, 0.004], [x, -0.1, -0.038], h.lo);
    },
  },
  {
    id: 'wear_fh_pencil', name: 'Pencil moustache', color: HAIR.hairJet,
    draw: (h) => {
      for (const s of [-1, 1]) box(h, [0.065, 0.011, 0.012], [s * 0.04, -0.079, -0.008], h.c, [0, 0, s * -0.12]);
    },
  },
  {
    id: 'wear_fh_horseshoe', name: 'Horseshoe moustache', color: HAIR.hairBrown,
    draw: (h) => {
      tache(h, 0.17, 0.032);
      for (const s of [-1, 1]) box(h, [0.032, 0.12, 0.026], [s * 0.078, -0.135, -0.013]);
    },
  },
  {
    id: 'wear_fh_imperial', name: 'Imperial (waxed, with chin tuft)', color: HAIR.hairRaven,
    draw: (h) => {
      tache(h, 0.14, 0.03);
      for (const s of [-1, 1]) {
        strap(h.pb, [s * 0.065, -0.076, -0.016], [s * 0.15, -0.055, -0.022], 0.024, 0.022, h.c, [0, 0, -1], 0.01);
        strap(h.pb, [s * 0.15, -0.055, -0.022], [s * 0.2, -0.0, -0.022], 0.012, 0.012, h.hi, [0, 0, -1], 0.006);
      }
      box(h, [0.035, 0.05, 0.026], [0, -0.14, -0.013]);
      h.pb.wedge([0.035, 0.05, 0.026], [0, -0.19, -0.013], h.c, { rot: [Math.PI / 2, 0, 0] });
    },
  },
  {
    id: 'wear_fh_soul_patch', name: 'Soul patch', color: HAIR.hairChestnut,
    draw: (h) => box(h, [0.035, 0.03, 0.014], [0, -0.13, -0.007]),
  },
  {
    id: 'wear_fh_goatee', name: 'Goatee', color: HAIR.hairBrown,
    draw: (h) => {
      box(h, [0.1, 0.07, 0.03], [0, -0.155, -0.014]);
      box(h, [0.065, 0.05, 0.03], [0, -0.205, -0.012], h.c, [0.3, 0, 0]);
      box(h, [0.11, 0.024, 0.026], [0, -0.078, -0.013]);
      for (const s of [-1, 1]) box(h, [0.024, 0.06, 0.026], [s * 0.05, -0.11, -0.013]);
    },
  },
  {
    id: 'wear_fh_van_dyke', name: 'Van Dyke', color: HAIR.hairAuburn,
    draw: (h) => {
      for (const s of [-1, 1]) {
        box(h, [0.07, 0.024, 0.026], [s * 0.04, -0.076, -0.013], h.c, [0, 0, s * -0.2]);
        box(h, [0.03, 0.02, 0.022], [s * 0.09, -0.065, -0.013], h.hi, [0, 0, s * -0.7]);
      }
      box(h, [0.07, 0.06, 0.028], [0, -0.15, -0.013]);
      h.pb.wedge([0.07, 0.07, 0.028], [0, -0.215, -0.012], h.c, { rot: [Math.PI / 2, 0, 0] });
    },
  },
  {
    id: 'wear_fh_chevron', name: 'Chevron moustache', color: HAIR.hairChestnut,
    draw: (h) => {
      box(h, [0.2, 0.05, 0.036], [0, -0.082, -0.018]);
      for (const s of [-1, 1]) h.pb.wedge([0.05, 0.05, 0.036], [s * 0.122, -0.082, -0.018], h.c, { rot: [0, 0, s * Math.PI / 2] });
    },
  },
  {
    id: 'wear_fh_full_beard', name: 'Full beard', color: HAIR.hairBrown,
    draw: (h) => {
      beard(h);
      box(h, [0.2, 0.035, 0.036], [0, -0.072, -0.03], h.hi);
    },
  },
  {
    id: 'wear_fh_spade_beard', name: 'Spade beard', color: HAIR.hairChestnut,
    draw: (h) => {
      beard(h, -0.22);
      box(h, [0.26, 0.11, 0.034], [0, -0.28, -0.014]);
      box(h, [0.2, 0.035, 0.036], [0, -0.072, -0.034], h.hi);
    },
  },
  {
    id: 'wear_fh_prospector', name: 'Long prospector beard', color: HAIR.hairSilver, tags: ['comic'],
    draw: (h) => {
      beard(h, -0.22);
      box(h, [0.22, 0.04, 0.04], [0, -0.075, -0.034], h.hi);
      const segs: [number, number][] = [[-0.22, 0.3], [-0.32, 0.24], [-0.42, 0.17], [-0.51, 0.09]];
      for (let i = 0; i + 1 < segs.length; i++) {
        const [y0, w0] = segs[i]!, [y1] = segs[i + 1]!;
        box(h, [w0, y0 - y1 + 0.02, 0.035], [h.j(0.012), (y0 + y1) / 2, -0.018 - i * 0.004], i % 2 ? h.lo : h.c, [0, 0, h.j(0.08)]);
      }
      box(h, [0.05, 0.07, 0.03], [0.02, -0.55, -0.03], h.c, [0, 0, 0.3]);
      for (let i = 0; i < 3; i++) box(h, [0.03, 0.06, 0.02], [-0.1 + i * 0.1 + h.j(0.02), -0.3 - i * 0.06, -0.04], h.hi, [0, 0, h.j(0.5)]);
    },
  },
  {
    id: 'wear_fh_forked', name: 'Forked beard', color: HAIR.hairJet,
    draw: (h) => {
      beard(h, -0.22);
      for (const s of [-1, 1]) strap(h.pb, [s * 0.06, -0.2, -0.015], [s * 0.1, -0.4, -0.02], 0.07, 0.032, h.c, [0, 0, -1], 0.01);
      box(h, [0.2, 0.035, 0.036], [0, -0.072, -0.03], h.hi);
    },
  },
  {
    id: 'wear_fh_sideburns', name: 'Long sideburns', color: HAIR.hairBrown,
    draw: (h) => burns(h, -0.13, 0.09),
  },
  {
    id: 'wear_fh_mutton_chops', name: 'Friendly mutton chops', color: HAIR.hairGinger,
    draw: (h) => {
      burns(h, -0.15);
      for (const s of [-1, 1]) box(h, [0.1, 0.11, 0.032], [s * 0.13, -0.1, -0.013], h.c, [0, 0, s * 0.15]);
      tache(h, 0.18, 0.04, -0.078);
    },
  },
  {
    id: 'wear_fh_chinstrap', name: 'Chinstrap beard', color: HAIR.hairRaven,
    draw: (h) => {
      for (const s of [-1, 1]) {
        box(h, [0.016, 0.2, 0.04], [s * 0.188, -0.07, 0.07]);
        box(h, [0.016, 0.03, 0.12], [s * 0.188, -0.165, 0.02]);
        box(h, [0.04, 0.03, 0.02], [s * 0.17, -0.165, -0.006]);
      }
      box(h, [0.32, 0.03, 0.016], [0, -0.168, -0.008]);
    },
  },
  {
    id: 'wear_fh_stubble', name: 'Stubble shadow', color: HAIR.hairBrown,
    draw: (h) => {
      // a flat decal a few millimetres proud: skin darkened toward the hair colour
      const skin = col(h.o.skin as string | number | undefined, SKIN.skinPeach);
      const tint = mix(skin, h.c, 0.38);
      box(h, [0.33, 0.1, 0.004], [0, -0.13, -0.003], tint);
      box(h, [0.12, 0.03, 0.004], [0, -0.068, -0.003], tint);
      for (const s of [-1, 1]) box(h, [0.004, 0.17, 0.09], [s * 0.1825, -0.085, 0.045], tint);
      box(h, [0.33, 0.004, 0.1], [0, -0.1825, 0.045], tint);
    },
  },
];

export const faceHairs: KitEntry<WearOptions>[] = FH.map(facehair);
