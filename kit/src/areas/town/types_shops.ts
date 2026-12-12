import { PAL } from '../../core';
import { bench, hangingSign, hitchRail, posters, barberPole, barrel } from './features';
import type { FalseFrontShape } from './features';
import { bed, counter, crates, desk, partition, shelves } from './interior';
import { boxF, decal } from './prim';
import { barberChair, coffin, mannequin, paperBundles, press, rifleSign, sandwichBoard, telegraphPole } from './props';
import { storefront, townEntry } from './presets';
import { opts } from './types_main';

// ------------------------------------------------------------------ gunsmith

export const gunsmith = townEntry({
  id: 'town_gunsmith',
  name: 'Gunsmith',
  type: 'gunsmith',
  defaults: opts({ width: 6.5, depth: 10, signText: 'GUNSMITH', signSub: 'POINT IT AT THE FLOOR' }),
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'square',
      frontLift: 0.2,
      porch: 'shed',
      ground: 'shop',
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.3, x1: r.x1 - 1.4, z: r.z1 - 2.6, color: PAL.woodRed });
        shelves(b, { x0: r.x0 + 0.3, x1: r.x1 - 0.3, z: r.z1 - 0.3, h: 2.0, goods: [PAL.gunBlue, PAL.woodWarm, PAL.ironDark, PAL.brass] });
        crates(b, r.x1 - 0.6, b.zF + 1.0, 2);
      },
      extras: (b, info) => {
        rifleSign(b, info.frontTop + 0.55, b.W * 0.9);
        posters(b, info.doorX - b.W * 0.55, b.FL + 1.7, 1);
      },
    });
  },
});

// ------------------------------------------------------------------ doctor

export const doctor = townEntry({
  id: 'town_doctor',
  name: "Doctor's office",
  type: 'doctor',
  defaults: opts({ width: 7.5, depth: 9, style: 'clapboard', paint: 'white', signText: 'DOCTOR', signSub: 'FORMERLY A VETERINARIAN' }),
  variants: [{ id: 'sage', name: 'Sage paint', options: { paint: 'sage' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_x',
      pitch: 0.65,
      porch: 'shed',
      railing: true,
      ground: 'window',
      groundN: 2,
      shutters: true,
      sideN: 2,
      backN: 1,
      sign: 'porch_top',
      chimney: 'brick',
      interior: (b) => {
        const r = b.inside;
        partition(b, { z: b.zc + 0.6, doorX: r.x1 - 1.0 });
        desk(b, -1.0, b.zF + 1.8);
        b.m.anchor('counter', [-1.0, b.FL, b.zF + 2.45], [0, Math.PI, 0]);
        shelves(b, { x0: r.x0 + 0.3, x1: r.x0 + 2.0, z: b.zc + 0.3, h: 1.8, goods: [PAL.glass, PAL.paintGreen, PAL.glassDark, PAL.chalk] });
        bed(b, r.x0 + 0.7, r.z1 - 1.2, undefined, PAL.paintWhite);
        b.m.anchor('interior', [0, b.FL, (b.zF + b.zc) / 2]);
      },
      extras: (b, info) => {
        hangingSign(b, { x: info.doorX - 1.3, y: b.FL + 2.25, text: 'OPEN', w: 0.8, h: 0.4, out: 0.9 });
        bench(b, info.doorX + 1.7, 1.4);
      },
    });
  },
});

// ------------------------------------------------------------------ undertaker

export const undertaker = townEntry({
  id: 'town_undertaker',
  name: 'Undertaker',
  type: 'undertaker',
  defaults: opts({ width: 6.5, depth: 11, style: 'clapboard', paint: 'plum', signText: 'UNDERTAKER', signSub: 'BUSINESS IS STEADY' }),
  variants: [{ id: 'navy', name: 'Navy paint', options: { paint: 'navy' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'arched',
      frontLift: 0.3,
      porch: 'shed',
      ground: 'shop',
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.3, x1: r.x0 + 2.6, z: b.zF + 3.2, color: PAL.woodDark });
        // a coffin on trestles, and stock leaning on the back wall
        for (const sx of [-0.7, 0.7]) boxF(b.pb, [0.1, 0.7, 0.6], [r.x1 - 1.4 + sx, b.FL + 0.35, b.zc + 1.0], PAL.woodWarm, 'XxZz');
        boxF(b.pb, [0.6, 0.45, 2.0], [r.x1 - 1.4, b.FL + 0.92, b.zc + 1.0], PAL.woodDark, 'XxYZz');
        b.m.collider([r.x1 - 1.4, b.FL + 0.57, b.zc + 1.0], [0.7, 1.15, 2.0], 'cover_low', undefined, 'wood');
        for (const x of [-1.2, -0.4, 0.4]) coffin(b, x, r.z1 - 0.35, b.FL, -0.1, PAL.woodWarm);
      },
      extras: (b, info) => {
        const side = info.doorX > 0 ? -1 : 1;
        coffin(b, info.doorX + side * 1.35, b.zF - 0.3);
        coffin(b, info.doorX + side * 2.05, b.zF - 0.3, b.FL, 0.12, PAL.woodRed);
      },
    });
  },
});

// ------------------------------------------------------------------ barber

export const barber = townEntry({
  id: 'town_barber',
  name: 'Barber',
  type: 'barber',
  defaults: opts({ width: 5.5, depth: 8, style: 'clapboard', paint: 'teal', signText: 'BARBER', signSub: 'SHAVES, TEETH & REGRETS' }),
  variants: [{ id: 'pink', name: 'Pink paint', options: { paint: 'pink' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'stepped',
      porch: 'shed',
      ground: 'shop',
      sideN: 1,
      backN: 1,
      lamps: false,
      interior: (b) => {
        const r = b.inside;
        barberChair(b, r.x0 + 1.0, b.zc - 0.3);
        barberChair(b, r.x0 + 1.0, b.zc + 1.5);
        // mirror and cabinet on the left wall
        boxF(b.pb, [0.04, 0.9, 3.2], [r.x0 + 0.02, b.FL + 1.55, b.zc + 0.6], PAL.glass, 'X');
        boxF(b.pb, [0.05, 0.1, 3.4], [r.x0 + 0.025, b.FL + 2.05, b.zc + 0.6], PAL.woodDark, 'XY');
        counter(b, { x0: r.x1 - 1.8, x1: r.x1 - 0.2, z: r.z1 - 1.2 });
        b.m.anchor('interior', [0, b.FL, b.zc]);
      },
      extras: (b, info) => {
        const px = info.doorX + (info.doorX > 0 ? -1 : 1) * (info.doorW / 2 + 0.45);
        barberPole(b, px, b.FL + 1.9);
        bench(b, -b.W / 2 + 1.2, 1.2);
      },
    });
  },
});

// ------------------------------------------------------------------ tailor

export const tailor = townEntry({
  id: 'town_tailor',
  name: 'Tailor',
  type: 'tailor',
  defaults: opts({ width: 6.5, depth: 9, signText: 'TAILOR', signSub: 'FITS GUARANTEED-ISH' }),
  variants: [{ id: 'clapboard', name: 'Clapboard', options: { style: 'clapboard', paint: 'sage' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'pediment',
      porch: 'none',
      ground: 'shop',
      awnings: true,
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.4, x1: r.x0 + 3.0, z: b.zc + 0.8, color: PAL.woodHoney });
        shelves(b, { x0: r.x0 + 0.3, x1: r.x1 - 0.3, z: r.z1 - 0.3, h: 2.0, goods: [PAL.velvet, PAL.paintNavy, PAL.cloth, PAL.paintMustard, PAL.paintPlum] });
        mannequin(b, r.x1 - 0.8, b.zF + 1.2, PAL.paintPlum);
      },
      extras: (b, info) => {
        const side = info.doorX > 0 ? -1 : 1;
        mannequin(b, info.doorX + side * 1.25, b.zF - 0.5, PAL.velvet);
        mannequin(b, info.doorX + side * 2.05, b.zF - 0.5, PAL.paintNavy);
      },
    });
  },
});

// ------------------------------------------------------------------ newspaper

export const newspaper = townEntry({
  id: 'town_newspaper',
  name: 'Newspaper office',
  type: 'newspaper',
  defaults: opts({ width: 8, depth: 11, signText: 'THE DAILY ADEQUATE', signSub: 'PRINTED WEEKLY' }),
  variants: [{ id: 'stone', name: 'Hill stone', options: { style: 'hill_stone' } }],
  build(b) {
    const shape = b.rng.pick<FalseFrontShape>(['square', 'stepped']);
    storefront(b, {
      roof: 'gable_z',
      falseFront: shape,
      ground: 'shop',
      porch: b.rng.chance(0.5) ? 'none' : 'shed',
      awnings: true,
      sideN: 2,
      backN: 1,
      chimney: 'pipe',
      interior: (b) => {
        const r = b.inside;
        press(b, 0.8, r.z1 - 1.6);
        counter(b, { x0: r.x0 + 0.3, x1: r.x0 + 3.2, z: b.zF + 2.6 });
        desk(b, r.x1 - 1.2, b.zF + 2.0, 1.2);
        paperBundles(b, r.x0 + 0.6, r.z1 - 0.6);
        b.m.anchor('interior', [0.5, b.FL, b.zc - 0.5]);
      },
      extras: (b, info) => {
        sandwichBoard(b, info.doorX + (info.doorX > 0 ? -1.6 : 1.6), b.zPorch + 0.5, 'EXTRA!', 'NOTHING HAPPENED');
        paperBundles(b, info.doorX + (info.doorX > 0 ? 1.0 : -1.2), b.zF - 0.35);
      },
    });
  },
});

// ------------------------------------------------------------------ post and telegraph

export const postOffice = townEntry({
  id: 'town_post_telegraph',
  name: 'Post and telegraph office',
  type: 'post_telegraph',
  defaults: opts({ width: 7, depth: 9, style: 'clapboard', paint: 'cream', signText: 'POST & TELEGRAPH', signSub: 'MAIL ARRIVES EVENTUALLY' }),
  variants: [{ id: 'timber', name: 'Frontier timber', options: { style: 'frontier_timber' } }],
  build(b) {
    storefront(b, {
      roof: 'gable_z',
      falseFront: 'square',
      porch: 'shed',
      ground: 'window',
      groundN: 2,
      sideN: 2,
      backN: 1,
      interior: (b) => {
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.3, x1: r.x1 - 1.4, z: b.zc + 0.6 });
        // pigeonholes: a grid of dark cubbies on the back wall
        const z = r.z1 - 0.2;
        boxF(b.pb, [3.0, 1.6, 0.4], [-0.5, b.FL + 1.5, z], PAL.woodWarm, 'XxYz');
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
          const x = -1.85 + i * 0.54, y = b.FL + 0.9 + j * 0.38;
          decal(b.pb, x, x + 0.4, y, y + 0.28, z - 0.205, j === 1 && i === 2 ? PAL.chalk : PAL.woodDark);
        }
        desk(b, r.x1 - 1.0, b.zc + 2.0, 1.0);
      },
      extras: (b, info) => {
        telegraphPole(b, b.W / 2 - 0.4, b.zStreet + 0.3);
        // mail slot beside the door
        decal(b.pb, info.doorX - info.doorW / 2 - 0.75, info.doorX - info.doorW / 2 - 0.35, b.FL + 1.05, b.FL + 1.15, b.zF - 0.01, PAL.brass);
        barrel(b, -b.W / 2 + 0.6, b.zF - 0.5, b.FL, PAL.paintBlue);
        hitchRail(b, -b.W / 4, 1.8);
      },
    });
  },
});

export const shopTypes = [gunsmith, doctor, undertaker, barber, tailor, newspaper, postOffice];
