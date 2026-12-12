import { PAL, shade } from '../../core';
import type { PartBuilder, Rng, Vec3 } from '../../core';
import { PP, block, cube, disc, panel, tube, vary } from './util';

/**
 * Small re-usable sub-models drawn INTO a PartBuilder at a given base position.
 * Every function documents its origin (usually the centre of its base).
 */

export type BottleKind = 'round' | 'square' | 'jug';

/** A bottle standing on `base`. About 0.25 m tall. ~30 triangles. */
export function bottle(pb: PartBuilder, base: Vec3, rng: Rng, kind?: BottleKind): void {
  const k = kind ?? rng.pick<BottleKind>(['round', 'round', 'round', 'square', 'square', 'jug']);
  const glass = vary(rng, rng.pick([PP.bottleGreen, PP.bottleBrown, PP.bottleClear, PP.bottleGreen, PP.bottleBlue]), 0.05);
  const [x, y, z] = base;
  if (k === 'square') {
    block(pb, [0.075, 0.15, 0.075], [x, y + 0.075, z], glass);
    tube(pb, 0.016, 0.07, 4, [x, y + 0.185, z], shade(glass, -0.1), { bottom: false, capColor: PAL.woodPale });
    panel(pb, 0.06, 0.06, [x, y + 0.08, z - 0.0385], PP.paper);
  } else if (k === 'jug') {
    tube(pb, 0.055, 0.14, 6, [x, y + 0.07, z], vary(rng, PAL.paintCream, 0.05), { bottom: false });
    tube(pb, 0.022, 0.05, 4, [x, y + 0.165, z], PAL.woodWarm, { bottom: false });
    cube(pb, [0.012, 0.06, 0.03], [x + 0.056, y + 0.11, z], PAL.paintCream);
    panel(pb, 0.05, 0.03, [x, y + 0.09, z - 0.0485], PAL.ink);
  } else {
    tube(pb, 0.038, 0.17, 6, [x, y + 0.085, z], glass, { bottom: false, radiusTop: 0.03 });
    tube(pb, 0.015, 0.08, 4, [x, y + 0.21, z], shade(glass, -0.08), { bottom: false, capColor: PAL.woodPale });
  }
}

/** A tin can standing on `base`. 0.12 m tall. ~30 triangles. */
export function tinCan(pb: PartBuilder, base: Vec3, rng: Rng): void {
  const [x, y, z] = base;
  const label = rng.pick([PP.canRed, PP.canBlue, PP.canYellow, PAL.paintGreen, PAL.paintCream]);
  tube(pb, 0.04, 0.12, 6, [x, y + 0.06, z], PAL.tin, { bottom: false, capColor: shade(PAL.tin, 0.15) });
  tube(pb, 0.0415, 0.07, 6, [x, y + 0.06, z], label, { top: false, bottom: false });
}

/**
 * Cowboy hat with its origin at the centre of the brim's underside. ~40 triangles.
 * `dent` pinches the crown; `brim` is the brim width.
 */
export function hat(pb: PartBuilder, color: number, brim = 0.38, crownH = 0.13, band: number = PAL.leatherDark): void {
  cube(pb, [brim, 0.022, brim * 0.92], [0, 0.011, 0], color, { top: shade(color, 0.06) });
  cube(pb, [brim * 0.16, 0.03, brim * 0.92], [brim * 0.47, 0.03, 0], color, { rot: [0, 0, 0.5], skip: ['nx'] });
  cube(pb, [brim * 0.16, 0.03, brim * 0.92], [-brim * 0.47, 0.03, 0], color, { rot: [0, 0, -0.5], skip: ['px'] });
  block(pb, [brim * 0.58, crownH, brim * 0.52], [0, 0.022 + crownH / 2, 0], shade(color, -0.04), { top: shade(color, -0.15) });
  block(pb, [brim * 0.6, 0.03, brim * 0.54], [0, 0.04, 0], band);
}

/** Burlap sack head with stitched X eyes and a stitched grin. Origin at the neck (bottom centre). */
export function sackHead(pb: PartBuilder, size: number, color: number = PP.burlap): void {
  const s = size;
  block(pb, [s, s * 1.05, s * 0.95], [0, s * 0.525, 0], color, { top: shade(color, -0.08) });
  const fz = -s * 0.475 - 0.004;
  for (const ex of [-0.22, 0.22]) {
    for (const r of [0.785, -0.785]) {
      cube(pb, [s * 0.2, s * 0.045, 0.006], [ex * s, s * 0.62, fz], PAL.ink, { rot: [0, 0, r], skip: ['pz'] });
    }
  }
  panel(pb, s * 0.5, s * 0.04, [0, s * 0.32, fz], PAL.ink);
  for (const mx of [-0.18, 0, 0.18]) panel(pb, s * 0.035, s * 0.12, [mx * s, s * 0.32, fz - 0.001], PAL.ink);
  // twine at the neck
  block(pb, [s * 1.04, s * 0.08, s * 0.99], [0, s * 0.06, 0], PAL.rope);
}

/** Straw tuft: a few hay sticks bursting out. Origin at its root. Points along -Y by default when flip. */
export function tuft(pb: PartBuilder, at: Vec3, size: number, down = true, color: number = PP.straw): void {
  const [x, y, z] = at;
  const d = down ? -1 : 1;
  cube(pb, [size, size * 0.6, size * 0.8], [x, y + d * size * 0.3, z], color);
  cube(pb, [size * 0.25, size * 0.7, size * 0.25], [x - size * 0.3, y + d * size * 0.6, z], shade(color, -0.1), { rot: [0, 0, 0.4 * d] });
  cube(pb, [size * 0.25, size * 0.6, size * 0.25], [x + size * 0.3, y + d * size * 0.55, z + size * 0.1], shade(color, 0.08), { rot: [0, 0, -0.4 * d] });
}

/** A filled sandbag lying flat, long axis along X: a squashed hexagonal pillow. Origin at the bottom centre. ~28 triangles. */
export function sandbag(pb: PartBuilder, at: Vec3, rng: Rng, len = 0.55, h = 0.16, d = 0.32, yaw = 0): void {
  const c = vary(rng, PP.sandbag, 0.08);
  const [x, y, z] = at;
  pb.push([x, y + h / 2, z], [0, yaw, 0], [1, h / d, 1]);
  tube(pb, d / 2, len * 0.9, 6, [0, 0, 0], c, { rot: [0, 0, Math.PI / 2], phase: 0, capColor: shade(c, -0.12) });
  pb.pop();
}

/** A grain sack lying on its side, long axis along X before yaw. Origin at the bottom centre. ~34 triangles. */
export function lyingSack(pb: PartBuilder, at: Vec3, yaw: number, c: number, len = 0.72, d = 0.46, h = 0.27): void {
  const [x, y, z] = at;
  pb.push([x, y + h / 2, z], [0, yaw, 0], [1, h / d, 1]);
  tube(pb, d / 2, len * 0.86, 6, [-len * 0.05, 0, 0], c, { rot: [0, 0, Math.PI / 2], phase: 0, capColor: shade(c, -0.1) });
  pb.pop();
  pb.push([x, y + h / 2, z], [0, yaw, 0]);
  cube(pb, [0.08, h * 0.6, d * 0.45], [len * 0.47, 0, 0], shade(c, -0.06), { skip: ['nx'] });
  pb.pop();
}

/** A rectangular hay bale with twine, long axis along X. Origin at the bottom centre. ~22 triangles. */
export function hayBale(pb: PartBuilder, at: Vec3, rng: Rng, len = 0.95, h = 0.42, d = 0.5, yaw = 0): void {
  const c = vary(rng, PAL.hay, 0.06);
  const [x, y, z] = at;
  pb.push([x, y, z], [0, yaw, 0]);
  block(pb, [len, h, d], [0, h / 2, 0], c, { top: shade(c, 0.07) });
  const twine = shade(PAL.rope, -0.25);
  for (const bx of [-len * 0.25, len * 0.25]) {
    pb.quad([bx - 0.015, h + 0.003, d / 2], [bx + 0.015, h + 0.003, d / 2], [bx + 0.015, h + 0.003, -d / 2], [bx - 0.015, h + 0.003, -d / 2], twine);
    panel(pb, 0.03, h, [bx, h / 2, -d / 2 - 0.003], twine);
    panel(pb, 0.03, h, [bx, h / 2, d / 2 + 0.003], twine, 'back');
  }
  pb.pop();
}

/**
 * An upright barrel. Origin at the bottom centre. Hoops in `hoop`; 8 sides. ~70 triangles.
 */
export function barrel(pb: PartBuilder, at: Vec3, wood: number, hoop: number = PAL.iron, h = 0.9, r = 0.29): void {
  const [x, y, z] = at;
  const rb = r * 0.86;
  tube(pb, rb, h * 0.5, 8, [x, y + h * 0.25, z], wood, { radiusTop: r, bottom: false, top: false });
  tube(pb, r, h * 0.5, 8, [x, y + h * 0.75, z], shade(wood, 0.04), { radiusTop: rb, bottom: false, capColor: shade(wood, -0.15) });
  for (const t of [0.1, 0.9]) {
    const rr = rb + (r - rb) * (t < 0.5 ? t * 2 : (1 - t) * 2) + 0.006;
    tube(pb, rr, 0.045, 8, [x, y + h * t, z], hoop, { top: false, bottom: false });
  }
  for (const t of [0.36, 0.64]) {
    const rr = rb + (r - rb) * (t < 0.5 ? t * 2 : (1 - t) * 2) + 0.006;
    tube(pb, rr, 0.035, 8, [x, y + h * t, z], hoop, { top: false, bottom: false });
  }
}

/** A plank crate with corner battens. Origin at the bottom centre. ~60 triangles. */
export function crate(pb: PartBuilder, at: Vec3, size: Vec3, wood: number, yaw = 0, stencil?: number): void {
  const [x, y, z] = at;
  const [w, h, d] = size;
  const dark = shade(wood, -0.25);
  pb.push([x, y, z], [0, yaw, 0]);
  block(pb, [w, h, d], [0, h / 2, 0], wood, { top: shade(wood, 0.06) });
  const t = Math.min(w, h, d) * 0.1;
  // battens on front and back: top, bottom, diagonal
  for (const s of [-1, 1]) {
    const fz = s * (d / 2 + 0.006);
    cube(pb, [w, t, 0.012], [0, h - t / 2, fz], dark, { skip: ['ny'] });
    cube(pb, [w, t, 0.012], [0, t / 2, fz], dark, { skip: ['ny'] });
    cube(pb, [t, h, 0.012], [-w / 2 + t / 2, h / 2, fz], dark, { skip: ['ny', 'py'] });
    cube(pb, [t, h, 0.012], [w / 2 - t / 2, h / 2, fz], dark, { skip: ['ny', 'py'] });
  }
  if (stencil !== undefined) {
    disc(pb, Math.min(w, h) * 0.18, 4, [0, h / 2, -d / 2 - 0.007], stencil, 'front', 0);
  }
  pb.pop();
}

/** A tied grain sack sitting upright. Origin at the bottom centre. ~34 triangles. */
export function sack(pb: PartBuilder, at: Vec3, rng: Rng, h = 0.6, yaw = 0, color?: number): void {
  const c = color ?? vary(rng, PP.burlap, 0.08);
  const [x, y, z] = at;
  pb.push([x, y, z], [0, yaw, 0]);
  block(pb, [0.42, h * 0.75, 0.3], [0, h * 0.375, 0], c, { top: shade(c, 0.06) });
  block(pb, [0.34, h * 0.12, 0.24], [0, h * 0.81, 0], shade(c, 0.03));
  block(pb, [0.12, h * 0.06, 0.1], [0, h * 0.9, 0], PAL.rope);
  block(pb, [0.16, h * 0.08, 0.13], [0, h * 0.97, 0], shade(c, -0.05));
  pb.pop();
}

/** A cheap jar or tin: 5-sided, top only, with a lid colour. ~15 triangles. For shelves and dressing. */
export function jar(pb: PartBuilder, at: Vec3, color: number, h = 0.14, r = 0.045, lid: number = PAL.tin): void {
  tube(pb, r, h, 5, [at[0], at[1] + h / 2, at[2]], color, { bottom: false, capColor: lid });
}

/** Simple stone, slightly irregular. Origin at the bottom centre. 10 triangles. */
export function stone(pb: PartBuilder, at: Vec3, size: number, rng: Rng, color: number = PAL.stoneGrey): void {
  const c = vary(rng, color, 0.1);
  const [x, y, z] = at;
  block(pb, [size * rng.range(0.9, 1.3), size * rng.range(0.5, 0.8), size * rng.range(0.8, 1.1)], [x, y + size * 0.3, z], c, {
    rot: [rng.range(-0.15, 0.15), rng.range(0, Math.PI), rng.range(-0.15, 0.15)],
    top: shade(c, 0.08),
  });
}

/** A post with a slightly darker cap, sunk into the ground (no bottom face). */
export function post(pb: PartBuilder, x: number, z: number, h: number, w: number, color: number, y0 = 0): void {
  block(pb, [w, h, w], [x, y0 + h / 2, z], color, { top: shade(color, -0.2) });
}
