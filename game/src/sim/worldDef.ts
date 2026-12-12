/**
 * WorldDef: the data object every deterministic world feature derives from.
 *
 * Coordinates follow docs/BRIEF.md: metres, Y up, +X east, +Z south, origin at the
 * north-west corner of the world box. 2D points are written [x, z].
 *
 * Height model (see terrain.ts):
 *   h(x,z) = bicubic(base_elevation) + sum_r w_r(x,z) * regionNoise_r(x,z)
 *   then splines are applied in order: roads/rails flatten toward a smoothed profile,
 *   rivers carve a bed below a monotonic (downhill) profile.
 */

export type Point2 = [number, number];

export interface BaseElevationGrid {
  /** Distance between samples in metres (about 100). */
  spacing_m: number;
  /** Number of samples along X. Sample (col,row) sits at x = col*spacing_m, z = row*spacing_m. */
  cols: number;
  /** Number of samples along Z. */
  rows: number;
  /** Row-major heights in metres: index = row * cols + col. Length rows*cols. */
  heights_m: number[];
}

export interface RegionNoise {
  /** Peak deviation added by this region's noise, metres. */
  amplitude_m: number;
  /** Wavelength of the largest noise octave, metres. */
  wavelength_m: number;
  /** Number of fractal octaves (1..8). */
  octaves: number;
  /** 0 = rolling fBm, 1 = ridged (sharp crests). Values between blend. */
  ridged: number;
  /** Amplitude multiplier per octave (0..1), typically 0.5. */
  persistence: number;
  /** Constant offset added to the region's contribution, metres. Optional. */
  offset_m?: number;
  /** Domain-warp distance for this region's noise, metres (organic shapes). Optional. */
  warp_m?: number;
  /**
   * Procedural mesas: tier height in metres (two tiers: 2.2x and 1.3x this). 0 or absent disables.
   * Use for regions without authored `plateaus`.
   */
  terrace_m?: number;
  /** 0..1 how much of the region is covered by procedural mesas (masked by low-frequency noise). */
  terrace_strength?: number;
}

export interface RegionPalette {
  /** Main ground colour at low altitude, "#rrggbb". */
  ground: string;
  /** Variation colour mixed in by noise. */
  ground_alt: string;
  /** Colour at and above high_from_m. */
  high: string;
  /** Altitude (m) where the high colour is fully reached. */
  high_from_m: number;
  /** Cliff / steep slope colour. */
  steep: string;
  /** Snow colour, used above snow_from_m (optional). */
  snow?: string;
  snow_from_m?: number;
}

export interface RegionScatter {
  /** Instances per hectare (10 000 m2). */
  trees_per_ha: number;
  /** 0 = all broadleaf, 1 = all conifer. */
  conifer_ratio: number;
  rocks_per_ha: number;
  cacti_per_ha: number;
  shrubs_per_ha: number;
  grass_per_ha: number;
}

export interface RegionDef {
  /** snake_case stable id. */
  id: string;
  /** Display name, e.g. "Big Lonesome". */
  name: string;
  /** Closed polygon, [x,z] metres, at least 3 points, any winding. */
  polygon_m: Point2[];
  /** Width of the soft border over which this region blends with neighbours, metres. */
  blend_m: number;
  noise: RegionNoise;
  palette: RegionPalette;
  scatter: RegionScatter;
  /** Optional: the world data's full named ground palette ("grass", "rock", "sand", ... -> "#rrggbb"), for surface painting. */
  ground_palette?: Record<string, string>;
  /** Optional: biome keyword from the world data (e.g. "desert_mesa"). */
  biome?: string;
}

export type SplineKind = 'river' | 'road' | 'rail';

export interface SplineDef {
  id: string;
  kind: SplineKind;
  /** Control points [x,z]; a centripetal Catmull-Rom curve passes through all of them. Rivers flow from first to last. */
  points_m: Point2[];
  /** Full width of the flat/carved core, metres. */
  width_m: number;
  /** Width of the blend from the core edge back to natural terrain, metres. */
  falloff_m: number;
  /** Rivers: bed depth below the smoothed profile, metres. */
  depth_m?: number;
  /** Length of the profile smoothing window, metres (roads ~200, rails ~600). */
  smoothing_m?: number;
  /**
   * Optional authored profile, one value per point: river bed / road or rail deck elevation,
   * metres. Replaces the profile computed from the terrain. Rivers are still forced downhill.
   */
  elevations_m?: number[];
  /** Optional per-point full width, metres (overrides width_m along the curve). */
  widths_m?: number[];
  /** Optional per-point water depth for rivers, metres (water surface = bed + depth). */
  depths_m?: number[];
  /** Roads only, optional: how the surface is drawn (packed main road, two-rut wagon trail, thin footpath). */
  road_class?: 'main_road' | 'wagon_trail' | 'footpath';
}

/** A circular terrain feature: a flat-topped mesa (raise only) or a settlement pad (flatten). */
export interface PlateauDef {
  id: string;
  mode: 'mesa' | 'pad';
  centre_m: Point2;
  radius_m: number;
  /** Width of the side slope (mesa cliff / pad embankment), metres. */
  edge_m: number;
  elevation_m: number;
}

/** A lake: water surface over a carved basin. */
export interface LakeDef {
  id: string;
  polygon_m: Point2[];
  surface_m: number;
  depth_m: number;
  /** False for dry lakes (salt playas): basin colour, no water. Default true. */
  has_water?: boolean;
}

/** A straight piece of coastline and its shore type (from the world data's coast.segments). */
export interface CoastSegmentDef {
  from_m: Point2;
  to_m: Point2;
  shore: 'beach' | 'bluff' | 'marsh' | 'wharf' | string;
}

export interface WorldColors {
  shore: string;
  water_shallow: string;
  water_deep: string;
  road: string;
  rail_bed: string;
  river_bed: string;
}

export interface WorldDef {
  format: 'off_the_rails_world';
  version: 1;
  id: string;
  name: string;
  seed: number;
  size_m: { x: number; z: number };
  sea_level_m: number;
  base_elevation: BaseElevationGrid;
  regions: RegionDef[];
  /** Region used where no polygon covers a point (e.g. open sea). Must match a region id. */
  default_region_id: string;
  splines: SplineDef[];
  /** Optional authored mesas and settlement pads, applied after region noise, before splines. */
  plateaus?: PlateauDef[];
  /** Optional lakes, carved after splines. */
  lakes?: LakeDef[];
  /** Optional coast segments; "bluff" segments get sea cliffs (terrainRelief.ts). */
  coast?: CoastSegmentDef[];
  colors: WorldColors;
}
