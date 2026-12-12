/**
 * Boundaries and working land between the towns:
 *   fences along roads through farmland (style by region) with field gates,
 *   windmill pumps and stock tanks on the prairie, hay fields with stacks, stooks and scarecrows,
 *   irrigation ditches in Buttermilk Valley, log decks and smoking charcoal piles in the Whisperpines,
 *   mine tailings and prospect holes in the Hollerhorns and Hickory Hollows, fish traps and trot lines
 *   in the bayou, bleached bones and prospectors' diggings in the Scorch.
 */
import type { Ground } from './ground';
import type { Territory } from './data';
import type { RailPlan } from './rail';
import { roadPoint, type RoadPlan } from './roads';
import { hash01, hashString, Rng } from './rng';
import type { Piece, SmokeSource } from './types';

export interface LandPlan { pieces: Piece[]; smoke: SmokeSource[] }

export type FenceStyle = 'barbed' | 'post_rail' | 'white_rail' | 'split_rail' | 'stone' | 'brush';

export function fenceStyleFor(region: string, seed: number): FenceStyle | null {
  switch (region) {
    case 'big_lonesome': return seed % 4 === 0 ? 'post_rail' : 'barbed';
    case 'buttermilk_valley': return seed % 3 === 0 ? 'white_rail' : 'post_rail';
    case 'the_gilded_delta': return 'white_rail';
    case 'hickory_hollows': return 'split_rail';
    case 'the_whisperpines': return 'split_rail';
    case 'hollerhorn_mountains': return 'stone';
    case 'the_scorch': return 'brush';
    case 'mudcat_bayou': return seed % 2 ? 'post_rail' : null;
    default: return 'post_rail';
  }
}

/**
 * A fence along a polyline of points [x, z, ...]: free-standing posts follow the ground, broken where
 * the line meets water, a road, a rail bed or a town pad. Returns pieces of <= 48 m.
 */
export function fenceRun(g: Ground, pts: number[], style: FenceStyle, seed: number, src: string, gateEvery = 0, opts: { road?: number; pad?: number } = {}): Piece[] {
  const out: Piece[] = [];
  // resample at 3 m
  const P: [number, number][] = [];
  for (let i = 0; i < pts.length - 2; i += 2) {
    const ax = pts[i], az = pts[i + 1], bx = pts[i + 2], bz = pts[i + 3];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 3));
    for (let k = 0; k < n; k++) P.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  P.push([pts[pts.length - 2], pts[pts.length - 1]]);
  const ok = P.map(([x, z]) => g.free(x, z, 0.2, { road: opts.road ?? 1.5, rail: 2.5, pad: opts.pad ?? 5, slope: 1.1 }));
  let run: number[] = [];
  let runLen = 0;
  let sinceGate = 0;
  const rng = new Rng(seed);
  const flush = () => {
    if (run.length >= 4) {
      const mid = Math.floor(run.length / 4) * 2;
      out.push({ kind: 'fence', x: run[mid], z: run[mid + 1], yaw: 0, seed: rng.int(1, 1e9), r: runLen / 2 + 2, p: { pts: run, style, perch: 1.25 }, upTo: 1, src });
    }
    run = []; runLen = 0;
  };
  for (let i = 0; i < P.length; i++) {
    const [x, z] = P[i];
    if (!ok[i]) { flush(); continue; }
    if (gateEvery > 0 && sinceGate > gateEvery && i + 2 < P.length && ok[i + 1] && ok[i + 2]) {
      // a gate across the next 4 m gap
      flush();
      const [nx, nz] = P[i + 1];
      out.push({ kind: 'gate', x: (x + nx) / 2, z: (z + nz) / 2, yaw: Math.atan2(-(nz - z), nx - x), seed: rng.int(1, 1e9), r: 2, p: { style, len: Math.hypot(nx - x, nz - z) }, src });
      sinceGate = 0;
      i += 1;
      continue;
    }
    if (run.length) {
      const d = Math.hypot(x - run[run.length - 2], z - run[run.length - 1]);
      runLen += d; sinceGate += d;
    }
    run.push(x, z);
    if (runLen > 46) { const lx = run[run.length - 2], lz = run[run.length - 1]; flush(); run.push(lx, lz); }
  }
  flush();
  return out;
}

const FARM_TOWNS = new Set(['humble_pie', 'churnwood', 'doily', 'adequate', 'tolerable', 'harrowgate_hall', 'fair_to_middling', 'dustup', 'pinkie_point', 'cousins', 'damp']);

export function planLand(g: Ground, world: Territory, rail: RailPlan, roads: RoadPlan): LandPlan {
  const plan: LandPlan = { pieces: [], smoke: [] };
  const farms = [
    ...world.pois.filter((p) => p.type === 'ranch' || p.type === 'homestead').map((p) => ({ x: p.pos[0], z: p.pos[1], r: p.type === 'ranch' ? 900 : 500 })),
    ...world.settlements.filter((s) => FARM_TOWNS.has(s.id)).map((s) => ({ x: s.centre[0], z: s.centre[1], r: s.radius_m + 900 })),
  ];
  const nearFarm = (x: number, z: number) => farms.some((f) => (f.x - x) ** 2 + (f.z - z) ** 2 < f.r * f.r);

  // 1. fences along roads through farmland, both sides
  for (const L of roads.lines) {
    if (L.road.type === 'footpath') continue;
    const half = L.road.width_m / 2;
    let side: number[][] = [[], []];
    let style: FenceStyle | null = null;
    const flush = () => {
      for (let k = 0; k < 2; k++) {
        if (style && side[k].length >= 8) plan.pieces.push(...fenceRun(g, side[k], style, hashString(`${L.road.id}${k}${side[k][0]}`), `road:${L.road.id}`, 260, { road: 2.5 }));
      }
      side = [[], []];
    };
    for (let s = 20; s < L.length - 20; s += 6) {
      const p = roadPoint(L, s);
      const reg = g.region(p.x, p.z);
      const want = nearFarm(p.x, p.z) && !g.townAt(p.x, p.z, 25);
      const st = want ? fenceStyleFor(reg, hashString(L.road.id + reg)) : null;
      if (st !== style) { flush(); style = st; }
      if (!style) continue;
      const off = half + 4.5;
      side[0].push(p.x - p.tz * off, p.z + p.tx * off);
      side[1].push(p.x + p.tz * off, p.z - p.tx * off);
    }
    flush();
  }

  // 2. a jittered grid of working-land vignettes, chosen by region
  const CELL = 300;
  for (let cz = 0; cz < Math.ceil(world.bounds.z_max_m / CELL); cz++) {
    for (let cx = 0; cx < Math.ceil(world.bounds.x_max_m / CELL); cx++) {
      const x = (cx + 0.15 + 0.7 * hash01(cx, cz, 11)) * CELL, z = (cz + 0.15 + 0.7 * hash01(cx, cz, 12)) * CELL;
      const roll = hash01(cx, cz, 13);
      const seed = (hash01(cx, cz, 14) * 4294967295) >>> 0;
      if (g.height(x, z) < g.sea + 0.5) continue;
      const reg = g.region(x, z);
      if (g.townAt(x, z, 120)) continue;
      const rng = new Rng(seed);
      switch (reg) {
        case 'big_lonesome':
          if (roll < 0.22) windmill(g, plan, x, z, rng, 'big_lonesome');
          else if (roll < 0.36 && nearFarm(x, z)) hayField(g, plan, x, z, rng, false);
          else if (roll < 0.42) bones(g, plan, x, z, rng, false);
          break;
        case 'buttermilk_valley':
          if (roll < 0.42) hayField(g, plan, x, z, rng, true);
          else if (roll < 0.52) windmill(g, plan, x, z, rng, reg);
          break;
        case 'the_scorch':
          if (roll < 0.2) bones(g, plan, x, z, rng, true);
          else if (roll < 0.3) diggings(g, plan, x, z, rng);
          else if (roll < 0.36) windmill(g, plan, x, z, rng, reg);
          break;
        case 'the_whisperpines':
          if (roll < 0.16) logging(g, plan, x, z, rng, roads);
          break;
        case 'hollerhorn_mountains':
        case 'hickory_hollows':
          if (roll < (reg === 'hickory_hollows' ? 0.14 : 0.18)) tailings(g, plan, x, z, rng);
          else if (reg === 'hickory_hollows' && roll < 0.22) hayField(g, plan, x, z, rng, false);
          break;
        case 'the_gilded_delta':
          if (roll < 0.2 && nearFarm(x, z)) hayField(g, plan, x, z, rng, false);
          break;
        default:
          break;
      }
    }
  }

  // 3. the bayou's fish traps and trot lines along its water edges
  for (const r of world.rivers) {
    const poly = r.polyline;
    for (let i = 1; i < poly.length - 1; i++) {
      const [x, z] = poly[i];
      if (g.region(x, z) !== 'mudcat_bayou' && g.region(x, z) !== 'the_gilded_delta') continue;
      if (hash01(i, hashString(r.id) & 0xffff, 21) > 0.4) continue;
      if (g.townAt(x, z, 60)) continue;
      const w = poly[i][3] ?? 10;
      let tx = poly[i + 1][0] - poly[i - 1][0], tz = poly[i + 1][1] - poly[i - 1][1];
      const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const side = hash01(i, 3, 22) < 0.5 ? 1 : -1;
      const ex = x - tz * (w / 2 - 1.5) * side, ez = z + tx * (w / 2 - 1.5) * side;
      const seed = hashString(`${r.id}${i}`);
      if (hash01(i, 5, 23) < 0.55) {
        plan.pieces.push({ kind: 'fish_trap', x: ex, z: ez, yaw: Math.atan2(tx, tz), seed, r: 2.5, src: 'land', p: { water: g.water(ex, ez) } });
      } else if (w < 40) {
        // a trot line of floats across the channel, staked at both banks
        const ax = x - tz * (w / 2 + 1) * side, az = z + tx * (w / 2 + 1) * side, bx = x + tz * (w / 2 + 1) * side, bz = z - tx * (w / 2 + 1) * side;
        plan.pieces.push({ kind: 'trot_line', x, z, yaw: 0, seed, r: w / 2 + 2, src: 'land', p: { a: [ax, az], b: [bx, bz], water: g.water(x, z) } });
      }
      // a skiff pulled up on the bank now and then
      if (hash01(i, 7, 24) < 0.18) {
        const bx = x - tz * (w / 2 + 2.5) * side, bz = z + tx * (w / 2 + 2.5) * side;
        if (g.free(bx, bz, 1.5, { road: 1, rail: 3, pad: 20, slope: 0.6 })) plan.pieces.push({ kind: 'kit', x: bx, z: bz, yaw: Math.atan2(-tz, tx), seed, r: 2.5, src: 'land', p: { id: 'vehicle_bayou_skiff' } });
      }
    }
  }
  void rail;
  return plan;
}

function windmill(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng, reg: string): void {
  const spot = g.findFree(x, z, 6, { road: 8, rail: 12, pad: 80, slope: 0.25 }, 60);
  if (!spot) return;
  const [wx, wz] = spot;
  const yaw = rng.range(0, Math.PI * 2);
  plan.pieces.push({ kind: 'windmill', x: wx, z: wz, yaw, seed: rng.int(1, 1e9), r: 4, upTo: 2, src: 'land', p: { perch: 9.5 } });
  const tx = wx + Math.cos(yaw) * 4.5, tz = wz - Math.sin(yaw) * 4.5;
  plan.pieces.push({ kind: 'stock_tank', x: tx, z: tz, yaw, seed: rng.int(1, 1e9), r: 2.5, upTo: 1, src: 'land' });
  // a short corral fence around the tank on the open prairie
  if (reg === 'big_lonesome' && rng.chance(0.5)) {
    const pts: number[] = [];
    const R = 11;
    for (let k = 0; k <= 7; k++) {
      const a = yaw + 0.6 + (k / 8) * Math.PI * 2 * 0.85;
      pts.push(wx + Math.cos(a) * R, wz + Math.sin(a) * R);
    }
    plan.pieces.push(...fenceRun(g, pts, 'post_rail', rng.int(1, 1e9), 'land'));
  }
}

function hayField(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng, buttermilk: boolean): void {
  const W = rng.range(55, 85), D = rng.range(40, 60);
  const yaw = rng.range(0, Math.PI);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const at = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
  // the whole field must be dry, off roads and gentle
  for (const [lx, lz] of [[0, 0], [-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]) {
    const [px, pz] = at(lx, lz);
    if (!g.free(px, pz, 2, { road: 4, rail: 6, pad: 40, slope: 0.22 })) return;
  }
  const kind = rng.chance(buttermilk ? 0.55 : 0.35) ? 'stook' : 'haystack';
  if (kind === 'stook') {
    for (let lx = -W / 2 + 5; lx < W / 2 - 4; lx += 7) {
      for (let lz = -D / 2 + 5; lz < D / 2 - 4; lz += 6) {
        if (rng.chance(0.25)) continue;
        const [px, pz] = at(lx + rng.range(-0.8, 0.8), lz + rng.range(-0.8, 0.8));
        plan.pieces.push({ kind: 'stook', x: px, z: pz, yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 0.8, src: 'land' });
      }
    }
  } else {
    const n = rng.int(2, 5);
    for (let k = 0; k < n; k++) {
      const [px, pz] = at(rng.range(-W / 3, W / 3), rng.range(-D / 3, D / 3));
      plan.pieces.push({ kind: 'haystack', x: px, z: pz, yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 3, upTo: 1, src: 'land' });
    }
  }
  // the field shows as a mown patch at any distance
  plan.pieces.push({ kind: 'field', x, z, yaw, seed: rng.int(1, 1e9), r: Math.hypot(W, D) / 2, upTo: 2, src: 'land', p: { w: W, d: D, kind } });
  if (rng.chance(0.45)) {
    const [px, pz] = at(rng.range(-W / 4, W / 4), rng.range(-D / 4, D / 4));
    plan.pieces.push({ kind: 'kit', x: px, z: pz, yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 1, src: 'land', p: { id: 'prop_range_scarecrow', perch: 1.9 } });
  }
  if (rng.chance(0.25)) {
    const [px, pz] = at(W / 2 - 6, 0);
    plan.pieces.push({ kind: 'kit', x: px, z: pz, yaw: yaw + Math.PI / 2, seed: rng.int(1, 1e9), r: 3, src: 'land', p: { id: 'vehicle_farm_wagon', big: true } });
  }
  // a field fence on two sides, and in Buttermilk an irrigation ditch along a third
  const style = buttermilk ? 'post_rail' : 'barbed';
  const edge = (ax: number, az: number, bx: number, bz: number) => [...at(ax, az), ...at(bx, bz)];
  plan.pieces.push(...fenceRun(g, edge(-W / 2 - 2, -D / 2 - 2, W / 2 + 2, -D / 2 - 2), style, rng.int(1, 1e9), 'land', 0, { road: 2 }));
  plan.pieces.push(...fenceRun(g, edge(W / 2 + 2, -D / 2 - 2, W / 2 + 2, D / 2 + 2), style, rng.int(1, 1e9), 'land', 0, { road: 2 }));
  if (buttermilk) {
    const [ax, az] = at(-W / 2 - 3, D / 2 + 3), [bx, bz] = at(W / 2 + 3, D / 2 + 3);
    if (g.free(ax, az, 1, { road: 2, rail: 3, pad: 20, slope: 0.3 }) && g.free(bx, bz, 1, { road: 2, rail: 3, pad: 20, slope: 0.3 })) {
      plan.pieces.push({ kind: 'ditch', x: (ax + bx) / 2, z: (az + bz) / 2, yaw: 0, seed: rng.int(1, 1e9), r: W / 2 + 4, upTo: 1, src: 'land', p: { a: [ax, az], b: [bx, bz] } });
    }
  }
}

function bones(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng, desert: boolean): void {
  const spot = g.findFree(x, z, 2, { road: 3, rail: 4, pad: 40, slope: 0.5 }, 40);
  if (!spot) return;
  plan.pieces.push({ kind: 'litter', x: spot[0], z: spot[1], yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 2.5, src: 'land', p: { what: desert && rng.chance(0.6) ? 'bones' : 'skull' } });
}

function diggings(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng): void {
  const spot = g.findFree(x, z, 4, { road: 4, rail: 6, pad: 60, slope: 0.4 }, 60);
  if (!spot) return;
  plan.pieces.push({ kind: 'diggings', x: spot[0], z: spot[1], yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 5, upTo: 1, src: 'land' });
}

function tailings(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng): void {
  // on a hillside: look for a slope
  const spot = g.findFree(x, z, 5, { road: 4, rail: 6, pad: 60, slope: 0.9 }, 80);
  if (!spot) return;
  const [sx, sz] = spot;
  if (g.slope(sx, sz, 4) < 0.15) return;
  // the heap spills downhill: face the adit uphill
  const e = 4;
  const dx = g.height(sx + e, sz) - g.height(sx - e, sz), dz = g.height(sx, sz + e) - g.height(sx, sz - e);
  const yaw = Math.atan2(dx, dz); // front (-Z) faces downhill
  plan.pieces.push({ kind: 'tailings', x: sx, z: sz, yaw, seed: rng.int(1, 1e9), r: 9, upTo: 2, src: 'land', p: { size: rng.range(5, 10), adit: rng.chance(0.6) } });
}

function logging(g: Ground, plan: LandPlan, x: number, z: number, rng: Rng, roads: RoadPlan): void {
  // near a road if one passes, so the logs could have gone somewhere
  let bx = x, bz = z;
  for (const L of roads.lines) {
    for (let s = 0; s < L.length; s += 40) {
      const p = roadPoint(L, s);
      if (Math.hypot(p.x - x, p.z - z) < 160) { bx = p.x - p.tz * (L.road.width_m / 2 + 9); bz = p.z + p.tx * (L.road.width_m / 2 + 9); break; }
    }
  }
  const spot = g.findFree(bx, bz, 5, { road: 3, rail: 6, pad: 60, slope: 0.35 }, 60);
  if (!spot) return;
  const yaw = rng.range(0, 6.28);
  plan.pieces.push({ kind: 'kit', x: spot[0], z: spot[1], yaw, seed: rng.int(1, 1e9), r: 4, upTo: 1, src: 'land', p: { id: 'rural_log_pile', opts: { variant: 'big' }, big: true } });
  const c2 = g.findFree(spot[0] + Math.cos(yaw) * 16, spot[1] - Math.sin(yaw) * 16, 4, { road: 4, rail: 6, pad: 60, slope: 0.3 }, 30);
  if (c2) {
    plan.pieces.push({ kind: 'charcoal', x: c2[0], z: c2[1], yaw, seed: rng.int(1, 1e9), r: 4, upTo: 2, src: 'land' });
    plan.smoke.push({ x: c2[0], z: c2[1], strength: 0.7, kind: 'charcoal' });
  }
  // stumps where the trees were
  for (let k = 0; k < 6; k++) {
    const sx = spot[0] + rng.range(-25, 25), sz = spot[1] + rng.range(-25, 25);
    if (g.free(sx, sz, 0.6, { road: 2, rail: 3, pad: 40, slope: 0.6 })) plan.pieces.push({ kind: 'stump', x: sx, z: sz, yaw: rng.range(0, 6.28), seed: rng.int(1, 1e9), r: 0.7, src: 'land' });
  }
}
