/**
 * Chunky drifting clouds: one InstancedMesh of boxes built from the shared cloud field
 * (shared.ts `cloudDensity`), so the boxes in the sky and the cloud shadows on the ground agree.
 * Each cloudy cell becomes a slab plus stepped tiers on its thickest cells; slab sizes and offsets
 * are jittered so the result reads as hand-stacked blocks, not a grid.
 */
import * as THREE from 'three';
import { atmoHash, cloudDensity, coverageThreshold } from './shared';
import { SKY_GLSL, type SkyUniforms } from './skyDome';

const vert = /* glsl */ `
attribute float aSeed;
varying vec3 vN; varying vec3 vRel; varying float vSeed; varying float vY;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 wp = m * vec4(position, 1.0);
  vN = normalize(mat3(m) * normal);
  vRel = wp.xyz - cameraPosition;
  vSeed = aSeed;
  vY = position.y + 0.5;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const frag = /* glsl */ `
${SKY_GLSL}
uniform float uSunI; uniform vec3 uKeyDir; uniform float uFadeK; uniform float uR; uniform vec3 uShade; uniform float uDark;
varying vec3 vN; varying vec3 vRel; varying float vSeed; varying float vY;
void main() {
  vec3 n = normalize(vN);
  float dist = length(vRel);
  vec3 dir = vRel / dist;
  float sunUp = smoothstep(-0.14, 0.04, uSunDir.y);
  float lowSun = 1.0 - smoothstep(0.05, 0.4, uSunDir.y);
  float ndl = dot(n, uSunDir);
  // painted three-value shading: top, sun side, shade side
  vec3 lit = uSunColor * (0.5 + 0.5 * max(ndl, 0.0)) * (0.55 + 0.45 * uSunI / 3.0) * sunUp;
  vec3 sky = mix(uHorizon * 0.9, uZenith * 0.6 + uHorizon * 0.55, n.y * 0.5 + 0.5);
  vec3 shade = mix(sky, uShade, 0.35);
  float facing = max(ndl, 0.0) * sunUp + max(n.y, 0.0) * 0.55 * sunUp;
  vec3 col = mix(shade * 1.0 + uSunColor * 0.12 * sunUp, lit * 1.25 + sky * 0.3, clamp(facing, 0.0, 1.0));
  // low sun lights the undersides and the sun-facing flanks with its colour
  col += uSunColor * lowSun * sunUp * (max(-n.y, 0.0) * 0.35 + max(ndl, 0.0) * 0.4);
  // night: moonlit, cool and dim
  float mdl = max(dot(n, uKeyDir), 0.0);
  vec3 night = uZenith * 1.3 + uHorizon * 0.35 + vec3(0.05, 0.055, 0.07) * mdl * max(n.y + 0.3, 0.0);
  col = mix(col, night, uNight);
  // bottoms a little darker, per-block value jitter
  col *= mix(0.86, 1.04, vY) * mix(0.95 + vSeed * 0.08, 1.0, step(n.y, -0.5));
  col *= 1.0 - uDark;
  // dissolve into the sky with distance and near the horizon
  float f = 1.0 - exp(-max(dist - 2500.0, 0.0) * uFadeK);
  f = max(f, smoothstep(uR * 0.55, uR * 0.95, length(vRel.xz)));
  f = max(f, 1.0 - smoothstep(0.0, 0.07, dir.y));
  col = mix(col, skyColor(dir), clamp(f, 0.0, 1.0) * 0.85);
  gl_FragColor = vec4(col + vec3(0.6, 0.65, 0.8) * uFlash * 0.6, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export interface CloudOptions { cell: number; radius: number; height: number; maxInstances: number }

export class Clouds {
  readonly mesh: THREE.InstancedMesh<THREE.BoxGeometry, THREE.ShaderMaterial>;
  readonly material: THREE.ShaderMaterial;
  private seeds: THREE.InstancedBufferAttribute;
  private anchorX = Infinity;
  private anchorZ = Infinity;
  private builtCoverage = -1;
  lastBuildMs = 0;
  count = 0;

  constructor(sky: SkyUniforms, readonly opt: CloudOptions) {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.material = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, fog: false,
      uniforms: {
        ...(sky as unknown as Record<string, THREE.IUniform>),
        uSunI: { value: 3 }, uKeyDir: { value: new THREE.Vector3(0, 1, 0) }, uFadeK: { value: 0.00007 }, uR: { value: opt.radius },
        uShade: { value: new THREE.Color(0.3, 0.35, 0.5) }, uDark: { value: 0 },
      },
    });
    this.mesh = new THREE.InstancedMesh(geo, this.material, opt.maxInstances);
    this.seeds = new THREE.InstancedBufferAttribute(new Float32Array(opt.maxInstances), 1);
    geo.setAttribute('aSeed', this.seeds);
    this.mesh.name = 'clouds';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.count = 0;
    this.mesh.renderOrder = -500;
  }

  /**
   * Place the clouds. `camWX/camWZ` are absolute world metres, `offX/offZ` the drift of the field,
   * `originX/originZ` the floating origin (the mesh lives in origin-relative space).
   */
  update(camWX: number, camWZ: number, offX: number, offZ: number, coverage: number, originX: number, originZ: number): void {
    const cell = this.opt.cell;
    const qx = (camWX - offX) / cell, qz = (camWZ - offZ) / cell;
    const ax = Math.round(qx / 4) * 4, az = Math.round(qz / 4) * 4;
    if (ax !== this.anchorX || az !== this.anchorZ || Math.abs(coverage - this.builtCoverage) > 0.02) {
      this.rebuild(ax, az, coverage);
    }
    // field cell (ax, az) sits at world anchor * cell + offset
    this.mesh.position.set(ax * cell + offX - originX, this.opt.height, az * cell + offZ - originZ);
    this.mesh.updateMatrix();
    this.mesh.visible = this.count > 0;
  }

  private rebuild(ax: number, az: number, coverage: number): void {
    const t0 = performance.now();
    this.anchorX = ax; this.anchorZ = az; this.builtCoverage = coverage;
    const cell = this.opt.cell, n = Math.ceil(this.opt.radius / cell);
    const thr = coverageThreshold(coverage);
    const m = new THREE.Matrix4();
    const seeds = this.seeds.array as Float32Array;
    let k = 0;
    const max = this.opt.maxInstances;
    const put = (x: number, y: number, z: number, sx: number, sy: number, sz: number, seed: number) => {
      if (k >= max) return;
      m.makeScale(sx, sy, sz);
      m.setPosition(x, y, z);
      this.mesh.setMatrixAt(k, m);
      seeds[k] = seed;
      k++;
    };
    if (coverage > 0.01) {
      for (let j = -n; j <= n; j++) {
        for (let i = -n; i <= n; i++) {
          if (i * i + j * j > n * n) continue;
          const cx = ax + i, cz = az + j;
          const d = cloudDensity(cx + 0.5, cz + 0.5);
          if (d <= thr) continue;
          const thick = Math.min(1, (d - thr) / Math.max(0.05, 1 - thr) * 1.8);
          const h1 = atmoHash(cx * 3 + 1, cz * 5 + 2), h2 = atmoHash(cx * 7 + 3, cz * 2 + 9), h3 = atmoHash(cx + 11, cz * 13 + 4);
          const x = (i + 0.5 + (h1 - 0.5) * 0.3) * cell, z = (j + 0.5 + (h2 - 0.5) * 0.3) * cell;
          const sxy = cell * (1.0 + h3 * 0.35);
          // clusters sit at different altitudes; thin edges still read as blocks, centres tower
          const lift = (atmoHash(Math.floor(cx / 6), Math.floor(cz / 6)) - 0.5) * 220;
          const height = 110 + thick * 360 + h1 * 60;
          const base = lift - thick * 40 + (h2 - 0.5) * 40;
          put(x, base + height / 2, z, sxy, height, cell * (1.0 + h1 * 0.3), h1);
          if (thick > 0.3) {
            const th = 80 + thick * 300 * (0.6 + h2 * 0.4);
            put(x + (h3 - 0.5) * cell * 0.3, base + height + th / 2, z + (h1 - 0.5) * cell * 0.3, cell * (0.55 + h2 * 0.25), th, cell * (0.55 + h3 * 0.25), h2);
          }
          if (thick > 0.7) {
            const th = 60 + thick * 200;
            put(x + (h2 - 0.5) * cell * 0.2, base + height + 160 + th / 2, z, cell * 0.38, th, cell * 0.4, h3);
          }
        }
      }
    }
    this.count = k;
    this.mesh.count = k;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.seeds.needsUpdate = true;
    this.lastBuildMs = performance.now() - t0;
  }
}
