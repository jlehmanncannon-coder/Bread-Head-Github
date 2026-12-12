import * as THREE from 'three';
import { Rng, hashString, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import type { WeaponData } from './data';
import { Paint, WOOD, gripColor, resolveOptions } from './look';
import type { WeaponOptions } from './look';
import { Gun, Rig, poseWeapon } from './rig';

export function startGun(
  w: WeaponData,
  defaults: Partial<WeaponOptions>,
  options: Partial<WeaponOptions>,
  seed: number,
  O: Vec3,
  furniture: 'match' | 'brass' | 'steel' | 'iron' = 'match',
): { g: Gun; rig: Rig } {
  const rng = new Rng((seed * 2654435761) ^ hashString(w.id));
  const o = resolveOptions(defaults, options);
  const wood = shade(WOOD[o.wood] ?? WOOD.walnut, rng.range(-0.05, 0.05));
  const grip = gripColor(o.grip, wood);
  const paint = new Paint(o.finish, wood, grip, furniture, o.condition, rng.fork('paint'));
  const rig = new Rig(`weapon_${w.id}`, O);
  return { g: new Gun(rig, paint, o, rng), rig };
}

/** Assemble the model, record the facts the game needs, then apply the requested pose. */
export function finishGun(g: Gun, w: WeaponData, extra: Record<string, unknown>): KitModel {
  const o = g.o;
  const O = g.rig.O;
  if (Array.isArray(extra.bores)) extra = { ...extra, bores: (extra.bores as [number, number][]).map(([x, y]) => [r3(x + O[0]), r3(y + O[1])]) };
  const model = g.rig.finish(
    {
      weapon_id: w.id,
      name: w.name,
      category: w.category,
      action_type: w.action_type,
      two_handed: w.handedness === 'two_handed',
      hand_held: true,
      caliber_id: w.caliber_id ?? null,
      capacity: w.capacity ?? null,
      finish: o.finish,
      sights: o.sights,
      engraving: o.engraving,
      barrel_option: o.barrel,
      condition: o.condition,
      upgrades: o.upgrades,
      grip_origin_offset: O,
      ...extra,
    },
    undefined,
  );
  model.root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(model.root);
  model.meta.length_m = Math.round((box.max.z - box.min.z) * 1000) / 1000;
  model.meta.bounds_m = { min: box.min.toArray().map(r3), max: box.max.toArray().map(r3) };
  if (o.pose && o.pose !== 'rest') poseWeapon(model, o.pose);
  return model;
}

const r3 = (v: number) => Math.round(v * 1000) / 1000;
