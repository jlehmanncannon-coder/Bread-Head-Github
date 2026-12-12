import * as THREE from 'three';
import { ModelBuilder, PartBuilder } from '../../core';
import type { KitModel, Rng, Vec3 } from '../../core';
import { bar, chain, seg, slab, tubeZ } from './geom';
import type { TubeOpts, YZ } from './geom';
import type { Paint, WeaponOptions } from './look';

export type Axis = 'x' | 'y' | 'z';

/**
 * How a moving part moves, stored in meta.part_motion so animators never guess.
 * - rotate: rotation[axis] goes from `rest` to `limit` radians (state named by `at_limit`).
 * - slide: position[axis] goes from pivot+rest to pivot+limit metres.
 * - index: rotation[axis] advances by `step` per chamber (limit = one step). Cylinders.
 * - spin: continuous rotation[axis], `limit` is one turn. Cranks, barrel clusters.
 * - rotate_slide: first rotates about `axis` to `limit` (fraction `split` of the travel), then slides
 *   along `slide_axis` by `slide_limit`. Turn-bolts.
 * - bow_draw: the bow string; use poseWeapon()/applyPartMotion(), which also bends the limbs.
 * `pivot` is the part's rest position in its parent's space; `parent` names the parent part if any.
 * `drives` lists other parts that move with this one (same 0..1 travel) in a normal cycle.
 */
export interface PartMotion {
  type: 'rotate' | 'slide' | 'index' | 'spin' | 'rotate_slide' | 'bow_draw';
  axis: Axis;
  rest: number;
  limit: number;
  at_limit: string;
  pivot: Vec3;
  parent?: string;
  step?: number;
  count?: number;
  slide_axis?: Axis;
  slide_limit?: number;
  split?: number;
  drives?: string[];
  note?: string;
}

export type MotionSpec = Omit<PartMotion, 'pivot' | 'parent'>;

export const rot = (axis: Axis, limit: number, at_limit: string, extra: Partial<MotionSpec> = {}): MotionSpec => ({ type: 'rotate', axis, rest: 0, limit, at_limit, ...extra });
export const slide = (axis: Axis, limit: number, at_limit: string, extra: Partial<MotionSpec> = {}): MotionSpec => ({ type: 'slide', axis, rest: 0, limit, at_limit, ...extra });

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addv = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/**
 * Wraps ModelBuilder for weapons. Everything is authored in "design" coordinates; `O` shifts the
 * design so the firing hand lands on the origin. Part geometry is drawn in design coordinates too:
 * rig.pb(pivot) returns a PartBuilder already offset so the pivot is the part's origin.
 */
export class Rig {
  readonly m: ModelBuilder;
  readonly body = new PartBuilder();
  readonly O: Vec3;
  readonly motions: Record<string, PartMotion> = {};
  readonly poses: Record<string, Record<string, number>> = { rest: {} };
  private dpiv: Record<string, Vec3> = {};

  constructor(name: string, O: Vec3 = [0, 0, 0]) {
    this.m = new ModelBuilder(name);
    this.O = O;
    this.body.push(O);
  }

  pb(pivot: Vec3): PartBuilder {
    const p = new PartBuilder();
    p.push([-pivot[0], -pivot[1], -pivot[2]]);
    return p;
  }

  part(name: string, pb: PartBuilder, pivot: Vec3, motion: MotionSpec, parent?: string): THREE.Object3D {
    const local = parent ? sub(pivot, this.dpiv[parent]!) : addv(pivot, this.O);
    const holder = this.m.part(name, pb.build(name), local, parent ? this.m.parts[parent]! : this.m.root);
    this.dpiv[name] = pivot;
    this.motions[name] = { ...motion, pivot: local, ...(parent ? { parent } : {}) };
    return holder;
  }

  has(name: string): boolean {
    return !!this.m.parts[name];
  }

  anchor(name: string, pos: Vec3, parent?: string): void {
    const local = parent ? sub(pos, this.dpiv[parent]!) : addv(pos, this.O);
    this.m.anchor(name, local, [0, 0, 0], parent ? this.m.parts[parent]! : this.m.root);
  }

  /** Design-space position of a registered part pivot. */
  pivotOf(name: string): Vec3 | undefined {
    return this.dpiv[name];
  }

  finish(meta: Record<string, unknown>, pose: WeaponOptions['pose'] | undefined): KitModel {
    this.m.add(this.body.build('body'));
    const model = this.m.finish({ ...meta, part_motion: this.motions, poses: this.poses });
    if (pose) poseWeapon(model, pose);
    return model;
  }
}

/** Set one part to a 0..1 fraction of its travel (index/spin parts accept any number of steps/turns). */
export function applyPartMotion(model: KitModel, name: string, t: number): void {
  const motions = model.meta.part_motion as Record<string, PartMotion> | undefined;
  const mo = motions?.[name];
  const obj = model.parts[name];
  if (!mo || !obj) return;
  obj.position.set(...mo.pivot);
  obj.rotation.set(0, 0, 0);
  obj.scale.set(1, 1, 1);
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  switch (mo.type) {
    case 'rotate':
      obj.rotation[mo.axis] = mo.rest + (mo.limit - mo.rest) * t;
      break;
    case 'slide':
      obj.position[mo.axis] = mo.pivot['xyz'.indexOf(mo.axis)]! + mo.rest + (mo.limit - mo.rest) * t;
      break;
    case 'index':
    case 'spin':
      obj.rotation[mo.axis] = mo.limit * t;
      break;
    case 'rotate_slide': {
      const split = mo.split ?? 0.4;
      obj.rotation[mo.axis] = mo.limit * clamp(t / split);
      const sa = mo.slide_axis ?? 'z';
      obj.position[sa] = mo.pivot['xyz'.indexOf(sa)]! + (mo.slide_limit ?? 0) * clamp((t - split) / (1 - split));
      break;
    }
    case 'bow_draw':
      poseBow(model, t);
      break;
  }
}

/** Apply a named pose from meta.poses, or a map of part -> travel. Parts not named go to rest. */
export function poseWeapon(model: KitModel, pose: string | Record<string, number>): void {
  const poses = (model.meta.poses as Record<string, Record<string, number>> | undefined) ?? {};
  const map = typeof pose === 'string' ? poses[pose] ?? {} : pose;
  const motions = (model.meta.part_motion as Record<string, PartMotion> | undefined) ?? {};
  for (const name of Object.keys(motions)) {
    if (motions[name]!.type === 'bow_draw') continue;
    applyPartMotion(model, name, map[name] ?? 0);
  }
  const bowPart = Object.keys(motions).find((n) => motions[n]!.type === 'bow_draw');
  if (bowPart) poseBow(model, map[bowPart] ?? 0);
}

/** Bow draw: limbs bend, the string's nock comes back and its two halves re-aim at the limb tips. */
export function poseBow(model: KitModel, f: number): void {
  const bow = model.meta.bow as { draw_m: number; limb_bend: number; tip_top: Vec3; tip_bottom: Vec3; half_top: number; half_bottom: number } | undefined;
  const motions = model.meta.part_motion as Record<string, PartMotion>;
  if (!bow) return;
  const lt = model.parts.limb_top, lb = model.parts.limb_bottom, st = model.parts.string;
  if (!lt || !lb || !st) return;
  lt.rotation.set(bow.limb_bend * f, 0, 0);
  lb.rotation.set(-bow.limb_bend * f, 0, 0);
  const sp = motions.string!.pivot;
  st.position.set(sp[0], sp[1], sp[2] + bow.draw_m * f);
  st.rotation.set(0, 0, 0);
  // tips in root space
  const tip = (limb: THREE.Object3D, local: Vec3) => new THREE.Vector3(...local).applyEuler(limb.rotation).add(limb.position);
  const tt = tip(lt, bow.tip_top), tb = tip(lb, bow.tip_bottom);
  const top = st.getObjectByName('string_top_holder'), bot = st.getObjectByName('string_bottom_holder');
  if (top) {
    const v = tt.clone().sub(st.position);
    top.rotation.set(Math.atan2(v.z, v.y), 0, 0);
    top.scale.set(1, v.length() / bow.half_top, 1);
  }
  if (bot) {
    const v = tb.clone().sub(st.position);
    bot.rotation.set(Math.atan2(-v.z, -v.y), 0, 0);
    bot.scale.set(1, v.length() / bow.half_bottom, 1);
  }
}

/**
 * Drawing context for one weapon: the rig, the paint, the resolved options, and paint-aware shape helpers.
 * Roles ('barrel', 'frame', 'wood', 'grip', 'furn', 'trim', 'bore'...) are resolved by Paint.
 */
export class Gun {
  constructor(
    readonly rig: Rig,
    readonly paint: Paint,
    readonly o: WeaponOptions,
    readonly rng: Rng,
  ) {}

  get body(): PartBuilder {
    return this.rig.body;
  }

  box(pb: PartBuilder, size: Vec3, center: Vec3, role: string | number, rotv?: Vec3): void {
    pb.box(size, center, this.paint.c(role), { faceColors: this.paint.faces(role), ...(rotv ? { rot: rotv } : {}) });
  }

  bar(pb: PartBuilder, x: number, y: number, z0: number, z1: number, w: number, h: number, role: string | number): void {
    bar(pb, x, y, z0, z1, w, h, this.paint.c(role), { faceColors: this.paint.faces(role) });
  }

  slab(pb: PartBuilder, pts: YZ[], hx: number, role: string | number, x = 0, rimRole?: string | number): void {
    const rim = rimRole ?? role;
    slab(pb, pts, hx, this.paint.c(role), { x, back: this.paint.c(role), rimColors: pts.map(() => this.paint.c(rim)) });
  }

  tube(pb: PartBuilder, r: number, z0: number, z1: number, x: number, y: number, sides: number, role: string | number, o: TubeOpts = {}): void {
    tubeZ(pb, r, z0, z1, x, y, sides, this.paint.c(role), { sideColor: () => this.paint.c(role), ...o });
  }

  seg(pb: PartBuilder, a: YZ, b: YZ, w: number, t: number, role: string | number, x = 0): void {
    seg(pb, a, b, w, t, this.paint.c(role), x, t * 0.35);
  }

  chain(pb: PartBuilder, pts: YZ[], w: number, t: number, role: string | number, x = 0): void {
    chain(pb, pts, w, t, this.paint.c(role), x);
  }
}
