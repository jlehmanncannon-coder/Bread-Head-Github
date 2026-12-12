import { PAL, drawText, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng, Vec3 } from '../../core';
import { bedding } from './home';
import {
  bottleLo, bx, cyl, decal, def, extrude, frame, mirrorCol, part, ring, rod, silver, skinTone, tube, turnedLeg, vary, woodOf,
} from './lib';

const CAT = 'furniture/fancy';
const MAHOGANY = [PAL.woodRed, PAL.woodDark] as const;

const fourPoster = def({
  id: 'furn_bed_four_poster',
  name: 'Four-poster bed',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const drape = vary(rng, rng.pick([PAL.velvet, PAL.paintNavy, PAL.paintGreen, PAL.paintPlum]), 0.04);
    const W = 1.6, L = 2.1, T = 2.4, top = 0.65;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      bx(b, [0.1, T, 0.1], [sx * W / 2, T / 2, sz * L / 2], wood);
      bx(b, [0.16, 0.12, 0.16], [sx * W / 2, 0.5, sz * L / 2], shade(wood, -0.15));
      cyl(b, 0.05, 0.12, 4, [sx * W / 2, T, sz * L / 2], PAL.gold, { rt: 0 });
    }
    for (const sx of [-1, 1]) bx(b, [0.06, 0.18, L], [sx * W / 2, 0.42, 0], wood);
    bx(b, [W, 1.2, 0.08], [0, 0.7, L / 2], wood);
    decal(b, W - 0.3, 0.5, [0, 1.0, L / 2 - 0.041], drape);
    bx(b, [W, 0.5, 0.06], [0, 0.3, -L / 2], wood);
    // canopy frame and valance
    for (const sz of [-1, 1]) bx(b, [W + 0.1, 0.25, 0.04], [0, T - 0.15, sz * (L / 2 + 0.04)], drape);
    for (const sx of [-1, 1]) bx(b, [0.04, 0.25, L + 0.1], [sx * (W / 2 + 0.04), T - 0.15, 0], drape);
    decal(b, W, L, [0, T - 0.03, 0], shade(drape, -0.2), 't');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      bx(b, [0.22, T - 0.5, 0.12], [sx * (W / 2 - 0.08), (T - 0.5) / 2 + 0.25, sz * (L / 2 - 0.1)], shade(drape, sz > 0 ? -0.05 : 0.05));
      bx(b, [0.24, 0.06, 0.14], [sx * (W / 2 - 0.08), 1.1, sz * (L / 2 - 0.1)], PAL.gold);
    }
    bedding(b, rng, W - 0.06, L - 0.1, top, 2);
    m.anchor('sleep', [-W / 4, top + 0.05, 0.1], [0, Math.PI, 0]);
    m.anchor('sleep_2', [W / 4, top + 0.05, 0.1], [0, Math.PI, 0]);
    m.anchor('seat', [-W / 2 - 0.05, 0.5, -0.3], [0, -Math.PI / 2, 0]);
    m.collider([0, 0.35, 0], [W + 0.1, 0.7, L + 0.1], 'cover_low');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.collider([sx * W / 2, T / 2, sz * L / 2], [0.12, T, 0.12], 'prop');
    return { material: 'wood', breakable: false, interact: 'sleep', footprint_m: [W + 0.1, L + 0.1] };
  },
});

const chaise = def({
  id: 'furn_chaise_longue',
  name: 'Chaise longue',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const up = vary(rng, rng.pick([PAL.velvet, PAL.paintTeal, PAL.paintPlum, PAL.paintMustard]), 0.04);
    const L = 1.7, D = 0.65, sh = 0.42;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) turnedLeg(b, sx * (L / 2 - 0.08), sz * (D / 2 - 0.08), 0.22, 0.05, wood);
    bx(b, [L, 0.08, D], [0, 0.26, 0], wood);
    bx(b, [L - 0.06, 0.12, D - 0.06], [0, 0.36, 0], up);
    // raised scroll end at -X
    b.push([-L / 2 + 0.16, 0.4, 0], [0, 0, 0.35]);
    b.box([0.12, 0.46, D - 0.06], [0, 0.22, 0], up);
    b.pop();
    rod(b, 0.08, D - 0.02, 6, [-L / 2 + 0.0, 0.83, 0], up, 'z');
    // half back along +Z
    b.push([-0.2, 0.42, D / 2 - 0.05], [-0.25, 0, 0]);
    b.box([1.0, 0.36, 0.08], [0, 0.18, 0], up);
    b.box([1.04, 0.05, 0.1], [0, 0.37, 0], wood);
    b.pop();
    for (let i = 0; i < 5; i++) decal(b, 0.02, 0.02, [-0.6 + i * 0.25, 0.43, -D / 2 + 0.03], PAL.gold, 't');
    bx(b, [0.3, 0.12, 0.2], [0.55, 0.48, 0.05], vary(rng, PAL.paintCream, 0.04), { rot: [0, 0.2, 0.15] }); // cushion
    m.anchor('seat', [0.2, sh + 0.05, -0.05]);
    m.anchor('lie', [0, sh + 0.06, 0], [0, -Math.PI / 2, 0]);
    m.collider([0, 0.375, 0], [L, 0.75, D], 'cover_low');
    return { material: 'cloth', breakable: true, interact: 'sit', seat_height_m: sh };
  },
});

const wingback = def({
  id: 'furn_wingback_chair',
  name: 'Wingback chair',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const up = vary(rng, rng.pick([PAL.velvet, PAL.paintGreen, PAL.leather, PAL.paintNavy]), 0.04);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.05, 0.14, 0.05], [sx * 0.3, 0.07, sz * 0.3], wood, { skip: 't' });
    bx(b, [0.74, 0.26, 0.72], [0, 0.27, 0], up);
    bx(b, [0.56, 0.08, 0.58], [0, 0.44, -0.06], shade(up, 0.08));
    bx(b, [0.72, 0.78, 0.16], [0, 0.79, 0.28], up);
    for (const sx of [-1, 1]) {
      bx(b, [0.1, 0.2, 0.62], [sx * 0.32, 0.5, -0.02], up);
      rod(b, 0.07, 0.64, 6, [sx * 0.34, 0.62, -0.02], shade(up, 0.06), 'z');
      b.push([sx * 0.33, 0.98, 0.14], [0, -sx * 0.35, 0]);
      b.box([0.1, 0.42, 0.34], [0, 0, -0.08], up);
      b.pop();
    }
    rod(b, 0.08, 0.72, 6, [0, 1.17, 0.29], shade(up, 0.06));
    for (let i = 0; i < 6; i++) decal(b, 0.025, 0.025, [-0.25 + i * 0.1, 0.42, -0.362], PAL.gold);
    m.anchor('seat', [0, 0.48, -0.06]);
    m.collider([0, 0.62, 0.0], [0.82, 1.24, 0.74], 'cover_low');
    return { material: 'cloth', breakable: true, interact: 'sit', seat_height_m: 0.45, cover_height_m: 1.25 };
  },
});

/** Grand piano. Lid hinges on the straight (+X, bass) side; keyboard faces -Z. */
const grandPiano = def({
  id: 'furn_piano_grand',
  name: 'Grand piano',
  category: CAT,
  budget: 'large',
  defaults: { lidOpen: 1 },
  variants: [{ id: 'closed', name: 'Lid closed', options: { lidOpen: 0 } }],
  build({ o, rng, m, b }) {
    const lac = vary(rng, rng.pick([PAL.ink, PAL.woodDark, PAL.paintWhite]), 0.03);
    const y0 = 0.68, Hc = 0.3;
    // top-view outline, keyboard edge at z = -0.9 (outline y -> world -z after the push)
    const outline: [number, number][] = [[-0.75, 0.9], [0.75, 0.9], [0.75, -0.75], [0.6, -1.05], [0.1, -1.15], [-0.35, -0.75], [-0.75, 0.2]];
    b.push([0, y0, 0], [-Math.PI / 2, 0, 0]);
    extrude(b, outline, Hc, [0, 0, Hc / 2], lac);
    b.pop();
    // keyboard
    bx(b, [1.5, 0.12, 0.32], [0, y0 + 0.08, -1.04], lac);
    bx(b, [1.3, 0.025, 0.16], [0, y0 + 0.15, -1.1], PAL.paintWhite);
    for (let i = 0; i < 34; i++) {
      if ([1, 4].includes(i % 7)) continue;
      const x = -0.62 + i * 0.037;
      if (x > 0.62) break;
      bx(b, [0.018, 0.016, 0.085], [x, y0 + 0.17, -1.07], PAL.ink, { skip: 'bklr' });
    }
    for (const sx of [-1, 1]) bx(b, [0.1, 0.2, 0.34], [sx * 0.7, y0 + 0.12, -1.03], lac);
    bx(b, [0.6, 0.22, 0.02], [0, y0 + Hc + 0.12, -0.8], lac, { rot: [0.25, 0, 0] }); // music desk
    // legs and lyre
    for (const [x, z] of [[-0.62, -0.75], [0.62, -0.75], [0.2, 0.95]] as const) turnedLeg(b, x, z, y0, 0.09, lac);
    bx(b, [0.25, 0.45, 0.04], [0, 0.35, -0.6], lac);
    bx(b, [0.2, 0.03, 0.1], [0, 0.06, -0.62], PAL.brass);
    // lid on its hinge (+X edge), with prop stick
    const lid = part(m, 'lid', [0.75, y0 + Hc, 0], (p) => {
      p.push([-0.75, 0, 0], [-Math.PI / 2, 0, 0]);
      extrude(p, outline.map(([x, z]) => [x, z] as [number, number]), 0.03, [0, 0, 0.015], shade(lac, 0.08));
      p.pop();
    });
    lid.rotation.z = o.lidOpen * 0.6;
    if (o.lidOpen > 0) bx(b, [0.025, 0.85, 0.025], [-0.25, y0 + Hc + 0.35, -0.2], lac, { rot: [0, 0, -0.75] });
    // bench
    bx(b, [0.8, 0.08, 0.36], [0, 0.48, -1.6], lac);
    decal(b, 0.7, 0.3, [0, 0.521, -1.6], PAL.velvet, 't');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.05, 0.44, 0.05], [sx * 0.34, 0.22, -1.6 + sz * 0.13], lac, { skip: 't' });
    m.anchor('seat', [0, 0.52, -1.6], [0, Math.PI, 0]);
    m.collider([0, (y0 + Hc) / 2, 0], [1.5, y0 + Hc, 2.1], 'cover_low');
    m.collider([0, 0.26, -1.6], [0.8, 0.52, 0.36], 'prop');
    return {
      material: 'wood', breakable: true, destructible_hits: 25, interact: 'play', footprint_m: [1.5, 2.8],
      parts_note: 'lid hinges about Z on the +X edge; 0.6 rad is fully propped.',
    };
  },
});

function candelabra(b: PartBuilder, base: Vec3, col: number = silver): void {
  const [x, y, z] = base;
  cyl(b, 0.07, 0.03, 6, [x, y, z], col);
  cyl(b, 0.018, 0.3, 4, [x, y + 0.03, z], col);
  bx(b, [0.3, 0.025, 0.025], [x, y + 0.3, z], col);
  for (const dx of [-0.14, 0, 0.14]) {
    bx(b, [0.035, 0.03, 0.035], [x + dx, y + 0.33 + (dx === 0 ? 0.06 : 0), z], col);
    bx(b, [0.02, 0.12, 0.02], [x + dx, y + 0.41 + (dx === 0 ? 0.06 : 0), z], PAL.chalk);
    bx(b, [0.016, 0.03, 0.016], [x + dx, y + 0.485 + (dx === 0 ? 0.06 : 0), z], PAL.lampGlow, { rot: [0, 0.7, 0] });
  }
  bx(b, [0.02, 0.06, 0.02], [x, y + 0.33, z], col);
}

/** Very long dining table with candelabras down the middle. Too long to flip. */
const longTable = def({
  id: 'furn_table_dining_long',
  name: 'Very long dining table with candelabra',
  category: CAT,
  budget: 'large',
  defaults: { length: 5.2 },
  variants: [{ id: 'absurd', name: '8 m (the family reunion)', options: { length: 8 } }],
  build({ o, rng, m, b }) {
    const L = o.length, W = 1.1, H = 0.76;
    const wood = woodOf(rng, MAHOGANY);
    bx(b, [L, 0.06, W], [0, H - 0.03, 0], wood, { fc: { t: shade(wood, 0.1) } });
    bx(b, [L - 0.2, 0.12, W - 0.2], [0, H - 0.12, 0], shade(wood, -0.15), { skip: 'tb' });
    const nl = Math.max(2, Math.round(L / 1.6) + 1);
    for (let i = 0; i < nl; i++) {
      const x = -L / 2 + 0.2 + (i * (L - 0.4)) / (nl - 1);
      for (const sz of [-1, 1]) turnedLeg(b, x, sz * (W / 2 - 0.12), H - 0.06, 0.09, shade(wood, -0.1));
    }
    decal(b, L - 0.4, 0.36, [0, H + 0.002, 0], PAL.paintWhite, 't');
    const nc = Math.max(2, Math.round(L / 2));
    for (let i = 0; i < nc; i++) {
      const x = -L / 2 + (L / nc) * (i + 0.5);
      candelabra(b, [x, H, 0]);
      m.anchor(`light_${i + 1}`, [x, H + 0.5, 0]);
    }
    const per = Math.floor((L - 0.4) / 0.7);
    let k = 1;
    for (const sz of [-1, 1]) for (let i = 0; i < per; i++) {
      const x = -((per - 1) * 0.7) / 2 + i * 0.7;
      m.anchor(`seat_${k++}`, [x, 0.45, sz * (W / 2 + 0.3)], [0, sz < 0 ? Math.PI : 0, 0]);
    }
    m.anchor(`seat_${k++}`, [-L / 2 - 0.35, 0.45, 0], [0, -Math.PI / 2, 0]);
    m.anchor(`seat_${k++}`, [L / 2 + 0.35, 0.45, 0], [0, Math.PI / 2, 0]);
    m.anchor('light', [0, H + 0.5, 0]);
    m.collider([0, H / 2, 0], [L, H, W], 'cover_low');
    return {
      material: 'wood', breakable: false, interact: 'eat', flippable: false, seats: k - 1, footprint_m: [L, W],
      note: 'Head of the table at +X. Shouting distance between the ends is a feature.',
    };
  },
});

/** Silver tea service on a mahogany sideboard. */
const sideboard = def({
  id: 'furn_sideboard_silver',
  name: 'Sideboard with silver',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const W = 1.8, D = 0.55, H = 0.92;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) turnedLeg(b, sx * (W / 2 - 0.06), sz * (D / 2 - 0.06), 0.2, 0.07, wood);
    bx(b, [W, H - 0.2, D], [0, 0.2 + (H - 0.2) / 2, 0], wood);
    for (let i = 0; i < 3; i++) {
      const x = -W / 3 + i * (W / 3);
      decal(b, W / 3 - 0.1, 0.42, [x, 0.48, -D / 2 - 0.002], shade(wood, 0.1));
      decal(b, 0.04, 0.06, [x, 0.5, -D / 2 - 0.004], PAL.brass);
      decal(b, W / 3 - 0.1, 0.1, [x, H - 0.09, -D / 2 - 0.002], shade(wood, 0.06));
    }
    bx(b, [W + 0.06, 0.04, D + 0.06], [0, H + 0.02, 0], shade(wood, -0.1));
    bx(b, [W, 0.3, 0.04], [0, H + 0.19, D / 2 - 0.02], wood);
    decal(b, W * 0.5, 0.22, [0, H + 0.19, D / 2 - 0.042], mirrorCol);
    // tray with tea service
    const y = H + 0.04;
    bx(b, [0.6, 0.02, 0.36], [-0.3, y + 0.01, -0.02], silver);
    cyl(b, 0.08, 0.16, 6, [-0.45, y + 0.02, 0], silver, { rt: 0.06 });
    cyl(b, 0.02, 0.04, 4, [-0.45, y + 0.18, 0], silver);
    bx(b, [0.1, 0.02, 0.02], [-0.55, y + 0.12, 0], silver, { rot: [0, 0, 0.6] });
    cyl(b, 0.06, 0.1, 6, [-0.25, y + 0.02, 0.05], silver);
    cyl(b, 0.04, 0.07, 6, [-0.12, y + 0.02, -0.08], silver, { rt: 0.05 });
    for (const sx of [-1, 1]) {
      cyl(b, 0.05, 0.03, 5, [sx * 0.75 + 0.1, y, 0.1], silver);
      cyl(b, 0.015, 0.28, 4, [sx * 0.75 + 0.1, y + 0.03, 0.1], silver);
      bx(b, [0.025, 0.1, 0.025], [sx * 0.75 + 0.1, y + 0.36, 0.1], PAL.chalk);
    }
    bottleLo(b, [0.35, y, 0.05], 0x8a5a2a, PAL.gold, 0.09, 0.16);
    bx(b, [0.3, 0.03, 0.2], [0.35, y + 0.015, -0.12], silver);
    for (let i = 0; i < 3; i++) cyl(b, 0.03, 0.06, 5, [0.27 + i * 0.08, y + 0.03, -0.12], PAL.glass);
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (H + 0.34) / 2, 0], [W + 0.06, H + 0.34, D + 0.06], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'loot', loot: 'silverware', mount: 'wall', cover_height_m: H + 0.04 };
  },
});

const drinksCabinet = def({
  id: 'furn_drinks_cabinet',
  name: 'Glass-fronted drinks cabinet',
  category: CAT,
  budget: 'large',
  defaults: { open: 0 },
  variants: [{ id: 'open', name: 'Doors open', options: { open: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const W = 0.9, H = 1.8, D = 0.42;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.06, 0.12, 0.06], [sx * (W / 2 - 0.05), 0.06, sz * (D / 2 - 0.05)], PAL.gold);
    bx(b, [W, H - 0.12, D], [0, 0.12 + (H - 0.12) / 2, 0], wood, { skip: 'f' });
    decal(b, W - 0.04, H - 0.16, [0, 0.14 + (H - 0.16) / 2, -D / 2 + 0.02], shade(wood, -0.45));
    bx(b, [W + 0.08, 0.08, D + 0.06], [0, H + 0.04, 0], shade(wood, -0.15));
    for (let s = 0; s < 3; s++) {
      const y = 0.4 + s * 0.45;
      bx(b, [W - 0.04, 0.02, D - 0.06], [0, y, 0.02], mirrorCol);
      const r = rng.fork(`d${s}`);
      if (s === 0) {
        for (let i = 0; i < 3; i++) {
          // cut-glass decanters with round stoppers
          const x = -0.27 + i * 0.27;
          bx(b, [0.11, 0.18, 0.11], [x, y + 0.1, 0.02], [0x8a5a2a, 0x9a3a2a, 0xc0a060][i]!, { skip: 'k' });
          bx(b, [0.04, 0.05, 0.04], [x, y + 0.215, 0.02], PAL.glass, { skip: 'k' });
          bx(b, [0.06, 0.05, 0.06], [x, y + 0.26, 0.02], PAL.glass, { rot: [0, 0.78, 0] });
        }
      } else {
        for (let i = 0; i < 5; i++) {
          const x = -0.32 + i * 0.16;
          if (s === 1) bottleLo(b, [x, y + 0.01, 0.02], r.pick([0x2f4d33, 0x5e3b25, 0x8a5a2a]), r.pick([PAL.paintCream, PAL.gold]), 0.07, 0.2);
          else cyl(b, 0.035, 0.1, 5, [x, y + 0.01, 0.02], PAL.glass, { rt: 0.05 });
        }
      }
    }
    for (const sx of [-1, 1]) {
      const door = part(m, sx < 0 ? 'door_l' : 'door_r', [sx * W / 2, 0.14, -D / 2], (p) => {
        const dw = W / 2, dh = H - 0.16;
        p.box([0.05, dh, 0.03], [-sx * 0.025, dh / 2, -0.015], wood);
        p.box([0.05, dh, 0.03], [-sx * (dw - 0.025), dh / 2, -0.015], wood);
        for (const yy of [0.03, dh * 0.5, dh - 0.03]) p.box([dw - 0.1, 0.05, 0.03], [-sx * dw / 2, yy, -0.015], wood);
        p.box([0.02, dh * 0.35, 0.004], [-sx * dw * 0.45, dh * 0.72, -0.02], 0xdff0f6, { rot: [0, 0, 0.4] });
        if (sx > 0) p.box([0.02, 0.07, 0.02], [-sx * (dw - 0.03), dh / 2, -0.04], PAL.gold);
      });
      door.rotation.y = -sx * o.open * 1.7;
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (H + 0.08) / 2, 0], [W + 0.08, H + 0.08, D + 0.06], 'cover_high', undefined, 'glass');
    return { material: 'glass', breakable: true, interact: 'drink', mount: 'wall' };
  },
});

/** Library globe on a stand. The globe turns on its tilted axis. */
const globe = def({
  id: 'furn_globe_stand',
  name: 'Globe on a stand',
  category: CAT,
  defaults: { spin: 0 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const R = 0.28, cy = 0.82;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.push([Math.sin(a) * 0.16, 0.28, Math.cos(a) * 0.16], [0, a, 0]);
      b.box([0.05, 0.56, 0.05], [0, 0, 0], wood, { rot: [0.35, 0, 0] });
      b.pop();
    }
    cyl(b, 0.2, 0.03, 6, [0, 0.2, 0], shade(wood, -0.15));
    cyl(b, 0.03, cy - 0.5, 4, [0, 0.5, 0], wood);
    // horizon ring at the equator on four short posts
    ring(b, R + 0.07, cy, 8, 0.07, 0.03, shade(wood, 0.1));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      bx(b, [0.03, 0.4, 0.03], [Math.sin(a) * (R + 0.07), cy - 0.2, Math.cos(a) * (R + 0.07)], wood);
    }
    bx(b, [0.03, 0.04, 0.03], [0, cy - R - 0.05, 0], PAL.brass);
    const g = part(m, 'globe', [0, cy, 0], (p) => {
      const sea = vary(rng, 0x6f9fb8, 0.04);
      tube(p, R * 0.62, R * 0.36, 8, [0, R * 0.62, 0], sea, 0.001);
      tube(p, R, R * 0.3, 8, [0, R * 0.2, 0], sea, R * 0.62);
      tube(p, R, R * 0.4, 8, [0, -R * 0.2, 0], sea);
      tube(p, R * 0.62, R * 0.3, 8, [0, -R * 0.5, 0], sea, R);
      tube(p, 0.001, R * 0.36, 8, [0, -R * 0.86, 0], sea, R * 0.62);
      const land = [0xc9a86a, 0x8faa7a, 0xb5824f];
      const r = rng.fork('land');
      for (let i = 0; i < 6; i++) {
        const a = ((i + r.range(0, 0.6)) / 6) * Math.PI * 2 + Math.PI / 8, yy = r.range(-0.07, 0.1);
        p.push([0, yy, 0], [0, a, 0]);
        bx(p, [r.range(0.1, 0.18), r.range(0.06, 0.12), 0.02], [0, 0, R * 0.93], land[i % 3]!, { skip: 'k' });
        p.pop();
      }
      p.box([0.012, R * 2.5, 0.012], [0, 0, 0], PAL.brass);
    });
    g.rotation.z = 0.41;
    g.children[0]!.rotation.y = o.spin;
    m.collider([0, 0.55, 0], [0.62, 1.1, 0.62], 'prop');
    return { material: 'wood', breakable: true, interact: 'use', parts_note: 'globe: spin its child mesh about local Y (the axis is tilted 23 deg).' };
  },
});

export type Moustache = 'none' | 'handlebar' | 'walrus' | 'chops' | 'pencil';
export type Hat = 'none' | 'top' | 'bowler' | 'wig' | 'military';

/** Ancestor bust inside a gilt frame. Seed picks moustache, hat and degree of disapproval. */
function ancestor(b: PartBuilder, rng: Rng, opts: { moustache: Moustache; hat: Hat; disapproval: number }, y0: number, z: number): void {
  const coat = vary(rng, rng.pick([PAL.ink, PAL.paintNavy, PAL.woodDark, PAL.velvet, PAL.paintGreen]), 0.05);
  const hair = rng.pick([0xd8d4cc, 0x9a9a9a, 0x5e3b25, 0x2b2b2e, 0xc9b089]);
  const skin = vary(rng, skinTone, 0.06);
  const f = (w: number, h: number, x: number, y: number, col: number, lift: number, rot = 0) =>
    bx(b, [w, h, 0.012], [x, y0 + y, z - lift], col, { skip: 'k', rot: rot ? [0, 0, rot] : undefined });
  f(0.5, 0.24, 0, 0.12, coat, 0); // shoulders
  f(0.16, 0.16, 0, 0.16, PAL.paintWhite, 0.004); // shirt front
  f(0.1, 0.05, 0, 0.23, PAL.ink, 0.008); // cravat
  f(0.24, 0.27, 0, 0.42, skin, 0.004); // head
  // eyes and brows: disapproval tilts the brows down toward the nose
  const tilt = 0.15 + opts.disapproval * 0.35;
  for (const sx of [-1, 1]) {
    f(0.035, 0.025, sx * 0.055, 0.46, PAL.ink, 0.01);
    f(0.08, 0.02, sx * 0.06, 0.5, hair, 0.012, sx * tilt);
  }
  f(0.04, 0.06, 0, 0.41, shade(skin, -0.12), 0.008); // nose
  if (opts.disapproval > 0.5) f(0.08, 0.012, 0, 0.33, shade(skin, -0.35), 0.01); // a thin line of a mouth
  const m = opts.moustache;
  if (m === 'handlebar') { f(0.16, 0.025, 0, 0.365, hair, 0.012); for (const sx of [-1, 1]) f(0.03, 0.05, sx * 0.09, 0.385, hair, 0.012); }
  else if (m === 'walrus') f(0.16, 0.06, 0, 0.35, hair, 0.012);
  else if (m === 'chops') { for (const sx of [-1, 1]) f(0.05, 0.15, sx * 0.105, 0.38, hair, 0.012); f(0.1, 0.02, 0, 0.36, hair, 0.012); }
  else if (m === 'pencil') f(0.09, 0.012, 0, 0.365, hair, 0.012);
  const h = opts.hat;
  if (h === 'top') { f(0.32, 0.035, 0, 0.57, PAL.ink, 0.006); f(0.2, 0.2, 0, 0.68, PAL.ink, 0.006); f(0.2, 0.025, 0, 0.61, PAL.velvet, 0.01); }
  else if (h === 'bowler') { f(0.3, 0.03, 0, 0.57, PAL.ink, 0.006); f(0.22, 0.1, 0, 0.62, PAL.ink, 0.006); }
  else if (h === 'wig') { f(0.32, 0.12, 0, 0.58, PAL.paintWhite, 0.002); for (const sx of [-1, 1]) f(0.06, 0.2, sx * 0.15, 0.43, PAL.paintWhite, 0.002); }
  else if (h === 'military') { f(0.24, 0.12, 0, 0.6, PAL.paintNavy, 0.006); f(0.26, 0.02, 0, 0.545, PAL.ink, 0.008); f(0.04, 0.04, 0, 0.62, PAL.gold, 0.01); }
  else f(0.26, 0.06, 0, 0.56, hair, 0.006);
  if (rng.chance(0.4)) f(0.05, 0.05, -0.12, 0.13, PAL.gold, 0.006, 0.78); // a medal
}

const MOUSTACHES: Moustache[] = ['none', 'handlebar', 'walrus', 'chops', 'pencil'];
const HATS: Hat[] = ['none', 'top', 'bowler', 'wig', 'military'];

const portrait = def({
  id: 'furn_portrait_ancestor',
  name: 'Ancestral portrait (generator)',
  category: CAT,
  budget: 'large',
  defaults: { name: 'CORNELIUS H. I', hang: 1.3, moustache: 'auto' as Moustache | 'auto', hat: 'auto' as Hat | 'auto', disapproval: -1 },
  variants: [
    { id: 'grandmama', name: 'Wig, walrus, maximum disapproval', options: { name: 'PHINEAS H. II', hat: 'wig', moustache: 'walrus', disapproval: 1 } },
    { id: 'unnamed', name: 'No plaque', options: { name: '' } },
  ],
  build({ o, rng, m, b }) {
    const y = o.hang;
    const W = 0.8, H = 1.0;
    const gilt = vary(rng, PAL.gold, 0.05);
    frame(b, W, H, [0, y + H / 2, -0.04], gilt, 0.1, 0.08);
    frame(b, W - 0.16, H - 0.16, [0, y + H / 2, -0.07], shade(gilt, -0.2), 0.025, 0.02);
    bx(b, [W - 0.1, H - 0.1, 0.02], [0, y + H / 2, -0.02], vary(rng, rng.pick([0x3c3a2e, 0x2f3d35, 0x4a2f2a]), 0.05), { skip: 'k' });
    ancestor(b, rng.fork('face'), {
      moustache: o.moustache === 'auto' ? rng.pick(MOUSTACHES) : o.moustache,
      hat: o.hat === 'auto' ? rng.pick(HATS) : o.hat,
      disapproval: o.disapproval >= 0 ? o.disapproval : rng.range(0.3, 1),
    }, y + 0.12, -0.03);
    if (o.name) {
      bx(b, [0.42, 0.07, 0.015], [0, y + 0.05, -0.085], PAL.brass, { skip: 'k' });
      drawText(b, o.name, { height: 0.035, center: [0, y + 0.05, -0.094], color: PAL.ink, maxWidth: 0.38 });
    }
    m.collider([0, y + H / 2, -0.045], [W, H, 0.09], 'prop');
    return { material: 'cloth', breakable: true, interact: 'read', mount: 'wall', hang_height_m: y, name: o.name };
  },
});

export type Trophy = 'elk' | 'bison' | 'moose' | 'jackalope' | 'boar';

/** Mounted trophy head, deliberately toy-like: button eyes, a stitched smile. */
const trophyHead = def({
  id: 'furn_trophy_head',
  name: 'Mounted trophy head (toy-like)',
  category: CAT,
  defaults: { animal: 'elk' as Trophy, hang: 1.9 },
  variants: (['bison', 'moose', 'jackalope', 'boar'] as Trophy[]).map((a) => ({ id: a, name: a, options: { animal: a } })),
  build({ o, rng, m, b }) {
    const y = o.hang;
    const a = o.animal;
    const fur = { elk: 0x9a6a3f, bison: 0x5e3b25, moose: 0x6b4a32, jackalope: 0xc9a77f, boar: 0x6a5a50 }[a];
    const fc = vary(rng, fur, 0.05);
    // shield plaque
    extrude(b, [[-0.22, 0.25], [0.22, 0.25], [0.22, -0.1], [0, -0.28], [-0.22, -0.1]], 0.04, [0, y, -0.02], woodOf(rng, MAHOGANY), undefined, true);
    const s = a === 'jackalope' ? 0.55 : a === 'bison' || a === 'moose' ? 1.15 : 1;
    b.push([0, y, -0.04], [0, 0, 0], [s, s, s]);
    bx(b, [0.22, 0.24, 0.16], [0, 0.0, -0.08], fc); // neck
    bx(b, [0.2, 0.2, 0.22], [0, 0.04, -0.24], fc); // head
    bx(b, [0.14, 0.12, 0.14], [0, -0.03, -0.4], shade(fc, a === 'boar' ? 0.05 : 0.12)); // muzzle
    bx(b, [0.1, 0.05, 0.02], [0, -0.02, -0.475], PAL.ink); // nose
    for (const sx of [-1, 1]) {
      bx(b, [0.05, 0.05, 0.02], [sx * 0.06, 0.09, -0.355], PAL.paintWhite); // button eyes
      bx(b, [0.025, 0.025, 0.02], [sx * 0.06, 0.09, -0.365], PAL.ink);
      bx(b, [0.08, 0.04, 0.04], [sx * 0.13, 0.13, -0.18], shade(fc, -0.1), { rot: [0, 0, sx * 0.4] }); // ears
      if (a === 'elk') {
        b.push([sx * 0.08, 0.14, -0.2], [0, 0, -sx * 0.5]);
        b.box([0.03, 0.34, 0.03], [0, 0.17, 0], PAL.paintCream);
        for (let k = 0; k < 3; k++) b.box([0.025, 0.12, 0.025], [sx * 0.04, 0.1 + k * 0.08, -0.03], PAL.paintCream, { rot: [0, 0, sx * 0.7] });
        b.pop();
      } else if (a === 'moose') {
        b.push([sx * 0.18, 0.18, -0.2], [0, 0, -sx * 0.25]);
        b.box([0.24, 0.16, 0.03], [sx * 0.1, 0.06, 0], PAL.paintCream);
        for (let k = 0; k < 3; k++) b.box([0.025, 0.07, 0.025], [sx * (0.03 + k * 0.08), 0.17, 0], PAL.paintCream);
        b.pop();
      } else if (a === 'bison') {
        b.box([0.12, 0.035, 0.035], [sx * 0.15, 0.12, -0.24], PAL.paintCream, { rot: [0, 0, sx * 0.5] });
        b.box([0.24, 0.16, 0.2], [0, 0.18, -0.15], shade(fc, -0.15));
      } else if (a === 'jackalope') {
        b.box([0.04, 0.26, 0.03], [sx * 0.05, 0.24, -0.2], shade(fc, 0.1), { rot: [0, 0, -sx * 0.15] }); // long ears
        b.push([sx * 0.04, 0.14, -0.26], [0, 0, -sx * 0.4]);
        b.box([0.02, 0.18, 0.02], [0, 0.09, 0], PAL.paintCream);
        b.box([0.015, 0.06, 0.015], [sx * 0.02, 0.12, 0], PAL.paintCream, { rot: [0, 0, sx * 0.8] });
        b.pop();
      } else {
        b.box([0.02, 0.06, 0.02], [sx * 0.05, -0.08, -0.43], PAL.paintCream, { rot: [0, 0, sx * 0.3] }); // tusks
      }
    }
    bx(b, [0.06, 0.008, 0.01], [0, -0.07, -0.475], PAL.ink); // stitched smile
    b.pop();
    m.collider([0, y, -0.25 * s], [0.5 * s, 0.56, 0.5 * s], 'prop');
    return { material: 'cloth', breakable: true, interact: 'use', mount: 'wall', animal: a, hang_height_m: y, note: 'Squeaks when shot.' };
  },
});

const armour = def({
  id: 'furn_suit_of_armour',
  name: 'Suit of armour',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const st = vary(rng, PAL.steel, 0.04);
    const dk = shade(st, -0.25);
    bx(b, [0.6, 0.15, 0.5], [0, 0.075, 0], PAL.stoneGrey);
    for (const sx of [-1, 1]) {
      bx(b, [0.14, 0.12, 0.24], [sx * 0.11, 0.21, -0.03], dk);
      bx(b, [0.12, 0.42, 0.14], [sx * 0.11, 0.48, 0], st);
      bx(b, [0.14, 0.08, 0.16], [sx * 0.11, 0.72, -0.01], dk);
      bx(b, [0.13, 0.36, 0.15], [sx * 0.11, 0.94, 0], st);
      bx(b, [0.2, 0.12, 0.22], [sx * 0.23, 1.55, 0], dk); // pauldrons
      bx(b, [0.1, 0.5, 0.12], [sx * 0.27, 1.25, 0], st);
      bx(b, [0.11, 0.1, 0.13], [sx * 0.27, 0.97, -0.02], dk);
    }
    bx(b, [0.38, 0.12, 0.24], [0, 1.15, 0], dk);
    bx(b, [0.4, 0.42, 0.26], [0, 1.4, 0], st);
    bx(b, [0.04, 0.38, 0.02], [0, 1.4, -0.135], shade(st, 0.2));
    // helmet with visor slit and a plume
    bx(b, [0.24, 0.3, 0.26], [0, 1.78, 0], st);
    decal(b, 0.18, 0.025, [0, 1.8, -0.131], PAL.ink);
    bx(b, [0.03, 0.12, 0.2], [0, 1.96, 0], dk);
    bx(b, [0.06, 0.2, 0.08], [0, 2.02, 0.1], vary(rng, rng.pick([PAL.paintRed, PAL.paintNavy, PAL.paintMustard]), 0.05), { rot: [0.5, 0, 0] });
    // halberd in the right hand
    bx(b, [0.035, 2.2, 0.035], [-0.36, 1.1, -0.1], PAL.woodDark);
    extrude(b, [[0, 0], [0.18, 0.06], [0.18, 0.26], [0, 0.22]], 0.015, [-0.36, 1.9, -0.1], PAL.steel);
    bx(b, [0.03, 0.18, 0.015], [-0.36, 2.28, -0.1], PAL.steel);
    m.collider([0, 1.0, 0], [0.6, 2.0, 0.5], 'cover_high', undefined, 'metal');
    return { material: 'metal', breakable: true, destructible_hits: 12, interact: 'use', mass_kg: 30, note: 'Falls apart with a long clatter. Rarely contains a detective.' };
  },
});

const harp = def({
  id: 'furn_harp',
  name: 'Harp',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const gilt = vary(rng, PAL.gold, 0.05);
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    bx(b, [0.32, 0.12, 0.5], [0, 0.06, 0], gilt);
    bx(b, [0.08, 1.7, 0.08], [0, 0.95, -0.2], gilt); // column
    bx(b, [0.16, 0.2, 0.14], [0, 1.85, -0.2], gilt);
    // soundboard slants back from the base to the neck
    b.push([0, 0.12, 0.2], [-0.42, 0, 0]);
    b.box([0.18, 1.6, 0.14], [0, 0.8, 0], wood);
    b.box([0.04, 1.5, 0.02], [0, 0.8, -0.08], shade(wood, -0.2));
    b.pop();
    // neck from the column top to the soundboard top
    b.push([0, 1.6, -0.0], [0.55, 0, 0]);
    b.box([0.06, 0.08, 0.6], [0, 0.0, -0.0], gilt);
    b.pop();
    // strings
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const zb = 0.2 + Math.sin(0.42) * (0.1 + t * 1.4);
      const yb = 0.12 + Math.cos(0.42) * (0.1 + t * 1.4);
      const zt = -0.2 + t * 0.45;
      const yt = 1.78 - t * 0.2;
      const len = Math.hypot(zt - zb, yt - yb);
      b.push([0, (yb + yt) / 2, (zb + zt) / 2], [Math.atan2(zt - zb, yt - yb), 0, 0]);
      b.box([0.006, len, 0.006], [0, 0, 0], i % 3 === 0 ? PAL.signRed : PAL.paintCream);
      b.pop();
    }
    m.anchor('stand', [0.5, 0, 0.1], [0, Math.PI / 2, 0]);
    m.collider([0, 0.97, 0.1], [0.32, 1.94, 0.9], 'prop');
    return { material: 'wood', breakable: true, interact: 'play' };
  },
});

const champagneBucket = def({
  id: 'furn_champagne_bucket',
  name: 'Champagne bucket on a stand',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const c = vary(rng, silver, 0.04);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.push([Math.sin(a) * 0.1, 0.36, Math.cos(a) * 0.1], [0, a, 0]);
      b.box([0.02, 0.72, 0.02], [0, 0, 0], c, { rot: [-0.25, 0, 0] });
      b.pop();
    }
    tube(b, 0.14, 0.02, 6, [0, 0.4, 0], c);
    cyl(b, 0.12, 0.24, 8, [0, 0.62, 0], c, { rt: 0.14, cap: 0xdff0f6 });
    for (const sx of [-1, 1]) bx(b, [0.03, 0.05, 0.02], [sx * 0.15, 0.8, 0], c);
    b.push([0.02, 0.86, 0.02], [0.25, 0, -0.2]);
    cyl(b, 0.04, 0.14, 6, [0, -0.06, 0], 0x2f4d33);
    cyl(b, 0.04, 0.05, 6, [0, 0.08, 0], 0x2f4d33, { rt: 0.015 });
    cyl(b, 0.017, 0.05, 4, [0, 0.13, 0], PAL.gold);
    b.pop();
    for (let i = 0; i < 3; i++) bx(b, [0.05, 0.04, 0.05], [-0.06 + i * 0.04, 0.87, -0.05 + (i % 2) * 0.08], 0xe6f2f6, { rot: [0.3, i, 0] });
    m.collider([0, 0.45, 0], [0.3, 0.9, 0.3], 'prop');
    return { material: 'metal', breakable: false, interact: 'drink', mass_kg: 6 };
  },
});

const clocheTrolley = def({
  id: 'furn_cloche_trolley',
  name: 'Silver cloche on a trolley',
  category: CAT,
  defaults: { lift: 0 },
  variants: [{ id: 'reveal', name: 'Voila', options: { lift: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const W = 0.8, D = 0.5, H = 0.8;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      bx(b, [0.035, H, 0.035], [sx * (W / 2 - 0.03), H / 2 + 0.04, sz * (D / 2 - 0.03)], PAL.brass);
      bx(b, [0.03, 0.07, 0.07], [sx * (W / 2 - 0.03), 0.035, sz * (D / 2 - 0.03)], PAL.ink);
    }
    for (const y of [0.25, H]) bx(b, [W, 0.03, D], [0, y, 0], wood);
    bx(b, [0.03, 0.03, D], [W / 2 + 0.05, H - 0.05, 0], PAL.brass, { skip: 'b' }); // push handle
    decal(b, W - 0.1, D - 0.1, [0, H + 0.016, 0], PAL.paintWhite, 't');
    // platter and something under the lid (a modest roast)
    cyl(b, 0.22, 0.015, 6, [0, H + 0.016, 0], silver);
    bx(b, [0.2, 0.08, 0.12], [0, H + 0.07, 0], 0x8a4b2a);
    bx(b, [0.03, 0.03, 0.1], [0.12, H + 0.07, 0], PAL.paintWhite);
    for (let i = 0; i < 4; i++) bx(b, [0.04, 0.04, 0.04], [0.05 * i - 0.08, H + 0.05, i % 2 ? 0.1 : -0.1], PAL.paintGreen, { skip: 'b' });
    const cl = part(m, 'cloche', [0, H + 0.03, 0], (p) => {
      p.prism(0.2, 0.12, 8, [0, 0.06, 0], silver, { radiusTop: 0.15 });
      p.prism(0.15, 0.05, 8, [0, 0.145, 0], silver, { radiusTop: 0.06 });
      p.prism(0.025, 0.04, 6, [0, 0.19, 0], silver);
    });
    cl.position.y += o.lift * 0.35;
    m.anchor('stand', [0, 0, -0.55], [0, Math.PI, 0]);
    m.collider([0, (H + 0.2) / 2, 0], [W + 0.08, H + 0.2, D + 0.06], 'prop');
    return { material: 'metal', breakable: false, interact: 'eat', parts_note: 'cloche lifts +Y to reveal (0.35 m).' };
  },
});

const valetStand = def({
  id: 'furn_valet_stand',
  name: 'Valet stand with formal wear',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    bx(b, [0.5, 0.05, 0.4], [0, 0.025, 0], wood);
    bx(b, [0.05, 1.3, 0.05], [0, 0.65, 0.05], wood);
    bx(b, [0.45, 0.05, 0.05], [0, 1.3, 0.05], wood); // hanger
    bx(b, [0.4, 0.03, 0.04], [0, 0.55, -0.05], wood); // trouser bar
    // tailcoat
    bx(b, [0.46, 0.14, 0.2], [0, 1.24, 0.05], PAL.ink);
    bx(b, [0.4, 0.4, 0.16], [0, 1.0, 0.05], PAL.ink);
    for (const sx of [-1, 1]) bx(b, [0.14, 0.4, 0.06], [sx * 0.12, 0.62, 0.12], PAL.ink); // tails
    bx(b, [0.12, 0.3, 0.01], [0, 1.08, -0.031], PAL.paintWhite);
    bx(b, [0.08, 0.03, 0.01], [0, 1.2, -0.04], PAL.ink); // bow tie
    for (const sx of [-1, 1]) bx(b, [0.07, 0.25, 0.01], [sx * 0.09, 1.06, -0.035], shade(PAL.ink, 0.2), { rot: [0, 0, sx * 0.15] });
    // trousers over the bar
    bx(b, [0.34, 0.3, 0.02], [0, 0.42, -0.07], PAL.ink);
    // top hat on the peg and shoes on the base
    cyl(b, 0.025, 0.08, 4, [0, 1.3, 0.05], wood);
    cyl(b, 0.15, 0.015, 8, [0, 1.38, 0.05], PAL.ink);
    cyl(b, 0.095, 0.17, 6, [0, 1.395, 0.05], PAL.ink);
    for (const sx of [-1, 1]) bx(b, [0.09, 0.07, 0.24], [sx * 0.08, 0.085, -0.04], 0x1f1f22);
    m.collider([0, 0.78, 0.02], [0.5, 1.56, 0.4], 'prop');
    return { material: 'cloth', breakable: true, interact: 'use', note: 'Equipping this outfit raises suspicion that Cash is a gentleman.' };
  },
});

/** A writing desk buried in engraved invitations from the Plunkett agency. */
const invitationDesk = def({
  id: 'furn_invitation_desk',
  name: 'Writing desk stacked with engraved invitations',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, MAHOGANY);
    const W = 1.2, D = 0.6, H = 0.76;
    bx(b, [W, 0.05, D], [0, H - 0.025, 0], wood);
    decal(b, W - 0.2, D - 0.15, [0, H + 0.001, 0], PAL.paintGreen, 't');
    bx(b, [W - 0.1, 0.1, D - 0.06], [0, H - 0.1, 0], shade(wood, -0.1), { skip: 't' });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) turnedLeg(b, sx * (W / 2 - 0.05), sz * (D / 2 - 0.05), H - 0.05, 0.06, shade(wood, -0.1));
    // stacks of cream cards with gilt edges
    const r = rng.fork('cards');
    for (let s = 0; s < 5; s++) {
      const x = -0.45 + s * 0.2 + r.range(-0.03, 0.03), z = r.range(-0.1, 0.12);
      const n = r.int(2, 5);
      for (let i = 0; i < n; i++) {
        bx(b, [0.16, 0.025, 0.11], [x + r.range(-0.01, 0.01), H + 0.0125 + i * 0.026, z], i % 2 ? PAL.paintCream : 0xf3ead2, { rot: [0, r.range(-0.2, 0.2), 0], fc: { f: PAL.gold, r: PAL.gold, l: PAL.gold, k: PAL.gold } });
      }
    }
    // a card standing up for the camera, a wax seal and a quill
    bx(b, [0.2, 0.14, 0.01], [0.1, H + 0.09, 0.2], PAL.paintCream, { rot: [-0.2, 0, 0] });
    drawText(b, 'RSVP', { height: 0.035, center: [0.1, H + 0.1, 0.193], color: PAL.gold });
    cyl(b, 0.025, 0.01, 6, [0.35, H, -0.15], PAL.signRed);
    cyl(b, 0.01, 0.08, 4, [0.45, H, -0.15], PAL.woodDark);
    bx(b, [0.05, 0.05, 0.05], [0.42, H + 0.025, 0.15], PAL.ink);
    bx(b, [0.01, 0.22, 0.03], [0.44, H + 0.13, 0.15], PAL.paintWhite, { rot: [0.3, 0, -0.35] });
    m.anchor('chair', [0, 0, D / 2 + 0.25], [0, Math.PI, 0]);
    m.anchor('invitation', [0.1, H + 0.1, 0.2]);
    m.collider([0, (H + 0.2) / 2, 0], [W, H + 0.2, D], 'cover_low');
    return {
      material: 'wood', breakable: true, interact: 'read', footprint_m: [W, D],
      note: '"The Plunkett National Detective Agency requests the pleasure of your company." Writer sits at +Z.',
    };
  },
});

/** Velvet rope between brass posts; `posts` 2 to 6, spaced 1.4 m along X. */
const velvetRope = def({
  id: 'furn_velvet_rope',
  name: 'Velvet rope and posts',
  category: CAT,
  defaults: { posts: 2, spacing: 1.4 },
  variants: [{ id: 'line', name: 'Four posts', options: { posts: 4 } }],
  build({ o, rng, m, b }) {
    const n = Math.max(2, Math.min(6, o.posts));
    const sp = o.spacing;
    const brass = vary(rng, PAL.brass, 0.04);
    const rope = vary(rng, PAL.velvet, 0.05);
    const x0 = -((n - 1) * sp) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * sp;
      cyl(b, 0.16, 0.04, 8, [x, 0, 0], brass, { rt: 0.12 });
      cyl(b, 0.03, 0.86, 6, [x, 0.04, 0], brass);
      cyl(b, 0.05, 0.06, 6, [x, 0.9, 0], brass, { rt: 0.02 });
      if (i < n - 1) {
        // the sag, in three pieces
        const pts: [number, number][] = [[x + 0.04, 0.86], [x + sp * 0.3, 0.72], [x + sp * 0.7, 0.72], [x + sp - 0.04, 0.86]];
        for (let k = 0; k < 3; k++) {
          const [ax, ay] = pts[k]!, [bx2, by] = pts[k + 1]!;
          const len = Math.hypot(bx2 - ax, by - ay);
          b.push([(ax + bx2) / 2, (ay + by) / 2, 0], [0, 0, Math.atan2(by - ay, bx2 - ax)]);
          b.box([len + 0.02, 0.04, 0.04], [0, 0, 0], rope);
          b.pop();
        }
      }
    }
    m.collider([0, 0.47, 0], [(n - 1) * sp + 0.32, 0.94, 0.32], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', note: 'Not cover. Social barrier only; stepping over it costs Cover.' };
  },
});

export const fancyEntries: KitEntry<any>[] = [
  fourPoster, chaise, wingback, grandPiano, longTable, sideboard, drinksCabinet, globe, portrait, trophyHead, armour, harp,
  champagneBucket, clocheTrolley, valetStand, invitationDesk, velvetRope,
];
