import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitCollider, KitEntry, KitModel } from '../../src/core';
import { entries } from '../../src/areas/city';

/** Landmarks allowed up to 12,000 triangles; everything else 4,000. Demos are scenes, not budgeted. */
export const LANDMARKS = new Set([
  'city_expo_hall',
  'city_expo_wheel',
  'city_harrowgate_hall',
  'city_opera_house',
  'city_city_hall',
]);
/** Ordinary entries knowingly over 4,000 (each explained in the area README). */
export const OVER_BUDGET = new Set<string>([]);

function bounds(m: KitModel): THREE.Box3 {
  m.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(m.root);
}

function colliderCorners(c: KitCollider): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const r = c.rotY ?? 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const x = (sx * c.size[0]) / 2;
    const z = (sz * c.size[2]) / 2;
    out.push(new THREE.Vector3(c.center[0] + x * Math.cos(r) + z * Math.sin(r), c.center[1] + (sy * c.size[1]) / 2, c.center[2] - x * Math.sin(r) + z * Math.cos(r)));
  }
  return out;
}

function inside(c: KitCollider, p: THREE.Vector3): boolean {
  const r = -(c.rotY ?? 0);
  const dx = p.x - c.center[0];
  const dz = p.z - c.center[2];
  const lx = dx * Math.cos(r) + dz * Math.sin(r);
  const lz = -dx * Math.sin(r) + dz * Math.cos(r);
  return Math.abs(lx) < c.size[0] / 2 && Math.abs(p.y - c.center[1]) < c.size[1] / 2 && Math.abs(lz) < c.size[2] / 2;
}

const all = entries as KitEntry<any>[];

describe('city area catalogue', () => {
  it('has unique, snake_case, prefixed ids', () => {
    const ids = all.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of all) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_city_')).toBe(true);
      else expect(e.id.startsWith('city_')).toBe(true);
      expect(e.category.startsWith('building/city/') || e.category === 'demo/city').toBe(true);
    }
  });
});

for (const e of all) {
  describe(e.id, () => {
    it('builds with no arguments', () => {
      const m = e.build();
      expect(countTriangles(m.root)).toBeGreaterThan(0);
    });

    it('builds for seeds 1-3 deterministically, within budget, with sane colliders and meta', () => {
      for (const seed of [1, 2, 3]) {
        const a = e.build({}, seed);
        const b = e.build({}, seed);
        const ta = countTriangles(a.root);
        expect(countTriangles(b.root)).toBe(ta);
        const ba = bounds(a);
        const bb = bounds(b);
        expect(ba.min.toArray()).toEqual(bb.min.toArray());
        expect(ba.max.toArray()).toEqual(bb.max.toArray());

        if (!e.category.startsWith('demo/')) {
          const cap = LANDMARKS.has(e.id) ? 12000 : OVER_BUDGET.has(e.id) ? 12000 : 4000;
          expect(ta, `${e.id} seed ${seed} triangles`).toBeLessThanOrEqual(cap);
          for (const k of ['footprint_m', 'storeys', 'type', 'material', 'has_interior', 'roof_height_m']) {
            expect(a.meta, `${e.id} meta.${k}`).toHaveProperty(k);
          }
          expect(a.anchors.door, `${e.id} door anchor`).toBeDefined();
        }

        expect(a.colliders.length).toBeGreaterThan(0);
        const grown = ba.clone().expandByScalar(0.05);
        for (const c of a.colliders) {
          expect(c.tag, `${e.id} collider tag`).toBeTruthy();
          for (const p of colliderCorners(c)) expect(grown.containsPoint(p), `${e.id} collider ${c.tag} at ${c.center} outside bounds`).toBe(true);
        }

        // an enterable ground floor: a door anchor outside, an interior anchor, and no wall between them
        if (a.meta.has_interior) {
          const door = a.anchors.door!;
          const room = a.anchors.interior;
          expect(room, `${e.id} interior anchor`).toBeDefined();
          expect(a.anchors.counter, `${e.id} counter anchor`).toBeDefined();
          const p0 = door.getWorldPosition(new THREE.Vector3());
          const p1 = room!.getWorldPosition(new THREE.Vector3());
          const walls = a.colliders.filter((c) => c.tag === 'wall');
          for (let i = 0; i <= 40; i++) {
            const p = p0.clone().lerp(p1, i / 40);
            p.y = 1.0;
            const hit = walls.find((c) => inside(c, p));
            expect(hit, `${e.id}: wall collider blocks the doorway at ${p.toArray()}`).toBeUndefined();
          }
          // and the door itself is a door-tagged collider on that path
          const doors = a.colliders.filter((c) => c.tag === 'door');
          expect(doors.length).toBeGreaterThan(0);
        }
      }
    });
  });
}
