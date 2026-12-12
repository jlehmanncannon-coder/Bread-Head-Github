import { PAL, shade } from '../../core';
import type { KitEntry, ModelBuilder, PartBuilder } from '../../core';
import { crate, sack } from './bits';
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
  tubeX,
  tubeZ,
  vary,
} from './util';
import type { PartMeta } from './util';

/**
 * Loot and interactables. Lids and doors are parts hinged at their back / side edge:
 * positive X rotation opens a lid, positive Y rotation swings a left-hinged door open toward -Z.
 */
const CAT = 'prop/loot';

interface LidOpts {
  open: boolean;
}

const OPEN_VARIANT = [{ id: 'open', name: 'Open', options: { open: true } }];

/**
 * A box with a lid part hinged on its back top edge. Returns the lid object.
 * `drawLid` draws relative to the hinge; the lid extends toward -Z.
 */
function lidded(
  m: ModelBuilder,
  w: number,
  h: number,
  d: number,
  open: boolean,
  openRad: number,
  drawBody: (pb: PartBuilder) => void,
  drawLid: (pb: PartBuilder) => void,
): void {
  addBody(m, drawBody);
  const lid = addPart(m, 'lid', [0, h, d / 2], drawLid);
  if (open) lid.rotation.x = openRad;
  m.anchor('contents', [0, h * 0.6, 0]);
  colMinMax(m, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], h > 0.4 ? 'cover_low' : 'prop');
}

/** A padlock hanging from a hasp, as a shootable part. Pivot at the hasp. */
function padlock(m: ModelBuilder, at: [number, number, number], scale = 1): void {
  addPart(m, 'padlock', at, (pb) => {
    pb.push([0, 0, 0], [0, 0, 0], [scale, scale, scale]);
    cube(pb, [0.06, 0.055, 0.025], [0, -0.05, -0.012], PAL.brass, { front: shade(PAL.brass, 0.1) });
    cube(pb, [0.01, 0.03, 0.01], [-0.02, -0.012, -0.012], PAL.steel);
    cube(pb, [0.01, 0.03, 0.01], [0.02, -0.012, -0.012], PAL.steel);
    cube(pb, [0.05, 0.01, 0.01], [0, 0.0, -0.012], PAL.steel);
    panel(pb, 0.01, 0.018, [0, -0.052, -0.026], PAL.ink);
    pb.pop();
  });
}

const LOCK_META: PartMeta = { material: 'metal', mass_kg: 0.3, on_hit: 'break_open' };

// ---------------------------------------------------------------------------------------------

const strongbox = prop<LidOpts>({
  id: 'prop_loot_strongbox',
  name: 'Strongbox (express box)',
  category: CAT,
  tags: ['container', 'lockable', 'shootable'],
  variants: OPEN_VARIANT,
  make(o, rng, m) {
    const w = 0.62;
    const h = 0.32;
    const d = 0.38;
    const wood = vary(rng, rng.pick([PAL.paintGreen, PAL.woodRed, PAL.woodWarm]), 0.05);
    const iron = PAL.ironDark;
    lidded(
      m, w, h, d, !!o.open, 1.9,
      (pb) => {
        block(pb, [w, h, d], [0, h / 2, 0], wood, { top: shade(wood, -0.4) });
        for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) cube(pb, [0.04, h + 0.004, d + 0.008], [x, h / 2, 0], iron, { skip: ['ny', 'py'] });
        cube(pb, [w + 0.008, 0.04, d + 0.008], [0, 0.03, 0], iron, { skip: ['ny', 'py'] });
        for (const s of [-1, 1]) cube(pb, [0.03, 0.03, 0.1], [s * (w / 2 + 0.02), h * 0.7, 0], iron); // handles
        cube(pb, [0.12, 0.1, 0.012], [0, h * 0.62, -d / 2 - 0.006], PAL.brass, { skip: ['pz'] });
        panel(pb, 0.02, 0.04, [0, h * 0.6, -d / 2 - 0.0125], PAL.ink);
        if (o.open) {
          block(pb, [w - 0.06, 0.06, d - 0.06], [0, h - 0.02, 0], vary(rng, PAL.paintSage, 0.04), { top: PAL.paintSage });
          block(pb, [0.16, 0.05, 0.08], [-0.12, h + 0.035, 0.02], PAL.gold);
        }
      },
      (pb) => {
        cube(pb, [w + 0.02, 0.05, d + 0.02], [0, 0.025, -d / 2], shade(wood, 0.05));
        for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) cube(pb, [0.045, 0.056, d + 0.03], [x, 0.025, -d / 2], iron);
        cube(pb, [0.04, 0.08, 0.012], [0, 0.0, -d - 0.016], iron); // hasp
      },
    );
    if (!o.open) padlock(m, [0, h - 0.02, -d / 2 - 0.03]);
    return {
      material: 'metal',
      breakable: false,
      interact: o.open ? 'loot' : ['open', 'loot'],
      locked: !o.open,
      mass_kg: 35,
      shootable_parts: o.open ? [] : ['padlock'],
      part_meta: { padlock: LOCK_META, lid: { material: 'wood', on_hit: 'none' } },
      lid_axis: 'x',
      lid_open_rad: 1.9,
      loot_table: 'express_box',
      footprint_m: [w + 0.06, d],
    };
  },
});

const safe = prop<LidOpts>({
  id: 'prop_loot_iron_safe',
  name: 'Iron safe (door and dial)',
  category: CAT,
  tags: ['container', 'lockable'],
  variants: OPEN_VARIANT,
  make(o, rng, m) {
    const w = 0.8;
    const h = 1.05;
    const d = 0.72;
    const body = vary(rng, rng.pick([PAL.paintNavy, PAL.paintGreen, PAL.ironDark, PAL.velvet]), 0.04);
    const trim = PAL.gold;
    const fz = -d / 2;
    addBody(m, (pb) => {
      // carcass with a hollow front so the open door shows the inside
      for (const s of [-1, 1]) cube(pb, [0.07, h, d], [s * (w / 2 - 0.035), h / 2 + 0.08, 0], body, { skip: ['ny'] });
      cube(pb, [w, 0.07, d], [0, h + 0.045, 0], shade(body, 0.05));
      cube(pb, [w, 0.07, d], [0, 0.115, 0], body);
      cube(pb, [w, h, 0.07], [0, h / 2 + 0.08, d / 2 - 0.035], body, { front: shade(body, -0.5) });
      cube(pb, [w - 0.14, 0.03, d - 0.1], [0, 0.6, 0.03], shade(body, -0.4));
      // little iron feet
      for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) block(pb, [0.1, 0.08, d - 0.06], [x, 0.04, 0], PAL.ironDark);
      // contents
      block(pb, [0.28, 0.12, 0.2], [-0.12, 0.15, 0.05], PAL.gold, { top: shade(PAL.gold, 0.15) });
      for (let i = 0; i < 3; i++) block(pb, [0.16, 0.05, 0.08], [0.15, 0.62 + i * 0.05, 0.05], vary(rng, 0x7f9a6a, 0.04), { top: 0x9bb58a });
    });
    const door = addPart(m, 'door', [-w / 2, 0.08, fz], (pb) => {
      cube(pb, [w, h, 0.07], [w / 2, h / 2, -0.035], shade(body, 0.04));
      // gold pinstripe border, front only
      for (const [pw, ph, px, py] of [
        [w - 0.12, 0.015, w / 2, h - 0.06],
        [w - 0.12, 0.015, w / 2, 0.06],
        [0.015, h - 0.12, 0.06, h / 2],
        [0.015, h - 0.12, w - 0.06, h / 2],
      ] as const) panel(pb, pw, ph, [px, py, -0.0705], trim);
      // a painted landscape, the height of fashion
      panel(pb, 0.42, 0.24, [w / 2, h - 0.25, -0.0705], PAL.paintSage);
      panel(pb, 0.42, 0.1, [w / 2, h - 0.18, -0.071], PAL.glass);
      // plaque and handle
      cube(pb, [0.3, 0.07, 0.01], [w / 2, 0.2, -0.075], trim, { skip: ['pz'] });
      panel(pb, 0.22, 0.015, [w / 2, 0.2, -0.0805], PAL.ink);
      bar(pb, [w - 0.14, h * 0.45, -0.1], [w - 0.14, h * 0.6, -0.1], 0.025, 0.025, PAL.nickel);
      cube(pb, [0.03, 0.03, 0.04], [w - 0.14, h * 0.45, -0.085], PAL.nickel);
      cube(pb, [0.03, 0.03, 0.04], [w - 0.14, h * 0.6, -0.085], PAL.nickel);
      // hinges on the left edge
      for (const y of [0.18, h - 0.18]) cube(pb, [0.05, 0.1, 0.05], [0, y, -0.04], PAL.ironDark, { skip: ['px'] });
    });
    if (o.open) door.rotation.y = 1.9;
    const dial = addPart(
      m,
      'dial',
      [w / 2, h * 0.52, -0.07],
      (pb) => {
        tubeZ(pb, 0.08, 0.025, 8, [0, 0, -0.0125], PAL.nickel, { phase: 0, capColor: shade(PAL.nickel, 0.08), top: false });
        disc(pb, 0.055, 8, [0, 0, -0.026], PAL.ironDark, 'front', 0);
        cube(pb, [0.015, 0.05, 0.01], [0, 0.055, -0.027], PAL.signRed, { skip: ['pz'] });
        cube(pb, [0.04, 0.04, 0.03], [0, 0, -0.04], PAL.nickel, { skip: ['pz'] });
      },
      door,
    );
    dial.rotation.z = rng.range(0, Math.PI * 2);
    m.anchor('use', [0, 0, fz - 0.6]);
    m.anchor('dial', [0, 0, -0.06], [0, 0, 0], dial);
    colMinMax(m, [-w / 2, 0, -d / 2], [w / 2, h + 0.08, d / 2], 'cover_low');
    return {
      material: 'metal',
      breakable: false,
      interact: o.open ? 'loot' : ['open', 'use', 'loot'],
      locked: !o.open,
      lock: 'combination',
      mass_kg: 450,
      part_meta: { door: { material: 'metal', on_hit: 'none' }, dial: { material: 'metal', on_hit: 'spin' } },
      door_axis: 'y',
      door_open_rad: 1.9,
      dial_axis: 'z',
      crack: ['dial (minigame)', 'dynamite'],
      footprint_m: [w, d],
    };
  },
});

const chest = prop<LidOpts>({
  id: 'prop_loot_treasure_chest',
  name: 'Treasure chest (domed lid)',
  category: CAT,
  tags: ['container', 'lockable', 'shootable'],
  variants: OPEN_VARIANT,
  make(o, rng, m) {
    const w = 0.85;
    const h = 0.42;
    const d = 0.5;
    const wood = vary(rng, rng.pick([PAL.woodRed, PAL.woodWarm, PAL.woodDark]), 0.05);
    const band = PAL.ironDark;
    lidded(
      m, w, h, d, !!o.open, 1.8,
      (pb) => {
        block(pb, [w, h, d], [0, h / 2, 0], wood, { top: shade(wood, -0.4) });
        for (const x of [-w / 2 + 0.07, w / 2 - 0.07, 0]) cube(pb, [0.05, h + 0.004, d + 0.01], [x, h / 2, 0], band, { skip: ['ny', 'py'] });
        for (const s of [-1, 1]) for (const z of [-1, 1]) cube(pb, [0.06, 0.06, 0.06], [s * (w / 2 - 0.02), 0.03, z * (d / 2 - 0.02)], PAL.brass);
        cube(pb, [0.1, 0.12, 0.014], [0, h * 0.7, -d / 2 - 0.007], PAL.brass, { skip: ['pz'] });
        if (o.open) {
          block(pb, [w - 0.08, 0.05, d - 0.08], [0, h - 0.015, 0], PAL.gold, { top: shade(PAL.gold, 0.12) });
          for (let i = 0; i < 5; i++) hdisc(pb, 0.03, 6, [rng.range(-0.3, 0.3), h + 0.013, rng.range(-0.15, 0.15)], shade(PAL.gold, 0.2));
          cube(pb, [0.1, 0.1, 0.1], [0.2, h + 0.04, 0.05], PAL.paintRed, { rot: [0.4, 0.5, 0.3] });
        }
      },
      (pb) => {
        // a domed lid out of five slats around the hinge-to-front arc
        const r = d / 2;
        for (let i = 0; i < 5; i++) {
          const a0 = (i / 5) * Math.PI;
          const a1 = ((i + 1) / 5) * Math.PI;
          const am = (a0 + a1) / 2;
          const cy = Math.sin(am) * r;
          const cz = -r + Math.cos(am) * r;
          const sl = 2 * r * Math.sin(Math.PI / 10) * 1.05;
          cube(pb, [w, 0.03, sl], [0, cy, cz], i % 2 ? wood : shade(wood, 0.06), { rot: [Math.PI / 2 - am, 0, 0] });
        }
        for (const s of [-1, 1]) {
          pb.push([s * (w / 2 - 0.002), 0, -r]);
          for (let i = 0; i < 4; i++) {
            const a0 = (i / 4) * Math.PI;
            const a1 = ((i + 1) / 4) * Math.PI;
            const p0: [number, number, number] = [0, Math.sin(a0) * r, Math.cos(a0) * r];
            const p1: [number, number, number] = [0, Math.sin(a1) * r, Math.cos(a1) * r];
            if (s < 0) pb.tri([0, 0, 0], p0, p1, shade(wood, -0.1));
            else pb.tri([0, 0, 0], p1, p0, shade(wood, -0.1));
          }
          pb.pop();
        }
        for (const x of [-w / 2 + 0.07, w / 2 - 0.07]) {
          for (let i = 0; i < 5; i++) {
            const am = ((i + 0.5) / 5) * Math.PI;
            cube(pb, [0.055, 0.035, 2 * r * Math.sin(Math.PI / 10) * 1.05], [x, Math.sin(am) * r + 0.004, -r + Math.cos(am) * r], band, {
              rot: [Math.PI / 2 - am, 0, 0],
              skip: ['ny', 'pz', 'nz'],
            });
          }
        }
      },
    );
    if (!o.open) padlock(m, [0, h * 0.72, -d / 2 - 0.02]);
    return {
      material: 'wood',
      breakable: false,
      interact: o.open ? 'loot' : ['open', 'loot'],
      locked: !o.open,
      mass_kg: 40,
      shootable_parts: o.open ? [] : ['padlock'],
      part_meta: { padlock: LOCK_META },
      lid_axis: 'x',
      lid_open_rad: 1.8,
      footprint_m: [w, d],
    };
  },
});

const lockbox = prop<LidOpts>({
  id: 'prop_loot_lockbox',
  name: 'Lockbox (cash box)',
  category: CAT,
  tags: ['container', 'lockable', 'carryable'],
  variants: OPEN_VARIANT,
  make(o, rng, m) {
    const w = 0.32;
    const h = 0.11;
    const d = 0.22;
    const paint = vary(rng, rng.pick([PAL.paintBlue, PAL.paintRed, PAL.ironDark, PAL.paintGreen]), 0.05);
    lidded(
      m, w, h, d, !!o.open, 1.7,
      (pb) => {
        block(pb, [w, h, d], [0, h / 2, 0], paint, { top: shade(paint, -0.45) });
        panel(pb, 0.06, 0.03, [0, h * 0.6, -d / 2 - 0.002], PAL.nickel);
        panel(pb, 0.012, 0.016, [0, h * 0.6, -d / 2 - 0.004], PAL.ink);
        if (o.open) {
          for (let i = 0; i < 4; i++) block(pb, [0.06, 0.04, 0.12], [-0.11 + i * 0.07, h - 0.01, 0], i % 2 ? 0x7f9a6a : PAL.paintCream, { top: i % 2 ? 0x9bb58a : PAL.paintCream });
        }
      },
      (pb) => {
        cube(pb, [w + 0.01, 0.02, d + 0.01], [0, 0.01, -d / 2], shade(paint, 0.06));
        cube(pb, [0.1, 0.015, 0.03], [0, 0.027, -d / 2], PAL.nickel);
        panel(pb, w * 0.7, 0.008, [0, 0.01, -d - 0.0055], PAL.gold);
      },
    );
    return {
      material: 'metal',
      breakable: false,
      interact: o.open ? 'loot' : ['open', 'loot'],
      locked: !o.open,
      lock: 'key',
      mass_kg: 3,
      carryable: true,
      lid_axis: 'x',
      lid_open_rad: 1.7,
      footprint_m: [w, d],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const moneyBag = prop<Record<string, never>>({
  id: 'prop_loot_money_bag',
  name: 'Money bag',
  category: CAT,
  tags: ['loot', 'carryable'],
  make(_o, rng, m) {
    const c = vary(rng, PAL.canvas, 0.05);
    addBody(m, (pb) => {
      tube(pb, 0.16, 0.24, 8, [0, 0.12, 0], c, { radiusTop: 0.15, bottom: false, capColor: shade(c, -0.05) });
      tube(pb, 0.15, 0.06, 8, [0, 0.27, 0], shade(c, 0.04), { radiusTop: 0.06, top: false, bottom: false });
      tube(pb, 0.065, 0.025, 6, [0, 0.31, 0], PAL.rope, { bottom: false });
      tube(pb, 0.05, 0.07, 6, [0, 0.355, 0], shade(c, -0.04), { radiusTop: 0.075, bottom: false });
      bar(pb, [0.06, 0.31, -0.02], [0.14, 0.24, -0.1], 0.015, 0.015, PAL.rope);
      // the dollar mark, painted on the front
      letter(pb, '$', 0.15, [0, 0.13, -0.1575], PAL.paintGreen);
    });
    m.anchor('grab', [0, 0.36, 0]);
    colMinMax(m, [-0.16, 0, -0.16], [0.16, 0.39, 0.16], 'prop');
    return { material: 'cloth', breakable: false, interact: 'loot', mass_kg: 4.5, value_usd: 250, carryable: true, footprint_m: [0.32, 0.32] };
  },
});

/** A gold ingot: a truncated pyramid, long along X. Origin at its base centre. 10 triangles. */
function ingot(pb: PartBuilder, x: number, y: number, z: number, yaw: number, c: number): void {
  pb.push([x, y + 0.025, z], [0, yaw, 0], [1.9, 1, 1]);
  tube(pb, 0.056, 0.05, 4, [0, 0, 0], c, { radiusTop: 0.04, phase: Math.PI / 4, bottom: false, capColor: shade(c, 0.15) });
  pb.pop();
}

const goldStack = prop<{ count: number }>({
  id: 'prop_loot_gold_bar_stack',
  name: 'Gold bar stack',
  category: CAT,
  tags: ['loot'],
  variants: [{ id: 'small', name: 'Three bars', options: { count: 3 } }],
  make(o, rng, m) {
    const count = Math.round(num(o.count, 10, 1, 14));
    const rows = [4, 3, 3, 2, 1, 1];
    let left = count;
    addBody(m, (pb) => {
      floorPanel(pb, 0.5, 0.4, [0, 0.002, 0], PAL.woodDark);
      let layer = 0;
      while (left > 0 && layer < rows.length) {
        const n = Math.min(left, rows[layer]!);
        const along = layer % 2 === 1;
        for (let i = 0; i < n; i++) {
          const off = (i - (n - 1) / 2) * 0.085;
          ingot(pb, along ? 0 : 0, layer * 0.05, off, rng.range(-0.04, 0.04), vary(rng, PAL.gold, 0.04));
        }
        left -= n;
        layer++;
      }
    });
    const hgt = Math.min(rows.length, Math.ceil(count / 3)) * 0.05;
    colMinMax(m, [-0.2, 0, -0.18], [0.2, Math.max(0.05, hgt), 0.18], 'prop');
    return { material: 'metal', breakable: false, interact: 'loot', bars: count, mass_kg: +(count * 12.4).toFixed(1), value_usd: count * 8000, footprint_m: [0.42, 0.36] };
  },
});

const cashStack = prop<{ bundles: number }>({
  id: 'prop_loot_cash_stack',
  name: 'Cash stack (banded bundles)',
  category: CAT,
  tags: ['loot', 'carryable'],
  make(o, rng, m) {
    const n = Math.round(num(o.bundles, 7, 1, 12));
    const note = 0x8fa77e;
    addBody(m, (pb) => {
      for (let i = 0; i < n; i++) {
        const layer = Math.floor(i / 3);
        const k = i % 3;
        const x = (k - 1) * 0.17 + rng.range(-0.01, 0.01) + (layer % 2) * 0.04;
        const y = layer * 0.035;
        const yaw = rng.range(-0.12, 0.12);
        pb.push([x, y, rng.range(-0.01, 0.01)], [0, yaw, 0]);
        block(pb, [0.156, 0.033, 0.067], [0, 0.0165, 0], vary(rng, note, 0.04), { top: shade(note, 0.12) });
        cube(pb, [0.03, 0.035, 0.07], [0, 0.0175, 0], PAL.paintCream, { skip: ['ny'] });
        pb.pop();
      }
      // one loose note, for drama
      pb.push([0.12, 0.002, 0.12], [0, 0.6, 0]);
      floorPanel(pb, 0.156, 0.067, [0, 0, 0], note);
      pb.pop();
    });
    const layers = Math.ceil(n / 3);
    colMinMax(m, [-0.26, 0, -0.06], [0.3, layers * 0.035, 0.06], 'prop');
    return { material: 'paper', breakable: false, interact: 'loot', bundles: n, value_usd: n * 100, mass_kg: +(n * 0.1).toFixed(2), footprint_m: [0.56, 0.2] };
  },
});

// ---------------------------------------------------------------------------------------------

const dynamiteCrate = prop<LidOpts>({
  id: 'prop_loot_dynamite_crate',
  name: 'Dynamite crate',
  category: CAT,
  tags: ['explosive', 'breakable', 'cover'],
  variants: OPEN_VARIANT,
  budget: { tris: 420, reason: 'DYNAMITE lettering (~16 triangles per letter) and, when open, a row of sticks.' },
  make(o, rng, m) {
    const w = 0.7;
    const h = 0.36;
    const d = 0.42;
    const wood = vary(rng, PAL.woodPale, 0.04);
    addBody(m, (pb) => {
      crate(pb, [0, 0, 0], [w, h, d], wood, 0);
      cube(pb, [w * 0.8, 0.14, 0.01], [0, h * 0.55, -d / 2 - 0.012], PAL.paintCream, { skip: ['pz'] });
      letter(pb, 'DYNAMITE', 0.07, [0, h * 0.58, -d / 2 - 0.018], PAL.signRed, w * 0.72);
      if (o.open) {
        for (let i = 0; i < 6; i++) tubeX(pb, 0.028, w - 0.1, 5, [0, h - 0.03, -d / 2 + 0.07 + i * 0.058], i % 2 ? PAL.paintRed : shade(PAL.paintRed, -0.1), { capColor: PAL.paintCream, top: false });
      }
    });
    if (!o.open) {
      addPart(m, 'lid', [0, h, d / 2], (pb) => {
        cube(pb, [w + 0.01, 0.03, d + 0.01], [0, 0.015, -d / 2], shade(wood, 0.05));
        for (let i = 0; i < 3; i++) cube(pb, [w + 0.012, 0.005, 0.01], [0, 0.031, -0.08 - i * 0.13], shade(wood, -0.3), { skip: ['ny'] });
      });
    }
    // a couple of loose sticks and a fuse
    addBody(m, (pb) => {
      tubeX(pb, 0.028, 0.2, 5, [w / 2 + 0.15, 0.028, -0.1], PAL.paintRed, { capColor: PAL.paintCream, rot: [0, 0.7, Math.PI / 2] });
      bar(pb, [w / 2 + 0.2, 0.03, -0.16], [w / 2 + 0.35, 0.005, -0.3], 0.008, 0.008, PAL.ink);
    }, 'loose');
    colMinMax(m, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], 'cover_low');
    return {
      material: 'wood',
      breakable: true,
      interact: 'loot',
      explosive: true,
      explosion: { radius_m: 6, trigger: ['shot', 'fire', 'fall'] },
      mass_kg: 25,
      footprint_m: [w + 0.4, d],
    };
  },
});

const plunger = prop<{ pressed: boolean }>({
  id: 'prop_loot_plunger_detonator',
  name: 'Plunger detonator',
  category: CAT,
  tags: ['explosive', 'interactable'],
  variants: [{ id: 'pressed', name: 'Plunger down', options: { pressed: true } }],
  make(o, rng, m) {
    const wood = vary(rng, PAL.woodRed, 0.05);
    addBody(m, (pb) => {
      block(pb, [0.3, 0.26, 0.22], [0, 0.13, 0], wood, { top: shade(wood, 0.08) });
      cube(pb, [0.32, 0.03, 0.24], [0, 0.26, 0], shade(wood, -0.2));
      cube(pb, [0.2, 0.06, 0.01], [0, 0.15, -0.115], PAL.paintCream, { skip: ['pz'] });
      letter(pb, 'DANGER', 0.035, [0, 0.15, -0.121], PAL.signRed, 0.18);
      for (const x of [-0.08, 0.08]) cube(pb, [0.025, 0.035, 0.025], [x, 0.29, 0.07], PAL.brass, { skip: ['ny'] });
      // wire spool beside it
      tubeX(pb, 0.08, 0.1, 6, [0.32, 0.08, 0.05], PAL.woodPale);
      tubeX(pb, 0.06, 0.11, 6, [0.32, 0.08, 0.05], PAL.copper, { top: false, bottom: false });
      rope(pb, [0.08, 0.29, 0.07], [0.3, 0.05, 0.2], PAL.copper, 0.008);
      rope(pb, [0.3, 0.02, 0.2], [0.3, 0.005, 0.6], PAL.copper, 0.008);
    });
    const p = addPart(m, 'plunger', [0, 0.27, 0], (pb) => {
      cube(pb, [0.03, 0.3, 0.03], [0, 0.15, 0], PAL.steel, { skip: ['ny'] });
      cube(pb, [0.34, 0.04, 0.04], [0, 0.31, 0], PAL.woodDark);
      for (const s of [-1, 1]) cube(pb, [0.06, 0.05, 0.05], [s * 0.17, 0.31, 0], PAL.leatherDark);
    });
    if (o.pressed) p.position.y -= 0.22;
    m.anchor('wire', [0.3, 0.005, 0.6]);
    m.anchor('use', [0, 0, -0.5]);
    colMinMax(m, [-0.16, 0, -0.12], [0.16, 0.28, 0.12], 'prop');
    return {
      material: 'wood',
      breakable: true,
      interact: 'use',
      plunger_axis: 'y',
      plunger_travel_m: -0.22,
      triggers: 'wired explosives',
      mass_kg: 8,
      footprint_m: [0.5, 0.25],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const cache = prop<{ dropHeight: number }>({
  id: 'prop_loot_hanging_cache',
  name: 'Hanging cache sack (hang under a branch)',
  category: CAT,
  tags: ['container', 'shootable'],
  make(o, rng, m) {
    const top = num(o.dropHeight, 4, 2.5, 8);
    const hang = 1.3;
    const c = vary(rng, PP.burlapDark, 0.05);
    const s = addPart(m, 'sack', [0, top, 0], (pb) => {
      rope(pb, [0, 0, 0], [0, -hang + 0.05, 0], PAL.rope, 0.02);
      tube(pb, 0.08, 0.12, 6, [0, -hang + 0.02, 0], shade(c, -0.05), { radiusTop: 0.03, top: false });
      tube(pb, 0.24, 0.55, 7, [0, -hang - 0.3, 0], c, { radiusTop: 0.08, top: false, capColor: shade(c, -0.1) });
      tube(pb, 0.2, 0.08, 7, [0, -hang - 0.61, 0], shade(c, -0.08), { radiusTop: 0.24, bottom: true, top: false });
    });
    s.rotation.z = rng.range(-0.06, 0.06);
    // rope tail tied off on a stake: shooting the rope drops the sack
    addBody(m, (pb) => {
      cube(pb, [0.05, 0.4, 0.05], [0.9, 0.2, 0], PAL.woodDark, { skip: ['ny'] });
      rope(pb, [0, top, 0], [0.9, 0.35, 0], PAL.rope, 0.018);
    });
    m.anchor('hang', [0, top, 0]);
    m.anchor('rope', [0.45, (top + 0.35) / 2, 0]);
    colMinMax(m, [0.87, 0, -0.03], [0.93, 0.4, 0.03], 'prop');
    return {
      material: 'cloth',
      breakable: false,
      interact: 'loot',
      shootable_parts: ['sack'],
      part_meta: { sack: { material: 'cloth', mass_kg: 14, on_hit: 'fall', note: 'shoot the rope (anchor rope) or the knot to drop it' } },
      hang_from: 'a branch at anchor hang',
      footprint_m: [1.0, 0.5],
    };
  },
});

const satchel = prop<LidOpts>({
  id: 'prop_loot_satchel',
  name: 'Leather satchel',
  category: CAT,
  tags: ['container', 'carryable'],
  variants: OPEN_VARIANT,
  make(o, rng, m) {
    const leather = vary(rng, rng.pick([PAL.leather, PAL.leatherDark, PAL.woodRed]), 0.05);
    const w = 0.36;
    const h = 0.26;
    const d = 0.1;
    addBody(m, (pb) => {
      block(pb, [w, h, d], [0, h / 2, 0], leather, { top: shade(leather, -0.3) });
      // strap lying in a loop behind
      bar(pb, [-w / 2 + 0.02, h - 0.02, 0.02], [-0.3, 0.01, 0.3], 0.04, 0.008, shade(leather, -0.15));
      bar(pb, [-0.3, 0.01, 0.3], [0.3, 0.01, 0.32], 0.04, 0.008, shade(leather, -0.15));
      bar(pb, [0.3, 0.01, 0.32], [w / 2 - 0.02, h - 0.02, 0.02], 0.04, 0.008, shade(leather, -0.15));
      if (o.open) block(pb, [w - 0.06, 0.04, d - 0.03], [0, h - 0.01, 0], PP.paperOld);
    });
    const flap = addPart(m, 'lid', [0, h, d / 2], (pb) => {
      cube(pb, [w + 0.01, 0.012, d + 0.01], [0, 0.006, -d / 2], shade(leather, 0.06));
      cube(pb, [w + 0.01, h * 0.55, 0.012], [0, -h * 0.275, -d - 0.006], shade(leather, 0.06));
      cube(pb, [0.04, 0.05, 0.01], [0, -h * 0.5, -d - 0.015], PAL.brass);
    });
    if (o.open) flap.rotation.x = 2.2;
    colMinMax(m, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], 'prop');
    return { material: 'cloth', breakable: false, interact: 'loot', mass_kg: 1.8, carryable: true, lid_axis: 'x', lid_open_rad: 2.2, footprint_m: [0.6, 0.4] };
  },
});

const mailSack = prop<Record<string, never>>({
  id: 'prop_loot_mail_sack',
  name: 'Mail sack',
  category: CAT,
  tags: ['loot', 'carryable'],
  make(_o, rng, m) {
    const c = vary(rng, PAL.canvas, 0.04);
    addBody(m, (pb) => {
      sack(pb, [0, 0, 0], rng, 0.9, 0, c);
      // two navy stripes and lettering
      for (const y of [0.18, 0.56]) cube(pb, [0.424, 0.04, 0.304], [0, y, 0], PAL.paintNavy, { skip: ['ny', 'py'] });
      letter(pb, 'MAIL', 0.08, [0, 0.37, -0.153], PAL.paintNavy, 0.36);
      cube(pb, [0.05, 0.07, 0.03], [0, 0.82, -0.065], PAL.brass);
    });
    colMinMax(m, [-0.21, 0, -0.15], [0.21, 0.9, 0.15], 'prop');
    return { material: 'cloth', breakable: false, interact: 'loot', mass_kg: 14, carryable: true, robbing_it_is: 'a federal matter', footprint_m: [0.42, 0.3] };
  },
});

/** Monogrammed, brass-cornered, embarrassingly fine. */
const trunk = prop<LidOpts>({
  id: 'prop_loot_luggage_trunk',
  name: 'Suspiciously fine leather trunk, monogrammed C.P.H. IV',
  category: CAT,
  tags: ['container', 'cover_hazard', 'story'],
  variants: OPEN_VARIANT,
  budget: { tris: 400, reason: 'Story prop: monogram lettering, brass corners and travel labels.' },
  make(o, rng, m) {
    const w = 0.95;
    const h = 0.5;
    const d = 0.55;
    const leather = vary(rng, 0x8a5a33, 0.03);
    const brass = PAL.brass;
    lidded(
      m, w, h, d, !!o.open, 1.75,
      (pb) => {
        block(pb, [w, h, d], [0, h / 2, 0], leather, { top: PAL.velvet });
        for (const s of [-1, 1]) for (const z of [-1, 1]) cube(pb, [0.07, 0.07, 0.07], [s * (w / 2 - 0.025), 0.03, z * (d / 2 - 0.025)], brass);
        for (const x of [-w / 2 + 0.18, w / 2 - 0.18]) cube(pb, [0.05, h + 0.004, d + 0.008], [x, h / 2, 0], shade(leather, -0.25), { skip: ['ny', 'py'] });
        for (const s of [-1, 1]) cube(pb, [0.02, 0.04, 0.16], [s * (w / 2 + 0.01), h * 0.6, 0], PAL.leatherDark);
        // travel labels: a velvet-ish one, a gold one, a wholly unnecessary third
        panel(pb, 0.14, 0.1, [-0.3, h * 0.35, -d / 2 - 0.003], PAL.paintPink);
        panel(pb, 0.12, 0.12, [0.32, h * 0.3, -d / 2 - 0.003], PAL.paintTeal);
        disc(pb, 0.05, 8, [0.32, h * 0.3, -d / 2 - 0.005], PAL.gold);
        if (o.open) {
          block(pb, [w - 0.08, 0.06, d - 0.08], [0, h - 0.02, 0], PAL.paintWhite, { top: PAL.paintWhite });
          block(pb, [0.3, 0.06, 0.25], [-0.15, h + 0.03, 0], 0x3a3a48, { top: 0x3a3a48 }); // a tailcoat
          tube(pb, 0.11, 0.12, 8, [0.22, h + 0.08, 0.05], 0x2a2a30, { capColor: 0x2a2a30 }); // a top hat
          tube(pb, 0.17, 0.012, 8, [0.22, h + 0.025, 0.05], 0x2a2a30, { bottom: false });
        }
      },
      (pb) => {
        cube(pb, [w + 0.02, 0.07, d + 0.02], [0, 0.035, -d / 2], leather, { top: shade(leather, 0.06) });
        for (const x of [-w / 2 + 0.18, w / 2 - 0.18]) cube(pb, [0.055, 0.076, d + 0.03], [x, 0.035, -d / 2], shade(leather, -0.25), { skip: ['ny'] });
        for (const s of [-1, 1]) cube(pb, [0.07, 0.07, 0.07], [s * (w / 2 - 0.025), 0.035, -d + 0.025], brass);
        // the monogram, in gold leaf, on the lid front
        cube(pb, [0.12, 0.04, 0.01], [0, 0.03, -d - 0.016], brass);
        letter(pb, 'C.P.H. IV', 0.05, [0, -0.035 - 0.0, -d - 0.016], PAL.gold, 0.5);
      },
    );
    return {
      material: 'cloth',
      breakable: false,
      interact: o.open ? 'loot' : 'open',
      mass_kg: 28,
      cover_hazard: true,
      cover_note: 'Anyone in the gang who reads the monogram raises suspicion; hide or rebrand it.',
      owner: 'Cornelius Phineas Harrowgate IV',
      lid_axis: 'x',
      lid_open_rad: 1.75,
      footprint_m: [w, d],
    };
  },
});

export const lootEntries: KitEntry<any>[] = [
  strongbox,
  safe,
  chest,
  lockbox,
  moneyBag,
  goldStack,
  cashStack,
  dynamiteCrate,
  plunger,
  cache,
  satchel,
  mailSack,
  trunk,
];
