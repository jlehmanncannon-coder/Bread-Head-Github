/**
 * Shared atmosphere values for every renderer in the game (terrain, vegetation, water, dressing,
 * settlements, materials). Owned by the art director; see design/art.md section 7.
 *
 * What you get by importing this module:
 * - `atmosphere`: the live sun, light, haze, fog, cloud and time values (updated once per frame by
 *   the sky). Read it from JS (for example to tint a material or drive wind).
 * - `atmosphereUniforms()`: spread into your ShaderMaterial uniforms; it is the SAME Float32Array
 *   every material shares, so there is nothing to update yourself.
 * - Built-in three.js materials (Lambert, Phong, Standard, Physical, Toon, Basic, ...) automatically
 *   get aerial perspective, height fog, moving cloud shadows on the sun and a rim light, through
 *   patched `fog_*` and `lights_*` chunks. When the atmosphere is off (`sky=0`) they fall back to
 *   plain three.js fog.
 * - GLSL helpers available in any fragment shader that includes `<fog_pars_fragment>` with fog on:
 *     float atmoCloudShadow(vec3 worldPos)   1 = lit, lower = under a cloud (absolute world metres)
 *     vec3  atmoSunDir()                     unit vector toward the key light (sun or moon)
 *     vec3  atmoWorldPos()                   absolute world position of this fragment
 *     vec3  atmoApply(vec3 colour, vec3 rel) haze + height fog for a camera-relative offset
 *
 * Importing this file has no side effect beyond installing the chunk patches once (they are inert
 * until the sky enables them).
 */
import * as THREE from 'three';

/** Number of vec4 slots in the shared `atmo` uniform. */
export const ATMO_SLOTS = 10;
/**
 * Layout (index = vec4 slot):
 *  0 sunDir.xyz (toward key light), enabled (1 = atmosphere on)
 *  1 hazeColor.rgb (linear), hazeDensity (1/m)
 *  2 sunHazeColor.rgb (linear, haze toward the sun), hazeStart (m)
 *  3 cameraWorld.xyz (absolute world metres), time (s)
 *  4 heightFogColor.rgb (linear), heightFogDensity (1/m at the base)
 *  5 heightFogBaseY (world m), heightFogFalloff (1/m), cloudShadowStrength (0..1), cloudCoverage (0..1)
 *  6 cloudOffset.xy (world m, wind drift), cloudCell (m), cloudHeight (world m)
 *  7 rimColor.rgb (linear, pre-multiplied by strength), rimEnabled
 *  8 originXZ.xy (local->world), night (0..1), wetness (0..1)
 *  9 lightning flash, detailFade (m), reserved, reserved
 */
export const ATMO = new Float32Array(ATMO_SLOTS * 4);

export const SLOT = {
  sun: 0, haze: 1, sunHaze: 2, camera: 3, heightFog: 4, fogShape: 5, cloud: 6, rim: 7, misc: 8, extra: 9,
} as const;

/** Live values, updated by the sky every frame. Colours are linear (three.js working space). */
export const atmosphere = {
  enabled: false,
  /** Unit vector toward the sun (may be below the horizon). */
  sunDir: new THREE.Vector3(0, 1, 0),
  /** Unit vector toward the key light: the sun by day, the moon by night. */
  keyDir: new THREE.Vector3(0, 1, 0),
  sunColor: new THREE.Color(1, 1, 1),
  sunIntensity: 3,
  skyAmbient: new THREE.Color(0.7, 0.8, 1),
  groundAmbient: new THREE.Color(0.5, 0.4, 0.3),
  ambientIntensity: 1.3,
  shadowTint: new THREE.Color(0.35, 0.4, 0.6),
  hazeColor: new THREE.Color(0.8, 0.85, 0.9),
  hazeDensity: 0.00018,
  heightFogDensity: 0,
  zenithColor: new THREE.Color(0.3, 0.5, 0.9),
  /** 0 by day, 1 at full night. */
  night: 0,
  /** Hours [0, 24). */
  hours: 12,
  /** Seconds since start (for animation; continuous across days). */
  time: 0,
  /** Wind, m/s in world X/Z (drives clouds; use it for grass sway and smoke). */
  windX: 4, windZ: 1.5,
  /** 0..1 cloud cover of the current weather. */
  cloudCoverage: 0.35,
  /** Precipitation 0..1 (rain or snow), wetness 0..1 (ground darkening for materials that want it). */
  precipitation: 0, wetness: 0,
  /** Current weather state name (see weather.ts). */
  weather: 'clear' as string,
  /** Dominant region id under the camera, and blended weights per region id. */
  regionId: '' as string,
  regionWeights: {} as Record<string, number>,
  /** Quality level chosen for this session. */
  quality: 'medium' as 'low' | 'medium' | 'high',
};

/** Uniforms to spread into your own ShaderMaterial so it gets the shared atmosphere: `{ ...atmosphereUniforms(), ...mine }`. */
export function atmosphereUniforms(): { atmo: { value: Float32Array } } {
  return { atmo: { value: ATMO } };
}

// ---------------------------------------------------------------------------------------------
// Cloud field: identical in JS and GLSL so the boxes in the sky and their shadows on the ground
// agree. Field coordinate q = (worldXZ - cloudOffset) / cloudCell, in cells.

function hashU(x: number, y: number): number {
  let h = (Math.imul(x | 0, 0x27d4eb2d) ^ ((Math.imul(y | 0, 0x165667b1) + 0x9e3779b9) | 0)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
export function atmoHash(x: number, y: number): number { return (hashU(x, y) & 0xffffff) / 16777215; }
export function atmoNoise(px: number, py: number): number {
  const ix = Math.floor(px), iy = Math.floor(py);
  let fx = px - ix, fy = py - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = atmoHash(ix, iy), b = atmoHash(ix + 1, iy), c = atmoHash(ix, iy + 1), d = atmoHash(ix + 1, iy + 1);
  return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}
/** Cloud density in [0, 1] at field coordinate (qx, qy). A cell is cloudy where density > 1 - coverage. */
export function cloudDensity(qx: number, qy: number): number {
  return atmoNoise(qx * 0.16, qy * 0.16) * 0.68 + atmoNoise(qx * 0.47 + 17, qy * 0.47 + 9) * 0.32;
}
/** Remap coverage (0..1) to the density threshold, so coverage reads roughly as the cloudy area fraction. */
export function coverageThreshold(coverage: number): number {
  return 0.78 - coverage * 0.5;
}

export const ATMO_GLSL = /* glsl */ `
uniform vec4 atmo[${ATMO_SLOTS}];
uint atmoHashU(ivec2 c) {
  uint h = (uint(c.x) * 0x27d4eb2du) ^ (uint(c.y) * 0x165667b1u + 0x9e3779b9u);
  h ^= h >> 15u; h *= 0x85ebca6bu; h ^= h >> 13u; h *= 0xc2b2ae35u; h ^= h >> 16u;
  return h;
}
float atmoHash(ivec2 c) { return float(atmoHashU(c) & 0xffffffu) / 16777215.0; }
float atmoNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = p - i; f = f * f * (3.0 - 2.0 * f);
  ivec2 c = ivec2(i);
  float a = atmoHash(c), b = atmoHash(c + ivec2(1, 0)), d0 = atmoHash(c + ivec2(0, 1)), d1 = atmoHash(c + ivec2(1, 1));
  return mix(mix(a, b, f.x), mix(d0, d1, f.x), f.y);
}
float atmoCloudDensity(vec2 q) { return atmoNoise(q * 0.16) * 0.68 + atmoNoise(q * 0.47 + vec2(17.0, 9.0)) * 0.32; }
float atmoCoverageThreshold(float c) { return 0.78 - c * 0.5; }
vec3 atmoSunDir() { return atmo[0].xyz; }
float atmoCloudShadow(vec3 wp) {
  float cov = atmo[5].w;
  if (atmo[0].w < 0.5 || cov <= 0.001 || atmo[5].z <= 0.0) return 1.0;
  vec3 L = atmo[0].xyz; float H = atmo[6].w;
  if (wp.y > H || L.y < 0.03) return 1.0;
  vec2 p = wp.xz + L.xz * ((H - wp.y) / L.y);
  vec2 q = (p - atmo[6].xy) / atmo[6].z;
  float thr = atmoCoverageThreshold(cov);
  float s = smoothstep(thr - 0.035, thr + 0.05, atmoCloudDensity(q));
  return 1.0 - s * atmo[5].z;
}
vec3 atmoApply(vec3 col, vec3 rel) {
  float d = length(rel);
  vec3 dir = rel / max(d, 1e-3);
  vec3 L = atmo[0].xyz;
  float mu = max(dot(dir, L), 0.0);
  float hz = 1.0 - exp(-max(d - atmo[2].w, 0.0) * atmo[1].w);
  vec3 hazeCol = mix(atmo[1].rgb, atmo[2].rgb, pow(mu, 6.0));
  col = mix(col, hazeCol, hz);
  if (atmo[4].w > 0.0) {
    float fall = atmo[5].y;
    float e0 = exp(-fall * clamp(atmo[3].y - atmo[5].x, -60.0, 600.0));
    float k = clamp(fall * rel.y, -30.0, 30.0);
    float integ = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0 - 0.5 * k;
    float hf = 1.0 - exp(-atmo[4].w * d * e0 * integ);
    vec3 fogC = mix(atmo[4].rgb, atmo[2].rgb, pow(mu, 4.0) * 0.5);
    col = mix(col, fogC, clamp(hf, 0.0, 1.0));
  }
  return col;
}
`;

// ---------------------------------------------------------------------------------------------
// Global chunk patches. Inert while atmo[0].w == 0 (plain three.js fog is used then).

let installed = false;
export function installAtmosphereChunks(): void {
  if (installed) return;
  installed = true;
  const C = THREE.ShaderChunk as unknown as Record<string, string>;
  C.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vAtmoRel;
#endif
`;
  C.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vAtmoRel = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;
#endif
`;
  C.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vAtmoRel;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  ${ATMO_GLSL}
  vec3 atmoWorldPos() { return atmo[3].xyz + vAtmoRel; }
#endif
`;
  C.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  if ( atmo[0].w > 0.5 ) {
    gl_FragColor.rgb = atmoApply( gl_FragColor.rgb, vAtmoRel );
  } else {
    #ifdef FOG_EXP2
      float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
    #else
      float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
  }
#endif
`;
  // cloud shadow on the key light (directional light 0: shadow-casting lights sort first)
  const dirInfo = 'getDirectionalLightInfo( directionalLight, directLight );';
  if (C.lights_fragment_begin.includes(dirInfo)) {
    C.lights_fragment_begin = /* glsl */ `
#ifdef USE_FOG
  float atmoSunOcclusion = atmoCloudShadow( atmoWorldPos() );
#endif
` + C.lights_fragment_begin.replace(dirInfo, `${dirInfo}
		#if defined( USE_FOG ) && ( UNROLLED_LOOP_INDEX == 0 )
		directLight.color *= atmoSunOcclusion;
		#endif`);
  }
  // rim light: back-lit, near-vertical faces (figures, trunks, walls) catch the key light's colour
  C.lights_fragment_end = /* glsl */ `
#if defined( USE_FOG ) && defined( RE_Direct )
  if ( atmo[7].w > 0.5 && atmo[0].w > 0.5 ) {
    vec3 atmoN = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
    vec3 atmoV = normalize( -vAtmoRel );
    float atmoVert = 1.0 - abs( atmoN.y );
    float atmoBack = max( dot( -atmoV, atmo[0].xyz ), 0.0 );
    float atmoFres = pow( 1.0 - clamp( dot( atmoN, atmoV ), 0.0, 1.0 ), 3.0 );
    reflectedLight.directDiffuse += atmo[7].rgb * material.diffuseColor * ( atmoFres * atmoVert * ( 0.25 + 0.75 * atmoBack ) );
  }
#endif
` + C.lights_fragment_end;
  // every built-in material shares the one Float32Array (cloneUniforms keeps typed arrays by reference)
  for (const lib of Object.values(THREE.ShaderLib) as { uniforms: Record<string, THREE.IUniform> }[]) {
    if (lib && lib.uniforms && !('atmo' in lib.uniforms)) lib.uniforms.atmo = { value: ATMO };
  }
}

installAtmosphereChunks();
