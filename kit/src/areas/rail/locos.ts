import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import {
  COUPLER_Y,
  LIVERIES,
  LIVERY_VARIANTS,
  WHEEL_W,
  WHEEL_X,
  addBogie,
  addCoupler,
  bar,
  cylX,
  cylY,
  cylZ,
  discZ,
  endText,
  ladder,
  panel,
  railing,
  ringZ,
  round3,
  sideText,
  triN,
  wheelDisc,
} from './common';
import type { LiveryId } from './common';

export interface LocoOptions {
  livery: LiveryId;
  stack: 'balloon' | 'diamond' | 'straight';
  number: number;
  /** Crank angle in radians (right side); posts the rods and wheels for a still frame. */
  crankRad: number;
  bellSwingRad: number;
  fireboxOpenRad: number;
}

interface LocoSpec {
  id: string;
  kind: string;
  wheelArrangement: string;
  driverR: number;
  driverZ: number[];
  mainAxle: number; // index into driverZ driven by the main rod
  crankR: number;
  spokes: number;
  driverSides: number;
  lead: { axles: number; r: number; wb: number; z: number; style: 'passenger' | 'pony' } | null;
  boilerY: number;
  boilerR: number;
  smokeR: number;
  smokeZ: [number, number];
  boilerZ1: number;
  firebox: { z0: number; z1: number; w: number; y0: number; y1: number };
  cab: { z0: number; z1: number; w: number; floorY: number; roofY: number };
  cyl: { z: number; y: number; r: number; len: number };
  stackZ: number;
  defaultStack: LocoOptions['stack'];
  domes: { z: number; r: number; h: number }[];
  bellZ: number;
  frontZ: number; // pilot beam
  rearZ: number; // rear of footplate
  pilot: 'cowcatcher' | 'footboard';
  runY: number;
  saddleTank?: boolean;
  bunker?: boolean;
  rearLamp?: boolean;
  defaultNumber: number;
}

const SPEC_AMERICAN: LocoSpec = {
  id: 'rail_loco_american',
  kind: 'loco_4_4_0',
  wheelArrangement: '4-4-0',
  driverR: 0.8,
  driverZ: [0.0, 2.45],
  mainAxle: 0,
  crankR: 0.32,
  spokes: 12,
  driverSides: 16,
  lead: { axles: 2, r: 0.42, wb: 1.7, z: -3.5, style: 'passenger' },
  boilerY: 2.35,
  boilerR: 0.66,
  smokeR: 0.72,
  smokeZ: [-5.05, -3.75],
  boilerZ1: 1.5,
  firebox: { z0: 1.4, z1: 3.3, w: 1.25, y0: 1.35, y1: 2.98 },
  cab: { z0: 2.9, z1: 4.85, w: 2.9, floorY: 1.6, roofY: 4.2 },
  cyl: { z: -3.5, y: 1.12, r: 0.3, len: 1.0 },
  stackZ: -4.4,
  defaultStack: 'balloon',
  domes: [
    { z: -2.0, r: 0.32, h: 0.5 },
    { z: 0.45, r: 0.4, h: 0.62 },
  ],
  bellZ: -0.85,
  frontZ: -5.35,
  rearZ: 5.05,
  pilot: 'cowcatcher',
  runY: 1.62,
  defaultNumber: 4,
};

const SPEC_CONSOLIDATION: LocoSpec = {
  id: 'rail_loco_consolidation',
  kind: 'loco_2_8_0',
  wheelArrangement: '2-8-0',
  driverR: 0.64,
  driverZ: [-1.85, -0.4, 1.05, 2.5],
  mainAxle: 2,
  crankR: 0.28,
  spokes: 8,
  driverSides: 12,
  lead: { axles: 1, r: 0.42, wb: 0, z: -4.1, style: 'pony' },
  boilerY: 2.6,
  boilerR: 0.78,
  smokeR: 0.84,
  smokeZ: [-5.6, -4.25],
  boilerZ1: 2.0,
  firebox: { z0: 1.9, z1: 3.9, w: 1.85, y0: 1.5, y1: 3.36 },
  cab: { z0: 3.5, z1: 5.55, w: 3.0, floorY: 1.75, roofY: 4.4 },
  cyl: { z: -4.1, y: 1.05, r: 0.33, len: 1.05 },
  stackZ: -4.95,
  defaultStack: 'diamond',
  domes: [
    { z: -2.6, r: 0.36, h: 0.48 },
    { z: 0.1, r: 0.44, h: 0.58 },
  ],
  bellZ: -1.3,
  frontZ: -5.9,
  rearZ: 5.7,
  pilot: 'cowcatcher',
  runY: 1.6,
  defaultNumber: 112,
};

const SPEC_SWITCHER: LocoSpec = {
  id: 'rail_loco_switcher',
  kind: 'loco_0_4_0',
  wheelArrangement: '0-4-0T',
  driverR: 0.6,
  driverZ: [-0.85, 0.85],
  mainAxle: 1,
  crankR: 0.25,
  spokes: 10,
  driverSides: 12,
  lead: null,
  boilerY: 2.05,
  boilerR: 0.56,
  smokeR: 0.6,
  smokeZ: [-3.2, -2.35],
  boilerZ1: 0.9,
  firebox: { z0: 0.6, z1: 1.7, w: 1.1, y0: 1.2, y1: 2.55 },
  cab: { z0: 1.25, z1: 3.0, w: 2.7, floorY: 1.35, roofY: 3.8 },
  cyl: { z: -2.45, y: 0.95, r: 0.26, len: 0.8 },
  stackZ: -2.55,
  defaultStack: 'straight',
  domes: [{ z: -0.25, r: 0.34, h: 0.5 }],
  bellZ: -1.3,
  frontZ: -3.55,
  rearZ: 3.75,
  pilot: 'footboard',
  runY: 1.3,
  saddleTank: true,
  bunker: true,
  rearLamp: true,
  defaultNumber: 2,
};

function buildLoco(spec: LocoSpec, options: Partial<LocoOptions>, seed: number): KitModel {
  const rng = new Rng(seed);
  const L = LIVERIES[options.livery ?? 'ht'];
  const stack = options.stack ?? spec.defaultStack;
  const number = options.number ?? spec.defaultNumber + (seed > 1 ? (seed * 7) % 40 : 0);
  const crank = options.crankRad ?? 0;
  const m = new ModelBuilder(spec.id);
  const b = new PartBuilder();
  const by = spec.boilerY;
  const br = spec.boilerR;
  const cab = spec.cab;
  const fb = spec.firebox;
  const iron = PAL.ironDark;
  const jacket = L.boiler;
  const band = L.band;
  const body = L.body;

  // ---- frame and footplate -------------------------------------------------------------
  const frameY0 = Math.max(0.62, spec.driverR * 0.85);
  for (const s of [-1, 1]) b.box([0.12, 1.15 - frameY0 + 0.25, spec.rearZ - spec.frontZ], [s * 0.56, (frameY0 + 1.4) / 2, (spec.rearZ + spec.frontZ) / 2], iron);
  // pilot beam
  b.box([2.5, 0.34, 0.24], [0, 1.02, spec.frontZ], L.id === 'ht' ? PAL.signRed : L.id === 'cw' ? body : PAL.iron);
  // rear buffer beam / deck plate
  b.box([2.6, 0.3, 0.2], [0, 1.1, spec.rearZ - 0.1], iron);
  // running boards (walkable) and their valances
  const rbZ0 = spec.frontZ + 0.25;
  const rbZ1 = cab.z0;
  const rbx = Math.max(1.17, WHEEL_X + 0.42);
  for (const s of [-1, 1]) {
    b.box([0.55, 0.05, rbZ1 - rbZ0], [s * rbx, spec.runY, (rbZ0 + rbZ1) / 2], PAL.iron);
    b.box([0.03, 0.14, rbZ1 - rbZ0], [s * (rbx + 0.27), spec.runY - 0.05, (rbZ0 + rbZ1) / 2], L.id === 'work' ? PAL.iron : body);
    // brackets down to the frame
    for (const z of [rbZ0 + 0.6, (rbZ0 + rbZ1) / 2, rbZ1 - 0.4]) b.box([rbx - 0.5, 0.06, 0.08], [s * (0.6 + (rbx - 0.5) / 2), spec.runY - 0.06, z], iron);
    // handrail along the boiler
    bar(b, [s * (br + 0.18), by + 0.2, spec.smokeZ[0] + 0.3], [s * (br + 0.18), by + 0.2, cab.z0], 0.035, PAL.brass);
    m.collider([s * rbx, spec.runY - 0.04, (rbZ0 + rbZ1) / 2], [0.55, 0.1, rbZ1 - rbZ0], 'floor');
  }

  // ---- cylinders, guides, steam chests -------------------------------------------------
  const cy = spec.cyl;
  const cylX0 = 1.12;
  for (const s of [-1, 1]) {
    cylZ(b, cy.r, cy.len, [s * cylX0, cy.y, cy.z], L.id === 'work' ? PAL.iron : jacket, 10, { capColor: PAL.iron });
    ringZ(b, cy.z - cy.len / 2 - 0.003, -1, s * cylX0, cy.y, cy.r * 0.55, cy.r * 1.02, 10, band);
    b.box([0.46, 0.34, cy.len * 0.9], [s * (cylX0 - 0.05), cy.y + cy.r + 0.13, cy.z], L.id === 'ht' ? band : PAL.iron); // steam chest
    // saddle to the smokebox
    b.box([cylX0 - 0.3, 0.5, cy.len * 0.7], [s * (cylX0 / 2 + 0.1), cy.y + 0.35, cy.z], iron);
    // guide bars
    const g0 = cy.z + cy.len / 2;
    const g1 = g0 + spec.crankR * 2 + 0.9;
    for (const dy of [-0.11, 0.11]) b.box([0.05, 0.04, g1 - g0], [s * 1.06, cy.y + dy, (g0 + g1) / 2], PAL.steel);
    b.box([0.1, 0.4, 0.08], [s * 1.06, cy.y, g1 + 0.04], iron);
    // exhaust steam pipe up the smokebox side
    bar(b, [s * (cylX0 - 0.2), cy.y + 0.45, cy.z], [s * (spec.smokeR * 0.7), by - 0.1, cy.z + 0.1], 0.1, iron);
    m.anchor(s < 0 ? 'steam_l' : 'steam_r', [s * cylX0, cy.y - cy.r - 0.05, cy.z - cy.len / 2 + 0.1]);
  }

  // ---- boiler, smokebox, firebox -------------------------------------------------------
  const [sz0, sz1] = spec.smokeZ;
  cylZ(b, spec.smokeR, sz1 - sz0, [0, by, (sz0 + sz1) / 2], L.smokebox, 12);
  // smokebox front: door ring + hinges + number plate
  ringZ(b, sz0 - 0.004, -1, 0, by, spec.smokeR * 0.62, spec.smokeR * 0.78, 12, shade(L.smokebox, 0.2));
  discZ(b, sz0 - 0.008, -1, 0, by, spec.smokeR * 0.6, 12, shade(L.smokebox, -0.15));
  discZ(b, sz0 - 0.012, -1, 0, by + 0.05, 0.16, 8, band);
  endText(b, String(number), -1, 0, by + 0.05, sz0 - 0.014, 0.12, PAL.ink, 0.26);
  b.box([0.9, 0.05, 0.05], [0, by - 0.1, sz0 - 0.03], shade(L.smokebox, 0.25));
  const bz0 = sz1;
  const bz1 = spec.boilerZ1;
  cylZ(b, br, bz1 - bz0, [0, by, (bz0 + bz1) / 2], jacket, 12);
  for (const z of [bz0 + 0.05, (bz0 + bz1) / 2, bz1 - 0.12]) cylZ(b, br + 0.02, 0.09, [0, by, z], band, 12);
  // firebox (wagon top style box with brass top edge)
  b.box([fb.w, fb.y1 - fb.y0, fb.z1 - fb.z0], [0, (fb.y0 + fb.y1) / 2, (fb.z0 + fb.z1) / 2], jacket);
  b.box([fb.w + 0.04, 0.06, fb.z1 - fb.z0], [0, fb.y1, (fb.z0 + fb.z1) / 2], band);
  b.box([fb.w * 0.8, 0.2, fb.z1 - fb.z0 - 0.1], [0, fb.y1 + 0.1, (fb.z0 + fb.z1) / 2], jacket);
  // ash pan
  b.box([fb.w * 0.8, 0.35, fb.z1 - fb.z0], [0, fb.y0 - 0.15, (fb.z0 + fb.z1) / 2], iron);

  // saddle tank (switcher)
  if (spec.saddleTank) {
    const tz0 = sz1 + 0.15;
    const tz1 = cab.z0;
    cylZ(b, br + 0.3, tz1 - tz0, [0, by + 0.12, (tz0 + tz1) / 2], body, 12);
    b.box([(br + 0.3) * 2, 0.55, tz1 - tz0], [0, by - 0.3, (tz0 + tz1) / 2], body);
    for (const z of [tz0 + 0.08, tz1 - 0.08]) cylZ(b, br + 0.32, 0.07, [0, by + 0.12, z], band, 12);
    b.box([(br + 0.32) * 2, 0.07, tz1 - tz0], [0, by - 0.55, (tz0 + tz1) / 2], band);
    for (const s of [-1, 1] as const) {
      sideText(b, L.initials, s, s * (br + 0.3), by + 0.05, (tz0 + tz1) / 2, 0.34, L.letter, (tz1 - tz0) * 0.85);
    }
    cylY(b, 0.18, 0.18, [0, by + br + 0.42, tz0 + 0.5], band, 8); // filler
  }

  // stack
  const stackBase = by + spec.smokeR - 0.08;
  const sx = spec.stackZ;
  cylY(b, 0.26, 0.2, [0, stackBase + 0.05, sx], L.smokebox, 10);
  let stackTop: number;
  const sootCol = L.id === 'work' ? RPsoot() : PAL.ironDark;
  if (stack === 'balloon') {
    cylY(b, 0.21, 0.6, [0, stackBase + 0.45, sx], sootCol, 10);
    cylY(b, 0.22, 0.65, [0, stackBase + 1.07, sx], sootCol, 10, 0.62);
    cylY(b, 0.62, 0.22, [0, stackBase + 1.51, sx], sootCol, 10, 0.55, shade(PAL.ironDark, -0.4));
    cylY(b, 0.64, 0.06, [0, stackBase + 1.42, sx], band, 10);
    stackTop = stackBase + 1.62;
  } else if (stack === 'diamond') {
    cylY(b, 0.2, 0.7, [0, stackBase + 0.5, sx], sootCol, 10);
    cylY(b, 0.2, 0.5, [0, stackBase + 1.1, sx], sootCol, 10, 0.6);
    cylY(b, 0.6, 0.45, [0, stackBase + 1.57, sx], sootCol, 10, 0.24, shade(PAL.ironDark, -0.4));
    cylY(b, 0.62, 0.06, [0, stackBase + 1.36, sx], band, 10);
    stackTop = stackBase + 1.8;
  } else {
    cylY(b, 0.22, 1.3, [0, stackBase + 0.75, sx], sootCol, 10, 0.25);
    cylY(b, 0.3, 0.14, [0, stackBase + 1.43, sx], band, 10, 0.28, shade(PAL.ironDark, -0.4));
    stackTop = stackBase + 1.5;
  }
  m.anchor('smoke', [0, stackTop + 0.05, sx]);

  // domes
  spec.domes.forEach((d, i) => {
    const dy = spec.saddleTank ? by + 0.12 + br + 0.3 - 0.06 : by + br - 0.06;
    cylY(b, d.r, d.h * 0.7, [0, dy + d.h * 0.35, d.z], jacket, 8);
    cylY(b, d.r * 1.08, d.h * 0.3, [0, dy + d.h * 0.85, d.z], band, 8, d.r * 0.6);
    cylY(b, d.r + 0.05, 0.08, [0, dy + 0.06, d.z], band, 8);
    if (i === spec.domes.length - 1) {
      // whistle and safety valves on the last dome
      cylY(b, 0.05, 0.25, [0, dy + d.h + 0.1, d.z + 0.15], PAL.brass, 6);
      cylY(b, 0.08, 0.22, [0, dy + d.h + 0.32, d.z + 0.15], PAL.brass, 8, 0.05);
      m.anchor('whistle', [0, dy + d.h + 0.48, d.z + 0.15]);
    }
  });
  // sand pipes from the first dome
  const d0 = spec.domes[0]!;
  if (spec.domes.length > 1) {
    for (const s of [-1, 1]) bar(b, [s * d0.r * 0.8, by + br + 0.1, d0.z], [s * 0.8, 0.5, spec.driverZ[0]! - spec.driverR - 0.05], 0.04, PAL.iron);
  }

  // bell (moving part) in its yoke
  const bellY = by + br + 0.3;
  for (const s of [-1, 1]) b.box([0.05, 0.4, 0.08], [s * 0.24, by + br + 0.12, spec.bellZ], PAL.brass);
  const bellPb = new PartBuilder();
  cylY(bellPb, 0.2, 0.3, [0, -0.17, 0], PAL.brass, 10, 0.12, shade(PAL.brass, -0.35));
  cylY(bellPb, 0.13, 0.06, [0, -0.0, 0], PAL.brass, 8);
  bellPb.box([0.44, 0.05, 0.05], [0, 0.02, 0], PAL.brass);
  const bell = m.part('bell', bellPb.build('bell'), [0, bellY, spec.bellZ]);
  bell.rotation.x = options.bellSwingRad ?? 0;

  // headlamp on a bracket in front of the stack
  const hlZ = sz0 + 0.3;
  const hlY = by + spec.smokeR + 0.35;
  b.box([0.5, 0.12, 0.5], [0, by + spec.smokeR - 0.02, hlZ + 0.05], iron);
  b.box([0.74, 0.7, 0.7], [0, hlY, hlZ], L.id === 'ht' ? body : L.id === 'cw' ? PAL.iron : PAL.woodGrey);
  b.gable([0.84, 0.22, 0.8], [0, hlY + 0.46, hlZ], PAL.iron, { rot: [0, Math.PI / 2, 0] });
  cylY(b, 0.06, 0.25, [0, hlY + 0.6, hlZ + 0.1], PAL.iron, 6);
  ringZ(b, hlZ - 0.355, -1, 0, hlY - 0.02, 0.22, 0.3, 8, PAL.brass);
  discZ(b, hlZ - 0.355, -1, 0, hlY - 0.02, 0.22, 8, PAL.lampGlow);
  if (L.id === 'ht') {
    // gilded side panels
    for (const s of [-1, 1] as const) panel(b, 'x', s, [s * 0.376, hlY, hlZ], 0.54, 0.52, PAL.gold);
    for (const s of [-1, 1] as const) panel(b, 'x', s, [s * 0.379, hlY, hlZ], 0.44, 0.42, body);
  }
  m.anchor('headlamp', [0, hlY - 0.02, hlZ - 0.38]);

  // ---- pilot / footboards ----------------------------------------------------------------
  let couplerFrontZ: number;
  if (spec.pilot === 'cowcatcher') {
    const pz0 = spec.frontZ - 0.12;
    const pz1 = pz0 - 1.05;
    const pc = L.id === 'ht' ? PAL.signRed : L.id === 'cw' ? PAL.ironDark : PAL.woodWeathered;
    const top = 1.0;
    const tipTop = 0.72;
    const yb = 0.08;
    // two slatted slopes meeting at a vertical nose
    for (const s of [-1, 1]) {
      const A: Vec3 = [s * 1.15, top, pz0];
      const B: Vec3 = [s * 1.15, yb, pz0];
      const C: Vec3 = [0, yb, pz1];
      const D: Vec3 = [0, tipTop, pz1];
      const nrm: Vec3 = [s * 0.8, 0.3, -0.9];
      triN(b, A, B, C, shade(pc, -0.35), nrm);
      triN(b, A, C, D, shade(pc, -0.35), nrm);
      for (let k = 0; k < 6; k++) {
        const t = (k + 0.5) / 6;
        const t1 = Math.min(1, t + 0.35);
        const P0: Vec3 = [A[0] * (1 - t), top + (tipTop - top) * t, pz0 + (pz1 - pz0) * t];
        const P1: Vec3 = [B[0] * (1 - t1), yb + 0.03, pz0 + (pz1 - pz0) * t1];
        bar(b, [P0[0] + s * 0.03, P0[1], P0[2] - 0.03], [P1[0] + s * 0.03, P1[1], P1[2] - 0.03], 0.06, pc);
      }
    }
    triN(b, [-1.15, top, pz0], [1.15, top, pz0], [0, tipTop, pz1], pc, [0, 1, -0.3]);
    b.box([0.1, tipTop - yb, 0.1], [0, (tipTop + yb) / 2, pz1 + 0.03], pc);
    couplerFrontZ = pz1 - 0.12;
    // coupler bar rests on the pilot top
    addCoupler(b, m, couplerFrontZ, -1, spec.frontZ, iron);
  } else {
    // switcher footboards with handrail, front
    b.box([2.6, 0.06, 0.4], [0, 0.48, spec.frontZ - 0.25], PAL.woodWeathered);
    for (const s of [-1, 1]) bar(b, [s * 1.2, 0.48, spec.frontZ - 0.1], [s * 1.2, 1.0, spec.frontZ - 0.1], 0.05, iron);
    railing(b, [-1.2, spec.frontZ - 0.05], [1.2, spec.frontZ - 0.05], 1.2, 0.5, 3, PAL.iron, 0.04);
    couplerFrontZ = spec.frontZ - 0.42;
    addCoupler(b, m, couplerFrontZ, -1, spec.frontZ, iron);
    m.collider([0, 0.48, spec.frontZ - 0.25], [2.6, 0.08, 0.4], 'floor');
  }

  // ---- cab ---------------------------------------------------------------------------------
  const cw2 = cab.w / 2;
  const cz0 = cab.z0;
  const cz1 = cab.z1;
  const fy = cab.floorY;
  const ry = cab.roofY;
  const clen = cz1 - cz0;
  const wallT = 0.07;
  const sill = fy + 1.05;
  const winTop = ry - 0.35;
  const cabCol = L.id === 'work' ? PAL.woodWeathered : body;
  // floor (the deck plate continues to the rear beam)
  b.box([cab.w - 0.1, 0.1, spec.rearZ - cz0 + 0.1], [0, fy - 0.05, (cz0 + spec.rearZ) / 2], PAL.woodDark);
  m.collider([0, fy - 0.05, (cz0 + spec.rearZ) / 2], [cab.w - 0.1, 0.1, spec.rearZ - cz0 + 0.1], 'floor');
  // front wall: two wings beside the boiler/firebox and a piece over it
  const fwW = cw2 - fb.w / 2 - 0.05;
  for (const s of [-1, 1] as const) {
    b.box([fwW, ry - fy + 0.45, wallT], [s * (cw2 - fwW / 2), (fy - 0.45 + ry) / 2, cz0], cabCol);
    panel(b, 'z', -1, [s * (cw2 - fwW / 2), sill + 0.45, cz0 - wallT / 2 - 0.004], fwW * 0.55, 0.6, PAL.glass);
  }
  b.box([fb.w + 0.1, ry - fb.y1 - 0.2, wallT], [0, (fb.y1 + 0.2 + ry) / 2, cz0], cabCol);
  // side walls with a window opening and an open doorway at the rear
  const doorZ0 = cz1 - 0.75;
  for (const s of [-1, 1] as const) {
    const x = s * (cw2 - wallT / 2);
    // lower panel (with cab apron below the floor)
    b.box([wallT, sill - fy + 0.45, doorZ0 - cz0], [x, (fy - 0.45 + sill) / 2, (cz0 + doorZ0) / 2], cabCol);
    // window posts and header
    b.box([wallT, winTop - sill, 0.14], [x, (sill + winTop) / 2, cz0 + 0.07], cabCol);
    b.box([wallT, winTop - sill, 0.14], [x, (sill + winTop) / 2, doorZ0 - 0.07], cabCol);
    b.box([wallT, ry - winTop, doorZ0 - cz0], [x, (winTop + ry) / 2, (cz0 + doorZ0) / 2], cabCol);
    // rear door post and grab iron
    b.box([wallT, ry - fy + 0.45, 0.1], [x, (fy - 0.45 + ry) / 2, cz1 - 0.05], cabCol);
    bar(b, [s * (cw2 + 0.05), fy - 0.2, cz1 - 0.1], [s * (cw2 + 0.05), fy + 1.2, cz1 - 0.1], 0.035, PAL.brass);
    // lining and lettering
    const midZ = (cz0 + doorZ0) / 2;
    panel(b, 'x', s, [s * (cw2 + 0.003), (fy - 0.4 + sill) / 2, midZ], doorZ0 - cz0 - 0.14, sill - fy + 0.25, L.trim);
    panel(b, 'x', s, [s * (cw2 + 0.006), (fy - 0.4 + sill) / 2, midZ], doorZ0 - cz0 - 0.22, sill - fy + 0.17, cabCol);
    sideText(b, L.id === 'work' ? 'NO. ' + number : L.initials, s, s * (cw2 + 0.003), (fy - 0.4 + sill) / 2 + 0.12, midZ, 0.26, L.letter, doorZ0 - cz0 - 0.4);
    if (L.id !== 'work') sideText(b, String(number), s, s * (cw2 + 0.003), (fy - 0.4 + sill) / 2 - 0.22, midZ, 0.16, L.letter, 0.8);
    // walls colliders: lower solid, posts; window band left open for shooting out of
    m.collider([x, (fy + sill) / 2, (cz0 + doorZ0) / 2], [wallT, sill - fy, doorZ0 - cz0], 'cover_low');
    m.collider([x, (winTop + ry) / 2, (cz0 + doorZ0) / 2], [wallT, ry - winTop, doorZ0 - cz0], 'wall');
  }
  m.collider([0, (fy + ry) / 2, cz0], [cab.w, ry - fy, wallT], 'wall');
  // roof (walkable) with arched top
  b.box([cab.w + 0.3, 0.08, clen + 0.5], [0, ry + 0.04, (cz0 + cz1) / 2 + 0.1], L.roof);
  b.gable([clen + 0.5, 0.18, cab.w + 0.2], [0, ry + 0.17, (cz0 + cz1) / 2 + 0.1], L.roof, { rot: [0, Math.PI / 2, 0] });
  b.box([0.6, 0.1, 0.5], [0, ry + 0.3, (cz0 + cz1) / 2], shade(L.roof, -0.2)); // roof hatch
  m.collider([0, ry + 0.1, (cz0 + cz1) / 2 + 0.1], [cab.w + 0.3, 0.2, clen + 0.5], 'roof');
  // cab steps (both sides, under the doorway)
  for (const s of [-1, 1] as const) {
    const sx2 = s * (cw2 - 0.2);
    for (let k = 0; k < 2; k++) {
      const y = fy - 0.45 - k * 0.42;
      b.box([0.42, 0.05, 0.42], [sx2, y, cz1 - 0.35], PAL.iron);
    }
    bar(b, [s * (cw2 - 0.01), fy - 0.45, cz1 - 0.56], [s * (cw2 - 0.01), fy - 0.9, cz1 - 0.56], 0.04, PAL.iron);
    bar(b, [s * (cw2 - 0.01), fy - 0.45, cz1 - 0.14], [s * (cw2 - 0.01), fy - 0.9, cz1 - 0.14], 0.04, PAL.iron);
    m.anchor(s < 0 ? 'cab_step_l' : 'cab_step_r', [s * (cw2 + 0.25), fy - 0.87 - 0.42 + 0.42, cz1 - 0.35], [0, s < 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
    m.collider([sx2, fy - 0.66, cz1 - 0.35], [0.42, 0.5, 0.42], 'stairs');
  }

  // ---- cab interior: backhead, gauges, seats, controls -----------------------------------
  const bhZ = fb.z1 + 0.01;
  const bhW = Math.min(fb.w + 0.1, cab.w - 0.9);
  b.box([bhW, ry - fy - 0.5, 0.08], [0, fy + (ry - fy - 0.5) / 2, bhZ], iron, { faceColors: [undefined, undefined, undefined, undefined, PAL.iron] });
  // gauges and water glass
  for (const gx of [-0.22, 0.22]) {
    cylZ(b, 0.1, 0.06, [gx, fy + 1.8, bhZ + 0.07], PAL.brass, 8, { capColor: PAL.paintWhite });
  }
  b.box([0.05, 0.4, 0.05], [0.45, fy + 1.3, bhZ + 0.06], PAL.glass);
  b.box([0.6, 0.06, 0.12], [0, fy + 2.15, bhZ + 0.06], PAL.brass); // steam manifold
  // firebox door (part, hinged on its left edge)
  const fdW = 0.5;
  const fdPb = new PartBuilder();
  fdPb.box([fdW, 0.38, 0.06], [fdW / 2, 0, 0.03], PAL.ironDark);
  fdPb.box([0.08, 0.05, 0.06], [fdW - 0.1, 0, 0.08], PAL.brass);
  const fdoor = m.part('firebox_door', fdPb.build('firebox_door'), [-fdW / 2, fy + 0.78, bhZ + 0.05]);
  fdoor.rotation.y = -(options.fireboxOpenRad ?? 0);
  b.box([fdW + 0.06, 0.44, 0.03], [0, fy + 0.78, bhZ + 0.045], PAL.lampGlow); // glow behind the door
  m.anchor('firebox', [0, fy + 0.78, bhZ + 0.3]);
  // throttle lever (engineer's side, right / +X)
  const thPb = new PartBuilder();
  thPb.box([0.05, 0.05, 0.6], [0, 0, 0.3], PAL.steel);
  thPb.box([0.06, 0.14, 0.06], [0, -0.05, 0.6], PAL.woodDark);
  m.part('throttle', thPb.build('throttle'), [0.32, fy + 1.55, bhZ + 0.05]);
  // reverse lever and brake valve
  b.box([0.06, 0.8, 0.06], [cw2 - 0.55, fy + 0.4, bhZ + 0.6], PAL.steel);
  b.box([0.12, 0.25, 0.12], [cw2 - 0.35, fy + 1.25, bhZ + 0.2], PAL.brass);
  const brPb = new PartBuilder();
  brPb.box([0.04, 0.04, 0.28], [0, 0, 0.14], PAL.steel);
  brPb.box([0.05, 0.07, 0.05], [0, 0.03, 0.28], PAL.woodDark);
  m.part('brake', brPb.build('brake'), [cw2 - 0.35, fy + 1.4, bhZ + 0.2]);
  // seat boxes
  const seatZ = Math.min(cz1 - 0.9, bhZ + 0.7);
  for (const s of [-1, 1] as const) {
    b.box([0.5, 0.75, 0.6], [s * (cw2 - 0.35), fy + 0.375, seatZ], PAL.woodWarm);
    b.box([0.5, 0.06, 0.6], [s * (cw2 - 0.35), fy + 0.78, seatZ], PAL.leather);
    m.collider([s * (cw2 - 0.35), fy + 0.375, seatZ], [0.5, 0.75, 0.6], 'cover_low');
  }
  m.anchor('seat_engineer', [cw2 - 0.35, fy + 0.81, seatZ], [0, 0, 0]);
  m.anchor('seat_fireman', [-(cw2 - 0.35), fy + 0.81, seatZ], [0, 0, 0]);
  m.anchor('stand_fireman', [-0.35, fy, cz1 - 0.3], [0, Math.PI, 0]);
  // lamp in the cab
  b.box([0.14, 0.2, 0.14], [0, ry - 0.2, (cz0 + cz1) / 2 + 0.3], PAL.lampGlow);

  // ---- coal bunker (tank engine) -------------------------------------------------------
  if (spec.bunker) {
    const bz0b = cz1;
    const bz1b = spec.rearZ - 0.05;
    b.box([cab.w - 0.2, 1.25, bz1b - bz0b], [0, fy + 0.625 - 0.1, (bz0b + bz1b) / 2], cabCol);
    b.gable([cab.w - 0.5, 0.4, bz1b - bz0b - 0.15], [0, fy + 1.15 + 0.2, (bz0b + bz1b) / 2], PAL.coal, { rot: [0, Math.PI / 2, 0] });
    m.collider([0, fy + 0.55, (bz0b + bz1b) / 2], [cab.w - 0.2, 1.3, bz1b - bz0b], 'cover_low');
    // the cab is entered from the side doorways; the rear wall is the bunker
    railing(b, [-1.2, spec.rearZ + 0.05], [1.2, spec.rearZ + 0.05], 1.2, 0.5, 3, PAL.iron, 0.04);
    b.box([2.6, 0.06, 0.4], [0, 0.48, spec.rearZ + 0.25], PAL.woodWeathered);
    m.collider([0, 0.48, spec.rearZ + 0.25], [2.6, 0.08, 0.4], 'floor');
    if (spec.rearLamp) {
      b.box([0.45, 0.45, 0.45], [0, fy + 1.55, spec.rearZ - 0.3], PAL.iron);
      discZ(b, spec.rearZ - 0.07, 1, 0, fy + 1.55, 0.15, 8, PAL.lampGlow);
    }
    ladder(b, m, 'ladder_1', 0.85, spec.rearZ + 0.0, 0.5, fy + 1.35, 'z+', PAL.iron, 0.4, 0.05);
  }

  // ---- running gear ------------------------------------------------------------------------
  const dR = spec.driverR;
  const rightCrank = crank;
  const leftCrank = crank + Math.PI / 2;
  // drivers. Crank angles in each wheel's (y,z) plane: pin = (cos a, sin a) * crankR. At rest the right pin is at the top.
  spec.driverZ.forEach((z, i) => {
    const w = new PartBuilder();
    // the wheels are authored at rest (crank 0) and the part is rotated by the crank angle
    // (rotation.x positive turns the top toward +Z, so pin angle a maps to rotation.x = a).
    const isMain = i === spec.mainAxle;
    const pinLen = isMain ? 0.26 : 0.17;
    driverWheels(w, dR, spec, L.spoke, L.tyre, band, pinLen);
    const part = m.part(`axle_${i + 1}`, w.build(`axle_${i + 1}`), [0, dR, z]);
    part.rotation.x = rightCrank;
  });
  // side (coupling) rods: pure translation on the crank circle. rod_r pivot = right crank pin of axle_1.
  const z0 = spec.driverZ[0]!;
  const zN = spec.driverZ[spec.driverZ.length - 1]!;
  const sideX = WHEEL_X + WHEEL_W / 2 + 0.1;
  const rodLen = zN - z0;
  for (const s of [-1, 1] as const) {
    const a = s > 0 ? rightCrank : leftCrank;
    const pin: Vec3 = [s * sideX, dR + Math.cos(a) * spec.crankR, z0 + Math.sin(a) * spec.crankR];
    const rp = new PartBuilder();
    rp.box([0.05, 0.1, rodLen + 0.24], [0, 0, rodLen / 2], L.id === 'ht' ? PAL.nickel : PAL.steel);
    for (let k = 0; k < spec.driverZ.length; k++) rp.box([0.07, 0.16, 0.16], [0, 0, spec.driverZ[k]! - z0], PAL.steel);
    m.part(s < 0 ? 'rod_l' : 'rod_r', rp.build(s < 0 ? 'rod_l' : 'rod_r'), pin);
  }
  // main rods: pivot at the main crank pin, geometry runs toward the crosshead (-Z), rotation.x tilts it.
  const mz = spec.driverZ[spec.mainAxle]!;
  const crossheadRestZ = cy.z + cy.len / 2 + 0.45 + spec.crankR;
  const mainLen = mz - crossheadRestZ;
  const mainX = sideX + 0.09;
  const mainRods: Record<string, unknown> = {};
  for (const s of [-1, 1] as const) {
    const a = s > 0 ? rightCrank : leftCrank;
    const pin: Vec3 = [s * mainX, dR + Math.cos(a) * spec.crankR, mz + Math.sin(a) * spec.crankR];
    const rp = new PartBuilder();
    rp.box([0.05, 0.12, mainLen], [0, 0, -mainLen / 2], L.id === 'ht' ? PAL.nickel : PAL.steel);
    rp.box([0.08, 0.2, 0.2], [0, 0, 0], PAL.steel);
    rp.box([0.12, 0.2, 0.26], [s * -0.03, 0, -mainLen], PAL.steel); // crosshead
    const part = m.part(s < 0 ? 'main_rod_l' : 'main_rod_r', rp.build(s < 0 ? 'main_rod_l' : 'main_rod_r'), pin);
    const sinB = (cy.y - pin[1]) / mainLen;
    part.rotation.x = Math.asin(Math.max(-1, Math.min(1, sinB)));
    mainRods[s < 0 ? 'main_rod_l' : 'main_rod_r'] = { pin_axle: `axle_${spec.mainAxle + 1}`, length_m: round3(mainLen), crosshead_y_m: cy.y };
  }

  // leading truck
  const bogieCentres: number[] = [];
  if (spec.lead) {
    addBogie(m, 'bogie_front', spec.lead.z, {
      wheelR: spec.lead.r,
      wheelbase: spec.lead.wb,
      axles: spec.lead.axles,
      style: spec.lead.style,
      wheel: { sides: 12, spokes: 8, spokeColor: L.spoke, tyre: L.tyre, wheel: PAL.ironDark },
    });
    bogieCentres.push(spec.lead.z);
  }

  // rear coupler (drawbar to the tender)
  const couplerRearZ = spec.rearZ + (spec.bunker ? 0.48 : 0.25);
  addCoupler(b, m, couplerRearZ, 1, spec.rearZ - 0.1, iron);

  // collider: boiler, firebox and cab volume (solid blocks the player stands on)
  m.collider([0, by, (sz0 + bz1) / 2], [spec.smokeR * 2, spec.smokeR * 2, bz1 - sz0], 'cover_high');
  m.collider([0, (fb.y0 + fb.y1) / 2, (fb.z0 + Math.min(fb.z1, cz0)) / 2], [fb.w, fb.y1 - fb.y0, Math.min(fb.z1, cz0) - fb.z0], 'cover_high');
  m.collider([0, 0.75, (spec.frontZ + spec.rearZ) / 2], [1.4, 1.0, spec.rearZ - spec.frontZ], 'prop');

  // weathering for the work livery
  if (L.worn) {
    const wr = rng.fork('rust');
    for (let k = 0; k < 7; k++) {
      const z = wr.range(bz0 + 0.2, bz1 - 0.3);
      const s = wr.chance(0.5) ? 1 : -1;
      const ang = wr.range(0.2, 1.1);
      const rr = br + 0.022;
      b.push([0, by, z], [0, 0, s * ang]);
      b.box([0.02, wr.range(0.2, 0.4), wr.range(0.3, 0.7)], [rr, 0, 0], wr.chance(0.5) ? PAL.rust : RPsoot());
      b.pop();
    }
  }

  m.add(b.build('body'));

  const length = couplerRearZ - couplerFrontZ;
  m.anchor('cab', [0, fy, (cz0 + cz1) / 2]);
  return m.finish({
    kind: spec.kind,
    material: 'metal',
    wheel_arrangement: spec.wheelArrangement,
    livery: L.id,
    road_number: number,
    length_m: round3(spec.rearZ - couplerFrontZ + 0.2),
    coupler_spacing_m: round3(length),
    bogie_centres_m: bogieCentres,
    driver_axles_m: spec.driverZ,
    wheel_radius_m: spec.driverR,
    lead_wheel_radius_m: spec.lead?.r ?? null,
    crank_radius_m: spec.crankR,
    seats: 2,
    cab_floor_y_m: fy,
    tender: !spec.bunker,
    rods: {
      side_rods: 'rod_l/rod_r: translate only. position = axle_1 centre + [0, cos(a), sin(a)] * crank_radius_m, a = crank angle (right) or crank + PI/2 (left)',
      main_rods: mainRods,
      main_rod_rule:
        'position = main axle centre + [0, cos(a), sin(a)] * crank_radius_m; rotation.x = asin((crosshead_y_m - position.y) / length_m)',
      wheel_rule: 'every axle_n.rotation.x = crank angle a; forward travel (-Z) at speed v gives da/dt = -v / wheel_radius_m',
    },
  });
}

function RPsoot(): number {
  return 0x45413c;
}

/** Spoked driving wheels with counterweights and crank pins, authored at crank angle 0. */
function driverWheels(w: PartBuilder, r: number, spec: LocoSpec, spoke: number, tyre: number, hub: number, pinLen: number): void {
  const n = spec.driverSides;
  for (const s of [-1, 1] as const) {
    const x = s * WHEEL_X;
    wheelDisc(w, r, WHEEL_W, x, s, n, PAL.ironDark, PAL.ironDark);
  }
  // left crank leads by 90 degrees: pin at (cos(PI/2), sin(PI/2)) = +Z at rest.
  wheelsetFaces(w, r, { sides: n, tyre, spokes: spec.spokes, spokeColor: spoke, hubColor: hub, crank: [Math.PI / 2, 0], crankR: spec.crankR }, pinLen);
}

function wheelsetFaces(
  pb: PartBuilder,
  r: number,
  o: { sides: number; tyre: number; spokes: number; spokeColor: number; hubColor: number; crank: [number, number]; crankR: number },
  pinLen: number,
): void {
  const n = o.sides;
  const R = r / Math.cos(Math.PI / n);
  for (const s of [-1, 1] as const) {
    const xf = s * (WHEEL_X + WHEEL_W / 2 + 0.004);
    // tyre ring
    ringRim(pb, xf, s, R * 0.87, R * 0.995, n, o.tyre);
    // spokes
    for (let k = 0; k < o.spokes; k++) {
      const a = (k / o.spokes) * Math.PI * 2 + 0.13;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const t = r * 0.06;
      const p = (rr: number, off: number): Vec3 => [xf + s * 0.002, sa * rr + ca * off, ca * rr - sa * off];
      quadFace(pb, p(r * 0.16, -t * 1.2), p(r * 0.86, -t * 0.7), p(r * 0.86, t * 0.7), p(r * 0.16, t * 1.2), o.spokeColor, s);
    }
    // counterweight opposite the crank
    const ca0 = o.crank[s < 0 ? 0 : 1];
    for (let k = -2; k < 2; k++) {
      const a0 = ca0 + Math.PI + k * 0.32;
      const a1 = a0 + 0.32;
      const p = (rr: number, a: number): Vec3 => [xf + s * 0.005, Math.cos(a) * rr, Math.sin(a) * rr];
      quadFace(pb, p(r * 0.5, a0), p(r * 0.86, a0), p(r * 0.86, a1), p(r * 0.5, a1), o.spokeColor, s);
    }
    // hub and crank boss + pin
    pb.box([0.06, r * 0.32, r * 0.32], [xf + s * 0.03, 0, 0], o.hubColor);
    const py = Math.cos(ca0) * o.crankR;
    const pz = Math.sin(ca0) * o.crankR;
    pb.box([0.06, 0.2, 0.2], [xf + s * 0.03, py, pz], shade(o.spokeColor, -0.2));
    pb.box([pinLen, 0.09, 0.09], [xf + s * (pinLen / 2), py, pz], PAL.steel);
  }
  cylX(pb, 0.08, WHEEL_X * 2, [0, 0, 0], PAL.ironDark, 6);
}

function ringRim(pb: PartBuilder, x: number, s: 1 | -1, r0: number, r1: number, n: number, color: number): void {
  const ph = Math.PI / n;
  for (let i = 0; i < n; i++) {
    const a0 = ph + (i / n) * Math.PI * 2;
    const a1 = ph + ((i + 1) / n) * Math.PI * 2;
    const p = (r: number, a: number): Vec3 => [x, Math.sin(a) * r, Math.cos(a) * r];
    quadFace(pb, p(r0, a0), p(r0, a1), p(r1, a1), p(r1, a0), color, s);
  }
}

function quadFace(pb: PartBuilder, a: Vec3, b2: Vec3, c: Vec3, d: Vec3, color: number, s: 1 | -1): void {
  triN(pb, a, b2, c, color, [s, 0, 0]);
  triN(pb, a, c, d, color, [s, 0, 0]);
}

const locoVariants = [
  ...LIVERY_VARIANTS,
  { id: 'running', name: 'Mid-stroke (rods posed)', options: { crankRad: 1.1, bellSwingRad: 0.5, fireboxOpenRad: 1.2 } },
];

export const americanLoco: KitEntry<LocoOptions> = {
  id: SPEC_AMERICAN.id,
  name: '4-4-0 "American" passenger locomotive',
  category: 'vehicle/rail/loco',
  tags: ['locomotive', 'passenger', 'steam', 'drivable'],
  variants: [...locoVariants, { id: 'diamond', name: 'Diamond stack', options: { stack: 'diamond' } }],
  build: (o = {}, seed = 1) => buildLoco(SPEC_AMERICAN, o, seed),
};

export const consolidationLoco: KitEntry<LocoOptions> = {
  id: SPEC_CONSOLIDATION.id,
  name: '2-8-0 "Consolidation" freight locomotive',
  category: 'vehicle/rail/loco',
  tags: ['locomotive', 'freight', 'steam', 'drivable'],
  variants: [...locoVariants, { id: 'balloon', name: 'Balloon stack', options: { stack: 'balloon' } }],
  build: (o = {}, seed = 1) => buildLoco(SPEC_CONSOLIDATION, o, seed),
};

export const switcherLoco: KitEntry<LocoOptions> = {
  id: SPEC_SWITCHER.id,
  name: '0-4-0 saddle-tank yard switcher',
  category: 'vehicle/rail/loco',
  tags: ['locomotive', 'yard', 'steam', 'drivable'],
  variants: locoVariants,
  build: (o = {}, seed = 1) => buildLoco(SPEC_SWITCHER, { livery: 'work', ...o }, seed),
};

export const COUPLER_HEIGHT = COUPLER_Y;
