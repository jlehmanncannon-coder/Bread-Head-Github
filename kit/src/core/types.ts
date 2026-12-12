import type * as THREE from 'three';

export type Vec3 = [number, number, number];

/** Axis-aligned (optionally yawed) box used for physics and for AI cover queries. Model-local metres. */
export interface KitCollider {
  shape: 'box';
  center: Vec3;
  size: Vec3;
  /** Rotation about Y in radians. */
  rotY?: number;
  /**
   * What it is: 'wall', 'floor', 'roof', 'door', 'stairs', 'cover_low' (waist-high: crouch behind it),
   * 'cover_high' (hides a standing person), 'prop', 'ladder' (climbable face), 'window' (an opening or
   * glass that bullets and sight pass but bodies do not), 'flippable' (a table that can be tipped for cover).
   */
  tag?: string;
  /** 'wood' | 'metal' | 'glass' | 'stone' | 'brick' | 'adobe' | 'cloth' | 'straw' | 'paper' | 'dirt'. Bullets and sound use it. Defaults to the model's meta.material. */
  material?: string;
}

/**
 * What every kit generator returns.
 *
 * Conventions (same as the game): metres, Y up, the model's FRONT / FORWARD is -Z, +X is its right.
 * - Buildings, props, vehicles: origin on the ground at the footprint centre.
 * - Hand-held items (weapons, tools): origin at the grip, muzzle/business end toward -Z, +Y up.
 */
export interface KitModel {
  root: THREE.Group;
  /** Solid volumes in model-local space. Empty for hand-held items. */
  colliders: KitCollider[];
  /** Named empties for attaching things: 'muzzle', 'door', 'seat_driver', 'coupler_front', 'sign', 'smoke'... */
  anchors: Record<string, THREE.Object3D>;
  /** Named moving parts the game animates: 'hammer', 'cylinder', 'lever', 'door_l', 'wheel_fl'... Pivot at the part's origin. */
  parts: Record<string, THREE.Object3D>;
  /** Free-form facts for the game: footprint, storeys, interior flag, seats, capacity, weapon id... */
  meta: Record<string, unknown>;
}

export interface KitVariant<O> {
  id: string;
  name: string;
  options: Partial<O>;
}

/** One catalogue item. `build` must be deterministic for a given (options, seed). */
export interface KitEntry<O = Record<string, unknown>> {
  /** snake_case, unique across the whole kit, stable forever. */
  id: string;
  name: string;
  /** Gallery group, for example 'building/town', 'vehicle/rail', 'weapon/revolver', 'prop/street'. */
  category: string;
  tags?: string[];
  variants?: KitVariant<O>[];
  build(options?: Partial<O>, seed?: number): KitModel;
}

/** Every area folder exports this from its index.ts. */
export interface KitArea {
  entries: KitEntry<any>[];
}
