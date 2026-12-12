/**
 * The detailed terrain material: three.js Lambert (flat shaded, so the low-poly facets stay crisp and the shared
 * atmosphere chunks still apply) with painted ground patterns added on top of the vertex colour.
 *
 *   albedo = vertexColour x (1 + detail)          (design/art.md section 4; detail is luminance only)
 *
 * Inputs per vertex (built in the workers by surfacePainter.ts): layer weights (grass, earth, sand, rock, scree),
 * wetness, crease, farmland, road / rail mask, signed across-road coordinate, road class and region index.
 * Snow, facet rock, strata, roads, fields, shore foam and wetness are drawn here from world position.
 *
 * Texture lookups per fragment (all on one 256x256 pattern texture): low 0, medium 3, high 5.
 */
import * as THREE from 'three';
import { patternTexture } from './patterns';
import type { TerrainQuality } from './settings';

export const MAX_REGIONS = 16;

export interface TerrainRegionTable {
  /** sRGB 0..1 */
  rock: [number, number, number][];
  ground: [number, number, number][];
  strata: number[];
  snowLine: number[];
}

/** Uniforms other systems may drive (weather, seasons). */
export interface TerrainFxUniforms {
  /** 0..1 extra ground wetness (rain). The material also follows the shared atmosphere wetness. */
  uWetness: { value: number };
  /** Metres added to every region's snow line (negative brings snow lower, e.g. winter). */
  uSnowOffset: { value: number };
  /** 0..1 global snow cover multiplier (0 = no snow anywhere). */
  uSnowAmount: { value: number };
  /** Floating origin (world x, z of local 0,0). Set by the streamer. */
  uOrigin: { value: THREE.Vector2 };
  /** Seconds, for the shore foam (the shared atmosphere time is used when present). */
  uTerrainTime: { value: number };
}

const QUALITY_LEVEL: Record<TerrainQuality, number> = { low: 0, medium: 1, high: 2 };

const linear = (c: [number, number, number]): THREE.Vector3 => {
  const col = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
  return new THREE.Vector3(col.r, col.g, col.b);
};
const hexLinear = (h: number): THREE.Vector3 => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };

const VERT_PARS = /* glsl */ `
attribute float skirt;
attribute vec4 surfA;
attribute vec4 surfB;
attribute vec4 surfC;
uniform vec2 uOrigin;
varying float vSkirt;
varying vec4 vSurfA;
varying vec4 vSurfB;
varying vec4 vSurfC;
varying vec3 vTWorld;
flat varying float vRegion;
`;

const VERT_MAIN = /* glsl */ `
vSkirt = skirt;
vSurfA = surfA; vSurfB = surfB; vSurfC = surfC;
vRegion = surfC.w * 255.0;
vTWorld = (modelMatrix * vec4(transformed, 1.0)).xyz + vec3(uOrigin.x, 0.0, uOrigin.y);
`;

const FRAG_PARS = /* glsl */ `
#define MAX_TREGIONS ${MAX_REGIONS}
uniform sampler2D tTerrainPattern;
uniform float uWetness;
uniform float uSnowOffset;
uniform float uSnowAmount;
uniform float uTerrainTime;
uniform float uSeaLevel;
uniform vec3 uRegionRock[MAX_TREGIONS];
uniform vec3 uRegionGround[MAX_TREGIONS];
uniform vec2 uRegionInfo[MAX_TREGIONS]; // strata strength, snow line
uniform vec3 uSnowColor;
uniform vec3 uDustColor;
uniform vec3 uBallastColor;
uniform vec3 uCrops[5]; // ploughed, wheat, green crop, hay, hedge
varying float vSkirt;
varying vec4 vSurfA;
varying vec4 vSurfB;
varying vec4 vSurfC;
varying vec3 vTWorld;
flat varying float vRegion;

float tLum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float tHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 terrainSurface(vec3 base) {
  vec3 W = vTWorld;
  float dist = length(vViewPosition);
  vec3 N = normalize(cross(dFdx(W), dFdy(W)));
  N *= sign(N.y + 1e-5);
  N = mix(N, vec3(0.0, 1.0, 0.0), step(0.5, vSkirt));
  float fslope = 1.0 - N.y;
  int region = int(vRegion + 0.5);
  float strataK = uRegionInfo[region].x;

  float wg = vSurfA.x, we = vSurfA.y, ws = vSurfA.z, wr = vSurfA.w;
  float wsc = vSurfB.x, wet = vSurfB.y, crease = vSurfB.z * 2.0 - 1.0, farm = vSurfB.w;
  float rm = vSurfC.x, across = (vSurfC.y - 0.5) * 4.0, cls = vSurfC.z;

  // detail fades: fine strokes near, patches to the middle distance, nothing far (vertex colour carries it)
  float fNear = 1.0 - smoothstep(20.0, 110.0, dist);
  float fMid = 1.0 - smoothstep(90.0, 700.0, dist);

#if TERRAIN_Q >= 1
  vec4 mac = texture2D(tTerrainPattern, W.xz * (1.0 / 1530.0) + vec2(0.31, 0.77));
  vec4 dN = texture2D(tTerrainPattern, W.xz * (1.0 / 3.3));
  vec4 dM = texture2D(tTerrainPattern, mat2(0.8, -0.6, 0.6, 0.8) * W.xz * (1.0 / 19.0));
#else
  vec4 mac = vec4(0.5); vec4 dN = vec4(0.5); vec4 dM = vec4(0.5);
#endif
#if TERRAIN_Q >= 2
  vec4 dN2 = texture2D(tTerrainPattern, mat2(0.6, 0.8, -0.8, 0.6) * W.xz * (1.0 / 1.37) + vec2(0.5, 0.25));
  dN = mix(dN, dN2, 0.35);
  vec2 ruv = abs(N.x) > abs(N.z) ? W.zy : W.xy;
  vec4 dR = texture2D(tTerrainPattern, ruv * (1.0 / 7.0));
#else
  vec4 dR = dM;
#endif

  // ---- rock on steep facets (crisp: decided per facet, so the low-poly planes read as stone) ----
  float rockFacet = smoothstep(0.40, 0.55, fslope + (dM.a - 0.5) * 0.08) * (1.0 - step(0.5, vSkirt));
  float rockAmt = max(wr, rockFacet * (1.0 - rm));
  vec3 rockCol = uRegionRock[region];
  vec3 col = mix(base, mix(base, rockCol, 0.75), rockFacet * (1.0 - wr) * (1.0 - rm));

  // ---- painted detail (luminance), per layer ----
  float dGrass = (dN.r - 0.5) * 0.26 * fNear + (dM.r - 0.5) * 0.12 * fMid + (dM.a - 0.5) * 0.10 * fMid;
  float dEarth = (dN.g - 0.5) * 0.34 * fNear + (dM.g - 0.5) * 0.14 * fMid + (dM.a - 0.5) * 0.06 * fMid;
  float dSand = (dN.b - 0.5) * 0.14 * fNear + (dM.b - 0.5) * 0.20 * fMid;
  float dScree = (dN.g - 0.5) * 0.40 * fNear + (dM.g - 0.5) * 0.22 * fMid;
  // strata: horizontal bands with a value step per band, lighter ledge tops, wobbling a little
  float fadeR = 1.0 - smoothstep(600.0, 2600.0, dist);
  float sy = W.y + (dR.a - 0.5) * 1.6 + (mac.a - 0.5) * 7.0;
  float bandId = floor(sy / 2.2);
  float band = fract(sy / 2.2);
  float bh = tHash(vec2(bandId, 7.0));
  float thick = step(0.72, tHash(vec2(floor(sy / 7.7), 3.0)));
  float dRock = ((bh - 0.5) * 0.30 + smoothstep(0.82, 0.97, band) * 0.16 - thick * 0.06) * strataK * fadeR
              + (dR.a - 0.5) * 0.18 * fMid + (dR.g - 0.5) * 0.14 * fNear;
  float detail = wg * dGrass + we * dEarth + ws * dSand + wsc * dScree + rockAmt * dRock;

  // a slow painted drift of value so no hillside is one flat colour (all distances)
  detail += (mac.a - 0.5) * 0.10;
  // creases darker, crests lighter: brings out the land's shape
  detail -= crease * 0.20;

  // ---- roads, trails and the rail bed ----
  if (rm > 0.004) {
    float aa = abs(across);
    float rag = (dN.a - 0.5) * 0.35 * fNear + (dM.a - 0.5) * 0.45;
    float far = smoothstep(120.0, 420.0, dist);
    vec3 dust = mix(uRegionGround[region], uDustColor, 0.45);
    float shape, d = 0.0;
    vec3 rc = dust;
    if (cls > 0.83) {
      // rail bed: ballast strip, gravel shoulders, a darker drainage line
      shape = 1.0 - smoothstep(0.9, 1.25, aa + rag * 0.3);
      rc = mix(uBallastColor, dust, smoothstep(0.55, 0.9, aa) * 0.6);
      d = (dN.g - 0.5) * 0.40 * fNear + (dM.g - 0.5) * 0.12 - smoothstep(1.0, 1.15, aa) * 0.14;
    } else if (cls > 0.5) {
      // main road: packed, two broad wheel tracks, a lighter crown
      shape = 1.0 - smoothstep(0.85, 1.2, aa + rag * 0.5);
      float tracks = 1.0 - smoothstep(0.08, 0.22, abs(aa - 0.48));
      d = -tracks * 0.13 + (1.0 - smoothstep(0.0, 0.2, aa)) * 0.06 + (dN.g - 0.5) * 0.18 * fNear;
    } else if (cls > 0.17) {
      // wagon trail: two narrow ruts, a grassy crown
      shape = 1.0 - smoothstep(0.8, 1.15, aa + rag * 0.6);
      float ruts = 1.0 - smoothstep(0.05, 0.16, abs(aa - 0.5));
      float crown = (1.0 - smoothstep(0.18, 0.32, aa + rag * 0.2)) * (1.0 - far);
      rc = mix(dust, base, crown * 0.85);
      d = -ruts * 0.18 + (dN.g - 0.5) * 0.16 * fNear;
    } else {
      // footpath: a thin worn line, ragged
      shape = 1.0 - smoothstep(0.45, 0.9, aa + rag * 0.8);
      d = (dN.g - 0.5) * 0.16 * fNear;
    }
    float paint = mix(shape * smoothstep(0.0, 0.25, rm), rm * 0.85, far);
    col = mix(col, rc, paint);
    detail = mix(detail, d * (1.0 - far), paint);
    rockAmt *= 1.0 - paint;
  }

  // ---- fields and pasture (Buttermilk Valley) ----
  if (farm > 0.01) {
    vec2 p = mat2(0.94, -0.34, 0.34, 0.94) * W.xz;
    vec2 cs = vec2(96.0, 148.0);
    vec2 g = p / cs;
    g.x += step(1.0, mod(floor(g.y), 2.0)) * 0.37; // brick-offset rows of parcels
    vec2 cid = floor(g);
    vec2 f = fract(g);
    float h = tHash(cid);
    float h2 = tHash(cid + 17.3);
    vec2 inM = min(f, 1.0 - f) * cs; // metres to the parcel edge
    float edge = min(inM.x, inM.y);
    float rowsK = 1.0 - smoothstep(60.0, 220.0, dist);
    float rowCoord = h2 > 0.5 ? f.x * cs.x : f.y * cs.y;
    float rows = sin(rowCoord * 3.92699) * rowsK; // 1.6 m rows
    vec3 crop; float cd = 0.0;
    if (h < 0.22) { crop = uCrops[0]; cd = rows * 0.14; }                       // ploughed
    else if (h < 0.42) { crop = uCrops[1]; cd = rows * 0.07; }                  // wheat
    else if (h < 0.58) { crop = uCrops[2]; cd = rows * 0.10; }                  // green crop in rows
    else if (h < 0.70) { crop = uCrops[3]; cd = sin(rowCoord * 0.785) * 0.05; } // hay, broad mown stripes
    else { crop = base; cd = sin(rowCoord * 0.52) * 0.04 * fMid; }               // pasture, mowing stripes
    float w = smoothstep(0.0, 0.25, farm) * smoothstep(1.2, 3.5, edge);
    float hedge = (1.0 - smoothstep(0.9, 2.2 + dist * 0.004, edge)) * smoothstep(0.2, 0.5, farm) * step(0.3, tHash(cid + 3.1));
    col = mix(col, crop, w * 0.9);
    detail = mix(detail, cd + (dN.r - 0.5) * 0.12 * fNear, w);
    col = mix(col, uCrops[4], hedge * 0.85);
  }

  detail = clamp(detail, -0.24, 0.2);
  col *= 1.0 + detail;

  // ---- snow: gathers by height on flat facets, soft noisy edge ----
  float snowLine = uRegionInfo[region].y + uSnowOffset;
  float sn = smoothstep(snowLine - 40.0, snowLine + 60.0, W.y + (mac.a - 0.5) * 140.0 + (dM.a - 0.5) * 40.0 * fMid);
  sn *= 1.0 - smoothstep(0.30, 0.48, fslope + (dN.a - 0.5) * 0.12 * fNear - crease * 0.1);
  sn = clamp(sn * uSnowAmount, 0.0, 1.0);
  vec3 snow = uSnowColor * (1.0 + (dM.a - 0.5) * 0.08 * fMid - max(crease, 0.0) * 0.12);
  col = mix(col, snow, sn);

  // ---- wetness: water's edge, marsh, rain ----
#ifdef USE_FOG
  float rain = max(uWetness, atmo[8].w);
  float tSec = atmo[3].w > 0.0 ? atmo[3].w : uTerrainTime;
#else
  float rain = uWetness;
  float tSec = uTerrainTime;
#endif
  float wetAll = clamp(max(wet, rain * (1.0 - smoothstep(0.2, 0.5, fslope)) * 0.8) * (1.0 - sn), 0.0, 1.0);
  col *= mix(1.0, 0.62, wetAll * (0.7 + 0.3 * (1.0 - rockAmt)));
  // standing water in wet hollows (marsh, after rain)
  float puddle = smoothstep(0.6, 0.66, dM.a * 0.6 + mac.a * 0.3 + wetAll * 0.35 + max(crease, 0.0) * 0.4 - fslope * 3.0 - rm) * step(0.55, wetAll);
  col = mix(col, vec3(0.05, 0.09, 0.09) + uSnowColor * 0.05, puddle * 0.8);

  // ---- sea shore: wet sand band and foam lines at the water's edge ----
  float above = W.y - uSeaLevel;
  if (above < 1.4 && above > -0.6) {
    float sandy = smoothstep(0.2, 0.5, ws + wsc);
    float wave = sin(tSec * 0.7 + (W.x + W.z) * 0.035) * 0.12 + sin(tSec * 0.31 - W.x * 0.021) * 0.06;
    col *= mix(1.0, 0.78, (1.0 - smoothstep(0.35, 0.9, above - wave * 0.5)) * sandy);
    float foam = (1.0 - smoothstep(0.0, 0.05 + dist * 0.0004, abs(above - 0.16 - wave))) * sandy;
    foam += (1.0 - smoothstep(0.0, 0.035 + dist * 0.0003, abs(above - 0.42 - wave * 1.5))) * sandy * 0.5 * (dM.a > 0.45 ? 1.0 : 0.0);
    col = mix(col, vec3(0.86, 0.88, 0.86), clamp(foam, 0.0, 1.0) * 0.85);
  }
  return col;
}
`;

export class TerrainMaterialFx {
  readonly material: THREE.MeshLambertMaterial;
  readonly uniforms: TerrainFxUniforms & Record<string, THREE.IUniform>;
  /** Fragment texture lookups at this quality. */
  readonly lookups: number;

  constructor(quality: TerrainQuality, table: TerrainRegionTable, seaLevel: number) {
    const q = QUALITY_LEVEL[quality];
    this.lookups = q === 0 ? 0 : q === 1 ? 3 : 5;
    const pad = <T>(arr: T[], fill: () => T): T[] => Array.from({ length: MAX_REGIONS }, (_, i) => arr[i] ?? fill());
    this.uniforms = {
      uWetness: { value: 0 },
      uSnowOffset: { value: 0 },
      uSnowAmount: { value: 1 },
      uOrigin: { value: new THREE.Vector2() },
      uTerrainTime: { value: 0 },
      tTerrainPattern: { value: patternTexture() },
      uSeaLevel: { value: seaLevel },
      uRegionRock: { value: pad(table.rock.map(linear), () => new THREE.Vector3(0.4, 0.4, 0.4)) },
      uRegionGround: { value: pad(table.ground.map(linear), () => new THREE.Vector3(0.4, 0.3, 0.2)) },
      uRegionInfo: { value: pad(table.strata.map((s, i) => new THREE.Vector2(s, table.snowLine[i])), () => new THREE.Vector2(0, 1e5)) },
      uSnowColor: { value: hexLinear(0xeef2f6) },
      uDustColor: { value: hexLinear(0xd8be8a) },
      uBallastColor: { value: hexLinear(0x8e847a) },
      uCrops: { value: [hexLinear(0x8a6440), hexLinear(0xe0c462), hexLinear(0x7fb04e), hexLinear(0xcfc06a), hexLinear(0x4f7a34)] },
    };
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.material.name = 'terrain_fx';
    this.material.defines = { TERRAIN_Q: q };
    this.material.customProgramCacheKey = () => `terrain_fx_${q}`;
    this.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_MAIN}`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${FRAG_PARS}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = terrainSurface(diffuseColor.rgb);')
        // skirts (vertical seam fillers) are lit as if they faced up, like the ground around them
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, step(0.5, vSkirt)));');
    };
  }

  /** Fill the per-region uniforms (the table comes from a worker once the world is loaded). */
  setRegionTable(table: TerrainRegionTable, seaLevel: number): void {
    const u = this.uniforms;
    const rock = u.uRegionRock.value as THREE.Vector3[], ground = u.uRegionGround.value as THREE.Vector3[], info = u.uRegionInfo.value as THREE.Vector2[];
    for (let i = 0; i < Math.min(MAX_REGIONS, table.rock.length); i++) {
      rock[i].copy(linear(table.rock[i]));
      ground[i].copy(linear(table.ground[i]));
      info[i].set(table.strata[i], table.snowLine[i]);
    }
    u.uSeaLevel.value = seaLevel;
  }

  dispose(): void { this.material.dispose(); }
}
