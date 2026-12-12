/**
 * Creating Cover state, the reveal (Cover retires, Trust begins: story bible 6.1), applying incoming Effects,
 * and read-only views for the HUD, missions and endings.
 */
import { clamp, gameDay, type Effect, type GameTime } from '../core';
import type { CoverConfig } from './config';
import { activeMembers, addFondness, ensureMember, newMemberState, now, type CoverCtx } from './context';
import { confidants, makeConfidant } from './confrontations';
import { addGossip } from './gains';
import { addHunch, coverBandOf, coverNow, effectiveHunch, memberBandOf, refreshCover } from './hunch';
import { changeOutfit, statuses } from './lifestyle';
import { addPolish, polishBenefits } from './polish';
import type { CoverBand, CoverState, MemberBand, MemberStatus } from './types';

/**
 * A fresh Cover state. `memberIds` in roster order; `startingHunch` lets the story open Chapter 1 below 100 Cover
 * (the bible starts Chapter 1 at Cover 70, i.e. Hunch 30 for everyone; the doc gives no start value, default 0).
 */
export function createCoverState(cfg: CoverConfig, memberIds: string[], opts: { t?: GameTime; startingHunch?: number | Record<string, number> } = {}): CoverState {
  const defStart = cfg.data.member_defaults.start_hunch ?? 0;
  const t = opts.t ?? 0;
  const members: CoverState['members'] = {};
  for (const id of memberIds) {
    const h = typeof opts.startingHunch === 'number' ? opts.startingHunch : opts.startingHunch?.[id] ?? defStart;
    const m = newMemberState(id, h);
    m.band = memberBandOf(h, cfg.data);
    // A starting Hunch is not a crossing: no residue floor until they climb past a threshold themselves.
    members[id] = m;
  }
  const vals = memberIds.map((id) => members[id]!.hunch);
  const max = vals.length ? Math.max(...vals) : 0;
  const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  const cover = vals.length ? 100 - (cfg.data.cover_display.weight_max_hunch * max + cfg.data.cover_display.weight_mean_hunch * mean) : 100;
  const lastHour = Math.floor(t / 3600) * 3600;
  const dayStart = gameDay(t) * 86400 + 4 * 3600;
  return {
    version: 1,
    order: [...memberIds],
    members,
    gossip: 0,
    polish: cfg.data.polish.start,
    cover,
    band: coverBandOf(cover, false, cfg.data),
    activeLegends: [],
    legends: {},
    knownTake: [],
    knownTakeSinceKittyC: 0,
    slips: { lastT: null, cooldownUntil: t, day: gameDay(t), today: 0, recent: [], history: [], lastObjectiveChangeT: null },
    reflex: null,
    fib: null,
    squint: null,
    trial: null,
    trialPending: false,
    unmasked: false,
    exileUntil: null,
    trialGraceUntil: null,
    probationJob: null,
    status: { scrubbedUntil: null, eveningDress: false },
    watchReadyT: t,
    yarnReadyT: t,
    shareDangerByJob: {},
    letThemWinBySession: {},
    grimyInCampDay: -10,
    stories: [],
    purse: { wireReadyT: t, fortuneDrawnC: 0, pendingWires: [], ledgerMarks: [], signetFrozenUntil: t, lawyerUsesByChapter: {} },
    lowCoverSquintArmed: true,
    flags: {},
    onTheAccount: null,
    revealed: false,
    trust: null,
    coverSamples: { sum: 0, n: 0 },
    clock: { lastHourT: lastHour, lastDailyT: dayStart <= t ? dayStart : dayStart - 86400 },
  };
}

/**
 * The reveal (end of Chapter 5, `ch5` vault): Cover is retired and Trust begins (story bible 6.1):
 * base 20, +5 per member In the Know, +10 if average Cover over chapters 1-5 was above 60, -10 if below 40.
 */
export function revealIdentity(ctx: CoverCtx): number {
  const s = ctx.state;
  if (s.revealed) return s.trust ?? 0;
  const tr = ctx.cfg.data.trust ?? { min: 0, max: 100, active_while_flag: 'global.cover_retired', start_base: 20, start_per_in_the_know: 5, start_bonus_if_avg_cover_ch1_5_above_60: 10, start_penalty_if_avg_cover_ch1_5_below_40: -10 };
  const know = ctx.state.order.filter((id) => ctx.state.members[id]?.inTheKnow);
  const avg = s.coverSamples.n ? s.coverSamples.sum / s.coverSamples.n : null;
  let trust = tr.start_base + tr.start_per_in_the_know * know.length;
  if (avg !== null && avg > 60) trust += tr.start_bonus_if_avg_cover_ch1_5_above_60;
  if (avg !== null && avg < 40) trust += tr.start_penalty_if_avg_cover_ch1_5_below_40;
  trust = clamp(trust, tr.min, tr.max);
  s.flags[tr.active_while_flag] = true;
  s.revealed = true;
  s.trust = trust;
  s.reflex = null;
  s.fib = null;
  s.squint = null;
  s.trial = null;
  s.trialPending = false;
  ctx.bus?.emit('cover_retired', { trust, inTheKnow: know, averageCover: avg });
  return trust;
}

/**
 * Apply an incoming Effect that Cover owns. Returns true if handled.
 *   cover  delta (+ safer): story-sized Cover deltas (bible 6.1) become a uniform Hunch change of -delta on every
 *          active member, which moves displayed Cover by exactly delta (floors and caps permitting).
 *   hunch  member, delta: direct (mission deltas).
 *   trust  delta: after the reveal only.
 *   flag   `in_the_know.<member>` = true (scripted Confidant), `status.scrubbed`, `status.evening_dress`.
 *   custom `gossip` {delta}, `polish` {delta}.
 */
export function applyCoverEffect(ctx: CoverCtx, e: Effect): boolean {
  const s = ctx.state;
  switch (e.kind) {
    case 'cover':
      if (s.revealed) return true;
      for (const m of activeMembers(ctx)) addHunch(ctx, m.id, -e.delta, { noRefresh: true, firstHand: e.delta < 0 });
      refreshCover(ctx);
      return true;
    case 'hunch':
      ensureMember(ctx, e.member);
      addHunch(ctx, e.member, e.delta, { firstHand: e.delta > 0 });
      return true;
    case 'loyalty':
      addFondness(ctx, e.member, e.delta);
      return true;
    case 'trust':
      if (s.revealed && s.trust !== null) s.trust = clamp(s.trust + e.delta, 0, 100);
      return true;
    case 'flag': {
      if (e.key.startsWith('in_the_know.') && e.value === true) {
        const id = e.key.slice('in_the_know.'.length);
        ensureMember(ctx, id);
        makeConfidant(ctx, id, true);
        return true;
      }
      if (e.key === 'global.cover_retired') {
        if (e.value === true) revealIdentity(ctx);
        return true;
      }
      if (e.key === 'global.on_the_account') {
        s.flags[e.key] = e.value === true;
        return true;
      }
      if (e.key === 'status.scrubbed') {
        s.status.scrubbedUntil = e.value ? now(ctx) + ctx.cfg.extras.scrubbed_duration_game_days * 86400 : null;
        return true;
      }
      if (e.key === 'status.evening_dress') {
        if (e.value) s.status.eveningDress = true;
        else changeOutfit(ctx, 'middle');
        return true;
      }
      return false;
    }
    case 'custom':
      if (e.type === 'gossip') { addGossip(ctx, Number(e.data?.delta ?? 0)); return true; }
      if (e.type === 'polish') { addPolish(ctx, Number(e.data?.delta ?? 0)); return true; }
      return false;
    default:
      return false;
  }
}

/**
 * A story choice's `cover: N` (bible 10) with its `witnesses` list, as Effects (D21): Hunch -N on EACH listed witness.
 * No witnesses: no effect. Missions / dialogue call this, then apply the result through `applyCoverEffect`.
 */
export function storyCoverEffects(delta: number, witnesses: string[], reason?: string): Effect[] {
  return witnesses.map((member) => ({ kind: 'hunch', member, delta: -delta, ...(reason ? { reason } : {}) }) as Effect);
}

/** An EffectSink for Cover's own kinds (unhandled kinds are ignored). */
export function coverEffectSink(ctx: CoverCtx): { apply(e: Effect): void } {
  return { apply: (e) => void applyCoverEffect(ctx, e) };
}

/** One member as the HUD tintype row and the mission DSL `hunch(role)` see it. */
export interface MemberView {
  id: string;
  hunch: number;
  floor: number;
  band: MemberBand;
  /** Tintype eye: 0 closed .. 4 wide (5 bands), 5 = squint pending. */
  eye: number;
  status: MemberStatus;
  inTheKnow: boolean;
  quizDue: boolean;
  baitDue: boolean;
  squintPending: boolean;
  boughtPaymentDue: boolean;
  /** Excuse ids this member has heard, with use counts ("they've heard that one"). */
  excuseFatigue: Record<string, number>;
}

/** Everything the HUD, journal and missions read, as plain values. */
export interface CoverView {
  cover: number;
  coverRounded: number;
  band: CoverBand;
  unmasked: boolean;
  gossip: number;
  polish: number;
  members: MemberView[];
  confidants: string[];
  activeLegends: string[];
  statuses: { scrubbed: boolean; eveningDress: boolean };
  reflexOpen: boolean;
  fibOpen: boolean;
  squintReady: string[];
  trialReady: boolean;
  exiled: boolean;
  revealed: boolean;
  trust: number | null;
  fortuneDrawnC: number;
  polishBenefits: ReturnType<typeof polishBenefits>;
}

const EYE: Record<MemberBand, number> = { oblivious: 0, curious: 1, suspicious: 2, onto_something: 3, nearly_there: 4, squint: 5 };

export function coverView(ctx: CoverCtx): CoverView {
  const s = ctx.state;
  const { cover, unmasked } = s.revealed ? { cover: s.cover, unmasked: false } : coverNow(ctx);
  const members = activeMembers(ctx).map((m) => ({
    id: m.id,
    hunch: effectiveHunch(m, ctx.cfg.data),
    floor: m.floor,
    band: m.band,
    eye: m.squintPending ? 5 : EYE[m.band],
    status: m.status,
    inTheKnow: m.inTheKnow,
    quizDue: m.quizDue,
    baitDue: m.baitDue,
    squintPending: m.squintPending,
    boughtPaymentDue: m.boughtDueByDay !== null,
    excuseFatigue: { ...m.excuseUses },
  }));
  return {
    cover,
    coverRounded: Math.round(cover),
    band: s.revealed ? s.band : coverBandOf(cover, unmasked, ctx.cfg.data),
    unmasked,
    gossip: s.gossip,
    polish: s.polish,
    members,
    confidants: confidants(ctx),
    activeLegends: [...s.activeLegends],
    statuses: statuses(ctx),
    reflexOpen: !!s.reflex,
    fibOpen: !!s.fib,
    squintReady: s.order.filter((id) => s.members[id]?.squintPending),
    trialReady: s.trialPending && !s.trial,
    exiled: s.exileUntil !== null && now(ctx) < s.exileUntil,
    revealed: s.revealed,
    trust: s.trust,
    fortuneDrawnC: s.purse.fortuneDrawnC,
    polishBenefits: polishBenefits(ctx.cfg.data, s.polish),
  };
}

/** Ending matrix input (doc 6.10): cover band, confidants, fortune drawn. Decency band and captures come from their owners. */
export function coverEndingInputs(ctx: CoverCtx): { cover_band: CoverBand; confidants: string[]; in_the_know: string[]; fortune_drawn_c: number; trust: number | null } {
  return {
    cover_band: ctx.state.band,
    confidants: confidants(ctx),
    in_the_know: ctx.state.order.filter((id) => ctx.state.members[id]?.inTheKnow),
    fortune_drawn_c: ctx.state.purse.fortuneDrawnC,
    trust: ctx.state.trust,
  };
}
