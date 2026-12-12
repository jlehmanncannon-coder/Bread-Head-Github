/**
 * VegetationRenderer: plants, trees, rocks and the grass field.
 *
 * - Tiles (giant 1024 m / large 256 m / small 64 m / grass 32 m) are generated deterministically in
 *   vegetation workers (placement.ts) and streamed around the camera.
 * - One InstancedMesh per (species, LOD level); all variants of a species are packed into that one
 *   geometry and selected per instance in the shader, so the whole thing is a few dozen draw calls.
 * - Instance buffers are rebuilt from per-tile blocks (plain copies) when the camera has moved or
 *   tiles changed, and the rebuild is spread across frames with a time budget (no hitch).
 * - LOD cross-fades, far thinning, wind, grass fading and player push happen in the vertex shader.
 * - Solid trunks, rocks, logs and thickets get static colliders near the player, and anyone can ask
 *   what solid vegetation is near a point (solidsNear).
 *
 * URL: `veg=0` uses the old scatter instead; `quality=low|medium|high`; `grass=0` hides the grass
 * field; `veggallery=<group>|all` lines up every model for inspection (see gallery.ts).
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import { atmosphere } from '../atmosphere/shared';
import { buildVegPlan, type VegPlan } from './biomes';
import { VegContext } from './context';
import { getGrassGeometries, getLodGeometry, grassTris, lodBands, type LodGeometry } from './library';
import { makeGrassMaterial, makePlantDepthMaterial, makePlantMaterial, vegUniforms } from './materials';
import { GRASS_TILE, generateVegTile, SOLID_KINDS, SOLID_STRIDE, VEG_LAYERS, type GrassTileData, type LayerDef, type VegLayer, type VegTileData } from './placement';
import { SPECIES } from './species';
import { VegPool } from './vegPool';
import type { VegResponse } from './vegWorker';
import type { Lod } from './models/types';
import { buildGallery } from './gallery';

export type VegQuality = 'low' | 'medium' | 'high';

interface QualityDef { lodScale: number; thin: number; grassR: number; grassDensity: number; grassKeep: number; shadows: boolean; workers: number; budgetMs: number; layerScale: number }
const QUALITY: Record<VegQuality, QualityDef> = {
  high: { lodScale: 1.0, thin: 0.62, grassR: 72, grassDensity: 1.0, grassKeep: 0.3, shadows: true, workers: 2, budgetMs: 2.0, layerScale: 1.0 },
  medium: { lodScale: 0.8, thin: 0.72, grassR: 54, grassDensity: 0.85, grassKeep: 0.28, shadows: true, workers: 2, budgetMs: 1.6, layerScale: 0.8 },
  low: { lodScale: 0.55, thin: 0.82, grassR: 34, grassDensity: 0.6, grassKeep: 0.25, shadows: false, workers: 1, budgetMs: 1.2, layerScale: 0.6 },
};
const THIN_START = 450, THIN_END = 2600;

/** A solid plant or rock, for colliders and gameplay queries. Absolute world metres. */
export interface VegSolid {
  x: number; y: number; z: number;
  /** Box footprint and height (y is the base). */
  w: number; d: number; h: number; rotY: number;
  kind: (typeof SOLID_KINDS)[number];
  species: string;
  /** Physics tag: cover_high (wide trunks, tall rocks), cover_low (waist-high rocks, logs, hedges, thickets), tree, rock. */
  tag: string;
  material: 'wood' | 'stone';
}

/** Public contract for other programmers: `game.api.vegetation` (or `game.vegetation`). */
export interface VegetationApi {
  /** Solid plants and rocks whose centre is within `radius` metres of (x, z). Computes unloaded tiles on demand. */
  solidsNear(x: number, z: number, radius: number, out?: VegSolid[]): VegSolid[];
  /** Region recipe id-free info for debugging: species census of loaded instances. */
  counts(): Record<string, number>;
}

declare module '../../game/features' {
  interface FeatureApis { vegetation?: VegetationApi }
}

interface Tile {
  key: string; layer: VegLayer | 'grass'; x0: number; z0: number; size: number;
  data: VegTileData | null; grass: GrassTileData | null;
  /** species -> [start, count] (or grass kind). */
  groups: Map<number, [number, number]>;
  index: number;
}

interface Batch {
  key: string; species: number; lod: Lod; grassKind: number;
  mesh: THREE.InstancedMesh; capacity: number;
  geo: LodGeometry | null; tip: THREE.InstancedBufferAttribute | null;
  spans: number[]; sig: string; count: number; trisAvg: number; trisAll: number;
}

const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

function readParams(): { quality: VegQuality; grass: boolean; gallery: string | null } {
  const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
  const ql = q.get('quality') ?? atmosphere.quality ?? 'medium';
  return {
    quality: ql === 'low' || ql === 'high' ? ql : 'medium',
    grass: q.get('grass') !== '0',
    gallery: q.get('veggallery'),
  };
}

// The world agent's raw file (for the vegetation tables); same glob as game/worldSource.ts.
const bundled = import.meta.glob('../../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

export class VegetationRenderer {
  readonly group = new THREE.Group();
  readonly quality: VegQuality;
  private q: QualityDef;
  private grassOn: boolean;
  private galleryMode: boolean;
  private plan: VegPlan | null = null;
  private pool: VegPool | null = null;
  private mainCtx: VegContext | null = null;
  private failed = false;
  private material = makePlantMaterial();
  private depthMaterial = makePlantDepthMaterial();
  private grassMaterial = makeGrassMaterial();
  private tiles = new Map<string, Tile>();
  private tileList: Tile[] = [];
  private tileSeq = 0;
  private batches = new Map<string, Batch>();
  private dirty = new Set<Batch>();
  private lastPlanX = Infinity; private lastPlanZ = Infinity;
  private lastTileX = Infinity; private lastTileZ = Infinity;
  private tilesChanged = true;
  private requested = 0;
  private colliders = new Map<string, unknown>();
  private lastColX = Infinity; private lastColZ = Infinity;
  private colDirty = true;
  private queryCache = new Map<string, VegTileData>();
  private t0 = performance.now();
  // ScatterRenderer-compatible stats
  lastRebuildMs = 0;
  visibleInstances = 0;
  visibleTriangles = 0;
  /** Triangles submitted to the GPU including the packed variants the shader collapses. */
  submittedTriangles = 0;
  tileBuildMs = { total: 0, n: 0 };
  /** Most rebuild work done in one frame (ms) since the last stats read. */
  maxFrameRebuildMs = 0;
  readonly api: VegetationApi;

  constructor(private game: Game) {
    this.group.name = 'vegetation';
    const p = readParams();
    this.quality = p.quality;
    this.q = QUALITY[p.quality];
    this.grassOn = p.grass;
    this.galleryMode = !!p.gallery;
    vegUniforms.uLod.value.set(this.q.lodScale, THIN_START, THIN_END, this.q.thin);
    vegUniforms.uGrass.value.set(this.q.grassR, this.q.grassR * 0.28, this.q.grassKeep, 0);
    this.api = { solidsNear: (x, z, r, out) => this.solidsNear(x, z, r, out), counts: () => this.counts() };
    game.api.vegetation = this.api;
    this.rebase();
    if (p.gallery) {
      this.group.add(buildGallery(game, p.gallery, this.material));
      return;
    }
    void this.init();
  }

  private async init(): Promise<void> {
    try {
      let raw: unknown = null;
      const key = Object.keys(bundled)[0];
      if (key && this.game.worldSource === 'data/world/world.json') raw = JSON.parse(await bundled[key]());
      this.plan = buildVegPlan(this.game.worldDef, raw);
      this.pool = new VegPool(this.game.worldDef, this.plan, this.q.workers);
      await this.pool.ready;
    } catch (e) {
      console.error('[vegetation] failed to start; no vegetation', e);
      this.failed = true;
    }
  }

  /** Floating origin moved: instances are in absolute world metres, so only the group moves. */
  rebase(): void {
    this.group.position.set(-this.game.origin.x, 0, -this.game.origin.z);
  }

  // ------------------------------------------------------------------------------- per frame

  update(camX: number, camZ: number): void {
    const t = (performance.now() - this.t0) / 1000;
    this.updateUniforms(t, camX, camZ);
    if (!this.pool || this.failed) return;
    if (Math.hypot(camX - this.lastTileX, camZ - this.lastTileZ) > 24) {
      this.lastTileX = camX; this.lastTileZ = camZ;
      this.updateTiles(camX, camZ);
    }
    if (this.tilesChanged || Math.hypot(camX - this.lastPlanX, camZ - this.lastPlanZ) > 6) {
      this.tilesChanged = false;
      this.lastPlanX = camX; this.lastPlanZ = camZ;
      this.planBatches(camX, camZ);
    }
    const t1 = performance.now();
    for (const b of this.dirty) {
      this.fill(b);
      this.dirty.delete(b);
      if (performance.now() - t1 > this.q.budgetMs) break;
    }
    const spent = performance.now() - t1;
    if (spent > 0.01) this.lastRebuildMs = spent;
    this.maxFrameRebuildMs = Math.max(this.maxFrameRebuildMs, spent);
    this.updateColliders();
  }

  private updateUniforms(t: number, camX: number, camZ: number): void {
    const u = vegUniforms;
    u.uVegTime.value = t;
    const rig = this.game.cameraRig;
    u.uCam.value.set(camX, rig.pos.y, camZ);
    const p = this.game.player?.transform.pos;
    if (p && rig.mode !== 'fly') u.uPlayer.value.set(p.x, p.y, p.z, 1.1);
    else u.uPlayer.value.set(0, -1e5, 0, 1.1);
    // wind: shared direction from the atmosphere; calm at dawn, livelier in the afternoon, gusty in storms
    const wx = atmosphere.windX, wz = atmosphere.windZ;
    const speed = Math.hypot(wx, wz) || 1;
    const h = this.game.clock.hours;
    const daily = 0.35 + 0.65 * smoothstep(6.5, 13, h) * (1 - 0.45 * smoothstep(17, 23, h)) + (h < 5 ? 0.15 : 0);
    const w = atmosphere.weather;
    const storm = /storm|blizzard|tornado|dust/.test(w) ? 1 : /rain|overcast|snow/.test(w) ? 0.45 : 0;
    const strength = Math.min(2, (speed / 6) * daily * (1 + storm * 1.3));
    const tgt = u.uWind.value;
    tgt.x = wx / speed; tgt.y = wz / speed;
    tgt.z += (strength - tgt.z) * 0.02;
    tgt.w = 0.45 + 0.55 * storm + 0.2 * daily;
  }

  private layerRadius(L: LayerDef): number { return L.radius * this.q.layerScale; }

  private updateTiles(camX: number, camZ: number): void {
    const want = new Set<string>();
    const req: { layer: VegLayer | 'grass'; x0: number; z0: number; size: number; d: number; key: string }[] = [];
    const visit = (layer: VegLayer | 'grass', S: number, R: number) => {
      for (let tz = Math.floor((camZ - R) / S); tz <= Math.floor((camZ + R) / S); tz++) for (let tx = Math.floor((camX - R) / S); tx <= Math.floor((camX + R) / S); tx++) {
        const x0 = tx * S, z0 = tz * S;
        const dx = Math.max(x0 - camX, 0, camX - (x0 + S)), dz = Math.max(z0 - camZ, 0, camZ - (z0 + S));
        const d = Math.hypot(dx, dz);
        if (d > R) continue;
        const key = `${layer}_${tx}_${tz}`;
        want.add(key);
        if (!this.tiles.has(key)) req.push({ layer, x0, z0, size: S, d, key });
      }
    };
    for (const L of VEG_LAYERS) visit(L.name, L.tileSize, this.layerRadius(L));
    if (this.grassOn) visit('grass', GRASS_TILE, this.q.grassR + 8);
    // keep tiles a little beyond the radius (hysteresis) to avoid churn
    for (const [key, tile] of this.tiles) {
      if (want.has(key)) continue;
      const L = VEG_LAYERS.find((l) => l.name === tile.layer);
      const R = (L ? this.layerRadius(L) : this.q.grassR + 8) + tile.size;
      const dx = Math.max(tile.x0 - camX, 0, camX - (tile.x0 + tile.size)), dz = Math.max(tile.z0 - camZ, 0, camZ - (tile.z0 + tile.size));
      if (Math.hypot(dx, dz) > R) { this.tiles.delete(key); this.tilesChanged = true; this.colDirty = true; }
    }
    this.tileList = [...this.tiles.values()];
    // nearest first; grass and small tiles first at equal distance
    req.sort((a, b) => a.d - b.d);
    for (const r of req) {
      const tile: Tile = { key: r.key, layer: r.layer, x0: r.x0, z0: r.z0, size: r.size, data: null, grass: null, groups: new Map(), index: this.tileSeq++ };
      this.tiles.set(r.key, tile);
      this.tileList.push(tile);
      this.requested++;
      const job = r.layer === 'grass'
        ? this.pool!.run<Extract<VegResponse, { type: 'grass' }>>({ type: 'grass', x0: r.x0, z0: r.z0, density: this.q.grassDensity })
        : this.pool!.run<Extract<VegResponse, { type: 'tile' }>>({ type: 'tile', layer: r.layer, x0: r.x0, z0: r.z0 });
      job.then((res) => {
        this.requested--;
        this.tileBuildMs.total += res.ms; this.tileBuildMs.n++;
        if (this.tiles.get(r.key) !== tile) return;
        if (res.type === 'grass') tile.grass = res.data; else tile.data = res.data;
        const g = res.data.groups;
        for (let i = 0; i < g.length; i += 3) tile.groups.set(g[i], [g[i + 1], g[i + 2]]);
        this.tilesChanged = true;
        if (res.type === 'tile' && res.data.solids.length) this.colDirty = true;
      }).catch((e) => { this.requested--; console.error('[vegetation]', e); });
    }
  }

  get pendingTiles(): number {
    if (this.galleryMode) return 0;
    if (!this.pool && !this.failed) return 1;
    let n = 0;
    for (const t of this.tiles.values()) if (!t.data && !t.grass) n++;
    return n + this.dirty.size + (this.tilesChanged ? 1 : 0);
  }

  // ------------------------------------------------------------------------------- batching

  private getBatch(species: number, lod: Lod, grassKind = -1): Batch | null {
    const key = grassKind >= 0 ? `grass_${grassKind}` : `${species}_${lod}`;
    let b = this.batches.get(key);
    if (b) return b;
    let geo: LodGeometry | null = null;
    let geometry: THREE.BufferGeometry;
    let tip: THREE.InstancedBufferAttribute | null = null;
    if (grassKind >= 0) {
      const base = getGrassGeometries()[grassKind];
      geometry = new THREE.BufferGeometry();
      for (const [name, attr] of Object.entries(base.attributes)) geometry.setAttribute(name, attr);
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    } else {
      geo = getLodGeometry(species, lod);
      if (!geo) return null;
      geometry = geo.geometry;
    }
    const capacity = 64;
    const mesh = this.makeMesh(geometry, grassKind >= 0, capacity);
    if (grassKind >= 0) {
      tip = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      tip.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aTip', tip);
    }
    const sp = SPECIES[species];
    mesh.name = grassKind >= 0 ? `veg_grass_${grassKind}` : `veg_${sp.id}_${lod}`;
    if (grassKind < 0 && lod === 0 && sp.shadow && this.q.shadows) { mesh.castShadow = true; mesh.customDepthMaterial = this.depthMaterial; }
    const trisAll = geometry.getAttribute('position').count / 3;
    b = {
      key, species, lod, grassKind, mesh, capacity, geo, tip, spans: [], sig: '', count: 0,
      trisAvg: geo ? geo.trisPerVariant.reduce((a, c) => a + c, 0) / geo.trisPerVariant.length : grassTris(grassKind),
      trisAll,
    };
    this.batches.set(key, b);
    this.group.add(mesh);
    return b;
  }

  private makeMesh(geometry: THREE.BufferGeometry, grass: boolean, capacity: number): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geometry, grass ? this.grassMaterial : this.material, capacity);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    return mesh;
  }

  private ensureCapacity(b: Batch, n: number): void {
    if (n <= b.capacity) return;
    let cap = b.capacity;
    while (cap < n) cap *= 2;
    const old = b.mesh;
    const geometry = old.geometry;
    const mesh = this.makeMesh(geometry, b.grassKind >= 0, cap);
    mesh.name = old.name; mesh.castShadow = old.castShadow; mesh.customDepthMaterial = old.customDepthMaterial;
    if (b.grassKind >= 0) {
      const tip = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
      tip.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aTip', tip);
      b.tip = tip;
    }
    this.group.remove(old);
    old.dispose();
    this.group.add(mesh);
    b.mesh = mesh; b.capacity = cap;
  }

  /** Decide, per batch, which tile blocks (and how many of each, for far thinning) it draws. */
  private planBatches(camX: number, camZ: number): void {
    const s = this.q.lodScale;
    const spans = new Map<Batch, number[]>();
    const keepAt = (d: number) => 1 - this.q.thin * smoothstep(THIN_START, THIN_END, d);
    const R = this.q.grassR, R1 = R * 0.28;
    for (const tile of this.tileList) {
      if (!tile.data && !tile.grass) continue;
      const dx0 = Math.max(tile.x0 - camX, 0, camX - (tile.x0 + tile.size)), dz0 = Math.max(tile.z0 - camZ, 0, camZ - (tile.z0 + tile.size));
      const dmin = Math.hypot(dx0, dz0);
      const dx1 = Math.max(Math.abs(tile.x0 - camX), Math.abs(tile.x0 + tile.size - camX)), dz1 = Math.max(Math.abs(tile.z0 - camZ), Math.abs(tile.z0 + tile.size - camZ));
      const dmax = Math.hypot(dx1, dz1);
      if (tile.grass) {
        if (dmin > R) continue;
        const keep = 1 - (1 - this.q.grassKeep) * smoothstep(R1, R, dmin);
        for (const [kind, [start, count]] of tile.groups) {
          const b = this.getBatch(0, 0, kind)!;
          const n = Math.min(count, Math.ceil(count * keep + 2));
          let a = spans.get(b); if (!a) spans.set(b, (a = []));
          a.push(tile.index, start, n);
        }
        continue;
      }
      const smin = dmin / s, smax = dmax / s;
      const keep = keepAt(smin);
      for (const [sp, [start, count]] of tile.groups) {
        const bands = lodBands(sp);
        for (let l = 0; l < 3; l++) {
          const bd = bands[l];
          if (!bd || smax < bd[0] || smin > bd[3]) continue;
          const b = this.getBatch(sp, l as Lod);
          if (!b) continue;
          const n = Math.min(count, Math.ceil(count * keep + 1));
          let a = spans.get(b); if (!a) spans.set(b, (a = []));
          a.push(tile.index, start, n);
        }
      }
    }
    for (const b of this.batches.values()) {
      const a = spans.get(b) ?? [];
      const sig = a.join(',');
      if (sig !== b.sig) { b.sig = sig; b.spans = a; this.dirty.add(b); }
    }
  }

  /** Copy the planned tile blocks into the batch's instance buffers. */
  private fill(b: Batch): void {
    const byIndex = new Map<number, Tile>();
    for (const t of this.tileList) byIndex.set(t.index, t);
    let total = 0;
    for (let i = 0; i < b.spans.length; i += 3) total += b.spans[i + 2];
    this.ensureCapacity(b, total);
    const M = b.mesh.instanceMatrix.array as Float32Array;
    const C = b.mesh.instanceColor!.array as Float32Array;
    const T = b.tip ? (b.tip.array as Float32Array) : null;
    let n = 0;
    for (let i = 0; i < b.spans.length; i += 3) {
      const t = byIndex.get(b.spans[i]);
      const src = t?.data ?? t?.grass;
      if (!t || !src) continue;
      const start = b.spans[i + 1], cnt = b.spans[i + 2];
      M.set(src.mats.subarray(start * 16, (start + cnt) * 16), n * 16);
      C.set(src.cols.subarray(start * 3, (start + cnt) * 3), n * 3);
      if (T && t.grass) T.set(t.grass.tips.subarray(start * 3, (start + cnt) * 3), n * 3);
      n += cnt;
    }
    b.count = n;
    b.mesh.count = n;
    b.mesh.visible = n > 0;
    const im = b.mesh.instanceMatrix;
    im.clearUpdateRanges(); im.addUpdateRange(0, n * 16); im.needsUpdate = true;
    const ic = b.mesh.instanceColor!;
    ic.clearUpdateRanges(); ic.addUpdateRange(0, n * 3); ic.needsUpdate = true;
    if (b.tip) { b.tip.clearUpdateRanges(); b.tip.addUpdateRange(0, n * 3); b.tip.needsUpdate = true; }
    let vis = 0, tris = 0, sub = 0;
    for (const x of this.batches.values()) { vis += x.count; tris += x.count * x.trisAvg; sub += x.count * x.trisAll; }
    this.visibleInstances = vis; this.visibleTriangles = Math.round(tris); this.submittedTriangles = Math.round(sub);
  }

  get drawCalls(): number {
    let n = 0;
    for (const b of this.batches.values()) if (b.count > 0) n += b.mesh.castShadow ? 2 : 1;
    return n;
  }

  counts(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const b of this.batches.values()) if (b.count) out[b.mesh.name.replace('veg_', '')] = b.count;
    return out;
  }

  // ------------------------------------------------------------------------------- solids

  private solidFrom(a: Float32Array, i: number): VegSolid {
    const kind = SOLID_KINDS[a[i + 7]];
    const w = a[i + 3], d = a[i + 4], h = a[i + 5];
    let tag: string;
    if (kind === 'trunk') tag = Math.min(w, d) >= 0.85 ? 'cover_high' : 'tree';
    else if (kind === 'rock') tag = h >= 1.35 ? 'cover_high' : h >= 0.6 ? 'cover_low' : 'rock';
    else tag = h >= 0.55 ? 'cover_low' : 'prop';
    return { x: a[i], y: a[i + 1], z: a[i + 2], w, d, h, rotY: a[i + 6], kind, species: SPECIES[a[i + 8]].id, tag, material: kind === 'rock' ? 'stone' : 'wood' };
  }

  /** Solid vegetation within `radius` of (x,z). Loaded tiles are used; missing ones are generated on the main thread. */
  solidsNear(x: number, z: number, radius: number, out: VegSolid[] = []): VegSolid[] {
    for (const L of VEG_LAYERS) {
      const S = L.tileSize;
      for (let tz = Math.floor((z - radius) / S); tz <= Math.floor((z + radius) / S); tz++) for (let tx = Math.floor((x - radius) / S); tx <= Math.floor((x + radius) / S); tx++) {
        const key = `${L.name}_${tx}_${tz}`;
        let data = this.tiles.get(key)?.data ?? this.queryCache.get(key) ?? null;
        if (!data) {
          if (!this.plan) continue;
          this.mainCtx ??= new VegContext(this.game.terrain, this.plan);
          data = generateVegTile(this.mainCtx, L.name, tx * S, tz * S);
          this.queryCache.set(key, data);
          if (this.queryCache.size > 48) this.queryCache.delete(this.queryCache.keys().next().value!);
        }
        const a = data.solids;
        for (let i = 0; i < a.length; i += SOLID_STRIDE) {
          const dx = a[i] - x, dz = a[i + 2] - z;
          if (dx * dx + dz * dz <= radius * radius) out.push(this.solidFrom(a, i));
        }
      }
    }
    return out;
  }

  /** Static colliders for solid vegetation within ~70 m of the player, created and removed as they move. */
  private updateColliders(): void {
    const p = this.game.player?.transform.pos;
    if (!p || this.game.cameraRig.mode === 'fly') return;
    if (!this.colDirty && Math.hypot(p.x - this.lastColX, p.z - this.lastColZ) < 6) return;
    this.colDirty = false;
    this.lastColX = p.x; this.lastColZ = p.z;
    const R = 70, keep = new Set<string>();
    const physics = this.game.physics;
    for (const tile of this.tileList) {
      if (!tile.data || !tile.data.solids.length) continue;
      const dx = Math.max(tile.x0 - p.x, 0, p.x - (tile.x0 + tile.size)), dz = Math.max(tile.z0 - p.z, 0, p.z - (tile.z0 + tile.size));
      if (dx * dx + dz * dz > R * R) continue;
      const a = tile.data.solids;
      for (let i = 0, k = 0; i < a.length; i += SOLID_STRIDE, k++) {
        const ex = a[i] - p.x, ez = a[i + 2] - p.z;
        if (ex * ex + ez * ez > R * R) continue;
        const key = `${tile.key}:${k}`;
        keep.add(key);
        if (this.colliders.has(key)) continue;
        const s = this.solidFrom(a, i);
        const c = physics.addStaticBox({ x: s.x, y: s.y + s.h / 2, z: s.z }, { x: s.w, y: s.h, z: s.d }, s.rotY, {
          tag: s.tag, material: s.material, data: { vegetation: true, species: s.species, kind: s.kind },
        });
        this.colliders.set(key, c);
      }
    }
    for (const [key, c] of this.colliders) {
      if (keep.has(key)) continue;
      physics.removeCollider(c as Parameters<typeof physics.removeCollider>[0]);
      this.colliders.delete(key);
    }
  }

  get colliderCount(): number { return this.colliders.size; }
}

function smoothstep(e0: number, e1: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export { srgbToLinear };
