/**
 * The vegetation and rock catalogue: what each kind is, how big, how it is lit by distance (LOD),
 * how it moves in the wind, whether it is solid, and WHERE it likes to grow (habitat).
 * Pure data (no three.js) so placement can run in workers, tests and on a server.
 *
 * Index in SPECIES is the species id used in packed tile data; append only, never reorder
 * (ids are stable within a session, but keep the order to keep seeds stable across builds).
 */

export type VegKind = 'tree' | 'shrub' | 'plant' | 'rock' | 'wood' | 'cactus' | 'water';

/** A collider for gunfights and horses. Sizes at instance scale 1, metres. */
export interface SolidDef {
  /** trunk: cover_high wood; rock: cover_low or cover_high stone by height; log: cover_low wood; thicket: cover_low wood (blocks horses). */
  kind: 'trunk' | 'rock' | 'log' | 'thicket';
  /** Box footprint (x = width, z = depth) and height. */
  w: number; d: number; h: number;
  /** Below this instance scale the thing is too small to be solid. */
  minScale?: number;
}

export interface Habitat {
  /** Allowed ground gradient (rise/run) [min, max]; edges are soft. Default [0, 0.8]. */
  slope?: [number, number];
  /** Absolute height band, metres. */
  alt?: [number, number];
  /** Band relative to the local region's snow line (height - snowLine), metres. */
  snow?: [number, number];
  /** 'dry' (default): land only. 'shore': waterline band. 'surface': floats on still shallow water. 'wet': land or shallows. */
  water?: 'dry' | 'shore' | 'surface' | 'wet';
  /** Density x (1 + wet) within `near` metres of a river bank or lake shore (fading out). */
  wet?: number;
  /** Required: only within this many metres of water (0 = not required). */
  near?: number;
  /** > 0 thrives in hollows and draws, < 0 on ridges and hilltops (strength ~0.5..2). */
  hollow?: number;
  /** Patch scale in metres (groves, drifts, thickets). 0 = evenly spread. */
  patch?: number;
  /** Fraction of the land inside patches (0.15 .. 1). */
  cover?: number;
  /** 1: avoids forest clearings (trees), -1: prefers them (flowers, saplings). */
  clear?: number;
  /** Extra clearance from road and rail edges, metres (default 2). */
  road?: number;
  /** Orchard rows: grid spacing in metres (placed on a rotated grid, not jittered). */
  rows?: number;
}

export interface SpeciesDef {
  id: string;
  kind: VegKind;
  /** Number of geometry variants (packed into one mesh per LOD). */
  variants: number;
  /** Distances (m, at quality high) where the near model ends, the mid model ends, the far model ends. 0 = no such LOD. */
  near: number; mid: number; far: number;
  /** Nominal height at scale 1 (m): wind normalisation, gallery spacing. */
  height: number;
  /** Nominal footprint radius at scale 1 (m): gallery spacing, spacing checks. */
  radius: number;
  /** Uniform scale range. */
  scale: [number, number];
  /** Extra vertical stretch range (multiplies Y). */
  stretch?: [number, number];
  /** Random lean (radians, max). */
  lean?: number;
  /** Lean into the slope (rocks, logs): 0..1. */
  follow?: number;
  /** Push into the ground (m at scale 1) so bases never float on slopes. */
  sink?: number;
  /** +-value variation of the per-instance tint (default 0.08 = art.md's +-8%). */
  tint?: number;
  /** Instance colour comes from the region's stone colour (models are authored in neutral grey). */
  stone?: boolean;
  /** Wind: sway amplitude at the top in metres per unit wind at scale 1 (0 = rigid). */
  sway: number;
  /** Fraction of the height that stays still (trunks). */
  stiff?: number;
  /** Near model casts shadows. */
  shadow?: boolean;
  solid?: SolidDef;
  habitat: Habitat;
  /** 'large' tiles stream far (trees, rocks, logs); 'small' tiles only near (understory, flowers). Derived from `far`. */
}

const T = (s: Omit<SpeciesDef, 'kind'>): SpeciesDef => ({ kind: 'tree', shadow: true, ...s });

/** Neutral grey (sRGB) rocks are authored in; the region's stone colour replaces it. */
export const STONE_BASE_HEX = '#b4b4b4';

export const SPECIES: SpeciesDef[] = [
  // ---------------------------------------------------------------- prairie (big_lonesome)
  T({ id: 'cottonwood', variants: 3, near: 85, mid: 320, far: 2600, height: 16, radius: 5, scale: [0.75, 1.2], stretch: [0.9, 1.15], lean: 0.06, sway: 0.5, stiff: 0.3,
    solid: { kind: 'trunk', w: 1.4, d: 1.4, h: 6, minScale: 0.6 }, habitat: { near: 90, wet: 3, hollow: 1, patch: 70, cover: 0.55, clear: 1, slope: [0, 0.5] } }),
  T({ id: 'bur_oak', variants: 3, near: 85, mid: 320, far: 2600, height: 11, radius: 6, scale: [0.8, 1.25], stretch: [0.9, 1.1], lean: 0.04, sway: 0.3, stiff: 0.35,
    solid: { kind: 'trunk', w: 1.3, d: 1.3, h: 4, minScale: 0.6 }, habitat: { hollow: 1.5, wet: 1, patch: 90, cover: 0.45, clear: 1, slope: [0, 0.55] } }),
  { id: 'sagebrush', kind: 'shrub', variants: 3, near: 50, mid: 170, far: 0, height: 0.9, radius: 0.7, scale: [0.6, 1.3], sway: 0.05, stiff: 0.2,
    habitat: { patch: 50, cover: 0.6, slope: [0, 0.6] } },
  { id: 'wildflowers', kind: 'plant', variants: 4, near: 45, mid: 170, far: 0, height: 0.6, radius: 0.8, scale: [0.7, 1.4], sway: 0.12, stiff: 0,
    habitat: { patch: 28, cover: 0.25, clear: -1, slope: [0, 0.6] } },
  { id: 'sunflower', kind: 'plant', variants: 3, near: 50, mid: 150, far: 0, height: 1.6, radius: 0.4, scale: [0.75, 1.15], sway: 0.18, stiff: 0.1,
    habitat: { patch: 25, cover: 0.2, road: 1, slope: [0, 0.5] } },

  // ---------------------------------------------------------------- shared rocks (tinted by region stone)
  { id: 'boulder', kind: 'rock', variants: 4, near: 70, mid: 260, far: 1500, height: 1.6, radius: 1.3, scale: [0.5, 1.6], stretch: [0.7, 1.2], follow: 0.6, sink: 0.25, stone: true, sway: 0, shadow: true,
    solid: { kind: 'rock', w: 2.0, d: 1.8, h: 1.5, minScale: 0.55 }, habitat: { patch: 60, cover: 0.4, slope: [0, 1.6] } },
  { id: 'rocks_small', kind: 'rock', variants: 3, near: 45, mid: 120, far: 0, height: 0.4, radius: 0.8, scale: [0.6, 1.5], follow: 0.9, sink: 0.08, stone: true, sway: 0,
    habitat: { patch: 30, cover: 0.4, slope: [0, 1.4] } },
  { id: 'outcrop', kind: 'rock', variants: 3, near: 110, mid: 450, far: 2500, height: 5, radius: 5, scale: [0.6, 1.4], stretch: [0.7, 1.3], follow: 0.4, sink: 0.8, stone: true, sway: 0, shadow: true,
    solid: { kind: 'rock', w: 7, d: 6, h: 4.5 }, habitat: { hollow: -1.5, patch: 160, cover: 0.3, slope: [0.08, 2] } },
  { id: 'scree', kind: 'rock', variants: 2, near: 45, mid: 140, far: 0, height: 0.3, radius: 1.5, scale: [0.8, 1.6], follow: 1, sink: 0.05, stone: true, sway: 0,
    habitat: { slope: [0.35, 2], patch: 40, cover: 0.5 } },

  // ---------------------------------------------------------------- the_whisperpines
  T({ id: 'whisperpine', variants: 3, near: 150, mid: 600, far: 5000, height: 62, radius: 9, scale: [0.8, 1.12], stretch: [0.9, 1.1], sway: 1.2, stiff: 0.42,
    solid: { kind: 'trunk', w: 3.2, d: 3.2, h: 20 }, habitat: { patch: 220, cover: 0.65, clear: 1, wet: 0.5, slope: [0, 0.7] } }),
  T({ id: 'douglas_fir', variants: 3, near: 100, mid: 380, far: 3200, height: 32, radius: 4.5, scale: [0.55, 1.15], stretch: [0.85, 1.2], lean: 0.03, sway: 0.8, stiff: 0.25,
    solid: { kind: 'trunk', w: 1.3, d: 1.3, h: 10, minScale: 0.5 }, habitat: { patch: 120, cover: 0.85, clear: 1, slope: [0, 0.85] } }),
  T({ id: 'redcedar', variants: 2, near: 90, mid: 340, far: 2800, height: 26, radius: 5, scale: [0.7, 1.15], stretch: [0.9, 1.1], sway: 0.6, stiff: 0.2,
    solid: { kind: 'trunk', w: 1.6, d: 1.6, h: 8, minScale: 0.55 }, habitat: { hollow: 1.5, wet: 3, patch: 90, cover: 0.6, clear: 1, slope: [0, 0.6] } }),
  T({ id: 'young_fir', variants: 2, near: 60, mid: 220, far: 900, height: 6, radius: 1.6, scale: [0.5, 1.3], stretch: [0.85, 1.2], sway: 0.25, stiff: 0.1,
    habitat: { patch: 40, cover: 0.4, clear: -1, slope: [0, 0.8] } }),
  { id: 'sword_fern', kind: 'plant', variants: 3, near: 40, mid: 110, far: 0, height: 0.7, radius: 0.7, scale: [0.6, 1.4], sway: 0.08, stiff: 0,
    habitat: { patch: 22, cover: 0.55, hollow: 0.8, wet: 1, slope: [0, 0.9] } },
  { id: 'huckleberry', kind: 'shrub', variants: 2, near: 45, mid: 140, far: 0, height: 0.9, radius: 0.7, scale: [0.6, 1.3], sway: 0.06, stiff: 0.1,
    habitat: { patch: 35, cover: 0.35, clear: -1, slope: [0, 0.7] } },
  { id: 'fallen_log', kind: 'wood', variants: 2, near: 70, mid: 220, far: 0, height: 1.3, radius: 6, scale: [0.6, 1.2], follow: 1, sink: 0.25, sway: 0, shadow: true,
    solid: { kind: 'log', w: 12, d: 1.1, h: 1.1, minScale: 0.5 }, habitat: { slope: [0, 0.45], patch: 80, cover: 0.6 } },
  { id: 'stump', kind: 'wood', variants: 3, near: 60, mid: 220, far: 0, height: 1, radius: 1.2, scale: [0.6, 1.5], follow: 0.3, sink: 0.1, sway: 0, shadow: true,
    solid: { kind: 'log', w: 1.6, d: 1.6, h: 1.0, minScale: 0.7 }, habitat: { slope: [0, 0.6] } },
  { id: 'mossy_boulder', kind: 'rock', variants: 3, near: 65, mid: 220, far: 900, height: 1.5, radius: 1.3, scale: [0.6, 1.5], stretch: [0.8, 1.15], follow: 0.6, sink: 0.25, sway: 0, shadow: true,
    solid: { kind: 'rock', w: 2, d: 1.8, h: 1.4, minScale: 0.6 }, habitat: { patch: 50, cover: 0.4, hollow: 0.5, slope: [0, 1.2] } },
  { id: 'slash_pile', kind: 'wood', variants: 2, near: 60, mid: 200, far: 0, height: 1.4, radius: 2.5, scale: [0.7, 1.3], follow: 0.5, sink: 0.1, sway: 0,
    solid: { kind: 'log', w: 4, d: 3, h: 1.2 }, habitat: { slope: [0, 0.4] } },

  // ---------------------------------------------------------------- hollerhorn_mountains
  T({ id: 'lodgepole_pine', variants: 3, near: 85, mid: 320, far: 2800, height: 18, radius: 2.2, scale: [0.6, 1.2], stretch: [0.85, 1.25], lean: 0.04, sway: 0.5, stiff: 0.35,
    solid: { kind: 'trunk', w: 0.8, d: 0.8, h: 8, minScale: 0.7 }, habitat: { patch: 110, cover: 0.7, clear: 1, slope: [0, 0.95], snow: [-2000, -60] } }),
  T({ id: 'subalpine_fir', variants: 2, near: 80, mid: 300, far: 2600, height: 14, radius: 1.6, scale: [0.6, 1.2], stretch: [0.9, 1.3], sway: 0.35, stiff: 0.15,
    solid: { kind: 'trunk', w: 0.7, d: 0.7, h: 6, minScale: 0.8 }, habitat: { patch: 70, cover: 0.6, slope: [0, 1.0], snow: [-260, 0] } }),
  T({ id: 'aspen', variants: 3, near: 80, mid: 300, far: 2400, height: 13, radius: 2.3, scale: [0.7, 1.2], stretch: [0.9, 1.2], lean: 0.05, sway: 0.45, stiff: 0.4,
    habitat: { patch: 60, cover: 0.4, wet: 2.5, hollow: 1, slope: [0, 0.7], snow: [-2000, -260] } }),
  T({ id: 'krummholz', variants: 2, near: 60, mid: 220, far: 1200, height: 3.2, radius: 1.6, scale: [0.6, 1.3], lean: 0.1, sway: 0.12, stiff: 0.2,
    habitat: { patch: 45, cover: 0.5, hollow: -0.5, slope: [0, 1.1], snow: [-120, 60] } }),
  T({ id: 'snow_fir', variants: 3, near: 85, mid: 320, far: 2600, height: 12, radius: 1.8, scale: [0.6, 1.2], stretch: [0.9, 1.2], sway: 0.15, stiff: 0.2,
    solid: { kind: 'trunk', w: 0.7, d: 0.7, h: 5, minScale: 0.8 }, habitat: { patch: 60, cover: 0.55, slope: [0, 0.9], snow: [-40, 90] } }),
  { id: 'alpine_flowers', kind: 'plant', variants: 3, near: 40, mid: 150, far: 0, height: 0.3, radius: 0.7, scale: [0.7, 1.4], sway: 0.05, stiff: 0,
    habitat: { patch: 25, cover: 0.3, clear: -1, slope: [0, 0.7], snow: [-450, 10] } },

  // ---------------------------------------------------------------- buttermilk_valley
  T({ id: 'orchard_tree', variants: 4, near: 80, mid: 300, far: 1800, height: 4.6, radius: 2.4, scale: [0.85, 1.1], stretch: [0.95, 1.05], sway: 0.18, stiff: 0.35,
    solid: { kind: 'trunk', w: 0.5, d: 0.5, h: 2, minScale: 2 }, habitat: { rows: 6, slope: [0, 0.35] } }),
  T({ id: 'white_oak', variants: 3, near: 90, mid: 340, far: 2600, height: 14, radius: 7, scale: [0.75, 1.25], stretch: [0.9, 1.1], sway: 0.35, stiff: 0.35,
    solid: { kind: 'trunk', w: 1.6, d: 1.6, h: 5, minScale: 0.6 }, habitat: { hollow: -0.6, patch: 110, cover: 0.5, clear: 1, slope: [0, 0.6] } }),
  { id: 'hedgerow', kind: 'shrub', variants: 2, near: 70, mid: 300, far: 1200, height: 1.6, radius: 3.2, scale: [0.95, 1.05], stretch: [0.85, 1.2], sway: 0.05, stiff: 0.3, shadow: true,
    solid: { kind: 'thicket', w: 6.2, d: 1.3, h: 1.6 }, habitat: { slope: [0, 0.5] } },
  { id: 'topiary', kind: 'shrub', variants: 4, near: 70, mid: 220, far: 600, height: 2.4, radius: 1.0, scale: [0.85, 1.2], tint: 0.03, sway: 0.02, stiff: 0.5, shadow: true,
    habitat: { slope: [0, 0.3] } },
  { id: 'corn', kind: 'plant', variants: 2, near: 60, mid: 220, far: 0, height: 2.2, radius: 1.6, scale: [0.9, 1.1], stretch: [0.85, 1.1], sway: 0.2, stiff: 0.1,
    habitat: { slope: [0, 0.3] } },
  { id: 'poppies', kind: 'plant', variants: 2, near: 40, mid: 150, far: 0, height: 0.5, radius: 0.8, scale: [0.7, 1.4], sway: 0.1, stiff: 0,
    habitat: { patch: 22, cover: 0.2, clear: -1, road: 1, slope: [0, 0.5] } },

  // ---------------------------------------------------------------- hickory_hollows
  T({ id: 'hickory', variants: 3, near: 90, mid: 340, far: 2600, height: 20, radius: 5, scale: [0.7, 1.2], stretch: [0.9, 1.15], lean: 0.04, sway: 0.5, stiff: 0.4,
    solid: { kind: 'trunk', w: 1.1, d: 1.1, h: 7, minScale: 0.6 }, habitat: { patch: 100, cover: 0.85, clear: 1, slope: [0, 0.9] } }),
  T({ id: 'maple', variants: 3, near: 90, mid: 340, far: 2600, height: 16, radius: 5, scale: [0.7, 1.2], stretch: [0.9, 1.1], lean: 0.04, sway: 0.45, stiff: 0.35,
    solid: { kind: 'trunk', w: 1.0, d: 1.0, h: 5, minScale: 0.6 }, habitat: { patch: 80, cover: 0.6, clear: 1, hollow: 0.6, slope: [0, 0.9] } }),
  { id: 'laurel', kind: 'shrub', variants: 3, near: 60, mid: 220, far: 700, height: 1.7, radius: 1.6, scale: [0.7, 1.4], sway: 0.05, stiff: 0.2,
    solid: { kind: 'thicket', w: 2.6, d: 2.6, h: 1.6, minScale: 0.8 }, habitat: { slope: [0.2, 1.2], patch: 45, cover: 0.6 } },
  T({ id: 'dogwood', variants: 2, near: 65, mid: 240, far: 900, height: 6, radius: 2.6, scale: [0.7, 1.2], sway: 0.25, stiff: 0.3,
    habitat: { patch: 50, cover: 0.4, clear: -1, slope: [0, 0.8] } }),
  T({ id: 'pawpaw', variants: 2, near: 60, mid: 220, far: 800, height: 5, radius: 1.8, scale: [0.7, 1.2], sway: 0.25, stiff: 0.3,
    habitat: { hollow: 2, wet: 3, patch: 40, cover: 0.5, slope: [0, 0.7] } }),
  { id: 'bramble', kind: 'shrub', variants: 2, near: 45, mid: 140, far: 0, height: 1.0, radius: 1.0, scale: [0.6, 1.4], sway: 0.05, stiff: 0.2,
    habitat: { patch: 30, cover: 0.35, clear: -1, road: 0, slope: [0, 0.8] } },
  T({ id: 'dead_tree', variants: 3, near: 80, mid: 300, far: 1800, height: 10, radius: 3, scale: [0.6, 1.3], stretch: [0.9, 1.2], lean: 0.1, sway: 0.05, stiff: 0.5,
    solid: { kind: 'trunk', w: 0.8, d: 0.8, h: 4, minScale: 0.8 }, habitat: { slope: [0, 1.0] } }),

  // ---------------------------------------------------------------- mudcat_bayou
  T({ id: 'bald_cypress', variants: 3, near: 95, mid: 360, far: 2600, height: 22, radius: 5, scale: [0.7, 1.2], stretch: [0.9, 1.15], lean: 0.03, sway: 0.4, stiff: 0.35,
    solid: { kind: 'trunk', w: 2.2, d: 2.2, h: 6, minScale: 0.55 }, habitat: { water: 'wet', wet: 2, patch: 70, cover: 0.75, clear: 1, slope: [0, 0.4] } }),
  T({ id: 'tupelo', variants: 2, near: 85, mid: 320, far: 2200, height: 16, radius: 3.5, scale: [0.7, 1.2], stretch: [0.9, 1.1], sway: 0.35, stiff: 0.35,
    solid: { kind: 'trunk', w: 1.4, d: 1.4, h: 5, minScale: 0.6 }, habitat: { water: 'wet', wet: 2, patch: 60, cover: 0.6, slope: [0, 0.4] } }),
  { id: 'cattail', kind: 'plant', variants: 2, near: 50, mid: 170, far: 0, height: 1.9, radius: 0.7, scale: [0.7, 1.2], sway: 0.18, stiff: 0,
    habitat: { water: 'shore', patch: 18, cover: 0.6, slope: [0, 0.4] } },
  { id: 'reeds', kind: 'plant', variants: 3, near: 55, mid: 190, far: 0, height: 2.4, radius: 0.9, scale: [0.7, 1.3], stretch: [0.8, 1.15], sway: 0.25, stiff: 0,
    habitat: { water: 'shore', patch: 25, cover: 0.7, slope: [0, 0.4] } },
  { id: 'lily_pads', kind: 'water', variants: 3, near: 50, mid: 160, far: 0, height: 0.08, radius: 1.5, scale: [0.6, 1.6], sway: 0.02, stiff: 0,
    habitat: { water: 'surface', patch: 20, cover: 0.5 } },
  T({ id: 'snag', variants: 3, near: 80, mid: 300, far: 1800, height: 12, radius: 2, scale: [0.6, 1.3], stretch: [0.9, 1.25], lean: 0.12, sway: 0.03, stiff: 0.6,
    habitat: { water: 'wet', slope: [0, 0.6] } }),

  // ---------------------------------------------------------------- the_scorch
  { id: 'saguaro', kind: 'cactus', variants: 4, near: 85, mid: 320, far: 2200, height: 6, radius: 1.5, scale: [0.65, 1.3], stretch: [0.85, 1.25], lean: 0.03, sway: 0, shadow: true,
    solid: { kind: 'trunk', w: 0.75, d: 0.75, h: 4, minScale: 0.6 }, habitat: { slope: [0.02, 0.9], patch: 140, cover: 0.6 } },
  { id: 'barrel_cactus', kind: 'cactus', variants: 2, near: 45, mid: 130, far: 0, height: 0.8, radius: 0.5, scale: [0.6, 1.4], sway: 0, sink: 0.05,
    habitat: { slope: [0, 1.0], patch: 40, cover: 0.4 } },
  { id: 'prickly_pear', kind: 'cactus', variants: 3, near: 45, mid: 140, far: 0, height: 1.0, radius: 0.9, scale: [0.6, 1.4], sway: 0, sink: 0.05,
    habitat: { patch: 45, cover: 0.5, slope: [0, 0.8] } },
  { id: 'yucca', kind: 'shrub', variants: 2, near: 50, mid: 170, far: 0, height: 1.8, radius: 0.8, scale: [0.6, 1.3], sway: 0.06, stiff: 0.3,
    habitat: { patch: 60, cover: 0.4, slope: [0, 0.8] } },
  { id: 'creosote', kind: 'shrub', variants: 2, near: 50, mid: 170, far: 0, height: 1.1, radius: 0.8, scale: [0.6, 1.3], sway: 0.06, stiff: 0.2,
    habitat: { slope: [0, 0.4] } },
  { id: 'ocotillo', kind: 'cactus', variants: 2, near: 60, mid: 220, far: 0, height: 4, radius: 1.4, scale: [0.6, 1.2], sway: 0.15, stiff: 0.2,
    habitat: { slope: [0.08, 1.2], patch: 70, cover: 0.5 } },
  { id: 'hoodoo', kind: 'rock', variants: 3, near: 130, mid: 500, far: 3000, height: 9, radius: 2.5, scale: [0.5, 1.5], stretch: [0.8, 1.4], sink: 0.6, stone: true, sway: 0, shadow: true,
    solid: { kind: 'rock', w: 3, d: 3, h: 6 }, habitat: { patch: 180, cover: 0.3, slope: [0.02, 1.4] } },
  { id: 'bleached_log', kind: 'wood', variants: 2, near: 55, mid: 180, far: 0, height: 0.9, radius: 3, scale: [0.6, 1.3], follow: 1, sink: 0.15, sway: 0,
    solid: { kind: 'log', w: 6, d: 0.7, h: 0.7, minScale: 0.8 }, habitat: { slope: [0, 0.5] } },
  { id: 'tumbleweed', kind: 'plant', variants: 2, near: 50, mid: 150, far: 0, height: 0.8, radius: 0.5, scale: [0.6, 1.4], sway: 0.03, stiff: 0,
    habitat: { slope: [0, 0.5], patch: 40, cover: 0.3 } },

  // ---------------------------------------------------------------- the_gilded_delta
  T({ id: 'live_oak', variants: 3, near: 95, mid: 360, far: 2600, height: 12, radius: 9, scale: [0.75, 1.25], stretch: [0.9, 1.1], sway: 0.3, stiff: 0.35,
    solid: { kind: 'trunk', w: 2.2, d: 2.2, h: 3, minScale: 0.6 }, habitat: { patch: 120, cover: 0.5, clear: 1, slope: [0, 0.5] } }),
  { id: 'palmetto', kind: 'shrub', variants: 3, near: 60, mid: 220, far: 900, height: 2.6, radius: 1.4, scale: [0.6, 1.4], stretch: [0.8, 1.6], sway: 0.15, stiff: 0.4,
    habitat: { patch: 50, cover: 0.5, slope: [0, 0.5] } },
  T({ id: 'magnolia', variants: 2, near: 80, mid: 300, far: 1800, height: 11, radius: 3.5, scale: [0.75, 1.2], sway: 0.25, stiff: 0.35,
    solid: { kind: 'trunk', w: 0.9, d: 0.9, h: 4, minScale: 0.7 }, habitat: { patch: 70, cover: 0.3, slope: [0, 0.5] } }),
  T({ id: 'willow', variants: 3, near: 85, mid: 320, far: 2200, height: 11, radius: 5, scale: [0.75, 1.25], sway: 0.6, stiff: 0.25,
    solid: { kind: 'trunk', w: 1.2, d: 1.2, h: 4, minScale: 0.6 }, habitat: { near: 60, wet: 3, patch: 50, cover: 0.5, slope: [0, 0.5] } }),
  { id: 'driftwood', kind: 'wood', variants: 3, near: 55, mid: 170, far: 0, height: 0.6, radius: 2.5, scale: [0.6, 1.4], follow: 1, sink: 0.1, sway: 0,
    habitat: { water: 'shore', slope: [0, 0.4] } },
  { id: 'coastal_scrub', kind: 'shrub', variants: 3, near: 55, mid: 190, far: 700, height: 1.6, radius: 1.4, scale: [0.6, 1.4], sway: 0.08, stiff: 0.2,
    habitat: { patch: 45, cover: 0.5, slope: [0, 0.8] } },

  // ---------------------------------------------------------------- late additions (append only)
  T({ id: 'hero_oak', variants: 2, near: 150, mid: 600, far: 4500, height: 15, radius: 10, scale: [0.95, 1.2], sway: 0.3, stiff: 0.35,
    solid: { kind: 'trunk', w: 2.2, d: 2.2, h: 5 }, habitat: { slope: [0, 0.4] } }),
];

export const SPECIES_INDEX: Record<string, number> = Object.fromEntries(SPECIES.map((s, i) => [s.id, i]));

export function speciesIndex(id: string): number {
  const i = SPECIES_INDEX[id];
  if (i === undefined) throw new Error(`unknown vegetation species "${id}"`);
  return i;
}

/** Tiles of 'large' species stream far; 'small' species only near. */
export function isLarge(s: SpeciesDef): boolean { return s.far > 0 || s.mid > 260; }

/** Largest distance at which any LOD of the species is drawn. */
export function maxDistance(s: SpeciesDef): number { return Math.max(s.near, s.mid, s.far); }

/** Fade band width for a LOD boundary at distance d (m). */
export function fadeBand(d: number): number { return Math.max(4, d * 0.15); }
