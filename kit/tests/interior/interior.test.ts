import { writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { entries } from '../../src/areas/interior';
import { BUDGET_TRIS } from '../../src/areas/interior/lib';
import type { Budget } from '../../src/areas/interior/lib';

const MATERIALS = ['wood', 'metal', 'glass', 'cloth', 'stone', 'paper', 'food'];
const INTERACTS = ['sit', 'open', 'loot', 'play', 'read', 'sleep', 'shop', 'use', 'drink', 'eat'];

function bounds(model: KitModel): THREE.Box3 {
  model.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(model.root);
}

function build(e: KitEntry<any>, seed: number, options: object = {}): KitModel {
  return e.build(options, seed);
}

describe('interior area', () => {
  it('has unique snake_case ids with the right prefixes', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category.startsWith('demo/')) expect(e.id.startsWith('demo_interior_')).toBe(true);
      else if (e.category.startsWith('item/')) expect(e.id.startsWith('item_')).toBe(true);
      else expect(e.id.startsWith('furn_')).toBe(true);
    }
  });

  it('builds with no arguments', () => {
    for (const e of entries) expect(() => e.build()).not.toThrow();
  });

  for (const e of entries) {
    describe(e.id, () => {
      const models = [1, 2, 3].map((s) => build(e, s));

      it('builds for seeds 1..3 and every variant', () => {
        for (const v of e.variants ?? []) expect(() => e.build(v.options, 1)).not.toThrow();
        for (const m of models) expect(countTriangles(m.root)).toBeGreaterThan(0);
      });

      it('is deterministic', () => {
        for (const s of [1, 2, 3]) {
          const a = build(e, s);
          const b = build(e, s);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const ba = bounds(a), bb = bounds(b);
          expect(ba.min.toArray()).toEqual(bb.min.toArray());
          expect(ba.max.toArray()).toEqual(bb.max.toArray());
        }
      });

      it('has the required meta', () => {
        for (const m of models) {
          expect(MATERIALS).toContain(m.meta.material);
          expect(typeof m.meta.breakable).toBe('boolean');
          if (m.meta.interact !== undefined) expect(INTERACTS).toContain(m.meta.interact);
          if (e.category.startsWith('item/')) {
            expect(['one_hand', 'two_hand']).toContain(m.meta.hold);
            expect(typeof m.meta.mass_kg).toBe('number');
            expect(m.anchors.grip).toBeDefined();
          }
          if (m.meta.flippable) {
            // flippable tables are a single static mesh with no moving parts
            expect(Object.keys(m.parts)).toHaveLength(0);
            let meshes = 0;
            m.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; });
            expect(meshes).toBe(1);
            expect(m.colliders.some((c) => c.tag === 'flippable')).toBe(true);
            expect(m.colliders.some((c) => c.tag === 'cover_low')).toBe(false);
          }
        }
      });

      it('cover pieces carry cover data; collider materials are valid', () => {
        const mats = ['wood', 'metal', 'glass', 'stone', 'brick', 'adobe', 'cloth', 'straw', 'paper', 'dirt'];
        for (const m of models) {
          for (const c of m.colliders) if (c.material !== undefined) expect(mats).toContain(c.material);
          if (m.colliders.some((c) => ['cover_low', 'cover_high', 'flippable'].includes(c.tag ?? ''))) {
            expect(typeof m.meta.cover_height_m).toBe('number');
            if (m.meta.breakable) expect(typeof m.meta.destructible_hits).toBe('number');
          }
        }
      });

      it('stays within its triangle budget or declares why not', () => {
        const budget = models[0]!.meta.budget as Budget;
        const limit = BUDGET_TRIS[budget];
        for (const m of [...models, ...(e.variants ?? []).map((v) => e.build(v.options, 1))]) {
          const tris = countTriangles(m.root);
          if (tris > limit) expect(typeof m.meta.over_budget, `${e.id}: ${tris} > ${limit}`).toBe('string');
        }
      });

      it('keeps colliders inside the model bounds', () => {
        for (const m of models) {
          const box = bounds(m).expandByScalar(0.03);
          for (const c of m.colliders) {
            const r = c.rotY ?? 0;
            const hx = (Math.abs(Math.cos(r)) * c.size[0] + Math.abs(Math.sin(r)) * c.size[2]) / 2;
            const hz = (Math.abs(Math.sin(r)) * c.size[0] + Math.abs(Math.cos(r)) * c.size[2]) / 2;
            const cb = new THREE.Box3(
              new THREE.Vector3(c.center[0] - hx, c.center[1] - c.size[1] / 2, c.center[2] - hz),
              new THREE.Vector3(c.center[0] + hx, c.center[1] + c.size[1] / 2, c.center[2] + hz),
            );
            expect(box.containsBox(cb), `${e.id} collider ${c.tag} at ${c.center}`).toBe(true);
          }
        }
      });

      it('puts seat anchors at sitting height', () => {
        for (const m of models) {
          for (const [name, a] of Object.entries(m.anchors)) {
            if (!/^seat(_\d+)?$/.test(name)) continue;
            if (m.meta.tall_seat) {
              // bar stools: declared tall seats, still a sane height
              expect(a.position.y).toBeGreaterThan(0.6);
              expect(a.position.y).toBeLessThan(0.9);
            } else {
              expect(a.position.y, `${e.id} ${name}`).toBeGreaterThanOrEqual(0.35);
              expect(a.position.y, `${e.id} ${name}`).toBeLessThanOrEqual(0.6);
            }
          }
        }
        if (models[0]!.meta.interact === 'sit') {
          const named = models[0]!.meta.seat_anchor as string | undefined;
          expect(Object.keys(models[0]!.anchors).some((n) => /^seat/.test(n) || n === named)).toBe(true);
        }
      });
    });
  }
});

// INTERIOR_REPORT=/path/to/out.txt npx vitest run tests/interior  prints a budget table.
if (process.env.INTERIOR_REPORT) {
  it('report', () => {
    const rows = entries.flatMap((e) => [{ e, v: '', o: {} }, ...(e.variants ?? []).map((v) => ({ e, v: `.${v.id}`, o: v.options }))]).map(({ e, v, o }) => {
      const m = e.build(o, 1);
      const s = bounds(m).getSize(new THREE.Vector3());
      const budget = m.meta.budget as Budget;
      const t = countTriangles(m.root);
      return `${t > BUDGET_TRIS[budget] ? '!!' : '  '} ${(e.id + v).padEnd(40)} ${String(t).padStart(5)} / ${String(BUDGET_TRIS[budget]).padEnd(8)} ${s.toArray().map((v) => v.toFixed(2)).join(' x ')}`;
    });
    writeFileSync(process.env.INTERIOR_REPORT!, rows.join('\n'));
  });
}
