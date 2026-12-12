/**
 * Course harness for tests and tuning (design/horses.md §l.1b): a course is terrain plus a scripted input
 * timeline; runCourse simulates it at 60 Hz and reports the playtest metrics. Pure and deterministic, so any run
 * replays exactly from the same course and seed.
 */
import { DEG, SIM_DT, type Vec3 } from '../core';
import type { GroundSample, HazardId, HorseStats, Obstacle, SurfaceId, TerrainProbe, RoadProbe } from './ports';
import type { HorseState } from './state';
import type { HorseContext, HorseCue, HorseInput, PlayerView, Stimulus } from './types';
import { emptyInput } from './types';
import type { TackEffects } from './tack';
import { neutralTack } from './tack';
import { derive } from './derive';
import { createHorse, stepHorseInPlace } from './step';
import { GAIT_RANK, HORSE_TUNABLES, type HorseTunables } from './tunables';

// ---------------------------------------------------------------------------------------------------
// Feature terrain: rectangles of surface, height, water and hazards over a base plane, plus obstacles.

export interface Rect {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

export interface TerrainRegion {
  rect: Rect;
  surface?: SurfaceId;
  /** Absolute height in the region, or a function of position. */
  height?: number | ((x: number, z: number) => number);
  waterDepth?: number;
  current?: { x: number; z: number };
  hazard?: HazardId;
  wetness?: number;
  thorns?: boolean;
  snowDepth?: number;
}

export interface FeatureTerrainSpec {
  baseSurface: SurfaceId;
  baseHeight?: number;
  /** Later regions win where they overlap. */
  regions: TerrainRegion[];
  obstacles: Obstacle[];
}

const inRect = (r: Rect, x: number, z: number): boolean => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1;

export function makeTerrain(spec: FeatureTerrainSpec): TerrainProbe {
  const cell = 8;
  const grid = new Map<string, Obstacle[]>();
  const key = (i: number, j: number) => `${i},${j}`;
  for (const o of spec.obstacles) {
    const s = o.shape;
    const r = s.type === 'circle' ? s.r : Math.hypot(s.hx, s.hz);
    for (let i = Math.floor((s.x - r) / cell); i <= Math.floor((s.x + r) / cell); i++)
      for (let j = Math.floor((s.z - r) / cell); j <= Math.floor((s.z + r) / cell); j++) {
        const k = key(i, j);
        const list = grid.get(k) ?? [];
        list.push(o);
        grid.set(k, list);
      }
  }
  const heightAt = (x: number, z: number): number => {
    let h = spec.baseHeight ?? 0;
    for (const r of spec.regions) if (r.height !== undefined && inRect(r.rect, x, z)) h = typeof r.height === 'number' ? r.height : r.height(x, z);
    return h;
  };
  return {
    sample(x: number, z: number): GroundSample {
      let surface = spec.baseSurface;
      let waterDepth = 0;
      let current: { x: number; z: number } | undefined;
      let hazard: HazardId | null = null;
      let wetness = 0;
      let thorns = false;
      let snowDepth: number | undefined;
      for (const r of spec.regions) {
        if (!inRect(r.rect, x, z)) continue;
        if (r.surface) surface = r.surface;
        if (r.waterDepth !== undefined) waterDepth = r.waterDepth;
        if (r.current) current = r.current;
        if (r.hazard) hazard = r.hazard;
        if (r.wetness !== undefined) wetness = r.wetness;
        if (r.thorns) thorns = true;
        if (r.snowDepth !== undefined) snowDepth = r.snowDepth;
      }
      const h = heightAt(x, z);
      const e = 0.25;
      const dx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e);
      const dz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
      // a vertical step is not a slope: clamp the normal tilt to the climbable range
      const gx = Math.max(-3, Math.min(3, dx));
      const gz = Math.max(-3, Math.min(3, dz));
      const l = Math.hypot(gx, 1, gz);
      return { height: h, normal: { x: -gx / l, y: 1 / l, z: -gz / l }, surface, waterDepth, current, hazard, wetness, thorns, snowDepth };
    },
    obstacles(x: number, z: number, radius: number): readonly Obstacle[] {
      const seen = new Set<string>();
      const out: Obstacle[] = [];
      for (let i = Math.floor((x - radius) / cell); i <= Math.floor((x + radius) / cell); i++)
        for (let j = Math.floor((z - radius) / cell); j <= Math.floor((z + radius) / cell); j++)
          for (const o of grid.get(key(i, j)) ?? []) {
            if (seen.has(o.id)) continue;
            seen.add(o.id);
            out.push(o);
          }
      out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      return out;
    },
  };
}

/** A straight east-west road along z = zLine from x0 to x1 (for road follow tests). */
export function straightRoad(zLine: number, x0: number, x1: number): RoadProbe {
  return {
    nearest(x, z, heading, maxDistance) {
      if (x < x0 || x > x1 || Math.abs(z - zLine) > maxDistance) return null;
      const east = Math.sin(heading) >= 0;
      return { point: { x, z: zLine }, tangentYaw: east ? Math.PI / 2 : -Math.PI / 2, curvature: 0 };
    },
  };
}

// ---------------------------------------------------------------------------------------------------
// Courses

export interface CourseView {
  t: number;
  h: HorseState;
}

export interface TimelineSegment {
  /** Start time (s); the segment runs until the next one starts. */
  t: number;
  input: Partial<HorseInput> | ((v: CourseView) => Partial<HorseInput>);
  /** Label for measurements (e.g. 'turn90'). */
  mark?: string;
  /** Edge inputs (taps) are sent only on the first frame of the segment. */
  label?: string;
}

export interface CourseSpec {
  id: string;
  title: string;
  terrain: TerrainProbe;
  roads?: RoadProbe;
  stats: HorseStats;
  tack?: TackEffects;
  start: { pos: Vec3; heading: number; mounted?: boolean; bondXp?: number; speed?: number };
  duration: number;
  timeline: TimelineSegment[];
  inTown?: boolean;
  /** Stimuli injected at given times. */
  stimuli?: { t: number; s: Stimulus }[];
  player?: (v: CourseView) => PlayerView | undefined;
  /** Hook to run commands (mount, dismount ...) between steps; returns a replacement state. */
  hook?: (v: CourseView, ctx: HorseContext) => HorseState | void;
  tunables?: HorseTunables;
  seed?: number;
}

export interface CollisionRecord {
  t: number;
  kind: string;
  vN: number;
  speed: number;
  obstacleId: string;
  overridden: boolean;
  /** At canter or faster (the metric's "unintended" filter applies the override flag too). */
  fast: boolean;
}

export interface CourseResult {
  id: string;
  title: string;
  timeS: number;
  distanceM: number;
  collisions: CollisionRecord[];
  unintendedFastCollisionsPerKm: number;
  riderFalls: { t: number; reason: string; playerCaused: boolean }[];
  riderFallsNotPlayerCaused: number;
  treeClipFalls: number;
  jumps: number;
  refusals: { t: number; reason: string }[];
  skids: number;
  tramples: number;
  gaitChanges: number;
  maxSpeed: number;
  inputPresses: number;
  /** Heading log sampled every frame for turn measurements. */
  headings: { t: number; heading: number; speed: number; gait: string }[];
  finalState: HorseState;
  cues: HorseCue[];
}

const EDGE_KEYS: (keyof HorseInput)[] = ['gaitUp', 'gaitDown', 'jump', 'holdOn', 'cruiseToggle'];
const HOLD_KEYS: (keyof HorseInput)[] = ['moveHeld', 'push', 'brake', 'calm'];

export function runCourse(c: CourseSpec): CourseResult {
  const tun = c.tunables ?? HORSE_TUNABLES;
  const tack = c.tack ?? neutralTack();
  const d0 = derive(c.stats, tack, { hunger: 100, cleanliness: 100, hooves: 100, energy: 1 }, 0, tun);
  let h = createHorse({ id: c.id, pos: c.start.pos, heading: c.start.heading, bondXp: c.start.bondXp ?? 0, seed: c.seed ?? 7, derived: d0 });
  h.pos.y = c.terrain.sample(h.pos.x, h.pos.z).height;
  if (c.start.mounted !== false) {
    h.rider.phase = 'mounted';
    h.brain.mode = 'ridden';
  }
  if (c.start.speed) h.speed = c.start.speed;
  const res: CourseResult = {
    id: c.id,
    title: c.title,
    timeS: 0,
    distanceM: 0,
    collisions: [],
    unintendedFastCollisionsPerKm: 0,
    riderFalls: [],
    riderFallsNotPlayerCaused: 0,
    treeClipFalls: 0,
    jumps: 0,
    refusals: [],
    skids: 0,
    tramples: 0,
    gaitChanges: 0,
    maxSpeed: 0,
    inputPresses: 0,
    headings: [],
    finalState: h,
    cues: [],
  };
  const steps = Math.round(c.duration / SIM_DT);
  let seg = -1;
  let prevInput: HorseInput = emptyInput();
  for (let i = 0; i < steps; i++) {
    const t = i * SIM_DT;
    let newSeg = false;
    while (seg + 1 < c.timeline.length && c.timeline[seg + 1]!.t <= t + 1e-9) {
      seg++;
      newSeg = true;
    }
    const view: CourseView = { t, h };
    const s = seg >= 0 ? c.timeline[seg]! : null;
    const partial = s ? (typeof s.input === 'function' ? s.input(view) : s.input) : {};
    const input: HorseInput = { ...emptyInput(), ...partial };
    if (!newSeg && typeof s?.input !== 'function') for (const k of EDGE_KEYS) (input as unknown as Record<string, unknown>)[k] = false;
    for (const k of EDGE_KEYS) if (input[k]) res.inputPresses++;
    for (const k of HOLD_KEYS) if (input[k] && !prevInput[k]) res.inputPresses++;
    if (input.gait && input.gait !== prevInput.gait) res.inputPresses++;
    prevInput = input;
    const ctx: HorseContext = {
      stats: c.stats,
      tack,
      terrain: c.terrain,
      roads: c.roads,
      tunables: tun,
      gameTime: 8 * 3600 + t * 30,
      inTown: c.inTown,
      player: c.player?.(view),
      stimuli: (c.stimuli ?? []).filter((x) => Math.abs(x.t - t) < SIM_DT / 2).map((x) => x.s),
    };
    if (c.hook) {
      const repl = c.hook(view, ctx);
      if (repl) h = repl;
    }
    const x0 = h.pos.x;
    const z0 = h.pos.z;
    const out = stepHorseInPlace(h, input, SIM_DT, ctx);
    res.distanceM += Math.hypot(h.pos.x - x0, h.pos.z - z0);
    res.maxSpeed = Math.max(res.maxSpeed, Math.abs(h.speed));
    res.headings.push({ t: t + SIM_DT, heading: h.heading, speed: h.speed, gait: out.gait });
    const fast = GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter || Math.abs(h.speed) >= (d0.trot + d0.canter) / 2;
    for (const cue of out.cues) {
      res.cues.push(cue);
      switch (cue.type) {
        case 'collision':
          // one contact episode per obstacle (re-touching the same trunk within 3 s is the same collision)
          if (cue.kind !== 'soft' && !res.collisions.some((x) => x.obstacleId === cue.obstacleId && t - x.t < 3)) res.collisions.push({ t, kind: cue.kind, vN: cue.vN, speed: cue.speed, obstacleId: cue.obstacleId, overridden: cue.overridden, fast: cue.speed >= (d0.trot + d0.canter) / 2 || fast });
          break;
        case 'rider_thrown': {
          const playerCaused = cue.reason === 'forced_drop' || cue.reason === 'lassoed' || (cue.reason === 'crash' && res.collisions.some((x) => x.t === t && x.overridden));
          res.riderFalls.push({ t, reason: cue.reason, playerCaused });
          if (cue.reason === 'crash' && res.collisions.some((x) => x.t === t && x.obstacleId.startsWith('tree'))) res.treeClipFalls++;
          break;
        }
        case 'jump':
          res.jumps++;
          break;
        case 'refuse':
          res.refusals.push({ t, reason: cue.reason });
          break;
        case 'skid':
          res.skids++;
          break;
        case 'trample':
          res.tramples++;
          break;
        case 'gait_changed':
          res.gaitChanges++;
          break;
        default:
          break;
      }
    }
  }
  res.timeS = steps * SIM_DT;
  const km = Math.max(res.distanceM / 1000, 1e-6);
  res.unintendedFastCollisionsPerKm = res.collisions.filter((x) => x.fast && !x.overridden).length / km;
  res.riderFallsNotPlayerCaused = res.riderFalls.filter((f) => !f.playerCaused).length;
  res.finalState = h;
  return res;
}

/** Time from `t0` until the heading has turned by `deltaDeg` (within `tolDeg`), or null. */
export function timeToTurn(r: CourseResult, t0: number, deltaDeg: number, tolDeg = 2): number | null {
  const start = r.headings.find((x) => x.t >= t0);
  if (!start) return null;
  let acc = 0;
  let prev = start.heading;
  for (const x of r.headings) {
    if (x.t < t0) continue;
    let dh = x.heading - prev;
    if (dh > Math.PI) dh -= 2 * Math.PI;
    if (dh < -Math.PI) dh += 2 * Math.PI;
    acc += dh;
    prev = x.heading;
    if (Math.abs(acc) >= (deltaDeg - tolDeg) * DEG) return x.t - t0;
  }
  return null;
}
