/**
 * Property tests over generated tiles: random terrain with steep knolls, random walls, crates and platforms, random
 * start and goal pairs for every profile. Paths never cross blocked cells, never exceed the profile's slope, never
 * cut a corner through a collider, and stay continuous.
 */
import { describe, expect, it } from 'vitest';
import { Rng } from '../../src/core';
import { DEFAULT_PROFILES } from '../../src/nav/config';
import type { NavBox, NavHeightSampler } from '../../src/nav/ports';
import { box, navWith } from './fixtures';

function terrain(seed: number): NavHeightSampler {
  const r = new Rng(seed);
  const hills = Array.from({ length: 6 }, () => ({ x: r.range(0, 128), z: r.range(0, 64), h: r.range(1, 9), w: r.range(4, 14) }));
  return (x, z, out) => {
    let h = 30;
    for (const k of hills) {
      const d2 = ((x - k.x) ** 2 + (z - k.z) ** 2) / (k.w * k.w);
      h += k.h / (1 + d2 * d2);
    }
    out.height_m = h;
    out.waterDepth_m = 0;
    out.surface = 0;
  };
}

function obstacles(seed: number, sample: NavHeightSampler): NavBox[] {
  const r = new Rng(seed ^ 0x5eed);
  const g = { height_m: 0, waterDepth_m: 0, surface: 0 };
  const out: NavBox[] = [];
  for (let k = 0; k < 40; k++) {
    const x = r.range(2, 126);
    const z = r.range(2, 62);
    sample(x, z, g);
    const y = g.height_m - 0.5;
    const kind = r.int(0, 3);
    if (kind === 0) out.push({ cx: x, cy: y + 1.5, cz: z, sx: r.range(3, 12), sy: 3, sz: 0.25, yaw: r.range(0, Math.PI), tag: 'wall' });
    else if (kind === 1) out.push(box([x, y, z], [x + r.range(0.5, 2), y + 0.5 + r.range(0.5, 1.5), z + r.range(0.5, 2)], 'cover_low'));
    else if (kind === 2) out.push({ cx: x, cy: y + 1.2, cz: z, sx: 0.6, sy: 2.4, sz: 0.6, yaw: 0, tag: 'prop' });
    else out.push(box([x, y, z], [x + 4, y + 0.5 + r.range(0.6, 1.4), z + 4], 'floor'));
  }
  return out;
}

/** A point is inside a blocking collider footprint (for someone standing on terrain at height y). */
function insideBlocking(boxes: NavBox[], x: number, y: number, z: number): boolean {
  for (const b of boxes) {
    const bottom = b.cy - b.sy / 2;
    const top = b.cy + b.sy / 2;
    if (!(bottom < y + 1.7 && top > y + 0.45)) continue;
    const dx = x - b.cx;
    const dz = z - b.cz;
    const c = Math.cos(b.yaw);
    const s = Math.sin(b.yaw);
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    if (Math.abs(lx) < b.sx / 2 - 1e-6 && Math.abs(lz) < b.sz / 2 - 1e-6) return true;
  }
  return false;
}

describe('property: random tiles, random start and goal pairs', () => {
  for (const seed of [11, 23, 47]) {
    it(`seed ${seed}: paths stay on walkable cells, within slope limits, never through colliders`, () => {
      const sample = terrain(seed);
      const boxes = obstacles(seed, sample);
      const inTile = (t: number) => boxes.filter((b) => Math.floor(b.cx / 64) === t);
      const nav = navWith(sample, [
        { tx: 0, tz: 0, boxes: inTile(0) },
        { tx: 1, tz: 0, boxes: inTile(1) },
      ]);
      const w = nav.world;
      const rng = new Rng(seed * 7 + 1);
      const g = { height_m: 0, waterDepth_m: 0, surface: 0 };
      let checked = 0;
      for (let k = 0; k < 24; k++) {
        const profile = DEFAULT_PROFILES[k % 3]!;
        const p = k % 3;
        const a = { x: rng.range(1, 127), y: 0, z: rng.range(1, 63) };
        const b = { x: rng.range(1, 127), y: 0, z: rng.range(1, 63) };
        sample(a.x, a.z, g);
        a.y = g.height_m;
        sample(b.x, b.z, g);
        b.y = g.height_m;
        const id = nav.requestPath({ start: a, goal: b, profile: profile.id, slot: k });
        nav.runUntilIdle();
        const st = nav.status(id)!;
        if (st.state === 'failed') continue;
        const c = nav.corridor(id).filter((q) => !q.coarse);
        for (let i = 1; i < c.length; i++) {
          const p0 = c[i - 1]!;
          const p1 = c[i]!;
          if (p0.link) continue;
          const len = Math.hypot(p1.x - p0.x, p1.z - p0.z);
          const n = Math.max(1, Math.ceil(len / 0.05));
          for (let s = 0; s <= n; s++) {
            const x = p0.x + ((p1.x - p0.x) * s) / n;
            const z = p0.z + ((p1.z - p0.z) * s) / n;
            const y = p0.y + ((p1.y - p0.y) * s) / n;
            const node = w.nodeAt(x, y, z, p);
            expect(node, `seed ${seed} req ${k} ${profile.id} point ${x.toFixed(2)},${z.toFixed(2)} off the walkable cells`).toBeGreaterThanOrEqual(0);
            const ny = w.nodeY(node);
            // corridor heights are only exact at the points; between them the terrain may bulge
            expect(Math.abs(ny - y)).toBeLessThan(4);
            // never inside a collider that blocks a standing person
            sample(x, z, g);
            if (ny - g.height_m < 0.1) expect(insideBlocking(boxes, x, ny, z), `seed ${seed} req ${k} cuts through a collider at ${x},${z}`).toBe(false);
            // slope: terrain under the path is within the profile's limit (4-neighbour check at the cell size)
            const cs = w.tiles[Math.floor(node / 65536)]!.data.cell_m;
            const cx = (Math.floor(x / cs) + 0.5) * cs;
            const cz = (Math.floor(z / cs) + 0.5) * cs;
            sample(cx, cz, g);
            const h0 = g.height_m;
            if (Math.abs(ny - h0) < 0.05) {
              let worst = 0;
              for (const [ox, oz] of [
                [cs, 0],
                [-cs, 0],
                [0, cs],
                [0, -cs],
              ] as const) {
                sample(cx + ox, cz + oz, g);
                worst = Math.max(worst, Math.abs(g.height_m - h0) / cs);
              }
              const deg = (Math.atan(worst) * 180) / Math.PI;
              expect(deg, `seed ${seed} req ${k} ${profile.id} slope at ${cx},${cz}`).toBeLessThanOrEqual(profile.maxSlope_deg + 0.01);
            }
            checked++;
          }
        }
        // reachability agrees with the outcome
        if (st.state === 'ready' && !nav.corridor(id).some((q) => q.link === 'jump_down')) expect(nav.isReachable(a, b, profile.id)).not.toBe(false);
      }
      expect(checked).toBeGreaterThan(1000);
    }, 120000);
  }
});
