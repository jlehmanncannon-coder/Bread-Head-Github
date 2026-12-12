/** A small fake world for law tests: two regions, three towns, report points, spawn origins and a camera. */
import { EventBus, distance, type Vec3 } from '../../src/core';
import { loadData } from '../helpers/data';
import {
  createLawState,
  lawTick,
  normaliseLawData,
  type FaceCover,
  type LawContext,
  type LawState,
  type NpcInfo,
  type ReportPoint,
  type SettlementInfo,
  type SpawnOrigin,
  type SpawnRequest,
} from '../../src/law';

export const RAW_LAW = loadData('systems/law.json');
export const RAW_NPC = loadData('systems/npc.json');
export const { data: LAW, fixes: LAW_FIXES } = normaliseLawData(RAW_LAW, RAW_NPC.town_talk);

export const v = (x: number, z: number, y = 0): Vec3 => ({ x, y, z });

/** Regions by x: < 4000 big_lonesome, 4000-8000 buttermilk_valley, 8000-10000 mudcat_bayou, >= 10000 hickory_hollows. */
export function regionOf(p: Vec3): string {
  if (p.x < 4000) return 'big_lonesome';
  if (p.x < 8000) return 'buttermilk_valley';
  if (p.x < 10000) return 'mudcat_bayou';
  return 'hickory_hollows';
}

export const SETTLEMENTS: SettlementInfo[] = [
  { id: 'adequate', region: 'big_lonesome', pos: v(2000, 2000), has_telegraph: true, rail_links: ['humble_pie'] },
  { id: 'humble_pie', region: 'buttermilk_valley', pos: v(6000, 2000), has_telegraph: true, rail_links: ['adequate'] },
  { id: 'dusty_hole', region: 'big_lonesome', pos: v(2000, 6000), has_telegraph: false, rail_links: [] },
  { id: 'crawdad_landing', region: 'mudcat_bayou', pos: v(9000, 2000), has_telegraph: false, rail_links: [] },
  { id: 'second_thoughts', region: 'hickory_hollows', pos: v(11000, 2000), has_telegraph: true, rail_links: [] },
];

export interface Harness {
  ctx: LawContext;
  s: LawState;
  bus: EventBus;
  events: { type: string; payload: any }[];
  spawns: SpawnRequest[];
  dismissed: string[];
  clock: { t: number; real: number };
  player: { pos: Vec3; outfit: string[]; formal: boolean; band: number; cover: FaceCover; onTrain: boolean; chapter: number; act: Record<string, boolean>; horse: { coat_id: string; distinctiveness: number } | null };
  npcs: Map<string, NpcInfo>;
  cash: { c: number };
  sightings: { ids: string[] };
  view: { fn: (p: Vec3) => boolean };
  swamp: { on: boolean };
  route: { points: Vec3[] };
  /** Advance real seconds in steps, the game clock at 30 game s per real s. */
  run(seconds: number, dt?: number): void;
  npc(id: string, pos: Vec3, extra?: Partial<NpcInfo>): NpcInfo;
}

export function harness(seed = 1, startT = 8 * 3600): Harness {
  const bus = new EventBus();
  const events: { type: string; payload: any }[] = [];
  const spawns: SpawnRequest[] = [];
  const dismissed: string[] = [];
  const clock = { t: startT, real: 0 };
  const player = { pos: v(2000, 2100), outfit: ['hat_brown', 'shirt_red', 'boots_black'], formal: false, band: 4, cover: 'none' as FaceCover, onTrain: false, chapter: 2, act: { mission: false, camp: false, shop: false, menu: false, duel: false, combat: false } as Record<string, boolean>, horse: { coat_id: 'bay', distinctiveness: 0.2 } as { coat_id: string; distinctiveness: number } | null };
  const npcs = new Map<string, NpcInfo>();
  const cash = { c: 20000 };
  const sightings = { ids: [] as string[] };
  const view = { fn: (p: Vec3) => distance(p, player.pos) < 150 };
  const swamp = { on: false };
  const route = { points: [] as Vec3[] };
  const reportPoints = (region: string): ReportPoint[] => {
    const out: ReportPoint[] = [];
    for (const st of SETTLEMENTS) {
      if (st.region !== region) continue;
      out.push({ id: `${st.id}_sheriff`, kind: 'sheriff_office', pos: { ...st.pos }, region, settlement: st.id });
      if (st.has_telegraph) out.push({ id: `${st.id}_telegraph`, kind: 'telegraph_office', pos: v(st.pos.x + 50, st.pos.z), region, settlement: st.id });
    }
    return out;
  };
  const spawnOrigins = (region: string): SpawnOrigin[] => {
    const out: SpawnOrigin[] = [];
    for (const st of SETTLEMENTS) {
      if (st.region !== region) continue;
      out.push({ id: `${st.id}_station`, kind: 'law_station', pos: { ...st.pos }, region, settlement: st.id });
      out.push({ id: `${st.id}_patrol_n`, kind: 'patrol_route', pos: v(st.pos.x, st.pos.z - 400), region, settlement: st.id });
      out.push({ id: `${st.id}_patrol_s`, kind: 'patrol_route', pos: v(st.pos.x, st.pos.z + 400), region, settlement: st.id });
      out.push({ id: `${st.id}_rail`, kind: 'rail_station', pos: v(st.pos.x + 300, st.pos.z), region, settlement: st.id });
      out.push({ id: `${st.id}_bridge`, kind: 'bridge', pos: v(st.pos.x - 700, st.pos.z), region, settlement: null });
    }
    out.push({ id: `${region}_county_seat`, kind: 'county_seat', pos: v(region === 'big_lonesome' ? 1000 : 5000, 4000), region, settlement: null });
    return out;
  };
  const ctx: LawContext = {
    data: LAW,
    bus,
    ports: {
      clock: { now: () => clock.t, realS: () => clock.real },
      money: { cashC: () => cash.c, freshNotesC: () => 0 },
      npcs: { get: (id) => npcs.get(id) ?? null },
      perception: { inPlayerView: (p) => view.fn(p), lawSightings: () => sightings.ids },
      world: {
        regionAt: regionOf,
        settlementAt: (p) => SETTLEMENTS.find((st) => distance(st.pos, p) < 400)?.id ?? null,
        settlement: (id) => SETTLEMENTS.find((st) => st.id === id) ?? null,
        settlements: () => SETTLEMENTS,
        reportPoints,
        spawnOrigins,
        routeAhead: () => route.points,
        isSwamp: () => swamp.on,
        isWater: () => false,
      },
      player: {
        pos: () => player.pos,
        outfit: () => player.outfit,
        formalWear: () => player.formal,
        horse: () => player.horse,
        faceCover: () => player.cover,
        decencyBand: () => player.band,
        chapter: () => player.chapter,
        activity: () => player.act as any,
        onHtTrain: () => player.onTrain,
      },
      spawn: { request: (r) => spawns.push(r), dismiss: (id) => dismissed.push(id) },
    },
  };
  const origEmit = bus.emit.bind(bus);
  (bus as any).emit = (type: string, payload: unknown) => {
    events.push({ type, payload });
    origEmit(type, payload);
  };
  const s = createLawState(seed, clock.t);
  const h: Harness = {
    ctx,
    s,
    bus,
    events,
    spawns,
    dismissed,
    clock,
    player,
    npcs,
    cash,
    sightings,
    view,
    swamp,
    route,
    run(seconds, dt = 0.5) {
      for (let t = 0; t < seconds - 1e-9; t += dt) {
        clock.real += dt;
        clock.t += dt * 30;
        lawTick(s, ctx, dt);
      }
    },
    npc(id, pos, extra = {}) {
      const n: NpcInfo = { id, pos, archetype: 'townsfolk', courage: 0.3, civic: 0.8, greed: 0.5, armed: false, mounted: false, is_lawman: false, settlement: 'adequate', ...extra };
      npcs.set(id, n);
      return n;
    },
  };
  return h;
}

export const deed = (type: string, pos: Vec3, extra: Partial<{ target: string | null; magnitude: number; masked: boolean; tags: string[] }> = {}) => ({
  deed_type: type,
  actor: 'player',
  target: extra.target ?? null,
  pos,
  t: 0,
  magnitude: extra.magnitude ?? 1,
  masked: extra.masked ?? false,
  tags: extra.tags ?? [],
});

export const saw = (npc_id: string, identified = true) => ({ npc_id, channel: 'sight' as const, clarity: identified ? 1 : 0.8, identified });

export const evts = (h: Harness, type: string) => h.events.filter((e) => e.type === type).map((e) => e.payload);
