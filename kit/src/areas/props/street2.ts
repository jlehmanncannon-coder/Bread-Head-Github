import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder } from '../../core';
import { barrel, post } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  cube,
  disc,
  floorPanel,
  hdisc,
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
import { measureText } from '../../core';

/** Street dressing, part 2: rain barrel, bell, town-limit sign, flag, stocks, stall, wheel, ladder, ramp. */
const CAT = 'prop/street';

const rainBarrel = prop<Record<string, never>>({
  id: 'prop_street_rain_barrel',
  name: 'Rain barrel on a stand',
  category: CAT,
  tags: ['water', 'cover', 'breakable'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const standH = 0.25;
    addBody(m, (pb) => {
      for (const x of [-0.2, 0.2]) block(pb, [0.12, standH, 0.7], [x, standH / 2, 0], shade(wood, -0.2));
      barrel(pb, [0, standH, 0], vary(rng, PAL.woodWarm, 0.06), PAL.iron, 0.85, 0.3);
      hdisc(pb, 0.24, 8, [0, standH + 0.852, 0], vary(rng, PP.water, 0.05));
      // half lid and a tin cup
      cube(pb, [0.5, 0.03, 0.26], [0, standH + 0.87, 0.14], shade(wood, 0.05));
      tube(pb, 0.04, 0.07, 6, [0.12, standH + 0.92, 0.15], PAL.tin, { capColor: shade(PAL.tin, -0.3) });
      // spigot
      cube(pb, [0.04, 0.04, 0.1], [0, standH + 0.12, -0.3], PAL.brass);
    });
    colMinMax(m, [-0.3, 0, -0.35], [0.3, standH + 0.87, 0.35], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'drink', mass_kg: 170, leaks: 'water', footprint_m: [0.6, 0.7] };
  },
});

const bellPost = prop<Record<string, never>>({
  id: 'prop_street_bell_post',
  name: 'Bell on a post',
  category: CAT,
  tags: ['interactable', 'shootable'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const top = 2.5;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * 0.32, 0, top, 0.12, wood);
      block(pb, [0.9, 0.12, 0.16], [0, top + 0.06, 0], shade(wood, -0.1));
      pb.push([0, top + 0.12, 0]);
      pb.gable([1.0, 0.22, 0.4], [0, 0.11, 0], vary(rng, PAL.shingle, 0.05), { endColor: shade(wood, -0.15) });
      pb.pop();
    });
    const bell = addPart(m, 'bell', [0, top - 0.02, 0], (pb) => {
      cube(pb, [0.5, 0.06, 0.06], [0, -0.03, 0], PAL.ironDark);
      tube(pb, 0.11, 0.1, 8, [0, -0.11, 0], PAL.brass, { radiusTop: 0.07, bottom: false });
      tube(pb, 0.2, 0.26, 8, [0, -0.29, 0], shade(PAL.brass, -0.05), { radiusTop: 0.11, top: false, capColor: shade(PAL.brass, -0.5) });
      tube(pb, 0.215, 0.04, 8, [0, -0.42, 0], shade(PAL.brass, 0.1), { radiusTop: 0.2, top: false, capColor: shade(PAL.brass, -0.5) });
      cube(pb, [0.04, 0.12, 0.04], [0, -0.45, 0], PAL.ironDark);
      bar(pb, [0.25, -0.03, 0], [0.4, -0.25, 0], 0.03, 0.03, PAL.ironDark);
    });
    addBody(m, (pb) => rope(pb, [0.4 + 0.0, top - 0.27, 0], [0.42, 1.0, 0], PAL.rope, 0.02), 'rope');
    m.anchor('bell', [0, -0.3, 0], [0, 0, 0], bell);
    colMinMax(m, [-0.38, 0, -0.08], [0.38, top, 0.08], 'prop');
    return {
      material: 'wood',
      breakable: false,
      interact: 'use',
      shootable_parts: ['bell'],
      part_meta: { bell: { material: 'metal', breakable: false, mass_kg: 40, on_hit: 'ring' } },
      swing_axis: 'x',
      footprint_m: [0.9, 0.4],
    };
  },
});

// ---------------------------------------------------------------------------------------------

interface TownSignOpts {
  townName: string;
  motto: string;
  population: number | string;
}

const townSign = prop<TownSignOpts>({
  id: 'prop_street_town_limit_sign',
  name: 'Town-limit sign (generator)',
  category: CAT,
  tags: ['sign', 'generator'],
  budget: { tris: 1100, reason: 'Generator with lettering on both faces (~16 triangles per letter); long town names cost more.' },
  variants: [
    { id: 'splinter', name: 'Splinter', options: { townName: 'SPLINTER', motto: 'MIND THE SAWS.', population: 340 } },
    { id: 'last_resort', name: 'Last Resort', options: { townName: 'LAST RESORT', motto: 'TAKE THE WATERS!', population: 'DWINDLING' } },
    { id: 'second_thoughts', name: 'Second Thoughts', options: { townName: 'SECOND THOUGHTS', motto: 'ARE YOU SURE?', population: 96 } },
  ],
  make(o, rng, m) {
    const name = (o.townName ?? 'ADEQUATE').toUpperCase();
    const motto = (o.motto ?? "IT'LL DO.").toUpperCase();
    const pop = `POP. ${o.population ?? 212}`;
    const nameH = 0.3;
    const w = Math.min(4.2, Math.max(2.2, measureText(name, nameH) + 0.5, measureText(motto, 0.14) + 0.5));
    const h = 1.0;
    const by = 1.6;
    const wood = woodTone(rng, true);
    const paint = vary(rng, rng.pick([PAL.paintCream, PAL.paintWhite]), 0.03);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * (w / 2 - 0.25), 0, by + h / 2 - 0.05, 0.13, wood);
      cube(pb, [w, h, 0.06], [0, by, 0], paint);
      // painted border, front and back
      for (const [fz, face] of [[-0.031, 'front'], [0.031, 'back']] as const) {
        panel(pb, w - 0.08, 0.04, [0, by + h / 2 - 0.06, fz], PAL.signRed, face);
        panel(pb, w - 0.08, 0.04, [0, by - h / 2 + 0.06, fz], PAL.signRed, face);
      }
      letter(pb, name, nameH, [0, by + 0.19, -0.032], PAL.signRed, w - 0.3);
      letter(pb, motto, 0.13, [0, by - 0.1, -0.032], PAL.ink, w - 0.4);
      letter(pb, pop, 0.1, [0, by - 0.3, -0.032], PAL.ink, w - 0.4);
      letter(pb, name, 0.22, [0, by + 0.08, 0.032], PAL.ink, w - 0.3);
      // a bullet hole or two
      for (let i = 0; i < 2; i++) disc(pb, 0.022, 5, [rng.range(-w / 2 + 0.2, w / 2 - 0.2), by + rng.range(-0.4, 0.35), -0.0325], PAL.ink);
    });
    m.anchor('sign', [0, by, -0.04]);
    colMinMax(m, [-w / 2, 0, -0.07], [w / 2, by + h / 2, 0.07], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', text: [name, motto, pop], footprint_m: [w, 0.14] };
  },
});

// ---------------------------------------------------------------------------------------------

const flagpole = prop<{ height: number }>({
  id: 'prop_street_flagpole',
  name: 'Flagpole with Territory flag',
  category: CAT,
  tags: ['shootable'],
  make(o, rng, m) {
    const h = num(o.height, 7, 3, 12);
    const stoneC = vary(rng, PAL.stoneLight, 0.05);
    addBody(m, (pb) => {
      block(pb, [0.7, 0.35, 0.7], [0, 0.175, 0], stoneC, { top: shade(stoneC, 0.08) });
      block(pb, [0.5, 0.15, 0.5], [0, 0.425, 0], shade(stoneC, -0.05));
      tube(pb, 0.06, h, 6, [0, h / 2 + 0.5, 0], PAL.paintWhite, { radiusTop: 0.04, top: false, bottom: false });
      tube(pb, 0.07, 0.12, 6, [0, h + 0.56, 0], PAL.gold, { radiusTop: 0.0 });
      rope(pb, [0.06, h + 0.4, 0], [0.06, 1.4, 0], PAL.rope, 0.012);
      cube(pb, [0.03, 0.1, 0.06], [0.07, 1.4, 0], PAL.iron);
    });
    const fw = 1.5;
    const fh = 0.95;
    const flag = addPart(m, 'flag', [0.05, h + 0.4, 0], (pb) => {
      const seg = fw / 3;
      for (let i = 0; i < 3; i++) {
        const cx = seg * (i + 0.5);
        const cz = i === 1 ? 0.06 : 0;
        const yaw = i === 0 ? -0.2 : i === 1 ? 0.2 : -0.2;
        pb.push([cx, -fh / 2, cz], [0, yaw, 0]);
        cube(pb, [seg + 0.01, fh, 0.012], [0, 0, 0], PAL.paintMustard);
        for (const face of ['front', 'back'] as const) {
          const z = face === 'front' ? -0.007 : 0.007;
          panel(pb, seg + 0.01, fh * 0.3, [0, 0, z], PP.flagBlue, face);
          if (i === 0) disc(pb, 0.13, 4, [0, 0, z * 1.5], PAL.paintCream, face, 0);
        }
        pb.pop();
      }
    });
    flag.rotation.y = rng.range(-0.3, 0.3);
    colMinMax(m, [-0.35, 0, -0.35], [0.35, 0.5, 0.35], 'prop');
    return {
      material: 'stone',
      breakable: false,
      shootable_parts: ['flag'],
      part_meta: { flag: { material: 'cloth', on_hit: 'flutter' } },
      flag_design: 'Territory flag: mustard field, blue fess, cream lozenge',
      footprint_m: [0.7, 0.7],
    };
  },
});

const stocks = prop<{ open: boolean }>({
  id: 'prop_street_stocks',
  name: 'Town stocks',
  category: CAT,
  tags: ['interactable'],
  variants: [{ id: 'open', name: 'Open', options: { open: true } }],
  make(o, rng, m) {
    const wood = woodTone(rng, true);
    const y = 0.75;
    const w = 1.5;
    const holes: [number, number][] = [[-0.45, 0.06], [0, 0.1], [0.45, 0.06]];
    const drawHoles = (pb: PartBuilder, yy: number, flip: boolean): void => {
      for (const [x, r] of holes) {
        for (const [z, f] of [[-0.065, 'front'], [0.065, 'back']] as const) {
          panel(pb, r * 1.6, r * 0.9, [x, yy + (flip ? -r * 0.45 : r * 0.45), z], PAL.ink, f);
        }
      }
    };
    addBody(m, (pb) => {
      for (const s of [-1, 1]) post(pb, s * (w / 2 + 0.05), 0, y + 0.55, 0.13, wood);
      block(pb, [w + 0.3, 0.12, 0.5], [0, 0.06, 0], shade(wood, -0.2));
      cube(pb, [w, 0.26, 0.12], [0, y - 0.13, 0], vary(rng, wood, 0.05));
      drawHoles(pb, y, false);
      cube(pb, [w + 0.4, 0.06, 0.25], [0, y + 0.58, 0], shade(wood, -0.2));
      cube(pb, [0.5, 0.06, 0.3], [0, 0.35, 0.5], shade(wood, -0.1));
      for (const s of [-1, 1]) block(pb, [0.06, 0.32, 0.06], [s * 0.2, 0.16, 0.5], shade(wood, -0.2));
      cube(pb, [0.08, 0.1, 0.08], [w / 2 - 0.05, y + 0.03, -0.1], PAL.iron);
    });
    const top = addPart(m, 'top', [-w / 2, y, 0], (pb) => {
      cube(pb, [w, 0.26, 0.12], [w / 2, 0.13, 0], vary(rng, wood, 0.05));
      pb.push([w / 2, 0, 0]);
      drawHoles(pb, 0, true);
      pb.pop();
      cube(pb, [0.06, 0.08, 0.14], [0.02, 0.1, 0], PAL.iron);
    });
    if (o.open) top.rotation.z = 1.1;
    m.anchor('seat', [0, 0.38, 0.5]);
    colMinMax(m, [-w / 2 - 0.12, 0, -0.25], [w / 2 + 0.12, y + 0.6, 0.25], 'prop');
    return { material: 'wood', breakable: true, interact: ['use', 'sit'], hinge_axis: 'z', open_rad: 1.1, holes: 3, footprint_m: [w + 0.4, 0.8] };
  },
});

// ---------------------------------------------------------------------------------------------

const stall = prop<Record<string, never>>({
  id: 'prop_street_market_stall',
  name: 'Market stall with striped awning',
  category: CAT,
  tags: ['cover', 'shop'],
  budget: { tris: 500, reason: 'Striped awning, valance and produce.' },
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const stripe = rng.pick([PAL.paintRed, PAL.paintGreen, PAL.paintBlue, PAL.paintMustard]);
    const w = 2.2;
    const d = 1.0;
    addBody(m, (pb) => {
      block(pb, [w, 0.9, 0.7], [0, 0.45, -0.1], vary(rng, wood, 0.04), { top: shade(wood, 0.12), front: shade(wood, -0.05) });
      for (let i = 1; i < 6; i++) panel(pb, 0.015, 0.86, [-w / 2 + (w * i) / 6, 0.45, -0.452], shade(wood, -0.3));
      cube(pb, [w + 0.06, 0.05, 0.78], [0, 0.925, -0.1], shade(wood, -0.15), { top: shade(wood, 0.05) });
      for (const x of [-w / 2, w / 2]) {
        post(pb, x, -d / 2 + 0.05, 2.08, 0.08, shade(wood, -0.15));
        post(pb, x, d / 2, 2.42, 0.08, shade(wood, -0.15));
      }
      // awning sloping down to the front
      const slope = Math.atan2(0.4, d + 0.4);
      pb.push([0, 2.25, -0.05], [-slope, 0, 0]);
      const al = Math.hypot(0.4, d + 0.4);
      cube(pb, [w + 0.3, 0.03, al], [0, 0, 0], PAL.paintCream);
      const n = 7;
      for (let i = 0; i < n; i += 2) {
        const sw = (w + 0.3) / n;
        const x = -(w + 0.3) / 2 + sw * (i + 0.5);
        floorPanel(pb, sw, al, [x, 0.016, 0], stripe);
        pb.quad([x - sw / 2, -0.016, -al / 2], [x + sw / 2, -0.016, -al / 2], [x + sw / 2, -0.016, al / 2], [x - sw / 2, -0.016, al / 2], shade(stripe, -0.15));
      }
      // scalloped valance along the front edge
      for (let i = 0; i < n; i++) {
        const sw = (w + 0.3) / n;
        const x = -(w + 0.3) / 2 + sw * (i + 0.5);
        const c = i % 2 === 0 ? stripe : PAL.paintCream;
        pb.tri([x + sw / 2, 0, -al / 2 - 0.001], [x - sw / 2, 0, -al / 2 - 0.001], [x, -0.18, -al / 2 - 0.05], c);
        pb.tri([x - sw / 2, 0, -al / 2 + 0.001], [x + sw / 2, 0, -al / 2 + 0.001], [x, -0.18, -al / 2 - 0.05], shade(c, -0.15));
      }
      pb.pop();
      // produce in shallow trays
      const produce = [PAL.paintRed, PP.leaf, PAL.paintMustard];
      produce.forEach((c, i) => {
        const x = -0.65 + i * 0.65;
        block(pb, [0.55, 0.1, 0.45], [x, 1.0, -0.15], shade(wood, -0.1));
        block(pb, [0.5, 0.09, 0.4], [x, 1.09, -0.15], vary(rng, c, 0.06), { top: shade(c, 0.1) });
        block(pb, [0.18, 0.07, 0.15], [x + rng.range(-0.1, 0.1), 1.165, -0.15 + rng.range(-0.08, 0.08)], shade(c, 0.05));
      });
      // price slate
      cube(pb, [0.36, 0.24, 0.02], [0.75, 0.72, -0.465], PAL.ironDark, { rot: [0, 0, 0.05] });
      letter(pb, '2C', 0.1, [0.75, 0.72, -0.477], PAL.chalk, 0.3);
    });
    m.anchor('vendor', [0, 0, 0.35]);
    colMinMax(m, [-w / 2, 0, -0.45], [w / 2, 0.95, 0.25], 'cover_low');
    colMinMax(m, [-w / 2 - 0.04, 0.95, -0.52], [w / 2 + 0.04, 2.42, 0.54], 'prop', 'cloth');
    return { material: 'wood', breakable: true, interact: 'use', footprint_m: [w + 0.3, d + 0.4] };
  },
});

/** A wagon wheel in the XY plane (facing -Z), centred at the origin. ~200 triangles. */
export function wagonWheel(pb: PartBuilder, r: number, wood: number, rim: number = PAL.iron): void {
  const seg = 12;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const len = 2 * r * Math.sin(Math.PI / seg) + 0.02;
    cube(pb, [len, 0.07, 0.07], [Math.cos(a + Math.PI / seg) * r, Math.sin(a + Math.PI / seg) * r, 0], i % 2 ? wood : shade(wood, -0.06), {
      rot: [0, 0, a + Math.PI / seg + Math.PI / 2],
      top: rim,
    });
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI;
    cube(pb, [r * 2 - 0.06, 0.04, 0.035], [0, 0, 0], shade(wood, 0.05), { rot: [0, 0, a + 0.3] });
  }
  tubeZ(pb, 0.09, 0.2, 8, [0, 0, 0], shade(wood, -0.2), { capColor: PAL.ironDark });
}

const wheel = prop<Record<string, never>>({
  id: 'prop_street_wheel_leaning',
  name: 'Wagon wheel leaning on a wall',
  category: CAT,
  tags: ['dressing'],
  make(_o, rng, m) {
    const r = 0.62;
    const lean = 0.22;
    addBody(m, (pb) => {
      pb.push([0, Math.cos(lean) * (r + 0.035), Math.sin(lean) * (r + 0.035)], [-lean, rng.range(-0.15, 0.15), 0]);
      wagonWheel(pb, r, woodTone(rng));
      pb.pop();
    });
    colMinMax(m, [-0.6, 0, -0.08], [0.6, 1.2, 0.27], 'prop');
    return { material: 'wood', breakable: true, mass_kg: 35, lean_against: '+Z (place its back edge on a wall)', footprint_m: [1.3, 0.5] };
  },
});

const ladder = prop<{ length: number }>({
  id: 'prop_street_ladder',
  name: 'Ladder (leaning)',
  category: CAT,
  tags: ['climbable'],
  variants: [{ id: 'long', name: '5 m', options: { length: 5 } }],
  make(o, rng, m) {
    const len = num(o.length, 3.2, 1.5, 6);
    const ang = 1.3; // from the ground
    const run = Math.cos(ang) * len;
    const rise = Math.sin(ang) * len;
    const wood = woodTone(rng);
    const z0 = -run / 2;
    const z1 = run / 2;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) bar(pb, [s * 0.22, 0, z0], [s * 0.22, rise, z1], 0.06, 0.08, wood);
      const n = Math.floor(len / 0.3);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        cube(pb, [0.44, 0.04, 0.04], [0, rise * t, z0 + run * t], shade(wood, -0.1), { skip: ['px', 'nx'] });
      }
    });
    m.anchor('bottom', [0, 0, z0 - 0.3]);
    m.anchor('top', [0, rise, z1]);
    m.anchor('ladder_1_bottom', [0, 0, z0 - 0.3]);
    m.anchor('ladder_1_top', [0, rise, z1]);
    colMinMax(m, [-0.25, 0, z0 - 0.04], [0.25, rise, z1 + 0.04], 'ladder');
    return { material: 'wood', breakable: true, interact: 'use', climbable: true, mass_kg: 12, top_height_m: +rise.toFixed(2), lean_against: '+Z', footprint_m: [0.5, run] };
  },
});

const ramp = prop<{ height: number; length: number }>({
  id: 'prop_street_loading_ramp',
  name: 'Loading ramp',
  category: CAT,
  tags: ['walkable'],
  make(o, rng, m) {
    const h = num(o.height, 1.0, 0.3, 1.6);
    const len = num(o.length, 2.8, 1, 5);
    const w = 1.6;
    const wood = woodTone(rng, true);
    const slope = Math.atan2(h, len);
    const sl = Math.hypot(h, len);
    addBody(m, (pb) => {
      pb.push([0, h / 2, 0], [-slope, 0, 0]);
      cube(pb, [w, 0.06, sl], [0, 0, 0], vary(rng, wood, 0.04), { top: shade(wood, 0.06) });
      const cleats = Math.floor(sl / 0.4);
      for (let i = 1; i < cleats; i++) cube(pb, [w - 0.1, 0.04, 0.05], [0, 0.05, -sl / 2 + (sl * i) / cleats], shade(wood, -0.2), { skip: ['ny', 'px', 'nx'] });
      for (const s of [-1, 1]) cube(pb, [0.06, 0.16, sl], [s * (w / 2 - 0.03), -0.06, 0], shade(wood, -0.15));
      pb.pop();
      for (const s of [-1, 1]) {
        block(pb, [0.12, h - 0.03, 0.12], [s * (w / 2 - 0.08), (h - 0.03) / 2, len / 2 - 0.1], shade(wood, -0.25));
        block(pb, [0.1, h / 2, 0.1], [s * (w / 2 - 0.08), h / 4, 0.0], shade(wood, -0.25));
      }
    });
    // walkable approximation: steps tagged 'stairs'
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const z0 = -len / 2 + (len * i) / steps;
      const top = (h * (i + 1)) / steps;
      colMinMax(m, [-w / 2, 0, z0], [w / 2, Math.min(top, h), z0 + len / steps], 'stairs');
    }
    m.anchor('bottom', [0, 0, -len / 2]);
    m.anchor('top', [0, h, len / 2]);
    return { material: 'wood', breakable: false, walkable: true, slope_rad: +slope.toFixed(3), top_height_m: h, footprint_m: [w, len] };
  },
});

export const street2Entries: KitEntry<any>[] = [rainBarrel, bellPost, townSign, flagpole, stocks, stall, wheel, ladder, ramp];

