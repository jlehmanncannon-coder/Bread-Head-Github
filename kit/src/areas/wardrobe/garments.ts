import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder } from '../../core';
import { loft, plate, rr, strap, type P2 } from './geom';
import { CLOTH, col, mix } from './palette';
import { LAYER_X, LAYER_Z } from './rig';
import { wear, type WearOptions, type WearSpec } from './wear';

/**
 * Garments: vests, coats, bodices, ponchos, aprons (torso attach), skirts and coat skirts (hips attach),
 * chaps (thigh and shin attach).
 * 'torso' attach: origin at the centre of the shirt box (torso local (0, 0.21, 0)). Shirt box x +-0.23,
 * y +-0.21, z +-0.125; shoulder box from y +0.03 up, x +-0.26, z +-0.135. Hips below from y -0.195 to -0.365.
 * Layer surfaces: rig.ts LAYER_Z. Vests are the 'vest' layer, coats the 'coat' layer and stack over a vest.
 */

type G = Omit<WearSpec, 'category'>;
const garment = (s: G): KitEntry<WearOptions> => wear({ ...s, category: 'wardrobe/torso' });

const VZ = LAYER_Z.vest + 0.006; // vest panel centre (12 mm thick)
const CZ = LAYER_Z.coat + 0.007; // coat panel centre (14 mm thick)

/** A front panel outline drawn for the right (+X) half; mirrored for the left. Outline clockwise from the top. */
export function pair(pb: PartBuilder, outline: P2[], z: number, d: number, color: number, colorL = color): void {
  plate(pb, outline, [0, 0, z], d, color);
  pb.push([0, 0, 0], [0, 0, 0], [-1, 1, 1]);
  plate(pb, outline, [0, 0, z], d, colorL);
  pb.pop();
}

/** Buttons as flat squares facing -Z (2 triangles each), a few millimetres proud of the panel. */
export function buttons(pb: PartBuilder, x: number, ys: number[], z: number, color: number, r = 0.011): void {
  for (const y of ys) pb.quad([x + r, y - r, z], [x - r, y - r, z], [x - r, y + r, z], [x + r, y + r, z], color);
}

/** A flat strip from a to b in a plane of constant z, facing -Z (lacing, stripes, stitching). */
export function flatStrip(pb: PartBuilder, a: [number, number], b: [number, number], w: number, z: number, color: number): void {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2);
  pb.quad([a[0] - nx, a[1] - ny, z], [b[0] - nx, b[1] - ny, z], [b[0] + nx, b[1] + ny, z], [a[0] + nx, a[1] + ny, z], color);
}

/** Flat welt pocket decal on a panel front. */
function welt(pb: PartBuilder, x: number, y: number, z: number, w: number, color: number): void {
  pb.quad([x + w / 2, y - 0.006, z], [x - w / 2, y - 0.006, z], [x - w / 2, y + 0.006, z], [x + w / 2, y + 0.006, z], color);
}

// ----------------------------------------------------------------------------------------- vests

interface VestStyle { vee: number; bottom: number; point: boolean; double?: boolean; lapel?: boolean }

export function vest(pb: PartBuilder, o: WearOptions, base: number, style: VestStyle): void {
  const c = col(o.color, base);
  const trim = col(o.accent, PAL.brass);
  const back = col(o.trim, shade(c, -0.25));
  const b = style.bottom;
  const right: P2[] = [
    [0.085, 0.215], [0.15, 0.215], [LAYER_X.vest - 0.004, 0.07], [LAYER_X.vest - 0.004, b + 0.03],
    style.point ? [0.11, b - 0.02] : [0.12, b], [0.0, b + (style.point ? 0.02 : 0)], [0.0, style.vee],
  ];
  pair(pb, right, VZ, 0.012, c);
  pb.box([0.48, 0.25 - b, 0.012], [0, (0.21 + b) / 2, -VZ], back); // back
  for (const s of [-1, 1]) {
    pb.box([0.012, 0.18 - b, 0.28], [s * LAYER_X.vest, (0.05 + b) / 2, 0], c); // sides
    pb.box([0.07, 0.012, 0.29], [s * 0.118, 0.218, 0], c); // over the shoulder
  }
  const bz = VZ - 0.008;
  if (style.double) {
    buttons(pb, 0.045, [style.vee - 0.03, style.vee - 0.1, style.vee - 0.17], bz, trim);
    buttons(pb, -0.045, [style.vee - 0.03, style.vee - 0.1, style.vee - 0.17], bz, trim);
  } else buttons(pb, 0.016, [style.vee - 0.03, style.vee - 0.09, style.vee - 0.15, style.vee - 0.21].filter((y) => y > b + 0.03), bz, trim);
  for (const s of [-1, 1]) welt(pb, s * 0.12, -0.05, VZ - 0.0065, 0.07, shade(c, -0.3));
  if (style.lapel) {
    const lap: P2[] = [[0.07, 0.2], [0.12, 0.17], [0.02, style.vee + 0.01]];
    pair(pb, lap, VZ - 0.009, 0.006, shade(c, -0.12));
  }
}

// ----------------------------------------------------------------------------------------- coats

interface CoatStyle {
  /** Where the fronts close (y of the V bottom) and how far down the front goes. */
  vee: number;
  bottom: number;
  /** Cut away below the waist (tailcoat) */
  cutaway?: boolean;
  /** Rounded front corners (sack coat). */
  round?: boolean;
  lapel: number;
  buttons: number[];
}

export function coat(pb: PartBuilder, o: WearOptions, base: number, style: CoatStyle): Record<string, unknown> {
  const c = col(o.color, base);
  const lapel = col(o.accent, shade(c, -0.15));
  const btn = col(o.trim, shade(c, -0.35));
  const X = LAYER_X.coat;
  const b = style.bottom;
  const right: P2[] = style.cutaway
    ? [[0.07, 0.215], [X, 0.215], [X, -0.2], [0.17, -0.2], [0.05, -0.1], [0.05, style.vee]]
    : [[0.07, 0.215], [X, 0.215], [X, b], style.round ? [0.08, b] : [0.03, b], style.round ? [0.03, b + 0.04] : [0.03, b + 0.001], [0.03, style.vee]];
  pair(pb, right, CZ, 0.014, c);
  const lap: P2[] = [[0.07, 0.212], [0.07 + style.lapel, 0.16], [0.03, style.vee]];
  pair(pb, lap, CZ - 0.01, 0.006, lapel);
  pb.box([0.53, 0.215 - b, 0.014], [0, (0.215 + b) / 2, -CZ], c); // back
  for (const s of [-1, 1]) pb.box([0.014, 0.215 - b, 0.31], [s * X, (0.215 + b) / 2, 0], c); // sides (inside the arms)
  pb.box([0.53, 0.014, 0.33], [0, 0.222, 0], c); // shoulders
  pb.box([0.25, 0.05, 0.05], [0, 0.245, 0.12], lapel); // collar at the back of the neck
  buttons(pb, 0.045, style.buttons, CZ - 0.009, btn);
  welt(pb, 0.14, b + 0.12 > -0.15 ? -0.12 : b + 0.14, CZ - 0.0075, 0.09, shade(c, -0.3));
  welt(pb, -0.14, b + 0.12 > -0.15 ? -0.12 : b + 0.14, CZ - 0.0075, 0.09, shade(c, -0.3));
  welt(pb, -0.12, 0.09, CZ - 0.0075, 0.06, shade(c, -0.3));
  return { sleeve_color: c, note: 'Set the body sleeve colour to sleeve_color.' };
}

// ----------------------------------------------------------------------------------------- skirts (hips attach)

/** Hips attach: origin at the hips bone (0.90 m). Hips box x +-0.22, y +-0.085, z +-0.13. Thighs out to x +-0.195. */
function skirtShell(pb: PartBuilder, top: P2[], hem: P2[], y0: number, y1: number, color: number, bands: [number, number, number][] = []): void {
  loft(pb, hem, top, y1, y0, color, { capTop: false });
  const lerp = (t: number): P2[] => hem.map(([x, z], i) => [x + (top[i]![0] - x) * t, z + (top[i]![1] - z) * t] as P2);
  for (const [a, bb, k] of bands) {
    const ta = (a - y1) / (y0 - y1), tb = (bb - y1) / (y0 - y1);
    const g = (pts: P2[]) => pts.map(([x, z]) => [x * 1.02 + Math.sign(x) * 0.002, z * 1.03 + Math.sign(z) * 0.002] as P2);
    loft(pb, g(lerp(ta)), g(lerp(tb)), a, bb, k, { capTop: false, capBottom: false });
  }
}

function coatSkirt(pb: PartBuilder, color: number, len: number, flare: number, frontGap: number, backSlit: boolean): void {
  const y0 = -0.06, y1 = -0.06 - len;
  // front panels left and right of the opening, sides, back (split if slit)
  for (const s of [-1, 1]) {
    const w = 0.24 - frontGap / 2;
    pb.box([w, len, 0.014], [s * (frontGap / 2 + w / 2), (y0 + y1) / 2, -0.152 - flare * 0.3], color, { rot: [flare * 0.6, 0, s * -flare * 0.2] });
    pb.box([0.014, len, 0.3], [s * (0.245 + flare * 0.25), (y0 + y1) / 2, 0], color, { rot: [0, 0, s * flare * 0.5] });
    if (backSlit) pb.box([0.23, len, 0.014], [s * 0.125, (y0 + y1) / 2, 0.152 + flare * 0.3], color, { rot: [-flare * 0.6, 0, 0] });
  }
  if (!backSlit) pb.box([0.5, len, 0.014], [0, (y0 + y1) / 2, 0.152 + flare * 0.3], color, { rot: [-flare * 0.6, 0, 0] });
  pb.box([0.5, 0.06, 0.32], [0, y0 + 0.02, 0], color);
}

// ----------------------------------------------------------------------------------------- chaps

function chapsThigh(pb: PartBuilder, c: number, wing: number, trim: number): void {
  // thigh box: x +-0.085, z +-0.095, y +0.02..-0.41
  pb.box([0.19, 0.44, 0.012], [0, -0.19, -0.104], c);
  pb.box([0.012, 0.44, 0.2], [0.096, -0.19, 0.0], c);
  if (wing > 0) pb.box([wing, 0.4, 0.012], [0.1 + wing / 2, -0.2, -0.09], shade(c, -0.08), { rot: [0, -0.5, 0] });
  for (const y of [-0.05, -0.2, -0.35]) pb.box([0.03, 0.03, 0.01], [0.075, y, -0.112], trim);
  pb.box([0.2, 0.04, 0.21], [0, 0.01, 0.0], shade(c, -0.2));
}

function chapsShin(pb: PartBuilder, c: number, wing: number, trim: number): void {
  // shin: knee joint down 0.37; boot shaft z +-0.0925 below y -0.148
  pb.box([0.2, 0.32, 0.012], [0, -0.16, -0.103], c);
  pb.box([0.012, 0.32, 0.2], [0.098, -0.16, 0.0], c);
  if (wing > 0) pb.box([wing, 0.3, 0.012], [0.102 + wing / 2, -0.17, -0.09], shade(c, -0.08), { rot: [0, -0.5, 0] });
  pb.box([0.03, 0.03, 0.01], [0.075, -0.1, -0.111], trim);
}

// ----------------------------------------------------------------------------------------- entries

export const garments: KitEntry<WearOptions>[] = [
  garment({
    id: 'wear_vest_plain', name: 'Vest, plain', attach: 'torso', slot: 'torso', layer: 'vest',
    draw: (pb, o) => vest(pb, o, CLOTH.brownWool, { vee: 0.06, bottom: -0.24, point: true }),
  }),
  garment({
    id: 'wear_vest_double', name: 'Vest, double-breasted', attach: 'torso', slot: 'torso', layer: 'vest',
    draw: (pb, o) => vest(pb, o, CLOTH.charcoal, { vee: 0.09, bottom: -0.22, point: false, double: true, lapel: true }),
  }),
  garment({
    id: 'wear_vest_brocade', name: 'Vest, brocade (gambler)', attach: 'torso', slot: 'torso', layer: 'vest',
    draw: (pb, o, rng) => {
      vest(pb, { accent: PAL.gold, ...o }, CLOTH.wine, { vee: 0.02, bottom: -0.24, point: true, lapel: true });
      const fig = col(o.trim, PAL.gold);
      for (let i = 0; i < 8; i++) {
        const s = i % 2 ? 1 : -1;
        const x = s * rng.range(0.06, 0.2), y = rng.range(-0.18, 0.0);
        const k = mix(fig, col(o.color, CLOTH.wine), 0.35);
        pb.quad([x, y - 0.013, VZ - 0.0065], [x - 0.013, y, VZ - 0.0065], [x, y + 0.013, VZ - 0.0065], [x + 0.013, y, VZ - 0.0065], k);
      }
    },
  }),
  garment({
    id: 'wear_vest_leather', name: 'Vest, leather', attach: 'torso', slot: 'torso', layer: 'vest', tags: ['western'],
    draw: (pb, o) => {
      vest(pb, { accent: PAL.leatherDark, ...o }, PAL.leather, { vee: 0.0, bottom: -0.25, point: false });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) flatStrip(pb, [s * (0.03 + i * 0.05), -0.245], [s * (0.03 + i * 0.05), -0.29], 0.012, VZ - 0.0065, shade(col(o.color, PAL.leather), -0.15));
    },
  }),
  garment({
    id: 'wear_coat_frock', name: 'Frock coat (front)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true,
    draw: (pb, o) => coat(pb, o, CLOTH.blackWool, { vee: -0.02, bottom: -0.36, lapel: 0.075, buttons: [-0.05, -0.13] }),
  }),
  garment({
    id: 'wear_coat_sack', name: 'Sack coat', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true,
    draw: (pb, o) => coat(pb, o, CLOTH.tweed, { vee: 0.06, bottom: -0.33, round: true, lapel: 0.06, buttons: [0.02, -0.06, -0.14] }),
  }),
  garment({
    id: 'wear_coat_duster', name: 'Duster coat (front)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['western'],
    draw: (pb, o) => {
      const r = coat(pb, o, CLOTH.khaki, { vee: 0.0, bottom: -0.36, lapel: 0.09, buttons: [] });
      const c = col(o.color, CLOTH.khaki);
      pb.box([0.56, 0.08, 0.35], [0, 0.18, 0], c, { rot: [0, 0, 0] }); // shoulder cape
      return { ...r, pairs_with: 'wear_skirt_duster' };
    },
  }),
  garment({
    id: 'wear_coat_tail_front', name: 'Tailcoat (front)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['formal'],
    draw: (pb, o) => ({ ...coat(pb, { accent: CLOTH.satinBlack, ...o }, CLOTH.blackWool, { vee: -0.12, bottom: -0.36, cutaway: true, lapel: 0.085, buttons: [-0.06, -0.14] }), pairs_with: 'wear_skirt_tails' }),
  }),
  garment({
    id: 'wear_bodice', name: 'Corset-style bodice', attach: 'torso', slot: 'torso', layer: 'vest', tags: ['ladies', 'saloon'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.crimson);
      const lace = col(o.accent, CLOTH.ivory);
      const right: P2[] = [[0.0, 0.17], [0.11, 0.16], [0.235, 0.1], [0.2, -0.13], [0.22, -0.24], [0.0, -0.29]];
      pair(pb, right, VZ, 0.014, c);
      pb.box([0.46, 0.34, 0.014], [0, -0.06, -VZ], c);
      for (const s of [-1, 1]) pb.box([0.014, 0.3, 0.28], [s * LAYER_X.vest, -0.08, 0], c);
      pb.box([0.46, 0.03, 0.3], [0, 0.155, 0], lace);
      for (let i = 0; i < 4; i++) {
        const y = 0.12 - i * 0.09;
        flatStrip(pb, [-0.02, y], [0.02, y - 0.07], 0.009, VZ - 0.0075, lace);
        flatStrip(pb, [0.02, y], [-0.02, y - 0.07], 0.009, VZ - 0.008, lace);
      }
      for (const s of [-1, 1]) pb.box([0.008, 0.36, 0.004], [s * 0.12, -0.06, VZ - 0.008], shade(c, -0.25));
    },
  }),
  garment({
    id: 'wear_poncho', name: 'Poncho', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['western'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.butternut);
      const st = col(o.accent, CLOTH.crimson);
      const st2 = col(o.trim, CLOTH.navyWool);
      const top = rr(0.24, 0.22, 0.04), hem = rr(0.84, 0.62, 0.06);
      const yTop = 0.235, yHem = -0.32;
      const at = (y: number) => { const t = (yTop - y) / (yTop - yHem); return top.map(([x, z], i) => [x + (hem[i]![0] - x) * t, z + (hem[i]![1] - z) * t] as P2); };
      const cuts = [yTop, 0.1, 0.07, 0.04, -0.22, -0.25, yHem];
      const cols = [c, st, st2, c, st, c];
      for (let i = 0; i + 1 < cuts.length; i++) loft(pb, at(cuts[i + 1]!), at(cuts[i]!), cuts[i + 1]!, cuts[i]!, cols[i]!, { capTop: i === 0, capBottom: i === cuts.length - 2 });
      for (let i = 0; i < 6; i++) pb.box([0.025, 0.05, 0.012], [-0.3 + i * 0.12, yHem - 0.02, -0.31], st);
      return { covers_arms: true, note: 'Arms hang inside at rest; it clips on a wide swing.' };
    },
  }),
  garment({
    id: 'wear_serape', name: 'Serape', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['western'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.stripeRed);
      const st = [c, col(o.accent, CLOTH.mustard), col(o.trim, CLOTH.bottle)];
      // over the left shoulder, across the chest to the right hip, and down the back
      const Z = LAYER_Z.coat - 0.01;
      for (let k = 0; k < 3; k++) {
        const off = (k - 1) * 0.05;
        strap(pb, [-0.17 + off, 0.23, Z + 0.01], [0.2 + off, -0.18, Z], 0.05, 0.02, st[k]!, [0, 0, -1], 0.01);
        strap(pb, [-0.17 + off, 0.23, -Z - 0.01], [0.2 + off, -0.18, -Z], 0.05, 0.02, st[k]!, [0, 0, 1], 0.01);
        pb.box([0.05, 0.02, 0.33], [-0.17 + off, 0.235, 0], st[k]!);
      }
      pb.box([0.17, 0.3, 0.02], [0.24, -0.3, Z + 0.02], c, { rot: [0, 0, 0.1] });
      for (let i = 0; i < 4; i++) pb.box([0.02, 0.05, 0.01], [0.18 + i * 0.04, -0.48, Z + 0.02], st[1]!, { rot: [0, 0, 0.1] });
    },
  }),
  garment({
    id: 'wear_shawl', name: 'Shawl', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['ladies'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.sage);
      const fr = col(o.accent, shade(c, -0.2));
      pb.box([0.56, 0.03, 0.31], [0, 0.225, 0], c);
      plate(pb, [[-0.28, 0.22], [0.28, 0.22], [0.0, -0.2]].map(([x, y]) => [-x!, y!] as P2), [0, 0, -LAYER_Z.coat], 0.012, c);
      for (const s of [-1, 1]) {
        strap(pb, [s * 0.2, 0.22, LAYER_Z.coat], [s * 0.1, -0.05, LAYER_Z.coat], 0.12, 0.012, c);
        strap(pb, [s * 0.1, -0.05, LAYER_Z.coat], [s * 0.03, -0.18, LAYER_Z.coat - 0.004], 0.09, 0.012, fr);
      }
    },
  }),
  garment({
    id: 'wear_apron_blacksmith', name: 'Apron (blacksmith, leather)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['work'],
    draw: (pb, o) => {
      const c = col(o.color, PAL.leather);
      const Z = LAYER_Z.vest - 0.004;
      pb.box([0.28, 0.4, 0.012], [0, -0.01, Z], c);
      pb.box([0.46, 0.62, 0.012], [0, -0.5, Z - 0.012], c, { rot: [0.05, 0, 0] });
      for (const s of [-1, 1]) strap(pb, [s * 0.13, 0.18, Z], [s * 0.06, 0.24, 0.0], 0.03, 0.008, shade(c, -0.25), [0, 1, -1]);
      pb.box([0.5, 0.03, 0.29], [0, -0.19, 0], shade(c, -0.25));
      pb.box([0.12, 0.08, 0.008], [0.1, -0.3, Z - 0.022], shade(c, -0.15));
      return { note: 'Hangs to the knee from the torso; clips the thighs on a long stride.' };
    },
  }),
  garment({
    id: 'wear_apron_shopkeeper', name: 'Apron (shopkeeper, striped)', attach: 'torso', slot: 'torso', layer: 'coat', stackable: true, tags: ['town'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.linen);
      const st = col(o.accent, CLOTH.denim);
      const Z = LAYER_Z.vest - 0.004;
      pb.box([0.26, 0.38, 0.01], [0, 0.0, Z], c);
      pb.box([0.44, 0.42, 0.01], [0, -0.38, Z - 0.012], c, { rot: [0.04, 0, 0] });
      for (let i = 0; i < 5; i++) {
        const x = -0.18 + i * 0.09;
        pb.box([0.016, 0.42, 0.004], [x, -0.38, Z - 0.019], st, { rot: [0.04, 0, 0] });
        if (i > 0 && i < 4) pb.box([0.016, 0.38, 0.004], [x, 0.0, Z - 0.007], st);
      }
      for (const s of [-1, 1]) strap(pb, [s * 0.12, 0.18, Z], [s * 0.06, 0.24, 0.0], 0.025, 0.006, c, [0, 1, -1]);
      pb.box([0.5, 0.025, 0.29], [0, -0.19, 0], c);
    },
  }),
  // ---- hips: skirts and coat skirts (slot 'legs')
  wear({
    id: 'wear_apron_bartender', name: 'Apron (bartender, waist)', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['saloon'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.linen);
      pb.box([0.47, 0.04, 0.29], [0, 0.06, 0], c);
      pb.box([0.42, 0.66, 0.01], [0, -0.28, -0.152], c, { rot: [0.05, 0, 0] });
      pb.box([0.42, 0.04, 0.004], [0, -0.57, -0.172], shade(c, -0.12), { rot: [0.05, 0, 0] });
      pb.box([0.03, 0.18, 0.01], [0.04, -0.06, 0.152], c, { rot: [0, 0, 0.15] });
    },
  }),
  wear({
    id: 'wear_skirt_long', name: 'Long skirt', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['ladies'], hides: ['legs'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.calico);
      skirtShell(pb, rr(0.47, 0.29, 0.07), rr(0.66, 0.54, 0.16), 0.085, -0.86, c, [[-0.78, -0.74, shade(c, -0.18)], [0.085, 0.04, col(o.accent, shade(c, -0.3))]]);
      return { note: 'Legs walk inside it; it does not split. Pair with shoes/boots only.' };
    },
  }),
  wear({
    id: 'wear_skirt_bustle', name: 'Bustle skirt', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['ladies', 'town'], hides: ['legs'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.plum);
      const ov = col(o.accent, shade(c, 0.15));
      skirtShell(pb, rr(0.47, 0.29, 0.07), rr(0.6, 0.5, 0.15), 0.085, -0.86, c, [[-0.8, -0.76, shade(c, -0.2)]]);
      // the bustle: a shelf of drapery at the back
      pb.box([0.4, 0.2, 0.2], [0, -0.06, 0.22], ov, { rot: [-0.2, 0, 0] });
      pb.box([0.44, 0.3, 0.16], [0, -0.28, 0.25], ov, { rot: [-0.12, 0, 0] });
      pb.box([0.3, 0.06, 0.06], [0, 0.04, 0.2], shade(ov, -0.15));
      // front swag
      pb.box([0.5, 0.12, 0.02], [0, -0.15, -0.2], ov, { rot: [0.15, 0, 0] });
      return { note: 'Legs walk inside it.' };
    },
  }),
  wear({
    id: 'wear_skirt_duster', name: 'Duster skirt panels', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['western'],
    draw: (pb, o) => {
      coatSkirt(pb, col(o.color, CLOTH.khaki), 0.66, 0.12, 0.06, true);
      return { pairs_with: 'wear_coat_duster', note: 'Split at the back for riding; front panels open.' };
    },
  }),
  wear({
    id: 'wear_skirt_frock', name: 'Frock coat skirt', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['town'],
    draw: (pb, o) => {
      coatSkirt(pb, col(o.color, CLOTH.blackWool), 0.42, 0.08, 0.03, false);
      return { pairs_with: 'wear_coat_frock' };
    },
  }),
  wear({
    id: 'wear_skirt_tails', name: 'Tailcoat tails', category: 'wardrobe/torso', attach: 'hips', slot: 'legs', tags: ['formal'],
    draw: (pb, o) => {
      const c = col(o.color, CLOTH.blackWool);
      pb.box([0.5, 0.05, 0.3], [0, 0.07, 0], c);
      for (const s of [-1, 1]) {
        pb.push([0, 0, 0], [0, 0, 0], [s, 1, 1]);
        plate(pb, [[-0.06, 0.0], [0.06, 0.0], [0.05, -0.5], [-0.02, -0.6]], [0.07, 0.07, 0.15], 0.014, c, [-0.12, 0, 0]);
        pb.pop();
        for (const y of [0.04, -0.05]) pb.box([0.02, 0.02, 0.006], [s * 0.06, y, 0.16], shade(c, -0.35));
      }
      return { pairs_with: 'wear_coat_tail_front' };
    },
  }),
  // ---- chaps
  wear({
    id: 'wear_chaps_thigh', name: 'Chaps (thigh)', category: 'wardrobe/torso', attach: 'thigh', sided: true, slot: 'legs', tags: ['western'],
    variants: [{ id: 'shotgun', name: 'Shotgun (no wings)', options: { kind: 'shotgun' } }],
    draw: (pb, o) => chapsThigh(pb, col(o.color, PAL.leather), o.kind === 'shotgun' ? 0 : 0.09, col(o.accent, PAL.nickel)),
  }),
  wear({
    id: 'wear_chaps_shin', name: 'Chaps (shin)', category: 'wardrobe/torso', attach: 'shin', sided: true, slot: 'legs', stackable: true, tags: ['western'],
    variants: [{ id: 'shotgun', name: 'Shotgun (no wings)', options: { kind: 'shotgun' } }],
    draw: (pb, o) => chapsShin(pb, col(o.color, PAL.leather), o.kind === 'shotgun' ? 0 : 0.08, col(o.accent, PAL.nickel)),
  }),
];

