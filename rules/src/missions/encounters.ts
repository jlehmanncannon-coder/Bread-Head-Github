/**
 * Ambient and agency encounter templates (design/systems.md 13, data/systems/encounters.json) reuse the mission
 * machinery: gates are availability rules, outcomes are choice-like results that leave as Effects.
 */
import type { Effect, Rng } from '../core';
import type { WorldFacts } from './ports';

export interface EncounterTemplate {
  n: number;
  id: string;
  name: string;
  regions: string[];
  place: string;
  time: 'any' | 'day' | 'night' | string;
  gates: Record<string, unknown>;
  setup: string;
  outcomes: Record<string, Record<string, unknown> | string | number>;
}

export interface EncounterInstance {
  instanceId: string;
  templateId: string;
  status: 'active' | 'resolved' | 'despawned';
  agency: boolean;
  outcome?: string;
}

export interface EncounterContext {
  region: string;
  place: string;
  isNight: boolean;
}

/** Which gates pass. Unknown gate keys fail closed and are named, so new data cannot slip through unread. */
export function encounterGates(t: EncounterTemplate, world: WorldFacts, ctx: EncounterContext): { ok: boolean; failed: string[] } {
  const failed: string[] = [];
  if (!t.regions.includes('any') && !t.regions.includes(ctx.region)) failed.push(`region ${ctx.region} not in ${t.regions.join(', ')}`);
  if (t.time === 'day' && ctx.isNight) failed.push('day only');
  if (t.time === 'night' && !ctx.isNight) failed.push('night only');
  const num = (v: unknown) => (typeof v === 'number' ? v : NaN);
  for (const [k, v] of Object.entries(t.gates)) {
    switch (k) {
      case 'chapter_min':
        if (world.chapter() < num(v)) failed.push(`chapter < ${String(v)}`);
        break;
      case 'decency_min':
        if (Number(world.player('decency')) < num(v)) failed.push(`decency < ${String(v)}`);
        break;
      case 'agency_tier_min':
        if (world.agency('tier') < num(v)) failed.push(`agency tier < ${String(v)}`);
        break;
      case 'region_bounty_min_c':
        if (world.law('bounty_c') < num(v)) failed.push(`bounty < ${String(v)}c`);
        break;
      case 'ledger_marks_min':
        if ((world.stat?.('agency.ledger_marks') ?? 0) < num(v)) failed.push(`ledger marks < ${String(v)}`);
        break;
      case 'polish_min_or_trail_min': {
        const [p, tr] = v as [number, number];
        if (!(Number(world.player('polish')) >= p || world.agency('trail') >= tr)) failed.push(`polish < ${p} and trail < ${tr}`);
        break;
      }
      case 'agency':
        break; // marks the template as owned by the Pursuit Director, not a condition
      default:
        failed.push(`unknown gate "${k}"`);
    }
  }
  return { ok: failed.length === 0, failed };
}

/**
 * Outcome to Effects. Numeric keys with a core meaning become core Effects (decency, nerve, trail, cash_c,
 * prize_c, decency_per_500c needs an amount and is passed through); a [min, max] cash range is rolled on `rng`.
 * Everything else leaves as a `custom` Effect `encounter_<key>` so the owning system can act on it.
 */
export function resolveEncounterOutcome(t: EncounterTemplate, outcome: string, rng: Rng, region: string): { effects: Effect[] } {
  const o = t.outcomes[outcome];
  if (o === undefined) throw new Error(`encounter "${t.id}" has no outcome "${outcome}" (has: ${Object.keys(t.outcomes).join(', ')})`);
  const effects: Effect[] = [];
  const reason = `encounter:${t.id}/${outcome}`;
  if (typeof o !== 'object' || o === null) {
    effects.push({ kind: 'custom', type: `encounter_${outcome}`, data: { value: o, template: t.id } });
    return { effects };
  }
  for (const [k, v] of Object.entries(o)) {
    if (k === 'decency' && typeof v === 'number') effects.push({ kind: 'decency', delta: v, reason });
    else if (k === 'nerve' && typeof v === 'number') effects.push({ kind: 'nerve', delta: v });
    else if (k === 'trail' && typeof v === 'number') effects.push({ kind: 'trail', region, delta: v });
    else if ((k === 'cash_c' || k === 'prize_c') && typeof v === 'number') effects.push({ kind: 'money', cents: v, reason });
    else if ((k === 'cash_c' || k === 'prize_c') && Array.isArray(v)) effects.push({ kind: 'money', cents: rng.int(Number(v[0]), Number(v[1])), reason });
    else if (k === 'gossip_newspaper' && typeof v === 'number') effects.push({ kind: 'custom', type: 'gossip', data: { delta: v, source: 'newspaper' } });
    else if (k === 'polish' && typeof v === 'number') effects.push({ kind: 'custom', type: 'polish', data: { delta: v } });
    else effects.push({ kind: 'custom', type: `encounter_${k}`, data: { value: v as unknown, template: t.id } });
  }
  return { effects };
}
