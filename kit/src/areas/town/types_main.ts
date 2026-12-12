import { PAL, PartBuilder } from '../../core';
import { brickFront } from './colors';
import type { TownOptions } from './building';
import { barrel, bench, chimney, hayBale, hitchRail, posters, roofSign, signBoard, trough } from './features';
import type { FalseFrontShape } from './features';
import { bars, bed, counter, crates, desk, shelves, stairs, table } from './interior';
import { boxF, decal } from './prim';
import { storefront, townEntry } from './presets';

/** Defaults shared by most shops; each type overrides what it needs. */
export function opts(o: Partial<TownOptions>): TownOptions {
  return {
    width: 8,
    depth: 11,
    storeys: 1,
    style: 'frontier_timber',
    paint: 'auto',
    signText: '',
    signSub: '',
    interior: false,
    lit: false,
    ...o,
  };
}

// ------------------------------------------------------------------ general store

export const generalStore = townEntry({
  id: 'town_general_store',
  name: 'General store',
  type: 'general_store',
  defaults: opts({ width: 9, depth: 12, signText: 'ADEQUATE GENERAL', signSub: 'WE HAVE MOST THINGS' }),
  variants: [{ id: 'clapboard', name: 'Clapboard, mustard', options: { style: 'clapboard', paint: 'mustard' } }],
  build(b) {
    const shape = b.rng.pick<FalseFrontShape>(['square', 'stepped', 'square']);
    storefront(b, {
      roof: 'gable_z',
      falseFront: shape,
      porch: 'shed',
      door: { kind: 'double_door', transom: true },
      ground: 'shop',
      chimney: 'pipe',
      awnings: b.rng.chance(0.4),
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 1.4, x1: r.x1 - 1.6, z: r.z1 - 3.0 });
        shelves(b, { x0: r.x0 + 0.3, x1: r.x1 - 0.3, z: r.z1 - 0.3 });
        crates(b, r.x0 + 0.7, b.zF + 1.2, 2);
        barrel(b, r.x1 - 0.7, b.zF + 1.0);
        barrel(b, r.x1 - 0.7, b.zF + 1.8, b.FL, PAL.woodHoney);
        b.m.anchor('interior', [0, b.FL, (b.zF + r.z1 - 3.0) / 2]);
      },
      extras: (b, info) => {
        const zp = b.zF - 0.5;
        barrel(b, info.doorX - 1.6, zp);
        barrel(b, info.doorX - 2.3, zp, b.FL, PAL.woodHoney);
        crates(b, info.doorX + 2.0, zp, 1);
        hitchRail(b, -b.W / 4);
      },
    });
  },
});

// ------------------------------------------------------------------ saloon

export const saloon = townEntry({
  id: 'town_saloon',
  name: 'Saloon',
  type: 'saloon',
  defaults: opts({ width: 10, depth: 14, storeys: 2, style: 'clapboard', signText: 'THE SECOND-BEST SALOON', signSub: 'THE BEST ONE BURNED DOWN' }),
  variants: [{ id: 'timber', name: 'Frontier timber', options: { style: 'frontier_timber' } }],
  build(b) {
    storefront(b, {
      roof: 'flat',
      falseFront: b.rng.pick<FalseFrontShape>(['pediment', 'square', 'arched']),
      porch: 'balcony',
      railing: false,
      door: { kind: 'swing', w: 1.5 },
      ground: 'shop',
      shopW: 2.0,
      upper: 'french',
      upperN: 3,
      shutters: true,
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        const sw = stairs(b, { x: r.x0 + 0.6, z0: r.z1 - 4.6 });
        counter(b, { x0: r.x0 + 2.2, x1: r.x1 - 0.2, z: r.z1 - 2.4, color: PAL.woodRed });
        shelves(b, { x0: r.x0 + 1.8, x1: r.x1 - 0.3, z: r.z1 - 0.3, goods: [PAL.glassDark, PAL.paintGreen, PAL.brass, PAL.glass, PAL.woodRed] });
        const tz = b.zF + 2.4;
        table(b, -2.0, tz, PAL.velvet);
        table(b, 1.6, tz);
        table(b, -0.2, tz + 2.6, PAL.paintGreen);
        // piano against the right wall
        boxF(b.pb, [0.7, 1.35, 1.6], [r.x1 - 0.4, b.FL + 0.675, b.zF + 5.4], PAL.woodDark, 'XxYZz');
        boxF(b.pb, [0.32, 0.05, 1.4], [r.x1 - 0.86, b.FL + 0.8, b.zF + 5.4], PAL.paintWhite, 'XxYZz');
        b.m.collider([r.x1 - 0.4, b.FL + 0.68, b.zF + 5.4], [0.7, 1.35, 1.6], 'cover_high');
        b.m.anchor('interior', [0, b.FL, b.zF + 3.6]);
        return { stairwell: sw };
      },
      extras: (b) => {
        hitchRail(b, -b.W / 3);
        trough(b, b.W / 3);
      },
    });
  },
});

// ------------------------------------------------------------------ sheriff and jail

export const sheriff = townEntry({
  id: 'town_sheriff',
  name: "Sheriff's office and jail",
  type: 'sheriff',
  defaults: opts({ width: 8, depth: 11, signText: 'SHERIFF', signSub: 'JAIL: MOSTLY ESCAPE-PROOF', paint: 'auto' }),
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'stepped',
      porch: 'shed',
      door: { kind: 'door', x: -1.2 },
      ground: 'window',
      groundN: 2,
      sideKind: 'barred',
      sideN: 2,
      frontExtra: [],
      interior: (b) => {
        const r = b.inside;
        desk(b, 0.8, b.zF + 2.2);
        b.m.anchor('counter', [0.8, b.FL, b.zF + 2.85], [0, Math.PI, 0]);
        shelves(b, { x0: r.x1 - 2.2, x1: r.x1 - 0.2, z: b.zF + 4.4, h: 1.9, goods: [PAL.gunBlue, PAL.woodDark, PAL.iron] });
        const cz = r.z1 - 2.6;
        bars(b, { x0: r.x0, x1: r.x1, z: cz, door: { x: r.x0 + 1.6, w: 0.9, part: 'cell_door' } });
        // partition between the two cells
        boxF(b.pb, [0.1, 2.3, 2.5], [0.4, b.FL + 1.15, (cz + r.z1) / 2], b.col.inner, 'XxYZz');
        b.m.collider([0.4, b.FL + 1.15, (cz + r.z1) / 2], [0.1, 2.3, 2.5], 'wall');
        bed(b, r.x0 + 0.6, cz + 1.2, undefined, PAL.cloth);
        b.m.anchor('cell', [r.x0 + 1.6, b.FL, cz + 1.2]);
        b.m.anchor('interior', [0, b.FL, b.zF + 2.6]);
      },
      extras: (b, info) => {
        bench(b, info.doorX + 2.3, 1.6);
        posters(b, info.doorX - 1.25, b.FL + 1.6, 1);
        hitchRail(b, b.W / 4, 2.0);
      },
    });
  },
});

// ------------------------------------------------------------------ bank

export const bank = townEntry({
  id: 'town_bank',
  name: 'Bank',
  type: 'bank',
  defaults: opts({ width: 9, depth: 12, style: 'hill_stone', paint: 'navy', signText: 'BANK OF ADEQUATE', signSub: 'YOUR MONEY, PROBABLY SAFE' }),
  layout: { porch: 1.6, storeyH: 3.8 },
  variants: [{ id: 'timber', name: 'Timber with brick front', options: { style: 'frontier_timber' } }],
  build(b) {
    brickFront(b.col, b.o.style === 'hill_stone' ? 'all' : 'front', b.rng.pick([PAL.brickRed, PAL.brickBrown]));
    storefront(b, {
      roof: 'flat',
      falseFront: 'pediment',
      frontLift: 0.3,
      porch: 'none',
      door: { kind: 'heavy_door', w: 1.4, transom: true },
      ground: 'barred',
      groundN: 2,
      sideKind: 'barred',
      sideN: 2,
      interior: (b) => {
        const r = b.inside;
        const cz = b.zc + 0.6;
        counter(b, { x0: r.x0, x1: r.x1 - 1.4, z: cz, color: PAL.woodRed });
        bars(b, { x0: r.x0, x1: r.x1 - 1.4, z: cz - 0.1, y0: b.FL + 1.07, h: 1.1 });
        // vault at the back, round door as a part
        const vz = r.z1 - 0.9;
        boxF(b.pb, [2.6, 2.6, 1.6], [0, b.FL + 1.3, vz], PAL.iron, 'XxYz');
        b.m.collider([0, b.FL + 1.3, vz], [2.6, 2.6, 1.6], 'wall');
        const vd = new PartBuilder();
        vd.push([0.8, 1.15, -0.08], [-Math.PI / 2, 0, 0]);
        vd.prism(0.85, 0.16, 12, [0, 0, 0], PAL.steel, { capColor: PAL.nickel });
        vd.prism(0.25, 0.2, 8, [0, 0.05, 0], PAL.brass);
        vd.pop();
        b.m.part('vault_door', vd.build('vault_door'), [-0.8, b.FL + 0.2, vz - 0.8]);
        b.motion.vault_door = { axis: 'y', open_rad: 1.6, note: 'hinged on its left edge, swings out toward -Z' };
        b.m.anchor('vault', [0, b.FL, vz - 1.4]);
        b.m.anchor('interior', [0, b.FL, (b.zF + cz) / 2]);
      },
      extras: (b, info) => {
        boxF(b.pb, [3.0, 0.25, 0.15], [info.doorX, b.FL + 3.0, b.zF - 0.08], PAL.stoneLight, 'XxYyz');
        b.m.anchor('roof_parapet', [0, b.Ht + 0.2, b.zc]);
      },
    });
  },
});

// ------------------------------------------------------------------ hotel

export const hotel = townEntry({
  id: 'town_hotel',
  name: 'Hotel',
  type: 'hotel',
  defaults: opts({ width: 12, depth: 13, storeys: 3, style: 'clapboard', signText: 'HOTEL TOLERABLE', signSub: 'BEDS, MOSTLY FLAT' }),
  variants: [{ id: 'two_storey', name: 'Two storeys', options: { storeys: 2 } }],
  build(b) {
    storefront(b, {
      roof: 'flat',
      falseFront: 'square',
      porch: 'balcony',
      balconyRoof: b.o.storeys >= 3,
      door: { kind: 'double_door', transom: true },
      ground: 'window',
      groundN: 4,
      upper: 'french',
      upperN: 4,
      shutters: true,
      sideN: 2,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x1 - 3.6, x1: r.x1 - 0.8, z: r.z1 - 3.0, color: PAL.woodRed, returnLen: 0 });
        shelves(b, { x0: r.x1 - 3.4, x1: r.x1 - 0.8, z: r.z1 - 0.3, h: 1.8, goods: [PAL.brass, PAL.paintRed] });
        const sw = stairs(b, { x: r.x0 + 0.6, z0: r.z1 - 4.6 });
        bench(b, 0, b.zF + 0.6 + b.t);
        for (const x of [-3.0, 0.5, 3.6]) bed(b, x, r.z1 - 1.4, b.y(1), PAL.paintBlue);
        return { stairwell: sw };
      },
      extras: (b) => {
        hitchRail(b, -b.W / 3);
        hitchRail(b, b.W / 3);
      },
    });
  },
});

// ------------------------------------------------------------------ livery stable

export const livery = townEntry({
  id: 'town_livery',
  name: 'Livery stable',
  type: 'livery',
  defaults: opts({ width: 12, depth: 16, style: 'frontier_timber', paint: 'red', signText: 'LIVERY & FEED', signSub: 'HORSES WELCOME. PEOPLE TOLERATED' }),
  layout: { porch: 0, street: 1.6, plinth: 0.1, storeyH: 4.8 },
  variants: [{ id: 'log', name: 'Log', options: { style: 'log' } }],
  build(b) {
    b.col.floor = PAL.adobe;
    b.floorMat = 'dirt';
    // the whole barn is painted when the paint is not natural
    if (b.o.style === 'frontier_timber' && b.col.paint !== 'natural') {
      b.col.side = b.col.front;
      b.col.sideLine = b.col.line;
    }
    const loftY = b.FL + 3.75;
    storefront(b, {
      roof: 'gable_z',
      pitch: 0.75,
      porch: 'none',
      door: { kind: 'big_door', w: 3.6 },
      ground: 'none',
      sideN: 3,
      backN: 1,
      sign: 'none',
      lamps: true,
      frontExtra: [{ kind: 'loft', x: 0, y: loftY, w: 1.5, h: 1.0 }],
      interior: (b) => {
        const r = b.inside;
        for (const sx of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            const z = b.zF + 3.2 + i * 2.8;
            const x = sx * (r.x1 - 2.6);
            boxF(b.pb, [0.1, 1.5, 2.6], [x, b.FL + 0.75, z + 1.3], PAL.woodWarm, 'XxYZz');
            b.m.collider([x, b.FL + 0.75, z + 1.3], [0.1, 1.5, 2.6], 'cover_high');
          }
        }
        hayBale(b, r.x0 + 1.0, r.z1 - 0.6, b.FL);
        hayBale(b, r.x0 + 1.0, r.z1 - 0.6, b.FL + 0.5);
        crates(b, r.x1 - 0.6, b.zF + 1.0, 1);
        counter(b, { x0: r.x0 + 0.3, x1: r.x0 + 2.0, z: b.zF + 1.2, color: PAL.woodWeathered });
        b.m.anchor('interior', [0, b.FL, b.zc]);
      },
      extras: (b) => {
        const r = b.Ht;
        const rise = (b.W / 2) * 0.75;
        // hay hoist beam with pulley and rope at the gable peak
        boxF(b.pb, [0.2, 0.2, 1.4], [0, r + rise - 0.45, b.zF - 0.5], PAL.woodDark, 'XxYyz');
        b.pb.prism(0.14, 0.08, 8, [0, r + rise - 0.62, b.zF - 1.05], PAL.iron, { rot: [0, 0, Math.PI / 2] });
        boxF(b.pb, [0.03, 2.4, 0.03], [0.1, r + rise - 1.85, b.zF - 1.05], PAL.rope, 'XxZz');
        signBoard(b, { text: b.signText, sub: b.signSub, y: r + 1.25, z: b.zF, w: Math.min(6.2, b.W * 0.55), h: 1.2 });
        hayBale(b, -b.W / 2 + 0.9, b.zStreet + 0.6);
        hayBale(b, -b.W / 2 + 0.9, b.zStreet + 0.6, 0.5, 0.2);
        trough(b, b.W / 2 - 1.4);
        b.m.anchor('loft', [0, loftY, b.zF + 0.6]);
      },
    });
  },
});

// ------------------------------------------------------------------ blacksmith

export const blacksmith = townEntry({
  id: 'town_blacksmith',
  name: 'Blacksmith (open forge)',
  type: 'blacksmith',
  defaults: opts({ width: 10, depth: 8, signText: 'SMITHY', signSub: 'WE HIT THINGS' }),
  layout: { porch: 0, street: 1.2, plinth: 0.12, storeyH: 3.5 },
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    const r0 = b.inside;
    b.col.floor = PAL.adobe;
    b.floorMat = 'dirt';
    const bayX = 1.4, bayW = b.W - 5.2;
    storefront(b, {
      roof: 'gable_x',
      pitch: 0.5,
      porch: 'none',
      door: { kind: 'door', x: -b.W / 2 + 1.5 },
      ground: 'none',
      sign: 'none',
      sideN: 1,
      backN: 1,
      lamps: false,
      frontExtra: [{ kind: 'open', x: bayX, y: b.FL, w: bayW, h: 2.85 }],
      rightOps: (b) => [{ kind: 'open', x: 0, y: b.FL, w: b.D - 2 * b.t - 1.0, h: 2.85 }],
      interior: (b) => {
        boxF(b.pb, [2.0, 0.85, 0.7], [-b.W / 2 + 2.0, b.FL + 0.425, b.zB - 0.8], PAL.woodWeathered, 'XxYZz');
        b.m.collider([-b.W / 2 + 2.0, b.FL + 0.43, b.zB - 0.8], [2.0, 0.85, 0.7], 'cover_low');
        b.m.anchor('counter', [-b.W / 2 + 2.0, b.FL, b.zB - 1.5], [0, Math.PI, 0]);
        crates(b, -b.W / 2 + 0.8, b.zF + 1.0, 2);
        b.m.anchor('interior', [bayX, b.FL, b.zc]);
      },
      extras: (b, info) => {
        const fx = r0.x1 - 1.1, fz = b.zB - 1.3;
        // forge hearth with hood and chimney
        boxF(b.pb, [1.8, 0.9, 1.4], [fx - 0.2, b.FL + 0.45, fz], PAL.brickRed, 'XxYZz', { Y: PAL.coal });
        decal(b.pb, fx - 0.7, fx + 0.3, b.FL + 0.5, b.FL + 0.8, fz - 0.703, b.o.lit ? PAL.lampGlow : PAL.copper);
        b.pb.prism(1.0, 0.9, 4, [fx - 0.2, b.FL + 2.1, fz + 0.1], PAL.brickBrown, { radiusTop: 0.42, phase: Math.PI / 4 });
        b.m.collider([fx - 0.2, b.FL + 0.45, fz], [1.8, 0.9, 1.4], 'cover_low');
        const top = info.roofTopAt(fx, fz) + 1.1;
        chimney(b, { x: fx - 0.2, z: fz + 0.1, base: b.FL + 2.5, top, kind: 'brick' });
        // anvil on a stump
        const ax = fx - 2.4, az = fz - 1.4;
        b.pb.prism(0.3, 0.5, 8, [ax, b.FL + 0.25, az], PAL.woodWarm);
        boxF(b.pb, [0.6, 0.2, 0.22], [ax, b.FL + 0.6, az], PAL.ironDark, 'XxYZz');
        b.pb.wedge([0.25, 0.14, 0.22], [ax + 0.42, b.FL + 0.63, az], PAL.ironDark, { rot: [0, Math.PI / 2, 0] });
        boxF(b.pb, [0.3, 0.18, 0.18], [ax, b.FL + 0.42, az], PAL.ironDark, 'XxZz');
        b.m.collider([ax, b.FL + 0.35, az], [0.7, 0.7, 0.5], 'cover_low');
        // quench tub and a wagon wheel leaning on the wall
        b.pb.prism(0.38, 0.6, 8, [fx - 2.0, b.FL + 0.3, fz + 0.4], PAL.woodWarm, { capColor: PAL.glassDark });
        b.m.collider([fx - 2.0, b.FL + 0.3, fz + 0.4], [0.76, 0.6, 0.76], 'cover_low');
        b.pb.prism(0.6, 0.08, 10, [b.W / 2 + 0.1, 0.62, b.zF + 0.9], PAL.woodWarm, { rot: [0, 0, Math.PI / 2 - 0.12], capColor: PAL.woodDark });
        roofSign(b, { y: b.Ht + 1.0, z: b.zF + 0.3, w: 3.6, h: 1.0, text: b.signText, sub: b.signSub });
        hitchRail(b, bayX, 2.6);
      },
    });
  },
});

export const mainTypes = [generalStore, saloon, sheriff, bank, hotel, livery, blacksmith];
