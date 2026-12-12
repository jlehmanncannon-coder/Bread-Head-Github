/**
 * Shows and races (design/horses.md §h.11): scored events that take stats and produce placings and prize money.
 * Live events (the player rides) pass their measured result in; entered events are simulated:
 *   race sim: v_cruise = 0.92 x gallop; stamina drains at gallop; at S = 0 the horse canters until S >= 25;
 *   noise = gaussian(event seed) x 0.015 x time.
 * Field: 5 seeded NPC entrants from the region's breeds. Purse split 60 / 25 / 15 % (our default; systems owns purses).
 */
import type { Effect, Rng } from '../core';
import { createFounder, deriveStats, rarityBits, coatPhenotype, rngForKey, type HorseStats, type TackItem, type HorseRecord } from '../genetics';
import type { StableContext } from './ports';
import { regionalBreedMix } from './breeding';
import { emit, horseF, type StableState } from './state';

export type EventKind = 'race' | 'endurance' | 'halter' | 'cutting' | 'log_pull' | 'hill_climb';

export interface ShowEventDef {
  id: string;
  name: string;
  settlement: string;
  region: string;
  cadence_days: number;
  kind: EventKind;
  distance_m?: number;
  /** Counts as a major win for stud fees. */
  major: boolean;
  /** Live events are ridden by the player; entering one without riding uses the sim. */
  live: boolean;
}

/** §h.11 event table. */
export const SHOW_EVENTS: ShowEventDef[] = [
  { id: 'prairie_dash', name: 'Adequate Prairie Dash', settlement: 'adequate', region: 'big_lonesome', cadence_days: 3, kind: 'race', distance_m: 400, major: false, live: true },
  { id: 'terminus_cup', name: 'Terminus Cup', settlement: 'grand_terminus', region: 'the_gilded_delta', cadence_days: 6, kind: 'race', distance_m: 2400, major: true, live: false },
  { id: 'scorch_endurance', name: 'Scorch Endurance', settlement: 'last_resort', region: 'the_scorch', cadence_days: 8, kind: 'endurance', distance_m: 40000, major: true, live: false },
  { id: 'county_fair_halter', name: 'Humble Pie County Fair: halter and colour', settlement: 'humble_pie', region: 'buttermilk_valley', cadence_days: 4, kind: 'halter', major: false, live: false },
  { id: 'cattle_cutting', name: 'Cattle Cutting Trials', settlement: 'adequate', region: 'big_lonesome', cadence_days: 4, kind: 'cutting', major: false, live: true },
  { id: 'log_pull', name: 'Splinter Log-Pull', settlement: 'splinter', region: 'the_whisperpines', cadence_days: 4, kind: 'log_pull', major: false, live: false },
  { id: 'hill_climb', name: 'Pickaxe Hill Climb', settlement: 'pickaxe', region: 'hollerhorn_mountains', cadence_days: 6, kind: 'hill_climb', distance_m: 1500, major: false, live: true },
];

/** Is the event held on this game day? (Day 0 is the first meeting of every event.) */
export const eventHeldOn = (e: ShowEventDef, day: number): boolean => Math.floor(day) % e.cadence_days === 0;
export const nextEventDay = (e: ShowEventDef, day: number): number => Math.ceil(Math.floor(day) / e.cadence_days) * e.cadence_days;

export interface RaceSimResult {
  time_s: number;
  finished: boolean;
}

/** Race sim (fixed 0.25 s steps). Lower time is better. */
export function simulateRace(stats: HorseStats, distanceM: number, rng: Rng, o: { speedMult?: number; drainMult?: number } = {}): RaceSimResult {
  const dt = 0.25;
  const vg = stats.gallop_mps * (o.speedMult ?? 1);
  const vCruise = 0.92 * vg;
  const vCanter = stats.canter_mps * (o.speedMult ?? 1);
  let S = stats.stamina_max;
  let winded = false;
  let v = 0;
  let x = 0;
  let t = 0;
  while (x < distanceM && t < 36000) {
    if (S <= 0) winded = true;
    if (winded && S >= 25) winded = false;
    const target = winded ? vCanter : vCruise;
    if (v < target) v = Math.min(target, v + stats.accel_a0_mps2 * (1 - 0.55 * (v / vg)) * dt);
    else v = Math.max(target, v - 3 * dt);
    if (!winded && v > vCanter) S -= 1.2 * stats.stamina_drain_mult * (o.drainMult ?? 1) * dt;
    else S += 1.5 * stats.stamina_regen_mult * dt;
    x += v * dt;
    t += dt;
  }
  return { time_s: t + rng.gaussian() * 0.015 * t, finished: x >= distanceM };
}

/** A score where higher is better (race times are negated). */
export function scoreEntrant(ctx: StableContext, e: ShowEventDef, h: HorseRecord, stats: HorseStats, rng: Rng, o: { presentation?: number } = {}): number {
  const s = stats.effective;
  switch (e.kind) {
    case 'race':
      return -simulateRace(stats, e.distance_m!, rng).time_s;
    case 'endurance': {
      if (stats.condition < 0.5) return -Infinity; // fails the vet checks
      const r = simulateRace(stats, e.distance_m!, rng);
      return r.finished ? -r.time_s : -Infinity;
    }
    case 'hill_climb':
      return -simulateRace(stats, e.distance_m!, rng, { speedMult: 0.6 * (0.9 + 0.002 * s.agility) * (stats.special_traits.includes('ironfoot') ? 1.03 : 1), drainMult: 1.8 }).time_s;
    case 'halter': {
      const birth = coatPhenotype(ctx.t, h.genome, 0);
      return s.conformation + (o.presentation ?? 0) + 2 * Math.min(10, rarityBits(ctx.t, birth.colour, birth.pattern)) + rng.gaussian() * 3;
    }
    case 'cutting':
      return 0.4 * s.agility + 0.4 * s.acceleration + 0.2 * s.courage + rng.gaussian() * 4;
    case 'log_pull': {
      // heaviest rung of the sled ladder (100 kg steps) the pull clears: pull >= m g 0.1
      const pull = stats.pull_n * (1 + rng.gaussian() * 0.03);
      return Math.floor(pull / (9.81 * 0.1) / 100) * 100;
    }
  }
}

export interface EventEntrant {
  uid: string;
  name: string;
  score: number;
  player: boolean;
}

export interface EventResult {
  event_id: string;
  day: number;
  placings: EventEntrant[];
  place: number;
  prize_cents: number;
  effects: Effect[];
}

export const PURSE_SPLIT = [0.6, 0.25, 0.15];

/**
 * Enter a horse. `liveScore` is the measured result of a ridden event (higher is better: pass minus seconds for
 * timed events). Pays the entry fee, records the result on the horse, awards bond XP 40 for a win (§e.2) and emits
 * horse.show_placed. Deterministic per (save, event, day, horse).
 */
export function enterEvent(
  ctx: StableContext,
  s: StableState,
  o: { eventId: string; uid: string; nowDay: number; tack?: TackItem[]; glossy?: boolean; liveScore?: number; fieldSize?: number },
): EventResult {
  const e = SHOW_EVENTS.find((x) => x.id === o.eventId);
  if (!e) throw new Error(`unknown event ${o.eventId}`);
  const h = s.book[o.uid]!;
  const day = Math.floor(o.nowDay);
  const rng = rngForKey(`event|${s.save_seed}|${e.id}|${day}|${o.uid}`);
  const stats = deriveStats(ctx.t, { horse: h, nowDay: o.nowDay, F: horseF(ctx, s, o.uid), ...(o.tack ? { tack: o.tack } : {}), ...(ctx.tack ? { tackCaps: ctx.tack.loadout_caps } : {}), otherMounts: ctx.breeds.other_mounts });
  const presentation = (o.glossy ? 3 : 0) + (stats.tack.add['show_presentation_add'] ?? 0);
  const entrants: EventEntrant[] = [{ uid: o.uid, name: h.name, score: o.liveScore ?? scoreEntrant(ctx, e, h, stats, rng, { presentation }), player: true }];
  const mix = regionalBreedMix(ctx, e.region);
  const n = o.fieldSize ?? 5;
  for (let i = 0; i < n; i++) {
    const key = `event|${s.world_seed}|${e.id}|${day}|npc${i}`;
    const r = rngForKey(`${key}|meta`);
    const breedId = r.weighted(Object.keys(mix), (k) => mix[k]!);
    const npc = createFounder(ctx.t, ctx.breeds, { uid: `npc_${i}`, key, breedId, birthDay: o.nowDay - r.range(10, 40) });
    npc.training.points = { speed: r.int(0, 6), acceleration: r.int(0, 6), stamina: r.int(0, 6), agility: r.int(0, 6) };
    const ns = deriveStats(ctx.t, { horse: npc, nowDay: o.nowDay, otherMounts: ctx.breeds.other_mounts });
    entrants.push({ uid: npc.uid, name: npc.name || `${breedId} #${i + 1}`, score: scoreEntrant(ctx, e, npc, ns, r, { presentation: r.range(0, 3) }), player: false });
  }
  entrants.sort((a, b) => b.score - a.score || a.uid.localeCompare(b.uid));
  const place = entrants.findIndex((x) => x.player) + 1;
  const purse = ctx.ports.economy.priceCents('event_purse', { eventId: e.id });
  const entry = ctx.ports.economy.priceCents('show_entry', { eventId: e.id });
  const prize = place <= PURSE_SPLIT.length && Number.isFinite(entrants[place - 1]!.score) ? Math.round(purse * PURSE_SPLIT[place - 1]!) : 0;
  const effects: Effect[] = [{ kind: 'money', cents: -entry, reason: `entry:${e.id}` }];
  if (prize) effects.push({ kind: 'money', cents: prize, reason: `prize:${e.id}` });
  const rec = { event_id: e.id, day, place, field: entrants.length, prize_cents: prize, major: e.major };
  if (e.kind === 'race' || e.kind === 'endurance' || e.kind === 'hill_climb') h.records.races.push(rec);
  else h.records.shows.push(rec);
  if (place === 1) h.bond_xp += 40;
  emit(ctx, 'horse.show_placed', { event_id: e.id, uid: o.uid, place, field: entrants.length, prize_cents: prize, score: entrants[place - 1]!.score, day });
  return { event_id: e.id, day, placings: entrants, place, prize_cents: prize, effects };
}
