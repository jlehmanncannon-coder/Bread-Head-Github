import { PAL, shade } from '../../core';
import type { KitEntry } from '../../core';
import { bottle, hat, hayBale, post, sackHead, sandbag, tinCan, tuft } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  coverTag,
  cube,
  disc,
  floorPanel,
  letter,
  num,
  panel,
  prop,
  rope,
  tube,
  tubeZ,
  vary,
  woodTone,
} from './util';
import type { PartMeta } from './util';

/**
 * Shooting range and combat props. Targets face -Z (toward the shooter standing on their -Z side).
 * Every shootable piece is its own part; meta.shootable_parts lists them, meta.part_meta says what they are.
 */
const CAT = 'prop/range';

// ---------------------------------------------------------------------------------------------

interface RailOpts {
  count: number;
  length: number;
}

const bottleRail = prop<RailOpts>({
  id: 'prop_range_bottle_rail',
  name: 'Bottles on a rail',
  category: CAT,
  tags: ['target', 'shootable'],
  variants: [{ id: 'long', name: 'Long rail, 9 bottles', options: { count: 9, length: 2.6 } }],
  budget: { tris: 400, reason: 'Nine-bottle variant; the default six-bottle rail is under 300.' },
  make(o, rng, m) {
    const count = Math.round(num(o.count, 6, 1, 10));
    const len = num(o.length, 1.8, 0.6, 3.2);
    const wood = woodTone(rng, true);
    const railY = 0.95;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        const x = s * (len / 2 - 0.12);
        post(pb, x, 0, railY - 0.05, 0.1, wood);
        bar(pb, [x - 0.25, 0, 0], [x, 0.45, 0], 0.06, 0.06, shade(wood, -0.1));
      }
      block(pb, [len, 0.05, 0.2], [0, railY - 0.025, 0], shade(wood, 0.05), { top: shade(wood, 0.12) });
      block(pb, [len - 0.1, 0.08, 0.04], [0, 0.45, 0], shade(wood, -0.12));
    });
    const names: string[] = [];
    const partMeta: Record<string, PartMeta> = {};
    const step = (len - 0.2) / count;
    for (let i = 0; i < count; i++) {
      const name = `bottle_${i + 1}`;
      const x = -len / 2 + 0.1 + step * (i + 0.5) + rng.range(-0.03, 0.03);
      const br = rng.fork(name);
      addPart(m, name, [x, railY, rng.range(-0.03, 0.03)], (pb) => bottle(pb, [0, 0, 0], br));
      names.push(name);
      partMeta[name] = { material: 'glass', breakable: true, mass_kg: 0.45, on_hit: 'shatter' };
    }
    m.anchor('top', [0, railY, 0]);
    colMinMax(m, [-len / 2, 0, -0.1], [len / 2, railY, 0.1], 'prop');
    return {
      material: 'wood',
      breakable: false,
      shootable_parts: names,
      part_meta: partMeta,
      footprint_m: [len, 0.6],
      rail_height_m: railY,
    };
  },
});

// ---------------------------------------------------------------------------------------------

const canFence = prop<RailOpts>({
  id: 'prop_range_can_fence',
  name: 'Tin cans on a fence',
  category: CAT,
  tags: ['target', 'shootable'],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 6, 1, 8));
    const len = num(o.length, 2.2, 1, 3);
    const wood = woodTone(rng, true);
    const topY = 1.1;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * (len / 2 - 0.08), 0, topY + 0.05, 0.13, wood);
      block(pb, [len, 0.045, 0.16], [0, topY - 0.0225, 0], shade(wood, 0.06), { top: shade(wood, 0.14) });
      bar(pb, [-len / 2, 0.55, -0.08], [len / 2, 0.6, -0.08], 0.04, 0.12, shade(wood, -0.08));
    });
    const names: string[] = [];
    const partMeta: Record<string, PartMeta> = {};
    for (let i = 0; i < count; i++) {
      const name = `can_${i + 1}`;
      const x = -len / 2 + 0.25 + ((len - 0.5) * (i + 0.5)) / count;
      const br = rng.fork(name);
      addPart(m, name, [x, topY, rng.range(-0.03, 0.03)], (pb) => tinCan(pb, [0, 0, 0], br));
      names.push(name);
      partMeta[name] = { material: 'metal', breakable: false, mass_kg: 0.08, on_hit: 'knock_off' };
    }
    colMinMax(m, [-len / 2, 0, -0.1], [len / 2, topY, 0.08], 'prop');
    return { material: 'wood', breakable: false, shootable_parts: names, part_meta: partMeta, footprint_m: [len, 0.2] };
  },
});

// ---------------------------------------------------------------------------------------------

interface BullOpts {
  radius: number;
}

const bullseye = prop<BullOpts>({
  id: 'prop_range_bullseye',
  name: 'Bullseye target on a stand',
  category: CAT,
  tags: ['target', 'shootable'],
  variants: [
    { id: 'large', name: 'Large (1 m radius)', options: { radius: 1 } },
    { id: 'small', name: 'Small (0.3 m radius)', options: { radius: 0.3 } },
  ],
  make(o, rng, m) {
    const r = num(o.radius, 0.6, 0.2, 1.2);
    const cy = Math.max(1.35, r + 0.55);
    const wood = woodTone(rng);
    const fz = -0.045;
    const radii = [1, 0.8, 0.6, 0.4, 0.2, 0.08].map((f) => +(f * r).toFixed(3));
    const ringCols = [PAL.paintCream, PAL.signRed, PAL.paintCream, PAL.signRed, PAL.paintCream, PAL.ink];
    addBody(m, (pb) => {
      // stand: two legs either side, a foot brace behind
      for (const s of [-1, 1]) {
        const x = s * (r + 0.06);
        post(pb, x, 0, cy + r * 0.3, 0.09, wood);
        bar(pb, [x, 0, 0.55], [x, cy - r * 0.3, 0.05], 0.06, 0.06, shade(wood, -0.1));
      }
      block(pb, [2 * r + 0.2, 0.08, 0.06], [0, cy - r - 0.04, 0.0], shade(wood, -0.05));
      // straw boss behind the face
      tubeZ(pb, r * 1.02, 0.08, 12, [0, cy, 0], vary(rng, PP.straw, 0.05), { capColor: shade(PP.straw, -0.1) });
      // painted rings, each a few millimetres proud of the last
      radii.forEach((rr, i) => disc(pb, rr, 12, [0, cy, fz - 0.003 * i], ringCols[i]!));
    });
    m.anchor('centre', [0, cy, fz - 0.02]);
    colMinMax(m, [-r - 0.11, 0, -0.06], [r + 0.11, cy + r * 0.3, 0.06], 'prop');
    return {
      material: 'straw',
      breakable: false,
      ring_radii_m: radii,
      ring_scores: [1, 2, 3, 4, 5, 10],
      footprint_m: [2 * r + 0.3, 0.7],
      target_face_normal: [0, 0, -1],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const silhouette = prop<Record<string, never>>({
  id: 'prop_range_paper_silhouette',
  name: 'Paper silhouette target on a frame',
  category: CAT,
  tags: ['target', 'shootable'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const topY = 1.95;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * 0.5, 0, topY + 0.05, 0.07, wood);
      block(pb, [1.1, 0.07, 0.07], [0, topY - 0.02, 0], shade(wood, -0.08));
      block(pb, [1.0, 0.06, 0.05], [0, 0.3, 0], shade(wood, -0.08));
    });
    // sheet hangs from the top rail on its pivot, so it can flutter when hit
    const sheet = addPart(m, 'sheet', [0, topY - 0.06, -0.05], (pb) => {
      const z = -0.004;
      cube(pb, [0.86, 1.52, 0.004], [0, -0.76, 0], vary(rng, PP.paper, 0.03));
      const ink = PAL.ink;
      panel(pb, 0.21, 0.25, [0, -0.33, z], ink); // head
      panel(pb, 0.42, 0.035, [0, -0.22, z], ink); // hat brim
      panel(pb, 0.22, 0.12, [0, -0.15, z], ink); // crown
      panel(pb, 0.1, 0.07, [0, -0.49, z], ink); // neck
      panel(pb, 0.6, 0.16, [0, -0.6, z], ink); // shoulders
      panel(pb, 0.46, 0.8, [0, -1.08, z], ink); // torso
      disc(pb, 0.13, 10, [0, -0.85, z - 0.002], PP.paper);
      disc(pb, 0.085, 10, [0, -0.85, z - 0.004], PAL.ink);
      disc(pb, 0.045, 8, [0, -0.85, z - 0.006], PAL.signRed);
      disc(pb, 0.05, 8, [0, -0.33, z - 0.002], PAL.signRed);
    });
    m.anchor('centre', [0, -0.85, -0.012], [0, 0, 0], sheet);
    m.anchor('head', [0, -0.33, -0.008], [0, 0, 0], sheet);
    colMinMax(m, [-0.54, 0, -0.06], [0.54, topY + 0.05, 0.04], 'prop');
    return {
      material: 'paper',
      breakable: true,
      shootable_parts: ['sheet'],
      part_meta: { sheet: { material: 'paper', breakable: true, on_hit: 'flutter' } },
      zones_m: { head_centre_y: topY - 0.39, chest_centre_y: topY - 0.91, ring_radii_m: [0.13, 0.085, 0.045] },
      footprint_m: [1.1, 0.1],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const gong = prop<Record<string, never>>({
  id: 'prop_range_gong',
  name: 'Swinging steel gong',
  category: CAT,
  tags: ['target', 'shootable'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const beamY = 2.0;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        const x = s * 0.62;
        bar(pb, [x, 0, -0.42], [x, beamY, 0], 0.08, 0.08, wood);
        bar(pb, [x, 0, 0.42], [x, beamY, 0], 0.08, 0.08, shade(wood, -0.08));
        block(pb, [0.07, 0.07, 0.5], [x, 0.6, 0], shade(wood, -0.15));
      }
      block(pb, [1.4, 0.1, 0.1], [0, beamY + 0.02, 0], shade(wood, 0.05));
    });
    const drop = 0.62;
    const r = 0.3;
    const g = addPart(m, 'gong', [0, beamY - 0.03, 0], (pb) => {
      const chain = PAL.ironDark;
      rope(pb, [-0.14, 0, 0], [-0.08, -drop + r * 0.92, 0], chain, 0.022);
      rope(pb, [0.14, 0, 0], [0.08, -drop + r * 0.92, 0], chain, 0.022);
      tubeZ(pb, r, 0.025, 10, [0, -drop, 0], PAL.brass, { capColor: shade(PAL.brass, 0.1), phase: 0 });
      disc(pb, r * 0.82, 10, [0, -drop, -0.0135], shade(PAL.brass, -0.12), 'front', 0);
      disc(pb, r * 0.55, 10, [0, -drop, -0.0145], shade(PAL.brass, 0.15), 'front', 0);
      disc(pb, r * 0.2, 8, [0, -drop, -0.0155], PAL.signRed);
    });
    m.anchor('centre', [0, -drop, -0.02], [0, 0, 0], g);
    colMinMax(m, [-0.7, 0, -0.45], [-0.54, beamY + 0.07, 0.45], 'prop');
    colMinMax(m, [0.54, 0, -0.45], [0.7, beamY + 0.07, 0.45], 'prop');
    return {
      material: 'wood',
      breakable: false,
      shootable_parts: ['gong'],
      part_meta: { gong: { material: 'metal', breakable: false, mass_kg: 9, on_hit: 'swing' } },
      swing_axis: 'x',
      gong_radius_m: r,
      footprint_m: [1.4, 0.9],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const plates = prop<{ count: number }>({
  id: 'prop_range_knockdown_plates',
  name: 'Knock-down plate rack',
  category: CAT,
  tags: ['target', 'shootable'],
  variants: [{ id: 'three', name: 'Three plates', options: { count: 3 } }],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 5, 1, 6));
    const len = 0.32 * count + 0.3;
    const beamY = 0.62;
    const steel = vary(rng, PAL.iron, 0.05);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        const x = s * (len / 2 - 0.05);
        block(pb, [0.07, 0.05, 0.6], [x, 0.025, 0], steel);
        block(pb, [0.06, beamY, 0.06], [x, beamY / 2, 0], steel);
      }
      cube(pb, [len, 0.06, 0.12], [0, beamY - 0.03, 0], shade(steel, 0.1), { top: shade(steel, 0.2) });
    });
    const names: string[] = [];
    const partMeta: Record<string, PartMeta> = {};
    const paint = rng.pick([PAL.paintWhite, PAL.paintCream]);
    for (let i = 0; i < count; i++) {
      const name = `plate_${i + 1}`;
      const x = -len / 2 + 0.15 + 0.32 * (i + 0.5);
      addPart(m, name, [x, beamY, -0.03], (pb) => {
        block(pb, [0.05, 0.2, 0.02], [0, 0.1, 0], PAL.ironDark);
        tubeZ(pb, 0.11, 0.018, 8, [0, 0.3, 0], paint, { top: false, phase: 0 });
        disc(pb, 0.04, 6, [0, 0.3, -0.0105], PAL.signRed);
      });
      names.push(name);
      partMeta[name] = { material: 'metal', breakable: false, mass_kg: 2.5, on_hit: 'fall' };
    }
    colMinMax(m, [-len / 2, 0, -0.3], [len / 2, beamY, 0.3], 'prop');
    return {
      material: 'metal',
      breakable: false,
      shootable_parts: names,
      part_meta: partMeta,
      fall: { axis: 'x', angle_rad: 1.45, note: 'positive X rotation tips the plate back, away from the shooter' },
      plate_radius_m: 0.11,
      footprint_m: [len, 0.6],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const popup = prop<{ down: boolean }>({
  id: 'prop_range_popup_target',
  name: 'Pop-up target on a hinge',
  category: CAT,
  tags: ['target', 'shootable'],
  variants: [{ id: 'down', name: 'Knocked down', options: { down: true } }],
  make(o, rng, m) {
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      block(pb, [0.62, 0.22, 0.42], [0, 0.11, 0.05], wood, { top: shade(wood, 0.08) });
      block(pb, [0.66, 0.04, 0.46], [0, 0.24, 0.05], shade(wood, -0.15));
      block(pb, [0.1, 0.06, 0.06], [-0.22, 0.29, -0.12], PAL.iron);
      block(pb, [0.1, 0.06, 0.06], [0.22, 0.29, -0.12], PAL.iron);
      cube(pb, [0.22, 0.05, 0.14], [0.2, 0.06, 0.32], PAL.iron); // spring box
    });
    const arm = addPart(m, 'arm', [0, 0.29, -0.12], (pb) => {
      block(pb, [0.05, 0.75, 0.05], [0, 0.375, 0], PAL.iron);
      const fz = -0.03;
      cube(pb, [0.5, 0.62, 0.03], [0, 1.02, -0.01], vary(rng, PAL.paintCream, 0.04));
      panel(pb, 0.19, 0.2, [0, 1.16, fz - 0.002], PAL.ink);
      panel(pb, 0.34, 0.03, [0, 1.25, fz - 0.002], PAL.ink);
      panel(pb, 0.18, 0.1, [0, 1.31, fz - 0.002], PAL.ink);
      panel(pb, 0.44, 0.28, [0, 0.89, fz - 0.002], PAL.ink);
      disc(pb, 0.07, 8, [0, 0.9, fz - 0.004], PAL.signRed);
      // painted moustache, for honour
      panel(pb, 0.12, 0.025, [0, 1.11, fz - 0.004], PAL.paintCream);
    });
    if (o.down) arm.rotation.x = Math.PI / 2 - 0.08;
    m.anchor('centre', [0, 0.9, -0.05], [0, 0, 0], arm);
    colMinMax(m, [-0.33, 0, -0.17], [0.33, 0.26, 0.28], 'prop');
    return {
      material: 'metal',
      breakable: false,
      shootable_parts: ['arm'],
      part_meta: { arm: { material: 'metal', breakable: false, mass_kg: 6, on_hit: 'fall' } },
      fall: { axis: 'x', angle_rad: Math.PI / 2 - 0.08 },
      footprint_m: [0.66, 0.5],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const clayLauncher = prop<{ cocked: boolean }>({
  id: 'prop_range_clay_launcher',
  name: 'Clay-pigeon launcher',
  category: CAT,
  tags: ['target', 'interactable'],
  make(o, rng, m) {
    const wood = woodTone(rng);
    addBody(m, (pb) => {
      block(pb, [0.5, 0.08, 1.0], [0, 0.04, 0.1], wood, { top: shade(wood, 0.08) });
      block(pb, [0.12, 0.08, 0.9], [-0.2, 0.12, 0.1], shade(wood, -0.1));
      block(pb, [0.12, 0.08, 0.9], [0.2, 0.12, 0.1], shade(wood, -0.1));
      block(pb, [0.1, 0.36, 0.1], [0, 0.34, 0.2], PAL.iron);
      cube(pb, [0.16, 0.04, 0.16], [0, 0.53, 0.2], PAL.ironDark);
      bar(pb, [0.05, 0.4, 0.25], [0.2, 0.16, 0.45], 0.04, 0.04, PAL.steel); // spring
      // box of clays
      block(pb, [0.3, 0.2, 0.3], [0, 0.26, 0.5], shade(wood, -0.05), { top: PP.clay });
      // cocking lever
      bar(pb, [-0.08, 0.2, 0.3], [-0.3, 0.75, 0.42], 0.035, 0.035, PAL.iron);
      cube(pb, [0.06, 0.1, 0.06], [-0.3, 0.78, 0.42], PAL.leatherDark);
    });
    const arm = addPart(m, 'arm', [0, 0.57, 0.2], (pb) => {
      block(pb, [0.06, 0.05, 0.75], [0, 0.025, -0.36], PAL.steel);
      cube(pb, [0.2, 0.02, 0.18], [0.04, 0.05, -0.68], PAL.iron);
      tube(pb, 0.055, 0.03, 8, [0.04, 0.08, -0.68], PP.clay, { bottom: false, radiusTop: 0.04 });
    });
    if (o.cocked === false) arm.rotation.y = 1.2;
    m.anchor('launch', [0.04, 0.1, -0.7], [0.35, 0, 0], arm);
    colMinMax(m, [-0.25, 0, -0.4], [0.25, 0.4, 0.65], 'prop');
    return {
      material: 'wood',
      breakable: false,
      interact: 'use',
      launch: { speed_mps: 24, elevation_rad: 0.35, arm_axis: 'y', arm_sweep_rad: 1.6, clay_part: 'none (spawn a clay at anchor launch)' },
      footprint_m: [0.5, 1.0],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const dummy = prop<{ hatless: boolean }>({
  id: 'prop_range_dummy',
  name: 'Straw-stuffed practice dummy',
  category: CAT,
  tags: ['target', 'shootable', 'hit_zones'],
  budget: { tris: 800, reason: 'Seven separate hit-zone parts plus hat.' },
  variants: [{ id: 'hatless', name: 'Hat already shot off', options: { hatless: true } }],
  make(o, rng, m) {
    const sackC = vary(rng, PP.burlap, 0.06);
    const shirt = vary(rng, rng.pick([PP.flannel, PAL.paintBlue, PAL.paintSage]), 0.05);
    const trousers = vary(rng, rng.pick([PP.coat, PAL.paintNavy, PAL.woodDark]), 0.05);
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      block(pb, [0.9, 0.06, 0.12], [0, 0.03, 0], shade(wood, -0.1));
      block(pb, [0.12, 0.06, 0.9], [0, 0.03, 0], shade(wood, -0.1));
      post(pb, 0, 0, 1.25, 0.09, wood);
      bar(pb, [0, 0.06, -0.35], [0, 0.5, 0], 0.05, 0.05, wood);
      bar(pb, [0, 0.06, 0.35], [0, 0.5, 0], 0.05, 0.05, wood);
    });
    const torso = addPart(m, 'torso', [0, 1.0, 0], (pb) => {
      block(pb, [0.46, 0.58, 0.26], [0, 0.31, 0], shirt, { top: shade(shirt, -0.1) });
      cube(pb, [0.48, 0.06, 0.28], [0, 0.05, 0], PAL.rope);
      cube(pb, [0.12, 0.12, 0.004], [0.12, 0.4, -0.132], PP.burlap); // patch
      panel(pb, 0.02, 0.4, [0, 0.33, -0.132], shade(shirt, -0.3));
      tuft(pb, [0.1, 0.62, 0], 0.08, false);
    });
    const head = addPart(m, 'head', [0, 0.6, 0], (pb) => sackHead(pb, 0.26, sackC), torso);
    if (!o.hatless) {
      addPart(m, 'hat', [0, 0.27, 0], (pb) => hat(pb, vary(rng, rng.pick([PAL.woodDark, PAL.leather, PAL.stoneDark]), 0.05), 0.36), head);
    }
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'l' : 'r';
      // arm_l is the dummy's own left: it faces -Z and +X is its right, so its left is -X
      const ax = side === 'l' ? -0.29 : 0.29;
      const arm = addPart(m, `arm_${side}`, [ax, 0.54, 0], (pb) => {
        block(pb, [0.13, 0.5, 0.13], [0, -0.25, 0], shirt);
        cube(pb, [0.14, 0.05, 0.14], [0, -0.46, 0], PAL.rope);
        tuft(pb, [0, -0.5, 0], 0.09);
      }, torso);
      arm.rotation.z = (ax > 0 ? 1 : -1) * 0.18;
      const lx = side === 'l' ? -0.12 : 0.12;
      const leg = addPart(m, `leg_${side}`, [lx, 0.02, 0], (pb) => {
        block(pb, [0.15, 0.78, 0.16], [0, -0.39, 0], trousers);
        cube(pb, [0.16, 0.05, 0.17], [0, -0.72, 0], PAL.rope);
        tuft(pb, [0, -0.78, 0], 0.1);
      }, torso);
      leg.rotation.z = (lx > 0 ? 1 : -1) * 0.06;
    }
    colMinMax(m, [-0.06, 0, -0.06], [0.06, 1.25, 0.06], 'prop');
    const zones = { head: 'head', hat: 'hat', torso: 'torso', arm_l: 'arm', arm_r: 'arm', leg_l: 'leg', leg_r: 'leg' };
    return {
      material: 'straw',
      breakable: false,
      shootable_parts: Object.keys(zones).filter((k) => k !== 'hat' || !o.hatless),
      hit_zones: zones,
      part_meta: {
        hat: { material: 'cloth', breakable: false, mass_kg: 0.2, on_hit: 'knock_off' },
        head: { material: 'straw', on_hit: 'spin' },
        torso: { material: 'straw', on_hit: 'spin' },
        arm_l: { material: 'straw', on_hit: 'swing' },
        arm_r: { material: 'straw', on_hit: 'swing' },
        leg_l: { material: 'straw', on_hit: 'swing' },
        leg_r: { material: 'straw', on_hit: 'swing' },
      },
      height_m: 1.85,
      footprint_m: [0.9, 0.9],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const scarecrow = prop<Record<string, never>>({
  id: 'prop_range_scarecrow',
  name: 'Scarecrow (with unimpressed crow)',
  category: CAT,
  tags: ['shootable'],
  budget: { tris: 500, reason: 'Figure plus crow and hat as separate parts.' },
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const coat = vary(rng, rng.pick([PP.coat, PAL.paintNavy, PAL.woodRed]), 0.06);
    addBody(m, (pb) => {
      post(pb, 0, 0, 1.75, 0.08, wood);
      block(pb, [1.5, 0.07, 0.07], [0, 1.52, 0], wood);
      block(pb, [0.48, 0.62, 0.26], [0, 1.25, 0], coat, { top: shade(coat, -0.1) });
      // coat tails
      cube(pb, [0.2, 0.3, 0.02], [-0.13, 0.82, 0.1], shade(coat, -0.08), { rot: [0.12, 0, 0.08] });
      cube(pb, [0.2, 0.26, 0.02], [0.13, 0.84, 0.1], shade(coat, -0.08), { rot: [0.12, 0, -0.1] });
      // sleeves along the crossbar, straw hands
      for (const s of [-1, 1]) {
        cube(pb, [0.48, 0.15, 0.15], [s * 0.48, 1.52, 0], shade(coat, 0.05));
        tuft(pb, [s * 0.74, 1.52, 0], 0.1, true);
      }
      cube(pb, [0.1, 0.1, 0.004], [-0.1, 1.15, -0.132], PAL.paintMustard); // patch
      cube(pb, [0.09, 0.08, 0.004], [0.14, 1.36, -0.132], PP.flannel);
      pb.push([0, 1.56, 0]);
      sackHead(pb, 0.28);
      pb.pop();
    });
    addPart(m, 'hat', [0, 1.85, 0], (pb) => {
      pb.push([0, 0, 0], [0.12, 0, -0.1]);
      hat(pb, vary(rng, PP.burlapDark, 0.05), 0.46, 0.14, PP.flannel);
      pb.pop();
    });
    addPart(m, 'crow', [0.68, 1.56, 0], (pb) => {
      block(pb, [0.09, 0.09, 0.18], [0, 0.07, 0.01], PP.feather);
      block(pb, [0.07, 0.07, 0.07], [0, 0.15, -0.08], PP.feather);
      cube(pb, [0.025, 0.02, 0.06], [0, 0.145, -0.14], PP.beak);
      cube(pb, [0.06, 0.015, 0.1], [0, 0.08, 0.13], shade(PP.feather, 0.1), { rot: [0.4, 0, 0] });
      panel(pb, 0.015, 0.015, [0.02, 0.165, -0.116], PAL.paintCream);
      panel(pb, 0.015, 0.015, [-0.02, 0.165, -0.116], PAL.paintCream);
    });
    colMinMax(m, [-0.25, 0, -0.14], [0.25, 1.75, 0.14], 'prop');
    return {
      material: 'straw',
      breakable: false,
      shootable_parts: ['hat', 'crow'],
      part_meta: {
        hat: { material: 'cloth', mass_kg: 0.2, on_hit: 'knock_off' },
        crow: { material: 'cloth', on_hit: 'fly_away', note: 'the crow is fine; it leaves, offended' },
      },
      footprint_m: [1.5, 0.3],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const bench = prop<Record<string, never>>({
  id: 'prop_range_firing_bench',
  name: 'Firing-line bench',
  category: CAT,
  tags: ['furniture', 'range'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const top = 0.82;
    addBody(m, (pb) => {
      block(pb, [1.6, 0.05, 0.75], [0, top - 0.025, 0], wood, { top: shade(wood, 0.1) });
      for (const x of [-0.7, 0.7]) for (const z of [-0.3, 0.3]) post(pb, x, z, top - 0.05, 0.08, shade(wood, -0.12));
      block(pb, [1.4, 0.06, 0.04], [0, 0.3, 0.3], shade(wood, -0.12));
      // seat on the +Z side; the shooter faces -Z (downrange)
      block(pb, [1.6, 0.05, 0.3], [0, 0.45, 0.6], shade(wood, 0.03), { top: shade(wood, 0.1) });
      for (const x of [-0.7, 0.7]) post(pb, x, 0.6, 0.42, 0.07, shade(wood, -0.12));
      // sandbag rest and an ammunition box
      sandbag(pb, [0.1, top, -0.18], rng, 0.4, 0.13, 0.22, 0.1);
      block(pb, [0.26, 0.12, 0.16], [-0.5, top + 0.06, 0.05], PAL.paintGreen, { top: shade(PAL.paintGreen, -0.1) });
      floorPanel(pb, 0.16, 0.1, [-0.5, top + 0.122, 0.05], PAL.brass);
      // tally card, chalked
      floorPanel(pb, 0.2, 0.14, [0.5, top + 0.003, 0.12], PP.paper);
    });
    m.anchor('rest', [0.1, top + 0.14, -0.18]);
    m.anchor('seat', [0, 0.47, 0.6]);
    m.anchor('stand', [0, 0, 1.0]);
    colMinMax(m, [-0.8, 0, -0.375], [0.8, top + 0.14, 0.375], 'flippable');
    colMinMax(m, [-0.8, 0, 0.45], [0.8, 0.47, 0.75], 'prop');
    return { material: 'wood', breakable: false, interact: ['sit', 'use'], footprint_m: [1.6, 1.5], facing: 'shooter on +Z looks -Z' };
  },
});

// ---------------------------------------------------------------------------------------------

const DISTANCES = [25, 50, 100, 200, 400] as const;

const marker = prop<{ distance: number }>({
  id: 'prop_range_distance_marker',
  name: 'Distance marker post',
  category: CAT,
  tags: ['sign', 'range'],
  variants: DISTANCES.map((d) => ({ id: `d${d}`, name: `${d} m`, options: { distance: d } })),
  make(o, rng, m) {
    const d = Math.round(num(o.distance, 100, 1, 9999));
    const wood = woodTone(rng, true);
    const paint = rng.pick([PAL.paintWhite, PAL.paintCream]);
    const text = String(d);
    const w = Math.max(0.45, text.length * 0.17 + 0.12);
    addBody(m, (pb) => {
      post(pb, 0, 0.0, 1.45, 0.1, wood);
      cube(pb, [w, 0.34, 0.04], [0, 1.25, -0.07], paint, { top: shade(paint, -0.1) });
      cube(pb, [w + 0.04, 0.03, 0.05], [0, 1.43, -0.07], PAL.signRed);
      letter(pb, text, 0.22, [0, 1.24, -0.0925], PAL.ink, w - 0.08);
      // the back of the post just has a painted band
      cube(pb, [0.11, 0.1, 0.11], [0, 0.9, 0], PAL.signRed);
    });
    colMinMax(m, [-w / 2, 0, -0.09], [w / 2, 1.45, 0.05], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', distance_m: d, text, footprint_m: [w, 0.15] };
  },
});

// ---------------------------------------------------------------------------------------------

interface WallOpts {
  length: number;
  rows: number;
}

const sandbagWall = prop<WallOpts>({
  id: 'prop_range_sandbag_wall',
  name: 'Sandbag wall',
  category: CAT,
  tags: ['cover', 'generator'],
  budget: { tris: 900, reason: 'Generator: up to 36 pillow-shaped bags (2.8 m x 8 rows).' },
  variants: [
    { id: 'short', name: '1.2 m', options: { length: 1.2 } },
    { id: 'high', name: '8 rows (cover_high)', options: { rows: 8 } },
  ],
  make(o, rng, m) {
    const len = num(o.length, 2.4, 0.6, 2.8);
    const rows = Math.round(num(o.rows, 5, 1, 8));
    const bl = 0.55;
    const bh = 0.17;
    const n = Math.max(1, Math.round(len / bl));
    const realLen = n * bl;
    addBody(m, (pb) => {
      for (let r = 0; r < rows; r++) {
        const offset = r % 2 ? bl / 2 : 0;
        const count = r % 2 ? n - 1 : n;
        for (let i = 0; i < count; i++) {
          const x = -realLen / 2 + bl / 2 + i * bl + offset + rng.range(-0.02, 0.02);
          sandbag(pb, [x, r * bh, rng.range(-0.02, 0.02)], rng, bl * 0.98, bh, 0.34, rng.range(-0.05, 0.05));
        }
      }
    });
    const h = rows * bh;
    colMinMax(m, [-realLen / 2, 0, -0.18], [realLen / 2, h, 0.18], coverTag(h));
    return { material: 'cloth', breakable: false, bullet_stop: true, length_m: realLen, height_m: h, mass_kg: 18 * rows * n, footprint_m: [realLen, 0.36] };
  },
});

const haybaleWall = prop<WallOpts>({
  id: 'prop_range_haybale_wall',
  name: 'Hay-bale wall',
  category: CAT,
  tags: ['cover', 'generator'],
  budget: { tris: 800, reason: 'Generator: bale count scales with length.' },
  make(o, rng, m) {
    const len = num(o.length, 2.9, 1, 6);
    const rows = Math.round(num(o.rows, 2, 1, 4));
    const bl = 0.95;
    const bh = 0.42;
    const n = Math.max(1, Math.round(len / bl));
    const realLen = n * bl;
    addBody(m, (pb) => {
      for (let r = 0; r < rows; r++) {
        const count = r % 2 ? n - 1 : n;
        const offset = r % 2 ? bl / 2 : 0;
        for (let i = 0; i < count; i++) {
          hayBale(pb, [-realLen / 2 + bl / 2 + i * bl + offset + rng.range(-0.03, 0.03), r * bh, rng.range(-0.03, 0.03)], rng, bl * 0.97, bh, 0.5, rng.range(-0.04, 0.04));
        }
      }
      if (n > 1) tuft(pb, [-realLen / 2 + 0.3, rows * bh - 0.02, -0.2], 0.12, false);
    });
    const h = rows * bh;
    colMinMax(m, [-realLen / 2, 0, -0.26], [realLen / 2, h, 0.26], coverTag(h));
    return { material: 'straw', breakable: false, length_m: realLen, height_m: h, footprint_m: [realLen, 0.52] };
  },
});

// ---------------------------------------------------------------------------------------------

const barricade = prop<{ length: number; height: number }>({
  id: 'prop_range_barricade',
  name: 'Wooden barricade',
  category: CAT,
  tags: ['cover'],
  variants: [{ id: 'tall', name: 'Tall (cover_high)', options: { height: 1.8 } }],
  make(o, rng, m) {
    const len = num(o.length, 2.2, 1, 3.5);
    const h = num(o.height, 1.1, 0.6, 2.2);
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        const x = s * (len / 2 - 0.2);
        bar(pb, [x, 0, 0.45], [x, h, 0.0], 0.09, 0.09, shade(wood, -0.15));
        bar(pb, [x, 0, -0.08], [x, h, -0.04], 0.09, 0.09, shade(wood, -0.15));
      }
      const ph = 0.2;
      const count = Math.floor(h / (ph + 0.04));
      for (let i = 0; i < count; i++) {
        const y = h - ph / 2 - i * (ph + 0.04);
        const c = vary(rng, wood, 0.1);
        cube(pb, [len + rng.range(-0.1, 0.1), ph, 0.04], [rng.range(-0.05, 0.05), y, -0.1], c, { rot: [0, 0, rng.range(-0.04, 0.04)] });
      }
      bar(pb, [-len / 2 + 0.2, 0.15, -0.13], [len / 2 - 0.2, h - 0.1, -0.13], 0.03, 0.14, shade(wood, -0.08));
    });
    colMinMax(m, [-len / 2, 0, -0.14], [len / 2, h, 0.08], coverTag(h));
    return { material: 'wood', breakable: true, destructible_hits: 8, footprint_m: [len, 0.6], height_m: h };
  },
});

const tableCover = prop<Record<string, never>>({
  id: 'prop_range_overturned_table',
  name: 'Overturned table (cover)',
  category: CAT,
  tags: ['cover'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const w = 1.3;
    const h = 0.82;
    addBody(m, (pb) => {
      cube(pb, [w, h, 0.05], [0, h / 2, 0], wood, { skip: ['ny'], front: shade(wood, -0.05) });
      for (const x of [-0.32, 0, 0.32]) panel(pb, 0.012, h - 0.02, [x, h / 2, -0.026], shade(wood, -0.25));
      const legs: [number, number, number][] = [
        [-w / 2 + 0.08, 0.08, 0.7],
        [w / 2 - 0.08, 0.08, 0.7],
        [-w / 2 + 0.08, h - 0.08, 0.7],
        [w / 2 - 0.08, h - 0.08, 0.42],
      ];
      for (const [x, y, l] of legs) cube(pb, [0.07, 0.07, l], [x, y, 0.025 + l / 2], shade(wood, -0.12));
      cube(pb, [0.07, 0.07, 0.25], [w / 2 + 0.05, 0.035, 0.6], shade(wood, -0.12), { rot: [0, 0.6, 0] });
      // dropped playing cards
      for (let i = 0; i < 3; i++) floorPanel(pb, 0.06, 0.09, [rng.range(-0.4, 0.4), 0.003 + i * 0.001, rng.range(0.15, 0.6)], PP.card);
    });
    colMinMax(m, [-w / 2, 0, -0.03], [w / 2, h, 0.03], 'cover_low');
    colMinMax(m, [-w / 2, 0, 0.03], [w / 2, h, 0.73], 'prop');
    return { material: 'wood', breakable: true, destructible_hits: 5, mass_kg: 30, footprint_m: [w, 0.8] };
  },
});

export const rangeEntries: KitEntry<any>[] = [
  bottleRail,
  canFence,
  bullseye,
  silhouette,
  gong,
  plates,
  popup,
  clayLauncher,
  dummy,
  scarecrow,
  bench,
  marker,
  sandbagWall,
  haybaleWall,
  barricade,
  tableCover,
];
