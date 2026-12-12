/**
 * Hunch (per member), residue floors, bands, and the displayed Cover formula (doc 6.2, 6.9, 6.10).
 */
import { clamp } from '../core';
import type { CoverData } from './config';
import { activeMembers, chapter, hardQuestionsEligible, now, type CoverCtx } from './context';
import type { CoverBand, MemberBand, MemberState } from './types';

/** Member band for a Hunch value (cover.json `member_bands`). */
export function memberBandOf(hunch: number, data: CoverData): MemberBand {
  let band: MemberBand = 'oblivious';
  let best = -Infinity;
  for (const b of data.member_bands) if (hunch >= b.min && b.min >= best) { band = b.id as MemberBand; best = b.min; }
  return band;
}

/** Cover band for a displayed Cover value (cover.json `cover_display.bands`); `unmasked` if flagged. */
export function coverBandOf(cover: number, unmasked: boolean, data: CoverData): CoverBand {
  if (unmasked) return 'unmasked';
  let band: CoverBand = 'unmasked';
  let best = -Infinity;
  for (const b of data.cover_display.bands) if (cover >= b.min && b.min >= best) { band = b.id as CoverBand; best = b.min; }
  return band;
}

/** The value a member contributes to the Cover formula: Confidants 0, Bought 50, else Hunch. */
export function effectiveHunch(m: MemberState, data: CoverData): number {
  if (m.status === 'confidant') return data.cover_display.confidant_counts_as;
  if (m.status === 'bought') return data.cover_display.bought_counts_as;
  return m.hunch;
}

/**
 * Displayed Cover = 100 - (0.6 x max Hunch + 0.4 x mean Hunch) over active members (doc 6.10).
 * Unmasked when Cover is 0 or at least 50% of active members are at 100.
 */
export function computeCover(values: number[], atHundred: number, data: CoverData): { cover: number; unmasked: boolean } {
  if (!values.length) return { cover: 100, unmasked: false };
  let max = 0;
  let sum = 0;
  for (const v of values) { max = Math.max(max, v); sum += v; }
  const cd = data.cover_display;
  const cover = clamp(100 - (cd.weight_max_hunch * max + cd.weight_mean_hunch * (sum / values.length)), 0, 100);
  const unmasked = cover <= 0 || atHundred / values.length >= cd.unmasked_if_fraction_at_100;
  return { cover, unmasked };
}

/** Cover over the live roster. */
export function coverNow(ctx: CoverCtx): { cover: number; unmasked: boolean } {
  const ms = activeMembers(ctx);
  const vals = ms.map((m) => effectiveHunch(m, ctx.cfg.data));
  const at100 = ms.filter((m) => m.status !== 'confidant' && m.status !== 'bought' && m.hunch >= 100).length;
  return computeCover(vals, at100, ctx.cfg.data);
}

/** Recompute displayed Cover, emit band changes, and raise the trial if unmasked. */
export function refreshCover(ctx: CoverCtx): void {
  const s = ctx.state;
  if (s.revealed) return;
  const { cover, unmasked } = coverNow(ctx);
  const band = coverBandOf(cover, unmasked, ctx.cfg.data);
  s.cover = cover;
  if (band !== s.band) {
    const from = s.band;
    s.band = band;
    ctx.bus?.emit('cover_threshold_crossed', { from, to: band, cover });
  }
  // Hard Questions also fires when Cover falls below 20: the eligible member with the highest Hunch (D15).
  const lowLine = ctx.cfg.data.cover_display.bands.find((b) => b.id === 'threadbare')?.min ?? 20;
  if (cover >= lowLine) s.lowCoverSquintArmed = true;
  else if (s.lowCoverSquintArmed && (ctx.cfg.data.squint.triggers ?? ['cover_below_20_highest_eligible_member']).includes('cover_below_20_highest_eligible_member')) {
    const cand = activeMembers(ctx)
      .filter((m) => m.status === 'active' && hardQuestionsEligible(ctx, m.id))
      .sort((a, b) => b.hunch - a.hunch || s.order.indexOf(a.id) - s.order.indexOf(b.id))[0];
    if (cand) {
      s.lowCoverSquintArmed = false;
      if (!cand.squintPending && s.squint?.member !== cand.id) {
        cand.squintPending = true;
        ctx.bus?.emit('squint_ready', { member: cand.id });
      }
    }
  }
  if (unmasked && !s.unmasked) {
    s.unmasked = true;
    const ch = chapter(ctx);
    const deferred = !!ctx.ports.story?.handlesUnmasking?.(ch);
    if (!deferred && !s.trial) s.trialPending = true;
    ctx.bus?.emit('cover_unmasked', { chapter: ch, deferred });
  } else if (!unmasked && s.unmasked) {
    s.unmasked = false;
  }
}

export interface HunchOpts {
  /** Gossip diffusion: may only lift Hunch up to this value (doc 6.2). */
  gossipCap?: number;
  /** A first-hand witnessed gain (drink-under-the-table forgets these). */
  firstHand?: boolean;
  /** Director-driven slip: never takes a member from below 90 to 100 (doc 6.5.1). */
  director?: boolean;
  /** Counts as a Cover deed involving the member (skips daily decay). Default true. */
  involve?: boolean;
  /** Do not recompute Cover (batch callers call refreshCover once). */
  noRefresh?: boolean;
}

/** Floor cap: thresholds may lift the floor to 20 before any Squint; after a Squint, up to the hard cap 35. */
function raiseFloor(m: MemberState, by: number, data: CoverData, viaSquint: boolean): void {
  const h = data.hunch;
  const cap = viaSquint || m.squintsSurvived > 0 ? h.residue_hard_cap : h.residue_cap_before_squint;
  m.floor = Math.min(Math.max(m.floor, Math.min(cap, m.floor + by)), h.residue_hard_cap);
}

/** Raise a member's floor after a survived confrontation (Squint deny/bluster, trial acquittal). */
export function addFloor(m: MemberState, by: number, data: CoverData): void {
  raiseFloor(m, by, data, true);
}

/**
 * Change one member's Hunch by `delta`. Applies locks (confidant / bought), floors, gossip caps, the director cap,
 * residue thresholds, band events and the Squint. Returns the change actually applied.
 */
export function addHunch(ctx: CoverCtx, id: string, delta: number, opts: HunchOpts = {}): number {
  const s = ctx.state;
  const m = s.members[id];
  if (!m || s.revealed || delta === 0 || !Number.isFinite(delta)) return 0;
  if (m.status === 'confidant' || m.status === 'bought') return 0;
  const data = ctx.cfg.data;
  const old = m.hunch;
  let next: number;
  if (delta > 0) {
    next = Math.min(data.hunch.max, old + delta);
    if (opts.gossipCap !== undefined) next = Math.min(next, Math.max(old, opts.gossipCap));
    if (opts.director && old < data.slip_director.director_cannot_cross_from_below) next = Math.min(next, data.hunch.max - 1);
  } else {
    next = old <= m.floor ? old : Math.max(m.floor, old + delta);
  }
  if (next === old) return 0;
  return setHunchRaw(ctx, m, next, opts);
}

/** Set Hunch directly (scripted results: Squint, trial). Floors and locks are the caller's business. */
export function setHunch(ctx: CoverCtx, id: string, value: number, opts: HunchOpts = {}): number {
  const m = ctx.state.members[id];
  if (!m || ctx.state.revealed) return 0;
  return setHunchRaw(ctx, m, clamp(value, ctx.cfg.data.hunch.min, ctx.cfg.data.hunch.max), { involve: false, ...opts });
}

function setHunchRaw(ctx: CoverCtx, m: MemberState, next: number, opts: HunchOpts): number {
  const data = ctx.cfg.data;
  const old = m.hunch;
  m.hunch = next;
  const t = now(ctx);
  if (opts.involve !== false) m.lastInvolvedT = t;
  if (opts.firstHand && next > old) m.firstHand.push({ t, amount: next - old });
  // Residue floors: first crossing of 25 / 50 / 75.
  for (const th of data.hunch.residue_thresholds) {
    if (old < th && next >= th && !m.crossed.includes(th)) {
      m.crossed.push(th);
      raiseFloor(m, data.hunch.residue_step, data, false);
    }
  }
  const band = memberBandOf(next, data);
  if (band !== m.band) {
    const from = m.band;
    m.band = band;
    ctx.bus?.emit('hunch_threshold_crossed', { member: m.id, from, to: band, hunch: next });
    ctx.bus?.emit('cover_band_changed', { member: m.id, band });
  }
  if (next < data.hunch.max) m.squintArmed = true;
  if (next >= data.hunch.max && m.squintArmed && m.status === 'active' && hardQuestionsEligible(ctx, m.id)) {
    m.squintArmed = false;
    m.squintPending = true;
    ctx.bus?.emit('squint_ready', { member: m.id });
  }
  if (!opts.noRefresh) refreshCover(ctx);
  return next - old;
}

/** Mean Hunch over active, non-locked members (the Slip Director's rubber band reads this). */
export function meanHunch(ctx: CoverCtx): number {
  const ms = activeMembers(ctx);
  if (!ms.length) return 0;
  return ms.reduce((a, m) => a + effectiveHunch(m, ctx.cfg.data), 0) / ms.length;
}
