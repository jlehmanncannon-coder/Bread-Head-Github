/**
 * Camera-near particles, each one draw call, wrapped in a box that follows the camera so they stay
 * fixed in the world as you move: motes (pollen and dust by day, fireflies at night), rain streaks,
 * snow and blowing dust. Hidden (zero cost) when their amount is 0.
 */
import * as THREE from 'three';

const wrapGLSL = /* glsl */ `
uniform vec3 uCam; uniform float uTime; uniform float uBox; uniform vec3 uVel; uniform float uAmount;
vec3 wrapPos(vec3 base, vec3 vel) {
  vec3 p = base * uBox + vel * uTime;
  return uCam + mod(p - uCam + 0.5 * uBox, uBox) - 0.5 * uBox;
}`;

const pointVert = /* glsl */ `
${wrapGLSL}
attribute vec4 aRnd;
uniform float uSize; uniform float uPx; uniform float uFlicker;
varying float vA; varying float vR;
void main() {
  vec3 vel = uVel * (0.7 + 0.6 * aRnd.w) + vec3(sin(uTime * (0.4 + aRnd.x) + aRnd.y * 6.28), cos(uTime * (0.3 + aRnd.z) + aRnd.x * 6.28), sin(uTime * 0.5 + aRnd.z * 6.28)) * 0.25 * (1.0 - uFlicker * 0.5);
  vec3 wp = wrapPos(aRnd.xyz, vec3(0.0)) + vel * 0.0;
  wp = uCam + mod(aRnd.xyz * uBox + vel * uTime - uCam + 0.5 * uBox, uBox) - 0.5 * uBox;
  vec4 mv = modelViewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = length(wp - uCam);
  float edge = 1.0 - smoothstep(uBox * 0.3, uBox * 0.5, d);
  float on = step(aRnd.w, uAmount);
  float blink = mix(1.0, smoothstep(0.55, 1.0, sin(uTime * (1.3 + aRnd.x * 1.7) + aRnd.y * 40.0)), uFlicker);
  vA = edge * on * blink;
  vR = aRnd.z;
  gl_PointSize = clamp(uSize * uPx * (0.6 + aRnd.z * 0.8) * 60.0 / max(-mv.z, 0.5), 1.0, 24.0 * uPx);
}`;
const pointFrag = /* glsl */ `
uniform vec3 uColor; uniform float uAlpha; uniform float uSquare;
varying float vA; varying float vR;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float round = smoothstep(0.5, 0.2, length(c));
  float sq = step(max(abs(c.x), abs(c.y)), 0.42);
  float a = mix(round, sq, uSquare) * vA * uAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor * (0.85 + 0.3 * vR), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const rainVert = /* glsl */ `
${wrapGLSL}
attribute vec4 aRnd; attribute float aEnd;
varying float vA;
void main() {
  vec3 vel = uVel * (0.85 + 0.3 * aRnd.w);
  vec3 wp = uCam + mod(aRnd.xyz * uBox + vel * uTime - uCam + 0.5 * uBox, uBox) - 0.5 * uBox;
  wp -= vel * 0.045 * aEnd;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  float d = length(wp - uCam);
  vA = (1.0 - smoothstep(uBox * 0.3, uBox * 0.5, d)) * step(aRnd.w, uAmount) * (1.0 - aEnd * 0.7);
}`;
const rainFrag = /* glsl */ `
uniform vec3 uColor; uniform float uAlpha;
varying float vA;
void main() {
  gl_FragColor = vec4(uColor, vA * uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function rnd4(n: number, seed: number): Float32Array {
  const a = new Float32Array(n * 4);
  let s = seed;
  for (let i = 0; i < a.length; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647; }
  return a;
}

type PMat = THREE.ShaderMaterial;
function pointsField(n: number, seed: number, box: number, opts: { size: number; color: number; alpha: number; additive: boolean; square?: number }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd4(n, seed), 4));
  const m = new THREE.ShaderMaterial({
    vertexShader: pointVert, fragmentShader: pointFrag, transparent: true, depthWrite: false, fog: false,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uBox: { value: box }, uVel: { value: new THREE.Vector3() },
      uAmount: { value: 0 }, uSize: { value: opts.size }, uPx: { value: 1 }, uFlicker: { value: 0 },
      uColor: { value: new THREE.Color(opts.color) }, uAlpha: { value: opts.alpha }, uSquare: { value: opts.square ?? 0 },
    },
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.visible = false;
  return p;
}

export class Particles {
  readonly group = new THREE.Group();
  readonly motes: THREE.Points<THREE.BufferGeometry, PMat>;
  readonly snow: THREE.Points<THREE.BufferGeometry, PMat>;
  readonly dust: THREE.Points<THREE.BufferGeometry, PMat>;
  readonly rain: THREE.LineSegments<THREE.BufferGeometry, PMat>;
  private t = 0;

  constructor(scale = 1) {
    this.group.name = 'atmosphere_particles';
    this.motes = pointsField(Math.round(500 * scale), 777, 36, { size: 0.05, color: 0xfff0c0, alpha: 0.85, additive: true });
    this.snow = pointsField(Math.round(5000 * scale), 991, 40, { size: 0.09, color: 0xffffff, alpha: 0.95, additive: false, square: 1 });
    this.dust = pointsField(Math.round(3500 * scale), 313, 40, { size: 0.12, color: 0xc8935a, alpha: 0.55, additive: false, square: 1 });
    const n = Math.round(6000 * scale);
    const g = new THREE.BufferGeometry();
    const r = rnd4(n, 4242), rr = new Float32Array(n * 8), end = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { rr.set(r.subarray(i * 4, i * 4 + 4), i * 8); rr.set(r.subarray(i * 4, i * 4 + 4), i * 8 + 4); end[i * 2 + 1] = 1; }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aRnd', new THREE.BufferAttribute(rr, 4));
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    this.rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({
      vertexShader: rainVert, fragmentShader: rainFrag, transparent: true, depthWrite: false, fog: false,
      uniforms: {
        uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uBox: { value: 34 }, uVel: { value: new THREE.Vector3(0, -11, 0) },
        uAmount: { value: 0 }, uColor: { value: new THREE.Color(0x9fb3c8) }, uAlpha: { value: 0.45 },
      },
    }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    this.group.add(this.motes, this.snow, this.dust, this.rain);
  }

  /**
   * @param cam camera position (local), `dt` seconds, wind m/s (x, z)
   * @param look amounts 0..1 and colours (linear) for this frame
   */
  update(cam: THREE.Vector3, dt: number, windX: number, windZ: number, pixelRatio: number, look: {
    motes: number; moteColor: THREE.Color; fireflies: number; rain: number; snow: number; dust: number; dustColor: THREE.Color; lightColor: THREE.Color;
  }): void {
    this.t += dt;
    const set = (o: THREE.Points<THREE.BufferGeometry, PMat> | THREE.LineSegments<THREE.BufferGeometry, PMat>, amount: number, vel: [number, number, number]) => {
      const u = o.material.uniforms;
      u.uCam.value.copy(cam); u.uTime.value = this.t; u.uAmount.value = amount; u.uVel.value.set(vel[0], vel[1], vel[2]);
      if (u.uPx) u.uPx.value = pixelRatio;
      o.visible = amount > 0.005;
    };
    // motes: pollen glints by day, fireflies at night (blinking)
    const ff = look.fireflies;
    const mu = this.motes.material.uniforms;
    mu.uFlicker.value = ff > look.motes ? 1 : 0;
    if (ff > look.motes) { mu.uColor.value.setRGB(1.6, 1.8, 0.4); mu.uSize.value = 0.07; mu.uAlpha.value = 1; }
    else { mu.uColor.value.copy(look.moteColor).multiply(look.lightColor); mu.uSize.value = 0.05; mu.uAlpha.value = 0.8; }
    set(this.motes, Math.max(look.motes, ff), [windX * 0.15, 0.05, windZ * 0.15]);
    set(this.snow, look.snow, [windX * 0.6, -1.3, windZ * 0.6]);
    this.snow.material.uniforms.uColor.value.copy(look.lightColor).multiplyScalar(0.9);
    set(this.dust, look.dust, [windX * 1.4, 0.2, windZ * 1.4]);
    this.dust.material.uniforms.uColor.value.copy(look.dustColor);
    set(this.rain, look.rain, [windX * 0.35, -11, windZ * 0.35]);
    this.rain.material.uniforms.uColor.value.copy(look.lightColor).multiplyScalar(0.55);
  }
}
