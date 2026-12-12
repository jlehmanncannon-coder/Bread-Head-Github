/**
 * Water surface shader (rivers, lakes and, with SEA defined, the sea). Painted, not photographic:
 *   colour by depth (clear shallows over the bed, deep colour in the middle), a bright shore line and soft foam,
 *   bold ripple shapes and highlight crests that flow downstream, a sky sheen by fresnel that follows the time of
 *   day, sun glitter toward the sun, whitewater on rapids, white sheets on falls, duckweed on still bayou water,
 *   rings from splashes and rain, and (HORIZON) a cheap reflected skyline for lakes.
 * Texture lookups per fragment: 2 (pattern x2), +1 with HORIZON. The sea reads its depth map in the vertex shader.
 */
export const MAX_RINGS = 16;

export const waterVertex = /* glsl */ `
#include <common>
attribute vec2 aUV;
attribute vec2 aScroll;
attribute vec2 aTan;
attribute vec4 aMisc;
attribute vec4 aMisc2;
attribute vec4 aShallow;
attribute vec4 aDeep;
uniform float uTime;
uniform vec2 uWind;
uniform float uLodBias;
uniform vec2 uAnchor;       // inland mesh: anchor (world metres)
#ifdef SEA
uniform sampler2D uSeaDepth;
uniform vec4 uSeaDepthRect; // minX, minZ, 1/sizeX, 1/sizeZ (world metres)
uniform vec2 uOriginXZ;      // local -> world
uniform vec3 uSeaShallow;
uniform vec3 uSeaDeep;
uniform float uSwell;
#endif
varying vec2 vUV1;
varying vec2 vUV2;
varying vec2 vRel;
varying vec3 vWorld;
varying vec4 vMisc;
varying vec4 vMisc2;
varying vec3 vShallow;
varying vec4 vDeep;
varying vec2 vTan;
#include <fog_pars_vertex>

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

void main() {
  vec3 p = position;
#ifdef SEA
  vec3 wl = (modelMatrix * vec4(p, 1.0)).xyz;          // local (origin-relative) frame
  vec2 wxz = wl.xz + uOriginXZ;                         // absolute world metres
  vec2 duv = (wxz - uSeaDepthRect.xy) * uSeaDepthRect.zw;
  float enc = texture2D(uSeaDepth, clamp(duv, 0.0, 1.0)).r;
  float depth = enc * 48.0 - 8.0;
  bool inside = duv.x >= 0.0 && duv.x <= 1.0 && duv.y >= 0.0 && duv.y <= 1.0;
  if (!inside) depth = 35.0;
  float camD = length(wl.xz - cameraPosition.xz);
  // swell: three long crossing waves, shoaling up a little in the shallows, fading with distance (no aliasing)
  float amp = uSwell * (0.55 + 0.45 * smoothstep(0.0, 6.0, depth)) * smoothstep(-0.5, 1.5, depth) * (1.0 - smoothstep(250.0, 900.0, camD));
  vec2 q = mod(wxz, vec2(4096.0));
  float t = uTime;
  vec2 d1 = vec2(0.80, 0.60), d2 = vec2(-0.35, 0.94), d3 = vec2(0.96, -0.28);
  float w1 = dot(d1, q) * 0.157 - t * 1.24;   // 40 m
  float w2 = dot(d2, q) * 0.273 - t * 1.63;   // 23 m
  float w3 = dot(d3, q) * 0.483 - t * 2.18;   // 13 m
  float h = sin(w1) * 0.55 + sin(w2) * 0.3 + sin(w3) * 0.15;
  p.y += h * amp;
  p.xz += (d1 * cos(w1) * 0.35 + d2 * cos(w2) * 0.2) * amp;     // a little Gerstner pinch on the crests
  vec2 uvBase = wxz;
  vec2 scroll = vec2(0.0);
  vec4 misc = vec4(depth - h * amp, 1.0, 0.0, 0.0);
  vec4 misc2 = vec4(4.5, 0.0, -1.0, 1.0);
  vShallow = uSeaShallow;
  vDeep = vec4(uSeaDeep, 0.0);
  vTan = vec2(1.0, 0.0);
  vRel = wxz;
#else
  vec2 uvBase = aUV;
  vec2 scroll = aScroll;
  vec4 misc = aMisc;
  vec4 misc2 = aMisc2;
  vShallow = toLinear(aShallow.rgb);
  vDeep = vec4(toLinear(aDeep.rgb), aDeep.a);
  vTan = aTan;
  vRel = position.xz + uAnchor;
#endif
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
#ifndef SEA
  // coarse far terrain LODs do not resolve river channels and lake shores: pull distant water toward the eye
  // (depth only; the projected position is unchanged) so it stays visible instead of sinking under them
  float dist = length(mvPosition.xyz);
  mvPosition.xyz *= 1.0 - uLodBias * smoothstep(300.0, 1800.0, dist);
#endif
  gl_Position = projectionMatrix * mvPosition;
  // pattern coordinates: rivers flow along +v at their own speed, still water drifts with the wind
  vec2 uv = uvBase - scroll * uTime - misc2.w * uWind * uTime;
  float still = misc2.w;
  vUV1 = mix(vec2(uv.x / 10.0, uv.y / 17.0), uv / 15.0, still);
  vec2 r = vec2(uv.x * 0.8 - uv.y * 0.6, uv.x * 0.6 + uv.y * 0.8);
  vUV2 = mix(vec2(r.x / 31.0, r.y / 45.0), (r + uWind * uTime * 0.6) / 41.0, still) + vec2(0.37, 0.71);
  vMisc = misc;
  vMisc2 = misc2;
  #include <fog_vertex>
}
`;

export const waterFragment = /* glsl */ `
#include <common>
uniform sampler2D uPattern;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;     // linear, x intensity
uniform vec3 uAmbient;      // linear sky ambient x intensity
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform float uNight;
uniform float uRain;
uniform float uQuality;     // 0 low, 1 medium, 2 high
uniform vec4 uRings[${MAX_RINGS}];  // world x, z, start time, strength
uniform int uRingCount;
#ifdef HORIZON
uniform sampler2D uHorizonTex;
uniform float uHorizonRows;
#endif
varying vec2 vUV1;
varying vec2 vUV2;
varying vec2 vRel;
varying vec3 vWorld;
varying vec4 vMisc;
varying vec4 vMisc2;
varying vec3 vShallow;
varying vec4 vDeep;
varying vec2 vTan;
#include <fog_pars_fragment>

float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

vec3 skyColour(vec3 R, vec3 L) {
  float h = max(R.y, 0.0);
  vec3 c = mix(mix(uHorizon, uZenith, 0.3), uZenith, pow(h, 0.5));
  // the glow around a low sun: the warm path across the water at dawn and dusk
  vec3 glowCol = uSunColor / max(1.0, max(uSunColor.r, max(uSunColor.g, uSunColor.b)));
#ifdef USE_FOG
  if (atmo[0].w > 0.5) glowCol = atmo[2].rgb;
#endif
  float az = max(dot(normalize(R.xz + 1e-4), normalize(L.xz + 1e-4)), 0.0);
  float low = 1.0 - smoothstep(0.05, 0.45, L.y);
  c = mix(c, glowCol * 1.15, pow(az, 5.0) * pow(1.0 - h, 3.0) * low * smoothstep(-0.12, 0.0, L.y) * 0.85);
  return c;
}

void main() {
  float depth = vMisc.x;
  float edge = vMisc.y;
  float rapids = vMisc.z;
  float falls = vMisc.w;
  float clarity = vMisc2.x;
  float duck = vMisc2.y;
  float still = vMisc2.w;
  float speed = vDeep.a * 8.0;

  vec3 V = cameraPosition - vWorld;
  float camDist = length(V);
  V /= camDist;
  float near = 1.0 - smoothstep(40.0, 700.0, camDist);

  vec4 t1 = texture2D(uPattern, vUV1);
  vec4 t2 = uQuality > 0.5 ? texture2D(uPattern, vUV2) : vec4(0.5, 0.5, 0.0, t1.a);

  // ---- normal: two layers of bold ripple shapes, in (across, along) space rotated into the world
  vec2 nT = (t1.rg * 2.0 - 1.0) * 0.65 + (t2.rg * 2.0 - 1.0) * 0.45;
  float rough = mix(0.28, 0.75, rapids) * (0.35 + 0.65 * near) + falls * 0.4;
#ifdef SEA
  rough *= 0.75;
#endif
  // wind patches: calm glassy areas between ruffled ones, so the ripple shapes never read as an even net
  rough *= mix(0.35, 1.35, smoothstep(0.3, 0.7, t2.a));
  nT *= rough;
  vec2 along = vTan, across = vec2(-vTan.y, vTan.x);
  vec2 nW = across * nT.x + along * nT.y;

  // ---- rings: splashes, wading, wakes (uniform list) and rain (procedural cells)
  float ringFoam = 0.0;
  for (int i = 0; i < ${MAX_RINGS}; i++) {
    if (i >= uRingCount) break;
    vec4 rg = uRings[i];
    float age = uTime - rg.z;
    if (age < 0.0 || age > 4.0) continue;
    vec2 dv = vRel - rg.xy;
    float d = length(dv);
    float rad = age * (1.2 + rg.w * 1.6);
    float band = 1.0 - smoothstep(0.0, 0.18 + 0.12 * rg.w, abs(d - rad));
    float fade = (1.0 - age / 4.0) * min(1.0, rg.w);
    nW += (dv / max(d, 0.001)) * band * fade * 0.9 * sin((d - rad) * 18.0);
    ringFoam += band * fade * 0.8;
    ringFoam += (1.0 - smoothstep(0.0, 0.25 + rg.w * 0.6, d)) * (1.0 - smoothstep(0.0, 1.2, age)) * rg.w;
  }
  if (uRain > 0.01 && uQuality > 0.5) {
    vec2 rc = vRel * 1.6;
    vec2 cell = floor(rc);
    float hsh = hash12(cell);
    vec2 ctr = cell + 0.25 + 0.5 * vec2(hsh, fract(hsh * 7.31));
    float ph = fract(uTime * 1.1 + hsh * 13.7);
    float d = length(rc - ctr);
    float ring = (1.0 - smoothstep(0.0, 0.06, abs(d - ph * 0.45))) * (1.0 - ph) * step(hsh, uRain);
    nW += normalize(rc - ctr + 1e-4) * ring * 0.6;
    ringFoam += ring * 0.35 * near;
  }

  vec3 N = normalize(vec3(nW.x, 1.0, nW.y));
#ifdef SEA
  // chunky faceted swell
  vec3 fn = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (fn.y < 0.0) fn = -fn;
  N = normalize(vec3(N.x + fn.x * 1.4, 1.0, N.z + fn.z * 1.4));
#endif

  vec3 L = normalize(uSunDir);
  float sunUp = smoothstep(-0.05, 0.12, L.y);
  float shadow = 1.0;
#ifdef USE_FOG
  shadow = atmoCloudShadow(vWorld + vec3(atmo[8].x, 0.0, atmo[8].y));
#endif

  // ---- body colour by depth
  float dk = smoothstep(0.0, clarity, depth);
  vec3 body = mix(vShallow, vDeep.rgb, pow(dk, 0.75));
  vec3 light = uAmbient * 0.36 + uSunColor * (0.08 + 0.17 * max(L.y, 0.0)) * shadow * sunUp;
  vec3 col = body * light;

  // ---- reflection: sky sheen by fresnel, painted rather than mirrored
  bool below = !gl_FrontFacing;
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = 0.04 + 0.52 * pow(1.0 - ndv, 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 refl = skyColour(R, L);
#ifdef HORIZON
  if (vMisc2.z >= 0.0) {
    float az = atan(R.z, R.x) / 6.2831853 + 0.5;
    vec4 hz = texture2D(uHorizonTex, vec2(az, (vMisc2.z + 0.5) / uHorizonRows));
    float elev = hz.r * 0.25;                        // tan of the skyline elevation
    float land = 1.0 - smoothstep(elev - 0.012, elev + 0.004, R.y);
    vec3 landCol = pow(hz.gba, vec3(2.2)) * (uAmbient * 0.55 + uSunColor * 0.12 * sunUp);
    landCol = mix(landCol, uHorizon, 0.3);
    refl = mix(refl, landCol, land * 0.92);
  }
#endif
  col = mix(col, refl, fres * (1.0 - duck * 0.0));

  // ---- painted highlights: crest lines catch the sky, glitter toward the sun
  float crest = smoothstep(0.45, 0.75, t1.b * 0.8 + t2.b * 0.5);
  col += refl * crest * 0.16 * near * (1.0 - falls);
  float sdot = max(dot(R, L), 0.0);
  float glint = pow(sdot, mix(220.0, 60.0, rapids)) * (0.4 + 1.6 * crest);
  glint = smoothstep(0.25, 0.6, glint) * 1.6 + pow(sdot, 900.0) * 3.0;
  col += uSunColor * glint * shadow * sunUp * (1.0 - falls * 0.7);
  // moonlit glitter at night
  col += vec3(0.6, 0.7, 1.0) * smoothstep(0.3, 0.55, pow(max(dot(R, -L), 0.0), 160.0) * (0.4 + 1.6 * crest)) * uNight * 0.6;

  // ---- whitewater: rapids streaks along the flow, falls sheets, shore foam and the bright waterline
  float foamTex = t1.a * 0.65 + t2.a * 0.45;
  float streak = smoothstep(0.72, 0.86, foamTex + 0.2 * rapids) * rapids;
  float shore = 1.0 - smoothstep(0.04, 0.22 + 0.15 * rapids, depth + (t2.a - 0.5) * 0.25);
  float pulse = 0.65 + 0.35 * sin(uTime * 1.4 + vRel.x * 0.11 + vRel.y * 0.07);
  float line = 1.0 - smoothstep(0.02, 0.08, depth);
  float foam = max(max(streak, shore * pulse * smoothstep(0.4, 0.62, foamTex) * 0.8), line * 0.85);
#ifdef SEA
  // breaking lines that travel toward the beach
  float bands = fract(depth * 0.42 - uTime * 0.16 + (t2.a - 0.5) * 0.35);
  float brk = (1.0 - smoothstep(0.0, 0.12, abs(bands - 0.5))) * (1.0 - smoothstep(0.6, 3.2, depth)) * smoothstep(0.02, 0.3, depth);
  foam = max(foam, brk * smoothstep(0.35, 0.55, foamTex + 0.2));
#endif
  foam = max(foam, min(1.0, ringFoam));
  float fallSheet = falls * (0.75 + 0.25 * smoothstep(0.3, 0.7, t1.a));
  foam = max(foam, fallSheet);
  vec3 foamCol = vec3(0.96, 0.95, 0.92) * (uAmbient * 0.5 + uSunColor * 0.35 * shadow * sunUp + 0.04);
  col = mix(col, foamCol, clamp(foam, 0.0, 1.0) * (1.0 - duck * 0.6));

  // ---- duckweed on still bayou water: flat chartreuse patches
  if (duck > 0.01) {
    float patchN = texture2D(uPattern, vUV2 * 0.37).a;
    float dw = smoothstep(0.58, 0.6, patchN * 0.7 + t1.a * 0.3) * duck * (1.0 - streak);
    vec3 dcol = mix(vec3(0.42, 0.55, 0.12), vec3(0.62, 0.62, 0.16), t1.a) * light;
    col = mix(col, dcol, dw);
    foam *= 1.0 - dw;
  }

  // ---- opacity: see the bed in the shallows, fade the waterline into the ground, fade the edges
  float alpha = mix(0.18, 0.96, smoothstep(0.0, clarity, depth));
  alpha = max(alpha, fres * 0.9);
  alpha = max(alpha, clamp(foam, 0.0, 1.0));
  alpha *= smoothstep(-0.02, 0.06, depth) * edge;
#ifndef SEA
  alpha = mix(alpha, 1.0, near * 0.0);
#endif

  if (below) {
    // seen from under the surface: a bright, rippling ceiling in the water colour
    col = mix(vShallow * 1.3, uHorizon, 0.35 * (1.0 - fres)) * (0.6 + 0.5 * crest);
    alpha = 0.85;
  }

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

/** Mist, spray and splash droplets: one instanced draw of small blocky cubes, animated on the GPU. */
export const particleVertex = /* glsl */ `
attribute vec4 iA;   // x, y, z (anchor-relative), t0
attribute vec4 iB;   // vx, vy, vz, life
attribute vec4 iC;   // size, kind (0 looping mist, 1 one-shot droplet), seed, gravity
uniform float uTime;
varying float vAlpha;
varying vec3 vNormal2;
varying float vKind;
varying vec3 vWorldP;
#include <fog_pars_vertex>
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
void main() {
  float life = iB.w;
  float age, ph, size;
  vec3 c;
  if (iC.y < 0.5) {
    age = mod(uTime - iA.w, life);
    ph = age / life;
    c = iA.xyz + iB.xyz * age + vec3(0.0, 0.6 * age, 0.0);
    size = iC.x * (0.5 + ph * 1.5);
    vAlpha = sin(ph * 3.14159) * 0.5;
  } else {
    age = uTime - iA.w;
    ph = age / life;
    c = iA.xyz + iB.xyz * age + vec3(0.0, -0.5 * iC.w * age * age, 0.0);
    size = iC.x * (1.0 - ph * 0.6);
    vAlpha = (1.0 - ph) * 0.95;
    if (age < 0.0 || age > life || c.y < iA.y - 0.3) { size = 0.0; vAlpha = 0.0; }
  }
  vKind = iC.y;
  mat3 R = rotY(iC.z * 6.28 + age * (0.6 + iC.z)) * rotX(iC.z * 3.1 + age * 0.4);
  vec3 p = c + R * (position * size);
  vNormal2 = R * normal;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  vWorldP = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbient;
varying float vAlpha;
varying vec3 vNormal2;
varying float vKind;
varying vec3 vWorldP;
#include <fog_pars_fragment>
void main() {
  if (vAlpha <= 0.003) discard;
  vec3 n = normalize(vNormal2);
  vec3 L = normalize(uSunDir);
  float lit = 0.55 + 0.45 * max(dot(n, L), 0.0);
  vec3 col = vec3(0.95, 0.96, 0.98) * (uAmbient * 0.55 + uSunColor * 0.3 * lit * smoothstep(-0.05, 0.1, L.y));
  // a rainbow in the mist, about 42 degrees from the point opposite the sun
  if (vKind < 0.5) {
    vec3 V = normalize(vWorldP - cameraPosition);
    float a = dot(V, -L);
    float k = (a - 0.70) / 0.08;
    if (k > 0.0 && k < 1.0 && L.y > 0.0) {
      vec3 bow = clamp(abs(fract(k * 0.85 + vec3(0.0, 0.33, 0.67)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
      col = mix(col, col * bow * 1.6, 0.45 * sin(k * 3.14159));
    }
  }
  gl_FragColor = vec4(col, vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

/** Full-screen tint when the camera is under water (only drawn then). */
export const underVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
export const underFragment = /* glsl */ `
uniform sampler2D uPattern;
uniform float uTime;
uniform vec3 uTint;
uniform float uDepth;
varying vec2 vUv;
void main() {
  vec2 p = vUv * vec2(3.0, 1.8);
  float c = texture2D(uPattern, p + vec2(uTime * 0.03, uTime * 0.02)).b;
  float down = 1.0 - vUv.y;
  vec3 col = uTint * (0.75 + 0.5 * vUv.y) + vec3(c * 0.12 * vUv.y);
  float a = clamp(0.55 + 0.25 * down + uDepth * 0.04, 0.0, 0.9);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;
