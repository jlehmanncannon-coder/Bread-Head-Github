/**
 * The per-NPC brain (b.1): utility over the intent table with personality factors, wound biases, momentum and the
 * tie band; picks one intent per think. The behaviours (behaviours.ts) carry the chosen intent out.
 */
import { magFrac, playerAimingAt, u } from './act';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import type { ArchetypeDef } from './data';
import { clamp01, hdist } from './detMath';
import { mayFire, npcRelation } from './factions';
import { findSlot, lkpUncertainty } from './memory';
import { playerPinnedFor } from './squad';
import { coverExistsWithin } from './tactical';
import { chooseOption, combine, evalCurve, momentum, type ScoredOption } from './utility';
import { INTENT_ORDER, type IntentId, type MemorySlot, type NpcState } from './types';

/** archetypes.json behaviour_catalog id -> intents it enables. */
export const BEHAVIOUR_TO_INTENTS: Record<string, IntentId[]> = {
  engage: ['take_cover', 'peek_fire'],
  take_cover: ['take_cover'],
  peek_fire: ['peek_fire'],
  suppress: ['suppress'],
  reload_in_cover: ['reload_in_cover'],
  advance: ['advance'],
  flank: ['flank'],
  retreat: ['retreat'],
  regroup: ['regroup'],
  plunkett_regroup: ['regroup'],
  rush_melee: ['rush_melee'],
  throw_explosive: ['throw_explosive'],
  search: ['search'],
  track_hoofprints: ['search'],
  track_scent: ['search'],
  investigate: ['investigate'],
  flee: ['flee'],
  surrender: ['surrender'],
  drag_wounded: ['drag_wounded'],
  mounted_chase: ['mounted_ride_by'],
  mounted_ride_by: ['mounted_ride_by'],
  mounted_charge: ['mounted_charge'],
  dismount_fight: ['take_cover'],
  sniper_overwatch: ['sniper_overwatch'],
  relocate: ['sniper_overwatch'],
  defend_train: ['hold_post'],
  defend_building: ['hold_post'],
  man_emplacement: ['hold_post'],
  ambush: ['ambush'],
  flip_table: ['take_cover'],
  retrieve_hat: ['retrieve_hat'],
  pick_up_weapon: ['pick_up_weapon'],
  last_stand: ['last_stand'],
  companion_follow: ['companion_follow'],
  cower: ['civilian'],
  gawk: ['civilian'],
  fetch_law: ['civilian'],
  loot: ['civilian'],
  intervene: ['civilian'],
};
for (const id of [
  'capture_approach',
  'capture_net',
  'capture_corral',
  'capture_pincer',
  'capture_catch_pole',
  'capture_lasso',
  'capture_bolas',
  'capture_grapple',
  'capture_fitting',
  'capture_photograph',
  'carry_trunk_shield',
  'plunkett_lethal_response',
  'deliver_invitation',
  'follow_politely',
  'grab_reins',
  'release_dogs',
  'dose_drink',
  'throw_draught_phial',
])
  BEHAVIOUR_TO_INTENTS[id] = ['capture'];

export function enabledIntents(a: ArchetypeDef): Set<IntentId> {
  const s = new Set<IntentId>(['idle', 'crawl']);
  for (const b of a.behaviours) for (const i of BEHAVIOUR_TO_INTENTS[b] ?? []) s.add(i);
  return s;
}

const ENABLED_CACHE: Record<string, Set<IntentId>> = {};
function enabledFor(a: ArchetypeDef): Set<IntentId> {
  return (ENABLED_CACHE[a.id] ??= enabledIntents(a));
}

/** Intent weights W and commitment windows (s) from b.1.2. `Infinity`-like commitments use 1e9. */
export const INTENT_TABLE: Record<IntentId, { w: number; commit: number }> = {
  idle: { w: 0.1, commit: 0 },
  take_cover: { w: 1.0, commit: 1.0 },
  peek_fire: { w: 1.0, commit: 2.0 },
  suppress: { w: 0.8, commit: 2.0 },
  reload_in_cover: { w: 1.1, commit: 1e9 },
  advance: { w: 0.9, commit: 1e9 },
  flank: { w: 1.2, commit: 1e9 },
  rush_melee: { w: 1.0, commit: 4.0 },
  throw_explosive: { w: 1.3, commit: 1e9 },
  retreat: { w: 1.0, commit: 1e9 },
  regroup: { w: 1.0, commit: 1e9 },
  flee: { w: 1.4, commit: 1e9 },
  surrender: { w: 1.5, commit: 1e9 },
  drag_wounded: { w: 1.1, commit: 1e9 },
  search: { w: 0.7, commit: 1e9 },
  investigate: { w: 0.6, commit: 1e9 },
  retrieve_hat: { w: 0.8, commit: 1e9 },
  pick_up_weapon: { w: 1.0, commit: 2.0 },
  sniper_overwatch: { w: 1.0, commit: 1e9 },
  mounted_ride_by: { w: 1.0, commit: 1e9 },
  mounted_charge: { w: 1.0, commit: 1e9 },
  hold_post: { w: 1.0, commit: 2.0 },
  ambush: { w: 1.0, commit: 1e9 },
  last_stand: { w: 1.6, commit: 1e9 },
  crawl: { w: 2.0, commit: 1e9 },
  capture: { w: 1.2, commit: 1.0 },
  companion_follow: { w: 0.9, commit: 0.5 },
  civilian: { w: 1.0, commit: 0.5 },
  duel: { w: 5.0, commit: 1e9 },
};

/** Personality factor A (b.1.1). */
export function personality(a: ArchetypeDef, intent: IntentId, aggressionMult: number, ordered: boolean): number {
  const c = a.combat;
  if (ordered) return 0.5 + c.discipline;
  switch (intent) {
    case 'advance':
    case 'rush_melee':
    case 'flank':
    case 'mounted_charge':
      return 0.5 + c.aggression * aggressionMult;
    case 'take_cover':
    case 'retreat':
    case 'reload_in_cover':
      return 1.5 - 0.5 * c.aggression;
    case 'flee':
    case 'surrender':
      return 1.5 - c.courage;
    case 'retrieve_hat':
      return c.hat_chase_chance * 2;
    default:
      return 1;
  }
}

/** What a think knows (all from memory, perception and the squad blackboard; nothing psychic, F8). */
export interface Sense {
  target: MemorySlot | null;
  threatKnown: boolean;
  engaged: boolean;
  visible: boolean;
  d: number;
  inCover: boolean;
  coverNear: boolean;
  aimedAt: boolean;
  hasAmmo: boolean;
  mag: number;
  hpFrac: number;
  morale: number;
  targetInCover: boolean;
  playerWeak: boolean;
  pinned: number;
  allyDowned: NpcState | null;
  lostFor: number;
  awareness: number;
  cornered: boolean;
}

function chooseTarget(ctx: AiContext, n: NpcState): MemorySlot | null {
  let best: MemorySlot | null = null;
  let bs = -1;
  for (const s of n.memory) {
    if (s.threat <= 0 || s.awareness < 30) continue;
    const fig = ctx.figById[s.entityId];
    if (!fig || !fig.alive || fig.surrendered) continue;
    if (fig.isChild) continue;
    const st = npcRelation(ctx, n, fig);
    if (!mayFire(st) && st !== 'wary') continue;
    const recency = 1 / (1 + Math.max(0, ctx.t - Math.max(s.lastSeenTime, s.lkpTime)));
    let sc = s.threat * (0.3 + s.awareness / 100) * recency * (s.isPlayer ? 1.2 : 1) * (s.entityId === n.target ? 1.3 : 1);
    sc /= 1 + hdist(n.pos, s.lkp) / 60;
    if (sc > bs) {
      bs = sc;
      best = s;
    }
  }
  return best;
}

export function sense(ctx: AiContext, n: NpcState): Sense {
  const a = arch(ctx, n);
  const tgt = chooseTarget(ctx, n);
  const prevTarget = n.target;
  n.target = tgt ? tgt.entityId : null;
  if (tgt && tgt.entityId !== prevTarget) {
    // (Re)acquire: tracking restarts, first-shot penalty applies (h.2).
    n.firstShotPending = true;
    n.tTrack = 0;
  }
  const visible = !!tgt && ctx.t - tgt.lastSeenTime < 0.35 && tgt.visFrac >= ctx.data.perception.sight.visible_threshold;
  const pl = ctx.player;
  const isPl = !!tgt && !!pl && tgt.entityId === pl.id;
  let allyDowned: NpcState | null = null;
  for (const m of ctx.st.npcs) {
    if (m === n || m.squad !== n.squad || !aliveNpc(m) || !m.flags.downed || m.flags.stabilised) continue;
    if (hdist(m.pos, n.pos) <= 10) {
      allyDowned = m;
      break;
    }
  }
  const w = ctx.ports.weapons.state(n.id);
  const mag = w.weaponId ? magFrac(ctx, n) : 0;
  const cornered = !!tgt && hdist(n.pos, tgt.lkp) < 6 && !coverExistsWithin(ctx, n, 8, tgt.lkp);
  return {
    target: tgt,
    threatKnown: !!tgt && tgt.awareness >= 70,
    engaged: !!tgt && tgt.awareness >= 100,
    visible,
    d: tgt ? hdist(n.pos, tgt.lkp) : 1e9,
    inCover: n.flags.inCover,
    coverNear: tgt ? coverExistsWithin(ctx, n, 12, tgt.lkp) : false,
    aimedAt: playerAimingAt(ctx, n, 8, 0.5),
    hasAmmo: !!w.weaponId && !w.disarmed && (w.magazine > 0 || (w.capacity > 0 && !w.reloading)),
    mag,
    hpFrac: n.hp / Math.max(1, n.hpMax),
    morale: n.morale / Math.max(1, a.combat.morale_start),
    targetInCover: !!tgt && tgt.inCover,
    playerWeak: isPl && !!pl && (pl.reloading || pl.weaponEmpty || pl.coverState === 'in_cover'),
    pinned: playerPinnedFor(ctx),
    allyDowned,
    lostFor: tgt ? ctx.t - Math.max(tgt.lastSeenTime, 0) : 1e9,
    awareness: tgt ? tgt.awareness : n.alarm,
    cornered,
  };
}

const step = (at: number, lo = 0, hi = 1) => ({ kind: 'step' as const, at, lo, hi });

/** Considerations per intent (b.1.2). Returns [] when the intent is impossible. */
export function considerations(ctx: AiContext, n: NpcState, s: Sense, intent: IntentId): number[] | null {
  const a = arch(ctx, n);
  const mem = ctx.data.perception.memory;
  const morale = n.morale;
  const ordered = (i: string) => (n.order === i ? 1 : 0);
  const rout = n.order === 'rout';
  switch (intent) {
    case 'idle':
      return [1];
    case 'take_cover': {
      if (!s.threatKnown) return null;
      if (s.inCover && n.coverPoint >= 0 && !needsNewCover(ctx, n, s)) return null;
      const coverScore = s.coverNear ? 0.8 : 0.15;
      return [evalCurve(step(0.5), s.threatKnown ? 1 : 0), s.inCover ? 0.2 : 1, coverScore, evalCurve({ kind: 'logistic', centre: 0.5 }, 0.5 + 0.5 * (s.aimedAt ? 1 : 0) + (ctx.t < n.flinchUntil ? 0.3 : 0))];
    }
    case 'peek_fire': {
      if (!s.target || !s.hasAmmo || !s.engaged) return null;
      const losFromPeek = ctx.t - s.target.lastSeenTime < 3 || s.target.source !== 'sight' ? 1 : 0.4;
      const tok = n.tokens.fire ? 1 : 0.6;
      const wounded = n.flags.armWing ? 0.6 : 1;
      return [s.inCover ? 1 : 0.35, losFromPeek, s.mag > 0 ? 1 : 0, tok * wounded];
    }
    case 'suppress': {
      if (!s.target || !s.hasAmmo || !s.threatKnown) return null;
      return [s.targetInCover || !s.visible ? 1 : 0.35, clamp01(s.mag + 0.2), ordered('suppress') ? 1 : 0.5, n.flags.armWing ? 1 : 0.85];
    }
    case 'reload_in_cover': {
      const w = ctx.ports.weapons.state(n.id);
      if (!w.weaponId || w.disarmed || w.capacity <= 0 || w.magazine >= w.capacity) return null;
      return [evalCurve({ kind: 'inverse_quadratic' }, s.mag), s.inCover ? 1 : s.coverNear ? 0.2 : 0.6];
    }
    case 'advance': {
      if (!s.target || !s.engaged || n.flags.limp) return null;
      const over = clamp01((s.d - a.ranges_m.preferred) / Math.max(5, a.ranges_m.preferred));
      return [evalCurve({ kind: 'logistic', centre: 0.3 }, over + 0.4 * ordered('advance')), n.tokens.advance ? 1 : ordered('advance') ? 0.6 : 0.15, s.playerWeak ? 1 : 0.4];
    }
    case 'flank':
      if (n.order !== 'flank' || n.flags.limp) return null;
      return [1, 1, clamp01(s.hpFrac + 0.3)];
    case 'rush_melee': {
      if (!s.target || !s.engaged || s.d > ctx.cfg.rushMaxStart_m) return null;
      if (!a.behaviours.includes('rush_melee')) return null;
      return [evalCurve({ kind: 'inverse_linear' }, s.d / ctx.cfg.rushMaxStart_m), n.tokens.melee ? 1 : ordered('rush_melee') ? 0.5 : 0.1, s.playerWeak || s.d < 4 ? 1 : 0.3];
    }
    case 'throw_explosive': {
      if (!n.tokens.throw || n.thrownLeft <= 0 || !s.target) return null;
      return [1, evalCurve({ kind: 'logistic', centre: 0.5 }, clamp01(s.pinned / Math.max(1, ctx.preset.pin_time_before_dynamite_s) / 2)) + 0.3, 1, 1];
    }
    case 'retreat': {
      if (!s.threatKnown) return null;
      if (n.order === 'retreat') return [1, 1, 1];
      return [evalCurve({ kind: 'inverse_linear' }, clamp01(morale / 40)), 0.3, evalCurve({ kind: 'inverse_linear' }, s.hpFrac)];
    }
    case 'regroup':
      if (n.order !== 'regroup') return null;
      return [1, 1];
    case 'flee': {
      if (!a.combat.can_flee) return null;
      if (rout) return [1, 1, morale < 40 || !a.combat.can_surrender ? 1 : 0.5];
      return [morale < 15 ? 1 : 0, 1, s.cornered ? 0.2 : 1];
    }
    case 'surrender': {
      if (!a.combat.can_surrender) return null;
      const close = !!ctx.player && hdist(n.pos, ctx.player.pos) < 6 && playerAimingAt(ctx, n, 10, 0.5);
      if (rout) return [1, n.flags.disarmed || s.cornered || close || !a.combat.can_flee ? 1 : 0.4];
      return [morale < 15 || (n.flags.disarmed && morale < 40) ? 1 : 0, n.flags.disarmed || s.cornered || close ? 1 : 0.15];
    }
    case 'drag_wounded': {
      if (!s.allyDowned || n.tokens.fire || a.combat.courage < 0.5) return null;
      return [1, 0.7, 1];
    }
    case 'search': {
      if (n.order === 'search') return [1, 1];
      if (!s.target || s.engaged) return null;
      return [s.lostFor > mem.forget_to_search_s ? 1 : 0, 0.6];
    }
    case 'investigate': {
      if (s.engaged || s.threatKnown) return null;
      const aw = s.target ? s.target.awareness : n.alarm;
      if (aw < 30) return null;
      return [clamp01((aw - 30) / 40) * 0.8 + 0.2];
    }
    case 'retrieve_hat': {
      if (!n.flags.hatLost || !n.hatPos) return null;
      if (!(morale < 30 || !s.engaged)) return null;
      const d = hdist(n.pos, n.hatPos);
      if (d > 8) return null;
      return [1, 1, evalCurve({ kind: 'inverse_linear' }, d / 8)];
    }
    case 'pick_up_weapon': {
      if (!n.flags.disarmed || !n.weaponPos) return null;
      const d = hdist(n.pos, n.weaponPos);
      if (d > 6 || morale < 40) return null;
      return [1, evalCurve({ kind: 'inverse_linear' }, d / 6), playerAimingAt(ctx, n, 10, 0.3) ? 0 : 1];
    }
    case 'sniper_overwatch': {
      if (n.role !== 'marksman' || !s.threatKnown || !s.hasAmmo) return null;
      return [1, 0.9];
    }
    case 'mounted_ride_by':
    case 'mounted_charge': {
      if (!n.flags.mounted || !s.engaged) return null;
      if (intent === 'mounted_charge') return [s.d < 50 ? 1 : 0.3, a.combat.aggression];
      return [s.d > 6 ? 1 : 0.3, 1];
    }
    case 'hold_post': {
      if (!n.post && n.role !== 'anchor') return null;
      if (!s.threatKnown && n.alarm < 70) return null;
      return [1, s.hasAmmo ? 1 : 0.5];
    }
    case 'ambush':
      if (!n.post || n.mode === 'ambush_done') return null;
      return [1];
    case 'last_stand': {
      if (n.mode === 'last_stand_done' || s.hpFrac > ctx.cfg.lastStandHpFrac || !s.engaged) return null;
      return [1];
    }
    case 'crawl':
      return n.flags.downed ? [1] : null;
    case 'capture':
      return a.class === 'agent' && !rout ? [1] : null;
    case 'companion_follow':
      return a.class === 'companion' ? [s.engaged ? 0.25 : 1] : null;
    case 'civilian':
      return a.class === 'civilian' && n.mode !== 'hostile' ? [1] : null;
    case 'duel':
      return n.mode === 'duel' ? [1] : null;
  }
}

/** e.5 leave-cover triggers for a settled NPC. */
export function needsNewCover(ctx: AiContext, n: NpcState, s: Sense): boolean {
  const lr = ctx.data.cover.leave_rules;
  if (n.coverPoint < 0) return true;
  const cp = ctx.ports.cover.get(n.coverPoint);
  if (!cp) return true;
  if (n.coverPenetrations >= lr.penetrations_before_relocate) return true;
  for (const dz of ctx.st.dangers) if (dz.until > ctx.t && (dz.kind === 'dynamite' || dz.kind === 'firebomb') && hdist(dz.pos, cp.pos) < lr.dynamite_within_m) return true;
  if (s.target) {
    const pr = ctx.data.cover;
    const eye = { x: s.target.lkp.x, y: s.target.lkp.y + 1.5, z: s.target.lkp.z };
    // Flanked: protection of the current point < 0.3.
    const dx = eye.x - cp.pos.x;
    const dz2 = eye.z - cp.pos.z;
    const l = Math.sqrt(dx * dx + dz2 * dz2) || 1;
    const cosA = (cp.normal.x * dx + cp.normal.z * dz2) / l;
    if (cosA < Math.cos(((pr.protection.half_angle_deg[cp.heightClass] ?? 55) * Math.PI) / 180) - 0.05) return true;
    const a = arch(ctx, n);
    if (s.d > a.ranges_m.max * 1.2 && ctx.t - n.coverSince > lr.out_of_range_s) return true;
    if (a.combat.aggression >= 0.5 && ctx.t - n.coverSince > lr.stale_cover_s) return true;
    if (s.d < lr.player_within_m) return true;
  }
  return false;
}

/** One think: score every enabled intent, pick one, start it. */
export function think(ctx: AiContext, n: NpcState): void {
  const a = arch(ctx, n);
  ctx.st.stats.thinks++;
  if (!aliveNpc(n)) return;
  // Permanent states.
  if (n.flags.surrendered && n.intent === 'surrender') return;
  if (n.intent === 'flee' && n.mode !== 'rallied') {
    if (n.mode === 'can_rally') {
      n.mode = 'rallied';
    } else return;
  }
  const s = sense(ctx, n);
  const enabled = enabledFor(a);
  const scores: ScoredOption<IntentId>[] = [];
  const log: Partial<Record<IntentId, number>> = {};
  const inCommit = ctx.t < n.commitUntil;
  for (const intent of INTENT_ORDER) {
    if (!enabled.has(intent) && intent !== 'idle' && intent !== 'crawl' && intent !== 'duel') continue;
    if (n.flags.downed && intent !== 'crawl' && intent !== 'surrender') continue;
    if (n.flags.restrained) continue;
    const cons = considerations(ctx, n, s, intent);
    if (!cons) continue;
    const isOrdered = n.order !== '' && n.order === intent;
    let A = enabled.has(intent) || intent === 'idle' || intent === 'crawl' ? personality(a, intent, ctx.preset.aggression_mult, isOrdered) : 1;
    // Wound biases (i.2).
    if (s.hpFrac < 0.5) {
      if (intent === 'take_cover' || intent === 'retreat') A *= 1.3;
      if (intent === 'advance' || intent === 'rush_melee') A *= 0.5;
    }
    // Stagger in the open biases take_cover (+0.3).
    let bonus = intent === 'take_cover' && !s.inCover && ctx.t < n.noFireUntil ? 0.3 : 0;
    // F1: no reloading in the open if cover is within 6 m: take cover first.
    if (intent === 'reload_in_cover' && !s.inCover && s.coverNear && s.threatKnown) A *= 0.3;
    if (intent === 'take_cover' && !s.inCover && s.threatKnown && s.mag < 0.25) bonus += 0.2;
    const sc = INTENT_TABLE[intent].w * A * combine(cons) * momentum(n.intent === intent, inCommit, ctx.cfg.utilityMomentum) + bonus;
    scores.push({ id: intent, score: sc });
    log[intent] = sc;
  }
  n.scores = log;
  const choice = chooseOption(scores, ctx.cfg.utilityTieBand, u(ctx, n)) ?? 'idle';
  if (choice !== n.intent) {
    // No-cancel states finish first (telegraph, lit fuse, flank bark): the behaviour clears `lock` when done.
    if (n.beh.n['lock'] === 1) return;
    startIntent(ctx, n, choice);
  }
}

export function startIntent(ctx: AiContext, n: NpcState, intent: IntentId): void {
  const prev = n.intent;
  n.lastIntent = prev;
  n.intent = intent;
  n.intentSince = ctx.t;
  n.commitUntil = ctx.t + INTENT_TABLE[intent].commit;
  n.beh = { state: 'start', t: 0, n: {}, s: {}, v: {} };
  n.flags.telegraphing = false;
  emit(ctx, 'ai.intent', { npc: n.id, from: prev, to: intent, t: ctx.t, scores: n.scores });
}

/** Think interval for this NPC by situation (b.3), with the quality governor's slowdowns. */
export function thinkInterval(ctx: AiContext, n: NpcState): number {
  const ts = ctx.cfg.think_s;
  const q = ctx.st.quality;
  if (n.lod === 1) return q >= 1 ? ts.simplified * 2 : ts.simplified;
  if (n.lod >= 2) return ts.statistical;
  const token = n.tokens.fire || n.tokens.capture || n.tokens.flank || n.tokens.throw || n.tokens.melee || n.tokens.advance;
  let iv: number;
  if (n.awarenessState === 'engaged') iv = n.flags.visibleToPlayer || token ? ts.engagedVisible : ts.engaged;
  else if (n.awarenessState === 'alerted' || n.intent === 'search') iv = ts.alerted;
  else iv = ts.calm;
  if (q >= 3 && !token) iv *= 2;
  return iv;
}

/** Track continuous visibility of the target (h.2): t_track resets after 0.5 s lost, keeps 50% on reacquire within 3 s. */
export function updateTracking(ctx: AiContext, n: NpcState): void {
  if (!n.target) {
    n.tTrack = 0;
    return;
  }
  const s = findSlot(n, n.target);
  if (!s) return;
  const am = ctx.data.accuracy.ai_multipliers.m_track;
  const visible = ctx.t - s.lastSeenTime < 0.3 && s.visFrac >= ctx.data.perception.sight.visible_threshold;
  if (visible) {
    if (s.lostAt >= 0 && n.tTrack === 0) {
      const lost = ctx.t - s.lostAt;
      if (lost <= am.keep_frac_on_reacquire_within_s.s) n.tTrack = s.trackBeforeLoss * am.keep_frac_on_reacquire_within_s.frac;
      // Reacquired after leaving full cover: first-shot penalty (h.1 m_first).
      n.firstShotPending = true;
      s.lostAt = -1;
    }
    n.tTrack += ctx.dt;
  } else if (ctx.t - s.lastSeenTime > am.reset_on_lost_los_s) {
    // Pre-aim (h.2): a target peeking within 0.8 m of a remembered peek spot does not reset tracking.
    const pl = ctx.player;
    const preaim = !!pl && s.isPlayer && ctx.st.player.peekSpots.length > 0 && ctx.t - ctx.st.player.peekSpots[ctx.st.player.peekSpots.length - 1]!.t < ctx.data.perception.memory.peek_spot_memory_s;
    if (!preaim && n.tTrack > 0) n.tTrack = 0;
  }
  void lkpUncertainty;
}

/** For tests and debug overlays. */
export function activeCombatant(n: NpcState): boolean {
  return activeNpc(n);
}
