/** Hand-made worlds for the nav tests: samplers and collider sets with known answers. */
import type { NavBox, NavGroundSample, NavHeightSampler, NavTileContents, NavAnchor, NavCrossing } from '../../src/nav/ports';

export const flat =
  (y = 10, surface = 0): NavHeightSampler =>
  (_x, _z, out: NavGroundSample) => {
    out.height_m = y;
    out.waterDepth_m = 0;
    out.surface = surface;
  };

/** Gentle rolling prairie with a few steep knolls (deterministic, sin-free so it is cheap and exact). */
export const prairie: NavHeightSampler = (x, z, out) => {
  const u = x * 0.02;
  const v = z * 0.017;
  const fu = u - Math.floor(u);
  const fv = v - Math.floor(v);
  const bump = 4 * fu * (1 - fu) * 4 * fv * (1 - fv);
  out.height_m = 50 + bump * 3 + x * 0.01;
  out.waterDepth_m = 0;
  out.surface = Math.abs(z - 40) < 3 ? 1 : 0;
};

/** A river running north-south at x in [xr - w/2, xr + w/2], depth `depth` at the centre, shallow (`fordDepth`) near z = fordZ. */
export function river(xr: number, w: number, depth: number, fordZ: number, fordDepth: number, y = 20): NavHeightSampler {
  return (x, z, out) => {
    const d = Math.abs(x - xr);
    out.surface = 0;
    if (d < w / 2) {
      const t = 1 - d / (w / 2);
      const dep = Math.abs(z - fordZ) < 3 ? fordDepth : depth;
      out.height_m = y - dep * Math.min(1, t * 2);
      out.waterDepth_m = y - out.height_m;
    } else {
      out.height_m = y;
      out.waterDepth_m = 0;
    }
  };
}

/** A slope rising along +x at `deg` degrees between x0 and x1. */
export function ramp(x0: number, x1: number, grade: number, y = 0): NavHeightSampler {
  return (x, _z, out) => {
    out.height_m = y + Math.max(0, Math.min(x, x1) - x0) * grade;
    out.waterDepth_m = 0;
    out.surface = 0;
  };
}

/** Axis-aligned box from min/max corners. */
export function box(min: [number, number, number], max: [number, number, number], tag: string, extra: Partial<NavBox> = {}): NavBox {
  return {
    cx: (min[0] + max[0]) / 2,
    cy: (min[1] + max[1]) / 2,
    cz: (min[2] + max[2]) / 2,
    sx: max[0] - min[0],
    sy: max[1] - min[1],
    sz: max[2] - min[2],
    yaw: 0,
    tag,
    ...extra,
  };
}

export function contents(boxes: NavBox[], anchors: NavAnchor[] = [], crossings: NavCrossing[] = [], inSettlement = false): NavTileContents {
  return { boxes, anchors, crossings, inSettlement };
}

/** A wall running north-south at x = wx (0.2 m thick) across the whole tile, with a door gap of `gap` m at z = dz. */
export function wallWithDoor(wx: number, y: number, dz: number, gap: number, door?: Partial<NavBox>, z0 = 0, z1 = 64): NavBox[] {
  const out: NavBox[] = [
    box([wx - 0.1, y, z0], [wx + 0.1, y + 3, dz - gap / 2], 'wall'),
    box([wx - 0.1, y, dz + gap / 2], [wx + 0.1, y + 3, z1], 'wall'),
  ];
  if (door) out.push(box([wx - 0.05, y, dz - gap / 2], [wx + 0.05, y + 2.2, dz + gap / 2], 'door', door));
  return out;
}

/**
 * A two-storey building, 10 × 8 m, at (bx, bz) min corner, ground y. Ground floor slab, upper floor slab at 3 m with a
 * stairwell, a straight stair of 15 steps along +x on the west side, a flat roof at 6 m, walls with a front door on the
 * north side (z = bz) at x = bx + 5.
 */
export function twoStorey(bx: number, bz: number, y: number, opts: { ladderToRoof?: boolean; doorState?: 'open' | 'closed' | 'locked' } = {}): { boxes: NavBox[]; anchors: NavAnchor[] } {
  const W = 10;
  const D = 8;
  const H = 3;
  const t = 0.2;
  const boxes: NavBox[] = [];
  // walls (north wall split for the door)
  boxes.push(box([bx, y, bz], [bx + 4.4, y + 2 * H, bz + t], 'wall'));
  boxes.push(box([bx + 5.6, y, bz], [bx + W, y + 2 * H, bz + t], 'wall'));
  boxes.push(box([bx + 4.4, y + 2.3, bz], [bx + 5.6, y + 2 * H, bz + t], 'wall')); // lintel
  boxes.push(box([bx + 4.4, y, bz + 0.05], [bx + 5.6, y + 2.2, bz + 0.15], 'door', { id: 'house:door_front', doorState: opts.doorState ?? 'closed' }));
  boxes.push(box([bx, y, bz + D - t], [bx + W, y + 2 * H, bz + D], 'wall'));
  boxes.push(box([bx, y, bz], [bx + t, y + 2 * H, bz + D], 'wall'));
  boxes.push(box([bx + W - t, y, bz], [bx + W, y + 2 * H, bz + D], 'wall'));
  // ground slab
  boxes.push(box([bx, y, bz], [bx + W, y + 0.15, bz + D], 'floor'));
  // upper floor (top at y + 3.15) with a stairwell over x in [bx+0.2, bx+5.5], z in [bz+0.2, bz+1.6]
  boxes.push(box([bx + 5.5, y + H, bz + t], [bx + W - t, y + H + 0.15, bz + D - t], 'floor'));
  boxes.push(box([bx + t, y + H, bz + 1.6], [bx + 5.5, y + H + 0.15, bz + D - t], 'floor'));
  // stairs: 15 thin step slabs (0.2 m rise, 0.3 m run) along +x from x = bx+1.0 to bx+5.5, 1.4 m wide
  for (let k = 0; k < 15; k++) {
    const x0 = bx + 1.0 + k * 0.3;
    const top = y + 0.15 + (k + 1) * 0.2;
    boxes.push(box([x0, top - 0.05, bz + t], [x0 + 0.3, top, bz + 1.6], 'stairs'));
  }
  // flat roof
  boxes.push(box([bx, y + 2 * H, bz], [bx + W, y + 2 * H + 0.2, bz + D], 'roof'));
  const anchors: NavAnchor[] = [];
  if (opts.ladderToRoof) {
    // exterior ladder on the east wall
    boxes.push(box([bx + W, y, bz + 3.7], [bx + W + 0.1, y + 2 * H + 0.2, bz + 4.3], 'ladder'));
  }
  return { boxes, anchors };
}

export type { NavBox };

import { Rng } from '../../src/core';

/** A one-storey building with walls, a door gap with a door collider, floor slab, roof, porch. */
export function shack(bx: number, bz: number, y: number, w: number, d: number, id: string, doorState: 'open' | 'closed' | 'locked' = 'closed'): NavBox[] {
  const t = 0.2;
  const H = 3.2;
  const dx = bx + w / 2;
  const out: NavBox[] = [
    box([bx, y, bz], [dx - 0.6, y + H, bz + t], 'wall'),
    box([dx + 0.6, y, bz], [bx + w, y + H, bz + t], 'wall'),
    box([dx - 0.6, y + 2.3, bz], [dx + 0.6, y + H, bz + t], 'wall'),
    box([dx - 0.6, y, bz + 0.05], [dx + 0.6, y + 2.2, bz + 0.15], 'door', { id: `${id}:door`, doorState }),
    box([bx, y, bz + d - t], [bx + w, y + H, bz + d], 'wall'),
    box([bx, y, bz], [bx + t, y + H, bz + d], 'wall'),
    box([bx + w - t, y, bz], [bx + w, y + H, bz + d], 'wall'),
    box([bx, y, bz], [bx + w, y + 0.2, bz + d], 'floor'),
    box([bx - 0.3, y + H, bz - 0.3], [bx + w + 0.3, y + H + 0.25, bz + d + 0.3], 'roof'),
    // porch boards and its roof on posts
    box([bx, y, bz - 2], [bx + w, y + 0.3, bz], 'floor'),
    box([bx, y + 2.6, bz - 2], [bx + w, y + 2.7, bz], 'roof'),
    box([bx, y, bz - 2], [bx + 0.15, y + 2.6, bz - 1.85], 'prop'),
    box([bx + w - 0.15, y, bz - 2], [bx + w, y + 2.6, bz - 1.85], 'prop'),
  ];
  // furniture inside
  out.push(box([bx + 1, y + 0.2, bz + d - 1.5], [bx + 2.2, y + 1.0, bz + d - 0.7], 'flippable'));
  out.push(box([bx + w - 2.5, y + 0.2, bz + 1], [bx + w - 0.4, y + 1.1, bz + 1.6], 'cover_low'));
  return out;
}

/** A small town block for one 64 m tile: a street, 6 shacks, crates, barrels, a trough and a fence. */
export function townBlock(tx: number, tz: number, y: number, seed = 1): NavBox[] {
  const rng = new Rng(seed);
  const x0 = tx * 64;
  const z0 = tz * 64;
  const out: NavBox[] = [];
  for (let k = 0; k < 3; k++) {
    out.push(...shack(x0 + 4 + k * 20, z0 + 10, y, 12, 9, `n${k}`));
    out.push(...shack(x0 + 4 + k * 20, z0 + 44, y, 12, 9, `s${k}`));
  }
  for (let k = 0; k < 14; k++) {
    const cx = x0 + 4 + rng.range(0, 56);
    const cz = z0 + 24 + rng.range(0, 16);
    const kind = rng.int(0, 2);
    if (kind === 0) out.push(box([cx, y, cz], [cx + 1, y + 1, cz + 1], 'cover_low'));
    else if (kind === 1) out.push(box([cx, y, cz], [cx + 0.6, y + 1.0, cz + 0.6], 'prop'));
    else out.push({ cx, cy: y + 0.45, cz, sx: 2.4, sy: 0.9, sz: 0.6, yaw: rng.range(0, 3.14), tag: 'cover_low' });
  }
  // a fence along the east edge with a gate
  out.push(box([x0 + 62, y, z0 + 20], [x0 + 62.1, y + 1.1, z0 + 30], 'cover_low'));
  out.push(box([x0 + 62, y, z0 + 32], [x0 + 62.1, y + 1.1, z0 + 42], 'cover_low'));
  return out;
}

/** A dense city block: a grid of 2 to 3 storey buildings with stairs, interior walls and lots of clutter. */
export function cityBlock(tx: number, tz: number, y: number, seed = 7): NavBox[] {
  const rng = new Rng(seed);
  const x0 = tx * 64;
  const z0 = tz * 64;
  const out: NavBox[] = [];
  let id = 0;
  for (let gx = 0; gx < 4; gx++) {
    for (let gz = 0; gz < 4; gz++) {
      const bx = x0 + 2 + gx * 15.5;
      const bz = z0 + 2 + gz * 15.5;
      const storeys = rng.int(2, 3);
      const W = 12;
      const D = 11;
      const t = 0.25;
      const H = 3.2;
      const Ht = storeys * H;
      const dx = bx + W / 2;
      out.push(box([bx, y, bz], [dx - 0.7, y + Ht, bz + t], 'wall'));
      out.push(box([dx + 0.7, y, bz], [bx + W, y + Ht, bz + t], 'wall'));
      out.push(box([dx - 0.7, y + 2.4, bz], [dx + 0.7, y + Ht, bz + t], 'wall'));
      out.push(box([dx - 0.7, y, bz + 0.05], [dx + 0.7, y + 2.3, bz + 0.2], 'door', { id: `c${id}:door`, doorState: 'closed' }));
      out.push(box([bx, y, bz + D - t], [bx + W, y + Ht, bz + D], 'wall'));
      out.push(box([bx, y, bz], [bx + t, y + Ht, bz + D], 'wall'));
      out.push(box([bx + W - t, y, bz], [bx + W, y + Ht, bz + D], 'wall'));
      // windows on the front (glass in the wall plane)
      for (let k = 0; k < 4; k++) out.push(box([bx + 1 + k * 2.8, y + 1, bz], [bx + 2 + k * 2.8, y + 2, bz + t], 'window'));
      out.push(box([bx, y, bz], [bx + W, y + 0.15, bz + D], 'floor'));
      // interior wall with a doorway
      out.push(box([bx + 6, y, bz + t], [bx + 6.15, y + H, bz + 4], 'wall'));
      out.push(box([bx + 6, y, bz + 5.2], [bx + 6.15, y + H, bz + D - t], 'wall'));
      for (let s = 1; s < storeys; s++) {
        const fy = y + s * H;
        out.push(box([bx + 4, fy, bz + t], [bx + W - t, fy + 0.15, bz + D - t], 'floor'));
        out.push(box([bx + t, fy, bz + 2.0], [bx + 4, fy + 0.15, bz + D - t], 'floor'));
        // a stair run along +x from bx+0.4 in the stairwell (z from bz+0.25 to bz+2.0)
        const steps = Math.round(H / 0.2);
        const run = 3.6 / steps;
        for (let k = 0; k < steps; k++) {
          const sx0 = bx + 0.4 + k * run;
          const top = fy - H + 0.15 + (k + 1) * 0.2;
          out.push(box([sx0, top - 0.05, bz + 0.25], [sx0 + run, top, bz + 2.0], 'stairs'));
        }
      }
      out.push(box([bx - 0.2, y + Ht, bz - 0.2], [bx + W + 0.2, y + Ht + 0.3, bz + D + 0.2], 'roof'));
      out.push(box([bx - 0.2, y + Ht + 0.3, bz - 0.2], [bx + W + 0.2, y + Ht + 1.0, bz], 'cover_low')); // parapet
      // clutter inside and outside
      for (let k = 0; k < 10; k++) {
        const px = bx + 0.6 + rng.range(0, W - 2);
        const pz = bz + 2.5 + rng.range(0, D - 3.5);
        out.push(box([px, y + 0.15, pz], [px + rng.range(0.4, 1.2), y + 0.15 + rng.range(0.4, 1.2), pz + rng.range(0.4, 1.2)], rng.chance(0.5) ? 'prop' : 'cover_low'));
      }
      for (let k = 0; k < 4; k++) {
        const px = bx + rng.range(0, W);
        const pz = bz - rng.range(1.5, 3);
        out.push(box([px, y, pz], [px + 0.7, y + 1, pz + 0.7], 'cover_low'));
      }
      id++;
    }
  }
  return out;
}

import { Navigator, type NavigatorOptions } from '../../src/nav/navigator';
import { buildNavTile } from '../../src/nav/tileBuild';
import type { NavHeightSampler as Sampler } from '../../src/nav/ports';
import type { P3 } from '../../src/nav/types';

/** A navigator with tiles built from (tx, tz, boxes) entries over one sampler. */
export function navWith(sampler: Sampler, tiles: { tx: number; tz: number; boxes?: NavBox[]; anchors?: NavAnchor[]; crossings?: NavCrossing[]; settled?: boolean }[], opts: NavigatorOptions = {}): Navigator {
  const nav = new Navigator(opts);
  for (const t of tiles) nav.addTile(buildNavTile({ tx: t.tx, tz: t.tz, contents: contents(t.boxes ?? [], t.anchors ?? [], t.crossings ?? [], t.settled ?? false) }, sampler));
  return nav;
}

/** Request a path and run the service until it settles. */
export function pathNow(nav: Navigator, start: P3, goal: P3, profile = 'foot', extra: Record<string, unknown> = {}) {
  const id = nav.requestPath({ start, goal, profile, ...extra });
  nav.runUntilIdle();
  return { id, status: nav.status(id)!, corridor: nav.corridor(id) };
}

export const P = (x: number, y: number, z: number): P3 => ({ x, y, z });
