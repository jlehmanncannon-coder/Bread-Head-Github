/**
 * The agency's front door: deeds in, time steps, Effects in and out.
 */
import type { Effect } from '../core';
import { beginCapture, societyStep, type CaptureArgs } from './capture';
import { canonicalRegion } from './data';
import { directorStep } from './director';
import { encounterStep, type EncounterTickInput } from './encounter';
import { addDossier, addTrail, dispatchFieldOffice, heat, trailOf, trailTimeStep } from './heat';
import type { Deed, Witness } from './ports';
import { addSnare, snareStep, type SnareInput } from './snare';
import { emptyAgencyResult, mergeResult, type AgencyContext, type AgencyResult, type AgencyState } from './state';

/** Deed types (and tags) the agency reads as heat sources (9.2). Unlisted deeds are ignored. */
export function agencyOnDeed(s: AgencyState, ctx: AgencyContext, deed: Deed, _witnesses: Witness[] = []): AgencyResult {
  const res = emptyAgencyResult();
  if (deed.actor !== 'player') return res;
  const tags = deed.tags ?? [];
  const region = canonicalRegion(ctx.ports.world.regionAt(deed.pos));
  const t = deed.deed_type;
  if ((t === 'recognition' || t === 'recognised_by_npc' || t === 'recognised_unsilenced') && !tags.includes('silenced')) heat(s, ctx, 'recognised_unsilenced', { region });
  else if (t === 'photographed') heat(s, ctx, 'photographed', { region });
  else if (t === 'hotel_night' && tags.includes('upper')) heat(s, ctx, 'upper_hotel_night', { region });
  else if (t === 'ht_passenger_ride') heat(s, ctx, 'ht_passenger_ride', { region });
  else if (t === 'rob_ht_property' || t === 'robbery_ht_property' || ((t.startsWith('rob_') || t.startsWith('robbery_')) && (tags.includes('ht') || tags.includes('ht_property')))) heat(s, ctx, 'rob_ht_property', { region });
  else if (t === 'newspaper_story' && tags.includes('well_spoken_bandit')) heat(s, ctx, 'newspaper_well_spoken_bandit');
  else if (t === 'kill_agent') heat(s, ctx, 'kill_agent', { region });
  else if (t === 'purchase' && deed.magnitude * 10000 >= 20000) heat(s, ctx, 'single_purchase', { region, amount_c: Math.round(deed.magnitude * 10000) });
  else if (t === 'fine_horse_town_visit') heat(s, ctx, 'fine_horse_town_visit', { region, horse_value_c: Math.round(deed.magnitude * 10000) });
  else if (t === 'murder' && tags.includes('silencing')) heat(s, ctx, 'silencing_murder', { region });
  return res;
}

/**
 * Effects the agency owns: `trail`, `dossier` (ratchet: negatives ignored), `snare` (from the AI's tools too),
 * and the custom `agency.capture` {reason, region}, `agency.family_lawyers_wired` {telegraph_id}.
 * `agency.capture` needs more than an Effect carries: it returns a `capture_requested` marker for integration,
 * which calls `beginCapture` with the full CaptureArgs.
 */
export function agencyApplyEffect(s: AgencyState, ctx: AgencyContext, e: Effect): AgencyResult & { capture_requested?: { reason: string; region?: string } } {
  const res: AgencyResult & { capture_requested?: { reason: string; region?: string } } = emptyAgencyResult();
  switch (e.kind) {
    case 'trail':
      addTrail(s, ctx, e.region, e.delta, 'effect');
      break;
    case 'dossier':
      addDossier(s, ctx, e.delta);
      break;
    case 'snare':
      addSnare(s, ctx, e.delta * (e.delta > 0 ? ctx.difficulty?.snare_gain ?? 1 : 1));
      break;
    case 'custom':
      if (e.type === 'agency.capture') res.capture_requested = { reason: String(e.data?.['reason'] ?? 'story'), region: e.data?.['region'] as string | undefined };
      if (e.type === 'agency.family_lawyers_wired') {
        const tg = ctx.ports.world.nearestTelegraph(ctx.ports.player.pos());
        if (tg) dispatchFieldOffice(s, ctx, { id: String(e.data?.['telegraph_id'] ?? tg.id), pos: tg.pos }, 'family_lawyers');
      }
      break;
    default:
      break;
  }
  return res;
}

export interface AgencyTickInput {
  snare?: SnareInput;
  encounter?: EncounterTickInput;
}

/**
 * Advance the agency by `dt` real seconds: Trail over game time, the Director, the encounter, Snare, society pages.
 * `capture_due` is set on the step the Bagged animation ends: call `beginCapture` then (integration fills CaptureArgs).
 */
export function agencyTick(s: AgencyState, ctx: AgencyContext, dt: number, input: AgencyTickInput = {}): AgencyResult & { capture_due: boolean } {
  const res = emptyAgencyResult();
  const now = ctx.ports.clock.now();
  if (s.last_t === null) s.last_t = now;
  trailTimeStep(s, ctx, now - s.last_t);
  s.last_t = now;
  if (!s.capture) directorStep(s, ctx);
  if (s.encounter) mergeResult(res, encounterStep(s, ctx, dt, input.encounter ?? { agents_have_los: true }));
  const due = snareStep(s, ctx, dt, input.snare ?? { agent_within_4m: !!s.encounter });
  res.effects.push(...societyStep(s, ctx));
  return { ...res, capture_due: due };
}

/** Convenience: integration's capture call from an `agency.capture` effect or `capture_due`. */
export function capture(s: AgencyState, ctx: AgencyContext, args: CaptureArgs) {
  return beginCapture(s, ctx, args);
}

export interface AgencyView {
  tier: number;
  dossier: number;
  trail_here: number;
  region: string;
  snare: number;
  restrained: string | null;
  drowsy: boolean;
  encounter: { type: string; phase: string } | null;
  trap: { trap: string; tell: string } | null;
  captures: number;
}

/** HUD/journal view. */
export function agencyView(s: AgencyState, ctx: AgencyContext): AgencyView {
  const region = canonicalRegion(ctx.ports.world.regionAt(ctx.ports.player.pos()));
  return {
    tier: s.tier,
    dossier: s.dossier,
    trail_here: trailOf(s, region),
    region,
    snare: s.snare.value,
    restrained: s.snare.restraint?.kind ?? null,
    drowsy: s.snare.drowsy_left_s > 0,
    encounter: s.encounter ? { type: s.encounter.type, phase: s.encounter.phase } : null,
    trap: s.trap ? { trap: s.trap.trap, tell: s.trap.tell } : null,
    captures: s.capture_count,
  };
}

/** Safe to save (18.2): no active agency encounter, not in the capture car. */
export function agencySafeToSave(s: AgencyState): boolean {
  return !s.encounter && !s.capture && s.snare.bagged_left_s === null;
}
