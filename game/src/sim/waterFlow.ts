/**
 * Water model: where the water is, how deep, and which way and how fast it flows.
 * Pure (no three/DOM): usable by renderers, gameplay (boats, things tumbling downstream), workers and tests.
 *
 *   const water = new WaterModel(terrain);
 *   const f = water.flowAt(x, z);   // { kind, id, surface, depth, dirX, dirZ, speed, vx, vz, rapids, falls }
 *
 * The authored river profiles in world.json often sit above the terrain the carve produces (the carve only ever
 * lowers ground), so a river surface taken straight from the data can float tens of metres in the air. Here every
 * river surface is re-derived from the ground that actually exists: centreline ground + authored depth, lightly
 * smoothed and never above the authored surface. Lakes keep their authored level unless the ground around them
 * cannot hold it (then they drop to the median rim height). The renderer and flowAt use these same numbers, so
 * what you see is what floats.
 */
import type { BakedSpline } from './spline';
import { monotonicDownhill, smoothProfile } from './spline';
import { TerrainSample, type Terrain } from './terrain';

export type WaterKind = 'none' | 'river' | 'lake' | 'sea';
/** Visual/physical character of a stretch of water (the renderer maps these to palettes). */
export type WaterCharacter = 'mountain' | 'river' | 'big_river' | 'bayou' | 'lake' | 'sea' | 'alkali';

export interface FlowSample {
  kind: WaterKind;
  /** River or lake id ('sea' for the sea, '' for none). */
  id: string;
  /** Water surface height, metres (-Infinity when dry). */
  surface: number;
  /** Water depth at (x,z), metres (0 when dry). */
  depth: number;
  /** Unit flow direction in world XZ (downstream). Zero vector for still water. */
  dirX: number; dirZ: number;
  /** Surface speed, m/s. */
  speed: number;
  /** Velocity, m/s (dir * speed). */
  vx: number; vz: number;
  /** 0..1 whitewater from the river gradient. */
  rapids: number;
  /** 0..1 waterfall (the bed drops steeply here). */
  falls: number;
  /** Character of this water (mountain stream, big river, bayou, lake, sea...). */
  character: WaterCharacter | '';
}

export function emptyFlow(): FlowSample {
  return { kind: 'none', id: '', surface: -Infinity, depth: 0, dirX: 0, dirZ: 0, speed: 0, vx: 0, vz: 0, rapids: 0, falls: 0, character: '' };
}

export interface RiverWater {
  id: string;
  spline: BakedSpline;
  /** Effective water surface per spline sample, metres. */
  surface: Float64Array;
  /** Water depth at the centreline per sample. */
  depth: Float64Array;
  /** Downhill gradient of the surface per sample (m/m, >= 0). */
  gradient: Float64Array;
  /** Centreline surface speed per sample, m/s. */
  speed: Float64Array;
  /** Travel time from the source per sample, s (integral of ds / speed). */
  tau: Float64Array;
  /** 0..1 whitewater per sample. */
  rapids: Float64Array;
  /** 0..1 waterfall per sample. */
  falls: Float64Array;
  /** Half width of the wetted channel used for queries/meshes per sample, metres. */
  reach: Float64Array;
  /** Character per sample. */
  character: WaterCharacter[];
  /** Typical speed of this river (median), m/s. */
  refSpeed: number;
}

export interface LakeWater {
  id: string;
  level: number;
  authoredLevel: number;
  polygon: [number, number][];
  minX: number; maxX: number; minZ: number; maxZ: number;
  px: Float64Array; pz: Float64Array;
  character: WaterCharacter;
}

/** A named fall or rapids, placed on the steepest stretch near its authored position. */
export interface FallsSite {
  id: string; name: string; river: string;
  /** Spline sample indices of the steep run (top..bottom). */
  top: number; bottom: number;
  /** Lip and foot positions (world metres). */
  x0: number; z0: number; y0: number;
  x1: number; z1: number; y1: number;
  /** Authored drop (data) and the drop the terrain actually has. */
  dropAuthored: number; dropActual: number;
  kind: 'falls' | 'rapids';
}

const CELL = 64;

/** Signed distance to a closed polygon (negative inside). */
export function polygonSignedDistance(px: Float64Array, pz: Float64Array, x: number, z: number): number {
  const n = px.length;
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

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Classify a river stretch by its region and shape. */
function riverCharacter(riverId: string, region: string, gradient: number, width: number, elevation: number): WaterCharacter {
  if (region === 'mudcat_bayou' || riverId === 'bayou_lethargic') return 'bayou';
  if (region === 'the_scorch' && riverId === 'sulk_river' && gradient < 0.01) return 'alkali';
  if (region === 'hollerhorn_mountains' || region === 'the_whisperpines' || elevation > 380 || (gradient > 0.03 && width < 14)) return 'mountain';
  if (width >= 40) return 'big_river';
  return 'river';
}

function lakeCharacter(region: string): WaterCharacter {
  return region === 'mudcat_bayou' ? 'bayou' : 'lake';
}

export class WaterModel {
  readonly rivers: RiverWater[] = [];
  readonly lakes: LakeWater[] = [];
  readonly falls: FallsSite[] = [];
  readonly seaLevel: number;
  private readonly cells = new Map<number, number[]>(); // packed river*65536 + seg
  private readonly ts: TerrainSample;

  constructor(readonly terrain: Terrain, opts: { falls?: { id: string; name: string; river: string; pos: [number, number]; drop_m: number }[] } = {}) {
    this.seaLevel = terrain.seaLevel;
    this.ts = new TerrainSample(terrain.regions.length);
    for (const sp of terrain.splines) if (sp.def.kind === 'river') this.rivers.push(this.bakeRiver(sp));
    for (const l of terrain.lakes) {
      if (l.def.has_water === false || l.def.polygon_m.length < 3) continue;
      this.lakes.push(this.bakeLake(l.def.id, l.def.polygon_m, l.def.surface_m));
    }
    this.rivers.forEach((r, ri) => {
      const sp = r.spline;
      for (let i = 0; i < sp.xs.length - 1; i++) {
        const rr = Math.max(r.reach[i], r.reach[i + 1]);
        const minX = Math.min(sp.xs[i], sp.xs[i + 1]) - rr, maxX = Math.max(sp.xs[i], sp.xs[i + 1]) + rr;
        const minZ = Math.min(sp.zs[i], sp.zs[i + 1]) - rr, maxZ = Math.max(sp.zs[i], sp.zs[i + 1]) + rr;
        for (let cz = Math.floor(minZ / CELL); cz <= Math.floor(maxZ / CELL); cz++) {
          for (let cx = Math.floor(minX / CELL); cx <= Math.floor(maxX / CELL); cx++) {
            const k = this.key(cx, cz);
            let a = this.cells.get(k);
            if (!a) this.cells.set(k, (a = []));
            a.push(ri * 65536 + i);
          }
        }
      }
    });
    for (const f of opts.falls ?? []) {
      const site = this.locateFalls(f);
      if (site) this.falls.push(site);
    }
  }

  private key(cx: number, cz: number): number { return (cx + 2048) * 4096 + (cz + 2048); }

  private bakeRiver(sp: BakedSpline): RiverWater {
    const n = sp.xs.length;
    const ts = this.ts, t = this.terrain;
    const ground = new Float64Array(n), authoredDepth = new Float64Array(n), raw = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      ground[i] = t.sample(sp.xs[i], sp.zs[i], ts).height;
      authoredDepth[i] = Math.max(0.25, sp.water[i] - sp.target[i]);
      raw[i] = Math.min(sp.water[i], ground[i] + authoredDepth[i]);
    }
    // downhill, lightly smoothed so noise in an uncarved bed does not make the surface lumpy; then never above
    // ground+depth (would float) and never below ground+0.15 (would vanish under a bump: a riffle instead)
    const sm = smoothProfile(monotonicDownhill(raw), sp.s, 60);
    const surface = new Float64Array(n), depth = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      surface[i] = Math.max(Math.min(sm[i], ground[i] + authoredDepth[i]), ground[i] + 0.15, this.seaLevel);
      depth[i] = Math.max(0.15, surface[i] - ground[i]);
    }
    // local gradient (+-15 m: steps, rapids, falls) and reach gradient (+-120 m: how fast the river runs)
    const windowGrad = (half: number): Float64Array => {
      const g = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        let a = i, b = i;
        while (a > 0 && sp.s[i] - sp.s[a] < half) a--;
        while (b < n - 1 && sp.s[b] - sp.s[i] < half) b++;
        g[i] = b > a ? Math.max(0, (surface[a] - surface[b]) / (sp.s[b] - sp.s[a])) : 0;
      }
      return g;
    };
    const gradient = windowGrad(15);
    const reachGrad = windowGrad(120);
    const speed = new Float64Array(n), rapids = new Float64Array(n), falls = new Float64Array(n), reach = new Float64Array(n), tau = new Float64Array(n);
    const character: WaterCharacter[] = new Array(n);
    for (let i = 0; i < n; i++) {
      const region = t.biome(sp.xs[i], sp.zs[i]).id;
      const width = sp.half[i] * 2;
      const ch = riverCharacter(sp.def.id, region, reachGrad[i], width, surface[i]);
      character[i] = ch;
      // Manning-style surface speed from the reach gradient: v = R^(2/3) sqrt(S) / n; sluggish channels have a
      // larger n. Local steps add a little (riffles run faster) but never more than double it.
      // Stylised surface speed (the world's river profiles are steep, so a physical formula would make every river
      // a torrent): grows with the square root of the reach gradient, capped per character; local steps (riffles)
      // add up to 50%. Falls are set separately.
      const [v0, k, cap] = ch === 'bayou' ? [0.06, 2.5, 0.35] : ch === 'big_river' ? [0.55, 6, 1.6] : ch === 'mountain' ? [1.0, 12, 5] : ch === 'alkali' ? [0.3, 5, 1.2] : [0.7, 9, 3];
      const base = Math.min(cap, v0 + k * Math.sqrt(reachGrad[i]));
      const local = Math.min(cap * 1.5, v0 + k * Math.sqrt(Math.max(reachGrad[i], gradient[i])));
      speed[i] = Math.min(7.5, Math.max(base, Math.min(local, base * 1.5)));
      const calm = ch === 'big_river' || ch === 'bayou' ? 0.45 : 1;
      rapids[i] = smooth(0.03, 0.14, gradient[i]) * calm;
      falls[i] = smooth(0.4, 0.75, gradient[i]);
      reach[i] = sp.half[i] + sp.def.falloff_m * 0.6;
      if (i > 0) tau[i] = tau[i - 1] + (sp.s[i] - sp.s[i - 1]) / (0.5 * (speed[i] + speed[i - 1]));
    }
    const sorted = Array.from(speed).sort((a, b) => a - b);
    return {
      id: sp.def.id, spline: sp, surface, depth, gradient, speed, tau, rapids, falls, reach, character,
      refSpeed: sorted[Math.floor(sorted.length / 2)] || 1,
    };
  }

  private bakeLake(id: string, polygon: [number, number][], authored: number): LakeWater {
    const px = new Float64Array(polygon.map((p) => p[0])), pz = new Float64Array(polygon.map((p) => p[1]));
    let cx = 0, cz = 0;
    for (const [x, z] of polygon) { cx += x; cz += z; }
    cx /= polygon.length; cz /= polygon.length;
    // median ground height on a ring 14 m outside the shore: if the ground cannot hold the authored level, drop it
    const ring: number[] = [];
    for (let i = 0; i < polygon.length; i++) {
      const [ax, az] = polygon[i], [bx, bz] = polygon[(i + 1) % polygon.length];
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 20));
      for (let k = 0; k < steps; k++) {
        const x = ax + ((bx - ax) * k) / steps, z = az + ((bz - az) * k) / steps;
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1;
        ring.push(this.terrain.height(x + (dx / d) * 14, z + (dz / d) * 14));
      }
    }
    ring.sort((a, b) => a - b);
    const median = ring[Math.floor(ring.length / 2)];
    const level = median < authored - 1 ? median : authored;
    const region = this.terrain.biome(cx, cz).id;
    return {
      id, level, authoredLevel: authored, polygon, px, pz,
      minX: Math.min(...px), maxX: Math.max(...px), minZ: Math.min(...pz), maxZ: Math.max(...pz),
      character: lakeCharacter(region),
    };
  }

  private locateFalls(f: { id: string; name: string; river: string; pos: [number, number]; drop_m: number }): FallsSite | null {
    const r = this.rivers.find((rv) => rv.id === f.river);
    if (!r) return null;
    const sp = r.spline, n = sp.xs.length;
    let bi = 0, bd = Infinity;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(sp.xs[i] - f.pos[0], sp.zs[i] - f.pos[1]);
      if (d < bd) { bd = d; bi = i; }
    }
    // steepest sample within 150 m along the river
    let si = bi, sg = -1;
    for (let i = 0; i < n; i++) {
      if (Math.abs(sp.s[i] - sp.s[bi]) > 150) continue;
      if (r.gradient[i] > sg) { sg = r.gradient[i]; si = i; }
    }
    // grow the steep run while the gradient stays above 40% of the peak
    let top = si, bottom = si;
    const thr = Math.max(0.03, sg * 0.4);
    while (top > 0 && r.gradient[top - 1] >= thr && sp.s[si] - sp.s[top - 1] < 120) top--;
    while (bottom < n - 1 && r.gradient[bottom + 1] >= thr && sp.s[bottom + 1] - sp.s[si] < 120) bottom++;
    if (bottom - top < 2) { top = Math.max(0, si - 2); bottom = Math.min(n - 1, si + 2); }
    const dropActual = r.surface[top] - r.surface[bottom];
    const kind = f.drop_m >= 15 ? 'falls' : 'rapids';
    // the named stretch always reads as what it is, however gentle the ground made it
    for (let i = Math.max(0, top - 2); i <= Math.min(n - 1, bottom + 2); i++) {
      const edge = i < top || i > bottom ? 0.5 : 1;
      if (kind === 'falls') { r.falls[i] = Math.max(r.falls[i], edge); r.rapids[i] = 1; }
      else r.rapids[i] = Math.max(r.rapids[i], edge);
      r.speed[i] = Math.max(r.speed[i], kind === 'falls' ? 5 : 3);
    }
    return {
      id: f.id, name: f.name, river: f.river, top, bottom,
      x0: sp.xs[top], z0: sp.zs[top], y0: r.surface[top],
      x1: sp.xs[bottom], z1: sp.zs[bottom], y1: r.surface[bottom],
      dropAuthored: f.drop_m, dropActual, kind,
    };
  }

  /** Lake containing (x,z) within `grow` metres of its shore, or null. */
  lakeAt(x: number, z: number, grow = 6): LakeWater | null {
    for (const l of this.lakes) {
      if (x < l.minX - grow || x > l.maxX + grow || z < l.minZ - grow || z > l.maxZ + grow) continue;
      if (polygonSignedDistance(l.px, l.pz, x, z) < grow) return l;
    }
    return null;
  }

  /**
   * Flow at world (x,z): kind, surface height, depth, downstream direction and speed. Inside a lake's shore the
   * lake wins (rivers pass through lakes); elsewhere rivers win over the sea. Dry ground returns kind 'none'.
   * Allocation-free when `out` is given. Cost ~5-10 us (one terrain height sample dominates).
   */
  flowAt(x: number, z: number, out: FlowSample = emptyFlow()): FlowSample {
    out.kind = 'none'; out.id = ''; out.surface = -Infinity; out.depth = 0; out.character = '';
    out.dirX = 0; out.dirZ = 0; out.speed = 0; out.vx = 0; out.vz = 0; out.rapids = 0; out.falls = 0;
    const ground = this.terrain.height(x, z);
    const inner = this.lakeAt(x, z, 0);
    if (inner && inner.level > ground) {
      out.kind = 'lake'; out.id = inner.id; out.surface = inner.level; out.depth = inner.level - ground; out.character = inner.character;
      return out;
    }
    const arr = this.cells.get(this.key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (arr) {
      let best = Infinity;
      for (let k = 0; k < arr.length; k++) {
        const ri = Math.floor(arr[k] / 65536), seg = arr[k] - ri * 65536;
        const r = this.rivers[ri], sp = r.spline;
        const ax = sp.xs[seg], az = sp.zs[seg], bx = sp.xs[seg + 1], bz = sp.zs[seg + 1];
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const d = Math.hypot(ax + dx * t - x, az + dz * t - z);
        const reach = r.reach[seg] + (r.reach[seg + 1] - r.reach[seg]) * t;
        if (d > reach) continue;
        const surface = r.surface[seg] + (r.surface[seg + 1] - r.surface[seg]) * t;
        if (surface <= ground) continue;
        const half = sp.half[seg] + (sp.half[seg + 1] - sp.half[seg]) * t;
        const score = d / Math.max(1, half);
        if (score >= best) continue;
        best = score;
        const l = Math.sqrt(l2) || 1;
        const across = Math.min(1, d / Math.max(1, reach));
        const v = (r.speed[seg] + (r.speed[seg + 1] - r.speed[seg]) * t) * Math.max(0.15, 1 - across * across);
        out.kind = 'river'; out.id = r.id; out.surface = surface; out.depth = surface - ground;
        out.dirX = dx / l; out.dirZ = dz / l; out.speed = v; out.vx = out.dirX * v; out.vz = out.dirZ * v;
        out.rapids = r.rapids[seg] + (r.rapids[seg + 1] - r.rapids[seg]) * t;
        out.falls = r.falls[seg] + (r.falls[seg + 1] - r.falls[seg]) * t;
        out.character = r.character[t < 0.5 ? seg : seg + 1];
      }
      if (out.kind === 'river') return out;
    }
    const lake = this.lakeAt(x, z, 6);
    if (lake && lake.level > ground) {
      out.kind = 'lake'; out.id = lake.id; out.surface = lake.level; out.depth = lake.level - ground; out.character = lake.character;
      return out;
    }
    if (ground < this.seaLevel) {
      out.kind = 'sea'; out.id = 'sea'; out.surface = this.seaLevel; out.depth = this.seaLevel - ground; out.character = 'sea';
    }
    return out;
  }

  /**
   * Wet-bank factor for ground at (x, z, groundY): 1 just above a river, lake or sea waterline, fading to 0 by
   * 1.4 m above it (and 0 under water or away from water). For the terrain/vegetation programmers: call it where
   * vertex colours are made and darken by about 35% (art.md: wet ground, not mud).
   */
  wetBank(x: number, z: number, groundY: number): number {
    let surface = -Infinity, best = Infinity;
    const arr = this.cells.get(this.key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (arr) {
      // the nearest river (relative to its width) sets the waterline
      for (let k = 0; k < arr.length; k++) {
        const ri = Math.floor(arr[k] / 65536), seg = arr[k] - ri * 65536;
        const r = this.rivers[ri], sp = r.spline;
        const ax = sp.xs[seg], az = sp.zs[seg], dx = sp.xs[seg + 1] - ax, dz = sp.zs[seg + 1] - az, l2 = dx * dx + dz * dz;
        let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const score = Math.hypot(ax + dx * t - x, az + dz * t - z) / r.reach[seg];
        if (score > 1.3 || score >= best) continue;
        best = score;
        surface = r.surface[seg] + (r.surface[seg + 1] - r.surface[seg]) * t;
      }
    }
    const lake = this.lakeAt(x, z, 30);
    if (lake) surface = Math.max(surface, lake.level);
    if (groundY < this.seaLevel + 2) surface = Math.max(surface, this.seaLevel + 0.4); // tide range 0.8 m
    const above = groundY - surface;
    if (!(above > -0.05)) return 0;
    return 1 - smooth(0.15, 1.4, above);
  }

  /** Water surface height at (x,z), or -Infinity on dry ground. */
  surfaceAt(x: number, z: number): number { return this.flowAt(x, z, this.scratch).surface; }
  private scratch = emptyFlow();
}

/** Read the named falls/rapids from a Territory world.json object (terrain_features.waterfalls). */
export function fallsFromWorldJson(src: unknown): { id: string; name: string; river: string; pos: [number, number]; drop_m: number }[] {
  const tf = (src as { terrain_features?: { waterfalls?: unknown[] } })?.terrain_features;
  const arr = Array.isArray(tf?.waterfalls) ? tf!.waterfalls! : [];
  const out: { id: string; name: string; river: string; pos: [number, number]; drop_m: number }[] = [];
  for (const w of arr) {
    const o = w as Record<string, unknown>;
    const p = o.pos as number[] | undefined;
    if (typeof o.id !== 'string' || typeof o.river !== 'string' || !Array.isArray(p) || p.length < 2) continue;
    out.push({ id: o.id, name: String(o.name ?? o.id), river: o.river, pos: [Number(p[0]), Number(p[1])], drop_m: Number(o.drop_m ?? 10) });
  }
  return out;
}
