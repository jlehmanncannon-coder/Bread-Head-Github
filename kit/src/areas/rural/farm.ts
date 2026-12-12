import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { buildHouse, win } from './house';
import {
  Bld,
  barrel,
  beam,
  chimney,
  crate,
  deck,
  door,
  fence,
  gableRoof,
  ladder,
  poly,
  shedInfill,
  shedRoof,
  shell,
  steps,
  stove,
  table,
  trough,
} from './lib';
import type { SizeOpts } from './ranch';

const CAT = 'building/rural/ranch';

// ------------------------------------------------------------------ farmhouse

const farmhouse: KitEntry<SizeOpts> = {
  id: 'rural_farmhouse',
  name: 'Farmhouse (Buttermilk Valley clapboard)',
  category: CAT,
  tags: ['farm', 'house', 'buttermilk_valley', 'enterable', 'two_storey'],
  variants: [{ id: 'open', name: 'Door open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_farmhouse', seed);
    const rng = B.rng;
    const w = options.w ?? 9;
    const d = options.d ?? 7;
    const fy = 0.55;
    const sh = 2.9;
    const wall = rng.pick([PAL.paintWhite, PAL.paintCream, PAL.paintCream, PAL.paintSage, PAL.paintPink, PAL.paintMustard]);
    const trim = wall === PAL.paintWhite || wall === PAL.paintCream ? rng.pick([PAL.paintGreen, PAL.paintNavy, PAL.paintRed]) : PAL.paintWhite;
    const roof = rng.pick([PAL.shingleRed, PAL.slate, PAL.shingle]);
    const brick = rng.pick([PAL.brickRed, PAL.brickBrown]);
    const info = buildHouse(B, {
      w,
      d,
      wallH: sh * 2,
      fy,
      siding: 'clap',
      lineStep: 0.4,
      wall,
      trim: PAL.paintWhite,
      frame: PAL.paintWhite,
      shutter: trim,
      foundation: PAL.stoneLight,
      roof: { kind: 'gable', rise: 2.6, color: roof, over: 0.4, overEnd: 0.35, courses: 3 },
      door: { at: 0, style: 'panel', color: trim === PAL.paintWhite ? PAL.paintRed : trim, trim: shade(trim, -0.3) },
      extraDoors: [{ name: 'door_back', side: 'back', at: -w * 0.25, color: PAL.woodWarm }],
      windows: [
        win('front', -w * 0.3, 0.8, 0.85, 1.35, true),
        win('front', w * 0.3, 0.8, 0.85, 1.35, true),
        win('front', -w * 0.3, sh + 0.8, 0.85, 1.3, true),
        win('front', w * 0.3, sh + 0.8, 0.85, 1.3, true),
        win('left', 0, 0.8, 0.85, 1.35),
        win('left', 0, sh + 0.8, 0.85, 1.3),
        win('right', -d * 0.2, 0.8, 0.85, 1.35),
        win('right', d * 0.2, sh + 0.8, 0.85, 1.3),
        win('back', w * 0.2, 0.8, 0.85, 1.35),
        win('back', w * 0.2, sh + 0.8, 0.85, 1.3),
      ],
      porch: { depth: 2.4, rail: true, roof, deck: PAL.paintNavy === trim ? PAL.woodWeathered : PAL.slate, post: PAL.paintWhite, roofY: fy + sh - 0.15 },
      doorOpen: options.doorOpen,
    });
    // front cross gable with an arched-looking window
    const cg = 2.8;
    const cRise = 2.2;
    const wt = info.wallTop;
    B.b.gable([d / 2 + 0.3, cRise, cg], [0, wt + cRise / 2, -d / 4 - 0.15], roof, { rot: [0, Math.PI / 2, 0], endColor: wall });
    for (const s of [-1, 1]) {
      beam(B.b, [s * (cg / 2 + 0.06), wt - 0.06, -d / 2 - 0.32], [0, wt + cRise + 0.06, -d / 2 - 0.32], 0.12, PAL.paintWhite, 0.14);
    }
    B.b.box([0.7, 1.0, 0.04], [0, wt + 0.75, -d / 2 - 0.31], PAL.glassDark);
    B.b.box([0.86, 0.08, 0.08], [0, wt + 0.22, -d / 2 - 0.33], PAL.paintWhite);
    B.b.prism(0.36, 0.05, 6, [0, wt + 1.28, -d / 2 - 0.31], PAL.paintWhite, { rot: [Math.PI / 2, 0, 0] });
    B.b.prism(0.3, 0.06, 6, [0, wt + 1.28, -d / 2 - 0.32], PAL.glassDark, { rot: [Math.PI / 2, 0, 0] });
    // brick chimneys at both gable ends, inside the walls
    for (const s of [-1, 1]) chimney(B, s * (w / 2 - 0.6), d * 0.1, wt + 1.5, wt + 3.3, brick, 0.6, s < 0 ? 'chimney_smoke' : 'chimney_smoke_2');
    // second floor with stairwell and stairs along the right wall
    const f2 = fy + sh;
    B.box([w - 0.32, 0.14, d - 0.32 - 2.6], [0, f2 - 0.07, -1.3], PAL.woodWarm, 'floor');
    B.box([w - 0.32 - 1.1, 0.14, 2.6], [-0.55, f2 - 0.07, d / 2 - 0.16 - 1.3], PAL.woodWarm, 'floor');
    const nSt = 14;
    const sz0 = d / 2 - 0.2 - 2.6;
    B.b.wedge([1.0, sh, 2.6], [w / 2 - 0.7, fy + sh / 2, sz0 + 1.3], PAL.woodHoney, { rot: [0, Math.PI, 0] });
    for (let i = 0; i < nSt; i++) {
      const y = fy + ((i + 1) * sh) / nSt;
      const z = sz0 + ((i + 0.5) * 2.6) / nSt;
      B.col([w / 2 - 0.7, y - 0.05, z], [1.0, 0.1, 2.6 / nSt], 'stairs');
      if (i % 2 === 0) B.b.box([1.02, 0.03, 0.05], [w / 2 - 0.7, y - (sh / nSt) * 0.5, z + 0.05], PAL.woodDark);
    }
    table(B, -w * 0.2, -0.3, fy, 1.6, 0.9);
    stove(B, -w * 0.32, d / 2 - 0.7, fy, f2 - 0.2, 'stove_smoke');
    // porch swing and flower boxes
    B.b.box([1.4, 0.08, 0.45], [w * 0.32, fy + 0.5, -d / 2 - 0.6], PAL.paintWhite);
    B.b.box([1.4, 0.45, 0.06], [w * 0.32, fy + 0.75, -d / 2 - 0.4], PAL.paintWhite);
    for (const s of [-1, 1]) B.b.box([0.02, sh - 0.7, 0.02], [w * 0.32 + s * 0.65, fy + 0.55 + (sh - 0.7) / 2, -d / 2 - 0.6], PAL.rope);
    B.col([w * 0.32, fy + 0.6, -d / 2 - 0.55], [1.4, 0.5, 0.5], 'prop');
    for (const s of [-1, 1]) {
      B.b.box([1.0, 0.2, 0.22], [s * w * 0.3, fy + sh + 0.7, -d / 2 - 0.12], PAL.woodWarm);
      for (let k = 0; k < 3; k++) B.b.box([0.2, 0.14, 0.14], [s * w * 0.3 - 0.3 + k * 0.3, fy + sh + 0.85, -d / 2 - 0.12], rng.pick([PAL.paintRed, PAL.paintPink, PAL.paintMustard, PAL.paintGreen]));
    }
    B.anchor('upstairs', [0, f2, -1.3]);
    B.stairRun([w / 2 - 0.7, fy, sz0 - 0.4], [w / 2 - 0.7, f2, sz0 + 2.9]);
    return B.finish({ footprint_m: [w + 0.8, d + 2.9], storeys: 2, type: 'farmhouse', region_style: 'buttermilk_valley', enterable: true, storey_height_m: sh });
  },
};

// ------------------------------------------------------------------ smokehouse

const smokehouse: KitEntry<{ doorOpen: number; stone: boolean }> = {
  id: 'rural_smokehouse',
  name: 'Smokehouse',
  category: CAT,
  tags: ['farm', 'smokehouse', 'enterable'],
  variants: [
    { id: 'open', name: 'Door open (hams!)', options: { doorOpen: 1 } },
    { id: 'stone', name: 'Stone', options: { stone: true } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_smokehouse', seed);
    const rng = B.rng;
    const w = 2.6;
    const d = 2.6;
    const stone = options.stone ?? rng.chance(0.4);
    const wall = stone ? PAL.stoneGrey : rng.pick([PAL.woodWeathered, PAL.woodGrey, PAL.woodDark]);
    B.box([w + 0.1, 0.15, d + 0.1], [0, 0.075, 0], PAL.stoneDark, 'floor');
    shell(B, { w, d, h: 2.4, y0: 0.15, t: stone ? 0.3 : 0.12, color: wall, siding: stone ? 'stone' : 'plank', frame: PAL.woodDark, openings: [{ side: 'front', at: 0, w: 0.85, h: 1.9, kind: 'door' }] });
    // soot streaks
    for (let i = 0; i < 3; i++) B.b.box([0.1 + rng.next() * 0.15, 0.35, 0.01], [rng.range(-1, 1), 2.35, -d / 2 - 0.006], shade(wall, -0.35));
    const roof = rng.pick([PAL.shingle, PAL.woodDark, PAL.tinRoof]);
    gableRoof(B, { w, d, y: 2.55, rise: 1.7, color: roof, gableColor: wall, over: 0.3, overEnd: 0.25, axis: 'z' });
    // ridge vent with its own little roof
    B.b.box([0.5, 0.35, 0.9], [0, 4.4, 0], shade(wall, -0.2));
    B.b.box([0.52, 0.12, 0.92], [0, 4.35, 0], PAL.coal);
    B.b.gable([1.2, 0.35, 0.8], [0, 4.75, 0], roof, { rot: [0, Math.PI / 2, 0] });
    B.anchor('smoke', [0, 4.6, 0]);
    door(B, { w, d, t: stone ? 0.3 : 0.12, at: 0, y0: 0.15, dw: 0.85, dh: 1.9, color: PAL.woodDark, trim: PAL.iron, open: options.doorOpen ?? 0 });
    // hams and sausages on a rail
    B.b.box([w - 0.6, 0.06, 0.06], [0, 2.3, 0.2], PAL.woodDark);
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5;
      B.b.box([0.02, 0.3, 0.02], [x, 2.12, 0.2], PAL.rope);
      if (i % 2) B.b.prism(0.14, 0.42, 6, [x, 1.75, 0.2], PAL.woodRed, { radiusTop: 0.06 });
      else for (let k = 0; k < 3; k++) B.b.box([0.06, 0.4, 0.06], [x - 0.08 + k * 0.08, 1.8, 0.2], PAL.brickBrown);
    }
    // fire pit
    B.b.box([0.7, 0.2, 0.7], [0, 0.25, 0.3], PAL.stoneDark);
    B.b.box([0.5, 0.06, 0.5], [0, 0.36, 0.3], PAL.coal);
    B.col([0, 0.25, 0.3], [0.7, 0.2, 0.7], 'prop');
    B.anchor('door', [0, 0, -d / 2 - 0.6]);
    B.anchor('interior', [0, 0.15, 0]);
    return B.finish({ footprint_m: [w + 0.6, d + 0.6], storeys: 1, type: 'smokehouse', region_style: 'territory', enterable: true, material: stone ? 'stone' : 'wood' });
  },
};

// ------------------------------------------------------------------ root cellar

/** Earth mound: half-octagon loaf from z0 to z1 with a sloped back end. */
function berm(B: Bld, R: number, Hm: number, z0: number, z1: number, color: number, endColor: number): void {
  const n = 4;
  const prof: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    prof.push([Math.cos(a) * R, Math.sin(a) * Hm]);
  }
  const zb = z1 + Hm * 0.8;
  for (let i = 0; i < n; i++) {
    const [xa, ya] = prof[i]!;
    const [xb, yb] = prof[i + 1]!;
    const c = shade(color, (i % 2 ? -0.04 : 0.03));
    // top strip
    poly(B.b, [[xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1]], [(xa + xb) / 2, (ya + yb) / 2, 0], c);
    // back slope down to the ground at zb
    poly(B.b, [[xa, ya, z1], [xb, yb, z1], [xb * 0.6, 0, zb], [xa * 0.6, 0, zb]], [(xa + xb) / 2, (ya + yb) / 2, 1], shade(c, -0.05));
  }
  poly(B.b, prof.map(([x, y]) => [x, y, z0] as [number, number, number]), [0, 0, -1], endColor);
}

const rootCellar: KitEntry<{ doorOpen: number; length: number }> = {
  id: 'rural_root_cellar',
  name: 'Root cellar (earth-bermed)',
  category: CAT,
  tags: ['farm', 'cellar', 'enterable', 'shelter'],
  variants: [{ id: 'open', name: 'Door open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_root_cellar', seed);
    const rng = B.rng;
    const L = options.length ?? 4.5;
    const W = 3.2;
    const H = 2.3;
    const grass = rng.pick([PAL.paintSage, shade(PAL.paintGreen, 0.15), shade(PAL.paintSage, -0.1)]);
    const earth = shade(PAL.woodWarm, -0.2);
    // earth mound: a long squat half-prism, ends rounded off with smaller prisms
    berm(B, W * 0.95, 2.8, -L / 2 + 0.3, L / 2 + 0.3, grass, earth);
    // stone headwall with the door
    const fz = -L / 2 + 0.3;
    const hw = 2.8;
    B.box([hw, H + 0.4, 0.5], [0, (H + 0.4) / 2, fz], PAL.stoneLight);
    for (let i = 0; i < 14; i++) {
      const x = rng.range(-hw / 2 + 0.2, hw / 2 - 0.2);
      const y = rng.range(0.2, H + 0.2);
      if (Math.abs(x) < 0.65 && y < 2.15) continue;
      B.b.box([rng.range(0.25, 0.45), rng.range(0.15, 0.25), 0.02], [x, y, fz - 0.255], rng.chance(0.5) ? PAL.stoneGrey : shade(PAL.stoneLight, 0.1));
    }
    // wing walls
    for (const s of [-1, 1]) {
      B.b.wedge([0.4, 1.4, 1.2], [s * 1.6, 0.7, fz - 0.4], PAL.stoneGrey, { rot: [0, Math.PI, 0] });
      B.col([s * 1.6, 0.6, fz - 0.4], [0.4, 1.2, 1.2], 'cover_low');
    }
    // arch: keystone and voussoirs
    B.b.box([1.4, 0.3, 0.56], [0, 2.2, fz], PAL.stoneGrey);
    B.b.box([0.3, 0.38, 0.6], [0, 2.25, fz], PAL.stoneDark);
    // door opening walls (colliders with a gap)
    B.col([-(0.45 + (hw / 2 - 0.45) / 2), H / 2, fz], [hw / 2 - 0.45, H, 0.5], 'wall');
    B.col([0.45 + (hw / 2 - 0.45) / 2, H / 2, fz], [hw / 2 - 0.45, H, 0.5], 'wall');
    B.col([0, H + 0.05, fz], [0.9, 0.3, 0.5], 'wall');
    B.b.box([0.92, 2.04, 0.02], [0, 1.02, fz - 0.23], PAL.ink);
    door(B, { w: hw, d: -2 * fz + 0.5, at: 0, y0: 0, dw: 0.9, dh: 2.0, t: 0.5, color: PAL.woodWeathered, trim: PAL.woodDark, open: options.doorOpen ?? 0 });
    // inside: side walls, roof and floor as colliders; shelves of jars
    B.col([-W / 2 - 0.1, H / 2, 0.3], [0.3, H, L - 0.6], 'wall');
    B.col([W / 2 + 0.1, H / 2, 0.3], [0.3, H, L - 0.6], 'wall');
    B.col([0, H / 2, L / 2 + 0.3], [W, H, 0.3], 'wall');
    B.col([0, H + 0.3, 0.3], [W, 0.6, L - 0.6], 'roof');
    B.box([W - 0.2, 0.05, L - 0.8], [0, 0.025, 0.3], earth, 'floor');
    for (const s of [-1, 1]) {
      for (const y of [0.6, 1.2]) {
        B.b.box([0.4, 0.05, L - 1.4], [s * (W / 2 - 0.45), y, 0.5], PAL.woodWarm);
        for (let k = 0; k < 5; k++) B.b.box([0.12, 0.18, 0.12], [s * (W / 2 - 0.45), y + 0.115, -0.6 + k * 0.55], rng.pick([PAL.paintMustard, PAL.paintRed, PAL.paintGreen, PAL.glass]));
      }
      B.col([s * (W / 2 - 0.45), 0.7, 0.5], [0.4, 1.4, L - 1.4], 'prop');
    }
    // vent pipe
    B.b.prism(0.1, 1.2, 6, [0, H + 0.6, 0.8], PAL.iron);
    B.b.box([0.3, 0.06, 0.3], [0, H + 1.22, 0.8], PAL.iron);
    B.anchor('door', [0, 0, fz - 0.9]);
    B.anchor('interior', [0, 0.05, 0.4]);
    return B.finish({ footprint_m: [W * 1.9, L + 1.6], storeys: 1, type: 'root_cellar', region_style: 'territory', enterable: true, material: 'dirt', tornado_shelter: true });
  },
};

// ------------------------------------------------------------------ silo

const silo: KitEntry<{ height: number; radius: number }> = {
  id: 'rural_silo',
  name: 'Stave silo',
  category: CAT,
  tags: ['farm', 'silo', 'landmark'],
  variants: [{ id: 'tall', name: 'Tall', options: { height: 14 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_silo', seed);
    const rng = B.rng;
    const H = options.height ?? 10;
    const r = options.radius ?? 2.0;
    const kind = rng.pick(['stave', 'brick', 'stone'] as const);
    const body = kind === 'stave' ? rng.pick([PAL.woodWeathered, PAL.paintBarn, PAL.woodHoney]) : kind === 'brick' ? PAL.brickRed : PAL.stoneLight;
    const sides = 12;
    B.b.prism(r + 0.1, 0.4, sides, [0, 0.2, 0], PAL.stoneGrey);
    B.b.prism(r, H, sides, [0, 0.4 + H / 2, 0], body);
    const bands = kind === 'stave' ? Math.round(H / 1.2) : Math.round(H / 2.5);
    for (let i = 1; i < bands; i++) B.b.prism(r + 0.03, kind === 'stave' ? 0.07 : 0.12, sides, [0, 0.4 + (i * H) / bands, 0], kind === 'stave' ? PAL.iron : shade(body, -0.15));
    // dome cap
    const capC = rng.pick([PAL.tinRoof, PAL.paintBarn, PAL.shingle, PAL.copper]);
    B.b.prism(r + 0.15, 0.7, sides, [0, 0.4 + H + 0.35, 0], capC, { radiusTop: r * 0.75 });
    B.b.prism(r * 0.75, 0.6, sides, [0, 0.4 + H + 1.0, 0], capC, { radiusTop: r * 0.3 });
    B.b.prism(r * 0.3, 0.3, sides, [0, 0.4 + H + 1.45, 0], capC, { radiusTop: 0.05 });
    B.b.box([0.6, 0.5, 0.5], [0, 0.4 + H + 0.9, -r * 0.62], shade(capC, -0.2));
    // enclosed chute up the front with little doors
    const cz = -r - 0.3;
    B.box([0.8, H, 0.6], [0, 0.4 + H / 2, cz + 0.05], shade(body, -0.25), 'wall');
    for (let y = 1.2; y < H; y += 1.5) B.b.box([0.5, 0.6, 0.02], [0, y, cz - 0.26], PAL.woodDark);
    ladder(B, 0.65, cz - 0.05, 0, H + 0.4, PAL.iron);
    B.col([0, 0.4 + H / 2, 0], [r * 1.9, H + 0.8, r * 1.45], 'wall');
    B.col([0, 0.4 + H / 2, 0], [r * 1.45, H + 0.8, r * 1.9], 'wall');
    B.anchor('top', [0, 0.4 + H + 1.6, 0]);
    B.anchor('ladder', [0.65, 0, cz - 0.5]);
    return B.finish({ footprint_m: [r * 2 + 0.4, r * 2 + 1.0], storeys: 1, type: 'silo', region_style: 'buttermilk_valley', enterable: false, material: kind === 'stave' ? 'wood' : kind, silo_material: kind });
  },
};

// ------------------------------------------------------------------ granary

const granary: KitEntry<SizeOpts> = {
  id: 'rural_granary',
  name: 'Granary on stone piers',
  category: CAT,
  tags: ['farm', 'granary', 'enterable'],
  variants: [{ id: 'open', name: 'Door open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_granary', seed);
    const rng = B.rng;
    const w = options.w ?? 4;
    const d = options.d ?? 5;
    const fy = 0.9;
    const wall = rng.pick([PAL.paintBarn, PAL.woodWeathered, PAL.paintMustard, PAL.woodHoney]);
    const trim = wall === PAL.woodWeathered || wall === PAL.woodHoney ? PAL.woodDark : PAL.paintWhite;
    // staddle stones: mushroom piers keep the rats out
    for (const sx of [-1, 0, 1]) {
      for (const sz of [-1, 1]) {
        const x = sx * (w / 2 - 0.3);
        const z = sz * (d / 2 - 0.3);
        B.b.prism(0.18, fy - 0.15, 6, [x, (fy - 0.15) / 2, z], PAL.stoneGrey, { radiusTop: 0.12 });
        B.b.prism(0.32, 0.14, 8, [x, fy - 0.08, z], PAL.stoneLight);
        B.col([x, fy / 2, z], [0.4, fy, 0.4], 'prop');
      }
    }
    B.b.box([w, 0.2, d], [0, fy + 0.1, 0], PAL.woodDark);
    B.col([0, fy + 0.1, 0], [w, 0.2, d], 'floor');
    B.b.box([w - 0.3, 0.02, d - 0.3], [0, fy + 0.21, 0], PAL.woodWarm);
    const y0 = fy + 0.2;
    shell(B, { w, d, h: 2.5, y0, t: 0.12, color: wall, siding: 'clap', lineStep: 0.22, trim, frame: trim, openings: [{ side: 'front', at: 0, w: 1.0, h: 2.0, kind: 'door' }, { side: 'left', at: 0, w: 0.5, h: 0.5, sill: 1.6, kind: 'window' }] });
    gableRoof(B, { w, d, y: y0 + 2.5, rise: 1.5, color: rng.pick([PAL.shingle, PAL.tinRoof, PAL.slate]), gableColor: wall, axis: 'z', over: 0.3, overEnd: 0.3 });
    B.b.box([0.5, 0.5, 0.04], [0, y0 + 3.05, -d / 2 - 0.02], trim);
    door(B, { w, d, t: 0.12, at: 0, y0, dw: 1.0, dh: 2.0, color: shade(wall, -0.25), trim, style: 'barn', open: options.doorOpen ?? 0 });
    steps(B, 0, -d / 2 - 0.28 * 5, y0, 1.2, PAL.woodWeathered);
    // grain sacks and bins
    for (let i = 0; i < 5; i++) B.b.box([0.45, 0.6, 0.35], [rng.range(-w / 2 + 0.5, w / 2 - 0.5), y0 + 0.3, rng.range(0.2, d / 2 - 0.5)], PAL.canvas, { rot: [0, rng.range(0, 3), 0] });
    for (const s of [-1, 1]) B.box([1.0, 1.1, d - 1.6], [s * (w / 2 - 0.62), y0 + 0.55, 0.3], PAL.woodWarm, 'prop');
    B.anchor('door', [0, 0, -d / 2 - 0.28 * 5 - 0.5]);
    B.anchor('interior', [0, y0, 0]);
    return B.finish({ footprint_m: [w + 0.6, d + 2.0], storeys: 1, type: 'granary', region_style: 'buttermilk_valley', enterable: true });
  },
};

// ------------------------------------------------------------------ windmill pump

const windmill: KitEntry<{ height: number; vanes: number; bladeAngle: number }> = {
  id: 'rural_windmill_pump',
  name: 'Windmill pump tower',
  category: CAT,
  tags: ['ranch', 'farm', 'windmill', 'water', 'landmark'],
  variants: [{ id: 'short', name: 'Short', options: { height: 7 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_windmill_pump', seed);
    const rng = B.rng;
    const H = options.height ?? 9;
    const base = 1.4;
    const top = 0.35;
    const wood = rng.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodGrey]);
    const vaneC = rng.pick([PAL.paintRed, PAL.tin, PAL.paintWhite, PAL.paintMustard]);
    // four legs
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        beam(B.b, [sx * base, 0, sz * base], [sx * top, H, sz * top], 0.16, wood);
        B.col([sx * base, 0.6, sz * base], [0.3, 1.2, 0.3], 'prop');
        B.b.box([0.4, 0.3, 0.4], [sx * base, 0.15, sz * base], PAL.stoneGrey);
      }
    }
    // horizontal girts and cross braces
    const lv = [0.25, 0.5, 0.75];
    for (const f of [0, ...lv]) {
      const y = H * f + 0.2;
      const hs = base + (top - base) * ((y - 0) / H);
      if (f > 0) {
        B.b.box([hs * 2 + 0.1, 0.08, 0.08], [0, y, -hs], wood);
        B.b.box([hs * 2 + 0.1, 0.08, 0.08], [0, y, hs], wood);
        B.b.box([0.08, 0.08, hs * 2 + 0.1], [-hs, y, 0], wood);
        B.b.box([0.08, 0.08, hs * 2 + 0.1], [hs, y, 0], wood);
      }
    }
    for (let i = 0; i < 3; i++) {
      const ya = H * (i / 4) + 0.2;
      const yb = H * ((i + 1) / 4) + 0.2;
      const ha = base + (top - base) * (ya / H);
      const hb = base + (top - base) * (yb / H);
      beam(B.b, [-ha, ya, -ha - 0.05], [hb, yb, -hb - 0.05], 0.06, shade(wood, -0.15));
      beam(B.b, [-ha - 0.05, ya, ha], [-hb - 0.05, yb, -hb], 0.06, shade(wood, -0.15));
    }
    // platform and ladder
    B.box([1.6, 0.08, 1.6], [0, H - 0.6, 0], PAL.woodDark, 'floor');
    ladder(B, 0, -base * 0.55, 0, H - 0.6, wood);
    // head: gearbox, tail, and the wheel (part)
    B.b.box([0.35, 0.35, 0.8], [0, H + 0.25, 0.1], PAL.iron);
    B.b.box([0.08, 0.08, 2.2], [0, H + 0.3, 1.4], PAL.iron);
    poly(B.b, [[0, H + 0.0, 2.2], [0, H + 1.0, 2.2], [0, H + 0.8, 3.1], [0, H + 0.1, 3.1]], [1, 0, 0], vaneC, true, 0.02);
    B.b.box([0.02, 0.5, 0.6], [0, H + 0.5, 2.7], vaneC);
    const wheel = new PartBuilder();
    const nv = options.vanes ?? 16;
    const R = 1.5;
    wheel.prism(0.14, 0.3, 8, [0, 0, 0], PAL.ironDark, { rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < nv; i++) {
      const a = (i / nv) * Math.PI * 2;
      wheel.push([0, 0, 0], [0, 0, a]);
      wheel.box([0.3, R - 0.4, 0.02], [0, 0.4 + (R - 0.4) / 2, 0], i % 4 === 0 ? shade(vaneC, -0.15) : vaneC, { rot: [0, 0.45, 0] });
      wheel.pop();
    }
    for (let i = 0; i < nv; i++) {
      const a = ((i + 0.5) / nv) * Math.PI * 2;
      wheel.push([0, 0, 0], [0, 0, a]);
      wheel.box([2 * R * Math.sin(Math.PI / nv) + 0.02, 0.05, 0.05], [0, R, 0.04], PAL.iron);
      wheel.pop();
    }
    // spokes
    for (let i = 0; i < 4; i++) {
      wheel.push([0, 0, 0], [0, 0, (i * Math.PI) / 2 + Math.PI / 4]);
      wheel.box([0.04, R, 0.04], [0, R / 2, 0.06], PAL.iron);
      wheel.pop();
    }
    const wp = B.part('blades', wheel, [0, H + 0.3, -0.45], { kind: 'spin', axis: 'z', rate_rad_s: 2.5 });
    wp.rotation.z = options.bladeAngle ?? 0;
    // pump rod (slides up and down with the wheel)
    const rod = new PartBuilder();
    rod.box([0.04, H - 0.2, 0.04], [0, -(H - 0.2) / 2, 0], PAL.steel);
    B.part('pump_rod', rod, [0, H, 0.05], { kind: 'slide', axis: 'y', travel_m: 0.2 });
    // pump head, tank and trough at the foot
    B.b.box([0.25, 0.9, 0.25], [0, 0.45, 0.05], PAL.iron);
    B.b.box([0.08, 0.08, 0.5], [0, 0.75, -0.25], PAL.iron);
    const tx = 2.9;
    B.b.prism(1.3, 1.6, 12, [tx, 0.8, 0.6], PAL.woodWeathered, { capColor: PAL.paintTeal });
    for (const y of [0.3, 0.8, 1.3]) B.b.prism(1.32, 0.06, 12, [tx, y, 0.6], PAL.iron);
    B.col([tx, 0.8, 0.6], [2.4, 1.6, 2.4], 'cover_high');
    trough(B, 0.2, -2.1, 2.6);
    beam(B.b, [0, 0.7, -0.5], [0.2, 0.62, -1.8], 0.08, PAL.iron);
    B.anchor('platform', [0, H - 0.55, 0]);
    B.anchor('water', [0.2, 0.6, -2.1]);
    return B.finish({ footprint_m: [6.6, 6.2], storeys: 1, type: 'windmill_pump', region_style: 'big_lonesome', enterable: false, landmark: true });
  },
};

// ------------------------------------------------------------------ cider press shed

/** Blocky apple crate: a box full of red/green bumps. */
function appleCrate(B: Bld, x: number, z: number, y: number, rot = 0): void {
  const rng = B.rng.fork('apples' + x + z);
  B.b.push([x, y, z], [0, rot, 0]);
  B.b.box([0.7, 0.4, 0.5], [0, 0.2, 0], PAL.woodHoney);
  for (let i = 0; i < 6; i++) B.b.box([0.14, 0.12, 0.14], [-0.22 + (i % 3) * 0.22, 0.43, i < 3 ? -0.1 : 0.1], rng.pick([PAL.paintRed, PAL.paintRed, PAL.paintGreen, PAL.signRed]));
  B.b.pop();
  B.col([x, y + 0.25, z], [0.7, 0.5, 0.7], 'cover_low');
}

const ciderShed: KitEntry<{ w: number; screwTurn: number }> = {
  id: 'rural_cider_press_shed',
  name: 'Cider press shed',
  category: CAT,
  tags: ['farm', 'orchard', 'buttermilk_valley', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_cider_press_shed', seed);
    const rng = B.rng;
    const w = options.w ?? 6;
    const d = 4.5;
    const H = 2.9;
    const wall = rng.pick([PAL.woodHoney, PAL.woodWeathered, PAL.paintBarn]);
    deck(B, 0, 0, w, d, 0.15, PAL.woodWarm, 0.15, true);
    // closed back, half sides, open front
    shell(B, { w, d, h: H, y0: 0.15, t: 0.12, color: wall, siding: 'board', skip: ['front'], sideH: { left: 1.2, right: 1.2 } });
    for (const sx of [-1, 1]) B.post(sx * (w / 2 - 0.08), -d / 2 + 0.08, 0.15, H + 0.15, 0.16, PAL.woodDark, 'prop');
    B.post(0, -d / 2 + 0.08, 0.15, H + 0.15, 0.16, PAL.woodDark, 'prop');
    for (const sx of [-1, 1]) B.box([0.16, 0.16, d], [sx * (w / 2 - 0.08), H + 0.07, 0], PAL.woodDark);
    B.box([w, 0.2, 0.16], [0, H + 0.05, -d / 2 + 0.08], PAL.woodDark);
    const roof = rng.pick([PAL.shingle, PAL.shingleRed, PAL.thatch]);
    gableRoof(B, { w, d, y: H + 0.15, rise: 1.5, color: roof, gableColor: wall, over: 0.4, overEnd: 0.3, courses: 3 });
    // the press: two posts, crossbeam, a big screw, basket and tray
    const px = -0.6;
    const pz = 0.4;
    B.box([1.6, 0.35, 1.3], [px, 0.33, pz], PAL.woodDark, 'prop');
    B.b.box([1.4, 0.05, 1.1], [px, 0.53, pz], PAL.woodRed);
    for (const s of [-1, 1]) B.post(px + s * 0.75, pz, 0.15, 2.4, 0.2, PAL.woodDark, 'prop');
    B.b.box([1.8, 0.3, 0.3], [px, 2.35, pz], PAL.woodDark);
    B.b.prism(0.42, 0.8, 10, [px, 0.95, pz], PAL.woodHoney, { capColor: PAL.paintRed });
    for (const y of [0.65, 1.25]) B.b.prism(0.44, 0.06, 10, [px, y, pz], PAL.iron);
    const screw = new PartBuilder();
    screw.prism(0.08, 1.0, 6, [0, -0.5, 0], PAL.iron);
    for (let k = 0; k < 5; k++) screw.prism(0.11, 0.04, 6, [0, -0.15 - k * 0.18, 0], PAL.ironDark);
    screw.box([0.36, 0.1, 0.36], [0, -1.02, 0], PAL.woodWarm);
    screw.box([1.4, 0.06, 0.06], [0, -0.25, 0], PAL.woodWarm);
    const sp = B.part('press_screw', screw, [px, 2.4, pz], { kind: 'spin', axis: 'y', rate_rad_s: 0.8 });
    sp.rotation.y = options.screwTurn ?? 0;
    // spout and bucket
    B.b.box([0.12, 0.08, 0.4], [px, 0.4, pz - 0.75], PAL.woodWarm);
    B.b.prism(0.16, 0.3, 8, [px, 0.3, pz - 1.0], PAL.woodHoney, { capColor: PAL.paintMustard });
    // barrels and apples
    barrel(B, w / 2 - 0.6, d / 2 - 0.6, 0.15);
    barrel(B, w / 2 - 1.3, d / 2 - 0.6, 0.15);
    B.b.prism(0.3, 0.9, 8, [w / 2 - 0.6, 0.15 + 0.3, 0.3], PAL.woodWarm, { rot: [0, 0, Math.PI / 2], capColor: shade(PAL.woodWarm, -0.2) });
    appleCrate(B, 1.2, -1.2, 0.15);
    appleCrate(B, 1.6, -0.3, 0.15, 0.3);
    appleCrate(B, 1.4, -0.75, 0.65, 0.1);
    appleCrate(B, -w / 2 - 0.6, -d / 2 + 0.3, 0, 0.2);
    // sign board on the gable
    const sy = H - 0.3;
    B.b.box([1.8, 0.42, 0.05], [w / 4, sy, -d / 2 - 0.05], PAL.paintCream);
    drawText(B.b, 'CIDER', { height: 0.26, center: [w / 4, sy, -d / 2 - 0.08], color: PAL.signRed, maxWidth: 1.6 });
    for (const s of [-1, 1]) B.b.box([0.03, 0.35, 0.03], [w / 4 + s * 0.7, H - 0.0, -d / 2 - 0.05], PAL.iron);
    B.anchor('door', [0, 0, -d / 2 - 0.8]);
    B.anchor('interior', [0, 0.15, 0]);
    B.anchor('press', [px, 0.15, pz - 0.9]);
    return B.finish({ footprint_m: [w + 1.4, d + 0.8], storeys: 1, type: 'cider_press_shed', region_style: 'buttermilk_valley', enterable: true });
  },
};

// ------------------------------------------------------------------ pig sty

export function pig(pb: PartBuilder, x: number, z: number, yaw: number, s = 1, color: number = PAL.paintPink): void {
  pb.push([x, 0, z], [0, yaw, 0], [s, s, s]);
  pb.box([0.5, 0.42, 0.85], [0, 0.45, 0], color);
  pb.box([0.36, 0.34, 0.26], [0, 0.5, -0.5], color);
  pb.box([0.18, 0.12, 0.08], [0, 0.45, -0.66], shade(color, -0.12));
  pb.box([0.03, 0.03, 0.01], [-0.04, 0.45, -0.705], PAL.ink);
  pb.box([0.03, 0.03, 0.01], [0.04, 0.45, -0.705], PAL.ink);
  pb.box([0.1, 0.1, 0.05], [-0.13, 0.69, -0.52], shade(color, -0.12), { rot: [0.4, 0, 0] });
  pb.box([0.1, 0.1, 0.05], [0.13, 0.69, -0.52], shade(color, -0.12), { rot: [0.4, 0, 0] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pb.box([0.1, 0.25, 0.1], [sx * 0.16, 0.125, sz * 0.3], shade(color, -0.08));
  pb.box([0.04, 0.12, 0.04], [0, 0.6, 0.44], color, { rot: [0.6, 0, 0] });
  pb.pop();
}

const pigSty: KitEntry<{ w: number; pigs: number }> = {
  id: 'rural_pig_sty',
  name: 'Pig sty',
  category: CAT,
  tags: ['farm', 'pigs'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_pig_sty', seed);
    const rng = B.rng;
    const w = options.w ?? 5;
    const sd = 2.2;
    const pd = 3.4;
    const stone = rng.chance(0.5);
    const wall = stone ? PAL.stoneGrey : PAL.woodWeathered;
    // shelter at the back
    const zs = pd / 2;
    B.b.push([0, 0, zs]);
    shell(B, { w, d: sd, h: 1.5, t: stone ? 0.25 : 0.1, color: wall, siding: stone ? 'stone' : 'plank', skip: ['front'], noCollide: true });
    shedRoof(B, { w, d: sd, yLow: 1.5, yHigh: 1.9, color: rng.pick([PAL.tinRoof, PAL.shingle, PAL.rust]), over: 0.25, noCollide: true });
    shedInfill(B, w, sd, 1.5, 1.9, stone ? 0.25 : 0.1, wall);
    B.b.pop();
    B.box([w, 0.4, 0.15], [0, 1.7, zs + sd / 2 - 0.08], wall);
    B.col([0, 0.85, zs + sd / 2 - 0.1], [w, 1.7, 0.2], 'wall');
    B.col([-w / 2 + 0.1, 0.75, zs], [0.2, 1.5, sd], 'wall');
    B.col([w / 2 - 0.1, 0.75, zs], [0.2, 1.5, sd], 'wall');
    B.col([0, 1.7, zs], [w, 0.4, sd], 'roof');
    B.box([w - 0.5, 0.08, sd - 0.4], [0, 0.04, zs + 0.1], shade(PAL.hay, -0.12));
    // pen in front
    const z0 = zs - sd / 2;
    const z1 = z0 - pd;
    const penH = 0.95;
    if (stone) {
      for (const [ax, az, bx, bz] of [
        [-w / 2, z0, -w / 2, z1],
        [w / 2, z0, w / 2, z1],
      ] as const) {
        B.box([0.35, penH, Math.abs(bz - az)], [(ax + bx) / 2, penH / 2, (az + bz) / 2], PAL.stoneLight, 'cover_low');
      }
      B.box([w * 0.35, penH, 0.35], [-w / 2 + (w * 0.35) / 2, penH / 2, z1], PAL.stoneLight, 'cover_low');
      B.box([w * 0.35, penH, 0.35], [w / 2 - (w * 0.35) / 2, penH / 2, z1], PAL.stoneLight, 'cover_low');
    } else {
      fence(B, -w / 2, z0, -w / 2, z1, penH, PAL.woodWeathered);
      fence(B, w / 2, z0, w / 2, z1, penH, PAL.woodWeathered);
      fence(B, -w / 2, z1, -w * 0.15, z1, penH, PAL.woodWeathered);
      fence(B, w * 0.15, z1, w / 2, z1, penH, PAL.woodWeathered);
    }
    // gate (part) across the opening
    const gw = w * 0.3;
    const gate = new PartBuilder();
    for (const y of [0.25, 0.55, 0.85]) gate.box([gw, 0.1, 0.05], [gw / 2, y, 0], PAL.woodHoney);
    gate.box([0.08, 0.95, 0.06], [0.04, 0.475, 0], PAL.woodDark);
    gate.box([0.08, 0.95, 0.06], [gw - 0.04, 0.475, 0], PAL.woodDark);
    beam(gate, [0.05, 0.25, -0.04], [gw - 0.05, 0.85, -0.04], 0.07, PAL.woodDark);
    B.part('gate', gate, [-gw / 2, 0, z1], { kind: 'hinge', axis: 'y', open_rad: 1.6 });
    B.col([0, 0.5, z1], [gw, 1.0, 0.1], 'door');
    // mud, trough, pigs
    B.b.box([w - 0.8, 0.03, pd - 0.8], [0, 0.015, (z0 + z1) / 2], shade(PAL.woodDark, 0.1));
    B.b.box([w * 0.4, 0.02, 1.2], [w * 0.1, 0.035, (z0 + z1) / 2 + 0.3], shade(PAL.woodDark, -0.15));
    trough(B, -w / 2 + 0.6, (z0 + z1) / 2, 1.6, Math.PI / 2);
    const prng = rng.fork('pigs');
    const n = options.pigs ?? 3;
    const spots: [number, number][] = [
      [0.2, -0.9],
      [w / 2 - 1.0, 0.5],
      [-0.6, 0.9],
      [w / 2 - 1.2, -1.0],
    ];
    const zm = (z0 + z1) / 2;
    for (let i = 0; i < Math.min(n, spots.length); i++) {
      const [sx, sz] = spots[i]!;
      pig(B.b, sx + prng.range(-0.15, 0.15), zm + sz + prng.range(-0.1, 0.1), prng.range(0, 6.28), i === 0 ? 1.15 : prng.range(0.75, 1), prng.chance(0.25) ? PAL.paintPlum : PAL.paintPink);
    }
    B.anchor('door', [0, 0, z1 - 0.8]);
    B.anchor('pen', [0, 0, (z0 + z1) / 2]);
    B.anchor('trough', [-w / 2 + 0.6, 0, (z0 + z1) / 2]);
    crate(B, w / 2 + 0.6, z1 + 0.5, 0, 0.6, PAL.woodHoney, 0.3);
    return B.finish({ footprint_m: [w + 1, pd + sd + 0.8], storeys: 1, type: 'pig_sty', region_style: 'territory', enterable: false });
  },
};

export const farmEntries: KitEntry<any>[] = [farmhouse, smokehouse, rootCellar, silo, granary, windmill, ciderShed, pigSty];
