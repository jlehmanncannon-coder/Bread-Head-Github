import { PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { LIVERIES, RP, bar, boxF, cylY, cylZ, endText, ladder, panel, railing, ringZ, seatAnchor, sideText } from './common';
import type { LiveryId } from './common';
import { carShell, finishCar, lamp, quadSide } from './carshell';
import type { ShellCtx } from './carshell';

export interface FreightOptions {
  livery: LiveryId;
  number: number;
  doorOpen: number;
  cargo: string;
  cutaway: boolean;
}

const FREIGHT_VARIANTS = [
  { id: 'ht', name: 'Harrowgate Transcontinental', options: { livery: 'ht' as LiveryId } },
  { id: 'cw', name: 'Rival line "C.& W."', options: { livery: 'cw' as LiveryId } },
  { id: 'work', name: 'Worn', options: { livery: 'work' as LiveryId } },
];

function freightCol(lv: LiveryId): { body: number; letter: number; roof: number } {
  if (lv === 'cw') return { body: 0x5b4636, letter: PAL.paintCream, roof: 0x3a332d };
  if (lv === 'work') return { body: PAL.woodWeathered, letter: shade(PAL.chalk, -0.15), roof: PAL.woodGrey };
  return { body: RP.oxide, letter: PAL.paintCream, roof: 0x4a3a30 };
}

/** Reporting marks and number on both sides near the left end, plus capacity stencil. */
function reportingMarks(ctx: ShellCtx, lv: LiveryId, number: number, y: number, x: number, bigText?: string, bigY?: number): void {
  const L = LIVERIES[lv];
  const c = freightCol(lv);
  for (const s of [-1, 1] as const) {
    const zEnd = -s * (ctx.halfLen - 1.5);
    sideText(ctx.b, L.id === 'work' ? 'H.T.' : L.initials, s, s * x, y + 0.16, zEnd, 0.26, c.letter, 2.2);
    sideText(ctx.b, String(number), s, s * x, y - 0.18, zEnd, 0.22, c.letter, 2.2);
    if (bigText) sideText(ctx.b, bigText, s, s * x, bigY ?? y, s * 0.8, 0.3, c.letter, ctx.o.bodyLen * 0.4);
  }
}

/** Vertical board battens on a freight car side (outward quads only). */
function battens(ctx: ShellCtx, color: number, y0: number, y1: number, skip: [number, number][] = []): void {
  const w2 = ctx.o.width / 2;
  for (const s of [-1, 1] as const) {
    for (let z = -ctx.halfLen + 0.5; z < ctx.halfLen - 0.3; z += 0.75) {
      if (skip.some(([a, c]) => z > a - 0.1 && z < c + 0.1)) continue;
      quadSide(ctx.b, s * (w2 + 0.004), s, y0, y1, z - 0.025, z + 0.025, color);
    }
  }
}

/** Classic wooden-car X bracing on each side panel between door and ends. */
function bracing(ctx: ShellCtx, color: number, y0: number, y1: number, z0: number, z1: number): void {
  const w2 = ctx.o.width / 2;
  for (const s of [-1, 1]) {
    const x = s * (w2 + 0.02);
    bar(ctx.b, [x, y0, z0], [x, y1, (z0 + z1) / 2], 0.06, color);
    bar(ctx.b, [x, y1, (z0 + z1) / 2], [x, y0, z1], 0.06, color);
  }
}

// ---------------------------------------------------------------------------------------------
// Boxcar
// ---------------------------------------------------------------------------------------------
export const boxcar: KitEntry<FreightOptions> = {
  id: 'rail_car_box',
  name: 'Boxcar (sliding doors, room to hide)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'interior', 'walkable', 'hideout'],
  variants: [
    ...FREIGHT_VARIANTS,
    { id: 'open', name: 'Doors open, hay inside', options: { doorOpen: 1, cargo: 'hay' } },
    { id: 'cutaway', name: 'Cutaway', options: { cutaway: true, cargo: 'crates' } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const c = freightCol(lv);
    const number = o.number ?? 12000 + rng.int(0, 7999);
    const ctx = carShell({
      id: 'rail_car_box',
      bodyLen: 10.6,
      width: 2.8,
      floorY: 1.15,
      wallH: 2.35,
      roof: 'gable',
      freight: true,
      sideDoors: [{ z: 0, w: 1.8, name: 'side_door', h: 2.1, color: shade(c.body, -0.06) }],
      body: c.body,
      trim: c.letter,
      roofCol: c.roof,
      interiorWall: PAL.woodWeathered,
      lining: false,
      bogie: { wheelbase: 1.55 },
      ladders: 'corners',
      cutaway: o.cutaway,
    });
    const { b, m, floorY, eaveY } = ctx;
    battens(ctx, shade(c.body, -0.15), floorY + 0.02, eaveY - 0.02, [[-1.0, 1.0]]);
    bracing(ctx, shade(c.body, -0.25), floorY + 0.1, eaveY - 0.1, -ctx.halfLen + 0.3, -1.1);
    bracing(ctx, shade(c.body, -0.25), floorY + 0.1, eaveY - 0.1, 1.1, ctx.halfLen - 0.3);
    reportingMarks(ctx, lv, number, floorY + 1.6, ctx.o.width / 2 + 0.02);
    // brake wheel on the B end
    cylZ(b, 0.25, 0.04, [0, eaveY + 0.1, ctx.halfLen + 0.15], PAL.ironDark, 8);
    b.box([0.05, eaveY - 1.0, 0.05], [0, (eaveY + 1.0) / 2, ctx.halfLen + 0.1], PAL.ironDark);
    m.anchor('brake_wheel', [0, eaveY + 0.1, ctx.halfLen + 0.4], [0, Math.PI, 0]);
    // cargo inside
    const cargo = o.cargo ?? 'empty';
    const hide: [number, number, number][] = [];
    if (cargo === 'hay') {
      for (const z of [-3.8, -2.6, 2.6, 3.8]) {
        for (const x of [-0.7, 0.7]) b.box([1.2, 0.5, 1.0], [x, floorY + 0.25, z], PAL.hay, { rot: [0, rng.range(-0.1, 0.1), 0] });
        b.box([1.2, 0.5, 1.0], [0, floorY + 0.75, z], shade(PAL.hay, -0.08), { rot: [0, rng.range(-0.2, 0.2), 0] });
        m.collider([0, floorY + 0.5, z], [2.5, 1.0, 1.0], 'cover_low');
      }
      hide.push([0, floorY, -4.6], [0, floorY, 4.6]);
    } else if (cargo === 'crates') {
      for (const z of [-4.1, -3.0, 3.0, 4.1]) {
        for (const x of [-0.75, 0.75]) {
          const h = rng.range(0.8, 1.3);
          boxF(b, [1.0, h, 0.95], [x, floorY + h / 2, z], rng.pick([PAL.woodPale, PAL.woodHoney]), ['-y']);
          m.collider([x, floorY + h / 2, z], [1.0, h, 0.95], 'cover_high');
        }
      }
      hide.push([0, floorY, -4.8], [0, floorY, 4.8]);
    } else {
      hide.push([0.9, floorY, -4.6], [-0.9, floorY, 4.6]);
    }
    hide.forEach((p, i) => m.anchor(`hide_${i + 1}`, p));
    const model = finishCar(ctx, 'boxcar', 0, { livery: lv, road_number: number, capacity_kg: 18000, hide_spots: hide.length, cargo });
    slideDoors(model, o.doorOpen ?? 0, 1.8);
    return model;
  },
};

function slideDoors(model: KitModel, amount: number, w: number): void {
  for (const k of ['side_door_l', 'side_door_r']) {
    const p = model.parts[k];
    if (p) p.position.z += amount * w;
  }
}

// ---------------------------------------------------------------------------------------------
// Refrigerator car
// ---------------------------------------------------------------------------------------------
export const reeferCar: KitEntry<FreightOptions & { hatchesOpen: number }> = {
  id: 'rail_car_reefer',
  name: 'Refrigerator car (ice hatches)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'interior', 'walkable'],
  variants: [...FREIGHT_VARIANTS, { id: 'iced', name: 'Ice hatches open', options: { hatchesOpen: 1.2 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const number = o.number ?? 5000 + rng.int(0, 999);
    const body = lv === 'cw' ? 0xd9c9a0 : lv === 'work' ? shade(PAL.paintCream, -0.2) : 0xe6cf8a;
    const ctx = carShell({
      id: 'rail_car_reefer',
      bodyLen: 10.2,
      width: 2.85,
      floorY: 1.15,
      wallH: 2.35,
      roof: 'gable',
      freight: true,
      sideDoors: [{ z: 0, w: 1.3, name: 'side_door', h: 2.0, color: shade(body, -0.05) }],
      body,
      trim: PAL.ink,
      roofCol: RP.oxideDark,
      interiorWall: PAL.tin,
      lining: false,
      ladders: 'corners',
      under: RP.oxideDark,
      cutaway: o.cutaway,
    });
    const { b, m, floorY, eaveY } = ctx;
    const w2 = ctx.o.width / 2;
    // dark oxide ends and lower sill band
    for (const s of [-1, 1] as const) {
      quadSide(b, s * (w2 + 0.004), s, floorY - 0.02, floorY + 0.22, -ctx.halfLen, ctx.halfLen, RP.oxideDark);
      sideText(b, 'FRESH FRUIT', s, s * w2, eaveY - 0.45, s * -2.6, 0.26, RP.oxideDark, 3.4);
      sideText(b, 'REFRIGERATOR', s, s * w2, eaveY - 0.85, s * -2.6, 0.18, RP.oxideDark, 3.4);
      sideText(b, LIVERIES[lv].initials + ' ' + number, s, s * w2, floorY + 0.6, s * 2.8, 0.18, PAL.ink, 3.0);
    }
    battens(ctx, shade(body, -0.12), floorY + 0.24, eaveY - 0.02, [[-0.75, 0.75]]);
    // ice hatches at both ends of the roof (parts hinged at their outer edge)
    const hY = eaveY + 0.35;
    for (const e of [-1, 1] as const) {
      for (const s of [-1, 1] as const) {
        const hp = new PartBuilder();
        hp.box([0.7, 0.06, 0.7], [-s * 0.35, 0.03, 0], RP.oxideDark);
        hp.box([0.08, 0.05, 0.3], [-s * 0.6, 0.08, 0], PAL.iron);
        const name = `ice_hatch_${e < 0 ? 'f' : 'r'}${s < 0 ? 'l' : 'r'}`;
        const part = m.part(name, hp.build(name), [s * 0.8, hY - 0.18, e * (ctx.halfLen - 0.75)]);
        part.rotation.z = s * (o.hatchesOpen ?? 0);
      }
      // ice bunker behind a grille inside
      b.box([2.6, eaveY - floorY - 0.2, 0.06], [0, (floorY + eaveY) / 2, e * (ctx.halfLen - 1.2)], PAL.tin);
      b.box([2.6, 1.0, 1.0], [0, floorY + 0.5, e * (ctx.halfLen - 0.65)], 0xcfe4ea);
      m.collider([0, (floorY + eaveY) / 2, e * (ctx.halfLen - 1.2)], [2.6, eaveY - floorY - 0.2, 0.06], 'wall');
    }
    // crates of fruit stacked in the middle
    for (let k = 0; k < 6; k++) {
      const z = -2.8 + (k % 3) * 0.75 + (k >= 3 ? 3.6 : 0);
      for (const x of [-0.8, 0.8]) {
        boxF(b, [0.9, 0.5, 0.6], [x, floorY + 0.25, z], PAL.woodPale, ['-y'], [undefined, undefined, rng.pick([PAL.paintMustard, PAL.paintRed, 0x8fb35a])]);
      }
    }
    m.anchor('hide_1', [0, floorY, 0]);
    return finishCar(ctx, 'reefer', 0, { livery: lv, road_number: number, ice_hatches: 4 });
  },
};

// ---------------------------------------------------------------------------------------------
// Stock car (slatted)
// ---------------------------------------------------------------------------------------------
export const stockCar: KitEntry<FreightOptions & { cattle: number }> = {
  id: 'rail_car_stock',
  name: 'Stock car (slatted, cattle)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'interior', 'walkable'],
  variants: [...FREIGHT_VARIANTS, { id: 'empty', name: 'Empty, door open', options: { cattle: 0, doorOpen: 1 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const c = freightCol(lv);
    const body = lv === 'ht' ? 0x9a5a3a : c.body;
    const number = o.number ?? 30000 + rng.int(0, 999);
    const ctx = carShell({
      id: 'rail_car_stock',
      bodyLen: 10.4,
      width: 2.8,
      floorY: 1.15,
      wallH: 2.35,
      roof: 'gable',
      freight: true,
      noSides: true,
      body,
      trim: c.letter,
      roofCol: c.roof,
      lining: false,
      ladders: 'corners',
      cutaway: o.cutaway,
    });
    reportingMarks(ctx, lv, number, ctx.eaveY - 0.35, ctx.o.width / 2 + 0.05);
    return stockSlats(ctx, body, rng, lv, number, o);
  },
};

function stockSlats(ctx: ShellCtx, body: number, rng: Rng, lv: LiveryId, number: number, o: Partial<FreightOptions & { cattle: number }>): KitModel {
  const { b, m, floorY, eaveY } = ctx;
  const w2 = ctx.o.width / 2;
  const hz = ctx.halfLen;
  // slats: horizontal boards with gaps, the gaps let you see (and shoot) the cattle
  for (const s of [-1, 1] as const) {
    const x = s * (w2 - 0.04);
    for (let k = 0; k < 7; k++) {
      const y = floorY + 0.12 + k * 0.3;
      for (const [z0, z1] of [[-hz, -0.8], [0.8, hz]] as const) boxF(b, [0.06, 0.14, z1 - z0], [x, y, (z0 + z1) / 2], body, [], [shade(body, s > 0 ? 0 : -0.1)]);
    }
    for (let z = -hz + 0.05; z <= hz; z += 1.3) {
      if (Math.abs(z) < 0.9) continue;
      b.box([0.1, eaveY - floorY, 0.12], [s * (w2 - 0.02), (floorY + eaveY) / 2, z], shade(body, -0.2));
    }
    b.box([0.1, eaveY - floorY, 0.12], [s * (w2 - 0.02), (floorY + eaveY) / 2, hz - 0.06], shade(body, -0.2));
    for (const [z0, z1] of [[-hz, -0.8], [0.8, hz]] as const) m.collider([x, (floorY + eaveY) / 2, (z0 + z1) / 2], [0.1, eaveY - floorY, z1 - z0], 'wall');
    // slatted sliding door (part)
    const dp = new PartBuilder();
    for (let k = 0; k < 6; k++) dp.box([0.05, 0.14, 1.7], [0, 0.2 + k * 0.33, 0], shade(body, -0.08));
    bar(dp, [0, 0.1, -0.8], [0, 2.0, 0.8], 0.06, shade(body, -0.3));
    const part = m.part(`side_door_${s < 0 ? 'l' : 'r'}`, dp.build('side_door'), [s * (w2 + 0.05), floorY, 0]);
    part.position.z += (o.doorOpen ?? 0) * 1.6;
    b.box([0.06, 0.06, 3.6], [s * (w2 + 0.05), floorY + 2.15, 0.8], PAL.iron);
  }
  // cattle: blocky steers standing crossways, visible through the slats
  const n = o.cattle ?? 6;
  const cr = rng.fork('cattle');
  let placed = 0;
  for (const z of [-4.2, -3.0, -1.8, 1.8, 3.0, 4.2]) {
    if (placed >= n) break;
    placed++;
    const dir = cr.chance(0.5) ? 1 : -1;
    const hide = cr.pick([0x7a4a2a, 0x3a2a22, 0xd8cfc0, 0x9a6a3a]);
    b.push([0, floorY, z], [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]);
    boxF(b, [0.6, 0.65, 1.6], [0, 0.95, 0], hide, []);
    boxF(b, [0.36, 0.4, 0.5], [0, 1.15, -0.95], hide, []);
    b.box([0.6, 0.06, 0.06], [0, 1.38, -0.95], PAL.chalk);
    for (const lx of [-0.2, 0.2]) for (const lz of [-0.6, 0.6]) boxF(b, [0.14, 0.62, 0.14], [lx, 0.31, lz], shade(hide, -0.2), ['-y', '+y']);
    b.pop();
  }
  panel(b, 'y', 1, [0, floorY + 0.01, 0], 2.5, hz * 2 - 0.3, PAL.hay);
  m.anchor('hide_1', [0, floorY, 0]);
  return finishCar(ctx, 'stock', 0, { livery: lv, road_number: number, head_of_cattle: placed });
}

// ---------------------------------------------------------------------------------------------
// Flatcar with cargo variants
// ---------------------------------------------------------------------------------------------
export const flatCar: KitEntry<FreightOptions> = {
  id: 'rail_car_flat',
  name: 'Flatcar (lumber, crates, cannon, mystery load)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'walkable', 'cover'],
  variants: [
    { id: 'lumber', name: 'Lumber', options: { cargo: 'lumber' } },
    { id: 'crates', name: 'Crates', options: { cargo: 'crates' } },
    { id: 'cannon', name: 'A cannon', options: { cargo: 'cannon' } },
    { id: 'mystery', name: 'Covered mystery load', options: { cargo: 'mystery' } },
    { id: 'empty', name: 'Empty', options: { cargo: 'empty' } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const c = freightCol(lv);
    const number = o.number ?? 8000 + rng.int(0, 999);
    const ctx = carShell({
      id: 'rail_car_flat',
      bodyLen: 11,
      width: 2.8,
      floorY: 1.15,
      freight: true,
      noBody: true,
      body: c.body,
      trim: c.letter,
      roofCol: c.roof,
      ladders: 'none',
      lining: false,
    });
    const { b, m, floorY } = ctx;
    const w2 = ctx.o.width / 2;
    const hz = ctx.halfLen;
    // deck planks (a few darker boards) and side sills with stake pockets
    for (let k = -3; k <= 3; k += 2) panel(b, 'y', 1, [k * 0.37, floorY + 0.004, 0], 0.18, hz * 2 - 0.1, PAL.woodGrey);
    for (const s of [-1, 1] as const) {
      b.box([0.08, 0.26, hz * 2], [s * (w2 - 0.04), floorY - 0.13, 0], c.body);
      sideText(b, LIVERIES[lv].id === 'work' ? 'H.T.' : LIVERIES[lv].initials, s, s * (w2 + 0.0), floorY - 0.13, -s * 3.4, 0.17, c.letter, 1.5);
      sideText(b, String(number), s, s * (w2 + 0.0), floorY - 0.13, s * 3.4, 0.17, c.letter, 1.5);
    }
    const cargo = o.cargo ?? 'crates';
    const stakes = (h: number) => {
      for (const s of [-1, 1]) for (let z = -hz + 0.8; z <= hz - 0.7; z += 1.6) b.box([0.08, h, 0.08], [s * (w2 - 0.04), floorY + h / 2, z], PAL.woodDark);
    };
    if (cargo === 'lumber') {
      stakes(1.4);
      for (let layer = 0; layer < 4; layer++) {
        for (const [z0, z1] of [[-hz + 0.25, -0.1], [0.1, hz - 0.25]] as const) {
          const y = floorY + 0.17 + layer * 0.3;
          b.box([0.08, 0.08, 1.0], [0, y - 0.14, z0 + 0.6], PAL.woodDark);
          boxF(b, [2.5, 0.26, z1 - z0], [0, y, (z0 + z1) / 2], PAL.woodPale, ['-y'], [shade(PAL.woodPale, -0.1), shade(PAL.woodPale, -0.1), undefined, undefined, PAL.woodHoney, PAL.woodHoney]);
        }
      }
      for (const z of [-hz + 1.5, -2, 2, hz - 1.5]) b.box([2.6, 0.04, 0.06], [0, floorY + 1.3, z], PAL.rope);
      m.collider([0, floorY + 0.65, 0], [2.5, 1.3, hz * 2 - 0.5], 'cover_high');
    } else if (cargo === 'cannon') {
      // a field gun on its carriage, chocked and roped; a crate of shot beside it
      const cz = -1.0;
      for (const s of [-1, 1]) {
        b.prism(0.62 / Math.cos(Math.PI / 10), 0.1, 10, [s * 0.7, floorY + 0.62, cz], PAL.woodRed, { rot: [0, 0, Math.PI / 2], capColor: PAL.woodRed });
        b.box([0.12, 0.08, 0.3], [s * 0.7, floorY + 0.04, cz - 0.4], PAL.woodDark);
        b.box([0.12, 0.08, 0.3], [s * 0.7, floorY + 0.04, cz + 0.4], PAL.woodDark);
      }
      b.box([1.5, 0.12, 0.12], [0, floorY + 0.62, cz], PAL.iron);
      bar(b, [0, floorY + 0.7, cz], [0, floorY + 0.12, cz + 2.4], 0.22, PAL.woodRed, 0.16);
      cylZ(b, 0.18, 2.2, [0, floorY + 0.95, cz - 0.6], PAL.gunBlue, 10, { rEnd: 0.13 });
      ringZ(b, cz - 1.71, -1, 0, floorY + 0.95, 0.07, 0.15, 10, PAL.ironDark);
      cylZ(b, 0.21, 0.12, [0, floorY + 0.95, cz + 0.45], PAL.brass, 10);
      boxF(b, [0.8, 0.4, 0.6], [0.6, floorY + 0.2, 3.0], PAL.woodHoney, ['-y']);
      for (const dx of [-0.2, 0, 0.2]) cylY(b, 0.1, 0.12, [0.6 + dx, floorY + 0.46, 3.0], PAL.ironDark, 6, 0.06);
      m.collider([0, floorY + 0.65, cz], [1.6, 1.3, 2.6], 'cover_low');
      m.collider([0.6, floorY + 0.2, 3.0], [0.8, 0.4, 0.6], 'cover_low');
      m.anchor('cannon_muzzle', [0, floorY + 0.95, cz - 1.75]);
      m.anchor('cannon_crew', [0, floorY, cz + 2.8], [0, 0, 0]);
    } else if (cargo === 'mystery') {
      // something big under a lashed tarpaulin. It might be a printing press. It might not.
      const len = 6.0;
      boxF(b, [2.3, 1.5, len], [0, floorY + 0.75, 0], PAL.canvas, ['-y'], [shade(PAL.canvas, -0.08), shade(PAL.canvas, -0.08)]);
      b.gable([len - 0.4, 0.6, 2.3], [0, floorY + 1.8, 0], PAL.canvas, { rot: [0, Math.PI / 2, 0], endColor: shade(PAL.canvas, -0.1) });
      boxF(b, [0.8, 0.5, 0.8], [0.4, floorY + 2.25, 1.6], PAL.canvas, ['-y']); // a lump
      for (const z of [-2.4, -0.8, 0.8, 2.4]) {
        b.box([2.4, 0.05, 0.08], [0, floorY + 1.5, z], PAL.rope);
        for (const s of [-1, 1]) b.box([0.05, 1.5, 0.08], [s * 1.18, floorY + 0.75, z], PAL.rope);
      }
      sideText(b, 'DO NOT OPEN', 1, 1.155, floorY + 0.8, 0, 0.2, PAL.signRed, 2.5);
      sideText(b, 'DO NOT OPEN', -1, -1.155, floorY + 0.8, 0, 0.2, PAL.signRed, 2.5);
      m.collider([0, floorY + 1.0, 0], [2.3, 2.0, len], 'cover_high');
    } else if (cargo === 'crates') {
      stakes(0.9);
      const cr = rng.fork('crates');
      for (const z of [-4, -2.8, -1.6, 1.6, 2.8, 4]) {
        for (const x of [-0.65, 0.65]) {
          if (cr.chance(0.2)) continue;
          const h = cr.pick([0.6, 0.8, 1.0]);
          const col = cr.pick([PAL.woodPale, PAL.woodHoney, PAL.woodWarm]);
          boxF(b, [1.1, h, 1.0], [x, floorY + h / 2, z], col, ['-y']);
          b.box([1.12, 0.06, 1.02], [x, floorY + h - 0.12, z], shade(col, -0.3));
          if (cr.chance(0.3)) boxF(b, [0.7, 0.5, 0.7], [x, floorY + h + 0.25, z], cr.pick([PAL.woodPale, PAL.canvas]), ['-y']);
          m.collider([x, floorY + h / 2, z], [1.1, h, 1.0], h > 0.9 ? 'cover_high' : 'cover_low');
        }
      }
    }
    // grab irons at the corners for climbing on
    const ladders = [];
    let li = 1;
    for (const [s, e] of [[-1, -1], [1, 1]] as const) ladders.push(ladder(b, m, `ladder_${li++}`, s * w2, e * (hz - 0.4), 0.4, floorY, s < 0 ? 'x-' : 'x+', PAL.ironDark, 0.36, 0.05));
    ctx.ladders.push(...ladders);
    return finishCar(ctx, 'flatcar', 0, { livery: lv, road_number: number, cargo });
  },
};

// ---------------------------------------------------------------------------------------------
// Gondola
// ---------------------------------------------------------------------------------------------
export const gondolaCar: KitEntry<FreightOptions> = {
  id: 'rail_car_gondola',
  name: 'Gondola (coal, scrap or empty)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'walkable', 'cover'],
  variants: [...FREIGHT_VARIANTS, { id: 'scrap', name: 'Scrap iron', options: { cargo: 'scrap' } }, { id: 'empty', name: 'Empty', options: { cargo: 'empty' } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const c = freightCol(lv);
    const number = o.number ?? 40000 + rng.int(0, 999);
    const ctx = carShell({ id: 'rail_car_gondola', bodyLen: 10.8, width: 2.8, floorY: 1.15, freight: true, noBody: true, body: c.body, trim: c.letter, roofCol: c.roof, ladders: 'none' });
    const { b, m, floorY } = ctx;
    const w2 = ctx.o.width / 2;
    const hz = ctx.halfLen;
    const sideH = 1.05;
    for (const s of [-1, 1] as const) {
      boxF(b, [0.08, sideH, hz * 2], [s * (w2 - 0.04), floorY + sideH / 2, 0], c.body, ['-y'], s > 0 ? [undefined, PAL.woodWeathered] : [PAL.woodWeathered]);
      for (let z = -hz + 0.6; z < hz; z += 1.2) b.box([0.06, sideH, 0.1], [s * (w2 + 0.01), floorY + sideH / 2, z], shade(c.body, -0.2));
      m.collider([s * (w2 - 0.04), floorY + sideH / 2, 0], [0.08, sideH, hz * 2], 'cover_low');
    }
    for (const e of [-1, 1] as const) {
      boxF(b, [w2 * 2, sideH, 0.08], [0, floorY + sideH / 2, e * (hz - 0.04)], c.body, ['-y'], e > 0 ? [undefined, undefined, undefined, undefined, undefined, PAL.woodWeathered] : [undefined, undefined, undefined, undefined, PAL.woodWeathered]);
      m.collider([0, floorY + sideH / 2, e * (hz - 0.04)], [w2 * 2, sideH, 0.08], 'cover_low');
    }
    reportingMarks(ctx, lv, number, floorY + 0.55, w2 + 0.06);
    const cargo = o.cargo ?? 'coal';
    if (cargo === 'coal') {
      b.box([w2 * 2 - 0.16, sideH - 0.15, hz * 2 - 0.16], [0, floorY + (sideH - 0.15) / 2, 0], PAL.coal);
      for (const z of [-2.7, 0, 2.7]) b.gable([2.6, 0.45, w2 * 2 - 0.2], [0, floorY + sideH - 0.15 + 0.22, z], PAL.coal, { rot: [0, Math.PI / 2, 0], endColor: shade(PAL.coal, 0.1) });
      m.collider([0, floorY + (sideH + 0.3) / 2, 0], [w2 * 2 - 0.16, sideH + 0.3, hz * 2 - 0.16], 'floor');
    } else if (cargo === 'scrap') {
      const sr = rng.fork('scrap');
      for (let k = 0; k < 14; k++) {
        b.box([sr.range(0.2, 1.4), sr.range(0.08, 0.3), sr.range(0.1, 0.5)], [sr.range(-1, 1), floorY + sr.range(0.15, 0.8), sr.range(-hz + 0.6, hz - 0.6)], sr.pick([PAL.rust, PAL.iron, PAL.ironDark]), { rot: [sr.range(-0.4, 0.4), sr.range(0, 3), sr.range(-0.4, 0.4)] });
      }
      cylY(b, 0.42, 0.12, [0.5, floorY + 0.5, 2.2], PAL.rust, 8);
    }
    const ladders = [];
    let li = 1;
    for (const [s, e] of [[-1, -1], [1, 1]] as const) ladders.push(ladder(b, m, `ladder_${li++}`, s * w2, e * (hz - 0.35), 0.4, floorY + sideH, s < 0 ? 'x-' : 'x+', PAL.ironDark, 0.36, 0.05));
    ctx.ladders.push(...ladders);
    m.anchor('hide_1', [0, floorY, 0]);
    return finishCar(ctx, 'gondola', 0, { livery: lv, road_number: number, cargo });
  },
};

// ---------------------------------------------------------------------------------------------
// Ore hopper
// ---------------------------------------------------------------------------------------------
export const hopperCar: KitEntry<FreightOptions & { gatesOpen: number }> = {
  id: 'rail_car_hopper',
  name: 'Ore hopper (bottom gates)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'walkable'],
  variants: [...FREIGHT_VARIANTS, { id: 'dumping', name: 'Gates open', options: { gatesOpen: 1.0 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const c = freightCol(lv);
    const body = lv === 'ht' ? 0x5b4b3f : c.body;
    const number = o.number ?? 70000 + rng.int(0, 999);
    const ctx = carShell({ id: 'rail_car_hopper', bodyLen: 7.6, width: 2.8, floorY: 1.15, freight: true, noBody: true, body, trim: c.letter, roofCol: c.roof, ladders: 'none', bogie: { centre: 2.4, wheelbase: 1.5 } });
    const { b, m, floorY } = ctx;
    const w2 = ctx.o.width / 2;
    const hz = ctx.halfLen;
    const top = floorY + 1.25;
    // vertical sides
    for (const s of [-1, 1] as const) {
      boxF(b, [0.08, top - floorY + 0.3, hz * 2], [s * (w2 - 0.04), (floorY - 0.3 + top) / 2, 0], body, [], s > 0 ? [undefined, shade(body, -0.2)] : [shade(body, -0.2)]);
      for (let z = -hz + 0.5; z < hz; z += 1.0) b.box([0.06, top - floorY + 0.3, 0.1], [s * (w2 + 0.01), (floorY - 0.3 + top) / 2, z], shade(body, -0.25));
      m.collider([s * (w2 - 0.04), (floorY - 0.3 + top) / 2, 0], [0.08, top - floorY + 0.3, hz * 2], 'wall');
    }
    // sloped ends and slopes down to two pockets
    for (const e of [-1, 1] as const) {
      b.wedge([w2 * 2 - 0.12, top - floorY + 0.25, 1.6], [0, (floorY - 0.25 + top) / 2, e * (hz - 0.8)], shade(body, -0.1), { rot: [0, e < 0 ? 0 : Math.PI, 0] });
      boxF(b, [w2 * 2, 0.3, 0.08], [0, top - 0.15, e * (hz - 0.04)], body);
    }
    b.wedge([w2 * 2 - 0.12, 0.8, 1.0], [0, floorY + 0.1, -0.5], shade(body, -0.15), { rot: [0, Math.PI, 0] });
    b.wedge([w2 * 2 - 0.12, 0.8, 1.0], [0, floorY + 0.1, 0.5], shade(body, -0.15));
    // ore load heaped above the rim
    b.box([w2 * 2 - 0.16, 0.2, hz * 2 - 0.4], [0, top - 0.1, 0], 0x8a5a3c);
    b.gable([hz * 2 - 0.8, 0.5, w2 * 2 - 0.3], [0, top + 0.25, 0], 0x9a6a46, { rot: [0, Math.PI / 2, 0], endColor: 0x7a4e34 });
    m.collider([0, (floorY + top + 0.4) / 2, 0], [w2 * 2 - 0.16, top + 0.4 - floorY, hz * 2 - 0.2], 'floor');
    // bottom gates (parts) hinged on their front edge
    for (const e of [-1, 1] as const) {
      const gp = new PartBuilder();
      gp.box([1.3, 0.06, 0.8], [0, 0, e * 0.4], PAL.ironDark);
      const part = m.part(`gate_${e < 0 ? 'front' : 'rear'}`, gp.build('gate'), [0, floorY - 0.65, e * 0.1]);
      part.rotation.x = e * (o.gatesOpen ?? 0);
    }
    for (const s of [-1, 1] as const) {
      sideText(b, LIVERIES[lv].id === 'work' ? 'H.T.' : LIVERIES[lv].initials, s, s * (w2 + 0.06), floorY + 1.1, -s * 1.9, 0.24, c.letter, 2);
      sideText(b, String(number), s, s * (w2 + 0.06), floorY + 0.7, -s * 1.9, 0.18, c.letter, 2);
      sideText(b, 'ORE', s, s * (w2 + 0.06), floorY + 0.9, s * 1.9, 0.3, c.letter, 2);
    }
    const ladders = [];
    let li = 1;
    for (const e of [-1, 1] as const) ladders.push(ladder(b, m, `ladder_${li++}`, e * 0.8, e * hz, 0.45, top, e < 0 ? 'z-' : 'z+', PAL.ironDark, 0.4, 0.06));
    ctx.ladders.push(...ladders);
    return finishCar(ctx, 'hopper', 0, { livery: lv, road_number: number, capacity_kg: 27000, gates: ['gate_front', 'gate_rear'] });
  },
};

// ---------------------------------------------------------------------------------------------
// Tank car
// ---------------------------------------------------------------------------------------------
export const tankCar: KitEntry<FreightOptions & { contents: string }> = {
  id: 'rail_car_tank',
  name: 'Tank car (oil, water or molasses)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'walkable', 'explosive'],
  variants: [
    { id: 'oil', name: 'Lamp oil', options: { contents: 'oil' } },
    { id: 'water', name: 'Water', options: { contents: 'water' } },
    { id: 'molasses', name: 'Molasses', options: { contents: 'molasses' } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const contents = o.contents ?? 'oil';
    const number = o.number ?? 9000 + rng.int(0, 999);
    const tankCol = contents === 'water' ? 0x5c6e78 : contents === 'molasses' ? 0x5a3a26 : PAL.ironDark;
    const ctx = carShell({ material: 'metal', id: 'rail_car_tank', bodyLen: 9.4, width: 2.7, floorY: 1.15, freight: true, noBody: true, body: tankCol, trim: PAL.paintCream, roofCol: tankCol, ladders: 'none' });
    const { b, m, floorY } = ctx;
    const hz = ctx.halfLen;
    const r = 1.0;
    const cy = floorY + 0.2 + r;
    cylZ(b, r, hz * 2 - 0.4, [0, cy, 0], tankCol, 12, { capColor: shade(tankCol, -0.15) });
    for (const z of [-hz + 0.5, -hz / 2, hz / 2, hz - 0.5]) cylZ(b, r + 0.02, 0.07, [0, cy, z], PAL.iron, 12);
    // saddles and hold-down bands
    for (const z of [-hz + 1.6, hz - 1.6]) b.box([1.8, 0.4, 0.3], [0, floorY + 0.2, z], PAL.ironDark);
    // dome with hatch (part) and safety valve
    cylY(b, 0.48, 0.55, [0, cy + r + 0.2, 0], tankCol, 10);
    cylY(b, 0.52, 0.06, [0, cy + r + 0.47, 0], PAL.iron, 10);
    const hp = new PartBuilder();
    cylY(hp, 0.3, 0.06, [0.3, 0.03, 0], PAL.iron, 8);
    const hatch = m.part('dome_hatch', hp.build('dome_hatch'), [-0.3, cy + r + 0.5, 0]);
    hatch.rotation.z = 0;
    // walkway around the tank at sill height, with handrails
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      b.box([0.35, 0.05, hz * 2 - 0.2], [s * (w2 - 0.17), floorY + 0.02, 0], PAL.woodWeathered);
      bar(b, [s * (r * 0.85), cy + 0.55, -hz + 0.4], [s * (r * 0.85), cy + 0.55, hz - 0.4], 0.04, PAL.iron);
      const label = contents === 'water' ? 'WATER' : contents === 'molasses' ? 'MOLASSES' : 'LAMP OIL';
      b.push([s * (r + 0.005), cy + 0.05, 0], [0, 0, 0]);
      b.pop();
      sideText(b, label, s, s * (r * 1.015), cy + 0.1, 0, 0.32, PAL.paintCream, 4.5);
      sideText(b, `${LIVERIES[lv].initials} ${number}`, s, s * (r * 1.0), cy - 0.45, 0, 0.16, PAL.paintCream, 3);
      if (contents !== 'water') sideText(b, 'NO SMOKING', s, s * (w2 + 0.0), floorY - 0.12, 0, 0.12, PAL.signRed, 2.5);
      b.box([0.08, 0.24, hz * 2], [s * (w2 - 0.04), floorY - 0.12, 0], PAL.iron);
    }
    m.collider([0, cy, 0], [r * 2, r * 2, hz * 2 - 0.4], 'cover_high');
    m.collider([0, cy + r + 0.25, 0], [1.0, 0.5, 1.0], 'floor');
    const ladders = [];
    let li = 1;
    for (const s of [-1, 1] as const) ladders.push(ladder(b, m, `ladder_${li++}`, s * (w2 - 0.05), 0.75, floorY, cy + r + 0.3, s < 0 ? 'x-' : 'x+', PAL.iron, 0.4, 0.05));
    ctx.ladders.push(...ladders);
    m.anchor('valve', [0, floorY - 0.2, 0]);
    m.anchor('dome', [0, cy + r + 0.55, 0]);
    return finishCar(ctx, 'tank', 0, { livery: lv, road_number: number, contents, volume_l: 30000, flammable: contents === 'oil' });
  },
};

// ---------------------------------------------------------------------------------------------
// Caboose
// ---------------------------------------------------------------------------------------------
export const caboose: KitEntry<FreightOptions> = {
  id: 'rail_car_caboose',
  name: 'Caboose (cupola, stove, bunks)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'interior', 'walkable', 'crew'],
  variants: [...FREIGHT_VARIANTS, { id: 'cutaway', name: 'Cutaway', options: { cutaway: true } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const L = LIVERIES[lv];
    const body = lv === 'cw' ? 0x8a6a2a : lv === 'work' ? PAL.woodWeathered : PAL.paintBarn;
    const number = o.number ?? 100 + rng.int(0, 60);
    const ctx = carShell({
      id: 'rail_car_caboose',
      bodyLen: 7.6,
      width: 2.8,
      floorY: 1.2,
      wallH: 2.3,
      platformLen: 0.9,
      roof: 'flat',
      windows: { count: 3, w: 0.55, sill: 0.95, top: 1.7, z0: -3.8 + 0.6, z1: 3.8 - 0.6, glass: 'full' },
      body,
      trim: PAL.paintCream,
      roofCol: 0x3d3833,
      interiorWall: PAL.woodHoney,
      ladders: 'none',
      railCol: PAL.ironDark,
      bogie: { centre: 2.2, wheelbase: 1.5 },
      cutaway: o.cutaway,
    });
    const { b, m, floorY, eaveY, innerX } = ctx;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      sideText(b, lv === 'work' ? 'H.T.' : L.initials, s, s * w2, floorY + 0.5, 0, 0.3, PAL.paintCream, 3);
      sideText(b, String(number), s, s * w2, eaveY - 0.25, 0, 0.2, PAL.paintCream, 1.5);
    }
    // cupola with windows on all sides, its own roof, and a lookout seat inside each side
    const cw = 1.9;
    const cl = 1.8;
    const cy0 = eaveY + 0.1;
    const ch = 1.0;
    if (!o.cutaway) {
      for (const s of [-1, 1] as const) {
        b.box([0.08, 0.35, cl], [s * (cw / 2 - 0.04), cy0 + 0.175, 0], body);
        b.box([0.08, 0.2, cl], [s * (cw / 2 - 0.04), cy0 + ch - 0.1, 0], body);
        for (const dz of [-1, 1]) b.box([0.08, ch, 0.15], [s * (cw / 2 - 0.04), cy0 + ch / 2, dz * (cl / 2 - 0.075)], body);
        for (const n of [1, -1] as const) quadSide(b, s * (cw / 2 - 0.04), n, cy0 + 0.35, cy0 + ch - 0.2, -cl / 2 + 0.15, cl / 2 - 0.15, PAL.glass);
        b.box([cw, 0.35, 0.08], [0, cy0 + 0.175, s * (cl / 2 - 0.04)], body);
        b.box([cw, 0.2, 0.08], [0, cy0 + ch - 0.1, s * (cl / 2 - 0.04)], body);
        panel(b, 'z', s, [0, cy0 + 0.6, s * cl / 2], cw - 0.4, 0.42, PAL.glass);
      }
      b.box([cw + 0.3, 0.08, cl + 0.3], [0, cy0 + ch + 0.04, 0], 0x3d3833);
      b.box([0.15, 0.6, 0.15], [0.5, cy0 + ch + 0.3, 0.5], PAL.ironDark); // stovepipe
      b.box([0.25, 0.08, 0.25], [0.5, cy0 + ch + 0.62, 0.5], PAL.ironDark);
      m.collider([0, cy0 + ch / 2, 0], [cw, ch + 0.1, cl], 'wall');
      m.collider([0, cy0 + ch + 0.04, 0], [cw + 0.3, 0.08, cl + 0.3], 'roof');
    }
    // cupola seats on raised boxes, reached by a step
    for (const s of [-1, 1]) {
      boxF(b, [0.55, eaveY - floorY - 0.4, 0.8], [s * (innerX - 0.3), (floorY + eaveY - 0.4) / 2, 0], PAL.woodWarm, ['-y']);
      b.box([0.55, 0.08, 0.8], [s * (innerX - 0.3), eaveY - 0.36, 0], PAL.leather);
      m.collider([s * (innerX - 0.3), (floorY + eaveY - 0.4) / 2, 0], [0.55, eaveY - floorY - 0.4, 0.8], 'cover_low');
      seatAnchor(m, `cupola_seat_${s < 0 ? 1 : 2}`, [s * (innerX - 0.3), eaveY - 0.3, 0], true);
    }
    // bunks along the walls at one end, desk at the other, pot-bellied stove in the middle
    let n = 1;
    for (const s of [-1, 1]) {
      boxF(b, [0.7, 0.45, 1.9], [s * (innerX - 0.35), floorY + 0.225, -2.3], PAL.woodDark, ['-y'], [undefined, undefined, PAL.canvas]);
      b.box([0.7, 0.08, 1.9], [s * (innerX - 0.35), floorY + 1.4, -2.3], PAL.canvas, { faceColors: [PAL.woodDark, PAL.woodDark] });
      m.collider([s * (innerX - 0.35), floorY + 0.225, -2.3], [0.7, 0.45, 1.9], 'cover_low');
      m.anchor(`bunk_${s < 0 ? 1 : 2}`, [s * (innerX - 0.35), floorY + 0.5, -2.3], [Math.PI / 2, 0, 0]);
      seatAnchor(m, `seat_${n++}`, [s * (innerX - 0.35), floorY + 0.47, -1.9], true);
      m.anchors[`seat_${n - 1}`]!.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    b.box([0.9, 0.06, 0.7], [innerX - 0.45, floorY + 0.8, 2.4], PAL.woodWarm);
    boxF(b, [0.85, 0.75, 0.3], [innerX - 0.45, floorY + 0.4, 2.65], PAL.woodWarm, ['-y']);
    boxF(b, [0.4, 0.45, 0.4], [innerX - 1.1, floorY + 0.225, 2.4], PAL.woodDark, ['-y']);
    b.box([0.25, 0.03, 0.3], [innerX - 0.5, floorY + 0.845, 2.35], PAL.paintCream); // waybills
    seatAnchor(m, `seat_${n++}`, [innerX - 1.1, floorY + 0.47, 2.4], true);
    m.anchors[`seat_${n - 1}`]!.rotation.y = -Math.PI / 2;
    m.anchor('desk', [innerX - 1.1, floorY, 2.4], [0, -Math.PI / 2, 0]);
    m.collider([innerX - 0.45, floorY + 0.4, 2.5], [0.9, 0.8, 0.8], 'cover_low');
    cylY(b, 0.28, 0.9, [-0.9, floorY + 0.45, 1.8], PAL.ironDark, 8);
    cylY(b, 0.08, eaveY - floorY - 0.9, [-0.9, (floorY + 0.9 + eaveY) / 2, 1.8], PAL.ironDark, 6);
    b.box([0.12, 0.08, 0.12], [-0.9, floorY + 0.55, 1.6], PAL.lampGlow);
    cylY(b, 0.12, 0.25, [-0.9, floorY + 1.02, 1.8], PAL.tin, 6, 0.08); // coffee pot
    m.collider([-0.9, floorY + 0.45, 1.8], [0.6, 0.9, 0.6], 'cover_low');
    m.anchor('stove', [-0.9, floorY + 0.9, 1.8]);
    // marker lamps on the rear corners, red
    for (const s of [-1, 1]) {
      b.box([0.2, 0.3, 0.2], [s * (w2 + 0.1), eaveY - 0.3, ctx.halfLen - 0.1], PAL.ironDark);
      b.box([0.14, 0.18, 0.02], [s * (w2 + 0.1), eaveY - 0.3, ctx.halfLen + 0.0], PAL.signRed);
    }
    lamp(b, 0, eaveY - 0.25, -1.2);
    // end ladders rise from each platform's railing to the roof walk
    let li = 1;
    for (const e of [-1, 1] as const) {
      ctx.ladders.push(ladder(b, m, `ladder_${li++}`, e * 0.9, e * (ctx.halfLen + 0.86), floorY, ctx.roofTopY, e < 0 ? 'z+' : 'z-', PAL.ironDark, 0.42, 0.04));
    }
    return finishCar(ctx, 'caboose', n - 1 + 2, { livery: lv, road_number: number, bunks: 2, cupola_seats: 2 });
  },
};

// ---------------------------------------------------------------------------------------------
// Payroll car (armoured)
// ---------------------------------------------------------------------------------------------
export const payrollCar: KitEntry<FreightOptions> = {
  id: 'rail_car_payroll',
  name: 'Payroll car (armoured, gun slits)',
  category: 'vehicle/rail/freight',
  tags: ['freight', 'interior', 'walkable', 'robbery_target', 'armoured'],
  variants: [
    { id: 'ht', name: 'Harrowgate Transcontinental', options: { livery: 'ht' } },
    { id: 'cw', name: 'Rival line', options: { livery: 'cw' } },
    { id: 'open', name: 'Door open', options: { doorOpen: 1 } },
    { id: 'cutaway', name: 'Cutaway', options: { cutaway: true } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const lv = o.livery ?? 'ht';
    const L = LIVERIES[lv];
    const number = o.number ?? 1 + rng.int(0, 8);
    const plate = lv === 'cw' ? 0x55534e : 0x4d5a52;
    const ctx = carShell({
      id: 'rail_car_payroll',
      material: 'metal',
      bodyLen: 10.0,
      width: 2.85,
      floorY: 1.2,
      wallH: 2.35,
      platformLen: 0.8,
      roof: 'flat',
      windows: { count: 6, w: 0.3, sill: 1.25, top: 1.4, glass: 'none' },
      sideDoors: [{ z: 1.2, w: 1.1, name: 'side_door', h: 2.0, color: shade(plate, 0.08) }],
      body: plate,
      trim: PAL.ironDark,
      roofCol: shade(plate, -0.2),
      interiorWall: PAL.iron,
      ceiling: PAL.steel,
      lining: false,
      ladders: 'diagonal',
      doorCol: shade(plate, -0.1),
      railCol: PAL.ironDark,
      cutaway: o.cutaway,
    });
    const { b, m, floorY, eaveY, innerX } = ctx;
    const w2 = ctx.o.width / 2;
    const hz = ctx.halfLen;
    // riveted plate seams and a sill band; the lettering is small and polite
    for (const s of [-1, 1] as const) {
      for (let z = -hz + 1.25; z < hz; z += 2.5) quadSide(b, s * (w2 + 0.005), s, floorY, eaveY, z - 0.03, z + 0.03, shade(plate, -0.3));
      quadSide(b, s * (w2 + 0.005), s, floorY + 1.05, floorY + 1.1, -hz, hz, shade(plate, -0.3));
      sideText(b, `${L.initials} PAYROLL NO. ${number}`, s, s * w2, floorY + 0.55, s * -1.8, 0.2, PAL.gold, 4.5);
      sideText(b, 'ARMED GUARD', s, s * w2, eaveY - 0.3, s * -1.8, 0.14, PAL.paintCream, 3);
    }
    // roof lookout turret with a slit all round
    b.box([1.2, 0.5, 1.2], [0, eaveY + 0.35, -2.5], shade(plate, -0.05));
    b.box([1.3, 0.08, 1.3], [0, eaveY + 0.64, -2.5], shade(plate, -0.25));
    panel(b, 'z', -1, [0, eaveY + 0.4, -3.105], 0.8, 0.08, PAL.ironDark);
    m.collider([0, eaveY + 0.35, -2.5], [1.2, 0.6, 1.2], 'cover_high');
    m.anchor('lookout', [0, eaveY - 0.2, -2.5], [0, 0, 0]);
    // gun slits (the narrow openings in the wall): anchors for guards firing out
    let gs = 1;
    for (const s of [-1, 1] as const) for (const wz of ctx.windowZs) m.anchor(`gun_slit_${gs++}`, [s * (innerX - 0.3), floorY + 1.32, wz], [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
    // the vault: a cage at the rear with a barred door (part) and the payroll chests
    const vz = hz - 2.4;
    for (let x = -innerX + 0.2; x <= innerX - 0.2; x += 0.3) {
      if (Math.abs(x) < 0.45) continue;
      b.box([0.03, eaveY - floorY - 0.1, 0.03], [x, (floorY + eaveY - 0.1) / 2, vz], PAL.steel);
    }
    b.box([innerX * 2, 0.06, 0.06], [0, eaveY - 0.15, vz], PAL.steel);
    m.collider([-(innerX + 0.45) / 2, (floorY + eaveY) / 2, vz], [innerX - 0.45, eaveY - floorY, 0.08], 'cover_high');
    m.collider([(innerX + 0.45) / 2, (floorY + eaveY) / 2, vz], [innerX - 0.45, eaveY - floorY, 0.08], 'cover_high');
    const cage = new PartBuilder();
    for (let k = 0; k < 4; k++) cage.box([0.03, 1.95, 0.03], [0.05 + k * 0.27, 0.975, 0], PAL.steel);
    for (const y of [0.1, 1.0, 1.9]) cage.box([0.88, 0.04, 0.04], [0.44, y, 0], PAL.steel);
    cage.box([0.1, 0.14, 0.08], [0.8, 1.0, 0.04], PAL.brass);
    m.part('vault_door', cage.build('vault_door'), [-0.45, floorY, vz]);
    m.collider([0, floorY + 1.0, vz], [0.9, 2.0, 0.08], 'door');
    for (const [x, z] of [[-0.8, vz + 0.8], [0.0, vz + 1.2], [0.8, vz + 0.8], [-0.4, vz + 1.6]] as const) {
      boxF(b, [0.7, 0.45, 0.5], [x, floorY + 0.225, z], PAL.woodDark, ['-y']);
      b.box([0.72, 0.06, 0.52], [x, floorY + 0.35, z], PAL.brass);
      m.collider([x, floorY + 0.225, z], [0.7, 0.45, 0.5], 'cover_low');
    }
    b.box([0.5, 0.25, 0.35], [0.0, floorY + 0.575, vz + 1.2], PAL.canvas); // a sack marked $
    m.anchor('payroll', [0, floorY, vz + 1.0]);
    // guards' bench, rifle rack and a lamp
    boxF(b, [0.5, 0.48, 2.2], [-(innerX - 0.25), floorY + 0.24, -2.2], PAL.woodDark, ['-y']);
    m.collider([-(innerX - 0.25), floorY + 0.24, -2.2], [0.5, 0.48, 2.2], 'cover_low');
    for (let k = 0; k < 3; k++) seatAnchor(m, `seat_${k + 1}`, [-(innerX - 0.25), floorY + 0.5, -3.0 + k * 0.8], true);
    for (const k of [0, 1, 2]) m.anchors[`seat_${k + 1}`]!.rotation.y = Math.PI / 2;
    b.box([0.08, 1.0, 1.0], [innerX - 0.04, floorY + 1.5, -2.6], PAL.woodDark);
    for (let k = 0; k < 3; k++) bar(b, [innerX - 0.12, floorY + 1.05, -3.0 + k * 0.4], [innerX - 0.12, floorY + 1.95, -2.95 + k * 0.4], 0.05, PAL.gunBlue);
    lamp(b, 0, eaveY - 0.25, -1.5);
    const model = finishCar(ctx, 'payroll', 3, { livery: lv, road_number: number, gun_slits: gs - 1, armour: 'riveted iron plate', vault: { part: 'vault_door', anchor: 'payroll' } });
    slideDoors(model, o.doorOpen ?? 0, 1.1);
    return model;
  },
};

export const _freightHelpers = { endText, railing };
