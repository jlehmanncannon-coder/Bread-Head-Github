/**
 * The final image: scene into an HDR (half-float, MSAA) target, a restrained two-level bloom at
 * quarter and eighth resolution, then one full-resolution composite that does exposure, white
 * balance, tone mapping (Khronos neutral), split-tone grading, saturation, contrast, vignette, heat
 * shimmer, optional edge darkening and dithering, and writes sRGB to the canvas.
 *
 * Passes per frame: 1 scene (full) + up to 7 small bloom passes (<= 1/4 res) + 1 composite (full).
 */
import * as THREE from 'three';

export type Quality = 'low' | 'medium' | 'high';

export interface PostOptions {
  quality: Quality;
  bloom: boolean;
  /** MSAA on the scene target. */
  aa: boolean;
  /** Depth-based edge darkening (toy outline). */
  outline: boolean;
}

/** Per-frame grade, set by the atmosphere. Colours linear. */
export class Grade {
  exposure = 1;
  saturation = 1.08;
  contrast = 1.05;
  /** + warm, - cool white balance shift. */
  warmth = 0;
  shadowTint = new THREE.Color(0.25, 0.3, 0.55);
  shadowAmt = 0.06;
  highTint = new THREE.Color(1, 0.9, 0.75);
  highAmt = 0.04;
  vignette = 0.22;
  bloom = 0.32;
  bloomThreshold = 1.0;
  /** Heat shimmer strength 0..1 and the screen-space horizon height (0 bottom, 1 top). */
  heat = 0;
  horizonY = 0.5;
  time = 0;
  /** Edge darkening strength (used when the outline option is on). */
  outline = 0.35;
}

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const brightFrag = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold; uniform float uExposure;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c = min(c * 0.25 * uExposure, vec3(40.0));
  float l = max(c.r, max(c.g, c.b));
  float knee = 0.5 * uThreshold;
  float soft = clamp(l - uThreshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-4);
  float w = max(soft, l - uThreshold) / max(l, 1e-4);
  gl_FragColor = vec4(c * w, 1.0);
}`;

const blurFrag = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uDir;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
  c += texture2D(tSrc, vUv + uDir * 1.3846154).rgb * 0.3162162;
  c += texture2D(tSrc, vUv - uDir * 1.3846154).rgb * 0.3162162;
  c += texture2D(tSrc, vUv + uDir * 3.2307692).rgb * 0.0702703;
  c += texture2D(tSrc, vUv - uDir * 3.2307692).rgb * 0.0702703;
  gl_FragColor = vec4(c, 1.0);
}`;

const copyFrag = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-0.5)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.5, -0.5)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(-0.5, 0.5)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.5)).rgb;
  gl_FragColor = vec4(c * 0.25, 1.0);
}`;

const finalFrag = /* glsl */ `
uniform sampler2D tScene; uniform sampler2D tBloomA; uniform sampler2D tBloomB; uniform sampler2D tDepth;
uniform float uBloom; uniform float uBloomB; uniform float uExposure; uniform float uSat; uniform float uContrast; uniform float uWarmth;
uniform vec3 uShadowTint; uniform float uShadowAmt; uniform vec3 uHighTint; uniform float uHighAmt;
uniform float uVignette; uniform float uHeat; uniform float uHorizon; uniform float uTime; uniform float uAspect;
uniform float uOutline; uniform vec2 uTexel; uniform float uNear; uniform float uFar;
varying vec2 vUv;

vec3 neutralTM(vec3 color) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  const float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}
vec3 toSRGB(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float linDepth(vec2 uv) {
  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}
void main() {
  vec2 uv = vUv;
  if (uHeat > 0.0) {
    float band = exp(-pow((uv.y - uHorizon) / 0.06, 2.0)) * step(uv.y, uHorizon + 0.02);
    float w = sin(uv.y * 420.0 + uTime * 8.0 + sin(uv.x * 37.0 + uTime * 2.3) * 2.5);
    uv.x += w * 0.0011 * uHeat * band;
    uv.y += sin(uv.x * 260.0 - uTime * 6.0) * 0.0007 * uHeat * band;
  }
  vec3 c = texture2D(tScene, uv).rgb;
  #ifdef USE_BLOOM
    c += (texture2D(tBloomA, vUv).rgb + texture2D(tBloomB, vUv).rgb * uBloomB) * uBloom;
  #endif
  c *= uExposure;
  c *= vec3(1.0 + uWarmth, 1.0 + uWarmth * 0.2, 1.0 - uWarmth);
  #ifdef USE_OUTLINE
    float dc = linDepth(vUv);
    float dn = min(min(linDepth(vUv + vec2(uTexel.x, 0.0)), linDepth(vUv - vec2(uTexel.x, 0.0))),
                   min(linDepth(vUv + vec2(0.0, uTexel.y)), linDepth(vUv - vec2(0.0, uTexel.y))));
    float edge = smoothstep(0.03, 0.12, (dc - dn) / max(dn, 0.1)) * (1.0 - smoothstep(60.0, 400.0, dn));
    c *= 1.0 - edge * uOutline;
  #endif
  c = neutralTM(c);
  float l = lum(c);
  c += (uShadowTint - lum(uShadowTint)) * uShadowAmt * (1.0 - l) * (1.0 - l) * 2.0;
  c += (uHighTint - lum(uHighTint)) * uHighAmt * l * l * 2.0;
  c = mix(vec3(lum(c)), c, uSat);
  c = clamp(c, 0.0, 1.0);
  c = toSRGB(c);
  c = mix(c, c * c * (3.0 - 2.0 * c), clamp((uContrast - 1.0) * 2.5, -1.0, 1.0));
  vec2 vq = (vUv - 0.5) * vec2(uAspect, 1.0);
  c *= 1.0 - uVignette * smoothstep(0.35, 1.05, length(vq));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export class PostChain {
  readonly opts: PostOptions;
  private sceneRT: THREE.WebGLRenderTarget;
  private bloomA: THREE.WebGLRenderTarget;
  private bloomA2: THREE.WebGLRenderTarget;
  private bloomB: THREE.WebGLRenderTarget;
  private bloomB2: THREE.WebGLRenderTarget;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private bright: THREE.ShaderMaterial;
  private blur: THREE.ShaderMaterial;
  private copy: THREE.ShaderMaterial;
  readonly final: THREE.ShaderMaterial;
  private w = 0;
  private h = 0;
  private size = new THREE.Vector2();
  readonly grade = new Grade();
  /** True when the second (1/8) bloom level runs. */
  readonly twoLevels: boolean;

  constructor(private renderer: THREE.WebGLRenderer, opts: PostOptions) {
    this.opts = opts;
    this.twoLevels = opts.quality !== 'low';
    const samples = opts.aa ? (opts.quality === 'high' ? 4 : opts.quality === 'medium' ? 4 : 0) : 0;
    this.sceneRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples, depthBuffer: true });
    this.sceneRT.texture.name = 'post_scene';
    if (opts.outline) {
      this.sceneRT.depthTexture = new THREE.DepthTexture(1, 1);
      this.sceneRT.depthTexture.type = THREE.UnsignedIntType;
    }
    const small = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    this.bloomA = small(); this.bloomA2 = small(); this.bloomB = small(); this.bloomB2 = small();
    const mk = (frag: string, uniforms: Record<string, THREE.IUniform>, defines: Record<string, string> = {}) => new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.bright = mk(brightFrag, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1 }, uExposure: { value: 1 } });
    this.blur = mk(blurFrag, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.copy = mk(copyFrag, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    const defines: Record<string, string> = {};
    if (opts.bloom) defines.USE_BLOOM = '';
    if (opts.outline) defines.USE_OUTLINE = '';
    this.final = mk(finalFrag, {
      tScene: { value: this.sceneRT.texture }, tBloomA: { value: this.bloomA.texture }, tBloomB: { value: this.bloomB.texture },
      tDepth: { value: this.sceneRT.depthTexture ?? null },
      uBloom: { value: 0.3 }, uBloomB: { value: 1 }, uExposure: { value: 1 }, uSat: { value: 1 }, uContrast: { value: 1 }, uWarmth: { value: 0 },
      uShadowTint: { value: new THREE.Color() }, uShadowAmt: { value: 0 }, uHighTint: { value: new THREE.Color() }, uHighAmt: { value: 0 },
      uVignette: { value: 0.2 }, uHeat: { value: 0 }, uHorizon: { value: 0.5 }, uTime: { value: 0 }, uAspect: { value: 1 },
      uOutline: { value: 0.35 }, uTexel: { value: new THREE.Vector2() }, uNear: { value: 0.1 }, uFar: { value: 30000 },
    }, defines);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(g, this.final);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  /** Bytes held by the render targets (approximate). */
  memoryBytes(): number {
    const full = this.w * this.h;
    const samples = Math.max(1, this.sceneRT.samples);
    const scene = full * 8 * (samples > 1 ? samples + 1 : 1) + full * 4 * samples;
    const q = (this.w >> 2) * (this.h >> 2) * 8 * 2, e = (this.w >> 3) * (this.h >> 3) * 8 * 2;
    return scene + q + e;
  }

  private resize(): void {
    this.renderer.getDrawingBufferSize(this.size);
    const w = Math.max(1, this.size.x | 0), h = Math.max(1, this.size.y | 0);
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.sceneRT.setSize(w, h);
    const qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2), ew = Math.max(1, w >> 3), eh = Math.max(1, h >> 3);
    this.bloomA.setSize(qw, qh); this.bloomA2.setSize(qw, qh);
    this.bloomB.setSize(ew, eh); this.bloomB2.setSize(ew, eh);
  }

  private pass(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null): void {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCam);
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    const r = this.renderer;
    this.resize();
    r.info.autoReset = false;
    r.info.reset();
    const prevTarget = r.getRenderTarget();
    r.setRenderTarget(this.sceneRT);
    r.render(scene, camera);

    const G = this.grade;
    if (this.opts.bloom) {
      const qw = this.bloomA.width, qh = this.bloomA.height;
      this.bright.uniforms.tSrc.value = this.sceneRT.texture;
      this.bright.uniforms.uTexel.value.set(1 / this.w, 1 / this.h);
      this.bright.uniforms.uThreshold.value = G.bloomThreshold;
      this.bright.uniforms.uExposure.value = G.exposure;
      this.pass(this.bright, this.bloomA);
      this.blur.uniforms.tSrc.value = this.bloomA.texture; this.blur.uniforms.uDir.value.set(1 / qw, 0);
      this.pass(this.blur, this.bloomA2);
      this.blur.uniforms.tSrc.value = this.bloomA2.texture; this.blur.uniforms.uDir.value.set(0, 1 / qh);
      this.pass(this.blur, this.bloomA);
      if (this.twoLevels) {
        const ew = this.bloomB.width, eh = this.bloomB.height;
        this.copy.uniforms.tSrc.value = this.bloomA.texture; this.copy.uniforms.uTexel.value.set(1 / qw, 1 / qh);
        this.pass(this.copy, this.bloomB);
        this.blur.uniforms.tSrc.value = this.bloomB.texture; this.blur.uniforms.uDir.value.set(1.5 / ew, 0);
        this.pass(this.blur, this.bloomB2);
        this.blur.uniforms.tSrc.value = this.bloomB2.texture; this.blur.uniforms.uDir.value.set(0, 1.5 / eh);
        this.pass(this.blur, this.bloomB);
      }
    }

    const u = this.final.uniforms;
    u.uBloom.value = G.bloom; u.uBloomB.value = this.twoLevels ? 1 : 0;
    u.uExposure.value = G.exposure; u.uSat.value = G.saturation; u.uContrast.value = G.contrast; u.uWarmth.value = G.warmth;
    u.uShadowTint.value.copy(G.shadowTint); u.uShadowAmt.value = G.shadowAmt;
    u.uHighTint.value.copy(G.highTint); u.uHighAmt.value = G.highAmt;
    u.uVignette.value = G.vignette; u.uHeat.value = G.heat; u.uHorizon.value = G.horizonY; u.uTime.value = G.time;
    u.uAspect.value = this.w / this.h; u.uOutline.value = G.outline; u.uTexel.value.set(1 / this.w, 1 / this.h);
    u.uNear.value = camera.near; u.uFar.value = camera.far;
    this.pass(this.final, prevTarget);
  }

  dispose(): void {
    for (const t of [this.sceneRT, this.bloomA, this.bloomA2, this.bloomB, this.bloomB2]) t.dispose();
    for (const m of [this.bright, this.blur, this.copy, this.final]) m.dispose();
  }
}
