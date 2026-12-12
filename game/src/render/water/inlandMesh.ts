/**
 * One merged mesh for every river and lake (one draw call, one material), as plain typed arrays (built in a worker).
 * Positions are relative to `anchor` (the world centre); float32 precision there is ~1 mm.
 *
 * Per-vertex data the shader uses:
 *   aUV      rivers: (across m, travel-time coordinate m) so the pattern flows downstream at the local speed;
 *            lakes: world XZ - anchor (m)
 *   aScroll  uv drift per second (rivers: (0, refSpeed)); lakes get wind drift in the shader
 *   aTan     downstream direction in world XZ (lakes: +X)
 *   aMisc    depth to the real ground (m), edge alpha, rapids, falls
 *   aMisc2   clarity (m), duckweed, horizon row (lake index, -1 none), still water (1 lakes, 0 rivers)
 *   aShallow sRGB shallow colour, a = unused; aDeep sRGB deep colour, a = local speed / 8
 */
import { TerrainSample, type Terrain } from '../../sim/terrain';
import { polygonSignedDistance, type WaterModel } from '../../sim/waterFlow';
import { waterLook } from './palette';

export interface InlandArrays {
  position: Float32Array; uv: Float32Array; scroll: Float32Array; tan: Float32Array; misc: Float32Array; misc2: Float32Array;
  shallow: Uint8Array; deep: Uint8Array; index: Uint32Array | Uint16Array;
  anchorX: number; anchorZ: number; vertices: number; triangles: number; ms: number;
}

class Builder {
  pos: number[] = []; uv: number[] = []; scroll: number[] = []; tan: number[] = [];
  misc: number[] = []; misc2: number[] = []; shallow: number[] = []; deep: number[] = [];
  idx: number[] = [];
  get count(): number { return this.pos.length / 3; }
}

const smoothArr = (v: Float64Array, s: Float64Array, window: number): Float64Array => {
  const n = v.length, out = new Float64Array(n), h = window / 2;
  let lo = 0, hi = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    while (hi < n && s[hi] <= s[i] + h) sum += v[hi++];
    while (s[lo] < s[i] - h) sum -= v[lo++];
    out[i] = sum / (hi - lo);
  }
  return out;
};

export function buildInlandArrays(model: WaterModel, terrain: Terrain, opts: { lakeCell?: number; riverSpacing?: number } = {}): InlandArrays {
  const t0 = performance.now();
  const anchorX = Math.round(terrain.def.size_m.x / 2), anchorZ = Math.round(terrain.def.size_m.z / 2);
  const b = new Builder();
  const ts = new TerrainSample(terrain.regions.length);
  const sea = model.seaLevel;
  const spacing = opts.riverSpacing ?? 7;

  // ---------------------------------------------------------------- rivers
  for (const r of model.rivers) {
    const sp = r.spline, n = sp.xs.length;
    let maxReach = 0;
    for (let i = 0; i < n; i++) maxReach = Math.max(maxReach, r.reach[i]);
    const C = Math.max(5, Math.min(25, Math.ceil((2 * maxReach) / spacing) + 1));
    // colours per sample, smoothed along the river so region borders blend
    const cols = Array.from({ length: 8 }, () => new Float64Array(n));
    for (let i = 0; i < n; i++) {
      const look = waterLook(r.character[i], terrain.biome(sp.xs[i], sp.zs[i]).id);
      cols[0][i] = look.shallow[0]; cols[1][i] = look.shallow[1]; cols[2][i] = look.shallow[2];
      cols[3][i] = look.deep[0]; cols[4][i] = look.deep[1]; cols[5][i] = look.deep[2];
      cols[6][i] = look.clarity; cols[7][i] = look.duckweed * (r.speed[i] < 0.3 ? 1 : 0);
    }
    const sc = cols.map((c) => smoothArr(c, sp.s, 300));
    const inLake = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const l = model.lakeAt(sp.xs[i], sp.zs[i], -4);
      inLake[i] = l && l.level >= r.surface[i] - 0.5 ? 1 : 0;
    }
    const base = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      const used = (i > 0 && keepSeg(i - 1)) || (i < n - 1 && keepSeg(i));
      if (!used) continue;
      const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
      let tx = sp.xs[i1] - sp.xs[i0], tz = sp.zs[i1] - sp.zs[i0];
      const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const nx = -tz, nz = tx;
      const W = r.reach[i];
      const y = r.surface[i];
      const seaFade = Math.min(1, Math.max(0, (y - sea - 0.03) / 0.5));
      base[i] = b.count;
      for (let j = 0; j < C; j++) {
        const f = -1 + (2 * j) / (C - 1);
        const x = sp.xs[i] + nx * f * W, z = sp.zs[i] + nz * f * W;
        const ground = terrain.sample(x, z, ts).height;
        const af = Math.abs(f);
        // where the ground falls away beside the channel (a river on a hillside) do not hang a sheet of water
        // over it: fade any vertex much deeper than the centreline
        const spill = 1 - smoothstepJS(r.depth[i] + 0.4, r.depth[i] + 1.6, y - ground);
        const edge = (1 - smoothstepJS(0.72, 1, af)) * seaFade * spill;
        b.pos.push(x - anchorX, y, z - anchorZ);
        b.uv.push(f * W, r.tau[i] * r.refSpeed);
        b.scroll.push(0, r.refSpeed);
        b.tan.push(tx, tz);
        b.misc.push(y - ground, edge, r.rapids[i], r.falls[i]);
        b.misc2.push(sc[6][i], sc[7][i], -1, 0);
        b.shallow.push(sc[0][i], sc[1][i], sc[2][i], 0);
        b.deep.push(sc[3][i], sc[4][i], sc[5][i], Math.min(1, r.speed[i] * Math.max(0.2, 1 - f * f) / 8));
      }
    }
    for (let i = 0; i < n - 1; i++) {
      if (!keepSeg(i)) continue;
      const a = base[i], c = base[i + 1];
      for (let j = 0; j < C - 1; j++) b.idx.push(a + j, a + j + 1, c + j, a + j + 1, c + j + 1, c + j); // counter-clockwise seen from above
    }
    function keepSeg(i: number): boolean {
      if (r.surface[i] <= sea + 0.02 && r.surface[i + 1] <= sea + 0.02) return false;
      if (inLake[i] && inLake[i + 1]) return false;
      return true;
    }
  }

  // ---------------------------------------------------------------- lakes
  const cell = opts.lakeCell ?? 8;
  model.lakes.forEach((lake, li) => {
    const look = waterLook(lake.character, terrain.biome((lake.minX + lake.maxX) / 2, (lake.minZ + lake.maxZ) / 2).id);
    const M = 40;
    const x0 = Math.floor((lake.minX - M) / cell) * cell, z0 = Math.floor((lake.minZ - M) / cell) * cell;
    const nx = Math.ceil((lake.maxX + M - x0) / cell) + 1, nz = Math.ceil((lake.maxZ + M - z0) / cell) + 1;
    const depth = new Float32Array(nx * nz), sd = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const x = x0 + i * cell, z = z0 + j * cell;
        const d = polygonSignedDistance(lake.px, lake.pz, x, z);
        sd[j * nx + i] = d;
        depth[j * nx + i] = d < M + cell ? lake.level - terrain.sample(x, z, ts).height : -99;
      }
    }
    const vi = new Int32Array(nx * nz).fill(-1);
    const vert = (i: number, j: number): number => {
      const k = j * nx + i;
      if (vi[k] >= 0) return vi[k];
      const x = x0 + i * cell, z = z0 + j * cell;
      vi[k] = b.count;
      b.pos.push(x - anchorX, lake.level, z - anchorZ);
      b.uv.push(x - anchorX, z - anchorZ);
      b.scroll.push(0, 0);
      b.tan.push(1, 0);
      b.misc.push(depth[k], 1 - smoothstepJS(8, M, sd[k]), 0, 0);
      b.misc2.push(look.clarity, look.duckweed, li, 1);
      b.shallow.push(look.shallow[0], look.shallow[1], look.shallow[2], 0);
      b.deep.push(look.deep[0], look.deep[1], look.deep[2], 0);
      return vi[k];
    };
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const k = j * nx + i;
        const dmax = Math.max(depth[k], depth[k + 1], depth[k + nx], depth[k + nx + 1]);
        const smin = Math.min(sd[k], sd[k + 1], sd[k + nx], sd[k + nx + 1]);
        if (dmax <= -0.3 || smin > M) continue;
        const a = vert(i, j), c = vert(i + 1, j), d = vert(i, j + 1), e = vert(i + 1, j + 1);
        b.idx.push(a, d, c, c, d, e);
      }
    }
  });

  const u8 = (arr: number[]) => Uint8Array.from(arr, (v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
  const count = b.count;
  return {
    position: new Float32Array(b.pos), uv: new Float32Array(b.uv), scroll: new Float32Array(b.scroll), tan: new Float32Array(b.tan),
    misc: new Float32Array(b.misc), misc2: new Float32Array(b.misc2), shallow: u8(b.shallow), deep: u8(b.deep),
    index: count > 65535 ? new Uint32Array(b.idx) : new Uint16Array(b.idx),
    anchorX, anchorZ, vertices: count, triangles: b.idx.length / 3, ms: performance.now() - t0,
  };
}

/** Transferable buffers of a build (for postMessage). */
export function inlandTransfer(a: InlandArrays): ArrayBuffer[] {
  return [a.position, a.uv, a.scroll, a.tan, a.misc, a.misc2, a.shallow, a.deep, a.index].map((x) => x.buffer as ArrayBuffer);
}

function smoothstepJS(a: number, b: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
