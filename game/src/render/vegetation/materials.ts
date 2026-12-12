/**
 * Vegetation materials: three.js Lambert (so the shared atmosphere patches, lights, fog, cloud
 * shadows and shadows all apply) with a vertex stage that adds
 *  - per-instance variant selection (several geometry variants packed into one mesh),
 *  - distance LOD cross-fades (screen-door dither, complementary between levels so nothing pops),
 *  - far thinning (a hash in the instance matrix decides who survives at a distance),
 *  - wind: one shared direction, travelling gust bands, per-plant sway and flutter,
 *  - grass: blades shrink and fade into the ground colour with distance, and bend away from the player.
 *
 * Instance matrices carry data in their (otherwise unused) bottom row: m[3] = hash in [0,1),
 * m[7] = variant index. The shader reads and clears it before use.
 *
 * Per-geometry attributes: aVar (variant id of the vertex), aWind (sway in metres at unit wind),
 * aLod (fade-in start/end, fade-out start/end in metres for this LOD level).
 */
import * as THREE from 'three';

/** Shared uniforms (one object, every vegetation material references it). */
export const vegUniforms = {
  uVegTime: { value: 0 },
  /** x,z wind direction (unit), z strength (0..2), w gustiness (0..1). */
  uWind: { value: new THREE.Vector4(0.94, 0.35, 0.6, 0.5) },
  /** Camera position, absolute world metres. */
  uCam: { value: new THREE.Vector3() },
  /** x: LOD distance scale, y/z: far thinning start/end (m), w: thinning amount (0..1). */
  uLod: { value: new THREE.Vector4(1, 500, 2600, 0.7) },
  /** Player feet (absolute world), w: push radius (m). */
  uPlayer: { value: new THREE.Vector4(0, -1e5, 0, 1.1) },
  /** Grass: x outer radius (m), y radius where thinning starts, z min keep at the edge, w unused. */
  uGrass: { value: new THREE.Vector4(70, 18, 0.25, 0) },
};

const COMMON_VERT = /* glsl */ `
uniform float uVegTime;
uniform vec4 uWind;
uniform vec3 uCam;
uniform vec4 uLod;
uniform vec4 uPlayer;
uniform vec4 uGrass;
varying vec2 vVegFade;

vec3 vegWindOffset(vec3 o, float h, float w) {
  vec2 dir = uWind.xy;
  float str = uWind.z, t = uVegTime;
  float ph = dot(o.xz, vec2(0.071, 0.053)) + h * 6.2831;
  // gust bands travel downwind across the land
  float band = dot(o.xz, dir) * 0.045 - t * (0.9 + 0.8 * str) + 1.7 * sin(dot(o.xz, vec2(-dir.y, dir.x)) * 0.013);
  float g = 0.5 + 0.5 * sin(band);
  g = g * g * g;
  float push = str * (0.45 + 1.1 * uWind.w * g);
  float sway = sin(t * (1.1 + 0.5 * h) + ph) * 0.6 + sin(t * 2.7 + ph * 1.7) * 0.25;
  float a = w * (push + sway * (0.15 + 0.35 * str));
  vec2 side = vec2(-dir.y, dir.x) * (w * 0.3 * str * sin(t * 1.9 + ph * 2.3));
  return vec3(dir.x * a + side.x, -abs(a) * 0.12, dir.y * a + side.y);
}
`;

const COMMON_FRAG = /* glsl */ `
varying vec2 vVegFade;
float vegBayer(vec2 p) {
  ivec2 q = ivec2(mod(p, 4.0));
  int i = q.x + q.y * 4;
  float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[i] + 0.5) / 16.0;
}
`;

const DITHER = /* glsl */ `
if (vVegFade.x < 0.999 || vVegFade.y < 0.999) {
  float vegB = vegBayer(gl_FragCoord.xy);
  if (vegB >= vVegFade.x || vegB < 1.0 - vVegFade.y) discard;
}
`;

const PLANT_PARS = /* glsl */ `
attribute float aVar;
attribute float aWind;
attribute vec4 aLod;
`;

/** Replaces <project_vertex>: instance data, fades, variant, wind. Defines vegWorld for worldpos. */
const PLANT_PROJECT = /* glsl */ `
mat4 vegIM = instanceMatrix;
float vegHash = vegIM[0][3];
float vegVar = vegIM[1][3];
vegIM[0][3] = 0.0; vegIM[1][3] = 0.0; vegIM[2][3] = 0.0;
vec3 vegO = vegIM[3].xyz;
float vegD = distance(vegO.xz, uCam.xz) / uLod.x;
float vegIn = aLod.y > aLod.x ? smoothstep(aLod.x, aLod.y, vegD) : 1.0;
float vegOut = 1.0 - smoothstep(aLod.z, aLod.w, vegD);
float vegKeep = 1.0 - uLod.w * smoothstep(uLod.y, uLod.z, vegD);
vegOut *= smoothstep(vegHash, vegHash + 0.05, vegKeep);
vVegFade = vec2(vegIn, vegOut);
vec4 vegWorld = vegIM * vec4(transformed, 1.0);
if (aWind > 0.0) vegWorld.xyz += vegWindOffset(vegO, vegHash, aWind);
if (abs(aVar - vegVar) > 0.5 || vegIn <= 0.002 || vegOut <= 0.002) vegWorld.xyz = vegO;
vec4 mvPosition = modelViewMatrix * vegWorld;
gl_Position = projectionMatrix * mvPosition;
`;

const WORLDPOS = /* glsl */ `
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
  vec4 worldPosition = modelMatrix * vegWorld;
#endif
`;

function patchPlantVertex(src: string): string {
  return src
    .replace('#include <common>', `#include <common>\n${COMMON_VERT}\n${PLANT_PARS}`)
    .replace('#include <project_vertex>', PLANT_PROJECT)
    .replace('#include <worldpos_vertex>', WORLDPOS);
}

function patchFragment(src: string): string {
  return src
    .replace('#include <common>', `#include <common>\n${COMMON_FRAG}`)
    .replace('#include <clipping_planes_fragment>', `${DITHER}\n#include <clipping_planes_fragment>`);
}

function attachUniforms(shader: { uniforms: Record<string, THREE.IUniform> }): void {
  Object.assign(shader.uniforms, vegUniforms);
}

/** Material for all plant, rock and tree meshes. */
export function makePlantMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (shader) => {
    attachUniforms(shader);
    shader.vertexShader = patchPlantVertex(shader.vertexShader);
    shader.fragmentShader = patchFragment(shader.fragmentShader);
  };
  m.customProgramCacheKey = () => 'veg-plant-1';
  m.name = 'vegetation';
  return m;
}

/** Shadow-pass material matching the plant vertex stage (sway, variants, fades). */
export function makePlantDepthMaterial(): THREE.MeshDepthMaterial {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (shader) => {
    attachUniforms(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON_VERT}\n${PLANT_PARS}`)
      .replace('#include <project_vertex>', PLANT_PROJECT);
    shader.fragmentShader = patchFragment(shader.fragmentShader);
  };
  m.customProgramCacheKey = () => 'veg-plant-depth-1';
  return m;
}

// ----------------------------------------------------------------------------------- grass

const GRASS_PARS = /* glsl */ `
attribute vec3 aBlade;     // x: height fraction 0..1, y: shade, z: 1 for flower heads
attribute vec3 aTip;       // per instance: tip / flower colour (linear)
`;

/** Replaces <color_vertex>: base (ground) colour to tip colour up the blade. */
const GRASS_COLOR = /* glsl */ `
vColor = vec4(1.0);
{
  vec3 base = instanceColor.rgb;
  float f = pow(aBlade.x, 0.85);
  vec3 tip = aBlade.z > 1.5 ? base * 1.25 + vec3(0.02, 0.025, 0.0) : aTip;
  vColor.rgb = mix(base, tip, f) * aBlade.y;
  if (aBlade.z > 0.5 && aBlade.z < 1.5) vColor.rgb = aTip;
}
`;

const GRASS_PROJECT = /* glsl */ `
mat4 vegIM = instanceMatrix;
float vegHash = vegIM[0][3];
vegIM[0][3] = 0.0; vegIM[1][3] = 0.0; vegIM[2][3] = 0.0;
vec3 vegO = vegIM[3].xyz;
float vegD = distance(vegO.xz, uCam.xz);
// thin out with distance: keep 1 inside uGrass.y, falling to uGrass.z at the edge; shrink into the ground at the edge
float keep = mix(1.0, uGrass.z, smoothstep(uGrass.y, uGrass.x, vegD));
float grow = smoothstep(vegHash, vegHash + 0.12, keep) * (1.0 - smoothstep(uGrass.x * 0.72, uGrass.x, vegD));
vVegFade = vec2(1.0);
vec3 local = transformed;
local.y *= grow;
local.xz *= mix(0.6, 1.0, grow);
vec4 vegWorld = vegIM * vec4(local, 1.0);
float bladeH = vegIM[1][1] * grow;
float f = aBlade.x;
if (f > 0.0) {
  float w = f * f * (0.35 + 0.45 * bladeH);
  vegWorld.xyz += vegWindOffset(vegO, vegHash, w);
  // bend away from the player
  vec2 dp = vegWorld.xz - uPlayer.xz;
  float dl = length(dp);
  float push = (1.0 - smoothstep(0.0, uPlayer.w, dl)) * step(abs(vegWorld.y - uPlayer.y), 2.0);
  vegWorld.xz += dp / max(dl, 0.05) * push * f * 0.55 * max(bladeH, 0.3);
  vegWorld.y -= push * f * 0.45 * bladeH;
}
if (grow <= 0.01) vegWorld.xyz = vegO;
vec4 mvPosition = modelViewMatrix * vegWorld;
gl_Position = projectionMatrix * mvPosition;
`;

/** Normals stay up on both faces, so blades light like the ground they grow from. */
const GRASS_NORMAL = /* glsl */ `
float faceDirection = 1.0;
vec3 normal = normalize( vNormal );
vec3 nonPerturbedNormal = normal;
`;

export function makeGrassMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    attachUniforms(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON_VERT}\n${GRASS_PARS}`)
      .replace('#include <color_vertex>', GRASS_COLOR)
      .replace('#include <project_vertex>', GRASS_PROJECT)
      .replace('#include <worldpos_vertex>', WORLDPOS);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON_FRAG}`)
      .replace('#include <normal_fragment_begin>', GRASS_NORMAL);
  };
  m.customProgramCacheKey = () => 'veg-grass-1';
  m.name = 'grass';
  return m;
}
