/**
 * The one water pattern texture (256x256 RGBA8, tileable, mipmapped, 256 KiB + mips), generated in code:
 *   R,G  normal x/z of a "bold ripple" height field (rounded Voronoi cells: chunky, painted shapes, not noise)
 *   B    highlight mask: soft bright crests along cell edges (the painted ripple lines)
 *   A    tileable value-noise fbm (foam break-up, duckweed patches, streaks)
 */
import * as THREE from 'three';

const N = 256;

function hash(x: number, y: number, s: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Tileable Voronoi: returns [F1, F2] distances in cell units for a grid of `cells` per tile. */
function voronoi(u: number, v: number, cells: number, seed: number): [number, number] {
  const x = u * cells, y = v * cells;
  const ix = Math.floor(x), iy = Math.floor(y);
  let f1 = 9, f2 = 9;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const cx = ix + i, cy = iy + j;
      const wx = ((cx % cells) + cells) % cells, wy = ((cy % cells) + cells) % cells;
      const px = cx + 0.15 + 0.7 * hash(wx, wy, seed), py = cy + 0.15 + 0.7 * hash(wx, wy, seed + 17);
      const d = Math.hypot(px - x, py - y);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
  }
  return [f1, f2];
}

function valueNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period, y = v * period;
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const w = (a: number) => ((a % period) + period) % period;
  const a = hash(w(ix), w(iy), seed), b = hash(w(ix + 1), w(iy), seed);
  const c = hash(w(ix), w(iy + 1), seed), d = hash(w(ix + 1), w(iy + 1), seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** The pattern pixels (RGBA8, N x N). */
export function makeWaterPatternData(): Uint8Array {
  const height = new Float32Array(N * N);
  const crest = new Float32Array(N * N);
  const foam = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N, v = (y + 0.5) / N;
      const [a1, a2] = voronoi(u, v, 6, 1);
      const [b1, b2] = voronoi(u, v, 11, 7);
      // rounded plateaus inside each cell, a crease along the edges: chunky ripple shapes
      const e1 = a2 - a1, e2 = b2 - b1;
      const h = 0.65 * Math.min(1, e1 * 2.2) ** 0.6 + 0.35 * Math.min(1, e2 * 2.4) ** 0.6;
      height[y * N + x] = h;
      // bright crest just inside the cell edge (a painted highlight line, two values only)
      const c1 = Math.max(0, 1 - Math.abs(e1 - 0.16) / 0.07), c2 = Math.max(0, 1 - Math.abs(e2 - 0.14) / 0.06);
      crest[y * N + x] = Math.min(1, c1 + 0.55 * c2);
      foam[y * N + x] = 0.55 * valueNoise(u, v, 8, 3) + 0.3 * valueNoise(u, v, 16, 5) + 0.15 * valueNoise(u, v, 32, 9);
    }
  }
  const data = new Uint8Array(N * N * 4);
  const k = 4.0; // normal strength in texture space
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const xl = (x + N - 1) % N, xr = (x + 1) % N, yd = (y + N - 1) % N, yu = (y + 1) % N;
      const dx = (height[y * N + xr] - height[y * N + xl]) * k, dy = (height[yu * N + x] - height[yd * N + x]) * k;
      const l = Math.hypot(dx, dy, 1);
      const o = (y * N + x) * 4;
      data[o] = Math.round((-dx / l * 0.5 + 0.5) * 255);
      data[o + 1] = Math.round((-dy / l * 0.5 + 0.5) * 255);
      data[o + 2] = Math.round(crest[y * N + x] * 255);
      data[o + 3] = Math.round(Math.min(1, Math.max(0, foam[y * N + x])) * 255);
    }
  }
  return data;
}

export function waterPatternTexture(data: Uint8Array = makeWaterPatternData()): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}
