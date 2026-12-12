/**
 * Sky dome (horizon-to-zenith gradient that matches the terrain haze, sun disc and glow, moon with
 * phases) and a star field that fades in at night. Colours are linear HDR; the post chain tone maps.
 */
import * as THREE from 'three';

/** Uniforms shared by the dome, the clouds and anything else that needs the sky colour. */
export function makeSkyUniforms() {
  return {
    uZenith: { value: new THREE.Color(0.05, 0.2, 0.6) },
    uHorizon: { value: new THREE.Color(0.7, 0.8, 0.9) },
    uSunHaze: { value: new THREE.Color(1, 0.8, 0.6) },
    uSunColor: { value: new THREE.Color(1, 1, 1) },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uMoonDir: { value: new THREE.Vector3(0, -1, 0) },
    uNight: { value: 0 },
    uMoonPhase: { value: 0.6 },
    uOvercast: { value: 0 },
    uFlash: { value: 0 },
    uTime: { value: 0 },
  };
}
export type SkyUniforms = ReturnType<typeof makeSkyUniforms>;

/** GLSL: the sky colour in a direction. Needs the uniforms above. */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunHaze; uniform vec3 uSunColor;
uniform vec3 uSunDir; uniform vec3 uMoonDir; uniform float uNight; uniform float uMoonPhase;
uniform float uOvercast; uniform float uFlash; uniform float uTime;
vec3 skyColor(vec3 d) {
  float mu = max(dot(d, uSunDir), 0.0);
  vec3 hor = mix(uHorizon, uSunHaze, pow(mu, 6.0));
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(hor, uZenith, pow(h, 0.5));
  // a broad warm glow on the sun side when the sun is low, strongest a little above the horizon
  float low = 1.0 - smoothstep(0.0, 0.45, uSunDir.y + 0.08);
  col += uSunHaze * pow(mu, 3.0) * 0.45 * low * smoothstep(0.0, 0.06, h) * (1.0 - h);
  // the opposite horizon turns rosy at dusk (the earth's shadow band sits just under it)
  float anti = max(dot(d, -uSunDir), 0.0);
  col = mix(col, col * vec3(1.08, 0.92, 1.05), low * pow(anti, 2.0) * smoothstep(0.02, 0.2, h) * (1.0 - uNight));
  // overcast flattens the gradient toward a grey
  vec3 grey = vec3(dot(hor, vec3(0.3, 0.5, 0.2))) * vec3(0.92, 0.96, 1.02);
  col = mix(col, mix(grey, grey * 0.85, h), uOvercast);
  col = mix(col, hor * 0.94, smoothstep(0.0, -0.12, d.y));
  return col + vec3(0.6, 0.65, 0.8) * uFlash;
}
`;

const domeVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const domeFrag = /* glsl */ `
${SKY_GLSL}
varying vec3 vDir;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 d = normalize(vDir);
  vec3 col = skyColor(d);
  float day = 1.0 - uNight;
  // sun: a big stylised disc with a hot core and a soft aureole
  float mu = dot(d, uSunDir);
  float above = smoothstep(-0.02, 0.01, d.y);
  float disc = smoothstep(0.99935, 0.99955, mu);
  float aure = pow(max(mu, 0.0), 900.0) * 2.5 + pow(max(mu, 0.0), 90.0) * 0.35;
  float sunVis = (1.0 - uOvercast * 0.85) * above;
  col += uSunColor * (disc * 14.0 + aure) * sunVis * smoothstep(-0.12, 0.0, uSunDir.y);
  // moon: phase-lit sphere with a few painted maria; dark side shows faint earthshine
  vec3 m = normalize(uMoonDir);
  float mmu = dot(d, m);
  float R = 0.022;
  if (mmu > cos(R * 1.6) && uNight > 0.01) {
    vec3 up = abs(m.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 rx = normalize(cross(up, m)), ry = cross(m, rx);
    vec2 uv = vec2(dot(d, rx), dot(d, ry)) / R;
    float r2 = dot(uv, uv);
    float a = uMoonPhase * 6.2831853;
    vec3 L = vec3(sin(a), 0.0, -cos(a));
    float halo = exp(-r2 * 0.5) * 0.06;
    if (r2 < 1.0) {
      vec3 n = vec3(uv, sqrt(1.0 - r2));
      float lit = smoothstep(-0.04, 0.08, dot(n, L));
      vec2 g = floor((uv + 1.0) * 4.0);
      float maria = step(0.72, h21(g)) * 0.22 + step(0.86, h21(g + 7.0)) * 0.12;
      vec3 mc = vec3(1.0, 0.96, 0.86) * (1.0 - maria);
      vec3 moon = mix(col * 1.15 + vec3(0.012, 0.014, 0.02), mc * 2.4, lit);
      col = mix(col, moon, smoothstep(1.0, 0.94, r2) * uNight * (1.0 - uOvercast * 0.9));
    }
    col += vec3(0.7, 0.78, 1.0) * halo * uNight * (0.3 + 0.7 * sin(uMoonPhase * 3.14159)) * (1.0 - uOvercast);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const starVert = /* glsl */ `
attribute float aMag; attribute float aTint;
uniform float uTime; uniform float uFade; uniform float uPx;
varying float vA; varying float vTint;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w * 0.99999;
  float tw = 0.75 + 0.25 * sin(uTime * (1.5 + aTint * 3.0) + aMag * 40.0);
  float horizon = smoothstep(0.0, 0.25, normalize(position).y);
  vA = uFade * aMag * tw * horizon;
  vTint = aTint;
  gl_PointSize = uPx * (1.0 + aMag * 1.6);
}`;
const starFrag = /* glsl */ `
varying float vA; varying float vTint;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = smoothstep(1.0, 0.2, r) * vA;
  vec3 col = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.85, 0.65), vTint) * 1.6;
  gl_FragColor = vec4(col * a, a);
  #include <colorspace_fragment>
}`;

export class SkyDome {
  readonly group = new THREE.Group();
  readonly dome: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  readonly stars: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor(readonly uniforms: SkyUniforms, starCount = 2200) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: domeVert, fragmentShader: domeFrag, uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat);
    this.dome.name = 'sky_dome';
    this.dome.renderOrder = -1000;
    this.dome.frustumCulled = false;
    this.group.add(this.dome);

    const pos = new Float32Array(starCount * 3), mag = new Float32Array(starCount), tint = new Float32Array(starCount);
    let seed = 12345;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < starCount; i++) {
      const y = rnd() * 0.97 + 0.03, th = rnd() * Math.PI * 2, r = Math.sqrt(1 - y * y);
      // a faint band of extra stars, like a galaxy across the sky
      const band = i % 3 === 0;
      const yy = band ? Math.min(0.98, Math.abs(Math.sin(th) * 0.55 + (rnd() - 0.5) * 0.12) + 0.03) : y;
      const rr = Math.sqrt(1 - yy * yy);
      pos[i * 3] = Math.cos(th) * (band ? rr : r) * 900; pos[i * 3 + 1] = yy * 900; pos[i * 3 + 2] = Math.sin(th) * (band ? rr : r) * 900;
      mag[i] = Math.pow(rnd(), 5) * 0.9 + 0.1;
      tint[i] = rnd();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
    sg.setAttribute('aTint', new THREE.BufferAttribute(tint, 1));
    const smat = new THREE.ShaderMaterial({
      vertexShader: starVert, fragmentShader: starFrag,
      uniforms: { uTime: uniforms.uTime, uFade: { value: 0 }, uPx: { value: 2.0 } },
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false,
    });
    this.stars = new THREE.Points(sg, smat);
    this.stars.name = 'sky_stars';
    this.stars.renderOrder = -999;
    this.stars.frustumCulled = false;
    this.group.add(this.stars);
  }

  update(camera: THREE.Camera, night: number, overcast: number, hours: number, pixelRatio: number): void {
    this.group.position.copy(camera.position);
    const fade = Math.max(0, Math.min(1, (night - 0.35) / 0.5)) * (1 - overcast * 0.95);
    this.stars.material.uniforms.uFade.value = fade;
    this.stars.material.uniforms.uPx.value = 1.6 * pixelRatio;
    this.stars.visible = fade > 0.01;
    this.stars.rotation.set(0.35, hours * 0.2618, 0);
  }
}
