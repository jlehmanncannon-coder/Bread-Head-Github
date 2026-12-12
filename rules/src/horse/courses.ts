/**
 * The four feel-playtest courses of design/horses.md §l.1b, built for the course harness. Layouts run east (+X)
 * from x = 0 with the course centreline at z = 0. Obstacles and trees are placed from a seed.
 */
import { DEG, Rng, wrapAngle } from '../core';
import type { HorseStats, Obstacle } from './ports';
import type { HorseInput } from './types';
import { makeTerrain, type CourseSpec, type CourseView, type TerrainRegion, type FeatureTerrainSpec } from './course';
import { referenceStats } from './derive';
import { chooseMount, beginMount } from './mount';
import { neutralTack } from './tack';
import { derive } from './derive';

const EAST = Math.PI / 2;

/** Steer back toward a line z = zLine while heading east (a gentle ride bot; it is "the player"). */
export function holdLine(v: CourseView, zLine = 0, maxDeg = 15): number {
  const err = v.h.pos.z - zLine;
  return EAST + Math.max(-maxDeg, Math.min(maxDeg, err * 1.2)) * DEG;
}

const fence = (id: string, x: number, height: number, width = 8, z = 0): Obstacle => ({
  id,
  kind: 'solid',
  shape: { type: 'box', x, z, hx: 0.15, hz: width / 2, yaw: 0 },
  baseY: 0,
  topY: height,
});

// -------------------------------------------------------------------------------------------------
// Course A: the Hoof Gauntlet, as separate stations (logs, wall, drops, turn gates, ford)

export interface Station {
  course: CourseSpec;
  /** What the station checks and its target, for the snapshot. */
  check: string;
}

export function courseA(stats: HorseStats = referenceStats()): Station[] {
  const st: Station[] = [];
  // A1 logs 0.4, 0.9, 1.3 at gallop: step over, auto-jump, auto-jump (1.3 = reference max height)
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [fence('log_040', 60, 0.4), fence('log_090', 110, 0.9), fence('log_130', 160, 1.3)] });
    st.push({
      check: 'logs 0.4 (step over), 0.9 and 1.3 (auto-jump), no refusals, no collisions',
      course: { id: 'A1_logs', title: 'A1 logs 0.4 / 0.9 / 1.3 m at gallop', terrain, stats, start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 16, timeline: [{ t: 0, input: (v) => ({ moveHeld: true, gait: 'gallop', desiredHeading: holdLine(v) }) }] },
    });
  }
  // A2 1.6 m wall: refusal at the base
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [fence('wall_160', 70, 1.6, 12)] });
    st.push({
      check: 'refuses the 1.6 m wall: plants and stops at the base, no collision, no throw',
      course: { id: 'A2_wall', title: 'A2 1.6 m wall at gallop', terrain, stats, start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 12, timeline: [{ t: 0, input: { moveHeld: true, gait: 'gallop', desiredHeading: EAST } }] },
    });
  }
  // A3 3 m drop: refusal, then the player holds forward 1 s and forces it
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 80, z0: -50, x1: 400, z1: 50 }, height: -3 }], obstacles: [] });
    st.push({
      check: '3.0 m drop: sliding-stop refusal from gallop, then holding forward 1.0 s forces it (no damage at exactly 3 m)',
      course: { id: 'A3_drop3', title: 'A3 3 m drop (refuse, then forced)', terrain, stats, start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 14, timeline: [{ t: 0, input: { moveHeld: true, gait: 'gallop', desiredHeading: EAST } }] },
    });
  }
  // A4 7 m cliff: always refuses, even when forced
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 80, z0: -50, x1: 400, z1: 50 }, height: -7 }], obstacles: [] });
    st.push({
      check: '7 m cliff: refuses always; holding forward never forces it',
      course: { id: 'A4_cliff7', title: 'A4 7 m cliff (always refuses)', terrain, stats, start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 14, timeline: [{ t: 0, input: { moveHeld: true, gait: 'gallop', desiredHeading: EAST } }] },
    });
  }
  // A5 90° gate at canter (camera-relative): target ≤ 1.3 s
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [] });
    st.push({
      check: 'time to turn 90° at canter ≤ 1.3 s',
      course: {
        id: 'A5_turn90',
        title: 'A5 90° gate at canter',
        terrain,
        stats,
        start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST },
        duration: 8,
        timeline: [
          { t: 0, input: { moveHeld: true, gait: 'canter', desiredHeading: EAST } },
          { t: 5, input: { moveHeld: true, gait: 'canter', desiredHeading: 0 }, mark: 'turn90' },
        ],
      },
    });
  }
  // A6 180° gate at gallop: bond 0 (brake and turn: skid) and bond 3 (Whip-Around)
  for (const [bondXp, tag] of [
    [0, 'bond0'],
    [700, 'bond3'],
  ] as const) {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [] });
    st.push({
      check: `time to turn 180° at gallop ≤ 1.8 s (${tag === 'bond3' ? 'Whip-Around' : 'brake and turn, skid'})`,
      course: {
        id: `A6_turn180_${tag}`,
        title: `A6 180° gate at gallop, ${tag}`,
        terrain,
        stats,
        start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST, bondXp },
        duration: 12,
        timeline: [
          { t: 0, input: { moveHeld: true, gait: 'gallop', desiredHeading: EAST } },
          { t: 7, input: { moveHeld: true, gait: 'gallop', desiredHeading: -EAST + 0.01 }, mark: 'turn180' },
        ],
      },
    });
  }
  // A7 1.2 m ford (r = 0.75: transition, walk cap)
  {
    const terrain = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 60, z0: -30, x1: 80, z1: 30 }, height: -1.2, waterDepth: 1.2, surface: 'shallow_water' }], obstacles: [] });
    st.push({
      check: '1.2 m ford: slows to the water caps, crosses without swimming or a throw',
      course: { id: 'A7_ford', title: 'A7 1.2 m ford at gallop', terrain, stats, start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 40, timeline: [{ t: 0, input: (v) => ({ moveHeld: true, gait: 'gallop', desiredHeading: holdLine(v) }) }] },
    });
  }
  return st;
}

// -------------------------------------------------------------------------------------------------
// Course B: 2 km mixed terrain

function scatterTrees(rng: Rng, prefix: string, x0: number, x1: number, z0: number, z1: number, areaPerTree: number, minGap: number, keepOut?: (x: number, z: number) => boolean): Obstacle[] {
  const n = Math.round(((x1 - x0) * (z1 - z0)) / areaPerTree);
  const out: Obstacle[] = [];
  const pts: { x: number; z: number; r: number }[] = [];
  let tries = 0;
  while (out.length < n && tries < n * 40) {
    tries++;
    const r = rng.range(0.15, 0.4);
    const x = rng.range(x0, x1);
    const z = rng.range(z0, z1);
    if (keepOut?.(x, z)) continue;
    // keep a gap of at least minGap between trunks
    if (pts.some((p) => Math.hypot(p.x - x, p.z - z) - p.r - r < minGap)) continue;
    pts.push({ x, z, r });
    out.push({ id: `${prefix}${String(out.length).padStart(4, '0')}`, kind: 'solid', shape: { type: 'circle', x, z, r }, baseY: 0, topY: rng.range(6, 14), jumpable: false });
  }
  return out;
}

export function courseB(stats: HorseStats = referenceStats(), seed = 11): CourseSpec {
  const rng = new Rng(seed);
  const W = 40;
  const regions: TerrainRegion[] = [];
  // road 0-600, prairie 600-1000, forest 1000-1400, ford 1400-1430, rocky slope 1430-1730, mud 1730-2030
  regions.push({ rect: { x0: 0, z0: -W, x1: 600, z1: W }, surface: 'road' });
  regions.push({ rect: { x0: 600, z0: -W, x1: 1000, z1: W }, surface: 'grass' });
  regions.push({ rect: { x0: 1000, z0: -W, x1: 1400, z1: W }, surface: 'forest' });
  regions.push({ rect: { x0: 1400, z0: -W, x1: 1430, z1: W }, surface: 'shallow_water', waterDepth: 0.5, height: -0.5 });
  regions.push({ rect: { x0: 1430, z0: -W, x1: 1730, z1: W }, surface: 'stone', height: (x) => (x < 1580 ? (x - 1430) * 0.12 : 18 - (x - 1580) * 0.12) });
  regions.push({ rect: { x0: 1730, z0: -W, x1: 2100, z1: W }, surface: 'mud' });
  // forest: a tree per 100 m² with 2 m gaps (a real forest edge; the slalom course is the dense one)
  const trees = scatterTrees(rng, 'tree_b', 1000, 1400, -W, W, 100, 2.0);
  const terrain = makeTerrain({ baseSurface: 'grass', regions, obstacles: trees });
  return {
    id: 'B_mixed',
    title: 'B mixed-terrain route, 2 km, cruise at gallop',
    terrain,
    stats,
    start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST },
    duration: 190,
    timeline: [
      { t: 0, input: (v) => ({ moveHeld: true, gait: 'gallop', desiredHeading: holdLine(v), cruiseToggle: v.t < 0.02 }) },
    ],
  };
}

// -------------------------------------------------------------------------------------------------
// Course C: town street

export function courseC(stats: HorseStats = referenceStats(), seed = 23): { street: CourseSpec; mounts: CourseSpec[] } {
  const rng = new Rng(seed);
  const obstacles: Obstacle[] = [];
  // 40 pedestrians on the boardwalks and crossing; 6 parked wagons along the kerbs
  for (let i = 0; i < 40; i++) {
    const onWalk = i % 4 !== 0;
    const x = rng.range(20, 290);
    const z = onWalk ? (rng.chance(0.5) ? -1 : 1) * rng.range(7, 9) : rng.range(-5, 5);
    obstacles.push({ id: `person_${String(i).padStart(2, '0')}`, kind: 'person', shape: { type: 'circle', x, z, r: 0.3 }, baseY: 0, topY: 1.8 });
  }
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 45;
    const z = i % 2 ? 5.5 : -5.5;
    obstacles.push({ id: `wagon_${i}`, kind: 'solid', shape: { type: 'box', x, z, hx: 2, hz: 0.9, yaw: 0 }, baseY: 0, topY: 2.2, jumpable: false });
  }
  const spec: FeatureTerrainSpec = {
    baseSurface: 'road',
    regions: [
      { rect: { x0: 0, z0: -10, x1: 300, z1: -6.5 }, surface: 'boardwalk', height: 0.3 },
      { rect: { x0: 0, z0: 6.5, x1: 300, z1: 10 }, surface: 'boardwalk', height: 0.3 },
    ],
    obstacles,
  };
  const terrain = makeTerrain(spec);
  const street: CourseSpec = {
    id: 'C_town',
    title: 'C town street, 300 m at canter through 40 pedestrians and 6 wagons',
    terrain,
    stats,
    inTown: true,
    start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST },
    duration: 60,
    timeline: [{ t: 0, input: (v) => ({ moveHeld: v.h.pos.x < 295, gait: 'canter', desiredHeading: holdLine(v, 0, 10) }) }],
  };
  // 20 running-mount tries: the player jogs or runs up to the horse from behind-left with seeded offsets
  const mounts: CourseSpec[] = [];
  const flatT = makeTerrain({ baseSurface: 'road', regions: [], obstacles: [] });
  const d = derive(stats, neutralTack());
  for (let i = 0; i < 20; i++) {
    const r = new Rng(seed * 100 + i);
    const pSpeed = r.range(3.5, 7);
    const lateral = r.range(0.6, 1.6);
    const angle = r.range(-35, 35) * DEG;
    const horseGait = r.pick(['halt', 'walk', 'trot'] as const);
    const startBehind = r.range(8, 14);
    let player = { x: -startBehind, z: -lateral, y: 0 };
    let mounted = false;
    let lastT = -1;
    mounts.push({
      id: `C_run_mount_${i}`,
      title: `running mount try ${i}`,
      terrain: flatT,
      stats,
      start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST, mounted: false },
      duration: 6,
      timeline: [{ t: 0, input: {} }],
      player: (v) => {
        if (v.t !== lastT) {
          lastT = v.t;
          if (!mounted) {
            // aim at a point beside the horse's saddle, approaching at `angle` off its heading
            const hx = v.h.pos.x;
            const hz = v.h.pos.z - lateral * 0.6;
            const dx = hx - player.x;
            const dz = hz - player.z;
            const yaw = Math.atan2(dx, -dz);
            const want = wrapAngle(EAST + Math.max(-Math.abs(angle), Math.min(Math.abs(angle), wrapAngle(yaw - EAST))));
            player = { x: player.x + Math.sin(want) * pSpeed * (1 / 60), y: 0, z: player.z - Math.cos(want) * pSpeed * (1 / 60) };
          }
        }
        const yaw = EAST;
        return { pos: { ...player }, vel: { x: Math.sin(yaw) * pSpeed, y: 0, z: -Math.cos(yaw) * pSpeed }, facing: yaw, onFoot: !mounted };
      },
      hook: (v, ctx) => {
        // the horse walks/trots straight on (brain: led-like straight line), the bot presses mount whenever in range
        if (v.h.rider.phase === 'none' && v.h.brain.mode !== 'ridden') {
          v.h.brain.mode = 'idle';
          v.h.brain.target = null;
          v.h.brain.idleT = 0;
          v.h.selectedGait = horseGait;
          if (horseGait !== 'halt') v.h.speed = Math.max(v.h.speed, horseGait === 'walk' ? d.walk : d.trot);
        }
        if (!mounted && v.h.rider.phase === 'none' && ctx.player) {
          const res = chooseMount(v.h, { pos: ctx.player.pos, vel: ctx.player.vel, facing: ctx.player.facing }, stats, neutralTack(), d);
          if (res.ok) {
            beginMount(v.h, res, 80);
            mounted = true;
          }
        }
      },
    });
  }
  return { street, mounts };
}

// -------------------------------------------------------------------------------------------------
// Course D: forest slalom, one tree per 25 m², gaps ≥ 2 m, stumps and rocks 0.2 to 0.6 m

export function courseD(stats: HorseStats = referenceStats(), seed = 5): CourseSpec {
  const rng = new Rng(seed);
  const W = 15;
  const trees = scatterTrees(rng, 'tree_d', 20, 820, -W, W, 25, 2.0);
  const small: Obstacle[] = [];
  for (let i = 0; i < 60; i++) {
    const x = rng.range(30, 810);
    const z = rng.range(-W, W);
    const hgt = rng.range(0.2, 0.6);
    const r = rng.range(0.25, 0.5);
    if (trees.some((t) => t.shape.type === 'circle' && Math.hypot(t.shape.x - x, t.shape.z - z) < t.shape.r + r + 2)) continue;
    small.push({ id: `stump_${String(i).padStart(2, '0')}`, kind: 'solid', shape: { type: 'circle', x, z, r }, baseY: 0, topY: hgt });
  }
  const terrain = makeTerrain({ baseSurface: 'forest', regions: [], obstacles: [...trees, ...small] });
  return {
    id: 'D_slalom',
    title: `D forest slalom, 800 m, ${trees.length} trees (1 per 25 m²), ${small.length} stumps/rocks`,
    terrain,
    stats,
    start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST },
    duration: 110,
    timeline: [{ t: 0, input: (v) => ({ moveHeld: v.h.pos.x < 830, gait: 'gallop', desiredHeading: holdLine(v, 0, 20) }) as Partial<HorseInput> }],
  };
}
