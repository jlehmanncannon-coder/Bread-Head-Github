import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { bottle, bx, cyl, decal, item, silver, tube, vary } from './lib';

/* Drinks, kitchen, food, light and paper. Origin at the base centre; `grip` anchor at the hand. */

const bottles = (['whiskey', 'beer', 'champagne', 'tonic'] as const).map((k) =>
  item({
    id: `item_bottle_${k}`,
    name: `${k[0]!.toUpperCase()}${k.slice(1)} bottle`,
    kind: 'drink',
    material: 'glass',
    over: k === 'tonic' ? 'Lettered TONIC label is geometry.' : undefined,
    mass_kg: { whiskey: 1.2, beer: 0.6, champagne: 1.6, tonic: 0.4 }[k],
    interact: 'drink',
    grip: [0, k === 'beer' ? 0.17 : 0.2, 0],
    draw(b, rng) {
      bottle(b, [0, 0, 0], k, k === 'whiskey' ? vary(rng, 0x8a5a2a, 0.08) : undefined);
      if (k === 'tonic') drawText(b, 'TONIC', { height: 0.012, center: [0, 0.09, -0.027], color: PAL.signRed, maxWidth: 0.04 });
      if (k === 'champagne') bx(b, [0.05, 0.03, 0.004], [0, 0.26, -0.03], PAL.gold);
      return { contents: { whiskey: 'whiskey', beer: 'beer', champagne: 'champagne', tonic: 'patent tonic (mostly alcohol)' }[k] };
    },
  }),
);

const shotGlass = item({
  id: 'item_glass_shot', name: 'Shot glass', kind: 'drink', material: 'glass', mass_kg: 0.08, interact: 'drink', grip: [0, 0.03, 0],
  defaults: { full: true },
  draw(b, _r, o) {
    cyl(b, 0.022, 0.06, 6, [0, 0, 0], PAL.glass, { rt: 0.027, cap: o.full ? 0xb07a3a : PAL.glass });
    cyl(b, 0.023, 0.01, 6, [0, 0, 0], shade(PAL.glass, -0.15));
  },
});

const beerGlass = item({
  id: 'item_glass_beer', name: 'Beer schooner', kind: 'drink', material: 'glass', mass_kg: 0.4, interact: 'drink', grip: [0.04, 0.07, 0],
  draw(b) {
    cyl(b, 0.035, 0.13, 6, [0, 0, 0], 0xd9a03a, { rt: 0.042 });
    cyl(b, 0.043, 0.025, 6, [0, 0.13, 0], PAL.paintWhite, { rt: 0.04 });
    bx(b, [0.015, 0.07, 0.015], [0.05, 0.07, 0], PAL.glass);
  },
});

const wineGlass = item({
  id: 'item_glass_wine', name: 'Stemmed glass', kind: 'drink', material: 'glass', mass_kg: 0.15, interact: 'drink', grip: [0, 0.05, 0],
  draw(b, rng) {
    cyl(b, 0.035, 0.006, 6, [0, 0, 0], PAL.glass);
    cyl(b, 0.006, 0.08, 4, [0, 0.006, 0], PAL.glass);
    cyl(b, 0.012, 0.06, 6, [0, 0.086, 0], PAL.glass, { rt: 0.035, cap: rng.pick([0x7a1f2e, 0xe9d07a]) });
  },
});

const mug = item({
  id: 'item_mug', name: 'Enamel mug', kind: 'drink', material: 'metal', mass_kg: 0.25, interact: 'drink', grip: [0.06, 0.05, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.paintBlue, PAL.paintWhite, PAL.paintRed, PAL.tin]), 0.05);
    cyl(b, 0.04, 0.09, 6, [0, 0, 0], c, { cap: 0x4a2f1c });
    tube(b, 0.041, 0.008, 6, [0, 0.085, 0], PAL.ink);
    bx(b, [0.012, 0.06, 0.015], [0.065, 0.045, 0], c);
    bx(b, [0.03, 0.012, 0.015], [0.052, 0.072, 0], c);
    bx(b, [0.03, 0.012, 0.015], [0.052, 0.018, 0], c);
    return { contents: 'coffee, strong enough to stand a spoon in' };
  },
});

const coffeePot = item({
  id: 'item_coffee_pot', name: 'Coffee pot', kind: 'kitchen', material: 'metal', mass_kg: 1.1, interact: 'drink', grip: [0.1, 0.13, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.paintBlue, PAL.paintNavy, PAL.tin, PAL.paintGreen]), 0.05);
    cyl(b, 0.075, 0.18, 6, [0, 0, 0], c, { rt: 0.05 });
    cyl(b, 0.052, 0.03, 6, [0, 0.18, 0], shade(c, 0.1), { rt: 0.025 });
    bx(b, [0.02, 0.02, 0.02], [0, 0.22, 0], PAL.ink);
    b.push([-0.08, 0.1, 0], [0, 0, 0.8]);
    b.box([0.02, 0.1, 0.02], [0, 0, 0], c);
    b.pop();
    bx(b, [0.015, 0.12, 0.02], [0.095, 0.1, 0], PAL.ink);
    bx(b, [0.04, 0.015, 0.02], [0.075, 0.16, 0], PAL.ink);
    for (let i = 0; i < 4; i++) decal(b, 0.012, 0.012, [rng.range(-0.04, 0.04), rng.range(0.04, 0.15), -0.072], PAL.paintWhite);
  },
});

const kettle = item({
  id: 'item_kettle', name: 'Kettle', kind: 'kitchen', material: 'metal', mass_kg: 1.3, grip: [0, 0.24, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.iron, PAL.copper, PAL.tin]), 0.05);
    cyl(b, 0.1, 0.12, 8, [0, 0, 0], c, { rt: 0.075 });
    cyl(b, 0.04, 0.02, 6, [0, 0.12, 0], shade(c, 0.1));
    b.push([-0.12, 0.08, 0], [0, 0, 0.9]);
    b.box([0.025, 0.1, 0.025], [0, 0, 0], c);
    b.pop();
    for (const sx of [-1, 1]) bx(b, [0.012, 0.1, 0.012], [sx * 0.06, 0.17, 0], PAL.ironDark, { rot: [0, 0, -sx * 0.3] });
    bx(b, [0.1, 0.02, 0.02], [0, 0.23, 0], PAL.woodDark);
  },
});

const fryingPan = item({
  id: 'item_frying_pan', name: 'Frying pan', kind: 'kitchen', material: 'metal', mass_kg: 2.2, grip: [0, 0.02, 0.26],
  draw(b) {
    cyl(b, 0.13, 0.045, 8, [0, 0, 0], PAL.ironDark, { rt: 0.15, cap: PAL.iron });
    bx(b, [0.035, 0.022, 0.22], [0, 0.03, 0.25], PAL.ironDark);
    decal(b, 0.03, 0.03, [0, 0.042, 0.33], PAL.iron, 't');
    return { melee: true, note: 'Doubles as a melee weapon and an emergency helmet.' };
  },
});

const plateFood = item({
  id: 'item_plate_food', name: 'Plate of beans and steak', kind: 'food', material: 'food', mass_kg: 0.7, interact: 'eat', grip: [0.12, 0.01, 0],
  defaults: { meal: 'auto' as 'auto' | 'steak' | 'beans' | 'stew' },
  variants: [{ id: 'beans', name: 'Just beans', options: { meal: 'beans' } }],
  draw(b, rng, o) {
    const meal = o.meal === 'auto' ? rng.pick(['steak', 'beans', 'steak'] as const) : o.meal;
    cyl(b, 0.12, 0.02, 8, [0, 0, 0], PAL.tin, { rt: 0.13, cap: shade(PAL.tin, 0.1) });
    if (meal !== 'stew') {
      for (let i = 0; i < 6; i++) bx(b, [0.03, 0.02, 0.022], [rng.range(-0.08, -0.01), 0.03, rng.range(-0.06, 0.06)], 0xa8542e);
    }
    if (meal === 'steak') {
      bx(b, [0.1, 0.022, 0.07], [0.04, 0.031, 0.0], 0x7a3a22, { rot: [0, 0.3, 0] });
      bx(b, [0.03, 0.006, 0.03], [0.04, 0.045, 0.0], 0x9a5a32);
    }
    bx(b, [0.05, 0.025, 0.04], [0.0, 0.032, 0.07], PAL.woodHoney); // cornbread
    return { meal, heals: meal === 'steak' ? 40 : 20 };
  },
});

const bowl = item({
  id: 'item_bowl', name: 'Bowl of stew', kind: 'kitchen', material: 'food', mass_kg: 0.5, interact: 'eat', grip: [0.09, 0.04, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.paintWhite, PAL.paintBlue, PAL.woodHoney]), 0.04);
    cyl(b, 0.045, 0.02, 8, [0, 0, 0], shade(c, -0.1));
    cyl(b, 0.06, 0.05, 8, [0, 0.02, 0], c, { rt: 0.085, cap: 0x8a4b2a });
    for (let i = 0; i < 3; i++) bx(b, [0.018, 0.012, 0.018], [rng.range(-0.04, 0.04), 0.072, rng.range(-0.04, 0.04)], i ? 0xd98a3a : PAL.paintGreen);
  },
});

const cutlery = item({
  id: 'item_cutlery', name: 'Knife, fork and spoon', kind: 'kitchen', material: 'metal', mass_kg: 0.15, grip: [0, 0.005, 0.05],
  draw(b, rng) {
    const c = rng.chance(0.3) ? silver : PAL.tin;
    for (const [x, kind] of [[-0.03, 'fork'], [0, 'knife'], [0.03, 'spoon']] as const) {
      bx(b, [0.012, 0.006, 0.1], [x, 0.003, 0.05], kind === 'knife' ? PAL.woodDark : c);
      if (kind === 'fork') bx(b, [0.022, 0.004, 0.06], [x, 0.002, -0.03], c);
      if (kind === 'knife') bx(b, [0.016, 0.003, 0.09], [x, 0.0015, -0.045], PAL.steel);
      if (kind === 'spoon') cyl(b, 0.016, 0.008, 6, [x, 0, -0.03], c);
    }
    return { note: 'Which fork? Cash always knows. That is the problem.' };
  },
});

const bread = item({
  id: 'item_bread', name: 'Loaf of bread', kind: 'food', material: 'food', mass_kg: 0.5, interact: 'eat', grip: [0, 0.05, 0],
  draw(b, rng) {
    const c = vary(rng, 0xc98a4a, 0.06);
    bx(b, [0.11, 0.06, 0.22], [0, 0.03, 0], c);
    b.push([0, 0.06, 0], [0, Math.PI / 2, 0]);
    b.gable([0.22, 0.04, 0.11], [0, 0.02, 0], shade(c, 0.08));
    b.pop();
    for (let i = 0; i < 3; i++) decal(b, 0.07, 0.008, [0, 0.081, -0.06 + i * 0.06], shade(c, 0.3), 't');
  },
});

const apple = item({
  id: 'item_apple', name: 'Apple', kind: 'food', material: 'food', mass_kg: 0.15, interact: 'eat', grip: [0, 0.035, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([0xb5412f, 0x8faa3a, 0xc9a23f]), 0.05);
    cyl(b, 0.025, 0.035, 6, [0, 0, 0], c, { rt: 0.04 });
    cyl(b, 0.04, 0.035, 6, [0, 0.035, 0], c, { rt: 0.022 });
    bx(b, [0.006, 0.025, 0.006], [0, 0.075, 0], PAL.woodDark);
    bx(b, [0.025, 0.004, 0.012], [0.012, 0.08, 0], PAL.paintGreen, { rot: [0, 0, 0.4] });
    return { horse_treat: true };
  },
});

const carrot = item({
  id: 'item_carrot', name: 'Carrot', kind: 'food', material: 'food', mass_kg: 0.08, interact: 'eat', grip: [0, 0.015, 0.03],
  draw(b) {
    b.push([0, 0.015, 0], [-Math.PI / 2, 0, 0]);
    b.prism(0.015, 0.14, 5, [0, 0, 0], 0xe07a2a, { radiusTop: 0.002 });
    b.pop();
    for (let i = 0; i < 3; i++) bx(b, [0.006, 0.006, 0.06], [(i - 1) * 0.008, 0.015 + (i - 1) * 0.004, 0.09], PAL.paintGreen, { rot: [0, (i - 1) * 0.3, 0] });
    return { horse_treat: true, bonding: 'high' };
  },
});

const sugarCube = item({
  id: 'item_sugar_cube', name: 'Sugar cube', kind: 'food', material: 'food', mass_kg: 0.004, interact: 'eat', grip: [0, 0.008, 0],
  draw(b) {
    bx(b, [0.016, 0.016, 0.016], [0, 0.008, 0], PAL.paintWhite);
    return { horse_treat: true, bonding: 'very high' };
  },
});

const cannedFood = item({
  id: 'item_canned_food', name: 'Canned food (lettered)', kind: 'food',
  over: 'Label lettering is geometry; long labels run past 150 triangles.', material: 'metal', mass_kg: 0.45, interact: 'eat', grip: [0, 0.055, 0],
  defaults: { label: 'BEANS' },
  variants: [{ id: 'peaches', name: 'Peaches', options: { label: 'PEACHES' } }, { id: 'tomatoes', name: 'Tomatoes', options: { label: 'TOMATO' } }],
  draw(b, rng, o) {
    const lab = vary(rng, rng.pick([PAL.signRed, PAL.paintBlue, PAL.paintMustard, PAL.paintGreen]), 0.04);
    cyl(b, 0.038, 0.11, 6, [0, 0, 0], lab, { cap: PAL.tin });
    tube(b, 0.039, 0.012, 6, [0, 0, 0], PAL.tin);
    tube(b, 0.039, 0.012, 6, [0, 0.098, 0], PAL.tin);
    drawText(b, o.label, { height: 0.016, center: [0, 0.058, -0.0345], color: PAL.paintCream, maxWidth: 0.034 });
    return { label: o.label };
  },
});

const lantern = item({
  id: 'item_lantern', name: 'Kerosene lantern', kind: 'light', material: 'metal', mass_kg: 1.2, grip: [0, 0.34, 0],
  defaults: { lit: true },
  variants: [{ id: 'unlit', name: 'Unlit', options: { lit: false } }],
  draw(b, rng, o, m) {
    const c = vary(rng, rng.pick([PAL.signRed, PAL.paintGreen, PAL.tin, PAL.paintNavy]), 0.05);
    cyl(b, 0.08, 0.06, 6, [0, 0, 0], c);
    cyl(b, 0.05, 0.13, 6, [0, 0.06, 0], o.lit ? PAL.lampGlow : PAL.glass, { rt: 0.045 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      bx(b, [0.008, 0.14, 0.008], [Math.sin(a) * 0.06, 0.13, Math.cos(a) * 0.06], PAL.ironDark, { skip: 'tb' });
    }
    cyl(b, 0.07, 0.04, 6, [0, 0.19, 0], c, { rt: 0.03 });
    for (const sx of [-1, 1]) bx(b, [0.008, 0.12, 0.008], [sx * 0.05, 0.27, 0], PAL.ironDark, { rot: [0, 0, sx * 0.35] });
    bx(b, [0.07, 0.012, 0.012], [0, 0.33, 0], PAL.ironDark);
    m.anchor('light', [0, 0.12, 0]);
    return { lit: o.lit, light_radius_m: 6, note: 'Throwable: shatters into a small fire.' };
  },
});

const candle = item({
  id: 'item_candle', name: 'Candle in a dish', kind: 'light', material: 'metal', mass_kg: 0.15, grip: [0.07, 0.01, 0],
  draw(b, _r, _o, m) {
    cyl(b, 0.05, 0.012, 6, [0, 0, 0], PAL.tin);
    bx(b, [0.04, 0.008, 0.008], [0.06, 0.008, 0], PAL.tin);
    cyl(b, 0.014, 0.08, 5, [0, 0.012, 0], PAL.chalk);
    bx(b, [0.006, 0.03, 0.006], [0.012, 0.07, 0], PAL.chalk);
    bx(b, [0.012, 0.022, 0.012], [0, 0.105, 0], PAL.lampGlow, { rot: [0, 0.7, 0] });
    m.anchor('light', [0, 0.11, 0]);
    return { light_radius_m: 2.5 };
  },
});

const candlestick = item({
  id: 'item_candlestick', name: 'Brass candlestick', kind: 'light', material: 'metal', mass_kg: 0.6, grip: [0, 0.1, 0],
  draw(b, rng, _o, m) {
    const c = vary(rng, rng.pick([PAL.brass, silver]), 0.04);
    cyl(b, 0.05, 0.02, 6, [0, 0, 0], c, { rt: 0.035 });
    cyl(b, 0.012, 0.16, 6, [0, 0.02, 0], c);
    cyl(b, 0.022, 0.02, 6, [0, 0.09, 0], c);
    cyl(b, 0.025, 0.015, 6, [0, 0.18, 0], c);
    cyl(b, 0.012, 0.1, 5, [0, 0.195, 0], PAL.chalk);
    bx(b, [0.012, 0.022, 0.012], [0, 0.31, 0], PAL.lampGlow, { rot: [0, 0.7, 0] });
    m.anchor('light', [0, 0.31, 0]);
    return { light_radius_m: 2.5, melee: true };
  },
});

const oilLamp = item({
  id: 'item_oil_lamp', name: 'Oil lamp', kind: 'light', material: 'glass', mass_kg: 1.0, grip: [0, 0.06, 0],
  draw(b, rng, _o, m) {
    const c = vary(rng, rng.pick([PAL.brass, PAL.paintGreen, 0xc98a8a]), 0.04);
    cyl(b, 0.06, 0.03, 6, [0, 0, 0], c, { rt: 0.04 });
    cyl(b, 0.015, 0.05, 4, [0, 0.03, 0], c);
    cyl(b, 0.05, 0.06, 8, [0, 0.08, 0], c, { rt: 0.035 });
    cyl(b, 0.03, 0.02, 6, [0, 0.14, 0], PAL.brass);
    cyl(b, 0.025, 0.06, 6, [0, 0.16, 0], PAL.lampGlow, { rt: 0.035 });
    cyl(b, 0.035, 0.08, 6, [0, 0.22, 0], 0xe6f2f6, { rt: 0.02 });
    m.anchor('light', [0, 0.2, 0]);
    return { light_radius_m: 5, note: 'Breaks into a fire when knocked over.' };
  },
});

const book = item({
  id: 'item_book', name: 'Book', kind: 'paper', material: 'paper', mass_kg: 0.6, interact: 'read', grip: [0, 0.02, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.paintRed, PAL.paintNavy, PAL.paintGreen, PAL.leather, PAL.paintPlum]), 0.05);
    bx(b, [0.15, 0.035, 0.22], [0, 0.0175, 0], c);
    bx(b, [0.14, 0.031, 0.006], [0.0, 0.0175, -0.108], PAL.paintCream);
    bx(b, [0.006, 0.031, 0.21], [0.073, 0.0175, 0], PAL.paintCream);
    decal(b, 0.08, 0.01, [0, 0.0355, -0.04], PAL.gold, 't');
    decal(b, 0.05, 0.008, [0, 0.0355, -0.015], PAL.gold, 't');
  },
});

const ledger = item({
  id: 'item_ledger', name: 'Ledger', kind: 'paper', material: 'paper', mass_kg: 1.4, interact: 'read', grip: [0, 0.025, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.leatherDark, PAL.paintNavy, PAL.velvet]), 0.04);
    bx(b, [0.24, 0.05, 0.34], [0, 0.025, 0], c);
    bx(b, [0.23, 0.044, 0.006], [0, 0.025, -0.168], PAL.paintCream);
    bx(b, [0.04, 0.052, 0.34], [-0.1, 0.025, 0], PAL.leather);
    b.push([0.02, 0.0505, -0.03], [Math.PI / 2, 0, 0]);
    drawText(b, 'LEDGER', { height: 0.025, center: [0, 0, 0], color: PAL.gold, maxWidth: 0.16 });
    b.pop();
    return { note: 'Who owes whom. Reading it reveals robbery targets.' };
  },
});

const newspaper = item({
  id: 'item_newspaper', name: 'Newspaper (headline option)', kind: 'paper', material: 'paper', mass_kg: 0.2, interact: 'read', grip: [0, 0.006, 0.1],
  over: 'Headline lettering is geometry (about 15 triangles per letter).',
  defaults: { headline: 'TRAIN ROBBED' },
  variants: [{ id: 'heir', name: 'Heir missing', options: { headline: 'HEIR STILL MISSING' } }, { id: 'reward', name: 'Reward', options: { headline: '$500 REWARD' } }],
  draw(b, _r, o) {
    bx(b, [0.3, 0.01, 0.42], [0, 0.005, 0], 0xe8e0c8);
    b.push([0, 0.0105, 0], [Math.PI / 2, 0, 0]);
    drawText(b, 'TERRITORY GAZETTE', { height: 0.013, center: [0, -0.18, 0], color: PAL.ink, maxWidth: 0.26 });
    drawText(b, o.headline, { height: 0.03, center: [0, -0.13, 0], color: PAL.ink, maxWidth: 0.27 });
    b.pop();
    for (let i = 0; i < 6; i++) for (const x of [-0.07, 0.07]) decal(b, 0.12, 0.006, [x, 0.0106, -0.05 + i * 0.03], 0x8a8478, 't');
    decal(b, 0.1, 0.07, [-0.07, 0.0107, 0.15], 0x9a948a, 't');
    return { headline: o.headline };
  },
});

const letter = item({
  id: 'item_letter', name: 'Letter', kind: 'paper', material: 'paper', mass_kg: 0.01, interact: 'read', grip: [0, 0.002, 0.08],
  draw(b) {
    bx(b, [0.16, 0.003, 0.22], [0, 0.0015, 0], PAL.paintCream);
    for (let i = 0; i < 7; i++) decal(b, i === 6 ? 0.06 : 0.12, 0.004, [i === 6 ? 0.03 : 0, 0.0032, -0.08 + i * 0.022], 0x3a4a6a, 't');
  },
});

const envelope = item({
  id: 'item_envelope', name: 'Sealed envelope', kind: 'paper', material: 'paper', mass_kg: 0.02, interact: 'read', grip: [0, 0.002, 0.05],
  draw(b, rng) {
    const c = rng.pick([PAL.paintCream, 0xd8c8a0]);
    bx(b, [0.2, 0.004, 0.11], [0, 0.002, 0], c);
    b.tri([-0.1, 0.0045, -0.055], [0.1, 0.0045, -0.055], [0, 0.0045, 0.01], shade(c, -0.08));
    cyl(b, 0.012, 0.004, 6, [0, 0.004, 0.005], PAL.signRed);
    decal(b, 0.06, 0.005, [-0.04, 0.0042, 0.03], PAL.ink, 't');
  },
});

const invitationCard = item({
  id: 'item_invitation_card', name: 'Engraved invitation card', kind: 'paper', material: 'paper', mass_kg: 0.01, interact: 'read', grip: [0, 0.002, 0.04],
  draw(b) {
    bx(b, [0.15, 0.003, 0.1], [0, 0.0015, 0], 0xf3ead2, { fc: { f: PAL.gold, k: PAL.gold, l: PAL.gold, r: PAL.gold } });
    for (const z of [-0.042, 0.042]) decal(b, 0.14, 0.003, [0, 0.0032, z], PAL.gold, 't');
    for (const x of [-0.067, 0.067]) decal(b, 0.003, 0.084, [x, 0.0032, 0], PAL.gold, 't');
    b.push([0, 0.0034, 0], [Math.PI / 2, 0, 0]);
    drawText(b, 'P.N.D.A.', { height: 0.012, center: [0, -0.02, 0], color: PAL.ink, maxWidth: 0.11 });
    b.pop();
    for (let i = 0; i < 3; i++) decal(b, 0.09 - i * 0.02, 0.003, [0, 0.0034, 0.0 + i * 0.012], 0x5a5048, 't');
    return { text: 'The Plunkett National Detective Agency requests the pleasure of your company at the Grand Continental Railway Convention.' };
  },
});

export const itemsA: KitEntry<any>[] = [
  ...bottles, shotGlass, beerGlass, wineGlass, mug, coffeePot, kettle, fryingPan, plateFood, bowl, cutlery, bread, apple, carrot,
  sugarCube, cannedFood, lantern, candle, candlestick, oilLamp, book, ledger, newspaper, letter, envelope, invitationCard,
];

