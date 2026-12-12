import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { bx, cyl, decal, def, vary, woodOf } from './lib';

const CAT = 'furniture/home';

const pulpit = def({
  id: 'furn_pulpit',
  name: 'Pulpit',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    const P = 0.3;
    bx(b, [1.1, P, 1.0], [0, P / 2, 0.2], shade(wood, -0.2));
    bx(b, [0.5, 0.15, 0.3], [0.75, 0.075, 0.5], shade(wood, -0.1));
    bx(b, [0.8, 1.0, 0.5], [0, P + 0.5, -0.05], wood);
    decal(b, 0.5, 0.6, [0, P + 0.5, -0.302], shade(wood, 0.1));
    b.push([0, P + 0.5, -0.304], [Math.PI / 2, 0, 0]);
    b.prism(0.12, 0.004, 8, [0, 0, 0], PAL.gold);
    b.pop();
    b.push([0, P + 1.05, -0.05], [-0.3, 0, 0]);
    b.box([0.9, 0.05, 0.6], [0, 0, 0], shade(wood, -0.1));
    b.box([0.42, 0.05, 0.3], [0, 0.045, 0.02], PAL.paintCream);
    b.box([0.44, 0.02, 0.32], [0, 0.015, 0.02], PAL.leatherDark);
    b.box([0.015, 0.003, 0.3], [0.08, 0.072, 0.02], PAL.signRed);
    b.pop();
    m.anchor('stand', [0, P, 0.5]);
    m.collider([0, 0.7, 0.15], [1.1, 1.4, 0.9], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'read', note: 'The preacher stands on the step at +Z, facing -Z.' };
  },
});

/** Reed organ with stool, foot pedals and stops. */
const pumpOrgan = def({
  id: 'furn_pump_organ',
  name: 'Pump organ',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    const W = 1.2;
    bx(b, [W, 0.72, 0.5], [0, 0.36, 0.05], wood);
    bx(b, [W, 0.06, 0.6], [0, 0.75, 0.0], shade(wood, -0.1));
    bx(b, [W - 0.2, 0.02, 0.14], [0, 0.79, -0.22], PAL.paintWhite, { skip: 'b' });
    for (let i = 0; i < 26; i++) {
      if ([1, 4].includes(i % 7)) continue;
      const x = -W / 2 + 0.16 + i * 0.034;
      if (x > W / 2 - 0.14) break;
      decal(b, 0.016, 0.07, [x, 0.805, -0.2], PAL.ink, 't');
    }
    bx(b, [W, 0.75, 0.35], [0, 0.78 + 0.375, 0.13], wood);
    for (let i = 0; i < 8; i++) decal(b, 0.03, 0.03, [-0.42 + i * 0.12, 0.9, -0.046], i % 2 ? PAL.paintWhite : PAL.ink);
    bx(b, [0.6, 0.22, 0.02], [0, 1.15, -0.05], PAL.velvet, { skip: 'k' });
    for (let i = 0; i < 3; i++) bx(b, [0.03, 0.18, 0.012], [-0.06 + i * 0.06, 1.15, -0.066], shade(wood, -0.2), { skip: 'k' });
    // crest with a little mirror
    bx(b, [W + 0.06, 0.06, 0.4], [0, 1.58, 0.13], shade(wood, -0.15));
    bx(b, [0.4, 0.3, 0.04], [0, 1.76, 0.25], wood);
    decal(b, 0.25, 0.18, [0, 1.76, 0.228], 0xb9d2dc);
    for (const sx of [-1, 1]) bx(b, [0.2, 0.03, 0.18], [sx * 0.15, 0.15, -0.25], PAL.ironDark, { rot: [0.3, 0, 0] });
    // stool
    cyl(b, 0.18, 0.04, 8, [0, 0.44, -0.65], shade(wood, -0.05));
    cyl(b, 0.04, 0.42, 6, [0, 0.02, -0.65], shade(wood, -0.2));
    bx(b, [0.4, 0.04, 0.06], [0, 0.02, -0.65], shade(wood, -0.25));
    bx(b, [0.06, 0.04, 0.4], [0, 0.02, -0.65], shade(wood, -0.25));
    m.anchor('seat', [0, 0.48, -0.65], [0, Math.PI, 0]);
    m.collider([0, 0.82, 0.05], [W, 1.64, 0.6], 'cover_high');
    m.collider([0, 0.24, -0.65], [0.36, 0.48, 0.36], 'prop');
    return { material: 'wood', breakable: true, interact: 'play', note: 'Pump the pedals: audio should wheeze.' };
  },
});

/** School desk with the seat for the pupil attached in front (-Z). */
const schoolDesk = def({
  id: 'furn_school_desk',
  name: 'School desk with attached seat',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodPale, PAL.woodWarm]);
    const iron = PAL.ironDark;
    const H = 0.7, sh = 0.42;
    // two cast iron sides spanning desk and seat
    for (const sx of [-1, 1]) {
      bx(b, [0.04, 0.05, 1.0], [sx * 0.3, 0.025, -0.15], iron);
      bx(b, [0.04, H - 0.05, 0.05], [sx * 0.3, (H - 0.05) / 2 + 0.03, 0.15], iron, { rot: [0.08, 0, 0] });
      bx(b, [0.04, 0.4, 0.05], [sx * 0.3, 0.22, -0.48], iron);
      bx(b, [0.04, 0.04, 0.7], [sx * 0.3, 0.32, -0.15], iron, { rot: [0.25, 0, 0] });
      bx(b, [0.03, 0.4, 0.03], [sx * 0.3, sh + 0.2, -0.35], iron);
    }
    b.push([0, H, 0.12], [-0.12, 0, 0]);
    b.box([0.7, 0.03, 0.42], [0, 0, 0], wood);
    b.box([0.2, 0.004, 0.14], [-0.12, 0.017, 0.02], PAL.slate);
    b.box([0.04, 0.004, 0.04], [0.22, 0.017, -0.12], PAL.ink);
    b.pop();
    bx(b, [0.66, 0.02, 0.32], [0, H - 0.1, 0.15], shade(wood, -0.15));
    bx(b, [0.62, 0.04, 0.3], [0, sh - 0.02, -0.5], wood);
    bx(b, [0.62, 0.14, 0.03], [0, sh + 0.25, -0.35], wood);
    bx(b, [0.62, 0.1, 0.03], [0, sh + 0.1, -0.35], wood);
    m.anchor('seat', [0, sh, -0.5], [0, Math.PI, 0]);
    m.collider([0, H / 2, -0.15], [0.66, H + 0.05, 1.0], 'prop');
    return {
      material: 'wood', breakable: true, interact: 'sit', seat_height_m: sh,
      note: 'The seat faces +Z toward this desk. In a row, desks are spaced 0.75 m.',
    };
  },
});

/** Blackboard on an easel. `text` lines are chalked on; '|' separates lines. */
const blackboard = def({
  id: 'furn_blackboard',
  name: 'Blackboard on an easel',
  category: CAT,
  budget: 'large',
  over: 'Chalk lettering is drawn as geometry; long texts cost about 15 triangles per letter.',
  defaults: { text: 'I WILL NOT|ROB TRAINS' },
  variants: [{ id: 'menu', name: 'Menu', options: { text: "TODAY'S STEW|BEANS 5C|COFFEE 2C" } }, { id: 'blank', name: 'Blank', options: { text: '' } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    const W = 1.2, H = 0.9, y0 = 0.7, lean = 0.18;
    for (const sx of [-1, 1]) bx(b, [0.05, 1.8, 0.05], [sx * 0.55, 0.88, 0], wood, { rot: [lean, 0, 0] });
    bx(b, [0.05, 1.7, 0.05], [0, 0.82, 0.3], wood, { rot: [-0.35, 0, 0] });
    b.push([0, y0 + H / 2, -0.05 + Math.sin(lean) * 0.1], [lean, 0, 0]);
    b.box([W, H, 0.03], [0, 0, 0], vary(rng, 0x2f3d35, 0.06));
    for (const sy of [-1, 1]) b.box([W + 0.06, 0.05, 0.05], [0, sy * (H / 2 + 0.02), 0], wood);
    for (const sx of [-1, 1]) b.box([0.05, H, 0.05], [sx * (W / 2 + 0.02), 0, 0], wood);
    const lines = o.text.split('|').filter((l) => l.length).slice(0, 4);
    lines.forEach((line, i) => {
      const lh = Math.min(0.11, (H - 0.15) / Math.max(1, lines.length) * 0.6);
      const y = ((lines.length - 1) / 2 - i) * lh * 1.6;
      drawText(b, line, { height: lh, center: [0, y, -0.016], color: PAL.chalk, maxWidth: W - 0.12 });
    });
    b.box([W * 0.7, 0.03, 0.08], [0, -H / 2 - 0.05, -0.04], wood);
    b.box([0.07, 0.02, 0.02], [0.2, -H / 2 - 0.025, -0.04], PAL.chalk);
    b.box([0.12, 0.04, 0.05], [-0.2, -H / 2 - 0.02, -0.04], PAL.paintCream);
    b.pop();
    m.collider([0, 0.8, 0.05], [1.1, 1.6, 0.35], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', text: o.text };
  },
});

const coatHooks = def({
  id: 'furn_coat_hooks',
  name: 'Coat hooks',
  category: CAT,
  defaults: { hooks: 5, hang: 1.7 },
  build({ o, rng, m, b }) {
    const n = Math.max(2, Math.min(8, o.hooks));
    const y = o.hang;
    const W = n * 0.2 + 0.1;
    bx(b, [W, 0.12, 0.025], [0, y, -0.0125], woodOf(rng), { skip: 'k' });
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.15 + i * 0.2;
      bx(b, [0.02, 0.02, 0.08], [x, y - 0.01, -0.06], PAL.ironDark, { skip: 'k' });
      bx(b, [0.02, 0.05, 0.02], [x, y + 0.01, -0.1], PAL.ironDark);
      m.anchor(`hook_${i + 1}`, [x, y, -0.09]);
    }
    if (rng.chance(0.8)) {
      const c = vary(rng, rng.pick([PAL.canvas, PAL.leather, PAL.paintNavy]), 0.05);
      const x = -W / 2 + 0.15;
      bx(b, [0.34, 0.8, 0.12], [x, y - 0.45, -0.1], c);
      bx(b, [0.2, 0.1, 0.14], [x, y - 0.02, -0.1], shade(c, -0.1));
    }
    const hx = -W / 2 + 0.15 + (n - 1) * 0.2;
    cyl(b, 0.15, 0.02, 8, [hx, y - 0.02, -0.12], PAL.leather);
    cyl(b, 0.08, 0.1, 6, [hx, y, -0.12], PAL.leather, { rt: 0.07 });
    m.collider([0, y, -0.06], [W, 0.12, 0.12], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', mount: 'wall', hooks: n };
  },
});

/** Ladder leaning to a loft edge `height` up, foot at -Z. */
const ladder = def({
  id: 'furn_ladder_loft',
  name: 'Ladder to a loft',
  category: CAT,
  defaults: { height: 2.7 },
  build({ o, rng, m, b }) {
    const H = o.height;
    const run = H * 0.3;
    const len = Math.hypot(H, run);
    const tilt = Math.atan2(run, H);
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodHoney, PAL.woodPale]);
    b.push([0, H / 2, 0], [-tilt, 0, 0]);
    for (const sx of [-1, 1]) b.box([0.06, len + 0.3, 0.08], [sx * 0.22, 0.15, 0], wood);
    const n = Math.floor(len / 0.3);
    for (let i = 0; i < n; i++) b.box([0.44, 0.04, 0.04], [0, -len / 2 + 0.25 + i * 0.3, 0], shade(wood, 0.08));
    b.pop();
    m.anchor('bottom', [0, 0, -run / 2 - 0.35], [0, Math.PI, 0]);
    m.anchor('top', [0, H, run / 2 + 0.3]);
    m.collider([0, H / 2, 0], [0.5, H, run + 0.08], 'stairs');
    return { material: 'wood', breakable: false, interact: 'use', climb_height_m: H, note: 'Climb from the bottom anchor; the loft edge is at +Z, top anchor on the loft.' };
  },
});

export const home2Entries: KitEntry<any>[] = [pulpit, pumpOrgan, schoolDesk, blackboard, coatHooks, ladder];

