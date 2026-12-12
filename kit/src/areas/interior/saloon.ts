import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import {
  arcSlab, barrel, bottleLo, bx, decal, cyl, def, felt, feltDark, frame, legs, mirrorCol, part, poly, ring, skinTone, rod, simpleChair, turnedLeg, vary, woodOf,
} from './lib';

const CAT = 'furniture/saloon';

/** Bar counter, any length. Customers stand on the -Z side, the bartender on +Z. */
const barCounter = def({
  id: 'furn_bar_counter',
  name: 'Bar counter (generator)',
  category: CAT,
  budget: 'large',
  defaults: { length: 4, brassRail: true, tap: true },
  variants: [
    { id: 'short', name: 'Short, 2.4 m', options: { length: 2.4 } },
    { id: 'long', name: 'Long, 7 m', options: { length: 7 } },
    { id: 'plain', name: 'No rail, no tap', options: { brassRail: false, tap: false } },
  ],
  build({ o, rng, m, b }) {
    const L = Math.max(1.2, o.length);
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    const top = shade(wood, -0.25);
    bx(b, [L, 0.12, 0.5], [0, 0.06, 0.03], shade(wood, -0.35));
    bx(b, [L - 0.04, 0.92, 0.5], [0, 0.58, 0.03], wood);
    const n = Math.max(2, Math.round(L / 0.75));
    const pw = (L - 0.06) / n;
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + 0.03 + pw * (i + 0.5);
      bx(b, [pw - 0.12, 0.56, 0.02], [x, 0.6, -0.23], shade(wood, 0.1), { skip: 'k' });
    }
    bx(b, [L - 0.04, 0.06, 0.03], [0, 0.97, -0.235], shade(wood, -0.2), { skip: 'k' });
    bx(b, [L + 0.1, 0.06, 0.7], [0, 1.07, -0.02], top);
    // bartender's side: a well shelf with glasses
    bx(b, [L - 0.2, 0.03, 0.2], [0, 0.8, 0.38], shade(wood, -0.1));
    for (let x = -L / 2 + 0.3; x < L / 2 - 0.2; x += rng.range(0.25, 0.5)) cyl(b, 0.03, 0.09, 5, [x, 0.815, 0.38], PAL.glass);
    if (o.brassRail) {
      rod(b, 0.022, L - 0.3, 6, [0, 0.2, -0.38], PAL.brass);
      const k = Math.max(2, Math.ceil(L / 1.4));
      for (let i = 0; i < k; i++) {
        const x = -L / 2 + 0.25 + ((L - 0.5) * i) / (k - 1);
        bx(b, [0.03, 0.03, 0.16], [x, 0.2, -0.3], PAL.brass, { skip: 'k' });
      }
    }
    if (o.tap) {
      const tx = L / 2 - 0.5;
      bx(b, [0.16, 0.06, 0.1], [tx, 1.13, 0.1], PAL.brass);
      cyl(b, 0.025, 0.2, 6, [tx, 1.16, 0.1], PAL.brass);
      bx(b, [0.03, 0.03, 0.12], [tx, 1.33, 0.06], PAL.brass);
      bx(b, [0.025, 0.12, 0.025], [tx, 1.42, 0.1], PAL.ink);
    }
    for (let i = 0; i < Math.floor(L / 0.8); i++) {
      m.anchor(`stand_${i + 1}`, [-L / 2 + 0.4 + i * 0.8, 0, -0.6], [0, Math.PI, 0]);
    }
    m.anchor('bartender', [0, 0, 0.75]);
    m.collider([0, 0.55, 0], [L + 0.1, 1.1, 0.7], 'cover_low');
    return { material: 'wood', breakable: true, destructible_hits: 30, interact: 'drink', footprint_m: [L + 0.1, 0.7], height_m: 1.1, front: 'customers on -Z, bartender on +Z' };
  },
});

/** Back bar: cabinet, mirror, bottle shelves, crown. */
const backBar = def({
  id: 'furn_back_bar',
  name: 'Back bar with mirror and bottles',
  category: CAT,
  budget: 'large',
  defaults: { width: 3 },
  build({ o, rng, m, b }) {
    const W = o.width;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark]);
    const dk = shade(wood, -0.3);
    bx(b, [W, 0.95, 0.5], [0, 0.475, 0], wood);
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) {
      const x = sx * (W / 4 + (i - 0.5) * (W / 4 - 0.04));
      bx(b, [W / 4 - 0.12, 0.6, 0.02], [x, 0.48, -0.255], shade(wood, 0.1), { skip: 'k' });
      bx(b, [0.03, 0.08, 0.03], [x - sx * (W / 8 - 0.12), 0.5, -0.28], PAL.brass, { skip: 'k' });
    }
    bx(b, [W + 0.06, 0.05, 0.56], [0, 0.975, -0.01], dk);
    // upper case
    bx(b, [W, 1.35, 0.06], [0, 1.68, 0.22], dk, { skip: 'k' });
    bx(b, [W * 0.42, 0.95, 0.02], [0, 1.6, 0.18], mirrorCol, { skip: 'k' });
    frame(b, W * 0.42 + 0.12, 1.07, [0, 1.6, 0.16], PAL.brass, 0.06, 0.04);
    bx(b, [0.18, 0.24, 0.02], [0, 2.33, 0.17], PAL.gold, { skip: 'k' });
    for (const sx of [-1, 1]) {
      bx(b, [0.08, 1.35, 0.3], [sx * (W / 2 - 0.04), 1.68, 0.1], wood);
      bx(b, [0.08, 1.35, 0.3], [sx * (W * 0.21 + 0.1), 1.68, 0.1], wood);
      const x0 = sx > 0 ? W * 0.21 + 0.14 : -W / 2 + 0.08;
      const x1 = sx > 0 ? W / 2 - 0.08 : -(W * 0.21 + 0.14);
      for (const y of [1.35, 1.82]) {
        bx(b, [x1 - x0, 0.03, 0.26], [(x0 + x1) / 2, y, 0.1], shade(wood, 0.05));
        let x = x0 + 0.07;
        while (x < x1 - 0.06) {
          bottleLo(b, [x, y + 0.015, 0.1], rng.pick([0x8a5a2a, 0x3e5a35, 0x6b4a22, 0x5e3b25]), rng.pick([PAL.paintCream, PAL.chalk, PAL.signGold]));
          x += rng.range(0.1, 0.16);
        }
      }
    }
    // crown
    bx(b, [W + 0.16, 0.12, 0.36], [0, 2.41, 0.08], dk);
    bx(b, [W + 0.24, 0.05, 0.42], [0, 2.49, 0.08], wood);
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, 1.25, 0.03], [W + 0.2, 2.5, 0.55], 'cover_high');
    return { material: 'wood', breakable: true, destructible_hits: 12, interact: 'loot', footprint_m: [W, 0.55], mount: 'wall', note: 'Mirror and bottles shatter; spawn glass debris on hit.' };
  },
});

const barStool = def({
  id: 'furn_bar_stool',
  name: 'Bar stool',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng);
    const H = 0.75;
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
      bx(b, [0.04, H, 0.04], [sx * 0.14, H / 2, sz * 0.14], wood, { rot: [sz * 0.06, 0, -sx * 0.06] });
    }
    for (const y of [0.25, 0.55]) {
      bx(b, [0.3, 0.025, 0.025], [0, y, -0.135 + (0.75 - y) * 0.0], shade(wood, -0.2));
      bx(b, [0.025, 0.025, 0.3], [0.135, y, 0], shade(wood, -0.2));
    }
    rod(b, 0.012, 0.3, 4, [0, 0.25, -0.15], PAL.brass);
    cyl(b, 0.19, 0.05, 8, [0, H - 0.04, 0], shade(wood, -0.1));
    cyl(b, 0.18, 0.04, 8, [0, H + 0.01, 0], PAL.leather, { rt: 0.16 });
    m.anchor('seat', [0, H + 0.05, 0]);
    m.collider([0, H / 2 + 0.02, 0], [0.38, H + 0.05, 0.38], 'prop');
    return { material: 'wood', breakable: true, interact: 'sit', tall_seat: true, seat_height_m: 0.8, mass_kg: 6 };
  },
});

function tableMeta(w: number, d: number, h: number) {
  return {
    material: 'wood' as const,
    breakable: true,
    interact: 'use' as const,
    flippable: true,
    flip: { cover_size_m: [w, Math.max(w, d), 0.06], note: 'Rotate the whole root 90 deg about X (or Z) around a bottom edge; the top becomes a cover_low shield.' },
    footprint_m: [w, d],
    height_m: h,
  };
}

const roundTable = def({
  id: 'furn_table_round',
  name: 'Round saloon table',
  category: CAT,
  defaults: { radius: 0.48 },
  build({ o, rng, m, b }) {
    const r = o.radius;
    const wood = woodOf(rng);
    cyl(b, r, 0.05, 10, [0, 0.7, 0], wood, { cap: shade(wood, 0.06) });
    cyl(b, r * 0.9, 0.05, 10, [0, 0.66, 0], shade(wood, -0.2));
    cyl(b, 0.06, 0.62, 6, [0, 0.04, 0], shade(wood, -0.1));
    bx(b, [r * 1.3, 0.06, 0.09], [0, 0.03, 0], shade(wood, -0.25));
    bx(b, [0.09, 0.06, r * 1.3], [0, 0.03, 0], shade(wood, -0.25));
    if (rng.chance(0.5)) bx(b, [0.2, 0.004, 0.14], [rng.range(-0.15, 0.15), 0.752, rng.range(-0.15, 0.15)], PAL.paintCream, { rot: [0, rng.range(0, 3), 0] });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI;
      m.anchor(`seat_${i + 1}`, [Math.sin(a) * (r + 0.32), 0.45, Math.cos(a) * (r + 0.32)], [0, a, 0]);
    }
    m.collider([0, 0.375, 0], [r * 1.5, 0.75, r * 1.5], 'flippable');
    return { ...tableMeta(r * 2, r * 2, 0.75), seats: 4, seat_anchor_note: 'Seat anchors mark where chairs go; no chairs included.' };
  },
});

const squareTable = def({
  id: 'furn_table_square',
  name: 'Square saloon table',
  category: CAT,
  defaults: { size: 0.85 },
  build({ o, rng, m, b }) {
    const s = o.size;
    const wood = woodOf(rng);
    bx(b, [s, 0.05, s], [0, 0.725, 0], wood, { fc: { t: shade(wood, 0.06) } });
    for (const sx of [-1, 1]) {
      bx(b, [s - 0.1, 0.09, 0.025], [0, 0.655, sx * (s / 2 - 0.06)], shade(wood, -0.2));
      bx(b, [0.025, 0.09, s - 0.1], [sx * (s / 2 - 0.06), 0.655, 0], shade(wood, -0.2));
    }
    legs(b, s, s, 0.7, 0.055, shade(wood, -0.1), 0.04);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI;
      m.anchor(`seat_${i + 1}`, [Math.sin(a) * (s / 2 + 0.3), 0.45, Math.cos(a) * (s / 2 + 0.3)], [0, a, 0]);
    }
    m.collider([0, 0.375, 0], [s, 0.75, s], 'flippable');
    return { ...tableMeta(s, s, 0.75), seats: 4 };
  },
});

function chairEntry(id: string, name: string, style: 'spindle' | 'ladder' | 'captain') {
  return def({
    id,
    name,
    category: CAT,
    defaults: {},
    build({ rng, m, b }) {
      const wood = woodOf(rng);
      if (style === 'captain') {
        // low barrel-back captain's chair
        const sh = 0.45;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          bx(b, [0.045, sh, 0.045], [sx * 0.19, sh / 2, sz * 0.17], wood, { skip: 't', rot: [sz * 0.05, 0, -sx * 0.05] });
        }
        cyl(b, 0.25, 0.045, 8, [0, sh - 0.045, 0], wood, { cap: shade(wood, 0.08) });
        ring(b, 0.24, sh + 0.27, 5, 0.06, 0.05, shade(wood, -0.15), 0, 0, -Math.PI / 2, Math.PI / 2);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i / 6) * Math.PI;
          bx(b, [0.022, 0.25, 0.022], [Math.sin(a) * 0.22, sh + 0.13, Math.cos(a) * 0.22], shade(wood, 0.1), { skip: 'tb' });
        }
        bx(b, [0.34, 0.03, 0.03], [0, 0.15, -0.17], shade(wood, -0.2));
      } else {
        simpleChair(b, wood, style === 'spindle' ? null : PAL.rope, style === 'spindle' ? 'spindle' : 'ladder');
      }
      m.anchor('seat', [0, 0.47, -0.02]);
      m.collider([0, 0.375, 0], [0.44, 0.75, 0.42], 'prop');
      return { material: 'wood', breakable: true, interact: 'sit', mass_kg: 5, seat_height_m: 0.45 };
    },
  });
}

/** Upright piano with bench. */
const uprightPiano = def({
  id: 'furn_piano_upright',
  name: 'Upright piano with bench',
  category: CAT,
  budget: 'large',
  defaults: { lidOpen: 0, coverOpen: 1 },
  variants: [
    { id: 'closed', name: 'Key cover down', options: { coverOpen: 0 } },
    { id: 'lid_up', name: 'Lid up', options: { lidOpen: 1 } },
  ],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodDark, PAL.woodRed, PAL.ink]);
    const W = 1.5;
    bx(b, [W, 1.28, 0.42], [0, 0.64, 0.1], wood);
    bx(b, [W * 0.84, 0.5, 0.02], [0, 1.0, -0.12], shade(wood, 0.12), { skip: 'k' });
    for (const x of [-0.42, 0, 0.42]) bx(b, [0.34, 0.34, 0.012], [x, 1.0, -0.135], shade(wood, -0.1), { skip: 'k' });
    for (const sx of [-1, 1]) {
      bx(b, [0.08, 0.14, 0.34], [sx * (W / 2 - 0.04), 0.79, -0.27], wood);
      turnedLeg(b, sx * (W / 2 - 0.06), -0.38, 0.65, 0.07, wood);
      bx(b, [0.03, 0.06, 0.08], [sx * 0.62, 1.1, -0.17], PAL.brass, { skip: 'k' }); // candle sconce
      cyl(b, 0.015, 0.08, 4, [sx * 0.62, 1.13, -0.2], PAL.chalk);
    }
    bx(b, [W - 0.16, 0.1, 0.34], [0, 0.67, -0.27], shade(wood, -0.15));
    // keys
    bx(b, [W - 0.2, 0.03, 0.15], [0, 0.735, -0.35], PAL.paintWhite);
    for (let i = 0; i < 36; i++) {
      if ([1, 4].includes(i % 7)) continue;
      const x = -W / 2 + 0.16 + i * 0.033;
      if (x > W / 2 - 0.16) break;
      bx(b, [0.016, 0.018, 0.08], [x, 0.759, -0.32], PAL.ink, { skip: 'bklr' });
    }
    bx(b, [0.5, 0.2, 0.01], [0, 0.94, -0.14], PAL.paintCream, { rot: [-0.25, 0, 0], skip: 'k' }); // sheet music
    if (rng.chance(0.6)) bx(b, [0.07, 0.1, 0.07], [0.5, 1.33, 0.05], PAL.glass);
    // bench
    bx(b, [0.8, 0.06, 0.34], [0, 0.47, -0.78], wood);
    for (const sx of [-1, 1]) bx(b, [0.06, 0.44, 0.28], [sx * 0.34, 0.22, -0.78], shade(wood, -0.1), { skip: 't' });
    part(m, 'lid', [0, 1.28, 0.31], (p) => p.box([W, 0.03, 0.42], [0, 0.015, -0.21], shade(wood, 0.05))).rotation.x = o.lidOpen * 1.2;
    const cover = part(m, 'key_cover', [0, 0.755, -0.12], (p) => p.box([W - 0.2, 0.02, 0.17], [0, 0.01, -0.085], wood));
    cover.rotation.x = o.coverOpen * 1.5;
    m.anchor('seat', [0, 0.5, -0.78], [0, Math.PI, 0]);
    m.anchor('stand', [0, 0, -0.75]);
    m.collider([0, 0.65, 0.03], [W, 1.3, 0.56], 'cover_low');
    m.collider([0, 0.25, -0.78], [0.8, 0.5, 0.34], 'prop');
    return { material: 'wood', breakable: true, destructible_hits: 20, interact: 'play', footprint_m: [W, 1.0], parts_note: 'lid and key_cover rotate +X (about their back hinges) to open' };
  },
});

/** Poker table: octagon with felt, padded rail, chip tray at the dealer. */
const pokerTable = def({
  id: 'furn_table_poker',
  name: 'Poker table (6 + dealer)',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    const R = 0.68;
    cyl(b, R, 0.08, 8, [0, 0.67, 0], wood, { phase: Math.PI / 8 });
    cyl(b, R - 0.1, 0.012, 8, [0, 0.75, 0], vary(rng, felt, 0.05), { phase: Math.PI / 8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rr = (R - 0.04) * Math.cos(Math.PI / 8);
      bx(b, [2 * (R - 0.04) * Math.sin(Math.PI / 8) + 0.05, 0.05, 0.1], [Math.sin(a) * rr, 0.775, Math.cos(a) * rr], PAL.leatherDark, { rot: [0, a, 0], skip: 'b' });
    }
    cyl(b, 0.12, 0.6, 8, [0, 0.07, 0], shade(wood, -0.15), { phase: Math.PI / 8 });
    cyl(b, 0.36, 0.07, 8, [0, 0, 0], shade(wood, -0.25), { rt: 0.2, phase: Math.PI / 8 });
    bx(b, [0.34, 0.02, 0.1], [0, 0.765, -0.45], shade(wood, -0.2)); // chip tray
    for (let i = 0; i < 5; i++) decal(b, 0.04, 0.07, [-0.12 + i * 0.06, 0.776, -0.45], [PAL.signRed, PAL.paintBlue, PAL.paintWhite, PAL.paintGreen, PAL.ink][i]!, 't');
    bx(b, [0.07, 0.04, 0.07], [0.05, 0.782, 0.05], PAL.signRed, { skip: 'b' }); // the pot
    bx(b, [0.05, 0.03, 0.05], [-0.06, 0.777, 0.02], PAL.paintBlue, { skip: 'b', rot: [0, 0.5, 0] });
    m.anchor('dealer', [0, 0.45, -(R + 0.3)], [0, Math.PI, 0]);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + ((i + 1) / 7) * Math.PI * 2;
      m.anchor(`seat_${i + 1}`, [Math.sin(a) * (R + 0.32), 0.45, Math.cos(a) * (R + 0.32)], [0, a, 0]);
    }
    m.anchor('pot', [0, 0.77, 0]);
    m.collider([0, 0.39, 0], [R * 1.85, 0.78, R * 1.85], 'flippable');
    return { ...tableMeta(R * 2, R * 2, 0.8), material: 'wood', interact: 'play', game: 'poker', seats: 6 };
  },
});

/** Faro table: spade layout of thirteen cards, dealing box and case-keeper. Dealer sits at +Z. */
const faroTable = def({
  id: 'furn_table_faro',
  name: 'Faro table with layout and dealing box',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm]);
    const W = 1.3, D = 0.85;
    bx(b, [W, 0.06, D], [0, 0.72, 0], wood);
    bx(b, [W - 0.1, 0.01, D - 0.1], [0, 0.755, 0], vary(rng, feltDark, 0.05), { skip: 'b' });
    legs(b, W, D, 0.69, 0.06, shade(wood, -0.15));
    // layout: two rows of six plus the seven at the end
    const card = (x: number, z: number, i: number) => {
      decal(b, 0.075, 0.11, [x, 0.762, z], PAL.paintWhite, 't');
      decal(b, 0.025, 0.03, [x, 0.764, z + 0.01], i % 3 === 0 ? PAL.signRed : PAL.ink, 't');
    };
    let i = 0;
    for (const z of [-0.18, 0.04]) for (let k = 0; k < 6; k++) card(-0.36 + k * 0.1, z, i++);
    card(0.3, -0.07, i);
    // dealing box and case-keeper (abacus) at the dealer side
    bx(b, [0.08, 0.05, 0.12], [0, 0.785, 0.3], PAL.nickel);
    bx(b, [0.06, 0.004, 0.09], [0, 0.812, 0.3], PAL.paintWhite);
    bx(b, [0.3, 0.03, 0.12], [0.4, 0.775, 0.3], PAL.woodDark);
    for (let k = 0; k < 4; k++) decal(b, 0.26, 0.006, [0.4, 0.792, 0.26 + k * 0.025], PAL.brass, 't');
    for (let k = 0; k < 5; k++) bx(b, [0.016, 0.016, 0.016], [0.3 + rng.range(0, 0.2), 0.798, 0.26 + rng.int(0, 3) * 0.025], PAL.paintWhite, { skip: 'b' });
    m.anchor('dealer', [0, 0.45, D / 2 + 0.3]);
    for (let k = 0; k < 4; k++) m.anchor(`seat_${k + 1}`, [-0.45 + k * 0.3, 0.45, -D / 2 - 0.3], [0, Math.PI, 0]);
    m.collider([0, 0.375, 0], [W, 0.75, D], 'flippable');
    return { ...tableMeta(W, D, 0.76), interact: 'play', game: 'faro', seats: 4 };
  },
});

/** Half-moon blackjack table. Dealer stands at the straight edge (+Z). */
const blackjackTable = def({
  id: 'furn_table_blackjack',
  name: 'Blackjack table',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark]);
    const R = 0.95;
    arcSlab(b, R, 0.08, [0, 0.67, 0.25], Math.PI / 2, Math.PI * 1.5, 10, wood);
    arcSlab(b, R - 0.1, 0.012, [0, 0.75, 0.25], Math.PI / 2, Math.PI * 1.5, 10, vary(rng, felt, 0.05));
    ring(b, R - 0.04, 0.775, 10, 0.1, 0.05, PAL.leatherDark, 0, 0.25, Math.PI / 2, Math.PI * 1.5);
    bx(b, [1.9, 0.04, 0.06], [0, 0.77, 0.22], shade(wood, -0.2));
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + ((i + 1) / 6) * Math.PI;
      bx(b, [0.1, 0.004, 0.1], [Math.sin(a) * 0.62, 0.765, 0.25 + Math.cos(a) * 0.62], PAL.paintCream, { rot: [0, a, 0], skip: 'b' });
      m.anchor(`seat_${i + 1}`, [Math.sin(a) * (R + 0.3), 0.45, 0.25 + Math.cos(a) * (R + 0.3)], [0, a, 0]);
    }
    b.push([0, 0.763, -0.05], [Math.PI / 2, 0, 0]);
    drawText(b, 'PAYS 3 TO 2', { height: 0.035, center: [0, 0, 0], color: PAL.signGold, maxWidth: 0.5 });
    b.pop();
    bx(b, [0.4, 0.03, 0.1], [0, 0.77, 0.15], shade(wood, -0.25)); // chip rack
    bx(b, [0.12, 0.06, 0.15], [0.35, 0.79, 0.12], PAL.woodDark); // shoe
    for (const x of [-0.6, 0.6]) bx(b, [0.08, 0.66, 0.08], [x, 0.33, 0.1], shade(wood, -0.15), { skip: 't' });
    bx(b, [0.08, 0.66, 0.08], [0, 0.33, -0.45], shade(wood, -0.15), { skip: 't' });
    m.anchor('dealer', [0, 0, 0.65]);
    m.collider([0, 0.39, -0.2], [1.9, 0.78, 0.9], 'flippable');
    return { ...tableMeta(1.9, 1.0, 0.8), interact: 'play', game: 'blackjack', seats: 5, dealer_stands: true };
  },
});

/** Wheel of fortune on a floor stand. The wheel spins about local Z. */
const wheelOfFortune = def({
  id: 'furn_wheel_of_fortune',
  name: 'Wheel of fortune',
  category: CAT,
  budget: 'large',
  defaults: { segments: 12 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark]);
    const R = 0.6, hub = 1.4;
    bx(b, [0.7, 0.08, 0.5], [0, 0.04, 0.05], shade(wood, -0.2));
    bx(b, [0.12, hub, 0.12], [0, hub / 2, 0.12], wood);
    bx(b, [0.02, 0.16, 0.05], [0, hub + R + 0.05, -0.07], PAL.leather, { rot: [0, 0, 0] }); // clapper
    bx(b, [0.05, 0.08, 0.2], [0, hub + R + 0.12, 0.02], wood);
    const n = o.segments;
    const cols = [PAL.signRed, PAL.paintCream, PAL.paintBlue, PAL.paintMustard];
    part(m, 'wheel', [0, hub, 0], (p) => {
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
        const P = (a: number, r: number, z: number): [number, number, number] => [Math.sin(a) * r, Math.cos(a) * r, z];
        poly(p, [P(0, 0, -0.03), P(a0, R, -0.03), P(a1, R, -0.03)], cols[i % cols.length]!, [0, 0, -1]);
        p.quad(P(a0, R, -0.03), P(a1, R, -0.03), P(a1, R, 0.02), P(a0, R, 0.02), PAL.gold);
        poly(p, [P(0, 0, 0.02), P(a0, R, 0.02), P(a1, R, 0.02)], wood, [0, 0, 1]);
        p.box([0.018, 0.018, 0.05], [Math.sin(a0) * R * 0.97, Math.cos(a0) * R * 0.97, -0.05], PAL.brass);
      }
      p.prism(0.08, 0.05, 6, [0, 0, -0.05], PAL.gold, { rot: [Math.PI / 2, 0, 0] });
    });
    m.anchor('stand', [0, 0, -0.7], [0, Math.PI, 0]);
    m.collider([0, 0.04, 0.05], [0.7, 0.08, 0.5], 'prop');
    m.collider([0, hub, 0.05], [1.25, 1.3, 0.2], 'prop');
    return { material: 'wood', breakable: true, interact: 'play', game: 'wheel', segments: n, spin_axis: 'local Z of part "wheel"' };
  },
});

const dominoesTable = def({
  id: 'furn_table_dominoes',
  name: 'Dominoes table',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng);
    const s = 0.8;
    bx(b, [s, 0.05, s], [0, 0.725, 0], wood, { fc: { t: shade(wood, 0.05) } });
    bx(b, [s - 0.12, 0.005, s - 0.12], [0, 0.752, 0], vary(rng, felt, 0.05), { skip: 'b' });
    legs(b, s, s, 0.7, 0.05, shade(wood, -0.15));
    // a snake of played tiles
    let x = -0.22, z = -0.05, dir = 0;
    for (let i = 0; i < 9; i++) {
      const along = dir === 0;
      bx(b, along ? [0.09, 0.012, 0.045] : [0.045, 0.012, 0.09], [x, 0.761, z], PAL.paintWhite, { skip: 'b' });
      decal(b, along ? 0.004 : 0.035, along ? 0.035 : 0.004, [x, 0.768, z], PAL.ink, 't');
      if (i === 4) dir = 1;
      if (along) x += 0.092; else z += 0.092;
    }
    for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) bx(b, [0.045, 0.09, 0.015], [-0.05 + k * 0.05, 0.8, sz * 0.32], PAL.paintWhite, { rot: [sz * 0.2, 0, 0], skip: 'b' });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI;
      m.anchor(`seat_${i + 1}`, [Math.sin(a) * (s / 2 + 0.3), 0.45, Math.cos(a) * (s / 2 + 0.3)], [0, a, 0]);
    }
    m.collider([0, 0.375, 0], [s, 0.75, s], 'flippable');
    return { ...tableMeta(s, s, 0.77), interact: 'play', game: 'dominoes', seats: 4 };
  },
});

/** Small stage with footlights and a curtain on two sliding halves. */
const stage = def({
  id: 'furn_stage_small',
  name: 'Small stage with curtain',
  category: CAT,
  budget: 'large',
  defaults: { width: 4, depth: 2.4, curtainOpen: 0.8 },
  variants: [{ id: 'closed', name: 'Curtain closed', options: { curtainOpen: 0 } }],
  build({ o, rng, m, b }) {
    const W = o.width, D = o.depth, H = 0.6;
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodHoney]);
    const velvet = vary(rng, rng.pick([PAL.velvet, PAL.paintNavy, PAL.paintGreen]), 0.05);
    bx(b, [W, H, D], [0, H / 2, 0], wood, { fc: { f: shade(wood, -0.25) } });
    for (let i = 0; i < 8; i++) bx(b, [W / 8 - 0.03, 0.4, 0.015], [-W / 2 + (i + 0.5) * (W / 8), 0.3, -D / 2 - 0.007], shade(wood, -0.15), { skip: 'k' });
    // steps on the left
    for (let s = 0; s < 2; s++) bx(b, [0.5, (s + 1) * 0.2, 0.3], [-W / 2 - 0.25, ((s + 1) * 0.2) / 2, -D / 2 + 0.3 + (1 - s) * 0.3], shade(wood, -0.1));
    // footlights
    for (let i = 0; i < 6; i++) {
      const x = -W / 2 + 0.4 + (i * (W - 0.8)) / 5;
      bx(b, [0.16, 0.08, 0.1], [x, H + 0.04, -D / 2 + 0.1], PAL.brass, { fc: { f: PAL.lampGlow } });
    }
    m.anchor('light', [0, H + 0.1, -D / 2 + 0.1]);
    // proscenium
    const top = 3;
    for (const sx of [-1, 1]) bx(b, [0.16, top - H, 0.16], [sx * (W / 2 - 0.08), (top + H) / 2, -D / 2 + 0.3], shade(wood, -0.2));
    bx(b, [W, 0.4, 0.16], [0, top - 0.2, -D / 2 + 0.3], shade(wood, -0.2));
    bx(b, [W - 0.3, 0.3, 0.06], [0, top - 0.55, -D / 2 + 0.36], velvet); // valance
    for (let i = 0; i < 6; i++) bx(b, [0.08, 0.08, 0.02], [-W / 2 + 0.5 + (i * (W - 1)) / 5, top - 0.7, -D / 2 + 0.33], PAL.gold, { rot: [0, 0, Math.PI / 4] });
    drawText(b, 'TONIGHT', { height: 0.14, center: [0, top - 0.2, -D / 2 + 0.215], color: PAL.signGold, maxWidth: W * 0.5 });
    bx(b, [W - 0.3, top - H - 0.05, 0.05], [0, (top + H) / 2, D / 2 - 0.05], shade(velvet, -0.3)); // backdrop
    const halfW = (W - 0.32) / 2;
    for (const sx of [-1, 1]) {
      const name = sx < 0 ? 'curtain_l' : 'curtain_r';
      const open = o.curtainOpen * (halfW - 0.35);
      const c = part(m, name, [sx * (W / 2 - 0.16), H, -D / 2 + 0.45], (p) => {
        const folds = 5;
        for (let f = 0; f < folds; f++) {
          const fw = halfW / folds;
          p.box([fw, top - H - 0.55, 0.06], [-sx * (fw * (f + 0.5)), (top - H - 0.55) / 2, f % 2 ? 0.03 : 0], f % 2 ? shade(velvet, -0.12) : velvet);
        }
      });
      c.scale.x = 1 - (open / halfW);
    }
    m.anchor('stand', [0, H, 0]);
    m.collider([0, H / 2, 0], [W, H, D], 'floor');
    m.collider([-W / 2 - 0.25, 0.2, -D / 2 + 0.45], [0.5, 0.4, 0.6], 'stairs');
    m.collider([0, (top + H) / 2, D / 2 - 0.05], [W, top - H, 0.08], 'wall', undefined, 'cloth');
    return {
      material: 'wood', breakable: false, interact: 'use', footprint_m: [W + 0.5, D], stage_height_m: H,
      parts_note: 'curtain_l / curtain_r gather toward the posts by scaling X (1 closed, ~0.3 open), pivot at the post.',
    };
  },
});

/** Wagon-wheel chandelier hanging from a ceiling at `ceiling` metres. Origin on the floor below. */
const chandelier = def({
  id: 'furn_chandelier',
  name: 'Wagon-wheel chandelier',
  category: CAT,
  budget: 'large',
  defaults: { ceiling: 3.2, drop: 0.9 },
  build({ o, rng, m, b }) {
    const y = o.ceiling - o.drop;
    const wood = woodOf(rng, [PAL.woodDark, PAL.woodWarm]);
    const R = 0.55;
    ring(b, R, y, 8, 0.06, 0.07, wood);
    for (let i = 0; i < 4; i++) bx(b, [R * 2 - 0.05, 0.035, 0.035], [0, y, 0], shade(wood, 0.1), { rot: [0, (i * Math.PI) / 4, 0] });
    cyl(b, 0.07, 0.1, 6, [0, y - 0.05, 0], shade(wood, -0.2));
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      const x = Math.sin(a) * R, z = Math.cos(a) * R;
      bx(b, [0.06, 0.03, 0.06], [x, y + 0.05, z], PAL.brass, { skip: 'b' });
      bx(b, [0.03, 0.1, 0.03], [x, y + 0.115, z], PAL.chalk, { skip: 'b' });
      bx(b, [0.025, 0.045, 0.025], [x, y + 0.19, z], PAL.lampGlow, { rot: [0, 0.6, 0] });
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const x0 = Math.sin(a) * R * 0.9, z0 = Math.cos(a) * R * 0.9;
      const len = Math.hypot(R * 0.9, o.drop - 0.1);
      const tilt = Math.atan2(R * 0.9, o.drop - 0.1);
      b.push([x0 / 2, y + (o.drop - 0.1) / 2, z0 / 2], [0, a, 0]);
      b.box([0.012, len, 0.012], [0, 0, 0], PAL.ironDark, { rot: [-tilt, 0, 0] });
      b.pop();
    }
    cyl(b, 0.012, 0.1, 4, [0, o.ceiling - 0.1, 0], PAL.ironDark);
    cyl(b, 0.1, 0.03, 6, [0, o.ceiling - 0.03, 0], PAL.iron);
    m.anchor('light', [0, y + 0.15, 0]);
    m.anchor('ceiling', [0, o.ceiling, 0]);
    m.collider([0, y + 0.08, 0], [R * 2.1, 0.3, R * 2.1], 'prop');
    return {
      material: 'wood', breakable: true, mount: 'ceiling', ceiling_height_m: o.ceiling,
      note: 'Shoot the chain anchor to drop it. Origin is on the floor under the hook; set `ceiling` to the room height.',
    };
  },
});

const spittoon = def({
  id: 'furn_spittoon',
  name: 'Spittoon',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const c = vary(rng, PAL.brass, 0.06);
    cyl(b, 0.15, 0.03, 8, [0, 0, 0], shade(c, -0.2), { rt: 0.16 });
    cyl(b, 0.16, 0.09, 8, [0, 0.03, 0], c, { rt: 0.13 });
    cyl(b, 0.13, 0.04, 8, [0, 0.12, 0], shade(c, 0.1), { rt: 0.06 });
    cyl(b, 0.05, 0.03, 8, [0, 0.16, 0], c);
    cyl(b, 0.06, 0.03, 8, [0, 0.19, 0], shade(c, 0.15), { rt: 0.13 });
    cyl(b, 0.05, 0.004, 8, [0, 0.219, 0], PAL.ink);
    m.anchor('top', [0, 0.22, 0]);
    m.collider([0, 0.11, 0], [0.3, 0.22, 0.3], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', mass_kg: 3, note: 'Ring on hit. Kickable.' };
  },
});

/** Batwing doors as a standalone pair: two hinged leaves between two posts. */
const saloonDoors = def({
  id: 'furn_saloon_doors',
  name: 'Swinging saloon doors (pair)',
  category: CAT,
  defaults: { opening: 1.1, swing: 0 },
  variants: [{ id: 'swinging', name: 'Mid-swing', options: { swing: 0.7 } }],
  build({ o, rng, m, b }) {
    const W = o.opening;
    const wood = vary(rng, rng.pick([PAL.paintCream, PAL.paintSage, PAL.woodHoney, PAL.paintRed]), 0.04);
    const trim = shade(wood, -0.3);
    for (const sx of [-1, 1]) bx(b, [0.1, 2.2, 0.12], [sx * (W / 2 + 0.05), 1.1, 0], PAL.woodDark);
    const lw = W / 2 - 0.01;
    for (const sx of [-1, 1]) {
      const leaf = part(m, sx < 0 ? 'door_l' : 'door_r', [sx * (W / 2), 0, 0], (p) => {
        const x = (v: number) => -sx * v; // measured inward from the hinge
        p.box([0.05, 1.05, 0.035], [x(0.025), 0.5 + 0.525, 0], trim);
        p.box([0.05, 0.85, 0.035], [x(lw - 0.025), 0.5 + 0.425, 0], trim);
        p.box([lw, 0.08, 0.035], [x(lw / 2), 0.54, 0], trim);
        for (let i = 0; i < 3; i++) p.box([lw - 0.08, 0.14, 0.02], [x(lw / 2), 0.68 + i * 0.17, 0], wood);
        // scalloped top: stepped toward the gap
        for (let i = 0; i < 4; i++) {
          const w = (lw - 0.05) / 4;
          p.box([w, 0.1 - i * 0.03, 0.03], [x(0.05 + w * (i + 0.5)), 1.22 - i * 0.015, 0], i % 2 ? wood : trim);
        }
        p.box([0.04, 0.1, 0.05], [x(0.01), 0.75, 0], PAL.brass);
      });
      leaf.rotation.y = sx * o.swing;
    }
    m.anchor('door', [0, 0, 0]);
    for (const sx of [-1, 1]) m.collider([sx * (W / 2 + 0.05), 1.1, 0], [0.1, 2.2, 0.12], 'wall');
    m.collider([0, 0.9, 0], [W, 0.8, 0.04], 'door');
    return {
      material: 'wood', breakable: true, interact: 'open', footprint_m: [W + 0.2, 0.12],
      parts_note: 'door_l / door_r hinge about Y at the posts and swing both ways (+/- 1.4 rad). Push-through: no latch.',
    };
  },
});

const coatRack = def({
  id: 'furn_coat_rack',
  name: 'Coat rack with dusters',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng);
    const W = 1.2;
    for (const sx of [-1, 1]) {
      bx(b, [0.06, 1.7, 0.06], [sx * W / 2, 0.85, 0], wood);
      bx(b, [0.08, 0.05, 0.45], [sx * W / 2, 0.025, 0], shade(wood, -0.2));
    }
    bx(b, [W + 0.06, 0.06, 0.06], [0, 1.7, 0], wood);
    for (let i = 0; i < 4; i++) bx(b, [0.025, 0.025, 0.1], [-0.45 + i * 0.3, 1.64, -0.05], PAL.iron);
    const coats = [PAL.canvas, PAL.leather, PAL.cloth, PAL.paintNavy];
    for (let i = 0; i < 4; i++) {
      if (!rng.chance(0.7) && i > 0) continue;
      const c = vary(rng, rng.pick(coats), 0.06);
      const x = -0.45 + i * 0.3;
      bx(b, [0.18, 0.1, 0.14], [x, 1.55, -0.04], shade(c, -0.08));
      bx(b, [0.3, 0.9, 0.12], [x, 1.05, -0.04], c);
      bx(b, [0.04, 0.85, 0.005], [x, 1.05, -0.103], shade(c, -0.25), { skip: 'k' });
    }
    m.collider([0, 0.85, 0], [W + 0.1, 1.73, 0.45], 'prop');
    return { material: 'wood', breakable: true, interact: 'use' };
  },
});

const hatStand = def({
  id: 'furn_hat_stand',
  name: 'Hat stand',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodDark, PAL.woodWarm]);
    cyl(b, 0.035, 1.8, 6, [0, 0, 0], wood);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.push([Math.sin(a) * 0.17, 0.1, Math.cos(a) * 0.17], [0, a, 0]);
      b.box([0.06, 0.05, 0.42], [0, -0.04, 0.02], shade(wood, -0.15), { rot: [-0.3, 0, 0] });
      b.pop();
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      b.push([Math.sin(a) * 0.07, 1.58, Math.cos(a) * 0.07], [0, a, 0]);
      b.box([0.025, 0.025, 0.14], [0, 0, 0], PAL.brass, { rot: [-0.7, 0, 0] });
      b.pop();
    }
    cyl(b, 0.05, 0.05, 6, [0, 1.8, 0], shade(wood, -0.2));
    // a stetson on top, a bowler on a hook
    const hat = vary(rng, rng.pick([PAL.leather, PAL.cloth, PAL.woodGrey]), 0.05);
    cyl(b, 0.2, 0.025, 8, [0, 1.83, 0], hat);
    cyl(b, 0.1, 0.12, 6, [0, 1.85, 0], hat, { rt: 0.085 });
    bx(b, [0.2, 0.025, 0.12], [0, 1.88, 0], shade(hat, -0.3), { skip: 'b' });
    if (rng.chance(0.7)) {
      cyl(b, 0.13, 0.02, 8, [0.15, 1.6, 0.05], PAL.ink);
      cyl(b, 0.08, 0.08, 6, [0.15, 1.62, 0.05], PAL.ink, { rt: 0.07 });
    }
    m.collider([0, 0.95, 0], [0.5, 1.9, 0.5], 'prop');
    return { material: 'wood', breakable: true, interact: 'use', mass_kg: 7 };
  },
});

const kegStand = def({
  id: 'furn_keg_stand',
  name: 'Beer keg on a stand',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng);
    const staves = vary(rng, PAL.woodHoney, 0.05);
    for (const sz of [-1, 1]) {
      bx(b, [0.6, 0.06, 0.08], [0, 0.6, sz * 0.22], wood);
      for (const sx of [-1, 1]) bx(b, [0.07, 0.6, 0.07], [sx * 0.25, 0.3, sz * 0.22], shade(wood, -0.15), { skip: 't' });
    }
    b.push([0, 0.86, 0], [Math.PI / 2, 0, 0]);
    barrel(b, 0.26, 0.6, [0, -0.3, 0], staves, 8);
    b.pop();
    for (const sx of [-1, 1]) bx(b, [0.1, 0.06, 0.32], [sx * 0.24, 0.65, 0], shade(wood, -0.1));
    bx(b, [0.05, 0.05, 0.08], [0, 0.72, -0.33], PAL.brass);
    bx(b, [0.03, 0.06, 0.03], [0, 0.68, -0.36], PAL.brass);
    bx(b, [0.02, 0.1, 0.02], [0, 0.79, -0.33], PAL.ink);
    drawText(b, 'XXX', { height: 0.08, center: [0, 0.9, -0.301], color: PAL.ink });
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.anchor('tap', [0, 0.66, -0.36]);
    m.collider([0, 0.56, 0], [0.62, 1.12, 0.62], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'drink', note: 'Leaks beer when shot (tap anchor marks the spout).' };
  },
});

/** A reclining cowboy, fully dressed, hat over his face, boots on. Wall art. */
const painting = def({
  id: 'furn_painting_reclining_cowboy',
  name: 'Painting: Cowboy at Rest',
  category: CAT,
  defaults: { hang: 1.6 },
  build({ o, rng, m, b }) {
    const W = 1.3, H = 0.85, y = o.hang;
    const z = -0.03;
    frame(b, W, H, [0, y, z], vary(rng, PAL.gold, 0.05), 0.08, 0.06);
    bx(b, [W - 0.1, H - 0.1, 0.02], [0, y, -0.015], PAL.adobe, { skip: 'k' }); // sand
    bx(b, [W - 0.12, 0.3, 0.004], [0, y + 0.19, -0.027], 0xa9c6d8, { skip: 'k' }); // sky
    bx(b, [W - 0.12, 0.08, 0.004], [0, y + 0.02, -0.027], 0xe9a86a, { skip: 'k' }); // sunset
    bx(b, [W - 0.12, 0.06, 0.004], [0, y - 0.03, -0.029], shade(PAL.paintPlum, 0.25), { skip: 'k' }); // far mesas
    bx(b, [0.34, 0.14, 0.004], [-0.3, y + 0.05, -0.029], shade(PAL.paintPlum, 0.15), { skip: 'k' });
    bx(b, [0.2, 0.1, 0.004], [0.15, y + 0.03, -0.029], shade(PAL.paintPlum, 0.15), { skip: 'k' });
    b.push([0.38, y + 0.24, -0.03], [Math.PI / 2, 0, 0]);
    b.prism(0.06, 0.004, 8, [0, 0, 0], 0xf6d77a);
    b.pop();
    const zc = -0.03;
    const zz = zc - 0.004;
    const fl = (w: number, h: number, x: number, yy: number, col: number, lift: number, r = 0) =>
      bx(b, [w, h, 0.01], [x, y + yy, zz - lift], col, { skip: 'k', rot: r ? [0, 0, r] : undefined });
    fl(0.34, 0.16, -0.38, -0.2, PAL.stoneGrey, 0, 0.1); // a rock to lean on
    fl(0.22, 0.1, -0.33, -0.1, PAL.leather, 0.002, 0.15); // saddle for a pillow
    fl(0.12, 0.1, -0.33, -0.03, skinTone, 0.004); // head
    fl(0.26, 0.04, -0.33, -0.01, PAL.leatherDark, 0.006, -0.1); // hat brim over his face
    fl(0.13, 0.07, -0.33, 0.03, PAL.leatherDark, 0.006, -0.1); // hat crown
    fl(0.3, 0.13, -0.12, -0.1, PAL.paintRed, 0.003, -0.08); // shirt, sleeves down
    fl(0.16, 0.13, -0.12, -0.1, PAL.woodDark, 0.005, -0.08); // waistcoat
    fl(0.06, 0.06, -0.16, -0.04, PAL.paintRed, 0.006, 0.9); // arm behind head
    fl(0.4, 0.08, 0.2, -0.15, PAL.paintNavy, 0.003, 0.05); // trousers
    fl(0.12, 0.13, 0.43, -0.09, PAL.leatherDark, 0.004, 0.2); // boots, crossed, pointing up
    fl(0.1, 0.12, 0.38, -0.1, PAL.leather, 0.006, -0.2);
    // cactus
    fl(0.06, 0.28, 0.48, 0.05, PAL.paintGreen, 0);
    fl(0.1, 0.04, 0.44, 0.06, PAL.paintGreen, 0);
    fl(0.04, 0.1, 0.41, 0.1, PAL.paintGreen, 0);
    bx(b, [0.3, 0.06, 0.012], [0, y - H / 2 + 0.03, z - 0.035], PAL.brass, { skip: 'k' }); // plaque
    m.collider([0, y, -0.03], [W, H, 0.06], 'prop');
    return { material: 'cloth', breakable: true, interact: 'read', mount: 'wall', title: 'Cowboy at Rest', hang_height_m: y, mount_note: 'Origin on the floor at the wall face; back flush with z = 0.' };
  },
});

export const saloonEntries: KitEntry<any>[] = [
  barCounter, backBar, barStool, roundTable, squareTable,
  chairEntry('furn_chair_spindle', 'Spindle-back chair', 'spindle'),
  chairEntry('furn_chair_ladderback', 'Ladder-back chair, rope seat', 'ladder'),
  chairEntry('furn_chair_captain', "Captain's barrel-back chair", 'captain'),
  uprightPiano, pokerTable, faroTable, blackjackTable, wheelOfFortune, dominoesTable, stage, chandelier, spittoon,
  saloonDoors, coatRack, hatStand, kegStand, painting,
];
export { tableMeta };
