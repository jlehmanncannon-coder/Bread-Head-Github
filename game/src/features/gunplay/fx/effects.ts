/**
 * World effects for shooting: muzzle flash, black-powder smoke, ejected cases, bullet streaks, impacts
 * by material, bullet holes and ricochet sparks (design/gunplay.md J.3 to J.5).
 *
 * Everything is pooled and instanced: a handful of draw calls in total, fixed capacity, ring-buffer
 * recycling (oldest first), and no allocation per shot. Positions are WORLD metres under game.worldRoot.
 * Effects run on world time (they slow down in the Gilded Hour like everything else in the world).
 */
import * as THREE from 'three';
import type { Vec3 } from '../../../sim/math';
import { FX } from '../tuning';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _c = new THREE.Color();
const ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);
const _FWD = new THREE.Vector3(0, 0, 1);
const _NEGZ = new THREE.Vector3(0, 0, -1);

/** Look and behaviour of debris per surface material (J.5). Colours are linear-ish sRGB hex. */
interface MaterialFx {
  /** Debris cubes. */
  chips: number; chipColor: number; chipColor2: number; chipSize: number; chipSpeed: number;
  /** Dust puff (smoke-like particles). */
  dust: number; dustColor: number; dustSize: number;
  sparks: number;
  decal: boolean; decalColor: number; decalSize: number;
  splash?: boolean;
}

const DEFAULT_FX: MaterialFx = { chips: 3, chipColor: 0x6b5236, chipColor2: 0x8a6c48, chipSize: 0.035, chipSpeed: 3.5, dust: 3, dustColor: 0x9c8466, dustSize: 0.35, sparks: 0, decal: true, decalColor: 0x2a2016, decalSize: 0.07 };
export const MATERIAL_FX: Record<string, MaterialFx> = {
  dirt: DEFAULT_FX,
  earth: DEFAULT_FX,
  terrain: DEFAULT_FX,
  sand: { ...DEFAULT_FX, chips: 2, chipColor: 0xc9ab78, chipColor2: 0xd9c08f, dust: 5, dustColor: 0xd8c49a, dustSize: 0.45, decal: false },
  wood: { chips: 5, chipColor: 0xb08550, chipColor2: 0xd8b580, chipSize: 0.03, chipSpeed: 4.5, dust: 1, dustColor: 0xb59c78, dustSize: 0.2, sparks: 0, decal: true, decalColor: 0x1d140c, decalSize: 0.05 },
  hardwood: { chips: 5, chipColor: 0x6b4426, chipColor2: 0x9a6a3e, chipSize: 0.03, chipSpeed: 4.5, dust: 1, dustColor: 0x8a7258, dustSize: 0.2, sparks: 0, decal: true, decalColor: 0x140d08, decalSize: 0.05 },
  stone: { chips: 4, chipColor: 0x8d8a84, chipColor2: 0xb4b0a8, chipSize: 0.03, chipSpeed: 5, dust: 2, dustColor: 0xbdb7ac, dustSize: 0.25, sparks: 3, decal: true, decalColor: 0x55524d, decalSize: 0.05 },
  rock: { chips: 4, chipColor: 0x8d8a84, chipColor2: 0xb4b0a8, chipSize: 0.03, chipSpeed: 5, dust: 2, dustColor: 0xbdb7ac, dustSize: 0.25, sparks: 3, decal: true, decalColor: 0x55524d, decalSize: 0.05 },
  brick: { chips: 4, chipColor: 0x9a4a32, chipColor2: 0xb86848, chipSize: 0.03, chipSpeed: 4, dust: 2, dustColor: 0xb88a72, dustSize: 0.25, sparks: 1, decal: true, decalColor: 0x4a2418, decalSize: 0.05 },
  adobe: { chips: 4, chipColor: 0xb88a5e, chipColor2: 0xd0a678, chipSize: 0.03, chipSpeed: 3.5, dust: 4, dustColor: 0xd2b48c, dustSize: 0.35, sparks: 0, decal: true, decalColor: 0x5e4630, decalSize: 0.06 },
  metal: { chips: 0, chipColor: 0x555555, chipColor2: 0x777777, chipSize: 0.02, chipSpeed: 3, dust: 0, dustColor: 0x888888, dustSize: 0.15, sparks: 8, decal: true, decalColor: 0xd6d2c4, decalSize: 0.04 },
  steel: { chips: 0, chipColor: 0x555555, chipColor2: 0x777777, chipSize: 0.02, chipSpeed: 3, dust: 0, dustColor: 0x888888, dustSize: 0.15, sparks: 8, decal: true, decalColor: 0xd6d2c4, decalSize: 0.04 },
  iron: { chips: 0, chipColor: 0x555555, chipColor2: 0x777777, chipSize: 0.02, chipSpeed: 3, dust: 0, dustColor: 0x888888, dustSize: 0.15, sparks: 6, decal: true, decalColor: 0xc8c2b4, decalSize: 0.04 },
  glass: { chips: 10, chipColor: 0x9fd8c8, chipColor2: 0x5a9a6a, chipSize: 0.03, chipSpeed: 4, dust: 0, dustColor: 0xffffff, dustSize: 0.1, sparks: 0, decal: false, decalColor: 0, decalSize: 0 },
  water: { chips: 0, chipColor: 0xffffff, chipColor2: 0xffffff, chipSize: 0.03, chipSpeed: 2, dust: 0, dustColor: 0xe8f0f4, dustSize: 0.3, sparks: 0, decal: false, decalColor: 0, decalSize: 0, splash: true },
  snow: { ...DEFAULT_FX, chips: 3, chipColor: 0xf4f6f8, chipColor2: 0xe0e6ea, dust: 4, dustColor: 0xf6f8fa, decal: false },
  straw: { chips: 6, chipColor: 0xd8b860, chipColor2: 0xe8cf80, chipSize: 0.03, chipSpeed: 3, dust: 2, dustColor: 0xd8c690, dustSize: 0.25, sparks: 0, decal: false, decalColor: 0, decalSize: 0 },
  hay: { chips: 6, chipColor: 0xd8b860, chipColor2: 0xe8cf80, chipSize: 0.03, chipSpeed: 3, dust: 2, dustColor: 0xd8c690, dustSize: 0.25, sparks: 0, decal: false, decalColor: 0, decalSize: 0 },
  cloth: { chips: 2, chipColor: 0xd8cdb4, chipColor2: 0xb8ab90, chipSize: 0.02, chipSpeed: 1.5, dust: 1, dustColor: 0xe0d6c0, dustSize: 0.15, sparks: 0, decal: true, decalColor: 0x1a1410, decalSize: 0.03 },
  paper: { chips: 3, chipColor: 0xf0e8d0, chipColor2: 0xd8ccb0, chipSize: 0.025, chipSpeed: 2, dust: 0, dustColor: 0xffffff, dustSize: 0.1, sparks: 0, decal: true, decalColor: 0x120e0a, decalSize: 0.025 },
  sandbag: { ...DEFAULT_FX, chips: 2, chipColor: 0xb8a070, chipColor2: 0xc8b080, dust: 4, dustColor: 0xc8b48c },
  flesh: { chips: 6, chipColor: 0xc8372d, chipColor2: 0xe9dcc0, chipSize: 0.03, chipSpeed: 3, dust: 1, dustColor: 0x7a2a22, dustSize: 0.18, sparks: 0, decal: false, decalColor: 0, decalSize: 0 },
};
export const fxFor = (material: string): MaterialFx => MATERIAL_FX[material] ?? DEFAULT_FX;

// ------------------------------------------------------------------------------------ cube debris

/** Instanced cube debris: chips, splinters, glass, clods, paint chips, brass cases (lit), or sparks (unlit). */
class CubePool {
  readonly mesh: THREE.InstancedMesh;
  private readonly n: number;
  private next = 0;
  private live = 0;
  private readonly pos: Float64Array;
  private readonly vel: Float32Array;
  private readonly rot: Float32Array; // euler xyz
  private readonly spin: Float32Array;
  private readonly size: Float32Array; // x, y, z
  private readonly life: Float32Array;
  private readonly age: Float32Array;
  private readonly bounce: Float32Array;
  private readonly settle: Uint8Array;
  private readonly _e = new THREE.Euler();

  constructor(capacity: number, material: THREE.Material, private readonly gravity: number, private readonly drag: number) {
    this.n = capacity;
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    for (let i = 0; i < capacity; i++) { this.mesh.setMatrixAt(i, ZERO_M); this.mesh.setColorAt(i, _c.set(0xffffff)); }
    this.pos = new Float64Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.rot = new Float32Array(capacity * 3);
    this.spin = new Float32Array(capacity * 3);
    this.size = new Float32Array(capacity * 3);
    this.life = new Float32Array(capacity);
    this.age = new Float32Array(capacity).fill(1e9);
    this.bounce = new Float32Array(capacity);
    this.settle = new Uint8Array(capacity);
  }

  get count(): number { return this.live; }

  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, sx: number, sy: number, sz: number, color: number, life: number, spin: number, bounce: number, rnd: () => number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.n;
    const k = i * 3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z;
    this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.rot[k] = rnd() * 6.28; this.rot[k + 1] = rnd() * 6.28; this.rot[k + 2] = rnd() * 6.28;
    this.spin[k] = (rnd() - 0.5) * spin; this.spin[k + 1] = (rnd() - 0.5) * spin; this.spin[k + 2] = (rnd() - 0.5) * spin;
    this.size[k] = sx; this.size[k + 1] = sy; this.size[k + 2] = sz;
    this.life[i] = life;
    this.age[i] = 0;
    this.bounce[i] = bounce;
    this.settle[i] = 0;
    this.mesh.setColorAt(i, _c.setHex(color));
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt: number, ground: (x: number, z: number) => number): void {
    let live = 0;
    const g = this.gravity, dragK = Math.exp(-this.drag * dt);
    for (let i = 0; i < this.n; i++) {
      const a = this.age[i];
      if (a >= this.life[i]) {
        if (a < 1e8) { this.mesh.setMatrixAt(i, ZERO_M); this.age[i] = 1e9; }
        continue;
      }
      live++;
      this.age[i] = a + dt;
      const k = i * 3;
      if (!this.settle[i]) {
        this.vel[k + 1] -= g * dt;
        this.vel[k] *= dragK; this.vel[k + 1] *= dragK; this.vel[k + 2] *= dragK;
        this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
        this.rot[k] += this.spin[k] * dt; this.rot[k + 1] += this.spin[k + 1] * dt; this.rot[k + 2] += this.spin[k + 2] * dt;
        if (g > 0) {
          const gy = ground(this.pos[k], this.pos[k + 2]) + this.size[k + 1] * 0.5;
          if (this.pos[k + 1] < gy) {
            this.pos[k + 1] = gy;
            const b = this.bounce[i];
            if (this.vel[k + 1] < -1.2 && b > 0) {
              this.vel[k + 1] = -this.vel[k + 1] * b; this.vel[k] *= 0.6; this.vel[k + 2] *= 0.6;
              this.spin[k] *= 0.5; this.spin[k + 2] *= 0.5;
            } else { this.settle[i] = 1; this.rot[k] = 0; this.rot[k + 2] = Math.round(this.rot[k + 2] / 1.5708) * 1.5708; }
          }
        }
      }
      // shrink over the last 25 % of life
      const t = this.age[i] / this.life[i];
      const f = t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.25) : 1;
      this._e.set(this.rot[k], this.rot[k + 1], this.rot[k + 2]);
      _q.setFromEuler(this._e);
      _s.set(this.size[k] * f, this.size[k + 1] * f, this.size[k + 2] * f);
      _p.set(this.pos[k], this.pos[k + 1], this.pos[k + 2]);
      this.mesh.setMatrixAt(i, _m.compose(_p, _q, _s));
    }
    this.live = live;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ------------------------------------------------------------------------------------ smoke

const smokeVert = /* glsl */ `
attribute vec4 aPosSize;   // world position (relative to the group), size
attribute vec4 aShadeAlpha; // shade, alpha, rotation, unused
varying float vAlpha;
varying float vShade;
varying vec2 vUv;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vAlpha = aShadeAlpha.y;
  vShade = aShadeAlpha.x;
  float r = aShadeAlpha.z;
  vec2 c = vec2(cos(r), sin(r));
  vec2 p = vec2(position.x * c.x - position.y * c.y, position.x * c.y + position.y * c.x) * aPosSize.w;
  vec4 mvPosition = modelViewMatrix * vec4(aPosSize.xyz, 1.0);
  mvPosition.xy += p;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const smokeFrag = /* glsl */ `
uniform vec3 uLight;
uniform vec3 uBase;
uniform sampler2D uMap;
varying float vAlpha;
varying float vShade;
varying vec2 vUv;
#include <fog_pars_fragment>
void main() {
  vec4 t = texture2D(uMap, vUv);
  float a = t.a * vAlpha;
  if (a < 0.004) discard;
  vec3 col = uBase * uLight * mix(0.78, 1.08, t.r) * vShade;
  gl_FragColor = vec4(col, a);
  #include <fog_fragment>
}`;

/** A soft, slightly lumpy blob texture (canvas, generated once). */
function blobTexture(): THREE.Texture {
  const size = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (x + 0.5) / size - 0.5, dy = (y + 0.5) / size - 0.5;
    const d = Math.sqrt(dx * dx + dy * dy) * 2;
    const lump = 0.82 + 0.18 * Math.sin(x * 0.55) * Math.cos(y * 0.47) + 0.08 * Math.sin((x + y) * 0.9);
    const a = Math.max(0, 1 - d) ** 1.6 * lump;
    const k = (y * size + x) * 4;
    const shade = 1 - 0.5 * dy - 0.2 * d; // lighter on top: cheap toon-ish lighting
    img.data[k] = Math.round(255 * Math.min(1, Math.max(0, shade)));
    img.data[k + 1] = img.data[k + 2] = img.data[k];
    img.data[k + 3] = Math.round(255 * Math.min(1, a));
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Billboard smoke and dust (J.3): capped, oldest recycled first, drifting with the wind. */
class SmokePool {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.ShaderMaterial;
  private readonly n: number;
  private next = 0;
  private live = 0;
  private readonly posSize: Float32Array;
  private readonly shadeAlpha: Float32Array;
  private readonly aPos: THREE.InstancedBufferAttribute;
  private readonly aShade: THREE.InstancedBufferAttribute;
  private readonly pos: Float64Array;
  private readonly vel: Float32Array;
  private readonly s0: Float32Array;
  private readonly s1: Float32Array;
  private readonly a0: Float32Array;
  private readonly life: Float32Array;
  private readonly age: Float32Array;
  private readonly spin: Float32Array;
  private readonly rise: Float32Array;
  private readonly color: Float32Array;
  readonly wind = new THREE.Vector3(0.6, 0, 0.25);

  constructor(capacity: number) {
    this.n = capacity;
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index;
    geo.setAttribute('position', quad.getAttribute('position'));
    geo.setAttribute('uv', quad.getAttribute('uv'));
    this.posSize = new Float32Array(capacity * 4);
    this.shadeAlpha = new Float32Array(capacity * 4);
    this.aPos = new THREE.InstancedBufferAttribute(this.posSize, 4).setUsage(THREE.DynamicDrawUsage);
    this.aShade = new THREE.InstancedBufferAttribute(this.shadeAlpha, 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aPosSize', this.aPos);
    geo.setAttribute('aShadeAlpha', this.aShade);
    geo.instanceCount = capacity;
    this.material = new THREE.ShaderMaterial({
      vertexShader: smokeVert, fragmentShader: smokeFrag, transparent: true, depthWrite: false, fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uLight: { value: new THREE.Color(1, 1, 1) }, uBase: { value: new THREE.Color(0xd8d4cc) }, uMap: { value: null } }]),
    });
    this.material.uniforms.uMap!.value = blobTexture();
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.pos = new Float64Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.s0 = new Float32Array(capacity);
    this.s1 = new Float32Array(capacity);
    this.a0 = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    this.age = new Float32Array(capacity).fill(1e9);
    this.spin = new Float32Array(capacity);
    this.rise = new Float32Array(capacity);
    this.color = new Float32Array(capacity);
  }

  get count(): number { return this.live; }

  /** shade multiplies the base colour (dust passes its own brightness through `shade`). */
  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, size0: number, size1: number, alpha: number, life: number, shade: number, rise: number, rnd: () => number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.n;
    const k = i * 3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z;
    this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.s0[i] = size0; this.s1[i] = size1; this.a0[i] = alpha; this.life[i] = life; this.age[i] = 0;
    this.spin[i] = (rnd() - 0.5) * 0.8;
    this.shadeAlpha[i * 4 + 2] = rnd() * 6.28;
    this.rise[i] = rise;
    this.color[i] = shade;
  }

  update(dt: number, originX: number, originZ: number): void {
    let live = 0;
    const w = this.wind;
    for (let i = 0; i < this.n; i++) {
      const a = this.age[i];
      const j = i * 4;
      if (a >= this.life[i]) { if (this.shadeAlpha[j + 1] !== 0) this.shadeAlpha[j + 1] = 0; continue; }
      live++;
      const age = (this.age[i] = a + dt);
      const k = i * 3;
      // velocity relaxes toward the wind over about 1 s (J.3), plus gentle buoyancy
      const r = 1 - Math.exp(-dt * 1.6);
      this.vel[k] += (w.x - this.vel[k]) * r;
      this.vel[k + 1] += (this.rise[i] - this.vel[k + 1]) * r;
      this.vel[k + 2] += (w.z - this.vel[k + 2]) * r;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      const t = age / this.life[i];
      const grow = 1 - (1 - t) * (1 - t);
      this.posSize[j] = this.pos[k] - originX;
      this.posSize[j + 1] = this.pos[k + 1];
      this.posSize[j + 2] = this.pos[k + 2] - originZ;
      this.posSize[j + 3] = this.s0[i] + (this.s1[i] - this.s0[i]) * grow;
      this.shadeAlpha[j] = this.color[i];
      // quick fade-in, long fade-out
      const fin = Math.min(1, age / 0.06);
      this.shadeAlpha[j + 1] = this.a0[i] * fin * (1 - t) * (1 - t * 0.4);
      this.shadeAlpha[j + 2] += this.spin[i] * dt;
    }
    this.live = live;
    this.aPos.needsUpdate = true;
    this.aShade.needsUpdate = true;
  }
}

// ------------------------------------------------------------------------------------ streaks

/** Thin stretched boxes for bullet streaks (J.4): one frame for the player's shots, persistent when golden. */
class StreakPool {
  readonly mesh: THREE.InstancedMesh;
  private readonly n: number;
  private used = 0;
  constructor(capacity: number) {
    this.n = capacity;
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0, -0.5); // origin at the tail, extends along -Z
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    for (let i = 0; i < capacity; i++) { this.mesh.setMatrixAt(i, ZERO_M); this.mesh.setColorAt(i, _c.set(0)); }
  }
  begin(): void { this.used = 0; }
  /** A streak from tail (x0) to head (x1), world metres relative to the group's parent. */
  add(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, width: number, color: number, intensity: number): void {
    if (this.used >= this.n) return;
    _v.set(x1 - x0, y1 - y0, z1 - z0);
    const len = _v.length();
    if (len < 1e-4) return;
    // the box starts at the tail and extends along local -Z, which we turn onto the travel direction
    _v.multiplyScalar(1 / len);
    _q.setFromUnitVectors(_NEGZ, _v);
    _p.set(x0, y0, z0);
    _s.set(width, width, len);
    this.mesh.setMatrixAt(this.used, _m.compose(_p, _q, _s));
    this.mesh.setColorAt(this.used, _c.setHex(color).multiplyScalar(intensity));
    this.used++;
  }
  end(): void {
    for (let i = this.used; i < this.n; i++) this.mesh.setMatrixAt(i, ZERO_M);
    this.mesh.count = Math.max(1, this.used);
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// ------------------------------------------------------------------------------------ decals

/** Bullet holes and marks: small quads laid on the surface, ring buffer, fading per material. */
class DecalPool {
  readonly mesh: THREE.InstancedMesh;
  private readonly n: number;
  private next = 0;
  private readonly age: Float32Array;
  private readonly life: Float32Array;
  private readonly baseColor: Uint32Array;
  constructor(capacity: number) {
    this.n = capacity;
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, transparent: true, opacity: 0.92, depthWrite: false });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.age = new Float32Array(capacity).fill(1e9);
    this.life = new Float32Array(capacity);
    this.baseColor = new Uint32Array(capacity);
    for (let i = 0; i < capacity; i++) { this.mesh.setMatrixAt(i, ZERO_M); this.mesh.setColorAt(i, _c.set(0)); }
  }
  add(x: number, y: number, z: number, nx: number, ny: number, nz: number, size: number, color: number, life: number, spin: number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.n;
    _n.set(nx, ny, nz);
    _q.setFromUnitVectors(_FWD, _n);
    _q.multiply(_qSpin.setFromAxisAngle(_FWD, spin));
    _p.set(x + nx * 0.004, y + ny * 0.004, z + nz * 0.004);
    _s.set(size, size, size);
    this.mesh.setMatrixAt(i, _m.compose(_p, _q, _s));
    this.mesh.setColorAt(i, _c.setHex(color));
    this.baseColor[i] = color;
    this.age[i] = 0;
    this.life[i] = life;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  update(dt: number): void {
    let dirty = false;
    for (let i = 0; i < this.n; i++) {
      const a = this.age[i];
      if (a > 1e8) continue;
      const age = (this.age[i] = a + dt);
      if (age >= this.life[i]) { this.mesh.setMatrixAt(i, ZERO_M); this.age[i] = 1e9; dirty = true; continue; }
    }
    if (dirty) this.mesh.instanceMatrix.needsUpdate = true;
  }
  clear(): void { for (let i = 0; i < this.n; i++) { this.mesh.setMatrixAt(i, ZERO_M); this.age[i] = 1e9; } this.mesh.instanceMatrix.needsUpdate = true; }
}
const _qSpin = new THREE.Quaternion();

// ------------------------------------------------------------------------------------ the facade

export interface EffectsStats { smoke: number; debris: number; sparks: number; cases: number; streaks: number }

/** Deterministic cheap random for cosmetic scatter (never used for rules). */
function makeRnd(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Effects {
  readonly group = new THREE.Group();
  readonly debris: CubePool;
  readonly sparks: CubePool;
  readonly cases: CubePool;
  readonly smoke: SmokePool;
  readonly streaks: StreakPool;
  readonly decals: DecalPool;
  /** Muzzle flash: a cross of additive quads plus one shared point light. */
  readonly flash: THREE.Group;
  readonly flashLight: THREE.PointLight;
  private flashAge = 1e9;
  private flashLife = 0.05;
  private emberAge = 1e9;
  /** Multipliers the lab or accessibility options set. */
  settings = { smoke: 1, flash: 1 };
  readonly rnd = makeRnd(1893);
  private readonly flashMats: THREE.MeshBasicMaterial[] = [];

  constructor() {
    this.group.name = 'gunplay_fx';
    this.debris = new CubePool(FX.debrisCap, new THREE.MeshLambertMaterial({ color: 0xffffff }), 9.81, 0.6);
    this.sparks = new CubePool(FX.sparkCap, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 6, 2.5);
    this.cases = new CubePool(FX.caseCap, new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 80, specular: 0x886633 }), 9.81, 0.2);
    this.smoke = new SmokePool(FX.smokeCap);
    this.streaks = new StreakPool(FX.streakCap);
    this.decals = new DecalPool(FX.decalCap);
    this.group.add(this.debris.mesh, this.sparks.mesh, this.cases.mesh, this.streaks.mesh, this.decals.mesh);
    this.flash = new THREE.Group();
    const flashGeo = new THREE.PlaneGeometry(1, 1);
    const flashTex = flashTexture();
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: flashTex, color: 0xffd890, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
      this.flashMats.push(mat);
      const q = new THREE.Mesh(flashGeo, mat);
      if (i === 0) q.rotation.y = Math.PI / 2;
      if (i === 1) q.rotation.z = Math.PI / 2, q.rotation.y = Math.PI / 2;
      if (i === 2) { q.scale.set(0.55, 0.55, 0.55); } // face-on disc, set each frame to face the bore
      this.flash.add(q);
    }
    this.flash.visible = false;
    this.flashLight = new THREE.PointLight(0xffb060, 0, 9, 2);
    this.flash.add(this.flashLight);
  }

  /** Scene-relative smoke needs the floating origin (its attribute holds positions relative to worldRoot). */
  attach(worldRoot: THREE.Object3D, scene: THREE.Scene): void {
    worldRoot.add(this.group);
    scene.add(this.smoke.mesh);
    worldRoot.add(this.flash);
  }

  stats(): EffectsStats {
    return { smoke: this.smoke.count, debris: this.debris.count, sparks: this.sparks.count, cases: this.cases.count, streaks: 0 };
  }

  // ---------------------------------------------------------------- spawners

  /**
   * Muzzle: flash, black-powder smoke (N = 6 + 4 × charge grams, J.3), and the light. `pos`/`dir` world.
   * smokeMult: ammo × weapon (smokeless 0.15). night: 0..1 adds a short ember glow.
   */
  muzzle(pos: Vec3, dir: Vec3, chargeG: number, smokeMult: number, scale: number, night: number): void {
    const r = this.rnd;
    // flash
    this.flash.position.set(pos.x, pos.y, pos.z);
    _v.set(dir.x, dir.y, dir.z);
    this.flash.quaternion.setFromUnitVectors(_NEGZ, _v);
    const s = (0.22 + 0.05 * chargeG) * scale * this.settings.flash;
    const q0 = this.flash.children[0]!, q1 = this.flash.children[1]!, q2 = this.flash.children[2]!;
    q0.scale.set(s * 2.4, s, 1); q0.position.set(0, 0, -s * 0.9);
    q1.scale.set(s * 2.4, s, 1); q1.position.set(0, 0, -s * 0.9);
    q2.scale.set(s * 0.9, s * 0.9, 1); q2.position.set(0, 0, -s * 0.1);
    q0.rotation.x = r() * 3; q1.rotation.x = q0.rotation.x + 1.57;
    this.flash.visible = true;
    this.flashAge = 0;
    this.flashLife = FX.flashS;
    this.flashLight.intensity = 9 * scale * this.settings.flash * (1 + night * 2);
    this.emberAge = night > 0.3 ? 0 : 1e9;
    // smoke: a jet along the bore that slows into the wind, plus a lazy cloud at the muzzle
    const n = Math.round((6 + 4 * chargeG) * smokeMult * this.settings.smoke);
    for (let i = 0; i < n; i++) {
      const jet = r();
      const sp = 2 + 7 * jet;
      const spread = 0.9 + 1.4 * (1 - jet);
      const vx = dir.x * sp + (r() - 0.5) * spread, vy = dir.y * sp + (r() - 0.5) * spread + 0.25, vz = dir.z * sp + (r() - 0.5) * spread;
      const life = FX.smokeLifeMin + r() * (FX.smokeLifeMax - FX.smokeLifeMin);
      const sh = 0.9 + r() * 0.15;
      this.smoke.spawn(pos.x + dir.x * 0.1 * jet, pos.y + dir.y * 0.1 * jet, pos.z + dir.z * 0.1 * jet, vx, vy, vz,
        0.15 + 0.15 * r(), 1.0 + 0.6 * r() + 0.08 * chargeG, 0.32 + 0.16 * r(), life, sh, 0.12 + 0.12 * r(), r);
    }
  }

  /** A brass case flung from the ejection port: right, up and a little back. */
  ejectCase(pos: Vec3, right: Vec3, up: Vec3, back: Vec3, scale = 1, color = 0xc8a040): void {
    const r = this.rnd;
    const sp = 2.2 + r();
    this.cases.spawn(pos.x, pos.y, pos.z,
      right.x * sp + up.x * 1.8 + back.x * 0.6 + (r() - 0.5) * 0.4,
      right.y * sp + up.y * 1.8 + back.y * 0.6 + r() * 0.4,
      right.z * sp + up.z * 1.8 + back.z * 0.6 + (r() - 0.5) * 0.4,
      0.012 * scale, 0.012 * scale, 0.032 * scale, color, FX.caseLife, 30, 0.35, r);
  }

  /** Impact by material (J.5). `dir` is the projectile direction; energy in joules scales the burst. */
  impact(point: Vec3, normal: Vec3, dir: Vec3, material: string, energyJ: number, withDecal: boolean): void {
    const f = fxFor(material), r = this.rnd;
    const e = Math.min(2, Math.max(0.4, Math.sqrt(energyJ / 600)));
    // reflected direction for spray
    const d = dir.x * normal.x + dir.y * normal.y + dir.z * normal.z;
    const rx = dir.x - 2 * d * normal.x, ry = dir.y - 2 * d * normal.y, rz = dir.z - 2 * d * normal.z;
    const nChips = Math.round(f.chips * e);
    for (let i = 0; i < nChips; i++) {
      const sp = f.chipSpeed * (0.5 + r()) * e;
      const bx = normal.x * 0.7 + rx * 0.3 + (r() - 0.5) * 0.9, by = normal.y * 0.7 + ry * 0.3 + r() * 0.8, bz = normal.z * 0.7 + rz * 0.3 + (r() - 0.5) * 0.9;
      const sz = f.chipSize * (0.6 + r() * 0.8);
      const long = material === 'wood' || material === 'hardwood' || material === 'straw' || material === 'hay';
      this.debris.spawn(point.x + normal.x * 0.02, point.y + normal.y * 0.02, point.z + normal.z * 0.02, bx * sp, by * sp, bz * sp,
        sz, long ? sz * 0.5 : sz, long ? sz * 3 : sz, r() < 0.5 ? f.chipColor : f.chipColor2, 1.2 + r() * 1.5, 18, 0.3, r);
    }
    for (let i = 0; i < f.sparks; i++) {
      const sp = 6 + 10 * r();
      this.sparks.spawn(point.x, point.y, point.z, (normal.x * 0.6 + rx * 0.6 + (r() - 0.5)) * sp, (normal.y * 0.6 + ry * 0.6 + r() * 0.6) * sp, (normal.z * 0.6 + rz * 0.6 + (r() - 0.5)) * sp,
        0.012, 0.012, 0.06, r() < 0.5 ? 0xffd070 : 0xfff2c0, 0.12 + r() * 0.18, 0, 0, r);
    }
    const nDust = Math.round(f.dust * e);
    for (let i = 0; i < nDust; i++) {
      const sp = 0.8 + 1.5 * r();
      _c.setHex(f.dustColor);
      const sh = (_c.r + _c.g + _c.b) / 3 / 0.8;
      this.smoke.spawn(point.x + normal.x * 0.05, point.y + normal.y * 0.05, point.z + normal.z * 0.05,
        (normal.x + (r() - 0.5)) * sp, (normal.y + r() * 0.8) * sp, (normal.z + (r() - 0.5)) * sp,
        f.dustSize * 0.4 * e, f.dustSize * 1.6 * e, 0.6, 0.9 + r() * 1.2, sh, 0.05, r);
    }
    if (f.splash) this.splash(point, energyJ);
    if (withDecal && f.decal) this.decals.add(point.x, point.y, point.z, normal.x, normal.y, normal.z, f.decalSize * (0.8 + 0.4 * r()), f.decalColor, material === 'dirt' || material === 'earth' || material === 'terrain' ? 30 : 120, r() * 6.28);
  }

  /** Water: a splash column 0.5–1.2 m by energy, plus a ring of droplets. */
  splash(point: Vec3, energyJ: number): void {
    const r = this.rnd;
    const h = 0.5 + Math.min(0.7, energyJ / 3000);
    for (let i = 0; i < 10; i++) {
      const up = Math.sqrt(2 * 9.81 * h) * (0.6 + 0.4 * r());
      this.debris.spawn(point.x, point.y + 0.02, point.z, (r() - 0.5) * 1.2, up, (r() - 0.5) * 1.2, 0.04, 0.06, 0.04, 0xe8f2f6, 0.9, 4, 0, r);
    }
    for (let i = 0; i < 3; i++) this.smoke.spawn(point.x, point.y + 0.1, point.z, (r() - 0.5), 1.5, (r() - 0.5), 0.2, 0.7, 0.5, 0.8, 1.1, 0.0, r);
  }

  /** A ricochet: bright sparks along the new direction. */
  ricochet(point: Vec3, newDir: Vec3): void {
    const r = this.rnd;
    for (let i = 0; i < 6; i++) {
      const sp = 10 + 12 * r();
      this.sparks.spawn(point.x, point.y, point.z, (newDir.x + (r() - 0.5) * 0.5) * sp, (newDir.y + (r() - 0.5) * 0.5) * sp, (newDir.z + (r() - 0.5) * 0.5) * sp,
        0.01, 0.01, 0.09, 0xfff0b0, 0.15 + r() * 0.15, 0, 0, r);
    }
  }

  /** Toy hit on a figure (J.1): paint chips in the clothing colour and a small dark-red puff. */
  figureHit(point: Vec3, dir: Vec3, clothing: number): void {
    const r = this.rnd;
    for (let i = 0; i < 7; i++) {
      const sp = 1.5 + 2.5 * r();
      this.debris.spawn(point.x, point.y, point.z, (-dir.x * 0.4 + (r() - 0.5)) * sp, (0.6 + r() * 0.6) * sp, (-dir.z * 0.4 + (r() - 0.5)) * sp,
        0.03, 0.03, 0.03, i < 5 ? clothing : 0xe9dcc0, 1.4 + r(), 14, 0.25, r);
    }
    this.smoke.spawn(point.x, point.y, point.z, dir.x * 0.5, 0.3, dir.z * 0.5, 0.12, 0.45, 0.55, 0.5, 0.55, 0.05, r);
  }

  /** Glass bottle burst: many green and clear shards plus a little spray. */
  shatter(point: Vec3, dir: Vec3, color = 0x4f8a4a): void {
    const r = this.rnd;
    for (let i = 0; i < 18; i++) {
      const sp = 1.5 + 4 * r();
      this.debris.spawn(point.x, point.y, point.z, (dir.x * 0.6 + (r() - 0.5) * 1.4) * sp, (r() * 1.2) * sp, (dir.z * 0.6 + (r() - 0.5) * 1.4) * sp,
        0.02 + 0.03 * r(), 0.005 + 0.01 * r(), 0.02 + 0.03 * r(), r() < 0.7 ? color : 0xcfe8e0, 1.5 + r() * 1.5, 25, 0.25, r);
    }
  }

  // ---------------------------------------------------------------- per frame

  /** Advance on world time. `streaks` writes this frame's projectile streaks via addStreak between begin/end. */
  update(dt: number, ground: (x: number, z: number) => number, originX: number, originZ: number, light: THREE.Color): void {
    this.debris.update(dt, ground);
    this.sparks.update(dt, ground);
    this.cases.update(dt, ground);
    this.smoke.update(dt, originX, originZ);
    this.decals.update(dt);
    (this.smoke.material.uniforms.uLight!.value as THREE.Color).copy(light);
    // flash: full for its life, then gone (2 frames at 60 Hz); ember glow at night for 0.5 s
    this.flashAge += dt;
    if (this.flash.visible) {
      const t = this.flashAge / this.flashLife;
      if (t >= 1) {
        for (const c of this.flash.children) if (c !== this.flashLight) c.visible = false;
      } else for (const c of this.flash.children) c.visible = true;
      this.emberAge += dt;
      const ember = this.emberAge < 0.5 ? (1 - this.emberAge / 0.5) * 0.35 : 0;
      this.flashLight.intensity = t < 1 ? this.flashLight.intensity : 9 * ember;
      if (t >= 1 && ember <= 0) { this.flash.visible = false; this.flashLight.intensity = 0; }
    }
  }

  beginStreaks(): void { this.streaks.begin(); }
  addStreak(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, golden: boolean, alpha: number): void {
    this.streaks.add(x0, y0, z0, x1, y1, z1, golden ? 0.02 : 0.012, golden ? 0xffc040 : 0xfff4d8, golden ? 1.4 : alpha);
  }
  endStreaks(): void { this.streaks.end(); }

  clear(): void { this.decals.clear(); }
}

function flashTexture(): THREE.Texture {
  const size = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,235,1)');
  g.addColorStop(0.25, 'rgba(255,220,120,0.9)');
  g.addColorStop(0.6, 'rgba(255,140,40,0.35)');
  g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}
