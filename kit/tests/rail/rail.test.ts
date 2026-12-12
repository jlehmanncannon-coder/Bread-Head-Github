import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { entries as allEntries } from '../../src/areas/rail';

const entries = allEntries as KitEntry<any>[];

/** Over-budget entries, with the reason. Keep this list short and honest. */
const BUDGET_EXCEPTIONS: Record<string, string> = {};

function budgetFor(e: KitEntry<any>): number | null {
  if (e.category.startsWith('demo/')) return null;
  if (e.id === 'rail_car_private_plunkett') return 4500;
  if (e.category === 'vehicle/rail/loco') return 4000;
  if (e.category.startsWith('vehicle/rail/')) return 3000;
  if (e.category === 'rail/structure' || e.category === 'rail/track') return 2500;
  return null;
}

function bounds(model: KitModel): THREE.Box3 {
  model.root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(model.root);
}

function sig(model: KitModel): string {
  const b = bounds(model);
  const r = (v: number) => Math.round(v * 1000) / 1000;
  return [countTriangles(model.root), r(b.min.x), r(b.min.y), r(b.min.z), r(b.max.x), r(b.max.y), r(b.max.z), model.colliders.length].join(',');
}

function worldPos(o: THREE.Object3D): THREE.Vector3 {
  o.updateWorldMatrix(true, false);
  return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
}

describe('rail area: catalogue', () => {
  it('has unique snake_case ids with the right prefix', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_rail_')).toBe(true);
      else expect(e.id.startsWith('rail_')).toBe(true);
    }
  });

  it('covers every category asked for', () => {
    const cats = new Set(entries.map((e) => e.category));
    for (const c of ['vehicle/rail/loco', 'vehicle/rail/passenger', 'vehicle/rail/freight', 'vehicle/rail/small', 'rail/track', 'rail/structure', 'demo/rail']) {
      expect(cats.has(c)).toBe(true);
    }
  });
});

describe.each(entries.map((e) => [e.id, e] as const))('%s', (_id, entry) => {
  it('builds with no arguments and for seeds 1, 2, 3', () => {
    expect(() => entry.build()).not.toThrow();
    for (const seed of [1, 2, 3]) expect(() => entry.build({}, seed)).not.toThrow();
  });

  it('builds every variant', () => {
    for (const v of entry.variants ?? []) expect(() => entry.build(v.options, 1), v.id).not.toThrow();
  });

  it('is deterministic for the same seed', () => {
    for (const seed of [1, 2]) expect(sig(entry.build({}, seed))).toBe(sig(entry.build({}, seed)));
  });

  it('holds its triangle budget (or is a listed exception)', () => {
    const budget = budgetFor(entry);
    if (budget === null || BUDGET_EXCEPTIONS[entry.id]) return;
    for (const seed of [1, 2, 3]) expect(countTriangles(entry.build({}, seed).root)).toBeLessThanOrEqual(budget);
  });

  it('keeps colliders inside the model bounds', () => {
    const model = entry.build({}, 1);
    const b = bounds(model).expandByScalar(0.06);
    for (const c of model.colliders) {
      const hx = c.size[0] / 2;
      const hz = c.size[2] / 2;
      const r = c.rotY ?? 0;
      const ex = Math.abs(Math.cos(r)) * hx + Math.abs(Math.sin(r)) * hz;
      const ez = Math.abs(Math.sin(r)) * hx + Math.abs(Math.cos(r)) * hz;
      const lo = new THREE.Vector3(c.center[0] - ex, c.center[1] - c.size[1] / 2, c.center[2] - ez);
      const hi = new THREE.Vector3(c.center[0] + ex, c.center[1] + c.size[1] / 2, c.center[2] + ez);
      expect(b.containsPoint(lo) && b.containsPoint(hi), `${c.tag} at ${c.center.join(',')}`).toBe(true);
    }
  });

  if (entry.category.startsWith('vehicle/rail')) {
    it('has both couplers at equal height, spaced as meta says', () => {
      const model = entry.build({}, 1);
      const f = model.anchors['coupler_front'];
      const r = model.anchors['coupler_rear'];
      expect(f).toBeDefined();
      expect(r).toBeDefined();
      const pf = worldPos(f!);
      const pr = worldPos(r!);
      expect(Math.abs(pf.y - pr.y)).toBeLessThan(1e-6);
      expect(pf.z).toBeLessThan(pr.z);
      expect(Math.abs(pf.distanceTo(pr) - (model.meta['coupler_spacing_m'] as number))).toBeLessThan(0.01);
      if (model.meta['couples'] !== false) expect(Math.abs(pf.y - 0.87)).toBeLessThan(1e-6);
    });

    it('puts every wheel bottom on the rail head (y = 0)', () => {
      const model = entry.build({}, 1);
      model.root.updateMatrixWorld(true);
      const wheels = Object.entries(model.parts).filter(([k]) => /axle/.test(k));
      expect(wheels.length).toBeGreaterThan(0);
      for (const [k, part] of wheels) {
        const box = new THREE.Box3();
        // only the part's own mesh: nested parts (bogie -> axles) are checked separately
        for (const ch of part.children) if ((ch as THREE.Mesh).isMesh) box.expandByObject(ch);
        expect(Math.abs(box.min.y), k).toBeLessThan(0.01);
      }
    });

    it('carries the vehicle meta', () => {
      const meta = entry.build({}, 1).meta;
      for (const k of ['length_m', 'coupler_spacing_m', 'bogie_centres_m', 'wheel_radius_m', 'seats', 'kind']) expect(meta[k], k).toBeDefined();
    });

    if (/passenger|freight/.test(entry.category)) {
      it('has ladders and walkable roof or deck', () => {
        const model = entry.build({}, 1);
        expect(Object.keys(model.anchors).some((k) => k.startsWith('ladder_'))).toBe(true);
        expect(model.colliders.some((c) => c.tag === 'floor')).toBe(true);
      });
    }
  }
});

describe('rail area: track cost', () => {
  const tris10 = (id: string, opts: Record<string, unknown>) => {
    const e = entries.find((x) => x.id === id)!;
    return e.build(opts, 1).meta['tris_per_10m'] as number;
  };
  it('straight track stays under 60 triangles per 10 m (near and far)', () => {
    for (const length of [10, 20, 100]) {
      expect(tris10('rail_track_straight', { length })).toBeLessThan(60);
      expect(tris10('rail_track_straight', { length, detail: 'far' })).toBeLessThan(20);
    }
  });
  it('curves stay under 60 triangles per 10 m for main-line radii', () => {
    for (const radius of [150, 300, 600]) {
      expect(tris10('rail_track_curve', { radius, angleDeg: 20 })).toBeLessThan(60);
      expect(tris10('rail_track_curve', { radius, angleDeg: 20, detail: 'far' })).toBeLessThan(25);
    }
  });
});
