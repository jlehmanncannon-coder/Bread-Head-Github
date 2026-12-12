import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng } from '../../core';
import {
  PAINTS, bookRow, poly, bx, cyl, decal, def, extrude, legs, mirrorCol, part, ring, rod, simpleChair, turnedLeg, tube, vary, woodOf,
} from './lib';
import { tableMeta } from './saloon';

const CAT = 'furniture/home';

const QUILT = [PAL.paintRed, PAL.paintCream, PAL.paintBlue, PAL.paintMustard, PAL.paintSage, PAL.paintPlum, PAL.paintTeal];

/** Mattress with a patchwork quilt and pillows. Head end at +Z. */
export function bedding(b: PartBuilder, rng: Rng, w: number, l: number, top: number, pillows: number): void {
  bx(b, [w - 0.04, 0.16, l - 0.04], [0, top - 0.08, 0], PAL.paintWhite);
  const base = vary(rng, rng.pick(QUILT), 0.04);
  bx(b, [w + 0.02, 0.05, l * 0.7], [0, top + 0.005, -l * 0.15 + 0.0], base, { skip: 'b' });
  for (const sx of [-1, 1]) bx(b, [0.02, 0.2, l * 0.7], [sx * (w / 2 + 0.01), top - 0.07, -l * 0.15], base, { skip: 'tb' });
  const cols = 3, rows = 4;
  const pw = (w - 0.1) / cols, pl = (l * 0.7 - 0.1) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if ((r + c) % 2) continue;
    decal(b, pw, pl, [-w / 2 + 0.05 + (c + 0.5) * pw, top + 0.031, -l / 2 + 0.05 + (r + 0.5) * pl - 0.0], vary(rng, rng.pick(QUILT), 0.05), 't');
  }
  bx(b, [w - 0.02, 0.04, 0.3], [0, top + 0.04, l * 0.2 + 0.03], shade(base, 0.25), { skip: 'b' }); // turned-down sheet
  for (let i = 0; i < pillows; i++) {
    const x = pillows === 1 ? 0 : (i - 0.5) * (w / 2);
    bx(b, [pillows === 1 ? w * 0.7 : w * 0.42, 0.1, 0.32], [x, top + 0.05, l / 2 - 0.22], PAL.paintWhite, { skip: 'b' });
  }
}

function bedEntry(id: string, name: string, w: number, style: 'iron' | 'wood') {
  return def({
    id,
    name,
    category: CAT,
    defaults: {},
    build({ rng, m, b }) {
      const L = 2.0, top = 0.55;
      const frameCol = style === 'iron' ? vary(rng, rng.pick([PAL.paintWhite, PAL.ironDark, PAL.paintSage, PAL.brass]), 0.04) : woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodHoney]);
      for (const sx of [-1, 1]) bx(b, [0.05, 0.12, L], [sx * (w / 2), 0.36, 0], frameCol);
      if (style === 'iron') {
        for (const [z, h] of [[L / 2, 1.15], [-L / 2, 0.85]] as const) {
          for (const sx of [-1, 1]) cyl(b, 0.025, h, 4, [sx * (w / 2), 0, z], frameCol, { cap: PAL.brass });
          rod(b, 0.018, w, 4, [0, h - 0.06, z], frameCol);
          bx(b, [w, 0.03, 0.03], [0, 0.42, z], frameCol, { skip: 'lr' });
          const n = Math.round(w / 0.16);
          for (let i = 1; i < n; i++) bx(b, [0.014, h - 0.5, 0.014], [-w / 2 + (i * w) / n, 0.42 + (h - 0.48) / 2, z], frameCol, { skip: 'tb' });
        }
      } else {
        bx(b, [w + 0.1, 1.1, 0.06], [0, 0.55, L / 2], frameCol);
        bx(b, [w + 0.16, 0.08, 0.1], [0, 1.12, L / 2], shade(frameCol, -0.2));
        decal(b, w - 0.2, 0.4, [0, 0.85, L / 2 - 0.031], shade(frameCol, 0.08));
        bx(b, [w + 0.1, 0.65, 0.06], [0, 0.325, -L / 2], frameCol);
        bx(b, [w + 0.16, 0.06, 0.1], [0, 0.66, -L / 2], shade(frameCol, -0.2));
      }
      bedding(b, rng, w, L - 0.06, top, w > 1.2 ? 2 : 1);
      m.anchor('sleep', [0, top + 0.05, 0.1], [0, Math.PI, 0]);
      m.anchor('seat', [-w / 2 - 0.05, 0.45, -0.3], [0, -Math.PI / 2, 0]);
      if (w > 1.2) m.anchor('sleep_2', [w / 4, top + 0.05, 0.1], [0, Math.PI, 0]);
      m.collider([0, 0.3, 0], [w + 0.06, 0.6, L], 'cover_low');
      return {
        material: 'wood', breakable: false, interact: 'sleep', footprint_m: [w + 0.1, L],
        note: 'Head end at +Z (against the wall). seat anchor is the left edge; sleep anchors lie along -Z.',
      };
    },
  });
}

const bunkBed = def({
  id: 'furn_bed_bunk',
  name: 'Bunk bed',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodWeathered]);
    const w = 0.95, L = 2.0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.07, 1.75, 0.07], [sx * w / 2, 0.875, sz * L / 2], wood);
    for (const y of [0.32, 1.32]) {
      for (const sx of [-1, 1]) bx(b, [0.04, 0.12, L], [sx * w / 2, y, 0], shade(wood, -0.1));
      for (const sz of [-1, 1]) bx(b, [w, 0.12, 0.04], [0, y, sz * L / 2], shade(wood, -0.1));
      const top = y + 0.16;
      bx(b, [w - 0.06, 0.12, L - 0.06], [0, top - 0.06, 0], vary(rng, PAL.canvas, 0.04));
      bx(b, [w - 0.04, 0.05, L * 0.6], [0, top + 0.02, -L * 0.18], vary(rng, rng.pick([PAL.paintRed, PAL.paintNavy, PAL.woodGrey]), 0.05), { skip: 'b' });
      bx(b, [w * 0.6, 0.08, 0.28], [0, top + 0.04, L / 2 - 0.22], PAL.paintWhite, { skip: 'b' });
    }
    // guard rail and ladder at the foot
    bx(b, [0.04, 0.04, L * 0.7], [-w / 2, 1.65, 0.2], wood);
    for (let i = 0; i < 5; i++) bx(b, [w * 0.5, 0.035, 0.035], [w * 0.15, 0.3 + i * 0.3, -L / 2 - 0.03], shade(wood, 0.08));
    m.anchor('sleep', [0, 0.53, 0.1], [0, Math.PI, 0]);
    m.anchor('sleep_2', [0, 1.53, 0.1], [0, Math.PI, 0]);
    m.anchor('seat', [-w / 2 - 0.05, 0.45, -0.3], [0, -Math.PI / 2, 0]);
    m.collider([0, 0.875, 0], [w + 0.07, 1.75, L + 0.07], 'cover_high');
    return { material: 'wood', breakable: false, interact: 'sleep', berths: 2 };
  },
});

const cot = def({
  id: 'furn_cot',
  name: 'Camp cot',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodPale]);
    const L = 1.9, H = 0.4;
    for (const sx of [-1, 1]) bx(b, [0.04, 0.04, L], [sx * 0.34, H, 0], wood);
    bx(b, [0.66, 0.02, L - 0.1], [0, H + 0.005, 0], vary(rng, PAL.canvas, 0.05), { fc: { t: shade(PAL.canvas, -0.05) } });
    for (const z of [-0.75, 0, 0.75]) {
      for (const s of [-1, 1]) bx(b, [0.03, 0.68, 0.03], [0, H / 2, z], shade(wood, -0.1), { rot: [0, 0, s * 0.95] });
    }
    bx(b, [0.6, 0.06, 0.6], [0.0, H + 0.04, -0.4], vary(rng, PAL.woodGrey, 0.05), { skip: 'b' }); // folded blanket
    m.anchor('sleep', [0, H + 0.03, 0.1], [0, Math.PI, 0]);
    m.anchor('seat', [-0.38, H, 0], [0, -Math.PI / 2, 0]);
    m.collider([0, H / 2 + 0.02, 0], [0.72, H + 0.04, L], 'prop');
    return { material: 'cloth', breakable: true, interact: 'sleep', mass_kg: 9, portable: true };
  },
});

const crib = def({
  id: 'furn_crib',
  name: 'Crib on rockers',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodPale, PAL.paintWhite]);
    const L = 1.0, W = 0.55;
    for (const sz of [-1, 1]) {
      bx(b, [W + 0.1, 0.05, 0.06], [0, 0.03, sz * 0.32], shade(wood, -0.15), { rot: [0, 0, 0] });
      bx(b, [W, 0.7, 0.04], [0, 0.45, sz * L / 2], wood);
    }
    for (const sx of [-1, 1]) {
      bx(b, [0.04, 0.04, L], [sx * W / 2, 0.82, 0], wood);
      bx(b, [0.04, 0.04, L], [sx * W / 2, 0.22, 0], wood);
      for (let i = 1; i < 8; i++) bx(b, [0.02, 0.56, 0.02], [sx * W / 2, 0.52, -L / 2 + (i * L) / 8], shade(wood, 0.05), { skip: 'tb' });
    }
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) bx(b, [0.04, 0.2, 0.04], [sx * (W / 2 - 0.02), 0.12, sz * 0.32], wood, { skip: 't' });
    bx(b, [W - 0.04, 0.08, L - 0.06], [0, 0.28, 0], PAL.paintWhite);
    bx(b, [W - 0.04, 0.03, L * 0.55], [0, 0.335, -0.18], vary(rng, rng.pick([PAL.paintPink, PAL.paintBlue, PAL.paintSage]), 0.05), { skip: 'b' });
    m.collider([0, 0.425, 0], [W + 0.06, 0.85, L + 0.04], 'prop');
    return { material: 'wood', breakable: true, interact: 'use', note: 'Rocks about Z; small enough to be carried two-handed.' };
  },
});

const dresser = def({
  id: 'furn_dresser',
  name: 'Dresser (chest of drawers)',
  category: CAT,
  defaults: { open: 0 },
  variants: [{ id: 'rifled', name: 'Drawers pulled out', options: { open: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodHoney]);
    const W = 1.0, D = 0.5, H = 1.0;
    bx(b, [W, H - 0.1, D], [0, 0.1 + (H - 0.1) / 2, 0], wood, { skip: 'f' });
    decal(b, W - 0.04, H - 0.14, [0, 0.12 + (H - 0.14) / 2, -D / 2 + 0.02], shade(wood, -0.5));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.07, 0.1, 0.07], [sx * (W / 2 - 0.04), 0.05, sz * (D / 2 - 0.04)], shade(wood, -0.2));
    bx(b, [W + 0.04, 0.04, D + 0.04], [0, H + 0.02, 0], shade(wood, -0.1));
    // a lace runner and a framed photograph
    decal(b, W * 0.7, 0.2, [0, H + 0.041, 0], PAL.paintWhite, 't');
    bx(b, [0.14, 0.18, 0.02], [0.3, H + 0.13, 0.1], PAL.gold, { rot: [-0.15, 0, 0], fc: { f: PAL.stoneGrey } });
    const dh = (H - 0.16) / 3;
    for (let i = 0; i < 3; i++) {
      const y = 0.12 + i * dh;
      part(m, `drawer_${i + 1}`, [0, y, -D / 2], (p) => {
        p.box([W - 0.04, dh - 0.02, 0.03], [0, dh / 2, -0.005], shade(wood, 0.06));
        p.box([W - 0.1, dh - 0.06, D - 0.05], [0, dh / 2 - 0.005, D / 2 - 0.02], shade(wood, -0.15));
        for (const sx of [-1, 1]) p.box([0.06, 0.025, 0.02], [sx * 0.25, dh / 2, -0.03], PAL.brass);
      }).position.z -= o.open * (0.1 + i * 0.08);
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, H / 2 + 0.02, 0], [W + 0.04, H + 0.04, D + 0.04], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'loot', parts_note: 'drawer_1..3 (bottom to top) slide -Z up to 0.4 m.' };
  },
});

const wardrobe = def({
  id: 'furn_wardrobe',
  name: 'Wardrobe',
  category: CAT,
  defaults: { open: 0 },
  variants: [{ id: 'open', name: 'Doors open', options: { open: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodDark]);
    const W = 1.1, D = 0.6, H = 2.0;
    bx(b, [W, H - 0.1, D], [0, 0.1 + (H - 0.1) / 2, 0], wood, { skip: 'f' });
    decal(b, W - 0.04, H - 0.4, [0, 0.35 + (H - 0.4) / 2, -D / 2 + 0.03], shade(wood, -0.5));
    bx(b, [W - 0.04, 0.2, 0.03], [0, 0.22, -D / 2 + 0.015], shade(wood, 0.05), { skip: 'k' });
    for (const sx of [-1, 1]) decal(b, 0.07, 0.025, [sx * 0.25, 0.22, -D / 2 - 0.002], PAL.brass);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.08, 0.1, 0.08], [sx * (W / 2 - 0.05), 0.05, sz * (D / 2 - 0.05)], shade(wood, -0.2));
    bx(b, [W + 0.1, 0.12, D + 0.08], [0, H + 0.06, 0], shade(wood, -0.15));
    b.push([0, H + 0.12, -D / 2 - 0.02]);
    b.gable([W * 0.6, 0.12, 0.04], [0, 0.06, 0], shade(wood, -0.15));
    b.pop();
    // clothes inside: a rail and three garments
    rod(b, 0.012, W - 0.1, 4, [0, H - 0.2, 0], PAL.brass);
    for (let i = 0; i < 3; i++) bx(b, [0.05, 0.9, 0.42], [-0.3 + i * 0.25, H - 0.7, 0], vary(rng, rng.pick(PAINTS), 0.06));
    for (const sx of [-1, 1]) {
      const door = part(m, sx < 0 ? 'door_l' : 'door_r', [sx * (W / 2), 0.35, -D / 2], (p) => {
        const dw = W / 2 - 0.01, dh = H - 0.37;
        p.box([dw, dh, 0.03], [-sx * dw / 2, dh / 2, -0.015], shade(wood, 0.04));
        p.box([dw - 0.12, dh * 0.4, 0.01], [-sx * dw / 2, dh * 0.72, -0.035], shade(wood, 0.14));
        p.box([dw - 0.12, dh * 0.4, 0.01], [-sx * dw / 2, dh * 0.27, -0.035], shade(wood, 0.14));
        p.box([0.025, 0.08, 0.025], [-sx * (dw - 0.04), dh / 2, -0.045], PAL.brass);
      });
      door.rotation.y = -sx * o.open * 1.8;
    }
    m.anchor('hide', [0, 0.4, 0]);
    m.anchor('stand', [0, 0, -0.7], [0, Math.PI, 0]);
    m.collider([0, (H + 0.12) / 2, 0], [W + 0.1, H + 0.12, D + 0.08], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'open', hideable: true, parts_note: 'door_l / door_r swing about Y at the outer edges.' };
  },
});

const kitchenTable = def({
  id: 'furn_table_kitchen',
  name: 'Kitchen table with checked cloth',
  category: CAT,
  defaults: { cloth: true },
  build({ o, rng, m, b }) {
    const W = 1.2, D = 0.8, H = 0.75;
    const wood = woodOf(rng, [PAL.woodPale, PAL.woodHoney, PAL.woodWeathered]);
    bx(b, [W, 0.04, D], [0, H - 0.02, 0], wood);
    bx(b, [W - 0.12, 0.1, D - 0.12], [0, H - 0.09, 0], shade(wood, -0.15), { skip: 'tb' });
    legs(b, W, D, H - 0.04, 0.06, shade(wood, -0.1), 0.05);
    if (o.cloth) {
      const c = vary(rng, rng.pick([PAL.paintRed, PAL.paintBlue, PAL.paintGreen]), 0.04);
      decal(b, W * 0.8, D * 0.8, [0, H + 0.002, 0], PAL.paintWhite, 't');
      for (let i = 0; i < 4; i++) {
        decal(b, W * 0.8, D * 0.08, [0, H + 0.004, -D * 0.34 + i * D * 0.2], c, 't');
        decal(b, W * 0.08, D * 0.8, [-W * 0.33 + i * W * 0.22, H + 0.005, 0], c, 't');
      }
    }
    for (const [i, x, z, a] of [[1, 0, -D / 2 - 0.3, Math.PI], [2, 0, D / 2 + 0.3, 0], [3, -W / 2 - 0.3, 0, -Math.PI / 2], [4, W / 2 + 0.3, 0, Math.PI / 2]] as const) {
      m.anchor(`seat_${i}`, [x, 0.45, z], [0, a, 0]);
    }
    m.collider([0, H / 2, 0], [W, H, D], 'flippable');
    return { ...tableMeta(W, D, H), seats: 4 };
  },
});

/** Dining table, any length. Seats spaced 0.6 m along both sides plus the ends. */
const diningTable = def({
  id: 'furn_table_dining',
  name: 'Dining table (generator)',
  category: CAT,
  budget: 'large',
  defaults: { length: 2.4, width: 0.95 },
  variants: [{ id: 'short', name: '1.6 m', options: { length: 1.6 } }, { id: 'long', name: '3.6 m', options: { length: 3.6 } }],
  build({ o, rng, m, b }) {
    const L = Math.max(1.2, o.length), W = o.width, H = 0.76;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    bx(b, [L, 0.05, W], [0, H - 0.025, 0], wood, { fc: { t: shade(wood, 0.06) } });
    bx(b, [L - 0.14, 0.1, W - 0.14], [0, H - 0.1, 0], shade(wood, -0.15), { skip: 'tb' });
    const legXs = [-L / 2 + 0.1, L / 2 - 0.1];
    if (L > 2.6) legXs.push(0);
    for (const x of legXs) for (const sz of [-1, 1]) turnedLeg(b, x, sz * (W / 2 - 0.1), H - 0.05, 0.08, shade(wood, -0.1));
    decal(b, L * 0.75, 0.3, [0, H + 0.002, 0], PAL.paintWhite, 't'); // runner
    const per = Math.max(1, Math.floor((L - 0.3) / 0.6));
    let k = 1;
    for (const sz of [-1, 1]) for (let i = 0; i < per; i++) {
      const x = -((per - 1) * 0.6) / 2 + i * 0.6;
      m.anchor(`seat_${k++}`, [x, 0.45, sz * (W / 2 + 0.3)], [0, sz < 0 ? Math.PI : 0, 0]);
    }
    m.anchor(`seat_${k++}`, [-L / 2 - 0.3, 0.45, 0], [0, -Math.PI / 2, 0]);
    m.anchor(`seat_${k++}`, [L / 2 + 0.3, 0.45, 0], [0, Math.PI / 2, 0]);
    m.collider([0, H / 2, 0], [L, H, W], L <= 3 ? 'flippable' : 'cover_low');
    return { ...tableMeta(L, W, H), seats: k - 1, flippable: L <= 3, note: 'Tables longer than 3 m are too heavy to flip (flippable false).' };
  },
});

function homeChair(id: string, name: string, kind: 'kitchen' | 'dining') {
  return def({
    id,
    name,
    category: CAT,
    defaults: {},
    build({ rng, m, b }) {
      if (kind === 'kitchen') simpleChair(b, vary(rng, rng.pick([PAL.paintSage, PAL.paintBlue, PAL.paintRed, PAL.paintCream, PAL.paintMustard]), 0.05), null, 'plain');
      else simpleChair(b, woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]), vary(rng, rng.pick([PAL.velvet, PAL.paintGreen, PAL.paintNavy]), 0.05), 'padded');
      m.anchor('seat', [0, 0.47, -0.02]);
      m.collider([0, 0.465, 0], [0.44, 0.93, 0.42], 'prop');
      return { material: 'wood', breakable: true, interact: 'sit', mass_kg: 5, seat_height_m: 0.45 };
    },
  });
}

const bench = def({
  id: 'furn_bench',
  name: 'Plank bench',
  category: CAT,
  defaults: { length: 1.6 },
  build({ o, rng, m, b }) {
    const L = o.length;
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodHoney, PAL.woodWarm]);
    bx(b, [L, 0.05, 0.32], [0, 0.425, 0], wood);
    for (const sx of [-1, 1]) {
      bx(b, [0.05, 0.4, 0.28], [sx * (L / 2 - 0.15), 0.2, 0], shade(wood, -0.12), { skip: 't' });
    }
    bx(b, [L - 0.3, 0.06, 0.03], [0, 0.25, 0], shade(wood, -0.2));
    const n = Math.max(1, Math.floor(L / 0.55));
    for (let i = 0; i < n; i++) m.anchor(`seat_${i + 1}`, [-((n - 1) * 0.55) / 2 + i * 0.55, 0.45, 0]);
    m.collider([0, 0.225, 0], [L, 0.45, 0.32], 'prop');
    return { material: 'wood', breakable: true, interact: 'sit', seats: n, note: 'Seat anchors face -Z; sit facing +Z by turning 180 deg (bench has no back).' };
  },
});

const rockingChair = def({
  id: 'furn_rocking_chair',
  name: 'Rocking chair',
  category: CAT,
  defaults: { rock: 0 },
  build({ o, rng, m }) {
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodHoney, PAL.woodRed]);
    const rocker = part(m, 'rocker', [0, 0, 0], (p) => {
      for (const sx of [-1, 1]) {
        // curved rocker from three segments
        for (const [z, a] of [[-0.3, -0.3], [0, 0], [0.3, 0.3]] as const) p.box([0.04, 0.04, 0.32], [sx * 0.22, 0.03 + Math.abs(z) * 0.18, z], wood, { rot: [-a, 0, 0] });
        p.box([0.045, 0.42, 0.045], [sx * 0.21, 0.24, -0.2], wood);
        p.box([0.045, 1.0, 0.045], [sx * 0.21, 0.55, 0.2], wood, { rot: [-0.12, 0, 0] });
        p.box([0.06, 0.04, 0.46], [sx * 0.24, 0.66, -0.02], shade(wood, -0.1));
        p.box([0.035, 0.22, 0.035], [sx * 0.24, 0.55, -0.2], wood);
      }
      p.box([0.46, 0.05, 0.46], [0, 0.44, 0], wood);
      p.box([0.4, 0.04, 0.4], [0, 0.48, -0.01], vary(rng, rng.pick([PAL.paintRed, PAL.paintGreen, PAL.paintMustard]), 0.05));
      for (const x of [-0.12, -0.04, 0.04, 0.12]) p.box([0.025, 0.5, 0.025], [x, 0.76, 0.23], shade(wood, 0.08), { rot: [-0.12, 0, 0] });
      p.box([0.46, 0.08, 0.05], [0, 1.04, 0.26], wood, { rot: [-0.12, 0, 0] });
    });
    rocker.rotation.x = o.rock;
    m.anchor('seat', [0, 0.49, -0.02]);
    m.collider([0, 0.53, 0.02], [0.5, 1.06, 0.66], 'prop');
    return { material: 'wood', breakable: true, interact: 'sit', mass_kg: 9, seat_height_m: 0.47, parts_note: 'rocker rotates about X, +/- 0.15 rad.' };
  },
});

/** Pot-belly stove with a flue to the ceiling. */
const potbelly = def({
  id: 'furn_stove_potbelly',
  name: 'Pot-belly stove',
  category: CAT,
  defaults: { flue: 2.8, lit: true },
  variants: [{ id: 'cold', name: 'Unlit', options: { lit: false } }],
  build({ o, rng, m, b }) {
    const iron = vary(rng, PAL.ironDark, 0.05);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      bx(b, [0.05, 0.2, 0.05], [Math.sin(a) * 0.2, 0.1, Math.cos(a) * 0.2], iron, { skip: 't' });
    }
    cyl(b, 0.27, 0.06, 8, [0, 0.18, 0], iron);
    cyl(b, 0.24, 0.2, 8, [0, 0.24, 0], iron, { rt: 0.3 });
    cyl(b, 0.3, 0.25, 8, [0, 0.44, 0], iron, { rt: 0.22 });
    cyl(b, 0.22, 0.12, 8, [0, 0.69, 0], shade(iron, 0.1), { rt: 0.14 });
    cyl(b, 0.18, 0.04, 8, [0, 0.81, 0], PAL.nickel);
    tube(b, 0.31, 0.03, 8, [0, 0.43, 0], PAL.nickel);
    bx(b, [0.18, 0.16, 0.04], [0, 0.4, -0.28], o.lit ? 0xf08a3a : PAL.coal);
    for (let i = 0; i < 3; i++) decal(b, 0.02, 0.15, [-0.05 + i * 0.05, 0.4, -0.302], iron);
    bx(b, [0.05, 0.03, 0.04], [0.1, 0.4, -0.31], PAL.nickel);
    cyl(b, 0.07, o.flue - 0.85, 6, [0, 0.85, 0], iron);
    tube(b, 0.075, 0.03, 6, [0, 1.6, 0], shade(iron, 0.15));
    m.anchor('smoke', [0, o.flue, 0]);
    m.anchor('fire', [0, 0.45, 0]);
    m.anchor('stand', [0, 0, -0.7], [0, Math.PI, 0]);
    m.collider([0, 0.42, 0], [0.62, 0.84, 0.62], 'cover_low');
    m.collider([0, (o.flue + 0.84) / 2, 0], [0.15, o.flue - 0.84, 0.15], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', hot: o.lit, flue_height_m: o.flue, note: 'Set flue to the ceiling height; smoke anchor sits at its top.' };
  },
});

const cookStove = def({
  id: 'furn_stove_cook',
  name: 'Cast-iron cook stove',
  category: CAT,
  defaults: { flue: 2.8, ovenOpen: 0 },
  variants: [{ id: 'open', name: 'Oven open', options: { ovenOpen: 1 } }],
  build({ o, rng, m, b }) {
    const iron = vary(rng, PAL.ironDark, 0.05);
    const trim = rng.pick([PAL.nickel, PAL.brass]);
    const W = 1.0, D = 0.6, H = 0.8;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.06, 0.15, 0.06], [sx * (W / 2 - 0.06), 0.075, sz * (D / 2 - 0.06)], iron, { skip: 't' });
    bx(b, [W, H - 0.15, D], [0, 0.15 + (H - 0.15) / 2, 0], iron);
    bx(b, [W + 0.06, 0.04, D + 0.06], [0, H + 0.02, 0], shade(iron, 0.1));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) decal(b, 0.22, 0.22, [sx * 0.22, H + 0.041, sz * 0.13], shade(iron, -0.3), 't');
    decal(b, 0.3, 0.2, [-0.25, 0.6, -D / 2 - 0.002], 0xf08a3a); // firebox glow
    for (let i = 0; i < 4; i++) decal(b, 0.3, 0.02, [-0.25, 0.53 + i * 0.045, -D / 2 - 0.004], iron);
    decal(b, W - 0.06, 0.03, [0, H - 0.04, -D / 2 - 0.002], trim);
    rod(b, 0.012, W, 4, [0, H - 0.1, -D / 2 - 0.05], trim);
    // warming shelf and flue
    for (const sx of [-1, 1]) bx(b, [0.03, 0.5, 0.03], [sx * (W / 2 - 0.05), H + 0.29, D / 2 - 0.05], iron);
    bx(b, [W, 0.2, 0.25], [0, H + 0.6, D / 2 - 0.12], iron, { fc: { f: trim } });
    cyl(b, 0.07, o.flue - H - 0.7, 6, [0.35, H + 0.7, D / 2 - 0.12], iron);
    part(m, 'oven_door', [0.1, 0.2, -D / 2], (p) => {
      p.box([0.38, 0.38, 0.03], [0.19, 0.19, -0.015], shade(iron, 0.08));
      p.box([0.2, 0.08, 0.01], [0.19, 0.25, -0.035], trim);
      p.box([0.12, 0.03, 0.03], [0.19, 0.34, -0.05], trim);
    }).rotation.x = -o.ovenOpen * 1.4;
    m.anchor('smoke', [0.35, o.flue, D / 2 - 0.12]);
    m.anchor('fire', [-0.25, 0.55, 0]);
    m.anchor('stand', [0, 0, -0.65], [0, Math.PI, 0]);
    for (const [i, sx, sz] of [[1, -1, -1], [2, 1, -1], [3, -1, 1], [4, 1, 1]] as const) m.anchor(`hob_${i}`, [sx * 0.22, H + 0.04, sz * 0.13]);
    m.collider([0, H / 2 + 0.01, 0], [W + 0.06, H + 0.04, D + 0.06], 'cover_low', undefined, 'metal');
    return { material: 'metal', breakable: false, interact: 'use', hot: true, parts_note: 'oven_door hinges about X at its base (bottom-hinged).' };
  },
});

/** Stone fireplace with mantel and chimney breast. */
const fireplace = def({
  id: 'furn_fireplace_stone',
  name: 'Stone fireplace',
  category: CAT,
  budget: 'large',
  defaults: { height: 2.8, lit: true },
  variants: [{ id: 'cold', name: 'Unlit', options: { lit: false } }],
  build({ o, rng, m, b }) {
    const stone = vary(rng, rng.pick([PAL.stoneGrey, PAL.stoneLight, PAL.brickYellow]), 0.04);
    const W = 1.9, D = 0.6, H = o.height;
    const oh = 0.85, ow = 0.95;
    // jambs, lintel, breast
    for (const sx of [-1, 1]) bx(b, [(W - ow) / 2, oh, D], [sx * (ow / 2 + (W - ow) / 4), oh / 2, -D / 2], stone);
    bx(b, [W, 0.25, D], [0, oh + 0.125, -D / 2], shade(stone, -0.08));
    bx(b, [W + 0.12, 0.08, D + 0.12], [0, oh + 0.29, -D / 2 - 0.04], PAL.woodDark); // mantel
    bx(b, [W - 0.3, H - oh - 0.33, D - 0.15], [0, oh + 0.33 + (H - oh - 0.33) / 2, -D / 2 + 0.075], stone);
    decal(b, ow, oh, [0, oh / 2, -0.15], PAL.coal, 'f');
    bx(b, [ow, 0.02, D - 0.15], [0, 0.01, -D / 2 - 0.07], shade(stone, -0.3));
    bx(b, [W + 0.2, 0.06, 0.45], [0, 0.03, -D - 0.22], shade(stone, -0.15)); // hearthstone
    // stone joints: a few lighter and darker blocks proud of the face
    const r = rng.fork('stones');
    for (let i = 0; i < 9; i++) {
      const x = r.range(-W / 2 + 0.12, W / 2 - 0.12), y = r.range(0.1, H - 0.2);
      if (Math.abs(x) < ow / 2 + 0.08 && y < oh + 0.1) continue;
      const half = y > oh + 0.33 ? (W - 0.3) / 2 : W / 2;
      if (Math.abs(x) > half - 0.12) continue;
      const zf = y > oh + 0.33 ? -D + 0.075 : -D;
      decal(b, r.range(0.14, 0.26), r.range(0.1, 0.16), [x, y, zf - 0.003], shade(stone, r.range(-0.15, 0.12)));
    }
    // logs and fire
    for (const [x, a] of [[-0.12, 0.3], [0.12, -0.3]] as const) bx(b, [0.5, 0.09, 0.09], [x, 0.07, -0.35], PAL.woodDark, { rot: [0, a, 0] });
    if (o.lit) {
      for (let i = 0; i < 4; i++) bx(b, [0.08, 0.16 + (i % 2) * 0.1, 0.06], [-0.15 + i * 0.1, 0.18, -0.36], i % 2 ? 0xffc65a : 0xf08a3a, { rot: [0, 0.6 * i, 0] });
    }
    // mantel dressing: clock and candlesticks
    bx(b, [0.24, 0.22, 0.12], [0, oh + 0.44, -D / 2 - 0.05], PAL.woodRed);
    decal(b, 0.12, 0.12, [0, oh + 0.46, -D / 2 - 0.111], PAL.paintCream);
    for (const sx of [-1, 1]) {
      cyl(b, 0.03, 0.18, 5, [sx * 0.6, oh + 0.33, -D / 2 - 0.05], PAL.brass);
      cyl(b, 0.015, 0.1, 4, [sx * 0.6, oh + 0.51, -D / 2 - 0.05], PAL.chalk);
    }
    m.anchor('fire', [0, 0.2, -0.35]);
    m.anchor('smoke', [0, H, -D / 2 + 0.075]);
    m.anchor('stand', [0, 0, -1.2], [0, Math.PI, 0]);
    m.collider([0, H / 2, -D / 2], [W, H, D], 'cover_high');
    return {
      material: 'stone', breakable: false, interact: 'use', mount: 'wall', hot: o.lit,
      note: 'Back face is flush with z = 0 (the wall). Set height to the ceiling.',
    };
  },
});

const cupboard = def({
  id: 'furn_cupboard',
  name: 'Kitchen cupboard with plates',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const paint = vary(rng, rng.pick([PAL.paintSage, PAL.paintCream, PAL.paintBlue, PAL.woodHoney]), 0.04);
    const W = 1.2, H = 1.9;
    bx(b, [W, 0.85, 0.5], [0, 0.425, 0], paint);
    for (const sx of [-1, 1]) {
      decal(b, W / 2 - 0.1, 0.6, [sx * W / 4, 0.43, -0.252], shade(paint, 0.1));
      decal(b, 0.03, 0.08, [sx * 0.06, 0.48, -0.254], PAL.woodDark);
    }
    bx(b, [W + 0.04, 0.04, 0.54], [0, 0.87, 0], shade(paint, -0.15));
    bx(b, [W, H - 0.89, 0.3], [0, 0.89 + (H - 0.89) / 2, 0.1], paint, { skip: 'f' });
    decal(b, W - 0.06, H - 0.95, [0, 0.89 + (H - 0.89) / 2, 0.24], shade(paint, -0.35));
    bx(b, [W + 0.08, 0.06, 0.36], [0, H + 0.03, 0.1], shade(paint, -0.15));
    for (let s = 0; s < 3; s++) {
      const y = 1.05 + s * 0.28;
      bx(b, [W - 0.04, 0.02, 0.27], [0, y, 0.1], shade(paint, -0.1));
      bx(b, [W - 0.08, 0.015, 0.015], [0, y + 0.04, -0.03], shade(paint, -0.25));
      const n = 4;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 0.16 + i * ((W - 0.32) / (n - 1));
        const col = s === 1 ? vary(rng, PAL.tin, 0.05) : rng.pick([PAL.paintWhite, 0xd9e4ea, PAL.paintCream]);
        const hex = (r: number, z: number): [number, number, number][] => [0, 1, 2, 3, 4, 5].map((k) => [x + Math.sin(k * Math.PI / 3) * r, y + 0.115 + Math.cos(k * Math.PI / 3) * r, z]);
        poly(b, hex(0.1, 0.06), col, [0, 0, -1]);
        poly(b, hex(0.06, 0.057), s === 1 ? shade(col, -0.1) : PAL.paintBlue, [0, 0, -1]);
      }
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (H + 0.06) / 2, 0.02], [W + 0.08, H + 0.06, 0.54], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'loot', mount: 'wall' };
  },
});

/** Bookcase, any width; books are seed-driven. */
const bookcase = def({
  id: 'furn_bookcase',
  name: 'Bookcase with books (generator)',
  category: CAT,
  budget: 'large',
  defaults: { width: 0.9, height: 2.0 },
  variants: [{ id: 'wide', name: '1.6 m wide', options: { width: 1.6 } }],
  build({ o, rng, m, b }) {
    const W = o.width, H = o.height, D = 0.32;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    bx(b, [W, H, 0.02], [0, H / 2, D / 2 - 0.01], shade(wood, -0.4), { skip: 'k' });
    for (const sx of [-1, 1]) bx(b, [0.04, H, D], [sx * (W / 2 - 0.02), H / 2, 0], wood);
    bx(b, [W + 0.06, 0.07, D + 0.04], [0, H + 0.035, 0], shade(wood, -0.15));
    bx(b, [W - 0.08, 0.1, D - 0.02], [0, 0.05, 0], shade(wood, -0.2), { skip: 'k' });
    const n = Math.max(3, Math.round((H - 0.1) / 0.36));
    const gap = (H - 0.1) / n;
    for (let i = 0; i < n; i++) {
      const y = 0.1 + i * gap;
      if (i > 0) bx(b, [W - 0.08, 0.025, D - 0.02], [0, y, 0], wood, { skip: 'b' });
      const r = rng.fork(`shelf${i}`);
      if (r.chance(0.15) && W > 0.8) {
        bookRow(b, r, -W / 2 + 0.05, 0, y + 0.012, -D / 2 + 0.05, D - 0.1, gap * 0.75);
        bx(b, [0.18, 0.18, 0.06], [W / 4, y + 0.1, 0], PAL.gold, { rot: [-0.2, 0, 0], fc: { f: PAL.stoneGrey } });
      } else bookRow(b, r, -W / 2 + 0.05, W / 2 - 0.05, y + 0.012, -D / 2 + 0.05, D - 0.1, gap * 0.78);
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (H + 0.07) / 2, 0], [W + 0.06, H + 0.07, D + 0.04], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'read', mount: 'wall' };
  },
});

const writingDesk = def({
  id: 'furn_writing_desk',
  name: 'Writing desk with hutch',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodHoney]);
    const W = 1.1, D = 0.55, H = 0.76;
    bx(b, [W, 0.04, D], [0, H - 0.02, 0], wood);
    bx(b, [W - 0.1, 0.12, D - 0.06], [0, H - 0.1, 0], shade(wood, -0.1), { skip: 't' });
    decal(b, 0.3, 0.06, [0, H - 0.1, -D / 2 + 0.028], shade(wood, 0.06));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) turnedLeg(b, sx * (W / 2 - 0.05), sz * (D / 2 - 0.05), H - 0.04, 0.05, shade(wood, -0.1));
    bx(b, [W, 0.32, 0.22], [0, H + 0.16, D / 2 - 0.11], wood, { skip: 'f' });
    decal(b, W - 0.04, 0.28, [0, H + 0.16, D / 2 - 0.2], shade(wood, -0.45));
    for (let i = 1; i < 4; i++) bx(b, [0.015, 0.28, 0.2], [-W / 2 + (i * W) / 4, H + 0.16, D / 2 - 0.11], wood, { skip: 'kb' });
    for (let i = 0; i < 4; i++) if (rng.chance(0.6)) bx(b, [0.18, 0.1, 0.15], [-W / 2 + (i + 0.5) * (W / 4), H + 0.06, D / 2 - 0.12], PAL.paintWhite, { skip: 'kb' });
    bx(b, [W + 0.04, 0.03, 0.26], [0, H + 0.335, D / 2 - 0.11], shade(wood, -0.15));
    // paper, inkwell and quill
    bx(b, [0.21, 0.005, 0.28], [-0.1, H + 0.003, -0.05], PAL.paintCream, { rot: [0, 0.15, 0] });
    bx(b, [0.05, 0.05, 0.05], [0.25, H + 0.025, 0.0], PAL.ink);
    bx(b, [0.01, 0.2, 0.025], [0.26, H + 0.1, 0.0], PAL.paintWhite, { rot: [0.3, 0, -0.4] });
    m.anchor('chair', [0, 0, -D / 2 - 0.25]);
    m.anchor('stand', [0, 0, -D / 2 - 0.45], [0, Math.PI, 0]);
    m.collider([0, (H + 0.35) / 2, 0], [W + 0.04, H + 0.35, D], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'read', footprint_m: [W, D] };
  },
});

/** Grandfather clock. The pendulum swings about Z behind a glazed trunk door. */
const grandfatherClock = def({
  id: 'furn_grandfather_clock',
  name: 'Grandfather clock',
  category: CAT,
  defaults: { swing: 0 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    const W = 0.5, D = 0.3;
    bx(b, [W + 0.06, 0.45, D + 0.04], [0, 0.225, 0], shade(wood, -0.1));
    // trunk: open front with a dark back and a glass glint
    bx(b, [0.38, 1.1, D - 0.04], [0, 0.45 + 0.55, 0.02], wood, { skip: 'f' });
    decal(b, 0.3, 1.0, [0, 1.0, -0.09], shade(wood, -0.5));
    for (const sx of [-1, 1]) bx(b, [0.04, 1.1, 0.03], [sx * 0.17, 1.0, -0.115], shade(wood, 0.08));
    bx(b, [0.38, 0.04, 0.03], [0, 0.47, -0.115], shade(wood, 0.08));
    // hood with face
    bx(b, [W, 0.5, D], [0, 1.8, 0], wood);
    decal(b, 0.36, 0.36, [0, 1.8, -D / 2 - 0.003], PAL.gold);
    b.push([0, 1.8, -D / 2 - 0.006], [Math.PI / 2, 0, 0]);
    b.prism(0.15, 0.004, 10, [0, 0, 0], PAL.paintCream);
    b.pop();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      decal(b, 0.012, 0.025, [Math.sin(a) * 0.125, 1.8 + Math.cos(a) * 0.125, -D / 2 - 0.009], PAL.ink);
    }
    b.push([0, 1.8, -D / 2 - 0.011], [0, 0, -0.8]);
    decal(b, 0.012, 0.09, [0, 0.04, 0], PAL.ink);
    b.pop();
    b.push([0, 1.8, -D / 2 - 0.011], [0, 0, 2.2]);
    decal(b, 0.01, 0.12, [0, 0.055, 0], PAL.ink);
    b.pop();
    b.push([0, 2.05, 0]);
    b.gable([W + 0.06, 0.18, D + 0.04], [0, 0.09, 0], shade(wood, -0.15));
    b.pop();
    // weights
    for (const x of [-0.08, 0.08]) {
      bx(b, [0.004, 0.3, 0.004], [x, 1.4, 0.0], PAL.brass);
      cyl(b, 0.025, 0.2, 6, [x, 1.05, 0.0], PAL.brass);
    }
    const pend = part(m, 'pendulum', [0, 1.5, -0.05], (p) => {
      p.box([0.012, 0.75, 0.01], [0, -0.375, 0], PAL.brass);
      p.prism(0.07, 0.02, 10, [0, -0.78, 0], PAL.gold, { rot: [Math.PI / 2, 0, 0] });
    });
    pend.rotation.z = o.swing;
    m.collider([0, 1.07, 0], [W + 0.06, 2.14, D + 0.04], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'use', parts_note: 'pendulum swings about Z, +/- 0.12 rad at 1 Hz.' };
  },
});

const bathtub = def({
  id: 'furn_bathtub',
  name: 'Claw-foot bathtub',
  category: CAT,
  defaults: { bubbles: true },
  build({ o, rng, m, b }) {
    const enamel = vary(rng, rng.pick([PAL.paintWhite, PAL.paintCream, 0xd9e4ea]), 0.03);
    const outside = vary(rng, rng.pick([PAL.paintNavy, PAL.paintGreen, PAL.velvet, PAL.paintWhite]), 0.04);
    const L = 1.6, W = 0.72;
    // top-view outline with rounded ends, extruded upward
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      pts.push([Math.sin(a) * W / 2, Math.cos(a) * L / 2 * 0.98]);
    }
    const sq = pts.map(([x, z]) => [Math.sign(x) * Math.min(Math.abs(x) * 1.25, W / 2), Math.sign(z) * Math.min(Math.abs(z) * 1.12, L / 2)] as [number, number]);
    // body: outline extruded upward from 0.15 to 0.6 (local +Z of the push is world +Y)
    b.push([0, 0.15, 0], [-Math.PI / 2, 0, 0]);
    extrude(b, sq, 0.45, [0, 0, 0.225], outside);
    b.pop();
    poly(b, sq.map(([x, z]) => [x * 0.86, 0.605, -z * 0.9] as [number, number, number]), 0xa8d0de, [0, 1, 0]);
    // rolled enamel rim, one box per outline edge
    for (let i = 0; i < sq.length; i++) {
      const [x0, z0] = sq[i]!, [x1, z1] = sq[(i + 1) % sq.length]!;
      const len = Math.hypot(x1 - x0, z1 - z0) + 0.05;
      bx(b, [len, 0.05, 0.07], [(x0 + x1) / 2, 0.615, -(z0 + z1) / 2], enamel, { rot: [0, Math.atan2(z1 - z0, x1 - x0), 0], skip: 'b' });
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.09, 0.16, 0.12], [sx * 0.24, 0.08, sz * 0.55], PAL.brass, { skip: 't' });
    // taps at the foot (+Z) end
    cyl(b, 0.02, 0.18, 5, [0, 0.62, L / 2 - 0.08], PAL.brass);
    bx(b, [0.03, 0.03, 0.12], [0, 0.78, L / 2 - 0.13], PAL.brass);
    for (const sx of [-1, 1]) bx(b, [0.05, 0.03, 0.03], [sx * 0.07, 0.72, L / 2 - 0.08], PAL.brass);
    if (o.bubbles) for (let i = 0; i < 4; i++) bx(b, [0.1, 0.06, 0.1], [rng.range(-0.2, 0.2), 0.63, rng.range(-0.55, 0.4)], PAL.paintWhite, { skip: 'b', rot: [0, rng.range(0, 1.5), 0] });
    // the yellow duck has not been invented yet (1893); a scrubbing brush floats instead
    bx(b, [0.12, 0.03, 0.05], [0.12, 0.625, -0.2], PAL.woodHoney, { skip: 'b', rot: [0, 0.4, 0] });
    m.anchor('bathe', [0, 0.35, 0], [0, 0, 0]);
    m.collider([0, 0.32, 0], [W + 0.04, 0.64, L], 'cover_low');
    return { material: 'metal', breakable: false, interact: 'use', note: 'Cast iron: stops bullets. The classic hide-in-the-bath scene works.' };
  },
});

const washStand = def({
  id: 'furn_wash_stand',
  name: 'Wash stand with basin and pitcher',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.paintWhite]);
    const W = 0.7, D = 0.45, H = 0.78;
    bx(b, [W, 0.04, D], [0, H - 0.02, 0], wood);
    legs(b, W, D, H - 0.04, 0.045, shade(wood, -0.1), 0.02);
    bx(b, [W - 0.06, 0.02, D - 0.06], [0, 0.2, 0], shade(wood, -0.1));
    bx(b, [W, 0.15, 0.03], [0, H + 0.075, D / 2 - 0.015], wood);
    for (const sx of [-1, 1]) bx(b, [0.03, 0.3, 0.03], [sx * (W / 2 + 0.01), H - 0.15, 0], wood);
    rod(b, 0.012, W + 0.06, 4, [0, H - 0.02, -D / 2 - 0.03], wood);
    bx(b, [0.25, 0.3, 0.015], [0.12, H - 0.15, -D / 2 - 0.03], PAL.paintWhite); // towel
    const china = rng.pick([PAL.paintWhite, 0xd9e4ea, PAL.paintCream]);
    cyl(b, 0.11, 0.08, 8, [0, H, -0.02], china, { rt: 0.17, cap: 0x9fc4d6 });
    cyl(b, 0.06, 0.04, 6, [0.0, 0.215, 0], china);
    cyl(b, 0.07, 0.1, 6, [0, 0.255, 0], china, { rt: 0.05 });
    cyl(b, 0.05, 0.05, 6, [0, 0.355, 0], china, { rt: 0.07 });
    bx(b, [0.03, 0.08, 0.03], [0.08, 0.3, 0], china);
    bx(b, [0.1, 0.06, 0.06], [-0.22, H + 0.03, 0.05], PAL.paintCream, { skip: 'b' }); // soap
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (H + 0.15) / 2, -0.02], [W + 0.04, H + 0.15, D], 'prop');
    return { material: 'wood', breakable: true, interact: 'use' };
  },
});

const wallMirror = def({
  id: 'furn_mirror_wall',
  name: 'Wall mirror',
  category: CAT,
  defaults: { hang: 1.25 },
  build({ o, rng, m, b }) {
    const y = o.hang + 0.4;
    const fr = vary(rng, rng.pick([PAL.gold, PAL.woodDark, PAL.woodRed]), 0.04);
    b.push([0, y, -0.03], [Math.PI / 2, 0, 0]);
    b.prism(0.34, 0.03, 10, [0, 0, 0], mirrorCol, { capColor: mirrorCol });
    b.pop();
    b.push([0, y, -0.02], [Math.PI / 2, 0, 0]);
    ring(b, 0.36, 0, 10, 0.06, 0.05, fr);
    b.pop();
    b.push([-0.1, y + 0.05, -0.047], [0, 0, 0.6]);
    decal(b, 0.03, 0.25, [0, 0, 0], 0xe6f2f6);
    b.pop();
    bx(b, [0.16, 0.08, 0.03], [0, y + 0.42, -0.03], fr);
    m.collider([0, y + 0.03, -0.03], [0.78, 0.84, 0.06], 'prop');
    return { material: 'glass', breakable: true, interact: 'use', mount: 'wall', hang_height_m: o.hang, note: 'Seven years of bad luck on hit.' };
  },
});

/** Flat rug. pattern: 'stripes' | 'diamond' | 'border' | 'rag' (seed picks when 'auto'). */
const rug = def({
  id: 'furn_rug',
  name: 'Rug (generator)',
  category: CAT,
  budget: 'large',
  defaults: { width: 2, depth: 1.4, pattern: 'auto' as 'auto' | 'stripes' | 'diamond' | 'border' | 'rag' },
  variants: [
    { id: 'stripes', name: 'Stripes', options: { pattern: 'stripes' } },
    { id: 'diamond', name: 'Diamond', options: { pattern: 'diamond' } },
    { id: 'rag', name: 'Round rag rug', options: { pattern: 'rag' } },
    { id: 'runner', name: 'Hall runner', options: { width: 0.8, depth: 3, pattern: 'border' } },
  ],
  build({ o, rng, b }) {
    const W = o.width, D = o.depth;
    const pattern = o.pattern === 'auto' ? rng.pick(['stripes', 'diamond', 'border'] as const) : o.pattern;
    const pal = [PAL.paintRed, PAL.paintNavy, PAL.paintMustard, PAL.paintCream, PAL.paintTeal, PAL.velvet, PAL.paintSage];
    const c1 = vary(rng, rng.pick(pal), 0.05);
    let c2 = vary(rng, rng.pick(pal), 0.05);
    if (c2 === c1) c2 = PAL.paintCream;
    const c3 = rng.pick([PAL.paintCream, PAL.ink, PAL.paintMustard]);
    const y = 0.012;
    if (pattern === 'rag') {
      for (let i = 0; i < 5; i++) {
        b.prism((Math.min(W, D) / 2) * (1 - i * 0.18), 0.004, 10, [0, 0.002 + i * 0.002, 0], [c1, c2, c3, c1, c2][i]!);
      }
      return { material: 'cloth', breakable: false, footprint_m: [Math.min(W, D), Math.min(W, D)], walkable: true };
    }
    bx(b, [W, y, D], [0, y / 2, 0], c1);
    if (pattern === 'stripes') {
      const n = 7;
      for (let i = 0; i < n; i++) if (i % 2) decal(b, W - 0.1, D / n, [0, y + 0.001, -D / 2 + (i + 0.5) * (D / n)], i === 3 ? c3 : c2, 't');
    } else if (pattern === 'border') {
      for (const sz of [-1, 1]) decal(b, W - 0.1, 0.08, [0, y + 0.001, sz * (D / 2 - 0.12)], c2, 't');
      for (const sx of [-1, 1]) decal(b, 0.08, D - 0.16, [sx * (W / 2 - 0.12), y + 0.001, 0], c2, 't');
      const n = Math.max(1, Math.floor(D / 0.5));
      for (let i = 0; i < n; i++) {
        b.push([0, y + 0.002, -D / 2 + (i + 0.5) * (D / n)], [0, Math.PI / 4, 0]);
        decal(b, 0.2, 0.2, [0, 0, 0], c3, 't');
        b.pop();
      }
    } else {
      // stepped diamond medallion with corner triangles
      for (let i = 0; i < 3; i++) {
        b.push([0, y + 0.001 + i * 0.001, 0], [0, Math.PI / 4, 0]);
        const s = Math.min(W, D) * (0.62 - i * 0.18);
        decal(b, s, s * (D < W ? 1 : 1), [0, 0, 0], [c2, c3, c1][i]!, 't');
        b.pop();
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        b.push([sx * (W / 2 - 0.1), y + 0.001, sz * (D / 2 - 0.1)], [0, Math.PI / 4, 0]);
        decal(b, 0.14, 0.14, [0, 0, 0], c2, 't');
        b.pop();
      }
      for (const sz of [-1, 1]) decal(b, W - 0.08, 0.04, [0, y + 0.001, sz * (D / 2 - 0.03)], c3, 't');
    }
    // fringe on the short ends
    for (const sx of [-1, 1]) decal(b, 0.06, D - 0.04, [sx * (W / 2 + 0.03), 0.003, 0], PAL.paintCream, 't');
    return { material: 'cloth', breakable: false, footprint_m: [W + 0.12, D], walkable: true, pattern };
  },
});

/** Hotel front desk, with a bell and register; the key rack hangs on the wall behind (+Z). */
const hotelDesk = def({
  id: 'furn_hotel_desk',
  name: 'Hotel front desk with bell and key rack',
  category: CAT,
  budget: 'large',
  defaults: { rooms: 12 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    const W = 2.2, H = 1.1, D = 0.6;
    bx(b, [W, H, D], [0, H / 2, 0], wood, { fc: { f: shade(wood, -0.05) } });
    for (let i = 0; i < 3; i++) decal(b, W / 3 - 0.2, H - 0.35, [-W / 3 + i * (W / 3), H / 2, -D / 2 - 0.002], shade(wood, 0.1));
    bx(b, [W + 0.08, 0.05, D + 0.1], [0, H + 0.025, 0], shade(wood, -0.2));
    // bell, register, pen stand
    cyl(b, 0.05, 0.02, 6, [-0.5, H + 0.05, -0.1], PAL.woodDark);
    cyl(b, 0.045, 0.045, 6, [-0.5, H + 0.07, -0.1], PAL.brass, { rt: 0.015 });
    cyl(b, 0.008, 0.02, 4, [-0.5, H + 0.115, -0.1], PAL.brass);
    bx(b, [0.42, 0.04, 0.3], [0.2, H + 0.07, -0.05], PAL.leatherDark);
    bx(b, [0.4, 0.01, 0.28], [0.2, H + 0.095, -0.05], PAL.paintCream);
    decal(b, 0.006, 0.28, [0.2, H + 0.101, -0.05], PAL.ink, 't');
    // key rack on the back wall
    const n = Math.max(4, Math.min(24, o.rooms));
    const cols = Math.ceil(n / 3);
    const rw = cols * 0.14 + 0.1;
    const rz = D / 2 + 0.6;
    bx(b, [rw, 0.6, 0.03], [0, 1.6, rz + 0.015], woodOf(rng, [PAL.woodHoney, PAL.woodWarm]));
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      const x = -rw / 2 + 0.12 + c * 0.14, y = 1.8 - r * 0.18;
      decal(b, 0.06, 0.03, [x, y + 0.04, rz - 0.001], PAL.paintCream);
      bx(b, [0.012, 0.012, 0.04], [x, y, rz - 0.02], PAL.brass, { skip: 'k' });
      if (rng.chance(0.7)) {
        bx(b, [0.015, 0.08, 0.008], [x, y - 0.05, rz - 0.04], PAL.brass, { skip: 'k' });
        bx(b, [0.04, 0.05, 0.006], [x, y - 0.11, rz - 0.04], rng.pick([PAL.paintRed, PAL.woodRed]), { skip: 'k' });
      }
    }
    m.anchor('bell', [-0.5, H + 0.12, -0.1]);
    m.anchor('clerk', [0, 0, D / 2 + 0.3], [0, 0, 0]);
    m.anchor('stand', [0, 0, -D / 2 - 0.5], [0, Math.PI, 0]);
    m.collider([0, H / 2, 0], [W + 0.08, H + 0.05, D + 0.1], 'cover_low');
    m.collider([0, 1.6, rz + 0.015], [rw, 0.6, 0.03], 'prop');
    return { material: 'wood', breakable: false, interact: 'use', rooms: n, footprint_m: [W, D + 0.65], note: 'The key rack board sits 0.6 m behind the desk on +Z, flush against a wall.' };
  },
});

const pew = def({
  id: 'furn_pew',
  name: 'Church pew',
  category: CAT,
  defaults: { length: 2.4 },
  build({ o, rng, m, b }) {
    const L = o.length;
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodRed]);
    const end: [number, number][] = [[-0.25, 0], [0.25, 0], [0.25, 0.6], [0.15, 0.7], [-0.18, 0.98], [-0.25, 0.98]];
    for (const sx of [-1, 1]) {
      b.push([sx * (L / 2 - 0.03), 0, 0], [0, Math.PI / 2, 0]);
      extrude(b, end, 0.06, [0, 0, 0], shade(wood, -0.1));
      b.pop();
    }
    bx(b, [L - 0.12, 0.05, 0.42], [0, 0.43, -0.02], wood, { fc: { t: shade(wood, 0.06) } });
    bx(b, [L - 0.12, 0.08, 0.03], [0, 0.37, -0.22], shade(wood, -0.15));
    bx(b, [L - 0.12, 0.5, 0.04], [0, 0.72, 0.2], wood, { rot: [-0.12, 0, 0] });
    bx(b, [L - 0.06, 0.05, 0.08], [0, 0.98, 0.23], shade(wood, -0.15));
    // hymnal shelf on the back for the row behind
    bx(b, [L - 0.12, 0.12, 0.1], [0, 0.72, 0.3], shade(wood, -0.1), { skip: 't' });
    for (let x = -L / 2 + 0.3; x < L / 2 - 0.2; x += 0.6) bx(b, [0.14, 0.14, 0.04], [x, 0.76, 0.29], PAL.leatherDark, { skip: 'b' });
    const n = Math.max(1, Math.floor(L / 0.6));
    for (let i = 0; i < n; i++) m.anchor(`seat_${i + 1}`, [-((n - 1) * 0.6) / 2 + i * 0.6, 0.45, -0.02]);
    m.collider([0, 0.5, 0], [L, 1.0, 0.5], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'sit', seats: n };
  },
});

export const homeEntries: KitEntry<any>[] = [
  bedEntry('furn_bed_single', 'Single iron bed', 0.95, 'iron'),
  bedEntry('furn_bed_double', 'Double bed', 1.4, 'wood'),
  bunkBed, cot, crib, dresser, wardrobe, kitchenTable, diningTable,
  homeChair('furn_chair_kitchen', 'Painted kitchen chair', 'kitchen'),
  homeChair('furn_chair_dining', 'Upholstered dining chair', 'dining'),
  bench, rockingChair, potbelly, cookStove, fireplace, cupboard, bookcase, writingDesk, grandfatherClock, bathtub, washStand,
  wallMirror, rug, hotelDesk, pew,
];
