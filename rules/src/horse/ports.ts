/**
 * What the horse module needs from outside. The client (or integration) implements these;
 * the horse module never imports another area.
 *
 * Coordinates: metres, Y up, +X east, +Z south. Yaw 0 faces north (-Z), +PI/2 faces east (+X).
 */
import type { Vec3 } from '../core';

/** Surface ids the horse understands (design/horses.md §b.4). The world agent tags terrain and splines with these. */
export type SurfaceId =
  | 'road'
  | 'grass'
  | 'tall_grass'
  | 'forest'
  | 'stone'
  | 'boardwalk'
  | 'sand'
  | 'mud'
  | 'mud_deep'
  | 'snow_shallow'
  | 'snow_deep'
  | 'ice'
  | 'rail_ballast'
  | 'track'
  | 'bridge'
  | 'shallow_water';

/** Authored, visible stumble hazards (§b.7.4). Never random. */
export type HazardId = 'prairie_dog_hole' | 'rail_frog' | 'broken_board';

export interface GroundSample {
  /** Ground (bed) height in m. Under water this is the river or pond bed. */
  height: number;
  /** Upward unit normal of the ground. */
  normal: Vec3;
  surface: SurfaceId;
  /** Depth of water above the ground in m (0 when dry). */
  waterDepth: number;
  /** Water current in m/s (x, z); omit for still water. */
  current?: { x: number; z: number };
  /** Ground wetness 0..1 from weather (§b.4 weather hooks). */
  wetness?: number;
  /** Snow depth in m on snow surfaces; above 0.5 m the horse is capped at walk. */
  snowDepth?: number;
  /** An authored stumble hazard at this point, if any. */
  hazard?: HazardId | null;
  /** Thorn scrub: riding through it gives bramble cuts (§e.3). */
  thorns?: boolean;
}

export type ObstacleShape =
  | { type: 'circle'; x: number; z: number; r: number }
  /** Oriented box: centre, half extents along its local x and z, and yaw (rad, same convention as heading). */
  | { type: 'box'; x: number; z: number; hx: number; hz: number; yaw: number };

export type ObstacleKind =
  /** Static solid: tree, rock, wall, building, fence post, wagon at rest. */
  | 'solid'
  /** Props tagged soft: bushes, crates, fence rails under 1 m, laundry (§b.7.1). They break or push aside. */
  | 'soft'
  /** A person on foot: pedestrian or NPC. Trample rules apply (§b.7.7). */
  | 'person'
  /** Another horse (§b.7.6). */
  | 'horse';

export interface Obstacle {
  id: string;
  kind: ObstacleKind;
  shape: ObstacleShape;
  /** World Y of the bottom and the top of the obstacle. */
  baseY: number;
  topY: number;
  /** Velocity for moving obstacles (people, horses, wagons). */
  vel?: { x: number; z: number };
  /** Set false for things that must never be jumped (a wagon, a building) even if low enough. */
  jumpable?: boolean;
}

/**
 * Terrain and obstacle queries. The client backs this with its heightfield, surface tags and physics world
 * (Rapier). All queries must be pure functions of the world state for a given frame.
 */
export interface TerrainProbe {
  sample(x: number, z: number): GroundSample;
  /** Every obstacle whose footprint comes within `radius` of (x, z). Order must be stable (sort by id if unsure). */
  obstacles(x: number, z: number, radius: number): readonly Obstacle[];
}

/** Nearest road or trail spline (§b.9 road follow assist). Optional. */
export interface RoadInfo {
  /** Closest point on the spline. */
  point: { x: number; z: number };
  /** Tangent yaw at that point, in the direction of travel the horse is going (the port picks the branch at forks). */
  tangentYaw: number;
  /** Curvature 1/m (>= 0) a short way ahead, for bend slowdown. */
  curvature: number;
  /** Optional lateral lane offset the horse should keep (m, + = right of the spline), e.g. 2.5 to pass a wagon. */
  laneOffset?: number;
}
export interface RoadProbe {
  /** Nearest road within `maxDistance`, choosing at forks the branch toward `waypoint` if given, else the straighter one. */
  nearest(x: number, z: number, headingYaw: number, maxDistance: number, waypoint?: { x: number; z: number } | null): RoadInfo | null;
}

/** Path finding for the unridden horse (recall, follow, shelter). Optional: without it the horse goes straight. */
export interface Navigator {
  /** Next point to steer toward on a path from `from` to `to`, or null when no path exists. */
  nextWaypoint(from: Vec3, to: Vec3): Vec3 | null;
  /** Path length in m, for the streamed-in recall arrival time. Return null for no path. */
  pathLength?(from: Vec3, to: Vec3): number | null;
  /** A cover point near `around` (rocks, buildings) for sheltering, or null. */
  findShelter?(around: Vec3, awayFrom: Vec3, minDist: number, maxDist: number): Vec3 | null;
  /** Nearest road or navmesh point near `near`, for out-of-view recall spawns. */
  snapToRoad?(near: Vec3): Vec3;
}

export type Species = 'horse' | 'mule' | 'hinny' | 'donkey';

/**
 * Final stats for one horse, supplied by the genetics area (or by a test). Scores are 0..110 effective scores
 * (§f: genetics, age, inbreeding and training already applied) EXCEPT the bond bonus for courage and calmness,
 * which this module adds itself because it owns bond.
 */
export interface HorseStats {
  species: Species;
  speed: number;
  acceleration: number;
  stamina: number;
  agility: number;
  strength: number;
  constitution: number;
  courage: number;
  calmness: number;
  willingness: number;
  conformation: number;
  /** Withers height H (m) and mass m (kg), §f. */
  height_m: number;
  mass_kg: number;
  /** MSTN genotype effects (genetics.json); all 1.0 for the doc's reference horse. */
  mstn: { gallop_speed_mult: number; accel_mult: number; stamina_pool_mult: number };
  /** DMRT1 amble quality q: 0, 0.45 or 1. */
  amble_quality: number;
  /** Special recessive traits expressed (homozygous) in this horse (§h.6). */
  special: {
    ironfoot?: boolean;
    owl_eye?: boolean;
    bellows?: boolean;
    stoneheart?: boolean;
    wobble?: boolean;
    glass_wind?: boolean;
  };
  /** Health conditions from genetics.json: night fear (mcoa, csnb), csnb night speed cap, grey melanoma HP. */
  night_fear_mult?: number;
  night_speed_cap_mps?: number | null;
  max_health_mult?: number;
  /** Species modifiers from breeds.json other_mounts (mule, hinny, donkey). Omit for horses. */
  species_mods?: {
    gallop_speed_mult: number;
    max_slope_deg: number;
    carry_mult: number;
    fear_mult: number;
    refuses_unsafe_terrain: boolean;
  };
  /** Market value in dollars (vet bill hooks), and rarity of the coat for the distinctiveness hook. */
  market_value_usd?: number;
  coat_id?: string;
  /** Coat finish from the phenotype key: 'metallic' (sheen, Akhal-Teke) or 'matte'. Drives `shine`. */
  coat_finish?: 'metallic' | 'matte';
  coat_rarity_bits?: number;
  /** Seeded favourite treat id (§e.2). */
  favourite_treat?: TreatId;
  /** Foals and retired horses cannot be ridden. */
  rideable?: boolean;
}

export type TreatId = 'apple' | 'carrot' | 'sugar_cube' | 'peppermint' | 'oat_cake' | 'molasses_lick';
