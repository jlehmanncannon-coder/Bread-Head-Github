import * as fs from 'node:fs';
import * as path from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { countTriangles } from '../../src/core';
import type { KitEntry, KitModel } from '../../src/core';
import { applyPartMotion, budgetFor, buildWeapon, entries, poseWeapon, requiredPartsFor, weaponEntryId } from '../../src/areas/weapons';
import type { PartMotion } from '../../src/areas/weapons';

// The data is read from disk at test time: the gunplay designer may still be changing it.
const DATA = path.resolve(__dirname, '../../../data/weapons/weapons.json');
interface W {
  id: string;
  name: string;
  category: string;
  action_type: string;
  handedness?: string;
  tags: string[];
  barrel_length_m: number;
  reload_type?: string;
}
const WEAPONS: W[] = JSON.parse(fs.readFileSync(DATA, 'utf8')).weapons.map((w: W) => ({ ...w, tags: w.tags ?? [] }));

const NON_FIREARM = new Set(['bow', 'thrown', 'melee', 'lasso']);
const isFirearm = (w: W) => !NON_FIREARM.has(w.action_type);

/** What the data's barrel length implies for overall length: barrel plus the action/stock behind it. */
function impliedLength(w: W): number | null {
  if (!(w.barrel_length_m > 0)) return null;
  const overhead: Record<string, number> = {
    single_action_revolver: 0.14,
    double_action_revolver: 0.12,
    semi_auto_pistol: 0.19,
    break_action_pistol: w.tags.includes('derringer') ? 0.05 : 0.09,
    lever: 0.48,
    pump: 0.47,
    bolt: 0.48,
    single_shot_block: 0.48,
    muzzleloader: 0.4,
    break_action: 0.43,
    crank_gun: 0.45,
  };
  const o = overhead[w.action_type];
  return o === undefined ? null : w.barrel_length_m + o;
}

function bounds(model: KitModel): THREE.Box3 {
  model.root.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(model.root);
}

function rootPos(model: KitModel, name: string): THREE.Vector3 {
  model.root.updateWorldMatrix(true, true);
  const a = model.anchors[name]!;
  const inv = model.root.matrixWorld.clone().invert();
  return a.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
}

const entryFor = (id: string): KitEntry<any> | undefined => entries.find((e) => e.id === weaponEntryId(id));

describe('weapons: one entry per weapon in the data', () => {
  it('reads a non-empty weapon list', () => {
    expect(WEAPONS.length).toBeGreaterThan(30);
  });

  for (const w of WEAPONS) {
    describe(w.id, () => {
      it('has an entry with the right id, category and name', () => {
        const e = entryFor(w.id);
        expect(e, `missing entry for ${w.id}`).toBeDefined();
        expect(e!.category).toBe(`weapon/${w.category}`);
        expect(e!.name).toBe(w.name);
      });

      it('builds for seeds 1, 2, 3 and is deterministic', () => {
        const e = entryFor(w.id)!;
        for (const seed of [1, 2, 3]) {
          const a = e.build({}, seed), b = e.build({}, seed);
          expect(countTriangles(a.root)).toBe(countTriangles(b.root));
          const ba = bounds(a), bb = bounds(b);
          expect(ba.min.toArray()).toEqual(bb.min.toArray());
          expect(ba.max.toArray()).toEqual(bb.max.toArray());
        }
        expect(() => e.build()).not.toThrow();
      });

      it('fits its triangle budget, default and every variant', () => {
        const e = entryFor(w.id)!;
        const all = [{ id: 'default', options: {} as Record<string, unknown> }, ...(e.variants ?? [])];
        for (const v of all) {
          const m = e.build(v.options, 1);
          const sights = (m.meta.sights as string | undefined) ?? '';
          const engraving = (m.meta.engraving as string | undefined) ?? '';
          const limit = budgetFor(e.id, w.id, { sights, engraving });
          expect(countTriangles(m.root), `${e.id}:${v.id}`).toBeLessThanOrEqual(limit);
        }
      });

      it('carries the meta the game needs', () => {
        const m = buildWeapon(w.id);
        expect(m.meta.weapon_id).toBe(w.id);
        expect(m.meta.action_type).toBe(w.action_type);
        expect(typeof m.meta.length_m).toBe('number');
        expect(m.meta.two_handed).toBe(w.handedness === 'two_handed' && !['thrown', 'melee'].includes(w.action_type));
        expect(m.colliders.length).toBe(0);
      });

      it('has the moving parts its action needs, each described in meta.part_motion', () => {
        const m = buildWeapon(w.id);
        const parts = Object.keys(m.parts);
        for (const p of requiredPartsFor(w as never)) expect(parts, `${w.id} needs ${p}`).toContain(p);
        const motion = m.meta.part_motion as Record<string, PartMotion>;
        expect(Object.keys(motion).sort()).toEqual([...parts].sort());
        for (const [name, mo] of Object.entries(motion)) {
          expect(['rotate', 'slide', 'index', 'spin', 'rotate_slide', 'bow_draw']).toContain(mo.type);
          expect(['x', 'y', 'z']).toContain(mo.axis);
          expect(Number.isFinite(mo.limit), name).toBe(true);
          expect(mo.at_limit.length).toBeGreaterThan(0);
        }
      });

      it('survives every part at its travel limit and every named pose', () => {
        const m = buildWeapon(w.id);
        for (const name of Object.keys(m.parts)) {
          expect(() => applyPartMotion(m, name, 1)).not.toThrow();
          expect(() => applyPartMotion(m, name, 0)).not.toThrow();
        }
        for (const pose of Object.keys((m.meta.poses as object) ?? {})) expect(() => poseWeapon(m, pose)).not.toThrow();
        // back to rest gives back the rest bounds
        const rest = bounds(buildWeapon(w.id));
        poseWeapon(m, 'rest');
        const again = bounds(m);
        expect(again.min.distanceTo(rest.min)).toBeLessThan(1e-6);
        expect(again.max.distanceTo(rest.max)).toBeLessThan(1e-6);
      });

      if (isFirearm(w)) {
        it('has muzzle, aim and sight anchors and a trigger', () => {
          const m = buildWeapon(w.id);
          for (const a of ['muzzle', 'aim', 'sight_front', 'sight_rear', 'ejection', 'loading']) expect(Object.keys(m.anchors), a).toContain(a);
          if (w.action_type !== 'crank_gun') expect(Object.keys(m.parts)).toContain('trigger');
          if (w.handedness === 'two_handed') for (const a of ['support_hand', 'sling_front', 'sling_rear']) expect(Object.keys(m.anchors), a).toContain(a);
        });

        it('puts the muzzle at the front of the barrel, on the bore axis', () => {
          const m = buildWeapon(w.id);
          const b = bounds(m);
          const bores = m.meta.bores as [number, number][];
          expect(bores.length).toBeGreaterThan(0);
          for (const name of ['muzzle', 'muzzle_2']) {
            if (!m.anchors[name]) continue;
            const p = rootPos(m, name);
            // the primary muzzle is the front of the gun; a second barrel may be shorter (the Grapeshot's shot barrel)
            if (name === 'muzzle') expect(Math.abs(p.z - b.min.z), `${name} z vs front of model`).toBeLessThan(0.02);
            else expect(p.z - rootPos(m, 'muzzle').z).toBeLessThan(0.1);
            const onBore = bores.some(([x, y]) => Math.hypot(p.x - x, p.y - y) < 0.002);
            expect(onBore, `${name} on a bore`).toBe(true);
          }
        });

        it('aims along the sight line, just behind the rear sight', () => {
          const m = buildWeapon(w.id);
          const f = rootPos(m, 'sight_front'), r = rootPos(m, 'sight_rear'), a = rootPos(m, 'aim');
          expect(f.z).toBeLessThan(r.z);
          expect(a.z).toBeGreaterThan(r.z);
          expect(a.distanceTo(r)).toBeLessThan(0.05);
          const dir = r.clone().sub(f).normalize();
          const off = a.clone().sub(r).normalize();
          expect(dir.dot(off)).toBeGreaterThan(0.999);
        });

        const L = impliedLength(w);
        if (L !== null) {
          it('is within 15% of the length the barrel implies', () => {
            const m = buildWeapon(w.id);
            const len = m.meta.length_m as number;
            expect(Math.abs(len - L) / L, `length ${len} vs implied ${L.toFixed(3)}`).toBeLessThanOrEqual(0.15);
          });
        }
      }
    });
  }
});

describe('weapons: conventions', () => {
  it('hand-held models hold the grip at the origin', () => {
    for (const w of WEAPONS) {
      if (w.action_type === 'crank_gun' || w.action_type === 'lasso') continue;
      const m = buildWeapon(w.id);
      const b = bounds(m);
      expect(b.containsPoint(new THREE.Vector3(0, 0, 0)), w.id).toBe(true);
    }
  });

  it('upgrades from the data change the model where they are visible', () => {
    const plain = buildWeapon('bellweather_arbiter');
    const long = buildWeapon('bellweather_arbiter', { upgrades: ['barrel_long'] });
    expect(long.meta.length_m as number).toBeGreaterThan(plain.meta.length_m as number);
    const scoped = buildWeapon('thackeray_m73_homesteader', { upgrades: ['scope_tube_4x'] });
    expect(bounds(scoped).max.y).toBeGreaterThan(bounds(buildWeapon('thackeray_m73_homesteader')).max.y);
  });

  it('condition dulls the finish', () => {
    const colours = (m: KitModel) => {
      const set = new Set<string>();
      m.root.traverse((o) => {
        const g = (o as THREE.Mesh).geometry;
        if (g) {
          const c = g.getAttribute('color');
          for (let i = 0; i < c.count; i += 3) set.add(`${c.getX(i).toFixed(3)},${c.getY(i).toFixed(3)},${c.getZ(i).toFixed(3)}`);
        }
      });
      return set;
    };
    const fresh = colours(buildWeapon('bellweather_arbiter', { condition: 1 }));
    const rusty = colours(buildWeapon('bellweather_arbiter', { condition: 0 }));
    expect([...rusty].filter((c) => !fresh.has(c)).length).toBeGreaterThan(5);
  });

  it('the bow string draws back and the limbs bend', () => {
    const m = buildWeapon('pomfrey_archery_longbow');
    const rest = rootPos(m, 'nock').z;
    poseWeapon(m, { string: 1 });
    expect(rootPos(m, 'nock').z - rest).toBeGreaterThan(0.5);
    expect(m.parts.limb_top!.rotation.x).toBeGreaterThan(0.1);
  });

  it('break actions carry their muzzles when opened', () => {
    const m = buildWeapon('kettleby_coach_gun');
    const before = rootPos(m, 'muzzle');
    poseWeapon(m, 'open');
    expect(rootPos(m, 'muzzle').y).toBeLessThan(before.y - 0.1);
  });
});
