/**
 * Confrontations: the Squint (one member at Hunch 100, doc 6.9), In the Know / Confidants, Bought members,
 * Hostile Knowers, and the campfire trial ("the Kangaroo Court", doc 6.10) at Cover 0.
 */
import { gameDay, type Effect } from '../core';
import { queryDeeds, type Deed } from '../deeds';
import { activeMembers, chapter, now, today, traitsOf, type CoverCtx } from './context';
import { addFloor, refreshCover, setHunch } from './hunch';
import { excuseCancel } from './slips';
import type { ActionResult, MemberState, SquintState, TrialContent, TrialEvidence, TrialWitness } from './types';

// ---------------------------------------------------------------- In the Know

export function confidants(ctx: CoverCtx): string[] {
  return ctx.state.order.filter((id) => ctx.state.members[id]?.status === 'confidant');
}

/** Confidants that count toward the cap of 3 (story-scripted ones do not, D15). */
export function cappedConfidants(ctx: CoverCtx): string[] {
  return confidants(ctx).filter((id) => !ctx.state.members[id]!.scriptedKnow);
}

/** Is this member In the Know (keeps the secret)? Missions read this through the `in_the_know.<id>` flag too. */
export function isInTheKnow(ctx: CoverCtx, id: string): boolean {
  return !!ctx.state.members[id]?.inTheKnow;
}

/**
 * Make a member a Confidant / In the Know: Hunch locked at 0, they shield him, weekly loose-lips risk.
 * `scripted` (story, e.g. Corny in Chapter 3) bypasses `can_confide` and the 3-confidant cap.
 */
export function makeConfidant(ctx: CoverCtx, id: string, scripted = false): ActionResult {
  const m = ctx.state.members[id];
  if (!m) return { ok: false, reason: 'unknown_member', effects: [] };
  if (!scripted) {
    if (!traitsOf(ctx, id).can_confide) return { ok: false, reason: 'cannot_confide', effects: [] };
    if (cappedConfidants(ctx).length >= ctx.cfg.data.squint.confide_max_confidants) return { ok: false, reason: 'max_confidants', effects: [] };
  }
  m.scriptedKnow = scripted;
  m.status = 'active';
  setHunch(ctx, id, 0, { noRefresh: true });
  m.status = 'confidant';
  m.inTheKnow = true;
  m.squintPending = false;
  m.squintRestricted = false;
  m.boughtDueByDay = null;
  m.looseLipsDay = today(ctx) + 7;
  refreshCover(ctx);
  ctx.bus?.emit('confidant_added', { member: id, scripted });
  return { ok: true, effects: [{ kind: 'flag', key: `in_the_know.${id}`, value: true }] };
}

// ---------------------------------------------------------------- The Squint

/** Members whose Squint is waiting for a calm moment. */
export function squintsReady(ctx: CoverCtx): string[] {
  return ctx.state.order.filter((id) => ctx.state.members[id]?.squintPending);
}

/** The member's claims: categories of his recorded slips they witnessed, newest first, distinct where possible. */
function claimsFor(ctx: CoverCtx, member: string, n: number): SquintState['claims'] {
  const seen = queryDeeds(ctx.log, { witnessedBy: member, newestFirst: true, where: (d) => isCoverEvidence(ctx, d) }, ctx.cfg.catalog);
  const out: SquintState['claims'] = [];
  const cats = new Set<string>();
  for (const d of seen) {
    const c = categoryOf(ctx, d);
    if (cats.has(c)) continue;
    cats.add(c);
    out.push({ category: c, deedSeq: d.seq, slipId: (d.data?.slip as string | undefined) ?? null });
    if (out.length >= n) return out;
  }
  for (const d of seen) {
    if (out.length >= n) break;
    if (!out.some((o) => o.deedSeq === d.seq)) out.push({ category: categoryOf(ctx, d), deedSeq: d.seq, slipId: (d.data?.slip as string | undefined) ?? null });
  }
  const fallback = ['speech', 'table', 'money'];
  while (out.length < n) out.push({ category: fallback[out.length % fallback.length]!, deedSeq: null, slipId: null });
  return out;
}

export interface SquintOptions { deny: boolean; confide: boolean; buy: boolean; bluster: boolean; buyCostC: number }

export function squintOptions(ctx: CoverCtx, member: string): SquintOptions {
  const sq = ctx.cfg.data.squint;
  const m = ctx.state.members[member];
  const restricted = !!m?.squintRestricted;
  const cost = sq.buy_cost_c_per_chapter * chapter(ctx);
  const confide = !!m && traitsOf(ctx, member).can_confide && cappedConfidants(ctx).length < sq.confide_max_confidants;
  const cash = ctx.ports.player?.cashC() ?? 0;
  const dec = ctx.ports.player?.decency() ?? 0;
  return {
    deny: true,
    confide,
    buy: !restricted && cash >= cost,
    bluster: !restricted && (dec <= sq.bluster_requires.decency_max || ctx.state.polish <= sq.bluster_requires.or_polish_max),
    buyCostC: cost,
  };
}

/** Start the Squint scene with a member whose Squint is ready. */
export function startSquint(ctx: CoverCtx, member: string): SquintState | null {
  const s = ctx.state;
  const m = s.members[member];
  if (!m || !m.squintPending || s.squint || s.trial) return null;
  m.squintPending = false;
  s.squint = { member, startedT: now(ctx), claims: claimsFor(ctx, member, ctx.cfg.data.squint.deny_rounds), rounds: [], restricted: m.squintRestricted };
  ctx.bus?.emit('squint_started', { member, claims: s.squint.claims });
  return s.squint;
}

function endSquint(ctx: CoverCtx, outcome: 'denied' | 'deny_failed' | 'deny_failed_in_the_know' | 'confided' | 'bought' | 'blustered'): void {
  const s = ctx.state;
  const member = s.squint!.member;
  s.squint = null;
  const m = s.members[member];
  if (m) m.squintRestricted = false;
  // After a Squint the Slip Director cools down for a game day.
  s.slips.cooldownUntil = Math.max(s.slips.cooldownUntil, now(ctx) + ctx.cfg.data.slip_director.cooldown_after_squint_game_days * 86400);
  refreshCover(ctx);
  ctx.bus?.emit('squint_resolved', { member, outcome });
}

/**
 * Deny: one round of the 3-round Fib duel. The round is won if the excuse's value against this member
 * (plausibility x worldliness_mod x fatigue) is >= 0.5. Two wins: Hunch 60, floor +10. Two losses: Hostile Knower.
 */
export function squintDenyRound(ctx: CoverCtx, excuseId: string): ActionResult & { done: boolean; value: number } {
  const s = ctx.state;
  const sq = s.squint;
  if (!sq) return { ok: false, reason: 'no_squint', effects: [], done: true, value: 0 };
  const cfg = ctx.cfg.data.squint;
  const claim = sq.claims[sq.rounds.length] ?? sq.claims[sq.claims.length - 1]!;
  const value = excuseCancel(ctx, sq.member, excuseId, claim.category);
  const m = s.members[sq.member]!;
  m.excuseUses[excuseId] = (m.excuseUses[excuseId] ?? 0) + 1;
  sq.rounds.push({ excuse: excuseId, value, ok: value >= cfg.deny_plausibility_needed });
  const wins = sq.rounds.filter((r) => r.ok).length;
  const losses = sq.rounds.length - wins;
  if (wins >= cfg.deny_wins_needed) {
    setHunch(ctx, sq.member, cfg.deny_win_hunch, { noRefresh: true });
    addFloor(m, cfg.deny_win_floor_add, ctx.cfg.data);
    m.squintsSurvived += 1;
    endSquint(ctx, 'denied');
    return { ok: true, effects: [], done: true, value };
  }
  if (losses > cfg.deny_rounds - cfg.deny_wins_needed) {
    // D15: a member who can confide keeps the secret (In the Know); otherwise a Hostile Knower at Hunch 100.
    const know = traitsOf(ctx, sq.member).can_confide ? makeConfidant(ctx, sq.member) : null;
    if (!know?.ok) {
      setHunch(ctx, sq.member, ctx.cfg.data.hunch.max, { noRefresh: true });
      m.status = 'hostile_knower';
    }
    endSquint(ctx, know?.ok ? 'deny_failed_in_the_know' : 'deny_failed');
    return { ok: true, effects: know?.ok ? know.effects : [], done: true, value };
  }
  return { ok: true, effects: [], done: false, value };
}

/** Confide: the member becomes a Confidant (In the Know). */
export function squintConfide(ctx: CoverCtx): ActionResult {
  const sq = ctx.state.squint;
  if (!sq) return { ok: false, reason: 'no_squint', effects: [] };
  const r = makeConfidant(ctx, sq.member);
  if (!r.ok) return r;
  endSquint(ctx, 'confided');
  return r;
}

/** Buy silence: $150 x chapter now; Hunch locked at 50; $50 x chapter every 7 game days. */
export function squintBuy(ctx: CoverCtx): ActionResult {
  const s = ctx.state;
  const sq = s.squint;
  if (!sq) return { ok: false, reason: 'no_squint', effects: [] };
  const opt = squintOptions(ctx, sq.member);
  if (!opt.buy) return { ok: false, reason: 'cannot_buy', effects: [] };
  const m = s.members[sq.member]!;
  setHunch(ctx, sq.member, ctx.cfg.data.squint.bought_hunch_lock, { noRefresh: true });
  m.status = 'bought';
  m.boughtNextDemandDay = today(ctx) + ctx.cfg.data.squint.bought_demand_every_game_days;
  m.boughtDueByDay = null;
  endSquint(ctx, 'bought');
  return { ok: true, effects: [{ kind: 'money', cents: -opt.buyCostC, reason: `buy_silence:${sq.member}` }] };
}

/** Bluster away: needs Decency <= -36 or Polish <= 20. Hunch 75, floor +10. */
export function squintBluster(ctx: CoverCtx): ActionResult {
  const s = ctx.state;
  const sq = s.squint;
  if (!sq) return { ok: false, reason: 'no_squint', effects: [] };
  if (!squintOptions(ctx, sq.member).bluster) return { ok: false, reason: 'cannot_bluster', effects: [] };
  const cfg = ctx.cfg.data.squint;
  const m = s.members[sq.member]!;
  setHunch(ctx, sq.member, cfg.bluster_hunch, { noRefresh: true });
  addFloor(m, cfg.bluster_floor_add, ctx.cfg.data);
  m.squintsSurvived += 1;
  endSquint(ctx, 'blustered');
  return { ok: true, effects: [] };
}

/** Pay a Bought member's pending demand ($50 x chapter). */
export function payBought(ctx: CoverCtx, member: string): ActionResult {
  const m = ctx.state.members[member];
  if (!m || m.status !== 'bought' || m.boughtDueByDay === null) return { ok: false, reason: 'nothing_due', effects: [] };
  m.boughtDueByDay = null;
  m.boughtNextDemandDay = today(ctx) + ctx.cfg.data.squint.bought_demand_every_game_days;
  return { ok: true, effects: [{ kind: 'money', cents: -ctx.cfg.data.squint.bought_demand_c_per_chapter * chapter(ctx), reason: `hush_money:${member}` }] };
}

// ---------------------------------------------------------------- Evidence helpers

function categoryOf(ctx: CoverCtx, d: Deed): string {
  return (d.data?.category as string | undefined) ?? ctx.cfg.catalog[d.type]?.coverCategory ?? 'hearsay';
}

/** Deeds that count as evidence of breeding: slips and raising Cover deeds (not rough acts). */
function isCoverEvidence(ctx: CoverCtx, d: Deed): boolean {
  const c = ctx.cfg.catalog[d.type]?.coverCategory ?? (d.data?.category as string | undefined);
  return !!c && c !== 'rough';
}

// ---------------------------------------------------------------- The campfire trial

/** Is the trial waiting to start (Cover 0 or half the gang at 100)? */
export function trialReady(ctx: CoverCtx): boolean {
  // D55: the court sits only while he is still Unmasked once any grace is over.
  return ctx.state.trialPending && ctx.state.unmasked && !ctx.state.trial && !ctx.state.squint && !inTrialGrace(ctx);
}

/** Inside the post-trial grace (D55): the gang is giving him the benefit of the doubt for a few days. */
export function inTrialGrace(ctx: CoverCtx): boolean {
  const g = ctx.state.trialGraceUntil;
  return g !== undefined && g !== null && now(ctx) < g;
}

/**
 * Build the trial: the three members with the highest Hunch present evidence drawn from the deed log: the actual
 * slips they saw him commit (newest first), quoted back. Returns content for the writers' templates.
 */
export function startTrial(ctx: CoverCtx): TrialContent | null {
  const s = ctx.state;
  if (!trialReady(ctx)) return null;
  const u = ctx.cfg.data.unmasking;
  s.trialPending = false;
  const suspects = activeMembers(ctx).filter((m) => m.status === 'active' || m.status === 'hostile_knower');
  const ranked = [...suspects].sort((a, b) => b.hunch - a.hunch || s.order.indexOf(a.id) - s.order.indexOf(b.id));
  const chosen = ranked.slice(0, u.witnesses);
  const history = s.slips.history;
  const witnesses: TrialWitness[] = chosen.map((m) => {
    const deeds = queryDeeds(ctx.log, { witnessedBy: m.id, newestFirst: true, where: (d) => isCoverEvidence(ctx, d), limit: 3 }, ctx.cfg.catalog);
    const evidence: TrialEvidence[] = deeds.map((d) => {
      const slipId = (d.data?.slip as string | undefined) ?? null;
      const rec = history.find((h) => h.deedSeq === d.seq);
      const out = d.data?.outcome;
      return {
        deedSeq: d.seq,
        type: d.type,
        slipId,
        category: categoryOf(ctx, d),
        t: d.t,
        day: gameDay(d.t),
        region: d.region ?? null,
        settlement: d.settlement ?? null,
        urgeText: slipId ? ctx.cfg.slipById[slipId]?.urge_text ?? null : null,
        outcome: out === 'indulged' || out === 'failed' ? out : 'deed',
        excuseUsed: rec?.excuse ?? null,
        seenBy: d.witnesses.filter((w) => w.gang && w.weight > 0).map((w) => w.id),
      };
    });
    return { member: m.id, hunch: m.hunch, evidence, charge: evidence[0]?.category ?? 'hearsay', rebuttal: null };
  });
  const content: TrialContent = {
    missionId: u.mission_id,
    chapter: chapter(ctx),
    startedT: now(ctx),
    witnesses,
    jury: ranked.slice(u.witnesses).map((m) => m.id),
    confidants: confidants(ctx),
    slipsCommitted: queryDeeds(ctx.log, { typePrefix: 'slip_', seenByGang: true }).length,
    slipsIndulged: queryDeeds(ctx.log, { typePrefix: 'slip_', seenByGang: true, where: (d) => d.data?.outcome === 'indulged' }).length,
  };
  s.trial = content;
  ctx.bus?.emit('trial_started', { content });
  return content;
}

/** Answer one trial witness with an excuse (a Legend's excuse counts at full value when that Legend is active). */
export function rebutTrialWitness(ctx: CoverCtx, index: number, excuseId: string): ActionResult & { value: number } {
  const tr = ctx.state.trial;
  const w = tr?.witnesses[index];
  if (!tr || !w) return { ok: false, reason: 'no_witness', effects: [], value: 0 };
  if (w.rebuttal) return { ok: false, reason: 'already_answered', effects: [], value: w.rebuttal.value };
  const value = excuseCancel(ctx, w.member, excuseId, w.charge === 'hearsay' ? 'speech' : w.charge);
  const m = ctx.state.members[w.member];
  if (m) m.excuseUses[excuseId] = (m.excuseUses[excuseId] ?? 0) + 1;
  w.rebuttal = { excuse: excuseId, value, ok: value >= ctx.cfg.data.squint.deny_plausibility_needed };
  return { ok: true, effects: [], value };
}

/**
 * Verdict (doc 6.10). Acquitted (>= 2 of 3 rebutted): every suspicious member down to `acquit_hunch` (never raised),
 * floors +10. Probation: exiled 3 game days, Kitty fine $100 x chapter, return via the solo H.T. train job; then
 * `probation_return_hunch` (never raised). Either verdict starts the post-trial grace (`post_trial_grace_game_days`,
 * D55): no director slips and no new trial until it ends.
 */
export function resolveTrial(ctx: CoverCtx): ActionResult & { verdict: 'acquitted' | 'probation' } {
  const s = ctx.state;
  const tr = s.trial;
  if (!tr) return { ok: false, reason: 'no_trial', effects: [], verdict: 'probation' };
  const u = ctx.cfg.data.unmasking;
  const rebutted = tr.witnesses.filter((w) => w.rebuttal?.ok).length;
  const needed = Math.min(u.acquit_rebuttals_needed, tr.witnesses.length);
  const effects: Effect[] = [];
  let verdict: 'acquitted' | 'probation';
  if (rebutted >= needed) {
    verdict = 'acquitted';
    for (const m of suspicious(ctx)) {
      if (m.hunch > u.acquit_hunch) setHunch(ctx, m.id, Math.max(u.acquit_hunch, m.floor), { noRefresh: true });
      addFloor(m, u.acquit_floor_add, ctx.cfg.data);
    }
  } else {
    verdict = 'probation';
    const fine = u.probation_fine_c_per_chapter * tr.chapter;
    s.exileUntil = now(ctx) + u.probation_exile_game_days * 86400;
    s.probationJob = u.probation_return_job;
    effects.push({ kind: 'money', cents: -fine, reason: 'kangaroo_court_fine' });
    effects.push({ kind: 'custom', type: 'kitty', data: { cents: fine } });
    effects.push({ kind: 'flag', key: 'cover.exiled', value: true });
  }
  s.trial = null;
  s.trialGraceUntil = now(ctx) + (u.post_trial_grace_game_days ?? 0) * 86400;
  refreshCover(ctx);
  ctx.bus?.emit('trial_resolved', { verdict, rebutted });
  return { ok: true, effects, verdict };
}

/** The probation "prove yourself" job is done: everyone suspicious comes down to `probation_return_hunch` (never raised), the exile ends and the grace restarts. */
export function completeProbationJob(ctx: CoverCtx): ActionResult {
  const s = ctx.state;
  if (!s.probationJob) return { ok: false, reason: 'no_probation', effects: [] };
  s.probationJob = null;
  s.exileUntil = null;
  const u = ctx.cfg.data.unmasking;
  for (const m of suspicious(ctx)) if (m.hunch > u.probation_return_hunch) setHunch(ctx, m.id, Math.max(u.probation_return_hunch, m.floor), { noRefresh: true });
  s.trialGraceUntil = now(ctx) + (u.post_trial_grace_game_days ?? 0) * 86400;
  refreshCover(ctx);
  return { ok: true, effects: [{ kind: 'flag', key: 'cover.exiled', value: false }] };
}

function suspicious(ctx: CoverCtx): MemberState[] {
  return activeMembers(ctx).filter((m) => m.status === 'active' || m.status === 'hostile_knower');
}
