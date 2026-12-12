import * as fs from 'node:fs';
import * as path from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import { BUDGET_EXCEPTIONS, BUDGETS, entries, familyOfCaliber } from '../../src/areas/weapons';

const AMMO = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../data/weapons/ammo.json'), 'utf8'));

const gear = entries.filter((e) => e.category === 'weapon/gear');
const demos = entries.filter((e) => e.category.startsWith('demo/'));

describe('weapons area: ids and categories', () => {
  it('ids are unique, snake_case and prefixed by kind', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of entries) {
      expect(e.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      if (e.category === 'weapon/gear') expect(e.id.startsWith('gear_')).toBe(true);
      else if (e.category.startsWith('demo/')) {
        expect(e.category).toBe('demo/weapons');
        expect(e.id.startsWith('demo_weapons_')).toBe(true);
      } else {
        expect(e.category.startsWith('weapon/')).toBe(true);
        expect(e.id.startsWith('weapon_')).toBe(true);
      }
      for (const v of e.variants ?? []) expect(v.id).toMatch(/^[a-z0-9]+(_[a-z0-9]+)*$/);
      const vids = (e.variants ?? []).map((v) => v.id);
      expect(new Set(vids).size, e.id).toBe(vids.length);
    }
  });
});

describe('weapons area: gear', () => {
  it('has the gear the brief lists', () => {
    const want = [
      'gear_spent_case', 'gear_ammo_box', 'gear_cartridge_belt_strip', 'gear_cleaning_kit', 'gear_oil_bottle', 'gear_powder_flask',
      'gear_scope_case', 'gear_saddle_scabbard', 'gear_bow_quiver', 'gear_arrow', 'gear_dynamite_stick', 'gear_dynamite_bundle',
      'gear_fire_bottle', 'gear_throwing_knife', 'gear_hatchet', 'gear_bolas', 'gear_lasso_coiled', 'gear_lasso_loop', 'gear_spyglass',
      'gear_field_glasses', 'gear_net_launcher', 'gear_folded_net', 'gear_catch_pole', 'gear_sleeping_draught', 'gear_butterfly_net',
      'gear_speaking_trumpet', 'gear_shell_shotgun',
    ];
    const ids = new Set(gear.map((e) => e.id));
    for (const id of want) expect(ids.has(id), id).toBe(true);
  });

  it('every calibre in ammo.json has a cartridge family and a lettered box variant', () => {
    const box = gear.find((e) => e.id === 'gear_ammo_box')!;
    const boxCals = new Set([...(box.variants ?? []).map((v) => (v.options as { caliberId: string }).caliberId), box.build().meta.caliber_id]);
    for (const c of AMMO.calibers) {
      if (c.id === 'arrow' || c.id === 'thrown') continue;
      expect(familyOfCaliber(c), c.id).not.toBeNull();
      expect(boxCals.has(c.id), c.id).toBe(true);
    }
  });

  it('every arrow head in ammo.json has an arrow variant', () => {
    const arrow = gear.find((e) => e.id === 'gear_arrow')!;
    const heads = new Set([arrow.build().meta.head, ...(arrow.variants ?? []).map((v) => (v.options as { head: string }).head)]);
    for (const a of AMMO.ammo.filter((x: { caliber_id: string }) => x.caliber_id === 'arrow')) expect(heads.has(a.variant), a.id).toBe(true);
  });

  for (const e of gear) {
    it(`${e.id} builds deterministically, every variant, within budget`, () => {
      for (const v of [{ id: 'default', options: {} }, ...(e.variants ?? [])]) {
        for (const seed of [1, 2, 3]) {
          const a = e.build(v.options, seed), b = e.build(v.options, seed);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const limit = BUDGET_EXCEPTIONS[e.id]?.limit ?? BUDGETS.gear;
          expect(countTriangles(a.root), `${e.id}:${v.id}`).toBeLessThanOrEqual(limit);
          expect(a.colliders.length).toBe(0);
        }
      }
      expect(() => e.build()).not.toThrow();
    });
  }

  it('dynamite has a fuse anchor and the net launcher a muzzle', () => {
    for (const id of ['gear_dynamite_stick', 'gear_dynamite_bundle']) expect(entries.find((e) => e.id === id)!.build().anchors.fuse).toBeDefined();
    expect(entries.find((e) => e.id === 'gear_net_launcher')!.build().anchors.muzzle).toBeDefined();
  });
});

describe('weapons area: demos', () => {
  for (const e of demos) {
    it(`${e.id} builds`, () => {
      const m = e.build();
      const box = new THREE.Box3().setFromObject(m.root);
      expect(box.isEmpty()).toBe(false);
    });
  }

  it('the scale figure is 1.8 m tall', () => {
    const m = entries.find((e) => e.id === 'demo_weapons_scale_figure')!.build();
    const box = new THREE.Box3().setFromObject(m.root);
    expect(box.max.y).toBeGreaterThan(1.75);
    expect(box.max.y).toBeLessThan(1.85);
  });
});
