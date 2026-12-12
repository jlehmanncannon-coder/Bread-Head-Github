/**
 * The parts of data/world/world.json the planner reads, and the PlanContext built from them:
 * road and rail corridors (sampled like the terrain samples them), water, and terrain height.
 * Pure: no three.js, no DOM. Tests build it from the JSON file and an engine Terrain.
 */
import { sampleCatmullRom } from '../../sim/spline';
import type { Point2 } from '../../sim/worldDef';
import { FastPolygon, Grid2, segDist, type Vec2 } from './geom';

export interface RawBuilding {
  kind: string; name?: string; footprint_m?: [number, number]; storeys?: number;
  offset_m?: [number, number]; pos?: [number, number]; rotation_deg?: number; aligned_to_rail?: boolean; on_stilts_m?: number;
}
export interface RawSettlement {
  id: string; name: string; region: string; centre: [number, number]; elev_m: number; radius_m: number; pad_radius_m: number;
  population: number; archetype: string; motto: string; services: string[]; service_list?: string[];
  street_plan: { type: string; axis_deg?: number; layout?: Record<string, unknown>; buildings?: RawBuilding[]; building_count?: number };
  slope_at_centre?: number; has_station?: boolean;
}
export interface RawDistrict {
  id: string; name: string; polygon: [number, number][]; area_km2?: number;
  rules: { kinds: string[]; lot_frontage_m: number; lot_depth_m: number; storeys: [number, number]; street_axis_deg: number; block_m: [number, number]; street_width_m: number; avenue_width_m: number; alley_width_m: number };
  note?: string; buildings: RawBuilding[];
}
export interface RawLandmark { id: string; name: string; kind: string; pos: [number, number]; footprint_m: [number, number]; storeys: number; note?: string }
export interface RawGrandTerminus {
  districts: RawDistrict[]; landmarks: RawLandmark[]; streetcar_loop: [number, number][]; district_building_count: number;
  canal?: { name: string; polyline: [number, number][]; width_m: number; bridges?: { name: string; pos: [number, number]; kind: string }[] };
  skyline?: { name: string; pos: [number, number]; height_m: number }[];
}
export interface RawWorld {
  settlements: RawSettlement[];
  grand_terminus?: RawGrandTerminus;
  roads: { id: string; name?: string; type?: string; width_m: number; polyline: number[][]; connects?: string[] }[];
  rails: { lines: { id: string; name?: string; class?: string; double_track?: boolean; polyline: number[][] }[]; yards?: { id: string; settlement: string; pos?: [number, number] }[]; junctions?: { name: string; pos: [number, number] }[] };
  rivers: { id: string; polyline: number[][]; polyline_fields?: string[] }[];
  lakes: { id: string; type?: string; polygon: [number, number][] }[];
  coast?: { sea_polygon?: [number, number][] };
  regions?: { id: string; level?: string; polygon?: [number, number][] }[];
  pois?: { id: string; name: string; type: string; pos: [number, number] }[];
}

/** A road or rail as the terrain lays it: a dense polyline with a flat-core width. */
export interface Corridor {
  id: string;
  kind: 'road' | 'rail' | 'streetcar' | 'river' | 'canal';
  name: string;
  pts: Vec2[];
  width: number;
  /** rails: 'main' | 'branch' | 'narrow' | 'incline' | 'streetcar' */
  cls?: string;
}

interface Seg { c: Corridor; ax: number; az: number; bx: number; bz: number; w: number }

/** Everything the planner may ask about the world around a settlement. */
export interface PlanContext {
  height(x: number, z: number): number;
  /** True where there is water (sea, lake, river, canal). */
  isWater(x: number, z: number): boolean;
  /** Corridors (roads, rails, rivers) with any part within r of (x, z). */
  corridorsNear(x: number, z: number, r: number): Corridor[];
  /**
   * Smallest clearance (distance minus half width) from a point to any corridor of the given kinds,
   * with the corridor that gives it.
   */
  clearance(x: number, z: number, kinds: readonly Corridor['kind'][]): { d: number; c: Corridor | null };
  /** Region id at a point (top-level regions). */
  region(x: number, z: number): string;
  world: RawWorld;
}

/** Densify like the terrain does (centripetal Catmull-Rom). */
export function densify(poly: number[][], step = 6): Vec2[] {
  const pts: Point2[] = poly.map((p) => [p[0]!, p[1]!]);
  return sampleCatmullRom(pts, step) as Vec2[];
}

/**
 * Build the context. `height` is the engine's Terrain.height (or any function for tests).
 */
export function buildContext(world: RawWorld, height: (x: number, z: number) => number): PlanContext {
  const corridors: Corridor[] = [];
  for (const r of world.roads ?? []) corridors.push({ id: r.id, kind: 'road', name: r.name ?? r.id, pts: densify(r.polyline), width: r.width_m ?? 5 });
  for (const l of world.rails?.lines ?? []) {
    const cls = l.class ?? 'main';
    corridors.push({ id: l.id, kind: cls === 'streetcar' ? 'streetcar' : 'rail', name: l.name ?? l.id, pts: densify(l.polyline), width: cls === 'streetcar' ? 4 : l.double_track ? 10 : 7, cls });
  }
  // rivers: per-point width
  const riverSegs: { ax: number; az: number; bx: number; bz: number; w: number }[] = [];
  for (const rv of world.rivers ?? []) {
    const fields = rv.polyline_fields ?? ['x_m', 'z_m', 'bed_elev_m', 'width_m', 'depth_m'];
    const iW = Math.max(0, fields.indexOf('width_m'));
    const pts = rv.polyline;
    const dense = densify(pts, 8);
    const c: Corridor = { id: rv.id, kind: 'river', name: rv.id, pts: dense, width: Math.max(...pts.map((p) => p[iW] ?? 8)) };
    corridors.push(c);
    // width by nearest control point
    for (let i = 1; i < dense.length; i++) {
      const [ax, az] = dense[i - 1]!, [bx, bz] = dense[i]!;
      let best = 0, bd = Infinity;
      for (let k = 0; k < pts.length; k++) { const d = Math.hypot(pts[k]![0]! - ax, pts[k]![1]! - az); if (d < bd) { bd = d; best = k; } }
      riverSegs.push({ ax, az, bx, bz, w: pts[best]![iW] ?? 8 });
    }
  }
  const canal = world.grand_terminus?.canal;
  if (canal) corridors.push({ id: 'ledger_canal', kind: 'canal', name: canal.name, pts: canal.polyline.map((p) => [p[0], p[1]] as Vec2), width: canal.width_m });

  const grid = new Grid2<Seg>(128);
  for (const c of corridors) {
    for (let i = 1; i < c.pts.length; i++) {
      const [ax, az] = c.pts[i - 1]!, [bx, bz] = c.pts[i]!;
      const s: Seg = { c, ax, az, bx, bz, w: c.width };
      grid.insert(s, Math.min(ax, bx) - c.width, Math.min(az, bz) - c.width, Math.max(ax, bx) + c.width, Math.max(az, bz) + c.width);
    }
  }
  const riverGrid = new Grid2<{ ax: number; az: number; bx: number; bz: number; w: number }>(128);
  for (const s of riverSegs) riverGrid.insert(s, Math.min(s.ax, s.bx) - s.w, Math.min(s.az, s.bz) - s.w, Math.max(s.ax, s.bx) + s.w, Math.max(s.az, s.bz) + s.w);
  const canalSegs = canal ? canal.polyline : null;

  const sea = world.coast?.sea_polygon?.length ? new FastPolygon(world.coast.sea_polygon as Vec2[]) : null;
  const lakes = (world.lakes ?? []).filter((l) => !/playa|dry/.test(l.type ?? '')).map((l) => new FastPolygon(l.polygon as Vec2[]));
  const regions = (world.regions ?? []).filter((r) => (r.level ?? 'region') === 'region' && r.polygon).map((r) => ({ id: r.id, poly: new FastPolygon(r.polygon as Vec2[], 100) }));

  return {
    world,
    height,
    isWater(x, z) {
      if (sea?.contains(x, z)) return true;
      for (const l of lakes) if (l.contains(x, z)) return true;
      for (const s of riverGrid.query(x - 1, z - 1, x + 1, z + 1)) if (segDist(x, z, s.ax, s.az, s.bx, s.bz).d < s.w / 2) return true;
      if (canalSegs && canal) {
        for (let i = 1; i < canalSegs.length; i++) {
          if (segDist(x, z, canalSegs[i - 1]![0], canalSegs[i - 1]![1], canalSegs[i]![0], canalSegs[i]![1]).d < canal.width_m / 2) return true;
        }
      }
      return false;
    },
    corridorsNear(x, z, r) {
      const out = new Set<Corridor>();
      for (const s of grid.query(x - r, z - r, x + r, z + r)) if (segDist(x, z, s.ax, s.az, s.bx, s.bz).d < r) out.add(s.c);
      return [...out];
    },
    clearance(x, z, kinds) {
      let best = Infinity, bc: Corridor | null = null;
      for (const s of grid.query(x - 60, z - 60, x + 60, z + 60)) {
        if (!kinds.includes(s.c.kind)) continue;
        const d = segDist(x, z, s.ax, s.az, s.bx, s.bz).d - s.w / 2;
        if (d < best) { best = d; bc = s.c; }
      }
      return { d: best, c: bc };
    },
    region(x, z) {
      for (const r of regions) if (r.poly.contains(x, z)) return r.id;
      return 'big_lonesome';
    },
  };
}
