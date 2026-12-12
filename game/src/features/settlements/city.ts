/**
 * GRAND TERMINUS: the city planner. Pure and deterministic, like the town planner, but city-shaped:
 *
 *  1. The 32 landmarks from the world data are placed individually first (bridges across the river,
 *     Union Station along the main line, the wheel facing the lagoon...).
 *  2. Every district gets its own street grid from its rules (axis, block size, street and avenue
 *     widths), clipped to the district polygon, cut where it meets water, landmarks or rail.
 *  3. The district buildings the data lists (257) are placed at their data position when the lot is free,
 *     else on the nearest free lot along the nearest street.
 *  4. Every street side is then filled lot by lot from the district's kinds and lot sizes, so blocks read
 *     as solid city. Services the settlement lists that no building provides yet are given to fill
 *     buildings near the centre (a tailor, a gunsmith, a barber...).
 *  5. Streetcars, market stalls, piers, chimneys and lamps.
 */
import {
  arcLengths, centroid, closestOnPolyline, corners, Grid2, hash01, obbBounds, obbOverlap, pointAt, pointInPolygon, Prng,
  segObbDist, toWorld, yawFacing, type OBB, type Vec2,
} from './geom';
import { signFor } from './names';
import type { BuildingPlan, PropPlan, ReservedPlan, SettlementPlan, StreetPlan } from './types';
import type { Corridor, PlanContext, RawDistrict, RawGrandTerminus, RawLandmark, RawSettlement } from './worldData';

interface CityKind { entry: string; roof: BuildingPlan['roof']; color: number; options?: Record<string, unknown>; role?: BuildingPlan['role']; sign?: string }

const BRICK = [0x8e4a36, 0x7a4632, 0xb79a6a, 0x9a5a40, 0xa4826a];
/** City building kinds -> kit entries. city_block takes width/depth/storeys; the others have fixed sizes. */
const CK: Record<string, CityKind> = {
  tenement: { entry: 'city_tenement', roof: 'flat', color: 0x8e4a36 },
  saloon: { entry: 'city_block', roof: 'flat', color: 0x7a4632, options: { groundFloor: 'saloon' }, sign: 'SALOON' },
  chop_house: { entry: 'city_block', roof: 'flat', color: 0x8e4a36, options: { groundFloor: 'shop' }, sign: 'CHOP HOUSE' },
  laundry: { entry: 'city_block', roof: 'flat', color: 0x9a5a40, options: { groundFloor: 'shop' }, sign: 'LAUNDRY' },
  pawn_shop: { entry: 'city_block', roof: 'flat', color: 0x7a4632, options: { groundFloor: 'shop' }, sign: 'PAWN' },
  market_hall: { entry: 'city_market_hall', roof: 'gable', color: 0x9a5a40 },
  stall: { entry: 'prop_street_market_stall', roof: 'tent', color: 0xd9c9a0 },
  livery: { entry: 'town_livery', roof: 'gable', color: 0x9c3b2b, sign: 'CITY LIVERY' },
  feed_store: { entry: 'city_block', roof: 'flat', color: 0xb79a6a, options: { groundFloor: 'shop', storeys: 2 }, sign: 'FEED & SEED' },
  butcher: { entry: 'city_block', roof: 'flat', color: 0x8e4a36, options: { groundFloor: 'shop', storeys: 2 }, sign: 'BUTCHER' },
  grocer: { entry: 'city_block', roof: 'flat', color: 0xa4826a, options: { groundFloor: 'shop', storeys: 2 }, sign: 'GROCER' },
  bank: { entry: 'city_block', roof: 'flat', color: 0xc8c0b0, options: { groundFloor: 'bank', material: 'stone' }, sign: 'SAVINGS BANK' },
  office_block: { entry: 'city_block', roof: 'flat', color: 0xb79a6a, options: { groundFloor: 'office', material: 'brick_yellow' }, sign: 'OFFICES' },
  insurance_house: { entry: 'city_block', roof: 'flat', color: 0xc8c0b0, options: { groundFloor: 'office', material: 'stone', roof: 'mansard' }, sign: 'INSURANCE' },
  club: { entry: 'city_gentlemens_club', roof: 'flat', color: 0xc8c0b0 },
  hotel: { entry: 'city_block', roof: 'flat', color: 0xa4826a, options: { groundFloor: 'office', roof: 'mansard' }, sign: 'HOTEL' },
  civic_hall: { entry: 'city_block', roof: 'flat', color: 0xc8c0b0, options: { groundFloor: 'office', material: 'stone' }, sign: 'CIVIC HALL', role: 'civic' },
  church: { entry: 'town_church', roof: 'spire', color: 0xc8c0b0, role: 'civic', options: { style: 'hill_stone' } },
  mansion: { entry: 'city_mansion_townhouse', roof: 'hip', color: 0x9a5a40, role: 'house' },
  carriage_house: { entry: 'rural_small_barn', roof: 'gable', color: 0x9c3b2b },
  gazebo: { entry: 'standin:gazebo', roof: 'dome', color: 0xeeeadf },
  warehouse: { entry: 'city_warehouse', roof: 'flat', color: 0x7a4632, role: 'industry' },
  chandlery: { entry: 'city_block', roof: 'flat', color: 0x8e4a36, options: { groundFloor: 'shop', storeys: 3 }, sign: 'CHANDLERY' },
  sailors_home: { entry: 'city_block', roof: 'flat', color: 0x9a5a40, options: { groundFloor: 'plain', storeys: 3 }, sign: "SAILORS' HOME" },
  fish_market: { entry: 'city_market_hall', roof: 'gable', color: 0x9a5a40, sign: 'FISH MARKET' },
  factory: { entry: 'city_factory', roof: 'gable', color: 0x7a4632, role: 'industry' },
  foundry: { entry: 'city_factory', roof: 'gable', color: 0x6a3a2a, role: 'industry', options: { stacks: 3 } },
  gasworks: { entry: 'city_gasworks_tank', roof: 'dome', color: 0x6d6a66, role: 'industry' },
  chimney: { entry: 'standin:chimney', roof: 'none', color: 0x7a4632, role: 'industry' },
  pavilion: { entry: 'city_expo_pavilion_villa', roof: 'dome', color: 0xf2eee4 },
  kiosk: { entry: 'standin:kiosk', roof: 'dome', color: 0xf2eee4 },
  bandstand: { entry: 'city_expo_bandstand', roof: 'dome', color: 0xf2eee4 },
  freight_shed: { entry: 'city_warehouse', roof: 'gable', color: 0x7a4632, role: 'rail' },
  engine_shed: { entry: 'standin:engine_shed', roof: 'gable', color: 0x6a3a2a, role: 'rail' },
  coal_tipple: { entry: 'standin:tipple', roof: 'gable', color: 0x4a4440, role: 'rail' },
  sand_house: { entry: 'standin:shed', roof: 'gable', color: 0x8a7356, role: 'rail' },
  yard_office: { entry: 'standin:shed', roof: 'gable', color: 0x9c3b2b, role: 'rail' },
};

/** Kits that take explicit width/depth (others have a fixed footprint the lot must hold). */
const SIZE_KNOWN: Record<string, [number, number]> = {
  city_tenement: [12.5, 16.5], city_market_hall: [23, 41], city_gentlemens_club: [17, 19], city_mansion_townhouse: [14, 18], city_mansion_turreted: [31, 23],
  city_mansion_absurd: [42, 28], city_warehouse: [21, 25], city_factory: [38, 46], city_gasworks_tank: [40, 34], rural_small_barn: [11.5, 10.5],
  town_livery: [13, 18.5], town_church: [10, 18], city_expo_pavilion_villa: [30, 24], city_expo_bandstand: [12, 12], prop_street_market_stall: [3, 2],
};

/** Footprints of the kit's landmark models (measured), so a landmark's lot holds its model. */
const KIT_FP: Record<string, [number, number]> = {
  city_city_hall: [60, 26], city_opera_house: [34, 36], city_bank_hq: [22, 24], city_grand_hotel: [26, 20], city_customs_house: [24, 18],
  city_newspaper_tower: [14, 16], city_department_store: [28, 22], city_police_hq: [20, 18], city_gentlemens_club: [16, 18], city_lighthouse: [8.4, 13.2],
  city_expo_hall: [110, 49], city_expo_wheel: [32, 21.4], city_expo_gate: [52, 4], city_expo_pavilion_tiered: [14, 15.4], city_mansion_absurd: [41, 27],
  city_factory: [37, 45], city_gasworks_tank: [39, 33],
};
/** The kit's observation wheel is 52.6 m; the world data says 70 m. Scale it up rather than rebuild it. */
const KIT_SCALE: Record<string, number> = { city_expo_wheel: 70 / 52.6 };

interface LandmarkKind { entry: string; roof: BuildingPlan['roof']; color: number; height: number; options?: Record<string, unknown> }
const LANDMARK: Record<string, (l: RawLandmark) => LandmarkKind> = {
  station: (l) => ({ entry: l.id.includes('spite') ? 'standin:depot_city' : 'standin:union_station', roof: 'gable', color: 0xb79a6a, height: l.id.includes('spite') ? 49 : 48 }),
  roundhouse: () => ({ entry: 'standin:roundhouse', roof: 'flat', color: 0x8e4a36, height: 12 }),
  office: (l) => l.storeys >= 6 ? ({ entry: 'standin:office_tower', roof: 'flat', color: 0xc8b89a, height: 40 }) : ({ entry: 'city_block', roof: 'flat', color: 0x5d6670, height: l.storeys * 3.8 + 2, options: { groundFloor: 'office', material: 'stone' } }),
  hall: () => ({ entry: 'city_expo_hall', roof: 'dome', color: 0xf2eee4, height: 45 }),
  attraction: () => ({ entry: 'city_expo_wheel', roof: 'none', color: 0xc9a227, height: 70 }),
  pavilion: () => ({ entry: 'city_expo_pavilion_tiered', roof: 'dome', color: 0xf2eee4, height: 18 }),
  tower: () => ({ entry: 'standin:electric_tower', roof: 'spire', color: 0xeeeadf, height: 60 }),
  gate: () => ({ entry: 'city_expo_gate', roof: 'flat', color: 0xf2eee4, height: 14 }),
  bank: () => ({ entry: 'city_bank_hq', roof: 'flat', color: 0xc8c0b0, height: 18 }),
  exchange: () => ({ entry: 'city_block', roof: 'flat', color: 0xc8c0b0, height: 17, options: { groundFloor: 'office', material: 'stone', roof: 'mansard', storeys: 4 } }),
  theatre: () => ({ entry: 'city_opera_house', roof: 'flat', color: 0xc8b89a, height: 20 }),
  civic: (l) => ({ entry: l.id === 'city_hall' ? 'city_city_hall' : l.id === 'customs_house' ? 'city_customs_house' : 'city_police_hq', roof: 'flat', color: 0xc8c0b0, height: l.id === 'city_hall' ? 34 : 16 }),
  bridge: () => ({ entry: 'standin:bridge', roof: 'none', color: 0x6d6a66, height: 4 }),
  hotel: () => ({ entry: 'city_grand_hotel', roof: 'flat', color: 0xa4826a, height: 26 }),
  club: () => ({ entry: 'city_gentlemens_club', roof: 'flat', color: 0xc8c0b0, height: 15 }),
  mansion: () => ({ entry: 'city_mansion_absurd', roof: 'dome', color: 0xb79a6a, height: 20 }),
  lighthouse: () => ({ entry: 'city_lighthouse', roof: 'spire', color: 0xeeeadf, height: 30 }),
  factory: (l) => ({ entry: l.id.includes('gasworks') ? 'city_gasworks_tank' : 'city_factory', roof: l.id.includes('gasworks') ? 'dome' : 'gable', color: 0x6a3a2a, height: l.id.includes('gasworks') ? 26 : 14, options: l.id.includes('gasworks') ? {} : { stacks: 3 } }),
  newspaper: () => ({ entry: 'city_newspaper_tower', roof: 'flat', color: 0x8e4a36, height: 24 }),
  church: () => ({ entry: 'standin:cathedral', roof: 'spire', color: 0xc8c0b0, height: 55 }),
  department_store: () => ({ entry: 'city_department_store', roof: 'flat', color: 0x5d6670, height: 22 }),
  museum: () => ({ entry: 'city_block', roof: 'flat', color: 0x9c3b2b, height: 13, options: { groundFloor: 'shop', storeys: 3 } }),
  wharf: () => ({ entry: 'standin:dock', roof: 'none', color: 0x8a7356, height: 1 }),
  shop: () => ({ entry: 'city_block', roof: 'flat', color: 0x8e4a36, height: 13, options: { groundFloor: 'shop', storeys: 3 } }),
  park: () => ({ entry: 'city_expo_bandstand', roof: 'none', color: 0x6f8c3a, height: 0 }),
  locomotive: () => ({ entry: 'rail_loco_consolidation', roof: 'none', color: 0x1e3a2e, height: 4 }),
  elevator: () => ({ entry: 'standin:grain_elevator', roof: 'gable', color: 0x9a8a70, height: 35 }),
};

/** Services the city must show, given to fill buildings that need a sign. */
const CITY_SERVICE_SIGNS: Record<string, [string, string]> = {
  barber: ['TONSORIAL PARLOUR', 'SHAVES WHILE YOU WORRY'], blacksmith: ['FARRIER & SMITH', 'HORSES SHOD. MOTORS NOT YET.'],
  doctor: ['PHYSICIAN', 'MOST PATIENTS RECOVER'], fence: ['PAWNBROKER', 'NO QUESTIONS. NO RECEIPTS.'],
  general_store: ['DRY GOODS', 'WE HAVE MOST THINGS'], gunsmith: ['GUNSMITH', 'REPAIRS. ENGRAVING. REGRETS.'],
  tailor: ['SLOANE & SONS, TAILORS', 'EVERYTHING SHOWS IN THE INSEAM'], post_office: ['POST OFFICE', 'LETTERS ARRIVE EVENTUALLY'],
  saloon: ['THE THIRSTY PISTON', 'MIND THE PISTON'], hotel: ['HOTEL MODEST', 'CHEAPER THAN THE OSTENTATIOUS'],
  stable: ['CITY LIVERY', 'HAY BY THE BALE'], sheriff: ['CITY MARSHAL', 'POLICE NEXT DOOR. ASK THEM.'],
  police_station: ['POLICE', 'WE NEVER NAP EITHER'], fire_station: ['FIRE COMPANY NO. 1', 'WE WILL GET THERE'],
  telegraph_exchange: ['TELEGRAPH EXCHANGE', 'WORDS BY THE WORD'], fish_market: ['FISH MARKET', 'FRESH TODAY. OR YESTERDAY.'],
};
/** Landmark kinds that provide a service. */
const LANDMARK_SERVICES: Record<string, string[]> = {
  grand_terminus_union_station: ['train_station'], first_territorial_bank: ['bank'], courthouse_and_jail: ['courthouse', 'sheriff'],
  customs_house: ['customs_house'], bunting_and_sons_emporium: ['department_store', 'general_store'], professor_quills_dime_museum_of_probable_wonders: ['dime_museum'],
  terminus_opera_house: ['opera_house'], territorial_stock_and_cattle_exchange: ['stock_exchange'], the_terminus_daily_exaggerator: ['newspaper'],
  st_penelopes_cathedral: ['church'], the_ostentatious_hotel: ['hotel'],
};

export function planCity(s: RawSettlement, gt: RawGrandTerminus, ctx: PlanContext): SettlementPlan {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const C = new CityPlanner(s, gt, ctx);
  const plan = C.run();
  plan.stats.planMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return plan;
}

class CityPlanner {
  readonly streets: StreetPlan[] = [];
  readonly buildings: BuildingPlan[] = [];
  readonly props: PropPlan[] = [];
  readonly reserved: ReservedPlan[] = [];
  readonly warnings: string[] = [];
  readonly grid = new Grid2<{ obb: OBB; id: string }>(40);
  readonly segGrid = new Grid2<{ ax: number; az: number; bx: number; bz: number; half: number; what: 'rail' | 'road' | 'street' | 'water' }>(32);
  readonly lamps: { x: number; y: number; z: number }[] = [];
  readonly chimneys: { x: number; y: number; z: number }[] = [];
  readonly counts = new Map<string, number>();
  readonly cx: number; readonly cz: number;
  readonly corridors: Corridor[];

  constructor(readonly s: RawSettlement, readonly gt: RawGrandTerminus, readonly ctx: PlanContext) {
    [this.cx, this.cz] = s.centre;
    this.corridors = ctx.corridorsNear(this.cx, this.cz, s.radius_m + 300);
    for (const c of this.corridors) {
      if (c.kind === 'river' || c.kind === 'canal') continue;
      this.addSegs(c.pts, c.width / 2, c.kind === 'road' ? 'road' : 'rail');
    }
  }

  addSegs(pts: readonly Vec2[], half: number, what: 'rail' | 'road' | 'street' | 'water'): void {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
      this.segGrid.insert({ ax, az, bx, bz, half, what }, Math.min(ax, bx) - half, Math.min(az, bz) - half, Math.max(ax, bx) + half, Math.max(az, bz) + half);
    }
  }

  fits(b: OBB, o: { water?: boolean; gap?: number; railMargin?: number; roadMargin?: number; streets?: boolean } = {}): boolean {
    if (!o.water) {
      if (this.ctx.isWater(b.x, b.z)) return false;
      for (const [x, z] of corners(b)) if (this.ctx.isWater(x, z)) return false;
    }
    const [x0, z0, x1, z1] = obbBounds(b);
    const railM = o.railMargin ?? 2.5, roadM = o.roadMargin ?? 0.5;
    for (const sg of this.segGrid.query(x0 - 14, z0 - 14, x1 + 14, z1 + 14)) {
      if (sg.what === 'street' && o.streets === false) continue;
      const need = sg.what === 'rail' ? sg.half + railM : sg.what === 'road' ? sg.half + roadM : sg.half - 0.05;
      if (segObbDist(sg.ax, sg.az, sg.bx, sg.bz, b) < need) return false;
    }
    const gap = o.gap ?? 0.3;
    for (const p of this.grid.query(x0 - gap, z0 - gap, x1 + gap, z1 + gap)) if (obbOverlap(p.obb, b, gap / 2)) return false;
    return true;
  }

  occupy(b: OBB, id: string): void {
    const [x0, z0, x1, z1] = obbBounds(b);
    this.grid.insert({ obb: b, id }, x0, z0, x1, z1);
  }

  nextId(kind: string): string {
    const n = (this.counts.get(kind) ?? 0) + 1;
    this.counts.set(kind, n);
    return `grand_terminus_${kind}_${n}`;
  }

  baseY(b: OBB): { y: number; foundation: number } {
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of [...corners(b), [b.x, b.z] as Vec2]) { const h = Math.max(this.ctx.height(x, z), 0.2); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    return { y: hi, foundation: hi - lo };
  }

  record(id: string, kind: string, entry: string, obb: OBB, o: { name: string; signText?: string; signSub?: string; height: number; storeys: number; roof: BuildingPlan['roof']; color: number; options?: Record<string, unknown>; role?: BuildingPlan['role']; district?: string; landmark?: string; services?: string[]; street?: string | null; y?: number }): BuildingPlan {
    const g = this.baseY(obb);
    const door = toWorld(obb.x, obb.z, obb.yaw, 0, -obb.hd - 0.6);
    const y = o.y ?? g.y;
    const b: BuildingPlan = {
      id, settlement: 'grand_terminus', kind, services: o.services ?? [], role: o.role ?? (o.landmark ? 'landmark' : 'service'), name: o.name,
      signText: o.signText ?? '', signSub: o.signSub ?? '', entry, options: { ...(o.options ?? {}) }, seed: Math.floor(hash01(id) * 1e6),
      x: obb.x, z: obb.z, yaw: obb.yaw, y, w: obb.hw * 2, d: obb.hd * 2, height: o.height, storeys: o.storeys, style: 'brick', color: o.color,
      roofColor: [0x5d6670, 0x4a4440, 0x6d5a4a][Math.floor(hash01(id, 'r') * 3)]!, roof: o.roof,
      door: { x: door[0], y, z: door[1], yaw: obb.yaw, street: o.street ?? null }, interior: false, foundation: o.y !== undefined ? 0 : g.foundation, stilts: 0,
      district: o.district, nightLit: hash01(id, 'lit'), landmark: o.landmark,
    };
    if (o.signText && (entry === 'city_block' || entry.startsWith('town_') || entry === 'city_tenement' || entry === 'city_market_hall')) b.options.signText = o.signText;
    this.buildings.push(b);
    return b;
  }

  // ------------------------------------------------------------------ landmarks

  landmarks(): void {
    for (const l of this.gt.landmarks) {
      const lk = (LANDMARK[l.kind] ?? (() => ({ entry: 'city_block', roof: 'flat' as const, color: 0xb79a6a, height: l.storeys * 4 })))(l);
      let [w, d] = l.footprint_m;
      let yaw = 0;
      const district = this.gt.districts.find((di) => pointInPolygon(l.pos[0], l.pos[1], di.polygon as Vec2[]));
      if (district) yaw = (-(district.rules.street_axis_deg ?? 0) * Math.PI) / 180;
      let water = false;
      let y: number | undefined;
      if (l.kind === 'bridge') {
        // span the water: long axis across the river at its nearest point
        const rivers = this.corridors.filter((c) => c.kind === 'river' || c.kind === 'canal');
        let best: { t: Vec2; d: number } | null = null;
        for (const r of rivers) { const cp = closestOnPolyline(r.pts, l.pos[0], l.pos[1]); if (!best || cp.d < best.d) best = { t: cp.t, d: cp.d }; }
        if (best) yaw = Math.atan2(best.t[0], best.t[1]) + Math.PI / 2; // local Z (length) across the river
        water = true;
        y = Math.max(this.ctx.height(l.pos[0], l.pos[1]), 0) + 0.5;
      }
      if (l.kind === 'station' && !l.id.includes('spite')) {
        const rail = this.corridors.find((c) => c.id === 'ht_main_line');
        if (rail) { const cp = closestOnPolyline(rail.pts, l.pos[0], l.pos[1]); yaw = Math.atan2(-cp.t[1], cp.t[0]); }
      }
      if (l.kind === 'wharf') water = true;
      if (l.kind === 'attraction') { [w, d] = lk.entry === 'city_expo_wheel' ? [34, 22] : [74, 16]; }
      const kfp = KIT_FP[lk.entry];
      if (kfp) { w = Math.max(w, kfp[0] + 1); d = Math.max(d, kfp[1] + 1); }
      let obb: OBB = { x: l.pos[0], z: l.pos[1], hw: w / 2, hd: d / 2, yaw };
      const terminus = l.kind === 'station';
      if (!water && !terminus && !this.fits(obb, { railMargin: 0.5, roadMargin: 0, streets: false })) {
        // nudge it off the road / water / another landmark, as little as possible
        let moved = false;
        for (let k = 1; k <= 60 && !moved; k++) {
          const r = 4 * Math.ceil(k / 12), a = (k % 12) * (Math.PI / 6);
          const o2: OBB = { ...obb, x: l.pos[0] + Math.sin(a) * r * 2, z: l.pos[1] - Math.cos(a) * r * 2 };
          if (this.fits(o2, { railMargin: 0.5, roadMargin: 0, streets: false })) { obb = o2; moved = true; this.warnings.push(`landmark ${l.id} moved ${Math.round(Math.hypot(o2.x - l.pos[0], o2.z - l.pos[1]))} m off a road, rail, water or another landmark`); }
        }
        if (!moved) this.warnings.push(`landmark ${l.id} overlaps a road, rail or water (placed anyway)`);
      } else if (terminus && !this.fits(obb, { railMargin: 0, roadMargin: 0, streets: false })) this.warnings.push(`landmark ${l.id} sits over the rail ends it serves (placed as data says)`);
      this.occupy(obb, l.id);
      const services = LANDMARK_SERVICES[l.id] ?? [];
      if (l.kind === 'park') { obb = { ...obb, hw: 7, hd: 7 }; this.reserved.push({ kind: 'square', pts: [[l.pos[0] - w / 2, l.pos[1]], [l.pos[0] + w / 2, l.pos[1]]], width: d, note: `${l.name}: lawns, bridle paths, a boating pond` }); }
      const b = this.record(l.id, l.kind, lk.entry, obb, {
        name: l.name, signText: l.name.toUpperCase().replace(/[^A-Z0-9 .,'&!?:\-()]/g, '').slice(0, 40), height: lk.height, storeys: l.storeys, roof: lk.roof, color: lk.color,
        options: { ...(lk.options ?? {}), w, d, height: lk.height, storeys: Math.min(6, Math.max(2, l.storeys)), width: w, depth: d, ...(KIT_SCALE[lk.entry] ? { _scale: KIT_SCALE[lk.entry] } : {}) }, landmark: l.id, district: district?.id, services, y,
      });
      if (l.id === 'plunkett_national_detective_agency_field_office') { b.signText = 'PLUNKETT NATIONAL DETECTIVE AGENCY'; b.signSub = 'WE NEVER NAP'; b.options.signText = b.signText; b.nightLit = 0.99; }
      if (['the_extremely_private_club', 'courthouse_and_jail', 'sloane_and_sons_tailors', 'fennimore_and_vasey_gunmakers_and_engravers'].includes(l.id)) { b.interior = true; if (b.entry === 'city_block') b.options.interiorGround = true; }
      if (l.kind === 'shop') b.services.push(l.id.includes('tailor') ? 'tailor' : 'gunsmith');
      if (l.kind === 'park' || l.kind === 'locomotive') { b.storeys = 0; b.role = 'civic'; }
      if (l.kind === 'bridge') { b.role = 'civic'; b.door = { x: l.pos[0], y: b.y, z: l.pos[1], yaw, street: null }; }
      if (l.kind === 'wharf') b.role = 'industry';
      // the iron works' four 45 m chimneys
      if (l.id === 'consolidated_slag_and_iron_works') {
        for (let i = 0; i < 4; i++) {
          const [x, z] = toWorld(obb.x, obb.z, yaw, -w / 2 + 12 + i * ((w - 24) / 3), d / 2 + 5);
          const cobb: OBB = { x, z, hw: 2.2, hd: 2.2, yaw };
          this.occupy(cobb, `${l.id}_chimney_${i}`);
          this.record(`${l.id}_chimney_${i + 1}`, 'chimney', 'standin:chimney', cobb, { name: 'Chimney', height: 45, storeys: 1, roof: 'none', color: 0x6a3a2a, options: { height: 45 }, role: 'industry', district: 'slagside' });
          this.chimneys.push({ x, y: this.baseY(cobb).y + 46, z });
        }
      }
      if (l.id === 'terminus_gasworks') {
        const [x, z] = toWorld(obb.x, obb.z, yaw, 0, d / 2 + 22);
        const gobb: OBB = { x, z, hw: 20, hd: 17, yaw };
        if (this.fits(gobb, { railMargin: 1 })) { this.occupy(gobb, 'gasworks_2'); this.record('terminus_gasworks_holder_2', 'gasworks', 'city_gasworks_tank', gobb, { name: 'Gas Holder No. 2', height: 26, storeys: 1, roof: 'dome', color: 0x6d6a66, role: 'industry', district: 'slagside' }); }
      }
    }
  }

  // ------------------------------------------------------------------ streets

  districtStreets(di: RawDistrict): StreetPlan[] {
    const r = di.rules;
    const a = ((r.street_axis_deg ?? 0) * Math.PI) / 180;
    const u: Vec2 = [Math.cos(a), Math.sin(a)]; // along "x" of the grid, rotated by axis
    const v: Vec2 = [-u[1], u[0]];
    const c = centroid(di.polygon as Vec2[]);
    let ext = 0;
    for (const p of di.polygon) ext = Math.max(ext, Math.hypot(p[0] - c[0], p[1] - c[1]));
    const [bw, bd] = r.block_m;
    const out: StreetPlan[] = [];
    const lines: { p0: Vec2; p1: Vec2; width: number; name: string; kind: StreetPlan['kind'] }[] = [];
    const nU = Math.ceil(ext / (bw + r.street_width_m)) + 1, nV = Math.ceil(ext / (bd + r.street_width_m)) + 1;
    for (let i = -nU; i <= nU; i++) {
      const avenue = i % 3 === 0;
      const w = avenue ? r.avenue_width_m : r.street_width_m;
      const off = i * (bw + r.street_width_m);
      lines.push({ p0: [c[0] + u[0] * off - v[0] * ext, c[1] + u[1] * off - v[1] * ext], p1: [c[0] + u[0] * off + v[0] * ext, c[1] + u[1] * off + v[1] * ext], width: w, name: `${di.name.split(' ')[0]} ${avenue ? 'Avenue' : 'Street'} ${i + nU}`, kind: avenue ? 'avenue' : 'side' });
    }
    for (let j = -nV; j <= nV; j++) {
      const avenue = j % 3 === 0;
      const w = avenue ? r.avenue_width_m : r.street_width_m;
      const off = j * (bd + r.street_width_m);
      lines.push({ p0: [c[0] + v[0] * off - u[0] * ext, c[1] + v[1] * off - u[1] * ext], p1: [c[0] + v[0] * off + u[0] * ext, c[1] + v[1] * off + u[1] * ext], width: w, name: `${di.name.split(' ')[0]} ${avenue ? 'Avenue' : 'Street'} ${String.fromCharCode(65 + j + nV)}`, kind: avenue ? 'avenue' : 'side' });
    }
    // clip to the district, then cut at water, landmarks and rail beds
    let k = 0;
    for (const ln of lines) {
      const L = Math.hypot(ln.p1[0] - ln.p0[0], ln.p1[1] - ln.p0[1]);
      const n = Math.ceil(L / 4);
      let run: Vec2[] = [];
      const flush = () => {
        if (run.length >= 4) out.push({ id: `${di.id}_${k++}`, name: ln.name, kind: ln.kind, pts: [run[0]!, run[run.length - 1]!], width: ln.width, surface: 'cobble' });
        run = [];
      };
      for (let i = 0; i <= n; i++) {
        const p: Vec2 = [ln.p0[0] + ((ln.p1[0] - ln.p0[0]) * i) / n, ln.p0[1] + ((ln.p1[1] - ln.p0[1]) * i) / n];
        const ok = pointInPolygon(p[0], p[1], di.polygon as Vec2[]) && !this.ctx.isWater(p[0], p[1]) && !this.blockedPoint(p[0], p[1], ln.width / 2);
        if (ok) run.push(p); else flush();
      }
      flush();
    }
    return out;
  }

  /** Inside a landmark, or on a rail bed. */
  blockedPoint(x: number, z: number, half: number): boolean {
    for (const p of this.grid.query(x - half, z - half, x + half, z + half)) {
      const b = p.obb;
      const { hw, hd } = b;
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
      const dx = x - b.x, dz = z - b.z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < hw + half && Math.abs(lz) < hd + half) return true;
    }
    for (const sg of this.segGrid.query(x - half - 8, z - half - 8, x + half + 8, z + half + 8)) {
      if (sg.what !== 'rail') continue;
      const dx = sg.bx - sg.ax, dz = sg.bz - sg.az, L = dx * dx + dz * dz;
      let t = L ? ((x - sg.ax) * dx + (z - sg.az) * dz) / L : 0; t = Math.max(0, Math.min(1, t));
      if (Math.hypot(sg.ax + dx * t - x, sg.az + dz * t - z) < sg.half + 1) return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ lots

  lotOn(st: StreetPlan, side: 1 | -1, s: number, w: number, d: number, setback = 0): OBB {
    const arc = arcLengths(st.pts);
    const at = pointAt(st.pts, arc, s);
    const n: Vec2 = [at.t[1] * side, -at.t[0] * side];
    const off = st.width / 2 + setback + d / 2;
    return { x: at.p[0] + n[0] * off, z: at.p[1] + n[1] * off, hw: w / 2, hd: d / 2, yaw: yawFacing(-n[0], -n[1]) };
  }

  cityBuilding(kind: string, di: RawDistrict, obb: OBB, storeys: number, street: string | null, rng: Prng): BuildingPlan {
    const ck = CK[kind] ?? { entry: 'city_block', roof: 'flat' as const, color: rng.pick(BRICK), options: { groundFloor: 'shop' } };
    const id = this.nextId(kind);
    const sized = !SIZE_KNOWN[ck.entry];
    const options: Record<string, unknown> = { ...(ck.options ?? {}) };
    if (ck.entry === 'city_block') {
      Object.assign(options, { width: +(obb.hw * 2 - 0.2).toFixed(2), depth: +(obb.hd * 2 - 0.4).toFixed(2), storeys: Math.max(2, Math.min(6, storeys)), bays: Math.max(1, Math.round((obb.hw * 2) / 3.4)) });
      if (!options.material) options.material = rng.pick(['brick_red', 'brick_brown', 'brick_yellow', 'brick_red', 'stone', 'cast_iron']);
    }
    if (ck.entry === 'city_tenement') options.storeys = Math.max(3, Math.min(6, storeys));
    if (ck.entry.startsWith('standin:')) Object.assign(options, { w: obb.hw * 2, d: obb.hd * 2, storeys });
    if (kind === 'mansion') {
      const e = rng.pick(['city_mansion_townhouse', 'city_mansion_turreted', 'city_mansion_townhouse']);
      return this.record(id, kind, e, obb, { name: 'Mansion', height: storeys * 4 + 3, storeys, roof: 'hip', color: rng.pick([0x9a5a40, 0xb79a6a, 0xc8c0b0]), role: 'house', district: di.id, street });
    }
    const n = this.counts.get(kind)! - 1;
    const names = ck.sign ? signFor({ id: 'grand_terminus', name: 'Grand Terminus', motto: '' }, kind, n, ck.sign) : null;
    const sh = kind === 'chimney' ? 38 + rng.next() * 7 : storeys * 3.7 + (ck.roof === 'gable' ? 3 : 1.5);
    const b = this.record(id, kind, ck.entry, obb, {
      name: names?.name ?? kind.replace(/_/g, ' '), signText: names?.signText, signSub: names?.signSub, height: sh, storeys, roof: ck.roof, color: ck.entry === 'city_block' ? rng.pick(BRICK) : ck.color,
      options, role: ck.role ?? (kind === 'tenement' ? 'house' : 'service'), district: di.id, street,
    });
    if (kind === 'chimney') { b.options.height = sh; this.chimneys.push({ x: obb.x, y: b.y + sh + 1, z: obb.z }); }
    if (kind === 'factory' || kind === 'foundry') this.chimneys.push({ x: obb.x, y: b.y + 22, z: obb.z });
    void sized;
    return b;
  }

  lotSize(kind: string, di: RawDistrict, rng: Prng): [number, number] {
    const ck = CK[kind];
    const known = ck ? SIZE_KNOWN[ck.entry] : undefined;
    if (known) return known;
    const r = di.rules;
    return [r.lot_frontage_m * rng.range(0.9, 1.25), Math.min(r.lot_depth_m, (r.block_m[1] / 2) - 1)];
  }

  /** Data buildings: at their position if free, else the nearest free lot on the nearest street. */
  dataBuildings(di: RawDistrict, streets: StreetPlan[]): number {
    let placed = 0;
    const rng = new Prng(`gt:${di.id}:data`);
    for (const rb of di.buildings) {
      const kind = rb.kind;
      const [lw, ld] = SIZE_KNOWN[CK[kind]?.entry ?? ''] ?? (rb.footprint_m ?? [di.rules.lot_frontage_m, di.rules.lot_depth_m]);
      const pos = rb.pos!;
      // nearest street and side
      let best: { st: StreetPlan; s: number; side: 1 | -1; d: number } | null = null;
      for (const st of streets) {
        const cp = closestOnPolyline(st.pts, pos[0], pos[1]);
        if (!best || cp.d < best.d) {
          const side: 1 | -1 = (pos[0] - cp.p[0]) * cp.t[1] - (pos[1] - cp.p[1]) * cp.t[0] >= 0 ? 1 : -1;
          best = { st, s: cp.s, side, d: cp.d };
        }
      }
      let ok: OBB | null = null;
      let street: string | null = null;
      if (best) {
        const total = arcLengths(best.st.pts).at(-1)!;
        for (const ds of [0, 4, -4, 8, -8, 12, -12, 18, -18, 24, -24, 32, -32, 40, -40]) {
          const s = best.s + ds;
          if (s - lw / 2 < 0 || s + lw / 2 > total) continue;
          for (const side of [best.side, -best.side as 1 | -1]) {
            const obb = this.lotOn(best.st, side, s, lw, ld);
            if (pointInPolygon(obb.x, obb.z, di.polygon as Vec2[]) && this.fits(obb)) { ok = obb; street = best.st.id; break; }
          }
          if (ok) break;
        }
      }
      if (!ok) { this.warnings.push(`${di.id}: data ${kind} at ${pos[0]},${pos[1]} has no free lot`); continue; }
      this.occupy(ok, `data_${di.id}_${placed}`);
      this.cityBuilding(kind, di, ok, Math.round(rng.range(di.rules.storeys[0], di.rules.storeys[1] + 0.99)), street, rng);
      placed++;
    }
    return placed;
  }

  /** Fill every street side lot by lot with the district's kinds. */
  fill(di: RawDistrict, streets: StreetPlan[], cap: number): number {
    const rng = new Prng(`gt:${di.id}:fill`);
    let n = 0;
    const kinds = di.rules.kinds.filter((k) => k !== 'stall');
    for (const st of streets) {
      const total = arcLengths(st.pts).at(-1)!;
      for (const side of [1, -1] as const) {
        let s = 2;
        while (s < total - 4 && n < cap) {
          const kind = rng.pick(kinds);
          const [w, d] = this.lotSize(kind, di, rng);
          const sc = s + w / 2;
          if (sc + w / 2 > total - 1) break;
          const setback = di.id === 'terminus_heights' ? rng.range(6, 12) : di.id === 'exposition_grounds' ? rng.range(4, 16) : 0;
          const obb = this.lotOn(st, side, sc, w, d, setback);
          if (pointInPolygon(obb.x, obb.z, di.polygon as Vec2[]) && this.fits(obb)) {
            this.occupy(obb, `fill_${di.id}_${n}`);
            this.cityBuilding(kind, di, obb, Math.round(rng.range(di.rules.storeys[0], di.rules.storeys[1] + 0.99)), st.id, rng);
            n++;
            s += w + (di.id === 'terminus_heights' || di.id === 'exposition_grounds' ? rng.range(8, 20) : di.id === 'slagside' || di.id === 'rail_yards' ? rng.range(3, 10) : rng.range(0, 0.4));
          } else s += 3;
        }
      }
    }
    return n;
  }

  run(): SettlementPlan {
    this.landmarks();
    const perDistrict: Record<string, { data: number; fill: number; streets: number }> = {};
    const allStreets: [RawDistrict, StreetPlan[]][] = [];
    for (const di of this.gt.districts) {
      const sts = this.districtStreets(di);
      for (const st of sts) { this.streets.push(st); this.addSegs(st.pts, st.width / 2, 'street'); }
      allStreets.push([di, sts]);
    }
    // city avenues along the world roads inside the city
    for (const c of this.corridors) {
      if (c.kind !== 'road') continue;
      const inside = c.pts.filter((p) => this.gt.districts.some((di) => pointInPolygon(p[0], p[1], di.polygon as Vec2[])));
      if (inside.length >= 2) this.streets.push({ id: `road_${c.id}`, name: c.name, kind: 'avenue', pts: c.pts.filter((p) => Math.hypot(p[0] - this.cx, p[1] - this.cz) < this.s.radius_m), width: c.width + 4, surface: 'cobble' });
    }
    for (const [di, sts] of allStreets) perDistrict[di.id] = { data: this.dataBuildings(di, sts), fill: 0, streets: sts.length };
    const caps: Record<string, number> = { the_bottoms: 420, haymarket: 90, financial_row: 160, civic_square: 50, terminus_heights: 40, waterfront_docks: 160, slagside: 70, rail_yards: 50, exposition_grounds: 40 };
    for (const [di, sts] of allStreets) perDistrict[di.id]!.fill = this.fill(di, sts, caps[di.id] ?? 80);
    this.services();
    this.dressing();
    for (const b of this.buildings) {
      // doors onto their street: a walk to the street for set-back lots
      const own = b.door.street ? this.streets.find((x) => x.id === b.door.street) : undefined;
      if (own && closestOnPolyline(own.pts, b.door.x, b.door.z).d - own.width / 2 > 2) b.door.street = null;
      if (!b.door.street) {
        let bd = Infinity;
        for (const st of this.streets) { const cp = closestOnPolyline(st.pts, b.door.x, b.door.z); if (cp.d - st.width / 2 < bd) { bd = cp.d - st.width / 2; b.door.street = st.id; } }
        if (bd > 2 && b.role !== 'civic') {
          const st = this.streets.find((x) => x.id === b.door.street)!;
          const cp = closestOnPolyline(st.pts, b.door.x, b.door.z);
          const id = `path_${b.id}`;
          this.streets.push({ id, name: 'Walk', kind: 'path', pts: [[b.door.x, b.door.z], cp.p], width: 3, surface: 'gravel' });
          b.door.street = id;
        }
      }
    }
    const stats = { lots: this.buildings.length, services: this.buildings.filter((b) => b.services.length).length, houses: this.buildings.filter((b) => b.role === 'house').length, props: this.props.length, planMs: 0 };
    const plan: SettlementPlan = {
      id: this.s.id, name: this.s.name, region: this.s.region, centre: [this.cx, this.cz], elev: this.s.elev_m, radius: this.s.radius_m, population: this.s.population,
      archetype: this.s.archetype, motto: this.s.motto, shape: 'city', style: 'brick', streets: this.streets, buildings: this.buildings, props: this.props,
      lamps: this.lamps, chimneys: this.chimneys, reserved: this.reserved, warnings: this.warnings, stats,
    };
    (plan as SettlementPlan & { districts?: unknown }).districts = perDistrict;
    return plan;
  }

  /** Give unprovided services to fill buildings near the centre. */
  services(): void {
    const provided = new Set(this.buildings.flatMap((b) => b.services));
    for (const b of this.buildings) if (this.s.services.includes(b.kind)) provided.add(b.kind);
    for (const b of this.buildings) if (b.kind === 'livery') { provided.add('stable'); if (!b.services.includes('stable')) b.services.push('stable'); }
    const pool = this.buildings.filter((b) => b.entry === 'city_block' && !b.landmark && b.services.length === 0)
      .sort((a, b) => Math.hypot(a.x - 11800, a.z - 9150) - Math.hypot(b.x - 11800, b.z - 9150));
    for (const sv of this.s.services) {
      if (provided.has(sv)) continue;
      const b = pool.shift();
      if (!b) { this.warnings.push(`service ${sv}: no building`); continue; }
      const [text, sub] = CITY_SERVICE_SIGNS[sv] ?? [sv.replace(/_/g, ' ').toUpperCase(), ''];
      b.kind = sv; b.services = [sv]; b.signText = text; b.signSub = sub; b.options.signText = text; b.name = text.toLowerCase().replace(/(^|\s)([a-z])/g, (_m, a: string, c: string) => a + c.toUpperCase());
      b.options.groundFloor = sv === 'saloon' ? 'saloon' : 'shop';
      provided.add(sv);
    }
    for (const b of this.buildings) if (this.s.services.includes(b.kind) && !b.services.includes(b.kind)) b.services.push(b.kind);
  }

  dressing(): void {
    const rng = new Prng('gt:dress');
    // streetcars parked on the loop
    const loop = this.corridors.find((c) => c.kind === 'streetcar');
    if (loop) {
      const arc = arcLengths(loop.pts);
      for (const f of [0.08, 0.47]) {
        const at = pointAt(loop.pts, arc, arc.at(-1)! * f);
        this.props.push({ entry: 'rail_streetcar_electric', seed: Math.floor(f * 1000), x: at.p[0], z: at.p[1], yaw: yawFacing(at.t[0], at.t[1]), collide: true, kind: 'streetcar' });
      }
      this.reserved.push({ kind: 'rail', pts: loop.pts, width: loop.width, note: 'Terminus Street Railway loop: track drawn by settlements as street rails' });
    }
    // market stalls round the Haymarket square
    const hm = this.gt.districts.find((d) => d.id === 'haymarket');
    if (hm) {
      const c = centroid(hm.polygon as Vec2[]);
      for (let i = 0; i < 18; i++) {
        const x = c[0] - 30 + (i % 6) * 12, z = c[1] - 18 + Math.floor(i / 6) * 14;
        const obb: OBB = { x, z, hw: 1.6, hd: 1.2, yaw: 0 };
        if (this.fits(obb, { streets: false })) { this.occupy(obb, `stall_${i}`); this.props.push({ entry: 'prop_street_market_stall', seed: i, x, z, yaw: i % 2 ? Math.PI : 0, collide: true, kind: 'stall' }); }
      }
    }
    // piers into Terminus Bay every 60 m along the docks
    const docks = this.gt.districts.find((d) => d.id === 'waterfront_docks');
    if (docks) {
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const dir: Vec2 = [Math.sin(a), -Math.cos(a)];
        const c = centroid(docks.polygon as Vec2[]);
        for (let r = 20; r < 500; r += 6) {
          const x = c[0] + dir[0] * r, z = c[1] + dir[1] * r;
          if (this.ctx.isWater(x, z)) {
            if (this.props.some((p) => p.kind === 'pier' && Math.hypot(p.x - x, p.z - z) < 60)) break;
            const L = 80;
            const px = x + dir[0] * (L / 2 - 6), pz = z + dir[1] * (L / 2 - 6);
            const obb: OBB = { x: px, z: pz, hw: 4, hd: L / 2, yaw: yawFacing(-dir[0], -dir[1]) };
            if (this.fits(obb, { water: true, streets: false })) {
              this.occupy(obb, `pier_${i}`);
              this.props.push({ entry: 'city_pier', options: { length: L }, seed: i, x: px, z: pz, yaw: obb.yaw, absY: 0.8, collide: true, kind: 'pier' });
              this.reserved.push({ kind: 'pier', pts: [[x, z], [x + dir[0] * L, z + dir[1] * L]], width: 8, note: 'pier' });
            }
            break;
          }
        }
      }
    }
    // lamps along avenues
    for (const st of this.streets) {
      if (st.kind !== 'avenue') continue;
      const arc = arcLengths(st.pts);
      const total = arc.at(-1)!;
      for (let s = 10; s < total; s += 30) {
        const at = pointAt(st.pts, arc, s);
        for (const side of [1, -1]) {
          const x = at.p[0] + at.t[1] * side * (st.width / 2 - 0.6), z = at.p[1] - at.t[0] * side * (st.width / 2 - 0.6);
          if (this.ctx.isWater(x, z)) continue;
          this.props.push({ entry: 'prop_street_oil_lamp', seed: Math.floor(hash01(x, z) * 1e6), x, z, yaw: 0, collide: true, kind: 'lamp' });
          this.lamps.push({ x, y: Math.max(0, this.ctx.height(x, z)) + 3.1, z });
        }
      }
    }
    void rng;
  }
}
