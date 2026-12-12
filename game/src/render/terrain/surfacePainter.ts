/**
 * Terrain surface painter: per-vertex ground colour and surface-layer weights for the detailed terrain material.
 * Pure (no three/DOM): runs in the meshing workers and in tests.
 *
 * Per vertex it writes
 *   colour (sRGB 0..1): the painted base colour, already blended by region, slope, height, moisture and macro
 *                       noise. Far LODs show exactly this, so the land keeps its colours and large patterns at
 *                       any distance; the shader only adds luminance detail on top (design/art.md section 4).
 *   12 surface bytes (three RGBA8 attributes, see SURF_* below) telling the shader which painted patterns apply.
 */
import { clamp, smoothstep } from '../../sim/math';
import { Simplex2 } from '../../sim/noise';
import type { Terrain, TerrainSample } from '../../sim/terrain';
import type { RegionDef } from '../../sim/worldDef';

type RGB = [number, number, number];

/** Byte offsets in the 12-byte surface record. */
export const SURF = {
  // attribute surfA
  grass: 0, earth: 1, sand: 2, rock: 3,
  // attribute surfB
  scree: 4, wet: 5, crease: 6, farm: 7,
  // attribute surfC
  road: 8, across: 9, roadClass: 10, region: 11,
} as const;
export const SURF_STRIDE = 12;

/** Road class codes as stored in the roadClass byte (0..255 -> 0..1 in the shader). */
export const ROAD_CLASS = { footpath: 0, wagon: 85, main: 170, rail: 255 } as const;

/** Art palette per region (design/art.md section 2) plus surface recipe numbers. */
export interface RegionRecipe {
  ground: string; grass: string; rock: string;
  /** Second grass colour mixed in by noise (drier / lusher patches). */
  grassAlt: string;
  /** Sand colour (beaches, washes, dunes). */
  sand: string;
  /** Scree / gravel colour. */
  scree: string;
  /** 0..1 how much flat ground is covered by grass. */
  grassCover: number;
  /** 0..1 share of bare ground that is sand rather than earth. */
  sandiness: number;
  /** 0..1 share of bare flat ground that is gravel / desert pavement (in patches). */
  gravel: number;
  /** 0..1 base moisture (marsh at the high end). */
  moisture: number;
  /** 0..1 strength of rock strata bands. */
  strata: number;
  /** Smooth slope (1 - normal.y) where rock starts and where it is complete. */
  rockFrom: number; rockFull: number;
  /** 0..1 how much talus / scree gathers below steep ground. */
  talus: number;
  /** Snow line, metres (undefined: never snows). */
  snowLine?: number;
}

export const RECIPES: Record<string, RegionRecipe> = {
  big_lonesome: {
    ground: '#b8955a', grass: '#c9b45a', grassAlt: '#a9b456', rock: '#b39d7a', sand: '#d8c08a', scree: '#b8a888',
    grassCover: 0.86, gravel: 0.08, sandiness: 0.15, moisture: 0.15, strata: 0.5, rockFrom: 0.2, rockFull: 0.34, talus: 0.4,
  },
  the_scorch: {
    ground: '#e2b47e', grass: '#b0a258', grassAlt: '#c8a868', rock: '#c2603a', sand: '#e8c088', scree: '#c88a62',
    grassCover: 0.16, gravel: 0.35, sandiness: 0.55, moisture: 0.0, strata: 1, rockFrom: 0.16, rockFull: 0.28, talus: 1,
  },
  hollerhorn_mountains: {
    ground: '#7d7a5c', grass: '#6f9650', grassAlt: '#8a9a58', rock: '#8e8fa0', sand: '#b0a890', scree: '#a29e96',
    grassCover: 0.72, gravel: 0.3, sandiness: 0.05, moisture: 0.3, strata: 0.25, rockFrom: 0.15, rockFull: 0.28, talus: 0.8, snowLine: 1050,
  },
  the_whisperpines: {
    ground: '#5c4630', grass: '#4f7f3c', grassAlt: '#6a8a40', rock: '#707468', sand: '#a89878', scree: '#7e7c70',
    grassCover: 0.62, gravel: 0.1, sandiness: 0.05, moisture: 0.45, strata: 0.2, rockFrom: 0.2, rockFull: 0.34, talus: 0.5, snowLine: 900,
  },
  buttermilk_valley: {
    ground: '#9c7a48', grass: '#8fc05a', grassAlt: '#a8c060', rock: '#a99c8a', sand: '#d8c898', scree: '#aca290',
    grassCover: 0.92, gravel: 0.03, sandiness: 0.05, moisture: 0.35, strata: 0.3, rockFrom: 0.22, rockFull: 0.36, talus: 0.3,
  },
  hickory_hollows: {
    ground: '#6c4a30', grass: '#5f8c3a', grassAlt: '#8a8a3a', rock: '#7c7268', sand: '#c8b890', scree: '#857a6e',
    grassCover: 0.7, gravel: 0.08, sandiness: 0.05, moisture: 0.45, strata: 0.4, rockFrom: 0.2, rockFull: 0.34, talus: 0.4,
  },
  the_gilded_delta: {
    ground: '#8c7a58', grass: '#80ae5a', grassAlt: '#98b060', rock: '#8e8a80', sand: '#e3d3a0', scree: '#9a9488',
    grassCover: 0.85, gravel: 0.05, sandiness: 0.3, moisture: 0.55, strata: 0.3, rockFrom: 0.22, rockFull: 0.36, talus: 0.3,
  },
  mudcat_bayou: {
    ground: '#7a5c3a', grass: '#5c7c3a', grassAlt: '#8e9c6a', rock: '#6c6c58', sand: '#b8a878', scree: '#7a7660',
    grassCover: 0.8, gravel: 0.0, sandiness: 0.05, moisture: 0.8, strata: 0.1, rockFrom: 0.22, rockFull: 0.36, talus: 0.2,
  },
};

function hex(h: string): RGB {
  const v = parseInt(h.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/** Recipe for a region: the art table if it has one, else derived from the world data palette. */
export function recipeFor(r: RegionDef): RegionRecipe {
  const known = RECIPES[r.id];
  if (known) return known;
  const p = r.palette;
  const desert = /desert|mesa/.test(r.biome ?? '');
  return {
    ground: p.ground_alt, grass: p.ground, grassAlt: p.ground_alt, rock: p.steep, sand: '#e3d3a0', scree: p.high,
    grassCover: desert ? 0.2 : 0.8, sandiness: desert ? 0.6 : 0.1, gravel: 0.1, moisture: 0.3, strata: (r.noise.terrace_m ?? 0) > 0 ? 1 : 0.3,
    rockFrom: 0.18, rockFull: 0.32, talus: 0.4, ...(p.snow_from_m !== undefined ? { snowLine: p.snow_from_m } : {}),
  };
}

interface RegionPaint {
  rc: RegionRecipe;
  ground: RGB; grass: RGB; grassAlt: RGB; rock: RGB; sand: RGB; scree: RGB;
  farmland: number;
}

/** Linear blend helpers on RGB triples. */
const mix3 = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export class SurfacePainter {
  readonly stride = SURF_STRIDE;
  readonly regions: RegionPaint[];
  private readonly noise: Simplex2;
  private readonly sea: number;
  private readonly pads: { x: number; z: number; r: number }[];
  private readonly playas: { minX: number; maxX: number; minZ: number; maxZ: number }[];
  private readonly shoreSand: RGB = hex('#e3d3a0');
  private readonly saltPan: RGB = hex('#ece6d4');
  private readonly riverBed: RGB = hex('#9a8a6e');
  private readonly mud: RGB = hex('#8a6440');

  constructor(terrain: Terrain) {
    this.noise = new Simplex2((terrain.def.seed ^ 0x5eed) >>> 0);
    this.sea = terrain.seaLevel;
    this.regions = terrain.regions.map((r) => {
      const rc = recipeFor(r.def);
      return {
        rc, ground: hex(rc.ground), grass: hex(rc.grass), grassAlt: hex(rc.grassAlt), rock: hex(rc.rock), sand: hex(rc.sand), scree: hex(rc.scree),
        farmland: r.def.id === 'buttermilk_valley' ? 1 : 0,
      };
    });
    this.playas = (terrain.def.lakes ?? []).filter((l) => l.has_water === false).map((l) => {
      const xs = l.polygon_m.map((p) => p[0]), zs = l.polygon_m.map((p) => p[1]);
      return { minX: Math.min(...xs) - 60, maxX: Math.max(...xs) + 60, minZ: Math.min(...zs) - 60, maxZ: Math.max(...zs) + 60 };
    });
    this.pads = (terrain.def.plateaus ?? []).filter((p) => p.mode === 'pad').map((p) => ({ x: p.centre_m[0], z: p.centre_m[1], r: p.radius_m }));
  }

  /** Per-region values for the shader: rock and ground colour (sRGB 0..1), strata strength, snow line. */
  regionTable(): { rock: RGB[]; ground: RGB[]; strata: number[]; snowLine: number[] } {
    return {
      rock: this.regions.map((r) => r.rock),
      ground: this.regions.map((r) => r.ground),
      strata: this.regions.map((r) => r.rc.strata),
      snowLine: this.regions.map((r) => r.rc.snowLine ?? 1e5),
    };
  }

  /**
   * Paint one vertex. `slope` = 1 - smooth normal.y; `crease` = curvature in -1..1 (positive = hollow).
   * Writes sRGB 0..1 into col[0..2] and the 12-byte surface record into surf[o..o+11].
   */
  paint(x: number, z: number, s: TerrainSample, slope: number, crease: number, col: number[], surf: Uint8Array, o: number): void {
    const n = this.noise;
    const h = s.height;
    // noise fields: big soft patches (macro), medium patches, fine breakup
    const nMacro = n.noise(x * 0.0007, z * 0.0007) * 0.6 + n.noise(x * 0.0021 + 9.1, z * 0.0021 - 4.2) * 0.4; // -1..1
    const nPatch = n.noise(x * 0.011 + 3.3, z * 0.011 + 1.7) * 0.7 + n.noise(x * 0.045 - 7.7, z * 0.045 + 2.2) * 0.3;
    const nFine = n.noise(x * 0.09 + 0.5, z * 0.09 - 0.9);

    let r = 0, g = 0, b = 0;
    let wGrass = 0, wEarth = 0, wSand = 0, wRock = 0, wScree = 0, wet = 0, farm = 0;
    for (let i = 0; i < this.regions.length; i++) {
      const w = s.weights[i];
      if (w <= 0) continue;
      const P = this.regions[i], rc = P.rc;
      // rock on steep ground, with a ragged edge
      const sl = slope + nFine * 0.03 + nPatch * 0.02;
      const rock = smoothstep(rc.rockFrom, rc.rockFull, sl);
      // talus / scree: just below the rock slope, and in hollows under cliffs
      const talus = (1 - rock) * smoothstep(rc.rockFrom * 0.55, rc.rockFrom, sl + Math.max(0, crease) * 0.15) * rc.talus;
      const rest = Math.max(0, 1 - rock - talus);
      // grass cover thins with slope and in dry patches
      const cover = clamp(rc.grassCover + nPatch * 0.45 + nMacro * 0.15 - slope * 0.8, 0, 1);
      const grass = rest * smoothstep(0.25, 0.75, cover);
      const bare = rest - grass;
      const sandShare = clamp(rc.sandiness + nPatch * 0.35 - Math.max(0, crease) * 0.3, 0, 1);
      const gravelShare = rc.gravel > 0 ? smoothstep(0.1, 0.45, rc.gravel + n.noise(x * 0.019 - 4.4, z * 0.019 + 8.1) * 0.5 - 0.2) : 0;
      const gravel = bare * gravelShare * (1 - sandShare * 0.5);
      const sand = (bare - gravel) * sandShare, earth = bare - gravel - sand;
      const scree = talus + gravel;
      // colours
      let grassCol = mix3(P.grass, P.grassAlt, smoothstep(-0.35, 0.35, nMacro * 0.6 + nPatch * 0.5));
      // tufts of greener / bleached grass in ~25 m patches (lengths and colours vary)
      const tuft = n.noise(x * 0.04 + 11.1, z * 0.04 - 3.3);
      grassCol = tuft > 0 ? mix3(grassCol, P.grassAlt, tuft * 0.5) : mix3(grassCol, mix3(P.grass, P.ground, 0.35), -tuft * 0.45);
      const cr = grass * grassCol[0] + earth * P.ground[0] + sand * P.sand[0] + rock * P.rock[0] + scree * P.scree[0];
      const cg = grass * grassCol[1] + earth * P.ground[1] + sand * P.sand[1] + rock * P.rock[1] + scree * P.scree[1];
      const cb = grass * grassCol[2] + earth * P.ground[2] + sand * P.sand[2] + rock * P.rock[2] + scree * P.scree[2];
      r += w * cr; g += w * cg; b += w * cb;
      wGrass += w * grass; wEarth += w * earth; wSand += w * sand; wRock += w * rock; wScree += w * scree;
      wet += w * rc.moisture;
      if (P.farmland > 0) farm += w * P.farmland;
    }

    // --- overlays that override the regional mix ---------------------------------------------
    const over = (k: number, c: RGB, layer: 'earth' | 'sand' | 'scree' | 'grass') => {
      if (k <= 0) return;
      r += (c[0] - r) * k; g += (c[1] - g) * k; b += (c[2] - b) * k;
      wGrass *= 1 - k; wEarth *= 1 - k; wSand *= 1 - k; wRock *= 1 - k; wScree *= 1 - k;
      if (layer === 'earth') wEarth += k; else if (layer === 'sand') wSand += k; else if (layer === 'scree') wScree += k; else wGrass += k;
    };
    // beaches and tidal flats just above sea level
    const shore = smoothstep(this.sea + 3.2, this.sea + 0.6, h + nPatch * 0.6) * (1 - smoothstep(0.18, 0.32, slope));
    if (shore > 0) {
      const marshy = clamp(wet - 0.5, 0, 1) * 2; // bayou / delta flats are mud, elsewhere sand
      over(shore * (1 - marshy), this.shoreSand, 'sand');
      over(shore * marshy * 0.7, this.mud, 'earth');
      wet = Math.max(wet, smoothstep(this.sea + 1.6, this.sea + 0.2, h));
    }
    // river beds: pebbly gravel bars, wet banks
    if (s.river > 0) {
      // banks: wet mud and sand along the edge, pebbly bars toward the channel
      over(smoothstep(0, 0.35, s.river) * 0.8, this.mud, 'earth');
      over(smoothstep(0.3, 0.8, s.river) * 0.85, this.riverBed, 'scree');
      wet = Math.max(wet, smoothstep(0, 0.4, s.river));
    }
    // lakes: wet sandy shores; dry playa: salt crust with polygon cracks
    if (s.lake > 0) {
      const playa = this.playas.some((p) => x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ);
      if (playa) over(s.lake, this.saltPan, 'earth');
      else { over(s.lake * 0.75, this.shoreSand, 'sand'); wet = Math.max(wet, s.lake); }
    }
    // cuttings expose earth and rock; embankments are gravelly fill
    if (s.corridorCut !== 0 && slope > 0.06) {
      const k = smoothstep(0.06, 0.2, slope);
      if (s.corridorCut > 0.4) over(k * smoothstep(0.4, 2.5, s.corridorCut) * 0.8, this.regions[s.region].ground, 'earth');
      else if (s.corridorCut < -0.4) over(k * smoothstep(0.4, 2.5, -s.corridorCut) * 0.6, this.regions[s.region].scree, 'scree');
    }
    // settlement pads: trampled earth toward the middle
    let pad = 0;
    for (const p of this.pads) {
      const dx = x - p.x, dz = z - p.z;
      if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
      pad = Math.max(pad, smoothstep(p.r, p.r * 0.35, Math.sqrt(dx * dx + dz * dz)));
    }
    if (pad > 0) over(pad * clamp(0.35 + nPatch * 0.4, 0, 0.7), this.regions[s.region].ground, 'earth');

    // moisture: near water, hollows; drained on slopes
    wet = clamp(wet + Math.max(0, crease) * 0.25 - slope * 0.6, 0, 1);

    // farmland: flat, away from roads, rivers, towns, in big patches (the rest stays meadow and orchard)
    if (farm > 0) {
      farm *= (1 - smoothstep(0.05, 0.11, slope)) * (1 - s.river) * (1 - s.lake) * (1 - pad) * (1 - smoothstep(0.2, 0.8, s.road + s.rail));
      farm *= smoothstep(-0.25, 0.15, n.noise(x * 0.0016 - 2.2, z * 0.0016 + 6.6));
    }

    // macro value / hue variation (painted, slow): +-7% value, warm/cool drift
    const v = 1 + nMacro * 0.07 + nPatch * 0.025;
    const warm = nMacro * 0.025;
    col[0] = clamp(r * v * (1 + warm), 0, 1);
    col[1] = clamp(g * v, 0, 1);
    col[2] = clamp(b * v * (1 - warm), 0, 1);

    // surface record
    const sum = wGrass + wEarth + wSand + wRock + wScree || 1;
    surf[o + SURF.grass] = Math.round((wGrass / sum) * 255);
    surf[o + SURF.earth] = Math.round((wEarth / sum) * 255);
    surf[o + SURF.sand] = Math.round((wSand / sum) * 255);
    surf[o + SURF.rock] = Math.round((wRock / sum) * 255);
    surf[o + SURF.scree] = Math.round((wScree / sum) * 255);
    surf[o + SURF.wet] = Math.round(wet * 255);
    surf[o + SURF.crease] = Math.round(clamp(crease * 0.5 + 0.5, 0, 1) * 255);
    surf[o + SURF.farm] = Math.round(clamp(farm, 0, 1) * 255);
    // roads and rails: strongest wins
    const isRail = s.rail > s.road;
    const m = isRail ? s.rail : s.road;
    const across = isRail ? s.railAcross : s.roadAcross;
    surf[o + SURF.road] = Math.round(clamp(m, 0, 1) * 255);
    surf[o + SURF.across] = Math.round(clamp(across / 4 + 0.5, 0, 1) * 255);
    surf[o + SURF.roadClass] = isRail ? ROAD_CLASS.rail : s.roadClass === 0 ? ROAD_CLASS.footpath : s.roadClass === 1 ? ROAD_CLASS.wagon : ROAD_CLASS.main;
    surf[o + SURF.region] = s.region;
  }
}
