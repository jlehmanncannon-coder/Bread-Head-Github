/**
 * The weather model (design/nature.md l.1 to l.7): the per-region chain folded from block 0 with checkpoints,
 * ground wetness, snow cover and lake ice that build and decay, wind, temperature, overlays and the samples the
 * renderer, horses, AI, audio and wildlife read. Everything is a pure function of (data, world seed, game time):
 * the memo cache only makes repeated queries cheap and never changes an answer, however the caller got there.
 */
import { Rng, clamp, seedFrom, type GameTime } from '../core';
import { blockDraw, nearestPresentState, stepRow } from './chain';
import {
  GAME_SECONDS_PER_DAY,
  GAME_SECONDS_PER_HOUR,
  dayOf,
  hourOf,
  isDaylight,
  isLowTide,
  mixHex,
  moonIllumination,
  moonPhaseIndex,
  moonUp,
  seasonIndexOfDay,
  skyAt,
  sunDirection,
  sunElevationDeg,
  timeBand,
  type TimeBand,
} from './clock';
import { SEASONS, type Season, type WeatherData, type WeatherEventDef, type WeatherRegionDef, type WeatherStateDef, type WeatherStateId } from './types';

export interface WeatherOptions {
  /** Story pin (weather.json seasons.story_pin): the chain and everything seasonal use this season. */
  seasonPin?: Season | null;
  /** Fishing waters (fish.json waters) so lake ice knows which region each frozen lake is in. */
  waters?: readonly { id: string; regions: string[] }[];
  /** Elevation of each freezing lake, m (default: the region's reference elevation). */
  lakeElevationsM?: Record<string, number>;
  /** Blocks between cached checkpoints (l.3: 120 blocks = 10 game days). */
  checkpointEvery?: number;
}

export interface LakeIceState {
  frozen: boolean;
  coldDays: number;
  warmDays: number;
}

/** Ground state of a region at the start of a block. Plain data. */
export interface GroundState {
  wetness: number;
  snowDepthM: number;
  lakes: Record<string, LakeIceState>;
  /** Running sum and count of sub-step temperatures in the current game day (for lake ice). */
  daySum: number;
  dayN: number;
}

interface BlockRecord {
  state: WeatherStateId;
  ground: GroundState;
}

interface ChainModel {
  states: WeatherStateId[];
  P: number[][];
  index: Map<WeatherStateId, number>;
}

interface RegionModel {
  def: WeatherRegionDef;
  chains: Record<Season, ChainModel>;
  dryRate: number;
  lakes: string[];
}

export interface Weather {
  readonly data: WeatherData;
  readonly seed: number;
  readonly opts: Required<Pick<WeatherOptions, 'checkpointEvery'>> & WeatherOptions;
  readonly states: ReadonlyMap<WeatherStateId, WeatherStateDef>;
  readonly regions: ReadonlyMap<string, RegionModel>;
  readonly blockS: number;
  readonly blendS: number;
  /** Memo: checkpoints[region][k] = the record at block k x checkpointEvery. Derived, never saved. */
  readonly checkpoints: Map<string, BlockRecord[]>;
  /** Memo: last block evaluated per region (sequential queries are O(1)). */
  readonly last: Map<string, { block: number; rec: BlockRecord }>;
  /** Memo: chain-only checkpoints and recently computed chain states per region. */
  readonly chainCps: Map<string, WeatherStateId[]>;
  readonly chainMemo: Map<string, Map<number, WeatherStateId>>;
}

/** Sub-step length for ground integration, game seconds (20 game minutes). */
const GROUND_SUBSTEP_S = 20 * 60;

export function createWeather(data: WeatherData, worldSeed: number, opts: WeatherOptions = {}): Weather {
  const states = new Map<WeatherStateId, WeatherStateDef>();
  for (const s of data.states) states.set(s.id, s);
  const regions = new Map<string, RegionModel>();
  const lakeRegion = new Map<string, string>();
  for (const w of opts.waters ?? []) if (data.ground.lake_ice.lakes.includes(w.id) && w.regions[0]) lakeRegion.set(w.id, w.regions[0]);
  for (const r of data.regions) {
    const chains = {} as Record<Season, ChainModel>;
    for (const s of SEASONS) {
      const c = r.seasons[s];
      chains[s] = { states: c.states, P: c.transition, index: new Map(c.states.map((id, i) => [id, i])) };
    }
    const dr = data.ground.wetness.dry_rate_per_game_h;
    regions.set(r.id, {
      def: r,
      chains,
      dryRate: dr[r.id] ?? dr['default'] ?? 0.08,
      lakes: [...lakeRegion.entries()].filter(([, reg]) => reg === r.id).map(([l]) => l),
    });
  }
  return {
    data,
    seed: worldSeed >>> 0,
    opts: { checkpointEvery: 120, ...opts },
    states,
    regions,
    blockS: data.clock.weather_block_game_min * 60,
    blendS: data.clock.blend_game_min * 60,
    checkpoints: new Map(),
    last: new Map(),
    chainCps: new Map(),
    chainMemo: new Map(),
  };
}

export function blockOf(w: Weather, t: GameTime): number {
  return Math.floor(t / w.blockS);
}

export function stateDef(w: Weather, id: WeatherStateId): WeatherStateDef {
  const s = w.states.get(id);
  if (!s) throw new Error(`weather: unknown state ${id}`);
  return s;
}

function regionModel(w: Weather, region: string): RegionModel {
  const r = w.regions.get(region);
  if (!r) throw new Error(`weather: unknown region ${region}`);
  return r;
}

export function seasonOfBlock(w: Weather, block: number): Season {
  if (w.opts.seasonPin) return w.opts.seasonPin;
  const day = Math.floor((block * w.blockS) / GAME_SECONDS_PER_DAY);
  return w.data.seasons.order[seasonIndexOfDay(w.data, day)]!;
}

/** One chain step into `block` from the previous block's state. */
export function stepChainInto(w: Weather, region: string, prev: WeatherStateId, block: number): WeatherStateId {
  const rm = regionModel(w, region);
  const chain = rm.chains[seasonOfBlock(w, block)];
  const from = nearestPresentState(prev, chain.states);
  const i = chain.index.get(from)!;
  return chain.states[stepRow(chain.P[i]!, blockDraw(w.seed, region, block))]!;
}

function emptyGround(rm: RegionModel): GroundState {
  const lakes: Record<string, LakeIceState> = {};
  for (const l of rm.lakes) lakes[l] = { frozen: false, coldDays: 0, warmDays: 0 };
  return { wetness: 0, snowDepthM: 0, lakes, daySum: 0, dayN: 0 };
}

function cloneGround(g: GroundState): GroundState {
  const lakes: Record<string, LakeIceState> = {};
  for (const k of Object.keys(g.lakes)) lakes[k] = { ...g.lakes[k]! };
  return { wetness: g.wetness, snowDepthM: g.snowDepthM, lakes, daySum: g.daySum, dayN: g.dayN };
}

/** Seasonal mean temperature (weather.json temperature.T_season). */
export function seasonMeanC(def: WeatherRegionDef, season: Season): number {
  const c = def.climate;
  if (season === 'summer') return c.summer_mean_c;
  if (season === 'winter') return c.winter_mean_c;
  const mid = (c.summer_mean_c + c.winter_mean_c) / 2;
  return season === 'autumn' ? mid + 1 : mid;
}

/** l.4: T = T_season + A cos(2 pi (hour - 15) / 24) + state offset - 6.5 (elev - reference) / 1000. */
export function temperatureFormula(def: WeatherRegionDef, season: Season, hour: number, stateOffsetC: number, elevM?: number): number {
  const c = def.climate;
  const lapse = elevM === undefined ? 0 : (6.5 * (elevM - c.reference_elev_m)) / 1000;
  return seasonMeanC(def, season) + c.diurnal_amplitude_c * Math.cos((2 * Math.PI * (hour - 15)) / 24) + stateOffsetC - lapse;
}

/** Integrate the ground over [t0, t1) inside one block with that block's chain state. Mutates g. */
function integrateGround(w: Weather, rm: RegionModel, g: GroundState, state: WeatherStateDef, t0: number, t1: number): void {
  let t = t0;
  const melt = w.data.ground.snow_melt_m_per_game_h_per_c;
  const sunMult = w.data.ground.wetness.dry_rate_per_game_h['sun_mult'] ?? 1;
  while (t < t1 - 1e-9) {
    const dayEnd = (dayOf(t) + 1) * GAME_SECONDS_PER_DAY;
    const stepEnd = Math.min(t1, Math.floor(t / GROUND_SUBSTEP_S) * GROUND_SUBSTEP_S + GROUND_SUBSTEP_S, dayEnd);
    const dtH = (stepEnd - t) / GAME_SECONDS_PER_HOUR;
    const mid = (t + stepEnd) / 2;
    const season = w.opts.seasonPin ?? w.data.seasons.order[seasonIndexOfDay(w.data, dayOf(mid))]!;
    const T = temperatureFormula(rm.def, season, hourOf(mid), state.temp_offset_c);
    // Wetness: wetting states add their rate; drying states dry at the faster of the state's rate and the region's
    // ground dry rate (x sun_mult under a clear daytime sky). Snow states neither wet nor dry the ground (frozen).
    const r = state.wetness_per_game_h;
    if (r > 0) g.wetness += r * dtH;
    else if (r < 0) {
      const sunny = isDaylight(w.data, mid, w.opts.seasonPin) && state.render.cloud_cover < 0.5;
      g.wetness -= Math.max(rm.dryRate * (sunny ? sunMult : 1), -r) * dtH;
    }
    g.wetness = clamp(g.wetness, 0, 1);
    // Snow: accumulates only below 2 C; melts at melt_rate per C above freezing.
    if (T < 2) g.snowDepthM += state.snow_m_per_game_h * dtH;
    g.snowDepthM = Math.max(0, g.snowDepthM - melt * Math.max(0, T) * dtH);
    // Lake ice: running daily mean (at each lake's elevation).
    g.daySum += T * dtH;
    g.dayN += dtH;
    t = stepEnd;
    if (t >= dayEnd - 1e-9) endOfDay(w, rm, g, season);
  }
}

function endOfDay(w: Weather, rm: RegionModel, g: GroundState, season: Season): void {
  if (g.dayN <= 0) return;
  const meanAtRef = g.daySum / g.dayN;
  for (const lake of Object.keys(g.lakes)) {
    const elev = w.opts.lakeElevationsM?.[lake];
    const mean = elev === undefined ? meanAtRef : meanAtRef - (6.5 * (elev - rm.def.climate.reference_elev_m)) / 1000;
    const L = g.lakes[lake]!;
    // weather.json ground.lake_ice: freeze after 2 consecutive days with mean below -3 C; thaw after 1 day above 2 C.
    L.coldDays = mean < -3 ? L.coldDays + 1 : 0;
    L.warmDays = mean > 2 ? L.warmDays + 1 : 0;
    if (!L.frozen && L.coldDays >= 2) L.frozen = true;
    if (L.frozen && L.warmDays >= 1) L.frozen = false;
  }
  void season;
  g.daySum = 0;
  g.dayN = 0;
}

function advanceRecord(w: Weather, region: string, rm: RegionModel, rec: BlockRecord, fromBlock: number): BlockRecord {
  const g = cloneGround(rec.ground);
  integrateGround(w, rm, g, stateDef(w, rec.state), fromBlock * w.blockS, (fromBlock + 1) * w.blockS);
  return { state: chainStateAt(w, region, fromBlock + 1), ground: g };
}

const CHAIN_MEMO_MAX = 50000;

/** The raw chain state (no overlays) at block: folded from block 0 with checkpoints. */
export function chainStateAt(w: Weather, region: string, block: number): WeatherStateId {
  const b = Math.max(0, Math.floor(block));
  let memo = w.chainMemo.get(region);
  if (!memo) {
    memo = new Map();
    w.chainMemo.set(region, memo);
  }
  const hit = memo.get(b);
  if (hit) return hit;
  const rm = regionModel(w, region);
  const every = w.opts.checkpointEvery;
  let cps = w.chainCps.get(region);
  if (!cps) {
    cps = [rm.def.start_state];
    w.chainCps.set(region, cps);
  }
  const k = Math.floor(b / every);
  while (cps.length <= k) {
    let s = cps[cps.length - 1]!;
    const base = (cps.length - 1) * every;
    for (let i = 1; i <= every; i++) s = stepChainInto(w, region, s, base + i);
    cps.push(s);
  }
  if (memo.size > CHAIN_MEMO_MAX) memo.clear();
  // Walk back to the nearest memoised block in this checkpoint span, else start at the checkpoint.
  let from = k * every;
  let s = cps[k]!;
  for (let j = b - 1; j > k * every; j--) {
    const m = memo.get(j);
    if (m) {
      from = j;
      s = m;
      break;
    }
  }
  memo.set(from, s);
  for (let i = from + 1; i <= b; i++) {
    s = stepChainInto(w, region, s, i);
    memo.set(i, s);
  }
  return s;
}

/** The chain state and ground at the start of `block` (block >= 0). Path-independent. */
export function blockRecord(w: Weather, region: string, block: number): BlockRecord {
  const rm = regionModel(w, region);
  const b = Math.max(0, Math.floor(block));
  const last = w.last.get(region);
  if (last && last.block === b) return last.rec;
  const every = w.opts.checkpointEvery;
  let cps = w.checkpoints.get(region);
  if (!cps) {
    cps = [{ state: rm.def.start_state, ground: emptyGround(rm) }];
    w.checkpoints.set(region, cps);
  }
  const k = Math.floor(b / every);
  // Extend checkpoints up to k.
  while (cps.length <= k) {
    let rec = cps[cps.length - 1]!;
    const base = (cps.length - 1) * every;
    for (let i = 0; i < every; i++) rec = advanceRecord(w, region, rm, rec, base + i);
    cps.push(rec);
  }
  let rec: BlockRecord;
  let from: number;
  if (last && last.block < b && Math.floor(last.block / every) === k) {
    rec = last.rec;
    from = last.block;
  } else {
    rec = cps[k]!;
    from = k * every;
  }
  for (let i = from; i < b; i++) rec = advanceRecord(w, region, rm, rec, i);
  w.last.set(region, { block: b, rec });
  return rec;
}


/** Ground state at any game time (integrated inside the block). */
export function groundAt(w: Weather, region: string, t: GameTime): GroundState {
  const b = blockOf(w, Math.max(0, t));
  const rec = blockRecord(w, region, b);
  const g = cloneGround(rec.ground);
  integrateGround(w, regionModel(w, region), g, stateDef(w, rec.state), b * w.blockS, Math.max(0, t));
  return g;
}

/** Story overlays: never advance or reseed the chain. */
export interface WeatherOverlay {
  region: string;
  state: WeatherStateId;
  from: GameTime;
  to: GameTime;
}

/** Deterministic per-day roll for a named event. */
function dayRoll(w: Weather, id: string, region: string, day: number): number {
  return new Rng(seedFrom('weather_event', w.seed, id, region, day)).next();
}

function eventDef(w: Weather, id: string): WeatherEventDef | undefined {
  return w.data.events.find((e) => e.id === id);
}

function chancePerDay(e: WeatherEventDef | undefined, region: string): number {
  if (!e) return 0;
  const c = e.chance_per_day ?? e.chance_per_game_day ?? e.chance_per_night;
  if (typeof c === 'number') return c;
  if (c && typeof c === 'object') return c[region] ?? 0;
  return 0;
}

/** sea_fog (l.6): fog forced for 2 blocks from 18:00 on days the 0.3 roll succeeds. */
export function seaFogActive(w: Weather, region: string, t: GameTime): boolean {
  const e = eventDef(w, 'sea_fog');
  if (!e || !e.regions.includes(region)) return false;
  const h = hourOf(t);
  const startH = 18;
  const endH = startH + (2 * w.blockS) / GAME_SECONDS_PER_HOUR;
  if (h < startH || h >= endH) return false;
  return dayRoll(w, 'sea_fog', region, dayOf(t)) < chancePerDay(e, region);
}

/** The effective state: story overlay, then sea fog, then the chain. */
export function effectiveStateAt(w: Weather, region: string, t: GameTime, overlays: readonly WeatherOverlay[] = []): { state: WeatherStateId; overlay: string | null } {
  for (const o of overlays) if (o.region === region && t >= o.from && t < o.to) return { state: o.state, overlay: 'story' };
  if (seaFogActive(w, region, t)) return { state: 'fog', overlay: 'sea_fog' };
  return { state: chainStateAt(w, region, blockOf(w, Math.max(0, t))), overlay: null };
}

/** Wind of one block: speed uniform in the state's range, direction prevailing +- 60 deg (Delta: onshore by day, offshore by night). */
export function blockWind(w: Weather, region: string, block: number, state: WeatherStateId): { fromDeg: number; speedMps: number } {
  const rm = regionModel(w, region);
  const def = stateDef(w, state);
  const r = new Rng(seedFrom('weather_wind', w.seed, region, block));
  const speed = Math.min(w.data.wind.cap_mps, def.wind_mps[0] + (def.wind_mps[1] - def.wind_mps[0]) * r.next());
  let prevailing = rm.def.climate.prevailing_wind_deg;
  if (region === 'the_gilded_delta') {
    const h = hourOf(block * w.blockS);
    prevailing = h >= 9 && h < 18 ? 135 : 315;
  }
  const fromDeg = (((prevailing + (r.next() * 120 - 60)) % 360) + 360) % 360;
  return { fromDeg, speedMps: speed };
}

/** Direction the wind blows TOWARD as an (x, z) unit vector, from a compass "from" bearing. */
export function windVector(fromDeg: number, speedMps: number): { x: number; z: number } {
  const toward = ((fromDeg + 180) * Math.PI) / 180;
  return { x: Math.sin(toward) * speedMps, z: -Math.cos(toward) * speedMps };
}

function lerpAngleDeg(a: number, b: number, f: number): number {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return (((a + d * f) % 360) + 360) % 360;
}

/**
 * Gust factor (1 = base). Gunplay's B.4 `gust(t)` stays the authority for bullets; this cheap deterministic version
 * drives grass sway, audio and the `weather.wind_gust` event.
 */
export function gustFactor(w: Weather, region: string, t: GameTime, speedMps: number): number {
  const ph = new Rng(seedFrom('weather_gust', w.seed, region));
  const p1 = ph.next() * 6.283;
  const p2 = ph.next() * 6.283;
  const realS = t / 30;
  const amp = 0.12 + 0.025 * speedMps;
  return Math.max(0.3, 1 + amp * (0.65 * Math.sin((2 * Math.PI * realS) / 7.3 + p1) + 0.55 * Math.sin((2 * Math.PI * realS) / 19.1 + p2)));
}

export type PrecipKind = 'none' | 'rain' | 'snow' | 'dust' | 'hail';

export interface ActiveWeatherEvent {
  id: string;
  region: string;
  intensity: number;
  data?: Record<string, number | string | boolean>;
}

export interface WeatherSample {
  region: string;
  t: GameTime;
  block: number;
  season: Season;
  band: TimeBand;
  /** The state now (after overlays) and the one it is blending from. */
  state: WeatherStateId;
  prevState: WeatherStateId;
  /** 0..1 progress of the 20-minute blend into `state` (1 = fully in it). */
  blend: number;
  overlay: string | null;
  visibilityM: number;
  soundMult: number;
  windFromDeg: number;
  windSpeedMps: number;
  /** Wind vector (where the air goes), m/s, +X east, +Z south. */
  wind: { x: number; z: number };
  gust: number;
  temperatureC: number;
  tempBand: string;
  wetness: number;
  snowDepthM: number;
  frozenLakes: string[];
  trackLifeMult: number;
  fireSpreadMult: number;
  animalActivityMult: number;
  cloudCover: number;
  precipitation: { kind: PrecipKind; intensity: number };
  fogFarM: number;
  flags: string[];
  npc: { seekShelterProb: number; outdoorWorkMult: number };
  events: ActiveWeatherEvent[];
}

export interface SampleOptions {
  overlays?: readonly WeatherOverlay[];
  /** Elevation of the sample point, m (temperature lapse rate). Default: the region's reference elevation. */
  elevM?: number;
  /** The point is in the Grand Terminus urban sub-region (coal smog). */
  urban?: boolean;
}

function precipOf(def: WeatherStateDef): { kind: PrecipKind; intensity: number } {
  const p = def.render.precipitation;
  if (!p) return { kind: 'none', intensity: 0 };
  const kind: PrecipKind = p.kind === 'snow' ? 'snow' : p.kind === 'dust' ? 'dust' : p.kind === 'hail' ? 'hail' : 'rain';
  return { kind, intensity: clamp(p.per_100m2 / 1000, 0, 1) };
}

export function tempBandOf(w: Weather, c: number): string {
  for (const b of w.data.temperature.bands) if (c < b.max_c) return b.id;
  return w.data.temperature.bands[w.data.temperature.bands.length - 1]!.id;
}

/** The full sample for a region at a time. */
export function sampleWeather(w: Weather, region: string, t: GameTime, o: SampleOptions = {}): WeatherSample {
  const rm = regionModel(w, region);
  const tt = Math.max(0, t);
  const block = blockOf(w, tt);
  const eff = effectiveStateAt(w, region, tt, o.overlays);
  const blockStart = block * w.blockS;
  const prevEff = block > 0 ? effectiveStateAt(w, region, blockStart - 1, o.overlays).state : eff.state;
  const blend = w.blendS > 0 ? clamp((tt - blockStart) / w.blendS, 0, 1) : 1;
  const a = stateDef(w, prevEff);
  const b = stateDef(w, eff.state);
  const L = (x: number, y: number) => x + (y - x) * blend;
  const season = w.opts.seasonPin ?? w.data.seasons.order[seasonIndexOfDay(w.data, dayOf(tt))]!;
  const windA = blockWind(w, region, Math.max(0, block - 1), prevEff);
  const windB = blockWind(w, region, block, eff.state);
  const windFrom = lerpAngleDeg(windA.fromDeg, windB.fromDeg, blend);
  const windSpeed = L(windA.speedMps, windB.speedMps);
  const ground = groundAt(w, region, tt);
  const temperatureC = temperatureFormula(rm.def, season, hourOf(tt), L(a.temp_offset_c, b.temp_offset_c), o.elevM);
  const events = activeWeatherEvents(w, region, tt, o);
  let visibilityM = L(a.visibility_m, b.visibility_m);
  let soundMult = L(a.sound_mult, b.sound_mult);
  let fogFarM = L(a.render.fog_far_m, b.render.fog_far_m);
  for (const e of events) {
    if (e.id === 'coal_smog' && o.urban) {
      visibilityM = Math.min(visibilityM, 300);
      fogFarM = Math.min(fogFarM, 300);
      soundMult *= 0.9;
    }
  }
  const pa = precipOf(a);
  const pb = precipOf(b);
  const precipitation = pb.kind !== 'none' ? { kind: pb.kind, intensity: pb.intensity * blend + (pa.kind === pb.kind ? pa.intensity * (1 - blend) : 0) } : { kind: pa.kind, intensity: pa.intensity * (1 - blend) };
  return {
    region,
    t: tt,
    block,
    season,
    band: timeBand(w.data, tt, w.opts.seasonPin),
    state: eff.state,
    prevState: prevEff,
    blend,
    overlay: eff.overlay,
    visibilityM,
    soundMult,
    windFromDeg: windFrom,
    windSpeedMps: windSpeed,
    wind: windVector(windFrom, windSpeed),
    gust: gustFactor(w, region, tt, windSpeed),
    temperatureC,
    tempBand: tempBandOf(w, temperatureC),
    wetness: ground.wetness,
    snowDepthM: ground.snowDepthM,
    frozenLakes: Object.keys(ground.lakes).filter((k) => ground.lakes[k]!.frozen),
    trackLifeMult: b.track_life_mult,
    fireSpreadMult: L(a.fire_spread_mult, b.fire_spread_mult),
    animalActivityMult: L(a.animal_activity_mult, b.animal_activity_mult),
    cloudCover: L(a.render.cloud_cover, b.render.cloud_cover),
    precipitation,
    fogFarM,
    flags: b.flags,
    npc: { seekShelterProb: b.npc.seek_shelter_prob, outdoorWorkMult: b.npc.outdoor_work_mult },
    events,
  };
}

/** Is a lake frozen (walkable "ice"; Old Glacier's season)? */
export function lakeFrozen(w: Weather, region: string, lake: string, t: GameTime): boolean {
  return groundAt(w, region, t).lakes[lake]?.frozen ?? false;
}

// ------------------------------------------------------------------ events (l.6)

/** The l.6 events active at (region, t). Position-dependent ones (dust devils, lightning) have their own queries. */
export function activeWeatherEvents(w: Weather, region: string, t: GameTime, o: SampleOptions = {}): ActiveWeatherEvent[] {
  const out: ActiveWeatherEvent[] = [];
  const h = hourOf(t);
  const day = dayOf(t);
  const season = w.opts.seasonPin ?? w.data.seasons.order[seasonIndexOfDay(w.data, day)]!;
  const block = blockOf(w, t);
  const st = () => effectiveStateAt(w, region, t, o.overlays).state;
  for (const e of w.data.events) {
    if (!e.regions.includes(region)) continue;
    switch (e.id) {
      case 'coal_smog':
        if (h >= 21 || h < 6) out.push({ id: e.id, region, intensity: 1, data: { visibility_m: 300, colour: '#6a6258', sound_mult: 0.9, urban_only: true } });
        break;
      case 'dawn_mist': {
        if (h < 5 || h >= 10) break;
        const at4 = chainStateAt(w, region, blockOf(w, day * GAME_SECONDS_PER_DAY + 4 * GAME_SECONDS_PER_HOUR));
        if (at4 === 'storm' || at4 === 'blizzard') break;
        if (dayRoll(w, e.id, region, day) >= chancePerDay(e, region)) break;
        const intensity = h < 9.5 ? 1 : 1 - (h - 9.5) / 0.5;
        out.push({ id: e.id, region, intensity, data: { depth_m: 3, visibility_m: 80 } });
        break;
      }
      case 'sea_fog':
        if (seaFogActive(w, region, t)) out.push({ id: e.id, region, intensity: 1 });
        break;
      case 'aurora': {
        if (season !== 'winter' || isDaylight(w.data, t, w.opts.seasonPin) || st() !== 'clear') break;
        const nightDay = h < 12 ? day - 1 : day;
        if (dayRoll(w, e.id, region, nightDay) < chancePerDay(e, region)) out.push({ id: e.id, region, intensity: 1 });
        break;
      }
      case 'flash_flood': {
        const s = chainStateAt(w, region, block);
        if (s !== 'storm') break;
        if (new Rng(seedFrom('weather_event', w.seed, e.id, region, block)).next() >= (e.chance_per_block ?? 0)) break;
        // Roar 40 real s (1200 game s) ahead, water rises 1.5 m over 60 real s (1800 game s), floods 1 game hour.
        const start = block * w.blockS + 1200;
        const dt = t - start;
        if (dt < -1200 || dt >= GAME_SECONDS_PER_HOUR) break;
        const rise = dt < 0 ? 0 : 1.5 * clamp(dt / 1800, 0, 1);
        out.push({ id: e.id, region, intensity: rise / 1.5, data: { phase: dt < 0 ? 'warning' : 'flood', water_rise_m: rise, where: e.where ?? '' } });
        break;
      }
      case 'tornado': {
        const s = chainStateAt(w, region, block);
        if (s !== 'supercell') break;
        const r = new Rng(seedFrom('weather_event', w.seed, e.id, region, block));
        if (r.next() >= (e.chance_per_block ?? 0)) break;
        // A 30 m funnel crossing 2 km at 12 m/s (real): 167 real s = 5000 game s, starting in the first hour of the block.
        const start = block * w.blockS + r.next() * GAME_SECONDS_PER_HOUR;
        const dur = (2000 / 12) * 30;
        if (t < start || t >= start + dur) break;
        out.push({ id: e.id, region, intensity: 1, data: { progress: (t - start) / dur, heading_deg: r.next() * 360, offset_x: r.range(-1500, 1500), offset_z: r.range(-1500, 1500), radius_m: 15, path_m: 2000 } });
        break;
      }
      case 'spadefoot_emergence': {
        const night = spadefootNight(w, region, t);
        if (night) out.push({ id: e.id, region, intensity: 1, data: { per_km2: 500, near_water_m: 200 } });
        break;
      }
      case 'grasshopper_swarm': {
        if (season !== 'summer' || !isDaylight(w.data, t, w.opts.seasonPin) || st() !== 'clear') break;
        if (!dryDays(w, region, day, 5)) break;
        if (dayRoll(w, e.id, region, day) < chancePerDay(e, region)) out.push({ id: e.id, region, intensity: 1, data: { radius_m: 150, speed_mps: 4 } });
        break;
      }
      case 'dust_devil':
        // Position-dependent: see dustDevilsNear. Flag the window so audio and horses can prepare.
        if (dustDevilWindow(w, region, t, o.overlays)) out.push({ id: e.id, region, intensity: 1, data: { rate_per_game_h_per_km2: e.rate_per_game_h_per_km2 ?? 0 } });
        break;
      default:
        break;
    }
  }
  return out;
}

/** No rain, storm, snow or blizzard block in the `days` whole game days before `day`. */
export function dryDays(w: Weather, region: string, day: number, days: number): boolean {
  if (day < days) return false;
  const perDay = GAME_SECONDS_PER_DAY / w.blockS;
  for (let b = (day - days) * perDay; b < day * perDay; b++) {
    const s = chainStateAt(w, region, b);
    if (s === 'rain' || s === 'storm' || s === 'snow' || s === 'blizzard' || s === 'supercell') return false;
  }
  return true;
}

/** spadefoot_emergence: the first storm night of a season (the night containing the first storm block after dark). */
export function spadefootNight(w: Weather, region: string, t: GameTime): boolean {
  if (isDaylight(w.data, t, w.opts.seasonPin)) return false;
  const day = dayOf(t);
  const seasonStartDay = Math.floor(day / w.data.seasons.game_days_per_season) * w.data.seasons.game_days_per_season;
  const perDay = GAME_SECONDS_PER_DAY / w.blockS;
  const nowBlock = blockOf(w, t);
  for (let b = seasonStartDay * perDay; b <= nowBlock; b++) {
    const bt = b * w.blockS;
    if (isDaylight(w.data, bt, w.opts.seasonPin) && isDaylight(w.data, bt + w.blockS - 1, w.opts.seasonPin)) continue;
    if (chainStateAt(w, region, b) !== 'storm') continue;
    // The night of that block: active from the block until the next sunrise.
    let e = bt;
    while (e < bt + GAME_SECONDS_PER_DAY && !isDaylight(w.data, e, w.opts.seasonPin)) e += 600;
    while (e < bt + GAME_SECONDS_PER_DAY && isDaylight(w.data, e, w.opts.seasonPin)) e += 600;
    while (e < bt + GAME_SECONDS_PER_DAY && !isDaylight(w.data, e, w.opts.seasonPin)) e += 600;
    return t >= bt && t < e;
  }
  return false;
}

function dustDevilWindow(w: Weather, region: string, t: GameTime, overlays?: readonly WeatherOverlay[]): boolean {
  const e = eventDef(w, 'dust_devil');
  if (!e || !e.regions.includes(region)) return false;
  const season = w.opts.seasonPin ?? w.data.seasons.order[seasonIndexOfDay(w.data, dayOf(t))]!;
  const h = hourOf(t);
  if (season !== 'summer' || h < 11 || h >= 17) return false;
  const s = effectiveStateAt(w, region, t, overlays).state;
  return s === 'scorching' || s === 'clear';
}

export interface DustDevil {
  id: string;
  x: number;
  z: number;
  radiusM: number;
  heightM: number;
  /** 0..1 through its life. */
  age: number;
}

/** Dust devils near a point (l.6): Poisson per 1 km tile per game hour, each living 1 game hour, drifting with the wind. */
export function dustDevilsNear(w: Weather, region: string, t: GameTime, x: number, z: number, radiusM: number): DustDevil[] {
  if (!dustDevilWindow(w, region, t)) return [];
  const e = eventDef(w, 'dust_devil')!;
  const rate = e.rate_per_game_h_per_km2 ?? 0;
  const hourIdx = Math.floor(t / GAME_SECONDS_PER_HOUR);
  const out: DustDevil[] = [];
  const tx0 = Math.floor((x - radiusM) / 1000);
  const tx1 = Math.floor((x + radiusM) / 1000);
  const tz0 = Math.floor((z - radiusM) / 1000);
  const tz1 = Math.floor((z + radiusM) / 1000);
  const wind = sampleWind(w, region, t);
  for (const hi of [hourIdx - 1, hourIdx]) {
    for (let tx = tx0; tx <= tx1; tx++) {
      for (let tz = tz0; tz <= tz1; tz++) {
        const r = new Rng(seedFrom('dust_devil', w.seed, region, tx, tz, hi));
        const n = poisson(r, rate);
        for (let k = 0; k < n; k++) {
          const born = hi * GAME_SECONDS_PER_HOUR + r.next() * GAME_SECONDS_PER_HOUR;
          const px = tx * 1000 + r.next() * 1000;
          const pz = tz * 1000 + r.next() * 1000;
          const age = (t - born) / GAME_SECONDS_PER_HOUR;
          if (age < 0 || age >= 1) continue;
          const drift = (t - born) / 30; // real seconds of drift
          const dx = px + wind.x * 0.5 * drift;
          const dz = pz + wind.z * 0.5 * drift;
          if (Math.hypot(dx - x, dz - z) > radiusM) continue;
          out.push({ id: `dd_${tx}_${tz}_${hi}_${k}`, x: dx, z: dz, radiusM: 15, heightM: 40, age });
        }
      }
    }
  }
  return out;
}

/** Wind only (cheaper than a full sample). */
export function sampleWind(w: Weather, region: string, t: GameTime): { x: number; z: number; fromDeg: number; speedMps: number } {
  const block = blockOf(w, Math.max(0, t));
  const blockStart = block * w.blockS;
  const blend = w.blendS > 0 ? clamp((t - blockStart) / w.blendS, 0, 1) : 1;
  const sNow = effectiveStateAt(w, region, t).state;
  const sPrev = block > 0 ? effectiveStateAt(w, region, blockStart - 1).state : sNow;
  const a = blockWind(w, region, Math.max(0, block - 1), sPrev);
  const b = blockWind(w, region, block, sNow);
  const fromDeg = lerpAngleDeg(a.fromDeg, b.fromDeg, blend);
  const speedMps = a.speedMps + (b.speedMps - a.speedMps) * blend;
  const v = windVector(fromDeg, speedMps);
  return { x: v.x, z: v.z, fromDeg, speedMps };
}

export function poisson(r: Rng, lambda: number): number {
  if (lambda <= 0) return 0;
  if (lambda > 30) return Math.max(0, Math.round(r.gaussian(lambda, Math.sqrt(lambda))));
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= r.next();
  } while (p > L);
  return k - 1;
}

// ------------------------------------------------------------------ lightning

export interface LightningStrike {
  index: number;
  t: GameTime;
  /** Offset from the listener, m. */
  dx: number;
  dz: number;
  distanceM: number;
  /** Thunder delay in real seconds (distance / 343 m/s). */
  thunderDelayRealS: number;
}

/**
 * Lightning in a storm or supercell block: one flash every 8 to 20 real s (240 to 600 game s), 0.3 to 6 km from the
 * listener (l.7). Deterministic per (region, block).
 */
export function lightningInBlock(w: Weather, region: string, block: number): LightningStrike[] {
  const s = stateDef(w, chainStateAt(w, region, block));
  if (!s.flags.includes('lightning')) return [];
  const r = new Rng(seedFrom('lightning', w.seed, region, block));
  const out: LightningStrike[] = [];
  let t = block * w.blockS + r.range(240, 600);
  let i = 0;
  while (t < (block + 1) * w.blockS) {
    const dist = 300 + 5700 * Math.pow(r.next(), 1.5);
    const bearing = r.next() * Math.PI * 2;
    out.push({ index: i++, t, dx: Math.sin(bearing) * dist, dz: -Math.cos(bearing) * dist, distanceM: dist, thunderDelayRealS: dist / 343 });
    t += r.range(240, 600);
  }
  return out;
}

// ------------------------------------------------------------------ render uniforms (l.7)

/** One plain object for the art team: every value the sky, cloud, precipitation, fog and ground shaders need. */
export interface WeatherUniforms {
  state: WeatherStateId;
  season: Season;
  timeBand: TimeBand;
  sunDir: { x: number; y: number; z: number };
  sunElevationDeg: number;
  skyZenith: string;
  skyHorizon: string;
  sunColour: string;
  sunIntensity: number;
  ambientIntensity: number;
  regionTint: string;
  cloudCover: number;
  cloudColour: string;
  /** Clouds within 3 km: cover x 40 (l.7). */
  cloudCount: number;
  rainIntensity: number;
  snowIntensity: number;
  dustIntensity: number;
  hailIntensity: number;
  fogColour: string;
  fogFarM: number;
  /** Exponential fog density so that 95% extinction lands at fogFarM. */
  fogDensity: number;
  heightFogDepthM: number;
  heightFogDensity: number;
  windX: number;
  windZ: number;
  windSpeedMps: number;
  gust: number;
  /** Grass sway amplitude, m (0.03 x wind). */
  grassSwayM: number;
  wetness: number;
  /** Terrain and figure colour multiplier for wetness (x0.75 at full). */
  wetDarken: number;
  snowDepthM: number;
  snowLineDropM: number;
  moonPhase: number;
  moonIllumination: number;
  moonUp: boolean;
  starsVisible: boolean;
  heatHaze: number;
  aurora: number;
  lightningFlash: number;
  grassColour: string;
  leafColour: string;
}

export function renderUniforms(w: Weather, region: string, t: GameTime, o: SampleOptions & { lightningFlash?: number } = {}): WeatherUniforms {
  const s = sampleWeather(w, region, t, o);
  const a = stateDef(w, s.prevState);
  const b = stateDef(w, s.state);
  const elev = sunElevationDeg(w.data, t, w.opts.seasonPin);
  const sky = skyAt(w.data, elev);
  const cover = s.cloudCover;
  const tintZ = mixHex(a.render.sky_zenith, b.render.sky_zenith, s.blend);
  const tintH = mixHex(a.render.sky_horizon, b.render.sky_horizon, s.blend);
  const dayness = clamp((elev + 6) / 16, 0, 1);
  const pk = s.precipitation.kind;
  const visual = w.data.seasons.visual[s.season] as Record<string, unknown>;
  const leaf = (visual['leaf'] as string | undefined) ?? ((visual['leaf_deciduous'] as string[] | null | undefined)?.[0] ?? (visual['grass'] as string));
  const mist = s.events.find((e) => e.id === 'dawn_mist');
  const fogFarM = s.fogFarM;
  const illum = moonIllumination(w.data, w.seed, t);
  const up = moonUp(w.data, w.seed, t, w.opts.seasonPin);
  return {
    state: s.state,
    season: s.season,
    timeBand: s.band,
    sunDir: sunDirection(w.data, t, w.opts.seasonPin),
    sunElevationDeg: elev,
    skyZenith: mixHex(sky.zenith, mixHex(sky.zenith, tintZ, dayness), cover),
    skyHorizon: mixHex(sky.horizon, mixHex(sky.horizon, tintH, dayness), cover),
    sunColour: sky.sun,
    sunIntensity: (a.render.sun_intensity + (b.render.sun_intensity - a.render.sun_intensity) * s.blend) * clamp(elev / 10 + 0.2, 0, 1),
    ambientIntensity: Math.max(sky.ambient * (a.render.ambient_intensity + (b.render.ambient_intensity - a.render.ambient_intensity) * s.blend) / 0.45, up ? 0.06 + 0.12 * illum : 0.06),
    regionTint: w.data.day.region_light_tint[region] ?? '#ffffff',
    cloudCover: cover,
    cloudColour: mixHex(a.render.cloud_colour, b.render.cloud_colour, s.blend),
    cloudCount: Math.round(cover * 40),
    rainIntensity: pk === 'rain' ? s.precipitation.intensity : 0,
    snowIntensity: pk === 'snow' ? s.precipitation.intensity : 0,
    dustIntensity: pk === 'dust' ? s.precipitation.intensity : 0,
    hailIntensity: pk === 'hail' ? s.precipitation.intensity : 0,
    fogColour: mixHex(a.render.fog_colour, b.render.fog_colour, s.blend),
    fogFarM,
    fogDensity: 3 / Math.max(1, fogFarM),
    heightFogDepthM: mist ? 3 : 0,
    heightFogDensity: mist ? (mist.intensity * 3) / 80 : 0,
    windX: s.wind.x,
    windZ: s.wind.z,
    windSpeedMps: s.windSpeedMps,
    gust: s.gust,
    grassSwayM: 0.03 * s.windSpeedMps * s.gust,
    wetness: s.wetness,
    wetDarken: 1 - 0.25 * s.wetness,
    snowDepthM: s.snowDepthM,
    snowLineDropM: Number(visual['snow_line_drop_m'] ?? 0),
    moonPhase: moonPhaseIndex(w.data, w.seed, t),
    moonIllumination: illum,
    moonUp: up,
    starsVisible: elev < -6 && cover < 0.5,
    heatHaze: s.state === 'scorching' ? 1 : 0,
    aurora: s.events.some((e) => e.id === 'aurora') ? 1 : 0,
    lightningFlash: o.lightningFlash ?? 0,
    grassColour: String(visual['grass'] ?? '#8fa858'),
    leafColour: leaf,
  };
}

/** Lerp two uniform sets across a region border (l.3: visibility, sky and precipitation blend over border_blend_m). */
export function blendUniforms(a: WeatherUniforms, b: WeatherUniforms, f: number): WeatherUniforms {
  const out = { ...(f < 0.5 ? a : b) } as WeatherUniforms;
  const rec = out as unknown as Record<string, unknown>;
  const ra = a as unknown as Record<string, unknown>;
  const rb = b as unknown as Record<string, unknown>;
  for (const k of Object.keys(a)) {
    const x = ra[k];
    const y = rb[k];
    if (typeof x === 'number' && typeof y === 'number') rec[k] = x + (y - x) * f;
    else if (typeof x === 'string' && typeof y === 'string' && x.startsWith('#') && y.startsWith('#')) rec[k] = mixHex(x, y, f);
  }
  return out;
}

/** Track ageing multiplier for the state at t (life multiplier of e.2). */
export function trackLifeMultAt(w: Weather, region: string, t: GameTime): number {
  return stateDef(w, effectiveStateAt(w, region, t).state).track_life_mult;
}

/** Ground surface override (l.5 footing) in the horse rules' surface ids. */
export type HorseSurfaceId = 'road' | 'grass' | 'tall_grass' | 'forest' | 'stone' | 'boardwalk' | 'sand' | 'mud' | 'mud_deep' | 'snow_shallow' | 'snow_deep' | 'ice' | 'rail_ballast' | 'track' | 'bridge' | 'shallow_water';

export function surfaceWithWeather(
  base: HorseSurfaceId,
  ground: { wetness: number; snowDepthM: number },
  ctx: { lowland?: boolean; region?: string; frozenLake?: boolean } = {},
): HorseSurfaceId {
  if (ctx.frozenLake) return 'ice';
  if (base === 'shallow_water' || base === 'bridge' || base === 'boardwalk' || base === 'track' || base === 'rail_ballast') return base;
  if (ground.snowDepthM >= 0.2) return 'snow_deep';
  if (ground.snowDepthM > 0) return 'snow_shallow';
  const dirt = base === 'road' || base === 'grass' || base === 'mud';
  const deepRegion = ctx.region === 'mudcat_bayou' || ctx.region === 'the_gilded_delta';
  if (dirt && ground.wetness > 0.9 && deepRegion && ctx.lowland) return 'mud_deep';
  if (dirt && ground.wetness > 0.7) return 'mud';
  return base;
}

export const WEATHER_TIME = { GAME_SECONDS_PER_HOUR, GAME_SECONDS_PER_DAY };
export { isLowTide };
