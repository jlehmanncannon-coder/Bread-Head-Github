/** A small fake world for agency tests. */
import { EventBus, distance, type Vec3 } from '../../src/core';
import { loadData } from '../helpers/data';
import { agencyTick, createAgencyState, setChapter, normaliseAgencyData, type AgencyContext, type AgencyState, type Disguise, type PlaceContext, type SpawnRequest } from '../../src/agency';

export const RAW_AGENCY = loadData('systems/agency.json');
export const RAW_TRAINS = loadData('systems/economy.json').trains;
export const { data: AG, fixes: AG_FIXES } = normaliseAgencyData(RAW_AGENCY, RAW_TRAINS);

export const v = (x: number, z: number, y = 0): Vec3 => ({ x, y, z });

export const REGIONS = ['big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains', 'the_scorch', 'mudcat_bayou', 'the_gilded_delta', 'hickory_hollows'];
export function regionOf(p: Vec3): string {
  if (p.x < 4000) return 'big_lonesome';
  if (p.x < 8000) return 'buttermilk_valley';
  return 'the_gilded_delta';
}

export interface AHarness {
  ctx: AgencyContext;
  s: AgencyState;
  events: { type: string; payload: any }[];
  spawns: SpawnRequest[];
  dismissed: string[];
  clock: { t: number; real: number };
  p: { pos: Vec3; chapter: number; polish: number; grime: number; disguise: Disguise; upper: boolean; inGT: boolean; noAgency: boolean; gang: string[]; watching: string[]; context: PlaceContext };
  cash: { c: number; notes: number };
  view: { fn: (q: Vec3) => boolean };
  camp: { pos: Vec3 | null };
  route: { points: Vec3[] | null };
  run(seconds: number, dt?: number, input?: Parameters<typeof agencyTick>[3]): { capture_due: boolean; effects: any[] };
}

export function aharness(seed = 1, chapter = 3): AHarness {
  const bus = new EventBus();
  const events: { type: string; payload: any }[] = [];
  const spawns: SpawnRequest[] = [];
  const dismissed: string[] = [];
  const clock = { t: 8 * 3600, real: 0 };
  const p = { pos: v(2000, 2000), chapter, polish: 30, grime: 20, disguise: 'none' as Disguise, upper: false, inGT: false, noAgency: false, gang: [] as string[], watching: [] as string[], context: 'road' as PlaceContext };
  const cash = { c: 50000, notes: 0 };
  const view = { fn: (q: Vec3) => distance(q, p.pos) < 100 };
  const camp = { pos: v(500, 500) as Vec3 | null };
  const route = { points: [v(2000, 2000), v(2000, 3000), v(2000, 4000)] as Vec3[] | null };
  const ctx: AgencyContext = {
    data: AG,
    bus,
    world_seed: 1893,
    ports: {
      clock: { now: () => clock.t, realS: () => clock.real },
      money: { cashC: () => cash.c, freshNotesC: () => cash.notes },
      perception: { inPlayerView: (q) => view.fn(q) },
      world: {
        regionAt: regionOf,
        settlementAt: () => null,
        contextAt: () => p.context,
        regions: () => REGIONS,
        spawnOrigins: (region) => [
          { id: `${region}_road_n`, kind: 'road', pos: v(p.pos.x, p.pos.z - 600), region },
          { id: `${region}_road_s`, kind: 'road', pos: v(p.pos.x, p.pos.z + 700), region },
          { id: `${region}_rail`, kind: 'rail_station', pos: v(p.pos.x + 900, p.pos.z), region },
        ],
        predictedRoute: () => (route.points ? { source: 'settlements', points: route.points } : null),
        campPos: () => camp.pos,
        nearestPostOffice: () => ({ id: 'adequate_post', pos: v(2000, 2000), region: 'big_lonesome' }),
        nearestStable: () => ({ id: 'adequate_stable', pos: v(2000, 2000), region: 'big_lonesome' }),
        nearestTelegraph: () => ({ id: 'adequate_telegraph', pos: v(2050, 2000), region: 'big_lonesome' }),
        railToTerminus: () => ({ route_km: 12, line_id: 'ht_main_line', in_delta: false }),
        railDistanceToNearestStationM: () => 7000,
      },
      player: {
        pos: () => p.pos,
        chapter: () => p.chapter,
        polish: () => p.polish,
        grime: () => p.grime,
        disguise: () => p.disguise,
        upperOutfit: () => p.upper,
        inGrandTerminus: () => p.inGT,
        inNoAgencyMission: () => p.noAgency,
        gangNearby: () => p.gang,
        gangWatching: () => p.watching,
      },
      spawn: { request: (r) => spawns.push(r), dismiss: (id) => dismissed.push(id) },
    },
  };
  const orig = bus.emit.bind(bus);
  (bus as any).emit = (type: string, payload: unknown) => {
    events.push({ type, payload });
    orig(type, payload);
  };
  const s = createAgencyState(seed, chapter);
  setChapter(s, ctx, chapter);
  events.length = 0;
  return {
    ctx,
    s,
    events,
    spawns,
    dismissed,
    clock,
    p,
    cash,
    view,
    camp,
    route,
    run(seconds, dt = 1, input) {
      let due = false;
      const effects: any[] = [];
      for (let t = 0; t < seconds - 1e-9; t += dt) {
        clock.real += dt;
        clock.t += dt * 30;
        const r = agencyTick(s, ctx, dt, input);
        due = due || r.capture_due;
        effects.push(...r.effects);
      }
      return { capture_due: due, effects };
    },
  };
}

export const aev = (h: AHarness, type: string) => h.events.filter((e) => e.type === type).map((e) => e.payload);
