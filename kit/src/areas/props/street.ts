import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { barrel, crate, lyingSack, post, sack, stone } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  coverTag,
  cube,
  floorPanel,
  hdisc,
  letter,
  num,
  panel,
  prop,
  rope,
  tube,
  tubeIn,
  tubeX,
  vary,
  woodTone,
} from './util';

/** Street dressing, part 1: hitching, water, barrels, crates, sacks, boardwalks, benches, signs. */
const CAT = 'prop/street';

// ---------------------------------------------------------------------------------------------

const hitchPost = prop<Record<string, never>>({
  id: 'prop_street_hitching_post',
  name: 'Hitching post',
  category: CAT,
  tags: ['horse'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      post(pb, 0, 0, 1.1, 0.14, wood);
      tube(pb, 0.09, 0.06, 6, [0, 1.13, 0], shade(wood, -0.1), { bottom: false, radiusTop: 0.03 });
      // iron ring on the front
      cube(pb, [0.03, 0.03, 0.05], [0, 0.95, -0.085], PAL.ironDark);
      tubeX(pb, 0.07, 0.02, 6, [0, 0.89, -0.115], PAL.iron, { top: false, bottom: false });
    });
    m.anchor('tie_1', [0, 0.89, -0.12]);
    colMinMax(m, [-0.07, 0, -0.07], [0.07, 1.1, 0.07], 'prop');
    return { material: 'wood', breakable: false, interact: 'tie_horse', tie_points: 1, footprint_m: [0.14, 0.14] };
  },
});

const hitchRail = prop<{ length: number }>({
  id: 'prop_street_hitching_rail',
  name: 'Hitching rail',
  category: CAT,
  tags: ['horse', 'generator'],
  variants: [{ id: 'long', name: '4 m, four horses', options: { length: 4 } }],
  make(o, rng, m) {
    const len = num(o.length, 2.6, 1.2, 5);
    const wood = woodTone(rng, true);
    const y = 1.0;
    const posts = len > 3.2 ? 3 : 2;
    addBody(m, (pb) => {
      for (let i = 0; i < posts; i++) {
        const x = -len / 2 + 0.1 + ((len - 0.2) * i) / (posts - 1);
        post(pb, x, 0, y + 0.06, 0.13, shade(wood, -0.08));
      }
      tubeX(pb, 0.055, len, 6, [0, y, 0], vary(rng, wood, 0.05), { capColor: shade(wood, -0.2) });
      // rope wear marks
      for (let i = 0; i < 3; i++) tubeX(pb, 0.058, 0.06, 6, [rng.range(-len / 2 + 0.4, len / 2 - 0.4), y, 0], shade(wood, 0.25), { top: false, bottom: false });
    });
    const n = Math.max(1, Math.floor(len / 1.0));
    for (let i = 0; i < n; i++) m.anchor(`tie_${i + 1}`, [-len / 2 + (len * (i + 0.5)) / n, y, -0.06]);
    colMinMax(m, [-len / 2, 0, -0.07], [len / 2, y + 0.06, 0.07], 'prop');
    return { material: 'wood', breakable: false, interact: 'tie_horse', tie_points: n, footprint_m: [len, 0.14] };
  },
});

const trough = prop<{ length: number }>({
  id: 'prop_street_water_trough',
  name: 'Water trough',
  category: CAT,
  tags: ['horse', 'cover'],
  make(o, rng, m) {
    const len = num(o.length, 2.0, 1, 3);
    const wood = woodTone(rng);
    const h = 0.62;
    addBody(m, (pb) => {
      const w = 0.6;
      const t = 0.06;
      for (const s of [-1, 1]) {
        block(pb, [len, h - 0.08, t], [0, 0.08 + (h - 0.08) / 2, (s * (w - t)) / 2], wood, { top: shade(wood, 0.1) });
        block(pb, [t, h - 0.08, w - 2 * t], [(s * (len - t)) / 2, 0.08 + (h - 0.08) / 2, 0], shade(wood, -0.05), { top: shade(wood, 0.1) });
        block(pb, [0.12, 0.08, w + 0.1], [s * (len / 2 - 0.25), 0.04, 0], shade(wood, -0.2));
        cube(pb, [0.04, h - 0.04, w + 0.02], [s * (len / 2 - 0.4), 0.06 + (h - 0.04) / 2, 0], PAL.iron, { skip: ['ny'] });
      }
      floorPanel(pb, len - 2 * t, w - 2 * t, [0, h - 0.07, 0], vary(rng, PP.water, 0.05));
      floorPanel(pb, len - 2 * t, w - 2 * t, [0, 0.1, 0], shade(wood, -0.3));
    });
    m.anchor('drink', [0, h - 0.07, 0]);
    colMinMax(m, [-len / 2, 0, -0.35], [len / 2, h, 0.35], 'cover_low');
    return { material: 'wood', breakable: true, destructible_hits: 10, leaks: 'water', interact: 'drink', holds_water: true, footprint_m: [len, 0.7] };
  },
});

// ---------------------------------------------------------------------------------------------

export type BarrelContents = 'plain' | 'water' | 'powder' | 'tar' | 'pickles' | 'whiskey';

const CONTENTS: Record<BarrelContents, { label?: string; wood: number; hoop: number; band?: number; h: number; r: number; mass: number; explosive?: boolean }> = {
  plain: { wood: PAL.woodHoney, hoop: PAL.iron, h: 0.9, r: 0.29, mass: 20 },
  water: { label: 'WATER', wood: PAL.woodWarm, hoop: PAL.iron, band: PAL.paintBlue, h: 0.9, r: 0.29, mass: 160 },
  powder: { label: 'POWDER', wood: PAL.woodRed, hoop: PAL.brass, band: PAL.ink, h: 0.62, r: 0.22, mass: 45, explosive: true },
  tar: { label: 'TAR', wood: 0x3c3330, hoop: PAL.ironDark, h: 0.9, r: 0.29, mass: 180 },
  pickles: { label: 'PICKLES', wood: PAL.woodPale, hoop: PAL.iron, band: PP.pickle, h: 0.8, r: 0.27, mass: 110 },
  whiskey: { label: 'XXX', wood: PAL.woodWarm, hoop: PAL.iron, band: PAL.woodDark, h: 0.9, r: 0.29, mass: 170 },
};

/** Draw a barrel with its contents dressing at base `at`. Exported for demos. */
export function dressedBarrel(pb: PartBuilder, at: Vec3, contents: BarrelContents, rng: Rng): { h: number; r: number } {
  const c = CONTENTS[contents];
  const wood = vary(rng, c.wood, 0.05);
  barrel(pb, at, wood, c.hoop, c.h, c.r);
  const [x, y, z] = at;
  if (c.band !== undefined) tube(pb, c.r + 0.004, c.h * 0.14, 8, [x, y + c.h * 0.5, z], c.band, { top: false, bottom: false });
  if (c.label) {
    const lw = Math.min(0.34, c.r * 1.25);
    cube(pb, [lw, c.h * 0.16, 0.015], [x, y + c.h * 0.52, z - c.r - 0.01], contents === 'tar' ? PAL.paintCream : PP.paper);
    letter(pb, c.label, c.h * 0.085, [x, y + c.h * 0.52, z - c.r - 0.019], contents === 'powder' ? PAL.signRed : PAL.ink, lw - 0.04);
  }
  if (contents === 'tar') {
    // drips down the side
    for (const dx of [-0.08, 0.05, 0.14]) cube(pb, [0.03, rng.range(0.1, 0.22), 0.02], [x + dx, y + c.h - 0.1, z - c.r * 0.92], 0x221c1a);
  }
  if (contents === 'water') {
    // dipper hung on the rim
    cube(pb, [0.03, 0.3, 0.02], [x + c.r * 0.6, y + c.h - 0.05, z - c.r * 0.75], PAL.tin, { rot: [0, 0, 0.2] });
    tube(pb, 0.05, 0.06, 6, [x + c.r * 0.6 + 0.03, y + c.h - 0.22, z - c.r * 0.82], PAL.tin);
  }
  if (contents === 'powder') {
    cube(pb, [0.035, 0.03, 0.035], [x + 0.05, y + c.h + 0.01, z], PAL.woodPale); // bung
  }
  return { h: c.h, r: c.r };
}

const barrelEntry = prop<{ contents: BarrelContents }>({
  id: 'prop_street_barrel',
  name: 'Barrel (contents: plain, water, powder, tar, pickles, whiskey)',
  category: CAT,
  tags: ['cover', 'breakable'],
  variants: (['water', 'powder', 'tar', 'pickles', 'whiskey'] as BarrelContents[]).map((c) => ({ id: c, name: c, options: { contents: c } })),
  make(o, rng, m) {
    const contents: BarrelContents = o.contents && o.contents in CONTENTS ? o.contents : 'plain';
    let dims = { h: 0, r: 0 };
    addBody(m, (pb) => {
      dims = dressedBarrel(pb, [0, 0, 0], contents, rng);
    });
    const c = CONTENTS[contents];
    m.anchor('top', [0, dims.h, 0]);
    colMinMax(m, [-dims.r, 0, -dims.r], [dims.r, dims.h, dims.r], 'cover_low');
    return {
      material: 'wood',
      breakable: true,
      mass_kg: c.mass,
      destructible_hits: c.explosive ? 1 : contents === 'plain' ? 5 : 7,
      contents,
      explosive: c.explosive ?? false,
      leaks: contents === 'water' || contents === 'whiskey' || contents === 'pickles' ? contents : undefined,
      footprint_m: [dims.r * 2, dims.r * 2],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const STENCILS = [PAL.signRed, PAL.ink, PAL.paintNavy, PAL.paintGreen];

const crateEntry = prop<{ size: number; stencil: boolean }>({
  id: 'prop_street_crate',
  name: 'Crate',
  category: CAT,
  tags: ['cover', 'breakable'],
  variants: [
    { id: 'small', name: 'Small (0.5 m)', options: { size: 0.5 } },
    { id: 'large', name: 'Large (1.1 m)', options: { size: 1.1 } },
  ],
  make(o, rng, m) {
    const s = num(o.size, 0.75, 0.3, 1.4);
    const wood = woodTone(rng);
    const size: Vec3 = [s * 1.1, s * 0.85, s];
    addBody(m, (pb) => crate(pb, [0, 0, 0], size, wood, 0, o.stencil === false ? undefined : rng.pick(STENCILS)));
    m.anchor('top', [0, size[1], 0]);
    colMinMax(m, [-size[0] / 2, 0, -size[2] / 2], [size[0] / 2, size[1], size[2] / 2], 'cover_low');
    return { material: 'wood', breakable: true, destructible_hits: Math.max(3, Math.round(s * 6)), mass_kg: Math.round(40 * s * s * s + 8), interact: 'loot', footprint_m: [size[0], size[2]] };
  },
});

const crateStack = prop<{ count: number }>({
  id: 'prop_street_crate_stack',
  name: 'Crate stack (generator)',
  category: CAT,
  tags: ['cover', 'generator'],
  budget: { tris: 800, reason: 'Generator: crate count option (default 5, max 9).' },
  variants: [
    { id: 'three', name: '3 crates', options: { count: 3 } },
    { id: 'nine', name: '9 crates', options: { count: 9 } },
  ],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 5, 1, 9));
    // slots: a ground row of up to four, then a second row, then one on top
    const slots: Vec3[] = [
      [-0.42, 0, 0],
      [0.42, 0, 0.04],
      [0, 0, 0.86],
      [-0.84, 0, 0.84],
      [-0.2, 0.68, 0.02],
      [0.5, 0, -0.84],
      [0.55, 0.68, 0.0],
      [-0.4, 0.68, 0.86],
      [0.05, 1.36, 0.1],
    ];
    const used: { at: Vec3; size: Vec3; yaw: number }[] = [];
    addBody(m, (pb) => {
      for (let i = 0; i < count; i++) {
        const at = slots[i]!;
        const s = at[1] > 0 ? rng.range(0.6, 0.72) : rng.range(0.74, 0.8);
        const size: Vec3 = [s, 0.68, s];
        const yaw = rng.range(-0.15, 0.15);
        const pos: Vec3 = [at[0] + rng.range(-0.04, 0.04), at[1], at[2] + rng.range(-0.04, 0.04)];
        crate(pb, pos, size, woodTone(rng), yaw, rng.chance(0.5) ? rng.pick(STENCILS) : undefined);
        used.push({ at: pos, size, yaw });
      }
    });
    for (const u of used) {
      const top = u.at[1] + u.size[1];
      m.collider([u.at[0], u.at[1] + u.size[1] / 2, u.at[2]], [u.size[0] * 0.98, u.size[1], u.size[2] * 0.98], coverTag(top), u.yaw);
    }
    return { material: 'wood', breakable: true, destructible_hits: 4, crates: count, footprint_m: [2.0, 2.0] };
  },
});

const sackPile = prop<{ count: number }>({
  id: 'prop_street_sack_pile',
  name: 'Sack pile',
  category: CAT,
  tags: ['cover'],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 6, 1, 8));
    addBody(m, (pb) => {
      for (let i = 0; i < count; i++) {
        if (i < 4) {
          // lying sacks on the bottom row
          const c = vary(rng, PP.burlap, 0.08);
          const x = -0.75 + i * 0.5 + rng.range(-0.03, 0.03);
          lyingSack(pb, [x, 0, rng.range(-0.05, 0.05)], Math.PI / 2 + rng.range(-0.15, 0.15), c);
        } else {
          const c = vary(rng, PP.burlap, 0.08);
          const x = -0.5 + (i - 4) * 0.5 + rng.range(-0.05, 0.05);
          lyingSack(pb, [x, 0.25, rng.range(-0.05, 0.05)], Math.PI / 2 + rng.range(-0.2, 0.2), c);
        }
      }
      if (count >= 4) sack(pb, [0.9, 0, 0.1], rng, 0.62, 0.3);
    });
    const width = Math.min(count, 4) * 0.5;
    const h = count > 4 ? 0.54 : 0.28;
    colMinMax(m, [-1.0, 0, -0.38], [-1.0 + width + 0.05, h, 0.38], 'cover_low');
    return { material: 'cloth', breakable: false, footprint_m: [2.2, 0.8], mass_kg: count * 45 };
  },
});

// ---------------------------------------------------------------------------------------------

interface WalkOpts {
  length: number;
  width: number;
  height: number;
  steps: boolean;
}

const boardwalk = prop<WalkOpts>({
  id: 'prop_street_boardwalk',
  name: 'Boardwalk segment (generator)',
  category: CAT,
  tags: ['walkable', 'generator'],
  budget: { tris: 800, reason: 'Generator: one plank per 0.2 m of length.' },
  variants: [
    { id: 'short', name: '2 m', options: { length: 2 } },
    { id: 'steps', name: '4 m with end steps', options: { steps: true } },
  ],
  make(o, rng, m) {
    const len = num(o.length, 4, 1, 8);
    const wid = num(o.width, 2.2, 1, 3.5);
    const h = num(o.height, 0.35, 0.1, 1);
    const wood = woodTone(rng, true);
    const plank = 0.2;
    const n = Math.round(len / plank);
    const pw = len / n;
    addBody(m, (pb) => {
      for (let i = 0; i < n; i++) {
        const c = vary(rng, wood, 0.08);
        const x = -len / 2 + pw * (i + 0.5);
        cube(pb, [pw - 0.012, 0.05, wid + rng.range(-0.03, 0.03)], [x, h - 0.025 + rng.range(-0.004, 0.004), rng.range(-0.01, 0.01)], c, { skip: ['ny'] });
      }
      // fascia board along the street edge (-Z) and joists, posts under the edge
      cube(pb, [len, h - 0.05, 0.04], [0, (h - 0.05) / 2, -wid / 2 + 0.03], shade(wood, -0.2), { skip: ['ny', 'pz'] });
      cube(pb, [len, 0.1, 0.08], [0, h - 0.1, wid / 2 - 0.1], shade(wood, -0.3), { skip: ['ny', 'pz', 'nz'] });
      const posts = Math.max(2, Math.round(len / 2) + 1);
      for (let i = 0; i < posts; i++) {
        const x = -len / 2 + 0.06 + ((len - 0.12) * i) / (posts - 1);
        block(pb, [0.1, h - 0.05, 0.1], [x, (h - 0.05) / 2, -wid / 2 + 0.1], shade(wood, -0.3));
      }
      if (o.steps) {
        const stepN = Math.max(1, Math.round(h / 0.18));
        for (let s = 0; s < stepN; s++) {
          const sh = (h * (s + 1)) / (stepN + 1);
          block(pb, [0.3, sh, wid * 0.6], [len / 2 + 0.15 + (stepN - 1 - s) * 0.3, sh / 2, 0], vary(rng, wood, 0.06));
        }
      }
    });
    m.anchor('start', [-len / 2, h, 0]);
    m.anchor('end', [len / 2, h, 0]);
    colMinMax(m, [-len / 2, 0, -wid / 2], [len / 2, h, wid / 2], 'floor');
    if (o.steps) {
      const stepN = Math.max(1, Math.round(h / 0.18));
      colMinMax(m, [len / 2, 0, -wid * 0.3], [len / 2 + 0.3 * stepN, h / 2, wid * 0.3], 'stairs');
    }
    return { material: 'wood', breakable: false, walkable: true, length_m: len, width_m: wid, deck_height_m: h, footprint_m: [len, wid] };
  },
});

const bench = prop<{ length: number }>({
  id: 'prop_street_bench',
  name: 'Bench with backrest',
  category: CAT,
  tags: ['furniture'],
  make(o, rng, m) {
    const len = num(o.length, 1.6, 0.8, 3);
    const wood = woodTone(rng);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        const x = s * (len / 2 - 0.12);
        block(pb, [0.07, 0.45, 0.07], [x, 0.225, -0.12], shade(wood, -0.15));
        bar(pb, [x, 0, 0.2], [x, 0.9, 0.27], 0.07, 0.07, shade(wood, -0.15));
        block(pb, [0.06, 0.05, 0.44], [x, 0.4, 0.05], shade(wood, -0.15));
      }
      for (const z of [-0.12, 0.02, 0.16]) cube(pb, [len, 0.04, 0.12], [0, 0.45, z], vary(rng, wood, 0.05));
      for (const y of [0.62, 0.8]) cube(pb, [len, 0.12, 0.03], [0, y, 0.25 + (y - 0.62) * 0.08], vary(rng, wood, 0.05), { rot: [-0.08, 0, 0] });
      // someone carved initials
      panel(pb, 0.12, 0.03, [len * 0.2, 0.8, 0.23], shade(wood, -0.35));
    });
    m.anchor('seat_1', [-len / 4, 0.47, 0.02]);
    m.anchor('seat_2', [len / 4, 0.47, 0.02]);
    colMinMax(m, [-len / 2, 0, -0.2], [len / 2, 0.47, 0.25], 'flippable');
    return { material: 'wood', breakable: true, destructible_hits: 6, interact: 'sit', seats: 2, footprint_m: [len, 0.5] };
  },
});

// ---------------------------------------------------------------------------------------------

export interface SignArm {
  text: string;
  /** Direction the arm points, radians about Y (0 = +X, east). */
  yaw: number;
}

const DEFAULT_ARMS: SignArm[] = [
  { text: 'ADEQUATE 2 MI', yaw: 0.15 },
  { text: 'HUMBLE PIE 9 MI', yaw: Math.PI - 0.25 },
  { text: 'SECOND THOUGHTS 31 MI', yaw: Math.PI / 2 + 0.2 },
  { text: 'GRAND TERMINUS: NO', yaw: -Math.PI / 2 + 0.3 },
];

const signpost = prop<{ arms: SignArm[] }>({
  id: 'prop_street_signpost',
  name: 'Signpost (up to four arms)',
  category: CAT,
  tags: ['sign', 'generator'],
  budget: { tris: 1400, reason: 'Lettering: roughly 16 triangles per letter; four arms of canon town names.' },
  variants: [{ id: 'one_arm', name: 'One arm', options: { arms: [{ text: 'ADEQUATE 1 MI', yaw: 0 }] } }],
  make(o, rng, m) {
    const arms = (o.arms ?? DEFAULT_ARMS).slice(0, 4);
    const wood = woodTone(rng, true);
    const paint = rng.pick([PAL.paintCream, PAL.paintWhite, PAL.woodPale]);
    const top = 2.65;
    let reach = 0.1;
    addBody(m, (pb) => {
      post(pb, 0, 0, top, 0.12, wood);
      tube(pb, 0.1, 0.08, 4, [0, top + 0.04, 0], shade(wood, -0.2), { radiusTop: 0.02, phase: Math.PI / 4, bottom: false });
      arms.forEach((a, i) => {
        const y = top - 0.2 - i * 0.26;
        const th = 0.075;
        const textW = Math.min(1.5, (a.text.length * 6 - 1) * th / 7);
        const L = textW + 0.28;
        reach = Math.max(reach, L + 0.1);
        pb.push([0, y, 0], [0, a.yaw + rng.range(-0.03, 0.03), rng.range(-0.04, 0.04)]);
        const c = vary(rng, paint, 0.05);
        cube(pb, [L, 0.18, 0.035], [0.07 + L / 2, 0, 0], c, { skip: ['px'] });
        // arrow point
        pb.tri([0.07 + L, -0.09, -0.0175], [0.07 + L, 0.09, -0.0175], [0.07 + L + 0.13, 0, -0.0175], c);
        pb.tri([0.07 + L, 0.09, 0.0175], [0.07 + L, -0.09, 0.0175], [0.07 + L + 0.13, 0, 0.0175], c);
        pb.quad([0.07 + L, 0.09, -0.0175], [0.07 + L, 0.09, 0.0175], [0.07 + L + 0.13, 0, 0.0175], [0.07 + L + 0.13, 0, -0.0175], shade(c, -0.1));
        pb.quad([0.07 + L, -0.09, 0.0175], [0.07 + L, -0.09, -0.0175], [0.07 + L + 0.13, 0, -0.0175], [0.07 + L + 0.13, 0, 0.0175], shade(c, -0.2));
        // lettering on the front face; the back carries a painted stripe
        letter(pb, a.text, th, [0.07 + 0.14 + textW / 2, 0, -0.0185], PAL.ink, 1.5);
        panel(pb, L - 0.1, 0.02, [0.07 + L / 2, -0.05, 0.0185], PAL.signRed, 'back');
        pb.pop();
      });
    });
    const r = Math.min(reach + 0.13, 2.0);
    colMinMax(m, [-0.06, 0, -0.06], [0.06, top, 0.06], 'prop');
    m.anchor('sign', [0, top - 0.2, 0]);
    return { material: 'wood', breakable: true, interact: 'read', arms: arms.map((a) => a.text), reach_m: r, footprint_m: [0.12, 0.12] };
  },
});

// ---------------------------------------------------------------------------------------------

/** A small wanted poster: sketched face, hat, reward stripe. Origin at the poster centre, facing -Z. */
function poster(pb: PartBuilder, c: Vec3, rng: Rng, w = 0.34, h = 0.44): void {
  const [x, y, z] = c;
  const paper = vary(rng, rng.pick([PP.paper, PP.paperOld]), 0.04);
  cube(pb, [w, h, 0.004], [x, y, z], paper, { skip: ['pz'] });
  const fz = z - 0.0035;
  const ink = PAL.ink;
  panel(pb, w * 0.8, h * 0.06, [x, y + h * 0.38, fz], ink); // header bar
  panel(pb, w * 0.34, h * 0.3, [x, y + h * 0.08, fz], shade(paper, -0.25)); // face
  panel(pb, w * 0.56, h * 0.04, [x, y + h * 0.24, fz - 0.001], ink); // hat brim
  panel(pb, w * 0.3, h * 0.08, [x, y + h * 0.3, fz - 0.001], ink); // crown
  if (rng.chance(0.6)) panel(pb, w * 0.2, h * 0.04, [x, y + h * 0.01, fz - 0.001], ink); // moustache
  panel(pb, w * 0.06, h * 0.04, [x - w * 0.07, y + h * 0.12, fz - 0.001], ink);
  panel(pb, w * 0.06, h * 0.04, [x + w * 0.07, y + h * 0.12, fz - 0.001], ink);
  panel(pb, w * 0.6, h * 0.1, [x, y - h * 0.27, fz], PAL.signRed);
}

const wantedBoard = prop<{ posters: number }>({
  id: 'prop_street_wanted_board',
  name: 'Wanted-poster board',
  category: CAT,
  tags: ['sign'],
  variants: [{ id: 'full', name: 'All four slots filled', options: { posters: 4 } }],
  make(o, rng, m) {
    const wood = woodTone(rng);
    const nPosters = Math.round(num(o.posters, 3, 0, 4));
    const bw = 1.6;
    const by = 1.55;
    const slots: Vec3[] = [
      [-0.57, by - 0.12, -0.045],
      [-0.19, by - 0.1, -0.045],
      [0.19, by - 0.13, -0.045],
      [0.57, by - 0.11, -0.045],
    ];
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * (bw / 2 + 0.02), 0, by + 0.55, 0.1, shade(wood, -0.15));
      cube(pb, [bw, 0.85, 0.05], [0, by, -0.0], vary(rng, wood, 0.04));
      cube(pb, [bw + 0.25, 0.06, 0.18], [0, by + 0.5, -0.0], shade(wood, -0.25));
      cube(pb, [bw + 0.1, 0.22, 0.06], [0, by + 0.34, -0.03], PAL.paintCream);
      letter(pb, 'WANTED', 0.15, [0, by + 0.34, -0.0605], PAL.signRed, bw - 0.2);
      const empty = nPosters === 3 ? rng.int(0, 3) : -1;
      let placed = 0;
      for (let i = 0; i < 4 && placed < nPosters; i++) {
        if (i === empty) continue;
        poster(pb, slots[i]!, rng);
        placed++;
      }
    });
    slots.forEach((s, i) => m.anchor(`poster_${i + 1}`, [s[0], s[1], s[2] - 0.004]));
    colMinMax(m, [-bw / 2 - 0.07, 0, -0.09], [bw / 2 + 0.07, by + 0.55, 0.09], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', poster_slots: 4, posters_shown: nPosters, poster_size_m: [0.34, 0.44], footprint_m: [bw + 0.25, 0.2] };
  },
});

const noticeBoard = prop<Record<string, never>>({
  id: 'prop_street_notice_board',
  name: 'Notice board with little roof',
  category: CAT,
  tags: ['sign'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const roof = vary(rng, PAL.shingle, 0.05);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * 0.62, 0, 2.15, 0.1, shade(wood, -0.15));
      cube(pb, [1.2, 0.9, 0.05], [0, 1.45, 0], vary(rng, wood, 0.04), { front: shade(wood, 0.1) });
      cube(pb, [1.3, 0.06, 0.1], [0, 0.97, -0.02], shade(wood, -0.2));
      pb.push([0, 2.1, 0]);
      pb.gable([1.5, 0.28, 0.5], [0, 0.14, 0], roof, { endColor: shade(wood, -0.1) });
      pb.pop();
      letter(pb, 'NOTICES', 0.08, [0, 1.95, -0.06], PAL.ink, 1.0);
      cube(pb, [1.0, 0.13, 0.02], [0, 1.95, -0.045], PAL.paintCream, { skip: ['pz'] });
      // pinned notes at jaunty angles
      const notes: [number, number, number, number][] = [
        [-0.35, 1.62, 0.3, 0.38],
        [0.05, 1.55, 0.34, 0.26],
        [0.38, 1.66, 0.26, 0.3],
        [-0.25, 1.2, 0.36, 0.24],
        [0.3, 1.25, 0.3, 0.28],
      ];
      for (const [x, y, w, h] of notes) {
        const c = vary(rng, rng.pick([PP.paper, PP.paperOld, PAL.paintCream, PAL.paintPink]), 0.03);
        pb.push([x, y, -0.03], [0, 0, rng.range(-0.12, 0.12)]);
        panel(pb, w, h, [0, 0, 0], c);
        for (let l = 0; l < 3; l++) panel(pb, w * rng.range(0.5, 0.8), 0.012, [0, h * 0.25 - l * h * 0.2, -0.002], shade(c, -0.45));
        panel(pb, 0.02, 0.02, [0, h / 2 - 0.03, -0.003], PAL.signRed);
        pb.pop();
      }
    });
    colMinMax(m, [-0.67, 0, -0.06], [0.67, 2.15, 0.06], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', footprint_m: [1.5, 0.5] };
  },
});

// ---------------------------------------------------------------------------------------------

const lamp = prop<{ lit: boolean }>({
  id: 'prop_street_oil_lamp',
  name: 'Oil street lamp',
  category: CAT,
  tags: ['light', 'breakable'],
  variants: [{ id: 'unlit', name: 'Unlit', options: { lit: false } }],
  make(o, rng, m) {
    const iron = vary(rng, PAL.iron, 0.05);
    const h = 3.0;
    const lit = o.lit !== false;
    addBody(m, (pb) => {
      tube(pb, 0.16, 0.3, 6, [0, 0.15, 0], shade(iron, -0.1), { radiusTop: 0.09, bottom: false });
      tube(pb, 0.05, h - 0.3, 6, [0, 0.3 + (h - 0.3) / 2, 0], iron, { top: false, bottom: false });
      tube(pb, 0.07, 0.08, 6, [0, 1.2, 0], shade(iron, -0.15), { bottom: false, top: false });
      // ladder rest
      block(pb, [0.7, 0.05, 0.05], [0, h - 0.25, 0], iron);
      tube(pb, 0.08, 0.06, 6, [0, h + 0.01, 0], shade(iron, -0.15), { bottom: false });
    });
    const lantern = addPart(m, 'lantern', [0, h + 0.04, 0], (pb) => {
      const glass = lit ? PAL.lampGlow : PAL.glass;
      tube(pb, 0.14, 0.34, 4, [0, 0.2, 0], glass, { radiusTop: 0.17, phase: Math.PI / 4, capColor: PAL.ironDark });
      for (const a of [0, 1, 2, 3]) {
        const ang = Math.PI / 4 + (a * Math.PI) / 2;
        cube(pb, [0.025, 0.36, 0.025], [Math.sin(ang) * 0.155, 0.2, Math.cos(ang) * 0.155], PAL.ironDark);
      }
      tube(pb, 0.21, 0.14, 4, [0, 0.44, 0], PAL.ironDark, { radiusTop: 0.0, phase: Math.PI / 4 });
      tube(pb, 0.035, 0.08, 4, [0, 0.54, 0], PAL.ironDark, { phase: Math.PI / 4 });
      if (lit) tube(pb, 0.04, 0.08, 4, [0, 0.15, 0], PP.flame, { radiusTop: 0, phase: Math.PI / 4 });
    });
    m.anchor('light', [0, 0.2, 0], [0, 0, 0], lantern);
    colMinMax(m, [-0.16, 0, -0.16], [0.16, h, 0.16], 'prop');
    return {
      material: 'metal',
      breakable: true,
      lit,
      light: { colour: '#ffd98a', radius_m: 9, intensity: 1 },
      shootable_parts: ['lantern'],
      part_meta: { lantern: { material: 'glass', breakable: true, mass_kg: 3, on_hit: 'shatter' } },
      footprint_m: [0.32, 0.32],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const well = prop<Record<string, never>>({
  id: 'prop_street_well',
  name: 'Well with windlass',
  category: CAT,
  tags: ['water', 'cover', 'interactable'],
  budget: { tris: 400, reason: 'Stone ring, roof, windlass and bucket.' },
  make(_o, rng, m) {
    const stoneC = vary(rng, PAL.stoneGrey, 0.05);
    const wood = woodTone(rng, true);
    const r = 0.72;
    const ringH = 0.75;
    addBody(m, (pb) => {
      tube(pb, r, ringH, 8, [0, ringH / 2, 0], stoneC, { bottom: false, top: false });
      tubeIn(pb, r * 0.8, ringH - 0.1, 8, [0, ringH / 2 + 0.05, 0], shade(stoneC, -0.35));
      hdisc(pb, r * 0.8, 8, [0, 0.1, 0], 0x22313a);
      cube(pb, [0.12, 0.03, 0.26], [0.2, 0.1, 0.1], PAL.woodWarm, { rot: [0, 0.7, 0] });
      // rim: a ring of capstones
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        cube(pb, [0.56, 0.09, 0.24], [Math.sin(a) * r * 0.92, ringH + 0.045, Math.cos(a) * r * 0.92], vary(rng, PAL.stoneLight, 0.06), { rot: [0, a, 0] });
      }
      for (const s of [-1, 1]) block(pb, [0.1, 1.95 - ringH, 0.1], [s * (r - 0.05), ringH + (1.95 - ringH) / 2, 0], wood, { skip: ['ny'] });
      pb.push([0, 1.95, 0]);
      pb.gable([1.9, 0.45, 1.2], [0, 0.225, 0], vary(rng, PAL.shingle, 0.05), { endColor: shade(wood, -0.1), rot: [0, 0, 0] });
      pb.pop();
      rope(pb, [0, 1.38, 0], [0, 0.95, 0], PAL.rope, 0.02);
      tube(pb, 0.12, 0.2, 6, [0, 0.85, 0], wood, { radiusTop: 0.14, capColor: PP.water });
      cube(pb, [0.26, 0.02, 0.02], [0, 0.96, 0], PAL.iron);
    });
    // windlass: drum and crank turn together about X
    const handle = addPart(m, 'handle', [0, 1.45, 0], (pb) => {
      tubeX(pb, 0.07, 1.3, 6, [0, 0, 0], shade(wood, 0.05), { capColor: shade(wood, -0.2) });
      tubeX(pb, 0.08, 0.3, 6, [0, 0, 0], PAL.rope, { top: false, bottom: false });
      cube(pb, [0.04, 0.32, 0.04], [r + 0.04, -0.14, 0], PAL.iron);
      cube(pb, [0.18, 0.04, 0.04], [r + 0.11, -0.28, 0], PAL.leatherDark);
    });
    handle.rotation.x = 0.3;
    m.anchor('bucket', [0, 0.85, 0]);
    m.anchor('use', [r + 0.5, 0, 0]);
    colMinMax(m, [-r, 0, -r], [r, ringH + 0.08, r], 'cover_low');
    return {
      material: 'stone',
      breakable: false,
      interact: ['use', 'drink'],
      part_meta: { handle: { material: 'wood', on_hit: 'spin' } },
      handle_axis: 'x',
      footprint_m: [1.9, 1.5],
    };
  },
});

const pump = prop<Record<string, never>>({
  id: 'prop_street_hand_pump',
  name: 'Hand pump on a stone',
  category: CAT,
  tags: ['water', 'interactable'],
  make(_o, rng, m) {
    const iron = vary(rng, rng.pick([PAL.iron, PAL.paintGreen, PAL.paintRed]), 0.05);
    addBody(m, (pb) => {
      block(pb, [0.7, 0.2, 0.7], [0, 0.1, 0.05], vary(rng, PAL.stoneLight, 0.05));
      block(pb, [0.6, 0.12, 0.35], [0, 0.06, -0.5], vary(rng, PAL.stoneGrey, 0.05), { top: shade(PAL.stoneGrey, -0.25) });
      tube(pb, 0.09, 0.9, 6, [0, 0.65, 0.1], iron, { bottom: false, capColor: shade(iron, -0.2) });
      tube(pb, 0.11, 0.06, 6, [0, 1.12, 0.1], shade(iron, -0.15), { bottom: false });
      bar(pb, [0, 0.85, 0.02], [0, 0.78, -0.22], 0.06, 0.06, iron);
      cube(pb, [0.06, 0.08, 0.06], [0, 0.74, -0.22], iron);
      block(pb, [0.04, 0.2, 0.04], [0, 1.24, 0.1], shade(iron, -0.2));
    });
    addPart(m, 'handle', [0, 1.32, 0.12], (pb) => {
      bar(pb, [0, 0, -0.05], [0, 0.18, 0.62], 0.04, 0.04, iron);
      cube(pb, [0.05, 0.12, 0.05], [0, 0.2, 0.64], PAL.woodDark);
    });
    m.anchor('spout', [0, 0.72, -0.22]);
    m.anchor('use', [0, 0, 0.9]);
    colMinMax(m, [-0.35, 0, -0.3], [0.35, 1.2, 0.4], 'prop');
    return { material: 'metal', breakable: false, interact: ['use', 'drink'], handle_axis: 'x', handle_stroke_rad: 0.5, footprint_m: [0.7, 1.0] };
  },
});

const mountBlock = prop<Record<string, never>>({
  id: 'prop_street_mounting_block',
  name: 'Horse mounting block',
  category: CAT,
  tags: ['horse'],
  make(_o, rng, m) {
    const c = vary(rng, PAL.stoneLight, 0.06);
    addBody(m, (pb) => {
      block(pb, [0.8, 0.22, 0.75], [0, 0.11, 0], c, { top: shade(c, 0.08) });
      block(pb, [0.8, 0.22, 0.4], [0, 0.33, 0.17], shade(c, -0.03), { top: shade(c, 0.1) });
      stone(pb, [0.45, 0, -0.3], 0.14, rng);
    });
    colMinMax(m, [-0.4, 0, -0.375], [0.4, 0.22, 0.375], 'stairs');
    colMinMax(m, [-0.4, 0.22, -0.03], [0.4, 0.44, 0.375], 'stairs');
    return { material: 'stone', breakable: false, interact: 'use', step_heights_m: [0.22, 0.44], footprint_m: [0.8, 0.75] };
  },
});

export const streetEntries: KitEntry<any>[] = [
  hitchPost,
  hitchRail,
  trough,
  barrelEntry,
  crateEntry,
  crateStack,
  sackPile,
  boardwalk,
  bench,
  signpost,
  wantedBoard,
  noticeBoard,
  lamp,
  well,
  pump,
  mountBlock,
];

