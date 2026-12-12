/**
 * The Courtesy: the generated private-car escape scenario (design 10.2-10.5, 10.8).
 *
 * Deterministic from `rng("capture_car", world_seed, capture_count)`. Output is a plain description the client
 * builds from: the consist (car modules), each car's windows/features/guards, the staff, the agents' posts,
 * two complications, every escape route with its requirements and viability, the trunk, a travel timeline and
 * the timer to Grand Terminus. At least three routes are always viable; the Terminus Gauntlet is the floor.
 *
 * Geometry convention: `cars[0]` is coupled behind the tender; higher index = further back. The agent car is
 * impassable (bunks full of agents): the player can reach the cars on his side of it ("reachable").
 */
import { Rng, clamp, seedFrom } from '../core';
import type { AgencyData } from './data';
import type { RailRoute } from './ports';

export type CarModule =
  | 'private_parlour'
  | 'sleeper'
  | 'dining_saloon'
  | 'galley'
  | 'observation'
  | 'baggage'
  | 'agent_car'
  | 'mail_car'
  | 'flatcar_with_a_carriage';

export type WindowState = 'open' | 'latched' | 'barred' | 'unlocked' | 'none';

export interface CourtesyCar {
  index: number;
  module: CarModule;
  windows: WindowState;
  reachable: boolean;
  /** vestibule_ladder, emergency_cord, porter_uniform, chef_uniform, mail_sacks, valets_trunk, gift_carriage, ramp, rear_platform, bunks */
  features: string[];
  /** Absurd interior flourishes that grow with captures (string quartet at 3, aquarium at 5 ...). */
  extras: string[];
  /** Named anchors in the kit model where it fits (the Courtesy itself: captive_seat, wardrobe, desk, window_escape_N). */
  anchors: string[];
}

export interface GuardPost {
  agent_id: string;
  role: 'agent' | 'chaperone';
  car_index: number;
  post: 'parlour_door' | 'bunks' | 'vestibule' | 'dining' | 'baggage' | 'roof' | 'water_stop_platform';
}

export type TimelineKind = 'bridge' | 'water_stop' | 'service_stop' | 'slow_curve' | 'station_pass' | 'arrival';

export interface TimelineEvent {
  at_s: number;
  kind: TimelineKind;
  duration_s: number;
  speed_kmh: number;
  note?: string;
}

export type RouteId =
  | 'window_leap'
  | 'roof_run'
  | 'uncouple'
  | 'emergency_brake'
  | 'pose_as_staff'
  | 'bribe_porter'
  | 'mail_yourself'
  | 'feign_illness'
  | 'outdrink_escort'
  | 'gift_carriage'
  | 'gang_rescue';

export interface CourtesyRoute {
  id: RouteId;
  viable: boolean;
  /** Counts toward the guaranteed three (gang rescue is a "may", so it never counts). */
  counts: boolean;
  /** Human-readable requirements; all hold when `viable`. */
  requirements: string[];
  /** Why it is not viable, when it is not. */
  blocked_by: string[];
  car_indices: number[];
  anchors: string[];
  /** Time windows (s from wake-up) when this route works best or at all. */
  windows_s: [number, number][];
  cost?: { cash_c?: number; cover?: { hunch_present: number }; snare_risk?: boolean; landing_damage_hp?: number; nerve?: number };
  notes: string[];
}

export interface Staff {
  valet: 1;
  chef: 1;
  porter: 1;
  maid: 0 | 1;
}

export interface Sympathiser {
  who: 'porter' | 'maid';
  sympathy: number;
  /** At 2+: a helpful item left for him. */
  item: 'hairpin' | 'unlocked_window' | null;
  /** At 3+: bribe_porter is free. */
  free_bribe: boolean;
}

export interface Trunk {
  car_index: number;
  on_escape_path: boolean;
  locked: boolean;
  /** Where the key is, if locked. */
  key_at: 'agent_car' | null;
}

export interface CourtesyInput {
  world_seed: number;
  /** This capture's number (1 for the first capture). */
  capture_number: number;
  agency_tier: number;
  region: string;
  route: RailRoute;
  /** Sympathy of the sympathiser after this capture's increment. */
  sympathy: number;
  last_complications: string[];
  last_modules: string[];
  /** Courier invitation accepted: the comfortable route (cabin window unlocked) is always there. */
  voluntary: boolean;
  gang_witnessed: boolean;
  spirits: number;
  cash_c: number;
  fresh_notes_c: number;
  /** Mission data `capture_override`: forced modules/complications. */
  override?: { modules?: CarModule[]; complications?: string[] };
}

export interface CourtesyScenario {
  seed: number;
  capture_number: number;
  agency_tier: number;
  region: string;
  scenic_route: boolean;
  route_km: number;
  line_id: string;
  timer_s: number;
  consist: string[];
  cars: CourtesyCar[];
  parlour_index: number;
  agent_car_index: number;
  staff: Staff;
  sympathiser: Sympathiser;
  agents: GuardPost[];
  complications: string[];
  routes: CourtesyRoute[];
  viable_count: number;
  trunk: Trunk;
  timeline: TimelineEvent[];
  start_anchor: 'captive_seat';
  /** Polish 100, Grime 0, white tie and tails, a carnation; breakfast is being laid out. */
  wake_up: { polish: number; grime: number; outfit: 'white_tie'; valet_at: 'desk' };
  /** Always available, never counted: the station escape that always succeeds. */
  floor: { id: 'terminus_gauntlet'; duration_s: number; always_succeeds: true };
  /** Repairs applied to reach three viable routes (for tuning; empty in most scenarios). */
  repairs: string[];
}

export const COURTESY_ANCHORS = { seat: 'captive_seat', wardrobe: 'wardrobe', desk: 'desk', windows: ['window_escape_1', 'window_escape_2', 'window_escape_3', 'window_escape_4'] } as const;

/** Interior flourishes by capture number (10.8). Not in agency.json; see README. */
export const ABSURD_EXTRAS: { from: number; extra: string }[] = [
  { from: 3, extra: 'string_quartet' },
  { from: 5, extra: 'aquarium' },
  { from: 7, extra: 'conservatory_of_potted_palms' },
  { from: 9, extra: 'portrait_gallery_of_ancestors' },
];

const NOMINAL_KMH = 60;
const OPTIONAL: CarModule[] = ['sleeper', 'dining_saloon', 'galley', 'observation', 'mail_car', 'flatcar_with_a_carriage'];
const PASSENGER: CarModule[] = ['private_parlour', 'sleeper', 'dining_saloon', 'galley', 'observation', 'mail_car', 'baggage', 'agent_car'];

export function courtesySeed(worldSeed: number, captureCount: number): number {
  return seedFrom('capture_car', worldSeed, captureCount);
}

/** Number of agents aboard: 2 + floor(Tier/2) + floor(previous captures/2), max 7 (10.2). */
export function courtesyAgentCount(data: AgencyData, tier: number, captureNumber: number): number {
  return Math.min(data.capture.agents_max, 2 + Math.floor(tier / 2) + Math.floor(Math.max(0, captureNumber - 1) / data.capture.escalation.agent_plus_every_captures));
}

/** Timer to arrival: clamp(route_km / 60 km/h, 9, 15) real minutes (the private schedule is compressed). */
export function courtesyTimerS(data: AgencyData, routeKm: number): number {
  const t = data.capture.time_to_arrival_real_min;
  return Math.round(clamp((routeKm / NOMINAL_KMH) * 60, t.min, t.max) * 60);
}

// ---------------------------------------------------------------- internal working model

interface WorkGuard {
  agent_id: string;
  role: GuardPost['role'];
  module: CarModule;
  post: GuardPost['post'];
}

interface Work {
  rng: Rng;
  input: CourtesyInput;
  data: AgencyData;
  order: CarModule[];
  /** Keyed by module (modules are unique in a consist), so repairs can reorder cars safely. */
  windows: Partial<Record<CarModule, WindowState>>;
  guards: WorkGuard[];
  timer: number;
  timeline: TimelineEvent[];
  complications: string[];
  sympathiser: Sympathiser;
  staff: Staff;
  trunkOnPath: boolean;
  repairs: string[];
}

function reachableSet(order: CarModule[]): boolean[] {
  const p = order.indexOf('private_parlour');
  const a = order.indexOf('agent_car');
  return order.map((_, i) => (a < p ? i > a : i < a));
}

function windowsFor(rng: Rng, m: CarModule, tier: number): WindowState {
  switch (m) {
    case 'private_parlour':
      return tier >= 3 ? 'barred' : 'latched';
    case 'agent_car':
    case 'mail_car':
      return 'barred';
    case 'baggage':
      return 'latched';
    case 'flatcar_with_a_carriage':
      return 'none';
    default: {
      const r = rng.next();
      return r < 0.55 ? 'open' : r < 0.85 ? 'latched' : 'barred';
    }
  }
}

function hasStop(w: Work): boolean {
  return w.timeline.some((e) => e.kind === 'water_stop' || e.kind === 'service_stop');
}
function hasSlow(w: Work): boolean {
  return w.timeline.some((e) => e.kind === 'slow_curve' || e.kind === 'station_pass' || e.kind === 'bridge' || e.kind === 'water_stop' || e.kind === 'service_stop');
}

function featuresOf(m: CarModule, trunkHere: boolean): string[] {
  const f: string[] = [];
  if (m !== 'flatcar_with_a_carriage') f.push('vestibule_ladder');
  if (m === 'dining_saloon') f.push('emergency_cord');
  if (m === 'sleeper') f.push('porter_uniform');
  if (m === 'galley') f.push('chef_uniform');
  if (m === 'mail_car') f.push('mail_sacks');
  if (m === 'agent_car') f.push('bunks', 'trunk_key');
  if (m === 'observation') f.push('rear_platform');
  if (m === 'flatcar_with_a_carriage') f.push('gift_carriage', 'ramp');
  if (m === 'private_parlour') f.push('breakfast_table');
  if (trunkHere) f.push('valets_trunk');
  return f;
}

function usableWindow(state: WindowState, hairpin: boolean): boolean {
  return state === 'open' || state === 'unlocked' || (state === 'latched' && hairpin);
}

/** Evaluate every route against the working model. */
function evaluate(w: Work): CourtesyRoute[] {
  const { order, windows, guards, input, data } = w;
  const reach = reachableSet(order);
  const tier = input.agency_tier;
  const hairpin = w.sympathiser.item === 'hairpin';
  const idx = (m: CarModule) => order.indexOf(m);
  const reachable = (m: CarModule) => idx(m) >= 0 && reach[idx(m)]!;
  const stopWins = w.timeline.filter((e) => e.kind === 'water_stop' || e.kind === 'service_stop').map((e) => [e.at_s, e.at_s + e.duration_s] as [number, number]);
  const slowWins = w.timeline.filter((e) => e.kind !== 'arrival').map((e) => [e.at_s, e.at_s + e.duration_s] as [number, number]);
  const routes: CourtesyRoute[] = [];
  const mk = (id: RouteId, viable: boolean, req: string[], blocked: string[], extra: Partial<CourtesyRoute> = {}): void => {
    routes.push({ id, viable, counts: id !== 'gang_rescue', requirements: req, blocked_by: viable ? [] : blocked, car_indices: [], anchors: [], windows_s: [], notes: [], ...extra });
  };

  // Window leap
  {
    const cars: number[] = [];
    order.forEach((m, i) => {
      if (!reach[i]) return;
      if (m === 'flatcar_with_a_carriage' || usableWindow(windows[m] ?? 'barred', hairpin)) cars.push(i);
    });
    const anchors: string[] = [];
    const p = idx('private_parlour');
    if (cars.includes(p)) anchors.push(...COURTESY_ANCHORS.windows.slice(0, 2));
    mk('window_leap', cars.length > 0, ['a reachable car whose window is not barred'], ['every reachable window is barred or locked'], {
      car_indices: cars,
      anchors,
      windows_s: [[0, 0]],
      cost: { landing_damage_hp: Number(data.capture.routes['window_leap']?.['damage_hp_over_50kmh'] ?? 15) },
      notes: ['15 HP at >= 50 km/h; none during a stop, slow section or over water', 'formal wear torn (comic)'],
    });
  }
  // Roof run
  {
    const cars = order.map((m, i) => (reach[i] && m !== 'flatcar_with_a_carriage' ? i : -1)).filter((i) => i >= 0);
    const jump = w.timeline.filter((e) => e.kind === 'bridge' || e.kind === 'slow_curve' || e.kind === 'station_pass' || e.kind === 'water_stop' || e.kind === 'service_stop');
    mk('roof_run', cars.length > 0 && jump.length > 0, ['a vestibule ladder', 'a bridge over water or a slow section to jump at'], cars.length ? ['no bridge or slow section on this run'] : ['no reachable ladder'], {
      car_indices: cars,
      windows_s: jump.map((e) => [e.at_s, e.at_s + e.duration_s] as [number, number]),
      notes: ['agents follow on the roofs', 'low bridges: duck prompt'],
    });
  }
  // Uncouple: a coupling behind the agent car with the rear half free of agents.
  {
    const a = idx('agent_car');
    const n = order.length;
    let found = -1;
    for (let k = a; k <= n - 2; k++) {
      if (!reach[k + 1]) continue;
      let free = true;
      for (let j = k + 1; j < n; j++) if (guards.some((g) => g.module === order[j] && g.post !== 'water_stop_platform')) free = false;
      if (free) {
        found = k;
        break;
      }
    }
    mk('uncouple', found >= 0, ['reach the coupling between two cars behind the agent car', 'the rear half free of agents', 'hold the pin 4 s'], ['the agent car is behind him, or agents ride in the rear half'], {
      car_indices: found >= 0 ? [found, found + 1] : [],
      anchors: found >= 0 ? ['coupler_rear', 'coupler_front'] : [],
      notes: ['the rear cars coast to a stop', `hold ${Number(data.capture.routes['uncouple']?.['hold_s'] ?? 4)} s`],
    });
  }
  // Emergency brake
  mk('emergency_brake', reachable('dining_saloon'), ['the emergency cord in the dining saloon'], ['no reachable dining saloon'], {
    car_indices: idx('dining_saloon') >= 0 ? [idx('dining_saloon')] : [],
    notes: [`train halts ${Number(data.capture.routes['emergency_brake']?.['halt_s'] ?? 60)} s`, 'agents alerted'],
  });
  // Pose as staff
  {
    const uni = (['sleeper', 'galley'] as CarModule[]).filter(reachable).map(idx);
    const ok = uni.length > 0 && hasStop(w);
    mk('pose_as_staff', ok, ["the porter's or chef's spare uniform (sleeper or galley)", 'a water stop to walk off at'], uni.length ? ['no stop on this run'] : ['no reachable sleeper or galley'], {
      car_indices: uni,
      windows_s: stopWins,
      notes: ['Polish 100: Reflex-heavy (staff must not be too posh)'],
    });
  }
  // Bribe the porter
  {
    const cost = Math.round(Number(data.capture.routes['bribe_porter']?.['cost_c_per_tier'] ?? 2000) * Math.max(1, tier));
    const free = w.sympathiser.free_bribe && w.sympathiser.who === 'porter';
    const ok = free || input.cash_c + input.fresh_notes_c >= cost;
    mk('bribe_porter', ok, free ? ['the sympathetic porter does it for free'] : [`$${(cost / 100).toFixed(2)} (Fresh Notes ok)`], ['cannot afford the porter'], {
      cost: { cash_c: free ? 0 : cost },
      notes: ['Palaver ASK'],
    });
  }
  // Mail yourself
  mk('mail_yourself', reachable('mail_car'), ['a reachable mail car'], [idx('mail_car') >= 0 ? 'the mail car is beyond the agent car' : 'no mail car'], {
    car_indices: idx('mail_car') >= 0 ? [idx('mail_car')] : [],
    notes: ['sorted off at the next town'],
  });
  // Feign illness
  {
    const minTier = Number(data.capture.routes['feign_illness']?.['doctor_agent_tier_min'] ?? 4);
    mk('feign_illness', tier < minTier, ['Palaver with the valet: the train stops at a doctor\'s town'], [`at Tier ${minTier}+ the doctor is an agent`], {
      anchors: ['desk'],
      notes: tier >= minTier ? ['the doctor is an agent (a trap)'] : [],
    });
  }
  // Outdrink the escort
  mk('outdrink_escort', w.complications.includes('dinner_service') && idx('dining_saloon') >= 0, ['the dinner_service complication', 'a drinking game against the senior agent'], ['no dinner service on this run'], {
    car_indices: idx('dining_saloon') >= 0 ? [idx('dining_saloon')] : [],
  });
  // The gift carriage
  mk('gift_carriage', reachable('flatcar_with_a_carriage') && hasSlow(w), ['the flatcar with the gift carriage', 'a slow section to release the ramp'], [idx('flatcar_with_a_carriage') >= 0 ? 'flatcar unreachable or no slow section' : 'no gift carriage on this train'], {
    car_indices: idx('flatcar_with_a_carriage') >= 0 ? [idx('flatcar_with_a_carriage')] : [],
    windows_s: slowWins,
    notes: ['maximal comedy'],
  });
  // Gang rescue (never counted)
  {
    const sp = Number(data.capture.routes['gang_rescue']?.['spirits_min'] ?? 50);
    const hunch = Number(data.capture.routes['gang_rescue']?.['hunch_present'] ?? 20);
    mk('gang_rescue', input.gang_witnessed && input.spirits >= sp, ['the gang saw the capture', `camp Spirits >= ${sp}`], ['the gang did not see it, or Spirits too low'], {
      cost: { cover: { hunch_present: hunch } },
      notes: ['costs Cover: they see the private car, the tails, the valet calling him "Master Cornelius"', 'a Legend Fib can cancel it'],
    });
  }
  return routes;
}

const countViable = (rs: CourtesyRoute[]) => rs.filter((r) => r.viable && r.counts).length;

/** Fixed slot for observation (last) and the flatcar (last, or just before the observation car). */
function arrange(rng: Rng, free: CarModule[], far: CarModule[], agentAhead: boolean): CarModule[] {
  const rearSide = agentAhead ? free : far;
  const frontSide = agentAhead ? far : free;
  for (const special of ['flatcar_with_a_carriage', 'observation'] as CarModule[]) {
    const i = frontSide.indexOf(special);
    if (i >= 0) {
      frontSide.splice(i, 1);
      rearSide.push(special);
    }
  }
  const tail: CarModule[] = [];
  for (const special of ['flatcar_with_a_carriage', 'observation'] as CarModule[]) {
    const i = rearSide.indexOf(special);
    if (i >= 0) {
      rearSide.splice(i, 1);
      tail.push(special);
    }
  }
  rng.shuffle(frontSide);
  rng.shuffle(rearSide);
  return [...frontSide, 'agent_car', ...rearSide, ...tail];
}

/** Generate the Courtesy scenario for a capture. Pure and deterministic. */
export function generateCourtesy(data: AgencyData, input: CourtesyInput): CourtesyScenario {
  const seed = courtesySeed(input.world_seed, input.capture_number);
  const rng = new Rng(seed);
  const tier = clamp(Math.round(input.agency_tier), 1, 5);

  // Route and timer.
  const scenic = input.route.in_delta;
  const routeKm = scenic ? rng.range(9, 15) : input.route.route_km;
  const timer = courtesyTimerS(data, routeKm);

  // Complications: 2, never repeating the last capture's.
  const pool = data.capture.complications.filter((c) => !input.last_complications.includes(c));
  let complications: string[] = [];
  for (const c of input.override?.complications ?? []) if (!complications.includes(c)) complications.push(c);
  while (complications.length < data.capture.complications_per_capture && pool.some((c) => !complications.includes(c))) {
    complications.push(rng.pick(pool.filter((c) => !complications.includes(c))));
  }
  complications = complications.slice(0, Math.max(data.capture.complications_per_capture, input.override?.complications?.length ?? 0));

  // Staff and the sympathiser.
  const staff: Staff = { valet: 1, chef: 1, porter: 1, maid: rng.chance(0.5) ? 1 : 0 };
  const sympathy = Math.max(0, input.sympathy);
  const who: 'porter' | 'maid' = staff.maid && rng.chance(0.5) ? 'maid' : 'porter';
  const item = sympathy >= data.capture.escalation.sympathy_item_at ? (rng.chance(0.5) ? 'hairpin' : 'unlocked_window') : null;
  const freeAt = Number(data.capture.routes['bribe_porter']?.['free_at_sympathy'] ?? 3);
  const sympathiser: Sympathiser = { who, sympathy, item, free_bribe: sympathy >= freeAt };

  // Consist: parlour, agent car and baggage always; 3-6 cars in all.
  const [minCars, maxCars] = data.capture.consist_cars;
  const nCars = rng.int(minCars, maxCars);
  const mailShare = Number(data.capture.routes['mail_yourself']?.['scenario_share'] ?? 1 / 3);
  const flatShare = Number(data.capture.routes['gift_carriage']?.['chance'] ?? 0.15);
  const optional: CarModule[] = [];
  const forced = (input.override?.modules ?? []).filter((m) => OPTIONAL.includes(m));
  for (const m of forced) if (!optional.includes(m)) optional.push(m);
  if (complications.includes('dinner_service') && !optional.includes('dining_saloon')) optional.push('dining_saloon');
  if (!optional.includes('mail_car') && rng.chance(mailShare)) optional.push('mail_car');
  if (!optional.includes('flatcar_with_a_carriage') && rng.chance(flatShare)) optional.push('flatcar_with_a_carriage');
  const fillers: CarModule[] = ['sleeper', 'dining_saloon', 'galley', 'observation'];
  while (optional.length < nCars - 3) {
    const left = fillers.filter((m) => !optional.includes(m));
    if (!left.length) break;
    optional.push(rng.weighted(left, (m) => (input.last_modules.includes(m) ? 0.5 : 1)));
  }
  while (optional.length > maxCars - 3) {
    // Keep the forced ones and the ones a complication needs; drop the most recent filler.
    const dropIdx = [...optional].reverse().findIndex((m) => !forced.includes(m) && !(m === 'dining_saloon' && complications.includes('dinner_service')));
    if (dropIdx < 0) break;
    optional.splice(optional.length - 1 - dropIdx, 1);
  }

  // Sides of the agent car: the parlour's side is reachable.
  const trunkOnPath = rng.chance(data.capture.losses.trunk_on_path_chance);
  const agentAhead = rng.chance(0.6);
  const free: CarModule[] = ['private_parlour'];
  const far: CarModule[] = [];
  (trunkOnPath ? free : far).push('baggage');
  for (const m of optional) (rng.chance(0.65) ? free : far).push(m);
  const order = arrange(rng, free, far, agentAhead);

  const w: Work = {
    rng,
    input: { ...input, agency_tier: tier },
    data,
    order,
    windows: {},
    guards: [],
    timeline: [],
    complications,
    sympathiser,
    staff,
    trunkOnPath,
    repairs: [],
    timer,
  };
  for (const m of order) w.windows[m] = windowsFor(rng, m, tier);
  if (input.voluntary || item === 'unlocked_window') w.windows['private_parlour'] = 'unlocked';

  // Timeline.
  const at = (frac: number) => Math.round(timer * frac);
  if (complications.includes('bridge')) w.timeline.push({ at_s: Math.round(rng.range(240, 360)), kind: 'bridge', duration_s: 25, speed_kmh: 40, note: 'a long trestle over a river: roof jump into water, no damage' });
  if (complications.includes('water_stop')) w.timeline.push({ at_s: at(0.5) - 45, kind: 'water_stop', duration_s: 90, speed_kmh: 0, note: 'easy exit, heavier guard' });
  if (complications.includes('brass_band')) w.timeline.push({ at_s: at(rng.range(0.3, 0.7)), kind: 'station_pass', duration_s: 20, speed_kmh: 20, note: 'a station band plays the academy song (Reflex Major)' });
  if (rng.chance(0.5)) w.timeline.push({ at_s: at(rng.range(0.15, 0.85)), kind: 'slow_curve', duration_s: 30, speed_kmh: 20 });
  if (timer >= 11 * 60 && !complications.includes('water_stop') && rng.chance(0.4)) w.timeline.push({ at_s: at(rng.range(0.35, 0.65)), kind: 'service_stop', duration_s: 45, speed_kmh: 0, note: 'taking on water' });

  // Agents and their posts.
  placeGuards(w, tier);

  // Guarantee three viable routes.
  let routes = evaluate(w);
  const fixes = rng.shuffle(['window', 'curve', 'dining', 'uncouple', 'staff']);
  let fi = 0;
  let safety = 0;
  while (countViable(routes) < data.capture.min_viable_routes && safety++ < 12) {
    const fix = fi < fixes.length ? fixes[fi++]! : ['window', 'curve', 'dining', 'uncouple'][safety % 4]!;
    applyFix(w, fix, routes);
    routes = evaluate(w);
  }

  const order2 = w.order;
  const reach = reachableSet(order2);
  const extras = ABSURD_EXTRAS.filter((e) => input.capture_number >= e.from).map((e) => e.extra);
  const extraCars = order2.map((m, i) => (m !== 'agent_car' && m !== 'flatcar_with_a_carriage' && m !== 'baggage' && m !== 'mail_car' ? i : -1)).filter((i) => i >= 0);
  const extrasAt: Record<number, string[]> = {};
  extras.forEach((e, k) => {
    const i = extraCars[(k + seed) % extraCars.length]!;
    (extrasAt[i] ??= []).push(e);
  });
  const baggageIdx = order2.indexOf('baggage');
  const cars: CourtesyCar[] = order2.map((m, i) => ({
    index: i,
    module: m,
    windows: w.windows[m] ?? 'barred',
    reachable: reach[i]!,
    features: featuresOf(m, i === baggageIdx),
    extras: extrasAt[i] ?? [],
    anchors: m === 'private_parlour' ? ['captive_seat', 'wardrobe', 'desk', ...COURTESY_ANCHORS.windows] : [],
  }));
  w.timeline.sort((a, b) => a.at_s - b.at_s);
  w.timeline.push({ at_s: timer, kind: 'arrival', duration_s: 0, speed_kmh: 0, note: 'Grand Terminus: the Terminus Gauntlet' });
  const locked = complications.includes('locked_trunk');
  return {
    seed,
    capture_number: input.capture_number,
    agency_tier: tier,
    region: input.region,
    scenic_route: scenic,
    route_km: Math.round(routeKm * 10) / 10,
    line_id: scenic ? 'scenic_loop' : input.route.line_id,
    timer_s: timer,
    consist: ['locomotive', 'tender', ...order2],
    cars,
    parlour_index: order2.indexOf('private_parlour'),
    agent_car_index: order2.indexOf('agent_car'),
    staff,
    sympathiser,
    agents: w.guards.map((g) => ({ agent_id: g.agent_id, role: g.role, car_index: order2.indexOf(g.module), post: g.post })),
    complications,
    routes,
    viable_count: countViable(routes),
    trunk: { car_index: baggageIdx, on_escape_path: reach[baggageIdx]!, locked: locked && sympathiser.item !== 'hairpin', key_at: locked && sympathiser.item !== 'hairpin' ? 'agent_car' : null },
    timeline: w.timeline,
    start_anchor: 'captive_seat',
    wake_up: { polish: data.capture.losses.polish, grime: data.capture.losses.grime, outfit: 'white_tie', valet_at: 'desk' },
    floor: { id: 'terminus_gauntlet', duration_s: data.capture.terminus_gauntlet.duration_real_s, always_succeeds: true },
    repairs: w.repairs,
  };
}

function placeGuards(w: Work, tier: number): void {
  const { rng, data, order } = w;
  const count = courtesyAgentCount(data, tier, w.input.capture_number);
  const guards: WorkGuard[] = [];
  let n = 0;
  const add = (role: GuardPost['role'], module: CarModule, post: GuardPost['post']) => guards.push({ agent_id: `agent_${++n}`, role, module, post });
  if (tier >= data.capture.chaperone_tier_min) add('chaperone', 'agent_car', 'bunks');
  // Someone always minds the captive's door.
  if (guards.length < count) add('agent', 'private_parlour', 'parlour_door');
  while (guards.length < count) {
    const options: [GuardPost['post'], CarModule, number][] = [['bunks', 'agent_car', 3]];
    const vestibules = order.filter((m) => m !== 'agent_car' && m !== 'flatcar_with_a_carriage');
    if (vestibules.length) options.push(['vestibule', rng.pick(vestibules), 2]);
    if (order.includes('dining_saloon')) options.push(['dining', 'dining_saloon', 1.5]);
    options.push(['baggage', 'baggage', 1]);
    if (tier >= 4) options.push(['roof', rng.pick(order), 1]);
    const [post, module] = rng.weighted(options, (o) => o[2]);
    add('agent', module, post);
  }
  if (w.complications.includes('water_stop') && guards.length < data.capture.agents_max) add('agent', 'private_parlour', 'water_stop_platform');
  w.guards = guards;
}

/** Repairs that make one more route viable; each is a plausible in-fiction cause. */
function applyFix(w: Work, fix: string, routes: CourtesyRoute[]): void {
  const viable = (id: RouteId) => routes.find((r) => r.id === id)?.viable ?? false;
  switch (fix) {
    case 'window':
      if (!viable('window_leap')) {
        w.windows['private_parlour'] = 'unlocked';
        w.repairs.push('the porter forgot to lock the parlour window');
      }
      break;
    case 'curve':
      if (!viable('roof_run')) {
        w.timeline.push({ at_s: Math.round(w.rng.range(0.2, 0.8) * w.timer), kind: 'slow_curve', duration_s: 30, speed_kmh: 20 });
        w.repairs.push('a slow curve through the cuttings');
      }
      break;
    case 'dining':
      if (!viable('emergency_brake')) {
        const di = w.order.indexOf('dining_saloon');
        if (di >= 0) w.order.splice(di, 1);
        const n = w.order.length;
        if (n >= w.data.capture.consist_cars[1]) {
          // Replace an optional car (never parlour, agent car, baggage, or a car a complication needs).
          const victim = w.order.findIndex((m) => OPTIONAL.includes(m) && m !== 'flatcar_with_a_carriage' && m !== 'observation');
          const victim2 = victim >= 0 ? victim : w.order.findIndex((m) => OPTIONAL.includes(m));
          if (victim2 >= 0) {
            const gone = w.order.splice(victim2, 1)[0]!;
            delete w.windows[gone];
            for (const g of w.guards) if (g.module === gone) { g.module = 'agent_car'; g.post = 'bunks'; }
          }
        }
        // Put the dining saloon on his side, next to the parlour.
        const pi = w.order.indexOf('private_parlour');
        const ai = w.order.indexOf('agent_car');
        w.order.splice(ai < pi ? pi + 1 : pi, 0, 'dining_saloon');
        w.windows['dining_saloon'] ??= windowsFor(w.rng, 'dining_saloon', w.input.agency_tier);
        fixRearSpecials(w);
        w.repairs.push('a dining saloon coupled at the last station');
      }
      break;
    case 'uncouple':
      if (!viable('uncouple')) {
        // Put the agent car ahead of the parlour and keep the rear half clear: agents gather in the agent car.
        const others = w.order.filter((m) => m !== 'agent_car' && m !== 'flatcar_with_a_carriage' && m !== 'observation');
        const tail = w.order.filter((m) => m === 'flatcar_with_a_carriage' || m === 'observation');
        const pi = others.indexOf('private_parlour');
        const front = others.slice(0, pi);
        const back = others.slice(pi);
        w.order = [...front, 'agent_car', ...back, ...tail];
        const a = w.order.indexOf('agent_car');
        for (const g of w.guards) if (w.order.indexOf(g.module) > a && g.post !== 'water_stop_platform') { g.module = 'agent_car'; g.post = 'bunks'; }
        w.repairs.push('the agents retire to their car for a briefing');
      }
      break;
    case 'staff':
      if (!viable('pose_as_staff')) {
        const reach = reachableSet(w.order);
        const hasUni = w.order.some((m, i) => (m === 'sleeper' || m === 'galley') && reach[i]);
        if (!hasUni) return;
        if (!hasStop(w)) {
          w.timeline.push({ at_s: Math.round(w.timer * 0.5), kind: 'service_stop', duration_s: 45, speed_kmh: 0, note: 'taking on water' });
          w.repairs.push('a stop to take on water');
        }
      }
      break;
  }
}

/** Observation stays last; the flatcar stays at the rear. */
function fixRearSpecials(w: Work): void {
  for (const special of ['flatcar_with_a_carriage', 'observation'] as CarModule[]) {
    const i = w.order.indexOf(special);
    if (i >= 0) {
      w.order.splice(i, 1);
      w.order.push(special);
    }
  }
}

/**
 * Invariants every scenario must hold (used by tests and by the client in debug builds). Returns the problems.
 */
export function validateCourtesy(data: AgencyData, s: CourtesyScenario, input: CourtesyInput): string[] {
  const p: string[] = [];
  const mods = s.cars.map((c) => c.module);
  const [lo, hi] = data.capture.consist_cars;
  if (mods.length < lo || mods.length > hi) p.push(`consist has ${mods.length} cars`);
  for (const m of ['private_parlour', 'agent_car', 'baggage'] as CarModule[]) if (mods.filter((x) => x === m).length !== 1) p.push(`needs exactly one ${m}`);
  if (new Set(mods).size !== mods.length) p.push('duplicate car modules');
  if (mods.includes('observation') && mods[mods.length - 1] !== 'observation') p.push('observation car not last');
  const reach = reachableSet(mods);
  s.cars.forEach((c, i) => c.reachable !== reach[i] && p.push(`car ${i} reachability wrong`));
  if (s.complications.length !== data.capture.complications_per_capture && !input.override?.complications) p.push('wrong number of complications');
  if (new Set(s.complications).size !== s.complications.length) p.push('duplicate complications');
  if (!input.override?.complications) for (const c of s.complications) if (input.last_complications.includes(c)) p.push(`complication ${c} repeats last capture`);
  if (s.complications.includes('dinner_service') && !mods.includes('dining_saloon')) p.push('dinner without a dining saloon');
  const r = (id: RouteId) => s.routes.find((x) => x.id === id)!;
  if (r('outdrink_escort').viable && !s.complications.includes('dinner_service')) p.push('outdrink without dinner');
  if (r('mail_yourself').viable && !s.cars.some((c) => c.module === 'mail_car' && c.reachable)) p.push('mail route without reachable mail car');
  if (r('gift_carriage').viable && !s.cars.some((c) => c.module === 'flatcar_with_a_carriage' && c.reachable)) p.push('gift carriage without flatcar');
  if (r('emergency_brake').viable && !s.cars.some((c) => c.module === 'dining_saloon' && c.reachable)) p.push('brake without reachable dining saloon');
  if (r('feign_illness').viable && s.agency_tier >= Number(data.capture.routes['feign_illness']?.['doctor_agent_tier_min'] ?? 4)) p.push('feign illness viable at doctor-agent tier');
  if (r('pose_as_staff').viable && !s.timeline.some((e) => e.kind === 'water_stop' || e.kind === 'service_stop')) p.push('pose as staff without a stop');
  if (r('roof_run').viable && !s.timeline.some((e) => e.kind !== 'arrival')) p.push('roof run without a jump point');
  if (s.complications.includes('bridge')) {
    const b = s.timeline.find((e) => e.kind === 'bridge');
    if (!b || b.at_s < 240 || b.at_s > 360) p.push('bridge not at minute 4-6');
    if (!r('roof_run').viable) p.push('bridge complication but roof run not viable');
  }
  if (r('uncouple').viable) {
    const [k] = r('uncouple').car_indices;
    if (k === undefined || k < s.agent_car_index) p.push('uncouple ahead of the agent car');
    else for (const g of s.agents) if (g.car_index > k && g.post !== 'water_stop_platform') p.push('uncouple with agents in the rear half');
  }
  if (input.voluntary && !(s.cars[s.parlour_index]!.windows === 'unlocked' && r('window_leap').viable)) p.push('voluntary capture without the unlocked cabin window');
  if (s.viable_count < data.capture.min_viable_routes) p.push(`only ${s.viable_count} viable routes`);
  if (s.viable_count !== s.routes.filter((x) => x.viable && x.counts).length) p.push('viable_count mismatch');
  const t = data.capture.time_to_arrival_real_min;
  if (s.timer_s < t.min * 60 || s.timer_s > t.max * 60) p.push('timer out of range');
  const expected = courtesyAgentCount(data, s.agency_tier, s.capture_number) + (s.complications.includes('water_stop') && courtesyAgentCount(data, s.agency_tier, s.capture_number) < data.capture.agents_max ? 1 : 0);
  if (s.agents.length !== expected) p.push(`agents ${s.agents.length} != ${expected}`);
  if (s.agents.length > data.capture.agents_max) p.push('too many agents');
  if (s.agency_tier >= data.capture.chaperone_tier_min && !s.agents.some((g) => g.role === 'chaperone')) p.push('no chaperone at Tier 3+');
  for (const g of s.agents) if (g.car_index < 0 || g.car_index >= mods.length) p.push('agent outside the train');
  if ((s.sympathiser.item !== null) !== (s.sympathiser.sympathy >= data.capture.escalation.sympathy_item_at)) p.push('sympathiser item rule');
  if (s.sympathiser.who === 'maid' && !s.staff.maid) p.push('sympathiser maid absent');
  if (!s.floor.always_succeeds) p.push('no floor');
  if (s.trunk.car_index !== mods.indexOf('baggage')) p.push('trunk not in baggage');
  for (const rt of s.routes) if (rt.viable && rt.blocked_by.length) p.push(`${rt.id} viable but blocked`);
  return p;
}

export { PASSENGER as COURTESY_PASSENGER_MODULES };
