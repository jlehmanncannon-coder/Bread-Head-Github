/**
 * Streaming dressing around the camera.
 *
 *   near (tile within NEAR_R): one merged mesh per 250 m tile, full detail, with colliders near the player
 *   mid  (within MID_R):       per-tile simplified geometry merged into 1 km cluster meshes
 *   far  (everything else):    one silhouette mesh for the whole world, built once
 *
 * Mid and far vertices carry their tile index; a 56 x 48 state texture tells the vertex shader which
 * level each tile currently shows, so exactly one level draws per tile with no overlap and no gap.
 * Work is done in resumable jobs under a per-frame time budget.
 */
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import type { Game } from '../../../game/game';
import type { WorldPlan, TileBucket } from '../plan/plan';
import { TILE, TILES_X, TILES_Z, type Lod } from '../plan/types';
import type { KitLib } from '../build/kitlib';
import type { ColliderSpec } from '../build/ctx';
import { CLUSTER, tileJob, type TileResult } from '../build/tile';
import { makeLodMaterial } from './material';

export const NEAR_R = 330;
export const MID_R = 1750;
const NEAR_DROP = NEAR_R + 150;
const MID_DROP = MID_R + 350;
const COLLIDER_R = 110;

interface NearTile { mesh: THREE.Mesh; colliders: ColliderSpec[]; active: Map<ColliderSpec, RAPIER.Collider>; tris: number }
interface Cluster { mesh: THREE.Mesh | null; tiles: Set<number>; dirty: boolean; tris: number }
type Arrays = NonNullable<TileResult['arrays']>;

export interface StreamStats {
  nearTiles: number; midTiles: number; clusters: number; farTriangles: number;
  nearTriangles: number; midTriangles: number; activeColliders: number;
  jobsPending: number; lastJobMs: number; buildMsTotal: number; builds: number; errors: string[];
}

export class DressingStreamer {
  readonly group = new THREE.Group();
  private near = new Map<number, NearTile>();
  private mid = new Map<number, Arrays>();
  private clusters = new Map<number, Cluster>();
  private far: THREE.Mesh | null = null;
  private farTris = 0;
  private farJob: Generator<void, TileResult> | null = null;
  private farParts: Arrays[] = [];
  private farQueue: TileBucket[];
  private stateData = new Uint8Array(TILES_X * TILES_Z);
  private stateTex: THREE.DataTexture;
  private midMat: THREE.Material;
  private farMat: THREE.Material;
  private job: { key: string; tile: number; lod: Lod; gen: Generator<void, TileResult> } | null = null;
  private wantNear: number[] = [];
  private wantMid: number[] = [];
  private lastPlan = { x: Infinity, z: Infinity };
  private lastCol = { x: Infinity, z: Infinity, t: 0 };
  private nearMaterial: () => THREE.Material;
  readonly stats: StreamStats = { nearTiles: 0, midTiles: 0, clusters: 0, farTriangles: 0, nearTriangles: 0, midTriangles: 0, activeColliders: 0, jobsPending: 0, lastJobMs: 0, buildMsTotal: 0, builds: 0, errors: [] };
  /** Milliseconds of building allowed per frame (raised while nothing is shown yet). */
  budgetMs = 5;
  enabled = true;

  constructor(private readonly game: Game, private readonly plan: WorldPlan, private readonly kit: KitLib, nearMaterial: () => THREE.Material) {
    this.group.name = 'dressing';
    this.nearMaterial = nearMaterial;
    this.stateTex = new THREE.DataTexture(this.stateData, TILES_X, TILES_Z, THREE.RedFormat, THREE.UnsignedByteType);
    this.stateTex.magFilter = this.stateTex.minFilter = THREE.NearestFilter;
    this.stateTex.generateMipmaps = false;
    this.stateTex.needsUpdate = true;
    this.midMat = makeLodMaterial(this.stateTex, 1, false);
    this.farMat = makeLodMaterial(this.stateTex, 0, true);
    this.farQueue = plan.tiles.filter((b): b is TileBucket => !!b);
    game.worldRoot.add(this.group);
  }

  /** Everything wanted around the camera is built (and the far mesh exists). */
  get settled(): boolean {
    return !!this.far && !this.job && this.wantNear.every((i) => this.near.has(i)) && this.wantMid.every((i) => this.mid.has(i) || this.near.has(i))
      && [...this.clusters.values()].every((c) => !c.dirty);
  }

  update(camX: number, camZ: number, playerX: number, playerZ: number, now: number): void {
    if (!this.enabled) { this.group.visible = false; return; }
    this.group.visible = true;
    if (Math.hypot(camX - this.lastPlan.x, camZ - this.lastPlan.z) > 20) this.replan(camX, camZ);
    this.work(camX, camZ);
    this.refreshState();
    this.rebuildClusters(2);
    if (Math.hypot(playerX - this.lastCol.x, playerZ - this.lastCol.z) > 8 || now - this.lastCol.t > 1000) this.updateColliders(playerX, playerZ, now);
  }

  private tileDist(i: number, x: number, z: number): number {
    const tx = i % TILES_X, tz = Math.floor(i / TILES_X);
    const x0 = tx * TILE, z0 = tz * TILE;
    const dx = Math.max(x0 - x, 0, x - (x0 + TILE)), dz = Math.max(z0 - z, 0, z - (z0 + TILE));
    return Math.hypot(dx, dz);
  }

  private replan(x: number, z: number): void {
    this.lastPlan = { x, z };
    const near: { i: number; d: number }[] = [], mid: { i: number; d: number }[] = [];
    const r = Math.ceil(MID_DROP / TILE) + 1;
    const cx = Math.floor(x / TILE), cz = Math.floor(z / TILE);
    for (let tz = Math.max(0, cz - r); tz <= Math.min(TILES_Z - 1, cz + r); tz++) {
      for (let tx = Math.max(0, cx - r); tx <= Math.min(TILES_X - 1, cx + r); tx++) {
        const i = tz * TILES_X + tx;
        if (!this.plan.tiles[i]) continue;
        const d = this.tileDist(i, x, z);
        if (d < NEAR_R) near.push({ i, d });
        if (d < MID_R) mid.push({ i, d });
      }
    }
    near.sort((a, b) => a.d - b.d);
    mid.sort((a, b) => a.d - b.d);
    this.wantNear = near.map((n) => n.i);
    this.wantMid = mid.map((n) => n.i);
    // drop what is far behind
    for (const [i, t] of this.near) {
      if (this.tileDist(i, x, z) > NEAR_DROP) { this.dropNear(i, t); }
    }
    for (const i of [...this.mid.keys()]) {
      if (this.tileDist(i, x, z) > MID_DROP) { this.mid.delete(i); this.markCluster(i); }
    }
    if (this.job && ((this.job.lod === 0 && !this.wantNear.includes(this.job.tile)) || (this.job.lod === 1 && !this.wantMid.includes(this.job.tile)))) this.job = null;
  }

  private dropNear(i: number, t: NearTile): void {
    this.group.remove(t.mesh);
    t.mesh.geometry.dispose();
    for (const c of t.active.values()) this.game.physics.removeCollider(c);
    t.active.clear();
    this.near.delete(i);
  }

  private markCluster(i: number): void {
    const tx = i % TILES_X, tz = Math.floor(i / TILES_X);
    const ci = Math.floor(tz / CLUSTER) * 100 + Math.floor(tx / CLUSTER);
    let c = this.clusters.get(ci);
    if (!c) this.clusters.set(ci, (c = { mesh: null, tiles: new Set(), dirty: true, tris: 0 }));
    if (this.mid.has(i)) c.tiles.add(i); else c.tiles.delete(i);
    c.dirty = true;
  }

  /** Run jobs until the frame budget is spent. */
  private work(x: number, z: number): void {
    const t0 = performance.now();
    while (performance.now() - t0 < this.budgetMs) {
      if (!this.job) {
        const next = this.nextJob();
        if (!next) {
          if (!this.far) { if (!this.stepFar(t0)) continue; }
          break;
        }
        this.job = next;
      }
      const r = this.job.gen.next();
      if (!r.done) continue;
      this.finish(this.job.tile, this.job.lod, r.value);
      this.job = null;
    }
    this.stats.jobsPending = this.wantNear.filter((i) => !this.near.has(i)).length + this.wantMid.filter((i) => !this.mid.has(i)).length;
    void x; void z;
  }

  private nextJob(): { key: string; tile: number; lod: Lod; gen: Generator<void, TileResult> } | null {
    for (const i of this.wantNear) {
      if (this.near.has(i)) continue;
      return { key: `n${i}`, tile: i, lod: 0, gen: tileJob(this.plan, this.kit, this.plan.tiles[i]!, 0) };
    }
    // the far world mesh before the mid ring: it is what fills the horizon
    if (!this.far) return null;
    for (const i of this.wantMid) {
      if (this.mid.has(i)) continue;
      const tx = i % TILES_X, tz = Math.floor(i / TILES_X);
      const origin = { x: Math.floor(tx / CLUSTER) * CLUSTER * TILE, z: Math.floor(tz / CLUSTER) * CLUSTER * TILE };
      return { key: `m${i}`, tile: i, lod: 1, gen: tileJob(this.plan, this.kit, this.plan.tiles[i]!, 1, origin) };
    }
    return null;
  }

  /** Advance the far-mesh build; true when it finished this call. */
  private stepFar(t0: number): boolean {
    while (performance.now() - t0 < this.budgetMs) {
      if (!this.farJob) {
        const b = this.farQueue.shift();
        if (!b) {
          this.buildFarMesh();
          return true;
        }
        this.farJob = tileJob(this.plan, this.kit, b, 2, { x: 0, z: 0 });
      }
      const r = this.farJob.next();
      if (r.done) {
        if (r.value.arrays && r.value.arrays.pos.length) this.farParts.push(r.value.arrays);
        this.stats.errors.push(...r.value.errors.slice(0, 3));
        this.farJob = null;
      }
    }
    return false;
  }

  private buildFarMesh(): void {
    const geo = concat(this.farParts);
    this.farParts = [];
    if (!geo) { this.far = new THREE.Mesh(); return; }
    this.far = new THREE.Mesh(geo, this.farMat);
    this.far.name = 'dressing_far';
    this.far.frustumCulled = false;
    this.farTris = geo.getAttribute('position').count / 3;
    this.group.add(this.far);
    this.stats.farTriangles = this.farTris;
  }

  private finish(i: number, lod: Lod, r: TileResult): void {
    this.stats.builds++;
    this.stats.buildMsTotal += r.ms;
    this.stats.lastJobMs = r.ms;
    if (r.errors.length && this.stats.errors.length < 40) this.stats.errors.push(...r.errors.slice(0, 5));
    if (lod === 0) {
      const b = this.plan.tiles[i]!;
      const mesh = new THREE.Mesh(r.geometry ?? new THREE.BufferGeometry(), this.nearMaterial());
      mesh.name = `dressing_near_${i}`;
      mesh.position.set(b.tx * TILE, 0, b.tz * TILE);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.visible = false;
      this.group.add(mesh);
      this.near.set(i, { mesh, colliders: r.colliders, active: new Map(), tris: r.triangles });
      this.lastCol.t = 0; // refresh colliders soon
    } else if (lod === 1) {
      this.mid.set(i, r.arrays!);
      this.markCluster(i);
    }
  }

  private refreshState(): void {
    let changed = false;
    const wantN = new Set(this.wantNear), wantM = new Set(this.wantMid);
    let nearTris = 0, nearTiles = 0;
    for (let i = 0; i < this.stateData.length; i++) {
      let st = 0;
      const n = this.near.get(i);
      if (n && wantN.has(i)) st = 2;
      else if (this.mid.has(i) && (wantM.has(i) || wantN.has(i)) && this.clusterReady(i)) st = 1;
      else if (n && wantM.has(i)) st = 2; // near built, mid not yet: keep showing near
      if (n) {
        n.mesh.visible = st === 2;
        if (st === 2) { nearTris += n.tris; nearTiles++; }
      }
      if (this.stateData[i] !== st) { this.stateData[i] = st; changed = true; }
    }
    if (changed) this.stateTex.needsUpdate = true;
    this.stats.nearTiles = nearTiles;
    this.stats.nearTriangles = nearTris;
    this.stats.midTiles = this.mid.size;
  }

  private clusterReady(i: number): boolean {
    const tx = i % TILES_X, tz = Math.floor(i / TILES_X);
    const c = this.clusters.get(Math.floor(tz / CLUSTER) * 100 + Math.floor(tx / CLUSTER));
    return !!c && !!c.mesh && !c.dirty;
  }

  private rebuildClusters(max: number): void {
    let n = 0, tris = 0, live = 0;
    for (const [ci, c] of this.clusters) {
      if (c.dirty && n < max) {
        n++;
        c.dirty = false;
        if (c.mesh) { this.group.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; }
        const parts = [...c.tiles].map((i) => this.mid.get(i)).filter((a): a is Arrays => !!a && a.pos.length > 0);
        const geo = concat(parts);
        if (geo) {
          c.mesh = new THREE.Mesh(geo, this.midMat);
          c.mesh.name = `dressing_mid_${ci}`;
          c.mesh.position.set((ci % 100) * CLUSTER * TILE, 0, Math.floor(ci / 100) * CLUSTER * TILE);
          this.group.add(c.mesh);
          c.tris = geo.getAttribute('position').count / 3;
        } else c.tris = 0;
        if (!c.tiles.size) this.clusters.delete(ci);
      }
      if (c.mesh) { tris += c.tris; live++; }
    }
    this.stats.clusters = live;
    this.stats.midTriangles = tris;
  }

  private updateColliders(px: number, pz: number, now: number): void {
    this.lastCol = { x: px, z: pz, t: now };
    let active = 0;
    const r2 = COLLIDER_R * COLLIDER_R;
    for (const t of this.near.values()) {
      for (const c of t.colliders) {
        const d2 = (c.x - px) ** 2 + (c.z - pz) ** 2;
        const has = t.active.get(c);
        if (d2 < r2) {
          if (!has) t.active.set(c, this.game.physics.addStaticBox({ x: c.x, y: c.y, z: c.z }, { x: c.sx, y: c.sy, z: c.sz }, c.yaw, { tag: c.tag, material: c.material, data: { dressing: true } }));
        } else if (has && d2 > r2 * 1.3) {
          this.game.physics.removeCollider(has);
          t.active.delete(c);
        }
      }
      active += t.active.size;
    }
    this.stats.activeColliders = active;
  }

  /** Replace the near material on every near mesh (when the kit material changes). */
  setNearMaterial(m: THREE.Material): void {
    for (const t of this.near.values()) t.mesh.material = m;
  }

  /** Draw calls this feature adds right now (visible meshes). */
  get drawCalls(): number {
    let n = 0;
    for (const t of this.near.values()) if (t.mesh.visible && t.mesh.geometry.getAttribute('position')) n++;
    for (const c of this.clusters.values()) if (c.mesh) n++;
    if (this.far && this.far.geometry.getAttribute('position')) n++;
    return n;
  }

  dispose(): void {
    for (const [i, t] of this.near) this.dropNear(i, t);
    for (const c of this.clusters.values()) if (c.mesh) c.mesh.geometry.dispose();
    this.clusters.clear();
    if (this.far) this.far.geometry.dispose();
    this.game.worldRoot.remove(this.group);
  }
}

/** Concatenate arrays (pos, nor, col, tag) into one geometry. */
function concat(parts: Arrays[]): THREE.BufferGeometry | null {
  let n = 0;
  for (const p of parts) n += p.pos.length;
  if (!n) return null;
  const pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n), tag = new Float32Array(n / 3);
  let o = 0, ot = 0;
  for (const p of parts) {
    pos.set(p.pos, o); nor.set(p.nor, o); col.set(p.col, o);
    if (p.tag) tag.set(p.tag, ot);
    o += p.pos.length; ot += p.pos.length / 3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('dtag', new THREE.BufferAttribute(tag, 1));
  g.computeBoundingSphere();
  return g;
}
