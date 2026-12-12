/**
 * Roads and trails: signposts at junctions and where roads leave towns (real destinations and distances,
 * plus the odd deadpan arm), town-limit signs, mile markers, road bridges, fords with posts and
 * footbridges, the ferry landing, and roadside litter (a broken wheel, an abandoned cart, a lost boot).
 */
import { sampleCatmullRomParam } from '../../../sim/spline';
import type { Point2 } from '../../../sim/worldDef';
import { hashString, Rng } from './rng';
import type { Ground } from './ground';
import type { TRoad, TSettlement, Territory } from './data';
import type { RailPlan } from './rail';
import type { Piece, SmokeSource } from './types';

const MILE = 1609.34;

export interface RoadLine {
  road: TRoad;
  xs: Float64Array; zs: Float64Array; s: Float64Array;
  length: number;
  /** Settlements along it with their arc position. */
  towns: { t: TSettlement; s: number }[];
}

export interface Junction { x: number; z: number; roads: string[]; kind: 'junction' | 'town_exit' | 'reassurance' }

export interface RoadPlan {
  lines: RoadLine[];
  junctions: Junction[];
  pieces: Piece[];
  smoke: SmokeSource[];
  problems: string[];
  /** Bridge decks: name -> [start, end] heights vs bank heights, for tests. */
  bridges: { name: string; x0: number; z0: number; y0: number; x1: number; z1: number; y1: number; len: number; kind: string }[];
}

const JOKE_ARMS = [
  'NOWHERE IN PARTICULAR', 'BACK THE WAY YOU CAME', 'SOMEWHERE NICER 40 MI', 'TROUBLE 1/2 MI', 'THE CONVENTION: NO',
  'HOME: ASK YOUR MOTHER', 'GOLD: PROBABLY NOT', 'WATER 2 MI (MAYBE)', 'MILD PERIL: SOME RISK', 'ADEQUATE: ADEQUATE',
  'FORTUNE: NOT THIS WAY', 'THE OCEAN: KEEP GOING', 'NEXT SIGN 3 MI', 'THIS WAY UP',
];

export function shortTown(name: string): string {
  return name.toUpperCase().replace('GRAND TERMINUS', 'GR. TERMINUS').replace('HARROWGATE HALL', 'HARROWGATE HALL').replace('NINETY-NINE STILTS', '99 STILTS');
}

export function milesText(m: number): string {
  const miles = m / MILE;
  if (miles < 0.75) return '1/2 MI';
  const r = Math.round(miles * 2) / 2;
  return `${Number.isInteger(r) ? r : `${Math.floor(r)} 1/2`} MI`;
}

function nearestOn(l: RoadLine, x: number, z: number): { s: number; d: number; i: number } {
  let best = Infinity, bs = 0, bi = 0;
  for (let i = 0; i < l.xs.length - 1; i++) {
    const ax = l.xs[i], az = l.zs[i], dx = l.xs[i + 1] - ax, dz = l.zs[i + 1] - az;
    const l2 = dx * dx + dz * dz;
    let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + dx * t - x, ez = az + dz * t - z;
    const d2 = ex * ex + ez * ez;
    if (d2 < best) { best = d2; bs = l.s[i] + (l.s[i + 1] - l.s[i]) * t; bi = i; }
  }
  return { s: bs, d: Math.sqrt(best), i: bi };
}

export function roadPoint(l: RoadLine, s: number): { x: number; z: number; tx: number; tz: number } {
  const n = l.xs.length;
  let lo = 0, hi = n - 1;
  if (s <= 0) { lo = 0; hi = 1; } else if (s >= l.length) { lo = n - 2; hi = n - 1; } else {
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (l.s[m] <= s) lo = m; else hi = m; }
  }
  const d = l.s[hi] - l.s[lo];
  const t = d > 0 ? Math.min(1, Math.max(0, (s - l.s[lo]) / d)) : 0;
  let tx = l.xs[hi] - l.xs[lo], tz = l.zs[hi] - l.zs[lo];
  const len = Math.hypot(tx, tz) || 1; tx /= len; tz /= len;
  return { x: l.xs[lo] + (l.xs[hi] - l.xs[lo]) * t, z: l.zs[lo] + (l.zs[hi] - l.zs[lo]) * t, tx, tz };
}

/** Arm direction convention of the kit signpost: radians about Y, 0 = +X (east). */
const armYaw = (dx: number, dz: number) => Math.atan2(-dz, dx);

export function planRoads(g: Ground, world: Territory, rail: RailPlan): RoadPlan {
  const plan: RoadPlan = { lines: [], junctions: [], pieces: [], smoke: [], problems: [], bridges: [] };
  const byId = new Map(world.settlements.map((s) => [s.id, s]));
  for (const road of world.roads) {
    const { pts } = sampleCatmullRomParam(road.polyline.map((p) => [p[0], p[1]] as Point2), 4);
    const n = pts.length;
    const xs = new Float64Array(n), zs = new Float64Array(n), s = new Float64Array(n);
    for (let i = 0; i < n; i++) { xs[i] = pts[i][0]; zs[i] = pts[i][1]; if (i) s[i] = s[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]); }
    const line: RoadLine = { road, xs, zs, s, length: s[n - 1], towns: [] };
    const seen = new Set<string>();
    for (const t of world.settlements) {
      const r = nearestOn(line, t.centre[0], t.centre[1]);
      if (r.d < Math.max(t.radius_m, t.pad_radius_m) + 30 || (road.connects ?? []).includes(t.id)) {
        if (r.d > 1500) continue;
        if (seen.has(t.id)) continue;
        seen.add(t.id);
        line.towns.push({ t, s: r.s });
      }
    }
    line.towns.sort((a, b) => a.s - b.s);
    plan.lines.push(line);
  }
  void byId;

  /** The first town met going along line `l` from s in direction d, with the distance. */
  const destination = (l: RoadLine, s: number, d: number): { name: string; dist: number } | null => {
    const ahead = l.towns.filter((t) => (t.s - s) * d > 40).sort((a, b) => (a.s - b.s) * d);
    if (ahead.length) return { name: shortTown(ahead[0].t.name), dist: Math.abs(ahead[0].s - s) };
    return null;
  };

  const usedSpots: [number, number][] = [];
  const spotFree = (x: number, z: number, r: number) => usedSpots.every(([ux, uz]) => Math.hypot(ux - x, uz - z) > r);

  const signpost = (x: number, z: number, arms: { text: string; yaw: number }[], src: string, seed: number, kind: Junction['kind'], roads: string[]) => {
    // into a free corner near the point
    const rng = new Rng(seed);
    let spot: [number, number] | null = null;
    for (let k = 0; k < 16 && !spot; k++) {
      const a = (k / 16) * Math.PI * 2 + rng.range(0, 0.3);
      const d = 6 + (k % 3) * 2;
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (g.free(px, pz, 0.6, { road: 1.2, rail: 2, pad: -30, slope: 0.6 })) spot = [px, pz];
    }
    if (!spot || !spotFree(spot[0], spot[1], 60)) return;
    usedSpots.push(spot);
    plan.junctions.push({ x: spot[0], z: spot[1], roads, kind });
    plan.pieces.push({ kind: 'signpost', x: spot[0], z: spot[1], yaw: 0, seed, r: 1.6, text: arms.map((a) => a.text), p: { arms, perch: 2.75 }, upTo: 1, src });
  };

  const jokes = (seed: number) => JOKE_ARMS[seed % JOKE_ARMS.length];

  // 1. where roads meet or cross outside towns
  for (let a = 0; a < plan.lines.length; a++) {
    for (let b = a + 1; b < plan.lines.length; b++) {
      const A = plan.lines[a], B = plan.lines[b];
      for (let i = 0; i < A.xs.length; i += 3) {
        const x = A.xs[i], z = A.zs[i];
        if (g.townAt(x, z, 60)) continue;
        const r = nearestOn(B, x, z);
        if (r.d > 8) continue;
        // skip if another junction was made here already
        if (plan.junctions.some((j) => Math.hypot(j.x - x, j.z - z) < 150)) continue;
        const arms: { text: string; yaw: number }[] = [];
        for (const [L, s] of [[A, A.s[i]], [B, r.s]] as const) {
          for (const d of [1, -1]) {
            if ((d > 0 && s > L.length - 30) || (d < 0 && s < 30)) continue;
            const dest = destination(L, s, d);
            const p0 = roadPoint(L, s), p1 = roadPoint(L, s + 25 * d);
            const text = dest ? `${dest.name} ${milesText(dest.dist)}` : L.road.name.toUpperCase();
            arms.push({ text, yaw: armYaw(p1.x - p0.x, p1.z - p0.z) });
          }
        }
        const seed = hashString(`junction${A.road.id}${B.road.id}${i}`);
        if (arms.length < 4 && seed % 3 === 0) arms.push({ text: jokes(seed), yaw: arms.length ? arms[0].yaw + Math.PI * 0.6 : 0 });
        signpost(x, z, arms.slice(0, 4), `road:${A.road.id}`, seed, 'junction', [A.road.id, B.road.id]);
      }
    }
  }

  // 2. every road leaving a town: a town-limit sign, then a signpost with where it goes and where you were
  for (const L of plan.lines) {
    if (L.road.type === 'footpath' && L.length < 400) continue;
    for (const { t, s: st } of L.towns) {
      const R = Math.max(t.radius_m, t.pad_radius_m);
      for (const d of [1, -1]) {
        // walk out of the town along the road
        let s = st;
        while (s > 0 && s < L.length) {
          const p = roadPoint(L, s);
          if (Math.hypot(p.x - t.centre[0], p.z - t.centre[1]) > R + 25) break;
          s += 8 * d;
        }
        if (s <= 30 || s >= L.length - 30) continue;
        if (g.townAt(roadPoint(L, s + 60 * d).x, roadPoint(L, s + 60 * d).z, 0)) continue; // straight into another town
        const p = roadPoint(L, s);
        const half = L.road.width_m / 2;
        // town-limit sign on the right of traffic entering town (travelling -d)
        if (t.id !== 'grand_terminus' || L.road.type === 'main_road') {
          const fx = -p.tx * d, fz = -p.tz * d; // direction of travel into town
          const rx = -fz, rz = fx;
          const x = p.x + rx * (half + 3), z = p.z + rz * (half + 3);
          if (g.free(x, z, 1.5, { road: 0.8, rail: 2, pad: -1000, slope: 0.7 }) && spotFree(x, z, 40)) {
            usedSpots.push([x, z]);
            plan.pieces.push({
              kind: 'town_sign', x, z, yaw: Math.atan2(fx, fz) , seed: hashString(t.id + L.road.id + d), r: 2.2,
              text: [t.name.toUpperCase(), (t.motto ?? '').toUpperCase(), `POP. ${t.population ?? 'SOME'}`], upTo: 1, src: `road:${L.road.id}`,
            });
          }
        }
        // signpost a little further out
        const s2 = s + 45 * d;
        if (s2 <= 10 || s2 >= L.length - 10) continue;
        const q = roadPoint(L, s2);
        const back = { text: `${shortTown(t.name)} ${milesText(Math.max(400, Math.abs(s2 - st)))}`, yaw: armYaw(-q.tx * d, -q.tz * d) };
        const dest = destination(L, s2, d);
        const fwd = { text: dest ? `${dest.name} ${milesText(dest.dist)}` : L.road.name.toUpperCase(), yaw: armYaw(q.tx * d, q.tz * d) };
        const seed = hashString(`exit${t.id}${L.road.id}${d}`);
        const arms = [fwd, back];
        // a second destination further along, when there is one
        const further = L.towns.filter((tt) => (tt.s - s2) * d > 40).sort((a, b) => (a.s - b.s) * d)[1];
        if (further) arms.splice(1, 0, { text: `${shortTown(further.t.name)} ${milesText(Math.abs(further.s - s2))}`, yaw: fwd.yaw + 0.05 });
        if (seed % 4 === 0) arms.push({ text: jokes(seed >>> 3), yaw: fwd.yaw + Math.PI / 2 });
        signpost(q.x, q.z, arms.slice(0, 4), `road:${L.road.id}`, seed, 'town_exit', [L.road.id]);
      }
    }
  }

  // 3. reassurance signposts on long empty stretches, and mile markers
  for (const L of plan.lines) {
    if (L.road.type === 'footpath') continue;
    const half = L.road.width_m / 2;
    for (let m = 1; m * MILE < L.length - 200; m++) {
      const s = m * MILE;
      const p = roadPoint(L, s);
      if (g.townAt(p.x, p.z, 80)) continue;
      const dest = destination(L, s, 1) ?? destination(L, s, -1);
      if (!dest) continue;
      const x = p.x + -p.tz * (half + 1.3), z = p.z + p.tx * (half + 1.3);
      if (!g.free(x, z, 0.3, { road: 0.5, rail: 1.5, pad: 10, slope: 0.9 })) continue;
      plan.pieces.push({ kind: 'milepost', x, z, yaw: Math.atan2(p.tx, p.tz), seed: hashString(L.road.id + 'm' + m), r: 0.4, text: [dest.name], p: { miles: Math.max(1, Math.round(dest.dist / MILE)), mile: m }, src: `road:${L.road.id}` });
    }
    for (let s = 2600; s < L.length - 1500; s += 3200) {
      const p = roadPoint(L, s);
      if (g.townAt(p.x, p.z, 400)) continue;
      const a = destination(L, s, 1), b = destination(L, s, -1);
      if (!a || !b) continue;
      const seed = hashString(`reassure${L.road.id}${s}`);
      const arms = [{ text: `${a.name} ${milesText(a.dist)}`, yaw: armYaw(p.tx, p.tz) }, { text: `${b.name} ${milesText(b.dist)}`, yaw: armYaw(-p.tx, -p.tz) }];
      if (seed % 3 === 0) arms.push({ text: jokes(seed >>> 2), yaw: armYaw(-p.tz, p.tx) });
      signpost(p.x, p.z, arms, `road:${L.road.id}`, seed, 'reassurance', [L.road.id]);
    }
  }

  // 4. river crossings: bridges, fords, the ferry
  for (const c of world.road_crossings) {
    const L = plan.lines.find((l) => l.road.id === c.road);
    if (!L) continue;
    const pr = nearestOn(L, c.pos[0], c.pos[1]);
    const water = Math.max(g.water(c.pos[0], c.pos[1]), g.water(roadPoint(L, pr.s).x, roadPoint(L, pr.s).z));
    // banks: walk out until the ground is dry and stands clear of the water
    const bank = (d: number): number | null => {
      for (let k = 2; k < 160; k += 2) {
        const s = pr.s + k * d;
        if (s <= 0 || s >= L.length) return null;
        const q = roadPoint(L, s);
        const h = g.height(q.x, q.z);
        if (!g.wet(q.x, q.z, 0.2) && h > (Number.isFinite(water) ? water : -1e9) + (c.kind === 'bridge' ? 0.9 : 0.25) && g.clearance(q.x, q.z, 'river') > -c.river_width_m * 0.1) return s;
      }
      return null;
    };
    const sa = bank(-1), sb = bank(1);
    if (sa === null || sb === null) { plan.problems.push(`${c.name}: could not find dry banks along ${c.road}.`); continue; }
    const seed = hashString(c.name + c.pos[0]);
    if (c.kind === 'bridge') {
      const s0 = sa - 3, s1 = sb + 3;
      const p0 = roadPoint(L, s0), p1 = roadPoint(L, s1);
      const y0 = g.height(p0.x, p0.z), y1 = g.height(p1.x, p1.z);
      const len = s1 - s0;
      // deck profile: straight between banks, humped if the water would touch it
      let need = 0;
      for (let s = s0; s <= s1; s += 2) {
        const t = (s - s0) / len;
        const q = roadPoint(L, s);
        const w = g.water(q.x, q.z);
        if (Number.isFinite(w)) need = Math.max(need, (w + 1.2 - (y0 + (y1 - y0) * t)) / Math.max(0.2, 4 * t * (1 - t)));
      }
      const hump = Math.max(0, Math.min(need, 6));
      const style = L.road.type === 'main_road' && len < 80 ? 'covered' : len > 80 ? 'piled' : 'timber';
      const pts: number[] = [];
      for (let s = s0; s <= s1 + 0.01; s += 2) {
        const t = Math.min(1, (s - s0) / len);
        const q = roadPoint(L, Math.min(s, s1));
        pts.push(q.x, y0 + (y1 - y0) * t + hump * 4 * t * (1 - t), q.z);
      }
      plan.bridges.push({ name: c.name, x0: p0.x, z0: p0.z, y0, x1: p1.x, z1: p1.z, y1, len, kind: style });
      // chunks of <= 24 m so colliders and culling stay local
      const per = 12;
      const count = pts.length / 3;
      for (let k = 0; k < count - 1; k += per) {
        const sub = pts.slice(k * 3, Math.min(count, k + per + 1) * 3);
        const mid = Math.floor(sub.length / 6) * 3;
        plan.pieces.push({
          kind: 'road_bridge', x: sub[mid], z: sub[mid + 2], y: sub[mid + 1], yaw: 0, seed: seed + k, r: 16,
          text: k === 0 ? [c.name.toUpperCase()] : undefined,
          p: { pts: sub, width: Math.max(4, L.road.width_m), style, first: k === 0, last: k + per >= count - 1, water }, upTo: 2, src: `road:${c.road}`,
        });
      }
    } else {
      // ford posts on both banks, either side of the road; a sign at one end
      const half = L.road.width_m / 2 + 1.2;
      for (const [s, d] of [[sa, -1], [sb, 1]] as const) {
        const q = roadPoint(L, s);
        for (const side of [-1, 1]) {
          const x = q.x - q.tz * half * side, z = q.z + q.tx * half * side;
          plan.pieces.push({ kind: 'ford_post', x, z, yaw: 0, seed: seed + side * 3 + d, r: 0.3, p: { perch: 1.3 }, src: `road:${c.road}` });
        }
        if (d === -1) {
          const x = q.x - q.tz * (half + 1.6), z = q.z + q.tx * (half + 1.6);
          const label = c.kind === 'ferry' ? ['FERRY', 'RING FOR FERRYMAN', 'HE WILL NOT COME'] : ['FORD', `DEPTH: ${c.depth_m > 0.8 ? 'SOME' : 'A BIT'}`];
          if (g.free(x, z, 0.4, { road: 0.5, rail: 1, pad: -1000, slope: 1 })) plan.pieces.push({ kind: 'plank_sign', x, z, yaw: Math.atan2(q.tx, q.tz), seed: seed + 11, r: 0.8, text: label, src: `road:${c.road}` });
        }
      }
      if (c.kind === 'ferry') {
        const q = roadPoint(L, sa + 4);
        plan.pieces.push({ kind: 'kit', x: q.x, z: q.z, y: Number.isFinite(water) ? water : undefined, yaw: Math.atan2(q.tx, q.tz), seed, r: 7, p: { id: 'vehicle_ferry_flat', wet: true }, upTo: 1, src: `road:${c.road}` });
      } else if (c.river_width_m <= 15) {
        // a footbridge upstream of the ford for people who would rather not
        const span = (sb - sa) + 4;
        for (const off of [9, -9, 14, -14]) {
          const qa = roadPoint(L, sa - 2), qb = roadPoint(L, sb + 2);
          const ax = qa.x - qa.tz * off, az = qa.z + qa.tx * off, bx = qb.x - qb.tz * off, bz = qb.z + qb.tx * off;
          if (g.wet(ax, az, 0.1) || g.wet(bx, bz, 0.1)) continue;
          if (g.clearance(ax, az, 'road') < 1 || g.clearance(bx, bz, 'road') < 1) continue;
          const ya = g.height(ax, az), yb = g.height(bx, bz);
          if (Math.abs(ya - yb) > 1.6) continue;
          const len = Math.hypot(bx - ax, bz - az);
          plan.pieces.push({
            kind: 'footbridge', x: (ax + bx) / 2, z: (az + bz) / 2, y: (ya + yb) / 2, yaw: Math.atan2(-(bz - az), bx - ax), seed, r: len / 2,
            p: { len: Math.max(span, len), rope: len > 6 }, upTo: 1, src: `road:${c.road}`,
          });
          plan.bridges.push({ name: `${c.name} footbridge`, x0: ax, z0: az, y0: ya, x1: bx, z1: bz, y1: yb, len, kind: len > 6 ? 'rope' : 'plank' });
          break;
        }
      }
    }
  }

  // 5. roadside litter
  for (const L of plan.lines) {
    const rng = new Rng(hashString(`litter${L.road.id}`));
    const half = L.road.width_m / 2;
    for (let s = 300; s < L.length - 100; s += rng.range(350, 900)) {
      const p = roadPoint(L, s);
      if (g.townAt(p.x, p.z, 120)) continue;
      const side = rng.chance(0.5) ? 1 : -1;
      const off = half + rng.range(1.8, 5);
      const x = p.x - p.tz * off * side, z = p.z + p.tx * off * side;
      if (!g.free(x, z, 1, { road: 0.8, rail: 3, pad: 30, slope: 0.6 })) continue;
      const reg = g.region(x, z);
      const pool = reg === 'the_scorch' ? ['skull', 'wheel', 'boot', 'cart', 'bones']
        : reg === 'mudcat_bayou' ? ['boot', 'barrel', 'trunk', 'crate']
        : ['wheel', 'boot', 'cart', 'trunk', 'barrel', 'crate', 'wheel'];
      const what = rng.pick(pool);
      plan.pieces.push({ kind: 'litter', x, z, yaw: rng.range(0, Math.PI * 2), seed: rng.int(1, 1e9), r: what === 'cart' ? 2.5 : 0.8, p: { what }, src: `road:${L.road.id}` });
    }
  }
  void rail;
  return plan;
}
