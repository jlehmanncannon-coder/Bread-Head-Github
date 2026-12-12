import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { buildHouse, win } from './house';
import {
  Bld,
  barrel,
  beam,
  bed,
  chicken,
  door,
  fence,
  frontPorch,
  gableRoof,
  hayBale,
  ladder,
  poly,
  shedInfill,
  shedRoof,
  shell,
  stove,
  table,
  trough,
  woodpile,
} from './lib';
import type { Opening } from './lib';

const CAT = 'building/rural/ranch';

export interface SizeOpts {
  w: number;
  d: number;
  doorOpen: number;
}

/** A steer skull, the Big Lonesome's favourite ornament. Faces -Z. */
export function skull(pb: PartBuilder, x: number, y: number, z: number, s = 1): void {
  const bone = PAL.chalk;
  pb.push([x, y, z], [0, 0, 0], [s, s, s]);
  pb.box([0.22, 0.3, 0.08], [0, 0, 0], bone);
  pb.box([0.14, 0.14, 0.08], [0, -0.2, -0.01], bone);
  pb.box([0.05, 0.05, 0.02], [-0.06, 0.04, -0.045], PAL.ink);
  pb.box([0.05, 0.05, 0.02], [0.06, 0.04, -0.045], PAL.ink);
  pb.box([0.3, 0.06, 0.06], [-0.24, 0.12, 0], bone, { rot: [0, 0, 0.35] });
  pb.box([0.3, 0.06, 0.06], [0.24, 0.12, 0], bone, { rot: [0, 0, -0.35] });
  pb.box([0.06, 0.14, 0.06], [-0.4, 0.24, 0], bone);
  pb.box([0.06, 0.14, 0.06], [0.4, 0.24, 0], bone);
  pb.pop();
}

// ------------------------------------------------------------------ ranch house

const ranchHouse: KitEntry<SizeOpts & { porch: boolean }> = {
  id: 'rural_ranch_house',
  name: 'Ranch house (Big Lonesome)',
  category: CAT,
  tags: ['ranch', 'house', 'big_lonesome', 'enterable'],
  variants: [
    { id: 'wide', name: 'Wide', options: { w: 13, d: 8 } },
    { id: 'open', name: 'Door open', options: { doorOpen: 1 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_ranch_house', seed);
    const rng = B.rng;
    const w = options.w ?? 10;
    const d = options.d ?? 7;
    const painted = rng.chance(0.5);
    const wall = painted ? rng.pick([PAL.paintCream, PAL.paintSage, PAL.paintWhite, PAL.paintMustard]) : rng.pick([PAL.woodHoney, PAL.woodWeathered, PAL.woodPale]);
    const trim = painted ? rng.pick([PAL.paintWhite, PAL.woodDark, PAL.paintNavy]) : PAL.woodDark;
    const roof = rng.pick([PAL.shingle, PAL.tinRoof, PAL.shingleRed]);
    const dx = rng.pick([0, -w * 0.12]);
    const fy = 0.45;
    const info = buildHouse(B, {
      w,
      d,
      wallH: 2.9,
      fy,
      siding: painted ? 'clap' : 'board',
      wall,
      trim,
      frame: painted ? trim : PAL.paintCream,
      shutter: rng.pick([PAL.paintGreen, PAL.paintRed, PAL.paintNavy, PAL.woodDark]),
      roof: { kind: 'gable', rise: 1.7, color: roof, courses: roof === PAL.tinRoof ? 0 : 4, over: 0.4 },
      door: { at: dx, style: 'panel', color: rng.pick([PAL.paintRed, PAL.woodDark, PAL.paintTeal]) },
      extraDoors: [{ name: 'door_back', side: 'back', at: w * 0.25, color: PAL.woodWarm }],
      windows: [
        win('front', -w * 0.33, 0.9, 0.9, 1.2, true),
        win('front', w * 0.3, 0.9, 0.9, 1.2, true),
        win('left', -d * 0.15),
        win('right', d * 0.2),
        win('right', -d * 0.22),
        win('back', -w * 0.2),
      ],
      porch: options.porch === false ? null : { depth: 2.3, rail: true, roof, deck: PAL.woodWeathered },
      chimney: { kind: 'stone', side: 'left', z: d * 0.15 },
      doorOpen: options.doorOpen,
    });
    // interior
    table(B, w * 0.15, -d * 0.05, fy);
    stove(B, w * 0.32, d / 2 - 0.6, fy, info.roofTop - 0.3, 'stove_smoke');
    bed(B, -w / 2 + 0.8, d / 2 - 1.3, fy, 0, rng.pick([PAL.paintRed, PAL.paintBlue, PAL.velvet]));
    // porch dressing: bench and rocking chair, skull over the door
    if (options.porch !== false) {
      B.box([1.6, 0.08, 0.4], [-w * 0.33, fy + 0.45, -d / 2 - 0.4], PAL.woodWarm, 'prop');
      B.b.box([1.6, 0.4, 0.06], [-w * 0.33, fy + 0.7, -d / 2 - 0.22], PAL.woodWarm);
      for (const s of [-1, 1]) B.b.box([0.06, 0.45, 0.35], [-w * 0.33 + s * 0.7, fy + 0.22, -d / 2 - 0.4], PAL.woodDark);
      skull(B.b, dx, fy + 2.55, -d / 2 - 0.06, 0.9);
    }
    woodpile(B, w / 2 + 0.6, d * 0.2, 1.6, 0.9, Math.PI / 2);
    barrel(B, -w / 2 + 0.3, -d / 2 + 0.2, 0, PAL.woodWarm, 'cover_low');
    return B.finish({
      footprint_m: [w + 1.2, d + 2.6],
      storeys: 1,
      type: 'ranch_house',
      region_style: 'big_lonesome',
      enterable: true,
    });
  },
};

// ------------------------------------------------------------------ bunkhouse

const bunkhouse: KitEntry<SizeOpts & { bunks: number }> = {
  id: 'rural_bunkhouse',
  name: 'Bunkhouse',
  category: CAT,
  tags: ['ranch', 'bunkhouse', 'enterable'],
  variants: [{ id: 'long', name: 'Long (8 bunks)', options: { w: 15, bunks: 4 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_bunkhouse', seed);
    const rng = B.rng;
    const w = options.w ?? 11;
    const d = options.d ?? 6;
    const wall = rng.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodGrey]);
    const fy = 0.35;
    const info = buildHouse(B, {
      w,
      d,
      wallH: 2.7,
      fy,
      siding: 'board',
      wall,
      frame: PAL.woodDark,
      roof: { kind: 'gable', rise: 1.3, color: rng.pick([PAL.tinRoof, PAL.shingle]), over: 0.35 },
      door: { at: 0, color: PAL.woodDark },
      windows: [win('front', -w * 0.3, 1.0, 0.7, 0.8), win('front', w * 0.3, 1.0, 0.7, 0.8), win('back', -w * 0.25, 1.0, 0.7, 0.8), win('back', w * 0.25, 1.0, 0.7, 0.8), win('left', 0, 1.0, 0.7, 0.8)],
      chimney: { kind: 'pipe', x: w / 2 - 1.0, z: d * 0.1 },
      stoop: true,
      doorOpen: options.doorOpen,
    });
    // bunk beds along the back wall
    const nb = options.bunks ?? Math.max(2, Math.floor(w / 4));
    for (let i = 0; i < nb; i++) {
      const x = -w / 2 + 1.2 + i * ((w - 3.2) / Math.max(1, nb - 1)) * (nb > 1 ? 1 : 0);
      if (Math.abs(x - (w / 2 - 1.0)) < 1.2) continue;
      const z = d / 2 - 1.15;
      for (const yy of [0, 1.05]) {
        B.b.box([1.95, 0.12, 0.9], [x, fy + 0.4 + yy, z], PAL.woodDark);
        B.b.box([1.8, 0.1, 0.8], [x, fy + 0.5 + yy, z], rng.pick([PAL.paintRed, PAL.cloth, PAL.paintBlue, PAL.canvas]));
      }
      for (const s of [-1, 1]) B.b.box([0.08, 1.8, 0.08], [x + s * 0.95, fy + 0.9, z - 0.4], PAL.woodDark);
      B.col([x, fy + 0.9, z], [1.95, 1.8, 0.9], 'prop');
    }
    table(B, -w * 0.1, -0.3, fy, 2.2, 0.8);
    // wash bench outside, and the dinner triangle
    B.box([1.6, 0.08, 0.5], [w * 0.3, 0.85, -d / 2 - 0.4], PAL.woodWarm, 'prop');
    for (const s of [-1, 1]) B.b.box([0.08, 0.85, 0.4], [w * 0.3 + s * 0.7, 0.42, -d / 2 - 0.4], PAL.woodDark);
    B.b.prism(0.2, 0.12, 8, [w * 0.3 - 0.3, 0.95, -d / 2 - 0.4], PAL.tin, { radiusTop: 0.24 });
    B.b.box([0.4, 0.5, 0.03], [w * 0.3 + 0.3, 1.9, -d / 2 - 0.03], PAL.glass);
    B.b.box([0.48, 0.58, 0.02], [w * 0.3 + 0.3, 1.9, -d / 2 - 0.015], PAL.woodDark);
    const tx = -w / 2 - 0.9;
    const tz = -d / 2 - 0.6;
    B.post(tx, tz, 0, 2.4, 0.12, PAL.woodDark, 'prop');
    B.b.box([0.5, 0.08, 0.08], [tx + 0.25, 2.3, tz], PAL.woodDark);
    for (const a of [0, 2.09, 4.19]) B.b.box([0.36, 0.03, 0.03], [tx + 0.45 + Math.sin(a) * 0.1, 1.95 + Math.cos(a) * 0.1, tz], PAL.iron, { rot: [0, 0, a + Math.PI / 2] });
    barrel(B, w / 2 + 0.4, -d / 2 + 0.5);
    void info;
    return B.finish({ footprint_m: [w + 2, d + 1.6], storeys: 1, type: 'bunkhouse', region_style: 'big_lonesome', enterable: true, beds: nb * 2 });
  },
};

// ------------------------------------------------------------------ big barn

/** Gambrel roof over a box W (x) by D (z), ridge along Z, starting at wall top y. Returns ridge height. */
function gambrel(B: Bld, W: number, D: number, y: number, color: number, gableColor: number, trim: number, opts: { over?: number; overEnd?: number; r1?: number; r2?: number } = {}): { ridge: number; knee: [number, number] } {
  const over = opts.over ?? 0.4;
  const overEnd = opts.overEnd ?? 0.4;
  const r1 = opts.r1 ?? W * 0.28;
  const r2 = opts.r2 ?? W * 0.14;
  const kx = W * 0.3;
  const th = 0.14;
  const len = D + overEnd * 2;
  const e: [number, number] = [W / 2, y];
  const k: [number, number] = [kx, y + r1];
  const r: [number, number] = [0, y + r1 + r2];
  // extend eave down the lower slope by `over`
  const lx = e[0] - k[0];
  const ly = k[1] - e[1];
  const ll = Math.hypot(lx, ly);
  const ee: [number, number] = [e[0] + (lx / ll) * over, e[1] - (ly / ll) * over];
  for (const s of [-1, 1]) {
    const n1x = (s * ly) / ll;
    const n1y = lx / ll;
    beam(B.b, [s * ee[0] + (n1x * th) / 2, ee[1] + (n1y * th) / 2, 0], [s * k[0] + (n1x * th) / 2, k[1] + (n1y * th) / 2, 0], len, color, th);
    const ux = k[0] - r[0];
    const uy = r[1] - k[1];
    const ul = Math.hypot(ux, uy);
    const n2x = (s * uy) / ul;
    const n2y = ux / ul;
    beam(B.b, [s * (k[0] + 0.05) + (n2x * th) / 2, k[1] - 0.02 + (n2y * th) / 2, 0], [(n2x * th) / 2, r[1] + (n2y * th) / 2, 0], len, color, th);
    // gable infill front and back
    for (const zs of [-1, 1]) {
      const z = (zs * D) / 2;
      const pts: Vec3[] = [
        [-e[0], e[1], z],
        [e[0], e[1], z],
        [k[0], k[1], z],
        [0, r[1], z],
        [-k[0], k[1], z],
      ];
      if (s === 1) poly(B.b, pts, [0, 0, zs], gableColor, true, 0.15);
      // barge trim following the gambrel
      const zt = z + zs * (overEnd + 0.02);
      beam(B.b, [s * ee[0], ee[1] + th + 0.03, zt], [s * k[0], k[1] + th + 0.03, zt], 0.16, trim, 0.1);
      beam(B.b, [s * k[0], k[1] + th + 0.03, zt], [0, r[1] + th + 0.03, zt], 0.16, trim, 0.1);
    }
  }
  B.b.box([0.25, 0.16, len + 0.04], [0, r[1] + th, 0], shade(color, -0.25));
  B.col([0, y + r1 / 2, 0], [W, r1, D], 'roof');
  return { ridge: r[1] + th, knee: k };
}

const bigBarn: KitEntry<SizeOpts & { wallH: number }> = {
  id: 'rural_big_barn',
  name: 'Big barn (gambrel, hay loft)',
  category: CAT,
  tags: ['ranch', 'farm', 'barn', 'enterable'],
  variants: [
    { id: 'open', name: 'Doors open', options: { doorOpen: 1 } },
    { id: 'long', name: 'Long', options: { d: 24 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_big_barn', seed);
    const rng = B.rng;
    const W = options.w ?? 12;
    const D = options.d ?? 18;
    const H = options.wallH ?? 4.6;
    const red = rng.pick([PAL.paintBarn, PAL.paintBarn, PAL.paintRed, PAL.woodRed, PAL.woodWeathered]);
    const trim = red === PAL.woodWeathered ? PAL.woodDark : PAL.paintWhite;
    const roofC = rng.pick([PAL.shingle, PAL.slate, PAL.tinRoof, PAL.shingleRed]);
    const t = 0.2;
    B.box([W - 0.1, 0.08, D - 0.1], [0, 0.04, 0], PAL.woodDark, 'floor');
    const dw = 4.4;
    const dh = 3.9;
    const openings: Opening[] = [
      { side: 'front', at: 0, w: dw, h: dh, kind: 'door' },
      { side: 'back', at: 0, w: 1.2, h: 2.2, kind: 'door' },
    ];
    const nwin = Math.max(2, Math.round(D / 4.5));
    for (const side of ['left', 'right'] as const) {
      for (let i = 0; i < nwin; i++) {
        openings.push({ side, at: -D / 2 + (D * (i + 0.5)) / nwin, w: 0.8, h: 0.8, sill: 2.3, kind: 'window' });
      }
    }
    openings.push({ side: 'front', at: -W * 0.36, w: 0.8, h: 0.8, sill: 2.3, kind: 'window' });
    openings.push({ side: 'front', at: W * 0.36, w: 0.8, h: 0.8, sill: 2.3, kind: 'window' });
    shell(B, { w: W, d: D, h: H, t, color: red, siding: 'board', lineColor: shade(red, -0.2), trim, frame: trim, glass: PAL.glassDark, openings });
    // main doors: two leaves, hinged at the outer edges
    const open = options.doorOpen ?? 0;
    for (const [name, at, hinge] of [
      ['door_l', -dw / 4, 'min'],
      ['door_r', dw / 4, 'max'],
    ] as const) {
      door(B, { name, w: W, d: D, t, at, y0: 0.0, dw: dw / 2, dh, color: red, trim, style: 'barn', hinge, open, swing: 1.9, noCollider: true });
    }
    B.col([0, dh / 2, -D / 2 + t / 2], [dw, dh, t], 'door');
    door(B, { name: 'door_back', side: 'back', w: W, d: D, t, at: 0, y0: 0, dw: 1.2, dh: 2.2, color: red, trim, open });
    // trim band at the top of the walls and around the main door
    B.b.box([dw + 0.3, 0.2, 0.08], [0, dh + 0.1, -D / 2 - 0.03], trim);
    for (const s of [-1, 1]) B.b.box([0.16, dh, 0.08], [s * (dw / 2 + 0.08), dh / 2, -D / 2 - 0.03], trim);
    // roof
    const g = gambrel(B, W, D, H, roofC, red, trim);
    // hay loft door on the front gable, hinged on its left edge
    const ly = H + 0.35;
    const lw = 1.8;
    const lh = 1.9;
    B.b.box([lw + 0.1, lh + 0.1, 0.02], [0, ly + lh / 2, -D / 2 - 0.01], PAL.ink);
    B.b.box([lw + 0.3, 0.12, 0.08], [0, ly + lh + 0.08, -D / 2 - 0.04], trim);
    B.b.box([lw + 0.3, 0.12, 0.12], [0, ly - 0.06, -D / 2 - 0.06], trim);
    const loft = new PartBuilder();
    loft.box([lw, lh, 0.06], [lw / 2, lh / 2, 0], red);
    loft.box([lw, 0.1, 0.03], [lw / 2, 0.1, -0.04], trim);
    loft.box([lw, 0.1, 0.03], [lw / 2, lh - 0.1, -0.04], trim);
    const dl = Math.hypot(lw, lh) - 0.15;
    const da = Math.atan2(lh, lw);
    loft.box([dl, 0.1, 0.03], [lw / 2, lh / 2, -0.045], trim, { rot: [0, 0, da] });
    loft.box([dl, 0.1, 0.03], [lw / 2, lh / 2, -0.045], trim, { rot: [0, 0, -da] });
    const lp = B.part('loft_door', loft, [-lw / 2, ly, -D / 2 - 0.05], { kind: 'hinge', axis: 'y', open_rad: 1.9 });
    lp.rotation.y = 1.9 * open;
    // hay hood and pulley beam
    const ry = g.ridge;
    B.b.box([0.2, 0.2, 2.2], [0, ry - 1.15, -D / 2 - 0.9], PAL.woodDark);
    B.b.gable([2.0, 0.9, 1.7], [0, ry - 0.55, -D / 2 - 0.9], roofC, { rot: [0, Math.PI / 2, 0], endColor: red });
    B.b.box([1.75, 0.1, 0.08], [0, ry - 1.02, -D / 2 - 1.86], trim);
    B.b.prism(0.14, 0.08, 8, [0, ry - 1.35, -D / 2 - 1.75], PAL.iron, { rot: [0, 0, Math.PI / 2] });
    B.b.box([0.025, ry - 1.4 - (ly + 0.4), 0.025], [0.12, (ry - 1.4 + ly + 0.4) / 2, -D / 2 - 1.75], PAL.rope);
    B.b.box([0.3, 0.25, 0.3], [0.12, ly + 0.3, -D / 2 - 1.75], PAL.iron);
    // cupola with weathervane
    const cy = ry - 0.05;
    B.b.box([1.3, 1.0, 1.3], [0, cy + 0.5, 0], trim);
    for (const [sx, sz] of [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ] as const) {
      B.b.box(sx ? [0.02, 0.6, 0.8] : [0.8, 0.6, 0.02], [sx * 0.66, cy + 0.5, sz * 0.66], PAL.ink);
    }
    B.b.prism(1.15, 0.7, 4, [0, cy + 1.35, 0], roofC, { radiusTop: 0, phase: Math.PI / 4 });
    B.b.box([0.04, 0.9, 0.04], [0, cy + 2.1, 0], PAL.iron);
    B.b.box([0.7, 0.03, 0.03], [0, cy + 2.2, 0], PAL.iron);
    B.b.box([0.03, 0.03, 0.7], [0, cy + 2.2, 0], PAL.iron);
    // the rooster
    B.b.box([0.1, 0.22, 0.4], [0, cy + 2.55, 0], PAL.iron);
    B.b.box([0.08, 0.3, 0.12], [0, cy + 2.7, 0.18], PAL.iron);
    B.b.box([0.08, 0.14, 0.12], [0, cy + 2.72, -0.2], PAL.iron);
    // interior: loft over the back half, ladder, stalls along the left wall
    const loftY = H - 0.2;
    const lz0 = 0;
    B.box([W - 2 * t, 0.15, D / 2 - t], [0, loftY, lz0 + (D / 2 - t) / 2], PAL.woodWarm, 'floor');
    for (let x = -W / 2 + 2; x < W / 2 - 1; x += 3) B.post(x, lz0 + 0.1, 0, loftY - 0.07, 0.2, PAL.woodDark, 'prop');
    ladder(B, W * 0.2, lz0 - 0.15, 0, loftY + 0.9, PAL.woodDark);
    const brng = rng.fork('bales');
    for (let i = 0; i < 7; i++) hayBale(B, brng.range(-W / 2 + 1, W / 2 - 1), brng.range(1.2, D / 2 - 1), loftY + 0.075 + (i > 4 ? 0.45 : 0), brng.chance(0.5) ? 0 : Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const z = -D / 2 + 2 + i * 3;
      B.box([2.6, 1.4, 0.1], [-W / 2 + 1.5, 0.7, z + 1.5], PAL.woodWarm, 'wall');
    }
    hayBale(B, W / 2 - 1, -D / 2 + 1.5, 0);
    hayBale(B, W / 2 - 1, -D / 2 + 1.5, 0.45, 0.3);
    trough(B, -W / 2 - 0.6, -D / 2 + 3, 2.2, Math.PI / 2);
    B.anchor('door', [0, 0, -D / 2 - 1.0]);
    B.anchor('interior', [0, 0.08, -D / 4]);
    B.anchor('loft', [0, loftY + 0.075, D / 4]);
    B.anchor('loft_door', [0, ly, -D / 2 + 0.4]);
    B.anchor('weathervane', [0, cy + 2.2, 0]);
    return B.finish({ footprint_m: [W + 1.2, D + 1.2], storeys: 2, type: 'barn_big', region_style: 'buttermilk_valley', enterable: true, storey_height_m: H });
  },
};

// ------------------------------------------------------------------ small barn

const smallBarn: KitEntry<SizeOpts> = {
  id: 'rural_small_barn',
  name: 'Small barn with lean-to',
  category: CAT,
  tags: ['ranch', 'farm', 'barn', 'enterable'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_small_barn', seed);
    const rng = B.rng;
    const W = options.w ?? 7;
    const D = options.d ?? 9;
    const H = 3.4;
    const t = 0.16;
    const wall = rng.pick([PAL.woodWeathered, PAL.paintRed, PAL.woodRed, PAL.woodGrey]);
    const trim = wall === PAL.paintRed ? PAL.paintCream : PAL.woodDark;
    const roof = rng.pick([PAL.tinRoof, PAL.shingle, PAL.rust]);
    B.box([W - 0.1, 0.06, D - 0.1], [0, 0.03, 0], PAL.woodDark, 'floor');
    const dw = 2.8;
    const dh = 2.8;
    shell(B, {
      w: W,
      d: D,
      h: H,
      t,
      color: wall,
      siding: 'board',
      trim,
      frame: trim,
      openings: [
        { side: 'front', at: 0, w: dw, h: dh, kind: 'door' },
        { side: 'left', at: 0, w: 0.7, h: 0.7, sill: 1.8, kind: 'window' },
        { side: 'back', at: W * 0.25, w: 0.7, h: 0.7, sill: 1.8, kind: 'window' },
      ],
    });
    const open = options.doorOpen ?? 0;
    door(B, { name: 'door_l', w: W, d: D, t, at: -dw / 4, y0: 0, dw: dw / 2, dh, color: wall, trim, style: 'barn', hinge: 'min', open, noCollider: true, swing: 1.9 });
    door(B, { name: 'door_r', w: W, d: D, t, at: dw / 4, y0: 0, dw: dw / 2, dh, color: wall, trim, style: 'barn', hinge: 'max', open, noCollider: true, swing: 1.9 });
    B.col([0, dh / 2, -D / 2 + t / 2], [dw, dh, t], 'door');
    gableRoof(B, { w: W, d: D, y: H, rise: 2.3, color: roof, gableColor: wall, axis: 'z', over: 0.35, overEnd: 0.35 });
    // loft opening in the gable
    B.b.box([1.0, 1.0, 0.04], [0, H + 0.75, -D / 2 - 0.02], PAL.ink);
    B.b.box([1.2, 0.1, 0.1], [0, H + 1.3, -D / 2 - 0.05], trim);
    B.b.box([0.12, 0.12, 1.0], [0, H + 1.95, -D / 2 - 0.4], PAL.woodDark);
    hayBale(B, 0.0, -D / 2 + 0.6, H - 0.3);
    B.box([W - 2 * t, 0.12, D / 2], [0, H - 0.36, -D / 4], PAL.woodWarm, 'floor');
    // lean-to on the right: open-fronted, shed roof
    const lw = 3.2;
    const lx = W / 2 + lw / 2;
    for (const z of [-D / 2 + 0.15, 0, D / 2 - 0.15]) B.post(W / 2 + lw - 0.12, z, 0, 2.2, 0.16, PAL.woodDark, 'prop');
    B.b.push([lx, 0, 0], [0, Math.PI / 2, 0]);
    shedRoof(B, { w: D, d: lw, yLow: 2.2, yHigh: 3.1, color: roof, over: 0.25, noCollide: true, flip: true });
    B.b.pop();
    B.col([lx, 2.65, 0], [lw, 0.9, D], 'roof');
    B.box([lw, 1.0, 0.1], [lx, 0.5, D / 2 - 0.1], wall, 'cover_low');
    woodpile(B, lx + 0.4, D / 2 - 0.8, 2.2, 1.0);
    // a small wagon-wheel leaning on the wall
    B.b.prism(0.6, 0.08, 10, [W / 2 + 0.25, 0.62, -D / 4], PAL.woodDark, { rot: [0, 0, Math.PI / 2 - 0.15] });
    B.b.prism(0.12, 0.14, 6, [W / 2 + 0.3, 0.62, -D / 4], PAL.iron, { rot: [0, 0, Math.PI / 2 - 0.15] });
    hayBale(B, -W / 2 + 1, D / 2 - 1, 0);
    B.anchor('door', [0, 0, -D / 2 - 1.0]);
    B.anchor('interior', [0, 0.06, 0]);
    return B.finish({ footprint_m: [W + lw + 0.4, D + 0.8], storeys: 1, type: 'barn_small', region_style: 'big_lonesome', enterable: true });
  },
};

// ------------------------------------------------------------------ stable block

const stableBlock: KitEntry<SizeOpts & { stalls: number }> = {
  id: 'rural_stable_block',
  name: 'Stable block (player-owned, breeding)',
  category: CAT,
  tags: ['ranch', 'stable', 'horses', 'breeding', 'enterable'],
  variants: [
    { id: 'six', name: 'Six stalls', options: { stalls: 6 } },
    { id: 'open', name: 'Doors open', options: { doorOpen: 1 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_stable_block', seed);
    const rng = B.rng;
    const n = Math.max(2, Math.min(8, Math.round(options.stalls ?? 4)));
    const sw = 3.6;
    const tackW = 3.4;
    const W = n * sw + tackW;
    const D = options.d ?? 4.4;
    const walk = 2.6;
    const H = 3.1;
    const t = 0.16;
    const wall = rng.pick([PAL.woodHoney, PAL.paintBarn, PAL.woodWeathered, PAL.paintCream]);
    const trim = wall === PAL.paintCream ? PAL.paintGreen : wall === PAL.paintBarn ? PAL.paintWhite : PAL.woodDark;
    const roof = rng.pick([PAL.shingle, PAL.shingleRed, PAL.tinRoof]);
    const doorC = wall === PAL.paintCream ? PAL.paintGreen : shade(wall, -0.3);
    const open = options.doorOpen ?? 0;
    const x0 = -W / 2;
    const stallX = (i: number) => x0 + tackW + sw * (i + 0.5);
    // floors: tack room boards, stall straw
    B.box([tackW - t, 0.06, D - 2 * t], [x0 + tackW / 2, 0.03, 0], PAL.woodWarm, 'floor');
    for (let i = 0; i < n; i++) B.box([sw - 0.1, 0.05, D - 2 * t], [stallX(i), 0.025, 0], shade(PAL.hay, -0.08), 'floor');
    // walls
    const openings: Opening[] = [{ side: 'front', at: x0 + tackW / 2, w: 1.0, h: 2.1, kind: 'door' }];
    for (let i = 0; i < n; i++) {
      openings.push({ side: 'front', at: stallX(i), w: 1.3, h: 2.3, kind: 'gap' });
      openings.push({ side: 'back', at: stallX(i), w: 0.6, h: 0.5, sill: 2.1, kind: 'window' });
    }
    openings.push({ side: 'left', at: 0, w: 0.7, h: 0.8, sill: 1.1, kind: 'window' });
    shell(B, { w: W, d: D, h: H, t, color: wall, siding: 'board', trim, frame: trim, openings });
    // stall half-doors (horse can look out over them)
    for (let i = 0; i < n; i++) {
      const name = `stall_door_${i + 1}`;
      door(B, { name, w: W, d: D, t, at: stallX(i), y0: 0, dw: 1.3, dh: 1.35, color: doorC, trim: shade(doorC, -0.3), style: 'barn', hinge: 'min', open, noCollider: true });
      B.col([stallX(i), 0.675, -D / 2 + t / 2], [1.3, 1.35, t], 'door');
      // trim around the stall opening
      B.b.box([1.5, 0.12, 0.06], [stallX(i), 2.36, -D / 2 - 0.03], trim);
      for (const s of [-1, 1]) B.b.box([0.08, 2.3, 0.06], [stallX(i) + s * 0.69, 1.15, -D / 2 - 0.03], trim);
      // name board above each stall
      B.b.box([0.9, 0.24, 0.04], [stallX(i), 2.62, -D / 2 - 0.02], PAL.paintCream);
      B.b.box([0.5, 0.06, 0.01], [stallX(i), 2.62, -D / 2 - 0.045], PAL.ink);
      B.anchor(`stall_${i + 1}`, [stallX(i), 0.05, 0.2]);
      B.anchor(`stall_${i + 1}_door`, [stallX(i), 0, -D / 2 - 0.9]);
      // hay rack and water bucket on the back wall
      B.b.box([1.0, 0.5, 0.35], [stallX(i) + 0.8, 1.5, D / 2 - t - 0.2], PAL.woodDark);
      B.b.box([0.9, 0.2, 0.3], [stallX(i) + 0.8, 1.75, D / 2 - t - 0.2], PAL.hay);
      B.b.prism(0.18, 0.3, 8, [stallX(i) - 1.1, 0.55, D / 2 - t - 0.22], PAL.woodWarm, { capColor: PAL.paintTeal });
    }
    // partitions: solid lower boards, bars above
    for (let i = 0; i <= n; i++) {
      const x = x0 + tackW + sw * i;
      const zl = D - 2 * t;
      if (i === 0) {
        B.box([0.12, H, zl], [x, H / 2, 0], wall, 'wall');
        continue;
      }
      B.box([0.1, 1.4, zl], [x, 0.7, 0], shade(wall, -0.1), 'wall');
      B.b.box([0.12, 0.1, zl], [x, 2.25, 0], PAL.woodDark);
      for (let k = 1; k < 6; k++) B.b.box([0.04, 0.85, 0.04], [x, 1.82, -zl / 2 + (zl * k) / 6], PAL.iron);
      B.col([x, 1.82, 0], [0.1, 0.85, zl], 'wall');
    }
    // tack room: door, saddles, bench
    door(B, { name: 'door', w: W, d: D, t, at: x0 + tackW / 2, y0: 0, color: doorC, style: 'plank', open });
    for (let k = 0; k < 3; k++) {
      const z = -D / 2 + 1.0 + k * 1.1;
      const x = x0 + t + 0.25;
      B.b.box([0.5, 0.06, 0.06], [x, 1.3, z], PAL.woodDark);
      B.b.box([0.45, 0.22, 0.5], [x + 0.05, 1.45, z], rng.pick([PAL.leather, PAL.leatherDark, PAL.woodRed]), { rot: [0, Math.PI / 2, 0] });
      B.b.box([0.06, 0.35, 0.3], [x + 0.25, 1.2, z], PAL.leatherDark);
    }
    B.col([x0 + t + 0.3, 1.3, -D / 2 + 2.1], [0.6, 0.6, 3.2], 'prop');
    B.box([1.4, 0.45, 0.45], [x0 + tackW / 2, 0.25, D / 2 - t - 0.3], PAL.woodWarm, 'prop');
    for (let k = 0; k < 4; k++) B.b.box([0.12, 0.35, 0.06], [x0 + tackW - 0.4 - k * 0.35, 1.7, D / 2 - t - 0.04], PAL.leatherDark);
    // roof over the stalls and the shed-row walkway in front
    gableRoof(B, { w: W, d: D, y: H, rise: 1.7, color: roof, gableColor: wall, over: 0.25, overEnd: 0.4, courses: roof === PAL.tinRoof ? 0 : 3 });
    frontPorch(B, { w: W, z: -D / 2, depth: walk, floorY: 0, roofY: 2.75, wallTopY: H + 0.05, color: PAL.woodWeathered, post: trim === PAL.paintWhite ? PAL.paintWhite : PAL.woodDark, roof });
    // vent cupolas
    for (const cx of [-W / 4, W / 4]) {
      B.b.box([0.9, 0.7, 0.9], [cx, H + 1.85, 0], trim === PAL.paintGreen ? PAL.paintCream : trim);
      B.b.box([0.92, 0.3, 0.92], [cx, H + 1.95, 0], PAL.ink);
      B.b.prism(0.8, 0.5, 4, [cx, H + 2.45, 0], roof, { radiusTop: 0, phase: Math.PI / 4 });
    }
    // sign over the walkway
    const sy = 3.25;
    B.b.box([3.6, 0.6, 0.08], [0, sy + 0.15, -D / 2 - walk - 0.05], PAL.paintCream);
    B.b.box([3.75, 0.72, 0.05], [0, sy + 0.15, -D / 2 - walk - 0.0], PAL.woodDark);
    drawText(B.b, 'STABLES', { height: 0.36, center: [0, sy + 0.15, -D / 2 - walk - 0.095], color: PAL.signRed, maxWidth: 3.3 });
    for (const s of [-1, 1]) B.b.box([0.08, 0.5, 0.08], [s * 1.6, 2.95, -D / 2 - walk + 0.12], PAL.woodDark);
    // hitching rail and trough
    const hz = -D / 2 - walk - 1.4;
    for (const s of [-1, 1]) B.post(W * 0.18 + s * 1.5, hz, 0, 1.1, 0.14, PAL.woodDark, 'prop');
    B.box([3.2, 0.1, 0.1], [W * 0.18, 1.05, hz], PAL.woodWarm);
    trough(B, -W * 0.2, hz, 2.4);
    B.anchor('door', [x0 + tackW / 2, 0, -D / 2 - 0.9]);
    B.anchor('interior', [x0 + tackW / 2, 0.06, 0]);
    B.anchor('hitch', [W * 0.18, 0, hz - 0.6]);
    return B.finish({
      footprint_m: [W + 0.8, D + walk + 2.2],
      storeys: 1,
      type: 'stable_block',
      region_style: 'big_lonesome',
      enterable: true,
      stalls: n,
      stall_size_m: [sw, D - 2 * t],
      tack_room: true,
    });
  },
};

// ------------------------------------------------------------------ outhouse

const outhouse: KitEntry<{ doorOpen: number; lean: number }> = {
  id: 'rural_outhouse',
  name: 'Outhouse',
  category: CAT,
  tags: ['ranch', 'farm', 'outhouse', 'classic', 'enterable'],
  variants: [{ id: 'open', name: 'Occupied? Door open', options: { doorOpen: 0.8 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_outhouse', seed);
    const rng = B.rng;
    const w = 1.3;
    const d = 1.3;
    const fy = 0.15;
    const wall = rng.pick([PAL.woodWeathered, PAL.woodGrey, PAL.woodHoney, PAL.paintSage]);
    B.box([w + 0.1, fy, d + 0.1], [0, fy / 2, 0], PAL.woodDark, 'floor');
    shell(B, { w, d, h: 2.1, y0: fy, t: 0.08, color: wall, siding: 'plank', openings: [{ side: 'front', at: 0, w: 0.72, h: 1.9, kind: 'door' }], frame: shade(wall, -0.3) });
    shedRoof(B, { w, d, yLow: fy + 2.1, yHigh: fy + 2.45, color: rng.pick([PAL.tinRoof, PAL.shingle, PAL.woodDark]), over: 0.15 });
    shedInfill(B, w, d, fy + 2.1, fy + 2.45, 0.08, wall);
    B.box([w, 0.35, 0.08], [0, fy + 2.1 + 0.175, d / 2 - 0.04], wall);
    door(B, { w, d, t: 0.08, at: 0, y0: fy, dw: 0.72, dh: 1.9, color: shade(wall, -0.15), style: 'crescent', open: options.doorOpen ?? 0 });
    // the throne
    B.box([w - 0.16, 0.45, 0.5], [0, fy + 0.225, d / 2 - 0.33], PAL.woodWarm, 'prop');
    B.b.box([0.28, 0.02, 0.22], [0, fy + 0.455, d / 2 - 0.33], PAL.ink);
    B.b.box([0.12, 0.14, 0.1], [0.4, fy + 0.8, d / 2 - 0.12], PAL.paintCream); // the catalogue
    B.anchor('door', [0, 0, -d / 2 - 0.6]);
    B.anchor('interior', [0, fy, 0.05]);
    return B.finish({ footprint_m: [w + 0.3, d + 0.3], storeys: 1, type: 'outhouse', region_style: 'territory', enterable: true });
  },
};

// ------------------------------------------------------------------ chicken coop

const chickenCoop: KitEntry<{ w: number; run: boolean; doorOpen: number }> = {
  id: 'rural_chicken_coop',
  name: 'Chicken coop with run',
  category: CAT,
  tags: ['ranch', 'farm', 'coop'],
  variants: [{ id: 'norun', name: 'No run', options: { run: false } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_chicken_coop', seed);
    const rng = B.rng;
    const w = options.w ?? 2.6;
    const d = 1.9;
    const leg = 0.55;
    const wall = rng.pick([PAL.paintRed, PAL.woodWeathered, PAL.paintCream, PAL.paintMustard, PAL.woodHoney]);
    const trim = wall === PAL.paintCream || wall === PAL.paintMustard ? PAL.paintRed : PAL.paintWhite;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.post(sx * (w / 2 - 0.1), sz * (d / 2 - 0.1), 0, leg, 0.12, PAL.woodDark, 'prop');
    B.box([w, 0.1, d], [0, leg + 0.05, 0], PAL.woodDark, 'floor');
    const y0 = leg + 0.1;
    shell(B, {
      w,
      d,
      h: 1.4,
      y0,
      t: 0.08,
      color: wall,
      siding: 'board',
      lineStep: 0.35,
      trim,
      frame: trim,
      openings: [
        { side: 'front', at: -w * 0.22, w: 0.6, h: 1.1, kind: 'door' },
        { side: 'front', at: w * 0.28, w: 0.28, h: 0.32, kind: 'gap' },
        { side: 'back', at: 0, w: 0.5, h: 0.35, sill: 0.8, kind: 'window' },
      ],
    });
    shedRoof(B, { w, d, yLow: y0 + 1.4, yHigh: y0 + 1.85, color: rng.pick([PAL.tinRoof, PAL.shingle, PAL.shingleRed]), over: 0.2 });
    shedInfill(B, w, d, y0 + 1.4, y0 + 1.85, 0.08, wall);
    B.box([w, 0.45, 0.08], [0, y0 + 1.625, d / 2 - 0.04], wall);
    door(B, { w, d, t: 0.08, at: -w * 0.22, y0, dw: 0.6, dh: 1.1, color: trim, style: 'plank', open: options.doorOpen ?? 0, noCollider: true });
    B.b.box([0.3, 0.34, 0.02], [w * 0.28, y0 + 0.16, -d / 2 + 0.02], PAL.ink);
    // hen ramp with cleats
    const rp0: Vec3 = [w * 0.28, y0, -d / 2 - 0.05];
    const rp1: Vec3 = [w * 0.28, 0.02, -d / 2 - 1.1];
    beam(B.b, rp0, rp1, 0.3, PAL.woodWarm, 0.04);
    for (let k = 1; k < 5; k++) {
      const f = k / 5;
      B.b.box([0.3, 0.03, 0.03], [w * 0.28, rp0[1] + (rp1[1] - rp0[1]) * f + 0.03, rp0[2] + (rp1[2] - rp0[2]) * f], PAL.woodDark);
    }
    // nest box on the right side with a hinged lid
    const nx = w / 2 + 0.25;
    B.box([0.5, 0.45, d * 0.7], [nx, y0 + 0.35, 0], wall, 'prop');
    const lid = new PartBuilder();
    lid.box([0.62, 0.05, d * 0.74], [0.31, 0, 0], shade(trim, -0.1), { rot: [0, 0, -0.45] });
    const lp = B.part('nest_lid', lid, [w / 2, y0 + 0.72, 0], { kind: 'hinge', axis: 'z', open_rad: 1.2 });
    lp.rotation.z = 0;
    B.col([0, y0 + 0.7, 0], [w, 1.4, d], 'wall');
    // run
    const chick = rng.fork('chickens');
    if (options.run !== false) {
      const rx0 = -w / 2 - 0.1;
      const rx1 = w / 2 + 2.6;
      const rz0 = -d / 2 - 3.2;
      const rz1 = -d / 2 - 0.1;
      fence(B, rx0, rz1, rx0, rz0, 1.0, PAL.woodWeathered, 'cover_low');
      fence(B, rx0, rz0, rx1, rz0, 1.0, PAL.woodWeathered, 'cover_low', [[1.6, 2.5]]);
      fence(B, rx1, rz0, rx1, rz1 + 1.8, 1.0, PAL.woodWeathered, 'cover_low');
      B.b.box([0.9, 0.04, 0.4], [(rx0 + rx1) / 2 + 0.4, 0.15, rz0 + 0.8], PAL.woodWarm);
    }
    for (let i = 0; i < 5; i++) {
      chicken(B.b, chick.range(-w / 2 + 0.3, w / 2 + 2), chick.range(-d / 2 - 2.8, -d / 2 - 1.4), chick.range(0, 6.28), chick.pick([PAL.paintWhite, PAL.paintWhite, PAL.woodRed, PAL.ink]));
    }
    chicken(B.b, w * 0.28, -d / 2 - 0.6, Math.PI, PAL.woodRed, 0.3);
    B.anchor('door', [-w * 0.22, 0, -d / 2 - 0.6]);
    B.anchor('eggs', [nx, y0 + 0.5, 0]);
    B.anchor('chickens', [w * 0.4, 0, -d / 2 - 1.8]);
    return B.finish({ footprint_m: [w + 3, d + 3.4], storeys: 1, type: 'chicken_coop', region_style: 'territory', enterable: false });
  },
};

export const ranchEntries: KitEntry<any>[] = [ranchHouse, bunkhouse, bigBarn, smallBarn, stableBlock, outhouse, chickenCoop];
