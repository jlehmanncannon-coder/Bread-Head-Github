import * as THREE from 'three';
import { SURF, surfaceOf, wearableSurfaceOf, remapForModelMaterial } from './surfaces';

/**
 * Per-vertex surface data for kit meshes. PartBuilder feeds this as shapes are added; build()
 * bakes three small attributes the kit surface material reads (other materials ignore them):
 *
 *   kitSurf  Uint8 x4 (normalised): class id / 255, edge flags / 255, shape seed, wear*127 + ground*128
 *   kitFrame Int8 x4 (normalised):  the shape's long axis (object space), log2(detail scale) / 4
 *   kitEdge  Uint16 x4 (normalised): face-local u, v and the face's width, height, in metres / 64
 *
 * Edge flags, per quad: bits 0-3 = edge is a convex outer edge (gets a bevel highlight),
 * bits 4-7 = edge is a concave join (gets a soft occlusion shadow). Edges are, in face-local
 * terms, 0: v = 0, 1: u = W, 2: v = H, 3: u = 0. Found by probing the part's own boxes.
 *
 * 16 bytes per vertex. No vertex or triangle is added or removed.
 */

export const DEFAULT_WEAR = 0.3;
const EDGE_RANGE_M = 64;

interface QuadRec {
  start: number; // first vertex
  end: number; // one past the last vertex
  o: THREE.Vector3;
  t: THREE.Vector3;
  s: THREE.Vector3;
  w: number;
  h: number;
  n: THREE.Vector3 | null;
  mask: number; // which edges may be convex/concave (prism facets: only top and bottom)
}

interface Solid {
  inv: THREE.Matrix4;
  h: [number, number, number];
  min: THREE.Vector3;
  max: THREE.Vector3;
}

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _col = new THREE.Color();

function hash32(n: number): number {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}

function hexOf(color: number | string | THREE.Color): number {
  if (typeof color === 'number') return color & 0xffffff;
  if (typeof color === 'string') return _col.set(color).getHex();
  return color.getHex();
}

export class SurfaceRecorder {
  private cls: number[] = [];
  private explicit: boolean[] = [];
  private seed: number[] = [];
  private axis: number[] = [];
  private edge: number[] = [];
  private quads: QuadRec[] = [];
  private solids: Solid[] = [];

  private depth = 0;
  private seq = 0;
  private shapeCls: number | undefined;
  private shapeSeed = 0;
  private shapeAxis = new THREE.Vector3(1, 0, 0);
  private hasShapeAxis = false;
  private scope: number[] = [];
  private quad: QuadRec | null = null;
  /** Edge mask for the next quads (prism sides set it to top+bottom only). */
  edgeMask = 15;

  pushScope(cls: number): void {
    this.scope.push(cls);
  }

  popScope(): void {
    this.scope.pop();
  }

  /** Open a shape (box, prism...). Nested calls (quad inside box) keep the outer shape's identity. */
  beginShape(explicitCls: number | undefined, axis: THREE.Vector3 | null): void {
    if (this.depth++ > 0) return;
    this.shapeSeed = hash32(++this.seq * 2654435761) & 255;
    this.shapeCls = explicitCls ?? (this.scope.length ? this.scope[this.scope.length - 1] : undefined);
    this.hasShapeAxis = !!axis && axis.lengthSq() > 1e-12;
    if (this.hasShapeAxis) this.shapeAxis.copy(axis!).normalize();
  }

  endShape(): void {
    if (this.depth > 0) this.depth--;
  }

  /** Register a solid box (full transform, half extents) that edges can be probed against. */
  addSolid(full: THREE.Matrix4, h: [number, number, number]): void {
    if (h[0] <= 1e-6 || h[1] <= 1e-6 || h[2] <= 1e-6) return;
    const inv = full.clone().invert();
    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]).applyMatrix4(full);
      min.min(_v);
      max.max(_v);
    }
    this.solids.push({ inv, h, min, max });
  }

  /** Open a quad: corners already in part space. */
  beginQuad(a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, vertexCount: number): void {
    if (this.quad) return;
    const t = new THREE.Vector3().subVectors(b, a);
    const w = t.length();
    if (w < 1e-9) return;
    t.divideScalar(w);
    const s = new THREE.Vector3().subVectors(d, a);
    s.addScaledVector(t, -s.dot(t));
    const h = s.length();
    if (h < 1e-9) return;
    s.divideScalar(h);
    this.quad = { start: vertexCount, end: vertexCount, o: a.clone(), t, s, w, h, n: null, mask: this.edgeMask };
  }

  endQuad(vertexCount: number): void {
    if (!this.quad) return;
    this.quad.end = vertexCount;
    if (this.quad.end > this.quad.start) this.quads.push(this.quad);
    this.quad = null;
  }

  /** One emitted triangle (3 vertices, already in part space, already wound). */
  tri(p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, n: THREE.Vector3, color: number | string | THREE.Color): void {
    const solo = this.depth === 0;
    if (solo) this.beginShape(undefined, null);
    const cls = this.shapeCls ?? surfaceOf(hexOf(color));
    let ax: THREE.Vector3;
    if (this.hasShapeAxis) ax = this.shapeAxis;
    else if (this.quad) ax = this.quad.t;
    else ax = _w.subVectors(p2, p1).normalize();
    const q = this.quad;
    if (q && !q.n) q.n = n.clone();
    for (const p of [p1, p2, p3]) {
      this.cls.push(cls);
      this.explicit.push(this.shapeCls !== undefined);
      this.seed.push(this.shapeSeed);
      this.axis.push(ax.x, ax.y, ax.z);
      if (q) {
        _v.subVectors(p, q.o);
        this.edge.push(_v.dot(q.t), _v.dot(q.s), q.w, q.h);
      } else {
        this.edge.push(0, 0, 0, 0);
      }
    }
    if (solo) this.endShape();
  }

  /** Bake the attributes onto a finished geometry. */
  bake(g: THREE.BufferGeometry, pos: number[]): void {
    const count = pos.length / 3;
    if (count === 0 || this.cls.length !== count) {
      // Should never happen; never let a bookkeeping slip break a model.
      return;
    }
    // Bounds, detail scale, ground contact.
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i]!, y = pos[i + 1]!, z = pos[i + 2]!;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
    const scale = detailScaleFor(maxDim);
    const ground = minY > -0.03 && minY < 0.03 && maxY - minY > 0.05;

    const flags = new Uint8Array(count);
    if (this.quads.length) this.edgeFlags(flags, ground, maxDim);

    const surf = new Uint8Array(count * 4);
    const frame = new Int8Array(count * 4);
    const edge = new Uint16Array(count * 4);
    if (maxDim < 0.6) for (let i = 0; i < count; i++) { if (!this.explicit[i]) this.cls[i] = smallPartSurface(this.cls[i]!); }
    // A building-sized part: dark brown is weathered timber, not a saddle (colour alone cannot tell).
    else if (maxDim > 2.5) for (let i = 0; i < count; i++) if (this.cls[i] === SURF.leather && !this.explicit[i]) this.cls[i] = SURF.timber;
    const wearByte = Math.round(DEFAULT_WEAR * 127) + (ground ? 128 : 0);
    const scaleByte = encodeScale(scale);
    for (let i = 0; i < count; i++) {
      surf[i * 4] = this.cls[i]!;
      surf[i * 4 + 1] = flags[i]!;
      surf[i * 4 + 2] = this.seed[i]!;
      surf[i * 4 + 3] = wearByte;
      frame[i * 4] = Math.round(this.axis[i * 3]! * 127);
      frame[i * 4 + 1] = Math.round(this.axis[i * 3 + 1]! * 127);
      frame[i * 4 + 2] = Math.round(this.axis[i * 3 + 2]! * 127);
      frame[i * 4 + 3] = scaleByte;
      for (let k = 0; k < 4; k++) {
        const m = this.edge[i * 4 + k]!;
        edge[i * 4 + k] = Math.max(0, Math.min(65535, Math.round((m / EDGE_RANGE_M) * 65535)));
      }
    }
    g.setAttribute('kitSurf', new THREE.BufferAttribute(surf, 4, true));
    g.setAttribute('kitFrame', new THREE.BufferAttribute(frame, 4, true));
    g.setAttribute('kitEdge', new THREE.BufferAttribute(edge, 4, true));
  }

  private edgeFlags(flags: Uint8Array, ground: boolean, maxDim: number): void {
    // Uniform grid over the solids so each probe tests only a handful of boxes.
    const solids = this.solids;
    const cell = Math.max(0.05, maxDim / 20);
    const grid = new Map<number, number[]>();
    const big: number[] = [];
    const key = (x: number, y: number, z: number) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512);
    solids.forEach((s, i) => {
      const x0 = Math.floor(s.min.x / cell), x1 = Math.floor(s.max.x / cell);
      const y0 = Math.floor(s.min.y / cell), y1 = Math.floor(s.max.y / cell);
      const z0 = Math.floor(s.min.z / cell), z1 = Math.floor(s.max.z / cell);
      if ((x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) > 512) {
        big.push(i);
        return;
      }
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++)
          for (let z = z0; z <= z1; z++) {
            const k = key(x, y, z);
            const list = grid.get(k);
            if (list) list.push(i);
            else grid.set(k, [i]);
          }
    });
    const p = new THREE.Vector3();
    const inside = (x: number, y: number, z: number): boolean => {
      if (ground && y < 0) return true;
      const test = (i: number) => {
        const s = solids[i]!;
        if (x < s.min.x || x > s.max.x || y < s.min.y || y > s.max.y || z < s.min.z || z > s.max.z) return false;
        p.set(x, y, z).applyMatrix4(s.inv);
        return Math.abs(p.x) < s.h[0] && Math.abs(p.y) < s.h[1] && Math.abs(p.z) < s.h[2];
      };
      const list = grid.get(key(Math.floor(x / cell), Math.floor(y / cell), Math.floor(z / cell)));
      if (list) for (const i of list) if (test(i)) return true;
      for (const i of big) if (test(i)) return true;
      return false;
    };
    const m = new THREE.Vector3();
    const out = new THREE.Vector3();
    for (const q of this.quads) {
      if (!q.n) continue;
      const eps = Math.min(0.03, Math.max(0.0015, 0.2 * Math.min(q.w, q.h)));
      let f = 0;
      for (let e = 0; e < 4; e++) {
        if (!((q.mask >> e) & 1)) continue;
        // midpoint and outward in-plane direction of edge e
        m.copy(q.o);
        if (e === 0) { m.addScaledVector(q.t, q.w / 2); out.copy(q.s).negate(); }
        else if (e === 1) { m.addScaledVector(q.t, q.w).addScaledVector(q.s, q.h / 2); out.copy(q.t); }
        else if (e === 2) { m.addScaledVector(q.t, q.w / 2).addScaledVector(q.s, q.h); out.copy(q.s); }
        else { m.addScaledVector(q.s, q.h / 2); out.copy(q.t).negate(); }
        const bx = m.x + out.x * eps, by = m.y + out.y * eps, bz = m.z + out.z * eps;
        const above = inside(bx + q.n.x * eps, by + q.n.y * eps, bz + q.n.z * eps);
        if (above) f |= 16 << e;
        else if (!inside(bx - q.n.x * eps, by - q.n.y * eps, bz - q.n.z * eps)) f |= 1 << e;
      }
      for (let i = q.start; i < q.end; i++) flags[i] = f;
    }
  }
}

/**
 * A part under 0.6 m (a gun, a tool, a lamp, a moving hammer) is not a wall or a roof: boards become
 * fine wood, roofing and slate-grey sheet become iron (colour alone cannot tell a blued barrel from slate).
 */
export function smallPartSurface(cls: number): number {
  if (cls === SURF.timber) return SURF.wood;
  if (cls === SURF.slate || cls === SURF.tin || cls === SURF.shingle) return SURF.iron;
  return cls;
}

/** Pattern scale for a part of this size: 1 for anything person-sized or bigger, finer below. */
export function detailScaleFor(maxDim: number): number {
  return Math.max(0.4, Math.min(1, maxDim / 1.5));
}

export function encodeScale(scale: number): number {
  return Math.max(-127, Math.min(127, Math.round((Math.log2(Math.max(1e-3, scale)) / 4) * 127)));
}

/**
 * Model-level adjustments, applied by ModelBuilder.finish() from the model's meta:
 *   meta.wear (0..1)          ageing: sun-fade, grime, chipped paint, rust
 *   meta.detailScale (> 0)    pattern scale for every mesh (1 = real size; 0.5 = twice as fine)
 *   meta.material             'metal' turns painted boards into painted metal, and so on
 *   meta.slot / meta.rig_bone a wearable (wardrobe): re-classify as cloth, skin, leather, hair...
 * Returns without touching anything when the meta asks for nothing.
 */
export function applyModelSurface(root: THREE.Object3D, meta: Record<string, unknown>): void {
  const wear = typeof meta.wear === 'number' ? Math.max(0, Math.min(1, meta.wear)) : undefined;
  const detail = typeof meta.detailScale === 'number' && meta.detailScale > 0 ? meta.detailScale : undefined;
  const mat = typeof meta.material === 'string' ? meta.material : undefined;
  const wearable = meta.slot !== undefined || meta.rig_bone !== undefined;
  const remap = mat === 'metal' || mat === 'cloth';
  if (wear === undefined && detail === undefined && !remap && !wearable) return;
  const seen = new Set<THREE.BufferGeometry>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry as THREE.BufferGeometry;
    if (seen.has(g)) return;
    seen.add(g);
    const surf = g.getAttribute('kitSurf') as THREE.BufferAttribute | undefined;
    const frame = g.getAttribute('kitFrame') as THREE.BufferAttribute | undefined;
    if (!surf || !frame) return;
    const s = surf.array as Uint8Array;
    const f = frame.array as Int8Array;
    const col = g.getAttribute('color') as THREE.BufferAttribute | undefined;
    const n = surf.count;
    for (let i = 0; i < n; i++) {
      if (wearable && col) {
        _col.setRGB(col.getX(i), col.getY(i), col.getZ(i), THREE.LinearSRGBColorSpace);
        s[i * 4] = wearableSurfaceOf(_col.getHex());
      } else if (remap && mat) {
        s[i * 4] = remapForModelMaterial(mat, s[i * 4]!);
      }
      if (wear !== undefined) s[i * 4 + 3] = (s[i * 4 + 3]! & 128) | Math.round(wear * 127);
      if (detail !== undefined) f[i * 4 + 3] = encodeScale(detail);
    }
    surf.needsUpdate = true;
    frame.needsUpdate = true;
  });
}
