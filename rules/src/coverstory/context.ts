/**
 * The runtime context every Cover function takes: state (saved), config (data), ports (live reads), the deed log and
 * pipeline hook, an event bus and the `slips` Rng stream. Only `state` is saved; the rest is wiring.
 */
import { clamp, gameDay, type EventBus, type GameTime, type Rng } from '../core';
import { appendDeed, type Deed, type DeedDraft, type DeedLogState, type Witness } from '../deeds';
import type { CoverConfig } from './config';
import type { CoverPorts, Difficulty, MemberTraits } from './ports';
import type { CoverState, MemberState } from './types';

export interface CoverCtx {
  state: CoverState;
  cfg: CoverConfig;
  ports: CoverPorts;
  /** The shared deed log (read for the trial and Squint claims). */
  log: DeedLogState;
  /**
   * Emit a deed through the shared pipeline (so Law, Decency, Town Talk... see Cover's own deeds too).
   * The pipeline must call `coverOnDeed(ctx, deed)` as its `cover` consumer. If absent, the deed is appended to
   * `log` and `coverOnDeed` is called directly.
   */
  emitDeed?: (draft: DeedDraft, witnesses: Witness[]) => Deed;
  bus?: EventBus;
  /** The `slips` stream (doc 1.3). Its state is saved by the save module with the other streams. */
  rng: Rng;
}

export const now = (ctx: CoverCtx): GameTime => ctx.ports.clock.now();
export const today = (ctx: CoverCtx): number => gameDay(ctx.ports.clock.now());
export const chapter = (ctx: CoverCtx): number => Math.max(1, ctx.ports.clock.chapter());
export const realSToGameS = (s: number): number => s * 30;

/** Is this member eligible for Hard Questions (the Squint)? Captain, Lettie, Virgil are not (D15). */
export function hardQuestionsEligible(ctx: CoverCtx, id: string): boolean {
  const r = ctx.ports.roster.roster().find((m) => m.id === id);
  return r?.hard_questions_eligible ?? ctx.cfg.data.member_defaults.hard_questions_eligible ?? true;
}

/** Full traits for a member (roster values over cover.json defaults). */
export function traitsOf(ctx: CoverCtx, id: string): Required<Omit<MemberTraits, 'closest' | 'hard_questions_eligible' | 'start_hunch'>> & { closest?: string } {
  const d = ctx.cfg.data.member_defaults;
  const r = ctx.ports.roster.roster().find((m) => m.id === id);
  return {
    id,
    perceptiveness: r?.perceptiveness ?? d.perceptiveness,
    gossip: r?.gossip ?? d.gossip,
    class_resentment: r?.class_resentment ?? d.class_resentment,
    worldliness: r?.worldliness ?? d.worldliness,
    can_confide: r?.can_confide ?? d.can_confide,
    vice: r?.vice ?? d.vice,
    fondness: ctx.state.members[id]?.fondness ?? r?.fondness ?? d.fondness,
    courage: r?.courage ?? 0.5,
    closest: r?.closest,
  };
}

/** Active member states, in roster order. Members absent from the roster are ignored (left the gang, dead). */
export function activeMembers(ctx: CoverCtx): MemberState[] {
  const out: MemberState[] = [];
  for (const r of ctx.ports.roster.roster()) {
    const m = ensureMember(ctx, r.id);
    out.push(m);
  }
  return out;
}

export function newMemberState(id: string, hunch = 0): MemberState {
  return {
    id, hunch, floor: 0, crossed: [], squintsSurvived: 0, status: 'active', inTheKnow: false, band: 'oblivious',
    lastInvolvedT: null, roughDay: -1, roughToday: 0, showyDay: -1, showyToday: 0, showyCarry: 0,
    scriptedKnow: false, fondness: null, shineDay: -1,
    excuseUses: {}, fatigueClock: 0, firstHand: [], squintArmed: true, squintPending: false, squintRestricted: false,
    nextQuizDay: 0, quizDue: false, baitDue: false, confidedDay: -1, drinkReadyDay: 0,
    boughtNextDemandDay: 0, boughtDueByDay: null, looseLipsDay: 0,
  };
}

/** Change a member's fondness (Effect `loyalty`, D21). */
export function addFondness(ctx: CoverCtx, id: string, delta: number): void {
  const m = ensureMember(ctx, id);
  m.fondness = clamp(traitsOf(ctx, id).fondness + delta, 0, 100);
}

/** Get (creating on first sight) a member's state. New members join at Hunch 0. */
export function ensureMember(ctx: CoverCtx, id: string): MemberState {
  let m = ctx.state.members[id];
  if (!m) {
    m = newMemberState(id);
    ctx.state.members[id] = m;
    ctx.state.order.push(id);
  }
  return m;
}

export function difficulty(ctx: CoverCtx): Difficulty {
  return ctx.ports.settings?.gossipDifficulty?.() ?? 'hand';
}

/** Record a deed: through the pipeline if wired, else locally (and run the Cover consumer). */
export function recordDeed(ctx: CoverCtx, draft: DeedDraft, witnesses: Witness[], onDeed: (ctx: CoverCtx, d: Deed) => void): Deed {
  if (ctx.emitDeed) return ctx.emitDeed(draft, witnesses);
  const d = appendDeed(ctx.log, draft, witnesses, ctx.cfg.catalog);
  ctx.bus?.emit('deed_recorded', { deed: d });
  ctx.bus?.emit('deed', d);
  onDeed(ctx, d);
  return d;
}
