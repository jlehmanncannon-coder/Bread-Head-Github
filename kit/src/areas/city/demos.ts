import * as THREE from 'three';
import { PAL, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import { addBlock } from './block';
import type { BlockOptions } from './block';
import { Ctx } from './ctx';
import { cargoCrane, customsHouse, dockWarehouse, lighthouse, pier, steamshipTerminal } from './docks';
import { bandstand, expoGate, expoHall, expoRotunda, observationWheel, pavilionChalet, pavilionTiered, pavilionVilla, promenade } from './expo';
import { ALL, FACE, figure, lathe, oquad, slab, slabMM } from './geom';
import { mansionAbsurd, mansionTownhouse, mansionTurreted } from './mansions';
import { grandFountain, patriarchStatue } from './civic';
import { CPAL } from './palette';

const CAT = 'demo/city';

/** Embed another entry's finished model into this one at (pos, yaw); colliders, anchors and parts are merged with a suffix. */
export function place(ctx: Ctx, model: KitModel, pos: Vec3, yaw: number, suffix: string): void {
  ctx.at(pos, yaw, () => {
    const g = new THREE.Group();
    const p = ctx.tp([0, 0, 0]);
    g.position.set(p[0], p[1], p[2]);
    g.rotation.y = yaw + 0;
    g.name = `placed:${suffix}`;
    g.add(model.root);
    ctx.m.root.add(g);
    for (const c of model.colliders) ctx.col(c.center, c.size, c.tag ?? 'prop', c.rotY ?? 0, c.material as never);
  });
  for (const [k, a] of Object.entries(model.anchors)) ctx.m.anchors[`${k}_${suffix}`] = a;
  for (const [k, a] of Object.entries(model.parts)) ctx.m.parts[`${k}_${suffix}`] = a;
}

/** The 1.8 m grey scale figure. */
function scaleFigure(ctx: Ctx, x: number, z: number, yaw = 0): void {
  ctx.at([x, 0, z], yaw, () => figure(ctx.b, 0, 0, 0, 1.8 / 1.69, CPAL.figure, { hat: false }));
}

function lampPost(ctx: Ctx, x: number, z: number, lit: boolean): void {
  lathe(ctx.b, [[0.2, 0], [0.09, 0.5], [0.08, 3.8]], 6, [x, 0, z], PAL.ironDark);
  slab(ctx.b, [0.45, 0.6, 0.45], [x, 4.1, z], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
  ctx.colMM([x - 0.2, 0, z - 0.2], [x + 0.2, 4.4, z + 0.2], 'prop', 'metal');
}

// ----------------------------------------------------------------------------- commercial street

export const demoCommercialStreet: KitEntry<{ lit: boolean }> = {
  id: 'demo_city_commercial_street',
  name: 'Demo: commercial street (two terraces across a 16 m street)',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('demo_city_commercial_street', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const street = 16;
    const rows: Partial<BlockOptions>[][] = [
      [
        { width: 6.5, storeys: 3, bays: 2, material: 'brick_red', signText: 'TOBACCONIST', fireEscape: 'none' },
        { width: 10, storeys: 4, bays: 3, material: 'brick_brown', groundFloor: 'saloon', signText: 'THE THIRSTY PISTON', interiorGround: true },
        { width: 14, storeys: 5, bays: 5, material: 'cast_iron', signText: 'HATS & GLOVES', parapetText: '1888' },
        { width: 8, storeys: 3, bays: 2, material: 'brick_yellow', groundFloor: 'office', signText: 'LAND OFFICE', fireEscape: 'none' },
        { width: 12, storeys: 4, bays: 4, material: 'stone', groundFloor: 'bank', signText: 'SAVINGS BANK', interiorGround: true, cornerTower: 'right' },
      ],
      [
        { width: 12, storeys: 5, bays: 4, material: 'brick_brown', groundFloor: 'plain', signText: '', fireEscape: 'front' },
        { width: 9, storeys: 4, bays: 3, material: 'brick_red', signText: 'CONFECTIONER', roof: 'mansard' },
        { width: 10, storeys: 3, bays: 3, material: 'brick_yellow', signText: 'CHEMIST', awning: true },
        { width: 8, storeys: 4, bays: 2, material: 'stone', groundFloor: 'office', signText: 'TELEGRAMS' },
        { width: 11, storeys: 3, bays: 4, material: 'brick_red', groundFloor: 'warehouse', signText: 'HARDWARE', fireEscape: 'none' },
      ],
    ];
    let maxLen = 0;
    rows.forEach((row, ri) => {
      const total = row.reduce((s, o) => s + (o.width ?? 10), 0);
      maxLen = Math.max(maxLen, total);
      let x = -total / 2;
      const side = ri === 0 ? 1 : -1;
      for (let i = 0; i < row.length; i++) {
        const o = row[i]!;
        const w = o.width ?? 10;
        const D = 14;
        const cx = x + w / 2;
        // the far row (z > 0) faces -Z as built; the near row is turned to face +Z
        ctx.scoped(`${ri === 0 ? 'n' : 's'}${i + 1}`, () =>
          ctx.at([side > 0 ? cx : -cx, 0, side * (street / 2 + D / 2)], side > 0 ? 0 : Math.PI, () =>
            addBlock(ctx, { depth: D, lit, partyWalls: !(i === 0 || i === row.length - 1), chimneys: 2, ...o }),
          ),
        );
        x += w;
      }
    });
    // street: setts, kerbs, pavements, lamps, the scale figure
    const L = maxLen + 4;
    slabMM(b, [-L / 2, 0, -street / 2 + 3], [L / 2, 0.02, street / 2 - 3], CPAL.road, FACE.py);
    for (const s of [-1, 1]) {
      slabMM(b, [-L / 2, 0, s < 0 ? -street / 2 : street / 2 - 3], [L / 2, 0.15, s < 0 ? -street / 2 + 3 : street / 2], CPAL.paving, ALL & ~FACE.ny);
      ctx.colMM([-L / 2, 0, s < 0 ? -street / 2 : street / 2 - 3], [L / 2, 0.15, s < 0 ? -street / 2 + 3 : street / 2], 'floor', 'stone');
      for (let x = -L / 2 + 5; x < L / 2; x += 12) lampPost(ctx, x, s * (street / 2 - 2.6), lit);
    }
    ctx.colMM([-L / 2, 0, -street / 2 + 3], [L / 2, 0.02, street / 2 - 3], 'floor', 'stone');
    // tram-free setts pattern: a few darker strips
    for (let z = -street / 2 + 3.5; z < street / 2 - 3; z += 1.0) oquad(b, [-L / 2, 0.025, z], [L / 2, 0.025, z], [L / 2, 0.025, z + 0.06], [-L / 2, 0.025, z + 0.06], CPAL.pavingDark, [0, 1, 0]);
    scaleFigure(ctx, 2, -1);
    return ctx.finish({ footprint_m: [L, street + 34], type: 'demo_street', storeys: 5, material: 'brick', has_interior: false, contains_interiors: true, roof_height_m: 22, street_width_m: street });
  },
};

// ----------------------------------------------------------------------------- mansion row

export const demoMansionRow: KitEntry<{ lit: boolean }> = {
  id: 'demo_city_mansion_row',
  name: 'Demo: mansion row on a boulevard',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('demo_city_mansion_row', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    place(ctx, mansionTownhouse.build({ lit }, seed), [-34, 0, 8.7], 0, 'townhouse');
    place(ctx, mansionTurreted.build({ lit }, seed + 1), [-8, 0, 11], 0, 'turreted');
    place(ctx, mansionAbsurd.build({ lit }, seed + 2), [28, 0, 13.5], 0, 'absurd');
    const L = 96;
    slabMM(b, [-L / 2, 0, -14], [L / 2, 0.02, -2], CPAL.road, FACE.py);
    slabMM(b, [-L / 2, 0, -2], [L / 2, 0.15, 0], CPAL.paving, ALL & ~FACE.ny);
    slabMM(b, [-L / 2, 0, -20], [L / 2, 0.02, -14], CPAL.grass, FACE.py);
    ctx.colMM([-L / 2, 0, -20], [L / 2, 0.15, 0], 'floor', 'stone');
    for (let x = -L / 2 + 4; x < L / 2; x += 9) {
      lathe(b, [[0.25, 0], [0.2, 3]], 6, [x, 0, -17], PAL.woodDark);
      lathe(b, [[0.3, 2.2], [2.0, 3.2], [2.2, 5], [1.4, 6.5], [0, 7.2]], 8, [x, 0, -17], shade(CPAL.grass, -0.15));
      ctx.colMM([x - 0.3, 0, -17.3], [x + 0.3, 3, -16.7], 'cover_high', 'wood');
      lampPost(ctx, x + 4.5, -1, lit);
    }
    scaleFigure(ctx, -20, -5);
    return ctx.finish({ footprint_m: [L, 50], type: 'demo_mansion_row', storeys: 4, material: 'stone', has_interior: false, roof_height_m: 18 });
  },
};

// ----------------------------------------------------------------------------- exposition ground

export const demoExposition: KitEntry<{ lit: boolean }> = {
  id: 'demo_city_exposition',
  name: 'Demo: the exposition ground',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('demo_city_exposition', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    // axis runs from the gate (south, -Z) up the promenade to the hall
    place(ctx, expoGate.build({ lit }, seed), [0, 0, -70], 0, 'gate');
    place(ctx, promenade.build({ length: 64, lit }, seed), [0, 0, -36], 0, 'promenade');
    place(ctx, grandFountain.build({}, seed), [0, 0, -2], 0, 'fountain');
    place(ctx, patriarchStatue.build({}, seed), [0, 0, 12], 0, 'statue');
    place(ctx, expoHall.build({ lit }, seed), [0, 0, 52], 0, 'hall');
    place(ctx, observationWheel.build({ lit }, seed), [-52, 0, -10], Math.PI / 2, 'wheel');
    place(ctx, expoRotunda.build({ lit }, seed), [46, 0, -4], -Math.PI / 2, 'rotunda');
    place(ctx, pavilionChalet.build({}, seed), [-24, 0, -44], Math.PI / 2, 'chalet');
    place(ctx, pavilionVilla.build({}, seed), [-24, 0, -22], Math.PI / 2, 'villa');
    place(ctx, pavilionTiered.build({}, seed), [24, 0, -40], -Math.PI / 2, 'tiered');
    place(ctx, bandstand.build({ lit }, seed), [24, 0, -18], -Math.PI / 2, 'bandstand');
    slabMM(b, [-70, 0, -72], [70, 0.01, 30], CPAL.grass, FACE.py);
    slabMM(b, [-14, 0.01, -6], [14, 0.03, 26], CPAL.gravel, FACE.py);
    slabMM(b, [-60, 0.01, -16], [60, 0.03, -8], CPAL.gravel, FACE.py);
    ctx.colMM([-70, 0, -72], [70, 0.03, 30], 'floor', 'dirt');
    scaleFigure(ctx, 3, -60);
    return ctx.finish({ footprint_m: [140, 150], type: 'demo_exposition', storeys: 1, material: 'stone', has_interior: false, contains_interiors: true, roof_height_m: 29 });
  },
};

// ----------------------------------------------------------------------------- dock front

export const demoDockFront: KitEntry<{ lit: boolean }> = {
  id: 'demo_city_dock_front',
  name: 'Demo: dock front',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('demo_city_dock_front', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const qd = 2.2;
    // quay along X at z = 0, its top at y = qd; land at z > 0, water (y = 0) at z < 0
    slabMM(b, [-80, 0, 0], [80, qd, 40], PAL.stoneGrey, ALL & ~FACE.ny, [undefined, undefined, CPAL.paving]);
    ctx.colMM([-80, 0, 0], [80, qd, 40], 'floor', 'stone');
    slabMM(b, [-80, 0, -70], [80, 0.02, 0], CPAL.waterDeep, FACE.py);
    for (let x = -76; x < 80; x += 10) {
      lathe(b, [[0.22, 0], [0.18, 0.45], [0.28, 0.5], [0.28, 0.6]], 6, [x, qd, 1], PAL.ironDark, { capColor: PAL.iron });
      ctx.colMM([x - 0.28, qd, 0.72], [x + 0.28, qd + 0.6, 1.28], 'cover_low', 'metal');
    }
    place(ctx, dockWarehouse.build({ lit }, seed), [-48, qd, 18], 0, 'warehouse');
    place(ctx, customsHouse.build({ lit }, seed), [-6, qd, 21], 0, 'customs');
    place(ctx, steamshipTerminal.build({ lit }, seed), [42, qd, 14], Math.PI / 2, 'terminal');
    place(ctx, cargoCrane.build({ slew: 0.5, luff: 0.7 }, seed), [-26, qd, 3.5], 0, 'crane');
    place(ctx, pier.build({ length: 44, lit }, seed), [-26, 0, -22], 0, 'pier');
    place(ctx, pier.build({ length: 30, width: 6, lit }, seed + 1), [16, 0, -15], 0, 'pier2');
    lathe(b, [[8, 0], [7, 0.6], [4.6, 1.2]], 8, [62, 0, -48], PAL.stoneGrey);
    place(ctx, lighthouse.build({ lit }, seed), [62, 1.2, -48], 0, 'lighthouse');
    ctx.at([0, qd, 0], 0, () => scaleFigure(ctx, -6, 4, Math.PI));
    return ctx.finish({ footprint_m: [160, 110], type: 'demo_dock_front', storeys: 3, material: 'stone', has_interior: false, contains_interiors: true, roof_height_m: 16 });
  },
};

export const demoEntries = [demoCommercialStreet, demoMansionRow, demoExposition, demoDockFront];
