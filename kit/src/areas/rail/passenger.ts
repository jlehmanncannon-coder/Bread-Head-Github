import { PAL, PartBuilder, Rng } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { LIVERIES, RP, bar, boxF, cylY, endText, panel, railing, seatAnchor, sideText } from './common';
import type { LiveryId } from './common';
import { bench, carShell, finishCar, lamp } from './carshell';
import type { ShellCtx, ShellOpts } from './carshell';

export interface PaxOptions {
  livery: LiveryId;
  number: number;
  /** Car name lettered under the windows (parlour, dining, sleeping cars). */
  carName: string;
  doorsOpen: boolean;
  cutaway: boolean;
}

const PAX_VARIANTS = [
  { id: 'ht', name: 'Harrowgate Transcontinental', options: { livery: 'ht' as LiveryId } },
  { id: 'cw', name: 'Rival line "C.& W."', options: { livery: 'cw' as LiveryId } },
  { id: 'cutaway', name: 'Cutaway (no roof, for interior views)', options: { cutaway: true } },
];

function paxColours(id: LiveryId): Pick<ShellOpts, 'body' | 'trim' | 'roofCol' | 'interiorWall' | 'ceiling' | 'railCol'> {
  const L = LIVERIES[id];
  return {
    body: id === 'work' ? PAL.woodWeathered : L.body,
    trim: L.trim,
    roofCol: L.roof,
    interiorWall: PAL.woodHoney,
    ceiling: PAL.paintCream,
    railCol: id === 'ht' ? PAL.brass : PAL.ironDark,
  };
}

/** Letterboard name, car name and number on both sides. */
function letter(ctx: ShellCtx, id: LiveryId, number: number, carName?: string): void {
  const L = LIVERIES[id];
  const w2 = ctx.o.width / 2;
  const win = ctx.o.windows;
  const winTop = ctx.floorY + (win?.top ?? ctx.o.wallH - 0.6);
  const sill = ctx.floorY + (win?.sill ?? 1.0);
  for (const s of [-1, 1] as const) {
    sideText(ctx.b, L.name, s, s * w2, (winTop + ctx.eaveY) / 2 + 0.02, 0, 0.24, L.letter, ctx.o.bodyLen * 0.45);
    if (carName) sideText(ctx.b, carName, s, s * w2, (ctx.floorY + sill) / 2 - 0.02, 0, 0.17, L.letter, ctx.o.bodyLen * 0.3);
    sideText(ctx.b, String(number), s, s * w2, (ctx.floorY + sill) / 2 - 0.02, s * (ctx.halfLen - 1.1), 0.16, L.letter, 0.6);
  }
}

function doorsOpen(model: KitModel, open: boolean | undefined): KitModel {
  if (open) {
    for (const k of ['door_front', 'door_rear']) {
      const p = model.parts[k];
      if (p) p.rotation.y = k === 'door_front' ? -1.3 : 1.3;
    }
  }
  return model;
}

// ---------------------------------------------------------------------------------------------
// Day coach
// ---------------------------------------------------------------------------------------------
export const dayCoach: KitEntry<PaxOptions> = {
  id: 'rail_car_coach',
  name: 'Day coach (walkover benches)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable'],
  variants: [...PAX_VARIANTS, { id: 'open', name: 'End doors open', options: { doorsOpen: true } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const number = o.number ?? 20 + rng.int(0, 40);
    const ctx = carShell({
      id: 'rail_car_coach',
      bodyLen: 15,
      platformLen: 1.0,
      windows: { count: 11, w: 0.62, sill: 0.78, top: 1.85 },
      ...paxColours(lv),
      cutaway: o.cutaway,
    });
    const { b, m, floorY, innerX } = ctx;
    letter(ctx, lv, number);
    // aisle runner
    panel(b, 'y', 1, [0, floorY + 0.005, 0], 0.55, ctx.zIn1 - ctx.zIn0 - 0.2, PAL.velvet);
    const seatCol = lv === 'ht' ? PAL.velvet : RPgreen();
    const bw = innerX - 0.34;
    const bx = 0.32 + bw / 2;
    let n = 1;
    ctx.windowZs.forEach((wz, i) => {
      if (i === 0) return; // stove and water cooler bay
      for (const s of [-1, 1]) {
        bench(b, s * bx, wz + 0.05, floorY, bw, -1, seatCol, PAL.woodDark);
        m.collider([s * bx, floorY + 0.4, wz + 0.05], [bw, 0.8, 0.6], 'cover_low');
        for (const k of [-1, 1]) seatAnchor(m, `seat_${n++}`, [s * bx + (k * bw) / 4, floorY + 0.5, wz], true);
      }
    });
    // stove bay
    const zs = ctx.windowZs[0]!;
    cylY(b, 0.26, 1.2, [-0.95, floorY + 0.6, zs], PAL.ironDark, 8);
    cylY(b, 0.08, ctx.eaveY - floorY - 1.2 + 0.4, [-0.95, (floorY + 1.2 + ctx.eaveY + 0.4) / 2, zs], PAL.ironDark, 6);
    b.box([0.7, 0.03, 0.7], [-0.95, floorY + 0.015, zs], PAL.tin);
    m.collider([-0.95, floorY + 0.6, zs], [0.52, 1.2, 0.52], 'cover_low');
    cylY(b, 0.2, 0.7, [0.95, floorY + 0.75, zs], PAL.brass, 8);
    b.box([0.5, 0.4, 0.5], [0.95, floorY + 0.2, zs], PAL.woodDark);
    // luggage racks
    for (const s of [-1, 1]) b.box([0.34, 0.04, ctx.zIn1 - ctx.zIn0 - 1.6], [s * (innerX - 0.2), floorY + 1.95, 0.6], PAL.brass);
    // lamps
    for (const z of [-4.5, 0, 4.5]) lamp(b, 0, ctx.eaveY + 0.25, z);
    return doorsOpen(finishCar(ctx, 'coach', n - 1, { livery: lv, road_number: number }), o.doorsOpen);
  },
};

function RPgreen(): number {
  return 0x4a6b4f;
}

// ---------------------------------------------------------------------------------------------
// Parlour car
// ---------------------------------------------------------------------------------------------
export const parlourCar: KitEntry<PaxOptions> = {
  id: 'rail_car_parlour',
  name: 'First-class parlour car',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'first_class'],
  variants: PAX_VARIANTS,
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const number = o.number ?? 300 + rng.int(0, 20);
    const ctx = carShell({
      id: 'rail_car_parlour',
      bodyLen: 16,
      platformLen: 1.0,
      windows: { count: 8, w: 0.95, sill: 0.75, top: 1.9, z0: -8 + 2.6, z1: 8 - 0.8 },
      bogie: { axles: 3, wheelbase: 2.6, centre: 5.6 },
      ...paxColours(lv),
      cutaway: o.cutaway,
      interiorWall: PAL.woodRed,
    });
    const { b, m, floorY, innerX } = ctx;
    letter(ctx, lv, number, o.carName ?? 'BUTTERMILK');
    // carpet
    panel(b, 'y', 1, [0, floorY + 0.005, 1.0], 2.4, ctx.zIn1 - ctx.zIn0 - 2.2, PAL.velvet);
    // drawing room at the front end: partition with a door gap and a sofa
    const pz = -8 + 2.1;
    b.box([innerX - 0.45, ctx.eaveY - floorY, 0.08], [-(innerX + 0.45) / 2, (floorY + ctx.eaveY) / 2, pz], PAL.woodRed);
    b.box([innerX - 0.45, ctx.eaveY - floorY, 0.08], [(innerX + 0.45) / 2, (floorY + ctx.eaveY) / 2, pz], PAL.woodRed);
    b.box([0.9, ctx.eaveY - floorY - 2.05, 0.08], [0, (floorY + 2.05 + ctx.eaveY) / 2, pz], PAL.woodRed);
    for (const s of [-1, 1]) m.collider([s * (innerX + 0.45) / 2, (floorY + ctx.eaveY) / 2, pz], [innerX - 0.45, ctx.eaveY - floorY, 0.08], 'wall');
    // sofa in the drawing room, facing the rear
    b.box([2.2, 0.42, 0.6], [0, floorY + 0.21, ctx.zIn0 + 0.45], RP.plush);
    b.box([2.2, 0.55, 0.15], [0, floorY + 0.7, ctx.zIn0 + 0.18], RP.plush);
    m.collider([0, floorY + 0.4, ctx.zIn0 + 0.4], [2.2, 0.8, 0.65], 'cover_low');
    let n = 1;
    for (const k of [-0.7, 0, 0.7]) seatAnchor(m, `seat_${n++}`, [k, floorY + 0.45, ctx.zIn0 + 0.45], false);
    // armchairs along both windows, turned a little toward the aisle
    const chair = (x: number, z: number, yaw: number) => {
      b.push([x, floorY, z], [0, yaw, 0]);
      boxF(b, [0.3, 0.2, 0.3], [0, 0.1, 0], PAL.brass, ['-y', '+y']);
      boxF(b, [0.7, 0.3, 0.62], [0, 0.35, 0], RP.plush, ['-y'], [RP.plushDark, RP.plushDark]);
      boxF(b, [0.7, 0.62, 0.14], [0, 0.72, 0.26], RP.plush, ['-y']);
      b.pop();
    };
    ctx.windowZs.forEach((wz) => {
      for (const s of [-1, 1]) {
        const x = s * (innerX - 0.45);
        chair(x, wz, s * 0.35);
        m.collider([x, floorY + 0.45, wz], [0.65, 0.9, 0.65], 'cover_low');
        seatAnchor(m, `seat_${n++}`, [x, floorY + 0.45, wz], true);
      }
    });
    // little tables with lamps between some chairs
    for (let i = 1; i < ctx.windowZs.length; i += 3) {
      const z = (ctx.windowZs[i]! + ctx.windowZs[i - 1]!) / 2;
      for (const s of [-1, 1]) {
        boxF(b, [0.4, 0.6, 0.4], [s * (innerX - 0.25), floorY + 0.3, z], RP.walnut, ['-y']);
        boxF(b, [0.16, 0.25, 0.16], [s * (innerX - 0.25), floorY + 0.725, z], PAL.lampGlow, ['-y']);
      }
    }
    for (const z of [-3.5, 0.5, 4.5]) lamp(b, 0, ctx.eaveY + 0.25, z, PAL.lampGlow, PAL.gold);
    return finishCar(ctx, 'parlour', n - 1, { livery: lv, road_number: number });
  },
};

// ---------------------------------------------------------------------------------------------
// Dining car
// ---------------------------------------------------------------------------------------------
export const diningCar: KitEntry<PaxOptions> = {
  id: 'rail_car_dining',
  name: 'Dining car (kitchen and tables)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable'],
  variants: PAX_VARIANTS,
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const number = o.number ?? 500 + rng.int(0, 20);
    const ctx = carShell({
      id: 'rail_car_dining',
      bodyLen: 16,
      platformLen: 1.0,
      windows: { count: 6, w: 0.9, sill: 0.8, top: 1.9, z0: -8 + 4.6, z1: 8 - 0.6 },
      bogie: { axles: 3, wheelbase: 2.6, centre: 5.6 },
      ...paxColours(lv),
      cutaway: o.cutaway,
      interiorWall: PAL.woodWarm,
    });
    const { b, m, floorY, innerX } = ctx;
    letter(ctx, lv, number, o.carName);
    // kitchen at the front: side corridor on -X, kitchen on +X behind a partition
    const kz0 = ctx.zIn0;
    const kz1 = -8 + 4.2;
    const corrX = -innerX + 0.75;
    b.box([0.08, ctx.eaveY - floorY, kz1 - kz0], [corrX, (floorY + ctx.eaveY) / 2, (kz0 + kz1) / 2], PAL.woodWarm);
    m.collider([corrX, (floorY + ctx.eaveY) / 2, (kz0 + kz1) / 2], [0.08, ctx.eaveY - floorY, kz1 - kz0], 'wall');
    b.box([innerX - corrX, ctx.eaveY - floorY - 2.0, 0.08], [(corrX + innerX) / 2, (floorY + 2.0 + ctx.eaveY) / 2, kz1], PAL.woodWarm);
    b.box([innerX - corrX - 0.8, 2.0, 0.08], [(corrX + 0.8 + innerX) / 2, floorY + 1.0, kz1], PAL.woodWarm);
    m.collider([(corrX + 0.8 + innerX) / 2, floorY + 1.0, kz1], [innerX - corrX - 0.8, 2.0, 0.08], 'wall');
    // range, counters, ice box, pots
    b.box([0.7, 0.9, 1.4], [innerX - 0.35, floorY + 0.45, kz0 + 0.9], PAL.ironDark);
    b.box([0.72, 0.04, 1.42], [innerX - 0.35, floorY + 0.92, kz0 + 0.9], PAL.steel);
    cylY(b, 0.09, ctx.eaveY - floorY - 0.9, [innerX - 0.25, (floorY + 0.9 + ctx.eaveY + 0.4) / 2, kz0 + 0.5], PAL.ironDark, 6);
    for (const dz of [0.6, 1.1]) cylY(b, 0.14, 0.18, [innerX - 0.4, floorY + 1.03, kz0 + dz], PAL.copper, 8);
    b.box([0.6, 0.9, 1.4], [corrX + 0.35, floorY + 0.45, kz0 + 1.5], PAL.woodPale);
    b.box([0.5, 1.5, 0.6], [corrX + 0.3, floorY + 0.75, kz0 + 0.4], PAL.woodHoney); // ice box
    m.collider([innerX - 0.35, floorY + 0.45, kz0 + 0.9], [0.7, 0.9, 1.4], 'cover_low');
    m.collider([corrX + 0.35, floorY + 0.45, kz0 + 1.5], [0.6, 0.9, 1.4], 'cover_low');
    m.anchor('cook', [0.3, floorY, kz0 + 1.2], [0, -Math.PI / 2, 0]);
    // tables for four along the windows
    panel(b, 'y', 1, [0, floorY + 0.005, (kz1 + ctx.zIn1) / 2], 0.6, ctx.zIn1 - kz1 - 0.2, PAL.velvet);
    let n = 1;
    const tableW = innerX - 0.42;
    const tx = 0.38 + tableW / 2;
    const pitch = ctx.windowZs.length > 1 ? ctx.windowZs[1]! - ctx.windowZs[0]! : 1.9;
    const seatCol = lv === 'ht' ? PAL.velvet : RPgreen();
    ctx.windowZs.forEach((wz, i) => {
      for (const s of [-1, 1]) {
        const x = s * tx;
        // tablecloth falls to a skirt: one box with white top and sides, plus a brass pedestal foot
        boxF(b, [tableW, 0.3, 0.8], [x, floorY + 0.63, wz], PAL.paintWhite, ['-y']);
        boxF(b, [0.12, 0.48, 0.12], [x, floorY + 0.24, wz], PAL.brass, ['-y', '+y']);
        // booths shared back to back between tables (one per gap, plus the two ends)
        for (const d of [-1, 1] as const) {
          for (const k of [-1, 1]) seatAnchor(m, `seat_${n++}`, [x + (k * tableW) / 4, floorY + 0.5, wz + d * 0.62], d > 0);
          if (d > 0 && i !== ctx.windowZs.length - 1) continue;
          const bz = wz + d * pitch / 2;
          const edge = (i === 0 && d < 0) || (i === ctx.windowZs.length - 1 && d > 0);
          boxF(b, [tableW, 0.48, edge ? 0.5 : 1.0], [x, floorY + 0.24, bz - (edge ? d * 0.2 : 0)], seatCol, ['-y'], [PAL.woodDark, PAL.woodDark]);
          boxF(b, [tableW, 0.62, 0.1], [x, floorY + 0.79, bz], PAL.woodDark, ['-y']);
        }
        m.collider([x, floorY + 0.45, wz], [tableW, 0.9, pitch], 'cover_low');
      }
    });
    for (const z of [-1.5, 2.5, 6]) lamp(b, 0, ctx.eaveY + 0.25, z);
    return finishCar(ctx, 'dining', n - 1, { livery: lv, road_number: number, covers: n - 1 });
  },
};

// ---------------------------------------------------------------------------------------------
// Sleeping car
// ---------------------------------------------------------------------------------------------
export const sleepingCar: KitEntry<PaxOptions & { curtainsClosed: number }> = {
  id: 'rail_car_sleeper',
  name: 'Sleeping car (sections with berths and curtains)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'sleeper'],
  variants: [...PAX_VARIANTS, { id: 'night', name: 'Night: all curtains closed', options: { curtainsClosed: 1 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const number = o.number ?? 700 + rng.int(0, 20);
    const ctx = carShell({
      id: 'rail_car_sleeper',
      bodyLen: 16,
      platformLen: 1.0,
      windows: { count: 6, w: 0.75, sill: 0.8, top: 1.75, z0: -8 + 1.2, z1: 8 - 1.8 },
      bogie: { axles: 3, wheelbase: 2.6, centre: 5.6 },
      ...paxColours(lv),
      cutaway: o.cutaway,
      interiorWall: RP.walnut,
    });
    const { b, m, floorY, innerX } = ctx;
    letter(ctx, lv, number, o.carName ?? 'WHISPERPINES');
    const closed = o.curtainsClosed ?? 0.45;
    const cr = rng.fork('curtains');
    // sections: facing seats that make the lower berth, upper berth above, curtains on the aisle
    const secW = innerX - 0.4;
    const sx = 0.4 + secW / 2;
    let n = 1;
    const berths: string[] = [];
    ctx.windowZs.forEach((wz, i) => {
      for (const s of [-1, 1]) {
        const x = s * sx;
        // lower berth made up as a bed (white top), pillow, upper berth, partition
        const bedSide = [PAL.woodDark, PAL.woodDark, undefined, PAL.woodDark, PAL.woodDark, PAL.woodDark];
        b.box([secW, 0.6, 1.9], [x, floorY + 0.3, wz], PAL.paintWhite, { faceColors: bedSide });
        b.box([secW * 0.6, 0.1, 0.3], [x + s * 0.1, floorY + 0.65, wz - 0.72], PAL.paintCream);
        b.box([secW, 0.18, 1.9], [x, floorY + 1.6, wz], PAL.paintWhite, { faceColors: bedSide });
        b.box([secW, 2.0, 0.05], [x, floorY + 1.0, wz + 0.97], RP.walnut);
        m.collider([x, floorY + 0.3, wz], [secW, 0.6, 1.9], 'cover_low');
        m.collider([x, floorY + 1.6, wz], [secW, 0.18, 1.9], 'prop');
        m.collider([x, floorY + 1.0, wz + 0.97], [secW, 2.0, 0.05], 'wall');
        // curtains on the aisle side: drawn amount varies per berth
        const pull = closed >= 1 ? 1 : cr.next() < closed ? 1 : cr.range(0.15, 0.4);
        const cw = 1.9 * pull;
        const cx = s * 0.42;
        const col = (i + (s > 0 ? 1 : 0)) % 2 ? RP.plush : 0x7d6a2e;
        b.box([0.04, 1.95, cw], [cx, floorY + 1.0, wz - 0.95 + cw / 2], col, { faceColors: [undefined, undefined, PAL.brass] });
        const nm = `berth_${n}`;
        m.anchor(nm, [x, floorY + 0.65, wz + 0.1], [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]);
        berths.push(nm);
        m.anchor(`berth_${n}_upper`, [x, floorY + 1.75, wz + 0.1], [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]);
        seatAnchor(m, `seat_${n}`, [x, floorY + 0.62, wz - 0.4], false);
        n++;
      }
    });
    // washroom at the rear
    const wz0 = ctx.zIn1 - 1.0;
    b.box([innerX - 0.4, ctx.eaveY - floorY, 0.06], [(innerX + 0.4) / 2, (floorY + ctx.eaveY) / 2, wz0], RP.walnut);
    b.box([0.5, 0.85, 0.5], [innerX - 0.3, floorY + 0.425, ctx.zIn1 - 0.4], PAL.paintWhite);
    b.box([0.3, 0.45, 0.04], [innerX - 0.3, floorY + 1.4, ctx.zIn1 - 0.06], PAL.glass);
    m.collider([(innerX + 0.4) / 2, (floorY + ctx.eaveY) / 2, wz0], [innerX - 0.4, ctx.eaveY - floorY, 0.06], 'wall');
    for (const z of [-4, 0, 4]) lamp(b, 0, ctx.eaveY + 0.25, z);
    return finishCar(ctx, 'sleeper', n - 1, { livery: lv, road_number: number, berths: berths.length * 2, berth_anchors: berths });
  },
};

// ---------------------------------------------------------------------------------------------
// Baggage and mail car (with the safe)
// ---------------------------------------------------------------------------------------------
export const baggageMailCar: KitEntry<PaxOptions & { safeOpenRad: number; sideDoorsOpen: number }> = {
  id: 'rail_car_baggage_mail',
  name: 'Baggage and mail car (sorting desk, safe)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'robbery_target'],
  variants: [...PAX_VARIANTS, { id: 'robbed', name: 'Doors open, safe blown', options: { safeOpenRad: 1.9, sideDoorsOpen: 1 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const L = LIVERIES[lv];
    const number = o.number ?? 40 + rng.int(0, 20);
    const ctx = carShell({
      id: 'rail_car_baggage_mail',
      bodyLen: 15,
      platformLen: 0.9,
      windows: { count: 4, w: 0.55, sill: 1.0, top: 1.75, z0: -7.5 + 0.6, z1: -7.5 + 5.0, bars: true },
      sideDoors: [{ z: 2.2, w: 1.5, name: 'side_door', h: 2.05 }],
      ...paxColours(lv),
      cutaway: o.cutaway,
      interiorWall: PAL.woodPale,
      lining: true,
    });
    const { b, m, floorY, innerX } = ctx;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      sideText(b, L.name, s, s * w2, ctx.eaveY - 0.32, -0.5, 0.22, L.letter, 6);
      sideText(b, 'MAIL', s, s * w2, floorY + 0.55, -4.9, 0.22, L.letter, 2.2);
    }
    // mail end (front): sorting desk with pigeonholes and mail sacks
    const deskZ = -7.5 + 2.8;
    b.box([0.6, 0.9, 3.6], [-(innerX - 0.3), floorY + 0.45, deskZ], PAL.woodWarm);
    b.box([0.65, 0.04, 3.65], [-(innerX - 0.3), floorY + 0.92, deskZ], PAL.woodPale);
    b.box([0.35, 0.9, 3.6], [-(innerX - 0.18), floorY + 1.5, deskZ], PAL.woodHoney, { faceColors: [PAL.woodDark] });
    for (let k = 0; k < 7; k++) b.box([0.36, 0.02, 3.6], [-(innerX - 0.17), floorY + 1.1 + k * 0.13, deskZ], PAL.woodWarm);
    for (let k = 0; k < 9; k++) b.box([0.36, 0.9, 0.02], [-(innerX - 0.17), floorY + 1.5, deskZ - 1.8 + k * 0.45], PAL.woodWarm);
    m.collider([-(innerX - 0.3), floorY + 0.45, deskZ], [0.6, 0.9, 3.6], 'cover_low');
    m.anchor('desk', [-(innerX - 0.9), floorY, deskZ], [0, -Math.PI / 2, 0]);
    // sack rack on the other wall
    for (let k = 0; k < 5; k++) {
      const z = -7.5 + 1.2 + k * 0.6;
      b.box([0.5, 0.75, 0.45], [innerX - 0.3, floorY + 0.75 + (k % 2) * 0.05, z], PAL.canvas, { rot: [0, 0, 0.1] });
      b.box([0.08, 0.15, 0.08], [innerX - 0.3, floorY + 1.18, z], PAL.rope);
    }
    m.collider([innerX - 0.3, floorY + 0.6, -7.5 + 2.4], [0.55, 1.2, 3.0], 'cover_low');
    // THE SAFE: iron box with a hinged door part, at the rear end of the mail section
    const safeZ = -0.6;
    const safeX = innerX - 0.5;
    const sw = 0.85;
    const sh = 1.15;
    const sd = 0.8;
    b.box([sd, sh, sw], [safeX, floorY + sh / 2 + 0.08, safeZ], 0x3b4a3f, { faceColors: [undefined, PAL.ironDark] });
    b.box([sd + 0.06, 0.08, sw + 0.06], [safeX, floorY + 0.04, safeZ], PAL.ironDark);
    b.box([sd + 0.04, 0.06, sw + 0.04], [safeX, floorY + sh + 0.1, safeZ], PAL.gold);
    m.collider([safeX, floorY + sh / 2 + 0.08, safeZ], [sd, sh, sw], 'cover_high');
    // door faces the aisle (-X), hinged at its -Z edge
    const sdoor = new PartBuilder();
    const dw = sw - 0.1;
    const dh = sh - 0.14;
    sdoor.box([0.08, dh, dw], [-0.04, dh / 2, dw / 2], 0x46584b);
    sdoor.box([0.02, dh - 0.12, dw - 0.12], [-0.085, dh / 2, dw / 2], PAL.gold);
    sdoor.box([0.02, dh - 0.18, dw - 0.18], [-0.09, dh / 2, dw / 2], 0x46584b);
    cylY(sdoor, 0.1, 0.06, [-0.12, dh * 0.62, dw / 2], PAL.nickel, 8, undefined, PAL.ironDark);
    sdoor.box([0.06, 0.05, 0.22], [-0.12, dh * 0.4, dw / 2], PAL.brass);
    drawTextOnSafe(sdoor, dh, dw);
    const sPart = m.part('safe_door', sdoor.build('safe_door'), [safeX - sd / 2, floorY + 0.15, safeZ - dw / 2]);
    sPart.rotation.y = -(o.safeOpenRad ?? 0);
    // the loot inside
    b.box([sd - 0.2, 0.25, sw - 0.2], [safeX + 0.05, floorY + 0.4, safeZ], PAL.paintSage);
    b.box([sd - 0.2, 0.06, sw - 0.2], [safeX + 0.05, floorY + 0.7, safeZ], PAL.ironDark);
    b.box([0.25, 0.2, 0.3], [safeX, floorY + 0.85, safeZ], PAL.canvas);
    m.anchor('safe', [safeX - sd / 2 - 0.6, floorY, safeZ], [0, -Math.PI / 2, 0]);
    // baggage end (rear): trunks, crates, a bicycle-shaped mystery under a sheet
    const br = rng.fork('bags');
    for (let k = 0; k < 7; k++) {
      const z = 3.6 + (k % 4) * 0.9;
      const x = (k < 4 ? -1 : 1) * (innerX - 0.45);
      const h = br.range(0.4, 0.7);
      b.box([0.8, h, 0.7], [x, floorY + h / 2, z], br.pick([PAL.leather, PAL.woodWarm, PAL.paintNavy, PAL.leatherDark]), { rot: [0, br.range(-0.15, 0.15), 0] });
      b.box([0.82, 0.04, 0.72], [x, floorY + h * 0.7, z], PAL.brass, { rot: [0, 0, 0] });
      m.collider([x, floorY + h / 2, z], [0.8, h, 0.7], 'cover_low');
    }
    b.gable([1.0, 0.9, 0.7], [0, floorY + 0.45, 6.3], PAL.canvas, { rot: [0, Math.PI / 2, 0] });
    m.collider([0, floorY + 0.45, 6.3], [0.7, 0.9, 1.0], 'cover_low');
    // messenger's stool and a lamp
    b.box([0.35, 0.6, 0.35], [-0.2, floorY + 0.3, deskZ], PAL.woodDark);
    seatAnchor(m, 'seat_1', [-0.2, floorY + 0.62, deskZ], true);
    for (const z of [-4.5, 0.5, 4.5]) lamp(b, 0, ctx.eaveY + 0.25, z);
    const model = finishCar(ctx, 'baggage_mail', 1, { livery: lv, road_number: number, safe: { part: 'safe_door', anchor: 'safe', hinge_axis: 'y', open_rad: 1.9 } });
    const so = o.sideDoorsOpen ?? 0;
    for (const k of ['side_door_l', 'side_door_r']) if (model.parts[k]) model.parts[k]!.position.z += so * 1.5;
    return model;
  },
};

function drawTextOnSafe(pb: PartBuilder, dh: number, dw: number): void {
  // "H.T." on the safe door, facing -X (read from the aisle)
  sideText(pb, 'H.T.', -1, -0.1, dh * 0.82, dw / 2, 0.09, PAL.gold, dw * 0.6);
}

// ---------------------------------------------------------------------------------------------
// Express car (strongbox)
// ---------------------------------------------------------------------------------------------
export const expressCar: KitEntry<PaxOptions & { lidOpenRad: number }> = {
  id: 'rail_car_express',
  name: 'Express car (messenger and strongbox)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'robbery_target'],
  variants: [...PAX_VARIANTS, { id: 'open', name: 'Strongbox open', options: { lidOpenRad: 1.6 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const L = LIVERIES[lv];
    const number = o.number ?? 60 + rng.int(0, 20);
    const ctx = carShell({
      id: 'rail_car_express',
      bodyLen: 13,
      platformLen: 0.9,
      windows: { count: 2, w: 0.5, sill: 1.05, top: 1.7, z0: -6.5 + 0.6, z1: -6.5 + 2.4, bars: true },
      sideDoors: [{ z: 1.0, w: 1.4, name: 'side_door', h: 2.05 }],
      ...paxColours(lv),
      cutaway: o.cutaway,
      body: lv === 'ht' ? 0x6e5a2a : 0x2f3f52,
      interiorWall: PAL.woodPale,
    });
    const { b, m, floorY, innerX } = ctx;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      sideText(b, L.initials + ' EXPRESS', s, s * w2, ctx.eaveY - 0.32, -0.5, 0.24, L.letter, 6);
      sideText(b, 'VALUABLES', s, s * w2, floorY + 0.5, -3.9, 0.16, L.letter, 1.8);
    }
    // the strongbox: iron-banded chest bolted to the floor, lid as a part
    const bx = innerX - 0.55;
    const bz = -3.8;
    b.box([0.8, 0.6, 1.2], [bx, floorY + 0.3, bz], PAL.woodDark);
    for (const dz of [-0.45, 0, 0.45]) b.box([0.84, 0.62, 0.06], [bx, floorY + 0.31, bz + dz], PAL.ironDark);
    b.box([0.04, 0.16, 0.12], [bx - 0.42, floorY + 0.5, bz], PAL.brass);
    const lid = new PartBuilder();
    lid.box([0.82, 0.14, 1.22], [-0.41, 0.07, 0], PAL.woodDark);
    for (const dz of [-0.45, 0, 0.45]) lid.box([0.86, 0.16, 0.06], [-0.41, 0.08, dz], PAL.ironDark);
    const lp = m.part('strongbox_lid', lid.build('strongbox_lid'), [bx + 0.4, floorY + 0.6, bz]);
    lp.rotation.z = -(o.lidOpenRad ?? 0);
    b.box([0.6, 0.12, 1.0], [bx, floorY + 0.55, bz], PAL.gold); // gold bars glint
    m.collider([bx, floorY + 0.35, bz], [0.8, 0.7, 1.2], 'cover_low');
    m.anchor('strongbox', [bx - 0.9, floorY, bz], [0, -Math.PI / 2, 0]);
    // parcel shelves and a messenger desk with a shotgun rack
    for (let k = 0; k < 3; k++) b.box([0.45, 0.03, 4.0], [-(innerX - 0.22), floorY + 0.6 + k * 0.55, 3.6], PAL.woodWarm);
    for (const dz of [-2, 0, 2]) b.box([0.45, 1.7, 0.05], [-(innerX - 0.22), floorY + 0.85, 3.6 + dz], PAL.woodWarm);
    const pr = rng.fork('parcels');
    for (let k = 0; k < 9; k++) {
      const h = pr.range(0.18, 0.4);
      b.box([0.35, h, pr.range(0.3, 0.6)], [-(innerX - 0.22), floorY + 0.615 + Math.floor(k / 3) * 0.55 + h / 2, 3.6 - 1.4 + (k % 3) * 1.3], pr.pick([PAL.canvas, PAL.woodPale, PAL.paintCream]));
    }
    m.collider([-(innerX - 0.22), floorY + 0.85, 3.6], [0.45, 1.7, 4.0], 'cover_high');
    b.box([0.6, 0.78, 1.2], [-(innerX - 0.3), floorY + 0.39, -4.2], PAL.woodWarm);
    b.box([0.65, 0.04, 1.25], [-(innerX - 0.3), floorY + 0.8, -4.2], PAL.leather);
    b.box([0.4, 0.5, 0.4], [-0.5, floorY + 0.25, -4.2], PAL.woodDark);
    m.collider([-(innerX - 0.3), floorY + 0.39, -4.2], [0.6, 0.78, 1.2], 'cover_low');
    seatAnchor(m, 'seat_1', [-0.5, floorY + 0.52, -4.2], true);
    b.box([0.06, 0.8, 0.6], [-(innerX - 0.03), floorY + 1.5, -5.4], PAL.woodDark);
    bar(b, [-(innerX - 0.08), floorY + 1.3, -5.6], [-(innerX - 0.08), floorY + 1.75, -5.2], 0.05, PAL.gunBlue);
    for (const z of [-3, 2]) lamp(b, 0, ctx.eaveY + 0.25, z);
    const model = finishCar(ctx, 'express', 1, { livery: lv, road_number: number, strongbox: { part: 'strongbox_lid', anchor: 'strongbox' } });
    return model;
  },
};

// ---------------------------------------------------------------------------------------------
// Observation car
// ---------------------------------------------------------------------------------------------
export const observationCar: KitEntry<PaxOptions> = {
  id: 'rail_car_observation',
  name: 'Observation car (open rear platform)',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'first_class'],
  variants: PAX_VARIANTS,
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const L = LIVERIES[lv];
    const number = o.number ?? 900 + rng.int(0, 9);
    const ctx = carShell({
      id: 'rail_car_observation',
      bodyLen: 14,
      platformLen: 1.0,
      rearPlatformLen: 2.2,
      windows: { count: 9, w: 0.95, sill: 0.65, top: 1.95, glass: 'transom' },
      bogie: { axles: 3, wheelbase: 2.6, centre: 5.2 },
      ...paxColours(lv),
      cutaway: o.cutaway,
      interiorWall: PAL.woodRed,
    });
    const { b, m, floorY } = ctx;
    letter(ctx, lv, number, o.carName ?? 'HORIZON');
    // lounge: sofas facing the windows, armchairs at the rear windows
    panel(b, 'y', 1, [0, floorY + 0.005, 0], 2.5, 13.2, RP.plush);
    let n = 1;
    for (const s of [-1, 1]) {
      for (const z of [-4.2, -1.6, 1.0]) {
        b.box([0.6, 0.42, 1.8], [s * 0.35, floorY + 0.21, z], RP.plush);
        b.box([0.14, 0.5, 1.8], [s * 0.05, floorY + 0.65, z], RP.plush);
        m.collider([s * 0.35, floorY + 0.4, z], [0.75, 0.8, 1.8], 'cover_low');
        for (const k of [-0.5, 0.5]) seatAnchor(m, `seat_${n++}`, [s * 0.4, floorY + 0.45, z + k], true);
        m.anchors[`seat_${n - 1}`]!.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        m.anchors[`seat_${n - 2}`]!.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
    }
    // rear lounge chairs looking out the back door
    for (const x of [-0.9, 0.9]) {
      b.box([0.65, 0.4, 0.65], [x, floorY + 0.2, 5.6], RP.plush);
      b.box([0.65, 0.6, 0.14], [x, floorY + 0.65, 5.25], RP.plush);
      m.collider([x, floorY + 0.4, 5.5], [0.7, 0.8, 0.75], 'cover_low');
      seatAnchor(m, `seat_${n++}`, [x, floorY + 0.45, 5.6], false);
    }
    // rear platform: brass railing all round and a lit drumhead sign
    const hz = ctx.halfLen;
    const zEnd = hz + 2.2 - 0.04;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1]) railing(b, [s * (w2 - 0.06), hz + 0.6], [s * (w2 - 0.06), zEnd], floorY, 1.0, 3, PAL.brass, 0.045);
    b.box([0.95, 0.95, 0.12], [0, floorY + 1.05, zEnd + 0.05], PAL.ironDark);
    cylZ8(b, zEnd + 0.12, floorY + 1.1, 0.42, L.body);
    endText(b, L.initials, 1, 0, floorY + 1.16, zEnd + 0.2, 0.2, L.letter, 0.6);
    endText(b, 'LIMITED', 1, 0, floorY + 0.94, zEnd + 0.2, 0.08, L.letter, 0.5);
    m.anchor('drumhead', [0, floorY + 1.1, zEnd + 0.2]);
    // folding stools on the platform for speechmaking
    for (const x of [-0.8, 0.8]) b.box([0.4, 0.45, 0.4], [x, floorY + 0.225, hz + 1.2], PAL.woodHoney);
    seatAnchor(m, `seat_${n++}`, [-0.8, floorY + 0.47, hz + 1.2], false);
    seatAnchor(m, `seat_${n++}`, [0.8, floorY + 0.47, hz + 1.2], false);
    m.anchor('speech', [0, floorY, zEnd - 0.4], [0, Math.PI, 0]);
    for (const z of [-4, 0, 4]) lamp(b, 0, ctx.eaveY + 0.25, z, PAL.lampGlow, PAL.gold);
    lamp(b, 0, ctx.eaveY - 0.2, hz + 1.4);
    return finishCar(ctx, 'observation', n - 1, { livery: lv, road_number: number });
  },
};

/** Round sign: an octagonal disc facing +Z with a gold rim. */
function cylZ8(pb: PartBuilder, z: number, y: number, r: number, col: number): void {
  pb.prism(r, 0.08, 10, [0, y, z], col, { rot: [Math.PI / 2, 0, 0], capColor: col });
  pb.prism(r + 0.04, 0.05, 10, [0, y, z - 0.03], PAL.gold, { rot: [Math.PI / 2, 0, 0] });
}
