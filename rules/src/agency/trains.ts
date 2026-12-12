/**
 * How the agency uses trains (design 14.2, 14.5): Trail per H.T. ride, snatch teams aboard at Tier >= 3,
 * conductors carrying his photograph, the Plunkett Special at Tier 5. (The capture car is courtesy.ts; the
 * `junction_waiting_room` trap is in agency.json `traps`.)
 */
import { canonicalRegion } from './data';
import { formation, newEncounter } from './director';
import { heat, likenessKnowsHarrowgate } from './heat';
import type { SpawnRequest } from './ports';
import { emit, emptyAgencyResult, nextId, withRng, type AgencyContext, type AgencyResult, type AgencyState } from './state';

/** Conductor's knows_harrowgate: base by train (H.T. 0.5, Gilded Limited 0.9), +0.4 at Tier >= 3 (his photograph) or a likeness. */
export function conductorKnowsHarrowgate(s: AgencyState, ctx: AgencyContext, train: 'ht' | 'gilded_limited' | 'rival' | 'mining_co', region: string): number {
  const base = train === 'rival' || train === 'mining_co' ? 0 : ctx.data.trains.conductor_knows_harrowgate[train] ?? 0.5;
  const photo = s.tier >= 3 ? 0.4 : likenessKnowsHarrowgate(s, ctx, region);
  return Math.min(1, base + photo);
}

/** Plunkett Special arrival time: rail distance / 70 km/h. */
export function plunkettSpecialEtaS(ctx: AgencyContext, railDistanceM: number): number {
  return railDistanceM / (ctx.data.trains.plunkett_special_kmh / 3.6);
}

/**
 * He boards an H.T. passenger train (as a passenger). Trail +10, Dossier +1; at Tier >= 3, 20% that a snatch
 * team is aboard (an encounter on the train).
 */
export function onHtTrainBoarded(s: AgencyState, ctx: AgencyContext, trainId: string, boardPos: { x: number; y: number; z: number }): AgencyResult {
  const res = emptyAgencyResult();
  heat(s, ctx, 'ht_passenger_ride');
  if (s.tier < 3 || s.encounter || s.capture) return res;
  const aboard = withRng(s, (rng) => rng.chance(ctx.data.trains.snatch_team_chance_tier3));
  if (!aboard) return res;
  const region = canonicalRegion(ctx.ports.world.regionAt(boardPos));
  const f = withRng(s, (rng) => formation(ctx, 'train_boarding', s.tier, rng));
  const req: SpawnRequest = {
    id: nextId(s, 'agency_snatch_team'),
    faction: 'agency',
    region,
    // Already aboard, in another car: the AI places them in car-local coordinates out of his view.
    origin: { id: trainId, kind: 'train_car_out_of_view', pos: { ...boardPos } },
    members: f.members,
    squad_template: f.squad_template,
    lethal: false,
    orders: { kind: 'board_train', target: { ...boardPos }, nonlethal: true, hints: [...f.hints, `train:${trainId}`, 'start_in_another_car'] },
    meta: { train_id: trainId },
  };
  ctx.ports.spawn.request(req);
  newEncounter(s, ctx, 'train_boarding', region, 'rail', [req.id], 'shadowing');
  emit(ctx, 'agency.snatch_team_aboard', { train_id: trainId, request: req });
  return res;
}
