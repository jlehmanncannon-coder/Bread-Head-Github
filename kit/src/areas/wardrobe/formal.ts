import { drawText, PAL, shade } from '../../core';
import type { KitEntry } from '../../core';
import { coat, vest } from './garments';
import { loft, plate, rr, slab } from './geom';
import { band, brim, CB, crownLoft, extras, frontZ, hat } from './hats';
import { CLOTH, col, FELT, TRIM } from './palette';
import { LAYER_Z } from './rig';
import { wear, type WearOptions, type WearSpec } from './wear';

/**
 * The formal set the Plunkett agency dresses the captured heir in for the Convention. Every piece is
 * a separate attachable, so when Cash escapes he can lose them one by one. Magnificent, impractical.
 */

type S = Omit<WearSpec, 'category'>;
const formal = (s: S): KitEntry<WearOptions> => wear({ ...s, tags: ['formal', 'heir', ...(s.tags ?? [])], category: 'wardrobe/formal' });

const PEARL = 0xf4efe2;

export const formalSet: KitEntry<WearOptions>[] = [
  hat({
    category: 'wardrobe/formal', id: 'wear_formal_top_hat', name: 'Convention top hat (silk, very tall)', mass: 0.26,
    crown: FELT.feltSilk, band: 0x2c2832, tags: ['formal', 'heir'],
    draw: (c) => {
      const cr = crownLoft(c, CB(0.41, 0.385), rr(0.46, 0.43, 0.06), -0.05, 0.36);
      band(c, cr, -0.04, 0.03);
      // the gloss streak that says "this was brushed by a valet this morning"
      const fz = (y: number) => frontZ(cr, y) - 0.0025;
      c.pb.quad([-0.07, 0.05, fz(0.05)], [-0.11, 0.05, fz(0.05)], [-0.12, 0.33, fz(0.33)], [-0.08, 0.33, fz(0.33)], shade(c.crown, 0.22));
      c.pb.box([0.05, 0.035, 0.03], [0.19, -0.005, -0.06], c.band, { rot: [0, -0.5, 0] });
      brim(c, { w: 0.58, d: 0.54, c: 0.13, curl: 0.6, curlW: 0.07, t: 0.016 });
      slab(c.pb, rr(0.462, 0.432, 0.06), 0.362, 0.004, shade(c.crown, 0.12));
      extras(c, cr, -0.005);
    },
  }),
  formal({
    id: 'wear_formal_tailcoat', name: 'Tailcoat (front)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true,
    draw: (pb, o) => {
      const r = coat(pb, { accent: CLOTH.satinBlack, trim: 0x3a3640, ...o }, 0x232026, { vee: -0.13, bottom: -0.36, cutaway: true, lapel: 0.095, buttons: [-0.07, -0.15] });
      return { ...r, pairs_with: 'wear_formal_tails' };
    },
  }),
  formal({
    id: 'wear_formal_tails', name: 'Tailcoat tails (to the knee)', attach: 'hips', slot: 'legs',
    draw: (pb, o) => {
      const c = col(o.color, 0x232026);
      pb.box([0.5, 0.05, 0.3], [0, 0.07, 0], c);
      for (const s of [-1, 1]) {
        pb.push([0, 0, 0], [0, 0, 0], [s, 1, 1]);
        plate(pb, [[-0.07, 0.0], [0.07, 0.0], [0.06, -0.55], [-0.03, -0.66]], [0.075, 0.07, 0.152], 0.014, c, [-0.16, 0, 0]);
        pb.push([0.075, 0.07, 0.152], [-0.16, 0, 0]);
        pb.box([0.008, 0.56, 0.016], [0.066, -0.28, 0.001], col(o.accent, 0x3a3640), { rot: [0, 0, -0.018] });
        pb.box([0.008, 0.6, 0.016], [-0.055, -0.33, 0.001], col(o.accent, 0x3a3640), { rot: [0, 0, 0.08] });
        pb.pop();
        pb.box([0.02, 0.02, 0.006], [0.07, 0.03, 0.162], 0x3a3640);
        pb.pop();
      }
      return { pairs_with: 'wear_formal_tailcoat', note: 'Flap when running. Snag on cacti. Catch fire near campfires (game hook).' };
    },
  }),
  formal({
    id: 'wear_formal_waistcoat', name: 'White waistcoat', attach: 'torso', slot: 'torso', layer: 'vest',
    draw: (pb, o) => vest(pb, { accent: PEARL, trim: shade(CLOTH.ivory, -0.1), ...o }, CLOTH.ivory, { vee: -0.04, bottom: -0.25, point: true, lapel: true }),
  }),
  formal({
    id: 'wear_formal_bow_tie', name: 'White bow tie and wing collar', attach: 'neck', slot: 'neck',
    draw: (pb, o) => {
      const c = col(o.color, PEARL);
      pb.box([0.215, 0.075, 0.205], [0, 0.024, 0], c);
      for (const s of [-1, 1]) {
        pb.box([0.045, 0.035, 0.012], [s * 0.032, 0.0, -0.113], c, { rot: [0.55, 0, s * -0.6] });
        pb.box([0.08, 0.065, 0.024], [s * 0.05, -0.035, -0.132], c, { rot: [0, s * -0.15, s * 0.12] });
        pb.box([0.035, 0.035, 0.02], [s * 0.088, -0.05, -0.128], shade(c, -0.06), { rot: [0, 0, s * 0.6] });
      }
      pb.box([0.028, 0.038, 0.03], [0, -0.035, -0.137], shade(c, -0.08));
      // dress shirt studs below
      for (const y of [-0.09, -0.13]) pb.box([0.014, 0.014, 0.006], [0, y, -0.139], PAL.gold);
    },
  }),
  formal({
    id: 'wear_formal_boutonniere', name: 'White carnation boutonniere', attach: 'chest', slot: 'torso', stackable: true, layer: 'coat',
    draw: (pb, o) => {
      const c = col(o.color, TRIM.flowerWhite);
      const z = LAYER_Z.coat + 0.125 - 0.014;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pb.box([0.026, 0.026, 0.018], [-0.095 + Math.sin(a) * 0.017, 0.17 + Math.cos(a) * 0.017, z - (i % 2) * 0.004], i % 2 ? c : shade(c, -0.08), { rot: [0.3, 0.3, a] });
      }
      pb.box([0.02, 0.02, 0.02], [-0.095, 0.17, z - 0.01], c);
      pb.box([0.04, 0.012, 0.006], [-0.075, 0.145, z + 0.006], TRIM.leafGreen, { rot: [0, 0, -0.7] });
    },
  }),
  formal({
    id: 'wear_formal_cummerbund', name: 'Cummerbund (crimson satin, pleated)', attach: 'hips', slot: 'hips',
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.crimson);
      const bands: [number, number, number][] = [[0.0, 0.03, c], [0.03, 0.06, shade(c, -0.15)], [0.06, 0.1, c]];
      for (const [a, b, k] of bands) loft(pb, rr(0.475 - a * 0.1, 0.3, 0.05), rr(0.475 - b * 0.1, 0.3, 0.05), a, b, k);
      return { note: 'Occupies the hips slot: no gun belt until he changes. This is deliberate.' };
    },
  }),
  formal({
    id: 'wear_formal_spats', name: 'White spats with pearl buttons', attach: 'foot', sided: true, slot: 'feet',
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.linen);
      pb.box([0.172, 0.03, 0.21], [0, 0.0, -0.06], c);
      pb.box([0.18, 0.1, 0.197], [0, 0.045, 0], c);
      pb.box([0.004, 0.03, 0.03], [0.0, -0.03, -0.12], shade(c, -0.3));
      for (const y of [0.0, 0.03, 0.06, 0.085]) pb.box([0.006, 0.014, 0.014], [0.092, y, -0.04], PEARL);
    },
  }),
  formal({
    id: 'wear_formal_gloves', name: 'White kid gloves', attach: 'hand', sided: true, slot: 'hands',
    draw: (pb, o) => {
      const c = col(o.color, PEARL);
      pb.box([0.118, 0.128, 0.128], [0, -0.062, 0], c);
      pb.box([0.042, 0.066, 0.048], [0, -0.03, -0.072], c);
      pb.box([0.124, 0.03, 0.134], [0, 0.005, 0], shade(c, -0.05));
      for (const z of [-0.03, 0.0, 0.03]) pb.box([0.004, 0.06, 0.008], [0.06, -0.06, z], shade(c, -0.2));
    },
  }),
  formal({
    id: 'wear_formal_handkerchief', name: 'Pocket square, monogrammed "C.P.H. IV"', attach: 'chest', slot: 'torso', stackable: true, layer: 'coat',
    draw: (pb, o) => {
      const c = col(o.color, PEARL);
      const z = LAYER_Z.coat + 0.125 - 0.009;
      for (const [x, r] of [[-0.165, 0.3], [-0.14, 0.0], [-0.115, -0.3]] as const) pb.box([0.03, 0.045, 0.012], [x, 0.1, z], c, { rot: [0, 0, r] });
      pb.box([0.11, 0.032, 0.008], [-0.14, 0.07, z - 0.004], c);
      drawText(pb, 'C.P.H. IV', { height: 0.012, center: [-0.14, 0.07, z - 0.0085], color: col(o.accent, PAL.gold), maxWidth: 0.1 });
      return { cover_hazard: true, cover_note: 'Embroidered with his real initials. Anyone who reads it learns everything.', monogram: 'C.P.H. IV' };
    },
  }),
];
