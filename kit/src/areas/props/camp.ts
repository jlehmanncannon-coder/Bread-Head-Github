import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { bottle, crate, post, stone } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  cube,
  floorPanel,
  hdisc,
  num,
  prop,
  rope,
  tube,
  tubeX,
  vary,
  woodTone,
} from './util';

/** Camp, part 1: tents and shelters, fire, bedding, seats, tables. */
const CAT = 'prop/camp';

/** A triangle visible from both sides. */
function tri2(pb: PartBuilder, a: Vec3, b: Vec3, c: Vec3, color: number): void {
  pb.tri(a, b, c, color);
  pb.tri(a, c, b, shade(color, -0.12));
}

/** A tent stake with a guy rope from `from` down to the stake at `to` (ground). */
function guy(pb: PartBuilder, from: Vec3, to: Vec3): void {
  rope(pb, from, [to[0], to[1] + 0.12, to[2]], shade(PAL.rope, -0.1), 0.015);
  cube(pb, [0.035, 0.18, 0.035], [to[0], to[1] + 0.06, to[2]], PAL.woodDark, { skip: ['ny'] });
}

// ---------------------------------------------------------------------------------------------

const aFrame = prop<{ flapsOpen: boolean }>({
  id: 'prop_camp_tent_aframe',
  name: 'A-frame tent',
  category: CAT,
  tags: ['tent', 'shelter'],
  budget: { tris: 800, reason: 'Tent (tents are allowed 800).' },
  make(_o, rng, m) {
    const canvas = vary(rng, PAL.canvas, 0.05);
    const L = 2.3;
    const W = 1.7;
    const H = 1.35;
    const hz = L / 2;
    addBody(m, (pb) => {
      // the two roof slopes as thin slabs (both faces render, so the inside is not see-through)
      const slope = Math.atan2(H, W / 2);
      const sl = Math.hypot(H, W / 2);
      for (const s of [-1, 1]) {
        pb.push([(s * W) / 4, H / 2, 0], [0, 0, -s * slope]);
        cube(pb, [sl + 0.04, 0.02, L], [0, 0, 0], s < 0 ? canvas : shade(canvas, -0.08));
        pb.pop();
      }
      // back end closed, front end: doorway with the flaps tied back
      tri2(pb, [-W / 2, 0, hz], [W / 2, 0, hz], [0, H, hz], shade(canvas, -0.04));
      const fz = -hz;
      pb.tri([W / 2, 0, fz], [W * 0.3, 0, fz], [0, H, fz], shade(canvas, -0.04));
      pb.tri([-W * 0.3, 0, fz], [-W / 2, 0, fz], [0, H, fz], shade(canvas, -0.04));
      pb.tri([W * 0.3, 0, fz - 0.002], [-W * 0.3, 0, fz - 0.002], [0, H * 0.98, fz - 0.002], shade(canvas, -0.55));
      // tied-back flaps
      pb.tri([W * 0.3, 0, fz - 0.01], [W * 0.05, 0.2, fz - 0.12], [0.02, H * 0.9, fz - 0.01], shade(canvas, 0.06));
      pb.tri([-W * 0.05, 0.2, fz - 0.12], [-W * 0.3, 0, fz - 0.01], [-0.02, H * 0.9, fz - 0.01], shade(canvas, 0.06));
      // poles and ridge
      for (const z of [-hz - 0.03, hz + 0.03]) block(pb, [0.05, H + 0.15, 0.05], [0, (H + 0.15) / 2, z], PAL.woodWarm);
      cube(pb, [0.05, 0.05, L + 0.1], [0, H + 0.02, 0], PAL.woodWarm);
      guy(pb, [0, H + 0.1, -hz - 0.03], [0, 0, -hz - 0.8]);
      guy(pb, [0, H + 0.1, hz + 0.03], [0, 0, hz + 0.8]);
      for (const s of [-1, 1]) for (const z of [-hz + 0.2, hz - 0.2]) cube(pb, [0.12, 0.04, 0.04], [s * (W / 2 + 0.04), 0.02, z], PAL.woodDark);
      // bedroll peeking out
      floorPanel(pb, 0.6, 1.6, [0.15, 0.005, 0.1], vary(rng, PAL.paintRed, 0.08));
    });
    m.anchor('entrance', [0, 0, -hz - 0.4]);
    m.anchor('sleep', [0.15, 0.05, 0.1]);
    colMinMax(m, [-W / 2, 0, -hz], [W / 2, H, hz], 'prop');
    return { material: 'cloth', breakable: false, interact: 'use', sleeps: 1, bullet_stop: false, footprint_m: [W, L + 1.6] };
  },
});

// ---------------------------------------------------------------------------------------------

interface WallTentOpts {
  open: boolean;
  width: number;
  depth: number;
}

/** Wall tent shell (walls, roof, back gable) with an optional closed front gable. Origin at the floor centre. */
function wallTentShell(pb: PartBuilder, W: number, D: number, wallH: number, ridge: number, canvas: number, frontWall: boolean): void {
  const roofC = shade(canvas, 0.05);
  for (const s of [-1, 1]) cube(pb, [0.02, wallH, D], [(s * W) / 2, wallH / 2, 0], shade(canvas, -0.05), { skip: ['ny'] });
  cube(pb, [W, wallH, 0.02], [0, wallH / 2, D / 2], shade(canvas, -0.08), { skip: ['ny'] });
  const slope = Math.atan2(ridge - wallH, W / 2);
  const sl = Math.hypot(ridge - wallH, W / 2) + 0.18;
  for (const s of [-1, 1]) {
    pb.push([(s * W) / 4 + s * 0.04, (wallH + ridge) / 2 - 0.03, 0], [0, 0, -s * slope]);
    cube(pb, [sl, 0.025, D + 0.2], [0, 0, 0], s < 0 ? roofC : shade(roofC, -0.08));
    pb.pop();
  }
  tri2(pb, [-W / 2, wallH, D / 2], [W / 2, wallH, D / 2], [0, ridge, D / 2], shade(canvas, -0.08));
  if (frontWall) tri2(pb, [W / 2, wallH, -D / 2], [-W / 2, wallH, -D / 2], [0, ridge, -D / 2], shade(canvas, -0.03));
  // ridge pole ends and corner poles show at the gables
  for (const z of [-D / 2 - 0.03, D / 2 + 0.03]) block(pb, [0.06, ridge + 0.1, 0.06], [0, (ridge + 0.1) / 2, z], PAL.woodWarm);
}

const wallTent = prop<WallTentOpts>({
  id: 'prop_camp_wall_tent',
  name: 'Wall tent (flaps as parts)',
  category: CAT,
  tags: ['tent', 'shelter'],
  budget: { tris: 800, reason: 'Tent (tents are allowed 800).' },
  variants: [{ id: 'open', name: 'Flaps open', options: { open: true } }],
  make(o, rng, m) {
    const canvas = vary(rng, PAL.canvas, 0.05);
    const W = num(o.width, 2.8, 2, 4);
    const D = num(o.depth, 3.4, 2.4, 5);
    const wallH = 1.25;
    const ridge = 2.4;
    addBody(m, (pb) => {
      wallTentShell(pb, W, D, wallH, ridge, canvas, true);
      // stovepipe through a tin collar
      tube(pb, 0.06, 1.0, 6, [W / 4, ridge + 0.1, D / 4], PAL.ironDark, { top: false });
      tube(pb, 0.15, 0.03, 6, [W / 4, ridge - 0.16, D / 4], PAL.tin, { bottom: false });
      for (const s of [-1, 1]) {
        guy(pb, [s * (W / 2 + 0.1), wallH + 0.05, -D / 3], [s * (W / 2 + 0.9), 0, -D / 3]);
        guy(pb, [s * (W / 2 + 0.1), wallH + 0.05, D / 3], [s * (W / 2 + 0.9), 0, D / 3]);
      }
      // interior: a cot and a crate
      block(pb, [0.75, 0.4, 1.9], [-W / 2 + 0.5, 0.2, 0.4], PAL.woodWarm, { top: vary(rng, PAL.paintNavy, 0.1) });
      crate(pb, [W / 2 - 0.45, 0, D / 2 - 0.45], [0.55, 0.45, 0.5], PAL.woodHoney, 0.2);
    });
    const open = o.open ? 1.35 : 0;
    const flapW = W / 2;
    const flapL = addPart(m, 'flap_l', [-W / 2, 0, -D / 2], (pb) => cube(pb, [flapW, wallH, 0.02], [flapW / 2, wallH / 2, 0], canvas));
    flapL.rotation.y = open;
    const flapR = addPart(m, 'flap_r', [W / 2, 0, -D / 2], (pb) => cube(pb, [flapW, wallH, 0.02], [-flapW / 2, wallH / 2, 0], shade(canvas, 0.03)));
    flapR.rotation.y = -open;
    m.anchor('entrance', [0, 0, -D / 2 - 0.5]);
    m.anchor('sleep', [-W / 2 + 0.5, 0.42, 0.4]);
    m.anchor('smoke', [W / 4, ridge + 0.62, D / 4]);
    colMinMax(m, [-W / 2, 0, -D / 2], [-W / 2 + 0.03, wallH, D / 2], 'wall');
    colMinMax(m, [W / 2 - 0.03, 0, -D / 2], [W / 2, wallH, D / 2], 'wall');
    colMinMax(m, [-W / 2, 0, D / 2 - 0.03], [W / 2, wallH, D / 2], 'wall');
    return {
      material: 'cloth',
      breakable: false,
      interact: ['open', 'use'],
      bullet_stop: false,
      flaps: ['flap_l', 'flap_r'],
      flap_axis: 'y',
      flap_open_rad: 1.35,
      sleeps: 2,
      footprint_m: [W + 1.8, D],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const leanTo = prop<Record<string, never>>({
  id: 'prop_camp_lean_to',
  name: 'Lean-to of poles and boughs',
  category: CAT,
  tags: ['shelter'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const W = 2.6;
    const front = 1.6;
    const D = 2.0;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        post(pb, s * (W / 2 - 0.1), -D / 2 + 0.1, front + 0.1, 0.1, shade(wood, -0.1));
        bar(pb, [s * (W / 2 - 0.1), front, -D / 2 + 0.1], [s * (W / 2 - 0.1), 0, D / 2], 0.08, 0.08, wood);
      }
      tubeX(pb, 0.06, W + 0.2, 5, [0, front + 0.02, -D / 2 + 0.1], shade(wood, 0.05));
      // roof of poles laid across, then a thatch of boughs
      const slope = Math.atan2(front, D - 0.1);
      const sl = Math.hypot(front, D - 0.1);
      pb.push([0, front / 2 + 0.06, 0.05], [slope, 0, 0]);
      for (let i = 0; i < 4; i++) {
        const c = vary(rng, rng.pick([PP.leaf, PP.leafDark]), 0.08);
        cube(pb, [W + rng.range(-0.1, 0.2), 0.09, sl / 3.6], [rng.range(-0.05, 0.05), 0.03 + (i % 2) * 0.02, -sl / 2 + sl / 8 + (i * sl) / 4.3], c, { top: shade(c, 0.08) });
      }
      for (const x of [-0.9, -0.3, 0.3, 0.9]) cube(pb, [0.06, 0.06, sl], [x, -0.04, 0], wood);
      pb.pop();
      // bed of boughs and a bedroll
      block(pb, [2.0, 0.1, 1.2], [0, 0.05, 0.1], vary(rng, PP.leafDark, 0.06));
      block(pb, [0.7, 0.08, 1.4], [0.4, 0.14, 0.1], vary(rng, PAL.paintRed, 0.08), { top: vary(rng, PAL.paintRed, 0.1) });
    });
    m.anchor('sleep', [0.4, 0.2, 0.1]);
    colMinMax(m, [-W / 2, 0, -D / 2], [W / 2, front + 0.1, D / 2], 'prop');
    return { material: 'wood', breakable: false, interact: 'use', sleeps: 1, bullet_stop: false, footprint_m: [W, D] };
  },
});

const tarp = prop<Record<string, never>>({
  id: 'prop_camp_tarp_shelter',
  name: 'Tarp shelter on two poles',
  category: CAT,
  tags: ['shelter'],
  make(_o, rng, m) {
    const c = vary(rng, rng.pick([PAL.canvas, PAL.paintSage, PAL.cloth]), 0.05);
    const L = 2.6;
    const H = 1.5;
    const W = 2.4;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) block(pb, [0.06, H + 0.1, 0.06], [s * (L / 2 + 0.05), (H + 0.1) / 2, 0], PAL.woodWarm);
      rope(pb, [-L / 2 - 0.9, 0, 0], [-L / 2 - 0.05, H + 0.05, 0], PAL.rope, 0.015);
      rope(pb, [L / 2 + 0.9, 0, 0], [L / 2 + 0.05, H + 0.05, 0], PAL.rope, 0.015);
      // the tarp: one slope to the ground at the back, a short awning at the front
      const back = Math.atan2(H - 0.3, W * 0.55);
      const bl = Math.hypot(H - 0.3, W * 0.55);
      pb.push([0, (H + 0.3) / 2, (W * 0.55) / 2], [back, 0, 0]);
      cube(pb, [L, 0.02, bl], [0, 0, 0], c);
      pb.pop();
      const fr = Math.atan2(0.35, W * 0.4);
      const fl = Math.hypot(0.35, W * 0.4);
      pb.push([0, H - 0.175, -(W * 0.4) / 2], [-fr, 0, 0]);
      cube(pb, [L, 0.02, fl], [0, 0, 0], shade(c, 0.05));
      pb.pop();
      for (const x of [-L / 2, 0, L / 2]) cube(pb, [0.04, 0.2, 0.04], [x, 0.1, W * 0.55 + 0.05], PAL.woodDark);
      // a saddle as a pillow and a coffee cup
      block(pb, [0.5, 0.22, 0.35], [0.6, 0.11, 0.6], PAL.leather, { top: shade(PAL.leather, 0.1) });
      tube(pb, 0.04, 0.08, 6, [-0.4, 0.04, 0.2], PAL.paintBlue, { capColor: PAL.ink });
    });
    colMinMax(m, [-L / 2 - 0.08, 0, -W * 0.4], [L / 2 + 0.08, H, W * 0.55], 'prop');
    return { material: 'cloth', breakable: false, interact: 'use', bullet_stop: false, sleeps: 1, footprint_m: [L + 1.8, W] };
  },
});

// ---------------------------------------------------------------------------------------------

const leaderTent = prop<Record<string, never>>({
  id: 'prop_camp_leader_tent',
  name: "Gang leader's big tent (rug, map table)",
  category: CAT,
  tags: ['tent', 'shelter', 'furnished'],
  budget: { tris: 800, reason: 'Tent with furnished interior.' },
  make(_o, rng, m) {
    const canvas = vary(rng, PAL.canvas, 0.04);
    const W = 4.4;
    const D = 4.2;
    const wallH = 1.6;
    const ridge = 3.0;
    const wood = woodTone(rng);
    addBody(m, (pb) => {
      wallTentShell(pb, W, D, wallH, ridge, canvas, true);
      // front wall rolled up into an awning on two poles
      const aw = Math.atan2(0.4, 1.4);
      pb.push([0, wallH - 0.2, -D / 2 - 0.7], [-aw, 0, 0]);
      cube(pb, [W * 0.7, 0.025, Math.hypot(0.4, 1.4)], [0, 0, 0], shade(canvas, 0.04));
      pb.pop();
      for (const s of [-1, 1]) block(pb, [0.06, wallH - 0.4, 0.06], [s * W * 0.33, (wallH - 0.4) / 2, -D / 2 - 1.35], PAL.woodWarm);
      for (const s of [-1, 1]) cube(pb, [W * 0.15, wallH, 0.025], [s * (W / 2 - W * 0.075), wallH / 2, -D / 2], shade(canvas, -0.03), { skip: ['ny'] });
      // a pennant on the ridge pole
      tri2(pb, [0, ridge + 0.1, -D / 2 - 0.03], [0, ridge + 0.4, -D / 2 - 0.03], [0.5, ridge + 0.28, -D / 2 - 0.03], PAL.signRed);
      block(pb, [0.04, 0.5, 0.04], [0, ridge + 0.25, -D / 2 - 0.03], PAL.woodDark);
      // rug with a border
      floorPanel(pb, 3.0, 2.4, [0, 0.004, 0.1], vary(rng, PP.rug, 0.05));
      floorPanel(pb, 2.6, 2.0, [0, 0.006, 0.1], PP.rugTrim);
      floorPanel(pb, 2.4, 1.8, [0, 0.008, 0.1], shade(PP.rug, -0.12));
      // map table
      const ty = 0.78;
      block(pb, [1.5, 0.05, 0.9], [0, ty - 0.025, 0.2], wood, { top: shade(wood, 0.08) });
      for (const x of [-0.65, 0.65]) for (const z of [-0.15, 0.55]) block(pb, [0.06, ty - 0.05, 0.06], [x, (ty - 0.05) / 2, z], shade(wood, -0.2));
      floorPanel(pb, 1.1, 0.7, [0, ty + 0.002, 0.2], PP.paperOld);
      // the map: a river, a rail line, a circled target
      floorPanel(pb, 0.9, 0.04, [0, ty + 0.004, 0.32], PP.water);
      floorPanel(pb, 0.04, 0.6, [0.2, ty + 0.004, 0.2], PAL.ink);
      for (let i = 0; i < 5; i++) floorPanel(pb, 0.1, 0.012, [0.2, ty + 0.005, -0.06 + i * 0.13], PAL.ink);
      hdisc(pb, 0.07, 6, [0.2, ty + 0.006, 0.02], PAL.signRed);
      hdisc(pb, 0.05, 6, [0.2, ty + 0.007, 0.02], PP.paperOld);
      // lantern and a decanter on the table
      tube(pb, 0.06, 0.18, 4, [-0.55, ty + 0.09, 0.4], PAL.lampGlow, { phase: Math.PI / 4, capColor: PAL.ironDark });
      bottle(pb, [0.6, ty, 0.45], rng, 'square');
      // the chair behind it, the cot and a strongbox at the back
      block(pb, [0.5, 0.45, 0.5], [0, 0.225, 0.95], shade(wood, -0.1), { top: PAL.velvet });
      cube(pb, [0.5, 0.6, 0.06], [0, 0.75, 1.18], shade(wood, -0.1));
      block(pb, [0.8, 0.42, 2.0], [-W / 2 + 0.55, 0.21, 0.6], PAL.woodWarm, { top: vary(rng, PAL.paintNavy, 0.08) });
      block(pb, [0.7, 0.45, 0.45], [W / 2 - 0.5, 0.225, D / 2 - 0.4], PAL.ironDark, { top: PAL.brass });
    });
    m.anchor('map', [0, 0.8, 0.2]);
    m.anchor('seat', [0, 0.47, 0.95]);
    m.anchor('entrance', [0, 0, -D / 2 - 0.5]);
    colMinMax(m, [-W / 2, 0, -D / 2], [-W / 2 + 0.03, wallH, D / 2], 'wall');
    colMinMax(m, [W / 2 - 0.03, 0, -D / 2], [W / 2, wallH, D / 2], 'wall');
    colMinMax(m, [-W / 2, 0, D / 2 - 0.03], [W / 2, wallH, D / 2], 'wall');
    colMinMax(m, [-0.75, 0, -0.25], [0.75, 0.8, 0.65], 'flippable', 'wood');
    return { material: 'cloth', breakable: false, interact: ['use', 'read', 'sit'], bullet_stop: false, footprint_m: [W, D + 1.4] };
  },
});

// ---------------------------------------------------------------------------------------------

/** Flames: a few stacked cones. Origin at their base. */
function flames(pb: PartBuilder, at: Vec3, s: number): void {
  const [x, y, z] = at;
  tube(pb, 0.2 * s, 0.45 * s, 4, [x, y + 0.225 * s, z], PP.flame, { radiusTop: 0, bottom: false, phase: 0.3 });
  tube(pb, 0.12 * s, 0.55 * s, 4, [x + 0.06 * s, y + 0.275 * s, z - 0.04 * s], PP.flameTip, { radiusTop: 0, bottom: false, phase: 0.9 });
  tube(pb, 0.1 * s, 0.35 * s, 4, [x - 0.1 * s, y + 0.175 * s, z + 0.05 * s], PP.ember, { radiusTop: 0, bottom: false, phase: 0.1 });
}

/** A ring of stones with ash and crossed logs. */
function firePit(pb: PartBuilder, rng: Rng, r: number, lit: boolean): void {
  hdisc(pb, r * 0.9, 7, [0, 0.01, 0], PP.ash);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng.range(-0.1, 0.1);
    stone(pb, [Math.sin(a) * r, 0, Math.cos(a) * r], 0.22, rng);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI;
    pb.push([0, 0.07, 0], [0, a, 0.15]);
    tubeX(pb, 0.05, r * 1.3, 5, [0, 0, 0], vary(rng, PAL.woodDark, 0.1), { capColor: lit ? PP.ember : PP.ash });
    pb.pop();
  }
  if (lit) flames(pb, [0, 0.08, 0], r * 1.1);
}

const campfire = prop<{ lit: boolean }>({
  id: 'prop_camp_campfire',
  name: 'Campfire with stones, spit and coffee pot',
  category: CAT,
  tags: ['fire', 'light', 'interactable'],
  budget: { tris: 360, reason: 'Stone ring, logs, flames, spit and coffee pot in one prop.' },
  variants: [{ id: 'out', name: 'Gone out', options: { lit: false } }],
  make(o, rng, m) {
    const lit = o.lit !== false;
    const r = 0.5;
    addBody(m, (pb) => {
      firePit(pb, rng, r, lit);
      // spit: two forked sticks and a crossbar with supper on it
      for (const s of [-1, 1]) {
        bar(pb, [s * 0.7, 0, 0], [s * 0.66, 0.75, 0], 0.04, 0.04, PAL.woodWarm, ['ny']);
        bar(pb, [s * 0.66, 0.68, 0], [s * 0.6, 0.82, 0], 0.03, 0.03, PAL.woodWarm, ['ny']);
      }
      cube(pb, [1.6, 0.03, 0.03], [0, 0.72, 0], PAL.woodPale, { skip: ['px', 'nx'] });
      cube(pb, [0.3, 0.12, 0.14], [0.05, 0.72, 0], vary(rng, 0x8a4b33, 0.05), { rot: [0.3, 0, 0] });
      // coffee pot warming on a stone
      const pot = vary(rng, PAL.paintBlue, 0.06);
      tube(pb, 0.08, 0.18, 6, [0.42, 0.2, -0.3], pot, { radiusTop: 0.06, bottom: false, capColor: shade(pot, -0.2) });
      tube(pb, 0.025, 0.05, 4, [0.42, 0.31, -0.3], PAL.ironDark);
      bar(pb, [0.36, 0.2, -0.3], [0.28, 0.28, -0.3], 0.02, 0.02, pot);
      cube(pb, [0.02, 0.14, 0.03], [0.51, 0.22, -0.3], PAL.ironDark);
    });
    m.anchor('fire', [0, 0.1, 0]);
    m.anchor('spit', [0, 0.72, 0]);
    m.anchor('coffee', [0.42, 0.3, -0.3]);
    colMinMax(m, [-0.6, 0, -0.6], [0.6, 0.3, 0.6], 'prop');
    return {
      material: 'stone',
      breakable: false,
      interact: 'use',
      lit,
      hazard: lit ? 'fire' : undefined,
      light: lit ? { colour: '#f2a43a', radius_m: 8, flicker: true } : undefined,
      footprint_m: [1.5, 1.2],
    };
  },
});

const tripod = prop<{ lit: boolean }>({
  id: 'prop_camp_cooking_tripod',
  name: 'Cooking tripod and pot',
  category: CAT,
  tags: ['fire', 'interactable'],
  make(o, rng, m) {
    const lit = o.lit !== false;
    const top = 1.35;
    addBody(m, (pb) => {
      firePit(pb, rng, 0.42, lit);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        bar(pb, [Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75], [Math.sin(a) * 0.05, top + 0.1, Math.cos(a) * 0.05], 0.045, 0.045, vary(rng, PAL.woodWarm, 0.08));
      }
      rope(pb, [0, top, 0], [0, 0.72, 0], PAL.ironDark, 0.015);
      tube(pb, 0.2, 0.22, 8, [0, 0.55, 0], PAL.ironDark, { radiusTop: 0.22, top: false });
      hdisc(pb, 0.2, 8, [0, 0.63, 0], vary(rng, 0x8a5a33, 0.05));
      bar(pb, [-0.21, 0.66, 0], [0, 0.72, 0], 0.012, 0.012, PAL.iron);
      bar(pb, [0.21, 0.66, 0], [0, 0.72, 0], 0.012, 0.012, PAL.iron);
    });
    m.anchor('fire', [0, 0.1, 0]);
    m.anchor('pot', [0, 0.62, 0]);
    colMinMax(m, [-0.5, 0, -0.5], [0.5, 0.67, 0.5], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', lit, hazard: lit ? 'fire' : undefined, footprint_m: [1.5, 1.5] };
  },
});

// ---------------------------------------------------------------------------------------------

const bedroll = prop<{ rolled: boolean }>({
  id: 'prop_camp_bedroll',
  name: 'Bedroll',
  category: CAT,
  tags: ['bed', 'interactable'],
  variants: [{ id: 'rolled', name: 'Rolled and tied', options: { rolled: true } }],
  make(o, rng, m) {
    const blanket = vary(rng, rng.pick([PAL.paintRed, PAL.paintNavy, PAL.paintGreen, PP.flannel]), 0.05);
    const tarpC = vary(rng, PAL.canvas, 0.05);
    addBody(m, (pb) => {
      if (o.rolled) {
        tubeX(pb, 0.14, 0.75, 6, [0, 0.13, 0], blanket, { capColor: shade(blanket, 0.15) });
        tubeX(pb, 0.145, 0.75, 6, [0, 0.13, 0], tarpC, { top: false, bottom: false, rot: [0, 0, Math.PI / 2] });
        for (const x of [-0.22, 0.22]) tubeX(pb, 0.15, 0.04, 6, [x, 0.13, 0], PAL.leatherDark, { top: false, bottom: false });
      } else {
        block(pb, [0.9, 0.05, 2.0], [0, 0.025, 0], tarpC);
        block(pb, [0.78, 0.07, 1.5], [0, 0.07, 0.15], blanket, { top: shade(blanket, 0.08) });
        cube(pb, [0.78, 0.04, 0.35], [0, 0.12, -0.58], shade(blanket, 0.15), { rot: [0.1, 0, 0] });
        block(pb, [0.5, 0.12, 0.3], [0, 0.11, -0.8], PAL.paintCream);
        // boots standing by the foot
        for (const x of [0.55, 0.7]) block(pb, [0.1, 0.28, 0.24], [x, 0.14, 0.9], PAL.leatherDark);
      }
    });
    if (!o.rolled) m.anchor('sleep', [0, 0.12, 0.1]);
    colMinMax(m, o.rolled ? [-0.38, 0, -0.15] : [-0.45, 0, -1.0], o.rolled ? [0.38, 0.27, 0.15] : [0.45, 0.12, 1.0], 'prop');
    return { material: 'cloth', breakable: false, interact: o.rolled ? 'loot' : 'use', mass_kg: 6, footprint_m: o.rolled ? [0.8, 0.3] : [0.9, 2.0] };
  },
});

const logSeats = prop<{ count: number }>({
  id: 'prop_camp_log_seats',
  name: 'Log seats',
  category: CAT,
  tags: ['furniture'],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 3, 1, 4));
    const seats: Vec3[] = [];
    addBody(m, (pb) => {
      for (let i = 0; i < count; i++) {
        const a = -0.9 + (i * 1.8) / Math.max(1, count - 1) + rng.range(-0.1, 0.1);
        const R = 1.4;
        const x = Math.sin(a) * R;
        const z = Math.cos(a) * R - R;
        const bark = vary(rng, rng.pick([PAL.woodWarm, PAL.woodRed, PAL.woodDark]), 0.08);
        pb.push([x, 0.2, z], [0, a + Math.PI / 2, 0]);
        tubeX(pb, 0.2, rng.range(1.1, 1.5), 7, [0, 0, 0], bark, { capColor: vary(rng, PAL.woodPale, 0.05) });
        pb.pop();
        seats.push([x, 0.4, z]);
      }
    });
    seats.forEach((s, i) => m.anchor(`seat_${i + 1}`, s));
    seats.forEach((s) => m.collider([s[0], 0.2, s[2]], [0.5, 0.4, 0.5], 'prop'));
    return { material: 'wood', breakable: false, interact: 'sit', seats: count, footprint_m: [2.8, 1.2] };
  },
});

const tableStools = prop<{ stools: number }>({
  id: 'prop_camp_table_stools',
  name: 'Camp table and stools',
  category: CAT,
  tags: ['furniture'],
  make(o, rng, m) {
    const wood = woodTone(rng);
    const n = Math.round(num(o.stools, 3, 0, 4));
    const spots: Vec3[] = [
      [0, 0, -0.75],
      [0, 0, 0.75],
      [-1.0, 0, 0],
      [1.0, 0, 0],
    ];
    addBody(m, (pb) => {
      const ty = 0.74;
      for (let i = 0; i < 4; i++) cube(pb, [1.2, 0.035, 0.18], [0, ty - 0.017, -0.29 + i * 0.193], vary(rng, wood, 0.05), { skip: ['px', 'nx'] });
      cube(pb, [1.2, 0.035, 0.78], [0, ty - 0.02, 0], vary(rng, wood, 0.05), { skip: ['py'] });
      // folding X legs
      for (const s of [-1, 1]) {
        bar(pb, [s * 0.5, 0, -0.32], [s * 0.5, ty - 0.04, 0.32], 0.04, 0.04, shade(wood, -0.2));
        bar(pb, [s * 0.5, 0, 0.32], [s * 0.5, ty - 0.04, -0.32], 0.04, 0.04, shade(wood, -0.2));
      }
      // tin plates and cups
      hdisc(pb, 0.11, 6, [-0.3, ty + 0.003, -0.15], PAL.tin);
      hdisc(pb, 0.11, 6, [0.3, ty + 0.003, 0.15], PAL.tin);
      tube(pb, 0.04, 0.09, 6, [0.1, ty + 0.045, -0.2], PAL.paintBlue, { capColor: PAL.ink });
      for (let i = 0; i < n; i++) {
        const [x, , z] = spots[i]!;
        const c = vary(rng, wood, 0.06);
        tube(pb, 0.17, 0.04, 6, [x, 0.44, z], c, { bottom: false });
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          bar(pb, [x + Math.sin(a) * 0.17, 0, z + Math.cos(a) * 0.17], [x + Math.sin(a) * 0.08, 0.42, z + Math.cos(a) * 0.08], 0.035, 0.035, shade(c, -0.2), ['ny']);
        }
      }
    });
    for (let i = 0; i < n; i++) m.anchor(`seat_${i + 1}`, [spots[i]![0], 0.46, spots[i]![2]]);
    colMinMax(m, [-0.6, 0, -0.39], [0.6, 0.74, 0.39], 'flippable');
    return { material: 'wood', breakable: true, interact: 'sit', seats: n, footprint_m: [2.4, 1.9] };
  },
});

const cardsCrate = prop<Record<string, never>>({
  id: 'prop_camp_crate_cards',
  name: 'Crate-as-table with a card game',
  category: CAT,
  tags: ['furniture', 'minigame'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const top = 0.62;
    addBody(m, (pb) => {
      crate(pb, [0, 0, 0], [0.8, top, 0.7], wood, 0.05);
      // cards in front of three players and a pot in the middle
      const hands: [number, number, number][] = [
        [0, -0.22, 0],
        [-0.26, 0.1, 1.2],
        [0.26, 0.1, -1.2],
      ];
      for (const [x, z, a] of hands) {
        pb.push([x, top + 0.003, z], [0, a, 0]);
        for (let k = 0; k < 3; k++) floorPanel(pb, 0.06, 0.09, [k * 0.035 - 0.035, k * 0.0006, 0], k === 1 ? PAL.signRed : PP.card);
        pb.pop();
      }
      floorPanel(pb, 0.07, 0.1, [0.02, top + 0.004, 0.08], PAL.paintNavy);
      for (let k = 0; k < 4; k++) tube(pb, 0.022, 0.012, 6, [rng.range(-0.08, 0.08), top + 0.006 + k * 0.012, rng.range(-0.06, 0.04)], PAL.gold, { bottom: false });
      bottle(pb, [0.3, top, -0.22], rng, 'round');
      // upturned crates as stools
      for (const [x, z, a] of [[0, -0.75, 0.2], [-0.75, 0.25, -0.3]] as const) {
        const c = woodTone(rng);
        block(pb, [0.45, 0.4, 0.4], [x, 0.2, z], c, { rot: [0, a, 0], top: shade(c, 0.1) });
        cube(pb, [0.47, 0.05, 0.42], [x, 0.33, z], shade(c, -0.25), { rot: [0, a, 0], skip: ['py', 'ny'] });
      }
    });
    m.anchor('seat_1', [0, 0.42, -0.75]);
    m.anchor('seat_2', [-0.75, 0.42, 0.25]);
    m.anchor('table', [0, top, 0]);
    colMinMax(m, [-0.4, 0, -0.35], [0.4, top, 0.35], 'cover_low');
    return { material: 'wood', breakable: true, interact: ['sit', 'use'], minigame: 'cards', footprint_m: [1.6, 1.6] };
  },
});

export const campEntries: KitEntry<any>[] = [aFrame, wallTent, leanTo, tarp, leaderTent, campfire, tripod, bedroll, logSeats, tableStools, cardsCrate];
export { firePit, flames, tri2 };
