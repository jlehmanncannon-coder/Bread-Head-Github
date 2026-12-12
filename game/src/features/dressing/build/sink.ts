/**
 * Sink: accumulates flat-shaded, vertex-coloured triangles into one merged geometry (one draw call per
 * tile and level of detail). Positions are relative to an origin (the tile corner) for float precision.
 * Also bakes kit models (any THREE.Mesh tree) into the same buffers.
 */
import * as THREE from 'three';

const colorCache = new Map<number, [number, number, number]>();
const _c = new THREE.Color();
/** sRGB hex -> linear RGB, as THREE.Color.set does for vertex colours. */
export function lin(hex: number): [number, number, number] {
  let v = colorCache.get(hex);
  if (!v) { _c.set(hex); v = [_c.r, _c.g, _c.b]; colorCache.set(hex, v); }
  return v;
}

export function shade(hex: number, t: number): number {
  const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t)));
  return (f(r) << 16) | (f(g) << 8) | f(b);
}

type V3 = [number, number, number];

class Grow {
  a: Float32Array;
  n = 0;
  constructor(cap: number) { this.a = new Float32Array(cap); }
  push3(x: number, y: number, z: number): void {
    if (this.n + 3 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    this.a[this.n++] = x; this.a[this.n++] = y; this.a[this.n++] = z;
  }
  push1(x: number): void {
    if (this.n + 1 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    this.a[this.n++] = x;
  }
  view(): Float32Array { return this.a.subarray(0, this.n); }
}

type TA = Uint8Array | Int8Array | Uint16Array;
class GrowT<T extends TA> {
  a: T;
  n = 0;
  constructor(private readonly make: (n: number) => T, cap: number) { this.a = make(cap); }
  push4(x: number, y: number, z: number, w: number): void {
    if (this.n + 4 > this.a.length) { const b = this.make(this.a.length * 2); b.set(this.a as never); this.a = b; }
    this.a[this.n++] = x; this.a[this.n++] = y; this.a[this.n++] = z; this.a[this.n++] = w;
  }
  view(): T { return this.a.subarray(0, this.n) as T; }
}

/** Surface class resolver (the kit's surfaceOf), installed once the kit core has loaded. */
let surfaceOf: ((hex: number) => number) | null = null;
export function setSurfaceResolver(fn: ((hex: number) => number) | null): void { surfaceOf = fn; }

const _m = new THREE.Matrix4();
const _n3 = new THREE.Matrix3();
const _v = new THREE.Vector3();

export class Sink {
  private pos = new Grow(3 * 3 * 512);
  private nor = new Grow(3 * 3 * 512);
  private col = new Grow(3 * 3 * 512);
  private tag: Grow | null;
  /** Current per-vertex tag (tile index) written when tagging is on. */
  tagValue = 0;

  private surf: GrowT<Uint8Array> | null = null;
  private frame: GrowT<Int8Array> | null = null;
  private edge: GrowT<Uint16Array> | null = null;
  /** Long axis of the current shape (for the kit pattern frame) and a per-shape seed. */
  private ax = 0; private ay = 0; private az = 0;
  private shapeSeed = 0;

  constructor(readonly ox: number, readonly oz: number, tagged = false, surfaces = false) {
    this.tag = tagged ? new Grow(3 * 512) : null;
    if (surfaces && surfaceOf) {
      this.surf = new GrowT((n) => new Uint8Array(n), 4 * 3 * 512);
      this.frame = new GrowT((n) => new Int8Array(n), 4 * 3 * 512);
      this.edge = new GrowT((n) => new Uint16Array(n), 4 * 3 * 512);
    }
  }

  private surfPush(hex: number): void {
    if (!this.surf) return;
    const cls = surfaceOf ? surfaceOf(hex) : 0;
    for (let k = 0; k < 3; k++) {
      this.surf.push4(cls, 0, this.shapeSeed, 38);
      this.frame!.push4(this.ax, this.ay, this.az, 0);
      this.edge!.push4(0, 0, 0, 0);
    }
  }

  private setAxis(x: number, y: number, z: number): void {
    const l = Math.hypot(x, y, z) || 1;
    this.ax = Math.round((x / l) * 127); this.ay = Math.round((y / l) * 127); this.az = Math.round((z / l) * 127);
    this.shapeSeed = (this.shapeSeed * 1103515245 + 12345) & 255;
  }

  get triangles(): number { return this.pos.n / 9; }

  /** Triangle in WORLD coordinates (counter-clockwise from the visible side). */
  tri(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, hex: number): void {
    ax -= this.ox; bx -= this.ox; cx -= this.ox; az -= this.oz; bz -= this.oz; cz -= this.oz;
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az, e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-12) return;
    nx /= l; ny /= l; nz /= l;
    const [r, g, b] = lin(hex);
    this.pos.push3(ax, ay, az); this.pos.push3(bx, by, bz); this.pos.push3(cx, cy, cz);
    for (let k = 0; k < 3; k++) { this.nor.push3(nx, ny, nz); this.col.push3(r, g, b); }
    if (this.tag) for (let k = 0; k < 3; k++) this.tag.push1(this.tagValue);
    this.surfPush(hex);
  }

  quad(a: V3, b: V3, c: V3, d: V3, hex: number): void {
    this.tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], hex);
    this.tri(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2], hex);
  }

  /**
   * Oriented box from a centre and three half-axis vectors (u: local X, v: local Y, w: local Z).
   * `skip` bit mask: 1 +x, 2 -x, 4 +y, 8 -y, 16 +z, 32 -z. `side` colours the four vertical faces.
   */
  obox(c: V3, u: V3, v: V3, w: V3, hex: number, skip = 8, top?: number, side?: number): void {
    const lu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], lv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], lw = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
    if (lw >= lu && lw >= lv) this.setAxis(w[0], w[1], w[2]); else if (lu >= lv) this.setAxis(u[0], u[1], u[2]); else this.setAxis(v[0], v[1], v[2]);
    const P = (sx: number, sy: number, sz: number): V3 => [c[0] + u[0] * sx + v[0] * sy + w[0] * sz, c[1] + u[1] * sx + v[1] * sy + w[1] * sz, c[2] + u[2] * sx + v[2] * sy + w[2] * sz];
    const s1 = side ?? hex, s2 = side !== undefined ? side : shade(hex, -0.1);
    if (!(skip & 1)) this.quad(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), s1);
    if (!(skip & 2)) this.quad(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), s1);
    if (!(skip & 4)) this.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), top ?? hex);
    if (!(skip & 8)) this.quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), shade(hex, -0.3));
    if (!(skip & 16)) this.quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), s2);
    if (!(skip & 32)) this.quad(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), s2);
  }

  /** Axis box rotated by yaw about its centre: size sx (local X), sy, sz (local Z). */
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, yaw: number, hex: number, skip = 8, top?: number): void {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // three.js rotation.y: local +X -> (cos, 0, -sin), local +Z -> (sin, 0, cos)
    this.obox([cx, cy, cz], [c * sx / 2, 0, -s * sx / 2], [0, sy / 2, 0], [s * sz / 2, 0, c * sz / 2], hex, skip, top);
  }

  /** A square-section beam from p to q (width w, depth d), its "up" chosen to keep it upright. */
  beam(p: V3, q: V3, w: number, d: number, hex: number, skip = 0): void {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
    const L = Math.hypot(dx, dy, dz);
    if (L < 1e-6) return;
    const ax: V3 = [dx / L, dy / L, dz / L];
    // a reference perpendicular: horizontal unless the beam is near vertical
    let rx = -ax[2], ry = 0, rz = ax[0];
    let rl = Math.hypot(rx, ry, rz);
    if (rl < 0.2) { rx = 1; ry = 0; rz = 0; rl = 1; }
    rx /= rl; rz /= rl;
    // up = axis x ref
    const ux = ax[1] * rz - ax[2] * ry, uy = ax[2] * rx - ax[0] * rz, uz = ax[0] * ry - ax[1] * rx;
    const c: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    this.obox(c, [rx * w / 2, ry * w / 2, rz * w / 2], [ux * d / 2, uy * d / 2, uz * d / 2], [ax[0] * L / 2, ax[1] * L / 2, ax[2] * L / 2], hex, skip);
  }

  /** Upright n-sided prism (cylinder, cone, taper) standing on (x, y, z). */
  prism(x: number, y: number, z: number, r: number, h: number, sides: number, hex: number, rTop = r, phase = Math.PI / sides, cap = true): void {
    this.setAxis(0, 1, 0);
    for (let i = 0; i < sides; i++) {
      const a0 = phase + (i / sides) * Math.PI * 2, a1 = phase + ((i + 1) / sides) * Math.PI * 2;
      const s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
      const col = shade(hex, -0.08 * Math.abs(Math.sin((a0 + a1) / 2 - 0.6)));
      this.quad([x + s0 * r, y, z + c0 * r], [x + s1 * r, y, z + c1 * r], [x + s1 * rTop, y + h, z + c1 * rTop], [x + s0 * rTop, y + h, z + c0 * rTop], col);
      if (cap && rTop > 1e-4) this.tri(x, y + h, z, x + s0 * rTop, y + h, z + c0 * rTop, x + s1 * rTop, y + h, z + c1 * rTop, shade(hex, 0.06));
    }
  }

  /**
   * Bake a model (kit model root or any Object3D tree of meshes with position/normal/color) at a world
   * transform. Meshes without a colour attribute take their material colour.
   */
  model(root: THREE.Object3D, x: number, y: number, z: number, yaw: number, scale = 1, roll = 0, pitch = 0): number {
    root.position.set(x - this.ox, y, z - this.oz);
    root.rotation.set(pitch, yaw, roll, 'YXZ');
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    let tris = 0;
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      const geo = mesh.geometry as THREE.BufferGeometry;
      const P = geo.getAttribute('position') as THREE.BufferAttribute | undefined;
      if (!P) return;
      const N = geo.getAttribute('normal') as THREE.BufferAttribute | undefined;
      const C = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
      const KS = geo.getAttribute('kitSurf') as THREE.BufferAttribute | undefined;
      const KF = geo.getAttribute('kitFrame') as THREE.BufferAttribute | undefined;
      const KE = geo.getAttribute('kitEdge') as THREE.BufferAttribute | undefined;
      const idx = geo.getIndex();
      _m.copy(mesh.matrixWorld);
      _n3.getNormalMatrix(_m);
      let mr = 0.8, mg = 0.8, mb = 0.8;
      const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshLambertMaterial | undefined;
      if (!C && mat && (mat as { color?: THREE.Color }).color) { mr = mat.color.r; mg = mat.color.g; mb = mat.color.b; }
      const count = idx ? idx.count : P.count;
      for (let k = 0; k < count; k++) {
        const i = idx ? idx.getX(k) : k;
        _v.fromBufferAttribute(P, i).applyMatrix4(_m);
        this.pos.push3(_v.x, _v.y, _v.z);
        if (N) { _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); this.nor.push3(_v.x, _v.y, _v.z); } else this.nor.push3(0, 1, 0);
        if (C) this.col.push3(C.getX(i), C.getY(i), C.getZ(i)); else this.col.push3(mr, mg, mb);
        if (this.tag) this.tag.push1(this.tagValue);
        if (this.surf) {
          if (KS && KF && KE) {
            const ks = KS.array as Uint8Array, kf = KF.array as Int8Array, ke = KE.array as Uint16Array;
            this.surf.push4(ks[i * 4], ks[i * 4 + 1], ks[i * 4 + 2], ks[i * 4 + 3]);
            // the frame axis is in object space: rotate it by the model's yaw
            const fx = kf[i * 4], fz = kf[i * 4 + 2], c = Math.cos(yaw), sn = Math.sin(yaw);
            this.frame!.push4(Math.round(fx * c + fz * sn), kf[i * 4 + 1], Math.round(-fx * sn + fz * c), kf[i * 4 + 3]);
            this.edge!.push4(ke[i * 4], ke[i * 4 + 1], ke[i * 4 + 2], ke[i * 4 + 3]);
          } else {
            this.surf.push4(0, 0, 0, 0); this.frame!.push4(0, 0, 0, 0); this.edge!.push4(0, 0, 0, 0);
          }
        }
      }
      tris += count / 3;
    });
    return tris;
  }

  /** Finish into a BufferGeometry (null if empty). */
  geometry(): THREE.BufferGeometry | null {
    if (this.pos.n === 0) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.view().slice(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.view().slice(), 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.view().slice(), 3));
    if (this.tag) g.setAttribute('dtag', new THREE.BufferAttribute(this.tag.view().slice(), 1));
    if (this.surf) {
      g.setAttribute('kitSurf', new THREE.BufferAttribute(this.surf.view().slice(), 4, true));
      g.setAttribute('kitFrame', new THREE.BufferAttribute(this.frame!.view().slice(), 4, true));
      g.setAttribute('kitEdge', new THREE.BufferAttribute(this.edge!.view().slice(), 4, true));
    }
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }

  /** Raw arrays (for concatenating tiles into cluster meshes). */
  arrays(): { pos: Float32Array; nor: Float32Array; col: Float32Array; tag: Float32Array | null } {
    return { pos: this.pos.view().slice(), nor: this.nor.view().slice(), col: this.col.view().slice(), tag: this.tag ? this.tag.view().slice() : null };
  }
}
