/**
 * Attack tokens (g.2): allocation, rotation, stealing, the off-screen cap, hit spacing and last-stand mercy.
 * Fire, off-screen fire and capture pools are global; advance, flank, throw and melee are per squad.
 */
import { activeNpc, arch, emit, type AiContext } from './context';
import type { DifficultyPreset } from './data';
import { dexp, hdist } from './detMath';
import { findSlot } from './memory';
import { inPlayerFrustum, interrupt } from './perception';
import type { AiState, NpcState, SquadState, TokenKind } from './types';

export interface TokenCandidate {
  id: string;
  score: number;
  holding: boolean;
  telegraphing: boolean;
  offscreen: boolean;
  rotateExpired: boolean;
}

/** g.2 score = role.priority × (0.4 + 0.6 × los) × range_fit × (1 + 0.5 × seen_recent) × fairness × (holding ? 1.2 : 1). */
export function tokenScore(priority: number, los: number, rangeFit: number, seenRecent: boolean, sinceLastToken_s: number, holding: boolean): number {
  const fairness = Math.min(2, 1 + sinceLastToken_s / 6);
  return priority * (0.4 + 0.6 * los) * rangeFit * (1 + 0.5 * (seenRecent ? 1 : 0)) * fairness * (holding ? 1.2 : 1);
}

/**
 * Pure allocation over a candidate list. Keeps holders unless a challenger beats one by `stealMargin` (or the holder's
 * rotation expired and the challenger simply scores higher); telegraphing holders are never robbed; at most
 * `offscreenMax` off-screen holders. Returns the ids that hold the token afterwards, in a stable order.
 */
export function allocate(cands: readonly TokenCandidate[], n: number, offscreenMax: number, stealMargin: number): string[] {
  const sorted = [...cands].sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  const holders = sorted.filter((c) => c.holding);
  // Too many holders (pool shrank): drop the weakest non-telegraphing ones.
  while (holders.length > n) {
    let idx = -1;
    for (let i = holders.length - 1; i >= 0; i--) if (!holders[i]!.telegraphing) {
      idx = i;
      break;
    }
    if (idx < 0) break;
    holders.splice(idx, 1);
  }
  const isHolder = (c: TokenCandidate) => holders.includes(c);
  // Fill free slots with the best challengers (respecting the off-screen cap).
  const offCount = () => holders.filter((h) => h.offscreen).length;
  for (const c of sorted) {
    if (holders.length >= n) break;
    if (isHolder(c)) continue;
    if (c.offscreen && offCount() >= offscreenMax) continue;
    holders.push(c);
  }
  // Steals.
  for (const c of sorted) {
    if (isHolder(c)) continue;
    let weakest: TokenCandidate | null = null;
    for (const h of holders) if (!h.telegraphing && (!weakest || h.score < weakest.score)) weakest = h;
    if (!weakest) break;
    const beats = (weakest.rotateExpired && c.score > weakest.score) || c.score > weakest.score * stealMargin;
    if (!beats) continue;
    if (c.offscreen && !weakest.offscreen && offCount() >= offscreenMax) continue;
    holders.splice(holders.indexOf(weakest), 1, c);
  }
  // Enforce the off-screen cap (a holder may have gone off-screen since last time).
  while (offCount() > offscreenMax) {
    let drop: TokenCandidate | null = null;
    for (const h of holders) if (h.offscreen && !h.telegraphing && (!drop || h.score < drop.score)) drop = h;
    if (!drop) break;
    holders.splice(holders.indexOf(drop), 1);
    const repl = sorted.find((c) => !holders.includes(c) && !c.offscreen && c !== drop);
    if (repl) holders.push(repl);
  }
  return holders.map((h) => h.id).sort();
}

/** Is the NPC "off-screen" for the token cap: outside the frustum +15° and not seen by the player for 3 s. */
export function isOffscreen(ctx: AiContext, n: NpcState): boolean {
  if (!ctx.player) return false;
  const recent = ctx.data.squads.token_scoring.seen_by_player_recent_s;
  if (ctx.t - n.lastSeenByPlayerAt <= recent) return false;
  return !inPlayerFrustum(ctx, { x: n.pos.x, y: n.pos.y + 1.2, z: n.pos.z }, ctx.cfg.offscreenExpandDeg);
}

function rangeFitOf(d: number, pref: number): number {
  if (pref <= 0) return 0.5;
  return Math.max(0.1, dexp(-(((d - pref) / (0.5 * pref)) ** 2)));
}

/** Fire-token pool size after leader-death penalties of engaged squads. */
export function firePool(ctx: AiContext): number {
  let n = ctx.preset.tokens.fire;
  for (const sq of ctx.st.squads) if (sq.engagedWithPlayer && sq.fireTokenDelta < 0) n += sq.fireTokenDelta;
  let capSum = 0;
  let capped = false;
  for (const sq of ctx.st.squads) {
    if (!sq.engagedWithPlayer) continue;
    const c = sq.tokenCaps['fire'];
    if (c !== undefined) {
      capSum += c;
      capped = true;
    } else capSum += 99;
  }
  if (capped) n = Math.min(n, capSum);
  return Math.max(0, n);
}

/** Can this NPC hold a fire / capture token against the player at all? */
function eligible(ctx: AiContext, n: NpcState, kind: 'fire' | 'capture'): boolean {
  if (!activeNpc(n) || n.lod !== 0 || !ctx.player) return false;
  const sq = ctx.squadById[n.squad];
  if (!sq || !sq.engagedWithPlayer) return false;
  if (n.intent === 'flee' || n.intent === 'surrender' || n.intent === 'crawl') return false;
  const a = arch(ctx, n);
  if (a.class === 'civilian' && n.mode !== 'hostile') return false;
  if (a.class === 'companion') return false;
  const slot = findSlot(n, ctx.player.id);
  if (!slot || slot.awareness < 100) return false;
  if (kind === 'capture') return a.class === 'agent';
  const w = ctx.ports.weapons.state(n.id);
  return !!w.weaponId && !w.disarmed && (w.magazine > 0 || w.reloading);
}

/** Global allocation for fire and capture pools; every reallocate_interval_s and on demand. */
export function allocateGlobalTokens(ctx: AiContext): void {
  const ts = ctx.data.squads.token_scoring;
  const period = Math.max(1, Math.round(ts.reallocate_interval_s / ctx.dt));
  if (ctx.tick - ctx.st.lastTokenAllocTick < period) return;
  ctx.st.lastTokenAllocTick = ctx.tick;
  allocKind(ctx, 'fire', firePool(ctx), ctx.preset.tokens.offscreen_fire_max);
  allocKind(ctx, 'capture', ctx.preset.tokens.capture_throw, 99);
}

function allocKind(ctx: AiContext, kind: 'fire' | 'capture', pool: number, offscreenMax: number): void {
  const st = ctx.st;
  const p = ctx.player!;
  const roles = ctx.data.squads.roles;
  const rot = ctx.preset.token_rotation_s;
  const ts = ctx.data.squads.token_scoring;
  const cands: TokenCandidate[] = [];
  const byId: Record<string, NpcState> = {};
  for (const n of st.npcs) {
    if (!p || !eligible(ctx, n, kind)) {
      if (n.tokens[kind]) setToken(ctx, n, kind, false);
      continue;
    }
    byId[n.id] = n;
    const a = arch(ctx, n);
    const slot = findSlot(n, p.id)!;
    const los = ctx.t - slot.lastSeenTime < 1 ? slot.visFrac : 0;
    const holderInfo = st.holders[kind].find((h) => h.npc === n.id);
    let prio = roles[n.role]?.token_priority ?? 1;
    if (kind === 'capture' && prio <= 0) prio = 0.3;
    // Flankers at their flank point: priority ×1.5 for 4 s (f.6); boarding defenders ×1.5 (f.20).
    if (n.intent === 'flank' && n.beh.state === 'attack' && n.beh.t < 4) prio *= 1.5;
    if (prio <= 0) continue;
    const since = holderInfo ? 0 : ctx.t - n.lastTokenAt;
    const score = tokenScore(prio, los, rangeFitOf(hdist(n.pos, p.pos), a.ranges_m.preferred), ctx.t - n.lastSeenByPlayerAt <= ts.seen_by_player_recent_s, since, !!holderInfo);
    cands.push({ id: n.id, score, holding: !!holderInfo, telegraphing: n.flags.telegraphing, offscreen: kind === 'fire' && isOffscreen(ctx, n), rotateExpired: !!holderInfo && holderInfo.rotateAt <= ctx.t });
  }
  const winners = allocate(cands, pool, offscreenMax, ts.steal_margin);
  const next: typeof st.holders.fire = [];
  for (const id of winners) {
    const prev = st.holders[kind].find((h) => h.npc === id);
    const n = byId[id]!;
    if (prev) next.push(prev);
    else {
      const u = (n.uid * 0.6180339887) % 1;
      next.push({ npc: id, since: ctx.t, rotateAt: ctx.t + rot[0] + (rot[1] - rot[0]) * u });
    }
  }
  for (const h of st.holders[kind]) if (!winners.includes(h.npc)) {
    const n = ctx.npcById[h.npc];
    if (n) setToken(ctx, n, kind, false);
  }
  for (const h of next) {
    const n = ctx.npcById[h.npc];
    if (n && !n.tokens[kind]) setToken(ctx, n, kind, true);
  }
  st.holders[kind] = next;
}

export function setToken(ctx: AiContext, n: NpcState, kind: TokenKind, on: boolean): void {
  if (n.tokens[kind] === on) return;
  n.tokens[kind] = on;
  if (on) n.tokenSince[kind] = ctx.t;
  else n.lastTokenAt = ctx.t;
  interrupt(ctx, n);
  emit(ctx, on ? 'ai.token.granted' : 'ai.token.revoked', { npc: n.id, token: kind, t: ctx.t });
}

/** Per-squad pool sizes (advance, flank, throw, melee) after template caps. */
export function squadPool(preset: DifficultyPreset, sq: SquadState, kind: 'advance' | 'flank' | 'throw' | 'melee'): number {
  const base = kind === 'advance' ? preset.tokens.advance : kind === 'flank' ? preset.tokens.flank : kind === 'throw' ? preset.tokens.throw : preset.tokens.melee_rush;
  const cap = sq.tokenCaps[kind === 'melee' ? 'melee' : kind];
  return cap !== undefined ? Math.min(base, cap) : base;
}

/** Grant per-squad request tokens (advance, melee) to requesting members while the pool has room. */
export function grantSquadRequests(ctx: AiContext, sq: SquadState): void {
  for (const kind of ['advance', 'melee'] as const) {
    const pool = squadPool(ctx.preset, sq, kind);
    let held = 0;
    for (const id of sq.members) if (ctx.npcById[id]?.tokens[kind]) held++;
    // Release tokens from members that no longer want them (finished bound, aborted rush).
    for (const id of sq.members) {
      const n = ctx.npcById[id];
      if (!n || !n.tokens[kind]) continue;
      const keep = activeNpc(n) && (n.wants === kind || (kind === 'advance' && n.intent === 'advance') || (kind === 'melee' && n.intent === 'rush_melee'));
      if (!keep) {
        setToken(ctx, n, kind, false);
        held--;
      }
    }
    if (ctx.t < sq.plansDisabledUntil) continue; // no coordinated bounds while headless
    const reqs = sq.members.map((id) => ctx.npcById[id]!).filter((n) => n && activeNpc(n) && n.wants === kind && !n.tokens[kind]);
    reqs.sort((a, b) => a.lastTokenAt - b.lastTokenAt || a.slot - b.slot);
    for (const n of reqs) {
      if (held >= pool) break;
      setToken(ctx, n, kind, true);
      held++;
    }
  }
}

// ------------------------------------------------------------------------------------------------- hit spacing and mercy

/** g.2 hit spacing: is a hit landing at `impactAt` at least `gap` from every other planned or landed hit? */
export function spacingAllows(st: AiState, impactAt: number, gap: number): boolean {
  if (Math.abs(impactAt - st.lastPlayerHitAt) < gap) return false;
  for (const h of st.hitsInFlight) if (Math.abs(h.impactAt - impactAt) < gap) return false;
  return true;
}

export function pruneInFlight(st: AiState, t: number): void {
  st.hitsInFlight = st.hitsInFlight.filter((h) => h.impactAt > t - 1);
}

/** Last-stand mercy multiplier for this roll (g.2), updating the mercy window. */
export function mercyMult(ctx: AiContext): number {
  const m = ctx.preset.last_stand_mercy;
  const p = ctx.player;
  if (!p || m.duration_s <= 0 || m.p_hit_mult >= 1) return 1;
  if (ctx.t < ctx.st.mercyUntil) return m.p_hit_mult;
  if (p.hp / Math.max(1, p.hpMax) < m.below_hp_frac && ctx.t >= ctx.st.mercyCooldownUntil) {
    ctx.st.mercyUntil = ctx.t + m.duration_s;
    ctx.st.mercyCooldownUntil = ctx.t + m.cooldown_s;
    emit(ctx, 'ai.mercy', { t: ctx.t, until: ctx.st.mercyUntil });
    return m.p_hit_mult;
  }
  return 1;
}

/** Background NPC-vs-NPC fire allowance: 2 holders per side per 10 combatants (g.2). */
export function npcVsNpcAllowance(combatants: number): number {
  return Math.max(1, Math.ceil((2 * combatants) / 10));
}
