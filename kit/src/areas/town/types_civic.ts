import { PAL, shade } from '../../core';
import type { TownBuilding } from './building';
import { brickFront } from './colors';
import { bell, chimney, clock, hitchRail, signBoard, trough } from './features';
import { bars, counter, crates, desk, partition, pew, stairs, table, ceilingLamp } from './interior';
import { boxF, decal } from './prim';
import { noticeBoard, sandwichBoard, tub, waterTank } from './props';
import { spire } from './roofs';
import { storefront, townEntry } from './presets';
import { opts } from './types_main';

/** A square tower standing on the roof: body, belfry with a bell part, and a pyramid spire. */
function tower(b: TownBuilding, o: { x: number; z: number; w: number; y0: number; bodyH: number; belfryH: number; spireH: number; withBell: boolean; color: number }): number {
  const { pb, m, col } = b;
  const { x, z, w } = o;
  const yb = o.y0 + o.bodyH;
  boxF(pb, [w, o.bodyH, w], [x, o.y0 + o.bodyH / 2, z], o.color, 'XxyZz', { y: col.inner });
  for (let y = o.y0 + 0.3; y < yb - 0.1; y += 0.34) {
    decal(pb, x - w / 2 + 0.02, x + w / 2 - 0.02, y, y + 0.03, z - w / 2 - 0.004, shade(o.color, -0.16));
  }
  boxF(pb, [w + 0.2, 0.18, w + 0.2], [x, yb + 0.09, z], col.trim, 'XxYyZz');
  boxF(pb, [w + 0.1, 0.16, w + 0.1], [x, o.y0 + 0.08, z], col.trim, 'XxYZz');
  const by = yb + 0.18;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    boxF(pb, [0.22, o.belfryH, 0.22], [x + sx * (w / 2 - 0.11), by + o.belfryH / 2, z + sz * (w / 2 - 0.11)], col.trim, 'XxZz');
  }
  // low rails between the belfry posts
  for (const sz of [-1, 1]) boxF(pb, [w, 0.1, 0.08], [x, by + 0.5, z + sz * (w / 2 - 0.11)], col.trim, 'YyZz');
  for (const sx of [-1, 1]) boxF(pb, [0.08, 0.1, w], [x + sx * (w / 2 - 0.11), by + 0.5, z], col.trim, 'XxYy');
  const ty = by + o.belfryH;
  boxF(pb, [w + 0.3, 0.2, w + 0.3], [x, ty + 0.1, z], col.trim, 'XxYyZz', { y: shade(col.trim, -0.3) });
  if (o.withBell) bell(b, x, ty - 0.05, z, Math.min(0.38, w * 0.18));
  spire(b, x, z, ty + 0.2, w + 0.1, o.spireH, col.roof);
  m.collider([x, (o.y0 + ty) / 2, z], [w, ty - o.y0, w], 'wall');
  return ty + 0.2 + o.spireH;
}

// ------------------------------------------------------------------ church

export const church = townEntry({
  id: 'town_church',
  name: 'Church',
  type: 'church',
  defaults: opts({ width: 9, depth: 16, style: 'clapboard', paint: 'white', signText: 'FIRST CHURCH OF ADEQUATE', signSub: 'ALL REASONABLY WELCOME' }),
  layout: { porch: 0, street: 1.4, storeyH: 4.4 },
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    const pitch = 0.95;
    storefront(b, {
      roof: 'gable_z',
      pitch,
      porch: 'none',
      door: { kind: 'double_door', w: 1.6, transom: true },
      ground: 'none',
      sideKind: 'arched',
      sideN: 3,
      backN: 1,
      sign: 'wall',
      lamps: false,
      interior: (b) => {
        const r = b.inside;
        for (let i = 0; i < 5; i++) {
          const z = b.zF + 2.6 + i * 1.6;
          pew(b, (r.x0 - 0.6) / 2, z, -r.x0 - 1.6);
          pew(b, (r.x1 + 0.6) / 2, z, r.x1 - 1.6);
        }
        counter(b, { x0: -0.8, x1: 0.8, z: r.z1 - 2.2, color: PAL.woodDark, top: PAL.velvet });
        b.m.anchor('interior', [0, b.FL, b.zc]);
        if (b.o.lit) ceilingLamp(b, 0, b.zc + 3, b.FL + 3.4);
      },
      extras: (b) => {
        const rise = (b.W / 2) * pitch;
        const w = 3.0;
        tower(b, { x: 0, z: b.zF + w / 2 - 0.15, w, y0: b.Ht - 0.1, bodyH: rise + 1.4, belfryH: 2.0, spireH: 5.0, withBell: true, color: b.col.front });
        b.m.anchor('steeple', [0, b.Ht + rise + 1.6, b.zF + 1.3]);
      },
    });
  },
});

// ------------------------------------------------------------------ schoolhouse

export const schoolhouse = townEntry({
  id: 'town_schoolhouse',
  name: 'Schoolhouse',
  type: 'schoolhouse',
  defaults: opts({ width: 7, depth: 11, style: 'clapboard', paint: 'red', signText: 'SCHOOL', signSub: 'SPELING OPTIONAL' }),
  layout: { porch: 1.8 },
  variants: [{ id: 'log', name: 'Log', options: { style: 'log' } }],
  build(b) {
    const pitch = 0.75;
    storefront(b, {
      roof: 'gable_z',
      pitch,
      porch: 'shed',
      ground: 'none',
      sideN: 3,
      sideKind: 'window',
      backN: 0,
      sign: 'none',
      chimney: 'pipe',
      leftOps: (b) => b.windowRow('left', 0, 3, { h: 1.75 }, [], 1.2),
      rightOps: (b) => b.windowRow('right', 0, 3, { h: 1.75 }, [], 1.2),
      interior: (b) => {
        const r = b.inside;
        for (let i = 0; i < 3; i++) for (const x of [-1.5, 1.5]) desk(b, x, b.zF + 2.0 + i * 1.9, 1.2);
        desk(b, 0, r.z1 - 1.6, 1.6);
        b.m.anchor('counter', [0, b.FL, r.z1 - 1.0], [0, Math.PI, 0]);
        // chalkboard on the back wall
        decal(b.pb, -1.6, 1.6, b.FL + 1.0, b.FL + 2.2, r.z1 - 0.01, PAL.ink);
        b.m.anchor('interior', [0, b.FL, b.zc]);
      },
      extras: (b) => {
        const rise = (b.W / 2) * pitch;
        signBoard(b, { text: b.signText, sub: b.signSub, y: b.Ht + rise * 0.38, z: b.zF - 0.01, w: Math.min(3.4, b.W * 0.5), h: 0.8 });
        // little belfry astride the ridge, over the front gable
        const bz = b.zF + 1.2, w = 1.4;
        const by = b.Ht + rise - 0.5;
        boxF(b.pb, [w, 0.9, w], [0, by + 0.45, bz], b.col.front, 'XxYZz');
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxF(b.pb, [0.12, 1.1, 0.12], [sx * (w / 2 - 0.06), by + 1.45, bz + sz * (w / 2 - 0.06)], b.col.trim, 'XxZz');
        boxF(b.pb, [w + 0.2, 0.12, w + 0.2], [0, by + 2.06, bz], b.col.trim, 'XxYyZz');
        bell(b, 0, by + 1.95, bz, 0.24);
        spire(b, 0, bz, by + 2.12, w + 0.15, 1.2, b.col.roof);
      },
    });
  },
});

// ------------------------------------------------------------------ town hall / courthouse

export const townHall = townEntry({
  id: 'town_town_hall',
  name: 'Town hall and courthouse',
  type: 'town_hall',
  defaults: opts({ width: 14, depth: 13, storeys: 2, style: 'hill_stone', paint: 'white', signText: 'TOWN HALL', signSub: "IT'LL DO." }),
  layout: { porch: 1.8, plinth: 0.6 },
  variants: [{ id: 'clapboard', name: 'Clapboard', options: { style: 'clapboard', paint: 'cream' } }],
  build(b) {
    if (b.o.style === 'hill_stone') brickFront(b.col, 'all', PAL.brickRed);
    storefront(b, {
      roof: 'hip',
      pitch: 0.5,
      porch: 'none',
      door: { kind: 'double_door', w: 1.8, transom: true },
      ground: 'window',
      groundN: 4,
      upper: 'window',
      upperN: 5,
      sideN: 2,
      backN: 1,
      sign: 'wall',
      chimney: 'brick',
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x1 - 4.4, x1: r.x1 - 0.6, z: r.z1 - 2.6, color: PAL.woodDark });
        for (let i = 0; i < 3; i++) pew(b, -1.5, b.zF + 2.4 + i * 1.4, 4.0);
        const sw = stairs(b, { x: r.x0 + 0.7, z0: r.z1 - 4.6 });
        b.m.anchor('interior', [0, b.FL, b.zc - 1.0]);
        return { stairwell: sw };
      },
      extras: (b, info) => {
        // wide steps up to the high plinth
        boxF(b.pb, [3.2, b.FL * 0.5, 0.4], [info.doorX, b.FL * 0.25, b.zPorch - 0.5], PAL.stoneLight, 'XxYz');
        b.m.collider([info.doorX, b.FL * 0.25, b.zPorch - 0.5], [3.2, b.FL * 0.5, 0.4], 'stairs', undefined, 'stone');
        // clock cupola on the ridge
        const ridge = info.roofTopAt(0, b.zc);
        const w = 2.2;
        const y0 = ridge - 1.2;
        boxF(b.pb, [w, 2.6, w], [0, y0 + 1.3, b.zc - 1.5], PAL.paintWhite, 'XxZz');
        boxF(b.pb, [w + 0.3, 0.2, w + 0.3], [0, y0 + 2.7, b.zc - 1.5], b.col.trim, 'XxYyZz');
        clock(b, 0, y0 + 1.75, b.zc - 1.5 - w / 2, 0.75);
        spire(b, 0, b.zc - 1.5, y0 + 2.8, w + 0.2, 1.8, PAL.copper);
        boxF(b.pb, [0.06, 0.9, 0.06], [0, y0 + 5.0, b.zc - 1.5], PAL.ironDark, 'XxZz');
        b.m.collider([0, y0 + 1.4, b.zc - 1.5], [w, 2.8, w], 'wall');
        hitchRail(b, -b.W / 3);
        trough(b, b.W / 3);
      },
    });
  },
});

// ------------------------------------------------------------------ assay office

export const assay = townEntry({
  id: 'town_assay_office',
  name: 'Assay office',
  type: 'assay_office',
  defaults: opts({ width: 6, depth: 8, style: 'hill_stone', paint: 'teal', signText: 'ASSAY OFFICE', signSub: "IT'S PROBABLY ROCKS" }),
  layout: { porch: 1.4 },
  variants: [{ id: 'timber', name: 'Frontier timber', options: { style: 'frontier_timber' } }],
  build(b) {
    storefront(b, {
      roof: 'flat',
      falseFront: 'square',
      porch: 'none',
      door: { kind: 'heavy_door', w: 1.1, x: -1.4 },
      ground: 'barred',
      groundN: 1,
      sideKind: 'barred',
      sideN: 1,
      backN: 0,
      interior: (b) => {
        const r = b.inside;
        const cz = b.zc + 0.4;
        counter(b, { x0: r.x0, x1: r.x1 - 1.3, z: cz, color: PAL.woodDark });
        bars(b, { x0: r.x0, x1: r.x1 - 1.3, z: cz - 0.1, y0: b.FL + 1.07, h: 1.0 });
        // scales on the counter and a safe in the corner
        boxF(b.pb, [0.5, 0.05, 0.25], [-0.6, b.FL + 1.1, cz], PAL.brass, 'XxYZz');
        boxF(b.pb, [0.05, 0.4, 0.05], [-0.6, b.FL + 1.3, cz], PAL.brass, 'XxZz');
        boxF(b.pb, [0.9, 1.1, 0.8], [r.x1 - 0.6, b.FL + 0.55, r.z1 - 0.5], PAL.ironDark, 'XxYZz');
        b.m.collider([r.x1 - 0.6, b.FL + 0.55, r.z1 - 0.5], [0.9, 1.1, 0.8], 'cover_low', undefined, 'metal');
        crates(b, r.x0 + 0.6, r.z1 - 0.6, 2);
      },
      extras: (b) => {
        for (const x of [b.W / 2 - 0.8, b.W / 2 - 1.5]) {
          boxF(b.pb, [0.5, 0.35, 0.4], [x, b.FL + 0.18, b.zF - 0.35], PAL.stoneGrey, 'XxYZz');
          boxF(b.pb, [0.25, 0.18, 0.2], [x, b.FL + 0.44, b.zF - 0.35], PAL.gold, 'XxYZz');
        }
      },
    });
  },
});

// ------------------------------------------------------------------ bathhouse

export const bathhouse = townEntry({
  id: 'town_bathhouse',
  name: 'Bathhouse',
  type: 'bathhouse',
  defaults: opts({ width: 8, depth: 10, signText: 'HOT BATHS 25C', signSub: 'WATER CHANGED TUESDAYS' }),
  variants: [{ id: 'clapboard', name: 'Clapboard', options: { style: 'clapboard', paint: 'blue' } }],
  build(b) {
    storefront(b, {
      roof: 'flat',
      falseFront: 'stepped',
      porch: 'shed',
      ground: 'window',
      groundN: 2,
      shutters: true,
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        partition(b, { z: b.zF + 3.2, doorX: 0 });
        counter(b, { x0: r.x0 + 0.3, x1: r.x0 + 2.4, z: b.zF + 1.6 });
        for (const x of [-2.2, 0, 2.2]) tub(b, x, r.z1 - 1.6);
        b.m.anchor('interior', [0, b.FL, b.zF + 4.6]);
      },
      extras: (b) => {
        waterTank(b, -b.W / 2 + 1.6, b.zB - 1.8, b.Ht + 1.3, 1.0, b.Ht + 0.2);
        chimney(b, { x: b.W / 2 - 1.2, z: b.zB - 1.4, base: b.Ht, top: b.Ht + 2.2, kind: 'pipe' });
        boxF(b.pb, [0.08, 0.08, 1.0], [-b.W / 2 + 1.6, b.Ht + 1.4, b.zB - 0.8], PAL.iron, 'XxYy');
      },
    });
  },
});

// ------------------------------------------------------------------ land office

export const landOffice = townEntry({
  id: 'town_land_office',
  name: 'Land office',
  type: 'land_office',
  defaults: opts({ width: 6, depth: 8, signText: 'LAND OFFICE', signSub: 'ALL OF IT IS FOR SALE' }),
  variants: [{ id: 'clapboard', name: 'Clapboard', options: { style: 'clapboard', paint: 'sage' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'pediment',
      porch: 'shed',
      ground: 'shop',
      shopW: 1.6,
      sideN: 1,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.3, x1: r.x1 - 1.3, z: b.zc + 0.6 });
        // a big survey map on the back wall, mostly blank
        decal(b.pb, -1.6, 1.6, b.FL + 0.9, b.FL + 2.4, r.z1 - 0.01, PAL.chalk);
        for (const [x, y, w] of [
          [-1.0, 1.3, 0.8],
          [0.3, 1.8, 0.6],
          [0.6, 1.1, 0.5],
        ] as const)
          decal(b.pb, x, x + w, b.FL + y, b.FL + y + 0.35, r.z1 - 0.015, PAL.paintSage);
        desk(b, r.x1 - 1.1, r.z1 - 1.4, 1.1);
      },
      extras: (b, info) => {
        noticeBoard(b, info.doorX > 0 ? -b.W / 2 + 1.0 : b.W / 2 - 1.0, b.zStreet + 0.35, 'LOTS FOR SALE', 'SOME DRY');
      },
    });
  },
});

// ------------------------------------------------------------------ chop house

export const chopHouse = townEntry({
  id: 'town_chop_house',
  name: 'Chop house',
  type: 'chop_house',
  defaults: opts({ width: 8, depth: 12, signText: 'CHOP HOUSE', signSub: 'MEAT OF SOME KIND' }),
  variants: [{ id: 'log', name: 'Log', options: { style: 'log' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'stepped',
      porch: 'shed',
      ground: 'shop',
      shopW: 2.0,
      sideN: 2,
      backN: 1,
      chimney: 'brick',
      chimneySide: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.3, x1: r.x1 - 1.6, z: r.z1 - 2.4, color: PAL.woodWarm });
        table(b, -1.8, b.zF + 2.0, PAL.paintRed);
        table(b, 1.8, b.zF + 2.0, PAL.paintRed);
        table(b, 0, b.zF + 4.4, PAL.paintRed);
        // range and stovepipe in the kitchen
        boxF(b.pb, [1.4, 0.9, 0.8], [r.x1 - 0.8, b.FL + 0.45, r.z1 - 0.5], PAL.ironDark, 'XxYZz');
        b.m.collider([r.x1 - 0.8, b.FL + 0.45, r.z1 - 0.5], [1.4, 0.9, 0.8], 'cover_low', undefined, 'metal');
        b.m.anchor('interior', [0, b.FL, b.zF + 3.2]);
      },
      extras: (b, info) => {
        sandwichBoard(b, info.doorX + (info.doorX > 0 ? -1.7 : 1.7), b.zPorch + 0.5, 'TODAY: MEAT', 'YESTERDAY: ALSO MEAT');
        hitchRail(b, -b.W / 4, 2.0);
      },
    });
  },
});

// ------------------------------------------------------------------ boarding house

export const boardingHouse = townEntry({
  id: 'town_boarding_house',
  name: 'Boarding house',
  type: 'boarding_house',
  defaults: opts({ width: 9, depth: 10, storeys: 2, style: 'clapboard', signText: 'ROOMS', signSub: 'NO SINGING AFTER 9' }),
  variants: [{ id: 'timber', name: 'Frontier timber', options: { style: 'frontier_timber' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_x',
      pitch: 0.6,
      porch: 'shed',
      railing: true,
      ground: 'window',
      groundN: 2,
      upperN: 3,
      shutters: true,
      sideN: 2,
      backN: 1,
      sign: 'porch_top',
      chimney: 'brick',
      interior: (b) => {
        const r = b.inside;
        const sw = stairs(b, { x: r.x0 + 0.6, z0: r.z1 - 4.6 });
        table(b, 1.5, b.zF + 2.2);
        counter(b, { x0: r.x1 - 2.6, x1: r.x1 - 0.3, z: r.z1 - 1.4, color: PAL.woodHoney });
        for (const x of [0.4, 2.6]) {
          boxF(b.pb, [1.0, 0.45, 2.0], [x, b.y(1) + 0.225, r.z1 - 1.2], PAL.woodWarm, 'XxYZz');
          boxF(b.pb, [0.96, 0.12, 1.5], [x, b.y(1) + 0.5, r.z1 - 1.0], PAL.paintBlue, 'XxYZz');
        }
        return { stairwell: sw };
      },
      extras: () => undefined,
    });
  },
});

export const civicTypes = [church, schoolhouse, townHall, assay, bathhouse, landOffice, chopHouse, boardingHouse];
