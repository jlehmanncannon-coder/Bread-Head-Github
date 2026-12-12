/**
 * Merge many kit meshes into one geometry per material (one draw call per material per cell).
 * Kit geometry is non-indexed and carries the surface attributes (kitSurf, kitFrame, kitEdge) the
 * kit surface material reads; attributes a mesh lacks are filled with zeros so everything merges.
 */
import * as THREE from 'three';

export interface MergeItem { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; material: THREE.Material }

const _v = new THREE.Vector3();
const _n = new THREE.Matrix3();

interface AttrSpec { name: string; itemSize: number; ctor: new (n: number) => THREE.TypedArray; normalized: boolean }

export function mergeItems(items: MergeItem[]): { geometry: THREE.BufferGeometry; material: THREE.Material; triangles: number }[] {
  const byMat = new Map<THREE.Material, MergeItem[]>();
  for (const it of items) {
    let a = byMat.get(it.material);
    if (!a) byMat.set(it.material, (a = []));
    a.push(it);
  }
  const out: { geometry: THREE.BufferGeometry; material: THREE.Material; triangles: number }[] = [];
  for (const [material, list] of byMat) {
    const geoms = list.map((it) => ({ g: it.geometry.index ? it.geometry.toNonIndexed() : it.geometry, m: it.matrix }));
    const specs = new Map<string, AttrSpec>();
    let total = 0;
    for (const { g } of geoms) {
      total += g.getAttribute('position').count;
      for (const [name, attr] of Object.entries(g.attributes)) {
        if (specs.has(name)) continue;
        const a = attr as THREE.BufferAttribute;
        specs.set(name, { name, itemSize: a.itemSize, ctor: (a.array.constructor as new (n: number) => THREE.TypedArray), normalized: a.normalized });
      }
    }
    if (!total) continue;
    const arrays = new Map<string, THREE.TypedArray>();
    for (const s of specs.values()) arrays.set(s.name, new s.ctor(total * s.itemSize));
    let off = 0;
    for (const { g, m } of geoms) {
      const n = g.getAttribute('position').count;
      _n.getNormalMatrix(m);
      for (const s of specs.values()) {
        const dst = arrays.get(s.name)!;
        const src = g.getAttribute(s.name) as THREE.BufferAttribute | undefined;
        if (!src) continue;
        if (s.name === 'position') {
          for (let i = 0; i < n; i++) {
            _v.fromBufferAttribute(src, i).applyMatrix4(m);
            dst[(off + i) * 3] = _v.x; dst[(off + i) * 3 + 1] = _v.y; dst[(off + i) * 3 + 2] = _v.z;
          }
        } else if (s.name === 'normal') {
          for (let i = 0; i < n; i++) {
            _v.fromBufferAttribute(src, i).applyMatrix3(_n).normalize();
            dst[(off + i) * 3] = _v.x; dst[(off + i) * 3 + 1] = _v.y; dst[(off + i) * 3 + 2] = _v.z;
          }
        } else if ((src.array as THREE.TypedArray).length === n * s.itemSize && src.itemSize === s.itemSize && !(src as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) {
          dst.set(src.array as ArrayLike<number>, off * s.itemSize);
        } else {
          for (let i = 0; i < n; i++) for (let k = 0; k < s.itemSize; k++) dst[(off + i) * s.itemSize + k] = src.getComponent(i, k);
        }
      }
      off += n;
    }
    const geometry = new THREE.BufferGeometry();
    for (const s of specs.values()) geometry.setAttribute(s.name, new THREE.BufferAttribute(arrays.get(s.name)!, s.itemSize, s.normalized));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    out.push({ geometry, material, triangles: total / 3 });
    for (const { g } of geoms) if (g !== list.find((x) => x.geometry === g)?.geometry) g.dispose();
  }
  return out;
}

/** Collect a model's visible meshes with their matrices relative to `origin` (model root already placed). */
export function collectMeshes(root: THREE.Object3D, out: MergeItem[]): void {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material;
    out.push({ geometry: mesh.geometry as THREE.BufferGeometry, matrix: mesh.matrixWorld.clone(), material: mat });
  });
}

/** Dispose every geometry under an object (materials are shared and stay). */
export function disposeTree(o: THREE.Object3D): void {
  o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });
}
