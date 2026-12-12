import { PAL, shade } from '../../core';
import type { KitEntry } from '../../core';
import { addBlock } from './block';
import type { BlockInfo, BlockOptions } from './block';
import { blockMeta, meta } from './common';
import { Ctx } from './ctx';
import { slab } from './geom';
import type { Material } from './palette';

const CAT = 'building/city/residential';

const LAUNDRY = [PAL.paintWhite, PAL.paintCream, PAL.paintBlue, PAL.paintPink, PAL.paintRed, PAL.canvas, PAL.paintSage, PAL.paintMustard];

/** Clothes pegged along a line running along local X from x0 to x1 at height y, depth z. */
function laundry(ctx: Ctx, x0: number, x1: number, y: number, z: number): void {
  const b = ctx.b;
  const rng = ctx.rng;
  slab(b, [x1 - x0, 0.025, 0.025], [(x0 + x1) / 2, y, z], PAL.rope);
  let x = x0 + 0.4;
  while (x < x1 - 0.6) {
    const w = rng.pick([0.45, 0.55, 0.9, 0.35]);
    const h = w > 0.8 ? 1.0 : rng.range(0.4, 0.7);
    if (x + w > x1 - 0.2) break;
    slab(b, [w, h, 0.03], [x + w / 2, y - h / 2, z], rng.pick(LAUNDRY));
    x += w + rng.range(0.15, 0.5);
  }
}

export interface TenementOptions extends BlockOptions {
  laundry: boolean;
}

export const tenement: KitEntry<TenementOptions> = {
  id: 'city_tenement',
  name: 'Tenement with fire escapes and washing lines',
  category: CAT,
  variants: [
    { id: 'shopfront', name: 'With corner shop', options: { groundFloor: 'shop', signText: 'DELICATESSEN' } },
    { id: 'lit', name: 'Night (lit)', options: { lit: true } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_tenement', seed);
    const o: Partial<BlockOptions> = {
      width: 12, depth: 16, storeys: 5, bays: 4, material: ctx.rng.pick<Material>(['brick_brown', 'brick_red']), groundFloor: 'plain',
      signText: '', fireEscape: 'front', chimneys: 4, waterTank: true, awning: true, windowStyle: 'square', ...options,
    };
    const info = addBlock(ctx, o);
    const { W, D, N, gH, sH } = info;
    // laundry hung over the fire-escape railings, and lines across the back yard to a pole
    if (options.laundry ?? true) {
      ctx.at([0, 0, -D / 2], 0, () => {
        for (let s = 1; s < N; s++) {
          const y = gH + (s - 1) * sH;
          if (ctx.rng.chance(0.6)) slab(ctx.b, [0.7, 0.6, 0.04], [ctx.rng.range(-1.5, 1.5), y + 0.75, -1.24], ctx.rng.pick(LAUNDRY));
        }
      });
      const poleZ = D / 2 + 6;
      slab(ctx.b, [0.2, gH + (N - 2) * sH + 1.5, 0.2], [0, (gH + (N - 2) * sH + 1.5) / 2, poleZ], PAL.woodWeathered);
      ctx.colMM([-0.1, 0, poleZ - 0.1], [0.1, gH + (N - 2) * sH + 1.5, poleZ + 0.1], 'prop', 'wood');
      for (let s = 1; s < N; s++) {
        const y = gH + (s - 1) * sH + 1.6;
        for (const x of [-W / 4, W / 4]) {
          // lines run along Z: build them in a frame turned a quarter so laundry() can work along X
          ctx.at([x * (1 - 0.15 * s), 0, D / 2], -Math.PI / 2, () => laundry(ctx, 0.1, 5.9, y, 0));
        }
        slab(ctx.b, [W / 2 + 0.4, 0.06, 0.06], [0, y, poleZ - 0.12], PAL.woodWeathered);
      }
    }
    return ctx.finish(blockMeta(info, 'tenement', { flats: (N - 1) * 4 }));
  },
};

export interface TerraceOptions {
  houses: number;
  storeys: number;
  houseWidth: number;
  depth: number;
  mansard: boolean;
  lit: boolean;
  railings: boolean;
}

function areaRailing(ctx: Ctx, info: BlockInfo): void {
  const b = ctx.b;
  const { W, D, doorX } = info;
  const z = -D / 2 - 1.3;
  const gap0 = doorX - 0.7;
  const gap1 = doorX + 0.7;
  const runs: [number, number][] = [[-W / 2, gap0], [gap1, W / 2]];
  for (const [a, c] of runs) {
    if (c - a < 0.3) continue;
    slab(b, [c - a, 0.05, 0.05], [(a + c) / 2, 1.0, z], PAL.ironDark);
    slab(b, [c - a, 0.05, 0.05], [(a + c) / 2, 0.15, z], PAL.ironDark);
    for (let x = a + 0.15; x < c - 0.05; x += 0.3) slab(b, [0.03, 0.95, 0.03], [x, 0.58, z], PAL.ironDark, 16 | 32);
    ctx.colMM([a, 0, z - 0.05], [c, 1.05, z + 0.05], 'cover_low', 'metal');
  }
  for (const x of [gap0, gap1]) {
    slab(b, [0.1, 1.25, 0.1], [x, 0.62, z], PAL.ironDark);
    slab(b, [0.16, 0.12, 0.16], [x, 1.3, z], PAL.brass);
  }
  slab(b, [W, 0.04, 1.3], [0, 0.02, -D / 2 - 0.65], shade(PAL.stoneGrey, 0.1), 4);
}

export const rowTerrace: KitEntry<TerraceOptions> = {
  id: 'city_row_terrace',
  name: 'Row-house terrace (generator)',
  category: CAT,
  tags: ['generator'],
  variants: [
    { id: 'mansard', name: 'Mansard roofs', options: { mansard: true, storeys: 4 } },
    { id: 'long', name: 'Eight houses', options: { houses: 8 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_row_terrace', seed);
    const n = Math.max(1, Math.min(12, Math.round(options.houses ?? 5)));
    const hw = options.houseWidth ?? 5.4;
    const depth = options.depth ?? 11;
    const storeys = options.storeys ?? 3;
    const mats = ctx.rng.chance(0.5) ? (['brick_red', 'brick_red', 'brick_brown'] as Material[]) : (['brick_yellow', 'brick_red', 'brick_yellow'] as Material[]);
    let last: BlockInfo | null = null;
    for (let i = 0; i < n; i++) {
      const x = -((n - 1) * hw) / 2 + i * hw;
      ctx.scoped(i === 0 ? '' : String(i + 1), () =>
        ctx.at([x, 0, 0], 0, () => {
          last = addBlock(ctx, {
            width: hw, depth, storeys, bays: 2, material: mats[i % mats.length]!, groundFloor: 'plain', signText: '',
            doorBay: i % 2, fireEscape: 'none', waterTank: false, chimneys: 2, awning: false, partyWalls: !(i === 0 || i === n - 1),
            roof: options.mansard ? 'mansard' : 'flat', lit: options.lit ?? false, windowStyle: 'square',
          });
          if (options.railings ?? true) areaRailing(ctx, last);
        }),
      );
    }
    const info = last as unknown as BlockInfo;
    return ctx.finish(meta('row_terrace', [n * hw, depth + 1.3], info.N, 'brick', info.roofY, false, { houses: n, house_width_m: hw }));
  },
};

export const residentialEntries = [tenement, rowTerrace];
