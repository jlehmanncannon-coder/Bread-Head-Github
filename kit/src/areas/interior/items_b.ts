import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { bottleLo, bx, cyl, decal, extrude, item, part, silver, tube, vary, woodOf } from './lib';

/* Gaming, smoking, valuables, medicine, grooming, music and outdoor items. */

const CARD_RED = PAL.signRed;

const cardsHand = item({
  id: 'item_cards_hand', name: 'Hand of cards', kind: 'gaming', material: 'paper', mass_kg: 0.01, interact: 'play', grip: [0, 0.002, 0.04],
  draw(b, rng) {
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.22;
      b.push([0, 0.001 + i * 0.0012, 0.04], [0, a, 0]);
      bx(b, [0.06, 0.0015, 0.088], [0, 0, -0.04], PAL.paintWhite);
      decal(b, 0.012, 0.016, [0.018, 0.0009, -0.07], rng.chance(0.5) ? CARD_RED : PAL.ink, 't');
      b.pop();
    }
    return { hand: 'whatever Cash needs it to be' };
  },
});

const cardsDeck = item({
  id: 'item_cards_deck', name: 'Deck of cards', kind: 'gaming', material: 'paper', mass_kg: 0.1, interact: 'play', grip: [0, 0.01, 0],
  draw(b, rng) {
    const back = rng.pick([PAL.signRed, PAL.paintBlue]);
    bx(b, [0.063, 0.018, 0.088], [0, 0.009, 0], PAL.paintWhite, { fc: { t: back } });
    decal(b, 0.05, 0.075, [0, 0.0185, 0], shade(back, 0.3), 't');
    decal(b, 0.04, 0.065, [0, 0.019, 0], back, 't');
    bx(b, [0.063, 0.0015, 0.088], [0.05, 0.0008, 0.02], PAL.paintWhite, { rot: [0, 0.4, 0], fc: { t: back } });
  },
});

const chips = item({
  id: 'item_poker_chips', name: 'Stack of poker chips', kind: 'gaming', material: 'cloth', mass_kg: 0.1, interact: 'loot', grip: [0, 0.02, 0],
  defaults: { count: 8 },
  draw(b, rng, o) {
    const n = Math.max(1, Math.min(12, o.count));
    const c = rng.pick([PAL.signRed, PAL.paintBlue, PAL.paintWhite, PAL.paintGreen, PAL.ink]);
    cyl(b, 0.02, 0.004 * n, 8, [0, 0, 0], c, { cap: shade(c, 0.15) });
    for (let i = 0; i < n; i += 2) tube(b, 0.0205, 0.002, 8, [0, 0.004 * i + 0.001, 0], PAL.paintCream);
    return { chips: n, value_each: { [PAL.signRed]: 5, [PAL.paintBlue]: 10, [PAL.paintWhite]: 1, [PAL.paintGreen]: 25, [PAL.ink]: 100 }[c] };
  },
});

const dice = item({
  id: 'item_dice', name: 'Pair of dice', kind: 'gaming', material: 'cloth', mass_kg: 0.01, interact: 'play', grip: [0, 0.008, 0],
  draw(b, rng) {
    for (const [x, z, r] of [[-0.012, 0, 0.3], [0.014, 0.01, -0.5]] as const) {
      b.push([x, 0.008, z], [0, r, 0]);
      bx(b, [0.016, 0.016, 0.016], [0, 0, 0], PAL.paintWhite);
      const top = rng.int(1, 6);
      const PIPS: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
      const pips = PIPS[top]!;
      for (const [px, pz] of pips) decal(b, 0.003, 0.003, [px * 0.004, 0.0081, pz * 0.004], top === 1 ? CARD_RED : PAL.ink, 't');
      decal(b, 0.003, 0.003, [0, 0, -0.0081], PAL.ink);
      b.pop();
    }
    return { note: 'Loaded on request.' };
  },
});

const dominoes = item({
  id: 'item_dominoes', name: 'Box of dominoes', kind: 'gaming', material: 'wood', mass_kg: 0.4, interact: 'play', grip: [0, 0.02, 0],
  draw(b, rng) {
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodHoney]);
    bx(b, [0.1, 0.035, 0.2], [0, 0.0175, 0], wood, { fc: { t: shade(wood, -0.3) } });
    for (let i = 0; i < 4; i++) bx(b, [0.045, 0.012, 0.022], [-0.022 + (i % 2) * 0.045, 0.041, -0.07 + Math.floor(i / 2) * 0.03], PAL.paintWhite);
    for (let i = 0; i < 3; i++) {
      bx(b, [0.022, 0.012, 0.045], [0.08 + i * 0.03, 0.006, 0.05], PAL.paintWhite, { rot: [0, i * 0.3, 0] });
      decal(b, 0.018, 0.003, [0.08 + i * 0.03, 0.0121, 0.05], PAL.ink, 't');
    }
  },
});

const cigarBox = item({
  id: 'item_cigar_box', name: 'Cigar box', kind: 'smoking', material: 'wood', mass_kg: 0.5, interact: 'loot', grip: [0, 0.025, 0],
  defaults: { open: 1 },
  variants: [{ id: 'closed', name: 'Closed', options: { open: 0 } }],
  draw(b, rng, o, m) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm]);
    bx(b, [0.22, 0.05, 0.14], [0, 0.025, 0], wood, { fc: { t: 0x7a4a2a } });
    for (let i = 0; i < 5; i++) {
      b.push([-0.08 + i * 0.04, 0.052, 0], [Math.PI / 2, 0, 0]);
      b.prism(0.009, 0.13, 5, [0, 0, 0], 0x6a3f22);
      b.pop();
    }
    part(m, 'lid', [0, 0.05, 0.07], (p) => {
      p.box([0.22, 0.006, 0.14], [0, 0.003, -0.07], wood);
      p.box([0.12, 0.002, 0.07], [0, 0.007, -0.07], PAL.paintCream);
      p.box([0.06, 0.002, 0.03], [0, 0.009, -0.07], PAL.gold);
    }).rotation.x = o.open * 1.8;
    return { contents: 'cigars, rolled somewhere warm' };
  },
});

const pipe = item({
  id: 'item_pipe', name: 'Tobacco pipe', kind: 'smoking', material: 'wood', mass_kg: 0.05, grip: [0, 0.02, 0.02],
  draw(b, rng, _o, m) {
    const wood = woodOf(rng, [PAL.woodDark, PAL.woodRed]);
    cyl(b, 0.016, 0.04, 6, [0, 0, -0.04], wood, { rt: 0.019, cap: PAL.coal });
    bx(b, [0.01, 0.01, 0.12], [0, 0.008, 0.02], wood, { rot: [-0.12, 0, 0] });
    bx(b, [0.008, 0.008, 0.03], [0, 0.016, 0.085], PAL.ink, { rot: [-0.12, 0, 0] });
    m.anchor('smoke', [0, 0.042, -0.04]);
  },
});

function watch(b: Parameters<typeof bx>[0], col: number, face: number): void {
  b.push([0, 0.025, 0], [Math.PI / 2, 0, 0]);
  b.prism(0.025, 0.012, 8, [0, 0, 0], col, { capColor: face });
  b.pop();
  decal(b, 0.002, 0.016, [0, 0.03, -0.0065], PAL.ink);
  decal(b, 0.012, 0.002, [0.005, 0.025, -0.0066], PAL.ink);
  bx(b, [0.008, 0.008, 0.008], [0, 0.053, 0], col);
  tube(b, 0.006, 0.004, 6, [0, 0.058, 0], col);
}

const pocketWatch = item({
  id: 'item_pocket_watch', name: 'Pocket watch', kind: 'valuables', material: 'metal', mass_kg: 0.1, interact: 'loot', grip: [0, 0.025, 0],
  draw(b, rng) {
    watch(b, vary(rng, PAL.nickel, 0.05), PAL.paintCream);
    for (let i = 0; i < 4; i++) bx(b, [0.004, 0.004, 0.012], [0.004 * i, 0.062 + i * 0.004, 0.008 + i * 0.01], PAL.nickel);
    return { value_usd: 6 };
  },
});

/** The hero's heirloom: gold, Harrowgate monogram on a hinged lid. Holding it costs Cover if seen. */
const heirloomWatch = item({
  id: 'item_heirloom_watch', name: "Cash's heirloom watch", kind: 'valuables',
  over: 'Hero item: a hinged lid as a part with an engraved monogram, seen in close-up.', material: 'metal', mass_kg: 0.12, interact: 'use', grip: [0, 0.025, 0],
  defaults: { open: 1 },
  variants: [{ id: 'closed', name: 'Closed', options: { open: 0 } }],
  draw(b, _r, o, m) {
    watch(b, PAL.gold, PAL.paintWhite);
    decal(b, 0.003, 0.003, [-0.012, 0.025, -0.0066], PAL.signRed); // a ruby, naturally
    for (let i = 0; i < 5; i++) bx(b, [0.004, 0.004, 0.014], [-0.004 * i, 0.062 + i * 0.003, 0.008 + i * 0.012], PAL.gold);
    part(m, 'lid', [0.025, 0.025, -0.0065], (p) => {
      p.push([-0.025, 0, -0.003], [Math.PI / 2, 0, 0]);
      p.prism(0.026, 0.005, 8, [0, 0, 0], PAL.gold, { capColor: shade(PAL.gold, 0.12) });
      p.pop();
      drawText(p, 'H', { height: 0.02, center: [-0.025, 0, -0.0062], color: shade(PAL.gold, -0.35) });
    }).rotation.y = o.open * 1.9;
    return {
      unique: true, value_usd: 'priceless (and incriminating)', cover_risk: 'high',
      engraving: 'C.P.H. IV, from Grandmama', parts_note: 'lid hinges about Y on the +X edge.',
    };
  },
});

const spectacles = item({
  id: 'item_spectacles', name: 'Spectacles', kind: 'valuables', material: 'glass', mass_kg: 0.03, grip: [0, 0.015, 0],
  draw(b) {
    for (const sx of [-1, 1]) {
      b.push([sx * 0.03, 0.015, 0], [Math.PI / 2, 0, 0]);
      b.prism(0.019, 0.004, 6, [0, 0, 0], PAL.nickel, { capColor: 0xd5e8ef });
      b.pop();
      bx(b, [0.004, 0.004, 0.1], [sx * 0.049, 0.015, 0.05], PAL.nickel);
    }
    bx(b, [0.022, 0.004, 0.004], [0, 0.02, 0], PAL.nickel);
  },
});

const key = item({
  id: 'item_key', name: 'Iron key', kind: 'valuables', material: 'metal', mass_kg: 0.05, interact: 'use', grip: [0, 0.003, 0.03],
  draw(b, rng) {
    const c = rng.chance(0.3) ? PAL.brass : PAL.iron;
    b.push([0, 0.003, 0.035], [Math.PI / 2, 0, 0]);
    b.prism(0.016, 0.005, 6, [0, 0, 0], c, { capColor: c });
    b.pop();
    bx(b, [0.008, 0.005, 0.07], [0, 0.003, -0.01], c);
    bx(b, [0.012, 0.005, 0.008], [0.009, 0.003, -0.04], c);
    bx(b, [0.008, 0.005, 0.006], [0.007, 0.003, -0.028], c);
  },
});

const padlock = item({
  id: 'item_padlock', name: 'Padlock', kind: 'valuables', material: 'metal', mass_kg: 0.3, interact: 'use', grip: [0, 0.025, 0],
  draw(b, rng) {
    const c = rng.pick([PAL.iron, PAL.brass]);
    bx(b, [0.05, 0.045, 0.02], [0, 0.0225, 0], c);
    for (const sx of [-1, 1]) bx(b, [0.008, 0.03, 0.008], [sx * 0.016, 0.058, 0], PAL.steel);
    bx(b, [0.04, 0.008, 0.008], [0, 0.074, 0], PAL.steel);
    decal(b, 0.006, 0.012, [0, 0.02, -0.0105], PAL.ink);
    return { lockpick_difficulty: 2 };
  },
});

const coins = item({
  id: 'item_coin_stack', name: 'Stack of coins', kind: 'valuables', material: 'metal', mass_kg: 0.15, interact: 'loot', grip: [0, 0.01, 0],
  defaults: { gold: false },
  variants: [{ id: 'gold', name: 'Gold eagles', options: { gold: true } }],
  draw(b, _r, o) {
    const c = o.gold ? PAL.gold : silver;
    cyl(b, 0.016, 0.022, 8, [0, 0, 0], c, { cap: shade(c, 0.12) });
    for (let i = 0; i < 3; i++) tube(b, 0.0163, 0.0015, 8, [0, 0.004 + i * 0.006, 0], shade(c, -0.2));
    cyl(b, 0.016, 0.003, 8, [0.022, 0, 0.012], c, { cap: shade(c, 0.12) });
    return { value_usd: o.gold ? 100 : 5 };
  },
});

const banknotes = item({
  id: 'item_banknotes', name: 'Bundle of banknotes', kind: 'valuables', material: 'paper', mass_kg: 0.1, interact: 'loot', grip: [0, 0.01, 0],
  draw(b) {
    bx(b, [0.075, 0.018, 0.16], [0, 0.009, 0], 0x8fae7a, { fc: { t: 0x9fbe8a } });
    decal(b, 0.05, 0.1, [0, 0.0182, 0], 0x7a9a68, 't');
    bx(b, [0.077, 0.02, 0.03], [0, 0.01, 0], PAL.paintCream);
    decal(b, 0.03, 0.008, [0, 0.0201, 0], PAL.ink, 't');
    return { value_usd: 100 };
  },
});

const medicineBottle = item({
  id: 'item_medicine_bottle', name: 'Medicine bottle', kind: 'medicine', material: 'glass', mass_kg: 0.15, interact: 'drink', grip: [0, 0.05, 0],
  draw(b, rng) {
    bottleLo(b, [0, 0, 0], vary(rng, rng.pick([0x6b4a22, 0x4f79a8, 0x3f8f8a]), 0.05), PAL.paintWhite, 0.045, 0.09);
    bx(b, [0.018, 0.015, 0.018], [0, 0.136, 0], 0xb99b63);
    decal(b, 0.012, 0.012, [0, 0.05, -0.0235], PAL.signRed);
    return { heals: 25 };
  },
});

const bandage = item({
  id: 'item_bandage_roll', name: 'Bandage roll', kind: 'medicine', material: 'cloth', mass_kg: 0.05, interact: 'use', grip: [0, 0.03, 0],
  draw(b) {
    b.push([0, 0.03, 0], [0, 0, Math.PI / 2]);
    b.prism(0.03, 0.06, 6, [0, 0, 0], PAL.paintWhite, { capColor: shade(PAL.paintWhite, -0.1) });
    b.pop();
    bx(b, [0.05, 0.002, 0.08], [0, 0.001, -0.06], PAL.paintWhite);
    return { heals: 15, stops_bleeding: true };
  },
});

const soap = item({
  id: 'item_soap', name: 'Bar of soap', kind: 'grooming', material: 'food', mass_kg: 0.1, grip: [0, 0.015, 0],
  draw(b, rng) {
    const c = vary(rng, rng.pick([PAL.paintCream, 0xd9b0a0, 0xb8d0a0]), 0.04);
    bx(b, [0.08, 0.025, 0.05], [0, 0.0125, 0], c);
    decal(b, 0.04, 0.02, [0, 0.0252, 0], shade(c, -0.1), 't');
    return { note: 'Not food. The material is the closest match; do not eat.' };
  },
});

const brush = item({
  id: 'item_shaving_brush', name: 'Shaving brush', kind: 'grooming', material: 'wood', mass_kg: 0.08, grip: [0, 0.03, 0],
  draw(b, rng) {
    cyl(b, 0.015, 0.05, 6, [0, 0, 0], woodOf(rng, [PAL.woodDark, PAL.woodHoney]), { rt: 0.012 });
    cyl(b, 0.012, 0.04, 6, [0, 0.05, 0], 0xd8ccae, { rt: 0.02, cap: PAL.paintWhite });
  },
});

const razor = item({
  id: 'item_razor', name: 'Straight razor', kind: 'grooming', material: 'metal', mass_kg: 0.08, grip: [0, 0.005, 0.04],
  draw(b) {
    bx(b, [0.014, 0.008, 0.12], [0, 0.004, 0.04], PAL.ink);
    bx(b, [0.018, 0.003, 0.09], [0.004, 0.003, -0.06], PAL.steel, { rot: [0, 0.15, 0] });
    return { melee: true };
  },
});

const handMirror = item({
  id: 'item_hand_mirror', name: 'Hand mirror', kind: 'grooming', material: 'glass', mass_kg: 0.25, grip: [0, 0.008, 0.12],
  draw(b, rng) {
    const c = vary(rng, rng.pick([silver, PAL.woodRed, PAL.brass]), 0.04);
    cyl(b, 0.06, 0.012, 8, [0, 0, -0.03], c, { cap: 0xcfe2ea });
    bx(b, [0.018, 0.012, 0.12], [0, 0.006, 0.08], c);
  },
});

const sewingKit = item({
  id: 'item_sewing_kit', name: 'Sewing kit', kind: 'grooming', material: 'cloth', mass_kg: 0.2, grip: [0, 0.02, 0],
  draw(b, rng) {
    cyl(b, 0.06, 0.03, 8, [0, 0, 0], PAL.tin, { cap: shade(PAL.tin, -0.2) });
    for (let i = 0; i < 3; i++) cyl(b, 0.012, 0.02, 5, [-0.025 + i * 0.025, 0.03, 0], vary(rng, [PAL.signRed, PAL.paintBlue, PAL.paintCream][i]!, 0.05));
    bx(b, [0.002, 0.002, 0.04], [0.02, 0.031, 0.03], PAL.steel);
    bx(b, [0.03, 0.025, 0.03], [0.07, 0.0125, 0], PAL.paintRed); // pin cushion
  },
});

const harmonica = item({
  id: 'item_harmonica', name: 'Harmonica', kind: 'music', material: 'metal', mass_kg: 0.08, interact: 'play', grip: [0, 0.01, 0],
  draw(b) {
    bx(b, [0.1, 0.02, 0.026], [0, 0.01, 0], PAL.nickel, { fc: { f: PAL.woodHoney } });
    for (let i = 0; i < 10; i++) decal(b, 0.005, 0.006, [-0.045 + i * 0.01, 0.01, -0.0135], PAL.ink);
    return { note: 'Sad songs only, by genre law. Ours plays a polka.' };
  },
});

function stringInstrument(b: Parameters<typeof bx>[0], body: [number, number][], bodyCol: number, neckLen: number, headCol: number, soundHole: number): void {
  b.push([0, 0.03, 0], [-Math.PI / 2, 0, 0]);
  extrude(b, body, 0.06, [0, 0, 0], bodyCol, bodyCol);
  b.pop();
  const zTop = -Math.max(...body.map((p) => p[1]));
  bx(b, [0.045, 0.02, neckLen], [0, 0.05, zTop - neckLen / 2 + 0.05], PAL.woodDark);
  bx(b, [0.06, 0.02, 0.1], [0, 0.05, zTop - neckLen - 0.0], headCol);
  if (soundHole) decal(b, soundHole, soundHole, [0, 0.0605, zTop + 0.1], PAL.ink, 't');
  decal(b, 0.025, neckLen + 0.15, [0, 0.0615, zTop - neckLen / 2 + 0.12], PAL.paintCream, 't');
  bx(b, [0.06, 0.01, 0.02], [0, 0.065, -zTop * 0.6], PAL.ink);
}

const banjo = item({
  id: 'item_banjo', name: 'Banjo', kind: 'music', material: 'wood', mass_kg: 2.5, hold: 'two_hand', interact: 'play', grip: [0, 0.05, -0.35],
  draw(b, rng) {
    b.push([0, 0.035, 0.1]);
    b.prism(0.16, 0.07, 10, [0, 0, 0], PAL.nickel, { capColor: PAL.paintCream });
    b.pop();
    bx(b, [0.04, 0.02, 0.5], [0, 0.06, -0.3], woodOf(rng, [PAL.woodWarm, PAL.woodDark]));
    bx(b, [0.06, 0.02, 0.1], [0, 0.06, -0.58], PAL.woodDark);
    decal(b, 0.02, 0.62, [0, 0.0715, -0.2], PAL.paintWhite, 't');
    bx(b, [0.05, 0.01, 0.015], [0, 0.075, 0.12], PAL.woodHoney);
  },
});

const fiddle = item({
  id: 'item_fiddle', name: 'Fiddle', kind: 'music', material: 'wood', mass_kg: 0.5, interact: 'play', grip: [0, 0.05, -0.2],
  draw(b, rng) {
    const c = woodOf(rng, [PAL.woodRed, PAL.woodWarm]);
    const body: [number, number][] = [[-0.06, -0.16], [0.06, -0.16], [0.1, -0.1], [0.1, 0.12], [0.07, 0.17], [-0.07, 0.17], [-0.1, 0.12], [-0.1, -0.1]];
    stringInstrument(b, body, c, 0.18, PAL.woodDark, 0);
    for (const sx of [-1, 1]) decal(b, 0.008, 0.06, [sx * 0.04, 0.0605, 0.0], PAL.ink, 't');
    bx(b, [0.008, 0.008, 0.55], [0.15, 0.004, 0.05], PAL.woodDark); // bow
    bx(b, [0.004, 0.004, 0.5], [0.165, 0.004, 0.05], PAL.paintCream);
  },
});

const guitar = item({
  id: 'item_guitar', name: 'Parlour guitar', kind: 'music', material: 'wood', mass_kg: 1.8, hold: 'two_hand', interact: 'play', grip: [0, 0.05, -0.4],
  draw(b, rng) {
    const c = woodOf(rng, [PAL.woodHoney, PAL.woodPale, PAL.woodWarm]);
    const body: [number, number][] = [[-0.09, -0.22], [0.09, -0.22], [0.13, -0.1], [0.16, 0.1], [0.12, 0.22], [-0.12, 0.22], [-0.16, 0.1], [-0.13, -0.1]];
    stringInstrument(b, body, c, 0.4, PAL.woodDark, 0.07);
  },
});

const tambourine = item({
  id: 'item_tambourine', name: 'Tambourine', kind: 'music', material: 'wood', mass_kg: 0.4, interact: 'play', grip: [0.12, 0.025, 0],
  draw(b) {
    tube(b, 0.12, 0.05, 8, [0, 0, 0], PAL.woodHoney);
    b.push([0, 0.048, 0]);
    b.prism(0.118, 0.004, 8, [0, 0, 0], PAL.paintCream);
    b.pop();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      bx(b, [0.03, 0.012, 0.03], [Math.sin(a) * 0.122, 0.025, Math.cos(a) * 0.122], PAL.brass, { rot: [0, a, 0] });
    }
  },
});

const bell = item({
  id: 'item_bell', name: 'Hand bell', kind: 'music', material: 'metal', mass_kg: 0.5, interact: 'use', grip: [0, 0.16, 0],
  draw(b) {
    cyl(b, 0.06, 0.08, 8, [0, 0, 0], PAL.brass, { rt: 0.035, cap: shade(PAL.brass, -0.4) });
    cyl(b, 0.035, 0.02, 8, [0, 0.08, 0], PAL.brass, { rt: 0.015 });
    cyl(b, 0.012, 0.09, 6, [0, 0.1, 0], PAL.woodDark, { rt: 0.016 });
    return { note: 'Dinner. Or a fire. Context decides.' };
  },
});

const fishingRod = item({
  id: 'item_fishing_rod', name: 'Fishing rod', kind: 'outdoor', material: 'wood', mass_kg: 0.6, grip: [0, 0.02, 0.85],
  draw(b) {
    b.push([0, 0.02, 0], [-Math.PI / 2, 0, 0]);
    b.prism(0.016, 0.45, 6, [0, -0.85 + 0.225, 0], PAL.woodHoney, { radiusTop: 0.012 });
    b.prism(0.012, 1.55, 4, [0, -0.4 + 0.775, 0], PAL.woodPale, { radiusTop: 0.004 });
    b.pop();
    b.push([0, 0.02, 0.7], [0, 0, Math.PI / 2]);
    b.prism(0.03, 0.025, 8, [0.025, 0, 0], PAL.brass, { capColor: PAL.nickel });
    b.pop();
    for (let i = 0; i < 3; i++) bx(b, [0.01, 0.015, 0.006], [0, 0.03, 0.4 - i * 0.45], PAL.brass);
    return { cast_range_m: 15, note: 'Tip toward -Z; nature agent owns fishing.' };
  },
});

const baitTin = item({
  id: 'item_bait_tin', name: 'Bait tin', kind: 'outdoor', material: 'metal', mass_kg: 0.2, grip: [0, 0.02, 0],
  draw(b, rng) {
    cyl(b, 0.05, 0.035, 8, [0, 0, 0], PAL.tin, { cap: 0x5e3b25 });
    for (let i = 0; i < 4; i++) bx(b, [0.035, 0.006, 0.006], [rng.range(-0.02, 0.02), 0.037, rng.range(-0.02, 0.02)], PAL.paintPink, { rot: [0, rng.range(0, 3), 0] });
    b.push([0.07, 0.003, 0.02], [0, 0, 0]);
    b.prism(0.052, 0.006, 8, [0, 0, 0], PAL.tin);
    b.pop();
    return { bait: 'worms' };
  },
});

const telescope = item({
  id: 'item_telescope', name: 'Brass telescope', kind: 'outdoor', material: 'metal', mass_kg: 0.9, grip: [0, 0.03, 0.1],
  defaults: { extended: true },
  variants: [{ id: 'collapsed', name: 'Collapsed', options: { extended: false } }],
  draw(b, _r, o) {
    const e = o.extended ? 1 : 0.15;
    b.push([0, 0.03, 0], [-Math.PI / 2, 0, 0]);
    b.prism(0.03, 0.28, 8, [0, 0.0, 0], PAL.brass);
    b.prism(0.025, 0.24, 8, [0, -0.26 * e - 0.02, 0], shade(PAL.brass, 0.1));
    b.prism(0.02, 0.2, 8, [0, -0.48 * e - 0.04, 0], shade(PAL.brass, 0.2));
    b.prism(0.012, 0.05, 6, [0, 0.165, 0], PAL.ink);
    b.pop();
    bx(b, [0.062, 0.03, 0.12], [0, 0.03, 0.0], PAL.leatherDark);
    return { zoom: 4 };
  },
});

export const itemsB: KitEntry<any>[] = [
  cardsHand, cardsDeck, chips, dice, dominoes, cigarBox, pipe, pocketWatch, heirloomWatch, spectacles, key, padlock, coins, banknotes,
  medicineBottle, bandage, soap, brush, razor, handMirror, sewingKit, harmonica, banjo, fiddle, guitar, tambourine, bell, fishingRod,
  baitTin, telescope,
];
