/**
 * Navigation tunables and agent profiles. Every number here comes from design/ai.md (section d and the
 * p.1 master tunables) unless the comment says "nav choice": those are values the doc does not give.
 * There is no navigation JSON under data/ yet, so callers may pass their own copy of NavConfig; the
 * defaults below are the doc's values.
 */

/** Surface classes the height sampler reports (port `NavGroundSample.surface`). */
export const NavSurface = { Ground: 0, Road: 1, Scrub: 2, Mud: 3, Rock: 4, Sand: 5, Snow: 6, Rail: 7 } as const;
export type NavSurfaceCode = (typeof NavSurface)[keyof typeof NavSurface];
export const NAV_SURFACE_COUNT = 8;

/** Per-span flags (Uint16). */
export const NavFlag = {
  Walkable: 1 << 0, // foot-walkable: free of solids between step height and head height, slope ok
  Road: 1 << 1,
  Interior: 1 << 2, // under a floor or roof collider (building footprint)
  Wade: 1 << 3, // water 0.6 to 1.2 m
  Swim: 1 << 4, // water deeper than 1.2 m (flee only)
  VaultEdge: 1 << 5, // next to a vaultable cover_low collider
  CoverAdjacent: 1 << 6, // next to cover_low / cover_high / wall
  Door: 1 << 7, // inside a door opening
  Stairs: 1 << 8,
  Floor: 1 << 9, // standing on a floor collider (porch, storey, platform, bridge deck)
  Roof: 1 << 10, // standing on a roof collider
  Bridge: 1 << 11, // a collider surface above water
  Steep: 1 << 12, // terrain slope above the foot limit
  DoorLocked: 1 << 13, // door is locked or barred: impassable until it opens
  Box: 1 << 14, // the surface is a collider top (not terrain)
} as const;

export interface NavProfile {
  /** Stable id: 'foot' | 'rider' | 'wagon' or a custom one. */
  id: string;
  radius_m: number;
  /** Free height the profile needs above the surface. */
  height_m: number;
  maxSlope_deg: number;
  /** Largest step up or down between neighbouring cells. */
  step_m: number;
  /** Deepest water the profile crosses on a normal path (wade). */
  maxWade_m: number;
  /** May cross swim-depth water on flee paths only. */
  canSwim: boolean;
  /** Typical travel speed, used to turn link times (s) into path cost (m). */
  speed_mps: number;
  /** Lateral acceleration limit for the minimum turn radius r = v² / a (0: turns on the spot). */
  latAccel_mps2: number;
  /** Bit per NavLinkKind the profile may use (see linkBit). */
  linkMask: number;
  /** Cost multiplier per NavSurface (index). */
  surfaceMult: number[];
  /** Extra cost multiplier on cells off roads (wagons hate the open prairie). */
  offRoadMult: number;
  /** Prefer the road graph for trips longer than this (m). */
  roadTripMin_m: number;
}

export type NavLinkKind =
  | 'door'
  | 'stairs'
  | 'ladder'
  | 'vault'
  | 'jump_down'
  | 'window'
  | 'ford'
  | 'bridge'
  | 'coupler'
  | 'board'
  | 'alight'
  | 'mount'
  | 'dismount';

export const NAV_LINK_KINDS: readonly NavLinkKind[] = [
  'door',
  'stairs',
  'ladder',
  'vault',
  'jump_down',
  'window',
  'ford',
  'bridge',
  'coupler',
  'board',
  'alight',
  'mount',
  'dismount',
];
export const linkBit = (k: NavLinkKind): number => 1 << NAV_LINK_KINDS.indexOf(k);
const bits = (...ks: NavLinkKind[]): number => ks.reduce((m, k) => m | linkBit(k), 0);

/** Base cost per surface: base 10, road 8, scrub 12, mud 15 (d.2). Others are nav choices. */
export const SURFACE_COST: readonly number[] = [10, 8, 12, 15, 11, 11, 13, 9];

export const PROFILE_FOOT: NavProfile = {
  id: 'foot',
  radius_m: 0.35, // AGENT_RADIUS_M
  height_m: 1.7, // d.3 blocking rule: bottom below h + 1.7 m
  maxSlope_deg: 35, // NAV_MAX_SLOPE_DEG
  step_m: 0.45, // NAV_STEP_M
  maxWade_m: 1.2, // wade 0.6 to 1.2 m, swim above (d.3)
  canSwim: true, // swim cost 100, flee only (d.2)
  speed_mps: 3.5, // jog (BRIEF 10)
  latAccel_mps2: 0,
  linkMask: bits('door', 'stairs', 'ladder', 'vault', 'jump_down', 'window', 'ford', 'bridge', 'coupler', 'board', 'alight', 'mount'),
  surfaceMult: [1, 1, 1, 1, 1, 1, 1, 1],
  offRoadMult: 1,
  roadTripMin_m: 150, // d.1 "travel over 150 m"
};

export const PROFILE_RIDER: NavProfile = {
  id: 'rider',
  radius_m: 0.8, // HORSE_CLEAR_M
  height_m: 2.6, // nav choice: horse 1.6 m at the withers plus a seated rider
  maxSlope_deg: 30, // nav choice: systems 2.3 full speed to 30°
  step_m: 0.45, // d.7: horses ignore solids under 0.45 m
  maxWade_m: 1.2, // nav choice: horses cross fords at a trot (d.5)
  canSwim: false,
  speed_mps: 9, // canter (world.json travel_matrix.horse_canter_mps)
  latAccel_mps2: 6, // d.7: r = v² / 6 m/s²
  linkMask: bits('ford', 'bridge', 'board', 'dismount'),
  surfaceMult: [1, 0.85, 1.1, 1.3, 1.1, 1.1, 1.2, 1],
  offRoadMult: 1,
  roadTripMin_m: 150,
};

export const PROFILE_WAGON: NavProfile = {
  id: 'wagon',
  radius_m: 1.2, // nav choice: a freight wagon is about 2.2 m wide
  height_m: 3.0, // nav choice
  maxSlope_deg: 12, // nav choice: wagon roads in world.json stay under 7 % grade; 12° allows rough tracks
  step_m: 0.25, // nav choice
  maxWade_m: 0.9, // nav choice: every ford in world.json road_crossings is 1.1 m or shallower; wagons take those at 0.9
  canSwim: false,
  speed_mps: 3.5, // nav choice: team at a trot
  latAccel_mps2: 2.5, // nav choice
  linkMask: bits('ford', 'bridge'),
  surfaceMult: [1, 0.6, 1.6, 2.5, 1.5, 1.5, 2, 1.4],
  offRoadMult: 1.5,
  roadTripMin_m: 100,
};

export const DEFAULT_PROFILES: readonly NavProfile[] = [PROFILE_FOOT, PROFILE_RIDER, PROFILE_WAGON];

export interface NavConfig {
  tile_m: number; // NAV_TILE_M
  cellBuilt_m: number; // NAV_CELL_BUILT_M
  cellWild_m: number; // NAV_CELL_WILD_M
  /** Macro cell for the abstract graph and flow fields (nav choice: 2 m, 32 per tile side). */
  macro_m: number;
  maxSpansPerCell: number;
  /** Water depth thresholds (d.3). */
  wadeMin_m: number;
  swimMin_m: number;
  /** Costs (d.2). */
  costWade: number;
  costSwim: number;
  slopePenaltyFrom_deg: number; // 15
  slopePenaltyPer20_deg: number; // 20
  stairsMult: number; // ×1.6 (d.5)
  /** Extra cost (in cost points, 10 = 1 m) on cells right next to an obstacle so paths do not hug walls (nav choice). */
  wallHugPenalty: number;
  /** Link times, seconds (d.5, d.6). */
  doorClosed_s: number;
  ladderClimb_mps: number;
  vault_s: number;
  vaultMaxHeight_m: number;
  vaultMaxDepth_m: number;
  jumpDown_s: number;
  jumpDownMax_m: number;
  window_s: number;
  coupler_s: number;
  mount_s: number; // nav choice
  dismount_s: number; // nav choice
  /** Boarding a moving train (d.6). */
  boardGroundMaxSpeed_mps: number;
  boardHorseMaxGap_m: number;
  boardHorseMaxDv_mps: number;
  /** Path service (d.4, p.1). */
  budgetExpansions: number;
  requestCap: number;
  cacheTicks: number;
  /** Cell-level refinement horizon: the next two tiles (d.1). */
  refineTiles: number;
  /** Flow fields (d.8, p.1). */
  flowRadius_m: number;
  flowMax: number;
  flowMergeRadius_m: number;
  /** Steering (d.7, d.9). */
  lookAheadFoot_m: number;
  lookAheadRiderBase_m: number;
  lookAheadRiderPerSpeed_s: number;
  avoidNeighbours: number;
  avoidRadius_m: number;
  stuckProgress_m: number;
  stuckWindow_s: number;
  stuckSnap_s: number;
  /** Tile lifecycle. */
  commitTicks: number; // NAV_TILE_COMMIT_TICKS
  memoryBudget_bytes: number; // nav choice (doc estimate: 5 MB for 50 tiles)
  /** Road graph (d.1). */
  roadNodeSpacing_m: number;
}

export const DEFAULT_NAV_CONFIG: NavConfig = {
  tile_m: 64,
  cellBuilt_m: 0.5,
  cellWild_m: 1.0,
  macro_m: 2,
  maxSpansPerCell: 4,
  wadeMin_m: 0.6,
  swimMin_m: 1.2,
  costWade: 30,
  costSwim: 100,
  slopePenaltyFrom_deg: 15,
  slopePenaltyPer20_deg: 20,
  stairsMult: 1.6,
  wallHugPenalty: 3,
  doorClosed_s: 0.6,
  ladderClimb_mps: 1.2,
  vault_s: 0.5,
  vaultMaxHeight_m: 1.2,
  vaultMaxDepth_m: 0.8,
  jumpDown_s: 0.4,
  jumpDownMax_m: 3.5,
  window_s: 0.8,
  coupler_s: 0.4,
  mount_s: 1.5,
  dismount_s: 1.0,
  boardGroundMaxSpeed_mps: 3,
  boardHorseMaxGap_m: 1.5,
  boardHorseMaxDv_mps: 2,
  budgetExpansions: 1500,
  requestCap: 4000,
  cacheTicks: 120,
  refineTiles: 2,
  flowRadius_m: 120,
  flowMax: 3,
  flowMergeRadius_m: 30,
  lookAheadFoot_m: 1.2,
  lookAheadRiderBase_m: 3,
  lookAheadRiderPerSpeed_s: 0.6,
  avoidNeighbours: 6,
  avoidRadius_m: 4,
  stuckProgress_m: 0.3,
  stuckWindow_s: 2,
  stuckSnap_s: 8,
  commitTicks: 30,
  memoryBudget_bytes: 12 * 1024 * 1024,
  roadNodeSpacing_m: 100,
};
