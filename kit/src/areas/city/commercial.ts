import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import type { BlockOptions } from './block';
import { blockMeta } from './common';
import { Ctx } from './ctx';
import { NO_BACK, board, column, flagpole, pediment, rect, slab, slabMM, wallLamp } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/commercial';

const SHOP_NAMES = ['DRY GOODS', 'HATS & GLOVES', 'TOBACCONIST', 'CHEMIST', 'HARDWARE', 'TAILOR', 'CONFECTIONER', 'BOOKS & MAPS', 'FINE TEAS', 'UMBRELLAS'];

/** The block system itself: every option exposed. */
export const cityBlock: KitEntry<BlockOptions> = {
  id: 'city_block',
  name: 'City block (parametric)',
  category: CAT,
  tags: ['generator', 'block'],
  variants: [
    { id: 'bank', name: 'Stone bank, interior', options: { material: 'stone', groundFloor: 'bank', signText: 'SAVINGS BANK', interiorGround: true, bays: 3 } },
    { id: 'saloon', name: 'Saloon, interior, lit', options: { groundFloor: 'saloon', signText: 'THE THIRSTY PISTON', interiorGround: true, lit: true, material: 'brick_brown' } },
    { id: 'office', name: 'Yellow-brick office', options: { groundFloor: 'office', material: 'brick_yellow', signText: 'LAND OFFICE', storeys: 5 } },
    { id: 'warehouse', name: 'Warehouse ground floor', options: { groundFloor: 'warehouse', material: 'brick_brown', signText: 'BONDED STORES', fireEscape: 'none' } },
    { id: 'plain', name: 'Plain residential', options: { groundFloor: 'plain', storeys: 3, signText: '' } },
    { id: 'cast_iron', name: 'Cast-iron front', options: { material: 'cast_iron', width: 14, bays: 5, storeys: 5 } },
    { id: 'mansard', name: 'Mansard roof', options: { roof: 'mansard', material: 'stone', storeys: 5 } },
    { id: 'shop_interior', name: 'Shop with interior, door open', options: { interiorGround: true, doorOpen: 1.3 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_block', seed);
    const info = addBlock(ctx, options);
    return ctx.finish(blockMeta(info, 'commercial_block'));
  },
};

function commercial(id: string, name: string, defaults: Partial<BlockOptions>, type = 'commercial_block'): KitEntry<BlockOptions> {
  return {
    id,
    name,
    category: CAT,
    tags: ['block'],
    variants: [
      { id: 'interior', name: 'Walkable ground floor', options: { interiorGround: true } },
      { id: 'lit', name: 'Night (lit)', options: { lit: true } },
    ],
    build(options = {}, seed = 1) {
      const ctx = new Ctx(id, seed);
      const sign = options.signText ?? defaults.signText ?? ctx.rng.pick(SHOP_NAMES);
      const info = addBlock(ctx, { ...defaults, signText: sign, ...options });
      return ctx.finish(blockMeta(info, type));
    },
  };
}

export const commercialNarrow = commercial('city_commercial_narrow', 'Commercial block, narrow (6 m)', {
  width: 6.5, depth: 12, storeys: 3, bays: 2, material: 'brick_red', fireEscape: 'none', chimneys: 1, waterTank: false,
});
export const commercialStandard = commercial('city_commercial_standard', 'Commercial block, standard (10 m)', {
  width: 10, depth: 14, storeys: 4, bays: 3, material: 'brick_brown',
});
export const commercialWide = commercial('city_commercial_wide', 'Commercial block, wide cast-iron (16 m)', {
  width: 16, depth: 16, storeys: 5, bays: 5, material: 'cast_iron', parapetText: '1893', chimneys: 3,
});
export const commercialCorner = commercial('city_commercial_corner', 'Commercial block, corner with tower', {
  width: 12, depth: 14, storeys: 4, bays: 4, material: 'brick_yellow', cornerTower: 'right', partyWalls: false,
  wallAd: "DR. PLIMSOLL'S TONIC", fireEscape: 'back', signText: 'CORNER DRUGS',
});

// ----------------------------------------------------------------------------- department store

export const departmentStore: KitEntry<{ lit: boolean; interiorGround: boolean; name: string }> = {
  id: 'city_department_store',
  name: 'Department store',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_department_store', seed);
    const name = options.name ?? 'TUPPENNY & SONS';
    const info = addBlock(ctx, {
      width: 28, depth: 22, storeys: 5, bays: 7, material: 'cast_iron', groundFloor: 'shop', signText: `${name}`,
      friezeText: 'EMPORIUM', parapetText: 'EST. 1851', cornerTower: 'both', partyWalls: false, fireEscape: 'back',
      chimneys: 4, lit: options.lit ?? false, interiorGround: options.interiorGround ?? false, shopColor: CPAL.ironGreen,
    });
    const b = ctx.b;
    // a giant street clock over the entrance
    ctx.at([0, 0, -info.D / 2], 0, () => {
      slab(b, [0.2, 0.2, 1.4], [0, info.gH - 0.4, -0.7], PAL.ironDark, NO_BACK);
      slab(b, [1.2, 1.2, 0.3], [0, info.gH - 1.1, -1.4], CPAL.ironGreen);
      ctx.at([0, 0, -1.56], 0, () => {
        rect(b, -0.45, info.gH - 1.55, 0.45, info.gH - 0.65, 0, PAL.paintWhite);
        rect(b, -0.03, info.gH - 1.1, 0.03, info.gH - 0.75, -0.01, PAL.ink);
        rect(b, -0.03, info.gH - 1.13, 0.25, info.gH - 1.07, -0.01, PAL.ink);
      });
    });
    flagpole(b, 0, info.topY + 1.0, -info.D / 2 + 1.0, 5, PAL.paintRed, PAL.paintCream);
    slab(b, [0.6, 1.0, 0.6], [0, info.topY + 0.5, -info.D / 2 + 1.0], info.mc.cornice);
    return ctx.finish(blockMeta(info, 'department_store'));
  },
};

// ----------------------------------------------------------------------------- grand hotel

export const grandHotel: KitEntry<{ lit: boolean; interiorGround: boolean }> = {
  id: 'city_grand_hotel',
  name: 'Grand hotel',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_grand_hotel', seed);
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 26, depth: 20, storeys: 6, bays: 7, material: 'stone', groundFloor: 'office', signText: 'RECEPTION',
      roof: 'mansard', cornerTower: 'both', partyWalls: false, fireEscape: 'back', lit,
      interiorGround: options.interiorGround ?? false, friezeText: 'HOTEL MAGNIFICENT',
    });
    const b = ctx.b;
    const { D, gH } = info;
    // entrance canopy on iron posts, with the hotel name
    ctx.at([0, 0, -D / 2], 0, () => {
      slab(b, [6, 0.3, 3.2], [0, 3.35, -1.6], CPAL.ironGreen, NO_BACK);
      slab(b, [6.1, 0.06, 3.3], [0, 3.53, -1.6], PAL.brass);
      for (const s of [-1, 1]) {
        slab(b, [0.14, 3.2, 0.14], [s * 2.8, 1.6, -3.05], PAL.ironDark);
        wallLamp(b, s * 2.8, 2.6, lit);
      }
      board(b, 'HOTEL MAGNIFICENT', 0, 3.95, 6, 0.6, PAL.ink, PAL.signGold, { depth: 0.08, z: -3.0, textH: 0.34 });
      // red carpet and doormen's posts
      slabMM(b, [-0.8, 0, -3.2], [0.8, 0.02, 0], PAL.velvet, 4);
      for (const s of [-1, 1]) slab(b, [0.12, 0.9, 0.12], [s * 1.1, 0.45, -2.6], PAL.brass);
      ctx.colMM([-3, 3.2, -3.2], [3, 3.56, 0], 'roof');
      ctx.colMM([-2.9, 0, -3.15], [-2.7, 3.2, -2.95], 'prop');
      ctx.colMM([2.7, 0, -3.15], [2.9, 3.2, -2.95], 'prop');
      // balcony across the first floor
      slab(b, [12, 0.2, 1.1], [0, gH + 0.1, -0.55], info.mc.trim, NO_BACK);
      for (let x = -5.8; x <= 5.81; x += 0.6) slab(b, [0.08, 0.8, 0.08], [x, gH + 0.6, -1.0], info.mc.trim);
      slab(b, [12, 0.1, 0.2], [0, gH + 1.05, -1.0], info.mc.trim);
      ctx.colMM([-6, gH, -1.1], [6, gH + 0.2, 0], 'floor');
      ctx.colMM([-6, gH + 0.2, -1.1], [6, gH + 1.1, -0.9], 'cover_low');
    });
    flagpole(b, -6, info.roofY, -D / 2 + 3, 4.5, PAL.paintNavy, PAL.paintCream);
    flagpole(b, 6, info.roofY, -D / 2 + 3, 4.5, PAL.paintNavy, PAL.paintCream);
    return ctx.finish(blockMeta(info, 'grand_hotel', { rooms: 140, star_rating: 'all of them' }));
  },
};

// ----------------------------------------------------------------------------- bank headquarters

export const bankHq: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_bank_hq',
  name: 'City bank headquarters',
  category: CAT,
  tags: ['heist'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1.3 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_bank_hq', seed);
    const info = addBlock(ctx, {
      width: 22, depth: 24, storeys: 4, bays: 6, material: 'stone', groundFloor: 'bank', signText: 'DEPOSITS',
      interiorGround: true, fireEscape: 'back', partyWalls: false, chimneys: 2, waterTank: false,
      lit: options.lit ?? false, doorOpen: options.doorOpen ?? 0,
    });
    const b = ctx.b;
    const { D, W, gH, sH } = info;
    const stone = shade(PAL.stoneLight, 0.15);
    // giant portico: six columns two storeys tall, entablature, pediment
    const pz = -D / 2 - 3.2;
    const colH = gH + sH - 0.9;
    const span = Math.min(W - 2, 16);
    slabMM(b, [-span / 2 - 0.8, 0, pz - 0.9], [span / 2 + 0.8, 0.3, -D / 2], shade(PAL.stoneLight, -0.05), 63 & ~8);
    ctx.colMM([-span / 2 - 0.8, 0, pz - 0.9], [span / 2 + 0.8, 0.3, -D / 2], 'floor');
    for (const f of [-1, -0.62, -0.3, 0.3, 0.62, 1]) {
      const x = (f * span) / 2;
      column(b, x, 0.3, pz, colH, 0.42, stone, shade(stone, 0.1));
      ctx.col([x, 0.3 + colH / 2, pz], [0.9, colH, 0.9], 'cover_high');
    }
    const ey = 0.3 + colH;
    slabMM(b, [-span / 2 - 0.7, ey, pz - 0.7], [span / 2 + 0.7, ey + 1.1, -D / 2], stone);
    ctx.colMM([-span / 2 - 0.7, ey, pz - 0.7], [span / 2 + 0.7, ey + 1.1, -D / 2], 'roof');
    drawText(b, 'GRAND TERMINUS SAVINGS & TRUST', { height: 0.55, center: [0, ey + 0.55, pz - 0.705], color: PAL.ink, maxWidth: span });
    pediment(b, 0, ey + 1.1, (pz - 0.7 - D / 2) / 2, span + 1.6, 2.6, -D / 2 - (pz - 0.7), stone, shade(stone, -0.08));
    // a gilded eagle-ish ornament (a gold block bird, very serious)
    slab(b, [1.2, 0.5, 0.3], [0, ey + 1.6, pz - 0.6], PAL.gold);
    slab(b, [0.4, 0.6, 0.3], [0, ey + 2.0, pz - 0.6], PAL.gold);
    ctx.anchor('sign', [0, ey + 0.55, pz - 0.8]);
    return ctx.finish(blockMeta(info, 'bank_hq', { vault: true, portico_depth_m: 4.1 }));
  },
};

// ----------------------------------------------------------------------------- gentlemen's club

export const gentlemensClub: KitEntry<{ lit: boolean }> = {
  id: 'city_gentlemens_club',
  name: "Gentlemen's club",
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_gentlemens_club', seed);
    const info = addBlock(ctx, {
      width: 16, depth: 18, storeys: 3, bays: 5, material: 'stone', groundFloor: 'office', signText: 'MEMBERS ONLY',
      windowStyle: 'arched', interiorGround: true, lit: options.lit ?? false, fireEscape: 'none', chimneys: 4,
      groundHeight: 4.6, storeyHeight: 4.4, waterTank: false, partyWalls: true,
    });
    const b = ctx.b;
    const { D, gH, W } = info;
    ctx.at([0, 0, -D / 2], 0, () => {
      // rusticated base lines
      for (let y = 0.6; y < gH - 0.3; y += 0.6) rect(b, -W / 2 + 0.45, y, -1.4, y + 0.05, -0.013, shade(PAL.stoneLight, -0.25));
      for (let y = 0.6; y < gH - 0.3; y += 0.6) rect(b, 1.4, y, W / 2 - 0.45, y + 0.05, -0.013, shade(PAL.stoneLight, -0.25));
      // piano-nobile balcony with balusters
      slab(b, [W - 2, 0.25, 1.0], [0, gH + 0.12, -0.5], shade(PAL.stoneLight, 0.15), NO_BACK);
      for (let x = -W / 2 + 1.3; x <= W / 2 - 1.29; x += 0.45) slab(b, [0.09 * 1.6, 0.75, 0.09 * 1.6], [x, gH + 0.62, -0.88], shade(PAL.stoneLight, 0.15), 1 | 2 | 16 | 32);
      slab(b, [W - 2, 0.12, 0.25], [0, gH + 1.05, -0.88], shade(PAL.stoneLight, 0.15));
      ctx.colMM([-W / 2 + 1, gH, -1.0], [W / 2 - 1, gH + 0.25, 0], 'floor');
      ctx.colMM([-W / 2 + 1, gH + 0.25, -1.0], [W / 2 - 1, gH + 1.1, -0.76], 'cover_low');
      // discreet brass plaque
      slab(b, [0.5, 0.35, 0.03], [1.3, 1.6, -0.03], PAL.brass, NO_BACK);
      drawText(b, 'THE ORMOLU CLUB', { height: 0.05, center: [1.3, 1.65, -0.065], color: PAL.ink, maxWidth: 0.42 });
    });
    // a velvet-curtained window glow, and a doorman
    return ctx.finish(blockMeta(info, 'gentlemens_club', { dress_code: 'strict', admits: 'members, and anyone who looks rich' }));
  },
};

export const commercialEntries = [cityBlock, commercialNarrow, commercialStandard, commercialWide, commercialCorner, departmentStore, grandHotel, bankHq, gentlemensClub];

