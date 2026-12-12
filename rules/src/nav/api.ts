/**
 * The public request and result shapes of the navigator. The AI's own `Navigator` port can map onto these
 * one-to-one. Everything is plain data.
 */
import type { NavLinkKind } from './config';
import type { P3 } from './types';

export type ProfileId = 'foot' | 'rider' | 'wagon' | (string & {});

/** Request priorities (d.4): lower runs first. */
export const PathPriority = { CoverUnderFire: 0, FlankRush: 1, SearchRegroup: 2, Civilian: 3, Travel: 4 } as const;

export interface PathRequestInput {
  start: P3;
  goal: P3;
  profile: ProfileId;
  /** 0 cover under fire, 1 flank/rush, 2 search/regroup, 3 civilians, 4 travel. Default 4. */
  priority?: number;
  /** The requesting NPC's slot (ties within a priority go to the lower slot). Default 0. */
  slot?: number;
  /** Allow swim-depth water (flee paths only). */
  allowSwim?: boolean;
  /** Use the road graph for long trips (default true when the profile's roadTripMin_m is exceeded). */
  useRoads?: boolean;
  /** Squad sharing (d.4): start from this path's corridor when the goals are close. */
  shareWith?: number;
  /** Walk to a horse at `at`, mount it, then ride to the goal (link kind 'mount'). */
  mount?: { at: P3 };
  /** Ride, then dismount where the rider path ends and walk the rest (link kind 'dismount'). */
  dismount?: boolean;
  /** Per-request expansion cap (default config.requestCap = 4000). */
  cap?: number;
}

export type PathState =
  | 'queued' // waiting for budget
  | 'searching' // started, sliced across ticks
  | 'ready' // complete path to the goal
  | 'partial' // best effort: goal unreachable, cap hit or tiles not loaded; see `reason`
  | 'failed' // no walkable start
  | 'released';

export type PathReason = 'none' | 'unreachable' | 'cap' | 'unloaded' | 'no_start' | 'no_goal' | 'stale_replan';

export interface PathStatus {
  id: number;
  state: PathState;
  reason: PathReason;
  /** True while a tile under the corridor changed since the path was planned (a replan is queued). */
  stale: boolean;
  /** Path cost in metres-equivalent (cost 10 per metre on flat ground) of the planned part. */
  cost: number;
  /** Length of the planned part, metres. */
  length_m: number;
  /** Expansions spent so far (all legs). */
  expansions: number;
  /** Corridor revision: increments whenever the corridor changes (refinement, replan). */
  revision: number;
  /** True if the corridor still continues beyond the refined part (coarse road or entrance waypoints). */
  coarseRemaining: boolean;
}

/** One corridor point. Consecutive points are joined by a straight walkable segment unless `link` says otherwise. */
export interface CorridorPoint {
  x: number;
  y: number;
  z: number;
  /** Leaving this point needs an off-mesh link of this kind (ladder, vault, mount, ...). */
  link?: NavLinkKind;
  /** Tile coords and link index of that link, for `Navigator.link()`. */
  linkRef?: { tx: number; tz: number; id: number };
  /** Coarse waypoint (road graph or tile entrance) not yet refined to cells. */
  coarse?: boolean;
}

/** What `nextTarget` returns: where to steer now. */
export interface SteerTarget {
  /** Look-ahead point on the corridor. */
  x: number;
  y: number;
  z: number;
  /** Distance left along the corridor (m), refined part plus coarse part. */
  remaining_m: number;
  /** Within the arrival radius of the final goal. */
  arrived: boolean;
  /** The agent stands at the start of a link it must now execute. */
  link?: { kind: NavLinkKind; to: P3; ref?: { tx: number; tz: number; id: number } };
  /** Speed cap at this point (m/s) for riders and wagons before a bend (v = sqrt(a_lat × r)); Infinity on foot. */
  speedCap_mps: number;
}

export interface DistanceEstimate {
  distance_m: number;
  /** 'line' (straight walkable), 'tile' (within one tile), 'abstract' (entrance graph), 'road' (road graph), 'straight' (nothing loaded) */
  method: 'line' | 'tile' | 'abstract' | 'road' | 'straight' | 'none';
  reachable: boolean | 'unknown';
}

export interface EscapeRoute {
  /** Unit direction (xz). */
  dirX: number;
  dirZ: number;
  /** Where the lane ends (free walk up to 40 m). */
  end: P3;
  free_m: number;
  /** Lane value (ai.md j.4.2): free/40 + 1.0 horse + 0.5 road or door + 0.3 cover - 1.0 blocked within 8 m. */
  value: number;
  /** Path cost along the lane (metres-equivalent). */
  cost: number;
  hasRoadOrDoor: boolean;
  hasCover: boolean;
  horseOnLane: boolean;
}

export interface FleeResult {
  dirX: number;
  dirZ: number;
  target: P3;
  free_m: number;
}
