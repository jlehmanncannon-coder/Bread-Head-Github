import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { entries } from '../../src/areas/props';
import { BUDGETS, budgetOf } from '../../src/areas/props/util';

const MATERIALS = ['wood', 'metal', 'glass', 'cloth', 'stone', 'straw', 'paper'];
const INTERACTS = ['open', 'sit', 'loot', 'read', 'tie_horse', 'drink', 'use'];

function bounds(model: KitModel): THREE.Box3 {
  model.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(model.root);
}

function builds(e: KitEntry<any>): { opts: Record<string, unknown>; label: string }[] {
  return [{ opts: {}, label: 'default' }, ...(e.variants ?? []).map((v) => ({ opts: v.options as Record<string, unknown>, label: v.id }))];
}

describe('props area', () => {
  it('has entries with unique snake_case ids and the right prefixes', () => {
    expect(entries.length).toBeGreaterThan(0);
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_props_')).toBe(true);
      else {
        expect(e.id.startsWith('prop_')).toBe(true);
        expect(e.category.startsWith('prop/')).toBe(true);
      }
    }
  });

  it('every budget exception names a real entry and gives a reason', () => {
    const ids = new Set(entries.map((e) => e.id));
    for (const [id, b] of BUDGETS) {
      expect(ids.has(id), id).toBe(true);
      expect(b.reason.length).toBeGreaterThan(5);
    }
  });

  for (const e of entries) {
    describe(e.id, () => {
      it('builds with no arguments', () => {
        const m = e.build();
        expect(m.root.children.length).toBeGreaterThan(0);
      });

      for (const { opts, label } of builds(e)) {
        it(`[${label}] builds for seeds 1..3, deterministic, within budget, sane colliders and meta`, () => {
          for (const seed of [1, 2, 3]) {
            const a = e.build(opts as never, seed);
            const b = e.build(opts as never, seed);
            const ta = countTriangles(a.root);
            expect(ta).toBe(countTriangles(b.root));
            const ba = bounds(a);
            const bb = bounds(b);
            expect(ba.min.toArray()).toEqual(bb.min.toArray());
            expect(ba.max.toArray()).toEqual(bb.max.toArray());

            if (!e.category.startsWith('demo/')) {
              expect(ta, `${e.id} ${label} seed ${seed}: ${ta} tris`).toBeLessThanOrEqual(budgetOf(e.id));
            }

            // colliders inside the model bounds (5 cm slack)
            const slack = 0.05;
            for (const c of a.colliders) {
              const rot = c.rotY ?? 0;
              const hx = (Math.abs(Math.cos(rot)) * c.size[0] + Math.abs(Math.sin(rot)) * c.size[2]) / 2;
              const hz = (Math.abs(Math.sin(rot)) * c.size[0] + Math.abs(Math.cos(rot)) * c.size[2]) / 2;
              const hy = c.size[1] / 2;
              const msg = `${e.id} ${label} collider ${c.tag} at ${c.center.join(',')}`;
              expect(c.center[0] - hx, msg).toBeGreaterThanOrEqual(ba.min.x - slack);
              expect(c.center[0] + hx, msg).toBeLessThanOrEqual(ba.max.x + slack);
              expect(c.center[1] - hy, msg).toBeGreaterThanOrEqual(ba.min.y - slack);
              expect(c.center[1] + hy, msg).toBeLessThanOrEqual(ba.max.y + slack);
              expect(c.center[2] - hz, msg).toBeGreaterThanOrEqual(ba.min.z - slack);
              expect(c.center[2] + hz, msg).toBeLessThanOrEqual(ba.max.z + slack);
              expect(c.size.every((s) => s > 0), msg).toBe(true);
              expect(c.tag, msg).toBeTruthy();
            }

            expect(MATERIALS).toContain(a.meta.material);
            expect(typeof a.meta.breakable).toBe('boolean');
            if (a.meta.interact !== undefined) {
              const list = Array.isArray(a.meta.interact) ? a.meta.interact : [a.meta.interact];
              for (const i of list) expect(INTERACTS).toContain(i);
            }
            // cover data for the AI
            const COVER = ['cover_low', 'cover_high', 'flippable'];
            if (a.colliders.some((c) => COVER.includes(c.tag ?? ''))) {
              expect(typeof a.meta.cover_height_m, `${e.id} cover_height_m`).toBe('number');
              if (a.meta.breakable) expect(a.meta.destructible_hits, `${e.id} destructible_hits`).toBeGreaterThan(0);
            }
            for (const c of a.colliders) {
              if (c.material !== undefined) expect([...MATERIALS, 'brick', 'adobe', 'dirt']).toContain(c.material);
              if (c.tag === 'ladder') {
                expect(a.anchors.ladder_1_bottom).toBeTruthy();
                expect(a.anchors.ladder_1_top).toBeTruthy();
              }
            }
            // every listed shootable part exists
            for (const p of (a.meta.shootable_parts as string[] | undefined) ?? []) expect(a.parts[p], p).toBeTruthy();
          }
        });
      }
    });
  }
});

describe('generators stay within budget at their maximum size', () => {
  const huge = [
    { length: 999, width: 999, depth: 999, count: 999, rows: 999, posters: 999 },
    { radius: 999 },
  ];
  for (const e of entries.filter((x) => x.tags?.includes('generator'))) {
    it(e.id, () => {
      for (const opts of huge) {
        const t = countTriangles(e.build(opts as never, 7).root);
        expect(t, `${e.id} ${JSON.stringify(opts)}`).toBeLessThanOrEqual(budgetOf(e.id));
      }
    });
  }
});

describe('demos', () => {
  const demos = entries.filter((e) => e.category.startsWith('demo/'));
  it('there are three', () => expect(demos.length).toBe(3));
  for (const e of demos) {
    it(`${e.id}: every set piece is within 1,500 triangles`, () => {
      const m = e.build();
      expect(m.root.children.length).toBeGreaterThan(5);
      for (const child of m.root.children) expect(countTriangles(child), child.name).toBeLessThanOrEqual(1500);
    });
  }
  it('the range has a 1.8 m figure and targets out to 100 m', () => {
    const m = entries.find((e) => e.id === 'demo_props_shooting_range')!.build();
    m.root.updateWorldMatrix(true, true);
    const fig = m.root.getObjectByName('scale_figure')!;
    const h = new THREE.Box3().setFromObject(fig).getSize(new THREE.Vector3()).y;
    expect(h).toBeGreaterThan(1.75);
    expect(h).toBeLessThan(1.85);
    const t100 = m.anchors.t100_centre!.getWorldPosition(new THREE.Vector3());
    expect(t100.z).toBeCloseTo(-100, 0);
  });
});
