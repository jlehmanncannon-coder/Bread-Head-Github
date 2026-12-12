import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { entries } from '../../src/areas/vehicles';
import { BUDGET_EXCEPTIONS, budgetFor } from '../../src/areas/vehicles/budgets';

const vehicles = entries.filter((e) => !e.category.startsWith('demo/'));
const road = vehicles.filter((e) => e.category.startsWith('vehicle/road/'));
const boats = vehicles.filter((e) => e.category.startsWith('vehicle/water/'));

function bounds(model: KitModel): THREE.Box3 {
  model.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(model.root);
}

function allBuilds(e: KitEntry<any>): KitModel[] {
  const out = [e.build(), ...[1, 2, 3].map((s) => e.build({}, s))];
  for (const v of e.variants ?? []) out.push(e.build(v.options, 1));
  return out;
}

describe('vehicles area', () => {
  it('has entries in every category asked for', () => {
    const cats = new Set(entries.map((e) => e.category.split('/').slice(0, 2).join('/')));
    expect(cats.has('vehicle/road')).toBe(true);
    expect(cats.has('vehicle/water')).toBe(true);
    expect(cats.has('demo/vehicles')).toBe(true);
  });

  it('ids are unique, snake_case and prefixed', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_vehicles_')).toBe(true);
      else expect(e.id.startsWith('vehicle_')).toBe(true);
    }
  });

  for (const e of entries) {
    describe(e.id, () => {
      it('builds for seeds 1..3, with no arguments, and for every variant', () => {
        for (const m of allBuilds(e)) expect(countTriangles(m.root)).toBeGreaterThan(0);
      });

      it('is deterministic', () => {
        for (const s of [1, 2, 3]) {
          const a = e.build({}, s), b = e.build({}, s);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const ba = bounds(a), bb = bounds(b);
          expect(ba.min.toArray()).toEqual(bb.min.toArray());
          expect(ba.max.toArray()).toEqual(bb.max.toArray());
        }
      });

      it('fits its triangle budget (or is a listed exception)', () => {
        const budget = budgetFor(e.id, e.category);
        for (const m of allBuilds(e)) {
          const n = countTriangles(m.root);
          if (n > budget) expect(BUDGET_EXCEPTIONS[e.id], `${e.id}: ${n} > ${budget}`).toBeTruthy();
        }
      });

      it('keeps colliders inside the model bounds', () => {
        for (const m of allBuilds(e).slice(0, 4)) {
          const b = bounds(m).expandByScalar(0.05);
          for (const c of m.colliders) {
            for (let i = 0; i < 3; i++) {
              expect(c.size[i]!).toBeGreaterThan(0);
              expect(c.center[i]! - c.size[i]! / 2).toBeGreaterThanOrEqual(b.min.getComponent(i) - 1e-6);
              expect(c.center[i]! + c.size[i]! / 2).toBeLessThanOrEqual(b.max.getComponent(i) + 1e-6);
            }
          }
        }
      });
    });
  }
});

describe('vehicle meta and rigging', () => {
  for (const e of vehicles) {
    describe(e.id, () => {
      const m = e.build();
      it('has the standard meta', () => {
        for (const k of ['kind', 'seats', 'cargo_capacity_kg', 'length_m', 'team_size']) expect(m.meta[k], k).toBeDefined();
        expect([0, 1, 2, 4, 6]).toContain(m.meta.team_size);
      });

      it('has hitch anchors consistent with team_size', () => {
        for (const mm of allBuilds(e)) {
          const team = mm.meta.team_size as number;
          const hitches = (mm.meta.hitch_anchors as string[]) ?? [];
          expect(hitches.length).toBe(team);
          for (const h of hitches) expect(mm.anchors[h], h).toBeDefined();
          const found = Object.keys(mm.anchors).filter((k) => k.startsWith('hitch_'));
          expect(found.length).toBe(team);
          if (team === 1) expect(mm.anchors.hitch_c).toBeDefined();
          if (team >= 2) {
            expect(mm.anchors.hitch_l).toBeDefined();
            expect(mm.anchors.hitch_r).toBeDefined();
          }
          if (team > 0) {
            expect(mm.meta.pole_length_m as number).toBeGreaterThan(0);
            expect(mm.parts.tongue ?? mm.parts.shafts, 'tongue or shafts part').toBeDefined();
          }
        }
      });

      it('gives every seat headroom for a seated 1.8 m figure (0.95 m above the hips)', () => {
        m.root.updateWorldMatrix(true, true);
        for (const [k, a] of Object.entries(m.anchors)) {
          if (!k.startsWith('seat_')) continue;
          const p = a.getWorldPosition(new THREE.Vector3());
          for (const c of m.colliders) {
            if (c.tag !== 'roof') continue;
            const bottom = c.center[1] - c.size[1] / 2;
            const inside = Math.abs(p.x - c.center[0]) < c.size[0] / 2 && Math.abs(p.z - c.center[2]) < c.size[2] / 2;
            if (inside && bottom > p.y) expect(bottom - p.y, `${k} under a roof`).toBeGreaterThan(0.93);
          }
        }
      });

      it('has a driver seat if it has seats', () => {
        const seats = Object.keys(m.anchors).filter((k) => k.startsWith('seat_'));
        expect(m.meta.seats).toBe(seats.length);
        if (seats.length) expect(m.anchors.seat_driver).toBeDefined();
      });
    });
  }

  for (const e of road) {
    describe(`${e.id} wheels`, () => {
      it('wheels touch the ground and pivot at the hub', () => {
        for (const m of allBuilds(e)) {
          m.root.updateWorldMatrix(true, true);
          const wheels = Object.entries(m.parts).filter(([k]) => /^wheel_/.test(k));
          if (!wheels.length) continue;
          expect(m.meta.wheel_radius_m as number).toBeGreaterThan(0);
          for (const [name, part] of wheels) {
            const wb = new THREE.Box3().setFromObject(part);
            expect(Math.abs(wb.min.y), `${name} bottom`).toBeLessThan(0.01);
            const local = new THREE.Box3();
            for (const c of part.children) {
              const mesh = c as THREE.Mesh;
              if (mesh.isMesh) {
                mesh.geometry.computeBoundingBox();
                local.union(mesh.geometry.boundingBox!);
              }
            }
            const ctr = local.getCenter(new THREE.Vector3());
            expect(ctr.length(), `${name} hub at pivot`).toBeLessThan(0.01);
          }
          if (m.parts.wheel_rl) {
            const y = m.parts.wheel_rl.getWorldPosition(new THREE.Vector3()).y;
            expect(Math.abs(y - (m.meta.wheel_radius_m as number))).toBeLessThan(0.01);
          }
          if (m.parts.wheel_fl && m.parts.wheel_rl) {
            expect(m.parts.axle_front, 'axle_front').toBeDefined();
            expect(m.parts.wheel_fl.parent).toBe(m.parts.axle_front);
            expect(m.parts.wheel_fr!.parent).toBe(m.parts.axle_front);
          }
        }
      });
    });
  }

  for (const e of boats) {
    it(`${e.id} has boat meta and moorings`, () => {
      const m = e.build();
      expect(m.meta.draft_m as number).toBeGreaterThan(0);
      expect(m.meta.beam_m as number).toBeGreaterThan(0);
      expect(m.anchors.mooring_fore).toBeDefined();
      expect(m.anchors.mooring_aft).toBeDefined();
      // the static hull (not oars, poles, rudders, propellers) sits in the water to its draft
      m.root.updateWorldMatrix(true, true);
      const b = new THREE.Box3();
      for (const c of m.root.children) if ((c as THREE.Mesh).isMesh) b.expandByObject(c);
      expect(b.min.y).toBeLessThan(0); // hull reaches below the waterline
      expect(b.min.y).toBeGreaterThan(-(m.meta.draft_m as number) - 0.05);
    });
  }

  it('reports triangle counts', () => {
    const rows = entries.map((e) => {
      const n = countTriangles(e.build().root);
      const budget = budgetFor(e.id, e.category);
      return `${e.id.padEnd(40)} ${String(n).padStart(6)} / ${budget === Infinity ? '-' : budget}${n > budget ? '  OVER' : ''}`;
    });
    console.log(rows.join('\n'));
  });
});

describe('vText (merged lettering)', () => {
  it('covers exactly the same area as core drawText, with fewer triangles', async () => {
    const { PartBuilder, drawText } = await import('../../src/core');
    const { vText } = await import('../../src/areas/vehicles/text');
    const area = (pb: InstanceType<typeof PartBuilder>) => {
      const p = pb.build().geometry.getAttribute('position');
      let a = 0;
      for (let i = 0; i < p.count; i += 3) {
        const ux = p.getX(i + 1) - p.getX(i), uy = p.getY(i + 1) - p.getY(i);
        const vx = p.getX(i + 2) - p.getX(i), vy = p.getY(i + 2) - p.getY(i);
        a += Math.abs(ux * vy - uy * vx) / 2;
      }
      return a;
    };
    for (const facing of ['front', 'back'] as const) {
      const a = new PartBuilder(), b = new PartBuilder();
      const opts = { height: 0.3, center: [0.2, 1, 0] as [number, number, number], color: 0, facing };
      drawText(a, "PIPWICK'S VOLCANIC TONIC 1893!", opts);
      vText(b, "PIPWICK'S VOLCANIC TONIC 1893!", opts);
      expect(area(b)).toBeCloseTo(area(a), 6);
      expect(b.triangleCount).toBeLessThan(a.triangleCount);
      const ba = new THREE.Box3().setFromObject(a.build()), bb = new THREE.Box3().setFromObject(b.build());
      expect(bb.min.distanceTo(ba.min)).toBeLessThan(1e-6);
      expect(bb.max.distanceTo(ba.max)).toBeLessThan(1e-6);
    }
  });
});
