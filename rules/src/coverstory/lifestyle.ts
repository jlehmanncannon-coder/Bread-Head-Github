/**
 * Long-game tools and everyday Cover levers: outfits and the Scrubbed / Evening Dress statuses, heirlooms,
 * ostentation (gun finishes, fancy tack, paying for the Gilded Hour "On the Account"), rough living, the gang
 * reducers (drink them under the table, let them win, Campfire Yarns, quizzes), Habit Checks and recognition.
 */
import { clamp, gameDay, lerp, type Effect } from '../core';
import { gangWitness, type Deed } from '../deeds';
import { chapter, now, realSToGameS, recordDeed, today, traitsOf, type CoverCtx } from './context';
import { addGossip, coverOnDeed, globalGainMult, hunchGain, type CoverSinkHolder } from './gains';
import { addHunch, refreshCover } from './hunch';
import { polishRecognitionMult, setPolish } from './polish';
import type { GangView, OutfitClass } from './ports';
import { forceSlipHappened, triggerSlip } from './slips';
import type { ActionResult, ReflexCard } from './types';

const onDeed = (ctx: CoverCtx, d: Deed) => coverOnDeed(ctx as CoverCtx & CoverSinkHolder, d);
const viewsToWitnesses = (vs: GangView[]) => vs.map((v) => gangWitness(v.id, v.view));

// ---------------------------------------------------------------- Statuses: Scrubbed and Evening Dress

export interface CoverStatuses { scrubbed: boolean; eveningDress: boolean }

export function statuses(ctx: CoverCtx): CoverStatuses {
  const s = ctx.state.status;
  return { scrubbed: s.scrubbedUntil !== null && now(ctx) < s.scrubbedUntil, eveningDress: s.eveningDress };
}

/**
 * After an agency capture (doc 10.1/10.6, bible 6.4): Polish 100, Scrubbed for a game day, wearing Evening Dress.
 * If gang members saw the snatch, pass them: `agency` deed, 25 flat each (doc 10.7).
 */
export function applyCaptureAftermath(ctx: CoverCtx, opts: { witnessedBy?: GangView[]; absenceGameDays?: number; terminusGauntlet?: boolean } = {}): ActionResult {
  const s = ctx.state;
  setPolish(ctx, 100);
  s.status.scrubbedUntil = now(ctx) + ctx.cfg.extras.scrubbed_duration_game_days * 86400;
  s.status.eveningDress = true;
  if (opts.witnessedBy?.length) recordDeed(ctx, { type: 'agency_capture_witnessed', t: now(ctx), tags: ['agency'] }, viewsToWitnesses(opts.witnessedBy), onDeed);
  if ((opts.absenceGameDays ?? 0) >= 1) addGossip(ctx, opts.terminusGauntlet ? 15 : 5);
  refreshCover(ctx);
  return { ok: true, effects: [{ kind: 'flag', key: 'status.scrubbed', value: true }, { kind: 'flag', key: 'status.evening_dress', value: true }] };
}

/** A river or trough bath ends Scrubbed (bible 6.4). Hotel baths add Polish (+5) but leave him scented. */
export function bathe(ctx: CoverCtx, kind: 'river' | 'trough' | 'hotel' | 'camp_tub'): ActionResult {
  const s = ctx.state;
  if (kind === 'hotel') {
    s.polish = clamp(s.polish + (ctx.cfg.data.polish.sources.hotel_bath ?? 5), 0, 100);
    return { ok: true, effects: [] };
  }
  const was = s.status.scrubbedUntil !== null;
  s.status.scrubbedUntil = null;
  return { ok: true, effects: was ? [{ kind: 'flag', key: 'status.scrubbed', value: false }] : [] };
}

/** Changing out of formal wear ends Evening Dress. */
export function changeOutfit(ctx: CoverCtx, outfit: OutfitClass): ActionResult {
  const s = ctx.state;
  if (outfit !== 'formal' && s.status.eveningDress) {
    s.status.eveningDress = false;
    return { ok: true, effects: [{ kind: 'flag', key: 'status.evening_dress', value: false }] };
  }
  if (outfit === 'formal') s.status.eveningDress = true;
  return { ok: true, effects: [] };
}

/**
 * He walks into camp (or a member first sees him): Evening Dress = `formal_wear` 12 flat per witness; Scrubbed =
 * a tiny slip per witness. Change and wash first!
 */
export function arriveInCamp(ctx: CoverCtx, seenBy: GangView[]): void {
  if (!seenBy.length) return;
  const st = statuses(ctx);
  const t = now(ctx);
  if (st.eveningDress) recordDeed(ctx, { type: 'formal_wear_seen', t, tags: ['posh'] }, viewsToWitnesses(seenBy), onDeed);
  if (st.scrubbed) recordDeed(ctx, { type: 'scrubbed_seen', t, tags: ['posh'] }, viewsToWitnesses(seenBy), onDeed);
}

/** Fine clothing in camp (doc 6.3.1): +1 per game hour per member who can see, Minor money, max 6 per day. Hourly tick calls this. */
export function fineClothingHour(ctx: CoverCtx, inCampMembers: string[]): void {
  const mr = ctx.cfg.data.money_rules;
  for (const id of inCampMembers) {
    const g = hunchGain(ctx, id, { category: 'money', base: mr.upper_outfit_in_camp_per_game_h, severity: 'minor', weight: 1 });
    addShowy(ctx, id, g, mr.upper_outfit_daily_cap);
  }
  refreshCover(ctx);
}

/** Shared daily cap for "dressing / arming too well". */
function addShowy(ctx: CoverCtx, id: string, amount: number, cap: number): number {
  const m = ctx.state.members[id];
  if (!m || amount <= 0) return 0;
  const day = today(ctx);
  if (m.showyDay !== day) { m.showyDay = day; m.showyToday = 0; }
  const allowed = Math.max(0, Math.min(amount, cap - m.showyToday));
  if (allowed <= 0) return 0;
  const applied = addHunch(ctx, id, allowed, { firstHand: true, noRefresh: true });
  m.showyToday += allowed;
  return applied;
}

export interface OstentationInput {
  /** Sum of `cover_risk_add` (gunplay upgrades.json) on weapons currently drawn. */
  weaponRisk: number;
  /** Number of tack items with `cover_leak_tag` (horses) visible while mounted. */
  tackLeaks: number;
}

/**
 * Ostentation (per sim step, real seconds): fancy finishes and tack shown to gang members in view add Hunch.
 * Rate = (weaponRisk + tackLeaks x 0.1) x 0.05 Hunch per real second, sharing the 6/day "too fine" cap.
 * (Gilded Hour "On the Account" billing is purse.ts `onTheAccountTick`, D13.) See README for rationale.
 */
export function ostentationTick(ctx: CoverCtx, realDt: number, input: OstentationInput, viewers: GangView[]): void {
  const o = ctx.cfg.extras.ostentation;
  const rate = (input.weaponRisk + input.tackLeaks * o.tack_leak_risk) * o.weapon_hunch_per_risk_per_real_s;
  if (!viewers.length || ctx.state.revealed) return;
  for (const v of viewers) {
    const m = ctx.state.members[v.id];
    if (!m) continue;
    const w = v.view === 'clear' ? ctx.cfg.extras.gang_clear_weight : ctx.cfg.extras.gang_peripheral_weight;
    if (rate > 0) {
      m.showyCarry += rate * realDt * w * globalGainMult(ctx);
      if (m.showyCarry >= 0.1) { addShowy(ctx, v.id, m.showyCarry, o.daily_cap); m.showyCarry = 0; }
    }
  }
  refreshCover(ctx);
}

// ---------------------------------------------------------------- Heirlooms

/**
 * Glance at the Harrowgate repeater watch (doc 2.1, 6.3): Nerve +15, 120 s cooldown; any member in view: heirloom 4.
 */
export function glanceAtWatch(ctx: CoverCtx, seenBy: GangView[] = ctx.ports.sight?.gangInView(25) ?? []): ActionResult {
  const s = ctx.state;
  const t = now(ctx);
  if (t < s.watchReadyT) return { ok: false, reason: 'cooldown', effects: [] };
  s.watchReadyT = t + realSToGameS(ctx.cfg.extras.watch_glance_cooldown_real_s);
  if (seenBy.length) recordDeed(ctx, { type: 'heirloom_glance', t, severity: 'minor', tags: ['posh'] }, viewsToWitnesses(seenBy), onDeed);
  return { ok: true, effects: [{ kind: 'nerve', delta: ctx.cfg.extras.watch_glance_nerve }] };
}

/** An heirloom (or Fresh Notes) found in his things by `member` (satchel search, story). Flat 30 / 15. */
export function heirloomFound(ctx: CoverCtx, member: string, what: 'heirloom' | 'fresh_notes', itemId?: string): void {
  const ob = ctx.cfg.data.member_bands.find((b) => b.id === 'onto_something');
  const flat = what === 'heirloom' ? Number(ob?.search_find_heirloom ?? 30) : Number(ob?.search_find_fresh_notes ?? 15);
  const data: Record<string, string | number | boolean> = { flat, found: what };
  if (itemId) data.item = itemId;
  recordDeed(ctx, { type: 'heirloom_found', t: now(ctx), tags: ['posh'], data }, [gangWitness(member, 'clear')], onDeed);
}

// ---------------------------------------------------------------- Gang reducers (doc 6.4)

/** Drink them under the table (vice `drink`, once per 7 days, must win): -15 and they forget the last 24 h. */
export function drinkUnderTable(ctx: CoverCtx, member: string, won: boolean): ActionResult {
  const m = ctx.state.members[member];
  const ls = ctx.cfg.data.lower_sources;
  if (!m) return { ok: false, reason: 'unknown_member', effects: [] };
  if (traitsOf(ctx, member).vice !== 'drink') return { ok: false, reason: 'not_a_drinker', effects: [] };
  if (today(ctx) < m.drinkReadyDay) return { ok: false, reason: 'cooldown', effects: [] };
  m.drinkReadyDay = today(ctx) + ls.drink_under_table_cooldown_game_days;
  if (!won) return { ok: true, reason: 'lost', effects: [] };
  const since = now(ctx) - 86400;
  const forget = m.firstHand.filter((e) => e.t >= since).reduce((a, e) => a + e.amount, 0);
  m.firstHand = m.firstHand.filter((e) => e.t < since);
  addHunch(ctx, member, ls.drink_under_table - forget, { noRefresh: true });
  refreshCover(ctx);
  return { ok: true, effects: [] };
}

/** Let them win (vice `cards`): -8 per hand deliberately lost, max 3 per session. The card game takes the money. */
export function letThemWin(ctx: CoverCtx, member: string, sessionId: string): ActionResult {
  const ls = ctx.cfg.data.lower_sources;
  if (!ctx.state.members[member]) return { ok: false, reason: 'unknown_member', effects: [] };
  if (traitsOf(ctx, member).vice !== 'cards') return { ok: false, reason: 'not_a_card_player', effects: [] };
  const key = `${sessionId}:${member}`;
  const n = ctx.state.letThemWinBySession[key] ?? 0;
  if (n >= ls.let_them_win_max_per_session) return { ok: false, reason: 'session_max', effects: [] };
  ctx.state.letThemWinBySession[key] = n + 1;
  addHunch(ctx, member, ls.let_them_win_per_hand);
  return { ok: true, effects: [] };
}

/**
 * A Campfire Yarn (doc 16.2): quality 0 (fair) .. 1 (great): G -10..-25, each listener -3..-8. Once per game night.
 */
export function campfireYarn(ctx: CoverCtx, quality: number, listeners: string[]): ActionResult {
  const s = ctx.state;
  const t = now(ctx);
  if (t < s.yarnReadyT) return { ok: false, reason: 'once_per_night', effects: [] };
  s.yarnReadyT = t + ctx.cfg.extras.yarn_cooldown_game_h * 3600;
  const q = clamp(quality, 0, 1);
  const g = ctx.cfg.data.gossip;
  const ls = ctx.cfg.data.lower_sources;
  addGossip(ctx, -lerp(g.yarn_reduction_min, g.yarn_reduction_max, q));
  for (const id of listeners) addHunch(ctx, id, lerp(ls.yarn_listener_min, ls.yarn_listener_max, q), { noRefresh: true });
  refreshCover(ctx);
  return { ok: true, effects: [{ kind: 'custom', type: 'spirits', data: { delta: 5 } }] };
}

/** Suspicious-band quiz answered (doc 6.9): rough/right -5, posh/wrong +8. */
export function answerQuiz(ctx: CoverCtx, member: string, answer: 'rough' | 'posh' | 'neutral'): ActionResult {
  const m = ctx.state.members[member];
  if (!m || !m.quizDue) return { ok: false, reason: 'no_quiz', effects: [] };
  m.quizDue = false;
  const band = ctx.cfg.data.member_bands.find((b) => b.id === 'suspicious');
  if (answer === 'rough') addHunch(ctx, member, Number(band?.quiz_right ?? -5));
  else if (answer === 'posh') addHunch(ctx, member, Number(band?.quiz_wrong ?? 8), { firstHand: true });
  return { ok: true, effects: [] };
}

/** Onto Something bait test (doc 6.9): opens a slip one tier harder with that member watching. */
export function springBait(ctx: CoverCtx, member: string, slipId: string): ReflexCard | null {
  const m = ctx.state.members[member];
  if (!m || !m.baitDue) return null;
  m.baitDue = false;
  const ob = ctx.cfg.data.member_bands.find((b) => b.id === 'onto_something');
  return triggerSlip(ctx, slipId, { witnesses: [{ id: member, view: 'clear' }], tierBonus: Number(ob?.bait_tier_bonus ?? 1) });
}

/** Tailing (doc 6.9): on a ride to town, each Onto Something+ member follows with 15% chance. Returns who tails. */
export function rollTailing(ctx: CoverCtx): string[] {
  const ob = ctx.cfg.data.member_bands.find((b) => b.id === 'onto_something');
  const p = Number(ob?.tail_chance_per_town_ride ?? 0.15);
  const out: string[] = [];
  for (const id of ctx.state.order) {
    const m = ctx.state.members[id]!;
    if (m.status === 'active' && m.hunch >= Number(ob?.min ?? 70) && ctx.rng.chance(p)) out.push(id);
  }
  return out;
}

/** Gang jailbreak rescue (doc 8.8): Hunch -5 for all who came. */
export function gangRescue(ctx: CoverCtx, rescuers: string[]): void {
  for (const id of rescuers) addHunch(ctx, id, ctx.cfg.data.lower_sources.gang_jailbreak_rescue, { noRefresh: true });
  refreshCover(ctx);
}

/** External Camp Gossip sources: newspaper (+10), posh Town Talk carried home (+3..+8 by entry weight 10..30). */
export function externalGossip(ctx: CoverCtx, source: 'newspaper' | 'town_talk', townTalkWeight = 10): void {
  const g = ctx.cfg.data.gossip;
  if (source === 'newspaper') addGossip(ctx, g.newspaper_gain);
  else addGossip(ctx, lerp(g.town_talk_posh_gain_min, g.town_talk_posh_gain_max, clamp((townTalkWeight - 10) / 20, 0, 1)));
}

// ---------------------------------------------------------------- Habit Checks (DECISIONS D20)

/**
 * A scripted `[HABIT CHECK: refined / rough | delta]` compiles to a forced slip with the normal Habit Check card
 * (3.0 s gauge, hold = stifle = rough, tap = indulge = refined). Pass a cover.json slip id, or a category for an
 * authored check (recorded as `cover_<category>`). Severity from the script's delta: -2 minor, -5 moderate, -10+ major.
 */
export function forceHabitCheck(ctx: CoverCtx, opts: { id: string; slipId?: string; category?: string; scriptDelta?: number; witnesses: GangView[] }): ReflexCard | null {
  const sev = Math.abs(opts.scriptDelta ?? 2) >= 10 ? 3 : Math.abs(opts.scriptDelta ?? 2) >= 5 ? 2 : 1;
  if (opts.slipId && ctx.cfg.slipById[opts.slipId]) {
    const base = ctx.cfg.slipById[opts.slipId]!.tier;
    return triggerSlip(ctx, opts.slipId, { witnesses: opts.witnesses, tierBonus: Math.max(0, sev - base) });
  }
  const category = opts.category ?? 'table';
  return triggerSlip(ctx, `habit_${opts.id}`, { witnesses: opts.witnesses, category, deedType: `cover_${category}`, tierBonus: sev - 1 });
}

/** Resolve the open card as "the refined action happened" (no gauge played, e.g. a cutscene). Opens the Fib window. */
export function habitCheckHappened(ctx: CoverCtx): ActionResult {
  return forceSlipHappened(ctx) ?? { ok: true, effects: [] };
}

/** D31: the horse's `shine` (0..1) seen in camp at >= 0.6 is a Minor Cover deed, once per member per game day. */
export function horseShineSeen(ctx: CoverCtx, shine: number, seenBy: GangView[]): void {
  if (shine < ctx.cfg.extras.horse_shine_threshold) return;
  const day = today(ctx);
  const fresh = seenBy.filter((v) => { const m = ctx.state.members[v.id]; if (!m || m.shineDay === day) return false; m.shineDay = day; return true; });
  if (fresh.length) recordDeed(ctx, { type: 'horse_shine_seen', t: now(ctx), severity: 'minor', tags: ['posh'], data: { shine } }, viewsToWitnesses(fresh), onDeed);
}

// ---------------------------------------------------------------- Recognition (doc 6.7)

export interface RecognitionInput {
  knowsHarrowgate: number;
  perceptiveness: number;
  face: 'hatless' | 'hat' | 'hat_low_or_collar_up' | 'bandana_or_mask';
  disguise: 'none' | 'false_moustache' | 'costume_kit' | 'theatrical';
  grime: number;
  polish: number;
  /** Grime >= 60 halves recognition (doc 9.3). */
}

/** P = knows x perceptiveness x face x (0.5 + Polish/100) x (1 - Grime/200) x (1 - disguise), rolled per NPC per 10 game min. */
export function recognitionChance(ctx: CoverCtx, i: RecognitionInput): number {
  const r = ctx.cfg.data.recognition;
  const p = i.knowsHarrowgate * i.perceptiveness * (r.face_exposure[i.face] ?? 1) * polishRecognitionMult(i.polish) * (1 - i.grime / 200) * (1 - (r.disguise_rating[i.disguise] ?? 0));
  return clamp(p * (i.grime >= 60 ? 0.5 : 1), 0, 1);
}

export type HushTone = 'warm' | 'hard' | 'ask' | 'cool' | 'none';

/**
 * Resolve a recognition and its Hush prompt (doc 6.7). `resolvedWithinS` = seconds into the bark when the Hush landed
 * (it must land before 1.2 s to stop the gang hearing). WARM "Wrong fella" succeeds with 1 - knows x 0.6 (rng);
 * HARD and ASK succeed (ASK costs $5 x chapter; HARD's consequences belong to law/decency); COOL / none fail.
 * Not silenced: Trail +15, Dossier +2, and gang members within 20 m get a `recognition` deed.
 */
export function resolveRecognition(ctx: CoverCtx, opts: { knowsHarrowgate: number; tone: HushTone; resolvedWithinS: number; region: string; settlement?: string; gangNearby: GangView[]; severity?: 'moderate' | 'major' }): ActionResult & { silenced: boolean } {
  const r = ctx.cfg.data.recognition;
  const effects: Effect[] = [];
  let silenced = false;
  if (opts.tone === 'warm') silenced = ctx.rng.chance(1 - opts.knowsHarrowgate * 0.6);
  else if (opts.tone === 'hard') silenced = true;
  else if (opts.tone === 'ask') { silenced = true; effects.push({ kind: 'money', cents: -r.hush_bribe_c_per_chapter * chapter(ctx), reason: 'hush_bribe' }); }
  else if (opts.tone === 'cool') effects.push({ kind: 'custom', type: 'town_talk', data: { settlement: opts.settlement ?? '', tag: 'posh', weight: 10 } });
  const inTime = opts.resolvedWithinS <= r.hush_cut_bark_s;
  if (!silenced) {
    effects.push({ kind: 'trail', region: opts.region, delta: r.trail_gain }, { kind: 'dossier', delta: r.dossier_gain });
  }
  if (opts.gangNearby.length && !(silenced && inTime)) {
    recordDeed(ctx, { type: 'recognition', t: now(ctx), severity: opts.severity ?? 'moderate', tags: ['posh'], region: opts.region, settlement: opts.settlement }, viewsToWitnesses(opts.gangNearby), onDeed);
  }
  return { ok: true, effects, silenced };
}

/** Day index helper exported for clients that schedule by day. */
export const coverDay = (t: number): number => gameDay(t);
