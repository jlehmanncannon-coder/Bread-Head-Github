/**
 * Slips (doc 6.5): the Slip Director (when), the Reflex card (Stifle / Indulge), and the Fib window (excuses).
 */
import { clamp, gameDay, type Effect } from '../core';
import { gangWitness, slipDeedType, tierToSeverity, type Deed } from '../deeds';
import { chapter, difficulty, now, realSToGameS, recordDeed, today, traitsOf, type CoverCtx } from './context';
import { coverOnDeed, hunchGain, type CoverSinkHolder } from './gains';
import { addHunch, meanHunch, refreshCover } from './hunch';
import { addPolish, polishSlipMult } from './polish';
import type { GangView } from './ports';
import { createGauge, stepGauge } from './reflex';
import type { ActionResult, ReflexCard, SlipRecord } from './types';

const onDeed = (ctx: CoverCtx, d: Deed) => coverOnDeed(ctx as CoverCtx & CoverSinkHolder, d);

/** Chapter-indexed lookup (1-based, clamped to the table). */
function byChapter<T>(arr: T[], ch: number): T {
  return arr[clamp(ch, 1, arr.length) - 1]!;
}

/** Director bias (doc 6.5.1): rate multiplier, tier bump, and whether the next Fib offers a strong excuse. */
export function directorBias(ctx: CoverCtx): { bias: number; tierUp: number; strongExcuse: boolean; mean: number; target: number } {
  const sd = ctx.cfg.data.slip_director;
  const mean = meanHunch(ctx);
  const target = byChapter(sd.target_mean_hunch_by_chapter, chapter(ctx));
  if (mean <= target - sd.bias_band) return { bias: sd.bias_high, tierUp: 1, strongExcuse: false, mean, target };
  if (mean >= target + sd.bias_band) return { bias: sd.bias_low, tierUp: 0, strongExcuse: true, mean, target };
  return { bias: 1, tierUp: 0, strongExcuse: false, mean, target };
}

/** Slips per real minute right now (doc 6.5.1 formula). */
export function slipRatePerRealMin(ctx: CoverCtx): number {
  const sd = ctx.cfg.data.slip_director;
  return sd.base_rate_per_real_min * polishSlipMult(ctx.state.polish) * byChapter(sd.chapter_mult, chapter(ctx)) *
    ctx.cfg.extras.difficulty[difficulty(ctx)].slip_mult * directorBias(ctx).bias;
}

/** Why the director may not fire now (null = eligible). */
export function slipIneligibleReason(ctx: CoverCtx): string | null {
  const s = ctx.state;
  const sd = ctx.cfg.data.slip_director;
  if (s.revealed || s.flags['global.cover_retired']) return 'cover_retired';
  if (s.reflex || s.fib || s.squint || s.trial) return 'busy';
  if (s.trialGraceUntil != null && now(ctx) < s.trialGraceUntil) return 'post_trial_grace';
  const sit = ctx.ports.situation?.slipSituation();
  if (!sit) return 'no_situation';
  if (sit.noSlips) return 'mission_no_slips';
  if (sit.inCombat || sit.inChase || sit.gallop) return 'action';
  const t = now(ctx);
  const sinceLocal = s.slips.lastObjectiveChangeT === null ? Infinity : (t - s.slips.lastObjectiveChangeT) / 30;
  if (Math.min(sit.sinceObjectiveChangeS, sinceLocal) < sd.suppress_within_objective_change_s) return 'objective_change';
  const gang = ctx.ports.sight?.gangInView(sd.eligibility_radius_m) ?? [];
  if (!gang.length && !sit.sceneTags.includes('social')) return 'no_audience';
  if (t < s.slips.cooldownUntil) return 'cooldown';
  const day = gameDay(t);
  if (s.slips.day === day && s.slips.today >= sd.max_per_game_day) return 'daily_max';
  return null;
}

/** Slips that fit the scene's context tags and are not among the last 12 slips (no-repeat rule). */
export function slipCandidates(ctx: CoverCtx, sceneTags: string[]): string[] {
  const recent = new Set(ctx.state.slips.recent);
  return ctx.cfg.data.slips.filter((s) => !recent.has(s.id) && s.contexts.some((c) => sceneTags.includes(c))).map((s) => s.id);
}

/**
 * The Slip Director, run on the Slow tick (1 Hz; pass the real seconds elapsed). Rolls the `slips` stream once per
 * call when eligible. Returns the opened Reflex card, or null.
 */
export function slipDirectorTick(ctx: CoverCtx, realDt = 1): ReflexCard | null {
  if (slipIneligibleReason(ctx)) return null;
  const p = Math.min(1, (slipRatePerRealMin(ctx) / 60) * realDt);
  if (!ctx.rng.chance(p)) return null;
  const sit = ctx.ports.situation!.slipSituation();
  const cands = slipCandidates(ctx, sit.sceneTags);
  if (!cands.length) return null;
  const slipId = ctx.rng.pick(cands);
  const b = directorBias(ctx);
  return triggerSlip(ctx, slipId, { director: true, tierBonus: b.tierUp, strongExcuse: b.strongExcuse });
}

export interface TriggerOpts {
  /** Gang members who will perceive it. Default: the sight port within 25 m. */
  witnesses?: GangView[];
  tierBonus?: number;
  director?: boolean;
  strongExcuse?: boolean;
  /** Legend contradiction event: only that Legend's Fib is offered (doc 6.8). */
  contradiction?: string;
  /** Override the recorded deed type (habit checks use `cover_<category>`). */
  deedType?: string;
  category?: string;
}

/**
 * Open a Reflex card for a slip (director, mission `slip` action, Onto Something bait test, Legend contradiction).
 * With the Auto-Stifle accessibility setting the slip is stifled at once.
 */
export function triggerSlip(ctx: CoverCtx, slipId: string, opts: TriggerOpts = {}): ReflexCard | null {
  const s = ctx.state;
  const slip = ctx.cfg.slipById[slipId];
  if (!slip && !opts.category) return null;
  const t = now(ctx);
  const day = gameDay(t);
  if (s.slips.day !== day) { s.slips.day = day; s.slips.today = 0; }
  s.slips.today += 1;
  s.slips.lastT = t;
  s.slips.cooldownUntil = Math.max(s.slips.cooldownUntil, t + realSToGameS(ctx.cfg.data.slip_director.cooldown_real_min * 60));
  if (slip) {
    s.slips.recent.push(slipId);
    while (s.slips.recent.length > ctx.cfg.data.slip_director.no_repeat_window) s.slips.recent.shift();
  }
  const tier = clamp((opts.contradiction ? 3 : slip?.tier ?? 1) + (opts.tierBonus ?? 0), 1, 3);
  const witnesses = opts.witnesses ?? ctx.ports.sight?.gangInView(ctx.cfg.data.slip_director.eligibility_radius_m) ?? [];
  const card: ReflexCard = {
    slipId,
    category: opts.category ?? slip!.category,
    tier,
    witnesses: witnesses.map((w) => ({ ...w })),
    startedT: t,
    gauge: createGauge(tier, ctx.cfg.data.reflex, {
      relaxed: ctx.ports.settings?.relaxedReflex?.() ?? false,
      phase: ctx.cfg.data.reflex.random_phase ? ctx.rng.range(0, 2 * Math.PI) : 0,
    }),
    director: !!opts.director,
    strongExcuse: !!opts.strongExcuse,
    contradiction: opts.contradiction ?? null,
    deedType: opts.deedType ?? slipDeedType(slipId),
  };
  s.reflex = card;
  ctx.bus?.emit('slip_triggered', { slipId, tier, witnesses: card.witnesses, urgeText: slip?.urge_text ?? '', director: card.director });
  if ((ctx.ports.settings?.reflexMode?.() ?? 'gauge') === 'auto_stifle') {
    resolveStifled(ctx);
  }
  return s.reflex ?? card;
}

/** Witness dots for the card: filled = clear sight, half = peripheral. */
export function witnessDots(card: ReflexCard): ('filled' | 'half')[] {
  return card.witnesses.map((w) => (w.view === 'clear' ? 'filled' : 'half'));
}

/** Can the player afford to Stifle (Nerve >= 10)? */
export function canStifle(ctx: CoverCtx): boolean {
  return (ctx.ports.player?.nerve() ?? Infinity) >= ctx.cfg.data.reflex.stifle_nerve_cost;
}

/** Advance the open card's gauge (call every sim step with whether Stifle is held). Resolves when the gauge ends. */
export function reflexStep(ctx: CoverCtx, realDt: number, holding: boolean): ActionResult | null {
  const card = ctx.state.reflex;
  if (!card) return null;
  card.gauge = stepGauge(card.gauge, realDt, holding && canStifle(ctx), ctx.cfg.data.reflex);
  if (!card.gauge.done) return null;
  return card.gauge.success ? resolveStifled(ctx) : resolveHappened(ctx, 'failed');
}

/** "One-press Reflex" accessibility: any press inside the window stifles. */
export function reflexPress(ctx: CoverCtx): ActionResult | null {
  if (!ctx.state.reflex || !canStifle(ctx)) return null;
  return resolveStifled(ctx);
}

/** Indulge (tap F): do it on purpose and take the slip's reward. */
export function reflexIndulge(ctx: CoverCtx): ActionResult | null {
  if (!ctx.state.reflex) return null;
  return resolveHappened(ctx, 'indulged');
}

/** Resolve the open card as "it happened" without the gauge (Habit Checks, scripted moments). The Fib window opens. */
export function forceSlipHappened(ctx: CoverCtx): ActionResult | null {
  if (!ctx.state.reflex) return null;
  return resolveHappened(ctx, 'failed');
}

/** Parse a cover.json `indulge_reward` id into Effects. */
export function indulgeRewardEffects(reward: string, witnesses: string[]): Effect[] {
  let m: RegExpMatchArray | null;
  if ((m = reward.match(/nerve_(\d+)$/))) return [{ kind: 'nerve', delta: Number(m[1]) }];
  if ((m = reward.match(/_(\d+)c$/))) return [{ kind: 'money', cents: Number(m[1]), reason: `slip_reward:${reward}` }];
  if ((m = reward.match(/^decency_(\d+)$/))) return [{ kind: 'decency', delta: Number(m[1]), reason: 'slip_reward' }];
  if ((m = reward.match(/^fondness_(\d+)$/))) return witnesses.map((w) => ({ kind: 'loyalty', member: w, delta: Number(m![1]) }) as Effect);
  return [{ kind: 'custom', type: 'slip_reward', data: { reward } }];
}

function pushHistory(ctx: CoverCtx, rec: SlipRecord): void {
  const h = ctx.state.slips.history;
  h.push(rec);
  while (h.length > ctx.cfg.data.slip_director.no_repeat_window) h.shift();
}

function resolveStifled(ctx: CoverCtx): ActionResult {
  const s = ctx.state;
  const card = s.reflex!;
  s.reflex = null;
  const r = ctx.cfg.data.reflex;
  addPolish(ctx, r.stifle_polish);
  stifleLeak(ctx, card);
  pushHistory(ctx, { slipId: card.slipId, deedSeq: null, t: now(ctx), outcome: 'stifled', witnesses: card.witnesses.map((w) => w.id), excuse: null, category: card.category });
  ctx.bus?.emit('slip_resolved', { slipId: card.slipId, outcome: 'stifled', excuse: null, gains: {} });
  return { ok: true, effects: [{ kind: 'nerve', delta: -r.stifle_nerve_cost }] };
}

/**
 * A stifle is not invisible (D54): the strangled pause is seen. Each witness gains `stifled_hunch_frac` of what the
 * slip would have cost (same formula, legends and shield apply; no Fib, no gossip, no deed).
 */
export function stifleLeak(ctx: CoverCtx, card: ReflexCard): Record<string, number> {
  const frac = ctx.cfg.data.reflex.stifled_hunch_frac ?? 0;
  const out: Record<string, number> = {};
  if (frac <= 0 || !card.witnesses.length) return out;
  const cat = ctx.cfg.data.categories[card.category];
  const base = (typeof cat?.base === 'number' ? cat.base : 3) * (ctx.cfg.data.reflex.slip_gain_mult ?? 1);
  for (const w of card.witnesses) {
    const weight = w.view === 'clear' ? ctx.cfg.extras.gang_clear_weight : ctx.cfg.extras.gang_peripheral_weight;
    const g = hunchGain(ctx, w.id, { category: card.category, base, severity: tierToSeverity(card.tier), weight }) * frac;
    if (g > 0) out[w.id] = addHunch(ctx, w.id, g, { firstHand: true, director: card.director, noRefresh: true });
  }
  refreshCover(ctx);
  return out;
}

/** The slip happens (failed Stifle or Indulge): record the deed, open the Fib window if anyone saw. */
function resolveHappened(ctx: CoverCtx, outcome: 'failed' | 'indulged'): ActionResult {
  const s = ctx.state;
  const card = s.reflex!;
  s.reflex = null;
  const effects: Effect[] = [];
  const slip = ctx.cfg.slipById[card.slipId];
  const witnessIds = card.witnesses.map((w) => w.id);
  if (outcome === 'indulged') {
    addPolish(ctx, ctx.cfg.data.reflex.indulge_polish);
    if (slip) effects.push(...indulgeRewardEffects(slip.indulge_reward, witnessIds));
    ctx.bus?.emit('slip_indulged', { slipId: card.slipId, witnesses: witnessIds });
  }
  const data: Record<string, string | number | boolean> = { slip: card.slipId, outcome, fib: card.witnesses.length > 0, category: card.category };
  if (card.director) data.director = true;
  if (card.contradiction) data.contradiction = card.contradiction;
  const deed = recordDeed(ctx, { type: card.deedType, t: now(ctx), severity: tierToSeverity(card.tier), tags: ['posh', 'slip'], data }, card.witnesses.map((w) => gangWitness(w.id, w.view)), onDeed);
  pushHistory(ctx, { slipId: card.slipId, deedSeq: deed.seq, t: deed.t, outcome, witnesses: witnessIds, excuse: null, category: card.category });
  if (s.fib && s.fib.deedSeq === deed.seq) {
    s.fib.offered = fibOffer(ctx, card.strongExcuse);
  } else {
    ctx.bus?.emit('slip_resolved', { slipId: card.slipId, outcome, excuse: null, gains: {} });
  }
  return { ok: true, effects };
}

// ---------------------------------------------------------------- Fib window (doc 6.5.3)

/** Plausibility of an excuse for a category (`any` as fallback); halved if it needs a Legend that is not active. */
export function excusePlausibility(ctx: CoverCtx, excuseId: string, category: string): number {
  const e = ctx.cfg.excuseById[excuseId];
  if (!e) return 0;
  let p = e.plausibility[category] ?? e.plausibility.any ?? 0;
  if (e.requires_legend && !ctx.state.activeLegends.includes(e.requires_legend)) p *= ctx.cfg.data.fib.legend_excuse_without_legend_mult;
  return p;
}

/**
 * Fraction of a gain cancelled on one member (doc 6.5.3):
 * cancelled = plausibility x (1.1 - 0.3 x worldliness) x 0.6^(uses of this excuse on this member), clamped 0..1.
 */
export function excuseCancel(ctx: CoverCtx, memberId: string, excuseId: string, category: string): number {
  const f = ctx.cfg.data.fib;
  const tr = traitsOf(ctx, memberId);
  const uses = ctx.state.members[memberId]?.excuseUses[excuseId] ?? 0;
  const p = excusePlausibility(ctx, excuseId, category) + (ctx.ports.progression?.fibPlausibilityBonus?.() ?? 0);
  return clamp(p * (f.worldliness_mod_a - f.worldliness_mod_b * tr.worldliness) * Math.pow(f.fatigue_base, uses), 0, 1);
}

/** Is this the rough "make somethin' of it" style excuse (plausibility `any` only, no Legend, lowest)? */
export function isRoughExcuse(id: string): boolean {
  return id === 'make_something';
}

/**
 * The three excuses offered (doc 6.5.3): one generic (always), up to two Legend excuses if an active Legend covers the
 * category, else category-generic ones. A contradiction offers only that Legend's own Fib.
 */
export function fibOffer(ctx: CoverCtx, strongExcuse = false): string[] {
  const s = ctx.state;
  const fib = s.fib;
  if (!fib) return [];
  if (fib.contradiction) {
    const id = ctx.cfg.legendExcuse[fib.contradiction];
    return id ? [id] : [];
  }
  const cat = fib.category;
  const witnesses = Object.keys(fib.gains);
  const usesOf = (id: string) => witnesses.reduce((a, w) => a + (s.members[w]?.excuseUses[id] ?? 0), 0);
  const all = ctx.cfg.data.excuses;
  const generic = all.filter((e) => !e.requires_legend && e.plausibility.any !== undefined);
  const pick: string[] = [];
  const g = [...generic].sort((a, b) => usesOf(a.id) - usesOf(b.id))[0];
  if (g) pick.push(g.id);
  const legendOnes = all.filter((e) => e.requires_legend && s.activeLegends.includes(e.requires_legend) && (e.plausibility[cat] !== undefined || e.plausibility.any !== undefined) && !pick.includes(e.id));
  const catOnes = all.filter((e) => !e.requires_legend && e.plausibility[cat] !== undefined && !pick.includes(e.id));
  const byP = (a: { id: string }, b: { id: string }) => excusePlausibility(ctx, b.id, cat) - excusePlausibility(ctx, a.id, cat);
  for (const e of [...legendOnes].sort(byP)) if (pick.length < 3) pick.push(e.id);
  for (const e of [...catOnes].sort(byP)) if (pick.length < 3 && !pick.includes(e.id)) pick.push(e.id);
  for (const e of generic) if (pick.length < 3 && !pick.includes(e.id)) pick.push(e.id);
  if (strongExcuse) {
    // Make sure the single most plausible excuse the player could use is among them.
    const best = [...all].filter((e) => !e.requires_legend || s.activeLegends.includes(e.requires_legend)).sort(byP)[0];
    if (best && !pick.includes(best.id)) pick[pick.length - 1] = best.id;
  }
  return pick;
}

/** Tick the Fib timer; at 0 the default "say nothing" is chosen. */
export function fibTick(ctx: CoverCtx, realDt: number): ActionResult | null {
  const f = ctx.state.fib;
  if (!f) return null;
  f.remainingS -= realDt;
  return f.remainingS <= 0 ? chooseFib(ctx, null) : null;
}

/**
 * Pick an excuse (or null = say nothing). Applies the held gains reduced per witness, updates fatigue, records it in
 * the slip history. Returns the final Hunch change per member in `gains`.
 */
export function chooseFib(ctx: CoverCtx, excuseId: string | null): ActionResult & { gains: Record<string, number> } {
  const s = ctx.state;
  const f = s.fib;
  if (!f) return { ok: false, reason: 'no_fib', effects: [], gains: {} };
  if (excuseId && f.offered.length && !f.offered.includes(excuseId)) return { ok: false, reason: 'not_offered', effects: [], gains: {} };
  s.fib = null;
  const fc = ctx.cfg.data.fib;
  const final: Record<string, number> = {};
  let cancelSum = 0;
  let n = 0;
  for (const [id, gain] of Object.entries(f.gains)) {
    let g = gain;
    if (excuseId) {
      const c = excuseCancel(ctx, id, excuseId, f.category);
      cancelSum += c;
      n++;
      g = gain * (1 - c);
      if (isRoughExcuse(excuseId)) g += traitsOf(ctx, id).courage > fc.rough_excuse_backfire_courage_gt ? fc.rough_excuse_backfire : fc.rough_excuse_bonus;
      const m = s.members[id];
      if (m) m.excuseUses[excuseId] = (m.excuseUses[excuseId] ?? 0) + 1;
    }
    final[id] = g >= 0
      ? addHunch(ctx, id, g, { firstHand: true, director: f.director, noRefresh: true })
      : addHunch(ctx, id, g, { noRefresh: true });
  }
  refreshCover(ctx);
  const rec = [...s.slips.history].reverse().find((h) => h.deedSeq === f.deedSeq);
  if (rec) rec.excuse = excuseId;
  const outcome = rec?.outcome === 'indulged' ? 'indulged' : 'failed';
  ctx.bus?.emit('slip_resolved', { slipId: f.slipId ?? f.category, outcome, excuse: excuseId, gains: final });
  // Legend contradiction: surviving it (mean cancel >= 0.5) gives the Proof bonus again (doc 6.8).
  const effects: Effect[] = [];
  if (f.contradiction) {
    const survived = n > 0 && cancelSum / n >= ctx.cfg.data.squint.deny_plausibility_needed;
    const L = s.legends[f.contradiction];
    if (L) {
      if (survived) {
        L.contradictionsSurvived += 1;
        L.proofUsed = false;
        ctx.bus?.emit('legend_advanced', { legend: L.id, stage: 'survived' });
        for (const id of Object.keys(f.gains)) addHunch(ctx, id, ctx.cfg.data.lower_sources.legend_proof, { noRefresh: true });
        L.proofUsed = true;
        refreshCover(ctx);
      }
    }
  }
  return { ok: true, effects, gains: final };
}

/** Slips fired today (for the HUD / QA). */
export function slipsToday(ctx: CoverCtx): number {
  return ctx.state.slips.day === today(ctx) ? ctx.state.slips.today : 0;
}

/** Note a mission objective change (slips are suppressed for 60 s after). */
export function noteObjectiveChange(ctx: CoverCtx): void {
  ctx.state.slips.lastObjectiveChangeT = now(ctx);
}
