import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import type { BlockInfo } from './block';
import { blockMeta, meta } from './common';
import { Ctx } from './ctx';
import { dome, portico } from './features';
import { ALL, FACE, NO_BACK, column, figure, flagpole, lathe, oquad, plainWindow, pyramid, rect, slab, slabMM, windowF } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/mansion';

// ----------------------------------------------------------------------------- shared pieces

/** Iron fence along local X at depth z, with a gate gap at x = 0. Draws pier caps with urns. */
export function fence(ctx: Ctx, x0: number, x1: number, z: number, gate: number, h = 1.5): void {
  const b = ctx.b;
  const runs: [number, number][] = gate > 0 ? [[x0, -gate / 2], [gate / 2, x1]] : [[x0, x1]];
  for (const [a, c] of runs) {
    if (c - a < 0.2) continue;
    slab(b, [c - a, 0.5, 0.4], [(a + c) / 2, 0.25, z], PAL.stoneLight);
    slab(b, [c - a, 0.06, 0.06], [(a + c) / 2, h, z], PAL.ironDark, FACE.nz | FACE.pz | FACE.py);
    for (let x = a + 0.2; x < c - 0.1; x += 0.4) slab(b, [0.05, h - 0.35, 0.05], [x, (h + 0.65) / 2, z], PAL.ironDark, FACE.nz | FACE.pz);
    ctx.colMM([a, 0, z - 0.2], [c, h + 0.15, z + 0.2], 'cover_low', 'metal');
  }
  if (gate > 0) {
    for (const s of [-1, 1]) {
      const x = (s * gate) / 2 - s * 0.35;
      slab(b, [0.7, h + 0.7, 0.7], [x, (h + 0.7) / 2, z], PAL.stoneLight);
      lathe(b, [[0.15, 0], [0.3, 0.2], [0.18, 0.5], [0.26, 0.6], [0, 0.65]], 6, [x, h + 0.7, z], PAL.stoneLight);
      ctx.colMM([x - 0.35, 0, z - 0.35], [x + 0.35, h + 0.7, z + 0.35], 'cover_high');
    }
  }
}

/** Round turret at (x, z) from y0 to y1 with a conical (or onion) roof, windows facing -Z. */
function turret(ctx: Ctx, x: number, z: number, r: number, y0: number, y1: number, wall: number, trim: number, roofCol: number, style: 'cone' | 'onion' | 'dome', glass: () => number): number {
  const b = ctx.b;
  lathe(b, [[r * 0.6, y0 - 1.0], [r, y0], [r, y1]], 8, [x, 0, z], [trim, wall], { capTop: false });
  lathe(b, [[r + 0.15, y1], [r + 0.15, y1 + 0.35]], 8, [x, 0, z], trim, { capTop: false });
  ctx.col([x, (y0 + y1) / 2, z], [r * 1.8, y1 - y0, r * 1.8], 'wall');
  for (const a of [-0.9, 0, 0.9]) {
    ctx.at([x + Math.sin(Math.PI + a) * r * 0.97, 0, z + Math.cos(Math.PI + a) * r * 0.97], a, () => {
      for (let wy = y0 + 0.9; wy + 1.8 < y1; wy += 3.6) plainWindow(b, 0, wy, 0.8, 1.6, wall, glass());
    });
  }
  const yr = y1 + 0.35;
  let top = yr;
  if (style === 'cone') {
    lathe(b, [[r + 0.3, 0], [r * 0.5, r * 0.9], [0, r * 2.6]], 8, [x, yr, z], roofCol, { capTop: false });
    top = yr + r * 2.6;
  } else if (style === 'onion') {
    lathe(b, [[r + 0.1, 0], [r * 1.25, r * 0.5], [r * 1.05, r * 1.1], [r * 0.4, r * 1.6], [0.1, r * 2.3]], 8, [x, yr, z], roofCol, { capTop: false });
    top = yr + r * 2.3;
  } else {
    lathe(b, [[r + 0.2, 0], [r * 0.9, r * 0.5], [r * 0.5, r * 0.9], [0, r * 1.05]], 8, [x, yr, z], roofCol);
    top = yr + r * 1.05;
  }
  slab(b, [0.08, 1.0, 0.08], [x, top + 0.45, z], PAL.gold);
  return top + 1;
}

/** A columned carriage porch (porte-cochere) projecting from the +X side, roof walkable. */
function porteCochere(ctx: Ctx, info: BlockInfo, zc: number, len: number, stone: number): void {
  const b = ctx.b;
  const x0 = info.W / 2;
  const x1 = x0 + len;
  const h = 4.6;
  const w = 6;
  for (const x of [x1 - 0.4]) for (const dz of [-1, 1]) {
    column(b, x, 0, zc + dz * (w / 2 - 0.4), h, 0.3, stone, shade(stone, 0.1));
    ctx.col([x, h / 2, zc + dz * (w / 2 - 0.4)], [0.7, h, 0.7], 'cover_high');
  }
  slabMM(b, [x0, h, zc - w / 2], [x1 + 0.3, h + 0.7, zc + w / 2], stone);
  ctx.colMM([x0, h, zc - w / 2], [x1 + 0.3, h + 0.7, zc + w / 2], 'roof');
  // balustrade on top
  for (let z = zc - w / 2 + 0.2; z <= zc + w / 2 - 0.19; z += 0.5) slab(b, [0.08 * 1.6, 0.7, 0.08 * 1.6], [x1 + 0.1, h + 1.05, z], stone, 1 | 2 | 16 | 32);
  for (let x = x0 + 0.4; x < x1; x += 0.5) for (const dz of [-1, 1]) slab(b, [0.08 * 1.6, 0.7, 0.08 * 1.6], [x, h + 1.05, zc + dz * (w / 2 - 0.1)], stone, 1 | 2 | 16 | 32);
  slabMM(b, [x1 - 0.05, h + 1.4, zc - w / 2], [x1 + 0.25, h + 1.52, zc + w / 2], stone);
  for (const dz of [-1, 1]) slabMM(b, [x0, h + 1.4, zc + dz * (w / 2 - 0.25) - 0.15], [x1 + 0.25, h + 1.52, zc + dz * (w / 2 - 0.25) + 0.15], stone);
  ctx.colMM([x1 - 0.1, h + 0.7, zc - w / 2], [x1 + 0.3, h + 1.52, zc + w / 2], 'cover_low');
  slabMM(b, [x0, 0, zc - w / 2], [x1 + 0.3, 0.02, zc + w / 2], CPAL.gravel, FACE.py);
  ctx.anchor('carriage_stop', [x0 + len / 2, 0, zc]);
  // side door into the house under the porch
  ctx.at([x0, 0, zc], -Math.PI / 2, () => {
    rect(b, -0.8, 0, 0.8, 2.6, -0.01, shade(stone, -0.5));
    rect(b, -0.7, 0, 0.7, 2.5, -0.02, PAL.woodDark);
  });
}

/** Glass conservatory on the -X side with a little glass dome. */
function conservatory(ctx: Ctx, info: BlockInfo, zc: number): void {
  const b = ctx.b;
  const x1 = -info.W / 2;
  const L = 9;
  const D = 8;
  const x0 = x1 - L;
  const h = 4;
  slabMM(b, [x0, 0, zc - D / 2], [x1, 0.5, zc + D / 2], PAL.stoneLight);
  slabMM(b, [x0, 0.5, zc - D / 2], [x1, h, zc + D / 2], PAL.glass, ALL & ~FACE.ny & ~FACE.px, [undefined, undefined, PAL.glass]);
  for (let x = x0; x <= x1 + 0.01; x += L / 6) for (const dz of [-1, 1]) slab(b, [0.08, h - 0.5, 0.08], [x, (h + 0.5) / 2, zc + (dz * D) / 2], PAL.paintWhite);
  for (let z = zc - D / 2; z <= zc + D / 2 + 0.01; z += D / 4) slab(b, [0.08, h - 0.5, 0.08], [x0, (h + 0.5) / 2, z], PAL.paintWhite);
  slabMM(b, [x0 - 0.1, h, zc - D / 2 - 0.1], [x1, h + 0.15, zc + D / 2 + 0.1], PAL.paintWhite);
  lathe(b, [[3.2, 0], [3.0, 1.2], [2.2, 2.3], [1.0, 3.0], [0, 3.2]], 10, [x0 + L / 2, h + 0.15, zc], PAL.glass);
  lathe(b, [[0.25, 0], [0.25, 0.6], [0, 1.0]], 6, [x0 + L / 2, h + 3.3, zc], PAL.paintWhite);
  // palms inside
  for (const dx of [-2.5, 2.5]) {
    slab(b, [0.3, 2.6, 0.3], [x0 + L / 2 + dx, 1.8, zc], PAL.woodWarm);
    lathe(b, [[0.2, 0], [1.2, 0.3], [0, 0.8]], 6, [x0 + L / 2 + dx, 3.0, zc], PAL.paintGreen);
  }
  ctx.colMM([x0, 0, zc - D / 2], [x1, h + 0.15, zc + D / 2], 'wall');
  ctx.anchor('conservatory', [x0 - 0.8, 0, zc]);
}

function topiary(ctx: Ctx, x: number, z: number, s = 1): void {
  const b = ctx.b;
  slab(ctx.b, [0.7 * s, 0.6 * s, 0.7 * s], [x, 0.3 * s, z], CPAL.terracotta);
  lathe(b, [[0.2 * s, 0], [0.75 * s, 0.4 * s], [0.75 * s, 1.0 * s], [0.2 * s, 1.4 * s]], 8, [x, 0.6 * s, z], CPAL.grass, { capColor: shade(CPAL.grass, 0.1) });
  ctx.colMM([x - 0.75 * s, 0, z - 0.75 * s], [x + 0.75 * s, 2.0 * s, z + 0.75 * s], 'cover_low');
}

/** Small front porch: columns, roof with a balcony rail, steps. */
function porch(ctx: Ctx, info: BlockInfo, w: number, stone: number): void {
  const b = ctx.b;
  const d = 2.4;
  const h = 3.4;
  ctx.at([info.doorX, 0, -info.D / 2], 0, () => {
    for (const s of [-1, 1]) {
      column(b, s * (w / 2 - 0.3), 0, -d + 0.3, h, 0.22, stone, shade(stone, 0.1));
      ctx.col([s * (w / 2 - 0.3), h / 2, -d + 0.3], [0.5, h, 0.5], 'cover_high');
    }
    slabMM(b, [-w / 2, h, -d], [w / 2, h + 0.4, 0], stone, NO_BACK);
    ctx.colMM([-w / 2, h, -d], [w / 2, h + 0.4, 0], 'roof');
    for (let x = -w / 2 + 0.2; x <= w / 2 - 0.19; x += 0.35) slab(b, [0.07 * 1.6, 0.65, 0.07 * 1.6], [x, h + 0.72, -d + 0.15], stone, 1 | 2 | 16 | 32);
    slab(b, [w, 0.1, 0.3], [0, h + 1.08, -d + 0.15], stone);
    ctx.colMM([-w / 2, h + 0.4, -d], [w / 2, h + 1.13, -d + 0.3], 'cover_low');
  });
}

// ----------------------------------------------------------------------------- 1. town mansion

export const mansionTownhouse: KitEntry<{ lit: boolean }> = {
  id: 'city_mansion_townhouse',
  name: 'Town mansion (merely rich)',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_mansion_townhouse', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 13, depth: 14, storeys: 3, bays: 3, material: 'brick_red', groundFloor: 'plain', signText: '', roof: 'mansard',
      partyWalls: false, fireEscape: 'none', waterTank: false, lit, windowStyle: 'square', storeyHeight: 3.9, doorColor: PAL.paintGreen,
    });
    const { mc, gH, sH } = info;
    porch(ctx, info, 3.4, PAL.stoneLight);
    // two-storey bay window on the left (viewer's right is -X)
    const bx = info.bayX[2]!;
    const bw = 3.2;
    ctx.at([0, 0, -info.D / 2], 0, () => {
      slabMM(b, [bx - bw / 2, 0, -1.1], [bx + bw / 2, gH + sH, 0], shade(mc.wall, 0.1), ALL & ~FACE.pz);
      slab(b, [bw + 0.3, 0.3, 1.4], [bx, gH + sH + 0.15, -0.55], mc.trim);
      ctx.colMM([bx - bw / 2, 0, -1.1], [bx + bw / 2, gH + sH, 0], 'wall');
      ctx.at([0, 0, -1.1], 0, () => {
        for (const y of [0.9, gH + 0.9]) windowF(b, bx, y, 1.6, 2.2, { wall: mc.wall, trim: mc.trim, glass: info.glass() });
      });
    });
    fence(ctx, -info.W / 2, info.W / 2, -info.D / 2 - 3.2, 2.2);
    for (const s of [-1, 1]) topiary(ctx, s * 4.2, -info.D / 2 - 1.6, 0.8);
    slabMM(b, [-info.W / 2, 0, -info.D / 2 - 3.2], [info.W / 2, 0.02, -info.D / 2], CPAL.grass, FACE.py);
    slabMM(b, [-1.1, 0.02, -info.D / 2 - 3.2], [1.1, 0.04, -info.D / 2], CPAL.paving, FACE.py);
    ctx.anchor('gate', [0, 0, -info.D / 2 - 4]);
    return ctx.finish(blockMeta(info, 'mansion', { footprint_m: [13, 17.4], absurdity: 1 }));
  },
};

// ----------------------------------------------------------------------------- 2. turreted mansion

export const mansionTurreted: KitEntry<{ lit: boolean }> = {
  id: 'city_mansion_turreted',
  name: 'Turreted mansion with porte-cochere (very rich)',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_mansion_turreted', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 20, depth: 16, storeys: 3, bays: 5, material: 'stone', groundFloor: 'plain', signText: '', roof: 'mansard',
      partyWalls: false, fireEscape: 'none', waterTank: false, lit, windowStyle: 'arched', storeyHeight: 4.0, groundHeight: 4.4,
      doorColor: PAL.woodDark,
    });
    const { W, D, mc } = info;
    porch(ctx, info, 4.2, shade(PAL.stoneLight, 0.1));
    for (const s of [-1, 1]) turret(ctx, s * (W / 2 - 0.4), -D / 2 + 0.4, 2.3, info.gH * 0.5, info.roofY + 1.2, mc.wall, mc.trim, PAL.slate, 'cone', info.glass);
    porteCochere(ctx, info, 0, 7, shade(PAL.stoneLight, 0.1));
    fence(ctx, -W / 2 - 3, W / 2 + 8, -D / 2 - 6, 3.0);
    slabMM(b, [-W / 2 - 3, 0, -D / 2 - 6], [W / 2 + 8, 0.02, -D / 2], CPAL.grass, FACE.py);
    slabMM(b, [-1.5, 0.02, -D / 2 - 6], [1.5, 0.04, -D / 2], CPAL.gravel, FACE.py);
    for (const s of [-1, 1]) topiary(ctx, s * 5, -D / 2 - 3);
    ctx.anchor('gate', [0, 0, -D / 2 - 7]);
    return ctx.finish(blockMeta(info, 'mansion', { footprint_m: [W + 10, D + 6], absurdity: 2 }));
  },
};

// ----------------------------------------------------------------------------- 3. absurd mansion

export const mansionAbsurd: KitEntry<{ lit: boolean }> = {
  id: 'city_mansion_absurd',
  name: 'Mansion of total absurdity (conservatory, onion dome, gilded self-portrait)',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_mansion_absurd', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 22, depth: 18, storeys: 4, bays: 5, material: 'brick_yellow', groundFloor: 'plain', signText: '', roof: 'mansard',
      partyWalls: false, fireEscape: 'none', waterTank: false, lit, windowStyle: 'arched', storeyHeight: 3.9, groundHeight: 4.4,
      doorColor: PAL.velvet,
    });
    const { W, D, mc } = info;
    const stone = shade(PAL.stoneLight, 0.12);
    porch(ctx, info, 4.4, stone);
    turret(ctx, -(W / 2 - 0.3), -D / 2 + 0.3, 2.4, info.gH * 0.4, info.roofY + 2.2, mc.wall, mc.trim, CPAL.verdigris, 'onion', info.glass);
    turret(ctx, W / 2 - 0.3, -D / 2 + 0.3, 2.0, info.gH * 0.4, info.roofY + 0.4, mc.wall, mc.trim, PAL.copper, 'cone', info.glass);
    turret(ctx, W / 2 - 0.3, D / 2 - 0.3, 1.8, info.gH * 0.4, info.roofY - 1.6, mc.wall, mc.trim, PAL.slate, 'dome', info.glass);
    // belvedere tower rising through the roof, crowned by a gilded statue of the owner (pointing at himself)
    const tx = -3;
    const tz = 2;
    const ty0 = info.roofY;
    slabMM(b, [tx - 2.2, info.wallTop, tz - 2.2], [tx + 2.2, ty0 + 6, tz + 2.2], mc.wall, ALL & ~FACE.ny);
    ctx.colMM([tx - 2.2, info.wallTop, tz - 2.2], [tx + 2.2, ty0 + 6, tz + 2.2], 'wall');
    ctx.at([tx, 0, tz - 2.2], 0, () => {
      for (const y of [ty0 + 0.6, ty0 + 3.4]) windowF(b, 0, y, 1.2, 1.6, { wall: mc.wall, trim: mc.trim, glass: info.glass(), arched: true });
    });
    slab(b, [5, 0.4, 5], [tx, ty0 + 6.2, tz], mc.trim);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) slab(b, [0.4, 2.4, 0.4], [tx + dx * 2.2, ty0 + 7.6, tz + dz * 2.2], stone);
    slab(b, [5, 0.4, 5], [tx, ty0 + 9.0, tz], mc.trim);
    pyramid(b, tx, ty0 + 9.2, tz, 5, 5, 2.4, PAL.gold);
    slab(b, [0.9, 0.6, 0.9], [tx, ty0 + 11.8, tz], stone);
    figure(b, tx, ty0 + 12.1, tz, 1.4, PAL.gold, { hat: true, point: true });
    flagpole(b, tx + 2.2, ty0 + 9.2, tz + 2.2, 4, PAL.velvet, PAL.gold, 1.4);
    ctx.colMM([tx - 2.5, ty0 + 6, tz - 2.5], [tx + 2.5, ty0 + 9.2, tz + 2.5], 'cover_high');
    porteCochere(ctx, info, 1.5, 8, stone);
    conservatory(ctx, info, 0);
    // gilded gate, grass, an ornamental fountain, topiary in excess
    fence(ctx, -W / 2 - 10, W / 2 + 9, -D / 2 - 9, 3.4);
    slabMM(b, [-W / 2 - 10, 0, -D / 2 - 9], [W / 2 + 9, 0.02, -D / 2], CPAL.grass, FACE.py);
    slabMM(b, [-1.7, 0.02, -D / 2 - 9], [1.7, 0.04, -D / 2], CPAL.gravel, FACE.py);
    lathe(b, [[2.2, 0], [2.2, 0.6], [1.9, 0.6], [1.9, 0.5]], 10, [6, 0, -D / 2 - 4.5], stone, { capTop: false });
    lathe(b, [[1.9, 0.5], [0, 0.5]], 10, [6, 0, -D / 2 - 4.5], CPAL.water);
    lathe(b, [[0.25, 0.5], [0.2, 1.6], [0.9, 1.7], [0.9, 1.9], [0.1, 2.2], [0.05, 2.8]], 8, [6, 0, -D / 2 - 4.5], stone);
    ctx.col([6, 0.3, -D / 2 - 4.5], [4.2, 0.6, 4.2], 'cover_low');
    for (const x of [-9, -6, 3.4, 9.5]) topiary(ctx, x, -D / 2 - 2.2, x === -6 ? 1.3 : 1);
    ctx.at([0, 0, -D / 2 - 9], 0, () => {
      slab(b, [1.6, 0.5, 0.05], [2.6, 1.6, -0.25], PAL.brass, NO_BACK);
      drawText(b, 'PRIVATE. EXTREMELY.', { height: 0.1, center: [2.6, 1.6, -0.285], color: PAL.ink, maxWidth: 1.45 });
    });
    ctx.anchor('gate', [0, 0, -D / 2 - 10]);
    return ctx.finish(blockMeta(info, 'mansion', { footprint_m: [W + 19, D + 9], absurdity: 3, statue_of: 'the owner, pointing at the owner' }));
  },
};

// ----------------------------------------------------------------------------- Harrowgate Hall (landmark)

export const harrowgateHall: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_harrowgate_hall',
  name: 'Harrowgate Hall, the family estate',
  category: CAT,
  tags: ['landmark', 'story'],
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_harrowgate_hall', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const stone = shade(PAL.stoneLight, 0.1);
    const common = { material: 'stone' as const, partyWalls: true, fireEscape: 'none' as const, waterTank: false, lit, windowStyle: 'arched' as const, storeyHeight: 4.4, groundHeight: 5.0 };
    const info = addBlock(ctx, { ...common, width: 30, depth: 22, storeys: 3, bays: 7, groundFloor: 'plain', signText: '', chimneys: 4, doorOpen: options.doorOpen ?? 0, doorColor: PAL.woodDark });
    const wings: BlockInfo[] = [];
    for (const s of [-1, 1] as const) {
      ctx.scoped(s < 0 ? 'west_wing' : 'east_wing', () =>
        ctx.at([s * 26, 0, 2], 0, () => wings.push(addBlock(ctx, { ...common, width: 22, depth: 18, storeys: 3, bays: 5, groundFloor: 'plain', signText: '', chimneys: 2, windowStyle: 'square' }))),
      );
      ctx.scoped(s < 0 ? 'west_pavilion' : 'east_pavilion', () =>
        ctx.at([s * 42, 0, 0], 0, () => {
          const p = addBlock(ctx, { ...common, partyWalls: false, width: 10, depth: 24, storeys: 4, bays: 2, groundFloor: 'plain', signText: '', chimneys: 0 });
          pyramid(b, 0, p.topY, 0, 11, 25, 5.5, PAL.slate);
          slab(b, [1.0, 1.2, 1.0], [0, p.topY + 5.5, 0], stone);
          lathe(b, [[0.3, 0], [0.5, 0.4], [0, 1.0]], 6, [0, p.topY + 6.1, 0], PAL.gold);
        }),
      );
    }
    // giant portico, eight columns
    const ent = portico(ctx, { cx: 0, zFace: -11, span: 22, depth: 5.5, columns: 8, colH: 11.5, colR: 0.6, stone, text: 'AUDENTES FORTUNA JUVAT', steps: 1 });
    void ent;
    // central dome on a drum
    const domeTop = dome(ctx, 0, info.topY, 2, 7.5, CPAL.verdigris, stone, 4.0, 12);
    flagpole(b, 0, domeTop, 2, 5, PAL.velvet, PAL.gold, 2.2);
    // carriage circle with the statue plinth
    const cz = -38;
    const R = 15;
    lathe(b, [[R, 0], [R, 0.03]], 24, [0, 0, cz], CPAL.gravel, { capTop: true });
    lathe(b, [[R * 0.55, 0.03], [R * 0.55, 0.3], [R * 0.52, 0.3]], 24, [0, 0, cz], [stone, stone], { capTop: false });
    lathe(b, [[R * 0.52, 0.3], [0, 0.3]], 24, [0, 0, cz], CPAL.grass, { capTop: false });
    slabMM(b, [-4, 0, cz + R - 1], [4, 0.03, -11 - 5.5], CPAL.gravel, FACE.py);
    slabMM(b, [-3, 0, -70], [3, 0.03, cz - R + 1], CPAL.gravel, FACE.py);
    // plinth (empty, waiting for a statue the family has not agreed on) with an urn on each corner
    slabMM(b, [-2.2, 0.3, cz - 2.2], [2.2, 1.1, cz + 2.2], stone);
    slabMM(b, [-1.6, 1.1, cz - 1.6], [1.6, 4.6, cz + 1.6], PAL.stoneLight);
    slabMM(b, [-1.9, 4.6, cz - 1.9], [1.9, 5.1, cz + 1.9], stone);
    drawText(b, 'H', { height: 1.6, center: [0, 2.9, cz - 1.61], color: PAL.gold, depth: 0.04 });
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) lathe(b, [[0.2, 0], [0.4, 0.3], [0.25, 0.7], [0.35, 0.8], [0, 0.9]], 6, [dx * 1.5, 5.1, cz + dz * 1.5], PAL.gold);
    ctx.colMM([-2.2, 0, cz - 2.2], [2.2, 5.1, cz + 2.2], 'cover_high');
    ctx.col([0, 0.15, cz], [R * 1.0, 0.3, R * 1.0], 'cover_low');
    ctx.anchor('statue_plinth', [0, 5.1, cz]);
    ctx.anchor('carriage_stop', [0, 0, -11 - 6.5]);
    ctx.anchor('carriage_circle', [0, 0, cz - R + 1]);
    // forecourt: balustrades and gate piers at the far end
    for (const s of [-1, 1]) {
      fence(ctx, s < 0 ? -48 : 3.5, s < 0 ? -3.5 : 48, -70, 0, 1.2);
      ctx.at([s * 48, 0, -40], s * Math.PI / 2, () => fence(ctx, -30, 30, 0, 0, 1.2));
    }
    for (const s of [-1, 1]) {
      slabMM(b, [s * 3.5 - 0.6, 0, -70.6], [s * 3.5 + 0.6, 3.6, -69.4], stone);
      lathe(b, [[0.25, 0], [0.5, 0.4], [0.3, 0.9], [0, 1.1]], 6, [s * 3.5, 3.6, -70], PAL.gold);
      ctx.colMM([s * 3.5 - 0.6, 0, -70.6], [s * 3.5 + 0.6, 3.6, -69.4], 'cover_high');
    }
    ctx.anchor('gate', [0, 0, -71]);
    // lawns either side of the drive
    for (const s of [-1, 1]) slabMM(b, s < 0 ? [-48, 0, -70] : [3, 0, -70], s < 0 ? [-3, 0.02, -12] : [48, 0.02, -12], CPAL.grass, FACE.py);
    for (const x of [-30, -20, 20, 30]) for (const z of [-60, -45, -25]) topiary(ctx, x, z, 1.4);
    void oquad;
    return ctx.finish(meta('estate', [97, 82], 4, 'stone', info.roofY, false, {
      motto: 'AUDENTES FORTUNA JUVAT', wings: wings.length, dome_top_m: Math.round(domeTop * 10) / 10, rooms: 'nobody has counted',
    }));
  },
};

export const mansionEntries = [mansionTownhouse, mansionTurreted, mansionAbsurd, harrowgateHall];
