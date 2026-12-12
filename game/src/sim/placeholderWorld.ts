/**
 * Built-in placeholder WorldDef so the game runs before data/world/world.json exists.
 * Rough layout only (mountains north, plains centre, desert south-west, coast south-east),
 * using the 8 region names from the brief. The world agent's file replaces all of this.
 */
import { smoothstep } from './math';
import { Simplex2 } from './noise';
import type { Point2, RegionDef, WorldDef } from './worldDef';

const SIZE_X = 14000, SIZE_Z = 12000, SPACING = 100;

/** Signed distance from the coastline (positive = sea side). */
function coastDistance(x: number, z: number, n: Simplex2): number {
  // coast runs from (8600, 12000) to (14000, 6600), wobbling
  // coast runs from (8600, 12000) to (14000, 6600); the sea lies to the south-east
  const d = ((x - 8600) + (z - 12000)) / Math.SQRT2;
  return d + n.fbm(x * 0.0006, z * 0.0006, 3) * 450;
}

function baseElevation(x: number, z: number, n: Simplex2): number {
  let h = 150 + n.fbm(x * 0.00025 + 10, z * 0.00025, 3) * 35; // Big Lonesome plains
  // Hollerhorn Mountains: north band, strongest in the middle
  const north = smoothstep(4300, 900, z) * (0.35 + 0.65 * smoothstep(1200, 4200, x) * smoothstep(13800, 10500, x));
  h += north * (700 + n.fbm(x * 0.0005, z * 0.0005 + 40, 3) * 180);
  // Whisperpines: NW forested hills
  const nw = smoothstep(5200, 2200, Math.hypot(x - 1800, (z - 2600) * 0.9));
  h += nw * 260;
  // Hickory Hollows: eastern wooded hills
  const east = smoothstep(3300, 1200, Math.hypot((x - 12300) * 0.8, z - 4800));
  h += east * 190;
  // Buttermilk Valley: a broad low bowl north-centre
  const valley = smoothstep(2400, 700, Math.hypot((x - 7200) * 0.6, z - 4300));
  h -= valley * 60;
  // The Scorch: raised desert plateau in the SW
  const sw = smoothstep(4200, 1800, Math.hypot(x - 2300, z - 9300));
  h += sw * 140;
  // Mudcat Bayou: low swamp in the south
  const bayou = smoothstep(2600, 800, Math.hypot((x - 7600) * 0.8, z - 10600));
  h = h * (1 - bayou) + 2.5 * bayou;
  // Coast: fall to the sea in the SE
  const cd = coastDistance(x, z, n);
  const land = smoothstep(500, -1400, cd);
  h = h * land + (1 - land) * 6;
  if (cd > 0) h -= Math.min(cd, 1500) * 0.035 + 4; // sea floor
  return h;
}

const poly = (...p: Point2[]): Point2[] => p;

export function makePlaceholderWorld(seed = 1893): WorldDef {
  const n = new Simplex2(seed ^ 0x5eed);
  const cols = SIZE_X / SPACING + 1, rows = SIZE_Z / SPACING + 1;
  const heights_m: number[] = new Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    heights_m[r * cols + c] = Math.round(baseElevation(c * SPACING, r * SPACING, n) * 10) / 10;
  }

  const scatter = (t: number, conifer: number, rocks: number, cacti: number, shrubs: number, grass: number) =>
    ({ trees_per_ha: t, conifer_ratio: conifer, rocks_per_ha: rocks, cacti_per_ha: cacti, shrubs_per_ha: shrubs, grass_per_ha: grass });

  const regions: RegionDef[] = [
    {
      id: 'big_lonesome', name: 'Big Lonesome', blend_m: 900,
      polygon_m: poly([3600, 4900], [10100, 4700], [10600, 7600], [8800, 8400], [5200, 8300], [3300, 7000]),
      noise: { amplitude_m: 28, wavelength_m: 2200, octaves: 5, ridged: 0.1, persistence: 0.5 },
      palette: { ground: '#a9b75a', ground_alt: '#c8b766', high: '#9aa356', high_from_m: 400, steep: '#9c7d55' },
      scatter: scatter(0.25, 0.1, 0.4, 0, 1.5, 120),
    },
    {
      id: 'hollerhorn_mountains', name: 'Hollerhorn Mountains', blend_m: 1200,
      polygon_m: poly([2600, -800], [14800, -800], [14800, 2600], [11000, 3300], [7000, 3400], [3200, 2800]),
      noise: { amplitude_m: 440, wavelength_m: 2800, octaves: 5, ridged: 0.75, persistence: 0.45, offset_m: 110 },
      palette: { ground: '#6f9a4a', ground_alt: '#5f8a44', high: '#8f8d88', high_from_m: 820, steep: '#7d7570', snow: '#f4f6f8', snow_from_m: 1060 },
      scatter: scatter(9, 0.95, 3, 0, 1, 25),
    },
    {
      id: 'whisperpines', name: 'The Whisperpines', blend_m: 900,
      polygon_m: poly([-800, -800], [2600, -800], [3200, 2800], [4200, 4600], [3300, 6300], [-800, 6000]),
      noise: { amplitude_m: 120, wavelength_m: 1300, octaves: 5, ridged: 0.35, persistence: 0.5 },
      palette: { ground: '#4f7a3c', ground_alt: '#3f6b35', high: '#6a7d52', high_from_m: 700, steep: '#6b5a47' },
      scatter: scatter(55, 0.92, 1.2, 0, 3, 40),
    },
    {
      id: 'buttermilk_valley', name: 'Buttermilk Valley', blend_m: 800,
      polygon_m: poly([3200, 2800], [7000, 3400], [11000, 3300], [10100, 4700], [3600, 4900], [4200, 4600]),
      noise: { amplitude_m: 22, wavelength_m: 1500, octaves: 4, ridged: 0, persistence: 0.5 },
      palette: { ground: '#93b553', ground_alt: '#d9c46a', high: '#7ea04f', high_from_m: 500, steep: '#8b7253' },
      scatter: scatter(3.5, 0.15, 0.3, 0, 2, 140),
    },
    {
      id: 'hickory_hollows', name: 'Hickory Hollows', blend_m: 900,
      polygon_m: poly([11000, 3300], [14800, 2600], [14800, 7000], [12300, 7700], [10600, 7600], [10100, 4700]),
      noise: { amplitude_m: 110, wavelength_m: 900, octaves: 5, ridged: 0.25, persistence: 0.5 },
      palette: { ground: '#5f8a3f', ground_alt: '#8a9a44', high: '#6f7d4a', high_from_m: 600, steep: '#7a5b40' },
      scatter: scatter(30, 0.25, 1.5, 0, 4, 60),
    },
    {
      id: 'the_scorch', name: 'The Scorch', blend_m: 900,
      polygon_m: poly([-800, 6000], [3300, 6300], [3300, 7000], [5200, 8300], [5600, 12800], [-800, 12800]),
      noise: { amplitude_m: 45, wavelength_m: 1700, octaves: 5, ridged: 0.2, persistence: 0.45, terrace_m: 40, terrace_strength: 0.75 },
      palette: { ground: '#dba76a', ground_alt: '#e8c48a', high: '#d08a58', high_from_m: 420, steep: '#b55a37' },
      scatter: scatter(0.05, 0, 1.6, 4, 3, 6),
    },
    {
      id: 'mudcat_bayou', name: 'Mudcat Bayou', blend_m: 800,
      polygon_m: poly([5200, 8300], [8800, 8400], [9600, 9600], [9200, 12800], [5600, 12800]),
      noise: { amplitude_m: 5, wavelength_m: 500, octaves: 3, ridged: 0, persistence: 0.5, offset_m: -1 },
      palette: { ground: '#5e7a3a', ground_alt: '#6f6a3a', high: '#6a8040', high_from_m: 120, steep: '#5a4a33' },
      scatter: scatter(14, 0.05, 0.2, 0, 6, 150),
    },
    {
      id: 'gilded_delta', name: 'The Gilded Delta', blend_m: 800,
      polygon_m: poly([10600, 7600], [12300, 7700], [14800, 7000], [14800, 12800], [9200, 12800], [9600, 9600], [8800, 8400]),
      noise: { amplitude_m: 10, wavelength_m: 900, octaves: 4, ridged: 0, persistence: 0.5 },
      palette: { ground: '#86a958', ground_alt: '#a7ad62', high: '#8aa35a', high_from_m: 200, steep: '#7f6a4f' },
      scatter: scatter(2, 0.1, 0.3, 0, 2, 90),
    },
  ];

  return {
    format: 'off_the_rails_world', version: 1, id: 'placeholder_territory', name: 'Placeholder Territory',
    seed, size_m: { x: SIZE_X, z: SIZE_Z }, sea_level_m: 0,
    base_elevation: { spacing_m: SPACING, cols, rows, heights_m },
    regions, default_region_id: 'big_lonesome',
    splines: [
      {
        id: 'hollerhorn_river', kind: 'river', width_m: 22, falloff_m: 40, depth_m: 4, smoothing_m: 300,
        points_m: [[6400, 1500], [6900, 2900], [7600, 4100], [8400, 5300], [9100, 6600], [10400, 7900], [11300, 9100], [12400, 10200], [13600, 11600]],
      },
      {
        id: 'pinewater_creek', kind: 'river', width_m: 12, falloff_m: 25, depth_m: 2.5, smoothing_m: 200,
        points_m: [[1800, 2200], [2900, 3900], [3900, 5600], [5000, 7300], [6300, 8900], [7300, 10300], [8800, 11200], [10200, 11800]],
      },
      {
        id: 'territory_trunk_line', kind: 'rail', width_m: 8, falloff_m: 30, smoothing_m: 700,
        points_m: [[-200, 6800], [2400, 7000], [4800, 6500], [7000, 6300], [9200, 7100], [11000, 8600], [12200, 9600]],
      },
      {
        id: 'north_south_road', kind: 'road', width_m: 6, falloff_m: 18, smoothing_m: 250,
        points_m: [[7000, 2600], [7300, 3800], [7000, 5000], [7100, 6400], [7600, 7600], [7800, 9000], [7500, 10300]],
      },
      {
        id: 'west_road', kind: 'road', width_m: 5, falloff_m: 15, smoothing_m: 200,
        points_m: [[1500, 3600], [2600, 5000], [4200, 6000], [5600, 6150], [7100, 6400]],
      },
    ],
    colors: {
      shore: '#e3d39a', water_shallow: '#4fb3b8', water_deep: '#1f5f82',
      road: '#b08a5a', rail_bed: '#8d7f70', river_bed: '#7d6b4f',
    },
  };
}
