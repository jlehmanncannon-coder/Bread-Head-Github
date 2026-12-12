/**
 * Adapter for the world agent's data/world/world.json ("Territory" schema, meta.schema_version 1,
 * built by tools/world_build.py) -> engine WorldDef. The engine only needs terrain-shaping data;
 * everything else in that file (POIs, settlements' services, trains, weather...) is left for the
 * systems that will read it directly.
 *
 * Mapping:
 *   base_elevation.elevation_m[z][x]  -> base_elevation.heights_m (row-major)
 *   regions (level "region" only)     -> regions (polygon, border_blend_m, noise, ground_palette, vegetation)
 *   rivers[].polyline [x,z,bed,w,d]   -> river splines with authored bed/width/depth
 *   rails.lines[].polyline [x,z,elev] -> rail splines with authored deck elevations
 *   roads[].polyline [x,z]            -> road splines (profile computed from terrain)
 *   terrain_features.mesas            -> plateaus (mode "mesa")
 *   settlements[].pad_radius_m        -> plateaus (mode "pad")
 *   lakes                             -> lakes (salt playas are dry)
 */
import type { Point2, RegionDef, RegionScatter, SplineDef, WorldDef } from './worldDef';
import { WorldDefError } from './worldLoader';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const numOr = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const HEX = /^#[0-9a-fA-F]{6}$/;

/** True if `obj` looks like the world agent's Territory schema. */
export function isTerritorySchema(obj: unknown): boolean {
  return isObj(obj) && isObj(obj.meta) && isObj(obj.base_elevation) && Array.isArray((obj.base_elevation as Obj).elevation_m);
}

const KEYWORDS: [keyof Omit<RegionScatter, 'conifer_ratio'> | 'conifer', RegExp][] = [
  ['cacti_per_ha', /cact|prickly pear|ocotillo|saguaro|cholla|yucca/],
  ['conifer', /pine|fir\b|cedar|spruce|hemlock|redwood|larch|juniper/],
  ['trees_per_ha', /oak|aspen|cottonwood|hickory|dogwood|pawpaw|orchard|cypress|tupelo|magnolia|willow|maple|tree|elm|birch|walnut/],
  ['rocks_per_ha', /boulder|outcrop|spoil|rock|log|stump/],
  ['grass_per_ha', /grass|reed|cattail|flower|fern|hyacinth|wheat|clump/],
  ['shrubs_per_ha', /bush|thicket|brush|sage|creosote|palmetto|hedge|shrub|huckleberry|laurel/],
];

function scatterFrom(veg: unknown[], biome: string): RegionScatter {
  let trees = 0, conifer = 0, rocks = 0, cacti = 0, shrubs = 0, grass = 0;
  for (const v of veg) {
    if (!isObj(v) || typeof v.species !== 'string') continue;
    const sp = v.species.toLowerCase();
    const d = numOr(v.density_per_ha, 0);
    const hit = KEYWORDS.find(([, re]) => re.test(sp));
    if (!hit) continue;
    switch (hit[0]) {
      case 'conifer': conifer += d; trees += d; break;
      case 'trees_per_ha': trees += /orchard/.test(sp) ? d * 0.2 : d; break;
      case 'rocks_per_ha': rocks += d; break;
      case 'cacti_per_ha': cacti += d; break;
      case 'shrubs_per_ha': shrubs += d; break;
      case 'grass_per_ha': grass += d; break;
    }
  }
  // the toy scatter is chunkier than real plants: one tuft/shrub/tree stands for several
  return {
    trees_per_ha: Math.min(40, trees * 0.4),
    conifer_ratio: trees > 0 ? conifer / trees : 0.5,
    rocks_per_ha: Math.min(6, rocks * 0.3 + (/mountain|alpine|mesa|desert|canyon/.test(biome) ? 1.5 : 0.3)),
    cacti_per_ha: Math.min(6, cacti * 0.2),
    shrubs_per_ha: Math.min(20, shrubs * 0.08),
    grass_per_ha: Math.min(160, grass * 0.06),
  };
}

function pick(pal: Obj, keys: string[], fallback: string): string {
  for (const k of keys) { const v = pal[k]; if (typeof v === 'string' && HEX.test(v)) return v; }
  return fallback;
}

export function adaptTerritoryWorld(src: unknown, source = 'world.json'): WorldDef {
  const issues: string[] = [];
  if (!isObj(src)) throw new WorldDefError(['root: expected a JSON object'], source);
  const be = src.base_elevation as Obj;
  const grid = arr(be.elevation_m);
  const nx = numOr(be.nx, 0), nz = numOr(be.nz, 0);
  const heights: number[] = [];
  if (grid.length !== nz) issues.push(`base_elevation.elevation_m: expected nz = ${nz} rows, got ${grid.length}`);
  grid.forEach((row, j) => {
    if (!Array.isArray(row) || row.length !== nx) { issues.push(`base_elevation.elevation_m[${j}]: expected nx = ${nx} values`); return; }
    for (const h of row) heights.push(numOr(h, NaN));
  });
  const origin = arr(be.origin_m);
  if (origin.length === 2 && (origin[0] !== 0 || origin[1] !== 0)) issues.push('base_elevation.origin_m: only [0, 0] is supported');

  const regions: RegionDef[] = [];
  for (const r of arr(src.regions)) {
    if (!isObj(r) || r.level !== 'region') continue;
    const n = isObj(r.noise) ? r.noise : {};
    const pal = isObj(r.ground_palette) ? r.ground_palette : {};
    const climate = isObj(r.climate) ? r.climate : {};
    const band = arr(r.elevation_band_m).map((v) => numOr(v, 0));
    const biome = String(r.biome ?? '');
    const mountain = /mountain|alpine/.test(biome);
    const desert = /desert|mesa/.test(biome);
    const lo = band[0] ?? 0, hi = band[1] ?? 500;
    const ground = pick(pal, desert ? ['sand', 'dust'] : ['grass', 'swamp_grass', 'lawn', 'marsh', 'mud', 'sand'], '#8fa850');
    const snowLine = numOr(climate.snow_line_m, NaN);
    regions.push({
      id: String(r.id), name: String(r.name ?? r.id), polygon_m: arr(r.polygon) as Point2[],
      blend_m: Math.max(200, numOr(r.border_blend_m, 250) * 2),
      noise: {
        amplitude_m: numOr(n.amplitude_m, 10), wavelength_m: numOr(n.wavelength_m, 800), octaves: Math.max(1, Math.min(8, Math.round(numOr(n.octaves, 4)))),
        ridged: n.type === 'ridged' ? 0.8 : 0, persistence: Math.max(0, Math.min(1, numOr(n.persistence, 0.5))),
        warp_m: numOr(n.warp_m, 0),
      },
      palette: {
        ground,
        ground_alt: pick(pal, ['tallgrass', 'wheat', 'dust', 'moss', 'orchard_floor', 'duckweed', 'marsh', 'leaf_litter', 'dirt'], ground),
        high: mountain ? pick(pal, ['rock', 'scree'], '#8a8a8f') : pick(pal, ['dirt', 'tallgrass', 'dust', 'rock'], ground),
        high_from_m: mountain ? lo + (hi - lo) * 0.62 : hi + 50,
        steep: pick(pal, desert ? ['redrock', 'rock'] : ['rock', 'dirt'], '#7a6a5a'),
        ...(typeof pal.snow === 'string' && Number.isFinite(snowLine) ? { snow: pal.snow as string, snow_from_m: snowLine } : {}),
      },
      scatter: scatterFrom(arr(r.vegetation), biome),
      ground_palette: Object.fromEntries(Object.entries(pal).filter(([, v]) => typeof v === 'string' && HEX.test(v))) as Record<string, string>,
      biome,
    });
  }
  if (!regions.length) issues.push('regions: no entries with level "region"');

  const splines: SplineDef[] = [];
  const pts2 = (poly: unknown[]): Point2[] => poly.map((p) => [numOr((p as number[])[0], NaN), numOr((p as number[])[1], NaN)] as Point2);
  for (const r of arr(src.rivers)) {
    if (!isObj(r)) continue;
    const poly = arr(r.polyline) as number[][];
    if (poly.length < 2) { issues.push(`rivers.${String(r.id)}: polyline needs >= 2 points`); continue; }
    const fields = arr(r.polyline_fields).map(String);
    const fi = (name: string, d: number) => { const i = fields.indexOf(name); return i >= 0 ? i : d; };
    const iBed = fi('bed_elev_m', 2), iW = fi('width_m', 3), iD = fi('depth_m', 4);
    const widths = poly.map((p) => numOr(p[iW], 8));
    splines.push({
      id: String(r.id), kind: 'river', points_m: pts2(poly),
      width_m: Math.max(...widths), falloff_m: Math.max(12, Math.min(60, Math.max(...widths) * 0.6)),
      elevations_m: poly.map((p) => numOr(p[iBed], 0)), widths_m: widths, depths_m: poly.map((p) => numOr(p[iD], 1)),
    });
  }
  const rails = isObj(src.rails) ? src.rails : {};
  for (const l of arr(rails.lines)) {
    if (!isObj(l)) continue;
    const poly = arr(l.polyline) as number[][];
    if (poly.length < 2) continue;
    const hasElev = poly.every((p) => p.length >= 3);
    splines.push({
      id: String(l.id), kind: 'rail', points_m: pts2(poly),
      width_m: l.double_track ? 10 : 7, falloff_m: l.class === 'streetcar' ? 4 : 25, smoothing_m: 500,
      ...(hasElev ? { elevations_m: poly.map((p) => numOr(p[2], 0)) } : {}),
    });
  }
  for (const r of arr(src.roads)) {
    if (!isObj(r)) continue;
    const poly = arr(r.polyline) as number[][];
    if (poly.length < 2) continue;
    const rc = String(r.type ?? '');
    splines.push({
      id: String(r.id), kind: 'road', points_m: pts2(poly), width_m: numOr(r.width_m, 5), falloff_m: 14, smoothing_m: 160,
      ...(rc === 'main_road' || rc === 'wagon_trail' || rc === 'footpath' ? { road_class: rc } : {}),
    });
  }

  const plateaus: NonNullable<WorldDef['plateaus']> = [];
  const tf = isObj(src.terrain_features) ? src.terrain_features : {};
  for (const m of arr(tf.mesas)) {
    if (!isObj(m)) continue;
    const c = arr(m.centre);
    plateaus.push({ id: String(m.id), mode: 'mesa', centre_m: [numOr(c[0], 0), numOr(c[1], 0)], radius_m: numOr(m.radius_m, 200), edge_m: Math.min(numOr(m.edge_width_m, 80), 160), elevation_m: numOr(m.top_elev_m, 0) });
  }
  for (const s of arr(src.settlements)) {
    if (!isObj(s) || typeof s.pad_radius_m !== 'number' || typeof s.elev_m !== 'number') continue;
    const c = arr(s.centre);
    plateaus.push({ id: `${String(s.id)}_pad`, mode: 'pad', centre_m: [numOr(c[0], 0), numOr(c[1], 0)], radius_m: s.pad_radius_m, edge_m: 60, elevation_m: s.elev_m });
  }
  const lakes: NonNullable<WorldDef['lakes']> = [];
  for (const l of arr(src.lakes)) {
    if (!isObj(l)) continue;
    lakes.push({
      id: String(l.id), polygon_m: arr(l.polygon) as Point2[], surface_m: numOr(l.surface_elev_m, 0), depth_m: numOr(l.max_depth_m, 3),
      has_water: !/playa|dry/.test(String(l.type ?? '')),
    });
  }

  const coast: NonNullable<WorldDef['coast']> = [];
  const coastSrc = isObj(src.coast) ? src.coast : {};
  for (const c of arr(coastSrc.segments)) {
    if (!isObj(c)) continue;
    const a = arr(c.from), b = arr(c.to);
    if (a.length < 2 || b.length < 2) continue;
    coast.push({ from_m: [numOr(a[0], 0), numOr(a[1], 0)], to_m: [numOr(b[0], 0), numOr(b[1], 0)], shore: String(c.shore ?? 'beach') });
  }
  const bounds = isObj(src.bounds) ? src.bounds : {};
  if (issues.length) throw new WorldDefError(issues, source);
  const def: WorldDef = {
    format: 'off_the_rails_world', version: 1,
    id: 'territory', name: String((src.meta as Obj).title ?? 'The Territory'),
    seed: Math.round(numOr(src.seed, 1893)),
    size_m: { x: numOr(bounds.x_max_m, 14000) - numOr(bounds.x_min_m, 0), z: numOr(bounds.z_max_m, 12000) - numOr(bounds.z_min_m, 0) },
    sea_level_m: numOr(src.sea_level_m, 0),
    base_elevation: { spacing_m: numOr(be.spacing_m, 100), cols: nx, rows: nz, heights_m: heights },
    regions, default_region_id: regions.some((r) => r.id === 'big_lonesome') ? 'big_lonesome' : regions[0].id,
    splines, plateaus, lakes, coast,
    colors: { shore: '#e3d3a0', water_shallow: '#4fb3b8', water_deep: '#1f5f82', road: '#b08a5a', rail_bed: '#8d7f70', river_bed: '#7d6b4f' },
  };
  return def;
}
