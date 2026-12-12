/**
 * The water renderer: rivers + lakes (one merged mesh), the sea (camera-following swell grid), mist/spray/splash
 * cubes (one instanced mesh) and an under-water tint. Four draw calls at most, one of them only when under water.
 *
 * Reflections: sky only (analytic sky gradient + sun, from the shared atmosphere) at every quality, plus a reflected
 * skyline for lakes at quality=high (one extra 64 x lakes texture lookup). No planar reflection render.
 */
import * as THREE from 'three';
import type { Terrain } from '../../sim/terrain';
import type { FloatingOrigin } from '../../sim/origin';
import { emptyFlow, WaterModel, type FlowSample, fallsFromWorldJson } from '../../sim/waterFlow';
import { atmosphere, atmosphereUniforms } from '../atmosphere/shared';
import { buildInlandArrays, type InlandArrays } from './inlandMesh';
import { buildSeaGrid, bakeSeaDepth, seaDepthTexture } from './seaMesh';
import { bakeLakeHorizons, horizonTexture } from './horizon';
import { makeWaterPatternData, waterPatternTexture } from './pattern';
import type { WaterBakeRequest, WaterBakeResponse } from './waterWorker';
import { waterLook } from './palette';
import { MAX_RINGS, particleFragment, particleVertex, underFragment, underVertex, waterFragment, waterVertex } from './shaders';

export type WaterQuality = 'low' | 'medium' | 'high';

/** What the renderer reads from the sky when the shared atmosphere is not running (sky=0). */
export interface SkyLike {
  sunDir: THREE.Vector3;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  fog: THREE.FogExp2;
}

const PARTICLE_DYNAMIC = 192;
const TIME_WRAP = 3600;

type Falls = { id: string; name: string; river: string; pos: [number, number]; drop_m: number };

// Named falls live in world.json (terrain_features.waterfalls), which the WorldDef adapter drops. Read it from the
// same bundled raw module the world source uses (no second copy in the bundle).
const worldRaw = import.meta.glob('../../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
let fallsCache: Falls[] | null = null;
const fallsReady: Promise<Falls[]> = (async () => {
  try {
    const key = Object.keys(worldRaw)[0];
    if (!key) return [];
    fallsCache = fallsFromWorldJson(JSON.parse(await worldRaw[key]()));
  } catch { fallsCache = []; }
  return fallsCache ?? [];
})();

export class WaterSystem {
  readonly group = new THREE.Group();
  model: WaterModel;
  readonly quality: WaterQuality;
  private inland: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  private inlandMat: THREE.ShaderMaterial;
  private anchorX = 0;
  private anchorZ = 0;
  private sea: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private particles: THREE.InstancedMesh<THREE.BoxGeometry, THREE.ShaderMaterial>;
  private pA: THREE.InstancedBufferAttribute;
  private pB: THREE.InstancedBufferAttribute;
  private pC: THREE.InstancedBufferAttribute;
  private staticParticles = 0;
  private nextDynamic = 0;
  private under: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly common: Record<string, THREE.IUniform>;
  private readonly rings: THREE.Vector4[] = Array.from({ length: MAX_RINGS }, () => new THREE.Vector4(0, 0, -100, 0));
  private nextRing = 0;
  private time = 0;
  private lastNow = -1;
  private readonly scratch: FlowSample = emptyFlow();
  private rainOverride: number | null = null;
  private seaDepthMs = 0;
  private buildMs = 0;
  private updateMs = 0;
  private inlandTris = 0;
  private sky: SkyLike | null = null;
  private zenithFallback = new THREE.Color(0.25, 0.45, 0.85);
  private tmpC = new THREE.Color();
  private rnd = 12345;

  constructor(private terrain: Terrain, private origin: FloatingOrigin, quality: WaterQuality) {
    const t0 = performance.now();
    this.quality = quality;
    this.group.name = 'water';
    this.model = new WaterModel(terrain, { falls: fallsCache ?? [] });
    const pattern = new THREE.DataTexture(new Uint8Array([128, 128, 0, 128]), 1, 1);
    pattern.needsUpdate = true;
    const q = quality === 'low' ? 0 : quality === 'medium' ? 1 : 2;
    this.common = {
      uPattern: { value: pattern },
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(0.4, 0.15) },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color(2.5, 2.4, 2.2) },
      uAmbient: { value: new THREE.Color(0.9, 1.0, 1.2) },
      uZenith: { value: new THREE.Color(0.25, 0.45, 0.85) },
      uHorizon: { value: new THREE.Color(0.75, 0.82, 0.9) },
      uNight: { value: 0 },
      uRain: { value: 0 },
      uQuality: { value: q },
      uRings: { value: this.rings },
      uRingCount: { value: MAX_RINGS },
      uLodBias: { value: 0.012 },
    };
    const fogU = THREE.UniformsUtils.clone(THREE.UniformsLib.fog);

    // ---- rivers and lakes (geometry arrives from the bake worker)
    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.needsUpdate = true;
    this.inlandMat = new THREE.ShaderMaterial({
      vertexShader: waterVertex, fragmentShader: waterFragment,
      uniforms: { ...fogU, ...atmosphereUniforms(), ...this.common, uAnchor: { value: new THREE.Vector2() },
        uHorizonTex: { value: blank }, uHorizonRows: { value: 1 } },
      defines: quality === 'high' ? { HORIZON: 1 } : {},
      transparent: true, depthWrite: true, side: THREE.DoubleSide, fog: true,
    });

    // ---- sea (its depth map also arrives from the worker; until then it is deep everywhere)
    const deep = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat);
    deep.needsUpdate = true;
    const seaLook = waterLook('sea', 'the_gilded_delta');
    const lin = (c: [number, number, number]) => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
    const seaMat = new THREE.ShaderMaterial({
      vertexShader: waterVertex, fragmentShader: waterFragment,
      uniforms: { ...fogU, ...atmosphereUniforms(), ...this.common,
        uSeaDepth: { value: deep }, uSeaDepthRect: { value: new THREE.Vector4(-1e6, -1e6, 1e-7, 1e-7) }, uOriginXZ: { value: new THREE.Vector2() },
        uSeaShallow: { value: lin(seaLook.shallow) }, uSeaDeep: { value: lin(seaLook.deep) }, uSwell: { value: quality === 'low' ? 0.5 : 0.8 },
        uAnchor: { value: new THREE.Vector2() } },
      defines: { SEA: 1 },
      transparent: true, depthWrite: true, side: THREE.DoubleSide, fog: true,
    });
    const [rings, segs] = quality === 'low' ? [36, 48] : quality === 'medium' ? [60, 96] : [72, 128];
    this.sea = new THREE.Mesh(buildSeaGrid(rings, segs, 2.5), seaMat);
    this.sea.name = 'sea';
    this.sea.frustumCulled = false;
    this.sea.renderOrder = 1;
    this.sea.position.y = terrain.seaLevel;
    this.sea.visible = false;
    this.group.add(this.sea);

    // ---- mist, spray and splashes
    const box = new THREE.BoxGeometry(1, 1, 1);
    const maxP = 640 + PARTICLE_DYNAMIC;
    this.pA = new THREE.InstancedBufferAttribute(new Float32Array(maxP * 4), 4);
    this.pB = new THREE.InstancedBufferAttribute(new Float32Array(maxP * 4), 4);
    this.pC = new THREE.InstancedBufferAttribute(new Float32Array(maxP * 4), 4);
    box.setAttribute('iA', this.pA); box.setAttribute('iB', this.pB); box.setAttribute('iC', this.pC);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex, fragmentShader: particleFragment,
      uniforms: { ...fogU, ...atmosphereUniforms(), uTime: this.common.uTime, uSunDir: this.common.uSunDir, uSunColor: this.common.uSunColor, uAmbient: this.common.uAmbient },
      transparent: true, depthWrite: false, fog: true,
    });
    this.particles = new THREE.InstancedMesh(box, pMat, maxP);
    this.particles.name = 'water_particles';
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 2;
    this.buildStaticParticles();
    this.group.add(this.particles);

    // ---- under water
    this.under = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: underVertex, fragmentShader: underFragment,
      uniforms: { uPattern: this.common.uPattern, uTime: this.common.uTime, uTint: { value: new THREE.Color() }, uDepth: { value: 0 } },
      transparent: true, depthTest: false, depthWrite: false,
    }));
    this.under.name = 'underwater';
    this.under.frustumCulled = false;
    this.under.renderOrder = 10000;
    this.under.visible = false;
    this.group.add(this.under);

    this.buildMs = performance.now() - t0;
    this.rebase();
    this.ready = this.bake();
  }

  /** Resolves when the river/lake mesh, sea depth map and pattern are in place. */
  readonly ready: Promise<void>;
  /** True once `ready` has resolved. */
  baked = false;
  private bakeMs = 0;

  private async bake(): Promise<void> {
    const falls = await fallsReady;
    if (falls.length && !this.model.falls.length) { this.model = new WaterModel(this.terrain, { falls }); this.buildStaticParticles(); }
    const req: WaterBakeRequest = { world: this.terrain.def, falls, quality: this.quality };
    let res: WaterBakeResponse;
    if (typeof Worker === 'undefined') {
      const t0 = performance.now();
      const inland = buildInlandArrays(this.model, this.terrain, { lakeCell: this.quality === 'low' ? 10 : 8, riverSpacing: this.quality === 'low' ? 10 : 7 });
      res = { ok: true, inland, sea: bakeSeaDepth(this.terrain, 40), horizon: this.quality === 'high' ? bakeLakeHorizons(this.model, this.terrain) : null, pattern: makeWaterPatternData(), ms: performance.now() - t0 };
    } else {
      res = await new Promise<WaterBakeResponse>((resolve) => {
        const w = new Worker(new URL('./waterWorker.ts', import.meta.url), { type: 'module', name: 'water-bake' });
        w.onmessage = (ev: MessageEvent<WaterBakeResponse>) => { resolve(ev.data); w.terminate(); };
        w.onerror = (e) => { resolve({ ok: false, message: e.message }); w.terminate(); };
        w.postMessage(req);
      });
    }
    if (!res.ok) { console.warn(`[water] bake failed: ${res.message}`); return; }
    this.bakeMs = res.ms;
    this.seaDepthMs = res.sea.ms;
    const old = this.common.uPattern.value as THREE.Texture;
    this.common.uPattern.value = waterPatternTexture(res.pattern);
    old.dispose();
    const su = this.sea.material.uniforms;
    su.uSeaDepth.value = seaDepthTexture(res.sea);
    (su.uSeaDepthRect.value as THREE.Vector4).set(...res.sea.rect);
    this.sea.visible = true;
    if (res.horizon) {
      this.inlandMat.uniforms.uHorizonTex.value = horizonTexture(res.horizon);
      this.inlandMat.uniforms.uHorizonRows.value = res.horizon.rows;
    }
    this.setInland(res.inland);
    this.baked = true;
  }

  private setInland(built: InlandArrays): void {
    if (this.inland) { this.group.remove(this.inland); this.inland.geometry.dispose(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(built.position, 3));
    g.setAttribute('aUV', new THREE.BufferAttribute(built.uv, 2));
    g.setAttribute('aScroll', new THREE.BufferAttribute(built.scroll, 2));
    g.setAttribute('aTan', new THREE.BufferAttribute(built.tan, 2));
    g.setAttribute('aMisc', new THREE.BufferAttribute(built.misc, 4));
    g.setAttribute('aMisc2', new THREE.BufferAttribute(built.misc2, 4));
    g.setAttribute('aShallow', new THREE.BufferAttribute(built.shallow, 4, true));
    g.setAttribute('aDeep', new THREE.BufferAttribute(built.deep, 4, true));
    g.setIndex(new THREE.BufferAttribute(built.index, 1));
    this.anchorX = built.anchorX; this.anchorZ = built.anchorZ;
    (this.inlandMat.uniforms.uAnchor.value as THREE.Vector2).set(built.anchorX, built.anchorZ);
    this.inland = new THREE.Mesh(g, this.inlandMat);
    this.inland.name = 'rivers_lakes';
    this.inland.renderOrder = 1;
    this.inland.frustumCulled = false; // one mesh over the whole map; bounding sphere culling would never cull it
    this.inlandTris = built.triangles;
    this.group.add(this.inland);
    this.rebase();
  }

  private rand(): number { this.rnd = (this.rnd * 16807) % 2147483647; return this.rnd / 2147483647; }

  private setParticle(i: number, x: number, y: number, z: number, t0: number, vx: number, vy: number, vz: number, life: number, size: number, kind: number, gravity: number): void {
    this.pA.setXYZW(i, x - this.anchorX, y, z - this.anchorZ, t0);
    this.pB.setXYZW(i, vx, vy, vz, life);
    this.pC.setXYZW(i, size, kind, this.rand(), gravity);
  }

  /** Mist plumes at the foot of the named falls, spray along their sheets and over unnamed steep runs. */
  private buildStaticParticles(): void {
    const anchorX = Math.round(this.terrain.def.size_m.x / 2), anchorZ = Math.round(this.terrain.def.size_m.z / 2);
    this.anchorX = anchorX; this.anchorZ = anchorZ;
    const max = this.pA.count - PARTICLE_DYNAMIC;
    const lowQ = this.quality === 'low';
    let n = 0;
    const add = (x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number) => {
      if (n >= max) return;
      this.setParticle(n++, x, y, z, this.rand() * life, vx, vy, vz, life, size, 0, 0);
    };
    for (const f of this.model.falls) {
      const r = this.model.rivers.find((rv) => rv.id === f.river)!;
      const sp = r.spline;
      const big = f.kind === 'falls';
      const plume = big ? (lowQ ? 30 : 70) : (lowQ ? 8 : 18);
      for (let k = 0; k < plume; k++) {
        const a = this.rand() * Math.PI * 2, rr = this.rand() * (big ? 9 : 4);
        const out = big ? 0.8 + this.rand() * 2.2 : 0.4 + this.rand();
        add(f.x1 + Math.cos(a) * rr, f.y1 + 0.3, f.z1 + Math.sin(a) * rr, Math.cos(a) * out, big ? 0.6 + this.rand() * 2.2 : 0.3 + this.rand() * 0.6, Math.sin(a) * out,
          big ? 3 + this.rand() * 4 : 1.5 + this.rand() * 1.5, big ? 1.2 + this.rand() * 2.2 : 0.35 + this.rand() * 0.5);
      }
      // spray down the sheet
      for (let i = f.top; i <= f.bottom; i++) {
        const per = big ? (lowQ ? 1 : 3) : 1;
        for (let k = 0; k < per; k++) {
          const off = (this.rand() - 0.5) * sp.half[i] * 2;
          const i1 = Math.min(i + 1, sp.xs.length - 1);
          let tx = sp.xs[i1] - sp.xs[i], tz = sp.zs[i1] - sp.zs[i];
          const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
          add(sp.xs[i] - tz * off, r.surface[i] + 0.4, sp.zs[i] + tx * off, tx * 1.5, 0.4 + this.rand() * 0.8, tz * 1.5, 1.2 + this.rand() * 1.6, big ? 0.6 + this.rand() * 0.9 : 0.3 + this.rand() * 0.4);
        }
      }
    }
    // unnamed steep runs: a little spray every ~30 m
    if (!lowQ) {
      for (const r of this.model.rivers) {
        const sp = r.spline;
        let last = -1e9;
        for (let i = 0; i < sp.xs.length; i++) {
          if (r.falls[i] < 0.5 && r.rapids[i] < 0.8) continue;
          if (sp.s[i] - last < 30) continue;
          last = sp.s[i];
          for (let k = 0; k < 3; k++) add(sp.xs[i] + (this.rand() - 0.5) * sp.half[i] * 2, r.surface[i] + 0.2, sp.zs[i] + (this.rand() - 0.5) * sp.half[i] * 2,
            (this.rand() - 0.5) * 0.6, 0.3 + this.rand() * 0.6, (this.rand() - 0.5) * 0.6, 1 + this.rand(), 0.25 + this.rand() * 0.35);
        }
      }
    }
    this.staticParticles = n;
    // dynamic slots start hidden (born long ago, already dead)
    for (let i = n; i < this.pA.count; i++) { this.pA.setXYZW(i, 0, -1e5, 0, -1e4); this.pB.setXYZW(i, 0, 0, 0, 0.1); this.pC.setXYZW(i, 0, 1, 0, 0); }
    this.pA.needsUpdate = this.pB.needsUpdate = this.pC.needsUpdate = true;
  }

  rebase(): void {
    if (this.inland) this.inland.position.set(this.anchorX - this.origin.x, 0, this.anchorZ - this.origin.z);
    this.particles?.position.set(this.anchorX - this.origin.x, 0, this.anchorZ - this.origin.z);
  }

  /** Use this sky when the shared atmosphere is off. */
  setSky(sky: SkyLike): void { this.sky = sky; }

  /** Force rain rings (0..1), or null to follow the weather (atmosphere.precipitation). */
  setRain(v: number | null): void { this.rainOverride = v; }

  /** Flow at world (x,z): see WaterModel.flowAt. */
  flowAt(x: number, z: number, out?: FlowSample): FlowSample { return this.model.flowAt(x, z, out); }

  /**
   * Splash at world (x,z): rings on the surface and a burst of blocky droplets. strength ~0.2 (a pebble, a step)
   * to 1 (a person jumping in) to 2+ (a horse, a barrel off a bridge). Does nothing on dry ground.
   */
  splash(x: number, z: number, strength = 1, y?: number): void {
    const f = this.model.flowAt(x, z, this.scratch);
    if (f.kind === 'none' && y === undefined) return;
    const sy = f.kind === 'none' ? y! : f.surface;
    this.addRing(x, z, strength);
    if (strength > 0.5) this.addRing(x, z, strength * 0.55, 0.35);
    const n = Math.min(40, Math.round(4 + 14 * strength));
    for (let k = 0; k < n; k++) {
      const i = this.staticParticles + this.nextDynamic;
      this.nextDynamic = (this.nextDynamic + 1) % PARTICLE_DYNAMIC;
      const a = this.rand() * Math.PI * 2, out = (0.4 + this.rand() * 1.6) * Math.sqrt(strength);
      this.setParticle(i, x + Math.cos(a) * 0.2, sy + 0.05, z + Math.sin(a) * 0.2, this.time,
        Math.cos(a) * out + f.vx * 0.5, (1.8 + this.rand() * 3.2) * Math.sqrt(strength), Math.sin(a) * out + f.vz * 0.5,
        0.5 + this.rand() * 0.7, (0.07 + this.rand() * 0.12) * Math.min(2, 0.6 + strength * 0.5), 1, 9.8);
    }
    this.pA.needsUpdate = this.pB.needsUpdate = this.pC.needsUpdate = true;
  }

  /** A ring only (wading, wakes, a fish rising). */
  addRing(x: number, z: number, strength = 0.4, delay = 0): void {
    this.rings[this.nextRing].set(x, z, this.time + delay, strength);
    this.nextRing = (this.nextRing + 1) % MAX_RINGS;
  }

  /** Per frame: camera in origin-local coordinates. */
  update(cameraLocal: THREE.Vector3): void {
    const tu = performance.now();
    const now = tu / 1000;
    const dt = this.lastNow < 0 ? 0 : Math.min(0.25, now - this.lastNow);
    this.lastNow = now;
    this.time = (this.time + dt) % TIME_WRAP;
    if (this.time < dt) for (const r of this.rings) r.z -= TIME_WRAP; // keep ring ages continuous across the wrap
    const c = this.common;
    c.uTime.value = this.time;

    // light and sky from the shared atmosphere (or the old sky when it is off)
    const sunDir = c.uSunDir.value as THREE.Vector3, sunCol = c.uSunColor.value as THREE.Color;
    const amb = c.uAmbient.value as THREE.Color, zen = c.uZenith.value as THREE.Color, hor = c.uHorizon.value as THREE.Color;
    if (atmosphere.enabled || !this.sky) {
      sunDir.copy(atmosphere.keyDir);
      sunCol.copy(atmosphere.sunColor).multiplyScalar(atmosphere.sunIntensity);
      amb.copy(atmosphere.skyAmbient).multiplyScalar(atmosphere.ambientIntensity);
      zen.copy(atmosphere.zenithColor);
      hor.copy(atmosphere.hazeColor);
      c.uNight.value = atmosphere.night;
      (c.uWind.value as THREE.Vector2).set(atmosphere.windX * 0.08, atmosphere.windZ * 0.08);
    } else {
      const s = this.sky;
      if (s.sunDir.y > -0.02) sunDir.copy(s.sunDir); else sunDir.copy(s.sunDir).negate();
      sunCol.copy(s.sun.color).multiplyScalar(s.sun.intensity);
      amb.copy(s.hemi.color).multiplyScalar(s.hemi.intensity);
      hor.copy(s.fog.color);
      const dome = (s as unknown as { dome?: { material?: { uniforms?: { zenith?: { value: THREE.Color } } } } }).dome;
      zen.copy(dome?.material?.uniforms?.zenith?.value ?? this.zenithFallback);
      c.uNight.value = Math.max(0, Math.min(1, (0.1 - s.sunDir.y) / 0.3));
    }
    c.uRain.value = this.rainOverride ?? atmosphere.precipitation;

    // the sea grid follows the camera (snapped so the dense centre does not swim)
    this.sea.position.x = Math.round(cameraLocal.x / 4) * 4;
    this.sea.position.z = Math.round(cameraLocal.z / 4) * 4;
    (this.sea.material.uniforms.uOriginXZ.value as THREE.Vector2).set(this.origin.x, this.origin.z);

    // under water?
    const wx = cameraLocal.x + this.origin.x, wz = cameraLocal.z + this.origin.z;
    const f = this.model.flowAt(wx, wz, this.scratch);
    const margin = f.kind === 'sea' ? 0.35 : 0.08;
    const under = f.kind !== 'none' && cameraLocal.y < f.surface - margin;
    this.under.visible = under;
    if (under) {
      const look = waterLook((f.character || 'lake') as Parameters<typeof waterLook>[0], atmosphere.regionId || 'big_lonesome');
      this.tmpC.setRGB(look.deep[0], look.deep[1], look.deep[2], THREE.SRGBColorSpace);
      (this.under.material.uniforms.uTint.value as THREE.Color).copy(this.tmpC).multiplyScalar(0.6 + 0.6 * (1 - c.uNight.value));
      this.under.material.uniforms.uDepth.value = f.surface - cameraLocal.y;
    }
    this.updateMs = performance.now() - tu;
  }

  stats() {
    return {
      quality: this.quality,
      inlandTriangles: this.inlandTris,
      seaTriangles: (this.sea.geometry.index?.count ?? 0) / 3,
      particles: this.staticParticles,
      drawCalls: 3 + (this.under.visible ? 1 : 0),
      buildMs: +this.buildMs.toFixed(1),
      bakeMs: +this.bakeMs.toFixed(1),
      baked: this.baked,
      seaDepthMs: +this.seaDepthMs.toFixed(1),
      updateMs: +this.updateMs.toFixed(3),
      falls: this.model.falls.map((f) => ({ id: f.id, kind: f.kind, dropAuthored: f.dropAuthored, dropActual: +f.dropActual.toFixed(1) })),
    };
  }
}
