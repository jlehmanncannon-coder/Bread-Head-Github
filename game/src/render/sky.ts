/**
 * Sky, light and atmosphere for the game. Public API unchanged (group, sun, hemi, fog, sunDir, update).
 *
 * By default it runs the atmosphere director (src/render/atmosphere/): a gradient dome with sun,
 * moon phases and stars, drifting block clouds with ground shadows, key/fill/rim light from the
 * recipe in design/art.md, a fitted soft shadow, aerial perspective, valley fog, particles and
 * weather. `?sky=0` restores the original simple sky below.
 *
 * Extra API (additive): `setWeather(id, transition_s)`, `setMoonPhase(0..1)`, `attach(terrain, origin)`,
 * `atmosphere` (the director, null with sky=0), `options`.
 */
import * as THREE from 'three';
import { daylight, sunDirection } from '../sim/dayNight';
import { clamp, smoothstep } from '../sim/math';
import type { Terrain } from '../sim/terrain';
import type { FloatingOrigin } from '../sim/origin';
import { ATMO, atmosphere as shared } from './atmosphere/shared';
import { Atmosphere } from './atmosphere/atmosphere';
import { currentArtOptions, type ArtOptions } from './atmosphere/options';
import type { Grade } from './post/postChain';

const C = (hex: number) => new THREE.Color(hex);
/** Legacy keyframes by sun elevation (sin of altitude), used with sky=0. */
const KEYS = [
  { e: -0.35, zenith: C(0x07102a), horizon: C(0x1a2a4a), sun: C(0x6677aa), sunI: 0.0, hemiSky: C(0x3a4c80), hemiGround: C(0x1a1c26), hemiI: 0.75 },
  { e: -0.08, zenith: C(0x1e2a5a), horizon: C(0x7a5470), sun: C(0xff7744), sunI: 0.0, hemiSky: C(0x6060a0), hemiGround: C(0x3a2a26), hemiI: 0.8 },
  { e: 0.06, zenith: C(0x4a6fb0), horizon: C(0xf0a070), sun: C(0xffa060), sunI: 1.2, hemiSky: C(0xa8b4d8), hemiGround: C(0x7a5a40), hemiI: 1.1 },
  { e: 0.3, zenith: C(0x4a8ad8), horizon: C(0xbcd6ea), sun: C(0xfff0d8), sunI: 2.4, hemiSky: C(0xc8dcf0), hemiGround: C(0x9a8060), hemiI: 1.45 },
  { e: 1.0, zenith: C(0x3f7fd6), horizon: C(0xc4dcec), sun: C(0xfff8ec), sunI: 2.8, hemiSky: C(0xd4e4f4), hemiGround: C(0xa08868), hemiI: 1.55 },
];

function sampleKeys(e: number) {
  let i = 0;
  while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = clamp((e - a.e) / (b.e - a.e), 0, 1);
  return {
    zenith: a.zenith.clone().lerp(b.zenith, t), horizon: a.horizon.clone().lerp(b.horizon, t),
    sun: a.sun.clone().lerp(b.sun, t), sunI: a.sunI + (b.sunI - a.sunI) * t,
    hemiSky: a.hemiSky.clone().lerp(b.hemiSky, t), hemiGround: a.hemiGround.clone().lerp(b.hemiGround, t), hemiI: a.hemiI + (b.hemiI - a.hemiI) * t,
  };
}

const vert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // at the far plane
}`;
const frag = /* glsl */ `
uniform vec3 zenith; uniform vec3 horizon; uniform vec3 sunColor; uniform vec3 sunDir; uniform vec3 moonDir;
uniform float night;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizon, zenith, pow(h, 0.55));
  col = mix(col, horizon * 0.9, smoothstep(0.0, -0.2, d.y));
  float s = max(dot(d, sunDir), 0.0);
  col += sunColor * (pow(s, 900.0) * 6.0 + pow(s, 12.0) * 0.18) * (1.0 - night);
  float m = max(dot(d, moonDir), 0.0);
  col += vec3(0.85, 0.9, 1.0) * (smoothstep(0.9993, 0.9996, m) * 0.9 + pow(m, 40.0) * 0.06) * night;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export class Sky {
  readonly group = new THREE.Group();
  readonly sun = new THREE.DirectionalLight(0xffffff, 2);
  readonly hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  /** Shadowless fill from the anti-sun side (atmosphere only). */
  readonly fill = new THREE.DirectionalLight(0xffffff, 0);
  readonly fog: THREE.FogExp2;
  readonly sunDir = new THREE.Vector3();
  readonly options: ArtOptions;
  /** The atmosphere director, or null with sky=0. */
  readonly atmosphere: Atmosphere | null = null;
  /** Post grade the atmosphere fills each frame (set by the game when the post chain is on). */
  grade: Grade | null = null;
  pixelRatio = 1;
  private dome: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> | null = null;
  private stars: THREE.Points | null = null;
  private tmp = { x: 0, y: 0, z: 0 };
  private lastNow = -1;

  constructor(scene: THREE.Scene, fogDensity = 0.00017, options: ArtOptions = currentArtOptions()) {
    this.options = options;
    this.fog = new THREE.FogExp2(0xbcd6ea, fogDensity);
    scene.fog = this.fog;
    this.sun.castShadow = true;
    this.sun.name = 'sun';
    this.fill.name = 'fill';
    if (options.sky) {
      this.atmosphere = new Atmosphere({ sun: this.sun, hemi: this.hemi, fill: this.fill }, options);
      this.group.add(this.atmosphere.group);
      scene.add(this.group, this.sun, this.sun.target, this.hemi, this.fill, this.fill.target);
      return;
    }
    ATMO[3] = 0;
    shared.enabled = false;
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: {
        zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunColor: { value: new THREE.Color() },
        sunDir: { value: new THREE.Vector3(0, 1, 0) }, moonDir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 },
      },
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), mat);
    this.dome.renderOrder = -1000;
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    const n = 1400, pos = new Float32Array(n * 3);
    let seed = 12345;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2;
      const y = Math.abs(u) * 0.95 + 0.05, r = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(th) * r * 900; pos[i * 3 + 1] = y * 900; pos[i * 3 + 2] = Math.sin(th) * r * 900;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, depthWrite: false, depthTest: false, fog: false }));
    this.stars.renderOrder = -999;
    this.stars.frustumCulled = false;
    this.group.add(this.stars);

    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 400;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.03;
    scene.add(this.group, this.sun, this.sun.target, this.hemi);
  }

  /** Give the atmosphere the terrain (region moods, valley fog) and the floating origin (world-anchored clouds). */
  attach(terrain: Terrain, origin: FloatingOrigin): void { this.atmosphere?.attach(terrain, origin); }

  /** Weather visuals by id (data/nature/weather.json states). Returns false for an unknown id or with sky=0. */
  setWeather(id: string, transition_s = 20): boolean { return this.atmosphere?.setWeather(id, transition_s) ?? false; }

  /** Moon phase 0..1 (0 new, 0.5 full). */
  setMoonPhase(phase: number): void { this.atmosphere?.setMoonPhase(phase); }

  /** Update for time of day; `focus` is the local-space point the shadow frustum follows. */
  update(hours: number, camera: THREE.Camera, focus: THREE.Vector3): void {
    const d = sunDirection(hours, this.tmp);
    this.sunDir.set(d.x, d.y, d.z);
    if (this.atmosphere) {
      const now = performance.now();
      const dt = this.lastNow < 0 ? 0 : Math.min(0.25, (now - this.lastNow) / 1000);
      this.lastNow = now;
      this.atmosphere.update(hours, camera as THREE.PerspectiveCamera, focus, dt, this.grade, this.pixelRatio);
      this.fog.color.copy(shared.hazeColor);
      return;
    }
    const e = d.y;
    const k = sampleKeys(e);
    const night = 1 - daylight(hours);
    const u = this.dome!.material.uniforms;
    u.zenith.value.copy(k.zenith);
    u.horizon.value.copy(k.horizon);
    u.sunColor.value.copy(k.sun);
    u.sunDir.value.copy(this.sunDir);
    u.moonDir.value.set(-d.x, -d.y, -d.z);
    u.night.value = night;
    this.fog.color.copy(k.horizon);
    (this.stars!.material as THREE.PointsMaterial).color.setScalar(smoothstep(0.3, 0.9, night));
    this.stars!.visible = night > 0.3;
    this.stars!.rotation.y = hours * 0.05;
    this.group.position.copy(camera.position);

    const moonUp = -d.y;
    if (e > -0.02) {
      this.sun.color.copy(k.sun);
      this.sun.intensity = k.sunI * smoothstep(-0.02, 0.08, e);
      this.sun.position.copy(focus).addScaledVector(this.sunDir, 150);
    } else {
      this.sun.color.setRGB(0.55, 0.65, 0.95);
      this.sun.intensity = 0.9 * smoothstep(0.0, 0.25, moonUp);
      this.sun.position.copy(focus).addScaledVector(this.sunDir, -150);
    }
    this.sun.target.position.copy(focus);
    this.sun.target.updateMatrixWorld();
    this.hemi.color.copy(k.hemiSky);
    this.hemi.groundColor.copy(k.hemiGround);
    this.hemi.intensity = k.hemiI;
  }
}
