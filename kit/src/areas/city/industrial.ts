import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import { blockMeta, meta } from './common';
import { Ctx } from './ctx';
import { clockWithHands } from './features';
import { ALL, FACE, NO_BACK, fan, lathe, oquad, plainWindow, rect, ring, slab, slabMM, smokestack } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/industrial';

/** Stack of crates as low cover. */
function crates(ctx: Ctx, x: number, z: number, n: number): void {
  const b = ctx.b;
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const s = ctx.rng.range(0.9, 1.2);
    const dx = (i % 2) * 1.2;
    const dy = i >= 2 ? s : 0;
    const c = ctx.rng.pick([PAL.woodHoney, PAL.woodWarm, PAL.woodPale]);
    slab(b, [s, s, s], [x + dx, dy + s / 2, z], c);
    rect(b, x + dx - s * 0.4, dy + s * 0.45, x + dx + s * 0.4, dy + s * 0.55, z - s / 2 - 0.005, shade(c, -0.35));
    const mn = [x + dx - s / 2, dy, z - s / 2];
    const mx = [x + dx + s / 2, dy + s, z + s / 2];
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k]!, mn[k]!);
      hi[k] = Math.max(hi[k]!, mx[k]!);
    }
  }
  ctx.colMM([lo[0]!, 0, lo[2]!], [hi[0]!, hi[1]!, hi[2]!], 'cover_low', 'wood');
}

// ----------------------------------------------------------------------------- warehouse

export const warehouse: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_warehouse',
  name: 'Warehouse',
  category: CAT,
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1.4 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_warehouse', seed);
    const info = addBlock(ctx, {
      width: 20, depth: 24, storeys: 5, bays: 6, material: 'brick_brown', groundFloor: 'warehouse', signText: 'BONDED STORES',
      friezeText: 'GILDED DELTA FORWARDING CO.', fireEscape: 'back', waterTank: true, chimneys: 2, lit: options.lit ?? false,
      doorOpen: options.doorOpen ?? 0, doorBay: 2, windowStyle: 'arched',
    });
    crates(ctx, -8, -info.D / 2 - 1.5, 3);
    crates(ctx, 5.5, -info.D / 2 - 1.2, 2);
    return ctx.finish(blockMeta(info, 'warehouse'));
  },
};

// ----------------------------------------------------------------------------- factory

export const factory: KitEntry<{ stacks: number; lit: boolean; doorSlide: number }> = {
  id: 'city_factory',
  name: 'Factory with sawtooth roof and smokestacks',
  category: CAT,
  variants: [{ id: 'three_stacks', name: 'Three stacks', options: { stacks: 3 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_factory', seed);
    ctx.mat = 'brick';
    const b = ctx.b;
    const W = 30;
    const D = 36;
    const wh = 7;
    const z0 = -D / 2;
    const brick = PAL.brickRed;
    const lit = options.lit ?? false;
    // shed walls (solid, not enterable) with tall arched windows
    slabMM(b, [-W / 2, 0, z0], [W / 2, wh, D / 2], brick, ALL & ~FACE.ny & ~FACE.py);
    slabMM(b, [-W / 2, wh - 0.01, z0], [W / 2, wh, D / 2], CPAL.roofTar, FACE.py);
    ctx.colMM([-W / 2, 0, z0], [W / 2, wh, D / 2], 'wall');
    for (const side of [-1, 1] as const) {
      ctx.at([(side * W) / 2, 0, 0], (-side * Math.PI) / 2, () => {
        for (let x = -D / 2 + 2.5; x < D / 2 - 1; x += 4) {
          plainWindow(b, x, 1.6, 2.0, 3.6, brick, lit ? PAL.glassLit : PAL.glass);
          fan(b, x, 5.2, 1.0, 3, -0.01, shade(brick, -0.5));
          fan(b, x, 5.2, 0.93, 3, -0.02, lit ? PAL.glassLit : PAL.glass);
        }
        slab(b, [D, 0.4, 0.2], [0, wh - 0.2, -0.1], shade(brick, -0.15), NO_BACK);
      });
    }
    // sawtooth roof: north lights facing the front
    const teeth = 6;
    const td = D / teeth;
    for (let i = 0; i < teeth; i++) {
      const zc = z0 + td * (i + 0.5);
      b.wedge([W, 3, td], [0, wh + 1.5, zc], PAL.tinRoof);
      ctx.at([0, 0, zc - td / 2], 0, () => {
        rect(b, -W / 2 + 0.3, wh + 0.2, W / 2 - 0.3, wh + 2.8, -0.02, lit ? PAL.glassLit : PAL.glass);
        for (let x = -W / 2 + 2; x < W / 2; x += 2) rect(b, x - 0.05, wh + 0.2, x + 0.05, wh + 2.8, -0.03, PAL.iron);
      });
      ctx.colMM([-W / 2, wh, zc - td / 2], [W / 2, wh + 1.5, zc + td / 2], 'roof', 'metal');
    }
    // front: big sliding door (part) on the left, office block in the middle
    ctx.at([0, 0, z0], 0, () => {
      rect(b, -13, 0, -7, 5.2, -0.01, shade(brick, -0.5));
      slab(b, [7, 0.2, 0.3], [-10, 5.4, -0.15], PAL.iron, NO_BACK);
      ctx.colMM([-13, 0, -0.3], [-7, 5.2, 0], 'door');
    });
    const door = new PartBuilder();
    slab(door, [6.0, 5.1, 0.12], [0, 2.55, 0], PAL.woodRed);
    for (let x = -2.5; x <= 2.51; x += 1.0) rect(door, x - 0.03, 0.1, x + 0.03, 5.0, -0.07, shade(PAL.woodRed, -0.3));
    oquad(door, [-2.9, 0.2, -0.07], [2.9, 4.9, -0.07], [2.9, 4.7, -0.07], [-2.9, 0.0, -0.07], shade(PAL.woodRed, -0.3), [0, 0, -1]);
    const dp = ctx.part('door_slide', door.build('door_slide'), [-10, 0, z0 - 0.2]);
    dp.position.x += options.doorSlide ?? 0;
    const office = ctx.scoped('', () =>
      ctx.at([4, 0, z0 - 4.5], 0, () =>
        addBlock(ctx, {
          width: 14, depth: 9, storeys: 3, bays: 4, material: 'brick_yellow', groundFloor: 'office', signText: 'OFFICE',
          friezeText: 'TERMINUS IRON & BOILER WORKS', partyWalls: false, fireEscape: 'back', waterTank: false, chimneys: 1, lit,
        }),
      ),
    );
    // boiler house and smokestacks
    const stacks = Math.max(1, Math.min(4, Math.round(options.stacks ?? 2)));
    slabMM(b, [W / 2, 0, 4], [W / 2 + 7, 5, 16], shade(brick, -0.1), ALL & ~FACE.ny);
    b.gable([7.4, 1.6, 12.4], [W / 2 + 3.5, 5.8, 10], PAL.slate, { rot: [0, Math.PI / 2, 0], endColor: shade(brick, -0.1) });
    ctx.colMM([W / 2, 0, 4], [W / 2 + 7, 5, 16], 'wall');
    for (let i = 0; i < stacks; i++) {
      const sx = W / 2 + 3.5;
      const sz = 6 + (i * 10) / Math.max(1, stacks - 1) - (stacks === 1 ? -4 : 0);
      const h = 30 - i * 2.5;
      const top = smokestack(b, sx, 0, sz, h, 1.1, brick);
      ctx.col([sx, h / 2, sz], [2.2, h, 2.2], 'wall');
      ctx.anchor(`smoke_${i + 1}`, [sx, top + 0.3, sz]);
    }
    return ctx.finish(meta('factory', [W + 7, D + 9], 1, 'brick', wh + 3, false, { roof_height_m: wh, stacks, office_roof_m: office.roofY }));
  },
};

// ----------------------------------------------------------------------------- brewery

export const brewery: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_brewery',
  name: 'Brewery',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_brewery', seed);
    const b = ctx.b;
    const lit = options.lit ?? false;
    const info = addBlock(ctx, {
      width: 14, depth: 16, storeys: 5, bays: 4, material: 'brick_red', groundFloor: 'warehouse', signText: 'LAGER & PORTER',
      friezeText: 'OLD TERMINUS BREWING CO.', fireEscape: 'back', waterTank: false, chimneys: 0, lit, windowStyle: 'arched',
      doorOpen: options.doorOpen ?? 0, cornerTower: 'left',
    });
    // low stockhouse alongside
    ctx.scoped('stockhouse', () =>
      ctx.at([15, 0, 1], 0, () =>
        addBlock(ctx, {
          width: 16, depth: 14, storeys: 2, bays: 4, material: 'brick_brown', groundFloor: 'warehouse', signText: 'STOCKHOUSE',
          fireEscape: 'none', waterTank: false, chimneys: 0, partyWalls: false, lit, hoist: false,
        }),
      ),
    );
    // brew-kettle vent cupola on the main roof and a boiler stack
    const y = info.roofY;
    slab(b, [3.6, 2.6, 3.6], [1.5, y + 1.3, 2], PAL.woodWeathered);
    for (let k = 0; k < 4; k++) ctx.at([1.5, 0, 2], (k * Math.PI) / 2, () => {
      for (let x = -1.4; x < 1.5; x += 0.35) rect(b, x - 0.1, y + 0.4, x + 0.1, y + 2.3, -1.81, PAL.woodDark);
    });
    lathe(b, [[2.7, 0], [0, 2.2]], 4, [1.5, y + 2.6, 2], PAL.copper, { phase: Math.PI / 4 });
    ctx.colMM([-0.3, y, 0.2], [3.3, y + 2.6, 3.8], 'cover_high');
    const top = smokestack(b, -5, y, 5, 9, 0.6, PAL.brickBrown);
    ctx.col([-5, y + 4.5, 5], [1.5, 9, 1.5], 'cover_high');
    ctx.anchor('smoke_1', [-5, y + top + 0.3, 5]);
    // barrels by the door
    for (let i = 0; i < 6; i++) {
      const bx = 3.2 + (i % 3) * 0.95;
      const by = i >= 3 ? 1.1 : 0;
      lathe(b, [[0.38, 0], [0.46, 0.55], [0.38, 1.1]], 8, [bx, by, -info.D / 2 - 0.9], [PAL.woodWarm, PAL.woodWarm], { capBottom: by > 0, capColor: PAL.woodDark });
    }
    ctx.colMM([2.7, 0, -info.D / 2 - 1.4], [5.6, 2.2, -info.D / 2 - 0.4], 'cover_low', 'wood');
    return ctx.finish(blockMeta(info, 'brewery', { footprint_m: [30, 16] }));
  },
};

// ----------------------------------------------------------------------------- grain elevator

export const grainElevator: KitEntry<{ lit: boolean }> = {
  id: 'city_grain_elevator',
  name: 'Grain elevator',
  category: CAT,
  build(_options = {}, seed = 1) {
    const ctx = new Ctx('city_grain_elevator', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const W = 20;
    const D = 12;
    const H = 26;
    const tin = shade(PAL.tinRoof, -0.05);
    const z0 = -D / 2;
    slabMM(b, [-W / 2, 0, z0], [W / 2, H, D / 2], tin, ALL & ~FACE.ny);
    ctx.colMM([-W / 2, 0, z0], [W / 2, H - 0.2, D / 2], 'wall');
    ctx.colMM([-W / 2, H - 0.2, z0], [W / 2, H, D / 2], 'roof');
    // corrugation ribs and the painted name
    ctx.at([0, 0, z0], 0, () => {
      for (let x = -W / 2 + 0.6; x < W / 2; x += 1.2) rect(b, x - 0.06, 0.6, x + 0.06, H - 0.3, -0.01, shade(tin, -0.15));
      rect(b, -8.5, H - 10, 8.5, H - 3, -0.015, PAL.paintBarn);
      drawText(b, 'GRAIN', { height: 4.2, center: [0, H - 6.5, -0.02], color: PAL.paintCream, maxWidth: 16 });
      rect(b, -1.6, 0, 1.6, 3.6, -0.012, PAL.woodDark);
      ctx.anchor('sign', [0, H - 6.5, -0.1]);
    });
    // head house on the roof with a gable and the leg housing
    slabMM(b, [-4, H, -3], [4, H + 7, 4], tin, ALL & ~FACE.ny);
    b.gable([8.4, 2.6, 7.4], [0, H + 8.3, 0.5], PAL.paintBarn, { endColor: tin });
    ctx.at([0, 0, -3], 0, () => {
      for (const x of [-2, 2]) plainWindow(b, x, H + 3, 1.2, 1.6, tin, PAL.glassDark);
    });
    ctx.colMM([-4, H, -3], [4, H + 7, 4], 'wall');
    // concrete-and-brick bins behind
    for (let i = 0; i < 3; i++) {
      const x = -6.5 + i * 6.5;
      lathe(b, [[3.1, 0], [3.1, 20], [2.6, 21.2]], 10, [x, 0, D / 2 + 3.2], [PAL.stoneLight, shade(PAL.stoneLight, -0.08)], { capColor: shade(PAL.stoneLight, -0.12) });
      ctx.col([x, 10.6, D / 2 + 3.2], [5.2, 21.2, 5.2], 'wall');
    }
    // conveyor gallery sloping down to a track-side loading shed on the right
    const gx0 = W / 2;
    const gx1 = W / 2 + 14;
    const gy0 = H - 3;
    const gy1 = 6;
    const len = Math.hypot(gx1 - gx0, gy0 - gy1);
    b.box([len, 2.2, 2.2], [(gx0 + gx1) / 2, (gy0 + gy1) / 2, 0], tin, { rot: [0, 0, -Math.atan2(gy0 - gy1, gx1 - gx0)] });
    for (const t of [0.35, 0.7]) {
      const px = gx0 + (gx1 - gx0) * t;
      const py = gy0 + (gy1 - gy0) * t;
      slab(b, [0.4, py - 1, 0.4], [px, (py - 1) / 2, 0], PAL.woodDark);
      ctx.col([px, (py - 1) / 2, 0], [0.4, py - 1, 0.4], 'prop');
    }
    slabMM(b, [gx1 - 2, 0, -4], [gx1 + 4, 7, 4], PAL.woodWeathered, ALL & ~FACE.ny);
    b.gable([6.4, 1.6, 8.4], [gx1 + 1, 7.8, 0], PAL.tinRoof, { rot: [0, Math.PI / 2, 0], endColor: PAL.woodWeathered });
    ctx.colMM([gx1 - 2, 0, -4], [gx1 + 4, 7, 4], 'wall');
    ctx.at([gx1 + 1, 0, -4], 0, () => rect(b, -2, 0, 2, 4.5, -0.01, PAL.woodDark));
    ctx.door('door', [0, 0, z0 - 0.8], 3.2, 'room');
    ctx.anchor('loading_spout', [gx1 + 1, 4.5, -4.5]);
    ctx.anchor('roof_access', [W / 2 - 1.0, H, -4.5]);
    // an exterior ladder up the front to the roof
    ctx.at([0, 0, z0], 0, () => {
      const lx = W / 2 - 1.0;
      for (const s of [-0.25, 0.25]) slab(b, [0.06, H + 1, 0.06], [lx + s, (H + 1) / 2, -0.3], PAL.ironDark, FACE.px | FACE.nx | FACE.nz | FACE.pz);
      for (let yy = 0.5; yy < H; yy += 0.5) rect(b, lx - 0.25, yy, lx + 0.25, yy + 0.05, -0.33, PAL.ironDark);
      ctx.colMM([lx - 0.3, 0, -0.33], [lx + 0.3, H, -0.15], 'ladder');
      ctx.run('ladder', [lx, 0, -0.9], [lx, H, 1.0], Math.PI);
    });
    return ctx.finish(meta('grain_elevator', [W + 18, D + 6.4], 7, 'metal', H, false, { bushels: 750000 }));
  },
};

// ----------------------------------------------------------------------------- gasworks gas holder

export const gasHolder: KitEntry<{ fill: number }> = {
  id: 'city_gasworks_tank',
  name: 'Gasworks gas holder (rising bell)',
  category: CAT,
  variants: [
    { id: 'empty', name: 'Nearly empty', options: { fill: 0.1 } },
    { id: 'full', name: 'Full', options: { fill: 1 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_gasworks_tank', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const R = 15;
    const frameH = 26;
    const n = 12;
    const fill = Math.max(0, Math.min(1, options.fill ?? 0.6));
    // water-tank base
    lathe(b, [[R + 0.8, 0], [R + 0.8, 3.2], [R + 1.1, 3.4], [R + 1.1, 3.7], [R - 0.2, 3.7]], 16, [0, 0, 0], [PAL.brickBrown, PAL.stoneLight, PAL.stoneLight, PAL.stoneLight], { capTop: false });
    for (let k = 0; k < 4; k++) ctx.col([0, 1.85, 0], [2 * (R + 0.8) * 0.92, 3.7, 2 * (R + 0.8) * 0.38], 'wall', (k * Math.PI) / 4, 'brick');
    // guide frame: lattice columns and two girder rings
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.sin(a) * (R + 1.2);
      const z = Math.cos(a) * (R + 1.2);
      slab(b, [0.7, frameH, 0.7], [x, frameH / 2, z], CPAL.ironGreen);
      ctx.col([x, frameH / 2, z], [0.7, frameH, 0.7], 'cover_high');
      const a1 = ((i + 1) / n) * Math.PI * 2;
      const x1 = Math.sin(a1) * (R + 1.2);
      const z1 = Math.cos(a1) * (R + 1.2);
      const segLen = Math.hypot(x1 - x, z1 - z);
      for (const gy of [frameH * 0.5, frameH - 0.4]) {
        b.box([segLen, 0.5, 0.3], [(x + x1) / 2, gy, (z + z1) / 2], CPAL.ironGreen, { rot: [0, Math.atan2(-(z1 - z), x1 - x), 0] });
      }
      // diagonal brace in each bay
      const bl = Math.hypot(segLen, frameH * 0.5 - 0.4);
      b.box([bl, 0.18, 0.18], [(x + x1) / 2, frameH * 0.75 - 0.2, (z + z1) / 2], CPAL.ironGreen, {
        rot: [0, Math.atan2(-(z1 - z), x1 - x), Math.atan2(frameH * 0.5 - 0.4, segLen) * (i % 2 ? 1 : -1)],
      });
    }
    // the bell rises with the gas it holds
    const bell = new PartBuilder();
    const bh = 14;
    lathe(bell, [[R - 0.3, 0], [R - 0.3, bh], [R - 2, bh + 1.4], [3, bh + 2.2], [0, bh + 2.3]], 16, [0, 0, 0], [shade(PAL.iron, 0.25), shade(PAL.iron, 0.1), shade(PAL.iron, 0.1), shade(PAL.iron, 0.1)]);
    lathe(bell, [[R - 0.25, bh * 0.5], [R - 0.25, bh * 0.5 + 0.3]], 16, [0, 0, 0], PAL.ironDark, { capTop: false });
    drawText(bell, 'TERMINUS GAS LIGHT CO.', { height: 1.1, center: [0, bh * 0.72, -R + 0.25], color: PAL.paintCream, maxWidth: 14 });
    const bellY = 3.7 - bh + (frameH - 3.7 - 3) * fill;
    ctx.part('bell', bell.build('bell'), [0, Math.max(0, bellY), 0]);
    ctx.col([0, Math.max(0, bellY) + (bh + 2.3) / 2, 0], [2 * (R - 0.3) * 0.75, bh + 2.3, 2 * (R - 0.3) * 0.75], 'wall');
    // valve house and a stair up the frame
    slabMM(b, [R + 2.5, 0, -3], [R + 7, 3.5, 3], PAL.brickBrown, ALL & ~FACE.ny);
    b.gable([4.9, 1.2, 6.4], [R + 4.75, 4.1, 0], PAL.slate, { rot: [0, Math.PI / 2, 0], endColor: PAL.brickBrown });
    ctx.colMM([R + 2.5, 0, -3], [R + 7, 3.5, 3], 'wall', 'brick');
    ctx.at([R + 4.75, 0, -3], 0, () => rect(b, -0.6, 0, 0.6, 2.3, -0.01, PAL.woodDark));
    ctx.door('door', [R + 4.75, 0, -3.8], 1.2, 'room');
    ctx.anchor('bell_top', [0, Math.max(0, bellY) + bh + 2.3, 0]);
    return ctx.finish(meta('gas_holder', [2 * R + 9, 2 * R + 3], 1, 'metal', frameH, false, { bell_travel_m: frameH - 6.7, fill, bell_part_moves: 'y' }));
  },
};

// ----------------------------------------------------------------------------- market hall

export const marketHall: KitEntry<{ lit: boolean; gateOpen: number }> = {
  id: 'city_market_hall',
  name: 'Market hall (walk-in, with stalls)',
  category: CAT,
  variants: [{ id: 'closed', name: 'Gates shut', options: { gateOpen: 0 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_market_hall', seed);
    ctx.mat = 'brick';
    const b = ctx.b;
    const rng = ctx.rng;
    const W = 22;
    const D = 40;
    const wh = 7.5;
    const rh = 6;
    const z0 = -D / 2;
    const brick = PAL.brickRed;
    const stone = PAL.stoneLight;
    const t = 0.5;
    const ow = 5;
    const oh = 5.5;
    // side walls with arched windows
    for (const side of [-1, 1] as const) {
      slabMM(b, side < 0 ? [-W / 2, 0, z0] : [W / 2 - t, 0, z0], side < 0 ? [-W / 2 + t, wh, D / 2] : [W / 2, wh, D / 2], brick, ALL & ~FACE.ny, side < 0 ? [CPAL.tile] : [undefined, CPAL.tile]);
      ctx.colMM(side < 0 ? [-W / 2, 0, z0] : [W / 2 - t, 0, z0], side < 0 ? [-W / 2 + t, wh, D / 2] : [W / 2, wh, D / 2], 'wall');
      ctx.at([(side * W) / 2, 0, 0], (-side * Math.PI) / 2, () => {
        for (let x = -D / 2 + 3; x < D / 2 - 2; x += 4.5) {
          plainWindow(b, x, 2.4, 2.2, 3.0, brick, PAL.glass);
          fan(b, x, 5.4, 1.1, 3, -0.01, shade(brick, -0.5));
          fan(b, x, 5.4, 1.03, 3, -0.02, PAL.glass);
        }
      });
    }
    // gable end walls: front with the arched entrance, back solid
    const gableWall = (front: boolean) => {
      const z = front ? z0 : D / 2 - t;
      slabMM(b, [-W / 2 + t, 0, z], [-ow / 2, wh, z + t], brick, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, CPAL.tile]);
      slabMM(b, [ow / 2, 0, z], [W / 2 - t, wh, z + t], brick, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, CPAL.tile]);
      ctx.colMM([-W / 2 + t, 0, z], [-ow / 2, wh, z + t], 'wall');
      ctx.colMM([ow / 2, 0, z], [W / 2 - t, wh, z + t], 'wall');
      if (front) {
        slabMM(b, [-ow / 2, oh, z], [ow / 2, wh, z + t], brick, ALL & ~FACE.py, [undefined, undefined, undefined, shade(brick, -0.3)]);
        ctx.colMM([-ow / 2, oh, z], [ow / 2, wh, z + t], 'wall');
      } else {
        slabMM(b, [-ow / 2, 0, z], [ow / 2, wh, z + t], brick, ALL & ~FACE.ny & ~FACE.py, [undefined, undefined, undefined, undefined, CPAL.tile]);
        ctx.colMM([-ow / 2, 0, z], [ow / 2, wh, z + t], 'wall');
      }
      b.gable([t, rh, W], [0, wh + rh / 2, z + t / 2], brick, { rot: [0, Math.PI / 2, 0] });
    };
    gableWall(true);
    gableWall(false);
    // front dressing: stone arch, lettering, clock in the gable
    ctx.at([0, 0, z0], 0, () => {
      ring(b, 0, oh - ow / 2 + 0.2, ow / 2, ow / 2 + 0.6, 4, -0.02, stone);
      for (const s of [-1, 1]) slab(b, [0.6, oh - ow / 2 + 0.2, 0.15], [s * (ow / 2 + 0.3), (oh - ow / 2 + 0.2) / 2, -0.075], stone, NO_BACK);
      slab(b, [W, 0.4, 0.3], [0, wh + 0.2, -0.15], stone, NO_BACK);
      drawText(b, 'MUNICIPAL MARKET', { height: 0.7, center: [0, wh - 0.55, -0.02], color: PAL.paintCream, maxWidth: W - 8 });
      clockWithHands(ctx, 0, wh + 2.4, 1.2, '');
      ctx.anchor('sign', [0, wh - 0.55, -0.1]);
    });
    // iron gates (parts) in the arch, open by default
    const gateOpen = options.gateOpen ?? 1.5;
    for (const s of [-1, 1] as const) {
      const g = new PartBuilder();
      const gw = ow / 2;
      const cx = (-s * gw) / 2;
      slab(g, [gw, 0.08, 0.06], [cx, oh - 0.6, 0], PAL.ironDark);
      slab(g, [gw, 0.08, 0.06], [cx, 0.15, 0], PAL.ironDark);
      for (let k = 0; k < 9; k++) slab(g, [0.04, oh - 0.7, 0.04], [cx - gw / 2 + 0.1 + (k * (gw - 0.2)) / 8, (oh - 0.5) / 2, 0], PAL.ironDark, FACE.nz | FACE.pz | FACE.px | FACE.nx);
      const gp = ctx.part(s < 0 ? 'gate_l' : 'gate_r', g.build('gate'), [(s * ow) / 2, 0, z0 + t / 2]);
      gp.rotation.y = s * gateOpen;
    }
    ctx.colMM([-ow / 2, 0, z0], [ow / 2, oh - 0.5, z0 + t], 'door', 'metal');
    // glazed roof on iron ribs, clerestory lantern on the ridge
    const slope = Math.atan2(rh, W / 2);
    const sl = Math.hypot(W / 2, rh);
    for (const s of [-1, 1]) {
      b.box([sl + 0.4, 0.12, D + 0.6], [(s * W) / 4, wh + rh / 2, 0], PAL.glass, { rot: [0, 0, -s * slope] });
      for (let z = z0; z <= D / 2 + 0.01; z += 4) b.box([sl + 0.5, 0.25, 0.2], [(s * W) / 4, wh + rh / 2 + 0.12, z], PAL.iron, { rot: [0, 0, -s * slope] });
    }
    slabMM(b, [-2, wh + rh - 0.4, z0], [2, wh + rh + 1.2, D / 2], PAL.glass, ALL & ~FACE.ny);
    b.gable([D, 0.8, 4.6], [0, wh + rh + 1.6, 0], PAL.tinRoof, { rot: [0, Math.PI / 2, 0] });
    for (let k = 0; k < 3; k++) ctx.colMM([-W / 2 + k * 3.4, wh + k * 1.9, z0], [W / 2 - k * 3.4, wh + (k + 1) * 1.9, D / 2], 'roof', 'glass');
    // floor, stalls
    slabMM(b, [-W / 2 + t, 0, z0 + t], [W / 2 - t, 0.04, D / 2 - t], CPAL.tile, FACE.py);
    ctx.colMM([-W / 2 + t, 0, z0 + t], [W / 2 - t, 0.04, D / 2 - t], 'floor');
    const produce = [PAL.paintRed, PAL.paintGreen, PAL.paintMustard, PAL.hay, PAL.paintPlum, 0xd98a3a];
    for (const sx of [-1, 1]) {
      for (let z = z0 + 5; z < D / 2 - 4; z += 6) {
        const x = sx * (W / 2 - 3.2);
        slab(b, [2.4, 0.95, 4.2], [x, 0.5, z], PAL.woodWarm);
        slab(b, [2.6, 0.08, 4.4], [x, 0.98, z], PAL.woodHoney);
        for (let k = -1; k <= 1; k++) slab(b, [0.8, 0.25, 1.1], [x + sx * 0.3, 1.14, z + k * 1.3], rng.pick(produce));
        for (const dz of [-2.1, 2.1]) slab(b, [0.1, 2.6, 0.1], [x - sx * 1.1, 1.3, z + dz], PAL.woodDark);
        b.box([2.8, 0.06, 4.6], [x, 2.75, z], rng.pick([CPAL.awningA, PAL.paintGreen, PAL.paintNavy]), { rot: [sx * 0, 0, sx * 0.25] });
        ctx.colMM([x - 1.2, 0, z - 2.1], [x + 1.2, 1.05, z + 2.1], 'cover_low', 'wood');
      }
    }
    ctx.door('door', [0, 0, z0 - 0.8], ow, 'room');
    ctx.anchor('interior', [0, 0, z0 + 3]);
    ctx.anchor('counter', [-(W / 2 - 3.2) + 1.9, 0, z0 + 5], -Math.PI / 2);
    return ctx.finish(meta('market_hall', [W, D], 1, 'brick', wh, true, { roof_height_m: wh, stalls: 10 }));
  },
};

export const industrialEntries = [warehouse, factory, brewery, grainElevator, gasHolder, marketHall];
