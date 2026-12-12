import { PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { win } from './house';
import {
  Bld,
  barrel,
  beam,
  bed,
  chimney,
  deck,
  door,
  frontPorch,
  gableRoof,
  ladder,
  shedInfill,
  shedRoof,
  shell,
  steps,
  stovePipe,
  table,
  woodpile,
} from './lib';
import type { Opening, RegionStyle } from './lib';

const CAT = 'building/rural/wild';

/** Mounted antlers (elk-ish), facing -Z. */
export function antlers(pb: PartBuilder, x: number, y: number, z: number, s = 1, color: number = PAL.chalk, yaw = 0): void {
  pb.push([x, y, z], [0, yaw, 0], [s, s, s]);
  pb.box([0.3, 0.24, 0.06], [0, 0, 0.02], PAL.woodDark);
  for (const sx of [-1, 1]) {
    beam(pb, [sx * 0.06, 0.05, 0], [sx * 0.45, 0.5, 0], 0.05, color);
    beam(pb, [sx * 0.2, 0.22, 0], [sx * 0.15, 0.5, 0], 0.04, color);
    beam(pb, [sx * 0.33, 0.37, 0], [sx * 0.32, 0.65, 0], 0.04, color);
    beam(pb, [sx * 0.45, 0.5, 0], [sx * 0.62, 0.62, 0], 0.04, color);
  }
  pb.pop();
}

/** A stretched pelt on a hoop, flat against a wall facing -Z. */
function pelt(pb: PartBuilder, x: number, y: number, z: number, color: number, s = 1): void {
  pb.push([x, y, z], [0, 0, 0], [s, s, s]);
  pb.box([0.5, 0.5, 0.03], [0, 0, 0], color, { rot: [0, 0, Math.PI / 4] });
  pb.box([0.2, 0.25, 0.03], [0, 0.42, 0], color);
  for (const [a, b] of [
    [-0.45, 0],
    [0.45, 0],
    [0, -0.45],
  ] as const)
    pb.box([0.04, 0.04, 0.05], [a, b, -0.01], PAL.woodPale);
  pb.pop();
}

export type Condition = 'good' | 'abandoned' | 'burnt';

export interface CabinOpts {
  w: number;
  d: number;
  condition: Condition;
  doorOpen: number;
  porch: boolean;
}

/** Shared log cabin generator for the cabin family. */
export function logCabin(id: string, options: Partial<CabinOpts>, seed: number, region: RegionStyle = 'whisperpines') {
  const B = new Bld(id, seed);
  const rng = B.rng;
  const cond = options.condition ?? 'good';
  const w = options.w ?? 6.4;
  const d = options.d ?? 5.2;
  const fy = 0.3;
  const H = 2.4;
  const t = 0.26;
  const burnt = cond === 'burnt';
  const old = cond !== 'good';
  const logC = burnt ? PAL.coal : old ? rng.pick([PAL.woodWeathered, PAL.woodGrey]) : rng.pick([PAL.woodWarm, PAL.woodHoney, PAL.woodRed]);
  const roofC = old ? PAL.woodGrey : rng.pick([PAL.shingle, PAL.woodDark, PAL.shingleRed]);
  B.box([w + 0.1, fy, d + 0.1], [0, fy / 2, 0], burnt ? PAL.stoneDark : PAL.stoneGrey, 'floor');
  B.b.box([w - 2 * t, 0.02, d - 2 * t], [0, fy + 0.01, 0], burnt ? PAL.ink : PAL.woodWarm);
  const openings: Opening[] = [
    { side: 'front', at: 0, w: 1.0, h: 2.0, kind: 'door' },
    win('front', -w * 0.3, 0.9, 0.7, 0.8, !old),
    win('front', w * 0.3, 0.9, 0.7, 0.8, !old),
    win('right', 0, 0.9, 0.7, 0.8),
    win('back', w * 0.2, 0.9, 0.7, 0.8),
  ];
  shell(B, {
    w,
    d,
    h: H,
    y0: fy,
    t,
    color: logC,
    siding: 'log',
    glass: burnt || cond === 'abandoned' ? PAL.ink : PAL.glassDark,
    frame: burnt ? PAL.ironDark : PAL.woodDark,
    shutter: old ? PAL.woodGrey : rng.pick([PAL.paintGreen, PAL.paintRed, PAL.woodDark]),
    openings,
    missing: cond === 'abandoned' ? 0.12 : 0,
    sideH: burnt ? { front: 2.1, back: 1.2, left: 0.9, right: 1.5 } : undefined,
    logExt: 0.24,
  });
  const wallTop = fy + H;
  // chimney: stone, outside the left gable. The burnt cabin keeps its chimney (they always do).
  chimney(B, -w / 2 - 0.4, 0, 0, wallTop + 1.9, burnt ? shade(PAL.stoneGrey, -0.25) : PAL.stoneLight, 0.75, burnt ? 'smoke' : 'chimney_smoke');
  B.b.box([0.9, 1.0, 0.9], [-w / 2 - 0.4, 0.5, 0], PAL.stoneGrey);
  if (!burnt) {
    gableRoof(B, {
      w,
      d,
      y: wallTop,
      rise: 1.6,
      color: roofC,
      gableColor: logC,
      over: 0.4,
      overEnd: 0.45,
      holes: cond === 'abandoned' ? 0.35 : 0,
      strips: 9,
      courses: cond === 'good' ? 3 : 0,
    });
    door(B, { w, d, t, at: 0, y0: fy, dw: 1.0, dh: 2.0, color: old ? PAL.woodGrey : PAL.woodDark, trim: shade(logC, -0.3), open: options.doorOpen ?? (cond === 'abandoned' ? 0.35 : 0) });
  } else {
    // charred rafters and a fallen ridge beam
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 0.6 + i * ((w - 1.2) / 4);
      if (rng.chance(0.35)) continue;
      beam(B.b, [x, wallTop - (i % 2) * 0.4, -d / 2 + 0.1], [x + rng.range(-0.2, 0.2), wallTop + 1.3 - rng.range(0, 0.9), 0], 0.14, PAL.ink);
    }
    beam(B.b, [-w / 2 + 0.3, wallTop + 1.4, 0], [w / 2 - 1.0, fy + 0.2, 0.6], 0.2, PAL.coal);
    // ash, debris
    B.b.box([w - 1, 0.06, d - 1], [0, fy + 0.03, 0], PAL.stoneDark);
    for (let i = 0; i < 7; i++) {
      const p: Vec3 = [rng.range(-w / 2 + 0.6, w / 2 - 0.6), fy + 0.08, rng.range(-d / 2 + 0.6, d / 2 - 0.6)];
      B.b.box([rng.range(0.6, 1.6), 0.12, 0.14], p, PAL.coal, { rot: [0, rng.range(0, 3), 0.05] });
    }
    B.b.box([0.7, 0.75, 0.55], [w / 4, fy + 0.4, d / 4], PAL.rust, { rot: [0, 0.4, 0.15] });
    B.col([w / 4, fy + 0.4, d / 4], [0.8, 0.8, 0.8], 'cover_low');
  }
  // porch (good cabins), or a sagging stoop
  if (!burnt && options.porch !== false && cond === 'good') {
    frontPorch(B, { w: w * 0.7, z: -d / 2, depth: 1.8, floorY: fy, roofY: wallTop - 0.15, wallTopY: wallTop + 0.25, color: PAL.woodWeathered, post: PAL.woodDark, roof: roofC, rail: false });
  } else if (!burnt) {
    steps(B, 0, -d / 2 - 0.56, fy, 1.2, PAL.woodGrey);
  }
  // interior and dressing
  if (cond === 'good') {
    bed(B, w / 2 - t - 0.55, d / 2 - t - 1.0, fy, 0, rng.pick([PAL.paintRed, PAL.paintBlue, PAL.cloth]));
    table(B, w * 0.05, 0.3, fy, 1.1, 0.7);
    woodpile(B, w / 2 + 0.6, -d * 0.1, 1.8, 1.0, Math.PI / 2);
    B.b.box([0.25, 0.3, 0.04], [-w * 0.3, fy + 2.05, -d / 2 - 0.03], PAL.ink);
    antlers(B.b, w / 2 + 0.06, fy + H + 0.5, 0, 0.9, PAL.chalk, -Math.PI / 2);
  } else if (cond === 'abandoned') {
    // a broken chair and tumbleweed-ish bramble
    B.b.box([0.45, 0.06, 0.45], [w * 0.1, fy + 0.2, 0.4], PAL.woodGrey, { rot: [0.3, 0.6, 0.5] });
    for (let i = 0; i < 3; i++) B.b.prism(0.35, 0.5, 5, [rng.range(-w / 2, w / 2), 0.25, -d / 2 - rng.range(0.4, 1.2)], shade(PAL.paintSage, -0.2), { radiusTop: 0.15 });
    B.b.box([0.6, 0.6, 0.02], [w * 0.3, fy + 1.3, -d / 2 - 0.02], PAL.woodGrey, { rot: [0, 0, 0.5] }); // boarded window
  }
  B.anchor('door', [0, 0, -d / 2 - (cond === 'good' && options.porch !== false ? 2.4 : 1.1)]);
  B.anchor('interior', [0.4, fy, 0]);
  return B.finish({
    footprint_m: [w + 1.4, d + (cond === 'good' ? 2.2 : 1.2)],
    storeys: 1,
    type: 'log_cabin',
    region_style: region,
    enterable: true,
    condition: cond,
  });
}

const logCabinEntry: KitEntry<CabinOpts> = {
  id: 'rural_log_cabin',
  name: 'Log cabin',
  category: CAT,
  tags: ['cabin', 'log', 'whisperpines', 'hollerhorn', 'enterable'],
  variants: [
    { id: 'abandoned', name: 'Abandoned', options: { condition: 'abandoned' } },
    { id: 'burnt', name: 'Burnt out', options: { condition: 'burnt' } },
    { id: 'big', name: 'Bigger', options: { w: 8, d: 6 } },
  ],
  build(options = {}, seed = 1) {
    return logCabin('rural_log_cabin', options, seed);
  },
};

const abandonedCabin: KitEntry<CabinOpts> = {
  id: 'rural_log_cabin_abandoned',
  name: 'Log cabin, abandoned',
  category: CAT,
  tags: ['cabin', 'log', 'abandoned', 'enterable'],
  build(options = {}, seed = 1) {
    return logCabin('rural_log_cabin_abandoned', { ...options, condition: 'abandoned' }, seed);
  },
};

const burntCabin: KitEntry<CabinOpts> = {
  id: 'rural_log_cabin_burnt',
  name: 'Log cabin, burnt out',
  category: CAT,
  tags: ['cabin', 'log', 'burnt', 'ruin', 'enterable'],
  build(options = {}, seed = 1) {
    return logCabin('rural_log_cabin_burnt', { ...options, condition: 'burnt' }, seed);
  },
};

// ------------------------------------------------------------------ trapper's cabin

const trapperCabin: KitEntry<{ doorOpen: number }> = {
  id: 'rural_trapper_cabin',
  name: "Trapper's cabin with cache",
  category: CAT,
  tags: ['cabin', 'trapper', 'hollerhorn', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_trapper_cabin', seed);
    const rng = B.rng;
    const w = 4.2;
    const d = 4.0;
    const fy = 0.25;
    const H = 2.1;
    const t = 0.24;
    const logC = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    B.box([w + 0.1, fy, d + 0.1], [0, fy / 2, 0], PAL.stoneGrey, 'floor');
    shell(B, { w, d, h: H, y0: fy, t, color: logC, siding: 'log', frame: PAL.woodDark, openings: [{ side: 'front', at: -0.6, w: 0.9, h: 1.85, kind: 'door' }, win('right', 0, 0.9, 0.5, 0.5)], logExt: 0.3 });
    const wallTop = fy + H;
    // sod-and-bark roof
    gableRoof(B, { w, d, y: wallTop, rise: 1.0, color: shade(PAL.paintSage, -0.15), gableColor: logC, over: 0.45, overEnd: 0.4, thick: 0.22, ridgeColor: PAL.woodDark });
    stovePipe(B, w * 0.25, d * 0.15, wallTop + 0.3, wallTop + 1.7);
    door(B, { w, d, t, at: -0.6, y0: fy, dw: 0.9, dh: 1.85, color: PAL.woodDark, open: options.doorOpen ?? 0 });
    steps(B, -0.6, -d / 2 - 0.28, fy, 1.0, PAL.woodGrey);
    // pelts, snowshoes, antlers on the front wall
    const pr = rng.fork('pelts');
    for (let i = 0; i < 3; i++) pelt(B.b, 0.4 + i * 0.6, fy + 1.3 + (i % 2) * 0.4, -d / 2 - 0.06, pr.pick([PAL.leather, PAL.woodRed, PAL.leatherDark, PAL.cloth]), pr.range(0.7, 1.0));
    for (const s of [-1, 1]) {
      B.b.prism(0.18, 0.04, 8, [-w / 2 - 0.08, fy + 1.4, s * 0.35], PAL.woodPale, { rot: [0, 0, Math.PI / 2] });
    }
    antlers(B.b, -0.6, fy + 1.95, -d / 2 - 0.06, 0.45);
    // the cache: a little hut on a tall pole, out of reach of bears
    const cx = w / 2 + 2.2;
    const cz = d / 2 - 0.4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.post(cx + sx * 0.5, cz + sz * 0.5, 0, 2.6, 0.16, PAL.woodWeathered, 'prop');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.b.box([0.24, 0.5, 0.24], [cx + sx * 0.5, 1.4, cz + sz * 0.5], PAL.tin);
    B.b.box([1.4, 0.1, 1.4], [cx, 2.65, cz], PAL.woodDark);
    B.b.box([1.2, 0.9, 1.2], [cx, 3.15, cz], logC);
    B.b.box([0.5, 0.6, 0.03], [cx, 3.1, cz - 0.61], PAL.woodDark);
    B.b.gable([1.5, 0.6, 1.6], [cx, 3.9, cz], shade(PAL.paintSage, -0.15), { endColor: logC });
    ladder(B, cx - 0.2, cz - 1.2, 0, 2.7, PAL.woodGrey);
    B.col([cx, 3.2, cz], [1.4, 1.4, 1.4], 'prop');
    // stretching frame and chopping block
    const fx = -w / 2 - 1.3;
    B.post(fx - 0.6, -d / 2 + 0.6, 0, 1.8, 0.08, PAL.woodPale, 'prop');
    B.post(fx + 0.6, -d / 2 + 0.6, 0, 1.8, 0.08, PAL.woodPale);
    B.b.box([1.3, 0.06, 0.06], [fx, 1.75, -d / 2 + 0.6], PAL.woodPale);
    B.b.box([0.9, 1.1, 0.03], [fx, 1.1, -d / 2 + 0.6], PAL.leather, { rot: [0, 0, 0.1] });
    B.b.prism(0.28, 0.5, 7, [w / 2 + 0.6, 0.25, -d / 2 - 0.5], PAL.woodHoney, { capColor: PAL.woodPale });
    B.b.box([0.06, 0.5, 0.06], [w / 2 + 0.6, 0.7, -d / 2 - 0.5], PAL.woodDark, { rot: [0, 0, 0.4] });
    B.col([w / 2 + 0.6, 0.25, -d / 2 - 0.5], [0.56, 0.5, 0.56], 'cover_low');
    bed(B, w / 2 - t - 0.5, d / 2 - t - 1.0, fy, 0, PAL.leather);
    B.anchor('door', [-0.6, 0, -d / 2 - 0.9]);
    B.anchor('interior', [0, fy, 0.2]);
    B.anchor('cache', [cx, 2.7, cz]);
    return B.finish({ footprint_m: [w + 5.5, d + 1.4], storeys: 1, type: 'trapper_cabin', region_style: 'hollerhorn', enterable: true });
  },
};

// ------------------------------------------------------------------ line shack

const lineShack: KitEntry<{ doorOpen: number }> = {
  id: 'rural_line_shack',
  name: 'Line shack',
  category: CAT,
  tags: ['shack', 'big_lonesome', 'cowhands', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_line_shack', seed);
    const rng = B.rng;
    const w = 3.6;
    const d = 3.0;
    const fy = 0.2;
    const wall = rng.pick([PAL.woodWeathered, PAL.woodGrey, PAL.woodPale]);
    B.box([w + 0.1, fy, d + 0.1], [0, fy / 2, 0], PAL.woodDark, 'floor');
    shell(B, { w, d, h: 2.3, y0: fy, t: 0.1, color: wall, siding: 'plank', frame: PAL.woodDark, openings: [{ side: 'front', at: 0.6, w: 0.9, h: 1.9, kind: 'door' }, win('front', -0.9, 0.9, 0.6, 0.6), win('left', 0, 1.0, 0.5, 0.5)] });
    const roof = rng.pick([PAL.tinRoof, PAL.rust, PAL.woodDark]);
    shedRoof(B, { w, d, yLow: fy + 2.3, yHigh: fy + 2.8, color: roof, over: 0.3, flip: true });
    shedInfill(B, w, d, fy + 2.3, fy + 2.8, 0.1, wall, true);
    B.box([w, 0.5, 0.1], [0, fy + 2.55, -d / 2 + 0.05], wall);
    // patches of mismatched boards and a tin patch
    B.b.box([0.7, 0.5, 0.02], [-1.0, fy + 1.9, -d / 2 - 0.012], PAL.woodHoney);
    B.b.box([0.6, 0.4, 0.02], [w / 2 + 0.012, fy + 0.6, 0.6], PAL.tin, { rot: [0, Math.PI / 2, 0] });
    stovePipe(B, -w * 0.3, d * 0.2, fy + 2.5, fy + 3.6);
    door(B, { w, d, t: 0.1, at: 0.6, y0: fy, dw: 0.9, dh: 1.9, color: shade(wall, -0.2), open: options.doorOpen ?? 0 });
    // saddle on the rail, water barrel, horseshoe over the door (ends up, for luck)
    for (const s of [-1, 1]) B.post(w / 2 + 1.3 + s * 0.9, -d / 2 - 0.6, 0, 1.1, 0.12, PAL.woodDark, 'prop');
    B.b.box([2.0, 0.1, 0.1], [w / 2 + 1.3, 1.05, -d / 2 - 0.6], PAL.woodWarm);
    B.b.box([0.55, 0.25, 0.4], [w / 2 + 1.3, 1.2, -d / 2 - 0.6], PAL.leather);
    B.b.box([0.08, 0.5, 0.42], [w / 2 + 1.3, 0.85, -d / 2 - 0.6], PAL.cloth);
    barrel(B, -w / 2 - 0.5, -d / 2 + 0.5, 0, PAL.woodWarm);
    B.b.box([0.22, 0.04, 0.03], [0.6, fy + 2.05, -d / 2 - 0.02], PAL.iron);
    for (const s of [-1, 1]) B.b.box([0.04, 0.16, 0.03], [0.6 + s * 0.1, fy + 2.11, -d / 2 - 0.02], PAL.iron);
    B.box([0.8, 0.4, 1.8], [w / 2 - 0.5, fy + 0.3, 0.4], PAL.woodWarm, 'prop');
    B.b.box([0.7, 0.1, 1.7], [w / 2 - 0.5, fy + 0.55, 0.4], PAL.cloth);
    B.anchor('door', [0.6, 0, -d / 2 - 0.7]);
    B.anchor('interior', [-0.3, fy, 0.1]);
    B.anchor('hitch', [w / 2 + 1.3, 0, -d / 2 - 1.2]);
    return B.finish({ footprint_m: [w + 3, d + 1.4], storeys: 1, type: 'line_shack', region_style: 'big_lonesome', enterable: true });
  },
};

// ------------------------------------------------------------------ lean-to

const leanTo: KitEntry<{ w: number }> = {
  id: 'rural_lean_to',
  name: 'Log lean-to with fire ring',
  category: CAT,
  tags: ['shelter', 'camp', 'whisperpines', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_lean_to', seed);
    const rng = B.rng;
    const w = options.w ?? 3.6;
    const d = 2.6;
    const logC = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    deck(B, 0, 0, w, d, 0.3, PAL.woodWeathered, 0.3, true);
    // three log walls: back low, sides sloping down from the front
    shell(B, { w, d, h: 1.0, y0: 0.3, t: 0.24, color: logC, siding: 'log', skip: ['front'], logExt: 0.25 });
    const yHi = 2.6;
    const yLo = 1.3;
    for (const sx of [-1, 1]) {
      B.b.wedge([0.24, yHi - yLo, d - 0.3], [sx * (w / 2 - 0.12), yLo + (yHi - yLo) / 2, 0.1], logC);
      B.post(sx * (w / 2 - 0.12), -d / 2 + 0.12, 0.3, yHi, 0.24, shade(logC, -0.1), 'prop');
    }
    shedRoof(B, { w, d, yLow: yLo, yHigh: yHi, color: rng.pick([PAL.woodDark, PAL.shingle, shade(PAL.paintSage, -0.2)]), over: 0.35, flip: true, thick: 0.16 });
    // fire ring and log seats
    const fz = -d / 2 - 1.8;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      B.b.box([0.25, 0.2, 0.2], [Math.sin(a) * 0.55, 0.1, fz + Math.cos(a) * 0.55], i % 2 ? PAL.stoneGrey : PAL.stoneLight, { rot: [0, a, 0] });
    }
    B.b.box([0.5, 0.04, 0.5], [0, 0.03, fz], PAL.coal);
    for (const a of [0.4, -0.5, 1.7]) B.b.prism(0.06, 0.6, 5, [0, 0.12, fz], PAL.woodDark, { rot: [Math.PI / 2 - 0.3, a, 0] });
    B.anchor('fire', [0, 0.1, fz]);
    for (const [x, z, r] of [
      [-1.4, fz, 0.2],
      [1.4, fz + 0.2, -0.3],
    ] as const) {
      B.b.prism(0.2, 1.3, 7, [x, 0.2, z], PAL.woodHoney, { rot: [Math.PI / 2, r, 0], capColor: PAL.woodPale });
      B.col([x, 0.2, z], [0.4, 0.4, 1.3], 'cover_low', r);
    }
    B.anchor('door', [0, 0, -d / 2 - 0.7]);
    B.anchor('interior', [0, 0.3, 0.2]);
    B.anchor('sleep_1', [-0.6, 0.3, 0.3]);
    B.anchor('sleep_2', [0.6, 0.3, 0.3]);
    return B.finish({ footprint_m: [w + 0.8, d + 2.8], storeys: 1, type: 'lean_to', region_style: 'whisperpines', enterable: true });
  },
};

// ------------------------------------------------------------------ lookout tower

const lookout: KitEntry<{ height: number }> = {
  id: 'rural_lookout_tower',
  name: 'Timber lookout tower',
  category: CAT,
  tags: ['tower', 'lookout', 'sniper', 'landmark'],
  variants: [{ id: 'tall', name: 'Tall', options: { height: 12 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_lookout_tower', seed);
    const rng = B.rng;
    const H = options.height ?? 8;
    const wood = rng.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodWarm]);
    const base = 1.9;
    const top = 1.3;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        beam(B.b, [sx * base, 0, sz * base], [sx * top, H, sz * top], 0.24, wood);
        B.col([sx * base, 1, sz * base], [0.3, 2, 0.3], 'prop');
      }
    }
    const lv = Math.max(2, Math.round(H / 2.6));
    for (let i = 1; i < lv; i++) {
      const y = (H * i) / lv;
      const hs = base + (top - base) * (y / H);
      for (const [a, b] of [
        [[-hs, y, -hs], [hs, y, -hs]],
        [[-hs, y, hs], [hs, y, hs]],
        [[-hs, y, -hs], [-hs, y, hs]],
        [[hs, y, -hs], [hs, y, hs]],
      ] as [Vec3, Vec3][])
        beam(B.b, a, b, 0.12, shade(wood, -0.1));
    }
    for (let i = 0; i < lv; i++) {
      const ya = (H * i) / lv;
      const yb = (H * (i + 1)) / lv;
      const ha = base + (top - base) * (ya / H);
      const hb = base + (top - base) * (yb / H);
      const f = i % 2 ? 1 : -1;
      beam(B.b, [f * ha, ya, -ha - 0.05], [-f * hb, yb, -hb - 0.05], 0.09, shade(wood, -0.2));
      beam(B.b, [-ha - 0.05, ya, f * ha], [-hb - 0.05, yb, -f * hb], 0.09, shade(wood, -0.2));
      beam(B.b, [ha + 0.05, ya, -f * ha], [hb + 0.05, yb, f * hb], 0.09, shade(wood, -0.2));
    }
    // platform, half-walls and roof
    const P = top + 0.5;
    deck(B, 0, 0, P * 2, P * 2, H + 0.12, PAL.woodWarm, 0.14, true);
    for (const [cx, cz, sx, sz] of [
      [0, -P + 0.05, P * 2, 0.1],
      [0, P - 0.05, P * 2, 0.1],
      [-P + 0.05, 0, 0.1, P * 2],
      [P - 0.05, 0.3, 0.1, P * 2 - 0.6],
    ] as const) {
      B.box([sx, 1.0, sz], [cx, H + 0.62, cz], wood, 'cover_low');
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.post(sx * (P - 0.08), sz * (P - 0.08), H + 0.12, H + 2.3, 0.14, PAL.woodDark, 'prop');
    B.b.prism(P * 1.65, 1.2, 4, [0, H + 2.9, 0], rng.pick([PAL.shingle, PAL.tinRoof, PAL.woodDark]), { radiusTop: 0, phase: Math.PI / 4 });
    B.b.box([0.08, 0.6, 0.08], [0, H + 3.7, 0], PAL.iron);
    B.b.box([0.5, 0.3, 0.02], [0.27, H + 3.85, 0], PAL.paintRed);
    B.col([0, H + 2.8, 0], [P * 2, 1.0, P * 2], 'roof');
    // ladder up through a hatch at the +X side
    ladder(B, P - 0.35, P + 0.15, 0, H + 1.0, PAL.woodDark);
    B.anchor('top', [0, H + 0.12, 0]);
    B.anchor('ladder', [P - 0.35, 0, P + 0.6]);
    return B.finish({ footprint_m: [base * 2 + 0.4, base * 2 + 0.6], storeys: 1, type: 'lookout_tower', region_style: 'territory', enterable: false, sniper_perch: true });
  },
};

// ------------------------------------------------------------------ hunting lodge

const huntingLodge: KitEntry<{ w: number; d: number; doorOpen: number }> = {
  id: 'rural_hunting_lodge',
  name: 'Hunting lodge',
  category: CAT,
  tags: ['lodge', 'log', 'whisperpines', 'old_money', 'enterable'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_hunting_lodge', seed);
    const rng = B.rng;
    const w = options.w ?? 12;
    const d = options.d ?? 8;
    const fy = 0.6;
    const H = 3.6;
    const t = 0.3;
    const logC = rng.pick([PAL.woodWarm, PAL.woodRed, PAL.woodHoney]);
    const roofC = rng.pick([PAL.paintGreen, PAL.slate, PAL.shingleRed, PAL.shingle]);
    B.box([w + 0.2, fy, d + 0.2], [0, fy / 2, 0], PAL.stoneGrey, 'floor');
    B.b.box([w - 2 * t, 0.02, d - 2 * t], [0, fy + 0.01, 0], PAL.woodWarm);
    const openings: Opening[] = [
      { side: 'front', at: 0, w: 1.6, h: 2.3, kind: 'door' },
      win('front', -w * 0.22, 0.8, 1.0, 1.5),
      win('front', -w * 0.38, 0.8, 1.0, 1.5),
      win('front', w * 0.22, 0.8, 1.0, 1.5),
      win('front', w * 0.38, 0.8, 1.0, 1.5),
      win('left', -d * 0.25, 0.8, 0.9, 1.3),
      win('right', -d * 0.2, 0.8, 0.9, 1.3),
      win('right', d * 0.2, 0.8, 0.9, 1.3),
      win('back', -w * 0.25, 0.8, 0.9, 1.3),
      { side: 'back', at: w * 0.05, w: 1.0, h: 2.1, kind: 'door' },
    ];
    shell(B, { w, d, h: H, y0: fy, t, color: logC, siding: 'logflat', frame: PAL.paintCream, glass: PAL.glassLit, openings, logExt: 0.35 });
    const wallTop = fy + H;
    gableRoof(B, { w, d, y: wallTop, rise: 2.8, color: roofC, gableColor: logC, over: 0.6, overEnd: 0.5, courses: 3 });
    // big double doors
    const open = options.doorOpen ?? 0;
    door(B, { name: 'door_l', w, d, t, at: -0.4, y0: fy, dw: 0.8, dh: 2.3, color: PAL.woodDark, style: 'panel', hinge: 'min', open, noCollider: true });
    door(B, { name: 'door_r', w, d, t, at: 0.4, y0: fy, dw: 0.8, dh: 2.3, color: PAL.woodDark, style: 'panel', hinge: 'max', open, noCollider: true });
    B.col([0, fy + 1.15, -d / 2 + t / 2], [1.6, 2.3, t], 'door');
    door(B, { name: 'door_back', side: 'back', w, d, t, at: w * 0.05, y0: fy, color: PAL.woodDark, open });
    // entrance gable porch with a giant set of antlers
    const pw = 4.2;
    const pd = 2.8;
    const pz = -d / 2 - pd / 2;
    deck(B, 0, pz, pw, pd, fy, PAL.woodWeathered, fy, false);
    for (const sx of [-1, 1]) {
      B.b.prism(0.2, wallTop - fy + 0.2, 7, [sx * (pw / 2 - 0.25), fy + (wallTop - fy + 0.2) / 2, -d / 2 - pd + 0.25], logC);
      B.col([sx * (pw / 2 - 0.25), fy + (wallTop - fy) / 2, -d / 2 - pd + 0.25], [0.4, wallTop - fy, 0.4], 'prop');
    }
    B.b.push([0, 0, pz - 0.1]);
    gableRoof(B, { w: pw, d: pd + 0.2, y: wallTop + 0.2, rise: 1.8, color: roofC, gableColor: logC, axis: 'z', over: 0.35, overEnd: 0.3, noCollide: true });
    B.b.pop();
    B.col([0, wallTop + 0.6, pz], [pw, 0.8, pd], 'roof');
    B.b.box([pw, 0.3, 0.3], [0, wallTop + 0.05, -d / 2 - pd + 0.25], logC);
    antlers(B.b, 0, wallTop + 0.45, -d / 2 - pd - 0.25, 2.0);
    steps(B, 0, -d / 2 - pd - 0.84, fy, 2.0, PAL.stoneGrey);
    // two big stone chimneys
    chimney(B, -w / 2 - 0.5, 0, 0, wallTop + 3.3, PAL.stoneLight, 1.0);
    B.b.box([1.4, 2.0, 1.4], [-w / 2 - 0.5, 1.0, 0], PAL.stoneGrey);
    chimney(B, w / 2 - 1.2, d * 0.2, wallTop + 1.5, wallTop + 3.0, PAL.stoneLight, 0.8, 'chimney_smoke_2');
    // interior: long table, trophy wall
    table(B, w * 0.1, 0.4, fy, 3.2, 1.0, PAL.woodDark);
    antlers(B.b, -w / 2 + 3, fy + 2.6, d / 2 - t - 0.04, 0.8);
    B.box([2.0, 0.9, 0.8], [-w / 2 + 1.4, fy + 0.45, d / 2 - 1.2], PAL.velvet, 'cover_low');
    B.b.box([1.5, 1.0, 0.05], [w * 0.3, fy + 2.0, d / 2 - t - 0.03], PAL.woodHoney);
    B.b.box([1.3, 0.8, 0.02], [w * 0.3, fy + 2.0, d / 2 - t - 0.06], PAL.paintTeal);
    B.anchor('door', [0, fy, -d / 2 - 1.0]);
    B.anchor('interior', [0, fy, 0]);
    return B.finish({ footprint_m: [w + 2, d + pd + 1.2], storeys: 1, type: 'hunting_lodge', region_style: 'whisperpines', enterable: true });
  },
};

// ------------------------------------------------------------------ hermit hovel

const hermitHovel: KitEntry<{ doorOpen: number }> = {
  id: 'rural_hermit_hovel',
  name: 'Hermit hovel',
  category: CAT,
  tags: ['hovel', 'hermit', 'odd', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_hermit_hovel', seed);
    const rng = B.rng;
    const w = 3.4;
    const d = 3.0;
    // a lopsided pile: stone base, planks of every colour, a roof patched with tin and a door
    B.box([w - 0.2, 0.06, d - 0.2], [0, 0.03, 0], PAL.woodDark, 'floor');
    shell(B, { w, d, h: 0.9, t: 0.35, color: PAL.stoneGrey, siding: 'stone', openings: [{ side: 'front', at: 0.4, w: 0.85, h: 0.9, kind: 'door' }] });
    const planks = [PAL.woodGrey, PAL.woodWeathered, PAL.woodHoney, PAL.paintRed, PAL.paintTeal, PAL.woodPale];
    const pr = rng.fork('planks');
    const wallTopF = 2.0;
    // upper walls: irregular vertical planks, collider per side with the door gap
    for (const side of ['front', 'back', 'left', 'right'] as const) {
      const along = side === 'front' || side === 'back' ? w : d;
      const n = Math.round(along / 0.28);
      for (let i = 0; i < n; i++) {
        const u = -along / 2 + (i + 0.5) * (along / n);
        if (side === 'front' && Math.abs(u - 0.4) < 0.45) continue;
        const top = wallTopF + (side === 'back' ? 0.35 : 0) + pr.range(-0.12, 0.12);
        const h = top - 0.9;
        const c = pr.pick(planks);
        const lean = pr.range(-0.04, 0.04);
        if (side === 'front') B.b.box([0.26, h, 0.06], [u, 0.9 + h / 2, -d / 2 + 0.1], c, { rot: [0, 0, lean] });
        else if (side === 'back') B.b.box([0.26, h, 0.06], [u, 0.9 + h / 2, d / 2 - 0.1], c, { rot: [0, 0, lean] });
        else B.b.box([0.06, h, 0.26], [side === 'left' ? -w / 2 + 0.1 : w / 2 - 0.1, 0.9 + h / 2, u], c, { rot: [lean, 0, 0] });
      }
    }
    B.col([-w / 2 + 0.1, 1.5, 0], [0.12, 1.2, d], 'wall');
    B.col([w / 2 - 0.1, 1.5, 0], [0.12, 1.2, d], 'wall');
    B.col([0, 1.6, d / 2 - 0.1], [w, 1.4, 0.12], 'wall');
    B.col([(-w / 2 + (0.4 - 0.45)) / 2, 1.5, -d / 2 + 0.1], [0.4 - 0.45 + w / 2, 1.2, 0.12], 'wall');
    B.col([(0.85 + w / 2) / 2, 1.5, -d / 2 + 0.1], [w / 2 - 0.85, 1.2, 0.12], 'wall');
    // crooked roof with a tin patch and a bucket chimney
    B.b.push([0, 0, 0], [0, 0, 0.05]);
    shedRoof(B, { w: w + 0.2, d, yLow: wallTopF, yHigh: wallTopF + 0.45, color: PAL.woodGrey, over: 0.35, noCollide: true });
    B.b.pop();
    B.col([0, wallTopF + 0.2, 0], [w, 0.5, d], 'roof');
    B.b.box([1.2, 0.04, 1.0], [-0.6, wallTopF + 0.3, 0.2], PAL.rust, { rot: [-0.15, 0.2, 0.05] });
    B.b.box([0.9, 0.04, 0.7], [0.8, wallTopF + 0.4, 0.6], PAL.tin, { rot: [-0.14, -0.3, 0.05] });
    B.b.prism(0.14, 0.9, 6, [-0.9, wallTopF + 0.6, 0.6], PAL.iron);
    B.b.prism(0.2, 0.3, 6, [-0.9, wallTopF + 1.15, 0.6], PAL.tin, { radiusTop: 0.24, rot: [0.2, 0, 0.1] });
    B.anchor('chimney_smoke', [-0.9, wallTopF + 1.4, 0.6]);
    door(B, { w, d, t: 0.2, at: 0.4, y0: 0.06, dw: 0.85, dh: 1.75, color: PAL.paintTeal, trim: PAL.woodGrey, open: options.doorOpen ?? 0.1 });
    // the hermit's collection: bottles, a skull on a stick, a scarecrow-ish sentry, a welcome sign that says otherwise
    for (let i = 0; i < 9; i++) {
      B.b.prism(0.05, 0.22, 5, [-w / 2 + 0.25 + (i % 5) * 0.14, 0.95 + Math.floor(i / 5) * 0.02, -d / 2 - 0.1], pr.pick([PAL.glass, PAL.paintGreen, PAL.glassDark, PAL.brass]));
    }
    B.post(-w / 2 - 0.8, -d / 2 - 0.9, 0, 1.6, 0.08, PAL.woodPale, 'prop');
    B.b.box([0.9, 0.08, 0.08], [-w / 2 - 0.8, 1.3, -d / 2 - 0.9], PAL.woodPale);
    B.b.box([0.32, 0.32, 0.32], [-w / 2 - 0.8, 1.76, -d / 2 - 0.9], PAL.chalk);
    B.b.box([0.07, 0.07, 0.02], [-w / 2 - 0.86, 1.8, -d / 2 - 1.07], PAL.ink);
    B.b.box([0.07, 0.07, 0.02], [-w / 2 - 0.74, 1.8, -d / 2 - 1.07], PAL.ink);
    B.b.box([0.6, 0.8, 0.3], [-w / 2 - 0.8, 1.0, -d / 2 - 0.9], PAL.cloth);
    B.b.box([0.7, 0.12, 0.7], [-w / 2 - 0.8, 1.95, -d / 2 - 0.9], PAL.woodDark);
    B.post(w / 2 + 0.6, -d / 2 - 0.6, 0, 1.2, 0.08, PAL.woodDark, 'prop');
    B.b.box([0.7, 0.35, 0.04], [w / 2 + 0.6, 1.1, -d / 2 - 0.65], PAL.woodWeathered, { rot: [0, 0, -0.12] });
    B.b.box([0.5, 0.05, 0.01], [w / 2 + 0.6, 1.14, -d / 2 - 0.675], PAL.signRed, { rot: [0, 0, -0.12] });
    B.b.box([0.35, 0.05, 0.01], [w / 2 + 0.55, 1.04, -d / 2 - 0.675], PAL.signRed, { rot: [0, 0, -0.12] });
    barrel(B, w / 2 + 0.2, d / 2 + 0.3, 0, PAL.woodGrey);
    for (let i = 0; i < 4; i++) B.b.box([0.3, 0.3, 0.3], [pr.range(-w / 2, w / 2), 0.15, d / 2 + 0.4 + pr.range(0, 0.6)], pr.pick([PAL.rust, PAL.woodDark, PAL.tin]), { rot: [0, pr.range(0, 3), pr.range(-0.3, 0.3)] });
    B.anchor('door', [0.4, 0, -d / 2 - 0.7]);
    B.anchor('interior', [0, 0.06, 0.2]);
    return B.finish({ footprint_m: [w + 2, d + 2], storeys: 1, type: 'hermit_hovel', region_style: 'territory', enterable: true });
  },
};

export const wildEntries: KitEntry<any>[] = [logCabinEntry, abandonedCabin, burntCabin, trapperCabin, lineShack, leanTo, lookout, huntingLodge, hermitHovel];
