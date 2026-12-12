/**
 * Trains (ai.md d.6): each car type gets a car-local nav layer built once from its kit colliders (aisle, platforms,
 * roof walkway). A consist places those layers end to end in a train-local frame (car i occupies tile (0, i));
 * paths across cars are planned in that frame (x across the train, centreline at 0; z along it, car i between
 * z = i × pitch and (i + 1) × pitch) and never need rebuilding while the train moves: world positions are
 * the train transform applied to local points. Couplers are bridged by a gangway plate; boarding links are
 * dynamic (from the ground below 3 m/s; from a horse alongside within 1.5 m when the speed difference is below 2 m/s).
 */
import { DEFAULT_NAV_CONFIG, DEFAULT_PROFILES, type NavConfig, type NavProfile } from './config';
import { dcos, dsin } from './detmath';
import type { NavAnchor, NavBox, NavGroundSample } from './ports';
import { CellSearch } from './search';
import { smoothPath } from './smooth';
import { buildNavTile } from './tileBuild';
import type { NavLink, NavTileData, P3 } from './types';
import { NavWorld } from './world';
import { nearestNavigable } from './queries';

export interface TrainCarSpec {
  /** Car type id (layers are built once per type). */
  type: string;
  /** Colliders in car-local space: origin on the rail at the car centre, front toward -Z (kit convention). */
  colliders: NavBox[];
  anchors?: NavAnchor[];
  length_m: number;
  /** Height of the end platforms / floor (m above rail) for the gangway plate between cars. */
  floorY_m: number;
  /** Boarding points in car-local space (steps, doors); default: the four platform corners. */
  boardPoints?: P3[];
}

export interface TrainNav {
  world: NavWorld;
  /** Tile length along the train (m) = the longest car plus a coupler gap. */
  pitch_m: number;
  cars: { type: string; index: number; z0: number; length_m: number; floorY_m: number; boardPoints: P3[] }[];
  /** Coupler annotations between consecutive cars (cost 0.4 s, d.6). */
  couplers: NavLink[];
  profiles: readonly NavProfile[];
}

export interface TrainTransform {
  /** World position of the train-local origin and yaw (local -Z is the train's front at yaw 0). */
  x: number;
  y: number;
  z: number;
  yaw: number;
}

const voidSampler = (_x: number, _z: number, out: NavGroundSample) => {
  out.height_m = -50;
  out.waterDepth_m = 100; // nothing to stand on beside the train
  out.surface = 0;
};

/** Build one car type's layer at tile (0, 0) of a frame whose tiles are `pitch` metres. */
export function buildCarLayer(spec: TrainCarSpec, pitch: number, cfg: NavConfig = DEFAULT_NAV_CONFIG, profiles: readonly NavProfile[] = DEFAULT_PROFILES): NavTileData {
  const half = pitch / 2;
  // shift the car to the tile centre; add gangway plates from the car ends to the tile borders
  const boxes: NavBox[] = spec.colliders.map((b) => ({ ...b, cx: b.cx + half, cz: b.cz + half }));
  const endGap = (pitch - spec.length_m) / 2;
  if (endGap > 0)
    for (const sgn of [-1, 1]) {
      const zc = half + sgn * (spec.length_m / 2 + endGap / 2);
      boxes.push({ cx: half, cy: spec.floorY_m - 0.05, cz: zc, sx: 1.0, sy: 0.1, sz: endGap + 0.02, yaw: 0, tag: 'floor', id: `${spec.type}:gangway${sgn}` });
    }
  const anchors = (spec.anchors ?? []).map((a) => ({ ...a, x: a.x + half, z: a.z + half }));
  // nav frame: centreline at x = pitch / 2, car centre at z = pitch / 2
  return buildNavTile(
    {
      tx: 0,
      tz: 0,
      contents: { boxes, anchors, crossings: [], inSettlement: true },
      config: { ...cfg, tile_m: pitch },
      profiles,
      cell_m: 0.25,
      originX: 0,
      originZ: 0,
      size_m: pitch,
    },
    voidSampler,
  );
}

/** Place a car-type layer at position `index` in the consist (shares the typed arrays). */
function placeLayer(layer: NavTileData, index: number, pitch: number): NavTileData {
  const dz = index * pitch;
  return {
    ...layer,
    tz: index,
    originZ: layer.originZ + dz,
    links: layer.links.map((l) => ({ ...l, a: { ...l.a, z: l.a.z + dz }, b: { ...l.b, z: l.b.z + dz } })),
  };
}

/** Build the nav for a consist (cars front to back). Car layers are built once per car type. */
export function buildTrainNav(cars: TrainCarSpec[], opts: { config?: NavConfig; profiles?: readonly NavProfile[]; layerCache?: Map<string, NavTileData> } = {}): TrainNav {
  const cfg0 = opts.config ?? DEFAULT_NAV_CONFIG;
  const profiles = opts.profiles ?? DEFAULT_PROFILES;
  const pitch = Math.ceil(Math.max(...cars.map((c) => c.length_m)) + 1.2);
  const cfg: NavConfig = { ...cfg0, tile_m: pitch };
  const world = new NavWorld(cfg, profiles);
  const cache = opts.layerCache ?? new Map<string, NavTileData>();
  const out: TrainNav = { world, pitch_m: pitch, cars: [], couplers: [], profiles };
  cars.forEach((spec, i) => {
    const key = `${spec.type}|${pitch}`;
    let layer = cache.get(key);
    if (!layer) {
      layer = buildCarLayer(spec, pitch, cfg, profiles);
      cache.set(key, layer);
    }
    world.add(placeLayer(layer, i, pitch));
    const z0 = i * pitch + (pitch - spec.length_m) / 2;
    const bp = spec.boardPoints ?? [
      { x: -1.2, y: spec.floorY_m, z: -spec.length_m / 2 + 0.4 },
      { x: 1.2, y: spec.floorY_m, z: -spec.length_m / 2 + 0.4 },
      { x: -1.2, y: spec.floorY_m, z: spec.length_m / 2 - 0.4 },
      { x: 1.2, y: spec.floorY_m, z: spec.length_m / 2 - 0.4 },
    ];
    out.cars.push({
      type: spec.type,
      index: i,
      z0,
      length_m: spec.length_m,
      floorY_m: spec.floorY_m,
      boardPoints: bp.map((p) => ({ x: p.x, y: p.y, z: p.z + i * pitch + pitch / 2 })),
    });
    if (i > 0) {
      const zc = i * pitch;
      out.couplers.push({
        id: i - 1,
        kind: 'coupler',
        a: { x: 0, y: spec.floorY_m, z: zc - 0.5 },
        b: { x: 0, y: spec.floorY_m, z: zc + 0.5 },
        spanA: -1,
        spanB: -1,
        cost_s: cfg.coupler_s,
        profileMask: 1,
        oneWay: false,
        explicit: false,
        exec: { kind: 'coupler', carA: i - 1, carB: i },
      });
    }
  });
  return out;
}

/** Plan a path in the train-local frame (synchronous: a train is small). */
export function trainPath(train: TrainNav, from: P3, to: P3, profile = 'foot', cap = 20000): { points: P3[]; reached: boolean; links: (string | null)[] } {
  const p = train.profiles.findIndex((q) => q.id === profile);
  const o = train.pitch_m / 2; // the nav frame has the centreline at x = pitch / 2
  const a = nearestNavigable(train.world, { ...from, x: from.x + o }, p, 1.5);
  const b = nearestNavigable(train.world, { ...to, x: to.x + o }, p, 1.5);
  if (!a || !b) return { points: [], reached: false, links: [] };
  const s = new CellSearch(train.world, a.node, b.node, b, { p, allowSwim: false, cap });
  while (s.state === 'running') s.step(100000);
  const res = s.result();
  const sm = smoothPath(train.world, res.nodes, res.links, p, false);
  return {
    points: sm.map((q) => {
      const w = train.world.pos(q.node);
      return { x: w.x - o, y: w.y, z: w.z };
    }),
    reached: res.reachedGoal,
    links: sm.map((q) => q.link?.kind ?? null),
  };
}

/** Train-local point to world. */
export function trainToWorld(t: TrainTransform, local: P3): P3 {
  const c = dcos(t.yaw);
  const s = dsin(t.yaw);
  // same rotation sense as the kit: world = (lx cos + lz sin, -lx sin + lz cos)
  return { x: t.x + local.x * c + local.z * s, y: t.y + local.y, z: t.z - local.x * s + local.z * c };
}

/** World point to train-local. */
export function worldToTrain(t: TrainTransform, w: P3): P3 {
  const c = dcos(t.yaw);
  const s = dsin(t.yaw);
  const dx = w.x - t.x;
  const dz = w.z - t.z;
  return { x: dx * c - dz * s, y: w.y - t.y, z: dx * s + dz * c };
}

export interface BoardingOption {
  car: number;
  local: P3;
  world: P3;
  kind: 'board';
  fromHorse: boolean;
  /** Seconds the link takes (stepping up). */
  cost_s: number;
}

/**
 * Dynamic boarding links (d.6). From the ground: train below 3 m/s and the agent within 3 m of a boarding point.
 * From a horse alongside: within 1.5 m laterally and a speed difference below 2 m/s.
 */
export function trainBoardingLinks(
  train: TrainNav,
  t: TrainTransform,
  trainSpeed_mps: number,
  agent: { x: number; z: number; vx: number; vz: number; mounted: boolean },
  cfg: NavConfig = DEFAULT_NAV_CONFIG,
): BoardingOption[] {
  const out: BoardingOption[] = [];
  // train velocity: forward is local -Z
  const fx = -dsin(t.yaw);
  const fz = -dcos(t.yaw);
  const tvx = fx * trainSpeed_mps;
  const tvz = fz * trainSpeed_mps;
  const dv = Math.sqrt((agent.vx - tvx) ** 2 + (agent.vz - tvz) ** 2);
  for (const car of train.cars) {
    for (const bp of car.boardPoints) {
      const w = trainToWorld(t, bp);
      const d = Math.sqrt((w.x - agent.x) ** 2 + (w.z - agent.z) ** 2);
      if (!agent.mounted) {
        if (trainSpeed_mps < cfg.boardGroundMaxSpeed_mps && d <= 3) out.push({ car: car.index, local: bp, world: w, kind: 'board', fromHorse: false, cost_s: 0.8 });
      } else if (d <= cfg.boardHorseMaxGap_m + 0.6 && dv < cfg.boardHorseMaxDv_mps) {
        out.push({ car: car.index, local: bp, world: w, kind: 'board', fromHorse: true, cost_s: 0.6 });
      }
    }
  }
  out.sort((a, b) => Math.hypot(a.world.x - agent.x, a.world.z - agent.z) - Math.hypot(b.world.x - agent.x, b.world.z - agent.z) || a.car - b.car);
  return out;
}
