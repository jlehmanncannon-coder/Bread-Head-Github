/** Plain-data types shared by the nav modules. Nothing here holds hidden state. */
import type { NavLinkKind } from './config';

export interface P3 {
  x: number;
  y: number;
  z: number;
}

/** Off-mesh link (or an annotation link for doors, stairs, fords and bridges, which are walked over cells). */
export interface NavLink {
  /** Index within its tile. */
  id: number;
  kind: NavLinkKind;
  /** World positions of the two ends: `a` is where the agent starts (for one-way links). */
  a: P3;
  b: P3;
  /** Span indices of the two ends in this tile (-1 when the end is not on a span). */
  spanA: number;
  spanB: number;
  /** Time to execute, seconds (doors: when closed). */
  cost_s: number;
  /** Bit per profile index (profile order of the build input) that may use it. */
  profileMask: number;
  oneWay: boolean;
  /** True: the planner walks it as an edge between spanA and spanB. False: an annotation over walkable cells. */
  explicit: boolean;
  /** What the AI needs to execute it. */
  exec: NavLinkExec;
}

export type NavLinkExec =
  | { kind: 'door'; doorId: string; state: 'open' | 'closed' | 'locked'; width_m: number; normalX: number; normalZ: number; spans: number[] }
  | { kind: 'stairs'; rise_m: number; run_m: number }
  | { kind: 'ladder'; climb_m: number; faceYaw: number; rate_mps: number }
  | { kind: 'vault'; height_m: number; depth_m: number }
  | { kind: 'jump_down'; drop_m: number }
  | { kind: 'window'; sill_m: number }
  | { kind: 'ford'; depth_m: number; width_m: number; name?: string }
  | { kind: 'bridge'; length_m: number; name?: string; chokepoint: true }
  | { kind: 'coupler'; carA: number; carB: number }
  | { kind: 'board' | 'alight'; car: number; speed_mps: number; fromHorse: boolean }
  | { kind: 'mount' | 'dismount'; horseX: number; horseZ: number };

/** A border span run usable by one profile (HPA*-style entrance). */
export interface NavEntrance {
  profile: number;
  /** 0 east (+x), 1 south (+z), 2 west (-x), 3 north (-z). */
  side: number;
  /** Representative span (middle of the run). */
  span: number;
  /** Run along the border, metres from the tile origin along x (north/south sides) or z (east/west sides). */
  from_m: number;
  to_m: number;
  /** Absolute height of the representative span. */
  y: number;
  region: number;
}

/**
 * One built navigation tile. All bulk data is in typed arrays so a worker can transfer it (see
 * `tileTransferables`). Spans: span `c` (c = j * n + i) is the lowest surface of cell (i, j); higher surfaces
 * of the same cell are chained through `next` (0 = none) and live at indices >= n * n.
 */
export interface NavTileData {
  format: 1;
  tx: number;
  tz: number;
  originX: number;
  originZ: number;
  cell_m: number;
  /** Cells per side (128 built, 64 wilderness). */
  n: number;
  /** Heights are centimetres above this. */
  baseY: number;
  built: boolean;
  /** Profile ids in build order; bit p of `pmask`, region block p, etc. */
  profiles: string[];
  spanCount: number;
  h: Int16Array;
  flags: Uint16Array;
  /** Cost per metre ×10 (base 10). */
  cost: Uint8Array;
  /** Water depth, decimetres. */
  water: Uint8Array;
  /** Clearance in half-cells (chamfer distance to the nearest obstacle). */
  clear: Uint8Array;
  /** 3 bits per direction (E, S, W, N): level of the connected span in the neighbour cell, 7 = none. */
  con: Uint16Array;
  /** Next higher span in the same cell, 0 = none. */
  next: Uint16Array;
  /** Bit p set: walkable for profile p (slope, headroom, water, clearance, step). */
  pmask: Uint8Array;
  /** Connected-component label per profile: region[p * spanCount + s] (0 = not walkable for p). */
  region: Uint16Array;
  regionCount: number[];
  /**
   * Profile 0 (on foot) labels with doors as barriers: every door opening is its own label, so locking a door
   * changes reachability without a rebuild (the navigator joins a door to its neighbours while it is not locked).
   */
  regionCut: Uint16Array;
  regionCutCount: number;
  /** Macro grid (macro_m cells, m × m per profile): [open|E|S bits, cost] pairs. */
  macroN: number;
  macro: Uint8Array;
  entrances: NavEntrance[];
  /** Per profile: k × k intra-tile cost (metres-equivalent) between that profile's entrances, Infinity = none. */
  entranceDist: Float32Array[];
  links: NavLink[];
  /** Deterministic hash of the build inputs and the result (for the "worker equals main thread" check). */
  hash: number;
  stats: { boxes: number; spans: number; samples: number; links: number };
}
