import { PAL, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import {
  STOCKS, bottleLo, bx, cyl, decal, def, extrude, felt, goods, legs, part, ring, rod, vary, woodOf,
} from './lib';
import type { Stock } from './lib';

const CAT = 'furniture/shop';

/** Shop counter, any length. Customer on -Z, shopkeeper on +Z. */
const shopCounter = def({
  id: 'furn_shop_counter',
  name: 'Shop counter (generator)',
  category: CAT,
  budget: 'large',
  defaults: { length: 3, glassFront: false },
  variants: [
    { id: 'short', name: 'Short, 1.6 m', options: { length: 1.6 } },
    { id: 'glass', name: 'Glass-fronted', options: { glassFront: true } },
  ],
  build({ o, rng, m, b }) {
    const L = Math.max(1, o.length);
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodRed]);
    bx(b, [L, 0.1, 0.55], [0, 0.05, 0.02], shade(wood, -0.3));
    bx(b, [L - 0.04, 0.8, 0.55], [0, 0.5, 0.02], wood, { skip: 'k' });
    // shopkeeper side: open shelves
    bx(b, [L - 0.04, 0.8, 0.02], [0, 0.5, 0.29], shade(wood, -0.45), { skip: 'f' });
    for (const y of [0.35, 0.65]) bx(b, [L - 0.08, 0.02, 0.5], [0, y, 0.04], shade(wood, -0.1));
    const n = Math.max(2, Math.round(L / 0.6));
    const pw = (L - 0.06) / n;
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + 0.03 + pw * (i + 0.5);
      if (o.glassFront) {
        bx(b, [pw - 0.08, 0.36, 0.01], [x, 0.68, -0.26], PAL.glass, { skip: 'k' });
        bx(b, [pw - 0.08, 0.3, 0.015], [x, 0.3, -0.26], shade(wood, 0.1), { skip: 'k' });
      } else bx(b, [pw - 0.1, 0.62, 0.015], [x, 0.5, -0.26], shade(wood, 0.1), { skip: 'k' });
    }
    bx(b, [L + 0.08, 0.05, 0.66], [0, 0.925, 0], shade(wood, -0.15));
    // brown paper roll and twine at one end
    const ex = L / 2 - 0.25;
    for (const sx of [-1, 1]) bx(b, [0.03, 0.14, 0.04], [ex + sx * 0.2, 1.02, 0.15], PAL.iron);
    rod(b, 0.05, 0.38, 6, [ex, 1.05, 0.15], 0xb8936a);
    cyl(b, 0.04, 0.06, 6, [ex - 0.35, 0.95, 0.15], PAL.rope);
    if (rng.chance(0.7)) bx(b, [0.25, 0.05, 0.18], [-L / 2 + 0.3, 0.975, 0.05], PAL.woodPale); // ledger
    for (let i = 0; i < Math.floor(L / 0.9); i++) m.anchor(`stand_${i + 1}`, [-L / 2 + 0.45 + i * 0.9, 0, -0.6], [0, Math.PI, 0]);
    m.anchor('shopkeeper', [0, 0, 0.7]);
    m.anchor('register', [0, 0.95, 0.05]);
    m.collider([0, 0.475, 0], [L + 0.08, 0.95, 0.66], 'cover_low', undefined, o.glassFront ? 'glass' : 'wood');
    return { material: 'wood', breakable: false, interact: 'shop', footprint_m: [L, 0.66], height_m: 0.95 };
  },
});

/** Wall shelf unit with goods. stock: general, grocery, hardware, tailor, apothecary, saloon, ammo. */
const shelfUnit = def({
  id: 'furn_shelf_unit',
  name: 'Wall shelf unit with goods (generator)',
  category: CAT,
  budget: 'large',
  defaults: { width: 1.8, height: 2.2, shelves: 5, stock: 'general' as Stock },
  variants: STOCKS.filter((s) => s !== 'general').map((s) => ({ id: s, name: `Stock: ${s}`, options: { stock: s } })),
  build({ o, rng, m, b }) {
    const W = o.width, H = o.height, D = 0.36;
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodPale]);
    const back = shade(wood, -0.35);
    bx(b, [W, H, 0.02], [0, H / 2, D / 2 - 0.01], back, { skip: 'k' });
    for (const sx of [-1, 1]) bx(b, [0.04, H, D], [sx * (W / 2 - 0.02), H / 2, 0], wood);
    bx(b, [W + 0.08, 0.08, D + 0.04], [0, H + 0.04, 0], shade(wood, -0.15));
    bx(b, [W - 0.08, 0.12, 0.02], [0, 0.06, -D / 2 + 0.01], shade(wood, -0.2), { skip: 'k' });
    const n = Math.max(2, o.shelves);
    const gap = (H - 0.15) / n;
    // one goods allowance shared by every shelf so wide or tall units stay inside the 800 budget
    const goodsBudget = 760 - b.triangleCount - n * 10;
    const start = b.triangleCount;
    for (let i = 0; i < n; i++) {
      const y = 0.12 + i * gap;
      bx(b, [W - 0.08, 0.03, D - 0.02], [0, y, 0], wood, { skip: 'b' });
      const used = b.triangleCount - start - (i + 1) * 10;
      goods(b, rng.fork(`s${i}`), o.stock, -W / 2 + 0.04, W / 2 - 0.04, y + 0.015, -D / 2 + 0.03, D - 0.06, gap - 0.06, (goodsBudget - used) / (n - i));
    }
    m.anchor('stand', [0, 0, -0.7], [0, Math.PI, 0]);
    m.collider([0, (H + 0.08) / 2, 0], [W, H + 0.08, D + 0.04], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'shop', stock: o.stock, footprint_m: [W, D], mount: 'wall' };
  },
});

/** Glass display case. Glass reads as glints on an open frame so the goods stay visible. */
const displayCase = def({
  id: 'furn_display_case',
  name: 'Glass display case',
  category: CAT,
  defaults: { width: 1.4 },
  build({ o, rng, m, b }) {
    const W = o.width, D = 0.6;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    bx(b, [W, 0.7, D], [0, 0.35, 0], wood, { fc: { f: shade(wood, -0.1) } });
    bx(b, [W - 0.2, 0.4, 0.015], [0, 0.38, -D / 2 - 0.007], shade(wood, 0.08), { skip: 'k' });
    bx(b, [W - 0.06, 0.015, D - 0.06], [0, 0.71, 0], felt, { skip: 'b' });
    // frame posts and top rails
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, [0.03, 0.32, 0.03], [sx * (W / 2 - 0.015), 0.86, sz * (D / 2 - 0.015)], PAL.brass);
    for (const sz of [-1, 1]) bx(b, [W, 0.03, 0.03], [0, 1.03, sz * (D / 2 - 0.015)], PAL.brass);
    for (const sx of [-1, 1]) bx(b, [0.03, 0.03, D], [sx * (W / 2 - 0.015), 1.03, 0], PAL.brass);
    // glints
    for (const x of [-W * 0.3, W * 0.15]) {
      b.push([x, 0.87, -D / 2 + 0.01], [0, 0, 0.5]);
      decal(b, 0.03, 0.3, [0, 0, 0], 0xdff0f6);
      b.pop();
    }
    decal(b, 0.05, D * 0.8, [W * 0.1, 1.046, 0], 0xdff0f6, 't');
    // goods on felt: watches, knives, spectacles, a ring box
    for (let i = 0; i < 4; i++) {
      const x = -W / 2 + 0.2 + i * ((W - 0.4) / 3);
      const k = i % 3;
      if (k === 0) { cyl(b, 0.035, 0.012, 6, [x, 0.72, -0.1], PAL.gold); cyl(b, 0.035, 0.012, 6, [x, 0.72, 0.1], PAL.nickel); }
      else if (k === 1) { bx(b, [0.03, 0.015, 0.18], [x, 0.725, -0.05], PAL.woodDark, { rot: [0, 0.3, 0] }); bx(b, [0.025, 0.01, 0.14], [x + 0.06, 0.723, 0.08], PAL.steel, { rot: [0, -0.2, 0] }); }
      else { bx(b, [0.08, 0.05, 0.06], [x, 0.742, 0], PAL.velvet); bx(b, [0.12, 0.008, 0.02], [x, 0.722, -0.14], PAL.gold); }
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, 0.35, 0], [W, 0.7, D], 'cover_low', undefined, 'wood');
    m.collider([0, 0.875, 0], [W, 0.35, D], 'prop', undefined, 'glass');
    return { material: 'glass', breakable: true, destructible_hits: 1, cover_height_m: 0.7, interact: 'shop', footprint_m: [W, D], note: 'Glass faces are implied (glints); shatter VFX on hit, then contents are lootable.' };
  },
});

function rifleRackMeta(n: number, mount: string) {
  return {
    material: 'wood' as const, breakable: true, interact: 'shop' as const, slots: n, mount,
    slot_note: 'slot_N anchors hold a long gun by its grip origin; anchor -Z is the muzzle direction.',
  };
}

const gunRackWall = def({
  id: 'furn_gun_rack_wall',
  name: 'Gun rack, wall',
  category: CAT,
  defaults: { slots: 4 },
  build({ o, rng, m, b }) {
    const n = Math.max(1, Math.min(6, o.slots));
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodDark]);
    const H = 0.3 + n * 0.22;
    const y0 = 1.0;
    for (const sx of [-1, 1]) {
      bx(b, [0.12, H, 0.03], [sx * 0.5, y0 + H / 2, -0.015], wood);
      bx(b, [0.03, 0.04, 0.03], [sx * 0.5, y0 + H + 0.02, -0.015], shade(wood, -0.2));
    }
    bx(b, [0.92, H - 0.1, 0.02], [0, y0 + H / 2, -0.01], shade(wood, -0.3), { skip: 'k' });
    bx(b, [1.2, 0.1, 0.03], [0, y0 + H - 0.05, -0.015], shade(wood, 0.08));
    bx(b, [1.2, 0.1, 0.03], [0, y0 + 0.05, -0.015], shade(wood, 0.08));
    for (let i = 0; i < n; i++) {
      const y = y0 + 0.2 + i * 0.22;
      for (const sx of [-1, 1]) {
        bx(b, [0.04, 0.03, 0.1], [sx * 0.5, y, -0.08], shade(wood, -0.15));
        bx(b, [0.04, 0.05, 0.02], [sx * 0.5, y + 0.03, -0.12], shade(wood, -0.15));
      }
      m.anchor(`slot_${i + 1}`, [0.1, y + 0.04, -0.08], [0, -Math.PI / 2, 0]);
    }
    m.collider([0, y0 + H / 2, -0.06], [1.2, H, 0.12], 'prop');
    return rifleRackMeta(n, 'wall');
  },
});

const gunRackFloor = def({
  id: 'furn_gun_rack_floor',
  name: 'Gun rack, floor standing',
  category: CAT,
  defaults: { slots: 6 },
  build({ o, rng, m, b }) {
    const n = Math.max(2, Math.min(10, o.slots));
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodDark]);
    const W = n * 0.13 + 0.16;
    bx(b, [W, 0.12, 0.34], [0, 0.06, 0], shade(wood, -0.2));
    bx(b, [W, 0.03, 0.3], [0, 0.135, 0], wood);
    for (const sx of [-1, 1]) bx(b, [0.06, 1.25, 0.1], [sx * (W / 2 - 0.03), 0.625, 0.1], wood);
    // notched upper bar
    bx(b, [W, 0.08, 0.06], [0, 1.0, 0.12], wood);
    for (let i = 0; i <= n; i++) bx(b, [0.035, 0.08, 0.12], [-W / 2 + 0.08 + i * 0.13 - 0.065, 1.0, 0.06], shade(wood, -0.1));
    bx(b, [W + 0.04, 0.05, 0.14], [0, 1.27, 0.1], shade(wood, -0.2));
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.08 + i * 0.13;
      bx(b, [0.05, 0.02, 0.12], [x, 0.155, 0.0], shade(wood, -0.4), { skip: 'b' });
      m.anchor(`slot_${i + 1}`, [x, 0.45, 0.02], [Math.PI / 2, 0, 0]);
    }
    m.collider([0, 0.65, 0.03], [W + 0.04, 1.3, 0.34], 'prop');
    return { ...rifleRackMeta(n, 'floor'), slot_note: 'slot_N: rifle stands butt-down, muzzle up (+Y); anchor sits about 0.3 m above the butt.' };
  },
});

const ammoShelf = def({
  id: 'furn_ammo_shelf',
  name: 'Ammunition shelf',
  category: CAT,
  budget: 'large',
  defaults: {},
  build({ rng, m, b }) {
    const W = 1.2, H = 1.6, D = 0.32;
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    bx(b, [W, H, 0.02], [0, H / 2, D / 2 - 0.01], shade(wood, -0.35), { skip: 'k' });
    for (const sx of [-1, 1]) bx(b, [0.04, H, D], [sx * (W / 2 - 0.02), H / 2, 0], wood);
    for (let i = 0; i < 4; i++) {
      const y = 0.1 + i * 0.36;
      bx(b, [W - 0.08, 0.03, D - 0.02], [0, y, 0], wood, { skip: 'b' });
      goods(b, rng.fork(`a${i}`), 'ammo', -W / 2 + 0.04, W / 2 - 0.04, y + 0.015, -D / 2 + 0.03, D - 0.06, 0.25);
    }
    bx(b, [W + 0.06, 0.22, 0.03], [0, H + 0.1, 0.13], PAL.paintCream);
    drawText(b, 'CARTRIDGES', { height: 0.11, center: [0, H + 0.1, 0.113], color: PAL.signRed, maxWidth: W - 0.1 });
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, H / 2 + 0.1, 0], [W, H + 0.2, D], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'shop', mount: 'wall', note: 'Boxes are generic dressing; the weapons area owns real ammunition models.' };
  },
});

/** Ornate brass cash register. Sits on a counter: origin at its base centre. Drawer slides -Z. */
const cashRegister = def({
  id: 'furn_cash_register',
  name: 'Cash register',
  category: CAT,
  defaults: { drawerOpen: 0 },
  variants: [{ id: 'open', name: 'Drawer open', options: { drawerOpen: 1 } }],
  build({ o, rng, m, b }) {
    const c = vary(rng, PAL.brass, 0.05);
    const dk = shade(c, -0.3);
    bx(b, [0.42, 0.1, 0.4], [0, 0.05, 0.02], dk);
    bx(b, [0.4, 0.18, 0.34], [0, 0.19, 0.04], c);
    b.push([0, 0.3, -0.06], [-0.6, 0, 0]);
    bx(b, [0.38, 0.12, 0.18], [0, 0, 0], c, { fc: { t: dk } });
    b.pop();
    b.push([0, 0.3, -0.06], [-0.6, 0, 0]);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) decal(b, 0.03, 0.03, [-0.14 + k * 0.056, 0.062, -0.05 + r * 0.05], PAL.paintCream, 't');
    b.pop();
    bx(b, [0.34, 0.16, 0.12], [0, 0.36, 0.13], c);
    bx(b, [0.2, 0.08, 0.01], [0, 0.42, 0.065], PAL.paintCream, { skip: 'k' });
    drawText(b, '$1.25', { height: 0.04, center: [0, 0.42, 0.058], color: PAL.ink, maxWidth: 0.18 });
    bx(b, [0.3, 0.06, 0.04], [0, 0.47, 0.13], dk, { rot: [0, 0, 0] });
    rod(b, 0.012, 0.12, 4, [0.26, 0.2, 0.1], PAL.nickel); // crank
    bx(b, [0.04, 0.04, 0.04], [0.32, 0.2, 0.08], PAL.woodDark);
    part(m, 'drawer', [0, 0.05, -0.18], (p) => {
      p.box([0.38, 0.08, 0.36], [0, 0, 0.18], shade(c, -0.15));
      p.box([0.34, 0.01, 0.3], [0, 0.04, 0.18], PAL.woodDark);
      for (let i = 0; i < 4; i++) p.box([0.07, 0.012, 0.08], [-0.12 + i * 0.08, 0.045, 0.12], i % 2 ? PAL.nickel : 0x8fae7a);
      p.box([0.08, 0.02, 0.02], [0, 0, -0.005], PAL.ink);
    }).position.z -= o.drawerOpen * 0.25;
    m.anchor('stand', [0, 0, -0.5], [0, Math.PI, 0]);
    m.collider([0, 0.25, 0.02], [0.42, 0.5, 0.4], 'prop');
    return { material: 'metal', breakable: false, interact: 'loot', mass_kg: 25, mount: 'counter', parts_note: 'drawer slides -Z up to 0.25 m; ka-ching.' };
  },
});

const scales = def({
  id: 'furn_scales',
  name: 'Counter balance scales',
  category: CAT,
  defaults: { tilt: 0 },
  build({ o, rng, m, b }) {
    const c = vary(rng, PAL.brass, 0.05);
    bx(b, [0.42, 0.05, 0.2], [0, 0.025, 0], PAL.woodDark);
    cyl(b, 0.02, 0.32, 6, [0, 0.05, 0], c);
    cyl(b, 0.04, 0.04, 6, [0, 0.37, 0], c, { rt: 0.02 });
    const beam = part(m, 'beam', [0, 0.38, 0], (p) => {
      p.box([0.44, 0.02, 0.02], [0, 0, 0], c);
      p.box([0.012, 0.1, 0.012], [0, 0.05, 0], PAL.ink);
      for (const sx of [-1, 1]) {
        for (const dz of [-0.04, 0.04]) p.box([0.006, 0.16, 0.006], [sx * 0.2, -0.08, dz], PAL.iron);
        p.prism(0.08, 0.025, 8, [sx * 0.2, -0.17, 0], c, { radiusTop: 0.09 });
      }
    });
    beam.rotation.z = o.tilt;
    // weights
    for (let i = 0; i < 3; i++) cyl(b, 0.02 - i * 0.004, 0.03 - i * 0.006, 6, [-0.17 + i * 0.04, 0.05, 0.07], PAL.iron);
    m.collider([0, 0.25, 0], [0.62, 0.5, 0.22], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', mass_kg: 6, mount: 'counter', parts_note: 'beam tilts about Z' };
  },
});

function heavyChair(b: Parameters<typeof bx>[0], leather: number, metal: number, seatY: number): void {
  // pedestal
  cyl(b, 0.28, 0.06, 8, [0, 0, 0], metal, { rt: 0.24 });
  cyl(b, 0.09, seatY - 0.2, 8, [0, 0.06, 0], metal);
  bx(b, [0.56, 0.12, 0.5], [0, seatY - 0.08, 0], shade(metal, -0.2));
  // seat, back, arms
  bx(b, [0.52, 0.1, 0.5], [0, seatY - 0.01, 0], leather);
  for (const sx of [-1, 1]) {
    bx(b, [0.08, 0.06, 0.5], [sx * 0.3, seatY + 0.2, -0.02], shade(leather, -0.15));
    bx(b, [0.05, 0.2, 0.05], [sx * 0.3, seatY + 0.08, -0.2], metal);
  }
}

const barberChair = def({
  id: 'furn_barber_chair',
  name: 'Barber chair',
  category: CAT,
  defaults: { recline: 0 },
  build({ o, rng, m, b }) {
    const leather = vary(rng, rng.pick([PAL.velvet, PAL.leather, PAL.paintRed]), 0.05);
    const metal = vary(rng, rng.pick([PAL.nickel, PAL.brass, PAL.iron]), 0.04);
    const sy = 0.55;
    heavyChair(b, leather, metal, sy);
    // footrest
    bx(b, [0.05, 0.05, 0.3], [0, 0.32, -0.38], metal, { rot: [0.5, 0, 0] });
    bx(b, [0.4, 0.03, 0.14], [0, 0.22, -0.5], metal, { fc: { t: PAL.ironDark } });
    const back = part(m, 'back', [0, sy + 0.04, 0.23], (p) => {
      p.box([0.5, 0.62, 0.1], [0, 0.31, 0.02], leather);
      p.box([0.24, 0.14, 0.1], [0, 0.72, 0.02], shade(leather, 0.1));
      p.box([0.04, 0.12, 0.04], [0, 0.62, 0.08], metal);
      p.box([0.52, 0.04, 0.12], [0, 0.0, 0.02], metal);
    });
    back.rotation.x = 0.15 + o.recline * 0.9;
    m.anchor('seat', [0, sy + 0.04, 0]);
    m.anchor('stand', [0.35, 0, 0.55], [0, Math.PI * 0.75, 0]);
    m.collider([0, 0.55, 0.02], [0.64, 1.1, 0.7], 'prop');
    return { material: 'metal', breakable: false, interact: 'sit', seat_height_m: sy, parts_note: 'back reclines about X (0.15 upright to ~1.05 for a shave).' };
  },
});

const dentistChair = def({
  id: 'furn_dentist_chair',
  name: "Dentist's chair with treadle drill",
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const leather = vary(rng, rng.pick([PAL.paintGreen, PAL.paintNavy, PAL.velvet]), 0.05);
    const metal = PAL.nickel;
    const sy = 0.55;
    heavyChair(b, leather, PAL.iron, sy);
    bx(b, [0.5, 0.68, 0.1], [0, sy + 0.36, 0.27], leather, { rot: [-0.25, 0, 0] });
    bx(b, [0.2, 0.12, 0.12], [0, sy + 0.78, 0.38], shade(leather, 0.1));
    bx(b, [0.36, 0.04, 0.12], [0, 0.25, -0.38], PAL.iron, { fc: { t: PAL.ironDark } });
    // tray arm
    cyl(b, 0.02, 0.6, 4, [0.42, sy + 0.2, 0.1], metal);
    bx(b, [0.26, 0.02, 0.18], [0.42, sy + 0.81, -0.0], metal);
    for (let i = 0; i < 3; i++) decal(b, 0.012, 0.1, [0.36 + i * 0.05, sy + 0.821, -0.02], PAL.steel, 't');
    // treadle drill on its own stand
    const dx = -0.6;
    bx(b, [0.3, 0.04, 0.3], [dx, 0.02, 0.1], PAL.iron);
    bx(b, [0.22, 0.03, 0.12], [dx, 0.08, -0.02], PAL.ironDark, { rot: [0.25, 0, 0] });
    cyl(b, 0.025, 1.2, 4, [dx, 0.04, 0.18], PAL.iron);
    b.push([dx, 0.55, 0.18], [0, 0, Math.PI / 2]);
    b.prism(0.22, 0.03, 8, [0, 0, 0], PAL.ironDark);
    b.pop();
    bx(b, [0.03, 0.03, 0.5], [dx + 0.18, 1.2, 0.0], metal, { rot: [0.6, 0, 0] });
    bx(b, [0.02, 0.02, 0.4], [dx + 0.3, 1.18, -0.25], metal, { rot: [-0.4, 0.5, 0] });
    m.anchor('seat', [0, sy + 0.04, 0]);
    m.anchor('stand', [0.45, 0, -0.35], [0, Math.PI * 0.6, 0]);
    m.collider([0, 0.6, 0.05], [0.64, 1.2, 0.8], 'prop');
    m.collider([dx, 0.62, 0.1], [0.36, 1.25, 0.36], 'prop');
    return { material: 'metal', breakable: false, interact: 'sit', seat_height_m: sy };
  },
});

const examTable = def({
  id: 'furn_exam_table',
  name: 'Examination table',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    const pad = vary(rng, rng.pick([PAL.leather, PAL.paintCream, PAL.paintSage]), 0.04);
    const L = 1.85, Wd = 0.65, H = 0.8;
    bx(b, [Wd, 0.06, L], [0, H - 0.1, 0], wood);
    legs(b, Wd, L, H - 0.13, 0.06, shade(wood, -0.1), 0.02);
    bx(b, [Wd - 0.08, 0.03, L - 0.1], [0, 0.25, 0], shade(wood, -0.15));
    bx(b, [Wd - 0.02, 0.09, L - 0.45], [0, H - 0.025, -0.2], pad);
    bx(b, [Wd - 0.02, 0.09, 0.42], [0, H + 0.09, L / 2 - 0.25], pad, { rot: [-0.45, 0, 0] });
    bx(b, [0.5, 0.004, 0.3], [0, H + 0.022, -0.5], PAL.paintWhite);
    // step
    bx(b, [0.4, 0.22, 0.25], [Wd / 2 + 0.25, 0.11, -0.3], shade(wood, -0.05));
    m.anchor('lie', [0, H + 0.05, 0], [0, 0, 0]);
    m.anchor('stand', [Wd / 2 + 0.4, 0, 0.3], [0, -Math.PI / 2, 0]);
    m.collider([0, H / 2, 0], [Wd, H + 0.05, L], 'cover_low');
    m.collider([Wd / 2 + 0.25, 0.11, -0.3], [0.4, 0.22, 0.25], 'prop');
    return { material: 'wood', breakable: false, interact: 'use', footprint_m: [Wd + 0.5, L] };
  },
});

const medicineCabinet = def({
  id: 'furn_medicine_cabinet',
  name: 'Medicine cabinet',
  category: CAT,
  budget: 'large',
  over: 'Two glazed doors as moving parts plus a fully stocked interior visible through them.',
  defaults: { hang: 1.2, doorsOpen: 0 },
  variants: [{ id: 'open', name: 'Doors open', options: { doorsOpen: 1 } }],
  build({ o, rng, m, b }) {
    const W = 0.8, H = 0.9, D = 0.22, y = o.hang;
    const wood = vary(rng, rng.pick([PAL.paintWhite, PAL.paintCream, PAL.woodHoney]), 0.04);
    bx(b, [W, H, D], [0, y + H / 2, -D / 2], wood, { skip: 'f', fc: { k: wood } });
    bx(b, [W - 0.06, H - 0.06, 0.01], [0, y + H / 2, -0.01], shade(PAL.paintNavy, 0.1), { skip: 'k' });
    for (let i = 0; i < 3; i++) {
      const sy = y + 0.04 + i * 0.28;
      bx(b, [W - 0.06, 0.02, D - 0.04], [0, sy, -D / 2], shade(wood, -0.1));
      let x = -W / 2 + 0.07;
      const r = rng.fork(`m${i}`);
      while (x < W / 2 - 0.07) {
        bottleLo(b, [x, sy + 0.01, -D / 2], r.pick([0x4f79a8, 0x6b4a22, 0x7a4a6a, 0x3f8f8a, 0xa24b3a]), PAL.paintWhite, 0.05, r.range(0.08, 0.14), r.chance(0.4));
        x += r.range(0.08, 0.12);
      }
    }
    bx(b, [W + 0.04, 0.05, D + 0.03], [0, y + H + 0.025, -D / 2 - 0.01], shade(wood, -0.15));
    bx(b, [0.4, 0.12, 0.02], [0, y + H + 0.11, -0.03], wood);
    drawText(b, 'TONICS', { height: 0.07, center: [0, y + H + 0.11, -0.041], color: PAL.signRed, maxWidth: 0.36 });
    for (const sx of [-1, 1]) {
      const door = part(m, sx < 0 ? 'door_l' : 'door_r', [sx * W / 2, y, -D], (p) => {
        const dw = W / 2;
        p.box([0.04, H, 0.025], [-sx * 0.02, H / 2, 0], wood);
        p.box([0.04, H, 0.025], [-sx * (dw - 0.02), H / 2, 0], wood);
        p.box([dw - 0.08, 0.05, 0.025], [-sx * dw / 2, 0.025, 0], wood);
        p.box([dw - 0.08, 0.05, 0.025], [-sx * dw / 2, H - 0.025, 0], wood);
        p.box([0.02, H * 0.5, 0.005], [-sx * dw * 0.4, H / 2, -0.006], 0xdff0f6, { rot: [0, 0, 0.4] });
        p.box([0.02, 0.06, 0.03], [-sx * (dw - 0.03), H / 2, -0.02], PAL.brass);
      });
      door.rotation.y = -sx * o.doorsOpen * 1.7;
    }
    m.collider([0, y + H / 2, -D / 2], [W, H, D], 'prop');
    return { material: 'glass', breakable: true, interact: 'loot', mount: 'wall', hang_height_m: y };
  },
});

/** Upright display coffins against the wall, toe-pincher shape. One has its lid ajar. */
const coffins = def({
  id: 'furn_coffin_display',
  name: "Undertaker's display coffins",
  category: CAT,
  budget: 'large',
  defaults: { count: 3, lidOpen: 0.5 },
  build({ o, rng, m, b }) {
    const n = Math.max(1, Math.min(5, o.count));
    const shape: [number, number][] = [[-0.15, 0], [0.15, 0], [0.28, 1.4], [0.2, 1.9], [-0.2, 1.9], [-0.28, 1.4]];
    const woods = [PAL.woodPale, PAL.woodWarm, PAL.woodDark, PAL.woodRed, PAL.paintNavy];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.7;
      const col = vary(rng, woods[i % woods.length]!, 0.04);
      const tilt = 0.08;
      b.push([x, 0.04, 0], [tilt, 0, 0]);
      extrude(b, shape, 0.28, [0, 0, -0.3], col, shade(col, 0.05));
      b.pop();
      bx(b, [0.3, 0.04, 0.3], [x, 0.02, -0.3], shade(col, -0.3));
      // price tag on a string
      bx(b, [0.16, 0.09, 0.005], [x, 1.25, -0.37], PAL.paintCream);
      drawText(b, `$${[8, 12, 25, 40, 3][i]}`, { height: 0.05, center: [x, 1.25, -0.374], color: PAL.ink, maxWidth: 0.14 });
      if (i === n - 1) {
        // last one has a hinged lid (shown ajar)
        const lid = part(m, 'lid', [x + 0.28, 0.04, -0.46], (p) => {
          p.push([-0.28, 0, 0], [tilt, 0, 0]);
          extrude(p, shape, 0.04, [0, 0, -0.02], shade(col, 0.1));
          p.box([0.04, 0.04, 0.03], [-0.15, 1.0, -0.05], PAL.brass);
          p.pop();
        });
        lid.rotation.y = -o.lidOpen;
      } else {
        bx(b, [0.05, 0.05, 0.02], [x + 0.12, 1.0, -0.37], PAL.brass);
      }
    }
    const W = n * 0.66;
    m.collider([0, 0.95, -0.25], [W, 1.9, 0.5], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'open', mount: 'wall', note: 'The open one is a hiding spot. Lid part rotates about Y at its hinge.' };
  },
});

/** Hand press with sliding bed and a platen that lowers. */
const printingPress = def({
  id: 'furn_printing_press',
  name: 'Printing press',
  category: CAT,
  budget: 'large',
  defaults: { platenDown: 0 },
  build({ o, rng, m, b }) {
    const iron = vary(rng, PAL.ironDark, 0.06);
    const trim = PAL.gold;
    // the rails / bed run front to back
    for (const sx of [-1, 1]) {
      bx(b, [0.08, 0.75, 0.08], [sx * 0.35, 0.375, -0.7], PAL.woodDark);
      bx(b, [0.08, 0.75, 0.08], [sx * 0.35, 0.375, 0.6], PAL.woodDark);
      bx(b, [0.06, 0.06, 1.5], [sx * 0.3, 0.78, -0.05], iron);
    }
    bx(b, [0.6, 0.06, 0.6], [0, 0.84, -0.45], shade(iron, 0.15)); // bed
    bx(b, [0.46, 0.02, 0.46], [0, 0.88, -0.45], PAL.ink); // type forme
    bx(b, [0.5, 0.02, 0.5], [0, 0.9, -0.95], PAL.woodPale, { rot: [-0.9, 0, 0] }); // tympan, open
    // the frame (staple)
    for (const sx of [-1, 1]) {
      bx(b, [0.12, 1.1, 0.2], [sx * 0.4, 0.95, 0.15], iron);
      bx(b, [0.05, 0.5, 0.01], [sx * 0.4, 1.0, 0.04], trim, { skip: 'k' });
    }
    bx(b, [0.95, 0.24, 0.24], [0, 1.6, 0.15], iron);
    drawText(b, 'TERRITORIAL', { height: 0.06, center: [0, 1.6, 0.025], color: trim, maxWidth: 0.7 });
    bx(b, [0.95, 0.12, 0.24], [0, 0.5, 0.15], iron);
    // eagle-ish counterweight ornament, our own: a brass star
    b.push([0, 1.85, 0.15], [0, 0, Math.PI / 4]);
    b.box([0.14, 0.14, 0.05], [0, 0, 0], trim);
    b.pop();
    // handle (devil's tail)
    bx(b, [0.05, 0.05, 0.55], [0.48, 1.3, -0.15], PAL.steel, { rot: [0, -0.5, 0] });
    bx(b, [0.06, 0.12, 0.06], [0.62, 1.3, -0.38], PAL.woodHoney);
    cyl(b, 0.05, 0.3, 6, [0, 1.18, 0.15], PAL.steel);
    const platen = part(m, 'platen', [0, 1.13, 0.15], (p) => p.box([0.55, 0.08, 0.5], [0, -0.04, 0], shade(iron, 0.2)));
    platen.position.y -= o.platenDown * 0.12;
    m.anchor('stand', [0.7, 0, -0.3], [0, -Math.PI / 2, 0]);
    m.collider([0, 0.95, -0.05], [1.0, 1.9, 1.5], 'cover_high');
    return { material: 'metal', breakable: false, interact: 'use', footprint_m: [1.0, 1.5], parts_note: 'platen slides down 0.12 m when the handle is pulled.' };
  },
});

const typeCabinet = def({
  id: 'furn_type_cabinet',
  name: 'Type cabinet with case',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    const W = 1.0, H = 1.05, D = 0.6;
    bx(b, [W, H, D], [0, H / 2, 0], wood, { skip: 'f' });
    decal(b, W - 0.04, H - 0.04, [0, H / 2, -D / 2 + 0.01], shade(wood, -0.4));
    for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) {
      const x = -W / 4 + c * (W / 2), y = 0.1 + r * 0.115;
      decal(b, W / 2 - 0.05, 0.1, [x, y, -D / 2 + 0.005], shade(wood, 0.06));
      decal(b, 0.08, 0.025, [x, y, -D / 2], PAL.brass);
    }
    // slanted case on top, compartments as a grid of colours
    b.push([0, H + 0.08, 0.05], [-0.35, 0, 0]);
    b.box([W, 0.06, 0.5], [0, 0, 0], shade(wood, -0.1));
    for (let i = 0; i < 6; i++) b.box([W - 0.04, 0.008, 0.01], [0, 0.034, -0.2 + i * 0.08], shade(wood, 0.15));
    for (let i = 0; i < 8; i++) b.box([0.01, 0.008, 0.46], [-W / 2 + 0.06 + i * 0.125, 0.034, 0], shade(wood, 0.15));
    b.pop();
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, H / 2 + 0.08, 0], [W, H + 0.16, D], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'use' };
  },
});

const telegraphDesk = def({
  id: 'furn_telegraph_desk',
  name: 'Telegraph desk with key and sounder',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodHoney]);
    const W = 1.2, D = 0.6, H = 0.76;
    bx(b, [W, 0.04, D], [0, H - 0.02, 0], wood);
    bx(b, [0.4, H - 0.04, D - 0.04], [W / 2 - 0.22, (H - 0.04) / 2, 0], shade(wood, -0.1));
    for (let i = 0; i < 3; i++) decal(b, 0.05, 0.02, [W / 2 - 0.22, 0.6 - i * 0.22, -D / 2 - 0.005], PAL.brass);
    bx(b, [0.05, H - 0.04, 0.05], [-W / 2 + 0.03, (H - 0.04) / 2, -D / 2 + 0.03], shade(wood, -0.1));
    bx(b, [0.05, H - 0.04, 0.05], [-W / 2 + 0.03, (H - 0.04) / 2, D / 2 - 0.03], shade(wood, -0.1));
    // back riser with pigeonholes
    bx(b, [W, 0.35, 0.2], [0, H + 0.175, D / 2 - 0.1], wood, { skip: 'b' });
    for (let i = 0; i < 5; i++) decal(b, 0.18, 0.12, [-0.4 + i * 0.2, H + 0.2, D / 2 - 0.201], shade(wood, -0.4));
    // key
    bx(b, [0.12, 0.02, 0.18], [-0.15, H + 0.01, -0.12], PAL.woodDark);
    bx(b, [0.02, 0.015, 0.14], [-0.15, H + 0.035, -0.13], PAL.brass, { rot: [0.08, 0, 0] });
    cyl(b, 0.02, 0.01, 6, [-0.15, H + 0.04, -0.2], PAL.ink);
    // sounder
    bx(b, [0.16, 0.02, 0.12], [0.08, H + 0.01, -0.02], PAL.woodDark);
    cyl(b, 0.022, 0.06, 6, [0.04, H + 0.02, -0.02], PAL.copper);
    cyl(b, 0.022, 0.06, 6, [0.1, H + 0.02, -0.02], PAL.copper);
    bx(b, [0.18, 0.015, 0.02], [0.07, H + 0.095, -0.02], PAL.brass);
    // battery jars and wire
    for (let i = 0; i < 2; i++) {
      cyl(b, 0.045, 0.12, 5, [-0.45 + i * 0.11, H, 0.05], PAL.glass);
      bx(b, [0.02, 0.04, 0.02], [-0.45 + i * 0.11, H + 0.14, 0.05], PAL.ironDark);
    }
    bx(b, [0.5, 0.006, 0.006], [-0.15, H + 0.005, 0.05], PAL.copper);
    bx(b, [0.2, 0.005, 0.28], [0.35, H + 0.003, -0.08], PAL.paintWhite, { rot: [0, 0.15, 0] });
    m.anchor('stand', [-0.15, 0, -0.65], [0, Math.PI, 0]);
    m.anchor('chair', [-0.15, 0, -0.45]);
    m.collider([0, H / 2 + 0.1, 0], [W, H + 0.2, D], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'use', footprint_m: [W, D], note: 'Put a chair at the chair anchor; the key is at x -0.15.' };
  },
});

const pigeonholes = def({
  id: 'furn_pigeonholes',
  name: 'Post office pigeonholes',
  category: CAT,
  budget: 'large',
  defaults: { cols: 6, rows: 5 },
  build({ o, rng, m, b }) {
    const C = o.cols, R = o.rows, cw = 0.2, rh = 0.16, D = 0.3;
    const W = C * cw + 0.04, H = R * rh + 0.04;
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm]);
    const base = 0.9;
    bx(b, [W + 0.04, base, D + 0.05], [0, base / 2, 0], shade(wood, -0.15));
    bx(b, [W + 0.1, 0.04, D + 0.1], [0, base + 0.02, 0], shade(wood, -0.25));
    const y0 = base + 0.04;
    bx(b, [W, H, 0.02], [0, y0 + H / 2, D / 2 - 0.01], shade(wood, -0.45), { skip: 'k' });
    for (let c = 0; c <= C; c++) bx(b, [0.02, H, D], [-W / 2 + 0.02 + c * cw, y0 + H / 2, 0], wood, { skip: 'k' });
    for (let r = 0; r <= R; r++) bx(b, [W, 0.02, D], [0, y0 + 0.02 + r * rh, 0], wood, { skip: 'k' });
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) {
      if (!rng.chance(0.45)) continue;
      const x = -W / 2 + 0.02 + (c + 0.5) * cw;
      const y = y0 + 0.03 + r * rh;
      bx(b, [0.15, 0.08, 0.2], [x, y + 0.04, 0.0], rng.chance(0.3) ? 0xd8c8a0 : PAL.paintWhite, { rot: [0, 0, rng.range(-0.15, 0.15)], skip: 'k' });
    }
    bx(b, [W + 0.1, 0.06, D + 0.06], [0, y0 + H + 0.03, 0], shade(wood, -0.2));
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, (y0 + H + 0.06) / 2, 0], [W + 0.1, y0 + H + 0.06, D + 0.1], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'read', mount: 'wall', cubbies: C * R };
  },
});

/** Brick forge with hood, coal bed and a lever bellows. */
const forge = def({
  id: 'furn_forge',
  name: "Blacksmith's forge with bellows",
  category: CAT,
  budget: 'large',
  defaults: { bellows: 0 },
  build({ o, rng, m, b }) {
    const brick = vary(rng, rng.pick([PAL.brickRed, PAL.brickBrown, PAL.stoneGrey]), 0.05);
    const W = 1.3, D = 1.0, H = 0.8;
    bx(b, [W, H, D], [0, H / 2, 0], brick);
    for (let r = 0; r < 4; r++) bx(b, [W + 0.01, 0.015, D + 0.01], [0, 0.18 + r * 0.18, 0], shade(brick, -0.2), { skip: 'b' });
    bx(b, [W + 0.06, 0.06, D + 0.06], [0, H + 0.03, 0], shade(brick, -0.25));
    bx(b, [0.6, 0.03, 0.5], [0, H + 0.075, -0.05], PAL.coal);
    for (let i = 0; i < 5; i++) bx(b, [0.12, 0.04, 0.1], [rng.range(-0.18, 0.18), H + 0.1, rng.range(-0.2, 0.1)], i % 2 ? 0xf08a3a : 0xffc65a, { rot: [0, rng.range(0, 1.5), 0] });
    // hood and chimney
    b.push([0, 1.55, 0.25]);
    b.prism(0.62, 0.55, 4, [0, 0, 0], PAL.iron, { radiusTop: 0.22, phase: Math.PI / 4 });
    b.pop();
    bx(b, [0.28, 1.0, 0.28], [0, 2.3, 0.25], PAL.ironDark);
    for (const sx of [-1, 1]) bx(b, [0.05, 0.6, 0.05], [sx * 0.45, H + 0.3, 0.45], PAL.iron);
    // tools on the side
    bx(b, [0.02, 0.6, 0.02], [W / 2 + 0.03, 0.6, -0.2], PAL.ironDark, { rot: [0, 0, 0.1] });
    bx(b, [0.02, 0.55, 0.02], [W / 2 + 0.03, 0.6, -0.1], PAL.ironDark, { rot: [0, 0, 0.1] });
    // quench tub
    cyl(b, 0.25, 0.45, 8, [-W / 2 - 0.35, 0, -0.2], PAL.woodWeathered);
    cyl(b, 0.23, 0.01, 8, [-W / 2 - 0.35, 0.42, -0.2], PAL.glassDark);
    // bellows: frame plus a hinged top board
    const bx0 = W / 2 + 0.45;
    bx(b, [0.08, 0.6, 0.08], [bx0, 0.3, 0.2], PAL.woodDark);
    bx(b, [0.5, 0.06, 0.9], [bx0, 0.55, 0.2], PAL.woodWarm, { fc: { t: PAL.woodHoney } });
    bx(b, [0.46, 0.2, 0.8], [bx0, 0.68, 0.22], PAL.leather);
    bx(b, [0.06, 0.06, 0.5], [bx0 - 0.25, 0.6, 0.0], PAL.iron, { rot: [0, 0.6, 0] }); // nozzle to the fire
    cyl(b, 0.03, 1.6, 4, [bx0, 0, 0.75], PAL.woodDark);
    const top = part(m, 'bellows', [bx0, 0.78, 0.65], (p) => {
      p.box([0.5, 0.05, 0.9], [0, 0, -0.45], PAL.woodWarm);
      p.box([0.04, 0.04, 0.8], [0, 0.6, -0.4], PAL.woodDark, { rot: [0.9, 0, 0] });
    });
    top.rotation.x = 0.12 - o.bellows * 0.25;
    m.anchor('fire', [0, H + 0.12, -0.05]);
    m.anchor('smoke', [0, 2.82, 0.25]);
    m.anchor('stand', [0, 0, -0.85], [0, Math.PI, 0]);
    m.anchor('bellows_handle', [bx0, 1.4, 0.75]);
    m.collider([0, H / 2, 0], [W, H, D], 'cover_low');
    m.collider([0, 2.2, 0.25], [1.0, 1.25, 0.6], 'prop', undefined, 'metal');
    m.collider([bx0, 0.45, 0.2], [0.5, 0.9, 0.9], 'prop', undefined, 'wood');
    m.collider([-W / 2 - 0.35, 0.225, -0.2], [0.5, 0.45, 0.5], 'prop');
    return { material: 'stone', breakable: false, interact: 'use', footprint_m: [W + 1.3, D], parts_note: 'bellows top board hinges about X at the back; pump 0 to 1.' };
  },
});

const workbench = def({
  id: 'furn_workbench',
  name: 'Workbench with vice',
  category: CAT,
  defaults: { length: 1.8 },
  build({ o, rng, m, b }) {
    const L = o.length, D = 0.7, H = 0.86;
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWeathered, PAL.woodWarm]);
    bx(b, [L, 0.08, D], [0, H - 0.04, 0], wood, { fc: { t: shade(wood, 0.08) } });
    legs(b, L, D, H - 0.08, 0.09, shade(wood, -0.15), 0.06);
    bx(b, [L - 0.2, 0.03, D - 0.16], [0, 0.18, 0], shade(wood, -0.1));
    bx(b, [L - 0.2, 0.08, 0.04], [0, 0.18, -D / 2 + 0.1], shade(wood, -0.2));
    // vice at the front right
    const vx = L / 2 - 0.25;
    bx(b, [0.2, 0.1, 0.1], [vx, H - 0.03, -D / 2 - 0.02], PAL.iron);
    bx(b, [0.2, 0.12, 0.05], [vx, H - 0.02, -D / 2 - 0.12], PAL.iron);
    rod(b, 0.012, 0.24, 4, [vx, H - 0.04, -D / 2 - 0.12], PAL.steel, 'z');
    rod(b, 0.01, 0.22, 4, [vx, H - 0.04, -D / 2 - 0.25], PAL.steel);
    // tools: hammer, saw, wood offcuts
    bx(b, [0.03, 0.03, 0.28], [-0.3, H + 0.015, -0.1], PAL.woodHoney, { rot: [0, 0.3, 0] });
    bx(b, [0.11, 0.04, 0.04], [-0.35, H + 0.02, -0.23], PAL.iron, { rot: [0, 0.3, 0] });
    bx(b, [0.45, 0.005, 0.11], [0.15, H + 0.003, 0.15], PAL.steel, { rot: [0, -0.2, 0] });
    bx(b, [0.1, 0.06, 0.03], [-0.08, H + 0.03, 0.19], PAL.woodWarm, { rot: [0, -0.2, 0] });
    bx(b, [0.35, 0.05, 0.08], [-0.6, H + 0.025, 0.1], PAL.woodPale);
    m.anchor('stand', [0, 0, -0.65], [0, Math.PI, 0]);
    m.collider([0, H / 2, 0], [L, H, D], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'use', footprint_m: [L, D] };
  },
});

function horseshoe(b: Parameters<typeof bx>[0], c: Vec3, col: number): void {
  const [x, y, z] = c;
  extrude(b, [[-0.06, 0.06], [-0.035, 0.06], [-0.035, -0.035], [-0.06, -0.035]], 0.014, [x, y, z], col, undefined, true);
  extrude(b, [[0.035, 0.06], [0.06, 0.06], [0.06, -0.035], [0.035, -0.035]], 0.014, [x, y, z], col, undefined, true);
  extrude(b, [[-0.06, -0.035], [-0.035, -0.035], [-0.0, -0.06], [0.035, -0.035], [0.06, -0.035], [0.03, -0.075], [-0.03, -0.075]], 0.014, [x, y, z], col, undefined, true);
}

const horseshoeRack = def({
  id: 'furn_horseshoe_rack',
  name: 'Horseshoe rack',
  category: CAT,
  defaults: { hang: 1.0 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodWarm]);
    const y = o.hang;
    bx(b, [1.2, 0.8, 0.03], [0, y + 0.4, -0.015], wood, { skip: 'k' });
    let shoes = 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const x = -0.42 + c * 0.28;
        const yy = y + 0.6 - r * 0.32;
        bx(b, [0.02, 0.02, 0.06], [x, yy + 0.04, -0.06], PAL.iron, { skip: 'kb' });
        if (rng.chance(0.75) && shoes++ < 5) horseshoe(b, [x, yy - 0.01, -0.075], rng.chance(0.3) ? PAL.rust : PAL.iron);
      }
    }
    m.collider([0, y + 0.4, -0.05], [1.2, 0.8, 0.1], 'prop');
    return { material: 'metal', breakable: false, interact: 'shop', mount: 'wall' };
  },
});

const saddleStand = def({
  id: 'furn_saddle_stand',
  name: 'Saddle stand',
  category: CAT,
  defaults: { blanket: true },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodWarm, PAL.woodHoney]);
    const H = 0.85;
    // a sawhorse with a peaked top
    b.push([0, H, 0], [0, Math.PI / 2, 0]);
    b.gable([0.9, 0.12, 0.3], [0, 0.0, 0], wood);
    b.pop();
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
      bx(b, [0.06, H, 0.06], [sx * 0.15, H / 2 - 0.03, sz * 0.38], shade(wood, -0.15), { rot: [0, 0, sx * 0.18] });
    }
    for (const sz of [-1, 1]) bx(b, [0.4, 0.05, 0.04], [0, 0.3, sz * 0.38], shade(wood, -0.2));
    if (o.blanket) {
      const c = vary(rng, rng.pick([PAL.paintRed, PAL.paintNavy, PAL.paintMustard]), 0.05);
      for (const sx of [-1, 1]) {
        bx(b, [0.02, 0.4, 0.7], [sx * 0.2, H - 0.13, 0], c, { rot: [0, 0, sx * 0.5] });
        bx(b, [0.022, 0.05, 0.7], [sx * 0.24, H - 0.2, 0], PAL.paintCream, { rot: [0, 0, sx * 0.5] });
      }
    }
    m.anchor('saddle', [0, H + 0.06, 0], [0, 0, 0]);
    m.collider([0, H / 2, 0], [0.5, H + 0.06, 0.9], 'prop');
    return { material: 'wood', breakable: true, interact: 'use', note: 'saddle anchor: horse-forward is -Z along the ridge.' };
  },
});

const tackWall = def({
  id: 'furn_tack_wall',
  name: 'Tack wall with bridles and ropes',
  category: CAT,
  budget: 'large',
  defaults: { width: 2 },
  build({ o, rng, m, b }) {
    const W = o.width;
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodWarm]);
    bx(b, [W, 0.14, 0.04], [0, 1.65, -0.02], wood);
    bx(b, [W, 0.14, 0.04], [0, 1.0, -0.02], wood);
    const n = Math.floor(W / 0.4);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.2 + i * 0.4;
      bx(b, [0.03, 0.03, 0.12], [x, 1.65, -0.08], PAL.woodDark);
      const kind = i % 3;
      if (kind === 0) {
        // bridle: headstall loops and reins
        const c = vary(rng, PAL.leatherDark, 0.06);
        b.push([x, 1.45, -0.12]);
        ring(b, 0.12, 0, 6, 0.02, 0.02, c);
        b.pop();
        for (let k = 0; k < 3; k++) bx(b, [0.025, 0.45, 0.015], [x - 0.08 + k * 0.08, 1.4, -0.12], c);
        bx(b, [0.1, 0.03, 0.03], [x, 1.18, -0.12], PAL.steel);
      } else if (kind === 1) {
        // coiled rope (lariat)
        b.push([x, 1.45, -0.11], [Math.PI / 2, 0, 0]);
        for (let k = 0; k < 3; k++) b.prism(0.16 - k * 0.012, 0.025, 8, [0, -0.012 + k * 0.012, 0], k % 2 ? shade(PAL.rope, -0.15) : PAL.rope, { radiusTop: 0.16 - k * 0.012 });
        b.pop();
      } else {
        // a halter and a spur pair
        bx(b, [0.18, 0.3, 0.02], [x, 1.47, -0.11], vary(rng, PAL.paintRed, 0.06));
        bx(b, [0.05, 0.05, 0.06], [x - 0.05, 1.2, -0.08], PAL.steel);
        bx(b, [0.05, 0.05, 0.06], [x + 0.05, 1.2, -0.08], PAL.steel);
      }
    }
    // a saddle on a bracket on the lower rail
    for (let i = 0; i < 2; i++) {
      const x = -W / 4 + i * (W / 2);
      bx(b, [0.06, 0.06, 0.45], [x, 1.0, -0.25], PAL.woodDark);
      m.anchor(`saddle_${i + 1}`, [x, 1.05, -0.28], [0, Math.PI / 2, 0]);
    }
    m.collider([0, 1.325, -0.12], [W, 0.79, 0.24], 'prop');
    return { material: 'cloth', breakable: false, interact: 'shop', mount: 'wall' };
  },
});

const feedBins = def({
  id: 'furn_feed_bins',
  name: 'Feed bins (oats, corn, bran)',
  category: CAT,
  budget: 'large',
  defaults: { open: 0 },
  variants: [{ id: 'open', name: 'Lids open', options: { open: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWeathered, PAL.woodHoney, PAL.woodWarm]);
    const labels = ['OATS', 'CORN', 'BRAN'];
    const fills = [0xd8c07a, 0xe6b83a, 0xa8814f];
    const bw = 0.6, H = 0.75, D = 0.6;
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * (bw + 0.02);
      bx(b, [bw, H, D], [x, H / 2, 0], vary(rng, wood, 0.04), { fc: { t: fills[i]! } });
      bx(b, [0.03, H, 0.03], [x - bw / 2 + 0.015, H / 2, -D / 2 - 0.01], shade(wood, -0.2));
      bx(b, [bw * 0.7, 0.14, 0.01], [x, H * 0.6, -D / 2 - 0.005], PAL.paintCream, { skip: 'k' });
      drawText(b, labels[i]!, { height: 0.08, center: [x, H * 0.6, -D / 2 - 0.012], color: PAL.ink, maxWidth: bw * 0.6 });
      const lid = part(m, `lid_${i + 1}`, [x, H, D / 2], (p) => {
        p.box([bw + 0.02, 0.04, D + 0.03], [0, 0.02, -D / 2 - 0.01], shade(wood, 0.08));
        p.box([0.12, 0.03, 0.03], [0, 0.03, -D - 0.02], PAL.iron);
      });
      lid.rotation.x = o.open * 1.3;
    }
    m.anchor('stand', [0, 0, -0.65], [0, Math.PI, 0]);
    m.collider([0, H / 2, 0], [3 * bw + 0.04, H, D], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'loot' };
  },
});

/** The lectern where the player browses the mail-order catalogue. */
const catalogueStand = def({
  id: 'furn_catalogue_stand',
  name: 'Catalogue stand',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    bx(b, [0.5, 0.06, 0.4], [0, 0.03, 0], shade(wood, -0.2));
    bx(b, [0.12, 0.95, 0.12], [0, 0.52, 0.02], wood);
    bx(b, [0.3, 0.25, 0.012], [0, 0.6, -0.065], shade(wood, 0.1), { skip: 'k' });
    drawText(b, 'CATALOGUE', { height: 0.035, center: [0, 0.66, -0.073], color: PAL.signGold, maxWidth: 0.26 });
    b.push([0, 1.05, 0], [-0.4, 0, 0]);
    b.box([0.62, 0.04, 0.45], [0, 0, 0], wood);
    b.box([0.64, 0.05, 0.03], [0, 0.03, -0.22], shade(wood, -0.2));
    // the big open book: two thick page blocks with a crease
    b.box([0.26, 0.05, 0.36], [-0.135, 0.045, 0.01], PAL.paintCream);
    b.box([0.26, 0.05, 0.36], [0.135, 0.045, 0.01], PAL.paintCream);
    decal(b, 0.006, 0.36, [0, 0.0705, 0.01], shade(PAL.paintCream, -0.3), 't');
    b.box([0.56, 0.02, 0.38], [0, 0.02, 0.01], PAL.signRed);
    for (let i = 0; i < 4; i++) {
      decal(b, 0.08, 0.06, [-0.18, 0.071, -0.1 + i * 0.08], [PAL.paintBlue, PAL.signRed, PAL.paintGreen, PAL.ink][i]!, 't');
      decal(b, 0.1, 0.012, [-0.06, 0.071, -0.1 + i * 0.08], PAL.ink, 't');
      decal(b, 0.18, 0.012, [0.14, 0.071, -0.12 + i * 0.07], PAL.ink, 't');
    }
    b.pop();
    m.anchor('stand', [0, 0, -0.55], [0, Math.PI, 0]);
    m.anchor('book', [0, 1.1, -0.02]);
    m.collider([0, 0.6, 0], [0.62, 1.2, 0.45], 'prop');
    return { material: 'wood', breakable: true, interact: 'shop', note: 'Opens the mail-order catalogue UI.' };
  },
});

export const shopEntries: KitEntry<any>[] = [
  shopCounter, shelfUnit, displayCase, gunRackWall, gunRackFloor, ammoShelf, cashRegister, scales, barberChair,
  dentistChair, examTable, medicineCabinet, coffins, printingPress, typeCabinet, telegraphDesk, pigeonholes, forge,
  workbench, horseshoeRack, saddleStand, tackWall, feedBins, catalogueStand,
];
