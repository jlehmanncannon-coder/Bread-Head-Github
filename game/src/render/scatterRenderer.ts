/**
 * Instanced blocky scatter: trees, rocks, cacti, shrubs, grass tufts.
 * Tiles are generated deterministically in workers (sim/scatter.ts). Each kind renders as one
 * InstancedMesh (two for trees: detailed near, simple far), so scatter costs ~8 draw calls total.
 * Instances are distance-culled and distant trees are thinned when the batch is rebuilt.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SCATTER_KIND_COUNT, SCATTER_LAYERS, SCATTER_MAX_DIST, SCATTER_STRIDE, ScatterKind, type ScatterLayer } from '../sim/scatter';
import { hash2f } from '../sim/rng';
import type { FloatingOrigin } from '../sim/origin';
import type { WorkerPool } from './workerPool';
import type { WorkerResponse } from './terrainWorker';

type Box = [w: number, h: number, d: number, x: number, y: number, z: number, color: string, rotY?: number, tilt?: number];

function buildGeo(boxes: Box[]): THREE.BufferGeometry {
  const geos = boxes.map(([w, h, d, x, y, z, hex, ry, tilt]) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (tilt) { g.translate(0, h / 2, 0); g.rotateZ(tilt); } // base at y = 0, leaning
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const c = new THREE.Color(hex);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // darken the lower half of each box slightly for a cheap ambient-occlusion feel
      const yy = g.attributes.position.getY(i);
      const k = yy < y ? 0.82 : 1;
      col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    return g;
  });
  const merged = mergeGeometries(geos, false)!;
  geos.forEach((g) => g.dispose());
  return merged;
}

const Q = Math.PI / 4;
const GEOMETRY: Record<string, Box[]> = {
  conifer: [
    [0.45, 1.6, 0.45, 0, 0.8, 0, '#6b4528'],
    [3.0, 1.7, 3.0, 0, 2.2, 0, '#2f5d34'],
    [2.3, 1.6, 2.3, 0, 3.6, 0, '#356a3a', Q],
    [1.5, 1.5, 1.5, 0, 4.9, 0, '#3c7540'],
    [0.6, 0.9, 0.6, 0, 6.0, 0, '#3c7540', Q],
  ],
  conifer_far: [[2.6, 5.4, 2.6, 0, 3.3, 0, '#2f5d34']], // trunk dropped: invisible at this range
  broadleaf: [
    [0.5, 2.2, 0.5, 0, 1.1, 0, '#74502f'],
    [0.9, 0.2, 0.25, 0.4, 2.0, 0, '#74502f'],
    [3.6, 2.4, 3.4, 0, 3.3, 0, '#5f9a3c'],
    [2.4, 1.3, 2.4, 0.3, 4.9, -0.2, '#6fad44', 0.5],
    [1.6, 1.2, 1.6, -1.2, 2.7, 0.8, '#5a9238', 0.3],
  ],
  broadleaf_far: [[3.6, 3.6, 3.4, 0, 3.4, 0, '#5f9a3c']],
  rock: [
    [1.6, 0.9, 1.3, 0, 0.3, 0, '#a8a296'],
    [1.0, 0.7, 0.9, 0.35, 0.85, -0.1, '#b8b2a4', 0.5],
    [0.7, 0.45, 0.6, -0.7, 0.15, 0.4, '#9a9488', 0.9],
  ],
  cactus: [
    [0.42, 3.0, 0.42, 0, 1.5, 0, '#4f8a3c'],
    [0.6, 0.3, 0.3, 0.45, 1.3, 0, '#4a8238'],
    [0.3, 1.0, 0.3, 0.7, 1.75, 0, '#4f8a3c'],
    [0.5, 0.28, 0.28, -0.4, 1.8, 0, '#4a8238'],
    [0.28, 0.7, 0.28, -0.6, 2.1, 0, '#4f8a3c'],
    [0.18, 0.12, 0.18, 0, 3.05, 0, '#e8d27a'],
  ],
  shrub: [[1.1, 0.6, 1.0, 0, 0.3, 0, '#7f8a3e'], [0.7, 0.45, 0.7, 0.25, 0.65, 0.1, '#8d9a46', 0.6]],
  grass: [
    [0.05, 0.5, 0.05, 0, 0.0, 0, '#a9bb52', 0.2, 0.25],
    [0.05, 0.42, 0.05, 0, 0.0, 0, '#bcc663', 1.9, 0.35],
    [0.05, 0.46, 0.05, 0, 0.0, 0, '#9cb14c', 3.6, 0.3],
    [0.05, 0.36, 0.05, 0, 0.0, 0, '#c2c86a', 5.0, 0.45],
    [0.05, 0.3, 0.05, 0, 0.0, 0, '#b0c05a', 1.0, 0.05],
  ],
};

interface Batch { mesh: THREE.InstancedMesh; capacity: number; kind: ScatterKind; far: boolean; tris: number }
interface Tile {
  key: string; x0: number; z0: number; size: number; layer: ScatterLayer;
  data: Float32Array | null;
  /** Per instance, precomputed once: cos*scale, sin*scale, tint, green tint, far-thinning hash. */
  pre: Float32Array | null;
}
const PRE = 5;

/** Distance beyond which trees switch to the simple variant and start thinning. */
const TREE_NEAR = 350;
/** Camera movement (m) that triggers an instance rebuild. */
const REBUILD_DIST = 40;

export class ScatterRenderer {
  readonly group = new THREE.Group();
  private material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  private batches: Batch[] = [];
  private byKind: { near: Batch; far: Batch | null }[] = [];
  private tiles = new Map<string, Tile>();
  private dirty = true;
  private lastX = Infinity;
  private lastZ = Infinity;
  private lastTileCheckX = Infinity;
  private lastTileCheckZ = Infinity;
  lastRebuildMs = 0;
  visibleInstances = 0;
  visibleTriangles = 0;
  tileBuildMs = { total: 0, n: 0 };

  constructor(private pool: WorkerPool, private origin: FloatingOrigin) {
    this.group.name = 'scatter';
    const mk = (geoName: string, kind: ScatterKind, capacity: number, far: boolean): Batch => {
      const geo = buildGeo(GEOMETRY[geoName]);
      const mesh = new THREE.InstancedMesh(geo, this.material, capacity);
      mesh.name = `scatter_${geoName}`;
      mesh.count = 0;
      mesh.frustumCulled = false; // instances span the whole view; culled by distance on rebuild
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      this.group.add(mesh);
      const b = { mesh, capacity, kind, far, tris: geo.index!.count / 3 };
      this.batches.push(b);
      return b;
    };
    this.byKind[ScatterKind.Conifer] = { near: mk('conifer', ScatterKind.Conifer, 20000, false), far: mk('conifer_far', ScatterKind.Conifer, 60000, true) };
    this.byKind[ScatterKind.Broadleaf] = { near: mk('broadleaf', ScatterKind.Broadleaf, 20000, false), far: mk('broadleaf_far', ScatterKind.Broadleaf, 60000, true) };
    this.byKind[ScatterKind.Rock] = { near: mk('rock', ScatterKind.Rock, 20000, false), far: null };
    this.byKind[ScatterKind.Cactus] = { near: mk('cactus', ScatterKind.Cactus, 20000, false), far: null };
    this.byKind[ScatterKind.Shrub] = { near: mk('shrub', ScatterKind.Shrub, 8000, false), far: null };
    this.byKind[ScatterKind.Grass] = { near: mk('grass', ScatterKind.Grass, 30000, false), far: null };
  }

  /** Call every frame with the camera's world position. */
  update(camX: number, camZ: number): void {
    if (Math.hypot(camX - this.lastTileCheckX, camZ - this.lastTileCheckZ) > 16) {
      this.lastTileCheckX = camX; this.lastTileCheckZ = camZ;
      this.updateTiles(camX, camZ);
    }
    if (this.dirty || Math.hypot(camX - this.lastX, camZ - this.lastZ) > REBUILD_DIST) this.rebuild(camX, camZ);
  }

  private updateTiles(camX: number, camZ: number): void {
    const want = new Set<string>();
    const req: { layer: ScatterLayer; x0: number; z0: number; d: number }[] = [];
    for (const layer of SCATTER_LAYERS) {
      const S = layer.tileSize, R = layer.radius;
      for (let tz = Math.floor((camZ - R) / S); tz <= Math.floor((camZ + R) / S); tz++) {
        for (let tx = Math.floor((camX - R) / S); tx <= Math.floor((camX + R) / S); tx++) {
          const x0 = tx * S, z0 = tz * S;
          const d = Math.hypot(x0 + S / 2 - camX, z0 + S / 2 - camZ);
          if (d > R + S * 0.71) continue;
          const key = `${layer.name}_${tx}_${tz}`;
          want.add(key);
          if (!this.tiles.has(key)) req.push({ layer, x0, z0, d });
        }
      }
    }
    req.sort((a, b) => a.d - b.d);
    for (const r of req) {
      const key = `${r.layer.name}_${r.x0 / r.layer.tileSize}_${r.z0 / r.layer.tileSize}`;
      const tile: Tile = { key, x0: r.x0, z0: r.z0, size: r.layer.tileSize, data: null, pre: null, layer: r.layer };
      this.tiles.set(key, tile);
      this.pool.run<Extract<WorkerResponse, { type: 'scatter' }>>({ type: 'scatter', x0: r.x0, z0: r.z0, size: r.layer.tileSize, kinds: r.layer.kinds })
        .then((res) => {
          this.tileBuildMs.total += res.ms; this.tileBuildMs.n++;
          if (this.tiles.get(key) !== tile) return;
          tile.data = res.data;
          tile.pre = precompute(res.data);
          this.dirty = true;
        })
        .catch((e) => console.error(e));
    }
    for (const key of [...this.tiles.keys()]) {
      if (!want.has(key)) { this.tiles.delete(key); this.dirty = true; }
    }
  }

  get pendingTiles(): number {
    let n = 0;
    for (const t of this.tiles.values()) if (!t.data) n++;
    return n;
  }

  /** Rewrite instance buffers: distance cull, near/far split, thinning. */
  private rebuild(camX: number, camZ: number): void {
    const t0 = performance.now();
    this.dirty = false;
    this.lastX = camX; this.lastZ = camZ;
    const counts = new Map<Batch, number>();
    for (const b of this.batches) counts.set(b, 0);
    const ox = this.origin.x, oz = this.origin.z;
    const maxD2 = new Float64Array(SCATTER_KIND_COUNT);
    for (let k = 0; k < SCATTER_KIND_COUNT; k++) maxD2[k] = SCATTER_MAX_DIST[k as ScatterKind] ** 2;
    const near2 = TREE_NEAR * TREE_NEAR;
    for (const tile of this.tiles.values()) {
      const d = tile.data, pre = tile.pre;
      if (!d || !pre) continue;
      // whole-tile reject
      const tdx = Math.max(tile.x0 - camX, 0, camX - (tile.x0 + tile.size)), tdz = Math.max(tile.z0 - camZ, 0, camZ - (tile.z0 + tile.size));
      if (tdx * tdx + tdz * tdz > SCATTER_MAX_DIST[ScatterKind.Conifer] ** 2) continue;
      for (let i = 0, j = 0; i < d.length; i += SCATTER_STRIDE, j += PRE) {
        const kind = d[i] as ScatterKind, x = d[i + 1], z = d[i + 3];
        const dx = x - camX, dz = z - camZ;
        const d2 = dx * dx + dz * dz;
        if (d2 > maxD2[kind]) continue;
        const pair = this.byKind[kind];
        let batch = pair.near;
        if (pair.far && d2 > near2) {
          batch = pair.far;
          // thin distant forests: keep fewer the farther they are
          const keep = 1 - 0.6 * Math.min(1, (Math.sqrt(d2) - TREE_NEAR) / 1400);
          if (pre[j + 4] > keep) continue;
        }
        const n = counts.get(batch)!;
        if (n >= batch.capacity) continue;
        const c = pre[j], sn = pre[j + 1], s = d[i + 5];
        const m = batch.mesh.instanceMatrix.array as Float32Array;
        const o = n * 16;
        m[o] = c; m[o + 1] = 0; m[o + 2] = -sn; m[o + 3] = 0;
        m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0;
        m[o + 8] = sn; m[o + 9] = 0; m[o + 10] = c; m[o + 11] = 0;
        m[o + 12] = x - ox; m[o + 13] = d[i + 2] - 0.05; m[o + 14] = z - oz; m[o + 15] = 1;
        const ca = batch.mesh.instanceColor!.array as Float32Array;
        ca[n * 3] = pre[j + 2]; ca[n * 3 + 1] = pre[j + 3]; ca[n * 3 + 2] = pre[j + 2];
        counts.set(batch, n + 1);
      }
    }
    let vis = 0, tris = 0;
    for (const b of this.batches) {
      const n = counts.get(b)!;
      b.mesh.count = n;
      b.mesh.visible = n > 0;
      b.mesh.instanceMatrix.clearUpdateRanges();
      b.mesh.instanceMatrix.addUpdateRange(0, n * 16);
      b.mesh.instanceMatrix.needsUpdate = true;
      b.mesh.instanceColor!.clearUpdateRanges();
      b.mesh.instanceColor!.addUpdateRange(0, n * 3);
      b.mesh.instanceColor!.needsUpdate = true;
      vis += n; tris += n * b.tris;
    }
    this.visibleInstances = vis;
    this.visibleTriangles = tris;
    this.lastRebuildMs = performance.now() - t0;
  }

  /** Floating origin moved. */
  rebase(): void { this.dirty = true; }

  counts(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const b of this.batches) out[b.mesh.name.replace('scatter_', '')] = b.mesh.count;
    return out;
  }

  get drawCalls(): number { return this.batches.filter((b) => b.mesh.count > 0).length; }
}

/** Per-instance constants computed once per tile (trig, tints, thinning hash). */
function precompute(d: Float32Array): Float32Array {
  const n = d.length / SCATTER_STRIDE;
  const pre = new Float32Array(n * PRE);
  for (let k = 0; k < n; k++) {
    const i = k * SCATTER_STRIDE, x = d[i + 1], z = d[i + 3], rot = d[i + 4], s = d[i + 5];
    const tint = 0.85 + hash2f(Math.floor(x * 8), Math.floor(z * 8), 5) * 0.3;
    pre[k * PRE] = Math.cos(rot) * s;
    pre[k * PRE + 1] = Math.sin(rot) * s;
    pre[k * PRE + 2] = tint;
    pre[k * PRE + 3] = tint * (0.96 + 0.08 * hash2f(Math.floor(x), Math.floor(z), 9));
    pre[k * PRE + 4] = hash2f(Math.floor(x * 4), Math.floor(z * 4), 77);
  }
  return pre;
}
