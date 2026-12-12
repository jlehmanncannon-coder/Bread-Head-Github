import * as THREE from 'three';
import { ModelBuilder, PartBuilder, Rng } from '../../core';
import type { KitModel, Vec3 } from '../../core';

interface Frame {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4 + 0;

/**
 * Build context for city models: one static PartBuilder plus a ModelBuilder, with a frame stack
 * (position + yaw) that moves geometry, colliders, anchors and parts together. Composite entries
 * (terraces, demos, city hall wings) place several buildings into one model with `at()`.
 */
export class Ctx {
  readonly m: ModelBuilder;
  readonly b = new PartBuilder();
  readonly rng: Rng;
  private frames: Frame[] = [{ x: 0, y: 0, z: 0, yaw: 0 }];
  private scopes: string[] = [];

  constructor(name: string, seed: number) {
    this.m = new ModelBuilder(name);
    this.rng = new Rng(seed);
  }

  private get f(): Frame {
    return this.frames[this.frames.length - 1]!;
  }

  /** Current frame point -> model space. */
  tp(p: Vec3): Vec3 {
    const f = this.f;
    const c = Math.cos(f.yaw);
    const s = Math.sin(f.yaw);
    return [f.x + p[0] * c + p[2] * s, f.y + p[1], f.z - p[0] * s + p[2] * c];
  }

  /** Run `fn` inside a frame offset by `pos` and turned by `yaw` (radians about Y). */
  at<T>(pos: Vec3, yaw: number, fn: () => T): T {
    const p = this.tp(pos);
    this.frames.push({ x: p[0], y: p[1], z: p[2], yaw: this.f.yaw + yaw });
    this.b.push(pos, [0, yaw, 0]);
    try {
      return fn();
    } finally {
      this.b.pop();
      this.frames.pop();
    }
  }

  /** Anchor and part names created inside get `_<suffix>` appended (empty suffix: unchanged). */
  scoped<T>(suffix: string, fn: () => T): T {
    this.scopes.push(suffix);
    try {
      return fn();
    } finally {
      this.scopes.pop();
    }
  }

  nm(n: string): string {
    const s = this.scopes.filter(Boolean).join('_');
    return s ? `${n}_${s}` : n;
  }

  col(center: Vec3, size: Vec3, tag: string, rotY = 0): this {
    const c = this.tp(center);
    let yaw = this.f.yaw + rotY;
    let sz: Vec3 = [size[0], size[1], size[2]];
    const q = yaw / (Math.PI / 2);
    const qr = Math.round(q);
    if (Math.abs(q - qr) < 1e-6) {
      if (Math.abs(qr) % 2 === 1) sz = [size[2], size[1], size[0]];
      yaw = 0;
    }
    this.m.collider([r4(c[0]), r4(c[1]), r4(c[2])], [r4(sz[0]), r4(sz[1]), r4(sz[2])], tag, yaw ? r4(yaw) : undefined);
    return this;
  }

  /** Collider from min/max corners in the current frame. */
  colMM(min: Vec3, max: Vec3, tag: string): this {
    return this.col(
      [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
      [Math.abs(max[0] - min[0]), Math.abs(max[1] - min[1]), Math.abs(max[2] - min[2])],
      tag,
    );
  }

  anchor(name: string, pos: Vec3, yaw = 0): THREE.Object3D {
    const p = this.tp(pos);
    return this.m.anchor(this.nm(name), [r4(p[0]), r4(p[1]), r4(p[2])], [0, this.f.yaw + yaw, 0]);
  }

  /** Register a moving part whose geometry was built relative to `pivot` (in the current frame). */
  part(name: string, mesh: THREE.Object3D, pivot: Vec3, parent?: THREE.Object3D): THREE.Object3D {
    if (parent) return this.m.part(this.nm(name), mesh, pivot, parent);
    const f = this.f;
    const g = new THREE.Group();
    g.name = `frame:${this.nm(name)}`;
    g.position.set(f.x, f.y, f.z);
    g.rotation.y = f.yaw;
    this.m.root.add(g);
    return this.m.part(this.nm(name), mesh, pivot, g);
  }

  finish(meta: Record<string, unknown>): KitModel {
    this.m.add(this.b.build('body'));
    return this.m.finish(meta);
  }
}
