/**
 * What navigation needs from the outside world. The client (and integration) implements these; nav never
 * imports the terrain, the kit or the world data. All coordinates are world metres: Y up, +X east, +Z south.
 */

/** One terrain sample. Reuse one object; the sampler fills it in. */
export interface NavGroundSample {
  /** Terrain height (m), with roads, rails, rivers and lakes applied (game/src/sim/terrain.ts `sample().height`). */
  height_m: number;
  /**
   * Water depth above the terrain at this point (m), 0 when dry. From terrain.ts: `max(0, riverWater - height)`
   * inside a river channel, the lake surface minus height inside a lake, sea level minus height at sea.
   */
  waterDepth_m: number;
  /** A `NavSurface` code (0 ground, 1 road, 2 scrub, 3 mud, 4 rock, 5 sand, 6 snow, 7 rail). */
  surface: number;
}

/**
 * The height sampler port: `(x, z) => y` plus water depth and surface type. Must be a pure function of (x, z)
 * for a given world seed, so a tile built in a worker equals one built on the main thread.
 */
export type NavHeightSampler = (x: number, z: number, out: NavGroundSample) => void;

/** Collider tags nav understands (kit/src/core/types.ts KitCollider.tag). Unknown tags count as 'prop'. */
export type NavBoxTag =
  | 'wall'
  | 'floor'
  | 'roof'
  | 'door'
  | 'stairs'
  | 'cover_low'
  | 'cover_high'
  | 'prop'
  | 'ladder'
  | 'window'
  | 'flippable';

/**
 * A collider box in WORLD space: the kit's model-local KitCollider transformed by the instance's placement
 * (centre moved and rotated, yaw = instance yaw + collider rotY). Size is full extents (x, y, z) before yaw.
 */
export interface NavBox {
  cx: number;
  cy: number;
  cz: number;
  sx: number;
  sy: number;
  sz: number;
  /** Rotation about +Y, radians (same sense as the kit's rotY). */
  yaw: number;
  tag: NavBoxTag | string;
  /**
   * Stable id for boxes nav must address later (doors: `${instanceId}:door_l`), so a door can be opened,
   * closed or locked without rebuilding the tile. Optional for everything else.
   */
  id?: string;
  /** Doors only: open (no time cost), closed (0.6 s), locked (impassable). Default closed. */
  doorState?: 'open' | 'closed' | 'locked';
}

/**
 * A kit anchor in world space. Nav reads run anchors (`stairs_N_bottom`, `stairs_N_top`, `ladder_N_bottom`,
 * `ladder_N_top`), `roof_access`, `ladder` and door anchors (`door`, `door_*`, with meta.doors width).
 */
export interface NavAnchor {
  /** The model instance the anchor belongs to: run anchors pair up within one owner. */
  owner: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Doors listed in the model's meta.doors: opening width. */
  width_m?: number;
}

/** A river crossing that touches the tile (world.json road_crossings). */
export interface NavCrossing {
  kind: 'bridge' | 'ford' | 'ferry' | string;
  x: number;
  z: number;
  /** Road direction across the river (unit xz); the client takes it from the road polyline. */
  dirX: number;
  dirZ: number;
  riverWidth_m: number;
  depth_m: number;
  name?: string;
}

/** Everything inside a rectangle that nav must know about. */
export interface NavTileContents {
  boxes: NavBox[];
  anchors: NavAnchor[];
  crossings: NavCrossing[];
  /** True if the tile overlaps a settlement radius: built tiles use 0.5 m cells even without boxes. */
  inSettlement: boolean;
}

/** Provider of collider boxes, link anchors and crossings inside [x0, x1) × [z0, z1). */
export type NavContentsProvider = (x0: number, z0: number, x1: number, z1: number) => NavTileContents;

/**
 * The road data port: exactly the fields nav reads from data/world/world.json, so the client can pass the parsed
 * file straight through.
 */
export interface NavRoadData {
  roads: { id: string; type: string; width_m: number; length_m?: number; connects?: string[]; polyline: number[][] }[];
  rails?: { lines: { id: string; class: string; polyline: number[][]; stations?: { settlement: string | null; name: string; pos: number[] }[] }[] };
  road_crossings: { road: string; river: string; kind: string; pos: number[]; river_width_m: number; depth_m: number; name?: string }[];
  settlements: { id: string; name?: string; centre: number[]; radius_m: number }[];
  travel_matrix?: { settlements: string[]; horse_canter_mps: number; horse_minutes: (number | null)[][] };
}
