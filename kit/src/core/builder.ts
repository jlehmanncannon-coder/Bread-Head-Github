import * as THREE from 'three';
import type { KitCollider, KitModel, Vec3 } from './types';
import { SurfaceRecorder, applyModelSurface } from './surfaceBake';
import type { SurfaceClass } from './surfaces';

export type ColorInput = number | string | THREE.Color;

export interface ShapeOpts {
  /** Euler rotation in radians, applied about the shape's own centre, order XYZ. */
  rot?: Vec3;
  /**
   * Optional: what the shape is made of (`SURF.brick`, `SURF.canvas`...), for the kit surface
   * material. Leave it out and it is worked out from the colour, which is right almost always.
   */
  material?: SurfaceClass;
}

let sharedMaterial: THREE.Material | null = null;

/** The one material every kit mesh uses (vertex colours, flat faces). The game may replace it. */
export function kitMaterial(): THREE.Material {
  if (!sharedMaterial) {
    sharedMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
  }
  return sharedMaterial;
}

export function setKitMaterial(material: THREE.Material): void {
  sharedMaterial = material;
}

const _c = new THREE.Color();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _cc = new THREE.Vector3();
const _n = new THREE.Vector3();
const _e1 = new THREE.Vector3();
const _e2 = new THREE.Vector3();
const _qa = new THREE.Vector3();
const _qb = new THREE.Vector3();
const _qd = new THREE.Vector3();
const _ax = new THREE.Vector3();

/** Unit vector along the longest of the three sizes (ties prefer X, then Z, then Y). */
function longAxis(size: Vec3): THREE.Vector3 {
  const [x, y, z] = [Math.abs(size[0]), Math.abs(size[1]), Math.abs(size[2])];
  if (x >= y * 0.98 && x >= z * 0.98) return _ax.set(1, 0, 0);
  if (z >= y * 0.98) return _ax.set(0, 0, 1);
  return _ax.set(0, 1, 0);
}

/**
 * Accumulates flat-shaded, vertex-coloured triangles into ONE mesh (one draw call).
 * Use one builder per rigid part: the static body, then one per moving part.
 */
export class PartBuilder {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  /** Surface classes, shape axes and edge data for the kit surface material (no extra geometry). */
  private surf = new SurfaceRecorder();

  get triangleCount(): number {
    return this.pos.length / 9;
  }

  /** Push a transform; shapes added until the matching pop() are placed inside it. */
  push(position: Vec3 = [0, 0, 0], rot: Vec3 = [0, 0, 0], scale: Vec3 = [1, 1, 1]): this {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'XYZ')),
      new THREE.Vector3(...scale),
    );
    this.stack.push(this.top().clone().multiply(m));
    return this;
  }

  pop(): this {
    if (this.stack.length > 1) this.stack.pop();
    return this;
  }

  private top(): THREE.Matrix4 {
    return this.stack[this.stack.length - 1]!;
  }

  /**
   * Everything added inside `fn` gets this surface class (`SURF.x`) instead of the one worked out
   * from its colour. Optional; the automatic choice is right almost always.
   */
  withMaterial(material: SurfaceClass, fn: () => void): this {
    this.surf.pushScope(material);
    try {
      fn();
    } finally {
      this.surf.popScope();
    }
    return this;
  }

  private local(center: Vec3, opts?: ShapeOpts): THREE.Matrix4 {
    const r = opts?.rot ?? [0, 0, 0];
    return new THREE.Matrix4().compose(
      new THREE.Vector3(...center),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'XYZ')),
      new THREE.Vector3(1, 1, 1),
    );
  }

  /** One triangle, counter-clockwise seen from outside, in the current transform. */
  tri(a: Vec3, b: Vec3, c: Vec3, color: ColorInput, m?: THREE.Matrix4): this {
    const full = m ? this.top().clone().multiply(m) : this.top();
    _a.set(...a).applyMatrix4(full);
    _b.set(...b).applyMatrix4(full);
    _cc.set(...c).applyMatrix4(full);
    const flip = full.determinant() < 0;
    const p1 = _a;
    const p2 = flip ? _cc : _b;
    const p3 = flip ? _b : _cc;
    _e1.subVectors(p2, p1);
    _e2.subVectors(p3, p1);
    _n.crossVectors(_e1, _e2);
    if (_n.lengthSq() < 1e-14) return this; // degenerate
    _n.normalize();
    _c.set(color as THREE.ColorRepresentation);
    this.surf.tri(p1, p2, p3, _n, color);
    for (const p of [p1, p2, p3]) {
      this.pos.push(p.x, p.y, p.z);
      this.nor.push(_n.x, _n.y, _n.z);
      this.col.push(_c.r, _c.g, _c.b);
    }
    return this;
  }

  /** A flat quad a-b-c-d, counter-clockwise seen from outside. */
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, color: ColorInput, m?: THREE.Matrix4): this {
    const full = m ? this.top().clone().multiply(m) : this.top();
    this.surf.beginQuad(_qa.set(...a).applyMatrix4(full), _qb.set(...b).applyMatrix4(full), _qd.set(...d).applyMatrix4(full), this.pos.length / 3);
    this.tri(a, b, c, color, m).tri(a, c, d, color, m);
    this.surf.endQuad(this.pos.length / 3);
    return this;
  }

  /** Box of full size [x,y,z] centred at `center`. `faceColors` may override: [+x,-x,+y,-y,+z,-z]. */
  box(size: Vec3, center: Vec3, color: ColorInput, opts?: ShapeOpts & { faceColors?: (ColorInput | undefined)[] }): this {
    const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const m = this.local(center, opts);
    const fc = opts?.faceColors ?? [];
    const v = (x: number, y: number, z: number): Vec3 => [x * hx, y * hy, z * hz];
    const full = this.top().clone().multiply(m);
    this.surf.beginShape(opts?.material, longAxis(size).transformDirection(full));
    this.surf.addSolid(full, [hx, hy, hz]);
    this.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), fc[0] ?? color, m); // +x
    this.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), fc[1] ?? color, m); // -x
    this.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), fc[2] ?? color, m); // +y
    this.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), fc[3] ?? color, m); // -y
    this.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), fc[4] ?? color, m); // +z
    this.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), fc[5] ?? color, m); // -z
    this.surf.endShape();
    return this;
  }

  /**
   * Upright prism (low-poly cylinder, cone or taper) along local Y, centred at `center`.
   * `sides` 4 to 12 keeps the blocky look. `radiusTop` defaults to `radius`; 0 makes a cone.
   */
  prism(
    radius: number,
    height: number,
    sides: number,
    center: Vec3,
    color: ColorInput,
    opts?: ShapeOpts & { radiusTop?: number; capColor?: ColorInput; phase?: number },
  ): this {
    const m = this.local(center, opts);
    const rt = opts?.radiusTop ?? radius;
    const cap = opts?.capColor ?? color;
    const ph = opts?.phase ?? Math.PI / sides;
    const h = height / 2;
    const full = this.top().clone().multiply(m);
    this.surf.beginShape(opts?.material, _ax.set(0, 1, 0).transformDirection(full));
    const rIn = Math.min(radius, rt) * Math.cos(Math.PI / sides);
    this.surf.addSolid(full, [rIn * 0.98, h, rIn * 0.98]);
    for (let i = 0; i < sides; i++) {
      const a0 = ph + (i / sides) * Math.PI * 2;
      const a1 = ph + ((i + 1) / sides) * Math.PI * 2;
      const b0: Vec3 = [Math.sin(a0) * radius, -h, Math.cos(a0) * radius];
      const b1: Vec3 = [Math.sin(a1) * radius, -h, Math.cos(a1) * radius];
      const t0: Vec3 = [Math.sin(a0) * rt, h, Math.cos(a0) * rt];
      const t1: Vec3 = [Math.sin(a1) * rt, h, Math.cos(a1) * rt];
      this.surf.edgeMask = 0b0101; // facet sides are soft; only the rims are edges
      this.quad(b0, b1, t1, t0, color, m);
      this.surf.edgeMask = 15;
      if (rt > 1e-6) this.tri([0, h, 0], t0, t1, cap, m);
      if (radius > 1e-6) this.tri([0, -h, 0], b1, b0, cap, m);
    }
    this.surf.endShape();
    return this;
  }

  /**
   * Ramp: a box of full size [x,y,z] cut diagonally. Full height along the -Z edge, zero at the +Z edge.
   * Rotate it for lean-to roofs, stairs infill, cowcatchers, buttresses.
   */
  wedge(size: Vec3, center: Vec3, color: ColorInput, opts?: ShapeOpts): this {
    const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const m = this.local(center, opts);
    const A: Vec3 = [-hx, -hy, -hz], B: Vec3 = [hx, -hy, -hz], C: Vec3 = [hx, -hy, hz], D: Vec3 = [-hx, -hy, hz];
    const E: Vec3 = [-hx, hy, -hz], F: Vec3 = [hx, hy, -hz];
    this.surf.beginShape(opts?.material, longAxis([size[0], 0, size[2]]).transformDirection(this.top().clone().multiply(m)));
    this.quad(A, B, C, D, color, m); // bottom
    this.quad(B, A, E, F, color, m); // back (-z)
    this.quad(D, C, F, E, color, m); // slope
    this.tri(A, D, E, color, m); // -x side
    this.tri(C, B, F, color, m); // +x side
    this.surf.endShape();
    return this;
  }

  /**
   * Gable: triangular prism of full size [x,y,z] with its ridge running along local X.
   * Sits with its flat base at center.y - y/2. Use rot [0, PI/2, 0] for a ridge along Z.
   */
  gable(size: Vec3, center: Vec3, color: ColorInput, opts?: ShapeOpts & { endColor?: ColorInput }): this {
    const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const m = this.local(center, opts);
    const end = opts?.endColor ?? color;
    const A: Vec3 = [-hx, -hy, -hz], B: Vec3 = [hx, -hy, -hz], C: Vec3 = [hx, -hy, hz], D: Vec3 = [-hx, -hy, hz];
    const R0: Vec3 = [-hx, hy, 0], R1: Vec3 = [hx, hy, 0];
    this.surf.beginShape(opts?.material, _ax.set(1, 0, 0).transformDirection(this.top().clone().multiply(m)));
    this.quad(A, B, C, D, color, m); // base
    this.quad(D, C, R1, R0, color, m); // +z slope
    this.quad(B, A, R0, R1, color, m); // -z slope
    this.tri(A, D, R0, end, m); // -x end
    this.tri(C, B, R1, end, m); // +x end
    this.surf.endShape();
    return this;
  }

  /** Finish into a single mesh. Returns an empty mesh if nothing was added. */
  build(name = 'part'): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    this.surf.bake(g, this.pos);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, kitMaterial());
    mesh.name = name;
    return mesh;
  }
}

/** Helper for assembling a KitModel: static body, moving parts, anchors, colliders. */
export class ModelBuilder {
  readonly root = new THREE.Group();
  readonly colliders: KitCollider[] = [];
  readonly anchors: Record<string, THREE.Object3D> = {};
  readonly parts: Record<string, THREE.Object3D> = {};
  readonly meta: Record<string, unknown> = {};

  constructor(name: string) {
    this.root.name = name;
  }

  /** Add a finished static mesh (or any object) under the root or under a named part. */
  add(object: THREE.Object3D, parent: THREE.Object3D = this.root): this {
    parent.add(object);
    return this;
  }

  /**
   * Register a moving part. `pivot` is where it rotates or slides from, in the parent's space.
   * Build the part's geometry RELATIVE TO THE PIVOT, then pass the mesh here.
   */
  part(name: string, mesh: THREE.Object3D, pivot: Vec3, parent: THREE.Object3D = this.root): THREE.Object3D {
    const holder = new THREE.Group();
    holder.name = name;
    holder.position.set(...pivot);
    holder.add(mesh);
    parent.add(holder);
    this.parts[name] = holder;
    return holder;
  }

  anchor(name: string, position: Vec3, rot: Vec3 = [0, 0, 0], parent: THREE.Object3D = this.root): THREE.Object3D {
    const o = new THREE.Object3D();
    o.name = `anchor:${name}`;
    o.position.set(...position);
    o.rotation.set(rot[0], rot[1], rot[2]);
    parent.add(o);
    this.anchors[name] = o;
    return o;
  }

  collider(center: Vec3, size: Vec3, tag?: string, rotY?: number, material?: string): this {
    this.colliders.push({ shape: 'box', center, size, tag, rotY, material });
    return this;
  }

  finish(meta: Record<string, unknown> = {}): KitModel {
    Object.assign(this.meta, meta);
    applyModelSurface(this.root, this.meta);
    return { root: this.root, colliders: this.colliders, anchors: this.anchors, parts: this.parts, meta: this.meta };
  }
}

/** Triangles in a model, for budgets. */
export function countTriangles(object: THREE.Object3D): number {
  let n = 0;
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const g = mesh.geometry;
      n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
    }
  });
  return n;
}

/** Meshes (draw calls) in a model. */
export function countMeshes(object: THREE.Object3D): number {
  let n = 0;
  object.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) n++;
  });
  return n;
}
