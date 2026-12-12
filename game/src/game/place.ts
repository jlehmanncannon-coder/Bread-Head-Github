/**
 * Put a kit model into the world: adds its scene object under game.worldRoot and its box colliders
 * to physics, tagged so bullets, AI and footsteps know what they are touching.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import type * as THREE from 'three';
import type { Game } from './game';
import type { ColliderMeta } from '../physics/physicsWorld';

/** Structural copy of the kit's model shape, so the engine does not depend on the kit package. */
export interface PlaceableModel {
  root: THREE.Object3D;
  colliders: { shape: 'box'; center: [number, number, number]; size: [number, number, number]; rotY?: number; tag?: string; material?: string }[];
  anchors: Record<string, THREE.Object3D>;
  parts: Record<string, THREE.Object3D>;
  meta: Record<string, unknown>;
}

export interface Placed<M extends PlaceableModel = PlaceableModel> {
  model: M;
  /** World position of the model origin and its yaw (three.js rotation.y). */
  pos: { x: number; y: number; z: number };
  yaw: number;
  colliders: RAPIER.Collider[];
  /** World position of a named anchor. */
  anchorWorld(name: string): { x: number; y: number; z: number } | null;
  remove(): void;
}

export interface PlaceOptions {
  /** Sit the model on the terrain at (x, z). Default true; pass false to use pos.y as given. */
  snapToGround?: boolean;
  /** Extra metadata copied onto every collider (entity id, prop id...). */
  meta?: Partial<ColliderMeta>;
  /** Skip physics (decorations, far scenery). */
  noColliders?: boolean;
}

export function placeModel<M extends PlaceableModel>(game: Game, model: M, at: { x: number; y?: number; z: number }, yaw = 0, opts: PlaceOptions = {}): Placed<M> {
  const y = opts.snapToGround === false ? at.y ?? 0 : game.terrain.height(at.x, at.z) + (at.y ?? 0);
  const pos = { x: at.x, y, z: at.z };
  model.root.position.set(pos.x, pos.y, pos.z);
  model.root.rotation.y = yaw;
  game.worldRoot.add(model.root);

  const colliders: RAPIER.Collider[] = [];
  if (!opts.noColliders) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const material = typeof model.meta.material === 'string' ? model.meta.material : undefined;
    for (const c of model.colliders) {
      const [cx, cy, cz] = c.center;
      const center = { x: pos.x + cx * cos + cz * sin, y: pos.y + cy, z: pos.z - cx * sin + cz * cos };
      colliders.push(game.physics.addStaticBox(center, { x: c.size[0], y: c.size[1], z: c.size[2] }, yaw + (c.rotY ?? 0), {
        tag: c.tag ?? 'prop', material: c.material ?? material, ...opts.meta,
      }));
    }
  }

  return {
    model, pos, yaw, colliders,
    anchorWorld(name) {
      const a = model.anchors[name];
      if (!a) return null;
      game.worldRoot.updateWorldMatrix(true, false);
      model.root.updateWorldMatrix(false, true);
      const e = a.matrixWorld.elements, r = game.worldRoot.position;
      return { x: e[12]! - r.x, y: e[13]!, z: e[14]! - r.z };
    },
    remove() {
      game.worldRoot.remove(model.root);
      for (const c of colliders) game.physics.removeCollider(c);
      colliders.length = 0;
    },
  };
}
