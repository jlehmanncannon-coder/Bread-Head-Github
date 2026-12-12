import { drawText, PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Vec3 } from '../../core';
import { cord, loft, plate, ringZ, rr, strap, type P2 } from './geom';
import { CLOTH, col, TRIM } from './palette';
import { LAYER_Z } from './rig';
import { wear, type Layer, type WearOptions, type WearSpec } from './wear';

/**
 * Accents worn over the torso layers (badges, chains, belts across the body), and the arm pieces
 * (cuffs, gauntlets, sleeve garters). All stackable. Option `layer` ('shirt' | 'vest' | 'coat') says which
 * surface the accent sits on; the default is given per piece.
 * 'chest' attach: origin at the torso front centre (torso local (0, 0.21, -0.125)); x, y as on the torso,
 * z relative to the shirt front. 'torso' attach: torso box centre.
 */

type A = Omit<WearSpec, 'category'>;
const accent = (s: A): KitEntry<WearOptions> => wear({ stackable: true, ...s, category: 'wardrobe/torso' });

/** Surface z of a layer, relative to the torso centre (torso attach). */
const surf = (o: WearOptions, def: Layer) => LAYER_Z[(o.layer ?? def) as Layer] ?? LAYER_Z[def];
/** Same, relative to the chest attach (shirt front at z -0.125). */
const chestZ = (o: WearOptions, def: Layer) => surf(o, def) + 0.125;

/** Star with n points as a single plate (convex pieces: a centre polygon plus a triangle per point). */
function star(pb: PartBuilder, c: Vec3, n: number, rOut: number, rIn: number, d: number, color: number, balls?: number): void {
  const inner: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    inner.push([Math.sin(a + Math.PI / n) * rIn, Math.cos(a + Math.PI / n) * rIn]);
  }
  plate(pb, inner, c, d, color);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const tip: P2 = [Math.sin(a) * rOut, Math.cos(a) * rOut];
    const l = inner[(i + n - 1) % n]!, r = inner[i]!;
    plate(pb, [tip, r, l], c, d * 0.9, color);
    if (balls !== undefined) pb.box([d * 1.8, d * 1.8, d * 1.4], [c[0] + tip[0] * 1.05, c[1] + tip[1] * 1.05, c[2] - d * 0.1], balls);
  }
}

/** A belt worn across the body from (x0, y0) front to (x1, y1) front, over the shoulder and down the back. */
function sash(pb: PartBuilder, z: number, from: [number, number], to: [number, number], w: number, t: number, color: number): void {
  strap(pb, [from[0], from[1], z], [to[0], to[1], z], w, t, color, [0, 0, -1], w * 0.5);
  strap(pb, [from[0], from[1], -z], [to[0], to[1], -z], w, t, color, [0, 0, 1], w * 0.5);
  pb.box([w, t, -2 * z], [from[0], from[1] + 0.004, 0], color);
}

export const accents: KitEntry<WearOptions>[] = [
  accent({
    id: 'wear_suspenders', name: 'Suspenders', attach: 'torso', slot: 'torso', layer: 'shirt',
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      const met = col(o.accent, PAL.brass);
      for (const s of [-1, 1]) {
        pb.box([0.03, 0.25, 0.006], [s * 0.1, -0.1, -0.1285], c);
        pb.box([0.03, 0.19, 0.006], [s * 0.1, 0.122, -0.1385], c);
        pb.box([0.03, 0.006, 0.28], [s * 0.1, 0.2135, 0], c);
        pb.box([0.026, 0.026, 0.006], [s * 0.1, -0.2, -0.133], met);
        strap(pb, [s * 0.1, 0.21, 0.1385], [-s * 0.08, -0.2, 0.1295], 0.03, 0.006, c, [0, 0, 1]);
      }
      return { worn_under: 'vest, coat' };
    },
  }),
  accent({
    id: 'wear_bandolier', name: 'Bandolier', attach: 'torso', slot: 'torso', defaults: { layer: 'vest' },
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      const ammo = col(o.accent, PAL.brass);
      const z = surf(o, 'vest') - 0.008;
      sash(pb, z, [-0.17, 0.21], [0.18, -0.22], 0.055, 0.014, c);
      for (let i = 0; i < 7; i++) {
        const t = 0.1 + i * 0.12;
        const x = -0.17 + 0.35 * t, y = 0.21 - 0.43 * t;
        pb.box([0.018, 0.05, 0.018], [x, y, z - 0.014], ammo, { rot: [0, 0, 0.68] });
      }
      return { capacity_rounds: 7, decorative_rounds: true };
    },
  }),
  accent({
    id: 'wear_bandoliers_crossed', name: 'Crossed bandoliers', attach: 'torso', slot: 'torso', defaults: { layer: 'vest' },
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      const ammo = col(o.accent, PAL.brass);
      const z = surf(o, 'vest') - 0.008;
      for (const s of [-1, 1]) {
        sash(pb, z - (s > 0 ? 0.004 : 0), [s * -0.17, 0.21], [s * 0.18, -0.22], 0.05, 0.012, c);
        for (let i = 0; i < 5; i++) {
          const t = 0.08 + i * 0.1 + (s > 0 ? 0.5 : 0);
          const x = s * (-0.17 + 0.35 * t), y = 0.21 - 0.43 * t;
          pb.box([0.016, 0.045, 0.016], [x, y, z - 0.016], ammo, { rot: [0, 0, s * 0.68] });
        }
      }
    },
  }),
  accent({
    id: 'wear_shoulder_holster', name: 'Shoulder holster', attach: 'torso', slot: 'torso', defaults: { layer: 'shirt' },
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      const z = surf(o, 'shirt') - 0.006;
      for (const s of [-1, 1]) {
        strap(pb, [s * 0.15, 0.21, z], [s * 0.21, 0.0, z], 0.035, 0.008, c);
        pb.box([0.035, 0.008, 0.28], [s * 0.15, 0.214, 0], c);
        strap(pb, [s * 0.15, 0.21, -z], [-s * 0.02, 0.05, -z], 0.035, 0.008, c, [0, 0, 1]);
      }
      // the holster hangs under the left arm, butt forward for a cross draw
      pb.box([0.06, 0.2, 0.1], [-0.215, -0.04, -0.06], shade(c, -0.15), { rot: [0.5, 0, 0] });
      pb.box([0.065, 0.04, 0.06], [-0.215, 0.04, -0.12], c, { rot: [0.5, 0, 0] });
      return { holster_socket: { position_m: [-0.215, -0.02, -0.08], note: 'torso attach space; muzzle down and back' } };
    },
  }),
  accent({
    id: 'wear_badge_sheriff', name: "Sheriff's star", attach: 'chest', slot: 'torso', defaults: { layer: 'vest' }, tags: ['law'],
    draw(pb, o) {
      const c = col(o.color, PAL.gold);
      const z = chestZ(o, 'vest') - 0.005;
      star(pb, [-0.11, 0.07, z], 6, 0.05, 0.026, 0.008, c, shade(c, 0.15));
      pb.prism(0.016, 0.004, 6, [-0.11, 0.07, z - 0.005], shade(c, -0.25), { rot: [Math.PI / 2, 0, 0] });
      return { law: 'sheriff' };
    },
  }),
  accent({
    id: 'wear_badge_deputy', name: 'Deputy badge', attach: 'chest', slot: 'torso', defaults: { layer: 'vest' }, tags: ['law'],
    draw(pb, o) {
      const c = col(o.color, PAL.nickel);
      const z = chestZ(o, 'vest') - 0.005;
      ringZ(pb, [-0.11, 0.07, z], 0.045, 0.009, 0.008, c, { n: 10 });
      star(pb, [-0.11, 0.07, z], 5, 0.038, 0.016, 0.006, c);
      return { law: 'deputy' };
    },
  }),
  accent({
    id: 'wear_badge_plunkett', name: 'Plunkett agency badge', attach: 'chest', slot: 'torso', defaults: { layer: 'coat' }, tags: ['plunkett'],
    draw(pb, o) {
      const c = col(o.color, TRIM.brassBright);
      const z = chestZ(o, 'coat') - 0.005;
      const shield: P2[] = [[-0.035, 0.045], [0.035, 0.045], [0.035, -0.005], [0.0, -0.045], [-0.035, -0.005]];
      plate(pb, shield, [-0.11, 0.07, z], 0.008, c);
      drawText(pb, 'P', { height: 0.036, center: [-0.11, 0.075, z - 0.0045], color: CLOTH.navyWool });
      drawText(pb, 'NDA', { height: 0.009, center: [-0.11, 0.037, z - 0.0045], color: CLOTH.navyWool, maxWidth: 0.04 });
      return { agency: 'Plunkett National Detective Agency', motto: 'We Never Nap.' };
    },
  }),
  accent({
    id: 'wear_watch_chain', name: 'Pocket-watch chain', attach: 'chest', slot: 'torso', defaults: { layer: 'vest' },
    draw(pb, o) {
      const c = col(o.color, PAL.gold);
      const z = chestZ(o, 'vest') - 0.004;
      cord(pb, [[0.015, -0.1, z], [0.06, -0.135, z], [0.11, -0.12, z]], 0.007, 0.007, c);
      pb.box([0.016, 0.03, 0.008], [0.06, -0.15, z - 0.002], c);
      pb.box([0.07, 0.01, 0.004], [0.12, -0.12, z + 0.001], shade(col(o.accent, CLOTH.charcoal), -0.3));
      return { cover_hazard: true, cover_note: 'Solid gold and engraved C.P.H. A fob that costs more than the gang.' };
    },
  }),
  accent({
    id: 'wear_boutonniere', name: 'Boutonniere', attach: 'chest', slot: 'torso', defaults: { layer: 'coat' },
    draw(pb, o) {
      const c = col(o.color, TRIM.flowerRed);
      const z = chestZ(o, 'coat') - 0.012;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        pb.box([0.024, 0.024, 0.014], [-0.095 + Math.sin(a) * 0.014, 0.165 + Math.cos(a) * 0.014, z], c, { rot: [0, 0, a] });
      }
      pb.box([0.014, 0.014, 0.014], [-0.095, 0.165, z - 0.008], col(o.accent, TRIM.flowerYellow));
      pb.box([0.035, 0.014, 0.006], [-0.08, 0.14, z + 0.004], TRIM.leafGreen, { rot: [0, 0, -0.7] });
    },
  }),
  accent({
    id: 'wear_medals', name: 'Medal row', attach: 'chest', slot: 'torso', defaults: { layer: 'coat' }, tags: ['military', 'comic'],
    draw(pb, o) {
      const z = chestZ(o, 'coat') - 0.004;
      const ribbons = [CLOTH.crimson, CLOTH.navyWool, CLOTH.mustard, CLOTH.bottle];
      ribbons.forEach((r, i) => {
        const x = -0.18 + i * 0.035;
        pb.box([0.03, 0.04, 0.006], [x, 0.1, z], r);
        pb.quad([x + 0.004, 0.08, z - 0.0035], [x - 0.004, 0.08, z - 0.0035], [x - 0.004, 0.12, z - 0.0035], [x + 0.004, 0.12, z - 0.0035], PAL.paintWhite);
        if (i === 1) star(pb, [x, 0.06, z - 0.002], 5, 0.02, 0.009, 0.006, PAL.gold);
        else pb.prism(0.015, 0.006, 5, [x, 0.062, z - 0.002], i === 2 ? PAL.nickel : PAL.copper, { rot: [Math.PI / 2, 0, 0] });
      });
      return { note: 'Awarded for something. Possibly.' };
    },
  }),
  accent({
    id: 'wear_sash', name: 'Sash', attach: 'torso', slot: 'torso', defaults: { layer: 'coat' }, tags: ['formal'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      const z = surf(o, 'coat') - 0.006;
      sash(pb, z, [0.17, 0.21], [-0.2, -0.2], 0.08, 0.01, c);
      pb.box([0.07, 0.07, 0.03], [-0.2, -0.2, z - 0.01], shade(c, -0.15), { rot: [0, 0, Math.PI / 4] });
      for (const s of [-1, 1]) pb.box([0.04, 0.12, 0.008], [-0.2 + s * 0.025, -0.28, z - 0.012], c, { rot: [0, 0, s * 0.25] });
    },
  }),
  // ---- arms
  accent({
    id: 'wear_cuffs', name: 'Shirt cuffs with links', attach: 'forearm', sided: true, slot: 'hands',
    draw(pb, o) {
      const c = col(o.color, CLOTH.linen);
      pb.box([0.145, 0.06, 0.155], [0, -0.215, 0], c);
      pb.box([0.016, 0.016, 0.012], [0.077, -0.215, -0.03], col(o.accent, PAL.gold));
    },
  }),
  accent({
    id: 'wear_cuffs_leather', name: 'Leather wrist cuffs', attach: 'forearm', sided: true, slot: 'hands', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      pb.box([0.15, 0.09, 0.16], [0, -0.195, 0], c);
      for (const y of [-0.17, -0.22]) pb.box([0.02, 0.016, 0.012], [0.078, y, 0], col(o.accent, PAL.nickel));
    },
  }),
  wear({
    id: 'wear_gloves_gauntlet', name: 'Gauntlet gloves', category: 'wardrobe/torso', attach: 'hand', sided: true, slot: 'hands', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.buckskin);
      pb.box([0.122, 0.13, 0.132], [0, -0.062, 0], c);
      pb.box([0.045, 0.068, 0.05], [0, -0.03, -0.072], c);
      loft(pb, rr(0.14, 0.15, 0.03), rr(0.19, 0.2, 0.04), -0.005, 0.11, shade(c, -0.08), { capBottom: false });
      for (const y of [0.02, 0.06, 0.1]) pb.box([0.004, 0.01, 0.12], [0.088 + y * 0.22, y, 0], shade(c, -0.3), { rot: [0, 0, 0.22] });
      return { note: 'Gauntlet flares up over the cuff; authored in wrist space, so it bends with the hand.' };
    },
  }),
  accent({
    id: 'wear_sleeve_garter', name: 'Sleeve garter', attach: 'shoulder', sided: true, slot: 'hands',
    draw(pb, o) {
      const c = col(o.color, CLOTH.crimson);
      pb.box([0.15, 0.042, 0.155], [0, -0.13, 0], c);
      pb.box([0.012, 0.02, 0.02], [0.076, -0.13, 0], col(o.accent, PAL.nickel));
    },
  }),
];
