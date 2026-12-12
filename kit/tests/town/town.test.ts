import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { BUDGET_EXCEPTIONS, entries } from '../../src/areas/town';

const TAGS = new Set(['wall', 'floor', 'roof', 'door', 'stairs', 'cover_low', 'cover_high', 'prop', 'window', 'bars', 'ladder', 'flippable']);
const MATERIALS = new Set(['wood', 'metal', 'glass', 'stone', 'brick', 'adobe', 'cloth', 'straw', 'paper', 'dirt']);
const buildings = entries.filter((e) => e.category.startsWith('building/town/'));
const demos = entries.filter((e) => e.category.startsWith('demo/town'));

function bounds(m: KitModel): THREE.Box3 {
  m.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(m.root);
}

function budget(e: KitEntry<any>, interior: boolean): number {
  return BUDGET_EXCEPTIONS[e.id + (interior ? ':interior' : '')] ?? (interior ? 4000 : 2500);
}

/** Free x-intervals across the front wall at height y, ignoring door leaves (tag 'door'). */
function frontGaps(m: KitModel, y: number): [number, number][] {
  const zF = m.meta.front_wall_z as number;
  const t = m.meta.wall_thickness_m as number;
  const [W] = m.meta.footprint_m as [number, number];
  const blocks: [number, number][] = [];
  for (const c of m.colliders) {
    if (c.tag !== 'wall' && c.tag !== 'window') continue;
    const z0 = c.center[2] - c.size[2] / 2, z1 = c.center[2] + c.size[2] / 2;
    const y0 = c.center[1] - c.size[1] / 2, y1 = c.center[1] + c.size[1] / 2;
    if (z1 < zF + 0.01 || z0 > zF + t - 0.01) continue;
    if (y < y0 || y > y1) continue;
    blocks.push([c.center[0] - c.size[0] / 2, c.center[0] + c.size[0] / 2]);
  }
  blocks.sort((a, b) => a[0] - b[0]);
  const gaps: [number, number][] = [];
  let x = -W / 2;
  for (const [a, b] of blocks) {
    if (a > x + 1e-3) gaps.push([x, a]);
    x = Math.max(x, b);
  }
  if (W / 2 > x + 1e-3) gaps.push([x, W / 2]);
  return gaps;
}

describe('town area', () => {
  it('has unique, snake_case, prefixed ids', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z][a-z0-9_]*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_town_')).toBe(true);
      else expect(e.id.startsWith('town_')).toBe(true);
    }
    expect(buildings.length).toBeGreaterThanOrEqual(26);
    expect(demos.length).toBeGreaterThanOrEqual(2);
  });

  it('builds with no arguments', () => {
    for (const e of entries) expect(() => e.build()).not.toThrow();
  });

  for (const e of entries) {
    describe(e.id, () => {
      it('builds for seeds 1, 2, 3 and is deterministic', () => {
        for (const seed of [1, 2, 3]) {
          const a = e.build({}, seed);
          const b = e.build({}, seed);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const ba = bounds(a), bb = bounds(b);
          expect(ba.min.toArray()).toEqual(bb.min.toArray());
          expect(ba.max.toArray()).toEqual(bb.max.toArray());
          expect(a.colliders.length).toBe(b.colliders.length);
        }
      });

      it('builds every variant', () => {
        for (const v of e.variants ?? []) expect(() => e.build(v.options, 2)).not.toThrow();
      });

      it('keeps colliders inside the model bounds with known tags', () => {
        for (const opt of [{}, { interior: true }]) {
          const m = e.build(opt, 1);
          const bx = bounds(m).expandByScalar(0.06);
          for (const c of m.colliders) {
            expect(TAGS.has(c.tag ?? ''), `tag ${c.tag}`).toBe(true);
            expect(MATERIALS.has(c.material ?? ''), `material ${c.material} on ${c.tag}`).toBe(true);
            if (c.tag === 'window') expect(c.material === 'glass' || c.material === 'wood').toBe(true);
            const lo = new THREE.Vector3(...c.center).sub(new THREE.Vector3(...c.size).multiplyScalar(0.5));
            const hi = new THREE.Vector3(...c.center).add(new THREE.Vector3(...c.size).multiplyScalar(0.5));
            expect(bx.containsPoint(lo) && bx.containsPoint(hi), `${c.tag} at ${c.center}`).toBe(true);
          }
        }
      });
    });
  }

  for (const e of buildings) {
    describe(`${e.id} (building)`, () => {
      it('stays within the triangle budget', () => {
        for (const seed of [1, 2, 3]) {
          for (const interior of [false, true]) {
            const n = countTriangles(e.build({ interior }, seed).root);
            expect(n, `${e.id} seed ${seed} interior ${interior}: ${n}`).toBeLessThanOrEqual(budget(e, interior));
          }
        }
      });

      it('has a door anchor in front of a door-width gap in the front wall colliders', () => {
        for (const seed of [1, 2, 3]) {
          const m = e.build({}, seed);
          const a = m.anchors.door;
          expect(a).toBeDefined();
          const ax = a!.position.x;
          expect(a!.position.z).toBeLessThan(m.meta.front_wall_z as number);
          const y = (m.meta.floor_y as number) + 1.0;
          const gap = frontGaps(m, y).find(([g0, g1]) => g0 <= ax + 0.05 && g1 >= ax - 0.05);
          expect(gap, `${e.id}: no gap at door x ${ax}`).toBeDefined();
          expect(gap![1] - gap![0]).toBeGreaterThanOrEqual(0.9);
        }
      });

      it('carries the AI metadata: doors list naming real anchors, storeys, material', () => {
        for (const interior of [false, true]) {
          const m = e.build({ interior }, 2);
          expect(MATERIALS.has(m.meta.material as string)).toBe(true);
          expect(m.meta.storey_height_m).toBeGreaterThan(2.5);
          const doors = m.meta.doors as { anchor: string; width_m: number; leads: string }[];
          expect(doors.length).toBeGreaterThan(0);
          expect(doors.some((d) => d.anchor === 'door' && d.leads === 'outside')).toBe(true);
          for (const d of doors) {
            expect(m.anchors[d.anchor], d.anchor).toBeDefined();
            expect(['outside', 'room', 'roof', 'stairs']).toContain(d.leads);
            expect(d.width_m).toBeGreaterThan(0.4);
          }
          const runs = Object.keys(m.anchors).filter((k) => /^stairs_\d+_bottom$/.test(k));
          for (const r of runs) expect(m.anchors[r.replace('bottom', 'top')]).toBeDefined();
          if (m.colliders.some((c) => c.tag === 'ladder')) {
            expect(m.anchors.ladder_bottom && m.anchors.ladder_top && m.anchors.roof_access).toBeDefined();
          }
        }
      });

      it('carries the required meta, and a door part', () => {
        const m = e.build();
        for (const k of ['footprint_m', 'storeys', 'type', 'has_interior', 'sign_text']) expect(m.meta[k], k).toBeDefined();
        expect(Object.keys(m.parts).some((p) => p.startsWith('door'))).toBe(true);
        expect(m.anchors.sign).toBeDefined();
      });

      it('interior variant has interior and counter anchors and a floor', () => {
        const m = e.build({ interior: true }, 1);
        expect(m.anchors.interior).toBeDefined();
        expect(m.anchors.counter).toBeDefined();
        expect(m.meta.has_interior).toBe(true);
        expect(m.colliders.some((c) => c.tag === 'floor')).toBe(true);
      });

      it('honours width, depth and storeys options', () => {
        const m = e.build({ width: 11, depth: 13, storeys: 2 }, 1);
        const [w] = m.meta.footprint_m as [number, number];
        expect(w).toBeCloseTo(11, 1);
        expect(m.meta.storeys).toBe(2);
      });
    });
  }
});

describe('town stats', () => {
  it('prints triangle counts', () => {
    const rows = buildings.map((e) => {
      const a = countTriangles(e.build({}, 1).root);
      const b = countTriangles(e.build({ interior: true }, 1).root);
      return `${e.id.padEnd(28)} ${String(a).padStart(6)} ${String(b).padStart(6)} ${e.build().colliders.length}`;
    });
    console.log(rows.join('\n'));
  });
});
