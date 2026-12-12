import { PAL, PartBuilder, Rng, drawText, shade } from '../../core';
import type { Vec3 } from '../../core';
import type { Ctx } from './ctx';
import {
  ALL, FACE, LEDGE, NO_BACK, board, doorLeaf, ladder, lathe, oquad, plainWindow, pyramid, rect, rectBack, slab, slabMM, wallLamp, windowF,
} from './geom';
import { AWNING_PAIRS, CPAL, SHOP_COLORS, bulletMat, matColors } from './palette';
import type { MatColors, Material } from './palette';

export type GroundFloor = 'shop' | 'bank' | 'saloon' | 'office' | 'warehouse' | 'plain';

/** Options of the parametric city block. Every field is optional when calling `addBlock`. */
export interface BlockOptions {
  /** Street frontage along X, metres. */
  width: number;
  /** Depth along Z, metres. */
  depth: number;
  /** 2 to 6, counting the ground floor. */
  storeys: number;
  /** Window bays across the front. */
  bays: number;
  material: Material;
  groundFloor: GroundFloor;
  signText: string;
  lit: boolean;
  /** Walkable ground-floor room with a counter behind the door. */
  interiorGround: boolean;
  windowStyle: 'auto' | 'arched' | 'square';
  /** 'left' is the -X corner, 'right' the +X corner. */
  cornerTower: 'none' | 'left' | 'right' | 'both';
  fireEscape: 'none' | 'front' | 'back';
  waterTank: boolean;
  chimneys: number;
  awning: boolean;
  /** Blank side walls so buildings line up into terraces. False puts windows on the sides. */
  partyWalls: boolean;
  roof: 'flat' | 'mansard';
  /** Plaque on the front parapet ('' for none). */
  parapetText: string;
  /** Big lettering on the frieze under the cornice ('' for none). */
  friezeText: string;
  /** Painted advertisement on the +X side wall (only drawn when partyWalls is false). */
  wallAd: string;
  /** Door leaves' opening angle in radians (inward). */
  doorOpen: number;
  /** Which bay the door sits in; -1 centres it. */
  doorBay: number;
  /** Warehouse only: loading doors on every floor and a hoist beam. */
  hoist: boolean;
  /** Door leaf colour; -1 picks one for the ground-floor type. */
  doorColor: number;
  /** Storefront paint colour; -1 picks one from the seed. */
  shopColor: number;
  /** Ground-floor height (0 = default for the ground-floor type). */
  groundHeight: number;
  /** Upper storey height, default 3.6. */
  storeyHeight: number;
}

export const BLOCK_DEFAULTS: BlockOptions = {
  width: 10,
  depth: 14,
  storeys: 4,
  bays: 3,
  material: 'brick_red',
  groundFloor: 'shop',
  signText: 'DRY GOODS',
  lit: false,
  interiorGround: false,
  windowStyle: 'auto',
  cornerTower: 'none',
  fireEscape: 'back',
  waterTank: true,
  chimneys: 2,
  awning: true,
  partyWalls: true,
  roof: 'flat',
  parapetText: '',
  friezeText: '',
  wallAd: '',
  doorOpen: 0,
  doorBay: -1,
  shopColor: -1,
  doorColor: -1,
  hoist: true,
  groundHeight: 0,
  storeyHeight: 3.6,
};

/** What `addBlock` reports back so type builders can add their own dressing. */
export interface BlockInfo {
  W: number;
  D: number;
  N: number;
  gH: number;
  sH: number;
  /** Top of the masonry walls (the roof deck for flat roofs, the mansard base otherwise). */
  wallTop: number;
  /** Walkable roof level. */
  roofY: number;
  /** Highest point of the main mass (parapet top or mansard top). */
  topY: number;
  doorX: number;
  doorW: number;
  doorH: number;
  bayX: number[];
  bayW: number;
  mc: MatColors;
  o: BlockOptions;
  rng: Rng;
  glass: () => number;
}

interface GFSpec {
  ow: number;
  dh: number;
  top: number;
  rd: number;
  gH: number;
  leaves: 1 | 2;
}

const GF: Record<GroundFloor, GFSpec> = {
  shop: { ow: 1.8, dh: 2.45, top: 3.0, rd: 1.0, gH: 4.4, leaves: 2 },
  saloon: { ow: 1.8, dh: 2.45, top: 3.0, rd: 1.0, gH: 4.4, leaves: 2 },
  bank: { ow: 2.0, dh: 2.8, top: 3.3, rd: 0.8, gH: 4.8, leaves: 2 },
  office: { ow: 1.6, dh: 2.4, top: 2.9, rd: 0.6, gH: 4.2, leaves: 2 },
  warehouse: { ow: 3.4, dh: 3.3, top: 3.5, rd: 0.4, gH: 4.6, leaves: 2 },
  plain: { ow: 1.2, dh: 2.35, top: 2.8, rd: 0.5, gH: 4.0, leaves: 1 },
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * The parametric city block. Builds into `ctx` (in its current frame): masonry mass, ground-floor
 * frontage with a recessed real doorway, upper windows, cornice, parapet, roof furniture, fire
 * escape, optional interior, colliders and anchors. Origin: ground, footprint centre; front is -Z.
 */
export function addBlock(ctx: Ctx, opts: Partial<BlockOptions> = {}): BlockInfo {
  const o: BlockOptions = { ...BLOCK_DEFAULTS, ...opts };
  return ctx.withMat(bulletMat(o.material), () => buildBlock(ctx, o));
}

/** Ground-floor openings a person could shoot through: [x0, x1, y0, y1] in model space. */
function groundOpenings(info: BlockInfo, xl: number, xr: number, top: number): [number, number, number, number][] {
  const { W, o, bayX, bayW, doorX, doorW } = info;
  const out: [number, number, number, number][] = [];
  const clear = (x: number, w: number) => Math.abs(x - doorX) > doorW / 2 + w / 2 + 0.25;
  if (o.groundFloor === 'shop' || o.groundFloor === 'saloon') {
    if (xl > -W / 2 + 0.6) out.push([-W / 2 + 0.6, xl - 0.15, 0.72, top - 0.12]);
    if (xr < W / 2 - 0.6) out.push([xr + 0.15, W / 2 - 0.6, 0.72, top - 0.12]);
    return out;
  }
  for (const x of bayX) {
    const w = Math.min(bayW * 0.5, o.groundFloor === 'warehouse' ? 1.3 : 1.4);
    if (!clear(x, w)) continue;
    if (o.groundFloor === 'bank') out.push([x - w / 2, x + w / 2, 1.0, 3.1 + w / 2]);
    else if (o.groundFloor === 'warehouse') out.push([x - w / 2, x + w / 2, 2.1, 3.4]);
    else out.push([x - w / 2, x + w / 2, 0.95, o.groundFloor === 'plain' ? 2.95 : 3.15]);
  }
  return out;
}

function buildBlock(ctx: Ctx, o: BlockOptions): BlockInfo {
  const rng = new Rng(Math.floor(ctx.rng.next() * 4294967296));
  const b = ctx.b;
  const W = Math.max(4, o.width);
  const D = Math.max(5, o.depth);
  const N = clamp(Math.round(o.storeys), 2, 6);
  const M = clamp(Math.round(o.bays), 1, 14);
  const gf = GF[o.groundFloor];
  const gH = o.groundHeight > 0 ? Math.max(o.groundHeight, gf.top + 0.8) : gf.gH;
  const sH = o.storeyHeight || 3.6;
  const H = gH + (N - 1) * sH;
  const mansard = o.roof === 'mansard';
  const wallTop = mansard ? H - sH : H;
  const pH = 1.0;
  const topY = mansard ? H : wallTop + pH;
  const mc = matColors(o.material);
  const castIron = o.material === 'cast_iron';
  const edge = 0.5;
  const bw = (W - 2 * edge) / M;
  const bayX = Array.from({ length: M }, (_, i) => -W / 2 + edge + bw * (i + 0.5));
  const doorX = o.doorBay >= 0 && o.doorBay < M ? bayX[o.doorBay]! : 0;
  const ow = Math.min(gf.ow, W - 1.6);
  const { dh, top, rd } = gf;
  const z0 = -D / 2;
  const lit = o.lit;
  const sc = o.shopColor >= 0 ? o.shopColor : rng.pick(SHOP_COLORS);
  const interior = o.interiorGround;
  const t = 0.3;
  const wallpaper = rng.pick([CPAL.wallpaper, CPAL.wallpaperGreen, shade(PAL.paintPink, -0.1)]);
  const sideCol = o.partyWalls ? mc.wallDark : mc.wall;
  const glass = (): number => {
    const r = rng.next();
    if (lit) return r < 0.6 ? PAL.glassLit : PAL.glassDark;
    return r < 0.22 ? PAL.glassDark : PAL.glass;
  };
  const arched = (storey: number) =>
    o.windowStyle === 'arched' || (o.windowStyle === 'auto' && (castIron || (o.material === 'stone' && storey === 1) || (o.material === 'brick_yellow' && storey === N - 1)));

  const info: BlockInfo = { W, D, N, gH, sH, wallTop, roofY: mansard ? H : wallTop, topY, doorX, doorW: ow, doorH: dh, bayX, bayW: bw, mc, o, rng, glass };

  // ---------------------------------------------------------------- ground-floor masses
  const xl = doorX - ow / 2;
  const xr = doorX + ow / 2;
  const innerFront = interior ? wallpaper : undefined;
  const openings = groundOpenings(info, xl, xr, top).sort((p, q) => p[0] - q[0]);
  // pier colliders, split around the windows: wall below and above, a thin 'window' in the wall plane
  const pier = (p0: number, p1: number) => {
    let cur = p0;
    for (const [a, c, y0, y1] of openings) {
      if (a < p0 - 1e-6 || c > p1 + 1e-6) continue;
      if (a > cur + 1e-6) ctx.colMM([cur, 0, z0], [a, gH, z0 + rd], 'wall');
      ctx.colMM([a, 0, z0], [c, y0, z0 + rd], 'wall');
      ctx.colMM([a, y0, z0], [c, y1, z0 + 0.12], 'window');
      ctx.colMM([a, y1, z0], [c, gH, z0 + rd], 'wall');
      cur = c;
    }
    if (p1 > cur + 1e-6) ctx.colMM([cur, 0, z0], [p1, gH, z0 + rd], 'wall');
  };
  if (xl > -W / 2 + 0.01) {
    slabMM(b, [-W / 2, 0, z0], [xl, gH, z0 + rd], mc.wall, ALL & ~FACE.ny & ~FACE.py, [undefined, sideCol, undefined, undefined, innerFront]);
    pier(-W / 2, xl);
  }
  if (xr < W / 2 - 0.01) {
    slabMM(b, [xr, 0, z0], [W / 2, gH, z0 + rd], mc.wall, ALL & ~FACE.ny & ~FACE.py, [sideCol, undefined, undefined, undefined, innerFront]);
    pier(xr, W / 2);
  }
  slabMM(b, [xl, top, z0], [xr, gH, z0 + rd], mc.wall, ALL & ~FACE.py, [undefined, undefined, undefined, shade(mc.wall, -0.2), innerFront]);
  ctx.colMM([xl, top, z0], [xr, gH, z0 + rd], 'wall');
  // recess: tiled floor, transom, door leaves
  slabMM(b, [xl, 0, z0], [xr, 0.03, z0 + rd], CPAL.tile, FACE.py);
  slabMM(b, [xl, dh, z0 + rd - 0.04], [xr, top, z0 + rd + 0.02], PAL.glassDark, ALL & ~FACE.ny, [undefined, undefined, undefined, undefined, undefined, lit ? PAL.glassLit : PAL.glass]);
  slabMM(b, [xl, dh - 0.06, z0 + rd - 0.07], [xr, dh + 0.04, z0 + rd + 0.03], shade(sc, -0.2));
  ctx.colMM([xl, dh, z0 + rd - 0.05], [xr, top, z0 + rd + 0.05], 'window');
  const leafCol = o.doorColor >= 0 ? o.doorColor : o.groundFloor === 'warehouse' ? PAL.woodRed : o.groundFloor === 'bank' ? PAL.woodDark : o.groundFloor === 'plain' ? rng.pick([PAL.paintNavy, PAL.paintGreen, PAL.woodDark, PAL.paintBarn]) : sc;
  const leafGlass = o.groundFloor === 'warehouse' || o.groundFloor === 'bank' ? null : lit ? PAL.glassLit : PAL.glassDark;
  if (gf.leaves === 2) {
    const lw = ow / 2;
    const L = ctx.part('door_l', doorLeaf(lw, dh, leafCol, 1, leafGlass).build('door_l'), [xl, 0, z0 + rd]);
    const R = ctx.part('door_r', doorLeaf(lw, dh, leafCol, -1, leafGlass).build('door_r'), [xr, 0, z0 + rd]);
    L.rotation.y = -o.doorOpen;
    R.rotation.y = o.doorOpen;
  } else {
    const L = ctx.part('door', doorLeaf(ow, dh, leafCol, 1, leafGlass).build('door'), [xl, 0, z0 + rd]);
    L.rotation.y = -o.doorOpen;
  }
  ctx.colMM([xl, 0, z0 + rd - 0.05], [xr, dh, z0 + rd + 0.05], 'door');

  // rear of the ground floor: solid, or a walkable room
  if (!interior) {
    slabMM(b, [-W / 2, 0, z0 + rd], [W / 2, gH, D / 2], mc.wall, FACE.px | FACE.nx | FACE.pz | FACE.nz, [sideCol, sideCol]);
    ctx.colMM([-W / 2, 0, z0 + rd], [W / 2, gH, D / 2], 'wall');
  } else {
    buildInterior(ctx, info, { xl, xr, z0, rd, t, wallpaper, sideCol, sc });
  }

  // ---------------------------------------------------------------- upper mass + roof
  const roofCol = CPAL.roofTar;
  slabMM(b, [-W / 2, gH, z0], [W / 2, wallTop, D / 2], mc.wall, ALL & ~(interior ? 0 : FACE.ny) & ~(mansard ? FACE.py : 0), [sideCol, sideCol, roofCol, CPAL.ceiling]);
  ctx.colMM([-W / 2, gH, z0], [W / 2, wallTop - 0.2, D / 2], 'wall');
  if (!mansard) {
    ctx.colMM([-W / 2, wallTop - 0.2, z0], [W / 2, wallTop, D / 2], 'roof');
  } else {
    buildMansard(ctx, info, z0);
  }

  // ---------------------------------------------------------------- front facade
  ctx.at([0, 0, z0], 0, () => {
    groundFront(ctx, info, { xl, xr, sc, top, rd });
    upperFront(ctx, info, arched);
    corniceAndParapet(ctx, info, 'front', W);
  });

  // ---------------------------------------------------------------- back facade
  ctx.at([0, 0, D / 2], Math.PI, () => {
    for (let s = 1; s < N - (mansard ? 1 : 0); s++) {
      const y0 = gH + (s - 1) * sH + 0.9;
      for (const x of bayX) plainWindow(b, x, y0, Math.min(bw * 0.45, 1.3), sH * 0.48, mc.wall, glass());
    }
    // back door and a couple of small ground windows
    rect(b, -0.55, 0, 0.55, 2.3, -0.01, shade(mc.wall, -0.45));
    rect(b, -0.47, 0, 0.47, 2.22, -0.02, PAL.woodDark);
    if (W > 7) for (const x of [-W / 4, W / 4]) plainWindow(b, x, 1.4, 1.0, 1.4, mc.wall, glass());
    slab(b, [W, 0.3, 0.12], [0, wallTop - 0.15, -0.06], mc.cornice, NO_BACK);
    if (!mansard) corniceAndParapet(ctx, info, 'back', W);
  });

  // ---------------------------------------------------------------- sides
  for (const side of [-1, 1] as const) {
    ctx.at([(side * W) / 2, 0, 0], (-side * Math.PI) / 2, () => {
      if (!o.partyWalls) {
        const n = Math.max(1, Math.round((D - 2) / 3.4));
        const sw = (D - 2) / n;
        for (let s = 1; s < N - (mansard ? 1 : 0); s++) {
          const y0 = gH + (s - 1) * sH + 0.9;
          for (let i = 0; i < n; i++) {
            const x = -D / 2 + 1 + sw * (i + 0.5);
            if (side === 1 && o.wallAd && s >= N - 2 - (mansard ? 1 : 0)) continue;
            plainWindow(b, x, y0, 1.0, sH * 0.48, mc.wall, glass());
          }
        }
        if (side === 1 && o.wallAd) {
          const y0 = Math.max(gH + 0.6, wallTop - 2 * sH + 0.6);
          const y1 = wallTop - 0.9;
          rect(b, -D / 2 + 1, y0, D / 2 - 1, y1, -0.01, shade(PAL.paintCream, -0.08));
          drawText(b, o.wallAd, { height: Math.min(1.4, (y1 - y0) * 0.45), center: [0, (y0 + y1) / 2, -0.02], color: PAL.signRed, maxWidth: D - 3 });
        }
      }
      if (!mansard) corniceAndParapet(ctx, info, side === -1 ? 'left' : 'right', D);
    });
  }

  // ---------------------------------------------------------------- roof furniture
  if (!mansard) roofFurniture(ctx, info);
  if (o.cornerTower !== 'none') {
    if (o.cornerTower === 'left' || o.cornerTower === 'both') cornerTower(ctx, info, -1);
    if (o.cornerTower === 'right' || o.cornerTower === 'both') cornerTower(ctx, info, 1);
  }
  if (o.fireEscape !== 'none' && N >= 2) {
    const front = o.fireEscape === 'front';
    ctx.at([0, 0, front ? z0 : D / 2], front ? 0 : Math.PI, () => ctx.withMat('metal', () => fireEscape(ctx, info)));
  }

  ctx.door('door', [doorX, 0, z0 - 0.7], ow, 'room');
  return info;
}

// ====================================================================== ground floor frontage

function groundFront(ctx: Ctx, info: BlockInfo, g: { xl: number; xr: number; sc: number; top: number; rd: number }): void {
  const b = ctx.b;
  const { W, gH, mc, o, rng, bayX, bayW, doorX } = info;
  const { xl, xr, sc, top } = g;
  const lit = o.lit;
  const spans: [number, number][] = [];
  if (xl > -W / 2 + 0.6) spans.push([-W / 2 + 0.45, xl]);
  if (xr < W / 2 - 0.6) spans.push([xr, W / 2 - 0.45]);
  const clearOfDoor = (x: number, w: number) => Math.abs(x - doorX) > info.doorW / 2 + w / 2 + 0.25;
  const signY = (top + gH) / 2 - 0.05;
  const signH = Math.min(1.1, gH - top - 0.25);

  // end pilasters (masonry), shared by every type
  for (const s of [-1, 1]) slab(b, [0.45, gH, 0.1], [s * (W / 2 - 0.225), gH / 2, -0.05], mc.wallDark, NO_BACK);

  if (o.groundFloor === 'shop' || o.groundFloor === 'saloon') {
    const saloon = o.groundFloor === 'saloon';
    for (const [a, c] of spans) {
      rect(b, a, 0, c, top + 0.05, -0.012, sc);
      rect(b, a + 0.12, 0.1, c - 0.12, 0.62, -0.02, shade(sc, -0.28));
      rect(b, a + 0.15, 0.72, c - 0.15, top - 0.12, -0.02, lit ? PAL.glassLit : PAL.glass);
      const n = Math.max(1, Math.round((c - a) / 1.5));
      for (let i = 1; i < n; i++) {
        const x = a + ((c - a) * i) / n;
        rect(b, x - 0.05, 0.72, x + 0.05, top - 0.12, -0.03, sc);
      }
      rect(b, a + 0.15, top - 0.55, c - 0.15, top - 0.5, -0.03, sc);
    }
    for (const s of [-1, 1]) slab(b, [0.14, top + 0.05, 0.12], [doorX + s * (info.doorW / 2 + 0.07), (top + 0.05) / 2, -0.06], shade(sc, -0.15), NO_BACK);
    const dark = saloon || rng.chance(0.5);
    const bg = saloon ? PAL.signRed : dark ? PAL.ink : PAL.paintCream;
    const fg = saloon ? PAL.signGold : dark ? PAL.signGold : PAL.signRed;
    board(b, o.signText, 0, signY, W - 1.0, signH, bg, fg, { depth: 0.14, textH: signH * 0.5, border: saloon ? PAL.signGold : undefined });
    ctx.anchor('sign', [0, signY, -0.2]);
    if (o.awning && !saloon) awning(b, W, top, rng);
    if (saloon) {
      // swinging half-doors at the front of the recess
      const lw = info.doorW / 2 - 0.03;
      for (const s of [-1, 1] as const) {
        const p = new PartBuilder();
        slab(p, [lw, 1.2, 0.05], [(s * -lw) / 2, 0, 0], PAL.woodHoney);
        rect(p, (s * -lw) / 2 - lw / 2 + 0.08, -0.45, (s * -lw) / 2 + lw / 2 - 0.08, 0.45, -0.03, PAL.woodWarm);
        ctx.part(s === -1 ? 'batwing_l' : 'batwing_r', p.build('batwing'), [doorX + (s * info.doorW) / 2, 1.25, 0.25]);
      }
      // balcony over the walk
      slab(b, [W - 0.6, 0.12, 1.4], [0, top + 0.02, -0.7], PAL.woodDark);
      slab(b, [W - 0.6, 0.06, 0.06], [0, top + 1.0, -1.37], PAL.woodHoney);
      for (let x = -W / 2 + 0.4; x <= W / 2 - 0.39; x += (W - 0.8) / Math.max(1, Math.round((W - 0.8) / 0.9))) {
        slab(b, [0.06, 0.95, 0.06], [x, top + 0.55, -1.37], PAL.woodHoney);
      }
      for (const s of [-1, 1]) slab(b, [0.14, top, 0.14], [s * (W / 2 - 0.4), top / 2, -1.3], PAL.woodDark);
      ctx.colMM([-W / 2 + 0.3, top - 0.04, -1.4], [W / 2 - 0.3, top + 0.08, 0], 'floor');
    }
  } else if (o.groundFloor === 'bank') {
    const stone = o.material === 'stone' ? shade(mc.wall, 0.08) : PAL.stoneLight;
    for (const [a, c] of spans) {
      rect(b, a, 0, c, gH, -0.012, stone);
      for (let y = 0.55; y < gH - 0.2; y += 0.55) rect(b, a, y, c, y + 0.05, -0.016, shade(stone, -0.3));
    }
    for (const x of bayX) {
      const w = Math.min(bayW * 0.5, 1.4);
      if (clearOfDoor(x, w)) windowF(b, x, 1.0, w, 2.1, { wall: stone, trim: shade(stone, 0.2), glass: info.glass(), arched: true, bars: true });
    }
    const cz = -0.45;
    for (const s of [-1, 1]) {
      lathe(b, [[0.24, 0], [0.2, top + 0.2]], 8, [doorX + s * (info.doorW / 2 + 0.45), 0, cz], shade(stone, 0.15), { capTop: false });
      slab(b, [0.6, 0.25, 0.6], [doorX + s * (info.doorW / 2 + 0.45), top + 0.32, cz], shade(stone, 0.1));
    }
    const ew = info.doorW + 1.9;
    slab(b, [ew, 0.55, 0.9], [doorX, top + 0.72, -0.45], shade(stone, 0.1), NO_BACK);
    if (o.signText) drawText(b, o.signText, { height: 0.3, center: [doorX, top + 0.72, -0.905], color: PAL.ink, maxWidth: ew - 0.3 });
    ctx.anchor('sign', [doorX, top + 0.72, -1.0]);
    for (const s of [-1, 1]) wallLamp(b, doorX + s * (info.doorW / 2 + 1.0), 2.4, lit);
  } else if (o.groundFloor === 'office' || o.groundFloor === 'plain') {
    const plain = o.groundFloor === 'plain';
    for (const [a, c] of spans) slab(b, [c - a, 0.5, 0.06], [(a + c) / 2, 0.25, -0.03], mc.base, NO_BACK);
    for (const x of bayX) {
      const w = Math.min(bayW * 0.5, 1.4);
      if (clearOfDoor(x, w)) windowF(b, x, 0.95, w, plain ? 2.0 : 2.2, { wall: mc.wall, trim: mc.trim, glass: info.glass(), blind: rng.chance(0.4) ? PAL.paintCream : undefined });
    }
    for (const s of [-1, 1]) slab(b, [0.22, top, 0.12], [doorX + s * (info.doorW / 2 + 0.11), top / 2, -0.06], mc.trim, NO_BACK);
    if (plain) {
      // door hood on brackets
      slab(b, [info.doorW + 0.8, 0.14, 0.7], [doorX, top + 0.15, -0.35], mc.trim, NO_BACK);
      for (const s of [-1, 1]) slab(b, [0.12, 0.4, 0.5], [doorX + s * (info.doorW / 2 + 0.25), top - 0.1, -0.25], mc.trim, NO_BACK);
      ctx.anchor('sign', [doorX, top + 0.3, -0.3]);
    } else {
      slab(b, [info.doorW + 0.7, 0.3, 0.16], [doorX, top + 0.15, -0.08], mc.trim, NO_BACK);
      const tw = Math.min(W - 1.4, Math.max(info.doorW + 1.6, o.signText.length * 0.3 + 0.6));
      if (o.signText) board(b, o.signText, doorX, top + 0.75, tw, 0.6, PAL.ink, PAL.signGold, { depth: 0.08, textH: 0.3 });
      ctx.anchor('sign', [doorX, top + 0.75, -0.15]);
      for (const s of [-1, 1]) wallLamp(b, doorX + s * (info.doorW / 2 + 0.6), 2.2, lit);
    }
  } else {
    // warehouse
    for (const [a, c] of spans) slab(b, [c - a, 0.6, 0.06], [(a + c) / 2, 0.3, -0.03], mc.base, NO_BACK);
    for (const x of bayX) {
      const w = Math.min(bayW * 0.5, 1.3);
      if (clearOfDoor(x, w)) windowF(b, x, 2.1, w, 1.3, { wall: mc.wall, trim: mc.trim, glass: info.glass(), bars: true, lintel: true });
    }
    slab(b, [info.doorW + 0.5, 0.35, 0.18], [doorX, top + 0.18, -0.09], PAL.iron, NO_BACK);
    if (o.signText) drawText(b, o.signText, { height: 0.42, center: [0, (top + 0.4 + gH) / 2, -0.012], color: PAL.paintCream, maxWidth: W - 1.4 });
    ctx.anchor('sign', [0, (top + 0.4 + gH) / 2, -0.1]);
  }
}

function awning(b: PartBuilder, W: number, top: number, rng: Rng): void {
  const [ca, cb] = rng.pick(AWNING_PAIRS);
  const L = 1.8;
  const drop = 0.55;
  const span = W - 0.9;
  const n = Math.max(3, Math.round(span / 0.55));
  const sw = span / n;
  const y0 = top + 0.05;
  const y1 = top + 0.05 - drop;
  for (let i = 0; i < n; i++) {
    const xa = -span / 2 + sw * i;
    const xb = xa + sw;
    const c = i % 2 ? cb : ca;
    oquad(b, [xa, y0, 0], [xb, y0, 0], [xb, y1, -L], [xa, y1, -L], c, [0, L, -drop]);
    oquad(b, [xa, y0, 0], [xb, y0, 0], [xb, y1, -L], [xa, y1, -L], shade(c, -0.25), [0, -L, drop]);
    rect(b, xa, y1 - 0.3, xb, y1, -L, c);
    rectBack(b, xa, y1 - 0.3, xb, y1, -L, shade(c, -0.25));
  }
  for (const s of [-1, 1]) slab(b, [0.04, 0.04, L], [s * (span / 2), top + 0.05 - drop / 2, -L / 2], PAL.iron, ALL, undefined);
}

function upperFront(ctx: Ctx, info: BlockInfo, arched: (s: number) => boolean): void {
  const b = ctx.b;
  const { W, N, gH, sH, wallTop, mc, o, rng, bayX, bayW, doorX } = info;
  const castIron = o.material === 'cast_iron';
  const mansard = o.roof === 'mansard';
  // band course over the ground floor
  slab(b, [W, 0.3, 0.18], [0, gH + 0.08, -0.09], mc.trim, NO_BACK);
  // corner pilasters, or cast-iron pilasters on every bay line
  if (castIron) {
    for (let i = 0; i <= bayX.length; i++) {
      const x = -W / 2 + 0.5 + bayW * i;
      slab(b, [0.32, wallTop - gH - 0.4, 0.14], [x, (gH + wallTop) / 2, -0.07], mc.trim, NO_BACK);
    }
  } else {
    for (const s of [-1, 1]) slab(b, [0.5, wallTop - gH - 0.2, 0.07], [s * (W / 2 - 0.25), (gH + wallTop) / 2, -0.035], mc.wallDark, NO_BACK);
  }
  const top = N - (mansard ? 1 : 0);
  for (let s = 1; s < top; s++) {
    const floorY = gH + (s - 1) * sH;
    const w = clamp(bayW * (castIron ? 0.68 : 0.5), 0.8, castIron ? 2.2 : 1.6);
    let h = sH * (s === top - 1 && top > 3 ? 0.46 : 0.54);
    const arch = arched(s);
    if (arch) h -= w / 2;
    for (const x of bayX) {
      if (o.groundFloor === 'warehouse' && o.hoist && Math.abs(x - doorX) < bayW / 2) {
        // loading door on every floor, under the hoist
        rect(b, x - 0.75, floorY + 0.1, x + 0.75, floorY + 2.5, -0.01, shade(mc.wall, -0.45));
        rect(b, x - 0.68, floorY + 0.1, x - 0.02, floorY + 2.45, -0.02, PAL.woodRed);
        rect(b, x + 0.02, floorY + 0.1, x + 0.68, floorY + 2.45, -0.02, PAL.woodRed);
        slab(b, [1.7, 0.1, 0.3], [x, floorY + 0.05, -0.15], PAL.stoneGrey, NO_BACK);
        continue;
      }
      windowF(b, x, floorY + 0.9, w, h, {
        wall: mc.wall,
        trim: mc.trim,
        glass: info.glass(),
        arched: arch,
        blind: rng.chance(0.35) ? rng.pick([PAL.paintCream, PAL.paintSage, shade(PAL.paintCream, -0.1)]) : undefined,
      });
    }
  }
  if (o.groundFloor === 'warehouse' && o.hoist) {
    // hoist beam at the top of the loading doors
    slab(b, [0.3, 0.3, 1.6], [doorX, wallTop - 0.35, -0.8], PAL.woodDark, NO_BACK);
    slab(b, [0.12, 0.3, 0.12], [doorX, wallTop - 0.7, -1.45], PAL.iron);
    slab(b, [0.02, wallTop - gH - 1.2, 0.02], [doorX, (gH + wallTop) / 2 - 0.25, -1.45], PAL.rope);
  }
  if (o.friezeText) {
    const dark = o.material === 'brick_red' || o.material === 'brick_brown';
    drawText(b, o.friezeText, { height: 0.42, center: [0, wallTop - 0.86, -0.012], color: dark ? PAL.paintCream : o.material === 'cast_iron' ? mc.trim : PAL.ink, maxWidth: W - 1.6 });
  }
}

/** Cornice, frieze and parapet along one face; called inside that face's facade frame. */
function corniceAndParapet(ctx: Ctx, info: BlockInfo, face: 'front' | 'back' | 'left' | 'right', len: number): void {
  const b = ctx.b;
  const { wallTop, mc, o, bayX, W } = info;
  const mansard = o.roof === 'mansard';
  const pH = 1.0;
  if (face === 'front') {
    slab(b, [len, 0.32, 0.6], [0, wallTop + 0.02, -0.3], mc.cornice, NO_BACK, [undefined, undefined, undefined, shade(mc.cornice, -0.25)]);
    slab(b, [len, 0.16, 0.2], [0, wallTop - 0.3, -0.1], mc.cornice, NO_BACK);
    for (let i = 0; i <= bayX.length; i++) {
      const x = i === 0 ? -W / 2 + 0.3 : i === bayX.length ? W / 2 - 0.3 : (bayX[i - 1]! + bayX[i]!) / 2;
      slab(b, [0.16, 0.42, 0.45], [x, wallTop - 0.35, -0.225], shade(mc.cornice, -0.1), NO_BACK);
    }
  }
  if (mansard) return;
  // parapet wall on the edge (local z 0..0.3, inside the building)
  const inset = face === 'left' || face === 'right' ? 0.3 : 0;
  const l = len - 2 * inset;
  slab(b, [l, pH, 0.3], [0, wallTop + pH / 2, 0.15], face === 'front' ? mc.wall : face === 'back' ? mc.wall : o.partyWalls ? mc.wallDark : mc.wall, ALL & ~FACE.ny);
  slab(b, [l + (inset ? 0 : 0.04), 0.1, 0.42], [0, wallTop + pH + 0.05, 0.15], mc.cornice, ALL & ~FACE.ny);
  ctx.colMM([-l / 2, wallTop, 0], [l / 2, wallTop + pH + 0.1, 0.3], 'cover_low');
  if (face === 'front' && o.parapetText) {
    const tw = Math.min(W - 1.5, o.parapetText.length * 0.42 + 1.0);
    slab(b, [tw, 0.9, 0.3], [0, wallTop + pH + 0.55, 0.15], mc.wall, ALL & ~FACE.ny);
    b.gable([tw + 0.3, 0.6, 0.42], [0, wallTop + pH + 1.3, 0.15], mc.cornice);
    drawText(b, o.parapetText, { height: 0.42, center: [0, wallTop + pH + 0.5, -0.006], color: o.material === 'brick_red' || o.material === 'brick_brown' ? PAL.paintCream : PAL.ink, maxWidth: tw - 0.3 });
    ctx.colMM([-tw / 2, wallTop + pH + 0.1, 0], [tw / 2, wallTop + pH + 1.0, 0.3], 'cover_high');
  }
}

// ====================================================================== mansard roof

function buildMansard(ctx: Ctx, info: BlockInfo, z0: number): void {
  const b = ctx.b;
  const { W, D, sH, wallTop, bayX, bayW, mc, rng } = info;
  const run = 1.2;
  const yb = wallTop + 0.18;
  const h = sH - 0.18;
  const slate = rng.pick([PAL.slate, shade(PAL.slate, -0.15), CPAL.verdigris]);
  // four sloped faces (sides stay vertical on party walls so terraces join), flat walkable top
  const si = info.o.partyWalls ? 0 : run;
  const xa = -W / 2, xb = W / 2, za = z0, zb = D / 2;
  const yt = yb + h;
  const tx0 = xa + si, tx1 = xb - si, tz0 = za + run, tz1 = zb - run;
  oquad(b, [xa, yb, za], [xb, yb, za], [tx1, yt, tz0], [tx0, yt, tz0], slate, [0, run, -h]);
  oquad(b, [xb, yb, zb], [xa, yb, zb], [tx0, yt, tz1], [tx1, yt, tz1], slate, [0, run, h]);
  oquad(b, [xa, yb, zb], [xa, yb, za], [tx0, yt, tz0], [tx0, yt, tz1], si ? slate : mc.wallDark, [-h, si, 0]);
  oquad(b, [xb, yb, za], [xb, yb, zb], [tx1, yt, tz1], [tx1, yt, tz0], si ? slate : mc.wallDark, [h, si, 0]);
  oquad(b, [tx0, yt, tz0], [tx1, yt, tz0], [tx1, yt, tz1], [tx0, yt, tz1], CPAL.roofTar, [0, 1, 0]);
  // cresting rail along the top
  slab(b, [W - 2 * si, 0.12, 0.12], [0, yb + h + 0.06, z0 + run], PAL.ironDark);
  ctx.colMM([-W / 2, yb, z0 + run * 0.5], [W / 2, yb + h - 0.2, D / 2 - run * 0.5], 'wall');
  ctx.colMM([-W / 2, yb + h - 0.2, z0 + run], [W / 2, yb + h, D / 2 - run], 'roof');
  // dormers on the front slope
  for (const x of bayX) {
    const dw = Math.min(bayW * 0.55, 1.3);
    const dz = z0 + 0.35;
    const dy0 = yb + 0.35;
    const dh = 1.7;
    slabMM(b, [x - dw / 2 - 0.12, dy0, dz], [x + dw / 2 + 0.12, dy0 + dh, dz + 1.0], mc.trim, ALL & ~FACE.ny & ~FACE.pz);
    ctx.at([0, 0, dz], 0, () => plainWindow(b, x, dy0 + 0.2, dw, dh - 0.35, mc.trim, info.glass()));
    pyramid(b, x, dy0 + dh, dz + 0.5, dw + 0.5, 1.2, 0.6, slate);
  }
}

// ====================================================================== roof furniture

function roofFurniture(ctx: Ctx, info: BlockInfo): void {
  const b = ctx.b;
  const { W, D, wallTop, mc, o, rng } = info;
  const y = wallTop;
  // roof hatch
  const hx = -W / 4;
  const hz = 0;
  slab(b, [1.0, 0.6, 1.2], [hx, y + 0.3, hz], PAL.woodDark, NO_BOTTOM_ONLY);
  slab(b, [1.1, 0.06, 1.3], [hx, y + 0.63, hz], PAL.tinRoof);
  ctx.colMM([hx - 0.5, y, hz - 0.6], [hx + 0.5, y + 0.66, hz + 0.6], 'cover_low', 'wood');
  // chimney stacks on the party-wall lines
  for (let i = 0; i < o.chimneys; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -D / 2 + 2 + ((D - 4) * (Math.floor(i / 2) + 0.5)) / Math.max(1, Math.ceil(o.chimneys / 2));
    const x = side * (W / 2 - 0.6);
    const ch = 2.0 + rng.range(-0.2, 0.4);
    slab(b, [0.8, ch, 1.4], [x, y + ch / 2, z], mc.wall, ALL & ~FACE.ny);
    slab(b, [0.95, 0.15, 1.55], [x, y + ch + 0.075, z], mc.cornice);
    for (const dz of [-0.35, 0.35]) lathe(b, [[0.16, 0], [0.12, 0.45]], 6, [x, y + ch + 0.15, z + dz], CPAL.terracotta, { capColor: PAL.coal });
    ctx.colMM([x - 0.4, y, z - 0.7], [x + 0.4, y + ch + 0.15, z + 0.7], 'cover_high');
  }
  // water tank on legs
  if (o.waterTank && W >= 6) {
    const r = Math.min(1.3, W * 0.12);
    const tx = W / 2 - r - 0.8;
    const tz = D / 2 - r - 1.0;
    const legH = 1.8;
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) slab(b, [0.14, legH, 0.14], [tx + dx * r * 0.75, y + legH / 2, tz + dz * r * 0.75], PAL.woodDark);
    slab(b, [r * 2.1, 0.12, r * 2.1], [tx, y + legH, tz], PAL.woodDark);
    lathe(b, [[r, legH + 0.06], [r, legH + 0.9], [r * 1.02, legH + 0.95], [r * 1.02, legH + 1.05], [r, legH + 1.1], [r, legH + 2.2], [r * 1.08, legH + 2.2], [0, legH + 2.9]], 8, [tx, y, tz], [PAL.woodWarm, PAL.iron, PAL.iron, PAL.iron, PAL.woodWarm, PAL.woodDark, PAL.woodDark]);
    ctx.colMM([tx - r, y, tz - r], [tx + r, y + legH + 2.9, tz + r], 'prop', 'wood');
  }
}

const NO_BOTTOM_ONLY = ALL & ~FACE.ny;

// ====================================================================== corner tower

function cornerTower(ctx: Ctx, info: BlockInfo, side: -1 | 1): void {
  const b = ctx.b;
  const { W, D, N, gH, sH, mc, o, rng } = info;
  const ts = clamp(W * 0.3, 2.6, 3.6);
  const proj = 0.35;
  const cx = side * (W / 2 - ts / 2);
  const z0 = -D / 2 - proj;
  const y0 = gH + 0.4;
  const yTop = info.topY + 2.6;
  slabMM(b, [cx - ts / 2, y0, z0], [cx + ts / 2, yTop, z0 + ts], mc.wall, ALL, [undefined, undefined, undefined, mc.trim]);
  slabMM(b, [cx - ts / 2 + 0.2, y0 - 0.5, z0 + 0.1], [cx + ts / 2 - 0.2, y0, z0 + ts - 0.1], mc.trim);
  ctx.colMM([cx - ts / 2, y0 - 0.5, z0], [cx + ts / 2, yTop, z0 + ts], 'wall');
  ctx.at([cx, 0, z0], 0, () => {
    for (let s = 1; s < N + 1; s++) {
      const fy = gH + (s - 1) * sH + 0.9;
      if (fy + 2 > yTop - 0.4) break;
      windowF(b, 0, fy, Math.min(1.1, ts * 0.38), 1.5, { wall: mc.wall, trim: mc.trim, glass: info.glass(), arched: true });
    }
    // cornice band at the tower top
    slab(b, [ts + 0.3, 0.3, 0.3], [0, yTop - 0.15, -0.15], mc.cornice, NO_BACK);
  });
  if (!o.partyWalls) {
    ctx.at([cx + (side * ts) / 2, 0, z0 + ts / 2], (-side * Math.PI) / 2, () => {
      for (let s = 1; s < N + 1; s++) {
        const fy = gH + (s - 1) * sH + 0.9;
        if (fy + 2 > yTop - 0.4) break;
        plainWindow(b, 0, fy, 0.9, 1.5, mc.wall, info.glass());
      }
    });
  }
  slab(b, [ts + 0.3, 0.3, ts + 0.3], [cx, yTop - 0.15, z0 + ts / 2], mc.cornice);
  const roofCol = rng.pick([CPAL.verdigris, PAL.slate, PAL.copper]);
  const rr = (ts / 2 + 0.1) * Math.SQRT2;
  lathe(b, [[rr, 0], [rr * 0.62, ts * 0.45], [0, ts * 1.5]], 4, [cx, yTop, z0 + ts / 2], roofCol, { phase: Math.PI / 4, capTop: false });
  lathe(b, [[0.06, 0], [0.06, 0.8], [0.18, 0.9], [0, 1.2]], 4, [cx, yTop + ts * 1.5 - 0.1, z0 + ts / 2], PAL.gold);
}

// ====================================================================== fire escape (facade frame)

function fireEscape(ctx: Ctx, info: BlockInfo): void {
  const b = ctx.b;
  const { W, N, gH, sH, wallTop, o } = info;
  const mansard = o.roof === 'mansard';
  const L = Math.min(W - 1.4, 5.2);
  const fx = 0;
  const dep = 1.2;
  const iron = PAL.ironDark;
  const levels = N - 1 - (mansard ? 1 : 0);
  if (levels < 1) return;
  for (let s = 1; s <= levels; s++) {
    const y = gH + (s - 1) * sH;
    slab(b, [L, 0.08, dep], [fx, y - 0.04, -dep / 2], iron);
    slab(b, [L, 0.05, 0.05], [fx, y + 1.0, -dep + 0.03], iron, LEDGE);
    slab(b, [L, 0.04, 0.04], [fx, y + 0.5, -dep + 0.03], iron, LEDGE);
    for (const e of [-1, 1]) {
      slab(b, [0.05, 0.05, dep], [fx + (e * L) / 2, y + 1.0, -dep / 2], iron, FACE.px | FACE.nx | FACE.py);
      slab(b, [0.05, 1.0, 0.05], [fx + (e * L) / 2, y + 0.5, -dep + 0.03], iron, FACE.px | FACE.nx | FACE.nz);
    }
    for (let x = -L / 2 + 0.5; x < L / 2 - 0.2; x += 0.5) rect(b, fx + x - 0.015, y, fx + x + 0.015, y + 1.0, -dep + 0.03, iron);
    ctx.colMM([fx - L / 2, y - 0.08, -dep], [fx + L / 2, y, 0], 'floor');
    ctx.colMM([fx - L / 2, y, -dep], [fx + L / 2, y + 1.05, -dep + 0.08], 'cover_low');
    if (s < levels) {
      const dir = s % 2 ? 1 : -1;
      const run = L - 1.0;
      const a = Math.atan2(sH, run);
      const len = Math.hypot(run, sH);
      b.box([len, 0.08, 0.6], [fx, y + sH / 2, -0.85], iron, { rot: [0, 0, dir * a] });
      const steps = Math.round(sH / 0.45);
      for (let k = 1; k < steps; k++) {
        const tx = fx - (dir * run) / 2 + (dir * run * k) / steps;
        const ty = y + (sH * k) / steps + 0.05;
        oquad(b, [tx - 0.13, ty, -1.15], [tx + 0.13, ty, -1.15], [tx + 0.13, ty, -0.55], [tx - 0.13, ty, -0.55], PAL.iron, [0, 1, 0]);
      }
      ctx.colMM([fx - run / 2, y, -1.15], [fx + run / 2, y + sH, -0.55], 'stairs');
      ctx.run('stairs', [fx - (dir * run) / 2 - dir * 0.3, y, -0.85], [fx + (dir * run) / 2 + dir * 0.3, y + sH, -0.85]);
    }
  }
  // drop ladder (retracted) from the lowest landing
  const lx = fx + L / 2 - 0.45;
  const lp = new PartBuilder();
  ladder(lp, 0, -3.0, 0, 0, iron);
  const ladderTop = gH + 1.0;
  ctx.part('fire_ladder', lp.build('fire_ladder'), [lx, ladderTop, -1.05]);
  ctx.colMM([lx - 0.3, 0, -1.2], [lx + 0.3, gH, -0.9], 'ladder');
  ctx.run('ladder', [lx, 0, -1.6], [lx, gH, -0.6], Math.PI);
  // roof ladder from the top landing over the parapet
  const yTopLanding = gH + (levels - 1) * sH;
  const roofY = info.roofY;
  const rx = fx - (levels % 2 ? 1 : -1) * (L / 2 - 0.5);
  const yEnd = mansard ? roofY + 0.9 : wallTop + 1.0 + 0.9;
  ladder(b, rx, yTopLanding, yEnd, 0.25, iron);
  for (const s of [-0.25, 0.25]) slab(b, [0.06, 0.06, 1.0], [rx + s, yEnd, 0.2], iron);
  ctx.colMM([rx - 0.3, yTopLanding, -0.4], [rx + 0.3, yEnd, -0.1], 'ladder');
  ctx.run('ladder', [rx, yTopLanding, -0.7], [rx, roofY, mansard ? 1.6 : 0.9], Math.PI);
  ctx.anchor('roof_access', [rx, roofY, mansard ? 1.6 : 0.9], Math.PI);
}

// ====================================================================== interior

function buildInterior(
  ctx: Ctx,
  info: BlockInfo,
  g: { xl: number; xr: number; z0: number; rd: number; t: number; wallpaper: number; sideCol: number; sc: number },
): void {
  const b = ctx.b;
  const { W, D, gH, mc, o, rng, doorX } = info;
  const { z0, rd, t, wallpaper, sideCol } = g;
  const zf = z0 + rd;
  const zb = D / 2 - t;
  // walls
  slabMM(b, [-W / 2, 0, zf], [-W / 2 + t, gH, D / 2], mc.wall, FACE.px | FACE.nx | FACE.pz, [wallpaper, sideCol]);
  slabMM(b, [W / 2 - t, 0, zf], [W / 2, gH, D / 2], mc.wall, FACE.px | FACE.nx | FACE.pz, [sideCol, wallpaper]);
  slabMM(b, [-W / 2 + t, 0, zb], [W / 2 - t, gH, D / 2], mc.wall, FACE.pz | FACE.nz, [undefined, undefined, undefined, undefined, mc.wall, wallpaper]);
  ctx.colMM([-W / 2, 0, zf], [-W / 2 + t, gH, D / 2], 'wall');
  ctx.colMM([W / 2 - t, 0, zf], [W / 2, gH, D / 2], 'wall');
  ctx.colMM([-W / 2 + t, 0, zb], [W / 2 - t, gH, D / 2], 'wall');
  // floor and skirting
  const floorCol = o.groundFloor === 'bank' ? CPAL.tile : CPAL.floorPlank;
  slabMM(b, [-W / 2 + t, 0, zf], [W / 2 - t, 0.05, zb], floorCol, FACE.py);
  ctx.colMM([-W / 2 + t, 0, zf], [W / 2 - t, 0.05, zb], 'floor', 'wood');
  // counter, leaving a gap on the -X side to get behind it
  const depthRoom = zb - zf;
  const zc = zf + depthRoom * 0.6;
  const cx0 = -W / 2 + t + 1.2;
  const cx1 = W / 2 - t;
  const ccx = (cx0 + cx1) / 2;
  const counterCol = o.groundFloor === 'bank' ? PAL.woodDark : o.groundFloor === 'saloon' ? PAL.woodRed : PAL.woodWarm;
  slabMM(b, [cx0, 0.05, zc - 0.3], [cx1, 1.0, zc + 0.3], counterCol, ALL & ~FACE.ny & ~FACE.px);
  slabMM(b, [cx0 - 0.05, 1.0, zc - 0.36], [cx1, 1.08, zc + 0.36], PAL.woodHoney, ALL & ~FACE.px);
  ctx.colMM([cx0, 0, zc - 0.3], [cx1, 1.08, zc + 0.3], 'cover_low', 'wood');
  if (o.groundFloor === 'bank') {
    for (let x = cx0 + 0.3; x < cx1 - 0.1; x += 0.5) slab(b, [0.04, 1.1, 0.04], [x, 1.63, zc], PAL.brass, ALL & ~FACE.ny);
    slab(b, [cx1 - cx0, 0.06, 0.06], [ccx, 2.2, zc], PAL.brass);
  }
  // shelves / back bar along the back wall
  const shelfCol = PAL.woodDark;
  if (o.groundFloor === 'bank') {
    const vx = Math.min(W / 2 - t - 1.4, 2.0);
    slabMM(b, [vx - 1.3, 0.05, zb - 0.12], [vx + 1.3, 2.7, zb], PAL.iron, ALL & ~FACE.pz & ~FACE.ny);
    ctx.colMM([vx - 1.3, 0, zb - 0.12], [vx + 1.3, 2.7, zb], 'wall', 'metal');
  } else {
  slabMM(b, [-W / 2 + t + 0.3, 0.05, zb - 0.45], [W / 2 - t - 0.3, 2.3, zb], shelfCol, ALL & ~FACE.pz & ~FACE.ny);
  ctx.colMM([-W / 2 + t + 0.3, 0, zb - 0.45], [W / 2 - t - 0.3, 2.3, zb], 'prop', 'wood');
  ctx.at([0, 0, zb - 0.45], 0, () => {
    if (o.groundFloor === 'saloon') rect(b, -W / 2 + t + 0.8, 1.3, W / 2 - t - 0.8, 2.1, -0.01, PAL.glass);
    for (let y = 0.6; y < 2.2; y += 0.55) {
      rect(b, -W / 2 + t + 0.4, y, W / 2 - t - 0.4, y + 0.04, -0.012, PAL.woodHoney);
      for (let x = -W / 2 + t + 0.6; x < W / 2 - t - 0.6; x += 0.45) {
        if (rng.chance(0.35)) continue;
        const goods = rng.pick([PAL.paintRed, PAL.paintBlue, PAL.paintMustard, PAL.canvas, PAL.paintGreen, PAL.glassDark]);
        slab(b, [0.28, 0.32, 0.25], [x, y + 0.2, -0.14], goods, NO_BACK);
      }
    }
  });
  }
  // hanging lamps
  for (const x of [-W / 4, W / 4]) {
    slab(b, [0.02, 0.8, 0.02], [x, gH - 0.4, zf + depthRoom * 0.35], PAL.ironDark);
    slab(b, [0.3, 0.3, 0.3], [x, gH - 0.95, zf + depthRoom * 0.35], o.lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
  }
  ctx.anchor('interior', [doorX, 0, zf + 1.6]);
  ctx.anchor('counter', [ccx, 0, zc - 0.8], Math.PI);
  if (o.groundFloor === 'bank') {
    // vault door set into the back wall, behind the counter
    const vp = new PartBuilder();
    lathe(vp, [[0.95, 0], [0.95, 0.25], [0.6, 0.3], [0, 0.3]], 12, [0.95, 0, 0], PAL.steel, { capTop: false });
    slab(vp, [1.0, 0.08, 0.08], [0.95, 0.36, 0], PAL.brass);
    slab(vp, [0.08, 0.08, 1.0], [0.95, 0.36, 0], PAL.brass);
    lathe(vp, [[0.12, 0.3], [0.12, 0.45]], 6, [0.95, 0, 0], PAL.brass);
    const vx = Math.min(W / 2 - t - 1.4, 2.0);
    const vz = zb - 0.12;
    // the part is a disc lying on X/Z; rotate it upright to face -Z
    const vault = ctx.part('vault_door', vp.build('vault_door'), [vx - 0.95, 1.2, vz]);
    vault.children[0]!.rotation.x = -Math.PI / 2;
    ctx.anchor('vault', [vx, 0, vz - 0.9], Math.PI);
  }
}

export type { Vec3 };
