/**
 * The Cover consumer of the deed pipeline (doc 1.5 step 3, doc 6.2-6.4): witnessed deeds -> per-member Hunch and Camp Gossip.
 */
import { clamp, gameDay, type Effect } from '../core';
import type { Deed, Severity, Witness } from '../deeds';
import { activeMembers, difficulty, ensureMember, now, traitsOf, type CoverCtx } from './context';
import { addHunch, refreshCover } from './hunch';
import { memberBandOf } from './hunch';

/** Effects produced inside the deed consumer go here (the consumer has no return path). */
export interface CoverSinkHolder { sink?: { apply(e: Effect): void } }

/** Gang witnesses of a deed who are on the live roster. */
export function gangWitnesses(ctx: CoverCtx, deed: Deed): Witness[] {
  const ids = new Set(ctx.ports.roster.roster().map((r) => r.id));
  return deed.witnesses.filter((w) => w.gang && w.weight > 0 && ids.has(w.id));
}

/** Strongest mitigation any active Legend gives this category (doc 6.8). */
export function legendMitigation(ctx: CoverCtx, category: string): number {
  let best = 0;
  for (const id of ctx.state.activeLegends) best = Math.max(best, ctx.cfg.legendById[id]?.mitigation[category] ?? 0);
  return best;
}

/** 0.5 if an awake Confidant is within 15 m of the member, else 1 (doc 6.2). */
export function confidantShield(ctx: CoverCtx, memberId: string): number {
  const h = ctx.cfg.data.hunch;
  const r = ctx.ports.roster;
  if (!r.distanceM) return 1;
  for (const m of activeMembers(ctx)) {
    if (m.id === memberId || m.status !== 'confidant') continue;
    if (r.awake && !r.awake(m.id)) continue;
    if (r.distanceM(m.id, memberId) <= h.confidant_shield_radius_m) return h.confidant_shield_mult;
  }
  return 1;
}

/** Global gain multipliers: difficulty Gossip slider (doc 21.2) and low Spirits (doc 12.1). */
export function globalGainMult(ctx: CoverCtx): number {
  const h = ctx.cfg.data.hunch;
  const spirits = ctx.ports.roster.spirits?.() ?? 55;
  return ctx.cfg.extras.difficulty[difficulty(ctx)].hunch_mult * (spirits < h.low_spirits_threshold ? h.low_spirits_gain_mult : 1);
}

export interface GainInput {
  category: string;
  base: number;
  severity?: Severity;
  /** Witness weight w (0..1). */
  weight: number;
  /** Flat values skip severity and trait multipliers (still mitigated by Legends and the confidant shield). */
  flat?: boolean;
}

/**
 * Doc 6.2: dHunch = base x severity x perceptiveness x category_mult x fondness_mult x w x (1 - legend) x shield,
 * times the global multipliers, capped at +35 per deed.
 */
export function hunchGain(ctx: CoverCtx, memberId: string, g: GainInput): number {
  const data = ctx.cfg.data;
  const h = data.hunch;
  const tr = traitsOf(ctx, memberId);
  let v = g.base;
  if (!g.flat) {
    v *= data.severity_mult[g.severity ?? 'minor'];
    v *= tr.perceptiveness;
    if (g.category === 'money' || g.category === 'baron') v *= tr.class_resentment;
    if (h.worldliness_categories.includes(g.category)) v *= h.worldliness_base + (1 - h.worldliness_base) * tr.worldliness;
    if (g.category === 'money') {
      const m = ctx.state.members[memberId];
      const band = m ? memberBandOf(m.hunch, data) : 'oblivious';
      const curious = data.member_bands.find((b) => b.id === 'curious');
      if (band !== 'oblivious' && curious && typeof curious.money_gain_mult === 'number') v *= curious.money_gain_mult;
    }
    const f = clamp(tr.fondness, 0, 100) / 100;
    v *= h.fondness_mult_at_0 + (h.fondness_mult_at_100 - h.fondness_mult_at_0) * f;
    v *= g.weight;
  }
  v *= 1 - legendMitigation(ctx, g.category);
  v *= confidantShield(ctx, memberId);
  v *= globalGainMult(ctx);
  return Math.min(h.per_deed_cap, Math.max(0, v));
}

/** Camp Gossip from a witnessed Cover deed: 0.25 x base x max(gossip of witnesses) (Hostile Knowers count x3). */
export function gossipGain(ctx: CoverCtx, base: number, witnessIds: string[]): number {
  let g = 0;
  for (const id of witnessIds) {
    const m = ctx.state.members[id];
    const mult = m?.status === 'hostile_knower' ? ctx.cfg.data.squint.hostile_knower_gossip_mult : 1;
    g = Math.max(g, traitsOf(ctx, id).gossip * mult);
  }
  return ctx.cfg.data.gossip.witness_factor * base * g;
}

export function addGossip(ctx: CoverCtx, delta: number): void {
  const g = ctx.cfg.data.gossip;
  ctx.state.gossip = clamp(ctx.state.gossip + delta, g.min, g.max);
}

/** Known Take over the rolling window (doc 6.3.1), cents. */
export function knownTake7d(ctx: CoverCtx): number {
  const since = now(ctx) - ctx.cfg.data.money_rules.known_take_window_game_days * 86400;
  let s = 0;
  for (const e of ctx.state.knownTake) if (e.t >= since) s += e.c;
  return s;
}

/** Money the gang saw him get (gang job share, bounties with a member present, camp poker, washed notes). */
export function addKnownTake(ctx: CoverCtx, cents: number): void {
  if (cents <= 0) return;
  const t = now(ctx);
  ctx.state.knownTake.push({ t, c: cents });
  ctx.state.knownTakeSinceKittyC += cents;
  const since = t - ctx.cfg.data.money_rules.known_take_window_game_days * 86400;
  ctx.state.knownTake = ctx.state.knownTake.filter((e) => e.t >= since);
}

/** Purchase base from the ratio steps (doc 6.3.1). 0 = nothing to notice. */
export function purchaseBase(ctx: CoverCtx, amountC: number): number {
  const mr = ctx.cfg.data.money_rules;
  const ratio = amountC / Math.max(mr.purchase_ratio_floor_c, knownTake7d(ctx));
  let base = 0;
  for (const s of mr.purchase_ratio_steps) if (ratio > s.ratio_gt) base = Math.max(base, s.base);
  return base;
}

function num(deed: Deed, key: string): number | undefined {
  const v = deed.data?.[key];
  return typeof v === 'number' ? v : undefined;
}

/** What a deed means to Cover: category, base, flat, and whether it is a rough (lowering) act. */
export function coverMeaning(ctx: CoverCtx, deed: Deed): { category: string; base: number; flat: boolean; rough?: number } | null {
  const data = ctx.cfg.data;
  const info = ctx.cfg.catalog[deed.type];
  const cat = (deed.data?.category as string | undefined) ?? info?.coverCategory;
  if (!cat) return null;
  const c = data.categories[cat] ?? {};
  switch (deed.type) {
    case 'agency_talking': return { category: 'agency', base: Number(c.talking ?? 8), flat: false };
    case 'agency_fleeing': return { category: 'agency', base: Number(c.fleeing ?? 12), flat: false };
    case 'agency_capture_witnessed': return { category: 'agency', base: Number(c.witnessed_capture_flat ?? 25), flat: true };
    case 'heirloom_glance': return { category: 'heirloom', base: Number(c.glance ?? 4), flat: false };
    case 'heirloom_found': return { category: 'heirloom', base: num(deed, 'flat') ?? Number(c.found_in_search_flat ?? 30), flat: true };
    case 'formal_wear_seen': return { category: 'formal_wear', base: Number(c.per_witness_flat ?? 12), flat: true };
    case 'scrubbed_seen': return { category: 'formal_wear', base: ctx.cfg.extras.scrubbed_per_witness_flat, flat: true };
    case 'fresh_notes_spent': return { category: 'money', base: data.money_rules.fresh_notes_spent_base, flat: false };
    case 'purchase': {
      const amt = num(deed, 'amount_c') ?? 0;
      if (deed.data?.fresh_notes === true) return { category: 'money', base: data.money_rules.fresh_notes_spent_base, flat: false };
      return { category: 'money', base: Math.max(purchaseBase(ctx, amt), num(deed, 'min_base') ?? 0), flat: false };
    }
    case 'hostile_downed': return { category: 'rough', base: 0, flat: true, rough: data.lower_sources.shared_danger_per_kill };
  }
  if (cat === 'rough') {
    const act = deed.type.startsWith('rough_') ? deed.type.slice(6) : deed.type;
    const v = data.lower_sources.rough_act_per_witness[act];
    return v === undefined ? null : { category: 'rough', base: 0, flat: true, rough: v };
  }
  if (cat === 'money') {
    // A money-category deed without an amount (e.g. honor.json posh_kindness_tip): lowest purchase step.
    const amt = num(deed, 'amount_c');
    const base = amt !== undefined ? purchaseBase(ctx, amt) : data.money_rules.purchase_ratio_steps[0]?.base ?? 3;
    return { category: 'money', base, flat: false };
  }
  const base = typeof c.base === 'number' ? c.base : num(deed, 'base');
  if (base === undefined) return null;
  // D54: slips (director, bait, Habit Checks) carry their own multiplier so their weight can be tuned apart from other deeds.
  const slipMult = deed.tags?.includes('slip') ? data.reflex.slip_gain_mult ?? 1 : 1;
  return { category: cat, base: base * slipMult, flat: false };
}

/**
 * Compute per-member Hunch gains for a witnessed deed (no side effects). Used by the consumer and the Fib preview.
 */
export function computeGains(ctx: CoverCtx, deed: Deed): { gains: Record<string, number>; gossip: number; category: string } | null {
  const meaning = coverMeaning(ctx, deed);
  if (!meaning || meaning.rough !== undefined) return null;
  const ws = gangWitnesses(ctx, deed);
  if (!ws.length || meaning.base <= 0) return { gains: {}, gossip: 0, category: meaning.category };
  const gains: Record<string, number> = {};
  for (const w of ws) {
    if (deed.type === 'baron_cruelty' && traitsOf(ctx, w.id).class_resentment < 1.0) continue; // doc 5.1 crossing 2
    const g = hunchGain(ctx, w.id, { category: meaning.category, base: meaning.base, severity: deed.severity, weight: w.weight, flat: meaning.flat });
    if (g > 0) gains[w.id] = (gains[w.id] ?? 0) + g;
  }
  const gossip = gossipGain(ctx, meaning.base, ws.map((w) => w.id));
  return { gains, gossip, category: meaning.category };
}

/**
 * The Cover consumer. Register on the pipeline: `addDeedConsumer(pipeline, 'cover', (d) => coverOnDeed(ctx, d))`.
 * Foreign effects it produces (Trail for murdering a recogniser) go to `sink`.
 */
export function coverOnDeed(ctx: CoverCtx & CoverSinkHolder, deed: Deed): void {
  const s = ctx.state;
  if (s.revealed) return;
  const data = ctx.cfg.data;
  const ws = gangWitnesses(ctx, deed);
  for (const w of ws) ensureMember(ctx, w.id);

  // Silencing by murder backfires (doc 6.4).
  if (deed.type.startsWith('murder') && deed.data?.victim_recognised_recently === true) {
    addGossip(ctx, data.gossip.murder_of_recogniser_gain);
    ctx.sink?.apply({ kind: 'trail', region: deed.region ?? '', delta: 20 });
  }
  // Robbing an H.T. train with the gang: nothing says "not a Harrowgate" like robbing one (doc 14.3).
  if (deed.owner === 'ht' && deed.tags.includes('robbery') && (deed.tags.includes('gang_business') || ws.length)) {
    for (const w of ws) addHunch(ctx, w.id, data.lower_sources.rob_ht_train_on_job, { noRefresh: true });
    refreshCover(ctx);
    return;
  }
  // Kitty contribution: the excess over 1.2 x Known Take since the last contribution (doc 6.3.1).
  if (deed.type === 'kitty_contribution') {
    const mr = data.money_rules;
    const amt = Number(deed.data?.amount_c ?? 0);
    const excess = amt - mr.kitty_excess_mult * s.knownTakeSinceKittyC;
    s.knownTakeSinceKittyC = 0;
    if (excess > 0) {
      const pts = Math.min(mr.kitty_excess_cap, excess / mr.kitty_excess_per_point_c);
      for (const w of ws) addHunch(ctx, w.id, pts * globalGainMult(ctx), { firstHand: true, noRefresh: true });
      addGossip(ctx, pts);
    }
    refreshCover(ctx);
    return;
  }

  const meaning = coverMeaning(ctx, deed);
  if (!meaning) return;
  if (meaning.rough !== undefined) {
    applyRough(ctx, deed, ws, meaning.rough);
    return;
  }
  const res = computeGains(ctx, deed);
  if (!res) return;
  addGossip(ctx, res.gossip);
  if (deed.data?.fib === true && Object.keys(res.gains).length) {
    if (s.fib) {
      // A new slip while an old Fib window is still open: the old one resolves as "say nothing".
      const old = s.fib;
      s.fib = null;
      for (const [id, g] of Object.entries(old.gains)) addHunch(ctx, id, g, { firstHand: true, director: old.director, noRefresh: true });
      ctx.bus?.emit('slip_resolved', { slipId: old.slipId ?? old.category, outcome: 'failed', excuse: null, gains: old.gains });
    }
    s.fib = {
      deedSeq: deed.seq,
      slipId: (deed.data?.slip as string | undefined) ?? null,
      category: res.category,
      openedT: now(ctx),
      remainingS: data.fib.window_s,
      gains: res.gains,
      director: deed.data?.director === true,
      offered: [],
      contradiction: (deed.data?.contradiction as string | undefined) ?? null,
    };
    refreshCover(ctx);
    return;
  }
  for (const [id, g] of Object.entries(res.gains)) addHunch(ctx, id, g, { firstHand: true, director: deed.data?.director === true, noRefresh: true });
  refreshCover(ctx);
}

/** Rough acts and shared danger lower Hunch, with daily / per-job caps (doc 6.4). */
function applyRough(ctx: CoverCtx, deed: Deed, ws: Witness[], perWitness: number): void {
  const data = ctx.cfg.data;
  const day = gameDay(deed.t);
  const dailyCap = ctx.ports.progression?.roughDailyCap?.() ?? data.lower_sources.rough_daily_cap_per_member;
  for (const w of ws) {
    const m = ctx.state.members[w.id]!;
    let v = perWitness;
    if (deed.type === 'hostile_downed') {
      const key = `${String(deed.data?.job ?? 'job')}:${w.id}`;
      const used = ctx.state.shareDangerByJob[key] ?? 0;
      v = Math.max(v, data.lower_sources.shared_danger_cap_per_job - used);
      if (v >= 0) continue;
      ctx.state.shareDangerByJob[key] = used + v;
    } else {
      if (m.roughDay !== day) { m.roughDay = day; m.roughToday = 0; }
      v = Math.max(v, dailyCap - m.roughToday);
      if (v >= 0) continue;
      m.roughToday += v;
    }
    addHunch(ctx, w.id, v, { noRefresh: true });
  }
  refreshCover(ctx);
}
