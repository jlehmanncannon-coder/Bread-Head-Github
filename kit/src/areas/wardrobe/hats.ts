import { drawText, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { loft, ngon, rr, slab, strap, type P2 } from './geom';
import { CLOTH, col, FELT, TRIM } from './palette';
import { PAL } from '../../core';
import { jitter, wear, type WearOptions } from './wear';

/**
 * Hats. Origin at head_top (rig.sockets.head_top), 4 mm above the head box. The head box top is at
 * y = -0.004, its sides at x = +-0.18, z = +-0.166. Crowns start 5 cm down (y = -0.05) and enclose
 * the head and any under-hat hair (|x| <= 0.195, |z| <= 0.182), so the hat sits ON the head, not in it.
 * Every hat is ONE mesh, so the game can knock it off as a single rigid body.
 */

export interface HatCtx {
  pb: PartBuilder;
  o: WearOptions;
  rng: Rng;
  j: (a: number) => number;
  crown: number;
  brim: number;
  band: number;
  trim: number;
}

interface Crown {
  bottom: P2[];
  top: P2[];
  y0: number;
  y1: number;
  shift: Vec3;
}

/** The standard crown base that clears the head and under-hat hair. */
export const CB = (w = 0.42, d = 0.395, c = 0.03): P2[] => rr(w, d, c);

function lerpP(a: P2[], b: P2[], t: number, shift: Vec3): P2[] {
  return a.map(([x, z], i) => [x + (b[i]![0] - x) * t + shift[0] * t, z + (b[i]![1] - z) * t + shift[2] * t] as P2);
}

function grow(pts: P2[], g: number): P2[] {
  const hw = Math.max(...pts.map((p) => Math.abs(p[0])));
  const hd = Math.max(...pts.map((p) => Math.abs(p[1])));
  return pts.map(([x, z]) => [x * (1 + g / hw), z * (1 + g / hd)] as P2);
}

export function crownLoft(c: HatCtx, bottom: P2[], top: P2[], y0: number, y1: number, opts: { capTop?: boolean; shift?: Vec3; color?: number; topColor?: number } = {}): Crown {
  const s = opts.shift ?? [0, 0, 0];
  const shift: Vec3 = [s[0] + c.j(0.025), s[1] + c.j(0.015), s[2] + c.j(0.02)];
  loft(c.pb, bottom, top, y0, y1, opts.color ?? c.crown, { topShift: shift, capTop: opts.capTop, capBottom: false, topColor: opts.topColor });
  return { bottom, top, y0, y1, shift };
}

/** Outline of a crown at height y. */
function crownAt(cr: Crown, y: number): P2[] {
  const t = Math.max(0, Math.min(1, (y - cr.y0) / (cr.y1 - cr.y0)));
  return lerpP(cr.bottom, cr.top, t, cr.shift);
}

/** A ribbon band around a crown between heights ya and yb. */
export function band(c: HatCtx, cr: Crown, ya: number, yb: number, color = c.band, g = 0.006): void {
  loft(c.pb, grow(crownAt(cr, ya), g), grow(crownAt(cr, yb), g), ya, yb, color, { capTop: false, capBottom: false });
}

/** Front (-Z) surface z of a crown at height y. */
export function frontZ(cr: Crown, y: number): number {
  return Math.min(...crownAt(cr, y).map((p) => p[1]));
}

interface BrimOpts {
  w: number;
  d: number;
  c?: number;
  y?: number;
  t?: number;
  /** Side curl angle (rad) and width of the curled wings. */
  curl?: number;
  curlW?: number;
  /** Front and back droop (rad, positive = down) and flap depth. */
  droopF?: number;
  droopB?: number;
  flap?: number;
  color?: number;
  /** Pin one side (+1 right, -1 left) straight up at this angle instead of the symmetric curl. */
  pinSide?: number;
  pinAngle?: number;
}

export function brim(c: HatCtx, b: BrimOpts): void {
  const y = b.y ?? -0.04;
  const t = b.t ?? 0.02;
  const color = b.color ?? c.brim;
  const curlW = b.curl || b.pinSide ? b.curlW ?? 0.13 : 0;
  const flap = b.droopF || b.droopB ? b.flap ?? 0.14 : 0;
  const cw = b.w - 2 * curlW;
  const cd = b.d - 2 * flap;
  slab(c.pb, rr(cw, cd, b.c ?? Math.min(cw, cd) * 0.22), y, t, color);
  for (const s of [-1, 1]) {
    if (curlW > 0) {
      let a = (b.curl ?? 0) + c.j(0.18);
      if (b.pinSide === s) a = b.pinAngle ?? 1.3;
      else if (b.pinSide) a = (b.curl ?? 0.1) + c.j(0.1);
      const x0 = s * (cw / 2 - 0.004);
      c.pb.box([curlW, t, cd * 0.8], [x0 + s * (curlW / 2) * Math.cos(a), y + (curlW / 2) * Math.sin(a), 0], color, { rot: [0, 0, s * a] });
    }
    if (flap > 0) {
      const a = (s < 0 ? b.droopF ?? 0 : b.droopB ?? 0) + c.j(0.12);
      const z0 = s * (cd / 2 - 0.004);
      c.pb.box([cw * 0.8, t, flap], [0, y - (flap / 2) * Math.sin(a), z0 + s * (flap / 2) * Math.cos(a)], color, { rot: [s * a, 0, 0] });
    }
  }
}

/** Bullet hole, cards in the band, battered patch. */
export function extras(c: HatCtx, cr: Crown, bandY: number): void {
  const { pb, o } = c;
  if (o.bulletHole) {
    const hy = cr.y0 + (cr.y1 - cr.y0) * 0.72;
    const fz = frontZ(cr, hy);
    const sx = (cr.shift[0] * (hy - cr.y0)) / (cr.y1 - cr.y0);
    pb.box([0.03, 0.03, 0.014], [0.05 + sx, hy, fz], PAL.ink, { rot: [0, 0, 0.3] });
    pb.box([0.045, 0.012, 0.012], [0.05 + sx, hy, fz - 0.001], shade(c.crown, -0.35), { rot: [0, 0, -0.5] });
    const bz = -frontZ(cr, hy) + cr.shift[2] * 0.7;
    pb.box([0.04, 0.036, 0.014], [0.03 + sx, hy + 0.01, bz], PAL.ink, { rot: [0, 0, 0.6] });
  }
  if (o.cardBand) {
    const fz = frontZ(cr, bandY) - 0.006;
    const cards: [number, number, number][] = [[0.07, 0.15, 0xb03a2e], [0.115, -0.05, 0x2a2420], [0.155, -0.2, 0xb03a2e]];
    for (const [x, r, pip] of cards) {
      pb.box([0.045, 0.066, 0.004], [x, bandY + 0.03, fz], 0xf3eee2, { rot: [0, 0, r] });
      pb.push([x, bandY + 0.03, fz - 0.0025], [0, 0, r]);
      pb.quad([0.009, -0.012, 0], [-0.009, -0.012, 0], [-0.009, 0.012, 0], [0.009, 0.012, 0], pip);
      pb.pop();
    }
  }
  if (o.battered) {
    const hy = cr.y0 + (cr.y1 - cr.y0) * 0.45;
    pb.box([0.07, 0.05, 0.012], [-0.08, hy, frontZ(cr, hy) + 0.003], shade(c.crown, -0.18), { rot: [0, 0, 0.4] });
  }
}

export interface HatDef {
  category?: string;
  id: string;
  name: string;
  mass: number;
  crown: number;
  brim?: number;
  band: number;
  trim?: number;
  tags?: string[];
  defaults?: WearOptions;
  drapes?: string;
  variants?: { id: string; name: string; options: WearOptions }[];
  draw(c: HatCtx): void;
}

export function hat(def: HatDef): KitEntry<WearOptions> {
  return wear({
    id: def.id,
    name: def.name,
    category: def.category ?? 'wardrobe/hat',
    tags: def.tags,
    attach: 'head_top',
    slot: 'hat',
    massKg: def.mass,
    defaults: def.defaults,
    variants: [
      { id: 'battered', name: 'Battered', options: { battered: true } },
      { id: 'holed', name: 'Bullet hole', options: { bulletHole: true } },
      ...(def.variants ?? []),
    ],
    draw(pb, o, rng) {
      const crown = col(o.crown ?? o.color, def.crown);
      const c: HatCtx = {
        pb, o, rng,
        j: jitter(rng, o.battered),
        crown: o.battered ? shade(crown, -0.1) : crown,
        brim: o.battered ? shade(col(o.brim, def.brim ?? crown), -0.14) : col(o.brim, def.brim ?? crown),
        band: col(o.band ?? o.accent, def.band),
        trim: col(o.trim, def.trim ?? PAL.brass),
      };
      def.draw(c);
      return {
        shootable: true,
        ...(def.drapes ? { drapes: true, drapes_reason: def.drapes } : {}),
        battered: !!o.battered,
      };
    },
  });
}

// ---------------------------------------------------------------------------------------------

const cattleman = (c: HatCtx, tall = 0.15, brimW = 0.66) => {
  const cr = crownLoft(c, CB(), rr(0.34, 0.29, 0.06), -0.05, tall, { shift: [0, 0, 0.012] });
  // the crease: two ridges with a valley down the middle, and a pinch at the front
  for (const s of [-1, 1]) c.pb.box([0.13, 0.03, 0.26], [s * 0.07, tall + 0.004, 0.015], c.crown, { rot: [0, 0, -s * 0.3] });
  c.pb.box([0.05, 0.012, 0.2], [0, tall - 0.004, 0.02], shade(c.crown, -0.12));
  band(c, cr, -0.04, 0.0);
  brim(c, { w: brimW, d: 0.6, curl: 0.5, curlW: 0.13 });
  extras(c, cr, -0.02);
};

const bowlerCrown = (c: HatCtx, h = 0.15): Crown => {
  const mid = rr(0.38, 0.36, 0.08);
  const cr = crownLoft(c, CB(), mid, -0.05, h * 0.55);
  loft(c.pb, mid, rr(0.27, 0.25, 0.08), h * 0.55, h * 0.88, c.crown, { capTop: false, capBottom: false });
  loft(c.pb, rr(0.27, 0.25, 0.08), rr(0.13, 0.12, 0.05), h * 0.88, h, c.crown, { capBottom: false });
  return cr;
};

const HATS: HatDef[] = [
  {
    id: 'wear_hat_cattleman', name: 'Cattleman', mass: 0.17, crown: FELT.feltTan, band: FELT.feltChocolate,
    tags: ['western'], draw: (c) => cattleman(c),
  },
  {
    id: 'wear_hat_cattleman_holed', name: 'Cattleman with a bullet hole', mass: 0.17, crown: FELT.feltSand, band: FELT.feltBrown,
    tags: ['western'], defaults: { bulletHole: true }, draw: (c) => cattleman(c),
  },
  {
    id: 'wear_hat_ten_gallon', name: 'Ten-gallon (overcompensating)', mass: 0.32, crown: FELT.feltPearl, band: CLOTH.crimson,
    tags: ['western', 'comic'], draw: (c) => cattleman(c, 0.3, 0.86),
  },
  {
    id: 'wear_hat_gus', name: 'Gus-crease', mass: 0.18, crown: FELT.feltGrey, band: FELT.feltBlack, tags: ['western'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.37, 0.34, 0.05), -0.05, 0.09);
      // the crown rises toward the back: a ramp on top, three dents down its face
      c.pb.wedge([0.35, 0.09, 0.32], [0, 0.09 + 0.045, 0.005], c.crown, { rot: [0, Math.PI, 0] });
      c.pb.box([0.05, 0.01, 0.24], [0, 0.135, -0.005], shade(c.crown, -0.1), { rot: [-0.26, 0, 0] });
      band(c, cr, -0.04, 0.0);
      brim(c, { w: 0.7, d: 0.64, curl: 0.22, curlW: 0.12, droopF: 0.08, flap: 0.1 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_gambler', name: 'Gambler', mass: 0.16, crown: FELT.feltBlack, band: 0x4a2a30, tags: ['western'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.39, 0.36, 0.09), -0.05, 0.075);
      band(c, cr, -0.04, 0.0);
      brim(c, { w: 0.72, d: 0.66, c: 0.16, curl: 0.16, curlW: 0.11, t: 0.018 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_gambler_cards', name: 'Gambler with a hatband of cards', mass: 0.17, crown: FELT.feltChocolate, band: CLOTH.wine,
    tags: ['western', 'comic'], defaults: { cardBand: true },
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.39, 0.36, 0.09), -0.05, 0.075);
      band(c, cr, -0.04, 0.0);
      brim(c, { w: 0.72, d: 0.66, c: 0.16, curl: 0.16, curlW: 0.11, t: 0.018 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_preacher', name: 'Flat-brim preacher', mass: 0.2, crown: FELT.feltSilk, band: FELT.feltBlack, tags: ['western'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.38, 0.36, 0.1), -0.05, 0.12);
      band(c, cr, -0.04, -0.005);
      brim(c, { w: 0.8, d: 0.74, c: 0.22, t: 0.016 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_bowler', name: 'Bowler', mass: 0.2, crown: FELT.feltChocolate, band: FELT.feltBlack, tags: ['town'],
    draw: (c) => {
      const cr = bowlerCrown(c);
      band(c, cr, -0.045, -0.015);
      brim(c, { w: 0.52, d: 0.5, c: 0.12, curl: 0.75, curlW: 0.055, t: 0.016 });
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_plunkett_bowler', name: 'Plunkett agency bowler (regulation)', mass: 0.21, crown: 0x2a2a30, band: 0x141318,
    trim: TRIM.brassBright, tags: ['town', 'plunkett'],
    draw: (c) => {
      const cr = bowlerCrown(c, 0.155);
      band(c, cr, -0.045, -0.012);
      brim(c, { w: 0.52, d: 0.5, c: 0.12, curl: 0.8, curlW: 0.055, t: 0.016 });
      // the tiny brass shield on the band, left of centre, polished every morning
      const fz = frontZ(cr, -0.028) - 0.008;
      c.pb.box([0.026, 0.022, 0.006], [-0.075, -0.024, fz], c.trim);
      c.pb.wedge([0.026, 0.012, 0.006], [-0.075, -0.041, fz], c.trim, { rot: [Math.PI / 2, 0, 0] });
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_top', name: 'Top hat', mass: 0.22, crown: FELT.feltSilk, band: 0x3a3440, tags: ['town', 'formal'],
    draw: (c) => {
      const cr = crownLoft(c, CB(0.41, 0.385), rr(0.44, 0.41, 0.06), -0.05, 0.27);
      band(c, cr, -0.04, 0.02);
      brim(c, { w: 0.56, d: 0.52, c: 0.13, curl: 0.55, curlW: 0.07, t: 0.016 });
      extras(c, cr, -0.01);
    },
  },
  {
    id: 'wear_hat_stovepipe', name: 'Stovepipe', mass: 0.24, crown: 0x2b2624, band: 0x181518, tags: ['town'],
    variants: [{ id: 'mourning', name: 'With a mourning crepe', options: { kind: 'mourning' } }],
    draw: (c) => {
      const cr = crownLoft(c, CB(0.41, 0.385), rr(0.40, 0.37, 0.04), -0.05, 0.34);
      band(c, cr, -0.04, c.o.kind === 'mourning' ? 0.12 : 0.02);
      if (c.o.kind === 'mourning') {
        strap(c.pb, [0.02, 0.08, 0.2], [0.05, -0.16, 0.26], 0.07, 0.006, c.band, [0, 0, 1]);
        strap(c.pb, [-0.02, 0.08, 0.2], [-0.07, -0.13, 0.25], 0.06, 0.006, c.band, [0, 0, 1]);
      }
      brim(c, { w: 0.58, d: 0.54, c: 0.13, curl: 0.12, curlW: 0.08, t: 0.016 });
      extras(c, cr, -0.01);
    },
  },
  {
    id: 'wear_hat_plug', name: 'Plug hat', mass: 0.2, crown: FELT.feltPearl, band: FELT.feltBlack, tags: ['town'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.41, 0.385, 0.05), -0.05, 0.15, { capTop: false });
      loft(c.pb, rr(0.41, 0.385, 0.05), rr(0.35, 0.33, 0.07), 0.15, 0.185, c.crown, { capBottom: false });
      band(c, cr, -0.04, 0.01);
      brim(c, { w: 0.54, d: 0.5, c: 0.12, curl: 0.35, curlW: 0.06, t: 0.016 });
      extras(c, cr, -0.015);
    },
  },
  {
    id: 'wear_hat_sombrero', name: 'Sombrero', mass: 0.6, crown: FELT.straw, band: CLOTH.crimson, trim: TRIM.turquoise, tags: ['western'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.2, 0.19, 0.06), -0.05, 0.27);
      c.pb.prism(0.06, 0.03, 6, [0, 0.28, 0], c.crown, { radiusTop: 0.0 });
      band(c, cr, -0.04, 0.04);
      for (const s of [-1, 1]) c.pb.box([0.03, 0.03, 0.012], [s * 0.07, 0.0, frontZ(cr, 0) - 0.007], c.trim);
      const r = 0.54;
      slab(c.pb, ngon(10, r, 0.95), -0.035, 0.02, c.brim);
      // upturned rim: an outer and an inner wall plus a top edge, so it reads from inside too
      const o0 = ngon(10, r, 0.95), o1 = ngon(10, r + 0.05, 0.95), i1 = ngon(10, r + 0.025, 0.95);
      loft(c.pb, o0, o1, -0.035, 0.035, c.brim, { capTop: false, capBottom: false });
      loft(c.pb, [...ngon(10, r - 0.025, 0.95)].reverse(), [...i1].reverse(), -0.025, 0.035, shade(c.brim, -0.06), { capTop: false, capBottom: false });
      loft(c.pb, o1, i1, 0.035, 0.035, c.band, { capTop: false, capBottom: false });
      extras(c, cr, 0.0);
    },
  },
  {
    id: 'wear_hat_planter', name: 'Straw planter', mass: 0.14, crown: FELT.straw, band: FELT.feltBlack, tags: ['south'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.33, 0.28, 0.07), -0.05, 0.12, { shift: [0, 0, 0.01] });
      c.pb.box([0.05, 0.02, 0.22], [0, 0.125, 0.01], shade(c.crown, -0.12));
      band(c, cr, -0.04, 0.005);
      brim(c, { w: 0.72, d: 0.68, c: 0.2, t: 0.016, droopF: 0.1, droopB: 0.08, flap: 0.12 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_boater', name: 'Boater', mass: 0.12, crown: FELT.straw, band: CLOTH.navyWool, trim: CLOTH.stripeRed, tags: ['town'],
    draw: (c) => {
      const cr = crownLoft(c, CB(0.42, 0.4, 0.06), CB(0.42, 0.4, 0.06), -0.05, 0.065, { topColor: shade(FELT.straw, 0.08) });
      band(c, cr, -0.035, 0.035);
      band(c, cr, -0.01, 0.01, c.trim, 0.008);
      brim(c, { w: 0.6, d: 0.56, c: 0.14, t: 0.014 });
      extras(c, cr, 0.0);
    },
  },
  {
    id: 'wear_hat_flat_cap', name: 'Flat cap', mass: 0.1, crown: CLOTH.tweed, band: CLOTH.tweed, tags: ['town', 'work'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), CB(0.43, 0.41), -0.05, 0.0, { capTop: false });
      c.pb.box([0.44, 0.045, 0.44], [0, 0.02, -0.03], c.crown, { rot: [0.16 + c.j(0.05), 0, c.j(0.05)] });
      c.pb.box([0.04, 0.03, 0.03], [0, 0.05, -0.0], shade(c.crown, -0.15));
      c.pb.box([0.31, 0.014, 0.09], [0, -0.04, -0.235], shade(c.crown, -0.08), { rot: [-0.1, 0, 0] });
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_slouch', name: 'Slouch hat', mass: 0.15, crown: FELT.feltBrown, band: FELT.feltChocolate, tags: ['western'],
    drapes: 'the soft brim droops 4 cm over the brow and the back of the neck',
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.38, 0.34, 0.1), -0.05, 0.1, { shift: [0.01, -0.01, 0] });
      c.pb.box([0.08, 0.02, 0.2], [0, 0.1, 0], shade(c.crown, -0.15));
      band(c, cr, -0.04, -0.01);
      brim(c, { w: 0.7, d: 0.66, t: 0.018, droopF: 0.3, droopB: 0.22, flap: 0.15, curl: -0.18, curlW: 0.12 });
      extras(c, cr, -0.025);
    },
  },
  {
    id: 'wear_hat_sugarloaf', name: 'Sugarloaf (prospector)', mass: 0.18, crown: FELT.feltSand, band: FELT.feltBrown, tags: ['western'],
    defaults: { battered: true },
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.22, 0.2, 0.06), -0.05, 0.24, { shift: [-0.02, 0, 0.01] });
      band(c, cr, -0.04, -0.01);
      brim(c, { w: 0.68, d: 0.62, y: -0.03, t: 0.018, droopF: 0.12, flap: 0.12, curl: 0.05, curlW: 0.12 });
      extras(c, cr, -0.025);
    },
  },
  {
    id: 'wear_hat_porkpie', name: 'Porkpie', mass: 0.13, crown: FELT.feltGrey, band: FELT.feltBlack, tags: ['town'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), CB(0.41, 0.385, 0.06), -0.05, 0.085);
      slab(c.pb, rr(0.35, 0.32, 0.08), 0.087, 0.004, shade(c.crown, -0.25));
      slab(c.pb, rr(0.29, 0.27, 0.07), 0.089, 0.004, c.crown);
      band(c, cr, -0.04, 0.0);
      brim(c, { w: 0.54, d: 0.5, c: 0.12, curl: 0.25, curlW: 0.06, t: 0.016, droopF: 0.12, flap: 0.06 });
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_kepi', name: 'Kepi', mass: 0.15, crown: CLOTH.navyWool, band: 0x26304a, trim: PAL.brass, tags: ['military'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.33, 0.31, 0.06), -0.05, 0.15, { shift: [0, 0, -0.05] });
      band(c, cr, -0.05, -0.01, shade(c.crown, -0.15), 0.004);
      c.pb.box([0.3, 0.012, 0.012], [0, -0.022, -0.21], PAL.leatherDark);
      c.pb.box([0.03, 0.035, 0.008], [0, 0.04, frontZ(cr, 0.04) - 0.006], c.trim, { rot: [-0.3, 0, 0] });
      c.pb.box([0.28, 0.012, 0.09], [0, -0.035, -0.235], PAL.leatherDark, { rot: [-0.3, 0, 0] });
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_forage', name: 'Forage cap', mass: 0.13, crown: CLOTH.slateWool, band: CLOTH.navyWool, trim: PAL.brass, tags: ['military'],
    draw: (c) => {
      const mid = rr(0.42, 0.4, 0.05);
      const cr = crownLoft(c, CB(), mid, -0.05, 0.06, { capTop: false });
      loft(c.pb, mid, rr(0.36, 0.3, 0.07), 0.06, 0.14, c.crown, { topShift: [0, -0.03, -0.1], capBottom: false });
      band(c, cr, -0.05, -0.015, c.band, 0.004);
      c.pb.box([0.28, 0.012, 0.085], [0, -0.035, -0.235], PAL.leatherDark, { rot: [-0.3, 0, 0] });
      c.pb.box([0.035, 0.025, 0.008], [0, 0.02, frontZ(cr, 0.02) - 0.006], c.trim);
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_officer', name: "Officer's hat from no army", mass: 0.25, crown: CLOTH.navyWool, band: CLOTH.crimson, trim: PAL.gold,
    tags: ['military', 'comic'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), CB(0.4, 0.37), -0.05, 0.03);
      // a fore-and-aft bicorne: two half-moon plates rising from the crown
      const moon: P2[] = [[-0.36, 0], [-0.28, 0.11], [-0.14, 0.2], [0, 0.23], [0.14, 0.2], [0.28, 0.11], [0.36, 0]];
      for (const s of [-1, 1]) {
        c.pb.push([0, 0.0, s * 0.045], [-Math.PI / 2 + s * 0.12 + c.j(0.08), 0, 0]);
        slab(c.pb, moon, 0, 0.03, c.crown);
        c.pb.pop();
      }
      c.pb.box([0.7, 0.014, 0.12], [0, 0.005, 0], c.trim);
      // cockade on the front plate
      c.pb.push([-0.17, 0.11, -0.085], [-Math.PI / 2 - 0.12, 0, 0]);
      c.pb.prism(0.045, 0.012, 8, [0, 0, 0], c.band);
      c.pb.prism(0.022, 0.02, 6, [0, 0, 0], PAL.paintWhite);
      c.pb.pop();
      extras(c, cr, 0.0);
    },
  },
  {
    id: 'wear_hat_coonskin', name: 'Coonskin cap', mass: 0.3, crown: FELT.fur, band: FELT.furDark, trim: FELT.furLight, tags: ['frontier'],
    drapes: 'the tail hangs down the back of the neck',
    draw: (c) => {
      const mid = rr(0.42, 0.4, 0.07);
      const cr = crownLoft(c, CB(0.43, 0.41, 0.05), mid, -0.05, 0.1, { capTop: false });
      loft(c.pb, mid, rr(0.32, 0.3, 0.08), 0.1, 0.15, c.crown, { capBottom: false });
      const segs: Vec3[] = [[0.06, 0.02, 0.2], [0.09, -0.07, 0.23], [0.11, -0.16, 0.25], [0.12, -0.25, 0.26], [0.12, -0.33, 0.26]];
      for (let i = 0; i + 1 < segs.length; i++) strap(c.pb, segs[i]!, segs[i + 1]!, 0.07 - i * 0.008, 0.06 - i * 0.006, i % 2 ? c.band : c.trim, [0, 0, 1]);
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_trapper', name: 'Fur trapper cap', mass: 0.35, crown: CLOTH.brownWool, band: FELT.furLight, tags: ['frontier', 'cold'],
    drapes: 'ear flaps hang over the ears',
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.38, 0.35, 0.1), -0.05, 0.14);
      // fur turned-up front, ear flaps, a tie on top
      c.pb.box([0.4, 0.1, 0.05], [0, -0.01, -0.215], c.band, { rot: [0.25, 0, 0] });
      for (const s of [-1, 1]) {
        c.pb.box([0.035, 0.19, 0.18], [s * 0.226, -0.12 + c.j(0.02), 0.015], c.band, { rot: [0, 0, s * 0.06] });
        c.pb.box([0.02, 0.01, 0.07], [s * 0.1, 0.148, 0], c.band, { rot: [0, 0, s * 0.2] });
      }
      c.pb.box([0.42, 0.05, 0.05], [0, -0.03, 0.21], c.band);
      extras(c, cr, 0.0);
    },
  },
  {
    id: 'wear_hat_watch_cap', name: 'Knit watch cap', mass: 0.08, crown: CLOTH.flannelRed, band: CLOTH.flannelRed, tags: ['work', 'cold'],
    draw: (c) => {
      const mid = rr(0.41, 0.39, 0.06);
      const cr = crownLoft(c, CB(), mid, -0.05, 0.08, { capTop: false });
      loft(c.pb, mid, rr(0.28, 0.26, 0.08), 0.08, 0.14, c.crown, { capBottom: false });
      band(c, cr, -0.05, 0.0, shade(c.band, -0.1), 0.012);
      extras(c, cr, -0.025);
    },
  },
  {
    id: 'wear_hat_bonnet', name: 'Prairie bonnet', mass: 0.12, crown: CLOTH.lavender, band: CLOTH.ivory, tags: ['ladies'],
    drapes: 'frames the face and ties under the chin',
    draw: (c) => {
      const col0 = c.crown;
      const cr = crownLoft(c, CB(), rr(0.36, 0.34, 0.08), -0.05, 0.06);
      c.pb.box([0.42, 0.24, 0.035], [0, -0.13, 0.235], col0); // back of the head (clears an under-hat bun)
      for (const s of [-1, 1]) c.pb.box([0.03, 0.27, 0.34], [s * 0.215, -0.12, -0.03], col0); // sides down to the jaw
      // the poke: a stiff brim flaring forward around the face
      c.pb.box([0.46, 0.025, 0.12], [0, 0.04, -0.235], shade(col0, 0.08), { rot: [0.35, 0, 0] });
      for (const s of [-1, 1]) c.pb.box([0.025, 0.3, 0.11], [s * 0.235, -0.1, -0.23], shade(col0, 0.08), { rot: [0, s * -0.3, 0] });
      // ruffle and chin ties
      c.pb.box([0.4, 0.03, 0.04], [0, -0.04, 0.22], c.band);
      for (const s of [-1, 1]) strap(c.pb, [s * 0.215, -0.24, -0.06], [s * 0.05, -0.39, -0.17], 0.03, 0.008, c.band, [s, 0, -0.5]);
      c.pb.box([0.06, 0.035, 0.025], [0, -0.39, -0.175], c.band);
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_sunbonnet', name: 'Sun bonnet', mass: 0.14, crown: CLOTH.sky, band: CLOTH.linen, tags: ['ladies', 'farm'],
    drapes: 'deep tunnel brim and a neck curtain',
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.38, 0.36, 0.1), -0.05, 0.08);
      // tunnel brim projecting far forward
      c.pb.box([0.46, 0.03, 0.22], [0, 0.06, -0.26], c.crown, { rot: [0.12, 0, 0] });
      for (const s of [-1, 1]) {
        c.pb.box([0.03, 0.36, 0.22], [s * 0.225, -0.1, -0.22], c.crown, { rot: [0.1, 0, 0] });
        c.pb.box([0.03, 0.2, 0.2], [s * 0.215, -0.14, 0.05], c.crown);
      }
      for (let i = 0; i < 4; i++) c.pb.box([0.462, 0.008, 0.012], [0, 0.077 - 0.0, -0.18 - i * 0.05], shade(c.crown, -0.18), { rot: [0.12, 0, 0] });
      // neck curtain
      c.pb.box([0.44, 0.3, 0.03], [0, -0.17, 0.24], c.crown, { rot: [-0.12, 0, 0] });
      for (let i = 0; i < 3; i++) c.pb.box([0.012, 0.3, 0.008], [-0.12 + i * 0.12, -0.17, 0.259], shade(c.crown, -0.18), { rot: [-0.12, 0, 0] });
      strap(c.pb, [0.2, -0.27, -0.1], [0.04, -0.39, -0.17], 0.03, 0.008, c.band, [1, 0, -0.5]);
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_ladies_flowers', name: "Wide ladies' hat with flowers", mass: 0.2, crown: FELT.straw, band: CLOTH.rose, tags: ['ladies'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.34, 0.31, 0.08), -0.05, 0.085);
      band(c, cr, -0.04, 0.02);
      brim(c, { w: 0.78, d: 0.72, c: 0.24, y: -0.035, t: 0.016, droopF: 0.1, flap: 0.12, droopB: -0.15 });
      const fl: [number, number, number, number][] = [
        [-0.14, 0.04, -0.17, TRIM.flowerRed], [-0.2, 0.03, -0.1, TRIM.flowerWhite], [-0.09, 0.05, -0.2, TRIM.flowerYellow],
        [-0.22, 0.035, -0.17, TRIM.flowerBlue], [-0.17, 0.08, -0.15, TRIM.flowerRed],
      ];
      for (const [x, y, z, k] of fl) c.pb.box([0.05, 0.045, 0.05], [x, y, z], k, { rot: [0.3, x * 4, 0.2] });
      c.pb.box([0.1, 0.012, 0.04], [-0.26, 0.0, -0.1], TRIM.leafGreen, { rot: [0, 0.4, 0.1] });
      c.pb.box([0.09, 0.012, 0.035], [-0.05, 0.03, -0.23], TRIM.leafGreen, { rot: [0, -0.5, 0] });
      strap(c.pb, [0.05, -0.01, 0.2], [0.09, -0.04, 0.36], 0.04, 0.006, c.band, [0, 1, 0]);
      extras(c, cr, -0.01);
    },
  },
  {
    id: 'wear_hat_feathered', name: 'Feathered hat', mass: 0.18, crown: CLOTH.plum, band: FELT.feltBlack, trim: TRIM.feather, tags: ['ladies', 'saloon'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.36, 0.33, 0.08), -0.05, 0.13);
      band(c, cr, -0.04, 0.01);
      brim(c, { w: 0.64, d: 0.58, c: 0.18, t: 0.016, pinSide: -1, pinAngle: 1.25, curl: 0.12, curlW: 0.12 });
      // a plume sweeping up and back from the pinned side
      const f: Vec3[] = [[-0.26, 0.06, -0.05], [-0.3, 0.2, 0.02], [-0.28, 0.32, 0.12], [-0.2, 0.38, 0.24]];
      for (let i = 0; i + 1 < f.length; i++) strap(c.pb, f[i]!, f[i + 1]!, 0.11 - i * 0.02, 0.02, i === 2 ? CLOTH.rose : c.trim, [-1, 0, 0], 0.02);
      c.pb.box([0.04, 0.04, 0.04], [-0.24, 0.05, -0.06], PAL.gold, { rot: [0.6, 0.6, 0] });
      extras(c, cr, -0.01);
    },
  },
  {
    id: 'wear_hat_miner', name: "Miner's cap with lamp", mass: 0.45, crown: PAL.canvas, band: PAL.leatherDark, trim: PAL.tin, tags: ['work', 'mine'],
    draw: (c) => {
      const mid = rr(0.42, 0.4, 0.07);
      const cr = crownLoft(c, CB(), mid, -0.05, 0.07, { capTop: false });
      loft(c.pb, mid, rr(0.3, 0.28, 0.08), 0.07, 0.14, c.crown, { capBottom: false });
      c.pb.box([0.3, 0.016, 0.1], [0, -0.04, -0.24], shade(c.crown, -0.2), { rot: [-0.08, 0, 0] });
      band(c, cr, -0.045, -0.01);
      // a little oil-wick lamp on a leather plate: pot, spout, flame
      const fz = frontZ(cr, 0.03);
      c.pb.box([0.07, 0.08, 0.012], [0, 0.02, fz - 0.006], PAL.leather);
      c.pb.prism(0.035, 0.06, 6, [0, 0.03, fz - 0.045], c.trim, { rot: [Math.PI / 2, 0, 0] });
      c.pb.box([0.02, 0.02, 0.07], [0, 0.06, fz - 0.09], c.trim, { rot: [-0.7, 0, 0] });
      c.pb.box([0.022, 0.035, 0.022], [0, 0.1, fz - 0.115], TRIM.ember);
      c.pb.box([0.012, 0.02, 0.012], [0, 0.12, fz - 0.115], PAL.lampGlow);
      extras(c, cr, -0.025);
      return undefined;
    },
  },
  {
    id: 'wear_hat_engineer', name: "Engineer's cap", mass: 0.12, crown: CLOTH.denim, band: CLOTH.denim, trim: CLOTH.linen, tags: ['rail', 'work'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.45, 0.43, 0.08), -0.05, 0.08, { capTop: false });
      loft(c.pb, rr(0.45, 0.43, 0.08), rr(0.34, 0.3, 0.1), 0.08, 0.11, c.crown, { capBottom: false });
      // hickory stripes on the front, back and sides
      const y0 = -0.045, y1 = 0.075;
      for (let i = 0; i < 6; i++) {
        const x = -0.15 + i * 0.06;
        for (const s of [-1, 1]) {
          const z0 = s * 0.2 + s * 0.003, z1 = s * 0.218 + s * 0.003;
          if (s > 0) c.pb.quad([x - 0.007, y0, z0], [x + 0.007, y0, z0], [x + 0.007, y1, z1], [x - 0.007, y1, z1], c.trim);
          else c.pb.quad([x + 0.007, y0, z0], [x - 0.007, y0, z0], [x - 0.007, y1, z1], [x + 0.007, y1, z1], c.trim);
        }
      }
      for (let i = 0; i < 5; i++) {
        const z = -0.13 + i * 0.065;
        const x0 = 0.213, x1 = 0.23;
        c.pb.quad([x0, y0, z + 0.007], [x0, y0, z - 0.007], [x1, y1, z - 0.007], [x1, y1, z + 0.007], c.trim);
        c.pb.quad([-x0, y0, z - 0.007], [-x0, y0, z + 0.007], [-x1, y1, z + 0.007], [-x1, y1, z - 0.007], c.trim);
      }
      c.pb.box([0.3, 0.014, 0.09], [0, -0.04, -0.24], c.crown, { rot: [-0.12, 0, 0] });
      c.pb.box([0.03, 0.03, 0.03], [0, 0.115, 0], c.crown);
      extras(c, cr, -0.02);
    },
  },
  {
    id: 'wear_hat_conductor', name: "Conductor's cap", mass: 0.16, crown: CLOTH.navyWool, band: PAL.gold, trim: TRIM.brassBright, tags: ['rail'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.43, 0.41, 0.05), -0.05, 0.11);
      band(c, cr, -0.04, -0.015);
      c.pb.box([0.3, 0.012, 0.09], [0, -0.035, -0.24], 0x1a1a1e, { rot: [-0.3, 0, 0] });
      const fz = frontZ(cr, 0.04) - 0.006;
      c.pb.box([0.11, 0.04, 0.008], [0, 0.035, fz], c.trim);
      drawText(c.pb, String(c.o.text ?? 'H.T.'), { height: 0.026, center: [0, 0.035, fz - 0.0045], color: CLOTH.navyWool, maxWidth: 0.1 });
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_toque', name: "Chef's toque", mass: 0.08, crown: CLOTH.linen, band: CLOTH.linen, tags: ['work'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), CB(0.42, 0.395), -0.05, 0.04, { capTop: false, color: shade(c.crown, -0.05) });
      loft(c.pb, CB(0.43, 0.405), rr(0.5, 0.48, 0.1), 0.04, 0.3, c.crown, { capBottom: false, capTop: false });
      loft(c.pb, rr(0.5, 0.48, 0.1), rr(0.38, 0.36, 0.1), 0.3, 0.35, c.crown, { capBottom: false });
      for (let i = 0; i < 5; i++) {
        const x = -0.16 + i * 0.08;
        c.pb.quad([x + 0.006, 0.045, -0.207], [x - 0.006, 0.045, -0.207], [x - 0.007, 0.295, -0.245], [x + 0.007, 0.295, -0.245], shade(c.crown, -0.1));
      }
      extras(c, cr, 0.0);
    },
  },
  {
    id: 'wear_hat_nightcap', name: 'Nightcap', mass: 0.05, crown: CLOTH.linen, band: CLOTH.stripeRed, tags: ['comic'],
    draw: (c) => {
      const cr = crownLoft(c, CB(), rr(0.32, 0.3, 0.08), -0.05, 0.1, { capTop: false });
      loft(c.pb, rr(0.32, 0.3, 0.08), rr(0.15, 0.14, 0.05), 0.1, 0.2, c.band, { topShift: [0.08, 0, 0], capBottom: false });
      strap(c.pb, [0.12, 0.2, 0], [0.26, 0.13, 0.02], 0.1, 0.09, c.crown, [0, 0, -1]);
      strap(c.pb, [0.26, 0.13, 0.02], [0.31, 0.04, 0.03], 0.07, 0.065, c.band, [0, 0, -1]);
      c.pb.box([0.07, 0.07, 0.07], [0.315, 0.01, 0.03], c.crown, { rot: [0.4, 0.3, 0.2] });
      band(c, cr, -0.05, -0.01, c.band, 0.008);
      extras(c, cr, -0.03);
    },
  },
  {
    id: 'wear_hat_party_crown', name: 'Crown-shaped party hat', mass: 0.03, crown: PAL.gold, band: PAL.paintRed, trim: PAL.paintBlue, tags: ['comic'],
    draw: (c) => {
      // a paper ring with walls on both sides so the inside reads too
      const o = CB(0.42, 0.4, 0.04), i = CB(0.4, 0.38, 0.04);
      loft(c.pb, o, o, -0.05, 0.05, c.crown, { capTop: false, capBottom: false });
      loft(c.pb, [...i].reverse(), [...i].reverse(), -0.05, 0.05, shade(c.crown, -0.15), { capTop: false, capBottom: false });
      loft(c.pb, o, i, 0.05, 0.05, c.crown, { capTop: false, capBottom: false });
      const pts: [number, number, number][] = [];
      for (const x of [-0.14, 0, 0.14]) pts.push([x, -0.2, 0]);
      for (const x of [-0.14, 0, 0.14]) pts.push([x, 0.2, Math.PI]);
      for (const z of [-0.09, 0.09]) pts.push([0.21, z, Math.PI / 2], [-0.21, z, -Math.PI / 2]);
      for (const [x, z, yaw] of pts) {
        c.pb.push([x, 0.05, z], [0, yaw, 0]);
        c.pb.tri([0.055, 0, 0], [-0.055, 0, 0], [0, 0.09, 0], c.crown);
        c.pb.tri([-0.055, 0, 0.004], [0.055, 0, 0.004], [0, 0.09, 0.004], shade(c.crown, -0.15));
        c.pb.pop();
      }
      for (const [x, k] of [[-0.14, c.trim], [0, c.band], [0.14, TRIM.leafGreen]] as const) c.pb.box([0.03, 0.03, 0.012], [x, 0.0, -0.205], k, { rot: [0, 0, Math.PI / 4] });
      return undefined;
    },
  },
];

export const hats: KitEntry<WearOptions>[] = HATS.map(hat);
