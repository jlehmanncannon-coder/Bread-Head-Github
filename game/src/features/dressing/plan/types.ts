/**
 * Plan types: what dressing decides to put where. Pure data (no three.js), so planning is unit-tested
 * and deterministic. Geometry is made later, per tile and level of detail, by the recipes in build/.
 */

/** Level of detail: 0 near (full), 1 mid (simplified), 2 far (silhouette). */
export type Lod = 0 | 1 | 2;

/** One placed thing. `kind` names a recipe in build/recipes.ts. */
export interface Piece {
  kind: string;
  /** World metres. */
  x: number;
  z: number;
  /** Radians about +Y (three.js rotation.y). The model's front (-Z) faces (−sin yaw, −cos yaw). */
  yaw: number;
  seed: number;
  /** Absolute height of the origin; default: the terrain under (x, z). */
  y?: number;
  /** Footprint radius, metres: used for keep-out checks and culling. */
  r: number;
  /** Lettering, one entry per line or arm. */
  text?: string[];
  /** Recipe-specific values (points of a run, sizes, variant names...). */
  p?: Record<string, unknown>;
  /** Lowest-detail level at which it is still drawn: 0 near only, 1 near and mid, 2 everywhere. Default 0. */
  upTo?: Lod;
  /** Where it came from: a POI id, a rail line id, 'road:<id>', 'land' ... (debug and tests). */
  src?: string;
}

/** Arc-length range of a rail path that falls inside one tile. */
export interface TrackRange { path: number; s0: number; s1: number }

/** Something that wants smoke rising from it (chimneys, camps, mine stacks, charcoal piles). */
export interface SmokeSource { x: number; z: number; y?: number; strength: number; kind: 'chimney' | 'camp' | 'stack' | 'charcoal' | 'settlement' }

/** A perch for ambient birds (fence post tops, telegraph poles). */
export interface Perch { x: number; y: number; z: number }

export const TILE = 250;
export const TILES_X = 56;
export const TILES_Z = 48;
export const tileIndex = (x: number, z: number): number => {
  const tx = Math.min(TILES_X - 1, Math.max(0, Math.floor(x / TILE)));
  const tz = Math.min(TILES_Z - 1, Math.max(0, Math.floor(z / TILE)));
  return tz * TILES_X + tx;
};
