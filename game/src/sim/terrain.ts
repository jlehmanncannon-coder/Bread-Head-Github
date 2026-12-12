/**
 * Terrain: deterministic height(x,z), biome(x,z) and ground colour from a WorldDef.
 * Pure (no three/DOM) so it runs on the main thread, in meshing workers, in tests and on a server.
 */
import { clamp, hexToRgb, lerp, smoothstep } from './math';
import { Simplex2 } from './noise';
import { hash2f, hashString } from './rng';
import { atHit, bakeSpline, monotonicDownhill, smoothProfile, SplineIndex, type BakedSpline, type SplineHit } from './spline';
import type { RegionDef, WorldDef } from './worldDef';

type RGB = [number, number, number];

interface RegionRuntime {
  def: RegionDef;
  index: number;
  minX: number; maxX: number; minZ: number; maxZ: number;
  px: Float64Array; pz: Float64Array;
  halfBlend: number;
  ox: number; oz: number; // noise offsets derived from id
  freq: number;
  ground: RGB; groundAlt: RGB; high: RGB; steep: RGB; snow: RGB | null;
}

/** Result of a full sample. Reuse one instance to avoid allocation. */
export class TerrainSample {
  height = 0;
  /** Index of the region with the largest weight. */
  region = 0;
  /** Normalised region weights (length = regions.length). */
  weights: Float64Array;
  /** 0..1 strength of road / rail / river-bed surface at this point. */
  road = 0;
  rail = 0;
  river = 0;
  /** Water surface height if inside a river channel, else -Infinity. */
  riverWater = -Infinity;
  constructor(nRegions: number) { this.weights = new Float64Array(nRegions); }
}

export class Terrain {
  readonly def: WorldDef;
  readonly regions: RegionRuntime[];
  readonly splines: BakedSpline[];
  readonly seaLevel: number;
  private readonly noise: Simplex2;
  private readonly splineIndex: SplineIndex;
  private readonly defaultRegion: number;
  private readonly hits = new Map<number, SplineHit>();
  private readonly tmp: TerrainSample;
  private readonly colors: { shore: RGB; road: RGB; rail: RGB; riverBed: RGB };

  constructor(def: WorldDef) {
    this.def = def;
    this.seaLevel = def.sea_level_m;
    this.noise = new Simplex2(def.seed);
    this.regions = def.regions.map((r, index) => {
      const px = new Float64Array(r.polygon_m.map((p) => p[0]));
      const pz = new Float64Array(r.polygon_m.map((p) => p[1]));
      const h = hashString(r.id);
      return {
        def: r, index, px, pz,
        minX: Math.min(...px), maxX: Math.max(...px), minZ: Math.min(...pz), maxZ: Math.max(...pz),
        halfBlend: Math.max(1, r.blend_m / 2),
        ox: (h & 0xffff) * 0.731, oz: ((h >>> 16) & 0xffff) * 0.593,
        freq: 1 / r.noise.wavelength_m,
        ground: hexToRgb(r.palette.ground), groundAlt: hexToRgb(r.palette.ground_alt),
        high: hexToRgb(r.palette.high), steep: hexToRgb(r.palette.steep),
        snow: r.palette.snow ? hexToRgb(r.palette.snow) : null,
      };
    });
    this.defaultRegion = Math.max(0, def.regions.findIndex((r) => r.id === def.default_region_id));
    this.colors = {
      shore: hexToRgb(def.colors.shore), road: hexToRgb(def.colors.road),
      rail: hexToRgb(def.colors.rail_bed), riverBed: hexToRgb(def.colors.river_bed),
    };
    this.tmp = new TerrainSample(this.regions.length);

    // Splines: roads and rails first (flatten), then rivers (carve), in file order within a kind.
    const order = { road: 0, rail: 1, river: 2 } as const;
    const sorted = def.splines.map((s, i) => ({ s, i })).sort((a, b) => order[a.s.kind] - order[b.s.kind] || a.i - b.i);
    this.splines = sorted.map(({ s }, i) => bakeSpline(s, i));
    // Profiles are computed against the terrain *without* splines so the result does not depend on bake order.
    this.splineIndex = new SplineIndex([], 128);
    for (const sp of this.splines) this.bakeProfile(sp);
    this.splineIndex = new SplineIndex(this.splines, 128);
  }

  private bakeProfile(sp: BakedSpline): void {
    const n = sp.xs.length;
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) raw[i] = this.naturalHeight(sp.xs[i], sp.zs[i], null);
    if (sp.def.kind === 'river') {
      const depth = sp.def.depth_m ?? 3;
      const surface = smoothProfile(monotonicDownhill(raw), sp.s, sp.def.smoothing_m ?? 150);
      const mono = monotonicDownhill(surface);
      for (let i = 0; i < n; i++) {
        sp.water[i] = Math.max(mono[i] - depth * 0.35, this.seaLevel);
        sp.target[i] = mono[i] - depth;
      }
    } else {
      const minDeck = this.seaLevel + 1.5;
      const smooth = smoothProfile(raw, sp.s, sp.def.smoothing_m ?? (sp.def.kind === 'rail' ? 600 : 200));
      for (let i = 0; i < n; i++) { sp.target[i] = Math.max(smooth[i], minDeck); sp.water[i] = -Infinity; }
    }
  }

  /** Bicubic (Catmull-Rom) sample of the base grid; C1 continuous; clamps outside the grid. */
  baseHeight(x: number, z: number): number {
    const g = this.def.base_elevation;
    const fx = clamp(x / g.spacing_m, 0, g.cols - 1);
    const fz = clamp(z / g.spacing_m, 0, g.rows - 1);
    const ix = Math.min(Math.floor(fx), g.cols - 2), iz = Math.min(Math.floor(fz), g.rows - 2);
    const tx = fx - ix, tz = fz - iz;
    const H = g.heights_m, cols = g.cols;
    const row = (r: number): number => {
      const rr = clamp(r, 0, g.rows - 1) * cols;
      const c0 = H[rr + clamp(ix - 1, 0, cols - 1)], c1 = H[rr + ix], c2 = H[rr + ix + 1], c3 = H[rr + clamp(ix + 2, 0, cols - 1)];
      return cubic(c0, c1, c2, c3, tx);
    };
    return cubic(row(iz - 1), row(iz), row(iz + 1), row(iz + 2), tz);
  }

  /** Signed distance to a region polygon: negative inside. */
  private regionSignedDistance(r: RegionRuntime, x: number, z: number): number {
    const px = r.px, pz = r.pz, n = px.length;
    let inside = false, best = Infinity;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = px[j], az = pz[j], bx = px[i], bz = pz[i];
      if ((bz > z) !== (az > z) && x < ((ax - bx) * (z - bz)) / (az - bz) + bx) inside = !inside;
      const dx = bx - ax, dz = bz - az;
      const l2 = dx * dx + dz * dz;
      let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = ax + dx * t - x, ez = az + dz * t - z;
      const d2 = ex * ex + ez * ez;
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return inside ? -d : d;
  }

  /** Fill normalised region weights; returns the dominant region index. */
  regionWeights(x: number, z: number, out: Float64Array): number {
    let sum = 0;
    // a little low-frequency warp so borders are not ruler-straight
    const wx = x + this.noise.noise(x * 0.0011, z * 0.0011) * 180;
    const wz = z + this.noise.noise(x * 0.0011 + 51.3, z * 0.0011 - 17.9) * 180;
    for (const r of this.regions) {
      const hb = r.halfBlend;
      let w = 0;
      if (wx >= r.minX - hb && wx <= r.maxX + hb && wz >= r.minZ - hb && wz <= r.maxZ + hb) {
        w = smoothstep(hb, -hb, this.regionSignedDistance(r, wx, wz));
      }
      out[r.index] = w;
      sum += w;
    }
    if (sum < 1) { out[this.defaultRegion] += 1 - sum; sum = 1; }
    let best = 0, bw = -1;
    for (let i = 0; i < out.length; i++) {
      out[i] /= sum;
      if (out[i] > bw) { bw = out[i]; best = i; }
    }
    return best;
  }

  private regionNoise(r: RegionRuntime, x: number, z: number): number {
    const n = r.def.noise;
    if (n.amplitude_m <= 0 && !n.offset_m) return 0;
    const fx = (x + r.ox) * r.freq, fz = (z + r.oz) * r.freq;
    let v = 0;
    if (n.ridged < 1) v += (1 - n.ridged) * this.noise.fbm(fx, fz, n.octaves, 2, n.persistence);
    if (n.ridged > 0) v += n.ridged * (this.noise.ridged(fx, fz, n.octaves, 2, n.persistence) * 2 - 1);
    return v * n.amplitude_m + (n.offset_m ?? 0);
  }

  /** Height before splines. If `weights` is given it is filled with region weights. */
  private naturalHeight(x: number, z: number, sample: TerrainSample | null): number {
    const s = sample ?? this.tmp;
    s.region = this.regionWeights(x, z, s.weights);
    let h = this.baseHeight(x, z);
    let terraceStep = 0, terraceAmt = 0;
    for (let i = 0; i < this.regions.length; i++) {
      const w = s.weights[i];
      if (w <= 0) continue;
      const r = this.regions[i];
      h += w * this.regionNoise(r, x, z);
      const ts = r.def.noise.terrace_m ?? 0;
      if (ts > 0) { terraceStep += w * ts; terraceAmt += w * (r.def.noise.terrace_strength ?? 1); }
    }
    if (terraceStep > 1 && terraceAmt > 0) {
      // mesas and buttes: flat-topped plateaus with steep, two-tier sides
      const m = this.noise.noise(x * 0.0011 + 3.1, z * 0.0011 - 8.4) * 0.75 + this.noise.noise(x * 0.0034 - 1.7, z * 0.0034 + 5.2) * 0.25;
      const th = 0.55 - 0.4 * Math.min(1, terraceAmt);
      const tier1 = smoothstep(th, th + 0.05, m);
      const tier2 = smoothstep(th + 0.2, th + 0.24, m);
      h += (tier1 * 2.2 + tier2 * 1.3) * terraceStep;
    }
    return h;
  }

  /** Full sample: height with splines applied, region weights, surface overlays. */
  sample(x: number, z: number, out: TerrainSample): TerrainSample {
    let h = this.naturalHeight(x, z, out);
    out.road = 0; out.rail = 0; out.river = 0; out.riverWater = -Infinity;
    if (this.splines.length) {
      this.splineIndex.query(x, z, (sp, hit) => {
        const core = smoothstep(sp.reach, sp.halfWidth, hit.dist);
        if (core <= 0) return;
        const target = atHit(sp.target, hit);
        if (sp.def.kind === 'river') {
          // carve only: never raise terrain toward the bed
          const carved = Math.min(h, target);
          h = lerp(h, carved, core);
          const inner = smoothstep(sp.halfWidth + sp.def.falloff_m * 0.35, sp.halfWidth * 0.8, hit.dist);
          if (inner > out.river) out.river = inner;
          if (hit.dist < sp.halfWidth + sp.def.falloff_m * 0.5) out.riverWater = Math.max(out.riverWater, atHit(sp.water, hit));
        } else {
          h = lerp(h, target, core);
          const surf = smoothstep(sp.halfWidth + 1, sp.halfWidth * 0.6, hit.dist);
          if (sp.def.kind === 'road') out.road = Math.max(out.road, surf);
          else out.rail = Math.max(out.rail, surf);
        }
      }, this.hits);
    }
    out.height = h;
    return out;
  }

  /** Terrain height at (x,z), metres. */
  height(x: number, z: number): number {
    return this.sample(x, z, this.tmp).height;
  }

  /** Dominant region at (x,z). */
  biome(x: number, z: number): RegionDef {
    return this.regions[this.regionWeights(x, z, this.tmp.weights)].def;
  }

  /** Index of the dominant region at (x,z). */
  biomeIndex(x: number, z: number): number {
    return this.regionWeights(x, z, this.tmp.weights);
  }

  /**
   * Ground colour for a vertex. `slope` = 1 - normal.y (0 flat, ~0.3 at 45 degrees).
   * Writes linear-ish 0..1 RGB into out[o..o+2].
   */
  color(x: number, z: number, s: TerrainSample, slope: number, out: Float32Array | number[], o: number): void {
    const h = s.height;
    let r = 0, g = 0, b = 0, strata = 0;
    const variation = this.noise.noise(x * 0.012, z * 0.012) * 0.5 + 0.5;
    const detail = this.noise.noise(x * 0.06 + 7.7, z * 0.06 - 3.3) * 0.5 + 0.5;
    for (let i = 0; i < this.regions.length; i++) {
      const w = s.weights[i];
      if (w <= 0) continue;
      const R = this.regions[i];
      const p = R.def.palette;
      const vm = smoothstep(0.3, 0.75, variation * 0.75 + detail * 0.25);
      let cr = lerp(R.ground[0], R.groundAlt[0], vm), cg = lerp(R.ground[1], R.groundAlt[1], vm), cb = lerp(R.ground[2], R.groundAlt[2], vm);
      const hi = smoothstep(p.high_from_m * 0.6, p.high_from_m, h + (detail - 0.5) * 40);
      cr = lerp(cr, R.high[0], hi); cg = lerp(cg, R.high[1], hi); cb = lerp(cb, R.high[2], hi);
      const st = smoothstep(0.16, 0.3, slope);
      cr = lerp(cr, R.steep[0], st); cg = lerp(cg, R.steep[1], st); cb = lerp(cb, R.steep[2], st);
      if (R.snow && p.snow_from_m !== undefined) {
        const sn = smoothstep(p.snow_from_m, p.snow_from_m + 60, h + (detail - 0.5) * 70) * (1 - smoothstep(0.3, 0.55, slope));
        cr = lerp(cr, R.snow[0], sn); cg = lerp(cg, R.snow[1], sn); cb = lerp(cb, R.snow[2], sn);
      }
      r += w * cr; g += w * cg; b += w * cb;
      if ((R.def.noise.terrace_m ?? 0) > 0) strata += w;
    }
    // shore sand just around sea level
    const shore = smoothstep(this.seaLevel + 3.5, this.seaLevel + 0.8, h) * (1 - smoothstep(0.25, 0.4, slope));
    r = lerp(r, this.colors.shore[0], shore); g = lerp(g, this.colors.shore[1], shore); b = lerp(b, this.colors.shore[2], shore);
    if (s.river > 0) { const k = s.river; r = lerp(r, this.colors.riverBed[0], k); g = lerp(g, this.colors.riverBed[1], k); b = lerp(b, this.colors.riverBed[2], k); }
    if (s.road > 0) { const k = s.road; r = lerp(r, this.colors.road[0], k); g = lerp(g, this.colors.road[1], k); b = lerp(b, this.colors.road[2], k); }
    if (s.rail > 0) { const k = s.rail; r = lerp(r, this.colors.rail[0], k); g = lerp(g, this.colors.rail[1], k); b = lerp(b, this.colors.rail[2], k); }
    // sedimentary strata on cliffs (mesas, canyon walls)
    if (strata > 0 && slope > 0.2) {
      const band = 0.88 + 0.12 * Math.sin(h * 0.42 + Math.sin(h * 0.07) * 2);
      const k = smoothstep(0.2, 0.35, slope) * strata;
      r *= 1 - k + k * band; g *= 1 - k + k * band * 0.97; b *= 1 - k + k * band * 0.95;
    }
    // per-vertex jitter for the faceted toy look (stable per world position)
    const j = 0.94 + 0.12 * hash2f(Math.round(x * 2), Math.round(z * 2), this.def.seed);
    out[o] = clamp(r * j, 0, 1); out[o + 1] = clamp(g * j, 0, 1); out[o + 2] = clamp(b * j, 0, 1);
  }

  /** Region index -> display name. */
  regionName(i: number): string { return this.regions[i]?.def.name ?? 'Unknown'; }
}

function cubic(p0: number, p1: number, p2: number, p3: number, t: number): number {
  // Catmull-Rom
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}
