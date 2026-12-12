/**
 * Weapon models behind a small interface. The real models come from the kit (`@kit/areas/weapons`):
 * named moving parts with motion metadata and anchors (muzzle, aim, sight_front, support_hand...).
 * Until the kit has a builder for a weapon, an obviously-placeholder grey box gun stands in.
 *
 * Convention (kit): origin at the firing grip, muzzle toward -Z, +Y up, metres.
 */
import * as THREE from 'three';
import { buildWeapon, applyPartMotion } from '@kit/areas/weapons';

export interface GunModel {
  root: THREE.Object3D;
  anchors: Record<string, THREE.Object3D>;
  parts: Record<string, THREE.Object3D>;
  meta: Record<string, unknown>;
  /** True when this is the grey stand-in, not the kit model. */
  placeholder: boolean;
  /** Set a named part to a 0..1 travel (index/spin parts accept steps/turns). */
  setPart(name: string, t: number): void;
}

export interface ModelPort {
  build(weaponId: string, info: { category: string; handedness: string; barrel_length_m?: number; upgrades?: string[] }, seed?: number): GunModel;
}

/** The grey box gun. Clearly a placeholder: flat grey, no detail, labelled in meta. */
export function placeholderGun(info: { category: string; handedness: string; barrel_length_m?: number }): GunModel {
  const root = new THREE.Group();
  root.name = 'placeholder_gun';
  const mat = new THREE.MeshLambertMaterial({ color: 0x8a8a8a });
  const long = info.handedness === 'two_handed';
  const barrel = Math.max(0.12, info.barrel_length_m ?? (long ? 0.6 : 0.16));
  const add = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    root.add(m);
  };
  add(0.035, 0.11, 0.045, 0, -0.04, 0.01); // grip
  add(0.04, 0.05, 0.12, 0, 0.035, -0.04); // frame
  add(0.022, 0.022, barrel, 0, 0.045, -0.1 - barrel / 2); // barrel
  if (long) add(0.04, 0.07, 0.32, 0, -0.01, 0.2); // stock
  const anchor = (name: string, x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.name = name;
    o.position.set(x, y, z);
    root.add(o);
    return o;
  };
  const anchors: Record<string, THREE.Object3D> = {
    muzzle: anchor('muzzle', 0, 0.045, -0.1 - barrel),
    aim: anchor('aim', 0, 0.075, 0.0),
    sight_rear: anchor('sight_rear', 0, 0.075, -0.02),
    sight_front: anchor('sight_front', 0, 0.075, -0.1 - barrel + 0.01),
    ejection: anchor('ejection', 0.02, 0.05, -0.04),
    support_hand: anchor('support_hand', 0, -0.01, long ? -0.32 : 0.0),
    loading: anchor('loading', 0.02, 0.04, -0.02),
  };
  return { root, anchors, parts: {}, meta: { placeholder: true }, placeholder: true, setPart: () => undefined };
}

const warned = new Set<string>();

/** Kit models where a builder exists; the placeholder otherwise. */
export const kitModels: ModelPort = {
  build(weaponId, info, seed = 1) {
    try {
      const m = buildWeapon(weaponId, {}, seed);
      return {
        root: m.root, anchors: m.anchors, parts: m.parts, meta: m.meta, placeholder: false,
        setPart: (name, t) => applyPartMotion(m, name, t),
      };
    } catch (e) {
      if (!warned.has(weaponId)) { warned.add(weaponId); console.warn(`[gunplay] kit has no model for ${weaponId} yet (${e instanceof Error ? e.message : String(e)}); using the grey placeholder`); }
      return placeholderGun(info);
    }
  },
};
