import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Vec3 } from '../../core';
import { cord, loft, ngon, plate, rr, slab, strap } from './geom';
import { CLOTH, col, TRIM } from './palette';
import { LAYER_Z } from './rig';
import { wear, type WearOptions, type WearSpec } from './wear';

/**
 * Belts, holsters, bags (hips attach), boots, spurs, spats (shin and foot attach), things slung on the back.
 * 'hips' attach: hips bone origin (0.90 m). Hips box x +-0.22, y +-0.085, z +-0.13; thighs out to x +-0.195.
 *   The game rig's sockets.hip_r is at (0.25, -0.04, 0.02): our right holster mouth is built around it.
 * 'shin_*': knee joint; boot shaft 0.17 x 0.222 x 0.185 from y -0.148 down to -0.37.
 * 'foot_*': ankle joint; foot box 0.16 x 0.085 x 0.30 centred (0, -0.045, -0.055); heel at z +0.08, y -0.075.
 * 'back': torso back centre (torso local (0, 0.21, 0.125)); +Z away from the body. Coat back surface at z +0.038.
 */

type S = Omit<WearSpec, 'category'>;
const gear = (s: S): KitEntry<WearOptions> => wear({ ...s, category: 'wardrobe/gear' });

/** The belt ring around the hips, optionally slung lower on the right. Returns the front-centre point. */
function beltRing(pb: PartBuilder, color: number, h = 0.06, y = 0.05, sling = 0): Vec3 {
  pb.push([0, y, 0], [0, 0, -sling]);
  slab(pb, rr(0.48, 0.3, 0.05), 0, h, color);
  pb.pop();
  return [0, y, -0.15];
}

function cartridges(pb: PartBuilder, n: number, y: number, from: number, to: number, color: number, sling = 0): void {
  // loops along the back and sides of the belt (angles measured from +Z toward +X)
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / Math.max(1, n - 1);
    const x = Math.sin(a) * 0.255, z = Math.cos(a) * 0.17;
    const yy = y - x * Math.tan(sling);
    pb.box([0.018, 0.045, 0.018], [x, yy, z], color, { rot: [0, a, 0] });
  }
}

/** A holster hanging at hip_r (mirrored with sx = -1). Mouth at y -0.04. */
function holster(pb: PartBuilder, color: number, sx = 1, at: Vec3 = [0.25, -0.04, 0.02], yaw = 0): void {
  pb.push([at[0] * sx, at[1], at[2]], [0, yaw, 0]);
  pb.box([0.075, 0.19, 0.11], [0, -0.09, 0.0], color, { rot: [0.12, 0, 0] });
  pb.box([0.07, 0.06, 0.08], [0, -0.2, 0.025], shade(color, -0.12), { rot: [0.12, 0, 0] });
  pb.box([0.08, 0.03, 0.12], [0, 0.0, 0.0], shade(color, -0.25));
  pb.box([0.012, 0.1, 0.05], [sx * -0.04, 0.03, 0.0], color); // loop over the belt
  pb.pop();
}

function buckle(pb: PartBuilder, c: Vec3, w: number, h: number, color: number): void {
  pb.box([w, h, 0.012], c, color);
  pb.box([w * 0.55, h * 0.45, 0.004], [c[0], c[1], c[2] - 0.007], shade(color, -0.3));
}

/** A rowel: a star disc in the YZ plane. */
function rowel(pb: PartBuilder, c: Vec3, r: number, color: number): void {
  // star polygon is not convex: draw as two squares rotated 45 deg
  plate(pb, [[-r * 0.7, r * 0.7], [r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]], c, 0.006, color, [0, Math.PI / 2, 0]);
  plate(pb, [[0, r], [r, 0], [0, -r], [-r, 0]], c, 0.008, color, [0, Math.PI / 2, 0]);
}

export const gearPieces: KitEntry<WearOptions>[] = [
  gear({
    id: 'wear_gunbelt_single', name: 'Gun belt, one holster', attach: 'hips', slot: 'hips', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      beltRing(pb, c, 0.065, 0.03, 0.08);
      cartridges(pb, 8, 0.03, -1.9, 0.9, col(o.accent, PAL.brass), 0.08);
      buckle(pb, [0, 0.03, -0.152], 0.07, 0.055, col(o.trim, PAL.nickel));
      holster(pb, shade(c, -0.1));
      return { holster_sockets: [{ name: 'hip_r', position_m: [0.25, -0.04, 0.02], rig_socket: 'hip_r' }] };
    },
  }),
  gear({
    id: 'wear_gunbelt_double', name: 'Gun belt, two holsters', attach: 'hips', slot: 'hips', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      beltRing(pb, c, 0.065, 0.02);
      cartridges(pb, 6, 0.02, -0.9, 0.9, col(o.accent, PAL.brass));
      buckle(pb, [0, 0.02, -0.152], 0.07, 0.055, col(o.trim, PAL.nickel));
      holster(pb, c, 1, [0.25, -0.05, 0.02]);
      holster(pb, c, -1, [0.25, -0.05, 0.02]);
      return { holster_sockets: [{ name: 'hip_r', position_m: [0.25, -0.05, 0.02], rig_socket: 'hip_r (1 cm lower)' }, { name: 'hip_l', position_m: [-0.25, -0.05, 0.02] }] };
    },
  }),
  gear({
    id: 'wear_gunbelt_crossdraw', name: 'Cross-draw rig', attach: 'hips', slot: 'hips', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      beltRing(pb, c, 0.06, 0.04);
      cartridges(pb, 7, 0.04, -1.2, 1.2, col(o.accent, PAL.brass));
      buckle(pb, [0, 0.04, -0.152], 0.06, 0.05, col(o.trim, PAL.brass));
      holster(pb, shade(c, -0.1), -1, [0.19, -0.02, -0.11], -0.7);
      return { holster_sockets: [{ name: 'cross_l', position_m: [-0.19, -0.02, -0.11], yaw_rad: -0.7, note: 'left front hip, butt forward for the right hand' }] };
    },
  }),
  gear({
    id: 'wear_cartridge_belt', name: 'Cartridge belt (loops all round)', attach: 'hips', slot: 'hips', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      beltRing(pb, c, 0.07, 0.04);
      cartridges(pb, 12, 0.04, -2.6, 2.6, col(o.accent, PAL.brass));
      buckle(pb, [0, 0.04, -0.152], 0.06, 0.06, col(o.trim, PAL.brass));
      return { capacity_rounds: 12 };
    },
  }),
  gear({
    id: 'wear_belt_plain', name: 'Belt, plain buckle', attach: 'hips', slot: 'hips',
    draw(pb, o) {
      beltRing(pb, col(o.color, PAL.leatherDark), 0.045, 0.06);
      const m = col(o.accent, PAL.iron);
      pb.box([0.05, 0.008, 0.01], [0, 0.085, -0.152], m);
      pb.box([0.05, 0.008, 0.01], [0, 0.035, -0.152], m);
      for (const s of [-1, 1]) pb.box([0.008, 0.05, 0.01], [s * 0.021, 0.06, -0.152], m);
    },
  }),
  gear({
    id: 'wear_belt_big_buckle', name: 'Belt, big buckle', attach: 'hips', slot: 'hips', tags: ['western'],
    draw(pb, o) {
      beltRing(pb, col(o.color, PAL.leather), 0.05, 0.06);
      const m = col(o.accent, PAL.nickel);
      pb.push([0, 0.06, -0.157], [Math.PI / 2, 0, 0]);
      slab(pb, ngon(8, 0.065, 0.75), 0, 0.012, m);
      pb.pop();
      pb.box([0.03, 0.03, 0.006], [0, 0.06, -0.165], col(o.trim, PAL.gold), { rot: [0, 0, Math.PI / 4] });
    },
  }),
  gear({
    id: 'wear_belt_absurd_buckle', name: 'Belt, absurd buckle', attach: 'hips', slot: 'hips', tags: ['western', 'comic'],
    draw(pb, o) {
      beltRing(pb, col(o.color, PAL.leather), 0.05, 0.06);
      const m = col(o.accent, PAL.gold);
      pb.push([0, 0.04, -0.16], [Math.PI / 2, 0, 0]);
      slab(pb, ngon(10, 0.13, 0.78), 0, 0.016, m);
      slab(pb, ngon(10, 0.11, 0.78), -0.01, 0.006, shade(m, -0.2));
      pb.pop();
      // a longhorn, rendered with total sincerity
      pb.box([0.05, 0.06, 0.012], [0, 0.03, -0.172], shade(m, 0.2));
      for (const s of [-1, 1]) {
        strap(pb, [s * 0.02, 0.055, -0.174], [s * 0.1, 0.075, -0.174], 0.018, 0.008, shade(m, 0.2));
        strap(pb, [s * 0.1, 0.075, -0.174], [s * 0.115, 0.11, -0.174], 0.012, 0.008, shade(m, 0.2));
      }
      pb.box([0.022, 0.022, 0.01], [0, 0.0, -0.178], col(o.trim, TRIM.turquoise), { rot: [0, 0, Math.PI / 4] });
      return { note: 'Visible from the next county. Reflects sunlight into the eyes of enemies (cosmetic).' };
    },
  }),
  gear({
    id: 'wear_satchel', name: 'Satchel', attach: 'torso', slot: 'hips', stackable: true,
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      const z = LAYER_Z.coat - 0.008;
      // strap from the left shoulder to the right hip; bag at the right hip
      strap(pb, [-0.16, 0.21, z], [0.21, -0.26, z], 0.035, 0.008, shade(c, -0.15), [0, 0, -1], 0.02);
      strap(pb, [-0.16, 0.21, -z], [0.21, -0.26, -z], 0.035, 0.008, shade(c, -0.15), [0, 0, 1], 0.02);
      pb.box([0.035, 0.01, 0.33], [-0.16, 0.218, 0], shade(c, -0.15));
      pb.box([0.07, 0.24, 0.26], [0.29, -0.36, 0.0], c);
      pb.box([0.078, 0.12, 0.262], [0.292, -0.29, 0.0], shade(c, -0.12));
      pb.box([0.01, 0.03, 0.03], [0.332, -0.33, 0.0], PAL.brass);
      return { note: 'Torso attach: the strap crosses the chest; the bag rides at the right hip.' };
    },
  }),
  gear({
    id: 'wear_canteen', name: 'Canteen', attach: 'hips', slot: 'hips', stackable: true,
    draw(pb, o) {
      const c = col(o.color, CLOTH.olive);
      pb.prism(0.085, 0.05, 8, [-0.27, -0.12, 0.05], c, { rot: [0, 0, Math.PI / 2] });
      pb.prism(0.07, 0.054, 8, [-0.27, -0.12, 0.05], shade(c, -0.15), { rot: [0, 0, Math.PI / 2] });
      pb.box([0.025, 0.03, 0.025], [-0.27, -0.025, 0.05], PAL.tin);
      strap(pb, [-0.24, 0.05, 0.0], [-0.27, -0.03, 0.05], 0.02, 0.006, PAL.leatherDark, [-1, 0, 0]);
    },
  }),
  gear({
    id: 'wear_coin_purse', name: 'Coin purse', attach: 'hips', slot: 'hips', stackable: true,
    draw(pb, o) {
      const c = col(o.color, CLOTH.wine);
      pb.box([0.07, 0.07, 0.04], [-0.13, -0.04, -0.16], c);
      pb.box([0.05, 0.02, 0.03], [-0.13, 0.0, -0.157], shade(c, -0.2));
      cord(pb, [[-0.13, 0.01, -0.155], [-0.12, 0.05, -0.155]], 0.008, 0.008, PAL.rope);
      return { note: 'Usually nearly empty. Occasionally contains a bank draft for an obscene sum (Cover hazard).' };
    },
  }),
  gear({
    id: 'wear_knife_sheath', name: 'Knife sheath', attach: 'hips', slot: 'hips', stackable: true,
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      pb.push([-0.22, -0.02, 0.09], [0.15, 0, 0.1]);
      pb.box([0.05, 0.2, 0.025], [0, -0.09, 0], c);
      pb.box([0.035, 0.03, 0.02], [0, -0.2, 0], shade(c, -0.2));
      pb.box([0.03, 0.1, 0.03], [0, 0.05, 0], col(o.accent, PAL.woodDark));
      pb.box([0.06, 0.015, 0.03], [0, 0.0, 0], PAL.brass);
      pb.pop();
    },
  }),
  gear({
    id: 'wear_spurs', name: 'Spurs', attach: 'foot', sided: true, slot: 'feet', stackable: true, tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.nickel);
      const st = col(o.accent, PAL.leatherDark);
      for (const s of [-1, 1]) pb.box([0.008, 0.022, 0.12], [s * 0.084, -0.05, 0.035], st);
      pb.box([0.17, 0.022, 0.008], [0, -0.05, 0.099], st);
      pb.box([0.172, 0.012, 0.012], [0, -0.035, -0.05], st);
      pb.box([0.012, 0.012, 0.06], [0, -0.05, 0.13], c);
      rowel(pb, [0, -0.05, 0.165], 0.03, c);
      return { jingles: true };
    },
  }),
  gear({
    id: 'wear_boot_tops_tall', name: 'Boot tops, tall with pull tabs', attach: 'shin', sided: true, slot: 'feet', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      pb.box([0.18, 0.19, 0.195], [0, -0.06, 0], c);
      loft(pb, rr(0.19, 0.205, 0.03), rr(0.21, 0.225, 0.04), 0.035, 0.07, shade(c, 0.1), { capBottom: false });
      for (const s of [-1, 1]) pb.box([0.006, 0.045, 0.03], [s * 0.108, 0.085, 0], shade(c, -0.2));
      pb.box([0.03, 0.12, 0.004], [0, -0.06, -0.1], col(o.accent, shade(c, 0.25)));
      return { boot_color: c, note: 'Covers the trouser leg from the boot shaft to the knee.' };
    },
  }),
  gear({
    id: 'wear_boot_tops_stovepipe', name: 'Boot tops, stovepipe', attach: 'shin', sided: true, slot: 'feet', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      const inlay = col(o.accent, CLOTH.crimson);
      pb.box([0.18, 0.24, 0.195], [0, -0.035, 0], c);
      pb.box([0.185, 0.03, 0.2], [0, 0.07, 0], shade(c, -0.2));
      plate(pb, [[0, 0.03], [0.025, 0.0], [0, -0.03], [-0.025, 0.0]], [0, -0.0, -0.1], 0.006, inlay);
      plate(pb, [[0, 0.02], [0.016, 0.0], [0, -0.02], [-0.016, 0.0]], [0, -0.0, -0.104], 0.004, col(o.trim, PAL.paintWhite));
      return { boot_color: c };
    },
  }),
  gear({
    id: 'wear_boot_tops_laceup', name: 'Boot tops, lace-up', attach: 'shin', sided: true, slot: 'feet', tags: ['work'],
    draw(pb, o) {
      const c = col(o.color, PAL.leatherDark);
      const lace = col(o.accent, PAL.rope);
      pb.box([0.18, 0.13, 0.195], [0, -0.11, 0], c);
      pb.box([0.05, 0.3, 0.004], [0, -0.22, -0.0995], shade(c, -0.2));
      for (let i = 0; i < 5; i++) {
        const y = -0.07 - i * 0.055;
        strap(pb, [-0.025, y, -0.103], [0.025, y - 0.04, -0.103], 0.008, 0.004, lace);
        strap(pb, [0.025, y, -0.104], [-0.025, y - 0.04, -0.104], 0.008, 0.004, lace);
      }
      return { boot_color: c };
    },
  }),
  gear({
    id: 'wear_spats', name: 'Spats', attach: 'foot', sided: true, slot: 'feet', tags: ['town'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.dove);
      pb.box([0.172, 0.03, 0.2], [0, 0.0, -0.06], c);
      pb.box([0.18, 0.09, 0.197], [0, 0.04, 0.0], c);
      pb.box([0.004, 0.03, 0.03], [0.0, -0.03, -0.11], shade(c, -0.25));
      for (const y of [0.0, 0.035, 0.07]) pb.box([0.006, 0.014, 0.014], [0.092, y, -0.04], col(o.accent, PAL.ink));
    },
  }),
  gear({
    id: 'wear_moccasin_tops', name: 'Moccasin tops', attach: 'foot', sided: true, slot: 'feet', tags: ['frontier'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.buckskin);
      pb.box([0.18, 0.08, 0.2], [0, 0.03, 0], c);
      pb.box([0.165, 0.015, 0.2], [0, -0.0, -0.08], c);
      const beads = [col(o.accent, TRIM.turquoise), CLOTH.crimson, PAL.paintWhite];
      for (let i = 0; i < 3; i++) pb.box([0.05, 0.016, 0.03], [0, 0.0, -0.13 + i * 0.035], beads[i]!);
      for (let i = 0; i < 5; i++) pb.box([0.012, 0.05, 0.006], [0.093, 0.0, -0.08 + i * 0.04], shade(c, -0.15));
      return { boot_color: c, note: 'Set the body boot colour to boot_color for soft moccasins.' };
    },
  }),
  gear({
    id: 'wear_snowshoes', name: 'Snowshoes', attach: 'foot', sided: true, slot: 'feet', stackable: true, tags: ['cold'],
    draw(pb, o) {
      const c = col(o.color, PAL.woodHoney);
      const web = col(o.accent, PAL.rope);
      const y = -0.09;
      const outer = ngon(8, 0.17, 2.1), inner = ngon(8, 0.145, 2.2);
      pb.push([0, y, -0.03], [0, 0, 0]);
      loft(pb, outer, outer, -0.01, 0.01, c, { capTop: false, capBottom: false });
      loft(pb, [...inner].reverse(), [...inner].reverse(), -0.01, 0.01, c, { capTop: false, capBottom: false });
      loft(pb, outer, inner, 0.01, 0.01, c, { capTop: false, capBottom: false });
      loft(pb, inner, outer, -0.01, -0.01, c, { capTop: false, capBottom: false });
      for (const z of [-0.18, 0.12]) pb.box([0.26, 0.012, 0.02], [0, 0, z], c);
      for (const x of [-0.06, 0.06]) pb.box([0.006, 0.006, 0.5], [x, 0.0, -0.02], web);
      pb.box([0.24, 0.006, 0.006], [0, 0.0, -0.06], web);
      pb.pop();
      pb.box([0.18, 0.02, 0.03], [0, -0.04, -0.09], PAL.leatherDark);
      return { note: 'Under the sole; adds 1 cm. The game may raise the foot by 0.012 m.' };
    },
  }),
  gear({
    id: 'wear_rifle_sling', name: 'Rifle sling and back scabbard', attach: 'back', slot: 'back', tags: ['western'],
    draw(pb, o) {
      const c = col(o.color, PAL.leather);
      const z = 0.05;
      strap(pb, [0.2, 0.21, z], [-0.17, -0.22, z], 0.04, 0.01, shade(c, -0.15), [0, 0, 1], 0.02);
      strap(pb, [0.2, 0.21, -0.25 - z], [-0.17, -0.22, -0.25 - z], 0.04, 0.01, shade(c, -0.15), [0, 0, -1], 0.02);
      pb.box([0.04, 0.012, 0.34], [0.2, 0.218, -0.14], shade(c, -0.15));
      pb.push([0.02, -0.02, z + 0.04], [0, 0, -0.75]);
      pb.box([0.09, 0.78, 0.07], [0, -0.05, 0], c);
      pb.box([0.1, 0.05, 0.08], [0, 0.33, 0], shade(c, -0.2));
      pb.box([0.06, 0.06, 0.05], [0, -0.46, 0], shade(c, -0.2));
      pb.pop();
      return { rifle_socket: { position_m: [0.02, -0.02, 0.09], rot_z_rad: -0.75, note: 'back attach space; muzzle up over the right shoulder' } };
    },
  }),
  gear({
    id: 'wear_bedroll', name: 'Bedroll pack', attach: 'back', slot: 'back',
    draw(pb, o) {
      const c = col(o.color, CLOTH.flannelRed);
      const st = col(o.accent, CLOTH.ivory);
      pb.prism(0.08, 0.5, 8, [0, -0.1, 0.13], c, { rot: [0, 0, Math.PI / 2], capColor: shade(c, -0.2) });
      for (const x of [-0.2, 0.2]) pb.prism(0.083, 0.03, 8, [x, -0.1, 0.13], st, { rot: [0, 0, Math.PI / 2] });
      pb.box([0.4, 0.3, 0.08], [0, 0.04, 0.08], CLOTH.khaki);
      for (const s of [-1, 1]) {
        pb.box([0.035, 0.17, 0.19], [s * 0.1, -0.1, 0.13], PAL.leatherDark);
        strap(pb, [s * 0.1, 0.21, 0.04], [s * 0.12, 0.21, -0.29], 0.035, 0.01, PAL.leatherDark, [0, 1, 0]);
        strap(pb, [s * 0.12, 0.21, -0.29], [s * 0.16, 0.0, -0.3], 0.035, 0.01, PAL.leatherDark, [0, 0, -1]);
      }
    },
  }),
  gear({
    id: 'wear_quiver', name: 'Quiver on a strap', attach: 'back', slot: 'back', tags: ['frontier'],
    draw(pb, o) {
      const c = col(o.color, CLOTH.buckskin);
      strap(pb, [-0.2, 0.21, 0.05], [0.17, -0.22, 0.05], 0.035, 0.01, PAL.leatherDark, [0, 0, 1], 0.02);
      strap(pb, [-0.2, 0.21, -0.3], [0.17, -0.22, -0.3], 0.035, 0.01, PAL.leatherDark, [0, 0, -1], 0.02);
      pb.box([0.035, 0.012, 0.35], [-0.2, 0.218, -0.125], PAL.leatherDark);
      pb.push([-0.02, 0.02, 0.1], [0, 0, 0.45]);
      pb.prism(0.06, 0.55, 6, [0, -0.02, 0], c, { capColor: shade(c, -0.3) });
      pb.box([0.125, 0.04, 0.125], [0, -0.22, 0], shade(c, -0.2));
      for (let i = 0; i < 4; i++) {
        const x = -0.03 + i * 0.02;
        pb.box([0.008, 0.16, 0.008], [x, 0.31, (i % 2 ? 0.015 : -0.015)], PAL.woodPale);
        pb.box([0.006, 0.06, 0.03], [x, 0.37, (i % 2 ? 0.015 : -0.015)], i % 2 ? TRIM.feather : CLOTH.crimson);
      }
      pb.pop();
    },
  }),
  gear({
    id: 'wear_guitar_back', name: 'Guitar on the back', attach: 'back', slot: 'back', tags: ['comic'],
    draw(pb, o) {
      const c = col(o.color, PAL.woodHoney);
      strap(pb, [0.2, 0.21, 0.04], [-0.17, -0.26, 0.04], 0.035, 0.01, col(o.accent, CLOTH.crimson), [0, 0, 1], 0.02);
      strap(pb, [0.2, 0.21, -0.3], [-0.17, -0.26, -0.3], 0.035, 0.01, col(o.accent, CLOTH.crimson), [0, 0, -1], 0.02);
      pb.push([0.0, -0.1, 0.11], [0, 0, 0.55]);
      pb.prism(0.19, 0.09, 8, [0, -0.15, 0], c, { rot: [Math.PI / 2, 0, 0], capColor: c });
      pb.prism(0.15, 0.09, 8, [0, 0.07, 0], c, { rot: [Math.PI / 2, 0, 0], capColor: c });
      pb.box([0.36, 0.05, 0.092], [0, -0.04, 0], shade(c, -0.25));
      pb.prism(0.045, 0.004, 6, [0, 0.01, 0.047], PAL.ink, { rot: [Math.PI / 2, 0, 0] });
      pb.box([0.08, 0.02, 0.01], [0, -0.17, 0.049], PAL.woodDark);
      pb.box([0.055, 0.38, 0.035], [0, 0.39, 0.0], PAL.woodDark);
      pb.box([0.075, 0.1, 0.03], [0, 0.62, 0.0], PAL.woodDark);
      pb.pop();
      return { note: 'Plays three songs. All about trains.' };
    },
  }),
];
