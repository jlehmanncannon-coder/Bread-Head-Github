/**
 * Sea: a polar grid that follows the camera (dense near, coarse far, out to 26 km) and a baked depth map of the
 * sea floor (R8, 32 m texels over the southern and eastern coast) the vertex shader reads for colour by depth,
 * shoaling swell and breaking foam lines.
 */
import * as THREE from 'three';
import type { Terrain } from '../../sim/terrain';

export function buildSeaGrid(rings: number, segments: number, inner = 3, outer = 26000): THREE.BufferGeometry {
  const pos: number[] = [0, 0, 0];
  // radii grow geometrically: about `inner` metres apart at the centre
  const k = Math.pow(outer / inner, 1 / (rings - 1));
  const radii: number[] = [];
  for (let r = 0; r < rings; r++) radii.push(inner * Math.pow(k, r) - inner * 0.9);
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2 + (r % 2) * (Math.PI / segments);
      pos.push(Math.cos(a) * radii[r], 0, Math.sin(a) * radii[r]);
    }
  }
  const idx: number[] = [];
  for (let s = 0; s < segments; s++) idx.push(0, 1 + ((s + 1) % segments), 1 + s);
  for (let r = 0; r < rings - 1; r++) {
    const a0 = 1 + r * segments, b0 = 1 + (r + 1) * segments;
    for (let s = 0; s < segments; s++) {
      const s1 = (s + 1) % segments;
      if (r % 2 === 0) idx.push(a0 + s, a0 + s1, b0 + s, a0 + s1, b0 + s1, b0 + s);
      else idx.push(a0 + s, b0 + s1, b0 + s, a0 + s, a0 + s1, b0 + s1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export interface SeaDepthData { data: Uint8Array; nx: number; nz: number; rect: [number, number, number, number]; ms: number }

/** Sea depth (sea level - ground) encoded as (depth + 8) / 48 in R8, over the coastal part of the world. */
export function bakeSeaDepth(terrain: Terrain, cell = 32): SeaDepthData {
  const t0 = performance.now();
  const sx = terrain.def.size_m.x, sz = terrain.def.size_m.z;
  // the sea is south and east; skip the northern interior (no sea there)
  const minX = -512, maxX = sx + 512;
  let minZ = sz * 0.35;
  const maxZ = sz + 512;
  minZ = Math.floor(minZ / cell) * cell;
  const nx = Math.ceil((maxX - minX) / cell) + 1, nz = Math.ceil((maxZ - minZ) / cell) + 1;
  const data = new Uint8Array(nx * nz);
  const sea = terrain.seaLevel;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = minX + i * cell, z = minZ + j * cell;
      // outside the world box the sea is deep
      const inside = x >= 0 && z >= 0 && x <= sx && z <= sz;
      const d = inside ? sea - terrain.height(x, z) : 35;
      data[j * nx + i] = Math.round(Math.min(1, Math.max(0, (d + 8) / 48)) * 255);
    }
  }
  return { data, nx, nz, rect: [minX - cell / 2, minZ - cell / 2, 1 / (nx * cell), 1 / (nz * cell)], ms: performance.now() - t0 };
}

export function seaDepthTexture(d: { data: Uint8Array; nx: number; nz: number }): THREE.DataTexture {
  const tex = new THREE.DataTexture(d.data, d.nx, d.nz, THREE.RedFormat, THREE.UnsignedByteType);
  tex.unpackAlignment = 1; // rows are not a multiple of 4 bytes
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}
