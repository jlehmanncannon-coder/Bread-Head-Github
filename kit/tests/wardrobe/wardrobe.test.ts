import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countMeshes, countTriangles } from '../../src/core';
import type { KitEntry } from '../../src/core';
import { entries, OUTFITS, PIECE_BY_ID } from '../../src/areas/wardrobe';
import { ATTACH_NAMES } from '../../src/areas/wardrobe/rig';
import { SLOTS } from '../../src/areas/wardrobe/wear';

/** Accessories over the 200-triangle budget, with the reason. Keep this list short and honest. */
export const OVER_BUDGET: Record<string, string> = {};

const isPiece = (e: KitEntry<any>) => e.category.startsWith('wardrobe/') && e.id !== 'wear_mannequin';
const pieces = entries.filter(isPiece);
const bounds = (o: THREE.Object3D) => {
  o.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(o);
};
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

describe('wardrobe area', () => {
  it('has the catalogue the brief asks for', () => {
    const count = (cat: string) => entries.filter((e) => e.category === cat).length;
    expect(count('wardrobe/hat')).toBeGreaterThanOrEqual(30);
    expect(count('wardrobe/hair')).toBeGreaterThanOrEqual(14);
    expect(count('wardrobe/face_hair')).toBeGreaterThanOrEqual(14);
    expect(count('demo/outfit')).toBeGreaterThanOrEqual(16);
    expect(entries.some((e) => e.id === 'demo_wardrobe_lineup')).toBe(true);
  });

  it('ids are unique and correctly prefixed', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      if (e.category.startsWith('wardrobe/')) expect(e.id, e.id).toMatch(/^wear_[a-z0-9_]+$/);
      else if (e.category === 'demo/outfit') expect(e.id, e.id).toMatch(/^outfit_[a-z0-9_]+$/);
      else expect(e.id, e.id).toMatch(/^demo_wardrobe_[a-z0-9_]+$/);
    }
  });

  for (const e of entries) {
    it(`${e.id} builds for seeds 1..3, deterministically, with no colliders`, () => {
      expect(() => e.build()).not.toThrow();
      for (const seed of [1, 2, 3]) {
        const a = e.build({}, seed);
        const b = e.build({}, seed);
        expect(countTriangles(a.root)).toBe(countTriangles(b.root));
        const ba = bounds(a.root), bb = bounds(b.root);
        expect([ba.min.x, ba.min.y, ba.min.z, ba.max.x, ba.max.y, ba.max.z].map(r4)).toEqual([bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z].map(r4));
        expect(a.colliders).toHaveLength(0);
      }
    });
  }

  it('accessories hold the 200-triangle budget (or are listed exceptions)', () => {
    const over = pieces.map((e) => [e.id, countTriangles(e.build().root)] as const).filter(([id, n]) => n > 200 && !OVER_BUDGET[id]);
    expect(over).toEqual([]);
  });

  it('every accessory names an allowed attach point, a slot and its rig basis', () => {
    for (const e of pieces) {
      const m = e.build().meta;
      expect(ATTACH_NAMES as readonly string[], e.id).toContain(m.attach);
      expect(SLOTS as readonly string[], e.id).toContain(m.slot);
      expect(typeof m.rig_basis, e.id).toBe('string');
      expect(Array.isArray(m.hides), e.id).toBe(true);
      expect(typeof m.stackable, e.id).toBe('boolean');
    }
  });

  it('sided pieces mirror onto the left attach point', () => {
    for (const e of pieces.filter((p) => p.variants?.some((v) => v.id === 'left'))) {
      const r = e.build({ side: 'r' }), l = e.build({ side: 'l' });
      expect(String(r.meta.attach), e.id).toMatch(/_r$/);
      expect(String(l.meta.attach), e.id).toMatch(/_l$/);
      const br = bounds(r.root), bl = bounds(l.root);
      expect(r4(bl.min.x), e.id).toBeCloseTo(r4(-br.max.x), 3);
    }
  });

  it('hats are one mesh, sit on the head (min y within 6 cm of head_top) and carry mass', () => {
    for (const e of entries.filter((x) => x.category === 'wardrobe/hat' || x.id === 'wear_formal_top_hat')) {
      const m = e.build();
      expect(countMeshes(m.root), e.id).toBe(1);
      expect(m.meta.attach, e.id).toBe('head_top');
      expect(m.meta.mass_kg as number, e.id).toBeGreaterThan(0);
      const com = m.meta.com_m as number[];
      const b = bounds(m.root);
      // centre of mass inside the hat's bounds, and above the brim line unless it drapes
      expect(com[1]!, e.id).toBeGreaterThan(m.meta.drapes ? b.min.y : -0.06);
      expect(com[1]!, e.id).toBeLessThan(b.max.y);
      if (!m.meta.drapes) expect(b.min.y, e.id).toBeGreaterThanOrEqual(-0.06);
      else expect(typeof m.meta.drapes_reason, e.id).toBe('string');
      expect(b.max.y, e.id).toBeGreaterThan(0.03);
    }
  });

  it('every piece referenced by OUTFITS exists', () => {
    for (const o of OUTFITS) for (const p of o.pieces) expect(PIECE_BY_ID.has(p.id), `${o.id}: ${p.id}`).toBe(true);
  });

  it('no outfit puts two non-stackable pieces in one slot (per side), nor two coats', () => {
    for (const o of OUTFITS) {
      const used = new Map<string, string>();
      let coats = 0;
      for (const ref of o.pieces) {
        const meta = PIECE_BY_ID.get(ref.id)!.build(ref.options ?? {}).meta;
        if (meta.sleeve_color !== undefined) coats++; // coats report the sleeve colour
        if (meta.stackable) continue;
        const key = `${meta.slot}${meta.side ? '_' + meta.side : ''}`;
        expect(used.has(key), `${o.id}: ${ref.id} and ${used.get(key)} both in ${key}`).toBe(false);
        used.set(key, ref.id);
      }
      expect(coats, o.id).toBeLessThanOrEqual(1);
    }
  });

  it('outfits are the sum of mannequin and pieces', () => {
    const mannequin = countTriangles(entries.find((e) => e.id === 'wear_mannequin')!.build().root);
    for (const o of OUTFITS) {
      const model = entries.find((e) => e.id === o.id)!.build();
      const parts = (model.meta.piece_triangles as { triangles: number }[]).reduce((s, p) => s + p.triangles, 0);
      // the mannequin may drop its default brows (24 triangles) when a brow piece is worn
      expect(Math.abs(countTriangles(model.root) - (mannequin + parts)), o.id).toBeLessThanOrEqual(24);
    }
  });
});
