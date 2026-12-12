/**
 * The town planner: a pure, deterministic function from one settlement's world data (plus terrain
 * height, the roads, rails and water around it) to a SettlementPlan. No three.js, no DOM.
 *
 * How a town is laid out:
 *  1. Streets. The main street follows the straightest pair of road "arms" through the centre (so the
 *     road you ride in on becomes Main Street); other arms become cross streets (a crossroads). Grid
 *     towns add parallel and cross streets by the data's block size; grid towns and genteel villages get
 *     a square; camps and hamlets use narrow lanes and a ring path; bayou and coast towns add a
 *     waterfront lane; forts and estates have their own layouts. Hand-tuned overrides (Adequate)
 *     replace the generated streets.
 *  2. The station, beside the actual rail line, with its platform; the rail bed and a siding are kept clear.
 *  3. Lots. Every listed service gets a building (sorted by importance and by the data's distance from
 *     the centre), then the data's houses, each on the free street-side lot nearest the anchor,
 *     facing its street. Lots never overlap, never touch a road, rail bed or water, and stay on
 *     ground they can stand on (foundations up to 3 m).
 *  4. Furniture: lamps, barrels and crates by shop doors, hitching rails, wagons, a well or pump, the
 *     town-limit sign on every road in, corrals by the livery, washing lines and outhouses in yards,
 *     a graveyard outside town.
 */
import {
  arcLengths, closestOnPolyline, corners, Grid2, hash01, obbBounds, obbOverlap, pointAt, pointObbDist, Prng, segDist, segObbDist,
  slice, toWorld, yawFacing, type OBB, type Vec2,
} from './geom';
import { ENTERABLE_KINDS, kindDef, PAINT_HEX, regionStyle, type KindDef } from './kinds';
import { EPITAPHS, signFor, streetName, townLimitText, upper } from './names';
import type { BuildingPlan, PropPlan, ReservedPlan, SettlementPlan, StreetPlan, TownShape } from './types';
import type { Corridor, PlanContext, RawBuilding, RawSettlement } from './worldData';

// ---------------------------------------------------------------------------------------------- overrides

/** A street given by hand, in metres relative to the settlement centre, or as a slice of a road. */
export interface StreetOverride {
  id: string; name: string; kind: StreetPlan['kind']; width: number; surface?: StreetPlan['surface'];
  /** Local points (relative to the centre). */
  pts?: Vec2[];
  /** Or: a slice of a world road, from/to in metres along it from its point nearest the centre. */
  road?: string; from?: number; to?: number;
}
/** A building pinned to a street: side +1 is left of the street's direction, s is metres along it. */
export interface SlotOverride {
  kind: string; street: string; side: 1 | -1; s: number;
  w?: number; d?: number; storeys?: number; interior?: boolean; paint?: string; style?: string; setback?: number;
}
/** A building pinned to a local position; yawDeg is the compass bearing its front faces. */
export interface FixedOverride { kind: string; x: number; z: number; faceDeg: number; w?: number; d?: number; storeys?: number }

export interface SettlementOverride {
  shape?: TownShape;
  /** Point (local) lots crowd toward. Default the centre. */
  anchor?: Vec2;
  streets?: StreetOverride[];
  slots?: SlotOverride[];
  fixed?: FixedOverride[];
  /** Kinds with furnished interiors. */
  enterable?: string[];
  /** Town-limit sign population text (the story's sign may disagree with the census). */
  popSign?: string;
  /** Graveyard position (world). */
  graveyard?: Vec2;
  /** Siding to keep clear: metres along the nearest rail from its point nearest the centre, and side (+1 left). */
  siding?: { rail: string; from: number; to: number; side: 1 | -1 };
  /** Fixed station spot along the rail (metres from the point nearest the anchor). */
  stationAt?: number;
  /** Rail line the station stands beside. */
  stationRail?: string;
  /** Extra props in local coordinates. */
  props?: (Omit<PropPlan, 'x' | 'z' | 'seed'> & { x: number; z: number })[];
}

// ---------------------------------------------------------------------------------------------- helpers

const STOREY_H = 3.2;
const SERVICE_PRIORITY = ['train_station', 'saloon', 'general_store', 'sheriff', 'hotel', 'bank', 'livery', 'stable', 'gunsmith', 'doctor', 'post_office',
  'telegraph', 'blacksmith', 'church', 'barber', 'undertaker', 'newspaper', 'tailor', 'land_office', 'assay_office', 'bathhouse', 'company_store', 'trading_post'];

interface Placed { obb: OBB; id: string; kind: string; house: boolean }
interface Cursor { street: StreetPlan; side: 1 | -1; dir: 1 | -1; s: number; arc: number[]; weight: number; start: number }

const isStilt = (region: string) => region === 'mudcat_bayou';

/** Shape of a town from its data. */
export function townShape(s: RawSettlement, ctx: PlanContext, override?: SettlementOverride): TownShape {
  if (override?.shape) return override.shape;
  const t = s.street_plan?.type;
  if (t === 'fort') return 'fort';
  if (t === 'estate') return 'estate';
  if (t === 'city') return 'city';
  const [cx, cz] = s.centre;
  let wet = 0;
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    for (let r = 20; r <= s.radius_m * 0.7; r += 10) if (ctx.isWater(cx + Math.sin(ang) * r, cz - Math.cos(ang) * r)) { wet++; break; }
  }
  if (wet >= 3 && (s.region === 'mudcat_bayou' || s.region === 'the_gilded_delta')) return 'waterfront';
  if (/mining/.test(s.archetype)) return t === 'main_street' ? 'gulch' : 'camp';
  if (t === 'grid') return 'square';
  if (t === 'organic') return 'camp';
  return 'main_street';
}

// ---------------------------------------------------------------------------------------------- planner

export function planSettlement(s: RawSettlement, ctx: PlanContext, override?: SettlementOverride): SettlementPlan {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const P = new Planner(s, ctx, override);
  const plan = P.run();
  plan.stats.planMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return plan;
}

class Planner {
  readonly cx: number; readonly cz: number; readonly R: number;
  readonly rng: Prng;
  readonly rs: ReturnType<typeof regionStyle>;
  readonly shape: TownShape;
  readonly streets: StreetPlan[] = [];
  readonly buildings: BuildingPlan[] = [];
  readonly props: PropPlan[] = [];
  readonly reserved: ReservedPlan[] = [];
  readonly warnings: string[] = [];
  readonly placed: Placed[] = [];
  readonly grid = new Grid2<Placed>(32);
  readonly segs: { c: Corridor; ax: number; az: number; bx: number; bz: number }[] = [];
  /** Everything lots must keep clear of: road and rail corridors, streets, reserved strips. */
  readonly segGrid = new Grid2<{ ax: number; az: number; bx: number; bz: number; half: number; what: 'rail' | 'road' | 'street' }>(24);
  addSegs(pts: readonly Vec2[], half: number, what: 'rail' | 'road' | 'street'): void {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
      this.segGrid.insert({ ax, az, bx, bz, half, what }, Math.min(ax, bx) - half, Math.min(az, bz) - half, Math.max(ax, bx) + half, Math.max(az, bz) + half);
    }
  }
  readonly cursors: Cursor[] = [];
  reserve(r: ReservedPlan): void { this.reserved.push(r); this.addSegs(r.pts, r.width / 2, 'street'); }
  readonly kindCount = new Map<string, number>();
  anchor: Vec2;
  enterable: Set<string>;

  constructor(readonly s: RawSettlement, readonly ctx: PlanContext, readonly ov?: SettlementOverride) {
    [this.cx, this.cz] = s.centre;
    this.R = s.radius_m;
    this.rs = regionStyle(s.region);
    this.rng = new Prng(s.id);
    this.shape = townShape(s, ctx, ov);
    this.anchor = ov?.anchor ? [this.cx + ov.anchor[0], this.cz + ov.anchor[1]] : [this.cx, this.cz];
    const big = s.population >= 300;
    this.enterable = new Set(ov?.enterable ?? (big ? ['saloon', 'general_store', 'gunsmith', 'sheriff', 'livery'] : ['saloon', 'general_store']));
    for (const c of ctx.corridorsNear(this.cx, this.cz, this.R + 80)) {
      for (let i = 1; i < c.pts.length; i++) {
        const [ax, az] = c.pts[i - 1]!, [bx, bz] = c.pts[i]!;
        if (segDist(this.cx, this.cz, ax, az, bx, bz).d < this.R + 80) {
          this.segs.push({ c, ax, az, bx, bz });
          if (c.kind !== 'river' && c.kind !== 'canal') this.addSegs([[ax, az], [bx, bz]], c.width / 2, c.kind === 'road' ? 'road' : 'rail');
        }
      }
    }
  }

  // ------------------------------------------------------------------ fitting

  /** Can a building or prop occupy this rectangle? */
  fits(b: OBB, o: { gap?: number; water?: boolean; outside?: boolean; railMargin?: number; roadMargin?: number; slope?: number; ignore?: string } = {}): boolean {
    const { cx, cz } = this;
    const reach = Math.max(b.hw, b.hd);
    if (!o.outside && Math.hypot(b.x - cx, b.z - cz) + reach > this.R) return false;
    const cs = corners(b);
    if (!o.water) {
      if (this.ctx.isWater(b.x, b.z)) return false;
      for (const [x, z] of cs) if (this.ctx.isWater(x, z)) return false;
    }
    const railM = o.railMargin ?? 3.5, roadM = o.roadMargin ?? 0.6;
    const [bx0, bz0, bx1, bz1] = obbBounds(b);
    for (const sg of this.segGrid.query(bx0 - 16, bz0 - 16, bx1 + 16, bz1 + 16)) {
      let need: number;
      if (sg.what === 'rail') need = sg.half + railM;
      else if (sg.what === 'road') need = sg.half + roadM;
      else need = sg.half - 0.05;
      if (segObbDist(sg.ax, sg.az, sg.bx, sg.bz, b) < need) return false;
    }
    const gap = o.gap ?? 0.6;
    const [x0, z0, x1, z1] = obbBounds(b);
    for (const p of this.grid.query(x0 - gap, z0 - gap, x1 + gap, z1 + gap)) {
      if (p.id === o.ignore) continue;
      if (obbOverlap(p.obb, b, gap / 2)) return false;
    }
    if (o.slope !== Infinity) {
      let lo = Infinity, hi = -Infinity;
      for (const [x, z] of cs) { const h = this.ctx.height(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      if (hi - lo > (o.slope ?? 3.0)) return false;
    }
    return true;
  }

  occupy(b: OBB, id: string, kind: string, house = false): void {
    const p: Placed = { obb: b, id, kind, house };
    this.placed.push(p);
    const [x0, z0, x1, z1] = obbBounds(b);
    this.grid.insert(p, x0, z0, x1, z1);
  }

  /** Base height and foundation for a footprint (no floating corners). */
  ground(b: OBB): { y: number; foundation: number } {
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of [...corners(b), [b.x, b.z] as Vec2]) { const h = this.ctx.height(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    return { y: hi, foundation: hi - lo };
  }

  // ------------------------------------------------------------------ streets

  addStreet(st: StreetPlan, weight: number, from?: number): void {
    if (st.pts.length < 2) return;
    this.streets.push(st);
    this.addSegs(st.pts, st.width / 2, 'street');
    const arc = arcLengths(st.pts);
    const total = arc[arc.length - 1]!;
    // cursors start at the point nearest the anchor and walk outward both ways on both sides
    const near = from ?? closestOnPolyline(st.pts, this.anchor[0], this.anchor[1]).s;
    for (const side of [1, -1] as const) {
      this.cursors.push({ street: st, side, dir: 1, s: near, arc, weight, start: near });
      if (near > 1) this.cursors.push({ street: st, side, dir: -1, s: near, arc, weight, start: near });
    }
    void total;
  }

  /** Road arms leaving the centre: each road near the centre gives up to two. */
  arms(reach: number): { c: Corridor; pts: Vec2[]; dir: Vec2; start: number }[] {
    const out: { c: Corridor; pts: Vec2[]; dir: Vec2; start: number }[] = [];
    const roads = this.ctx.corridorsNear(this.cx, this.cz, 60).filter((c) => c.kind === 'road');
    roads.sort((a, b) => b.width - a.width || a.id.localeCompare(b.id));
    for (const c of roads) {
      const cp = closestOnPolyline(c.pts, this.cx, this.cz);
      const total = arcLengths(c.pts).at(-1)!;
      for (const sign of [1, -1]) {
        const end = sign > 0 ? Math.min(total, cp.s + reach) : Math.max(0, cp.s - reach);
        if (Math.abs(end - cp.s) < 30) continue;
        const pts = slice(c.pts, cp.s, end, 4);
        const probe = pointAt(pts, arcLengths(pts), 50).p;
        const dx = probe[0] - pts[0]![0], dz = probe[1] - pts[0]![1], L = Math.hypot(dx, dz) || 1;
        out.push({ c, pts, dir: [dx / L, dz / L], start: cp.d });
      }
    }
    return out;
  }

  layoutStreets(): void {
    const { s, ov } = this;
    const layout = (s.street_plan.layout ?? {}) as Record<string, unknown>;
    if (ov?.streets) {
      for (const so of ov.streets) {
        let pts: Vec2[];
        if (so.road) {
          const road = this.ctx.corridorsNear(this.cx, this.cz, this.R).find((c) => c.id === so.road);
          if (!road) { this.warnings.push(`override street ${so.id}: road ${so.road} not near`); continue; }
          const cp = closestOnPolyline(road.pts, this.cx, this.cz);
          pts = slice(road.pts, cp.s + (so.from ?? 0), cp.s + (so.to ?? 100), 4);
        } else pts = (so.pts ?? []).map(([x, z]) => [this.cx + x, this.cz + z] as Vec2);
        const st: StreetPlan = { id: so.id, name: so.name, kind: so.kind, pts, width: so.width, surface: so.surface ?? 'dirt' };
        this.addStreet(st, so.kind === 'main' ? 1 : so.kind === 'cross' ? 1.4 : 1.8);
      }
      return;
    }
    const small = s.population < 120;
    const len = Number(layout.street_length_m ?? (this.shape === 'square' ? 320 : 140));
    let width = Number(layout.street_width_m ?? 18);
    if (small) width = Math.min(width, 12);
    if (this.shape === 'gulch') width = 14;
    if (this.shape === 'camp' || this.shape === 'waterfront') width = small ? 7 : 9;
    const reach = Math.max(len / 2, 60);
    const arms = this.arms(Math.min(this.R * 0.85, Math.max(reach, this.R * 0.6)));

    if (this.shape === 'fort') { this.layoutFort(); return; }
    if (this.shape === 'estate') { this.layoutEstate(arms); return; }

    // the main street: the straightest pair of arms through the centre
    let best: [number, number] | null = null, bestScore = 0.45;
    for (let i = 0; i < arms.length; i++) {
      for (let j = i + 1; j < arms.length; j++) {
        const d = -(arms[i]!.dir[0] * arms[j]!.dir[0] + arms[i]!.dir[1] * arms[j]!.dir[1]);
        const sc = d + 0.02 * (arms[i]!.c.width + arms[j]!.c.width);
        if (sc > bestScore) { bestScore = sc; best = [i, j]; }
      }
    }
    let mainPts: Vec2[];
    const used = new Set<number>();
    const axis = ((s.street_plan.axis_deg ?? 0) * Math.PI) / 180;
    const straight = this.shape === 'square';
    if (best) {
      const a = arms[best[0]]!, b = arms[best[1]]!;
      used.add(best[0]); used.add(best[1]);
      if (straight) {
        const dx = b.dir[0] - a.dir[0], dz = b.dir[1] - a.dir[1], L = Math.hypot(dx, dz) || 1;
        mainPts = [[this.cx - (dx / L) * reach, this.cz - (dz / L) * reach], [this.cx + (dx / L) * reach, this.cz + (dz / L) * reach]];
      } else {
        const A = slice(a.pts, Math.min(reach, arcLengths(a.pts).at(-1)!), 0, 4);
        const B = slice(b.pts, 0, Math.min(reach, arcLengths(b.pts).at(-1)!), 4);
        mainPts = [...A, ...B.slice(1)];
      }
    } else if (arms.length) {
      const a = arms[0]!; used.add(0);
      const L0 = Math.min(reach, arcLengths(a.pts).at(-1)!);
      const back: Vec2 = [a.pts[0]![0] - a.dir[0] * reach * 0.6, a.pts[0]![1] - a.dir[1] * reach * 0.6];
      mainPts = [back, ...slice(a.pts, 0, L0, 4)];
    } else {
      const dir: Vec2 = [Math.sin(axis), -Math.cos(axis)];
      mainPts = [[this.cx - dir[0] * reach, this.cz - dir[1] * reach], [this.cx + dir[0] * reach, this.cz + dir[1] * reach]];
    }
    const mainKind: StreetPlan['kind'] = this.shape === 'camp' || this.shape === 'waterfront' ? 'lane' : 'main';
    const main: StreetPlan = { id: 'main', name: mainKind === 'main' ? 'Main Street' : 'The Lane', kind: mainKind, pts: mainPts, width, surface: 'dirt' };

    // a square at the centre: four short streets round a green
    if (this.shape === 'square') {
      const arc = arcLengths(mainPts);
      const mid = closestOnPolyline(mainPts, this.cx, this.cz);
      const t = pointAt(mainPts, arc, mid.s).t;
      const n: Vec2 = [t[1], -t[0]];
      const hw = 26, hd = 20; // green half sizes
      const sw = 12;
      const c = mid.p;
      const P = (u: number, v: number): Vec2 => [c[0] + t[0] * u + n[0] * v, c[1] + t[1] * u + n[1] * v];
      // main street splits round the square: west and east halves plus the four sides
      const total = arc.at(-1)!;
      const west = slice(mainPts, 0, Math.max(0, mid.s - hw - sw / 2), 4);
      const east = slice(mainPts, Math.min(total, mid.s + hw + sw / 2), total, 4);
      this.addStreet({ id: 'main', name: 'Main Street', kind: 'main', pts: west, width, surface: 'dirt' }, 1);
      this.addStreet({ id: 'main_east', name: 'Main Street', kind: 'main', pts: east, width, surface: 'dirt' }, 1);
      const ring: [string, Vec2, Vec2][] = [
        ['square_n', P(-hw - sw / 2, hd + sw / 2), P(hw + sw / 2, hd + sw / 2)],
        ['square_s', P(hw + sw / 2, -hd - sw / 2), P(-hw - sw / 2, -hd - sw / 2)],
        ['square_e', P(hw + sw / 2, hd + sw / 2), P(hw + sw / 2, -hd - sw / 2)],
        ['square_w', P(-hw - sw / 2, -hd - sw / 2), P(-hw - sw / 2, hd + sw / 2)],
      ];
      for (const [id, a, b] of ring) this.addStreet({ id, name: 'Court Square', kind: 'square', pts: [a, b], width: sw, surface: 'dirt' }, 0.8);
      this.reserve({ kind: 'square', pts: [P(-hw, 0), P(hw, 0)], width: hd * 2, note: 'the town green' });
      this.squareGreen = { x: c[0], z: c[1], hw, hd, yaw: Math.atan2(t[0], t[1]) - Math.PI / 2 };
      // grid: parallel streets and cross streets by the data's block size
      const block = (layout.block_m as number[] | undefined) ?? [80, 60];
      const along = Number(layout.blocks_along ?? 4);
      const sideW = Math.min(14, width);
      const half = (along * block[0]!) / 2;
      const rows = s.population >= 500 ? [1, -1] : s.population >= 150 ? [1] : [];
      for (const k of rows) {
        const v = k * (block[1]! + sideW);
        this.addStreet({ id: `side_${k > 0 ? 'n' : 's'}`, name: streetName(s.id, 'side', k), kind: 'side', pts: [P(-half, v), P(half, v)], width: sideW, surface: 'dirt' }, 1.8);
      }
      const vmax = rows.length ? block[1]! + sideW : block[1]! * 0.8;
      const vmin = rows.includes(-1) ? -(block[1]! + sideW) : -block[1]! * 0.8;
      for (let j = 1; j <= Math.floor(along / 2); j++) {
        for (const sgn of [1, -1]) {
          const u = sgn * j * block[0]!;
          if (Math.abs(u) > half) continue;
          const id = `cross_${sgn > 0 ? 'e' : 'w'}${j}`;
          this.addStreet({ id, name: streetName(s.id, 'cross', j * 2 + (sgn > 0 ? 0 : 1)), kind: 'cross', pts: [P(u, vmin - 6), P(u, vmax + 6)], width: sideW, surface: 'dirt' }, 1.5);
        }
      }
    } else {
      this.addStreet(main, 1);
    }

    // other arms become cross streets (a crossroads) or lanes
    let k = 0;
    for (let i = 0; i < arms.length; i++) {
      if (used.has(i)) continue;
      const a = arms[i]!;
      // skip arms running along an existing street
      const probe = pointAt(a.pts, arcLengths(a.pts), Math.min(40, arcLengths(a.pts).at(-1)!)).p;
      if (this.streets.some((st) => closestOnPolyline(st.pts, probe[0], probe[1]).d < st.width / 2 + 4)) continue;
      const crossLen = Math.min(arcLengths(a.pts).at(-1)!, this.shape === 'camp' ? this.R * 0.6 : Math.min(this.R * 0.55, 150));
      const pts = slice(a.pts, Math.min(width / 2 + 2, crossLen), crossLen, 4);
      if (pts.length < 2) continue;
      const kind: StreetPlan['kind'] = mainKind === 'lane' ? 'lane' : 'cross';
      this.addStreet({ id: `cross_${k}`, name: streetName(s.id, 'cross', k), kind, pts, width: Math.max(kind === 'lane' ? 6 : 10, a.c.width + 4), surface: 'dirt' }, kind === 'lane' ? 1.2 : 1.4, 0);
      k++;
    }

    // camps and hamlets: a ring path round the centre gives room off the road
    if (this.shape === 'camp' || this.shape === 'waterfront') {
      const r = Math.min(this.R * 0.42, 30 + Math.sqrt(Math.max(1, s.street_plan.buildings?.length ?? 10)) * 10);
      const ring: Vec2[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2 + this.rng.next() * 0.01;
        const rr = r * (0.9 + 0.2 * hash01(s.id, 'ring', i % 24));
        ring.push([this.cx + Math.sin(a) * rr, this.cz - Math.cos(a) * rr]);
      }
      this.addStreet({ id: 'ring', name: 'The Path', kind: 'path', pts: ring, width: 4, surface: 'dirt' }, 1.6);
    }
    // waterfront: a lane along the shore
    if (this.shape === 'waterfront') this.layoutShore();
  }

  squareGreen: OBB | null = null;
  shore: { p: Vec2; out: Vec2 }[] = [];

  layoutShore(): void {
    const hits: { a: number; p: Vec2; out: Vec2 }[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const dir: Vec2 = [Math.sin(a), -Math.cos(a)];
      for (let r = 15; r <= this.R * 0.85; r += 5) {
        const x = this.cx + dir[0] * r, z = this.cz + dir[1] * r;
        if (this.ctx.isWater(x, z)) { hits.push({ a: i, p: [x, z], out: dir }); break; }
      }
    }
    this.shore = hits;
    if (hits.length < 3) return;
    // longest run of consecutive angles
    const set = new Set(hits.map((h) => h.a));
    let bestStart = hits[0]!.a, bestLen = 0;
    for (const h of hits) {
      if (set.has((h.a + 35) % 36)) continue;
      let n = 0; while (set.has((h.a + n) % 36) && n < 36) n++;
      if (n > bestLen) { bestLen = n; bestStart = h.a; }
    }
    const run = [];
    for (let n = 0; n < bestLen; n++) run.push(hits.find((h) => h.a === (bestStart + n) % 36)!);
    const pts: Vec2[] = run.map((h) => [h.p[0] - h.out[0] * 16, h.p[1] - h.out[1] * 16]);
    if (pts.length >= 3) this.addStreet({ id: 'shore', name: 'Front Street', kind: 'lane', pts, width: 7, surface: 'boards' }, 0.9);
  }

  layoutFort(): void {
    const L = Number((this.s.street_plan.layout as Record<string, unknown>)?.palisade_square_m ?? 160);
    const h = L / 2;
    const ring: Vec2[] = [];
    const r = h - 26;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]] as Vec2[]) ring.push([this.cx + u * r, this.cz + v * r]);
    this.addStreet({ id: 'parade', name: 'Parade Road', kind: 'main', pts: ring, width: 8, surface: 'gravel' }, 1);
    this.addStreet({ id: 'gate_road', name: 'Gate Road', kind: 'cross', pts: [[this.cx - h - 20, this.cz], [this.cx + h + 20, this.cz]], width: 8, surface: 'dirt' }, 1.3);
    this.fortHalf = h;
  }
  fortHalf = 0;

  layoutEstate(arms: { c: Corridor; pts: Vec2[]; dir: Vec2 }[]): void {
    const drive = arms[0];
    const dir: Vec2 = drive ? drive.dir : [0, 1];
    this.estateDir = dir;
    const pts: Vec2[] = [[this.cx + dir[0] * 30, this.cz + dir[1] * 30], [this.cx + dir[0] * 160, this.cz + dir[1] * 160]];
    this.addStreet({ id: 'drive', name: 'The Drive', kind: 'main', pts, width: 10, surface: 'gravel' }, 1);
    const n: Vec2 = [dir[1], -dir[0]];
    const fc: Vec2 = [this.cx + dir[0] * 44, this.cz + dir[1] * 44];
    this.addStreet({ id: 'forecourt', name: 'Forecourt', kind: 'square', pts: [[fc[0] - n[0] * 40, fc[1] - n[1] * 40], [fc[0] + n[0] * 40, fc[1] + n[1] * 40]], width: 14, surface: 'gravel' }, 1);
  }
  estateDir: Vec2 = [0, 1];

  // ------------------------------------------------------------------ station and rail

  placeStation(raw: RawBuilding | undefined): void {
    const { s } = this;
    if (!s.has_station && !raw) return;
    let rails = this.ctx.corridorsNear(this.cx, this.cz, this.R + 60).filter((c) => c.kind === 'rail' && c.cls !== 'incline');
    if (!rails.length) rails = this.ctx.corridorsNear(this.cx, this.cz, this.R + 60).filter((c) => c.kind === 'rail');
    if (!rails.length) { this.warnings.push('has_station but no rail within the settlement radius'); return; }
    rails.sort((a, b) => closestOnPolyline(a.pts, this.anchor[0], this.anchor[1]).d - closestOnPolyline(b.pts, this.anchor[0], this.anchor[1]).d);
    if (this.ov?.stationRail) rails.sort((a, b) => (a.id === this.ov!.stationRail ? -1 : 0) - (b.id === this.ov!.stationRail ? -1 : 0));
    for (const rail of rails) if (this.tryStation(rail, raw)) return;
    this.warnings.push(`no room for the station beside ${rails.map((r) => r.id).join(', ')}`);
  }

  tryStation(rail: Corridor, raw: RawBuilding | undefined): boolean {
    const { s } = this;
    const arc = arcLengths(rail.pts);
    const cp = closestOnPolyline(rail.pts, this.anchor[0], this.anchor[1]);
    // the kit's rail_depot: long axis along the track, its own platform on the track side,
    // the near track 8.05 m from the depot's origin (meta.track_x_m). We turn it a quarter so its
    // street side faces town (options._yaw), and extend the platform with rail_platform pieces.
    const kind = raw?.kind ?? 'train_station';
    const w = 26.6, d = 12.8;
    const trackOff = rail.width >= 10 ? 2.25 : 0;
    const offsets = this.ov?.stationAt !== undefined ? [this.ov.stationAt] : [0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100, 125, -125, 150, -150, 180, -180];
    for (const off of offsets) {
      const at = pointAt(rail.pts, arc, cp.s + off);
      const tn = at.t;
      for (const sideSign of [1, -1]) {
        // side toward the anchor first
        const nx = tn[1], nz = -tn[0];
        const toward = (this.anchor[0] - at.p[0]) * nx + (this.anchor[1] - at.p[1]) * nz >= 0 ? 1 : -1;
        const side = toward * sideSign;
        const n: Vec2 = [nx * side, nz * side];
        const dist = trackOff + 8.05;
        const obb: OBB = { x: at.p[0] + n[0] * dist, z: at.p[1] + n[1] * dist, hw: w / 2, hd: d / 2, yaw: yawFacing(n[0], n[1]) };
        const plats: OBB[] = [-1, 1].map((e) => { const p = toWorld(at.p[0] + n[0] * (trackOff + 3.45), at.p[1] + n[1] * (trackOff + 3.45), obb.yaw, e * (w / 2 + 10.2), 0); return { x: p[0], z: p[1], hw: 10, hd: 1.9, yaw: obb.yaw }; });
        // stations may stand on the rail's embankment: base at the deck height, foundation below
        if (!this.fits(obb, { railMargin: -(rail.width / 2 - trackOff - 1.4), gap: 0.5, slope: 22, outside: true })) continue;
        const okPlats = plats.filter((p) => this.fits(p, { railMargin: -(rail.width / 2 - trackOff - 1.4), gap: 0.2, slope: 22, outside: true }));
        const deck = this.ctx.height(at.p[0], at.p[1]);
        const b = this.makeBuilding(kind, obb, { storeys: 1, street: null, rawName: raw?.name, entry: 'rail_depot' });
        b.options = { stationName: b.signText || upper(this.s.name), _yaw: -Math.PI / 2 };
        b.d = d;
        let lo = Infinity;
        for (const [x, z] of corners(obb)) lo = Math.min(lo, this.ctx.height(x, z));
        b.y = Math.max(b.y, deck); b.foundation = b.y - lo; b.door.y = b.y;
        this.occupy(obb, b.id, b.kind);
        for (const p of okPlats) {
          this.occupy(p, `${b.id}_platform`, 'platform');
          this.props.push({ entry: 'rail_platform', options: { length: 20, width: 3.6 }, seed: b.seed + 1, x: p.x, z: p.z, yaw: obb.yaw - Math.PI / 2, absY: b.y, collide: true, kind: 'platform' });
        }
        // water tower beside the track past the platform end (kit rail_water_tower: spout 4.55 m to the track)
        if (s.region === 'the_scorch' || /water stop|railway|railhead|mining|logging/.test(s.archetype) || s.population >= 300) {
          for (const along of [w / 2 + 25, -(w / 2 + 25), w / 2 + 34]) {
            const p = toWorld(at.p[0] + n[0] * (trackOff + 4.55 + 1.5), at.p[1] + n[1] * (trackOff + 4.55 + 1.5), obb.yaw, along, 0);
            const tw: OBB = { x: p[0], z: p[1], hw: 4, hd: 4, yaw: obb.yaw };
            if (this.fits(tw, { railMargin: -(rail.width / 2 - trackOff - 1.6), gap: 0.3 })) {
              this.occupy(tw, `${s.id}_water_tower`, 'water_tower');
              const wt = this.makeBuildingRecord('water_tower', tw, { storeys: 3, street: null, entry: 'rail_water_tower' });
              wt.options = { _yaw: -Math.PI / 2 };
              // the kit tower's origin sits 1.5 m back from its legs' centre toward the track side
              this.buildings.push(wt);
              this.reservePath(wt);
              break;
            }
          }
        }
        this.stationRail = { rail, s: cp.s + off, side };
        this.reservePath(b);
        return true;
      }
    }
    return false;
  }
  stationRail: { rail: Corridor; s: number; side: number } | null = null;

  reserveSiding(): void {
    const sd = this.ov?.siding;
    if (!sd) return;
    const rail = this.ctx.corridorsNear(this.cx, this.cz, this.R).find((c) => c.id === sd.rail);
    if (!rail) return;
    const cp = closestOnPolyline(rail.pts, this.cx, this.cz);
    const base = slice(rail.pts, cp.s + sd.from, cp.s + sd.to, 6);
    const off = rail.width / 2 + 3.2;
    const pts: Vec2[] = [];
    const arc = arcLengths(base);
    for (let i = 0; i < base.length; i++) {
      const t = pointAt(base, arc, arc[i]!).t;
      pts.push([base[i]![0] + t[1] * off * sd.side, base[i]![1] - t[0] * off * sd.side]);
    }
    this.reserve({ kind: 'siding', pts, width: 5, note: `siding beside ${rail.id}: keep clear for the track (the Courtesy parks here)` });
  }

  // ------------------------------------------------------------------ buildings

  nextId(kind: string): { id: string; n: number } {
    const n = this.kindCount.get(kind) ?? 0;
    this.kindCount.set(kind, n + 1);
    return { id: n === 0 ? `${this.s.id}_${kind}` : `${this.s.id}_${kind}_${n + 1}`, n };
  }

  makeBuildingRecord(kind: string, obb: OBB, o: { storeys?: number; street: string | null; interior?: boolean; paint?: string; style?: string; entry?: string; rawName?: string; stilts?: number }): BuildingPlan {
    const kd = kindDef(kind);
    const { id, n } = this.nextId(kind);
    const seed = Math.floor(hash01(id) * 1e6);
    const rng = new Prng(id);
    const storeys = Math.max(kd.storeys === 0 ? 0 : 1, o.storeys ?? kd.storeys);
    const names = kd.sign || kind === 'train_station' ? signFor(this.s, kind, n, kd.sign) : { name: o.rawName ?? (kind === 'house' ? 'House' : kind.replace(/_/g, ' ')), signText: '', signSub: '' };
    if (kind === 'train_station' && o.rawName) names.name = o.rawName;
    let entry = o.entry ?? kd.entry;
    if (kind === 'house' || kind === 'cabin') entry = o.entry ?? entry;
    const isTown = entry.startsWith('town_');
    const paint = o.paint ?? (kind === 'church' || kind === 'chapel' || kind === 'school' ? 'white' : rng.pick(this.rs.paints));
    const kitStyle = o.style ?? (kd.options?.style as string | undefined) ?? (kind === 'bank' ? 'hill_stone' : this.rs.kitStyle);
    const interior = o.interior ?? (this.enterable.has(kind) && n === 0 && ENTERABLE_KINDS.includes(kind));
    const options: Record<string, unknown> = { ...(kd.options ?? {}) };
    const front = kd.front ?? 0;
    if (isTown) {
      Object.assign(options, {
        width: +(obb.hw * 2 - 0.6).toFixed(2), depth: +Math.max(5, obb.hd * 2 - front - 0.4).toFixed(2), storeys: Math.max(1, storeys),
        style: kitStyle, paint, interior,
      });
      if (names.signText) { options.signText = names.signText; options.signSub = names.signSub; }
      if (kind === 'house') { delete options.width; delete options.depth; delete options.storeys; options.signText = ''; options.signSub = ''; }
    } else if (entry === 'rural_stilt_shack') {
      options.stiltH = o.stilts ?? 2.2;
    } else if (entry === 'city_grand_hotel' || entry === 'city_gentlemens_club' || entry === 'city_hospital') {
      if (names.signText) options.signText = names.signText;
    } else if (entry.startsWith('standin:')) {
      Object.assign(options, { w: obb.hw * 2, d: obb.hd * 2, storeys, style: this.rs.style, paint, signText: names.signText });
    }
    const g = this.ground(obb);
    const stilts = o.stilts ?? (isStilt(this.s.region) && entry !== 'rural_stilt_shack' && kd.storeys > 0 ? 1.6 : 0);
    const doorLocal = toWorld(obb.x, obb.z, obb.yaw, 0, -obb.hd - 0.6);
    const height = kd.storeys === 0 ? 1.5 : kind === 'water_tower' ? 11 : storeys * STOREY_H + (kd.roof === 'gable' || kd.roof === 'hip' ? 2.6 : kd.roof === 'spire' ? 12 : 1.6) + 0.4;
    const color = PAINT_HEX[this.rs.style === 'log' ? 'log' : this.rs.style === 'adobe' ? 'adobe' : this.rs.style === 'hill_stone' && kind !== 'house' ? 'stone' : paint] ?? 0xb09070;
    return {
      id, settlement: this.s.id, kind, services: this.s.services.includes(kind) ? [kind] : [], role: kd.role,
      name: names.name, signText: names.signText, signSub: names.signSub, entry, options, seed,
      x: obb.x, z: obb.z, yaw: obb.yaw, y: g.y + stilts, w: obb.hw * 2, d: obb.hd * 2, height, storeys,
      style: this.rs.style, color: kind === 'church' || kind === 'chapel' ? 0xf2eee4 : color, roofColor: this.rs.style === 'adobe' ? 0xb07a55 : rng.pick([0x6d5a4a, 0x7a3b2e, 0x5d6670, 0x8a7356]),
      roof: kd.roof, door: { x: doorLocal[0], y: g.y + stilts, z: doorLocal[1], yaw: obb.yaw, street: o.street }, interior, foundation: g.foundation, stilts,
      nightLit: hash01(id, 'lit'),
    };
  }

  makeBuilding(kind: string, obb: OBB, o: { storeys?: number; street: string | null; interior?: boolean; paint?: string; style?: string; entry?: string; rawName?: string }): BuildingPlan {
    const b = this.makeBuildingRecord(kind, obb, o);
    this.buildings.push(b);
    return b;
  }

  /** Lot rectangle on a street side at arc s. */
  lotAt(c: Cursor, s: number, w: number, d: number, setback: number, jitter = 0): OBB {
    const at = pointAt(c.street.pts, c.arc, s);
    const n: Vec2 = [at.t[1] * c.side, -at.t[0] * c.side];
    const off = c.street.width / 2 + setback + d / 2;
    let yaw = yawFacing(-n[0], -n[1]);
    if (jitter) yaw += jitter;
    return { x: at.p[0] + n[0] * off, z: at.p[1] + n[1] * off, hw: w / 2, hd: d / 2, yaw };
  }

  /** Put a building on the best free street-side lot. Returns null if the town is full. */
  placeOnStreets(kind: string, w: number, d: number, o: { house?: boolean; storeys?: number; entry?: string; interior?: boolean; rawName?: string; dataDist?: number }): BuildingPlan | null {
    const house = !!o.house;
    const organic = this.shape === 'camp' || this.shape === 'waterfront';
    const gapMin = house ? (organic ? 5 : 3) : organic ? 3 : 0.4;
    const gapMax = house ? (organic ? 12 : 7) : organic ? 8 : 1.6;
    let best: { c: Cursor; s: number; obb: OBB; score: number } | null = null;
    for (const c of this.cursors) {
      const total = c.arc.at(-1)!;
      const kindW = (house
        ? { main: 2.2, square: 3, cross: 1.15, side: 1, lane: 1, path: 1.05, avenue: 1, alley: 2, plaza: 3 }
        : { main: 1, square: 0.75, cross: 1.5, side: 2, lane: 1, path: 1.3, avenue: 1, alley: 3, plaza: 1 })[c.street.kind] ?? 2;
      const rng = new Prng(`${this.s.id}:${c.street.id}:${c.side}:${c.dir}:${Math.round(c.s)}`);
      const setback = house ? rng.range(1, organic ? 6 : 3.5) : organic ? rng.range(0.5, 3) : 0;
      const jitter = organic ? rng.range(-0.2, 0.2) : 0;
      let s = c.s + c.dir * (w / 2 + rng.range(gapMin, gapMax) * (c.s === c.start ? 0.5 : 1));
      let tries = 0;
      while (s >= 0 && s <= total && tries < 60) {
        const obb = this.lotAt(c, s, w, d, setback, jitter);
        // the end of a lot must not hang past the street's end
        if (s - w / 2 >= -1 && s + w / 2 <= total + 1 && this.fits(obb, { gap: house ? 1.5 : 0.5 })) {
          const dist = Math.hypot(obb.x - this.anchor[0], obb.z - this.anchor[1]);
          const score = dist * kindW;
          if (!best || score < best.score) best = { c, s, obb, score };
          // skip the blocked stretch next time (positions before this lot did not fit)
          if (tries > 0) c.s = s - c.dir * (w / 2 + gapMin);
          break;
        }
        s += c.dir * 2.5;
        tries++;
      }
      if (tries >= 60 || s < 0 || s > total) c.s = c.dir > 0 ? total + 1 : -1; // exhausted: park it
    }
    if (!best) return null;
    const b = this.makeBuilding(kind, best.obb, { storeys: o.storeys, street: best.c.street.id, entry: o.entry, interior: o.interior, rawName: o.rawName });
    this.occupy(best.obb, b.id, kind, house);
    best.c.s = best.s + best.c.dir * (w / 2);
    return b;
  }

  /** Place a building anywhere near the anchor, facing the nearest street (estates, yards, overflow). */
  placeLoose(kind: string, w: number, d: number, near: Vec2, o: { minR?: number; maxR?: number; entry?: string; outside?: boolean; water?: boolean; storeys?: number; faceTo?: Vec2 } = {}): BuildingPlan | null {
    const rng = new Prng(`${this.s.id}:loose:${kind}:${this.buildings.length}`);
    for (let i = 0; i < 160; i++) {
      const r = (o.minR ?? 0) + Math.sqrt(i / 160) * ((o.maxR ?? this.R * 0.9) - (o.minR ?? 0));
      const a = i * 2.39996 + rng.next() * 0.3;
      const x = near[0] + Math.sin(a) * r, z = near[1] - Math.cos(a) * r;
      // face the nearest street, or a given point
      let fx: number, fz: number;
      if (o.faceTo) { fx = o.faceTo[0] - x; fz = o.faceTo[1] - z; } else {
        let bd = Infinity; fx = this.cx - x; fz = this.cz - z;
        for (const st of this.streets) { const cp = closestOnPolyline(st.pts, x, z); if (cp.d < bd) { bd = cp.d; fx = cp.p[0] - x; fz = cp.p[1] - z; } }
      }
      const L = Math.hypot(fx, fz) || 1;
      const obb: OBB = { x, z, hw: w / 2, hd: d / 2, yaw: yawFacing(fx / L, fz / L) };
      if (!this.fits(obb, { gap: 2, outside: o.outside, water: o.water, slope: 3.5 })) continue;
      const door = toWorld(obb.x, obb.z, obb.yaw, 0, -obb.hd - 0.6);
      const st = this.nearestStreet(door[0], door[1]);
      if (st && st.d > st.street.width / 2 + 1.5 && !this.walkClear(door, st.p)) continue;
      const b = this.makeBuilding(kind, obb, { street: null, entry: o.entry, storeys: o.storeys });
      this.occupy(obb, b.id, kind, kind === 'house');
      this.reservePath(b);
      return b;
    }
    return null;
  }

  houseEntry(i: number): { entry: string; w: number; d: number } {
    const LOTS: Record<string, [number, number]> = {
      town_house_family: [10, 12], town_house_shotgun: [6, 14.5], town_house_cabin: [7, 9.5], town_house_fine: [12, 14.5], rural_log_cabin: [9, 9], rural_stilt_shack: [8, 13.5],
    };
    const rng = new Prng(`${this.s.id}:house:${i}`);
    let entry = rng.pick(this.rs.houses);
    if (this.s.population < 120 && entry === 'town_house_family') entry = 'town_house_cabin';
    const lot = LOTS[entry] ?? [10, 12];
    return { entry, w: lot[0], d: lot[1] };
  }

  // ------------------------------------------------------------------ run

  run(): SettlementPlan {
    const { s, ov } = this;
    this.layoutStreets();
    this.reserveSiding();
    const raw = (s.street_plan.buildings ?? []).slice();
    const dataDist = (b: RawBuilding) => (b.offset_m ? Math.hypot(b.offset_m[0], b.offset_m[1]) : 0);

    // 1. station by the real rail line
    const rawStation = raw.find((b) => b.kind === 'train_station' || b.kind === 'private_station');
    if (this.shape !== 'estate') this.placeStation(rawStation);

    // 2. pinned buildings
    for (const f of ov?.fixed ?? []) {
      const kd = kindDef(f.kind);
      const a = (f.faceDeg * Math.PI) / 180;
      const obb: OBB = { x: this.cx + f.x, z: this.cz + f.z, hw: (f.w ?? kd.lot[0]) / 2, hd: (f.d ?? kd.lot[1]) / 2, yaw: yawFacing(Math.sin(a), -Math.cos(a)) };
      if (!this.fits(obb, { gap: 0.5, outside: true, slope: 4 })) this.warnings.push(`fixed ${f.kind} does not fit at ${f.x},${f.z}`);
      const b = this.makeBuilding(f.kind, obb, { street: null, storeys: f.storeys });
      this.occupy(obb, b.id, f.kind);
    }
    for (const sl of ov?.slots ?? []) {
      const c = this.cursors.find((k) => k.street.id === sl.street && k.side === sl.side);
      if (!c) { this.warnings.push(`slot ${sl.kind}: no street ${sl.street}`); continue; }
      const kd = kindDef(sl.kind);
      const w = sl.w ?? kd.lot[0], d = sl.d ?? kd.lot[1];
      const obb = this.lotAt(c, sl.s, w, d, sl.setback ?? 0);
      if (!this.fits(obb, { gap: 0.3 })) this.warnings.push(`slot ${sl.kind} at ${sl.street}:${sl.s} does not fit (built anyway)`);
      const b = this.makeBuilding(sl.kind, obb, { street: sl.street, storeys: sl.storeys, interior: sl.interior, paint: sl.paint, style: sl.style });
      this.occupy(obb, b.id, sl.kind, sl.kind === 'house');
    }

    // 3. the services the settlement lists, then the data's other buildings, then houses
    const have = new Map<string, number>();
    for (const b of this.buildings) have.set(b.kind, (have.get(b.kind) ?? 0) + 1);
    const want: { kind: string; storeys?: number; name?: string; dist: number }[] = [];
    const counted = new Map<string, number>();
    for (const b of raw) {
      if (b.kind === 'train_station' || b.kind === 'private_station' || b.kind === 'house' || b.kind === 'cabin' || b.kind === 'stilt_house' || b.kind === 'tent') continue;
      const c = (counted.get(b.kind) ?? 0) + 1;
      counted.set(b.kind, c);
      if ((have.get(b.kind) ?? 0) >= c) continue;
      want.push({ kind: b.kind === 'hotel' && this.shape === 'estate' ? 'estate_house' : b.kind, storeys: b.storeys, name: b.name, dist: dataDist(b) });
    }
    for (const sv of s.services) {
      if (sv === 'train_station' && this.buildings.some((b) => b.kind === 'train_station')) continue;
      if (!want.some((w) => w.kind === sv) && !have.has(sv)) want.push({ kind: sv, dist: 999 });
    }
    const prio = (k: string) => { const i = SERVICE_PRIORITY.indexOf(k); return i < 0 ? SERVICE_PRIORITY.length : i; };
    want.sort((a, b) => (kindDef(a.kind).role === 'industry' ? 1 : 0) - (kindDef(b.kind).role === 'industry' ? 1 : 0) || a.dist - b.dist || prio(a.kind) - prio(b.kind) || a.kind.localeCompare(b.kind));

    if (this.shape === 'fort' && want.some((w) => w.kind === 'parade_ground')) {
      const spots: [number, number, number][] = [];
      for (const half of [20, 15, 11]) for (const [dx, dz] of [[0, 0], [0, -22], [0, 22], [-22, 0], [22, 0], [-18, -18], [18, 18], [18, -18], [-18, 18], [0, -30], [0, 30]]) spots.push([dx!, dz!, half]);
      for (const [dx, dz, half] of spots) {
        if (this.buildings.some((b) => b.kind === 'parade_ground')) break;
        const obb: OBB = { x: this.cx + dx, z: this.cz + dz, hw: half, hd: half * 0.8, yaw: 0 };
        if (!this.fits(obb, { gap: 1 })) continue;
        const b = this.makeBuilding('parade_ground', obb, { street: 'parade' });
        this.occupy(obb, b.id, b.kind);
        this.reservePath(b);
        break;
      }
      if (!this.buildings.some((b) => b.kind === 'parade_ground')) this.warnings.push('no room for the parade ground');
    }
    if (this.shape === 'estate') this.runEstate(want);
    else {
      for (const w of want) this.placeWanted(w);
    }

    // homes
    const homeKinds = ['house', 'cabin', 'stilt_house', 'tent'];
    let hi = 0;
    for (const b of raw) {
      if (!homeKinds.includes(b.kind)) continue;
      let entry: string, w: number, d: number;
      if (b.kind === 'house') ({ entry, w, d } = this.houseEntry(hi));
      else { const kd = kindDef(b.kind); entry = kd.entry; [w, d] = kd.lot; }
      hi++;
      const placed = this.placeOnStreets(b.kind, w, d, { house: true, entry, storeys: b.storeys });
      if (!placed && !this.placeLoose(b.kind, w, d, this.anchor, { entry, minR: 20 })) this.warnings.push(`no room for ${b.kind} #${hi}`);
    }

    // world-data building ids (story locations refer to them): first building of the kind with that name
    const used = new Set<BuildingPlan>();
    for (const rb of raw) {
      const id = (rb as RawBuilding & { id?: string }).id;
      if (!id) continue;
      const b = this.buildings.find((x) => !used.has(x) && x.kind === rb.kind && (!rb.name || x.name === rb.name || x.signText.toLowerCase().includes(rb.name.toLowerCase().split(' ')[0]!.replace(/'s$/, '')) ))
        ?? this.buildings.find((x) => !used.has(x) && x.kind === rb.kind);
      if (!b) { this.warnings.push(`world-data building ${id} (${rb.kind}) not placed`); continue; }
      used.add(b);
      for (const st of this.streets) if (st.id === `path_${b.id}`) st.id = `path_${id}`;
      if (b.door.street === `path_${b.id}`) b.door.street = `path_${id}`;
      b.id = id;
      if (rb.name && rb.name !== rb.kind.replace(/_/g, ' ')) b.name = rb.name;
    }
    this.footpaths();
    this.dress();
    for (const p of ov?.props ?? []) this.props.push({ ...p, x: this.cx + p.x, z: this.cz + p.z, seed: Math.floor(hash01(this.s.id, p.entry, p.x, p.z) * 1e6) });

    const plan: SettlementPlan = {
      id: s.id, name: s.name, region: s.region, centre: [this.cx, this.cz], elev: s.elev_m, radius: this.R, population: s.population,
      archetype: s.archetype, motto: s.motto, shape: this.shape, style: this.rs.style,
      streets: this.streets, buildings: this.buildings, props: this.props, lamps: this.lamps, chimneys: this.chimneys,
      reserved: this.reserved, warnings: this.warnings,
      stats: { lots: this.buildings.length, services: this.buildings.filter((b) => b.services.length).length, houses: this.buildings.filter((b) => b.role === 'house').length, props: this.props.length, planMs: 0 },
    };
    return plan;
  }

  placeWanted(w: { kind: string; storeys?: number; name?: string }): void {
    const kd = kindDef(w.kind);
    const [lw, ld] = kd.lot;
    if (w.kind === 'boat_dock') { this.placeDock(); return; }
    if (w.kind === 'parade_ground' && this.shape === 'fort') return; // placed first, see run()
    if (kd.role === 'industry' || kd.role === 'yard' || (kd.role === 'rail' && w.kind !== 'water_tower')) {
      // big yards and works: by the rail if there is one, else at the edge of town
      const near: Vec2 = this.stationRail ? pointAt(this.stationRail.rail.pts, arcLengths(this.stationRail.rail.pts), this.stationRail.s + 90).p : this.anchor;
      const b = this.placeLoose(w.kind, lw, ld, near, { minR: 0, maxR: this.R * 0.8, storeys: w.storeys })
        ?? this.placeLoose(w.kind, lw, ld, this.anchor, { minR: this.R * 0.3, maxR: this.R, storeys: w.storeys });
      if (!b) this.warnings.push(`no room for ${w.kind}`);
      return;
    }
    if (w.kind === 'water_tower') {
      if (this.buildings.some((b) => b.kind === 'water_tower')) return;
      if (!this.placeLoose('water_tower', 7, 7, this.anchor, { minR: 15, maxR: this.R * 0.6 })) this.warnings.push('no room for water_tower');
      return;
    }
    const b = this.placeOnStreets(w.kind, lw, ld, { storeys: w.storeys, rawName: w.name })
      ?? this.placeLoose(w.kind, lw, ld, this.anchor, { minR: 10, storeys: w.storeys });
    if (!b) this.warnings.push(`no room for ${w.kind}`);
  }

  placeDock(): void {
    if (!this.shore.length) {
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const dir: Vec2 = [Math.sin(a), -Math.cos(a)];
        for (let r = 15; r <= this.R * 1.15; r += 5) {
          const x = this.cx + dir[0] * r, z = this.cz + dir[1] * r;
          if (this.ctx.isWater(x, z)) { this.shore.push({ p: [x, z], out: dir }); break; }
        }
      }
    }
    const hits = this.shore;
    const ordered = hits.slice().sort((a, b) => Math.hypot(a.p[0] - this.anchor[0], a.p[1] - this.anchor[1]) - Math.hypot(b.p[0] - this.anchor[0], b.p[1] - this.anchor[1]));
    for (const h of ordered) {
      const len = 30;
      const obb: OBB = { x: h.p[0] + h.out[0] * (len / 2 - 4), z: h.p[1] + h.out[1] * (len / 2 - 4), hw: 3, hd: len / 2, yaw: yawFacing(-h.out[0], -h.out[1]) };
      if (!this.fits(obb, { water: true, gap: 1, slope: Infinity, outside: true })) continue;
      const b = this.makeBuilding('boat_dock', obb, { street: 'shore' });
      b.y = Math.max(this.ctx.height(h.p[0], h.p[1]), 0) + 0.6;
      b.door = { x: h.p[0] - h.out[0] * 2, y: b.y, z: h.p[1] - h.out[1] * 2, yaw: obb.yaw + Math.PI, street: null };
      this.occupy(obb, b.id, 'boat_dock');
      this.reservePath(b);
      return;
    }
    this.warnings.push('no water near: the boat dock stands as a landing shed on dry ground');
    const b = this.placeOnStreets('boat_dock', 8, 10, { entry: 'standin:shed' }) ?? this.placeLoose('boat_dock', 8, 10, this.anchor, { entry: 'standin:shed' });
    if (b) { b.entry = 'standin:shed'; b.options = { w: 8, d: 10, storeys: 1, signText: 'BOAT LANDING (DRY)' }; b.signText = 'BOAT LANDING (DRY)'; b.roof = 'gable'; b.height = 5; }
  }

  runEstate(want: { kind: string; storeys?: number }[]): void {
    const dir = this.estateDir;
    const yawHouse = yawFacing(dir[0], dir[1]);
    const n: Vec2 = [dir[1], -dir[0]];
    for (const w of want) {
      const kd = kindDef(w.kind);
      const [lw, ld] = kd.lot;
      if (w.kind === 'estate_house') {
        let obb: OBB = { x: this.cx - dir[0] * 6, z: this.cz - dir[1] * 6, hw: lw / 2, hd: ld / 2, yaw: yawHouse };
        for (let k = 0; k < 40 && !this.fits(obb, { gap: 1, slope: 6 }); k++) {
          const a = k * 2.39996, r = 8 + k * 3;
          obb = { ...obb, x: this.cx - dir[0] * 6 + Math.sin(a) * r, z: this.cz - dir[1] * 6 - Math.cos(a) * r };
        }
        if (!this.fits(obb, { gap: 1, slope: 6 })) this.warnings.push('estate_house: Harrowgate Hall overlaps a road');
        const b = this.makeBuilding('estate_house', obb, { street: 'forecourt', storeys: 4 });
        b.name = 'Harrowgate Hall'; b.landmark = 'harrowgate_hall';
        this.occupy(obb, b.id, b.kind);
        continue;
      }
      const sideways: Vec2 = this.buildings.length % 2 ? n : [-n[0], -n[1]];
      const near: Vec2 = [this.cx + sideways[0] * 110, this.cz + sideways[1] * 110];
      if (!this.placeLoose(w.kind, lw, ld, near, { minR: 0, maxR: this.R * 0.8, storeys: w.storeys })) this.warnings.push(`no room for ${w.kind}`);
    }
  }

  /** Is the straight walk from a door to a street point free of buildings? */
  walkClear(a: Vec2, b: Vec2): boolean {
    const x0 = Math.min(a[0], b[0]), z0 = Math.min(a[1], b[1]), x1 = Math.max(a[0], b[0]), z1 = Math.max(a[1], b[1]);
    for (const p of this.grid.query(x0 - 1, z0 - 1, x1 + 1, z1 + 1)) {
      if (p.kind === 'platform' || p.kind === 'graveyard') continue;
      if (segObbDist(a[0], a[1], b[0], b[1], { ...p.obb, hw: p.obb.hw - 0.5, hd: p.obb.hd - 0.5 }) === 0) return false;
    }
    return true;
  }

  /** A footpath from a building's door to the nearest street, kept clear of later lots. */
  reservePath(b: BuildingPlan): void {
    const st = this.nearestStreet(b.door.x, b.door.z);
    if (!st) return;
    if (st.d <= st.street.width / 2 + 1.5) { b.door.street = st.street.id; return; }
    const id = `path_${b.id}`;
    const pts: Vec2[] = [[b.door.x, b.door.z], st.p];
    this.streets.push({ id, name: 'Footpath', kind: 'path', pts, width: 2, surface: 'dirt' });
    this.addSegs(pts, 1.1, 'street');
    b.door.street = id;
  }

  /** Doors that are not on a street get a footpath to the nearest street. */
  footpaths(): void {
    for (const b of this.buildings) {
      if (b.door.street?.startsWith('path_')) continue;
      const st = this.nearestStreet(b.door.x, b.door.z);
      if (st && st.d <= st.street.width / 2 + 1.5) { b.door.street = st.street.id; continue; }
      if (!st) continue;
      const pts: Vec2[] = [[b.door.x, b.door.z], st.p];
      const id = `path_${b.id}`;
      this.streets.push({ id, name: 'Footpath', kind: 'path', pts, width: 2, surface: 'dirt' });
      b.door.street = id;
    }
  }

  nearestStreet(x: number, z: number): { street: StreetPlan; d: number; p: Vec2 } | null {
    let best: { street: StreetPlan; d: number; p: Vec2 } | null = null;
    for (const st of this.streets) {
      if (st.kind === 'path' && st.id.startsWith('path_')) continue;
      const cp = closestOnPolyline(st.pts, x, z);
      if (!best || cp.d - st.width / 2 < best.d - best.street.width / 2) best = { street: st, d: cp.d, p: cp.p };
    }
    return best;
  }

  // ------------------------------------------------------------------ dressing

  readonly lamps: { x: number; y: number; z: number }[] = [];
  readonly chimneys: { x: number; y: number; z: number }[] = [];

  prop(entry: string, x: number, z: number, yaw: number, kind: string, o: { options?: Record<string, unknown>; y?: number; collide?: boolean; check?: number; absY?: number } = {}): boolean {
    if (o.check !== undefined) {
      const obb: OBB = { x, z, hw: o.check, hd: o.check, yaw };
      if (!this.propFits(obb)) return false;
    }
    this.props.push({ entry, options: o.options, seed: Math.floor(hash01(this.s.id, entry, Math.round(x * 10), Math.round(z * 10)) * 1e6), x, z, yaw, y: o.y, absY: o.absY, collide: o.collide ?? true, kind });
    return true;
  }

  /** Small props: not in water, not on rails or roads, not inside buildings. */
  propFits(b: OBB, streetsOk = true): boolean {
    if (this.ctx.isWater(b.x, b.z)) return false;
    for (const sg of this.segs) {
      if (sg.c.kind === 'river' || sg.c.kind === 'canal') continue;
      const rail = sg.c.kind === 'rail' || sg.c.kind === 'streetcar';
      if (!rail && streetsOk) continue;
      if (segObbDist(sg.ax, sg.az, sg.bx, sg.bz, b) < sg.c.width / 2 + (rail ? 2.5 : 0.3)) return false;
    }
    for (const r of this.reserved) {
      if (r.kind === 'square') continue;
      for (let i = 1; i < r.pts.length; i++) if (segObbDist(r.pts[i - 1]![0], r.pts[i - 1]![1], r.pts[i]![0], r.pts[i]![1], b) < r.width / 2) return false;
    }
    const [x0, z0, x1, z1] = obbBounds(b);
    for (const p of this.grid.query(x0, z0, x1, z1)) if (obbOverlap(p.obb, b, 0.05)) return false;
    return true;
  }

  dress(): void {
    const { s } = this;
    const rng = new Prng(`${s.id}:dress`);
    const town = upper(s.name);

    // per building
    for (const b of this.buildings) {
      const kd = kindDef(b.kind);
      const yaw = b.yaw;
      const L = (lx: number, lz: number) => toWorld(b.x, b.z, yaw, lx, lz);
      if (kd.shop && b.role !== 'house') {
        // barrels, crates or sacks either side of the door, on the boardwalk edge
        const n = rng.int(0, 2);
        for (let i = 0; i < n; i++) {
          const lx = (i % 2 ? 1 : -1) * (b.w / 2 - 0.9 - rng.next() * 0.6);
          const [x, z] = L(lx, -b.d / 2 + 0.5);
          const entry = rng.pick(['prop_street_barrel', 'prop_street_crate', 'prop_street_barrel', 'prop_street_sack_pile', 'prop_street_crate_stack']);
          this.prop(entry, x, z, yaw + rng.range(-0.4, 0.4), 'clutter', { check: 0.45, y: 0 });
        }
      }
      if (b.kind === 'sheriff') {
        const [x, z] = L(b.w / 2 + 0.9, -b.d / 2 + 1.0);
        this.prop('prop_street_wanted_board', x, z, yaw, 'board', { check: 0.6, options: { posters: 4 } });
      }
      if (b.kind === 'saloon' || b.kind === 'hotel') {
        const [x, z] = L(-b.w / 2 - 1.2, -b.d / 2 + 0.8);
        this.prop('prop_street_bench', x, z, yaw, 'bench', { check: 0.7 });
      }
      if (b.kind === 'livery' || b.kind === 'stable') {
        // a corral behind
        for (const back of [b.d / 2 + 8, b.d / 2 + 9.5]) {
          const [x, z] = L(0, back);
          const obb: OBB = { x, z, hw: 6.5, hd: 6.5, yaw };
          if (this.fits(obb, { gap: 0.5, slope: 2.5, outside: true })) {
            this.occupy(obb, `${b.id}_corral`, 'corral');
            this.prop('prop_fence_corral', x, z, yaw, 'corral', { collide: true });
            const [tx, tz] = L(b.w / 2 + 1.4, -b.d / 2 + 0.8);
            this.prop('prop_street_water_trough', tx, tz, yaw, 'trough', { check: 0.8 });
            break;
          }
        }
      }
      if (b.role === 'house' && b.entry.startsWith('town_')) {
        // yard: outhouse and a washing line behind some houses
        if (rng.chance(0.5)) {
          const [x, z] = L(rng.range(-2, 2), b.d / 2 + 2.5);
          this.prop('prop_camp_laundry_line', x, z, yaw + rng.range(-0.3, 0.3), 'washing', { check: 1.2, collide: false });
        }
        if (rng.chance(0.35)) {
          const [x, z] = L(b.w / 2 - 1, b.d / 2 + 4.5);
          this.prop('rural_outhouse', x, z, yaw + Math.PI, 'outhouse', { check: 1.0 });
        }
      }
      if (['house', 'saloon', 'hotel', 'blacksmith', 'bakery', 'chop_house', 'cabin', 'stilt_house', 'doctor', 'school', 'boarding_house', 'general_store', 'cookhouse', 'still', 'sawmill', 'iron_works'].includes(b.kind)) {
        const [x, z] = L(b.w * 0.25, b.d * 0.2);
        this.chimneys.push({ x, y: b.y + b.height + 0.8, z });
      }
    }

    // along main streets: lamps, hitching rails between lots, parked wagons
    for (const st of this.streets) {
      if (!['main', 'square', 'cross'].includes(st.kind)) continue;
      const arc = arcLengths(st.pts);
      const total = arc.at(-1)!;
      const spacing = st.kind === 'main' ? 24 : 32;
      let side = 1;
      for (let sp = 8; sp < total - 4; sp += spacing) {
        const at = pointAt(st.pts, arc, sp);
        const n: Vec2 = [at.t[1] * side, -at.t[0] * side];
        const off = st.width / 2 - 0.5;
        const x = at.p[0] + n[0] * off, z = at.p[1] + n[1] * off;
        if (this.doorNear(x, z, 2.2)) { side = -side; continue; }
        if (this.prop('prop_street_oil_lamp', x, z, yawFacing(-n[0], -n[1]), 'lamp', { check: 0.3 })) {
          this.lamps.push({ x: x - n[0] * 0.0, y: this.ctx.height(x, z) + 3.1, z });
        }
        side = -side;
      }
      if (st.kind !== 'main') continue;
      // hitching rails and troughs between doors; wagons parked along the edge
      for (let sp = 14; sp < total - 10; sp += rng.range(16, 26)) {
        const at = pointAt(st.pts, arc, sp);
        const sd = rng.chance(0.5) ? 1 : -1;
        const n: Vec2 = [at.t[1] * sd, -at.t[0] * sd];
        const off = st.width / 2 - 1.6;
        const x = at.p[0] + n[0] * off, z = at.p[1] + n[1] * off;
        if (this.doorNear(x, z, 2.5)) continue;
        const yaw = yawFacing(-n[0], -n[1]);
        if (rng.chance(0.55)) this.prop('prop_street_hitching_rail', x, z, yaw, 'hitch', { check: 1.4 });
        else this.prop('prop_street_water_trough', x, z, yaw, 'trough', { check: 1.0 });
      }
      const wagons = Math.min(4, 1 + Math.floor(s.population / 300));
      for (let i = 0; i < wagons; i++) {
        const sp = total * (0.2 + 0.6 * rng.next());
        const at = pointAt(st.pts, arc, sp);
        const sd = rng.chance(0.5) ? 1 : -1;
        const n: Vec2 = [at.t[1] * sd, -at.t[0] * sd];
        const off = st.width / 2 - 3.6;
        const x = at.p[0] + n[0] * off, z = at.p[1] + n[1] * off;
        const yaw = yawFacing(at.t[0], at.t[1]) + (rng.chance(0.5) ? Math.PI : 0);
        if (this.doorNear(x, z, 3)) continue;
        const entry = rng.pick(['vehicle_buckboard', 'vehicle_farm_wagon', 'vehicle_freight_wagon', 'vehicle_buckboard', 'vehicle_covered_wagon']);
        const obb: OBB = { x, z, hw: 1.2, hd: 2.8, yaw };
        if (this.propFits(obb)) { this.prop(entry, x, z, yaw, 'wagon'); this.occupy(obb, `wagon_${i}`, 'wagon'); }
      }
    }

    // a well or a pump at the heart of town (or on the green)
    {
      const c = this.squareGreen ? [this.squareGreen.x, this.squareGreen.z] as Vec2 : this.anchor;
      const main = this.streets.find((st) => st.kind === 'main' || st.kind === 'lane') ?? this.streets[0];
      let placed = false;
      if (this.squareGreen) {
        placed = this.prop(s.population > 400 ? 'prop_street_well' : 'prop_street_hand_pump', c[0] + 6, c[1], 0, 'well', { check: 1 });
        this.prop('prop_street_flagpole', c[0] - 8, c[1] + 2, 0, 'flag', { check: 0.5 });
        this.prop('prop_street_bench', c[0], c[1] + 8, Math.PI, 'bench', { check: 0.8 });
        this.prop('prop_street_notice_board', c[0] - 4, c[1] - 7, 0, 'board', { check: 0.8 });
      }
      if (!placed && main) {
        const arc = arcLengths(main.pts);
        const cp = closestOnPolyline(main.pts, c[0], c[1]);
        for (const ds of [0, 10, -10, 20, -20, 30, -30]) {
          const at = pointAt(main.pts, arc, cp.s + ds);
          for (const sd of [1, -1]) {
            const n: Vec2 = [at.t[1] * sd, -at.t[0] * sd];
            const x = at.p[0] + n[0] * (main.width / 2 + 1.5), z = at.p[1] + n[1] * (main.width / 2 + 1.5);
            if (this.doorNear(x, z, 3)) continue;
            if (this.prop(s.region === 'the_scorch' || s.population < 200 ? 'prop_street_hand_pump' : 'prop_street_well', x, z, 0, 'well', { check: 1.1 })) { placed = true; break; }
          }
          if (placed) break;
        }
      }
    }

    // fort: palisade and blockhouses
    if (this.shape === 'fort') {
      const h = this.fortHalf;
      const step = 8;
      for (const [ax, az, bx, bz] of [[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]]) {
        const L = Math.hypot(bx! - ax!, bz! - az!);
        for (let d = step / 2; d < L; d += step) {
          const x = this.cx + ax! + ((bx! - ax!) * d) / L, z = this.cz + az! + ((bz! - az!) * d) / L;
          if (Math.abs(z - this.cz) < 6 && Math.abs(Math.abs(x - this.cx) - h) < 1) continue; // gates east and west
          this.prop('standin:palisade', x, z, Math.atan2(bx! - ax!, bz! - az!) + Math.PI / 2, 'palisade', { options: { length: step } });
        }
      }
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.prop('standin:blockhouse', this.cx + u! * h, this.cz + v! * h, Math.PI / 4, 'blockhouse');
      this.prop('prop_street_flagpole', this.cx, this.cz, 0, 'flag', { check: 0.5 });
    }

    // estate: a fountain and hedges in the formal garden
    if (this.shape === 'estate') {
      const d = this.estateDir;
      for (let i = 0; i < 6; i++) {
        const n: Vec2 = [d[1], -d[0]];
        for (const sd of [1, -1]) {
          const x = this.cx - d[0] * (40 + i * 14) + n[0] * sd * 18, z = this.cz - d[1] * (40 + i * 14) + n[1] * sd * 18;
          const obb: OBB = { x, z, hw: 1, hd: 5, yaw: yawFacing(d[0], d[1]) };
          if (this.propFits(obb)) this.prop('standin:hedge', x, z, obb.yaw, 'hedge', { options: { length: 10 } });
        }
      }
      this.prop('standin:fountain', this.cx + d[0] * 44, this.cz + d[1] * 44, 0, 'fountain', { check: 3 });
    }

    this.townSigns(town);
    this.graveyard();
  }

  doorNear(x: number, z: number, r: number): boolean {
    for (const b of this.buildings) if (Math.hypot(b.door.x - x, b.door.z - z) < r) return true;
    return false;
  }

  /** The town-limit sign on every road in: name, motto, population. */
  townSigns(_town: string): void {
    const text = townLimitText(this.s, this.ov?.popSign);
    const rSign = Math.min(this.R * 0.92, this.R - 10);
    const roads = this.ctx.corridorsNear(this.cx, this.cz, this.R + 20).filter((c) => c.kind === 'road');
    for (const c of roads) {
      for (let i = 1; i < c.pts.length; i++) {
        const a = c.pts[i - 1]!, b = c.pts[i]!;
        const da = Math.hypot(a[0] - this.cx, a[1] - this.cz), db = Math.hypot(b[0] - this.cx, b[1] - this.cz);
        if ((da - rSign) * (db - rSign) > 0) continue;
        const t = (rSign - da) / (db - da);
        const p: Vec2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        // inbound direction (toward town)
        let dx = b[0] - a[0], dz = b[1] - a[1];
        if (db > da) { dx = -dx; dz = -dz; }
        const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        // on the traveller's right, facing them
        const right: Vec2 = [-dz, dx];
        const off = c.width / 2 + 2.2;
        const x = p[0] + right[0] * off, z = p[1] + right[1] * off;
        if (this.props.some((q) => q.kind === 'town_sign' && Math.hypot(q.x - x, q.z - z) < 30)) continue;
        this.prop('prop_street_town_limit_sign', x, z, yawFacing(-dx, -dz), 'town_sign', { options: text, check: 0.3 });
      }
    }
  }

  graveyard(): void {
    if (this.shape === 'estate' || this.shape === 'city') return;
    const rng = new Prng(`${this.s.id}:graves`);
    const W = this.s.population > 400 ? 22 : 14, D = this.s.population > 400 ? 16 : 11;
    const spots: Vec2[] = [];
    if (this.ov?.graveyard) spots.push(this.ov.graveyard);
    for (let i = 0; i < 48; i++) {
      const a = i * 2.39996 + 0.7;
      const r = this.R * (0.72 + 0.35 * (i / 48));
      spots.push([this.cx + Math.sin(a) * r, this.cz - Math.cos(a) * r]);
    }
    for (const sp of spots) {
      const yaw = yawFacing(this.cx - sp[0], this.cz - sp[1]);
      const obb: OBB = { x: sp[0], z: sp[1], hw: W / 2 + 1, hd: D / 2 + 1, yaw };
      if (!this.fits(obb, { outside: true, gap: 2, slope: 2.5, roadMargin: 4 })) continue;
      this.occupy(obb, `${this.s.id}_graveyard`, 'graveyard');
      this.reserve({ kind: 'graveyard', pts: [toWorld(obb.x, obb.z, yaw, -W / 2, 0), toWorld(obb.x, obb.z, yaw, W / 2, 0)], width: D, note: 'graveyard' });
      // iron fence on four sides, gate on the front
      const seg = 3;
      const edges: [number, number, number, number][] = [[-W / 2, -D / 2, W / 2, -D / 2], [W / 2, -D / 2, W / 2, D / 2], [W / 2, D / 2, -W / 2, D / 2], [-W / 2, D / 2, -W / 2, -D / 2]];
      for (const [ax, az, bx, bz] of edges) {
        const L = Math.hypot(bx - ax, bz - az);
        for (let d = seg / 2; d < L; d += seg) {
          const lx = ax + ((bx - ax) * d) / L, lz = az + ((bz - az) * d) / L;
          if (az === -D / 2 && bz === -D / 2 && Math.abs(lx) < 1.6) continue; // gate gap
          const [x, z] = toWorld(obb.x, obb.z, yaw, lx, lz);
          this.prop(this.s.population > 400 ? 'prop_fence_cemetery_iron' : 'prop_fence_picket', x, z, yaw + Math.atan2(bx - ax, bz - az) + Math.PI / 2, 'fence', { collide: true, options: { length: seg } });
        }
      }
      const rows = Math.floor((D - 3) / 2.6), cols = Math.floor((W - 3) / 2.2);
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rng.chance(0.3)) continue;
          const [x, z] = toWorld(obb.x, obb.z, yaw, -W / 2 + 2 + c * 2.2, -D / 2 + 2.6 + r * 2.6);
          const wood = this.s.population < 300 || rng.chance(0.4);
          const ep = EPITAPHS[(k + Math.floor(rng.next() * EPITAPHS.length)) % EPITAPHS.length]!;
          if (wood) this.prop('prop_yard_wooden_cross', x, z, yaw + rng.range(-0.15, 0.15), 'grave', { collide: false, options: rng.chance(0.2) ? { hat: true } : {} });
          else this.prop('prop_yard_headstone', x, z, yaw + rng.range(-0.08, 0.08), 'grave', { collide: false, options: { shape: rng.pick(['square', 'cross', 'obelisk', 'board']), epitaph: ep } });
          k++;
        }
      }
      return;
    }
    this.warnings.push('no room for a graveyard');
  }
}

/** Quick self-check helpers the tests and the lab share. */
export function doorReach(plan: SettlementPlan, b: BuildingPlan): number {
  const st = plan.streets.find((s) => s.id === b.door.street);
  if (!st) return Infinity;
  return closestOnPolyline(st.pts, b.door.x, b.door.z).d - st.width / 2;
}

export function buildingObb(b: BuildingPlan): OBB { return { x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, yaw: b.yaw }; }
export { pointObbDist };
export type { KindDef };
