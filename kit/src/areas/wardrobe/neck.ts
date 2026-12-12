import { PAL, shade } from '../../core';
import type { KitEntry } from '../../core';
import { cord, strap } from './geom';
import { CLOTH, col, TRIM } from './palette';
import { wear, type WearOptions, type WearSpec } from './wear';

/**
 * Neckwear. 'neck' attach: origin at the base of the neck on the TORSO bone (torso local (0, 0.43, 0)),
 * so it does not turn with the head. Neck stub x +-0.07 up to y +0.045, then the head. The mannequin's shirt
 * collar is x +-0.095, z +-0.09, y -0.016..0.02. The shoulder box top is y -0.01; its front is z -0.135
 * down to y -0.19, below that the shirt front is z -0.125.
 */

type NeckSpec = Omit<WearSpec, 'category' | 'attach' | 'slot'> & { slot?: WearSpec['slot'] };
const neck = (s: NeckSpec): KitEntry<WearOptions> => wear({ slot: 'neck', ...s, attach: 'neck', category: 'wardrobe/torso' });

/** A collar band round the neck. */
const collarBand = (pb: Parameters<WearSpec['draw']>[0], color: number, h = 0.045, y = 0.012) => pb.box([0.215, h, 0.205], [0, y, 0], color);

export const neckwear: KitEntry<WearOptions>[] = [
  neck({
    id: 'wear_neckerchief', name: 'Neckerchief', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      collarBand(pb, c);
      pb.box([0.13, 0.13, 0.012], [0, -0.065, -0.143], c, { rot: [0, 0, Math.PI / 4] });
      pb.box([0.055, 0.04, 0.03], [0, -0.005, -0.115], shade(c, -0.12));
      for (const s of [-1, 1]) pb.box([0.03, 0.05, 0.012], [s * 0.025, -0.04, -0.13], c, { rot: [0, 0, s * 0.4] });
    },
  }),
  neck({
    id: 'wear_bandana_down', name: 'Bandana mask (pulled down)', tags: ['outlaw'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      const dot = col(o.accent, CLOTH.linen);
      collarBand(pb, c, 0.04, 0.008);
      pb.box([0.22, 0.05, 0.03], [0, -0.025, -0.12], c, { rot: [0.3, 0, 0] });
      pb.box([0.17, 0.17, 0.012], [0, -0.1, -0.145], c, { rot: [0, 0, Math.PI / 4] });
      for (const [x, y] of [[-0.05, -0.06], [0.04, -0.1], [-0.01, -0.15], [0.06, -0.05]] as const) pb.box([0.018, 0.018, 0.004], [x, y, -0.152], dot, { rot: [0, 0, Math.PI / 4] });
      return { pairs_with: 'wear_face_bandana_up' };
    },
  }),
  neck({
    id: 'wear_bow_tie', name: 'Bow tie',
    draw(pb, o) {
      const c = col(o.color, CLOTH.wine);
      collarBand(pb, col(o.accent, CLOTH.linen), 0.04);
      for (const s of [-1, 1]) {
        pb.box([0.075, 0.065, 0.024], [s * 0.045, -0.03, -0.13], c, { rot: [0, s * -0.15, s * 0.1] });
        pb.box([0.04, 0.04, 0.012], [s * 0.05, -0.005, -0.105], col(o.accent, CLOTH.linen), { rot: [0.4, 0, s * -0.6] });
      }
      pb.box([0.03, 0.04, 0.03], [0, -0.03, -0.135], shade(c, -0.15));
    },
  }),
  neck({
    id: 'wear_white_tie', name: 'White tie and wing collar', tags: ['formal'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.linen);
      collarBand(pb, c, 0.07, 0.022);
      for (const s of [-1, 1]) {
        pb.box([0.045, 0.035, 0.012], [s * 0.032, 0.0, -0.11], c, { rot: [0.5, 0, s * -0.6] });
        pb.box([0.07, 0.055, 0.022], [s * 0.042, -0.03, -0.13], c, { rot: [0, s * -0.15, s * 0.1] });
      }
      pb.box([0.026, 0.035, 0.028], [0, -0.03, -0.134], shade(c, -0.08));
      return { formal: true };
    },
  }),
  neck({
    id: 'wear_cravat', name: 'Cravat',
    draw(pb, o) {
      const c = col(o.color, CLOTH.plum);
      collarBand(pb, col(o.accent, CLOTH.linen), 0.05, 0.015);
      pb.box([0.11, 0.06, 0.045], [0, -0.01, -0.115], c);
      pb.box([0.1, 0.12, 0.035], [0, -0.085, -0.14], shade(c, 0.06), { rot: [0.1, 0, 0] });
      pb.box([0.07, 0.06, 0.02], [0, -0.165, -0.142], c, { rot: [0.05, 0, Math.PI / 4] });
      pb.box([0.018, 0.018, 0.012], [0, -0.07, -0.162], PAL.gold);
    },
  }),
  neck({
    id: 'wear_bolo_tie', name: 'Bolo tie', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.ink);
      collarBand(pb, col(o.accent, CLOTH.shirtCream), 0.035, 0.005);
      for (const s of [-1, 1]) {
        cord(pb, [[s * 0.08, 0.005, -0.08], [s * 0.012, -0.05, -0.14], [s * 0.012, -0.12, -0.14]], 0.008, 0.008, c);
        cord(pb, [[s * 0.012, -0.12, -0.14], [s * 0.02, -0.26, -0.139]], 0.007, 0.007, c);
        pb.box([0.012, 0.03, 0.012], [s * 0.02, -0.28, -0.141], PAL.nickel);
      }
      pb.prism(0.035, 0.012, 8, [0, -0.085, -0.15], PAL.nickel, { rot: [Math.PI / 2, 0, 0] });
      pb.prism(0.024, 0.012, 8, [0, -0.085, -0.156], col(o.trim, TRIM.turquoise), { rot: [Math.PI / 2, 0, 0] });
    },
  }),
  neck({
    id: 'wear_string_tie', name: 'String tie', tags: ['western', 'town'],
    draw(pb, o) {
      const c = col(o.color, PAL.ink);
      collarBand(pb, col(o.accent, CLOTH.linen), 0.04);
      for (const s of [-1, 1]) {
        pb.box([0.06, 0.026, 0.014], [s * 0.035, -0.025, -0.13], c, { rot: [0, 0, s * 0.25] });
        strap(pb, [s * 0.006, -0.03, -0.132], [s * 0.035, -0.22, -0.142], 0.02, 0.006, c);
      }
      pb.box([0.024, 0.024, 0.018], [0, -0.025, -0.133], c);
    },
  }),
  neck({
    id: 'wear_scarf', name: 'Wool scarf', tags: ['cold'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.bottle);
      const st = col(o.accent, CLOTH.mustard);
      pb.box([0.24, 0.07, 0.23], [0, 0.015, 0.0], c);
      pb.box([0.245, 0.015, 0.235], [0, 0.015, 0.0], st);
      pb.box([0.09, 0.3, 0.025], [0.07, -0.16, -0.15], c, { rot: [0.05, 0, 0.08] });
      pb.box([0.092, 0.015, 0.03], [0.083, -0.27, -0.155], st, { rot: [0.05, 0, 0.08] });
      pb.box([0.09, 0.26, 0.025], [-0.07, -0.13, 0.15], c, { rot: [-0.05, 0, -0.1] });
      pb.box([0.092, 0.015, 0.03], [-0.082, -0.22, 0.155], st, { rot: [-0.05, 0, -0.1] });
    },
  }),
  neck({
    id: 'wear_clerical_collar', name: 'Clerical collar', tags: ['clergy'],
    draw(pb, o) {
      pb.box([0.215, 0.05, 0.205], [0, 0.014, 0], col(o.color, CLOTH.blackWool));
      pb.box([0.035, 0.03, 0.008], [0, 0.016, -0.105], col(o.accent, CLOTH.linen));
    },
  }),
];
