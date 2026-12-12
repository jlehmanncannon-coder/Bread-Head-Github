/**
 * Encounter flow (design 9.7, with AI j.4.1-j.4.5):
 * SHADOWING -> APPROACH (spotted) or AMBUSH (not spotted) -> SNATCH -> BAGGED (capture) or ESCAPED.
 */
import { canonicalRegion } from './data';
import { addDossier, addTrail, heat } from './heat';
import { agencyOrigin, formation } from './director';
import type { SpawnRequest } from './ports';
import { emit, emptyAgencyResult, nextId, withRng, type AgencyContext, type AgencyEncounter, type AgencyResult, type AgencyState, type EncounterType } from './state';

/** Shadowing (40-80 m) lasts this long unnoticed before they spring the ambush (doc gives no number). */
export const SHADOW_MAX_S = 45;
/** Break line of sight for 30 s to escape (9.7). */
export const BREAK_LOS_S = 30;
/** AI j.4 C / DECISIONS 50: withdraw after 2 agents fall; give up after a 180 s stalemate. */
export const WITHDRAW_AFTER_DOWNED = 2;
export const STALEMATE_S = 180;
/** WARM small talk buys 10 s. */
export const CHAT_BUYS_S = 10;

const BUREAUCRACY_TOPICS = ['overtime', 'expense_forms', 'whose_turn_to_carry_the_net', 'the_proper_form_of_address', 'per_diem_for_pie'];

function setPhase(ctx: AgencyContext, e: AgencyEncounter, phase: AgencyEncounter['phase']): void {
  if (e.phase === phase) return;
  e.phase = phase;
  emit(ctx, 'agency.encounter_phase', { id: e.id, phase });
}

/** Gang members watching get one `agency` Cover deed per kind per encounter (talking 8, fleeing 12: Cover's numbers). */
function gangDeed(s: AgencyState, ctx: AgencyContext, kind: 'agency_talking' | 'agency_fleeing', res: AgencyResult): void {
  const e = s.encounter;
  const watchers = ctx.ports.player.gangWatching();
  if (!e || !watchers.length || e.gang_saw.includes(kind)) return;
  e.gang_saw.push(kind);
  res.deeds.push({ deed_type: kind, target: null, pos: ctx.ports.player.pos(), tags: ['agency'], witnesses: [...watchers] });
}

/** The player spotted the shadowers (binoculars, or within 25 m LOS): a talker greets him. */
export function encounterSpotted(s: AgencyState, ctx: AgencyContext): AgencyResult {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || e.phase !== 'shadowing') return res;
  setPhase(ctx, e, 'approach');
  gangDeed(s, ctx, 'agency_talking', res);
  return res;
}

/** Not spotted (or a trap sprang): tools at range. */
export function encounterAmbush(s: AgencyState, ctx: AgencyContext): void {
  const e = s.encounter;
  if (!e || e.phase === 'ended') return;
  if (e.trap_id && s.trap) emit(ctx, 'agency.trap_sprung', { id: s.trap.id, trap: s.trap.trap });
  setPhase(ctx, e, 'snatch');
}

export type Tone = 'warm' | 'ask' | 'wry' | 'hard' | 'cool' | 'posh';

export type PalaverOutcome =
  | 'accepted_invitation'
  | 'refused_politely'
  | 'chat_bought_time'
  | 'bribed'
  | 'cannot_afford'
  | 'impersonation_worked'
  | 'impersonation_failed'
  | 'retreat_to_tools'
  | 'walked_away'
  | 'not_now';

/** Bribe for agents: $20 x Tier; Fresh Notes count double ("accepted at 2x"). */
export function agentBribeCostC(ctx: AgencyContext, tier: number, payWithNotes: boolean): number {
  const t = ctx.data.talk_options;
  const c = t.bribe_c_per_tier * tier;
  return payWithNotes ? Math.ceil(c / t.fresh_notes_bribe_mult) : c;
}

/** Impersonation ("I am Lord Pemblewick"): needs Polish >= 60; success 0.3 + Polish/200. */
export function impersonationChance(ctx: AgencyContext, polish: number): number {
  const t = ctx.data.talk_options;
  return polish < t.impersonate_polish_min ? 0 : t.impersonate_base + polish / t.impersonate_polish_div;
}

/**
 * Palaver with the talker (APPROACH). WARM accepts the invitation (voluntary capture with the soft car) when
 * `accept`, else buys 10 s of friendly chat; ASK bribes ($20 x Tier, Fresh Notes at 2x) and they "lose" him
 * (Trail -20); WRY impersonates; HARD sends them back 10 m to their tools; COOL walks away (they follow).
 * A Courier refused politely leaves (Trail +5).
 */
export function encounterPalaver(s: AgencyState, ctx: AgencyContext, tone: Tone, opts: { accept?: boolean; pay_with_notes?: boolean } = {}): { outcome: PalaverOutcome; result: AgencyResult } {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || (e.phase !== 'approach' && e.phase !== 'shadowing')) return { outcome: 'not_now', result: res };
  const t = ctx.data.talk_options;
  const now = ctx.ports.clock.realS();
  gangDeed(s, ctx, 'agency_talking', res);
  if (e.type === 'courier') {
    if (tone === 'warm' && opts.accept !== false) {
      endEncounter(s, ctx, 'accepted_invitation');
      res.effects.push({ kind: 'custom', type: 'agency.capture', data: { reason: 'voluntary', region: e.region } });
      return { outcome: 'accepted_invitation', result: res };
    }
    addTrail(s, ctx, e.region, Number(ctx.data.archetypes['courier']?.['refuse_trail'] ?? 5), 'courier_refused');
    endEncounter(s, ctx, 'refused_politely');
    return { outcome: 'refused_politely', result: res };
  }
  switch (tone) {
    case 'warm':
      if (opts.accept) {
        endEncounter(s, ctx, 'accepted_invitation');
        res.effects.push({ kind: 'custom', type: 'agency.capture', data: { reason: 'voluntary', region: e.region } });
        return { outcome: 'accepted_invitation', result: res };
      }
      e.chat_until_real_s = now + CHAT_BUYS_S;
      return { outcome: 'chat_bought_time', result: res };
    case 'ask': {
      const notes = !!opts.pay_with_notes;
      const cost = agentBribeCostC(ctx, s.tier, notes);
      const have = notes ? ctx.ports.money.freshNotesC() : ctx.ports.money.cashC();
      if (have < cost) return { outcome: 'cannot_afford', result: res };
      if (notes) res.effects.push({ kind: 'custom', type: 'economy.spend_fresh_notes', data: { cents: cost, reason: 'agent_bribe' } });
      else res.effects.push({ kind: 'money', cents: -cost, reason: 'agent_bribe' });
      addTrail(s, ctx, e.region, t.bribe_trail, 'agent_bribe');
      endEncounter(s, ctx, 'bribed');
      return { outcome: 'bribed', result: res };
    }
    case 'wry':
    case 'posh': {
      const p = impersonationChance(ctx, ctx.ports.player.polish());
      const ok = p > 0 && withRng(s, (rng) => rng.next() < p);
      if (ok) {
        endEncounter(s, ctx, 'impersonated');
        return { outcome: 'impersonation_worked', result: res };
      }
      setPhase(ctx, e, 'snatch');
      return { outcome: 'impersonation_failed', result: res };
    }
    case 'hard':
      setPhase(ctx, e, 'snatch');
      return { outcome: 'retreat_to_tools', result: res };
    case 'cool':
      return { outcome: 'walked_away', result: res };
  }
}

/**
 * An agent is downed (non-lethally) or killed. Non-lethal hurt: Dossier +1 once per encounter. Killing: Trail +30,
 * Dossier +15 (the invoice letter), reinforcements of the next Tier's archetype; Decency -12 comes through the
 * `kill_agent` deed in the Decency module, not from here. Two agents down: they withdraw (and may return).
 */
export function agentDowned(s: AgencyState, ctx: AgencyContext, lethal: boolean): AgencyResult {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || e.phase === 'ended') return res;
  e.downed += 1;
  if (lethal) {
    e.lethal = true;
    heat(s, ctx, 'kill_agent', { region: e.region });
    const letter = nextId(s, 'letter_condolences_and_invoice');
    s.letters.push(letter);
    res.effects.push({ kind: 'item', id: 'letter_condolences_and_invoice', count: 1 });
    emit(ctx, 'agency.invoice', { letter_id: letter, dossier: ctx.data.nonlethal_rules.lethal_response.invoice_dossier });
    if (ctx.data.nonlethal_rules.lethal_response.reinforce_next_tier) reinforce(s, ctx, e);
  } else if (!e.hurt_counted) {
    e.hurt_counted = true;
    heat(s, ctx, 'hurt_agents_encounter');
  }
  if (e.downed >= WITHDRAW_AFTER_DOWNED) {
    // They fall back, drag the downed, regroup out of sight; the AI may bring them back with reinforcements.
    for (const id of e.request_ids) ctx.ports.spawn.dismiss(id, 'withdraw_and_regroup');
  }
  return res;
}

function nextTierType(tier: number): EncounterType {
  return tier <= 1 ? 'roper' : tier === 2 ? 'netman' : tier === 3 ? 'netman' : 'special_delivery';
}

function reinforce(s: AgencyState, ctx: AgencyContext, e: AgencyEncounter): void {
  const player = ctx.ports.player.pos();
  const origin = agencyOrigin(ctx, e.region, player);
  if (!origin) return;
  const f = withRng(s, (rng) => formation(ctx, nextTierType(s.tier), Math.min(5, s.tier + 1), rng));
  const req: SpawnRequest = {
    id: nextId(s, 'agency_reinforce'),
    faction: 'agency',
    region: e.region,
    origin,
    members: f.members,
    squad_template: f.squad_template,
    lethal: false,
    orders: { kind: 'capture_approach', target: { ...player }, nonlethal: true, hints: ['prudent', 'real_cover', 'ranged_tools_only', 'luggage_advance'] },
    meta: { reinforcement_for: e.id },
  };
  ctx.ports.spawn.request(req);
  e.request_ids.push(req.id);
}

/** A downed agent is hogtied (for Return to Sender). */
export function agentHogtied(s: AgencyState): void {
  if (s.encounter) s.encounter.agents_hogtied += 1;
  s.agents_hogtied_total += 1;
}

export interface EncounterTickInput {
  /** Any agent has line of sight to him. */
  agents_have_los: boolean;
  /** Snare rose or a tool connected this step (resets the stalemate clock). */
  progress?: boolean;
}

/** Step the encounter: shadow timeout, break-LOS escape, stalemate, bureaucracy. */
export function encounterStep(s: AgencyState, ctx: AgencyContext, dt: number, input: EncounterTickInput): AgencyResult {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || e.phase === 'ended') return res;
  const now = ctx.ports.clock.realS();
  const nl = ctx.data.nonlethal_rules;
  if (e.phase === 'shadowing') {
    e.shadow_s += dt;
    if (e.shadow_s >= SHADOW_MAX_S) encounterAmbush(s, ctx);
    return res;
  }
  if (now >= e.next_bureaucracy_real_s) {
    e.next_bureaucracy_real_s += nl.bureaucracy.every_s;
    withRng(s, (rng) => {
      if (rng.chance(nl.bureaucracy.chance)) emit(ctx, 'agency.bureaucracy', { encounter_id: e.id, pause_s: nl.bureaucracy.pause_s, topic: rng.pick(BUREAUCRACY_TOPICS) });
    });
  }
  if (e.phase === 'snatch' || e.phase === 'ambush' || e.phase === 'approach') {
    e.unseen_s = input.agents_have_los ? 0 : e.unseen_s + dt;
    e.stalemate_s = input.progress ? 0 : e.stalemate_s + dt;
    if (e.unseen_s >= BREAK_LOS_S) return mergeEscape(s, ctx, 'broke_line_of_sight');
    if (e.stalemate_s >= STALEMATE_S) return mergeEscape(s, ctx, 'gave_up');
    if (e.downed >= WITHDRAW_AFTER_DOWNED && !input.agents_have_los) return mergeEscape(s, ctx, 'withdrew');
  }
  return res;
}

function mergeEscape(s: AgencyState, ctx: AgencyContext, how: string): AgencyResult {
  return encounterEscaped(s, ctx, how);
}

/**
 * He got away (outran, broke LOS 30 s, rode off, fought them off): Trail -10 there (they lost him), Dossier +2.
 * Gang members watching see him flee agents (Cover `agency_fleeing`).
 */
export function encounterEscaped(s: AgencyState, ctx: AgencyContext, how = 'escaped'): AgencyResult {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || e.phase === 'ended') return res;
  gangDeed(s, ctx, 'agency_fleeing', res);
  addTrail(s, ctx, e.region, ctx.data.reducers.escaped_encounter_trail, 'escaped_encounter');
  addDossier(s, ctx, ctx.data.reducers.escaped_encounter_dossier);
  endEncounter(s, ctx, how);
  return res;
}

/** Close the encounter and start the Director's gap. Dismisses any remaining agents. */
export function endEncounter(s: AgencyState, ctx: AgencyContext, outcome: string): void {
  const e = s.encounter;
  if (!e) return;
  e.phase = 'ended';
  for (const id of e.request_ids) ctx.ports.spawn.dismiss(id, outcome);
  if (e.trap_id && s.trap?.id === e.trap_id) s.trap = null;
  s.encounter = null;
  s.director.last_end_real_s = ctx.ports.clock.realS();
  emit(ctx, 'agency.encounter_ended', { id: e.id, outcome });
}

/** The impostor encounter's choices (doc 13 #40). */
export function impostorChoice(s: AgencyState, ctx: AgencyContext, choice: 'let_take' | 'rescue' | 'expose'): AgencyResult {
  const res = emptyAgencyResult();
  const e = s.encounter;
  if (!e || e.type !== 'impostor') return res;
  const region = canonicalRegion(e.region);
  if (choice === 'let_take') addTrail(s, ctx, region, -30, 'impostor_taken');
  if (choice === 'expose') addTrail(s, ctx, region, 10, 'impostor_exposed');
  if (choice === 'rescue') res.deeds.push({ deed_type: 'help_stranger', target: 'impostor', pos: ctx.ports.player.pos(), tags: ['rough'] });
  endEncounter(s, ctx, `impostor_${choice}`);
  return res;
}
