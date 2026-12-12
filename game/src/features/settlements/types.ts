/**
 * The settlement PLAN: plain data, produced by the pure planner (planner.ts, city.ts), read by the
 * builder (rendering, physics) and by other programmers through game.api.settlements.
 *
 * Coordinates are WORLD metres (x east, z south, y up). Yaw is three.js rotation.y: a building's
 * front (its street side, where the door is) faces the world direction (-sin yaw, -cos yaw).
 */
import type { Vec2 } from './geom';

export type { Vec2 };
export interface Vec3 { x: number; y: number; z: number }

/** Regional building styles. The first four are the town kit's wall styles. */
export type StyleId = 'frontier_timber' | 'clapboard' | 'log' | 'hill_stone' | 'adobe' | 'stilt' | 'brick' | 'canvas';

/** The recognisable shape a settlement is laid out as. */
export type TownShape = 'main_street' | 'square' | 'crossroads' | 'waterfront' | 'gulch' | 'grid' | 'camp' | 'fort' | 'estate' | 'city';

export interface StreetPlan {
  id: string;
  name: string;
  /** main: the main street; cross: a street crossing it; side: grid streets; lane/path: footpaths; avenue/alley: city. */
  kind: 'main' | 'cross' | 'side' | 'lane' | 'path' | 'avenue' | 'alley' | 'square' | 'plaza';
  /** Centre line, world metres, at least 2 points. */
  pts: Vec2[];
  width: number;
  /** Ground surface the builder paints: 'dirt' streets, 'cobble' city streets, 'boards' walkways, 'grass' squares. */
  surface: 'dirt' | 'cobble' | 'boards' | 'grass' | 'gravel';
}

/** Where a door is and which street it opens onto. */
export interface DoorPlan {
  /** Outside the door on the street side, at ground/porch level. NPCs and missions stand here. */
  x: number; y: number; z: number;
  /** Yaw of someone walking OUT of the door (front direction). */
  yaw: number;
  /** Street id the door opens to (null for yards, camps). */
  street: string | null;
}

export interface BuildingPlan {
  /** Stable id: `<settlement>_<kind>` for unique services, `<settlement>_<kind>_<n>` otherwise. */
  id: string;
  settlement: string;
  /** Service or building kind, the world data's vocabulary ('saloon', 'general_store', 'house', 'tenement'...). */
  kind: string;
  /** Services this building provides (ids from the settlement's `services`). */
  services: string[];
  role: 'service' | 'house' | 'industry' | 'civic' | 'rail' | 'landmark' | 'yard' | 'camp';
  /** Display name ("The Reasonable Saloon"). */
  name: string;
  signText: string;
  signSub: string;
  /** Kit entry id (e.g. 'town_saloon') or a stand-in 'standin:<shape>'. */
  entry: string;
  /** Options passed to the kit entry's build() (width, depth, storeys, style, paint...). */
  options: Record<string, unknown>;
  seed: number;
  /** Footprint centre on the ground and yaw. */
  x: number; z: number; yaw: number;
  /** Base (street/porch) height the model's origin sits at. */
  y: number;
  /** Lot footprint: frontage along the street (local X) and depth (local Z), metres. */
  w: number; d: number;
  /** Approximate roof height above base, for far silhouettes and rooftop views. */
  height: number;
  storeys: number;
  style: StyleId;
  /** Body colour hint for silhouettes (hex). */
  color: number;
  roofColor: number;
  /** Roof form for the far silhouette. */
  roof: 'gable' | 'flat' | 'false_front' | 'hip' | 'dome' | 'spire' | 'tent' | 'none';
  door: DoorPlan;
  /** Furnished interior the player can enter (door open, no door collider). */
  interior: boolean;
  /** Foundation height under the base at the lowest corner (steps / plinth). */
  foundation: number;
  /** Stilt height for bayou buildings (posts under the floor). */
  stilts: number;
  /** City district id, if any. */
  district?: string;
  /** Lit-window seed in [0,1): fraction of windows lit at night follows this. */
  nightLit: number;
  /** World data name of the landmark, if this is one. */
  landmark?: string;
}

export interface PropPlan {
  /** Kit entry id or 'standin:<shape>'. */
  entry: string;
  options?: Record<string, unknown>;
  seed: number;
  x: number; z: number; yaw: number;
  /** Extra height above the ground (0 = on the terrain). */
  y?: number;
  /** Absolute height (overrides terrain snapping) */
  absY?: number;
  /** Make colliders near the player. */
  collide: boolean;
  /** What it is for: 'lamp', 'hitch', 'barrel', 'wagon', 'sign', 'grave', 'fence', 'corral', 'platform'... */
  kind: string;
}

/** Ground kept clear for other programmers: a rail siding, a yard throat, a pier. */
export interface ReservedPlan { kind: 'siding' | 'rail' | 'pier' | 'square' | 'graveyard'; pts: Vec2[]; width: number; note: string }

export interface SettlementPlan {
  id: string;
  name: string;
  region: string;
  centre: Vec2;
  elev: number;
  radius: number;
  population: number;
  archetype: string;
  motto: string;
  shape: TownShape;
  style: StyleId;
  streets: StreetPlan[];
  buildings: BuildingPlan[];
  props: PropPlan[];
  /** Street lamp light points (lamp glass), lit at dusk as points of glow. */
  lamps: Vec3[];
  /** Chimney smoke anchors for the ambient programmer. */
  chimneys: Vec3[];
  reserved: ReservedPlan[];
  /** Notes on data that could not be honoured (a key building that would sit on the rail bed, ...). */
  warnings: string[];
  stats: { lots: number; services: number; houses: number; props: number; planMs: number };
}
