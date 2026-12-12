import { PAL, shade } from '../../core';
import type { TownBuilding } from './building';
import { bench, barrel } from './features';
import { bed, counter, partition, stairs, table } from './interior';
import { boxF, decal } from './prim';
import { spire } from './roofs';
import { storefront, townEntry } from './presets';
import { opts } from './types_main';

/** Kitchen dresser: houses use it as their 'counter' (where the householder stands). */
function kitchen(b: TownBuilding, x0: number, x1: number, z: number): void {
  counter(b, { x0, x1, z, color: PAL.woodHoney, top: PAL.woodPale });
}

// ------------------------------------------------------------------ small house A: log cabin

export const houseCabin = townEntry({
  id: 'town_house_cabin',
  name: 'House, small: log cabin',
  type: 'house_cabin',
  defaults: opts({ width: 5.5, depth: 6, style: 'log', paint: 'natural', signText: 'KEEP OUT (PLEASE)', signSub: '' }),
  layout: { porch: 1.8, street: 0.6 },
  variants: [{ id: 'timber', name: 'Frontier timber', options: { style: 'frontier_timber' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_x',
      pitch: 0.75,
      porch: 'shed',
      door: { x: -1.1 },
      ground: 'none',
      frontExtra: [b.window(1.2, 0, { shutters: true })],
      shutters: true,
      sideN: 1,
      backN: 1,
      sign: 'plaque',
      chimney: 'stone',
      chimneySide: 1,
      lamps: false,
      interior: (b) => {
        const r = b.inside;
        kitchen(b, r.x1 - 1.8, r.x1 - 0.2, r.z1 - 0.9);
        table(b, -0.6, b.zc + 0.4);
        bed(b, r.x0 + 0.6, r.z1 - 1.1, undefined, PAL.paintRed);
      },
      extras: (b) => {
        barrel(b, b.W / 2 - 0.55, b.zF - 0.45, b.FL, PAL.woodHoney);
        // woodpile against the side
        for (let i = 0; i < 3; i++) b.pb.box([0.5, 0.18, 1.4], [b.W / 2 + 0.2, 0.09 + i * 0.18, b.zc + 0.4], i % 2 ? PAL.woodWarm : PAL.woodHoney);
      },
    });
  },
});

// ------------------------------------------------------------------ small house B: shotgun house

export const houseShotgun = townEntry({
  id: 'town_house_shotgun',
  name: 'House, small: narrow shotgun house',
  type: 'house_shotgun',
  defaults: opts({ width: 4.6, depth: 11, style: 'clapboard', signText: 'MIND THE STEP', signSub: '' }),
  layout: { porch: 2.0, street: 0.6, plinth: 0.5 },
  variants: [{ id: 'yellow', name: 'Mustard paint', options: { paint: 'mustard' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      pitch: 0.8,
      porch: 'shed',
      railing: true,
      door: { x: 1.1 },
      ground: 'none',
      frontExtra: [b.window(-0.9, 0, { shutters: true, w: 0.8 })],
      shutters: true,
      sideN: 2,
      backN: 1,
      sign: 'plaque',
      chimney: 'brick',
      lamps: false,
      leftOps: (b) => b.windowRow('left', 0, 2, {}, [], 1.0),
      rightOps: (b) => b.windowRow('right', 0, 2, {}, [], 1.0),
      interior: (b) => {
        const r = b.inside;
        partition(b, { z: b.zF + 4.0, doorX: 1.1, doorW: 0.9 });
        partition(b, { z: b.zF + 7.5, doorX: 1.1, doorW: 0.9 });
        table(b, -0.4, b.zF + 2.0);
        bed(b, r.x0 + 0.7, b.zF + 5.8, undefined, PAL.paintTeal);
        kitchen(b, r.x0 + 0.2, r.x0 + 2.0, r.z1 - 0.8);
        b.m.anchor('interior', [0, b.FL, b.zF + 2.2]);
      },
      extras: (b) => {
        // window boxes of flowers, because somebody cares
        {
          const x = -0.9;
          boxF(b.pb, [1.0, 0.2, 0.22], [x, b.FL + 0.75, b.zF - 0.12], PAL.woodWarm, 'XxYZz');
          for (let i = 0; i < 4; i++) boxF(b.pb, [0.16, 0.14, 0.14], [x - 0.36 + i * 0.24, b.FL + 0.9, b.zF - 0.12], i % 2 ? PAL.paintPink : PAL.paintMustard, 'XxYz');
        }
      },
    });
  },
});

// ------------------------------------------------------------------ family house

export const houseFamily = townEntry({
  id: 'town_house_family',
  name: 'House, family: two-storey with porch',
  type: 'house_family',
  defaults: opts({ width: 9, depth: 8, storeys: 2, style: 'clapboard', signText: 'HOME SWEET ENOUGH', signSub: '' }),
  layout: { porch: 2.4, street: 0.6, plinth: 0.45 },
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_x',
      pitch: 0.7,
      porch: 'shed',
      railing: true,
      ground: 'window',
      groundN: 2,
      upperN: 3,
      shutters: true,
      sideN: 2,
      backN: 2,
      sign: 'plaque',
      chimney: 'brick',
      lamps: true,
      interior: (b) => {
        const r = b.inside;
        const sw = stairs(b, { x: r.x0 + 0.6, z0: r.z1 - 4.6 });
        table(b, 1.8, b.zc - 0.4, PAL.paintWhite);
        kitchen(b, r.x1 - 2.4, r.x1 - 0.2, r.z1 - 0.8);
        bed(b, 1.0, r.z1 - 1.2, b.y(1), PAL.paintRed);
        bed(b, 2.6, r.z1 - 1.2, b.y(1), PAL.paintBlue);
        return { stairwell: sw };
      },
      extras: (b) => {
        bench(b, -b.W / 2 + 1.3, 1.4);
      },
    });
  },
});

// ------------------------------------------------------------------ fine house

export const houseFine = townEntry({
  id: 'town_house_fine',
  name: 'House, fine: hip roof and corner tower',
  type: 'house_fine',
  defaults: opts({ width: 11, depth: 10, storeys: 2, style: 'clapboard', paint: 'plum', signText: 'NOT FOR SALE', signSub: '' }),
  layout: { porch: 2.6, street: 0.8, plinth: 0.6 },
  variants: [
    { id: 'blue', name: 'Blue paint', options: { paint: 'blue' } },
    { id: 'pink', name: 'Pink paint', options: { paint: 'pink' } },
  ],
  build(b) {
    storefront(b, {
      roof: 'hip',
      pitch: 0.6,
      porch: 'balcony',
      balconyRoof: false,
      railing: true,
      door: { kind: 'double_door', w: 1.5, x: -1.6 },
      ground: 'window',
      groundN: 3,
      upper: 'french',
      upperN: 3,
      shutters: true,
      sideN: 2,
      backN: 2,
      sign: 'plaque',
      chimney: 'brick',
      interior: (b) => {
        const r = b.inside;
        const sw = stairs(b, { x: r.x0 + 0.6, z0: r.z1 - 4.6 });
        table(b, 1.5, b.zc - 0.6, PAL.velvet);
        kitchen(b, r.x1 - 2.6, r.x1 - 0.2, r.z1 - 0.8);
        // a piano nobody plays
        boxF(b.pb, [1.6, 1.3, 0.6], [2.0, b.FL + 0.65, b.zF + 0.6], PAL.ink, 'XxYZz');
        b.m.collider([2.0, b.FL + 0.65, b.zF + 0.6], [1.6, 1.3, 0.6], 'cover_high', undefined, 'wood');
        bed(b, 2.2, r.z1 - 1.2, b.y(1), PAL.velvet);
        return { stairwell: sw };
      },
      extras: (b) => {
        // corner turret rising through the hip roof, front right
        const w = 2.6;
        const x = b.W / 2 - w / 2 - 0.1, z = b.zF + w / 2 + 0.1;
        const y0 = b.Ht - 0.2, h = 3.0;
        boxF(b.pb, [w, h, w], [x, y0 + h / 2, z], b.col.front, 'XxZz');
        for (let y = y0 + 0.3; y < y0 + h - 0.2; y += 0.34) {
          decal(b.pb, x - w / 2 + 0.02, x + w / 2 - 0.02, y, y + 0.03, z - w / 2 - 0.004, b.col.line);
        }
        decal(b.pb, x - 0.4, x + 0.4, y0 + 1.1, y0 + 2.2, z - w / 2 - 0.006, b.col.glass);
        decal(b.pb, x - 0.03, x + 0.03, y0 + 1.1, y0 + 2.2, z - w / 2 - 0.008, b.col.trim);
        boxF(b.pb, [w + 0.3, 0.2, w + 0.3], [x, y0 + h + 0.1, z], b.col.trim, 'XxYyZz', { y: shade(b.col.trim, -0.3) });
        spire(b, x, z, y0 + h + 0.2, w + 0.3, 3.0, b.col.roof);
        boxF(b.pb, [0.06, 0.7, 0.06], [x, y0 + h + 3.4, z], PAL.ironDark, 'XxZz');
        b.m.collider([x, y0 + h / 2, z], [w, h, w], 'wall');
      },
    });
  },
});

export const homeTypes = [houseCabin, houseShotgun, houseFamily, houseFine];
