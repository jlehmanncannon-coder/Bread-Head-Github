/**
 * Palaver: the tone dial for ordinary NPC conversation (design/systems.md section 4).
 * You set a tone, not a verb; the outcome is tone x disposition band (x class for POSH).
 * All tunables come from honor.json `interaction`, passed in.
 */
import { clamp, type Effect, type Rng } from '../core';
import type { Tone } from './types';

export type NpcClass = 'upper' | 'middle' | 'low';

/** The `interaction` block of data/systems/honor.json. */
export interface PalaverData {
  hard_dwell_s: number;
  repeat_escalation_window_s: number;
  posh_requires_polish: number;
  posh_gang_radius_m: number;
  disposition: {
    weights: {
      decency: number;
      town_talk: [number, number];
      outfit_match_same: number;
      outfit_match_two_steps: number;
      grime_upper: number;
      grime_low: number;
      regional_standing: [number, number];
      weapon_drawn: number;
      bounty_known: number;
    };
  };
  disposition_bands: { id: string; min?: number; max?: number }[];
  tone_table: Record<string, Record<string, string>>;
}

export interface DispositionInputs {
  archetype_base: number;
  decency: number;
  /** Outlaw archetypes flip the sign of the Decency term (4.2). */
  outlaw_archetype?: boolean;
  town_talk_mod: number;
  /** Class steps between the player's outfit and the NPC: 0 same, 1 adjacent, 2 opposite. */
  outfit_class_steps: number;
  npc_class: NpcClass;
  grime: number;
  regional_rep: number;
  weapon_drawn: boolean;
  bounty_known: boolean;
}

/** disposition = base + 0.25 x Decency + town talk + outfit match + grime + regional rep + weapon + bounty, clamped to [-100, 100]. */
export function computeDisposition(i: DispositionInputs, data: PalaverData): number {
  const w = data.disposition.weights;
  let d = i.archetype_base;
  d += (i.outlaw_archetype ? -1 : 1) * w.decency * i.decency;
  d += clamp(i.town_talk_mod, w.town_talk[0], w.town_talk[1]);
  if (i.outfit_class_steps === 0) d += w.outfit_match_same;
  else if (i.outfit_class_steps >= 2) d += w.outfit_match_two_steps;
  if (i.npc_class === 'upper') d += w.grime_upper * i.grime;
  else if (i.npc_class === 'low') d += w.grime_low * i.grime;
  d += clamp(i.regional_rep, w.regional_standing[0], w.regional_standing[1]);
  if (i.weapon_drawn) d += w.weapon_drawn;
  if (i.bounty_known) d += w.bounty_known;
  return clamp(d, -100, 100);
}

export function dispositionBand(value: number, data: PalaverData): string {
  for (const b of data.disposition_bands) {
    if ((b.min === undefined || value >= b.min) && (b.max === undefined || value <= b.max)) return b.id;
  }
  // Fractional values between integer bands fall to the nearest band below.
  const sorted = [...data.disposition_bands].sort((a, b) => (a.min ?? -Infinity) - (b.min ?? -Infinity));
  let id = sorted[0]!.id;
  for (const b of sorted) if (b.min === undefined || value >= b.min) id = b.id;
  return id;
}

/** Per-NPC memory for the repeat-escalation rule. Plain data; keep it in the conversation owner's save. */
export type PalaverMemory = Record<string, { tone: Tone; t_s: number }>;

export interface PalaverRequest {
  npcId: string;
  tone: Tone;
  disposition: number;
  npcClass: NpcClass;
  /** 0..1; decides fight-or-flee style outcomes. */
  courage: number;
  playerArmed: boolean;
  weaponDrawn: boolean;
  polish: number;
  /** Distance to the nearest gang member, or null if none nearby. */
  nearestGang_m: number | null;
  /** Real seconds, for the 60 s repeat-escalation rule. */
  t_s: number;
  needsHelp?: boolean;
  /** Decency lost hurting this NPC within the last 5 minutes (for an apology refund). */
  recentHurtDecency?: number;
  /** POSH allowed with this NPC even below the Polish threshold (Legend opt-in with `upper` NPCs). */
  poshLegend?: boolean;
}

export interface PalaverResult {
  allowed: boolean;
  /** Why not, when not allowed. */
  refusal?: string;
  band: string;
  /** Table outcome id, e.g. "insulted_disp_-10", after resolving any "x_or_y" alternatives. */
  outcome: string;
  /** Emergent verb (4.3): greet, help, antagonize, rob, stick_em_up, easy_now, apologise, ask, posh, ... */
  verb: string;
  escalated: boolean;
  dispositionDelta: number;
  effects: Effect[];
  /** Deed ids for the deed pipeline (e.g. "greet", "robbery_person", "slip_posh_palaver"). */
  deeds: string[];
  memory: PalaverMemory;
}

const ESCALATE: Partial<Record<Tone, { verb: string; outcome: string; deed?: string }>> = {
  warm: { verb: 'ask_favour', outcome: 'flirt_or_ask_favour' },
  hard: { verb: 'rob', outcome: 'robbery', deed: 'robbery_person' },
  wry: { verb: 'brawl_invitation', outcome: 'brawl_invitation', deed: 'antagonize' },
};

/** Parse numeric riders out of an outcome id: disp_+25, decency_-2, nerve_+5. */
export function outcomeRiders(outcome: string): { disp: number; decency: number; nerve: number } {
  const num = (k: string) => {
    const m = new RegExp(`${k}_([+-]?\\d+(?:\\.\\d+)?)`).exec(outcome);
    return m ? Number(m[1]) : 0;
  };
  return { disp: num('disp'), decency: num('decency'), nerve: num('nerve') };
}

/** Resolve alternatives that depend on the NPC ("fight_or_flee", "comply_if_courage_lt_0.5_else_fight", ...). */
function resolveAlternatives(outcome: string, req: PalaverRequest, rng: Rng): string {
  if (outcome === 'fight_or_flee') return req.courage > 0.5 ? 'fight' : 'flee';
  if (outcome === 'laugh_or_bristle') return rng.chance(req.courage) ? 'bristle' : 'laugh';
  if (outcome.startsWith('comply_if_courage_lt_')) {
    const m = /comply_if_courage_lt_([\d.]+)_else_(\w+)/.exec(outcome);
    if (m) return req.courage < Number(m[1]) ? 'comply' : m[2]!;
  }
  if (outcome === 'comply_if_armed') return req.playerArmed ? 'comply' : 'refuse';
  return outcome;
}

/** One Palaver exchange. Pure apart from the Rng draw for 50/50 outcomes; returns the new memory. */
export function resolvePalaver(req: PalaverRequest, data: PalaverData, memory: PalaverMemory, rng: Rng): PalaverResult {
  const band = dispositionBand(req.disposition, data);
  const mem: PalaverMemory = { ...memory };
  const base = { band, escalated: false, dispositionDelta: 0, effects: [] as Effect[], deeds: [] as string[], memory: mem };
  if (req.tone === 'posh' && req.polish < data.posh_requires_polish && !(req.poshLegend && req.npcClass === 'upper')) {
    return { ...base, allowed: false, refusal: `POSH needs Polish >= ${data.posh_requires_polish}`, outcome: 'none', verb: 'none', memory: memory };
  }
  const prev = memory[req.npcId];
  const repeat = !!prev && prev.tone === req.tone && req.t_s - prev.t_s <= data.repeat_escalation_window_s;
  mem[req.npcId] = { tone: req.tone, t_s: req.t_s };

  let outcome: string;
  let verb: string;
  const deeds: string[] = [];
  let escalated = false;
  const esc = ESCALATE[req.tone];
  if (req.weaponDrawn && req.tone === 'hard') {
    outcome = 'stick_em_up';
    verb = 'rob';
    deeds.push('robbery_person');
  } else if (req.weaponDrawn && req.tone === 'warm') {
    outcome = 'easy_now';
    verb = 'easy_now';
  } else if (repeat && esc) {
    outcome = esc.outcome;
    verb = esc.verb;
    escalated = true;
    if (esc.deed) deeds.push(esc.deed);
  } else {
    const row = data.tone_table[req.tone] ?? {};
    const raw = req.tone === 'posh' ? row[req.npcClass] : row[band];
    outcome = resolveAlternatives(raw ?? 'ends', req, rng);
    verb = { warm: req.needsHelp ? 'help' : 'greet', wry: 'needle', hard: 'threaten', cool: 'dismiss', ask: 'ask', posh: 'posh' }[req.tone];
    if (req.tone === 'warm') deeds.push(req.needsHelp ? 'help_stranger' : 'greet');
    if (req.tone === 'cool' && req.recentHurtDecency && req.recentHurtDecency < 0) verb = 'apologise';
  }
  const riders = outcomeRiders(outcome);
  const effects: Effect[] = [];
  if (riders.decency) effects.push({ kind: 'decency', delta: riders.decency, reason: `palaver:${outcome}` });
  if (riders.nerve) effects.push({ kind: 'nerve', delta: riders.nerve });
  if (verb === 'apologise') effects.push({ kind: 'decency', delta: Math.round(-0.25 * req.recentHurtDecency! * 100) / 100, reason: 'palaver:apology' });
  if (req.tone === 'posh' && req.nearestGang_m !== null && req.nearestGang_m <= data.posh_gang_radius_m) deeds.push('slip_posh_palaver');
  return { allowed: true, band, outcome, verb, escalated, dispositionDelta: riders.disp, effects, deeds, memory: mem };
}

/** Gang members answer the dial from the story agent's per-character tables (4.4). */
export interface GangToneTable {
  on_tone(member: string, tone: Tone, context: string): { line_id: string; hunch_delta: number; bond_delta: number } | undefined;
}

export function resolveGangTone(member: string, tone: Tone, context: string, table: GangToneTable): { line_id: string | null; effects: Effect[] } {
  const r = table.on_tone(member, tone, context);
  if (!r) return { line_id: null, effects: [] };
  const effects: Effect[] = [];
  if (r.hunch_delta) effects.push({ kind: 'hunch', member, delta: r.hunch_delta, reason: `palaver:${tone}` });
  if (r.bond_delta) effects.push({ kind: 'loyalty', member, delta: r.bond_delta });
  return { line_id: r.line_id, effects };
}
