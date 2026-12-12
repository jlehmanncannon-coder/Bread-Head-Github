/**
 * Terrain chunk meshing. Pure: produces typed arrays that a worker transfers to the main thread.
 *
 * A chunk is a square of `size` metres with `res` x `res` quads. Vertex positions are LOCAL to
 * the chunk's (x0, z0) corner (keeps float32 precise anywhere in the 14 km world); Y is absolute.
 * Seams between chunks of different LOD are hidden with skirts: a ring of vertices dropped below
 * each edge. Slopes are computed from a one-cell border so colours are continuous across chunks.
 * Lighting is flat-shaded in the material (no normal attribute needed).
 */
import { Terrain, TerrainSample } from './terrain';

export interface ChunkMeshData {
  positions: Float32Array; // xyz, local to (x0, z0)
  colors: Uint8Array; // rgb, normalised
  /** 1 for skirt vertices, 0 for surface (lets the shader light skirts like the ground). */
  skirt: Uint8Array;
  indices: Uint16Array | Uint32Array;
  minY: number;
  maxY: number;
  /** Bytes of all buffers. */
  bytes: number;
  triangles: number;
}

export function buildChunkMesh(terrain: Terrain, x0: number, z0: number, size: number, res: number, skirtDepth?: number): ChunkMeshData {
  const n = res + 1; // vertices per side
  const b = n + 2; // with border
  const step = size / res;
  const heights = new Float64Array(b * b);
  const sample = new TerrainSample(terrain.regions.length);
  const weights: Float64Array[] = [];
  const surf = new Float32Array(n * n * 4); // road, rail, river, lake overlays per inner vertex
  const regionIdx = new Uint8Array(n * n);

  for (let j = 0; j < b; j++) {
    for (let i = 0; i < b; i++) {
      const x = x0 + (i - 1) * step, z = z0 + (j - 1) * step;
      terrain.sample(x, z, sample);
      heights[j * b + i] = sample.height;
      if (i >= 1 && i <= n && j >= 1 && j <= n) {
        const k = (j - 1) * n + (i - 1);
        weights[k] = sample.weights.slice();
        surf[k * 4] = sample.road; surf[k * 4 + 1] = sample.rail; surf[k * 4 + 2] = sample.river; surf[k * 4 + 3] = sample.lake;
        regionIdx[k] = sample.region;
      }
    }
  }

  const skirtCount = 4 * n;
  const vCount = n * n + skirtCount;
  const positions = new Float32Array(vCount * 3);
  const colors = new Uint8Array(vCount * 3);
  const skirt = new Uint8Array(vCount);
  const col = [0, 0, 0];
  let minY = Infinity, maxY = -Infinity;

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const bi = (j + 1) * b + (i + 1);
      const h = heights[bi];
      const hl = heights[bi - 1], hr = heights[bi + 1], hu = heights[bi - b], hd = heights[bi + b];
      // smooth normal from the bordered grid: continuous across chunk edges (used for slope colour)
      const ny = 1 / Math.hypot((hl - hr) / (2 * step), 1, (hu - hd) / (2 * step));
      positions[k * 3] = i * step; positions[k * 3 + 1] = h; positions[k * 3 + 2] = j * step;
      if (h < minY) minY = h;
      if (h > maxY) maxY = h;
      sample.height = h;
      sample.weights.set(weights[k]);
      sample.road = surf[k * 4]; sample.rail = surf[k * 4 + 1]; sample.river = surf[k * 4 + 2]; sample.lake = surf[k * 4 + 3];
      sample.region = regionIdx[k];
      terrain.color(x0 + i * step, z0 + j * step, sample, 1 - ny, col, 0);
      colors[k * 3] = toLinear8(col[0]); colors[k * 3 + 1] = toLinear8(col[1]); colors[k * 3 + 2] = toLinear8(col[2]);
    }
  }

  // skirts: edge order = north (j=0), east (i=res), south (j=res), west (i=0)
  const depth = skirtDepth ?? Math.max(2, step * 1.5);
  const edgeIndex = (e: number, t: number): number => {
    switch (e) {
      case 0: return t; // north, i = t
      case 1: return t * n + res; // east, j = t
      case 2: return res * n + (res - t); // south, i = res - t
      default: return (res - t) * n; // west, j = res - t
    }
  };
  let sv = n * n;
  for (let e = 0; e < 4; e++) {
    for (let t = 0; t < n; t++) {
      const src = edgeIndex(e, t);
      positions[sv * 3] = positions[src * 3];
      positions[sv * 3 + 1] = positions[src * 3 + 1] - depth;
      positions[sv * 3 + 2] = positions[src * 3 + 2];
      skirt[sv] = 1;
      colors[sv * 3] = colors[src * 3]; colors[sv * 3 + 1] = colors[src * 3 + 1]; colors[sv * 3 + 2] = colors[src * 3 + 2];
      sv++;
    }
  }
  minY -= depth;

  const triCount = res * res * 2 + 4 * res * 2;
  const indices = vCount > 65535 ? new Uint32Array(triCount * 3) : new Uint16Array(triCount * 3);
  let p = 0;
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const a = j * n + i, bb = a + 1, c = a + n, d = c + 1;
      // diagonal (i,j)-(i+1,j+1), the same split Rapier uses for heightfields, so collision
      // matches the finest render LOD exactly. CCW seen from above (+Y).
      indices[p++] = a; indices[p++] = c; indices[p++] = d; indices[p++] = a; indices[p++] = d; indices[p++] = bb;
    }
  }
  for (let e = 0; e < 4; e++) {
    for (let t = 0; t < res; t++) {
      const top0 = edgeIndex(e, t), top1 = edgeIndex(e, t + 1);
      const bot0 = n * n + e * n + t, bot1 = bot0 + 1;
      // edges walk clockwise seen from above, so the outward face is (top0, top1, bot0) reversed
      indices[p++] = top0; indices[p++] = top1; indices[p++] = bot0;
      indices[p++] = top1; indices[p++] = bot1; indices[p++] = bot0;
    }
  }
  const bytes = positions.byteLength + colors.byteLength + skirt.byteLength + indices.byteLength;
  return { positions, colors, skirt, indices, minY, maxY, bytes, triangles: triCount };
}

/** Heights on a regular grid (for physics heightfields). Row-major: index = j * n + i, x = x0 + i*step. */
export function sampleHeightGrid(terrain: Terrain, x0: number, z0: number, step: number, n: number): Float32Array {
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out[j * n + i] = terrain.height(x0 + i * step, z0 + j * step);
  return out;
}

/** sRGB 0..1 -> linear, quantised to a byte (three.js treats vertex colours as linear). */
function toLinear8(c: number): number {
  const l = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return Math.round(l * 255);
}
