/**
 * Streams terrain chunks around the camera: quadtree LOD selection (sim/lod.ts), meshing in
 * workers, and hole-free swaps (an old chunk stays until every new chunk covering it is ready).
 */
import * as THREE from 'three';
import { DEFAULT_LOD, selectChunks, type ChunkSpec, type LodParams } from '../sim/lod';
import type { FloatingOrigin } from '../sim/origin';
import type { WorkerPool } from './workerPool';
import type { WorkerResponse } from './terrainWorker';
import { terrainSettings, type TerrainLookSettings } from './terrain/settings';
import { TerrainMaterialFx } from './terrain/terrainMaterial';

interface LiveChunk { spec: ChunkSpec; mesh: THREE.Mesh; bytes: number; triangles: number }

export interface TerrainStats {
  loaded: number;
  wanted: number;
  pending: number;
  inflight: number;
  bytes: number;
  triangles: number;
  builds: number;
  /** Average worker build time per LOD level (ms). */
  buildMsByLod: Record<number, { avg: number; n: number }>;
  bytesPerChunk: number;
  /** Detailed terrain material: on/off, quality, texture lookups per fragment. */
  fx: { on: boolean; quality: string; lookups: number };
}

export class TerrainStreamer {
  readonly group = new THREE.Group();
  readonly material: THREE.MeshLambertMaterial;
  /** The detailed terrain material and its uniforms (weather wetness, snow line...); null with terrainfx=0. */
  readonly fx: TerrainMaterialFx | null;
  readonly look: TerrainLookSettings;
  private live = new Map<string, LiveChunk>();
  private wanted = new Map<string, ChunkSpec>();
  private requested = new Set<string>();
  private lastSelectX = Infinity;
  private lastSelectZ = Infinity;
  private lastAgl = Infinity;
  private buildStats = new Map<number, { total: number; n: number }>();
  private builds = 0;
  private disposed = false;

  constructor(private pool: WorkerPool, private origin: FloatingOrigin, readonly res = 64, readonly lod: LodParams = DEFAULT_LOD) {
    this.group.name = 'terrain';
    this.look = terrainSettings();
    this.fx = this.look.fx ? new TerrainMaterialFx(this.look.quality, { rock: [], ground: [], strata: [], snowLine: [] }, 0) : null;
    if (this.fx) {
      const fx = this.fx;
      this.material = fx.material;
      this.pool.run<Extract<WorkerResponse, { type: 'surfaceTable' }>>({ type: 'surfaceTable' })
        .then((r) => fx.setRegionTable(r.table, r.table.seaLevel))
        .catch((e) => console.error(e));
      return;
    }
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    // Skirts (seam fillers) are vertical; flat shading would draw them as dark lines. Light them
    // as if they faced up so a seam takes the colour and brightness of the ground around it.
    this.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float skirt;\nvarying float vSkirt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkirt = skirt;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vSkirt;')
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, step(0.0001, vSkirt)));');
    };
  }

  /** Call every frame with the camera's world position and height above ground. */
  update(camX: number, camZ: number, agl: number): void {
    if (this.fx) {
      this.fx.uniforms.uOrigin.value.set(this.origin.x, this.origin.z);
      this.fx.uniforms.uTerrainTime.value = performance.now() / 1000;
    }
    if (Math.hypot(camX - this.lastSelectX, camZ - this.lastSelectZ) > 8 || Math.abs(agl - this.lastAgl) > Math.max(10, this.lastAgl * 0.25)) {
      this.lastSelectX = camX; this.lastSelectZ = camZ; this.lastAgl = agl;
      this.wanted.clear();
      for (const c of selectChunks(camX, camZ, agl, this.lod)) this.wanted.set(c.key, c);
    }
    // request missing chunks, finest LOD / nearest first
    const maxInflight = this.pool.size * 3;
    if (this.pool.inflight < maxInflight) {
      const missing: { c: ChunkSpec; d: number }[] = [];
      for (const c of this.wanted.values()) {
        if (this.live.has(c.key) || this.requested.has(c.key)) continue;
        const dx = Math.max(c.x0 - camX, 0, camX - (c.x0 + c.size)), dz = Math.max(c.z0 - camZ, 0, camZ - (c.z0 + c.size));
        missing.push({ c, d: Math.hypot(dx, dz) / c.size + c.lod * 0.01 });
      }
      missing.sort((a, b) => a.d - b.d);
      for (const { c } of missing) {
        if (this.pool.inflight >= maxInflight) break;
        this.request(c);
      }
    }
    this.retireCovered();
  }

  private request(c: ChunkSpec): void {
    this.requested.add(c.key);
    this.pool.run<Extract<WorkerResponse, { type: 'chunk' }>>({ type: 'chunk', x0: c.x0, z0: c.z0, size: c.size, res: this.res, fx: !!this.fx })
      .then((r) => {
        this.requested.delete(c.key);
        if (this.disposed) return;
        this.builds++;
        const s = this.buildStats.get(c.lod) ?? { total: 0, n: 0 };
        s.total += r.ms; s.n++;
        this.buildStats.set(c.lod, s);
        if (!this.wanted.has(c.key) || this.live.has(c.key)) return; // no longer needed
        this.addChunk(c, r);
      })
      .catch((e) => { this.requested.delete(c.key); console.error(e); });
  }

  private addChunk(c: ChunkSpec, r: Extract<WorkerResponse, { type: 'chunk' }>): void {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(r.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(r.colors, 3, true));
    geo.setAttribute('skirt', new THREE.BufferAttribute(r.skirt, 1, true));
    if (r.surf) {
      const ib = new THREE.InterleavedBuffer(r.surf, 12);
      geo.setAttribute('surfA', new THREE.InterleavedBufferAttribute(ib, 4, 0, true));
      geo.setAttribute('surfB', new THREE.InterleavedBufferAttribute(ib, 4, 4, true));
      geo.setAttribute('surfC', new THREE.InterleavedBufferAttribute(ib, 4, 8, true));
    }
    geo.setIndex(new THREE.BufferAttribute(r.indices, 1));
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(0, r.minY, 0), new THREE.Vector3(c.size, r.maxY, c.size));
    geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
    const mesh = new THREE.Mesh(geo, this.material);
    mesh.name = `chunk_${c.key}`;
    mesh.position.set(c.x0 - this.origin.x, 0, c.z0 - this.origin.z);
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.live.set(c.key, { spec: c, mesh, bytes: r.bytes, triangles: r.triangles });
  }

  /** Remove live chunks that are not wanted once everything wanted that overlaps them is live. */
  private retireCovered(): void {
    for (const [key, ch] of this.live) {
      if (this.wanted.has(key)) continue;
      const a = ch.spec;
      let covered = true;
      for (const w of this.wanted.values()) {
        if (w.x0 >= a.x0 + a.size || w.x0 + w.size <= a.x0 || w.z0 >= a.z0 + a.size || w.z0 + w.size <= a.z0) continue;
        if (!this.live.has(w.key)) { covered = false; break; }
      }
      if (covered) this.removeChunk(key, ch);
    }
  }

  private removeChunk(key: string, ch: LiveChunk): void {
    this.group.remove(ch.mesh);
    ch.mesh.geometry.dispose();
    this.live.delete(key);
  }

  /** Floating origin moved: reposition meshes. */
  rebase(): void {
    for (const ch of this.live.values()) {
      ch.mesh.position.set(ch.spec.x0 - this.origin.x, 0, ch.spec.z0 - this.origin.z);
      ch.mesh.updateMatrix();
    }
  }

  /** Force reselection on next update (e.g. after a teleport). */
  invalidate(): void { this.lastSelectX = Infinity; }

  /** All wanted chunks are live. */
  get settled(): boolean {
    if (!this.wanted.size) return false;
    for (const k of this.wanted.keys()) if (!this.live.has(k)) return false;
    return true;
  }

  stats(): TerrainStats {
    let bytes = 0, triangles = 0, pending = 0;
    for (const c of this.live.values()) { bytes += c.bytes; triangles += c.triangles; }
    for (const k of this.wanted.keys()) if (!this.live.has(k)) pending++;
    const buildMsByLod: TerrainStats['buildMsByLod'] = {};
    for (const [lod, s] of this.buildStats) buildMsByLod[lod] = { avg: +(s.total / s.n).toFixed(2), n: s.n };
    return {
      loaded: this.live.size, wanted: this.wanted.size, pending, inflight: this.requested.size,
      bytes, triangles, builds: this.builds, buildMsByLod, bytesPerChunk: this.live.size ? Math.round(bytes / this.live.size) : 0,
      fx: { on: !!this.fx, quality: this.look.quality, lookups: this.fx?.lookups ?? 0 },
    };
  }

  dispose(): void {
    this.disposed = true;
    for (const [k, c] of this.live) this.removeChunk(k, c);
    this.material.dispose();
  }
}
