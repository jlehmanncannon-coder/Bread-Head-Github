import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitCollider, KitEntry, KitModel } from '../../src/core';
import { entries } from '../../src/areas/rural';

/** Buildings allowed the larger 4,000-triangle budget (per the brief). */
const BIG = new Set(['rural_big_barn', 'rural_stable_block', 'rural_sawmill', 'rural_stamp_mill', 'rural_spa_hotel', 'rural_stockade_fort']);
/** Composite scenes: several buildings together, not held to a single-building budget. */
const isDemo = (e: KitEntry<any>) => e.category.startsWith('demo/');
export const OVER_BUDGET_EXCEPTIONS: Record<string, string> = {};

function bounds(m: KitModel): THREE.Box3 {
  m.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(m.root);
}

function aabb(c: KitCollider): THREE.Box3 {
  const r = c.rotY ?? 0;
  const ca = Math.abs(Math.cos(r));
  const sa = Math.abs(Math.sin(r));
  const hx = (c.size[0] * ca + c.size[2] * sa) / 2;
  const hz = (c.size[0] * sa + c.size[2] * ca) / 2;
  const hy = c.size[1] / 2;
  return new THREE.Box3(new THREE.Vector3(c.center[0] - hx, c.center[1] - hy, c.center[2] - hz), new THREE.Vector3(c.center[0] + hx, c.center[1] + hy, c.center[2] + hz));
}

describe('rural area', () => {
  it('has unique, snake_case, prefixed ids', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (isDemo(e)) {
        expect(e.id.startsWith('demo_rural_')).toBe(true);
        expect(e.category).toBe('demo/rural');
      } else {
        expect(e.id.startsWith('rural_')).toBe(true);
        expect(e.category.startsWith('building/rural/')).toBe(true);
      }
    }
  });

  for (const e of entries) {
    describe(e.id, () => {
      it('builds with no arguments and for seeds 1, 2, 3, deterministically', () => {
        expect(() => e.build()).not.toThrow();
        for (const seed of [1, 2, 3]) {
          const a = e.build({}, seed);
          const b = e.build({}, seed);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const ba = bounds(a);
          const bb = bounds(b);
          expect(ba.min.toArray()).toEqual(bb.min.toArray());
          expect(ba.max.toArray()).toEqual(bb.max.toArray());
          expect(a.colliders.length).toBe(b.colliders.length);
        }
      });

      it('builds every variant', () => {
        for (const v of e.variants ?? []) expect(() => e.build(v.options, 1)).not.toThrow();
      });

      it('stays within its triangle budget', () => {
        if (isDemo(e) || OVER_BUDGET_EXCEPTIONS[e.id]) return;
        const budget = BIG.has(e.id) ? 4000 : 2500;
        for (const seed of [1, 2, 3]) {
          const m = e.build({}, seed);
          expect(countTriangles(m.root), `${e.id} seed ${seed}`).toBeLessThanOrEqual(budget);
          for (const v of e.variants ?? []) {
            const mv = e.build(v.options, seed);
            expect(countTriangles(mv.root), `${e.id}/${v.id} seed ${seed}`).toBeLessThanOrEqual(budget);
          }
        }
      });

      it('has the required meta and colliders inside its bounds', () => {
        for (const seed of [1, 2, 3]) {
          const m = e.build({}, seed);
          if (!isDemo(e)) {
            expect(m.meta.footprint_m, 'footprint_m').toBeDefined();
            expect(typeof m.meta.storeys).toBe('number');
            expect(typeof m.meta.type).toBe('string');
            expect(typeof m.meta.region_style).toBe('string');
            expect(typeof m.meta.enterable).toBe('boolean');
            expect(typeof m.meta.material).toBe('string');
            expect(typeof m.meta.storey_height_m).toBe('number');
            for (const dm of (m.meta.doors ?? []) as { anchor: string; width_m: number; leads: string }[]) {
              expect(m.anchors[dm.anchor], `door meta anchor ${dm.anchor}`).toBeDefined();
              expect(dm.width_m).toBeGreaterThan(0.4);
              expect(['outside', 'room', 'roof', 'stairs']).toContain(dm.leads);
            }
            const names = Object.keys(m.anchors);
            for (const n of names.filter((a) => /^(stairs|ladder)_\d+_bottom$/.test(a))) expect(names).toContain(n.replace('_bottom', '_top'));
            if (m.colliders.some((c) => c.tag === 'ladder')) expect(names.some((a) => /^ladder_\d+_bottom$/.test(a))).toBe(true);
          }
          const b = bounds(m).expandByScalar(0.06);
          expect(m.colliders.length).toBeGreaterThan(0);
          for (const c of m.colliders) {
            expect(c.tag, 'collider tag').toBeTruthy();
            expect(['wall', 'floor', 'roof', 'door', 'stairs', 'cover_low', 'cover_high', 'prop', 'window', 'ladder', 'flippable']).toContain(c.tag);
            if (c.tag === 'window') expect(c.material).toBe('glass');
            if (['wall', 'door', 'roof', 'cover_low', 'cover_high'].includes(c.tag!) && !c.material) expect(m.meta.material, 'material fallback').toBeTruthy();
            const cb = aabb(c);
            expect(b.containsBox(cb), `${e.id} collider ${c.tag} at ${c.center.join(',')} size ${c.size.join(',')}`).toBe(true);
          }
        }
      });

      it('if enterable, has a door anchor with a walkable gap in the wall colliders', () => {
        const m = e.build({}, 1);
        if (!m.meta.enterable) return;
        const a = m.anchors.door;
        expect(a, 'door anchor').toBeDefined();
        expect(((m.meta.doors ?? []) as { anchor: string }[]).some((dm) => dm.anchor === 'door'), 'meta.doors lists door').toBe(true);
        expect(m.anchors.interior, 'interior anchor').toBeDefined();
        const p = a!.position;
        // Probe a 0.6 m wide, 1.6 m tall slab walking 2 m from the door anchor into the building (+Z).
        const probe = new THREE.Box3(new THREE.Vector3(p.x - 0.3, p.y + 0.25, p.z), new THREE.Vector3(p.x + 0.3, p.y + 1.75, p.z + 1.3));
        const dir = (m.meta.door_dir as string | undefined) ?? '+z';
        if (dir === '+x') probe.set(new THREE.Vector3(p.x, p.y + 0.25, p.z - 0.3), new THREE.Vector3(p.x + 1.3, p.y + 1.75, p.z + 0.3));
        if (dir === '-x') probe.set(new THREE.Vector3(p.x - 1.3, p.y + 0.25, p.z - 0.3), new THREE.Vector3(p.x, p.y + 1.75, p.z + 0.3));
        if (dir === '-z') probe.set(new THREE.Vector3(p.x - 0.3, p.y + 0.25, p.z - 1.3), new THREE.Vector3(p.x + 0.3, p.y + 1.75, p.z));
        const blockers = m.colliders.filter((c) => c.tag === 'wall' && aabb(c).intersectsBox(probe));
        expect(blockers.map((c) => `${c.center.join(',')} / ${c.size.join(',')}`), `${e.id} wall in doorway`).toEqual([]);
      });
    });
  }

  it('stable block exposes stall anchors and half-door parts', () => {
    const e = entries.find((x) => x.id === 'rural_stable_block')!;
    for (const n of [3, 4, 6]) {
      const m = e.build({ stalls: n }, 1);
      expect(m.meta.stalls).toBe(n);
      for (let i = 1; i <= n; i++) {
        expect(m.anchors[`stall_${i}`], `stall_${i}`).toBeDefined();
        expect(m.parts[`stall_door_${i}`], `stall_door_${i}`).toBeDefined();
      }
      expect(m.anchors[`stall_${n + 1}`]).toBeUndefined();
    }
  });

  it('every moving part is described in meta.movers', () => {
    for (const e of entries) {
      const m = e.build({}, 1);
      const movers = (m.meta.movers ?? {}) as Record<string, unknown>;
      for (const name of Object.keys(m.parts)) expect(movers[name], `${e.id} part ${name}`).toBeDefined();
    }
  });
});
