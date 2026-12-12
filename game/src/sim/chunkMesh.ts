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

/**
 * Optional per-vertex surface painter (the detailed terrain material's data; see render/terrain/surfacePainter.ts).
 * It replaces `Terrain.color` and fills `stride` extra bytes per vertex.
 */
export interface VertexPainter {
  readonly stride: number;
  /** slope = 1 - smooth normal.y; crease = -1..1 curvature (positive in hollows). Writes sRGB 0..1 into col. */
  paint(x: number, z: number, s: TerrainSample, slope: number, crease: number, col: number[], surf: Uint8Array, o: number): void;
}

export interface ChunkMeshData {
  positions: Float32Array; // xyz, local to (x0, z0)
  colors: Uint8Array; // rgb, normalised
  /** 1 for skirt vertices, 0 for surface (lets the shader light skirts like the ground). */
  skirt: Uint8Array;
  indices: Uint16Array | Uint32Array;
  /** With a painter: `painter.stride` surface bytes per vertex (skirts copy their edge vertex). */
  surf?: Uint8Array;
  minY: number;
  maxY: number;
  /** Bytes of all buffers. */
  bytes: number;
  triangles: number;
}

export function buildChunkMesh(terrain: Terrain, x0: number, z0: number, size: number, res: number, skirtDepth?: number, painter?: VertexPainter): ChunkMeshData {
  const n = res + 1; // vertices per side
  const b = n + 2; // with border
  const step = size / res;
  const heights = new Float64Array(b * b);
  const sample = new TerrainSample(terrain.regions.length);
  const weights: Float64Array[] = [];
  const surf = new Float32Array(n * n * 4); // road, rail, river, lake overlays per inner vertex
  const regionIdx = new Uint8Array(n * n);
  const corr = painter ? new Float32Array(n * n * 4) : null; // roadAcross, roadClass, railAcross, corridorCut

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
        if (corr) { corr[k * 4] = sample.roadAcross; corr[k * 4 + 1] = sample.roadClass; corr[k * 4 + 2] = sample.railAcross; corr[k * 4 + 3] = sample.corridorCut; }
      }
    }
  }

  const skirtCount = 4 * n;
  const vCount = n * n + skirtCount;
  const positions = new Float32Array(vCount * 3);
  const colors = new Uint8Array(vCount * 3);
  const skirt = new Uint8Array(vCount);
  const stride = painter?.stride ?? 0;
  const surfOut = painter ? new Uint8Array(vCount * stride) : undefined;
  const crease = painter ? creaseField(terrain, x0, z0, size, step, n) : null;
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
      if (painter && corr && crease && surfOut) {
        sample.roadAcross = corr[k * 4]; sample.roadClass = corr[k * 4 + 1]; sample.railAcross = corr[k * 4 + 2]; sample.corridorCut = corr[k * 4 + 3];
        // fine-scale hollows from the vertex grid (only near LODs), plus the fixed-scale field
        const fine = step <= 4 ? Math.max(-1, Math.min(1, ((hl + hr + hu + hd) * 0.25 - h) / step * 2)) * 0.5 : 0;
        painter.paint(x0 + i * step, z0 + j * step, sample, 1 - ny, Math.max(-1, Math.min(1, crease[k] + fine)), col, surfOut, k * stride);
      } else terrain.color(x0 + i * step, z0 + j * step, sample, 1 - ny, col, 0);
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
      if (surfOut) for (let q = 0; q < stride; q++) surfOut[sv * stride + q] = surfOut[src * stride + q];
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
  const bytes = positions.byteLength + colors.byteLength + skirt.byteLength + indices.byteLength + (surfOut?.byteLength ?? 0);
  return { positions, colors, skirt, indices, ...(surfOut ? { surf: surfOut } : {}), minY, maxY, bytes, triangles: triCount };
}

/** Spacing of the fixed-scale curvature lattice, metres (the same at every LOD, so creases do not change as you approach). */
export const CREASE_SPACING_M = 32;

/**
 * Curvature ("crease") at every vertex of a chunk: Laplacian of the height on a lattice of CREASE_SPACING_M
 * (or the vertex spacing if coarser) aligned to world multiples, bilinearly interpolated. -1..1, positive in hollows.
 */
export function creaseField(terrain: Terrain, x0: number, z0: number, size: number, step: number, n: number): Float32Array {
  const R = Math.max(CREASE_SPACING_M, step);
  const m = Math.round(size / R) + 1; // lattice nodes across the chunk
  const b = m + 2;
  const H = new Float64Array(b * b);
  for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) H[j * b + i] = terrain.height(x0 + (i - 1) * R, z0 + (j - 1) * R);
  const L = new Float32Array(m * m);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const c = (j + 1) * b + (i + 1);
    const lap = (H[c - 1] + H[c + 1] + H[c - b] + H[c + b]) * 0.25 - H[c];
    L[j * m + i] = Math.max(-1, Math.min(1, (lap / R) * 2.5));
  }
  const out = new Float32Array(n * n);
  const f = step / R;
  for (let j = 0; j < n; j++) {
    const fz = j * f, jz = Math.min(Math.floor(fz), m - 2), tz = fz - jz;
    for (let i = 0; i < n; i++) {
      const fx = i * f, ix = Math.min(Math.floor(fx), m - 2), tx = fx - ix;
      const a = L[jz * m + ix], bb = L[jz * m + ix + 1], c = L[(jz + 1) * m + ix], d = L[(jz + 1) * m + ix + 1];
      out[j * n + i] = (a + (bb - a) * tx) + ((c + (d - c) * tx) - (a + (bb - a) * tx)) * tz;
    }
  }
  return out;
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
