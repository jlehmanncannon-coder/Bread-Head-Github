/**
 * Build context handed to every recipe: the level of detail, the sink to draw into, the plan, the
 * kit, and where colliders go (near level only).
 */
import * as THREE from 'three';
import type { Lod, Piece } from '../plan/types';
import type { WorldPlan } from '../plan/plan';
import type { KitLib, KitModelLike } from './kitlib';
import type { Sink } from './sink';

export interface ColliderSpec {
  x: number; y: number; z: number;
  sx: number; sy: number; sz: number;
  yaw: number;
  tag: string;
  material?: string;
}

export const COLORS = {
  ballast: 0x8d8273,
  ballastSide: 0x9d917f,
  ballastDark: 0x6f6659,
  tie: 0x5e4030,
  railSide: 0x5f6266,
  railTop: 0xb9bdc2,
  timber: 0x8f6c48,
  timberDark: 0x5e4630,
  timberGrey: 0x9a8c7a,
  creosote: 0x4e3b2c,
  iron: 0x4a5258,
  ironDark: 0x34393e,
  bridgeGreen: 0x3e5a4c,
  stone: 0xb0a690,
  stoneDark: 0x8e8574,
  paintWhite: 0xece6d8,
  paintCream: 0xf0e2c0,
  paintRed: 0xb5412f,
  signRed: 0xb03a2e,
  ink: 0x2a2420,
  htGreen: 0x1e3a2e,
  brass: 0xe8b840,
  sspRed: 0x8c1d1d,
  ppBrown: 0x5a2e1a,
  tin: 0xa9adab,
  rope: 0xb99b63,
  hay: 0xd9bf62,
  rust: 0x8a4b2a,
  bone: 0xe6dcc4,
  earth: 0x7a6248,
  ash: 0x4a4540,
  water: 0x4f93ad,
};

export function livery(company: string): { body: number; trim: number } {
  if (company === 'southern_spite_and_pacific') return { body: COLORS.sspRed, trim: COLORS.paintCream };
  if (company === 'pickaxe_and_peak') return { body: COLORS.ppBrown, trim: COLORS.brass };
  return { body: COLORS.htGreen, trim: COLORS.brass };
}

const _box = new THREE.Box3();

export interface PlaceOpts {
  /** Also drawn at the mid level. */
  big?: boolean;
  /** Add the model's colliders (near level). Default true; tilted models never collide. */
  collide?: boolean;
  scale?: number;
  /** Rotation about the model's own forward axis (a wagon on its side), radians. */
  roll?: number;
  /** Rotation about the model's own X axis (nose down), radians. */
  pitch?: number;
}

export class BuildCtx {
  /** Triangles added by kit models (for stats). */
  kitTris = 0;
  constructor(
    readonly lod: Lod,
    readonly sink: Sink,
    readonly plan: WorldPlan,
    readonly kit: KitLib,
    readonly colliders: ColliderSpec[] | null,
  ) {}

  get g() { return this.plan.ground; }
  h(x: number, z: number): number { return this.plan.ground.height(x, z); }
  /** Base height of a piece. */
  y(p: Piece): number { return p.y ?? this.h(p.x, p.z); }

  /** A box collider in world space (near level only). Sizes are full extents; yaw like three.js. */
  col(x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number, tag = 'prop', material?: string): void {
    if (!this.colliders) return;
    this.colliders.push({ x, y, z, sx, sy, sz, yaw, tag, material });
  }

  /**
   * Bake a kit model at a world transform. Near: everything plus its colliders. Mid: only if `big`.
   * Far: nothing (recipes draw their own silhouettes).
   */
  place(model: KitModelLike, x: number, y: number, z: number, yaw: number, o: PlaceOpts = {}): void {
    if (this.lod === 2 || (this.lod === 1 && !o.big)) return;
    this.kitTris += this.sink.model(model.root, x, y, z, yaw, o.scale ?? 1, o.roll ?? 0, o.pitch ?? 0);
    if (this.lod === 0 && o.collide !== false && !o.roll && !o.pitch && this.colliders) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const mat = typeof model.meta.material === 'string' ? model.meta.material : undefined;
      for (const k of model.colliders) {
        const [cx, cy, cz] = k.center;
        this.colliders.push({
          x: x + cx * c + cz * s, y: y + cy, z: z - cx * s + cz * c,
          sx: k.size[0], sy: k.size[1], sz: k.size[2], yaw: yaw + (k.rotY ?? 0), tag: k.tag ?? 'prop', material: k.material ?? mat,
        });
      }
    }
  }

  /** Build and bake a kit model by id; false if the kit does not have it (the caller draws a stand-in). */
  kitPlace(id: string, opts: Record<string, unknown>, seed: number, x: number, y: number, z: number, yaw: number, o: PlaceOpts = {}): boolean {
    if (!this.kit.has(id)) return false;
    if (this.lod === 2 || (this.lod === 1 && !o.big)) return true;
    const m = this.kit.build(id, opts, seed);
    if (!m) return false;
    this.place(m, x, y, z, yaw, o);
    disposeTree(m.root);
    return true;
  }

  /** Model-space bounding box of a kit model (after building), for silhouettes. */
  static bounds(m: KitModelLike): THREE.Box3 {
    m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.updateMatrixWorld(true);
    return _box.setFromObject(m.root);
  }
}

export function disposeTree(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) mesh.geometry.dispose();
  });
}
