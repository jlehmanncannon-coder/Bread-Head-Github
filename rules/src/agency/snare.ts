/**
 * Snare (0..100), the capture meter, and Drowsy (design 9.4, 9.5).
 * Tools add Snare; it decays 15/s with no restraint, no agent within 4 m and no Drowsy; struggling and knives cut it;
 * at 100 he is Bagged: a 1.5 s comic struggle, then the capture loop.
 */
import { clamp } from '../core';
import { emit, type AgencyContext, type AgencyState, type RestraintKind, type SnareState } from './state';

export type SnareTool = 'net' | 'lasso' | 'bolas' | 'dogs' | 'valet_touch' | 'grapple_start' | 'sleeping_draught';

export interface SnareInput {
  /** Any agent within 4 m (blocks decay). */
  agent_within_4m: boolean;
  /** A Chaperone is grappling him this step (+20/s). */
  grappled?: boolean;
}

function gain(ctx: AgencyContext): number {
  return ctx.difficulty?.snare_gain ?? 1;
}

function arch(ctx: AgencyContext, id: string, key: string, dflt: number): number {
  const v = ctx.data.archetypes[id]?.[key];
  return typeof v === 'number' ? v : dflt;
}

function announce(s: AgencyState, ctx: AgencyContext, force = false): void {
  const sn = s.snare;
  const v = Math.round(sn.value);
  if (force || v !== sn.last_emitted) {
    sn.last_emitted = v;
    emit(ctx, 'agency.snare_changed', { value: v, restraint: sn.restraint?.kind ?? null, drowsy: sn.drowsy_left_s > 0, bagged: sn.bagged_left_s !== null });
  }
}

function add(s: AgencyState, ctx: AgencyContext, delta: number): void {
  const sn = s.snare;
  if (sn.bagged_left_s !== null) return;
  sn.value = clamp(sn.value + delta, ctx.data.snare.min, ctx.data.snare.max);
  if (sn.value >= ctx.data.snare.max) {
    sn.bagged_left_s = ctx.data.snare.bagged_anim_s;
    emit(ctx, 'agency.plunketted', { region: ctx.ports.world.regionAt(ctx.ports.player.pos()) });
  }
}

function restrain(sn: SnareState, kind: RestraintKind, left: number | null): void {
  if (!sn.restraint || sn.restraint.left_s === null || (left !== null && left > sn.restraint.left_s) || left === null) sn.restraint = { kind, left_s: left };
}

/** A tool connects. Amounts from agency.json archetypes, scaled by the difficulty's Snare gain. */
export function snareHit(s: AgencyState, ctx: AgencyContext, tool: SnareTool): { polish_delta: number } {
  const g = gain(ctx);
  const sn = s.snare;
  let polish = 0;
  switch (tool) {
    case 'net':
      add(s, ctx, arch(ctx, 'netman', 'snare', 60) * g);
      restrain(sn, 'net', arch(ctx, 'netman', 'restrain_s', 2.5));
      break;
    case 'lasso':
      add(s, ctx, arch(ctx, 'roper', 'snare', 40) * g);
      restrain(sn, 'lasso', null);
      break;
    case 'bolas':
      add(s, ctx, arch(ctx, 'bolas_man', 'snare', 35) * g);
      restrain(sn, 'bolas', arch(ctx, 'bolas_man', 'prone_s', 1.5));
      break;
    case 'dogs':
      add(s, ctx, arch(ctx, 'bloodhound_handler', 'dog_snare', 25) * g);
      break;
    case 'valet_touch':
      add(s, ctx, arch(ctx, 'valet', 'snare_per_touch', 15) * g);
      polish = arch(ctx, 'valet', 'polish_per_touch', 5);
      break;
    case 'grapple_start':
      restrain(sn, 'grapple', null);
      break;
    case 'sleeping_draught':
      sn.drowsy_left_s = arch(ctx, 'apothecary', 'drowsy_s', 10);
      break;
  }
  announce(s, ctx, true);
  return { polish_delta: polish };
}

/** The AI ends a hold (lasso slipped, Chaperone shaken off or paid). */
export function snareRelease(s: AgencyState, ctx: AgencyContext, kind?: RestraintKind): void {
  if (!s.snare.restraint || (kind && s.snare.restraint.kind !== kind)) return;
  s.snare.restraint = null;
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
  if (overflow > 0 && ctx.data.nonlethal_rules.overflow_to_snare) {
    add(s, ctx, overflow * gain(ctx));
    announce(s, ctx);
  }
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

/** Knife equipped: -35 per 0.8 s cut while netted or lassoed; frees him from the net or rope. */
export function knifeCut(s: AgencyState, ctx: AgencyContext): boolean {
  const sn = s.snare;
  if (!sn.restraint || (sn.restraint.kind !== 'net' && sn.restraint.kind !== 'lasso') || sn.bagged_left_s !== null) return false;
  const now = ctx.ports.clock.realS();
  if (now < sn.knife_ready_real_s - 1e-9) return false;
  sn.knife_ready_real_s = now + ctx.data.snare.knife_cut_s;
  sn.value = Math.max(0, sn.value + ctx.data.snare.knife_cut);
  if (sn.value <= 0 || sn.restraint.kind === 'net' || sn.restraint.kind === 'lasso') sn.restraint = null;
  announce(s, ctx, true);
  return true;
}

/** A gang member in view cuts him free (they see the agents: the caller gets an `agency` Cover deed). */
export function allyCutFree(s: AgencyState, ctx: AgencyContext): void {
  const sn = s.snare;
  if (sn.bagged_left_s !== null) return;
  sn.restraint = null;
  sn.value = Math.max(0, sn.value + ctx.data.snare.knife_cut);
  announce(s, ctx, true);
}

/** Drowsy counters: coffee cuts the remaining Drowsy by 50%, as does a splash of water; vomiting ends it. */
export function drowsyCounter(s: AgencyState, ctx: AgencyContext, how: 'coffee' | 'splash_water' | 'vomit'): void {
  const sn = s.snare;
  if (sn.drowsy_left_s <= 0) return;
  const cut = arch(ctx, 'apothecary', 'coffee_cut', 0.5);
  sn.drowsy_left_s = how === 'vomit' ? 0 : sn.drowsy_left_s * (1 - cut);
  announce(s, ctx, true);
}

/**
 * Step the meter. Returns true on the step the Bagged animation finishes (start the capture loop then).
 */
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
  if (input.grappled) {
    restrain(sn, 'grapple', null);
    add(s, ctx, arch(ctx, 'chaperone', 'snare_per_s', 20) * gain(ctx) * dt);
  } else if (sn.restraint?.kind === 'grapple') {
    sn.restraint = null;
  }
  if (sn.drowsy_left_s > 0) {
    const step = Math.min(dt, sn.drowsy_left_s);
    sn.drowsy_left_s = Math.max(0, sn.drowsy_left_s - dt);
    add(s, ctx, arch(ctx, 'apothecary', 'drowsy_snare_per_s', 8) * gain(ctx) * step);
  }
  if (sn.restraint && sn.restraint.left_s !== null) {
    sn.restraint.left_s -= dt;
    if (sn.restraint.left_s <= 0) sn.restraint = null;
  }
  const decays = !sn.restraint && !input.agent_within_4m && sn.drowsy_left_s <= 0 && !input.grappled;
  if (decays && sn.value > 0) sn.value = Math.max(0, sn.value - d.snare.decay_per_s * dt);
  announce(s, ctx);
  return false;
}
