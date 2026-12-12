/**
 * Legends (doc 6.8): long-term cover stories, up to 2 active, built through side missions.
 * Lifecycle: establish (mission done) -> prove (proof event: -10 Hunch to everyone present, once) ->
 * contradiction events (a Major slip where only the Legend's own Fib is offered; surviving gives the proof bonus again).
 */
import { chapter, type CoverCtx } from './context';
import { addGossip } from './gains';
import { addHunch, refreshCover } from './hunch';
import { triggerSlip } from './slips';
import type { GangView } from './ports';
import type { ActionResult, ReflexCard } from './types';

/** How many Legends the story makes available by this chapter (data `availability_by_chapter`; 0 before chapter 2). */
export function legendsAvailable(ctx: CoverCtx): number {
  const ch = chapter(ctx);
  let n = 0;
  for (const [k, v] of Object.entries(ctx.cfg.data.legends.availability_by_chapter)) if (ch >= Number(k)) n = Math.max(n, v);
  return n;
}

/** Legend ids in data order that are unlocked this chapter. */
export function unlockedLegends(ctx: CoverCtx): string[] {
  return ctx.cfg.data.legends.list.slice(0, legendsAvailable(ctx)).map((l) => l.id);
}

/**
 * Establish a Legend (its side mission is complete). If 2 are already active, `replace` names the one to drop:
 * switching costs Camp Gossip +10 (a contradiction). Returns ok=false if not unlocked or no slot.
 */
export function establishLegend(ctx: CoverCtx, id: string, replace?: string): ActionResult {
  const s = ctx.state;
  const L = ctx.cfg.data.legends;
  if (!ctx.cfg.legendById[id]) return { ok: false, reason: 'unknown_legend', effects: [] };
  if (!unlockedLegends(ctx).includes(id)) return { ok: false, reason: 'not_unlocked', effects: [] };
  if (s.activeLegends.includes(id)) return { ok: true, effects: [] };
  if (s.activeLegends.length >= L.max_active) {
    if (!replace || !s.activeLegends.includes(replace)) return { ok: false, reason: 'no_slot', effects: [] };
    s.activeLegends = s.activeLegends.filter((x) => x !== replace);
    addGossip(ctx, L.switch_gossip_cost);
    ctx.bus?.emit('legend_advanced', { legend: replace, stage: 'dropped' });
  }
  s.activeLegends.push(id);
  s.legends[id] ??= { id, stage: 'established', proofUsed: false, contradictionsSurvived: 0 };
  ctx.bus?.emit('legend_advanced', { legend: id, stage: 'established' });
  refreshCover(ctx);
  return { ok: true, effects: [] };
}

/** Proof event happened in front of `present` members: -10 Hunch each, once per Legend (doc 6.4, 6.8). */
export function proveLegend(ctx: CoverCtx, id: string, present: string[]): ActionResult {
  const s = ctx.state;
  const st = s.legends[id];
  if (!st || !s.activeLegends.includes(id)) return { ok: false, reason: 'not_active', effects: [] };
  if (st.proofUsed) return { ok: false, reason: 'proof_used', effects: [] };
  st.proofUsed = true;
  st.stage = 'proved';
  for (const m of present) addHunch(ctx, m, ctx.cfg.data.lower_sources.legend_proof, { noRefresh: true });
  refreshCover(ctx);
  ctx.bus?.emit('legend_advanced', { legend: id, stage: 'proved' });
  ctx.bus?.emit('legend_proved', { legend: id });
  return { ok: true, effects: [] };
}

/**
 * A contradiction event (a real butler quizzes him, the cousin shows up...): opens a Major Reflex card whose Fib
 * offers only this Legend's excuse. Uses the Legend's category with the highest mitigation as the slip category.
 */
export function contradictLegend(ctx: CoverCtx, id: string, witnesses: GangView[]): ReflexCard | null {
  const s = ctx.state;
  const L = ctx.cfg.legendById[id];
  if (!L || !s.activeLegends.includes(id)) return null;
  const [category] = Object.entries(L.mitigation).sort((a, b) => b[1] - a[1])[0] ?? ['speech'];
  ctx.bus?.emit('legend_advanced', { legend: id, stage: 'contradicted' });
  return triggerSlip(ctx, `legend_${id}`, { witnesses, contradiction: id, category, deedType: `cover_${category}` });
}
