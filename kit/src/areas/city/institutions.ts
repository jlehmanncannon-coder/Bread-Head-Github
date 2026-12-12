import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import type { BlockInfo } from './block';
import { blockMeta, meta } from './common';
import { Ctx } from './ctx';
import { clockTower, dome, portico, roofSign, statueOnPedestal } from './features';
import { ALL, FACE, NO_BACK, board, column, flagpole, lathe, rect, slab, slabMM, wallLamp } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/institution';

interface LitOpt {
  lit: boolean;
}

// ----------------------------------------------------------------------------- newspaper tower

export const newspaperTower: KitEntry<LitOpt> = {
  id: 'city_newspaper_tower',
  name: 'Newspaper tower',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_newspaper_tower', seed);
    const info = addBlock(ctx, {
      width: 14, depth: 16, storeys: 6, bays: 4, material: 'brick_yellow', groundFloor: 'office', signText: 'CLASSIFIEDS',
      fireEscape: 'back', waterTank: false, chimneys: 0, partyWalls: false, lit: options.lit ?? false,
      friezeText: 'NEWS, MOSTLY',
    });
    const { roofY, mc } = info;
    // the tower rises from the back half of the roof; the masthead sign stands in front of it
    const top = clockTower(ctx, { x: 0, y0: roofY, z: 3, size: 6, shaftH: 9, wall: mc.wall, trim: mc.cornice, roof: CPAL.verdigris, roofStyle: 'spire', faces: 4 });
    roofSign(ctx, 'THE DAILY INTELLIGENCER', 0, roofY, -6.4, 0.9, 13, PAL.signRed);
    return ctx.finish(blockMeta(info, 'newspaper_tower', { tower_top_m: Math.round(top * 10) / 10, presses: 'basement' }));
  },
};

// ----------------------------------------------------------------------------- police headquarters

function crenellate(ctx: Ctx, info: BlockInfo): void {
  const b = ctx.b;
  const { W, wallTop, mc } = info;
  const y = wallTop + 1.1;
  const n = Math.floor(W / 1.4);
  ctx.at([0, 0, -info.D / 2], 0, () => {
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + 0.35 + ((W - 0.7) * (i + 0.5)) / n;
      slab(b, [0.7, 0.55, 0.42], [x, y + 0.27, 0.15], mc.wall, ALL & ~FACE.ny);
    }
  });
}

export const policeHq: KitEntry<LitOpt & { doorOpen: number }> = {
  id: 'city_police_hq',
  name: 'Police headquarters',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_police_hq', seed);
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 20, depth: 18, storeys: 4, bays: 6, material: 'brick_red', groundFloor: 'office', signText: 'ENQUIRIES',
      cornerTower: 'both', interiorGround: true, fireEscape: 'back', partyWalls: false, lit, doorOpen: options.doorOpen ?? 0,
      friezeText: 'METROPOLITAN POLICE', waterTank: false, chimneys: 2, doorColor: PAL.paintNavy,
    });
    const b = ctx.b;
    const { D, W } = info;
    crenellate(ctx, info);
    ctx.at([0, 0, -D / 2], 0, () => {
      // blue lamps on posts at the steps
      for (const s of [-1, 1]) {
        slab(b, [0.12, 2.6, 0.12], [s * 1.7, 1.3, -1.2], PAL.ironDark);
        slab(b, [0.36, 0.5, 0.36], [s * 1.7, 2.85, -1.2], lit ? 0x7fb0ff : PAL.paintBlue);
        slab(b, [0.44, 0.08, 0.44], [s * 1.7, 3.14, -1.2], PAL.ironDark);
        ctx.colMM([s * 1.7 - 0.1, 0, -1.3], [s * 1.7 + 0.1, 3.2, -1.1], 'prop');
      }
      // bars over every ground-floor window
      for (const x of info.bayX) {
        if (Math.abs(x) < 1.5) continue;
        for (let k = -2; k <= 2; k++) rect(b, x + k * 0.13 - 0.02, 0.95, x + k * 0.13 + 0.02, 3.15, -0.05, PAL.ironDark);
      }
      // notice board
      board(b, 'WANTED', W / 2 - 2.2, 1.6, 1.4, 1.0, PAL.woodWarm, PAL.ink, { depth: 0.06, textH: 0.22 });
    });
    flagpole(b, 0, info.topY, -D / 2 + 0.6, 5, PAL.paintNavy, PAL.paintCream);
    return ctx.finish(blockMeta(info, 'police_hq', { cells: 12 }));
  },
};

// ----------------------------------------------------------------------------- city hall (landmark)

export const cityHall: KitEntry<LitOpt & { doorOpen: number }> = {
  id: 'city_city_hall',
  name: 'City hall with clock tower',
  category: CAT,
  tags: ['landmark'],
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_city_hall', seed);
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 24, depth: 22, storeys: 4, bays: 6, material: 'stone', groundFloor: 'office', signText: 'MAYOR',
      interiorGround: true, fireEscape: 'back', partyWalls: true, waterTank: false, chimneys: 2, lit, doorOpen: options.doorOpen ?? 0,
    });
    for (const side of [-1, 1] as const) {
      ctx.scoped(side < 0 ? 'west' : 'east', () =>
        ctx.at([side * 21, 0, 2], 0, () =>
          addBlock(ctx, {
            width: 18, depth: 18, storeys: 3, bays: 5, material: 'stone', groundFloor: 'plain', signText: '', partyWalls: false,
            fireEscape: 'none', waterTank: false, chimneys: 2, lit, windowStyle: 'arched', storeyHeight: 4.0, roof: 'mansard',
          }),
        ),
      );
    }
    const b = ctx.b;
    const stone = shade(PAL.stoneLight, 0.12);
    const ent = portico(ctx, { cx: 0, zFace: -11, span: 14, depth: 4.2, columns: 6, colH: 7.4, colR: 0.45, stone, text: 'CITY HALL', steps: 1 });
    // statues of civic virtues on the portico
    for (const x of [-7, 7]) statueOnPedestal(ctx, x, ent, -14.4, 1.2, PAL.gold, stone);
    const top = clockTower(ctx, { x: 0, y0: info.roofY, z: 2, size: 7, shaftH: 11, wall: PAL.stoneLight, trim: stone, roof: CPAL.verdigris, roofStyle: 'dome', faces: 4 });
    flagpole(b, 0, top, 2, 4, PAL.paintRed, PAL.paintWhite);
    // lamp standards at the foot of the steps
    for (const s of [-1, 1]) {
      lathe(b, [[0.25, 0], [0.12, 0.4], [0.09, 3.6]], 6, [s * 9.5, 0, -16.2], PAL.ironDark);
      slab(b, [0.5, 0.6, 0.5], [s * 9.5, 3.9, -16.2], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
      ctx.colMM([s * 9.5 - 0.25, 0, -16.45], [s * 9.5 + 0.25, 4.2, -15.95], 'prop');
    }
    return ctx.finish(blockMeta(info, 'city_hall', { footprint_m: [60, 26], tower_top_m: Math.round(top * 10) / 10, clock_time: '11:52' }));
  },
};

// ----------------------------------------------------------------------------- opera house (landmark)

export const operaHouse: KitEntry<LitOpt & { marquee: string }> = {
  id: 'city_opera_house',
  name: 'Opera house with marquee',
  category: CAT,
  tags: ['landmark'],
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_opera_house', seed);
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 34, depth: 36, storeys: 4, bays: 9, material: 'stone', groundFloor: 'office', signText: 'BOX OFFICE',
      fireEscape: 'back', partyWalls: false, waterTank: false, chimneys: 0, lit, windowStyle: 'arched', storeyHeight: 4.2,
      groundHeight: 5.0,
    });
    const b = ctx.b;
    const { W, D, gH, sH, roofY, bayX, bayW } = info;
    const stone = shade(PAL.stoneLight, 0.15);
    ctx.at([0, 0, -D / 2], 0, () => {
      // loggia: paired columns between the bays over the two upper storeys
      for (let i = 0; i <= bayX.length; i++) {
        const x = -W / 2 + 0.5 + bayW * i;
        for (const d of [-0.32, 0.32]) column(b, x + d, gH + 0.3, -0.5, sH * 2 - 0.4, 0.2, stone, shade(stone, 0.1));
      }
      slab(b, [W, 0.6, 1.0], [0, gH + 0.3 + sH * 2 - 0.4 + 0.3, -0.5], stone, NO_BACK);
      // marquee canopy
      const mw = 16;
      const my = 3.6;
      slab(b, [mw, 0.35, 4.0], [0, my, -2.0], CPAL.ironGreen, NO_BACK);
      for (const s of [-1, 1]) slab(b, [0.15, my, 0.15], [s * (mw / 2 - 0.4), my / 2, -3.8], PAL.ironDark);
      const text = options.marquee ?? 'TONIGHT: THE BARON OF BOXCARS';
      slab(b, [mw, 1.3, 0.2], [0, my + 0.8, -4.0], PAL.paintCream);
      drawText(b, text, { height: 0.42, center: [0, my + 0.85, -4.105], color: PAL.signRed, maxWidth: mw - 0.8 });
      for (let x = -mw / 2 + 0.25; x < mw / 2; x += 0.5) {
        rect(b, x - 0.07, my + 0.2, x + 0.07, my + 0.34, -4.105, lit ? PAL.lampGlow : PAL.gold);
        rect(b, x - 0.07, my + 1.29, x + 0.07, my + 1.43, -4.105, lit ? PAL.lampGlow : PAL.gold);
      }
      ctx.colMM([-mw / 2, my - 0.17, -4.1], [mw / 2, my + 1.45, 0], 'roof');
      ctx.colMM([-mw / 2 + 0.3, 0, -3.9], [-mw / 2 + 0.5, my, -3.7], 'prop');
      ctx.colMM([mw / 2 - 0.5, 0, -3.9], [mw / 2 - 0.3, my, -3.7], 'prop');
      // posters
      for (const s of [-1, 1]) {
        slab(b, [1.2, 1.8, 0.05], [s * 11, 1.6, -0.05], PAL.paintMustard, NO_BACK);
        rect(b, s * 11 - 0.45, 1.0, s * 11 + 0.45, 2.3, -0.09, PAL.velvet);
      }
    });
    // attic with the name and three gilded muses
    const ay = roofY;
    slabMM(b, [-9, ay, -D / 2], [9, ay + 3.2, -D / 2 + 1.0], stone, ALL & ~FACE.ny);
    drawText(b, 'OPERA HOUSE', { height: 1.3, center: [0, ay + 1.6, -D / 2 - 0.01], color: PAL.ink, maxWidth: 16 });
    ctx.colMM([-9, ay, -D / 2], [9, ay + 3.2, -D / 2 + 1.0], 'cover_high');
    for (const x of [-6, 0, 6]) statueOnPedestal(ctx, x, ay + 3.2, -D / 2 + 0.5, 1.4, PAL.gold, stone);
    // corner pavilions with small domes
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - 2.5);
      slabMM(b, [x - 2.5, ay, -D / 2], [x + 2.5, ay + 2.4, -D / 2 + 5], stone, ALL & ~FACE.ny);
      ctx.colMM([x - 2.5, ay, -D / 2], [x + 2.5, ay + 2.4, -D / 2 + 5], 'wall');
      lathe(b, [[2.4, 0], [2.3, 1.0], [1.7, 2.2], [0.8, 3.0], [0, 3.3]], 8, [x, ay + 2.4, -D / 2 + 2.5], CPAL.verdigris);
      lathe(b, [[0.12, 0], [0.12, 0.6], [0.25, 0.7], [0, 1.1]], 6, [x, ay + 5.7, -D / 2 + 2.5], PAL.gold);
    }
    // great dome over the auditorium and the fly tower behind it
    const dTop = dome(ctx, 0, roofY, 0, 7, CPAL.verdigris, stone, 3.2, 12);
    const fz0 = D / 2 - 12;
    slabMM(b, [-10, roofY, fz0], [10, roofY + 9, D / 2 - 1], PAL.stoneLight, ALL & ~FACE.ny);
    b.gable([20.4, 3, 11.4], [0, roofY + 10.5, (fz0 + D / 2 - 1) / 2], PAL.slate, { endColor: PAL.stoneLight });
    ctx.colMM([-10, roofY, fz0], [10, roofY + 9, D / 2 - 1], 'wall');
    ctx.colMM([-10, roofY + 9, fz0], [10, roofY + 9.4, D / 2 - 1], 'roof');
    return ctx.finish(blockMeta(info, 'opera_house', { seats: 2400, dome_top_m: Math.round(dTop * 10) / 10 }));
  },
};

// ----------------------------------------------------------------------------- telegraph exchange

export const telegraphExchange: KitEntry<LitOpt> = {
  id: 'city_telegraph_exchange',
  name: 'Telegraph and telephone exchange',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_telegraph_exchange', seed);
    const info = addBlock(ctx, {
      width: 14, depth: 16, storeys: 5, bays: 4, material: 'brick_red', groundFloor: 'office', signText: 'TELEGRAMS',
      friezeText: 'TELEPHONE EXCHANGE', fireEscape: 'back', waterTank: false, chimneys: 2, lit: options.lit ?? false, interiorGround: true,
    });
    const b = ctx.b;
    const y0 = info.roofY;
    // the wire rack: a steel frame bristling with cross-arms and insulators
    const fw = 9;
    const fd = 4;
    const fh = 7.5;
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) slab(b, [0.2, fh, 0.2], [(dx * fw) / 2, y0 + fh / 2, dz * (fd / 2)], PAL.iron);
    for (let level = 0; level < 6; level++) {
      const y = y0 + 2.4 + level * 1.0;
      for (const dz of [-1, 1]) {
        const w = fw + 2.0 - level * 0.2;
        slab(b, [w, 0.12, 0.12], [0, y, dz * (fd / 2)], PAL.woodDark);
        for (let i = 0; i < 10; i++) {
          const x = -w / 2 + 0.3 + ((w - 0.6) * i) / 9;
          slab(b, [0.07, 0.18, 0.07], [x, y + 0.15, dz * (fd / 2)], 0x6aa0a0, FACE.nz | FACE.pz | FACE.py);
        }
      }
    }
    // a few wires swooping off toward the street
    for (let i = 0; i < 6; i++) {
      const x = -4 + i * 1.6;
      const yTop = y0 + 2.6 + (i % 3) * 1.0;
      const len = Math.hypot(6, yTop - y0 - 1);
      b.box([0.03, 0.03, len], [x, (yTop + y0 + 1) / 2, -fd / 2 - 3], PAL.ink, { rot: [-Math.atan2(yTop - y0 - 1, 6), 0, 0] });
    }
    ctx.colMM([-fw / 2 - 0.1, y0, -fd / 2 - 0.1], [fw / 2 + 0.1, y0 + fh, fd / 2 + 0.1], 'prop', 'metal');
    return ctx.finish(blockMeta(info, 'telegraph_exchange', { lines: 1893 }));
  },
};

// ----------------------------------------------------------------------------- hospital

export const hospital: KitEntry<LitOpt> = {
  id: 'city_hospital',
  name: 'Hospital',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_hospital', seed);
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 14, depth: 16, storeys: 4, bays: 3, material: 'brick_yellow', groundFloor: 'office', signText: 'ADMISSIONS',
      parapetText: 'MERCY GENERAL', fireEscape: 'back', partyWalls: true, waterTank: false, chimneys: 2, lit,
    });
    const b = ctx.b;
    for (const side of [-1, 1] as const) {
      ctx.scoped(side < 0 ? 'west' : 'east', () =>
        ctx.at([side * 15, 0, 1], 0, () => {
          const w = addBlock(ctx, {
            width: 16, depth: 14, storeys: 3, bays: 4, material: 'brick_yellow', groundFloor: 'plain', signText: '', partyWalls: false,
            fireEscape: 'none', waterTank: false, chimneys: 1, lit, windowStyle: 'square', storeyHeight: 3.8,
          });
          // two-storey iron veranda along the ward front
          ctx.at([0, 0, -w.D / 2], 0, () => {
            const vw = w.W - 1.0;
            for (const lvl of [0, 1]) {
              const y = w.gH + lvl * w.sH;
              slab(b, [vw, 0.12, 2.0], [0, y, -1.0], PAL.paintWhite, NO_BACK);
              slab(b, [vw, 0.06, 0.06], [0, y + 1.0, -1.95], PAL.paintWhite);
              ctx.colMM([-vw / 2, y - 0.06, -2.0], [vw / 2, y + 0.06, 0], 'floor');
              ctx.colMM([-vw / 2, y, -2.0], [vw / 2, y + 1.05, -1.9], 'cover_low');
            }
            const roofY = w.gH + 2 * w.sH - 0.3;
            b.box([vw, 0.08, 2.3], [0, roofY + 0.25, -1.1], PAL.paintSage, { rot: [-0.2, 0, 0] });
            for (let x = -vw / 2; x <= vw / 2 + 0.01; x += vw / 5) slab(b, [0.12, roofY, 0.12], [x, roofY / 2, -1.95], PAL.paintWhite);
          });
        }),
      );
    }
    // ventilating cupola
    const cy = info.topY;
    slab(b, [2.4, 1.8, 2.4], [0, cy + 0.9, 2], PAL.paintWhite);
    lathe(b, [[1.75, 0], [0, 1.6]], 4, [0, cy + 1.8, 2], PAL.slate, { phase: Math.PI / 4 });
    flagpole(b, 0, cy + 3.4, 2, 2.5, PAL.paintWhite, PAL.paintGreen, 1.2);
    // ambulance bell over the door
    ctx.at([0, 0, -info.D / 2], 0, () => wallLamp(b, -1.6, 2.5, lit));
    return ctx.finish(blockMeta(info, 'hospital', { footprint_m: [46, 18], beds: 220 }));
  },
};

// ----------------------------------------------------------------------------- fire station

export const fireStation: KitEntry<LitOpt & { doorOpen: number }> = {
  id: 'city_fire_station',
  name: 'Fire station (engine doors as parts)',
  category: CAT,
  variants: [{ id: 'open', name: 'Engine doors open', options: { doorOpen: 1.4 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_fire_station', seed);
    const lit = options.lit ?? false;
    let first: BlockInfo | null = null;
    for (const [i, x] of [[0, -4.5], [1, 4.5]] as const) {
      ctx.scoped(i === 0 ? '' : '2', () =>
        ctx.at([x, 0, 0], 0, () => {
          const inf = addBlock(ctx, {
            width: 9, depth: 18, storeys: 3, bays: 2, material: 'brick_red', groundFloor: 'warehouse', signText: '', hoist: false,
            doorColor: PAL.paintRed, partyWalls: true, fireEscape: 'none', waterTank: false, chimneys: 1, lit,
            doorOpen: options.doorOpen ?? 0, groundHeight: 5.0, windowStyle: 'arched',
          });
          if (!first) first = inf;
        }),
      );
    }
    const info = first as unknown as BlockInfo;
    const b = ctx.b;
    const D = info.D;
    // shared sign over both engine bays
    ctx.at([0, 0, -D / 2], 0, () => {
      board(b, 'ENGINE COMPANY NO. 7', 0, 4.35, 14, 0.9, PAL.paintRed, PAL.signGold, { depth: 0.15, textH: 0.5, border: PAL.signGold });
      ctx.anchor('sign', [0, 4.35, -0.2]);
    });
    // hose-drying tower with the alarm bell
    const tx = 9 + 2.4;
    const th = 21;
    slabMM(b, [tx - 2.4, 0, D / 2 - 6], [tx + 2.4, th, D / 2 - 1.2], PAL.brickRed, ALL & ~FACE.ny);
    ctx.colMM([tx - 2.4, 0, D / 2 - 6], [tx + 2.4, th, D / 2 - 1.2], 'wall');
    ctx.at([tx, 0, D / 2 - 6], 0, () => {
      for (let y = 3; y < th - 3; y += 3.5) rect(b, -0.4, y, 0.4, y + 1.8, -0.01, shade(PAL.brickRed, -0.5));
    });
    slab(b, [5.4, 0.4, 5.4], [tx, th + 0.2, D / 2 - 3.6], PAL.stoneLight);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) slab(b, [0.3, 2.4, 0.3], [tx + dx * 2.2, th + 1.6, D / 2 - 3.6 + dz * 2.2], PAL.brickRed);
    lathe(b, [[0.2, 0], [0.6, 0.1], [0.5, 0.9], [0.15, 1.1]], 8, [tx, th + 1.2, D / 2 - 3.6], PAL.brass);
    lathe(b, [[3.6, 0], [0, 1.8]], 4, [tx, th + 2.8, D / 2 - 3.6], PAL.slate, { phase: Math.PI / 4 });
    ctx.anchor('bell', [tx, th + 1.7, D / 2 - 3.6]);
    return ctx.finish(meta('fire_station', [22.8, D], 3, 'brick', info.roofY, false, { engine_bays: 2 }));
  },
};

export const institutionEntries = [newspaperTower, policeHq, cityHall, operaHouse, telegraphExchange, hospital, fireStation];
