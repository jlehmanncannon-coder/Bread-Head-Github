import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import { blockMeta, meta } from './common';
import { Ctx } from './ctx';
import { clockWithHands, dome, portico } from './features';
import { ALL, FACE, NO_BACK, doorLeaf, flagpole, ladder, lathe, plainWindow, rect, slab, slabMM, smokestack, wallLamp } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/docks';

/** Mooring bollard. */
function bollard(ctx: Ctx, x: number, y: number, z: number): void {
  lathe(ctx.b, [[0.22, 0], [0.18, 0.45], [0.28, 0.5], [0.28, 0.6]], 6, [x, y, z], PAL.ironDark, { capColor: PAL.iron });
  ctx.colMM([x - 0.28, y, z - 0.28], [x + 0.28, y + 0.6, z + 0.28], 'cover_low', 'metal');
}

// ----------------------------------------------------------------------------- pier generator

export const pier: KitEntry<{ length: number; width: number; lit: boolean }> = {
  id: 'city_pier',
  name: 'Pier (generator: length)',
  category: CAT,
  tags: ['generator'],
  variants: [
    { id: 'short', name: '20 m', options: { length: 20 } },
    { id: 'long', name: '80 m', options: { length: 80 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_pier', seed);
    ctx.mat = 'wood';
    const b = ctx.b;
    const L = Math.max(8, Math.min(160, options.length ?? 40));
    const W = Math.max(4, Math.min(20, options.width ?? 8));
    const dy = 2.2;
    const lit = options.lit ?? false;
    // deck along Z; the sea end is the front (-Z), the shore end at +Z
    slabMM(b, [-W / 2, dy - 0.3, -L / 2], [W / 2, dy, L / 2], PAL.woodWeathered, ALL & ~FACE.ny, [undefined, undefined, PAL.woodHoney]);
    ctx.colMM([-W / 2, dy - 0.3, -L / 2], [W / 2, dy, L / 2], 'floor');
    // plank seams (flat lines on the deck)
    for (let x = -W / 2 + 0.6; x < W / 2; x += 0.6) slab(b, [0.03, 0.005, L], [x, dy + 0.003, 0], shade(PAL.woodHoney, -0.2), FACE.py);
    // piles and cross beams
    for (let z = -L / 2 + 0.4; z <= L / 2 - 0.39; z += 4) {
      for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) {
        lathe(b, [[0.22, -4], [0.22, dy - 0.3]], 6, [x, 0, z], PAL.woodDark, { capTop: false });
        ctx.colMM([x - 0.22, -4, z - 0.22], [x + 0.22, dy - 0.3, z + 0.22], 'prop');
      }
      slab(b, [W, 0.3, 0.3], [0, dy - 0.45, z], PAL.woodDark);
    }
    // edge timbers, bollards along both sides
    for (const s of [-1, 1]) {
      slab(b, [0.3, 0.25, L], [s * (W / 2 - 0.15), dy + 0.125, 0], PAL.woodDark);
      for (let z = -L / 2 + 3; z < L / 2 - 2; z += 8) bollard(ctx, s * (W / 2 - 0.5), dy, z);
    }
    // the sea end: lamp post, ladder down to the water, a coil of rope
    lathe(b, [[0.16, 0], [0.08, 0.4], [0.07, 3.4]], 6, [W / 2 - 0.6, dy, -L / 2 + 0.6], PAL.ironDark);
    slab(b, [0.4, 0.5, 0.4], [W / 2 - 0.6, dy + 3.65, -L / 2 + 0.6], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
    ctx.colMM([W / 2 - 0.8, dy, -L / 2 + 0.4], [W / 2 - 0.4, dy + 3.9, -L / 2 + 0.8], 'prop', 'metal');
    ctx.at([-1.0, 0, -L / 2], 0, () => {
      ladder(b, 0, -1.5, dy + 0.9, 0.1, PAL.iron);
      ctx.colMM([-0.3, -1.5, -0.13], [0.3, dy, 0], 'ladder', 'metal');
    });
    ctx.run('ladder', [-1.0, 0, -L / 2 - 0.5], [-1.0, dy, -L / 2 + 0.6]);
    lathe(b, [[0.5, 0], [0.5, 0.25], [0.2, 0.25]], 8, [1.2, dy, -L / 2 + 1.5], PAL.rope, { capTop: false });
    ctx.door('door', [0, dy, L / 2 + 0.5], W, 'outside', Math.PI);
    ctx.anchor('berth_left', [-W / 2 - 1.0, 0, -L / 4], Math.PI / 2);
    ctx.anchor('berth_right', [W / 2 + 1.0, 0, -L / 4], -Math.PI / 2);
    ctx.anchor('pier_end', [0, dy, -L / 2 + 1]);
    return ctx.finish(meta('pier', [W, L], 0, 'wood', dy, false, { deck_height_m: dy, length_m: L, note: 'Origin at water level (y = 0). Piles go to y = -4.' }));
  },
};

// ----------------------------------------------------------------------------- dock warehouse

export const dockWarehouse: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_dock_warehouse',
  name: 'Dock warehouse (transit shed)',
  category: CAT,
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1.4 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_dock_warehouse', seed);
    const b = ctx.b;
    const info = addBlock(ctx, {
      width: 30, depth: 18, storeys: 3, bays: 8, material: 'brick_brown', groundFloor: 'warehouse', signText: 'TRANSIT SHED NO. 4',
      friezeText: 'H.T. DOCK DIVISION', fireEscape: 'back', waterTank: false, chimneys: 2, lit: options.lit ?? false,
      doorOpen: options.doorOpen ?? 0, windowStyle: 'arched', doorBay: 3, storeyHeight: 4.0, partyWalls: false,
    });
    // timber loading apron with bollards, and a gaggle of crates and barrels
    slabMM(b, [-15, 0, -info.D / 2 - 4], [15, 0.06, -info.D / 2], PAL.woodWeathered, FACE.py);
    for (const x of [-12, -4, 6, 13]) bollard(ctx, x, 0, -info.D / 2 - 3.4);
    for (const [x, n] of [[-10, 3], [8, 4]] as const) {
      for (let i = 0; i < n; i++) {
        const c = ctx.rng.pick([PAL.woodHoney, PAL.woodWarm, PAL.woodPale]);
        slab(b, [1.1, 1.1, 1.1], [x + (i % 2) * 1.2, 0.55 + (i >= 2 ? 1.1 : 0), -info.D / 2 - 1.5], c);
      }
      ctx.colMM([x - 0.55, 0, -info.D / 2 - 2.05], [x + 1.75, n > 2 ? 2.2 : 1.1, -info.D / 2 - 0.95], 'cover_low', 'wood');
    }
    return ctx.finish(blockMeta(info, 'dock_warehouse', { footprint_m: [30, 22] }));
  },
};

// ----------------------------------------------------------------------------- cargo crane

export const cargoCrane: KitEntry<{ slew: number; luff: number }> = {
  id: 'city_cargo_crane',
  name: 'Steam cargo crane (slewing house and luffing jib as parts)',
  category: CAT,
  variants: [{ id: 'working', name: 'Slewed and lowered', options: { slew: 0.8, luff: 0.55 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_cargo_crane', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const ph = 3;
    // stone pedestal on the quay
    slabMM(b, [-2.5, 0, -2.5], [2.5, ph, 2.5], PAL.stoneGrey, ALL & ~FACE.ny);
    slab(b, [5.4, 0.3, 5.4], [0, ph + 0.15, 0], PAL.stoneLight);
    ctx.colMM([-2.5, 0, -2.5], [2.5, ph + 0.3, 2.5], 'wall', 'stone');
    ctx.at([0, 0, -2.5], 0, () => {
      rect(b, -0.5, 0, 0.5, 2.1, -0.01, PAL.woodDark);
      ladder(b, 1.5, 0, ph + 0.3, 0.1, PAL.iron);
    });
    ctx.colMM([1.2, 0, -2.65], [1.8, ph + 0.3, -2.5], 'ladder');
    ctx.run('ladder', [1.5, 0, -3.1], [1.5, ph + 0.3, -1.8]);
    ctx.door('door', [0, 0, -3.2], 1.0, 'room');
    // slewing house: cab, boiler, little stack. Rotates about Y.
    const house = new PartBuilder();
    slabMM(house, [-1.8, 0.3, -1.5], [1.8, 3.2, 2.6], PAL.paintBarn);
    house.gable([3.8, 0.8, 4.3], [0, 3.6, 0.55], PAL.tinRoof, { rot: [0, Math.PI / 2, 0] });
    for (const x of [-1.0, 1.0]) {
      rect(house, x - 0.4, 1.6, x + 0.4, 2.6, -1.51, PAL.glassDark);
    }
    slab(house, [3.6, 0.3, 4.4], [0, 0.15, 0.6], PAL.ironDark);
    lathe(house, [[0.7, 0.3], [0.7, 2.4], [0.5, 2.6]], 8, [0, 0, 1.6], PAL.iron);
    smokestack(house, 0.9, 3.2, 1.8, 2.2, 0.22, PAL.ironDark);
    slabMM(house, [-1.4, 0.3, 2.6], [1.4, 1.6, 3.6], PAL.ironDark);
    const slew = ctx.part('slew', house.build('slew'), [0, ph + 0.3, 0]);
    slew.rotation.y = options.slew ?? 0;
    ctx.colMM([-2.0, ph + 0.3, -1.7], [2.0, ph + 3.6, 3.6], 'wall');
    ctx.m.anchor('smoke_1', [0.9, 3.2 + 2.3, 1.8], [0, 0, 0], slew);
    ctx.m.anchor('cab', [0, 0.3, 0.2], [0, 0, 0], slew);
    // jib: lattice of two booms, pivots at the cab front, luffs about X
    const jl = 18;
    const jib = new PartBuilder();
    for (const s of [-1, 1]) {
      jib.box([0.25, 0.25, jl], [s * 0.6, 0, -jl / 2], PAL.paintMustard);
      for (let z = -1.5; z > -jl; z -= 1.5) jib.box([0.08, 0.08, 1.7], [s * 0.6, 0.35, z + 0.75], PAL.paintMustard, { rot: [0.4, 0, 0] });
    }
    for (let z = -1; z > -jl; z -= 3) jib.box([1.3, 0.12, 0.12], [0, 0, z], PAL.paintMustard);
    jib.box([0.4, 0.6, 0.6], [0, 0, -jl], PAL.ironDark);
    const luff = options.luff ?? 0.85;
    const jp = ctx.part('jib', jib.build('jib'), [0, 1.0, -1.6], slew);
    jp.rotation.x = luff;
    // hook block hangs from the jib tip; counter-rotate it to keep the rope vertical
    const hook = new PartBuilder();
    slab(hook, [0.03, 6, 0.03], [0, -3, 0], PAL.rope);
    slab(hook, [0.5, 0.6, 0.4], [0, -6.2, 0], PAL.ironDark);
    lathe(hook, [[0.08, -7.0], [0.15, -6.6], [0.08, -6.5]], 6, [0, 0, 0], PAL.iron);
    const hk = ctx.part('hook', hook.build('hook'), [0, 0, -jl], jp);
    hk.rotation.x = -luff;
    ctx.m.anchor('hook', [0, -6.9, 0], [0, 0, 0], hk);
    return ctx.finish(meta('cargo_crane', [5.4, 5.4], 1, 'metal', ph + 0.3, false, {
      jib_length_m: jl, note: 'slew rotates about Y; jib luffs about X (rotation.x, 0 = horizontal); keep hook.rotation.x = -jib.rotation.x.',
      lift_t: 15,
    }));
  },
};

// ----------------------------------------------------------------------------- lighthouse

export const lighthouse: KitEntry<{ lit: boolean; lensAngle: number }> = {
  id: 'city_lighthouse',
  name: 'Lighthouse with keeper’s cottage',
  category: CAT,
  variants: [{ id: 'lit', name: 'Lamp lit', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_lighthouse', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const lit = options.lit ?? true;
    const H = 24;
    const bands = 6;
    const prof: [number, number][] = [];
    const cols: number[] = [];
    for (let i = 0; i <= bands; i++) {
      prof.push([3.4 - (1.2 * i) / bands, (H * i) / bands]);
      if (i < bands) cols.push(i % 2 ? PAL.paintRed : PAL.paintWhite);
    }
    lathe(b, [[4.2, 0], [4.2, 0.8], [3.4, 0.8]], 10, [0, 0, 0], PAL.stoneGrey, { capTop: false });
    lathe(b, prof.map(([r, y]) => [r, y + 0.8] as [number, number]), 10, [0, 0, 0], cols, { capTop: false });
    for (let k = 0; k < 5; k++) ctx.col([0, 0.8 + H / 2, 0], [5.0, H, 2.1], 'wall', (k * Math.PI) / 5);
    const gy = H + 0.8;
    // gallery deck and railing
    lathe(b, [[2.2, 0], [3.4, 0.5], [3.4, 0.8], [0, 0.8]], 10, [0, gy, 0], PAL.ironDark, { capTop: false });
    ctx.col([0, gy + 0.6, 0], [6.4, 0.4, 6.4], 'floor', 0, 'metal');
    lathe(b, [[3.35, 1.8], [3.35, 1.9], [3.25, 1.9], [3.25, 1.8]], 10, [0, gy, 0], PAL.ironDark, { capTop: false });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      slab(b, [0.06, 1.0, 0.06], [Math.sin(a) * 3.3, gy + 1.3, Math.cos(a) * 3.3], PAL.ironDark, FACE.px | FACE.nx | FACE.pz | FACE.nz);
    }
    for (let k = 0; k < 4; k++) ctx.col([0, gy + 1.35, 0], [6.8, 1.1, 0.12], 'cover_low', (k * Math.PI) / 4, 'metal');
    // lantern room with a rotating lens (part)
    lathe(b, [[1.8, 0.8], [1.8, 1.4]], 8, [0, gy, 0], PAL.paintWhite, { capTop: false });
    lathe(b, [[1.8, 1.4], [1.8, 3.6]], 8, [0, gy, 0], lit ? 0xfff0b0 : PAL.glass, { capTop: false });
    lathe(b, [[2.1, 3.6], [1.2, 4.6], [0.3, 5.2], [0.3, 5.6], [0, 5.9]], 8, [0, gy, 0], PAL.paintRed);
    slab(b, [0.06, 1.0, 0.06], [0, gy + 6.3, 0], PAL.ironDark);
    ctx.col([0, gy + 3, 0], [3.4, 4.4, 3.4], 'wall', 0, 'glass');
    const lens = new PartBuilder();
    lathe(lens, [[0.7, 0], [0.9, 0.6], [0.7, 1.4]], 8, [0, 0, 0], lit ? PAL.lampGlow : PAL.brass);
    slab(lens, [0.05, 0.9, 2.6], [0, 0.7, 0], PAL.brass);
    const lp = ctx.part('lens', lens.build('lens'), [0, gy + 1.6, 0]);
    lp.rotation.y = options.lensAngle ?? 0;
    ctx.anchor('lamp', [0, gy + 2.3, 0]);
    ctx.anchor('gallery', [0, gy + 0.8, -2.6]);
    ctx.anchor('roof_access', [0, gy + 0.8, -2.6]);
    ctx.anchor('stairs_1_bottom', [0, 0.8, 0]);
    ctx.anchor('stairs_1_top', [0, gy + 0.8, -2.0]);
    // door, windows up the tower
    ctx.at([0, 0, -3.35], 0, () => {
      rect(b, -0.6, 0.8, 0.6, 3.1, -0.05, PAL.woodDark);
      slab(b, [1.6, 0.3, 0.4], [0, 3.3, -0.2], PAL.stoneLight, NO_BACK);
    });
    ctx.colMM([-0.6, 0.8, -3.5], [0.6, 3.1, -3.2], 'door', 'wood');
    for (let y = 8; y < H - 2; y += 6) {
      const r = 3.4 - (1.2 * (y - 0.8)) / H;
      ctx.at([0, 0, -r + 0.02], 0, () => plainWindow(b, 0, y, 0.6, 1.2, PAL.paintWhite, PAL.glassDark));
    }
    ctx.door('door', [0, 0.8, -4.4], 1.2, 'stairs');
    // keeper's cottage at the back
    slabMM(b, [-3, 0, 3.6], [3, 3, 9], PAL.paintWhite, ALL & ~FACE.ny);
    b.gable([6.4, 1.8, 5.8], [0, 3.9, 6.3], PAL.paintRed, { endColor: PAL.paintWhite });
    ctx.colMM([-3, 0, 3.6], [3, 3, 9], 'wall');
    ctx.at([3, 0, 6.3], -Math.PI / 2, () => {
      plainWindow(b, -1.5, 1.0, 0.9, 1.1, PAL.paintWhite, PAL.glassDark);
      rect(b, 0.6, 0, 1.6, 2.2, -0.02, PAL.paintGreen);
    });
    lathe(b, [[0.3, 0], [0.3, 1.2]], 6, [-2, 4.2, 7.5], PAL.brickRed);
    return ctx.finish(meta('lighthouse', [8.4, 13.2], 1, 'stone', gy + 0.8, false, { focal_height_m: gy + 2.3, range_nm: 18 }));
  },
};

// ----------------------------------------------------------------------------- customs house

export const customsHouse: KitEntry<{ lit: boolean; doorOpen: number }> = {
  id: 'city_customs_house',
  name: 'Customs house',
  category: CAT,
  variants: [{ id: 'lit', name: 'Night (lit)', options: { lit: true } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_customs_house', seed);
    const b = ctx.b;
    const info = addBlock(ctx, {
      width: 24, depth: 18, storeys: 3, bays: 7, material: 'stone', groundFloor: 'office', signText: 'DECLARATIONS',
      interiorGround: true, partyWalls: false, fireEscape: 'back', waterTank: false, chimneys: 2, lit: options.lit ?? false,
      windowStyle: 'arched', storeyHeight: 4.2, doorOpen: options.doorOpen ?? 0,
    });
    const stone = shade(PAL.stoneLight, 0.12);
    portico(ctx, { cx: 0, zFace: -info.D / 2, span: 9, depth: 3.4, columns: 4, colH: info.gH + info.sH - 0.6, colR: 0.4, stone, text: 'CUSTOM HOUSE', steps: 1 });
    // cupola with a clock and a flag on the roof
    const y = info.topY;
    slabMM(b, [-2.5, info.roofY, -2.5], [2.5, y + 3.5, 2.5], stone);
    ctx.colMM([-2.5, info.roofY, -2.5], [2.5, y + 3.5, 2.5], 'wall', 'stone');
    ctx.at([0, 0, -2.5], 0, () => clockWithHands(ctx, 0, y + 1.8, 1.1, ''));
    const top = dome(ctx, 0, y + 3.5, 0, 2.2, CPAL.verdigris, stone, 1.2, 8);
    flagpole(b, 0, top, 0, 3, PAL.paintNavy, PAL.paintWhite);
    return ctx.finish(blockMeta(info, 'customs_house', { tariffs: 'yes' }));
  },
};

// ----------------------------------------------------------------------------- steamship terminal

export const steamshipTerminal: KitEntry<{ lit: boolean; doorOpen: number; destination: string }> = {
  id: 'city_steamship_terminal',
  name: 'Steamship terminal shed (walk-in)',
  category: CAT,
  tags: ['travel'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1.4 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_steamship_terminal', seed);
    ctx.mat = 'brick';
    const b = ctx.b;
    const lit = options.lit ?? false;
    const W = 22;
    const D = 46;
    const wh = 7;
    const rh = 4.5;
    const t = 0.4;
    const z0 = -D / 2;
    const ow = 3.6;
    const dh = 3.4;
    const brick = PAL.brickRed;
    const wood = PAL.paintGreen;
    // long side walls: brick base, timber cladding, a band of windows
    for (const s of [-1, 1] as const) {
      const x0 = s < 0 ? -W / 2 : W / 2 - t;
      slabMM(b, [x0, 0, z0], [x0 + t, 1.4, D / 2], brick, ALL & ~FACE.ny);
      slabMM(b, [x0, 1.4, z0], [x0 + t, wh, D / 2], wood, ALL & ~FACE.ny, s < 0 ? [CPAL.ceiling] : [undefined, CPAL.ceiling]);
      ctx.colMM([x0, 0, z0], [x0 + t, wh, D / 2], 'wall', 'wood');
      ctx.at([(s * W) / 2, 0, 0], (-s * Math.PI) / 2, () => {
        for (let x = -D / 2 + 3; x < D / 2 - 2; x += 4) plainWindow(b, x, 4.0, 2.4, 1.8, wood, lit ? PAL.glassLit : PAL.glass);
        for (let x = -D / 2 + 1; x < D / 2; x += 0.8) rect(b, x - 0.03, 1.4, x + 0.03, 3.8, -0.01, shade(wood, -0.25));
      });
    }
    // gable ends (front has the doorway)
    for (const front of [true, false]) {
      const z = front ? z0 : D / 2 - t;
      if (front) {
        slabMM(b, [-W / 2 + t, 0, z], [-ow / 2, wh, z + t], brick, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, CPAL.ceiling]);
        slabMM(b, [ow / 2, 0, z], [W / 2 - t, wh, z + t], brick, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, CPAL.ceiling]);
        slabMM(b, [-ow / 2, dh, z], [ow / 2, wh, z + t], brick, ALL & ~FACE.ny);
        ctx.colMM([-W / 2 + t, 0, z], [-ow / 2, wh, z + t], 'wall');
        ctx.colMM([ow / 2, 0, z], [W / 2 - t, wh, z + t], 'wall');
        ctx.colMM([-ow / 2, dh, z], [ow / 2, wh, z + t], 'wall');
      } else {
        slabMM(b, [-W / 2 + t, 0, z], [W / 2 - t, wh, z + t], brick, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, undefined, CPAL.ceiling]);
        ctx.colMM([-W / 2 + t, 0, z], [W / 2 - t, wh, z + t], 'wall');
      }
      b.gable([t, rh, W], [0, wh + rh / 2, z + t / 2], brick, { rot: [0, Math.PI / 2, 0] });
    }
    // roof with a clerestory, colliders stepped up the slope
    b.gable([D + 0.2, rh + 0.1, W + 1.2], [0, wh + rh / 2, 0], PAL.slate, { rot: [0, Math.PI / 2, 0], endColor: brick });
    slabMM(b, [-1.6, wh + rh - 0.6, z0 + 2], [1.6, wh + rh + 0.9, D / 2 - 2], PAL.glass, ALL & ~FACE.ny);
    b.gable([D - 3.6, 0.6, 3.6], [0, wh + rh + 1.2, 0], PAL.tinRoof, { rot: [0, Math.PI / 2, 0] });
    for (let k = 0; k < 3; k++) ctx.colMM([-W / 2 + k * 3.6, wh + (k * rh) / 3, z0], [W / 2 - k * 3.6, wh + ((k + 1) * rh) / 3, D / 2], 'roof', 'metal');
    // front: big sign, doors (parts), lamps, a timetable board
    ctx.at([0, 0, z0], 0, () => {
      slab(b, [13, 1.6, 0.3], [0, wh + 1.2, -0.3], PAL.paintNavy);
      drawText(b, 'STEAMSHIP TERMINAL', { height: 0.8, center: [0, wh + 1.25, -0.455], color: PAL.gold, maxWidth: 12 });
      const dest = options.destination ?? 'COASTAL SERVICE - ALL POINTS NORTH';
      slab(b, [W - 6, 0.7, 0.12], [0, 5.3, -0.06], PAL.paintCream, NO_BACK);
      drawText(b, dest, { height: 0.3, center: [0, 5.3, -0.125], color: PAL.ink, maxWidth: W - 6.5 });
      slab(b, [ow + 0.6, 0.3, 0.2], [0, dh + 0.15, -0.1], PAL.stoneLight, NO_BACK);
      for (const s of [-1, 1]) wallLamp(b, s * (ow / 2 + 0.7), 2.6, lit);
      slab(b, [1.6, 2.0, 0.08], [6, 2.0, -0.04], PAL.ink, NO_BACK);
      drawText(b, 'SAILINGS', { height: 0.2, center: [6, 2.75, -0.085], color: PAL.gold, maxWidth: 1.4 });
      for (let i = 0; i < 5; i++) rect(b, 5.4, 1.2 + i * 0.28, 6.6, 1.25 + i * 0.28, -0.085, PAL.paintCream);
      ctx.anchor('sign', [0, wh + 1.2, -0.6]);
    });
    for (const s of [-1, 1] as const) {
      const leaf = doorLeaf(ow / 2, dh, PAL.woodDark, s < 0 ? 1 : -1, lit ? PAL.glassLit : PAL.glassDark);
      const p = ctx.part(s < 0 ? 'door_l' : 'door_r', leaf.build('door'), [(s * ow) / 2, 0, z0 + t / 2]);
      p.rotation.y = s * (options.doorOpen ?? 0);
    }
    ctx.colMM([-ow / 2, 0, z0 + t / 2 - 0.05], [ow / 2, dh, z0 + t / 2 + 0.05], 'door', 'wood');
    // interior: floor, ticket counter, benches, baggage
    slabMM(b, [-W / 2 + t, 0, z0 + t], [W / 2 - t, 0.05, D / 2 - t], CPAL.floorPlank, FACE.py);
    ctx.colMM([-W / 2 + t, 0, z0 + t], [W / 2 - t, 0.05, D / 2 - t], 'floor', 'wood');
    slabMM(b, [3, 0.05, z0 + 6], [W / 2 - t, 1.1, z0 + 6.7], PAL.woodWarm);
    ctx.colMM([3, 0, z0 + 6], [W / 2 - t, 1.1, z0 + 6.7], 'cover_low', 'wood');
    for (let i = 0; i < 4; i++) {
      const z = z0 + 10 + i * 3;
      slab(b, [5, 0.5, 0.6], [-5, 0.3, z], PAL.woodHoney);
      ctx.colMM([-7.5, 0, z - 0.3], [-2.5, 0.9, z + 0.3], 'cover_low', 'wood');
    }
    for (let i = 0; i < 5; i++) {
      const c = ctx.rng.pick([PAL.leather, PAL.leatherDark, PAL.canvas, PAL.velvet]);
      slab(b, [0.9, 0.6, 0.5], [4 + (i % 3) * 1.0, 0.35 + Math.floor(i / 3) * 0.6, D / 2 - 6], c);
    }
    ctx.colMM([3.5, 0, D / 2 - 6.3], [6.5, 1.25, D / 2 - 5.7], 'cover_low', 'cloth');
    // the quay side (+X): covered gangway platform
    slabMM(b, [W / 2, 0, -8], [W / 2 + 5, 1.4, 8], PAL.woodWeathered, ALL & ~FACE.ny);
    ctx.colMM([W / 2, 0, -8], [W / 2 + 5, 1.4, 8], 'floor', 'wood');
    b.box([5.6, 0.15, 16.4], [W / 2 + 2.6, 5.2, 0], PAL.slate, { rot: [0, 0, -0.12] });
    for (const z of [-7.6, 0, 7.6]) slab(b, [0.2, 3.8, 0.2], [W / 2 + 4.6, 3.3, z], PAL.ironDark);
    ctx.at([W / 2, 0, 0], -Math.PI / 2, () => {
      rect(b, -1.5, 1.4, 1.5, 4, -0.02, PAL.woodDark);
      slab(b, [3.6, 0.6, 0.1], [0, 4.4, -0.05], PAL.paintRed, NO_BACK);
      drawText(b, 'BOARDING', { height: 0.3, center: [0, 4.4, -0.11], color: PAL.paintCream, maxWidth: 3.3 });
    });
    for (let k = 0; k < 6; k++) slab(b, [0.3, 0.2, 2.0], [W / 2 + 5.15 + k * 0.3, 1.3 - k * 0.22, -5], PAL.woodWeathered);
    ctx.colMM([W / 2 + 5, 0, -6], [W / 2 + 6.8, 1.4, -4], 'stairs', 'wood');
    ctx.run('stairs', [W / 2 + 7.3, 0, -5], [W / 2 + 4.5, 1.4, -5], Math.PI / 2);
    ctx.anchor('gangway', [W / 2 + 5, 1.4, 0], -Math.PI / 2);
    ctx.door('door', [0, 0, z0 - 0.8], ow, 'room');
    ctx.anchor('interior', [0, 0, z0 + 3]);
    ctx.anchor('counter', [7, 0, z0 + 5.2], Math.PI);
    return ctx.finish(meta('steamship_terminal', [W + 7, D], 1, 'brick', wh, true, {
      roof_height_m: wh, ridge_height_m: wh + rh, route: 'sea route to the next city (Phase 6)',
    }));
  },
};

export const dockEntries = [pier, dockWarehouse, cargoCrane, lighthouse, customsHouse, steamshipTerminal];
