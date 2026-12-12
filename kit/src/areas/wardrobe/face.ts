import { PAL, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { cord, ringZ, strap } from './geom';
import { CLOTH, col, HAIR, mix, SKIN, TRIM } from './palette';
import { wear, type WearOptions, type WearSpec } from './wear';

/**
 * Face and head extras.
 * 'face' attach: origin at the centre of the face plane, -Z out of the face. Eyes are 6 x 8.5 cm boxes at
 * (+-0.08, +0.022), their glints stand 2.2 cm proud. Brows at (+-0.08, +0.083). Nose out to z -0.046.
 * Mouth y -0.108. Chin y -0.18. Ears from z +0.10 back.
 * 'head' attach: origin at the head centre; the face plane is z -0.1656.
 * Decals (scars, freckles, bruises, stubble) are 4 mm boxes sitting 2 to 6 mm proud: no z-fighting.
 */

const skinOf = (o: WearOptions) => col(o.skin as string | number | undefined, SKIN.skinPeach);
const F = -0.1656; // face plane z in head space

type FaceSpec = Omit<WearSpec, 'category'>;
const face = (s: FaceSpec): KitEntry<WearOptions> => wear({ ...s, category: 'wardrobe/face' });

/** Eyebrows: replace the mannequin's default brows (dress() drops them when meta.replaces includes 'brows'). */
function brows(id: string, name: string, shape: (s: number) => { dy: number; rz: number; w?: number; h?: number; dx?: number }[]): KitEntry<WearOptions> {
  return face({
    id, name, attach: 'face', slot: 'face', stackable: true, tags: ['brows'],
    draw(pb, o) {
      const c = col(o.color, HAIR.hairChestnut);
      for (const s of [-1, 1]) for (const p of shape(s)) {
        pb.box([p.w ?? 0.09, p.h ?? 0.026, 0.02], [s * (0.08 + (p.dx ?? 0)), 0.083 + p.dy, -0.008], c, { rot: [0, 0, p.rz] });
      }
      return { replaces: ['brows'], palette: 'HAIR' };
    },
  });
}

export const faceExtras: KitEntry<WearOptions>[] = [
  face({
    id: 'wear_face_bandana_up', name: 'Bandana mask (up)', attach: 'head', slot: 'face', hides: ['face_hair'], tags: ['outlaw'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      const dot = col(o.accent, CLOTH.linen);
      // band around the head over the bridge of the nose, outside the ears
      pb.box([0.43, 0.05, 0.012], [0, -0.01, 0.19], c);
      for (const s of [-1, 1]) pb.box([0.012, 0.05, 0.4], [s * 0.214, -0.01, -0.01], c);
      pb.box([0.43, 0.2, 0.012], [0, -0.125, F - 0.06], c, { rot: [0.08, 0, 0] });
      pb.box([0.17, 0.17, 0.012], [0, -0.235, F - 0.07], c, { rot: [0.08, 0, Math.PI / 4] });
      for (const [x, y] of [[-0.12, -0.07], [0.1, -0.14], [-0.05, -0.19], [0.13, -0.05], [0.0, -0.1], [-0.13, -0.17]] as const) {
        pb.box([0.02, 0.02, 0.004], [x, y, F - 0.0665 + (y + 0.125) * 0.08], dot, { rot: [0.08, 0, Math.PI / 4] });
      }
      pb.box([0.06, 0.05, 0.04], [0, -0.01, 0.205], shade(c, -0.15));
      pb.box([0.04, 0.09, 0.012], [0.02, -0.07, 0.205], c, { rot: [0, 0, 0.3] });
      return { conceals_identity: true };
    },
  }),
  face({
    id: 'wear_face_eyepatch', name: 'Eyepatch', attach: 'head', slot: 'face',
    draw(pb, o) {
      const c = col(o.color, PAL.ink);
      pb.box([0.085, 0.095, 0.012], [0.08, 0.025, F - 0.029], c);
      const pts: Vec3[] = [[0.12, 0.045, F - 0.028], [0.19, 0.06, -0.12], [0.19, 0.08, 0.12], [0.0, 0.11, 0.177], [-0.19, 0.135, 0.1], [-0.19, 0.15, -0.12], [-0.1, 0.14, F - 0.008], [0.05, 0.065, F - 0.028]];
      cord(pb, pts, 0.016, 0.008, c, [0, 1, 0]);
    },
  }),
  face({
    id: 'wear_face_monocle', name: 'Monocle (a Cover hazard)', attach: 'face', slot: 'face', tags: ['formal', 'cover'],
    draw(pb, o) {
      const c = col(o.color, PAL.gold);
      ringZ(pb, [0.08, 0.022, -0.032], 0.058, 0.011, 0.008, c, { n: 10 });
      cord(pb, [[0.135, 0.005, -0.03], [0.17, -0.1, -0.03], [0.17, -0.22, 0.0], [0.15, -0.3, 0.0]], 0.006, 0.006, c);
      return { cover_hazard: true, cover_note: 'Cash keeps reaching for it. Wearing it in front of the gang costs Cover.' };
    },
  }),
  face({
    id: 'wear_face_spectacles', name: 'Spectacles', attach: 'face', slot: 'face',
    draw(pb, o) {
      const c = col(o.color, PAL.iron);
      for (const s of [-1, 1]) {
        ringZ(pb, [s * 0.08, 0.022, -0.032], 0.052, 0.009, 0.008, c, { n: 6, yScale: 0.85 });
        cord(pb, [[s * 0.128, 0.03, -0.032], [s * 0.197, 0.03, -0.01], [s * 0.197, 0.025, 0.11]], 0.008, 0.008, c, [s, 0, 0]);
      }
      pb.box([0.07, 0.008, 0.008], [0, 0.03, -0.032], c);
    },
  }),
  face({
    id: 'wear_face_pince_nez', name: 'Pince-nez', attach: 'face', slot: 'face', tags: ['formal'],
    draw(pb, o) {
      const c = col(o.color, PAL.gold);
      for (const s of [-1, 1]) ringZ(pb, [s * 0.072, 0.012, -0.052], 0.042, 0.008, 0.006, c, { n: 8, yScale: 0.8 });
      pb.box([0.06, 0.01, 0.01], [0, 0.02, -0.05], c, { rot: [0, 0, 0] });
      cord(pb, [[-0.11, 0.005, -0.05], [-0.13, -0.12, -0.04], [-0.12, -0.25, -0.0], [-0.1, -0.33, 0.0]], 0.005, 0.005, PAL.ink);
    },
  }),
  face({
    id: 'wear_face_goggles', name: 'Goggles', attach: 'head', slot: 'face', tags: ['rail', 'work'],
    variants: [{ id: 'up', name: 'Pushed up', options: { up: true } }],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      const y = o.up ? 0.12 : 0.022;
      pb.box([0.43, 0.04, 0.012], [0, y, 0.188], c);
      for (const s of [-1, 1]) pb.box([0.012, 0.04, 0.36], [s * 0.208, y, 0.0], c);
      pb.box([0.43, 0.04, 0.012], [0, y, F - 0.004], c);
      for (const s of [-1, 1]) {
        pb.prism(0.058, 0.045, 8, [s * 0.085, y, F - 0.024], PAL.brass, { rot: [Math.PI / 2, 0, 0] });
        pb.prism(0.046, 0.01, 8, [s * 0.085, y, F - 0.048], col(o.accent, TRIM.lensGlass), { rot: [Math.PI / 2, 0, 0] });
      }
      return { pushed_up: !!o.up };
    },
  }),
  face({
    id: 'wear_face_pipe', name: 'Pipe', attach: 'face', slot: 'face', stackable: true, tags: ['smoke'],
    draw(pb, o) {
      const c = col(o.color, PAL.woodDark);
      strap(pb, [0.04, -0.108, 0.0], [0.09, -0.135, -0.1], 0.016, 0.014, PAL.ink, [0, 1, 0]);
      pb.prism(0.028, 0.06, 6, [0.095, -0.115, -0.115], c, { capColor: PAL.coal });
      pb.box([0.03, 0.006, 0.03], [0.095, -0.084, -0.115], TRIM.ember);
    },
  }),
  face({
    id: 'wear_face_cigar', name: 'Cigar', attach: 'face', slot: 'face', stackable: true, tags: ['smoke'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      strap(pb, [0.035, -0.106, 0.0], [0.085, -0.13, -0.12], 0.024, 0.024, c, [0, 1, 0]);
      strap(pb, [0.085, -0.13, -0.12], [0.091, -0.133, -0.135], 0.024, 0.024, 0x8f8a84, [0, 1, 0]);
      pb.box([0.026, 0.026, 0.006], [0.0925, -0.134, -0.14], TRIM.ember, { rot: [0.2, -0.3, 0] });
      pb.box([0.026, 0.008, 0.026], [0.06, -0.118, -0.06], CLOTH.crimson, { rot: [0.2, -0.3, 0] });
    },
  }),
  face({
    id: 'wear_face_toothpick', name: 'Toothpick', attach: 'face', slot: 'face', stackable: true,
    draw(pb, o) {
      strap(pb, [0.03, -0.108, 0.0], [0.09, -0.09, -0.07], 0.006, 0.006, col(o.color, PAL.woodPale), [0, 1, 0]);
    },
  }),
  face({
    id: 'wear_face_scar_cheek', name: 'Cheek scar (decal)', attach: 'face', slot: 'face', stackable: true, tags: ['decal'],
    draw(pb, o) {
      const c = mix(skinOf(o), TRIM.scar, 0.85);
      pb.box([0.012, 0.1, 0.004], [-0.12, -0.05, -0.0025], c, { rot: [0, 0, 0.5] });
      for (const t of [-0.03, 0, 0.03]) pb.box([0.03, 0.007, 0.004], [-0.12 + t * 0.5, -0.05 + t, -0.004], c, { rot: [0, 0, 0.5] });
      return { decal: true, uses_skin: true };
    },
  }),
  face({
    id: 'wear_face_scar_eye', name: 'Scar through the brow (decal)', attach: 'face', slot: 'face', stackable: true, tags: ['decal'],
    draw(pb, o) {
      const c = mix(skinOf(o), TRIM.scar, 0.85);
      pb.box([0.013, 0.2, 0.004], [0.095, 0.03, -0.0025], c, { rot: [0, 0, -0.18] });
      pb.box([0.014, 0.03, 0.03], [0.087, 0.083, -0.01], c, { rot: [0, 0, -0.18] });
      return { decal: true, uses_skin: true };
    },
  }),
  face({
    id: 'wear_face_freckles', name: 'Freckles (decal)', attach: 'face', slot: 'face', stackable: true, tags: ['decal'],
    draw(pb, o, rng) {
      const c = mix(skinOf(o), TRIM.freckle, 0.7);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = s * rng.range(0.05, 0.15), y = rng.range(-0.07, -0.02);
        pb.quad([x + 0.008, y - 0.008, -0.003], [x - 0.008, y - 0.008, -0.003], [x - 0.008, y + 0.008, -0.003], [x + 0.008, y + 0.008, -0.003], c);
      }
      for (let i = 0; i < 3; i++) {
        const x = -0.02 + i * 0.02;
        pb.quad([x + 0.005, -0.006, -0.0475], [x - 0.005, -0.006, -0.0475], [x - 0.005, 0.004, -0.0475], [x + 0.005, 0.004, -0.0475], c);
      }
      return { decal: true, uses_skin: true };
    },
  }),
  face({
    id: 'wear_face_rouge', name: 'Rouged cheeks (decal)', attach: 'face', slot: 'face', stackable: true, tags: ['decal', 'saloon'],
    draw(pb, o) {
      const c = mix(skinOf(o), CLOTH.rose, 0.6);
      for (const s of [-1, 1]) pb.box([0.07, 0.04, 0.004], [s * 0.11, -0.05, -0.0025], c);
      pb.box([0.06, 0.016, 0.006], [0, -0.108, -0.005], col(o.accent, CLOTH.crimson));
      return { decal: true, uses_skin: true };
    },
  }),
  face({
    id: 'wear_face_black_eye', name: 'Black eye (decal)', attach: 'face', slot: 'face', stackable: true, tags: ['decal', 'comic'],
    draw(pb, o) {
      const skin = skinOf(o);
      pb.box([0.1, 0.115, 0.004], [-0.08, 0.018, -0.0045], mix(skin, TRIM.bruise, 0.6));
      pb.box([0.125, 0.135, 0.004], [-0.08, 0.016, -0.0025], mix(skin, TRIM.bruise, 0.3));
      return { decal: true, uses_skin: true };
    },
  }),
  brows('wear_brows_angry', 'Eyebrows: angry', (s) => [{ dy: -0.004, rz: s * 0.35 }]),
  brows('wear_brows_worried', 'Eyebrows: worried', (s) => [{ dy: 0.006, rz: -s * 0.35 }]),
  brows('wear_brows_surprised', 'Eyebrows: surprised', (s) => [{ dy: 0.03, rz: -s * 0.12, dx: -0.01 }, { dy: 0.024, rz: s * 0.25, w: 0.04, dx: 0.035 }]),
  brows('wear_brows_skeptical', 'Eyebrows: skeptical', (s) => (s > 0 ? [{ dy: 0.03, rz: -0.25 }] : [{ dy: -0.006, rz: 0.05 }])),
  brows('wear_brows_bushy', 'Eyebrows: bushy', (s) => [{ dy: 0.004, rz: s * 0.08, w: 0.11, h: 0.042 }]),
  brows('wear_brows_unibrow', 'Eyebrows: unibrow', () => [{ dy: 0.0, rz: 0, w: 0.1, h: 0.03, dx: -0.02 }, { dy: -0.004, rz: 0, w: 0.04, h: 0.02, dx: -0.08 }]),
  brows('wear_brows_villain', 'Eyebrows: arched villain', (s) => [{ dy: 0.012, rz: s * 0.5, w: 0.06, dx: -0.02 }, { dy: 0.014, rz: -s * 0.45, w: 0.05, dx: 0.03 }]),
];
