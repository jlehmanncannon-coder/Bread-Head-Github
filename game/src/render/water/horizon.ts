/**
 * Cheap reflected skyline for lakes (quality=high): for every lake, 64 azimuths around its centre, the elevation of
 * the surrounding skyline (ground + an average canopy) and the colour of the ground there. The shader reflects the
 * view ray and, below that skyline, shows the land colour instead of the sky: mountains and tree lines mirrored in
 * the water for one texture lookup. 64 x lakes RGBA8.
 */
import * as THREE from 'three';
import { TerrainSample, type Terrain } from '../../sim/terrain';
import type { WaterModel } from '../../sim/waterFlow';

export const HORIZON_BINS = 64;

export function bakeLakeHorizons(model: WaterModel, terrain: Terrain): { data: Uint8Array; rows: number; ms: number } {
  const t0 = performance.now();
  const rows = Math.max(1, model.lakes.length);
  const data = new Uint8Array(HORIZON_BINS * rows * 4);
  const ts = new TerrainSample(terrain.regions.length);
  const col = new Float32Array(3);
  model.lakes.forEach((lake, li) => {
    let cx = 0, cz = 0;
    for (const [x, z] of lake.polygon) { cx += x; cz += z; }
    cx /= lake.polygon.length; cz /= lake.polygon.length;
    const eye = lake.level + 1.5;
    for (let b = 0; b < HORIZON_BINS; b++) {
      const a = ((b + 0.5) / HORIZON_BINS - 0.5) * Math.PI * 2; // matches atan(z, x) in the shader
      const dx = Math.cos(a), dz = Math.sin(a);
      let best = -1, bx = cx, bz = cz, bh = 0;
      for (let d = 60; d < 5000; d *= 1.12) {
        const x = cx + dx * d, z = cz + dz * d;
        const s = terrain.sample(x, z, ts);
        const canopy = s.lake > 0.5 || s.river > 0.5 ? 0 : 9;
        const e = (s.height + canopy - eye) / d;
        if (e > best) { best = e; bx = x; bz = z; bh = s.height; }
      }
      terrain.sample(bx, bz, ts);
      ts.height = bh;
      terrain.color(bx, bz, ts, 0.12, col, 0);
      // canopies read darker and greener than the bare ground colour
      const o = (li * HORIZON_BINS + b) * 4;
      data[o] = Math.round(Math.min(1, Math.max(0, best / 0.25)) * 255);
      data[o + 1] = Math.round(Math.min(1, col[0] * 0.62) * 255);
      data[o + 2] = Math.round(Math.min(1, col[1] * 0.7) * 255);
      data[o + 3] = Math.round(Math.min(1, col[2] * 0.66) * 255);
    }
  });
  return { data, rows, ms: performance.now() - t0 };
}

export function horizonTexture(h: { data: Uint8Array; rows: number }): THREE.DataTexture {
  const tex = new THREE.DataTexture(h.data, HORIZON_BINS, h.rows, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}
