import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng } from '../../core';
import { jar, post } from './bits';
import { tri2 } from './camp';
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
  tubeIn,
  tubeX,
  tubeZ,
  vary,
  woodTone,
} from './util';

/** Camp, part 2: storage, washing, laundry, horse line, upgrade stations, oddities. */
const CAT = 'prop/camp';

const shelf = prop<Record<string, never>>({
  id: 'prop_camp_provisions_shelf',
  name: 'Provisions shelf',
  category: CAT,
  tags: ['storage'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const W = 1.3;
    const D = 0.38;
    addBody(m, (pb) => {
      for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) for (const z of [-D / 2 + 0.03, D / 2 - 0.03]) post(pb, x, z, 1.55, 0.05, shade(wood, -0.15));
      const ys = [0.3, 0.8, 1.3];
      for (const y of ys) cube(pb, [W, 0.03, D], [0, y, 0], vary(rng, wood, 0.05), { skip: ['px', 'nx'] });
      cube(pb, [W, 0.6, 0.015], [0, 1.0, D / 2 - 0.01], shade(wood, -0.1), { skip: ['ny', 'py', 'nz'] });
      // bottom: sacks
      for (const x of [-0.35, 0.15]) {
        const c = vary(rng, PP.burlap, 0.08);
        block(pb, [0.4, 0.34, 0.28], [x, 0.315 + 0.17, 0], c, { rot: [0, rng.range(-0.3, 0.3), 0], top: shade(c, 0.08) });
        block(pb, [0.14, 0.06, 0.1], [x, 0.315 + 0.37, 0], PAL.rope);
      }
      // middle: cans and a coffee tin
      for (let i = 0; i < 4; i++) jar(pb, [-0.5 + i * 0.12, 0.815, -0.05], rng.pick([PP.canRed, PP.canBlue, PP.canYellow]), 0.12, 0.04);
      jar(pb, [0.25, 0.815, 0], PAL.paintRed, 0.2, 0.08);
      cube(pb, [0.22, 0.14, 0.2], [0.5, 0.885, 0], PAL.woodHoney, { skip: ['ny'] });
      // top: jars and a lantern
      for (let i = 0; i < 3; i++) jar(pb, [-0.45 + i * 0.16, 1.315, 0], rng.pick([PP.pickle, PP.bottleClear, PAL.paintMustard]), 0.18, 0.055, PAL.brass);
      tube(pb, 0.06, 0.18, 4, [0.4, 1.405, 0], PAL.glass, { phase: Math.PI / 4, capColor: PAL.ironDark });
    });
    colMinMax(m, [-W / 2, 0, -D / 2], [W / 2, 1.55, D / 2], 'prop');
    return { material: 'wood', breakable: true, interact: 'loot', footprint_m: [W, D] };
  },
});

const washStand = prop<Record<string, never>>({
  id: 'prop_camp_wash_stand',
  name: 'Wash stand with basin',
  category: CAT,
  tags: ['interactable'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const ty = 0.8;
    const enamel = PAL.paintWhite;
    const rim = vary(rng, rng.pick([PAL.paintBlue, PAL.paintNavy, PAL.paintGreen]), 0.05);
    addBody(m, (pb) => {
      block(pb, [0.7, 0.04, 0.45], [0, ty - 0.02, 0], wood, { top: shade(wood, 0.08) });
      for (const x of [-0.31, 0.31]) for (const z of [-0.18, 0.18]) block(pb, [0.05, ty - 0.04, 0.05], [x, (ty - 0.04) / 2, z], shade(wood, -0.15));
      cube(pb, [0.62, 0.03, 0.38], [0, 0.2, 0], shade(wood, -0.1));
      // basin: tapered outside, inside wall, water
      tube(pb, 0.16, 0.1, 8, [-0.08, ty + 0.05, 0], enamel, { radiusTop: 0.22, bottom: false, top: false });
      tubeIn(pb, 0.21, 0.08, 8, [-0.08, ty + 0.06, 0], shade(enamel, -0.1));
      tube(pb, 0.225, 0.02, 8, [-0.08, ty + 0.1, 0], rim, { top: false, bottom: false });
      hdisc(pb, 0.19, 8, [-0.08, ty + 0.07, 0], vary(rng, PP.water, 0.05));
      // pitcher
      tube(pb, 0.07, 0.22, 6, [0.24, ty + 0.11, 0.05], enamel, { radiusTop: 0.055, bottom: false, capColor: shade(enamel, -0.3) });
      cube(pb, [0.02, 0.12, 0.04], [0.32, ty + 0.13, 0.05], rim);
      // mirror on a back board, towel over the side
      cube(pb, [0.06, 0.6, 0.04], [0, ty + 0.3, 0.2], shade(wood, -0.1));
      cube(pb, [0.3, 0.36, 0.03], [0, ty + 0.5, 0.19], shade(wood, -0.2));
      panel(pb, 0.24, 0.3, [0, ty + 0.5, 0.174], PAL.glass);
      cube(pb, [0.02, 0.36, 0.22], [0.36, ty - 0.14, 0], vary(rng, PAL.paintCream, 0.04));
      panel(pb, 0.22, 0.04, [0.36, ty - 0.1, -0.012], PAL.paintRed);
    });
    m.anchor('use', [0, 0, -0.6]);
    colMinMax(m, [-0.35, 0, -0.225], [0.35, ty, 0.225], 'prop');
    return { material: 'wood', breakable: true, interact: 'use', footprint_m: [0.75, 0.45] };
  },
});

// ---------------------------------------------------------------------------------------------

/** A garment hung from the rope at (x, y). Origin is the rope point. */
function garment(pb: PartBuilder, kind: number, x: number, y: number, rng: Rng): void {
  const c = vary(rng, [PP.flannel, PAL.paintBlue, PAL.paintCream, PAL.paintRed, PAL.paintSage][kind % 5]!, 0.05);
  const pin = PAL.woodPale;
  if (kind % 4 === 0) {
    // shirt
    cube(pb, [0.46, 0.55, 0.03], [x, y - 0.3, 0], c);
    for (const s of [-1, 1]) cube(pb, [0.14, 0.42, 0.03], [x + s * 0.3, y - 0.24, 0], shade(c, -0.05), { rot: [0, 0, s * 0.25] });
    panel(pb, 0.02, 0.5, [x, y - 0.3, -0.016], shade(c, -0.3));
  } else if (kind % 4 === 1) {
    // long johns, red, one-piece, the pride of the camp
    const r = vary(rng, PAL.paintRed, 0.04);
    cube(pb, [0.44, 0.5, 0.03], [x, y - 0.26, 0], r);
    for (const s of [-1, 1]) {
      cube(pb, [0.17, 0.6, 0.03], [x + s * 0.12, y - 0.8, 0], shade(r, -0.05));
      cube(pb, [0.12, 0.4, 0.03], [x + s * 0.3, y - 0.22, 0], shade(r, -0.08), { rot: [0, 0, s * 0.2] });
    }
    panel(pb, 0.18, 0.12, [x, y - 0.95, -0.016], shade(r, 0.15));
  } else if (kind % 4 === 2) {
    // a pair of socks
    for (const s of [-1, 1]) {
      cube(pb, [0.1, 0.34, 0.03], [x + s * 0.1, y - 0.17, 0], c);
      cube(pb, [0.16, 0.08, 0.03], [x + s * 0.1 + 0.04, y - 0.33, 0], c);
    }
  } else {
    // kerchief, folded on the line
    tri2(pb, [x - 0.28, y, 0], [x + 0.28, y, 0], [x, y - 0.32, 0], c);
  }
  cube(pb, [0.03, 0.08, 0.05], [x - 0.12, y, 0], pin, { skip: ['ny'] });
  cube(pb, [0.03, 0.08, 0.05], [x + 0.12, y, 0], pin, { skip: ['ny'] });
}

const laundry = prop<{ length: number }>({
  id: 'prop_camp_laundry_line',
  name: 'Laundry line (generator)',
  category: CAT,
  tags: ['generator', 'dressing'],
  budget: { tris: 800, reason: 'Generator: garments scale with length.' },
  make(o, rng, m) {
    const len = num(o.length, 4.5, 2, 8);
    const y = 1.85;
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        post(pb, (s * len) / 2, 0, y + 0.15, 0.08, wood);
        cube(pb, [0.06, 0.06, 0.5], [(s * len) / 2, y + 0.05, 0], shade(wood, -0.1));
      }
      const sag = 0.15;
      bar(pb, [-len / 2, y, 0], [0, y - sag, 0], 0.015, 0.015, PAL.rope);
      bar(pb, [0, y - sag, 0], [len / 2, y, 0], 0.015, 0.015, PAL.rope);
      const n = Math.floor((len - 0.6) / 0.7);
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + 0.6 + i * 0.7 + rng.range(-0.05, 0.05);
        const yy = y - sag * (1 - Math.abs(x) / (len / 2));
        garment(pb, rng.int(0, 7), x, yy - 0.01, rng);
      }
    });
    for (const s of [-1, 1]) colMinMax(m, [(s * len) / 2 - 0.04, 0, -0.04], [(s * len) / 2 + 0.04, y + 0.15, 0.04], 'prop');
    return { material: 'cloth', breakable: false, footprint_m: [len, 0.5] };
  },
});

const horseLine = prop<{ length: number }>({
  id: 'prop_camp_hitching_line',
  name: 'Hitching line for horses (generator)',
  category: CAT,
  tags: ['horse', 'generator'],
  make(o, rng, m) {
    const len = num(o.length, 6, 2, 12);
    const y = 1.45;
    const wood = woodTone(rng, true);
    const n = Math.max(1, Math.floor(len / 1.5));
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        bar(pb, [(s * len) / 2, 0, 0], [(s * len) / 2, y + 0.15, 0], 0.12, 0.12, vary(rng, wood, 0.06));
        rope(pb, [(s * len) / 2, y, 0], [(s * (len / 2 + 0.8)), 0, 0], PAL.rope, 0.018);
        cube(pb, [0.05, 0.2, 0.05], [s * (len / 2 + 0.8), 0.06, 0], PAL.woodDark, { skip: ['ny'] });
      }
      bar(pb, [-len / 2, y, 0], [0, y - 0.08, 0], 0.025, 0.025, PAL.rope);
      bar(pb, [0, y - 0.08, 0], [len / 2, y, 0], 0.025, 0.025, PAL.rope);
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + (len * (i + 0.5)) / n;
        tubeZ(pb, 0.05, 0.015, 6, [x, y - 0.08 * (1 - Math.abs(x) / (len / 2)) - 0.06, 0], PAL.iron, { top: false, bottom: false });
      }
      // water bucket and a forkful of hay
      tube(pb, 0.16, 0.3, 7, [len / 2 - 0.6, 0.15, 0.7], PAL.woodHoney, { radiusTop: 0.18, capColor: PP.water, bottom: false });
      tube(pb, 0.185, 0.03, 7, [len / 2 - 0.6, 0.22, 0.7], PAL.iron, { top: false, bottom: false });
      block(pb, [0.9, 0.2, 0.6], [-len / 2 + 0.9, 0.1, 0.8], vary(rng, PAL.hay, 0.06), { rot: [0, 0.3, 0] });
    });
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (len * (i + 0.5)) / n;
      m.anchor(`tie_${i + 1}`, [x, y - 0.08 * (1 - Math.abs(x) / (len / 2)) - 0.08, 0]);
    }
    for (const s of [-1, 1]) colMinMax(m, [(s * len) / 2 - 0.06, 0, -0.06], [(s * len) / 2 + 0.06, y + 0.15, 0.06], 'prop');
    return { material: 'wood', breakable: false, interact: 'tie_horse', tie_points: n, footprint_m: [len + 1.6, 1.2] };
  },
});

// ---------------------------------------------------------------------------------------------

export type StationKind = 'ammo' | 'medicine' | 'provisions';

const STATION: Record<StationKind, { paint: number; trim: number; label: string; emblem: number }> = {
  ammo: { paint: PAL.paintGreen, trim: PAL.brass, label: 'AMMO', emblem: PAL.brass },
  medicine: { paint: PAL.paintCream, trim: PAL.paintTeal, label: 'TONICS', emblem: PAL.paintTeal },
  provisions: { paint: PAL.woodRed, trim: PAL.iron, label: 'VITTLES', emblem: PAL.paintMustard },
};

function station(kind: StationKind) {
  return prop<{ level: number; open: boolean }>({
    id: `prop_camp_${kind}_station`,
    name: `Camp ${kind} station (upgrade point)`,
    category: CAT,
    tags: ['camp_upgrade', 'interactable', 'storage'],
    budget: { tris: 520, reason: 'Hero object: cabinet with two door parts, shelves, contents and lettering; level 3 adds dressing.' },
    variants: [
      { id: 'level1', name: 'Level 1 (bare)', options: { level: 1 } },
      { id: 'level3', name: 'Level 3, open', options: { level: 3, open: true } },
    ],
    make(o, rng, m) {
      const level = Math.round(num(o.level, 2, 1, 3));
      const st = STATION[kind];
      const W = 0.95;
      const H = 1.5;
      const D = 0.5;
      const body = level === 1 ? woodTone(rng, true) : vary(rng, st.paint, 0.04);
      const trim = level === 1 ? PAL.woodDark : st.trim;
      const inner = shade(body, -0.45);
      addBody(m, (pb) => {
        // carcass: sides, top, bottom, back (open front)
        for (const s of [-1, 1]) cube(pb, [0.04, H, D], [(s * (W - 0.04)) / 2, H / 2 + 0.08, 0], body, { skip: ['ny'] });
        cube(pb, [W + 0.06, 0.05, D + 0.04], [0, H + 0.105, 0], shade(body, -0.1));
        cube(pb, [W, 0.04, D], [0, 0.1, 0], inner);
        cube(pb, [W, H, 0.03], [0, H / 2 + 0.08, D / 2 - 0.015], body, { front: inner });
        for (const y of [0.6, 1.05]) cube(pb, [W - 0.08, 0.03, D - 0.05], [0, y, 0], shade(inner, 0.2), { skip: ['px', 'nx'] });
        for (const s of [-1, 1]) cube(pb, [0.08, 0.08, D], [(s * (W - 0.1)) / 2, 0.04, 0], shade(body, -0.3), { skip: ['ny'] });
        // contents
        if (kind === 'ammo') {
          for (let i = 0; i < 4; i++) block(pb, [0.18, 0.12, 0.14], [-0.3 + i * 0.2, 0.18, -0.02], i % 2 ? PAL.paintGreen : PAL.paintRed, { top: PAL.brass });
          for (let i = 0; i < 3; i++) block(pb, [0.2, 0.14, 0.16], [-0.25 + i * 0.25, 0.68, 0], PAL.woodHoney, { top: PAL.brass });
          block(pb, [0.3, 0.06, 0.12], [-0.15, 1.1, -0.05], PAL.brass, { top: PAL.copper });
        } else if (kind === 'medicine') {
          for (let i = 0; i < 4; i++) jar(pb, [-0.3 + i * 0.18, 0.615, 0], rng.pick([PP.bottleBrown, PP.bottleBlue, PP.bottleGreen]), 0.2, 0.04, PAL.woodPale);
          for (let i = 0; i < 3; i++) jar(pb, [-0.25 + i * 0.2, 1.065, 0], PAL.paintWhite, 0.09, 0.05, PAL.paintCream);
          block(pb, [0.3, 0.2, 0.22], [0.0, 0.22, 0], PAL.leatherDark, { top: shade(PAL.leatherDark, 0.15) });
        } else {
          for (let i = 0; i < 2; i++) block(pb, [0.36, 0.36, 0.28], [-0.2 + i * 0.4, 0.3, 0], vary(rng, PP.burlap, 0.08), { rot: [0, i * 0.3, 0] });
          for (let i = 0; i < 4; i++) jar(pb, [-0.3 + i * 0.13, 0.615, -0.05], rng.pick([PP.canRed, PP.canBlue, PP.canYellow]), 0.12, 0.04);
          for (let i = 0; i < 3; i++) jar(pb, [-0.25 + i * 0.2, 1.065, 0], rng.pick([PP.pickle, PAL.paintMustard]), 0.16, 0.05, PAL.brass);
        }
        // name board on top, emblem
        cube(pb, [W - 0.05, 0.22, 0.04], [0, H + 0.25, -D / 2 + 0.06], level === 1 ? PAL.woodPale : PAL.paintCream);
        letter(pb, st.label, 0.13, [0, H + 0.25, -D / 2 + 0.035], level === 1 ? PAL.ink : st.paint === PAL.paintCream ? st.trim : st.paint, W - 0.15);
        if (level >= 2) {
          for (const s of [-1, 1]) cube(pb, [0.04, 0.22, 0.05], [(s * (W - 0.05)) / 2, H + 0.25, -D / 2 + 0.06], trim);
        }
        if (level >= 3) {
          // extra stock on the roof and a lantern hook
          block(pb, [0.4, 0.22, 0.3], [-0.2, H + 0.13 + 0.11, 0.08], PAL.woodHoney, { top: shade(PAL.woodHoney, 0.1) });
          tube(pb, 0.05, 0.16, 4, [0.3, H + 0.21, 0.08], PAL.lampGlow, { phase: Math.PI / 4, capColor: PAL.ironDark });
        }
      });
      const open = o.open ? 1.7 : 0;
      const dw = W / 2 - 0.02;
      const doorC = level === 1 ? shade(body, 0.05) : shade(body, 0.08);
      const drawDoor = (pb: PartBuilder, s: number) => {
        cube(pb, [dw, H - 0.04, 0.03], [(s * dw) / 2, H / 2 + 0.08, 0], doorC);
        cube(pb, [dw - 0.1, 0.03, 0.012], [(s * dw) / 2, H * 0.75 + 0.08, -0.02], trim, { skip: ['pz'] });
        cube(pb, [dw - 0.1, 0.03, 0.012], [(s * dw) / 2, H * 0.25 + 0.08, -0.02], trim, { skip: ['pz'] });
        cube(pb, [0.03, 0.1, 0.03], [s * (dw - 0.06), H / 2 + 0.08, -0.03], PAL.brass, { skip: ['pz'] });
      };
      const dl = addPart(m, 'door_l', [-W / 2 + 0.02, 0, -D / 2 - 0.015], (pb) => {
        drawDoor(pb, 1);
        // the emblem, centred on the left door
        const ex = dw / 2;
        const ey = H * 0.55;
        if (kind === 'medicine') {
          panel(pb, 0.07, 0.26, [ex, ey, -0.017], st.emblem);
          panel(pb, 0.26, 0.07, [ex, ey, -0.018], st.emblem);
        } else if (kind === 'ammo') {
          for (const dx of [-0.06, 0.06]) {
            panel(pb, 0.06, 0.16, [ex + dx, ey - 0.03, -0.017], st.emblem);
            panel(pb, 0.06, 0.06, [ex + dx, ey + 0.08, -0.017], PAL.copper);
            panel(pb, 0.07, 0.02, [ex + dx, ey - 0.12, -0.018], shade(st.emblem, -0.25));
          }
        } else {
          disc(pb, 0.12, 8, [ex, ey, -0.017], st.emblem);
          disc(pb, 0.08, 8, [ex, ey, -0.018], PAL.paintCream);
        }
      });
      dl.rotation.y = open;
      const dr = addPart(m, 'door_r', [W / 2 - 0.02, 0, -D / 2 - 0.015], (pb) => {
        drawDoor(pb, -1);
      });
      dr.rotation.y = -open;
      m.anchor('use', [0, 0, -D / 2 - 0.7]);
      colMinMax(m, [-W / 2, 0, -D / 2], [W / 2, H + 0.13, D / 2], 'cover_high');
      return {
        material: kind === 'ammo' ? 'metal' : 'wood',
        breakable: false,
        interact: ['open', 'use'],
        upgrade_point: kind,
        level,
        max_level: 3,
        doors: ['door_l', 'door_r'],
        door_axis: 'y',
        door_open_rad: 1.7,
        footprint_m: [W, D],
      };
    },
  });
}

// ---------------------------------------------------------------------------------------------

const contribution = prop<{ open: boolean }>({
  id: 'prop_camp_contribution_box',
  name: 'Contribution box (comically small, padlocked)',
  category: CAT,
  tags: ['camp_upgrade', 'interactable', 'shootable'],
  budget: { tris: 340, reason: 'Hand-lettered GANG FUND sign (~16 triangles per letter) beside a tiny box.' },
  make(o, rng, m) {
    const wood = woodTone(rng);
    const top = 0.55;
    const bw = 0.16;
    const bh = 0.09;
    const bd = 0.11;
    addBody(m, (pb) => {
      tube(pb, 0.2, top, 6, [0, top / 2, 0], vary(rng, PAL.woodDark, 0.06), { bottom: false, capColor: vary(rng, PAL.woodPale, 0.05) });
      block(pb, [bw, bh, bd], [0, top + bh / 2, 0], wood, { front: shade(wood, -0.05) });
      cube(pb, [0.02, 0.03, 0.012], [0, top + bh - 0.01, -bd / 2 - 0.006], PAL.iron);
      // a hand-lettered sign on a stick, bigger than the box
      bar(pb, [0.14, 0.05, 0.12], [0.14, top + 0.42, 0.12], 0.025, 0.025, PAL.woodWarm, ['ny']);
      cube(pb, [0.44, 0.15, 0.02], [0.14, top + 0.38, 0.12], PAL.woodPale, { rot: [0, 0, 0.06] });
      pb.push([0.14, top + 0.38, 0.12], [0, 0, 0.06]);
      letter(pb, 'GANG FUND', 0.06, [0, 0, -0.011], PAL.signRed, 0.4);
      pb.pop();
    });
    const lid = addPart(m, 'lid', [0, top + bh, bd / 2], (pb) => {
      cube(pb, [bw + 0.012, 0.02, bd + 0.01], [0, 0.01, -bd / 2], shade(wood, 0.08));
      cube(pb, [0.05, 0.004, 0.008], [0, 0.021, -bd / 2], PAL.ink); // the coin slot
      cube(pb, [0.02, 0.035, 0.006], [0, -0.01, -bd - 0.002], PAL.iron); // hasp
    });
    if (o.open) lid.rotation.x = 1.6;
    if (!o.open) {
      addPart(m, 'padlock', [0, top + bh - 0.025, -bd / 2 - 0.012], (pb) => {
        cube(pb, [0.035, 0.035, 0.015], [0, -0.02, 0], PAL.brass);
        cube(pb, [0.024, 0.02, 0.006], [0, 0.005, 0], PAL.steel, { skip: ['ny'] });
      });
    }
    m.anchor('slot', [0, top + bh + 0.025, 0]);
    colMinMax(m, [-0.2, 0, -0.2], [0.2, top + bh, 0.2], 'prop');
    return {
      material: 'wood',
      breakable: false,
      interact: o.open ? 'loot' : 'use',
      upgrade_point: 'contribution',
      shootable_parts: o.open ? [] : ['padlock'],
      part_meta: {
        lid: { material: 'wood', on_hit: 'open' },
        padlock: { material: 'metal', mass_kg: 0.2, on_hit: 'break_open', note: 'shooting the gang fund open costs honour' },
      },
      lid_axis: 'x',
      lid_open_rad: 1.6,
      capacity_note: 'holds about eleven dollars in coin, or one IOU',
      footprint_m: [0.45, 0.4],
    };
  },
});

const banjoLog = prop<Record<string, never>>({
  id: 'prop_camp_banjo_log',
  name: 'Banjo-and-harmonica log',
  category: CAT,
  tags: ['furniture', 'music', 'interactable'],
  make(_o, rng, m) {
    const bark = vary(rng, PAL.woodWarm, 0.08);
    addBody(m, (pb) => {
      tubeX(pb, 0.22, 1.6, 7, [0, 0.22, 0], bark, { capColor: vary(rng, PAL.woodPale, 0.05) });
      // banjo leaning against the front of the log
      pb.push([0.25, 0.17, -0.36], [0.42, 0, 0.2]);
      tubeZ(pb, 0.16, 0.06, 10, [0, 0, 0], PAL.woodHoney, { capColor: PAL.woodHoney });
      disc(pb, 0.145, 10, [0, 0, -0.031], PAL.paintCream);
      cube(pb, [0.05, 0.6, 0.025], [0, 0.45, -0.02], PAL.woodDark);
      cube(pb, [0.08, 0.14, 0.03], [0, 0.8, -0.02], PAL.woodDark);
      panel(pb, 0.03, 0.85, [0, 0.3, -0.034], PAL.nickel);
      cube(pb, [0.05, 0.02, 0.02], [0, -0.08, -0.035], PAL.woodWarm);
      pb.pop();
      // harmonica on top of the log
      cube(pb, [0.11, 0.025, 0.03], [-0.35, 0.452, -0.02], PAL.nickel, { rot: [0, 0.4, 0] });
      // a tin cup of something
      tube(pb, 0.04, 0.09, 6, [0.55, 0.485, 0.02], PAL.tin, { capColor: PAL.woodDark });
    });
    m.anchor('seat_1', [-0.4, 0.44, 0]);
    m.anchor('seat_2', [0.4, 0.44, 0]);
    m.anchor('banjo', [0.25, 0.3, -0.33]);
    colMinMax(m, [-0.8, 0, -0.22], [0.8, 0.44, 0.22], 'prop');
    return { material: 'wood', breakable: false, interact: ['sit', 'use'], activity: 'music', instruments: ['banjo', 'harmonica'], footprint_m: [1.6, 0.8] };
  },
});

const chickenCrate = prop<{ open: boolean }>({
  id: 'prop_camp_chicken_crate',
  name: 'Chicken crate (with chicken)',
  category: CAT,
  tags: ['animal', 'interactable', 'breakable'],
  make(o, rng, m) {
    const wood = woodTone(rng, true);
    const W = 0.7;
    const H = 0.42;
    const D = 0.48;
    addBody(m, (pb) => {
      block(pb, [W, 0.03, D], [0, 0.015, 0], shade(wood, -0.1));
      for (const x of [-W / 2 + 0.025, W / 2 - 0.025]) for (const z of [-D / 2 + 0.025, D / 2 - 0.025]) block(pb, [0.05, H, 0.05], [x, H / 2, z], shade(wood, -0.15));
      for (let i = 0; i < 3; i++) {
        const y = 0.09 + i * 0.13;
        for (const s of [-1, 1]) {
          cube(pb, [W, 0.05, 0.02], [0, y, (s * D) / 2], vary(rng, wood, 0.06), { skip: ['px', 'nx', 'ny'] });
          cube(pb, [0.02, 0.05, D], [(s * W) / 2, y, 0], vary(rng, wood, 0.06), { skip: ['pz', 'nz', 'ny'] });
        }
      }
      floorPanel(pb, W - 0.06, D - 0.06, [0, 0.032, 0], vary(rng, PAL.hay, 0.05));
      // stray feathers
      floorPanel(pb, 0.05, 0.02, [W / 2 + 0.12, 0.003, -0.1], PAL.paintWhite);
      floorPanel(pb, 0.04, 0.02, [-W / 2 - 0.08, 0.003, 0.15], PAL.paintWhite);
    });
    const lid = addPart(m, 'lid', [0, H, D / 2], (pb) => {
      for (let i = 0; i < 4; i++) cube(pb, [W + 0.02, 0.025, 0.08], [0, 0.0125, -0.05 - i * 0.125], vary(rng, wood, 0.06));
      cube(pb, [0.06, 0.03, D], [-W / 2 + 0.06, 0.035, -D / 2], shade(wood, -0.15));
      cube(pb, [0.06, 0.03, D], [W / 2 - 0.06, 0.035, -D / 2], shade(wood, -0.15));
    });
    if (o.open) lid.rotation.x = 1.4;
    const hen = vary(rng, rng.pick([PAL.paintWhite, PAL.woodRed, PAL.paintCream]), 0.04);
    addPart(m, 'chicken', [0, 0.035, 0], (pb) => {
      block(pb, [0.18, 0.16, 0.26], [0, 0.11, 0.02], hen, { top: shade(hen, 0.05) });
      cube(pb, [0.12, 0.12, 0.08], [0, 0.22, 0.15], shade(hen, -0.05), { rot: [-0.5, 0, 0] });
      block(pb, [0.1, 0.11, 0.1], [0, 0.26, -0.1], hen);
      cube(pb, [0.03, 0.05, 0.07], [0, 0.34, -0.1], PAL.paintRed);
      cube(pb, [0.03, 0.025, 0.04], [0, 0.29, -0.165], PP.beak);
      cube(pb, [0.025, 0.04, 0.02], [0, 0.245, -0.155], PAL.paintRed);
      panel(pb, 0.015, 0.015, [0.03, 0.29, -0.151], PAL.ink);
      for (const s of [-1, 1]) cube(pb, [0.02, 0.1, 0.18], [s * 0.095, 0.12, 0.03], shade(hen, -0.08), { skip: s < 0 ? ['px'] : ['nx'] });
    });
    m.anchor('chicken', [0, 0.2, 0]);
    colMinMax(m, [-W / 2, 0, -D / 2], [W / 2, H, D / 2], 'prop');
    return {
      material: 'wood',
      breakable: true,
      interact: 'open',
      mass_kg: 9,
      part_meta: {
        lid: { material: 'wood', on_hit: 'open' },
        chicken: { material: 'cloth', on_hit: 'flee', note: 'escapes when the lid opens or the crate breaks' },
      },
      lid_axis: 'x',
      lid_open_rad: 1.4,
      footprint_m: [W, D],
    };
  },
});

export const camp2Entries: KitEntry<any>[] = [
  shelf,
  washStand,
  laundry,
  horseLine,
  station('ammo'),
  station('medicine'),
  station('provisions'),
  contribution,
  banjoLog,
  chickenCrate,
];
