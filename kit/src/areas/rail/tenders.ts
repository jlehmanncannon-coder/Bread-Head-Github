import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { LIVERIES, LIVERY_VARIANTS, addBogie, addCoupler, bar, cylY, endText, ladder, round3, sideText } from './common';
import type { LiveryId } from './common';

export interface TenderOptions {
  livery: LiveryId;
  fuel: 'wood' | 'coal';
  size: 'standard' | 'large';
  number: number;
}

function buildTender(o: Partial<TenderOptions>, seed: number, id: string): KitModel {
  const rng = new Rng(seed);
  const L = LIVERIES[o.livery ?? 'ht'];
  const fuel = o.fuel ?? 'coal';
  const large = o.size === 'large';
  const len = large ? 7.6 : 6.6;
  const w = large ? 3.0 : 2.8;
  const hz = len / 2;
  const deckY = large ? 1.75 : 1.6;
  const tankTop = large ? 2.75 : 2.55;
  const frameTop = 1.2;
  const number = o.number ?? 4 + (seed > 1 ? (seed * 7) % 40 : 0);
  const m = new ModelBuilder(id);
  const b = new PartBuilder();
  const body = L.id === 'work' ? PAL.woodWeathered : L.body;
  const iron = PAL.ironDark;

  // frame and sills
  b.box([w - 0.2, 0.28, len], [0, frameTop - 0.14, 0], iron);
  b.box([w + 0.04, 0.2, 0.22], [0, frameTop - 0.15, -hz - 0.02], iron);
  b.box([w + 0.04, 0.24, 0.22], [0, frameTop - 0.15, hz + 0.02], L.id === 'ht' ? PAL.signRed : iron);

  // fireman's deck at the front (meets the loco cab floor)
  const deckZ1 = -hz + 0.85;
  b.box([w - 0.1, deckY - frameTop, deckZ1 + hz], [0, (frameTop + deckY) / 2, (-hz + deckZ1) / 2], PAL.woodDark);
  m.collider([0, (frameTop + deckY) / 2, (-hz + deckZ1) / 2], [w - 0.1, deckY - frameTop, deckZ1 + hz], 'floor');
  // tool lockers either side of the deck
  for (const s of [-1, 1]) {
    b.box([0.5, 0.55, 0.6], [s * (w / 2 - 0.3), deckY + 0.275, -hz + 0.42], body);
    b.box([0.52, 0.05, 0.62], [s * (w / 2 - 0.3), deckY + 0.57, -hz + 0.42], PAL.iron);
    m.collider([s * (w / 2 - 0.3), deckY + 0.275, -hz + 0.42], [0.5, 0.55, 0.6], 'cover_low');
  }

  // U-shaped tank: two side legs and a full-width rear tank
  const legW = 0.45;
  const tz0 = deckZ1;
  const rearZ0 = hz - (large ? 2.4 : 2.0);
  const tankH = tankTop - frameTop;
  for (const s of [-1, 1] as const) {
    const x = s * (w / 2 - legW / 2);
    b.box([legW, tankH, rearZ0 - tz0], [x, frameTop + tankH / 2, (tz0 + rearZ0) / 2], body);
    m.collider([x, frameTop + tankH / 2, (tz0 + rearZ0) / 2], [legW, tankH, rearZ0 - tz0], 'wall');
  }
  b.box([w, tankH, hz - rearZ0], [0, frameTop + tankH / 2, (rearZ0 + hz) / 2], body);
  m.collider([0, frameTop + tankH / 2, (rearZ0 + hz) / 2], [w, tankH, hz - rearZ0], 'roof');
  // tank front plate facing the cab
  b.box([w - legW * 2, deckY + 0.5 - frameTop, 0.06], [0, (frameTop + deckY + 0.5) / 2, tz0], PAL.iron);
  // lining: a trim band near the top and bottom, then lettering on both sides
  for (const s of [-1, 1] as const) {
    const x = s * (w / 2 + 0.004);
    b.box([0.01, 0.05, len - 1.0], [x, tankTop - 0.15, (tz0 + hz) / 2], L.trim);
    b.box([0.01, 0.05, len - 1.0], [x, frameTop + 0.12, (tz0 + hz) / 2], L.trim);
    const tl = L.id === 'ht' ? 'HARROWGATE' : L.initials;
    sideText(b, tl, s, s * (w / 2), (tankTop + frameTop) / 2 + 0.12, (tz0 + hz) / 2, L.id === 'ht' ? 0.34 : 0.42, L.letter, len - 1.5);
    sideText(b, String(number), s, s * (w / 2), (tankTop + frameTop) / 2 - 0.3, (tz0 + hz) / 2, 0.2, L.letter, 1.2);
  }
  // rear end: number and initials
  endText(b, L.initials, 1, 0, frameTop + tankH * 0.6, hz + 0.0, 0.28, L.letter, w - 0.6);
  // water hatch and rear lamp
  cylY(b, 0.32, 0.16, [0, tankTop + 0.08, (rearZ0 + hz) / 2 + 0.2], PAL.iron, 8);
  b.box([0.36, 0.36, 0.36], [0.9, tankTop + 0.18, hz - 0.25], PAL.iron);
  b.box([0.2, 0.2, 0.01], [0.9, tankTop + 0.18, hz - 0.065], PAL.signRed);
  // coal boards / wood rails on top of the legs
  const boardH = 0.32;
  for (const s of [-1, 1]) {
    b.box([0.06, boardH, rearZ0 - tz0 + 0.3], [s * (w / 2 - 0.03), tankTop + boardH / 2, (tz0 + rearZ0) / 2 + 0.15], fuel === 'coal' ? PAL.iron : PAL.woodDark);
  }
  // walkway plank on the rear tank (characters walk from the train over the tender to the cab)
  b.box([0.6, 0.04, hz - rearZ0 - 0.2], [-0.5, tankTop + 0.02, (rearZ0 + hz) / 2], PAL.woodGrey);

  // load
  const loadZ0 = tz0 + 0.1;
  const loadZ1 = rearZ0 - 0.02;
  const lw = w - legW * 2;
  const loadFloor = deckY + 0.2;
  if (fuel === 'coal') {
    b.box([lw, tankTop - loadFloor, loadZ1 - loadZ0], [0, (loadFloor + tankTop) / 2, (loadZ0 + loadZ1) / 2], PAL.coal);
    b.gable([loadZ1 - loadZ0 - 0.2, 0.42, w - 0.2], [0, tankTop + 0.21, (loadZ0 + loadZ1) / 2 + 0.1], PAL.coal, { rot: [0, Math.PI / 2, 0], endColor: shade(PAL.coal, 0.1) });
    // a few lumps
    for (let k = 0; k < 5; k++) {
      b.box([0.22, 0.16, 0.2], [rng.range(-0.8, 0.8), tankTop + 0.32, rng.range(loadZ0 + 0.3, loadZ1 - 0.3)], shade(PAL.coal, 0.12), { rot: [0, rng.range(0, 3), 0.3] });
    }
    m.collider([0, (loadFloor + tankTop + 0.2) / 2, (loadZ0 + loadZ1) / 2], [w - 0.1, tankTop + 0.2 - loadFloor, loadZ1 - loadZ0], 'floor');
  } else {
    // cordwood stacked across the tender, ends showing on the sides
    b.box([lw, tankTop - 0.1 - loadFloor, loadZ1 - loadZ0], [0, (loadFloor + tankTop - 0.1) / 2, (loadZ0 + loadZ1) / 2], PAL.woodDark);
    const logD = 0.24;
    const rows = Math.floor((loadZ1 - loadZ0) / logD);
    for (let layer = 0; layer < 3; layer++) {
      const y = tankTop - 0.1 + logD / 2 + layer * logD * 0.9;
      const inset = layer * 0.35;
      for (let k = 0; k < rows; k++) {
        const z = loadZ0 + logD / 2 + k * logD;
        if (z < loadZ0 + inset || z > loadZ1 - inset) continue;
        if (layer === 2 && k % 2 === 0) continue;
        const ww = w - 0.12 - rng.range(0, 0.25);
        const end = rng.pick([PAL.woodPale, PAL.woodHoney, shade(PAL.woodPale, -0.1)]);
        b.box([ww, logD * 0.92, logD * 0.92], [rng.range(-0.06, 0.06), y, z], rng.pick([PAL.woodDark, PAL.woodWarm, shade(PAL.woodDark, 0.15)]), {
          faceColors: [end, end],
        });
      }
    }
    m.collider([0, (loadFloor + tankTop + 0.45) / 2, (loadZ0 + loadZ1) / 2], [w - 0.1, tankTop + 0.45 - loadFloor, loadZ1 - loadZ0], 'floor');
    // stakes
    for (const s of [-1, 1]) for (const z of [loadZ0 + 0.2, (loadZ0 + loadZ1) / 2, loadZ1 - 0.2]) b.box([0.08, 0.8, 0.08], [s * (w / 2 - 0.02), tankTop + 0.3, z], PAL.woodDark);
  }

  // ladders: rear right and front corners (grab irons)
  const ladders = [ladder(b, m, 'ladder_1', w / 2 - 0.45, hz + 0.02, 0.55, tankTop + 0.05, 'z+', PAL.iron, 0.42, 0.06)];
  // rear step and handrails at the deck
  b.box([0.5, 0.05, 0.3], [w / 2 - 0.45, 0.5, hz + 0.25], PAL.iron);
  for (const s of [-1, 1]) {
    b.box([0.42, 0.05, 0.35], [s * (w / 2 - 0.25), deckY - 0.6, -hz + 0.25], PAL.iron);
    bar(b, [s * (w / 2 + 0.04), deckY - 0.5, -hz + 0.12], [s * (w / 2 + 0.04), deckY + 1.0, -hz + 0.12], 0.04, PAL.brass);
  }

  // trucks
  const bc = large ? 2.4 : 2.05;
  addBogie(m, 'bogie_front', -bc, { wheelR: 0.42, wheelbase: 1.6, style: 'passenger', frame: iron });
  addBogie(m, 'bogie_rear', bc, { wheelR: 0.42, wheelbase: 1.6, style: 'passenger', frame: iron });

  // couplers: the front one meets the loco drawbar
  const cf = -hz - 0.2;
  const cr = hz + 0.35;
  addCoupler(b, m, cf, -1, -hz, iron);
  addCoupler(b, m, cr, 1, hz, iron);

  m.anchor('water_hatch', [0, tankTop + 0.16, (rearZ0 + hz) / 2 + 0.2]);
  m.anchor('fuel', [0, tankTop + 0.2, (loadZ0 + loadZ1) / 2]);
  m.anchor('stand_fireman', [0, deckY, -hz + 0.45], [0, Math.PI, 0]);
  m.add(b.build('body'));
  return m.finish({
    kind: fuel === 'coal' ? 'tender_coal' : 'tender_wood',
    material: 'metal',
    livery: L.id,
    length_m: round3(len + 0.4),
    coupler_spacing_m: round3(cr - cf),
    bogie_centres_m: [-bc, bc],
    wheel_radius_m: 0.42,
    seats: 0,
    deck_y_m: deckY,
    water_l: large ? 22000 : 15000,
    fuel_capacity: fuel === 'coal' ? '7 t coal' : '6 cords wood',
    ladders: ladders,
  });
}

export const tenderCoal: KitEntry<TenderOptions> = {
  id: 'rail_tender_coal',
  name: 'Coal tender',
  category: 'vehicle/rail/loco',
  tags: ['tender'],
  variants: [...LIVERY_VARIANTS, { id: 'large', name: 'Large (for the 2-8-0)', options: { size: 'large' } }],
  build: (o = {}, seed = 1) => buildTender({ fuel: 'coal', ...o }, seed, 'rail_tender_coal'),
};

export const tenderWood: KitEntry<TenderOptions> = {
  id: 'rail_tender_wood',
  name: 'Wood tender',
  category: 'vehicle/rail/loco',
  tags: ['tender'],
  variants: [...LIVERY_VARIANTS, { id: 'large', name: 'Large (for the 2-8-0)', options: { size: 'large' } }],
  build: (o = {}, seed = 1) => buildTender({ fuel: 'wood', ...o }, seed, 'rail_tender_wood'),
};
