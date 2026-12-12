/**
 * Snare (0..100), the capture meter, and Drowsy (design 9.4, 9.5). 100 = Plunketted.
 *
 * Every tool is looked up by id in agency.json `tools` (DECISIONS D45), so tools added later work without code:
 *   snare            Snare on hit
 *   restrain_s       timed restraint (thrown net, Parcel Gun)
 *   trip_s           timed trip / prone (bolas)
 *   snare_per_s_held Snare per second while it holds him (catch-pole); the hold lasts until released
 *   snare_per_s      Snare per second while applied (Chaperone's embrace)
 *   drowsy_s         Drowsy (draught, chloroform), with snare_per_s_while_drowsy (default 8/s)
 *   snare_per_s_inside  area tools (phial cloud): Snare and Drowsy while inside
 *   polish           Polish per touch (tape measure)
 * The lasso holds until released or cut. Snare decays 15/s with no restraint, no agent within 4 m and no Drowsy.
 */
import { clamp } from '../core';
import { toolId, type ToolDef } from './data';
import { emit, type AgencyContext, type AgencyState } from './state';

/** Tools that hold until released (rope, pole, embrace). */
const HELD_TOOLS = new Set(['lasso', 'catch_pole', 'chaperone_grapple']);
/** Tools a knife cuts (9.5: "while netted or lassoed"). */
const CUTTABLE = new Set(['throw_net', 'parcel_gun', 'lasso']);
/** AI j.4 "no chain-stun lock": 1.0 s of restraint immunity after any restraint ends. */
export const RESTRAINT_IMMUNITY_S = 1.0;
const DEFAULT_DROWSY_SNARE_PER_S = 8;

export interface SnareInput {
  /** Any agent within 4 m (blocks decay). */
  agent_within_4m: boolean;
  /** Tool ids holding or applied to him this step (catch_pole, chaperone_grapple). `grappled` is shorthand for the embrace. */
  held_by?: string[];
  grappled?: boolean;
  /** Area tools whose cloud he is standing in (sleeping_draught_phial). */
  inside?: string[];
}

function gain(ctx: AgencyContext): number {
  return ctx.difficulty?.snare_gain ?? 1;
}

export function tool(ctx: AgencyContext, id: string): ToolDef | null {
  return ctx.data.tools[toolId(ctx.data, id)] ?? null;
}

function announce(s: AgencyState, ctx: AgencyContext, force = false): void {
  const sn = s.snare;
  const v = Math.round(sn.value);
  if (force || v !== sn.last_emitted) {
    sn.last_emitted = v;
    emit(ctx, 'agency.snare_changed', { value: v, restraint: sn.restraint?.kind ?? null, drowsy: sn.drowsy_left_s > 0, bagged: sn.bagged_left_s !== null });
  }
}

/** Add Snare (also the `snare` Effect). Reaching 100 starts the Bagged / Plunketted animation. */
export function addSnare(s: AgencyState, ctx: AgencyContext, delta: number): void {
  const sn = s.snare;
  if (sn.bagged_left_s !== null) return;
  sn.value = clamp(sn.value + delta, ctx.data.snare.min, ctx.data.snare.max);
  if (sn.value >= ctx.data.snare.max) {
    sn.bagged_left_s = ctx.data.snare.bagged_anim_s;
    emit(ctx, 'agency.plunketted', { region: ctx.ports.world.regionAt(ctx.ports.player.pos()) });
  }
  announce(s, ctx);
}

function endRestraint(s: AgencyState, ctx: AgencyContext): void {
  if (!s.snare.restraint) return;
  s.snare.restraint = null;
  s.snare.restraint_immune_until_real_s = ctx.ports.clock.realS() + RESTRAINT_IMMUNITY_S;
}

function restrain(s: AgencyState, ctx: AgencyContext, kind: string, left: number | null): boolean {
  const sn = s.snare;
  if (!sn.restraint && ctx.ports.clock.realS() < sn.restraint_immune_until_real_s) return false;
  if (!sn.restraint || left === null || (sn.restraint.left_s !== null && left > sn.restraint.left_s)) sn.restraint = { kind, left_s: left };
  return true;
}

/**
 * A tool connects. Returns what happened, including Polish to add (tape measure) for the Cover module.
 * Unknown ids do nothing (and say so).
 */
export function snareHit(s: AgencyState, ctx: AgencyContext, toolIdOrAlias: string): { known: boolean; restrained: boolean; polish_delta: number } {
  const t = tool(ctx, toolIdOrAlias);
  if (!t) return { known: false, restrained: false, polish_delta: 0 };
  const g = gain(ctx);
  const sn = s.snare;
  let restrained = false;
  // Restraint first, so a net that fills the meter still shows as a net.
  if (t.restrain_s !== undefined) restrained = restrain(s, ctx, t.id, t.restrain_s);
  else if (t.trip_s !== undefined) restrained = restrain(s, ctx, t.id, t.trip_s);
  else if (HELD_TOOLS.has(t.id)) restrained = restrain(s, ctx, t.id, null);
  if (typeof t.snare === 'number' && t.snare > 0) addSnare(s, ctx, t.snare * g);
  if (typeof t.drowsy_s === 'number' && t.drowsy_s > 0) {
    sn.drowsy_left_s = Math.max(sn.drowsy_left_s, t.drowsy_s);
    sn.drowsy_rate = Number(t.snare_per_s_while_drowsy ?? DEFAULT_DROWSY_SNARE_PER_S);
  }
  announce(s, ctx, true);
  return { known: true, restrained, polish_delta: typeof t.polish === 'number' ? t.polish : 0 };
}

/** The AI ends a hold (lasso slipped, pole shoved off, Chaperone shaken off or paid). */
export function snareRelease(s: AgencyState, ctx: AgencyContext, kind?: string): void {
  if (!s.snare.restraint || (kind && s.snare.restraint.kind !== toolId(ctx.data, kind))) return;
  endRestraint(s, ctx);
  announce(s, ctx, true);
}

/**
 * Agency damage never takes him below 1 HP; at 1 HP further agency hits become Snare (1 point per HP of damage).
 * Returns the HP damage to actually apply.
 */
export function agencyDamage(s: AgencyState, ctx: AgencyContext, damage: number, currentHp: number): number {
  const floor = ctx.data.nonlethal_rules.min_player_hp;
  const allowed = Math.max(0, Math.min(damage, currentHp - floor));
  const overflow = damage - allowed;
  if (overflow > 0 && ctx.data.nonlethal_rules.overflow_to_snare) addSnare(s, ctx, overflow * gain(ctx));
  return allowed;
}

/** One correct A/D alternation while restrained: -7, at most 4 per second count. */
export function struggleAlternation(s: AgencyState, ctx: AgencyContext): boolean {
  const sn = s.snare;
  if (!sn.restraint || sn.bagged_left_s !== null) return false;
  const now = ctx.ports.clock.realS();
  if (now - sn.last_struggle_real_s < 1 / ctx.data.snare.struggle_max_useful_hz - 1e-9) return false;
  sn.last_struggle_real_s = now;
  sn.value = Math.max(0, sn.value + ctx.data.snare.struggle_per_alternation);
  announce(s, ctx);
  return true;
}

/** Accessibility "Hold to Struggle": -16/s while held and restrained. */
export function holdStruggle(s: AgencyState, ctx: AgencyContext, dt: number): void {
  const sn = s.snare;
  if (!sn.restraint || sn.bagged_left_s !== null) return;
  sn.value = Math.max(0, sn.value + ctx.data.snare.hold_to_struggle_per_s * dt);
  announce(s, ctx);
}

/** Knife equipped: -35 per 0.8 s cut while netted or lassoed; the cut frees him. */
export function knifeCut(s: AgencyState, ctx: AgencyContext): boolean {
  const sn = s.snare;
  if (!sn.restraint || !CUTTABLE.has(sn.restraint.kind) || sn.bagged_left_s !== null) return false;
  const now = ctx.ports.clock.realS();
  if (now < sn.knife_ready_real_s - 1e-9) return false;
  sn.knife_ready_real_s = now + ctx.data.snare.knife_cut_s;
  sn.value = Math.max(0, sn.value + ctx.data.snare.knife_cut);
  endRestraint(s, ctx);
  announce(s, ctx, true);
  return true;
}

/** A gang member in view cuts him free (they see the agents: the caller turns that into an `agency` Cover deed). */
export function allyCutFree(s: AgencyState, ctx: AgencyContext): void {
  const sn = s.snare;
  if (sn.bagged_left_s !== null) return;
  endRestraint(s, ctx);
  sn.value = Math.max(0, sn.value + ctx.data.snare.knife_cut);
  announce(s, ctx, true);
}

/** Drowsy counters: coffee cuts the remaining Drowsy by 50%, as does a splash of water; vomiting ends it. */
export function drowsyCounter(s: AgencyState, ctx: AgencyContext, how: 'coffee' | 'splash_water' | 'vomit'): void {
  const sn = s.snare;
  if (sn.drowsy_left_s <= 0) return;
  const cut = Number(ctx.data.archetypes['apothecary']?.['coffee_cut'] ?? 0.5);
  sn.drowsy_left_s = how === 'vomit' ? 0 : sn.drowsy_left_s * (1 - cut);
  announce(s, ctx, true);
}

/** Step the meter. Returns true on the step the Bagged animation finishes (start the capture loop then). */
export function snareStep(s: AgencyState, ctx: AgencyContext, dt: number, input: SnareInput): boolean {
  const sn = s.snare;
  const d = ctx.data;
  if (sn.bagged_left_s !== null) {
    sn.bagged_left_s -= dt;
    if (sn.bagged_left_s <= 0) {
      sn.bagged_left_s = null;
      sn.value = 0;
      sn.restraint = null;
      sn.drowsy_left_s = 0;
      announce(s, ctx, true);
      return true;
    }
    return false;
  }
  const g = gain(ctx);
  // Decay needs the whole step free: no restraint and no Drowsy at its start.
  const wasHeld = sn.restraint !== null || sn.drowsy_left_s > 0;
  const held = [...(input.held_by ?? []), ...(input.grappled ? ['chaperone_grapple'] : [])].map((h) => toolId(d, h));
  for (const h of held) {
    const t = d.tools[h];
    if (!t) continue;
    if (!sn.restraint && HELD_TOOLS.has(h)) restrain(s, ctx, h, null);
    const rate = Number(t.snare_per_s ?? t.snare_per_s_held ?? 0);
    if (rate > 0) addSnare(s, ctx, rate * g * dt);
  }
  if (sn.restraint && sn.restraint.left_s === null && HELD_TOOLS.has(sn.restraint.kind) && sn.restraint.kind !== 'lasso' && !held.includes(sn.restraint.kind)) {
    endRestraint(s, ctx); // the pole or the embrace let go
  }
  for (const area of input.inside ?? []) {
    const t = d.tools[toolId(d, area)];
    if (!t) continue;
    if (typeof t.snare_per_s_inside === 'number') addSnare(s, ctx, t.snare_per_s_inside * g * dt);
    sn.drowsy_left_s = Math.max(sn.drowsy_left_s, dt); // standing in the cloud keeps him Drowsy
  }
  if (sn.drowsy_left_s > 0) {
    const step = Math.min(dt, sn.drowsy_left_s);
    sn.drowsy_left_s = Math.max(0, sn.drowsy_left_s - dt);
    const rate = sn.drowsy_rate;
    if (!(input.inside ?? []).length) addSnare(s, ctx, rate * g * step);
  }
  if (sn.restraint && sn.restraint.left_s !== null) {
    sn.restraint.left_s -= dt;
    if (sn.restraint.left_s <= 0) endRestraint(s, ctx);
  }
  const decays = !wasHeld && !(input.inside ?? []).length && !sn.restraint && !input.agent_within_4m && sn.drowsy_left_s <= 0 && held.length === 0;
  if (decays && sn.value > 0) sn.value = Math.max(0, sn.value - d.snare.decay_per_s * dt);
  announce(s, ctx);
  return false;
}
