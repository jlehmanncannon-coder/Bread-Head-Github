/**
 * Squad coordinator (g): roles, the fixed plan menu (hold, flank, bounding advance, flush with explosive, rush,
 * fall back, regroup, rout, search, defend), group morale and rout, leader death and succession, and the
 * bark-driven coordination the player can overhear. It never moves NPCs: it writes orders and tokens.
 */
import type { Vec3 } from '../core';
import { draw } from './aiRng';
import { playerAimingAt } from './act';
import { bark } from './barks';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { hdist } from './detMath';
import { findSlot } from './memory';
import { interrupt } from './perception';
import { grantSquadRequests, setToken, squadPool } from './tokens';
import type { NpcState, PlanId, SquadState } from './types';

// ------------------------------------------------------------------------------------------------- morale

/** Apply a morale delta scaled by (1.5 − courage) (g.5) and, for losses, by the difficulty's morale_damage_mult. */
export function addMorale(ctx: AiContext, n: NpcState, delta: number): void {
  const a = arch(ctx, n);
  let d = delta * (1.5 - a.combat.courage);
  if (d < 0) d *= ctx.preset.morale_damage_mult;
  n.morale = Math.max(0, Math.min(a.combat.morale_start * 1.2, n.morale + d));
}

export function squadMembers(ctx: AiContext, sq: SquadState): NpcState[] {
  const out: NpcState[] = [];
  for (const id of sq.members) {
    const n = ctx.npcById[id];
    if (n) out.push(n);
  }
  return out;
}

/** g.5 squad morale: weighted mean of the living (leader ×1.5); a member who died in the last 10 s counts as 0. */
export function squadMorale(ctx: AiContext, sq: SquadState): number {
  let s = 0;
  let w = 0;
  for (const n of squadMembers(ctx, sq)) {
    const wt = n.id === sq.leader ? 1.5 : 1;
    if (aliveNpc(n) && !n.flags.downed && !n.flags.surrendered) {
      s += n.morale * wt;
      w += wt;
    }
  }
  for (const d of sq.recentDeaths) if (ctx.t - d.t < 10) w += d.id === sq.leader ? 1.5 : 1;
  return w > 0 ? s / w : 0;
}

export function lossesFrac(ctx: AiContext, sq: SquadState): number {
  let lost = 0;
  for (const n of squadMembers(ctx, sq)) if (!activeNpc(n)) lost++;
  return sq.startCount > 0 ? lost / sq.startCount : 0;
}

// ------------------------------------------------------------------------------------------------- plans

function setPlan(ctx: AiContext, sq: SquadState, plan: PlanId): void {
  if (sq.plan === plan) return;
  const prev = sq.plan;
  sq.plan = plan;
  sq.planSince = ctx.t;
  for (const n of squadMembers(ctx, sq)) interrupt(ctx, n);
  if (plan === 'hold_and_suppress' && sq.engagedWithPlayer) {
    const ld = sq.leader ? ctx.npcById[sq.leader] : null;
    if (ld && activeNpc(ld)) bark(ctx, ld, 'ai.squad.plan_hold');
  }
  emit(ctx, 'ai.squad.plan', { squad: sq.id, from: prev, to: plan, t: ctx.t });
}

function order(ctx: AiContext, n: NpcState, intent: string): void {
  if (n.order === intent) return;
  n.order = intent;
  n.orderSince = ctx.t;
  interrupt(ctx, n);
}

function centroid(ms: NpcState[]): Vec3 {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const m of ms) {
    x += m.pos.x;
    y += m.pos.y;
    z += m.pos.z;
  }
  const k = Math.max(1, ms.length);
  return { x: x / k, y: y / k, z: z / k };
}

/** Player pinned time (e.7): seconds continuously in a cover state, after pinned_after_s. */
export function playerPinnedFor(ctx: AiContext): number {
  const pm = ctx.st.player;
  if (!ctx.player || pm.coverState === 'none') return 0;
  return ctx.t - pm.coverSince;
}

function allowed(sq: SquadState, p: PlanId): boolean {
  return sq.plansAllowed.includes(p);
}

/** The coordinator runs every squadPeriodTicks per squad, staggered by squad id, at most squadsPerTick per tick. */
export function runSquads(ctx: AiContext): void {
  const period = ctx.cfg.squadPeriodTicks;
  let done = 0;
  for (const sq of ctx.st.squads) {
    // Requests and flank aborts are cheap and checked every tick.
    grantSquadRequests(ctx, sq);
    checkFlankAbort(ctx, sq);
    if ((ctx.tick + sq.id * 7) % period !== 0) continue;
    if (done >= ctx.cfg.squadsPerTick) continue;
    done++;
    coordinate(ctx, sq);
  }
}

export function coordinate(ctx: AiContext, sq: SquadState): void {
  if (sq.capture) return; // Plunkett squads are run by capture.ts
  const ms = squadMembers(ctx, sq);
  const active = ms.filter(activeNpc);
  const pl = ctx.player;
  sq.engagedWithPlayer = !!pl && active.some((n) => (findSlot(n, pl.id)?.awareness ?? 0) >= 100);
  handleLeader(ctx, sq, ms);
  sq.morale = squadMorale(ctx, sq);
  if (!active.length) {
    setPlan(ctx, sq, 'none');
    return;
  }
  const th = ctx.data.squads.morale.thresholds;
  const losses = lossesFrac(ctx, sq);
  const leaderDead = !sq.leader || !activeNpc(ctx.npcById[sq.leader]!);
  // Rout (g.5): morale < 20, or leader dead and losses >= 50%, or a two-bit squad's own threshold.
  if (sq.morale < th.rout_squad || (leaderDead && sq.headless && losses >= 0.5) || (sq.routAtLossesFrac > 0 && losses >= sq.routAtLossesFrac)) {
    if (sq.plan !== 'rout') {
      setPlan(ctx, sq, 'rout');
      for (const n of active) order(ctx, n, 'rout');
    }
    return;
  }
  if (!sq.engagedWithPlayer) {
    planWithoutContact(ctx, sq, active);
    return;
  }
  if (ctx.t < sq.plansDisabledUntil || sq.headless) {
    // Leader just died: members fall back to individual utility (no flanks, no coordinated bounds).
    setPlan(ctx, sq, 'hold_and_suppress');
    for (const n of active) order(ctx, n, '');
    return;
  }
  if (sq.plan === 'flank' && sq.planData.flanker) return; // running; aborts are checked every tick
  // Bounty hunters remind each other he is worth more alive (j.3).
  if (sq.faction === 'bounty_hunters' && sq.leader && ctx.npcById[sq.leader] && activeNpc(ctx.npcById[sq.leader]!)) bark(ctx, ctx.npcById[sq.leader]!, 'ai.hunter.alive_reminder');
  // Fall back (g.5: squad morale < 40) until morale > 50.
  if (allowed(sq, 'fall_back') && (sq.morale < th.fall_back || (sq.plan === 'fall_back' && sq.morale <= 50))) {
    runFallBack(ctx, sq, active);
    return;
  }
  // Regroup on dispersion > 30 m.
  const c = centroid(active);
  let disp = 0;
  for (const n of active) disp = Math.max(disp, hdist(n.pos, c));
  if (allowed(sq, 'regroup') && disp > 30 && active.length >= 2) {
    runRegroup(ctx, sq, active, c);
    return;
  }
  if (sq.plan === 'regroup' && ctx.t - sq.planSince < 12 && active.some((n) => n.intent === 'regroup')) return;
  const pinned = playerPinnedFor(ctx);
  // Flush with explosive.
  if (allowed(sq, 'flush_with_explosive') && pinned >= ctx.preset.pin_time_before_dynamite_s && ctx.t - sq.lastThrowAt >= ctx.preset.throw_squad_cooldown_s && squadPool(ctx.preset, sq, 'throw') > 0) {
    if (tryFlush(ctx, sq, active)) return;
  }
  // Flank.
  if (allowed(sq, 'flank') && active.length >= 3 && ctx.t - sq.lastFlankAt >= ctx.preset.flank_plan_cooldown_s && squadPool(ctx.preset, sq, 'flank') > 0) {
    const protC = pl && pl.coverState !== 'none' ? playerCoverAgainst(ctx, c) : 0;
    if (pinned >= ctx.preset.pin_time_before_flank_s || protC >= 0.7) {
      if (tryFlank(ctx, sq, active)) return;
    }
  }
  // Rush: a rusher within 15 m while the player reloads or is in the open close by.
  if (allowed(sq, 'rush') && pl) {
    for (const n of active) {
      if (n.role !== 'rusher' || !arch(ctx, n).behaviours.includes('rush_melee')) continue;
      const d = hdist(n.pos, pl.pos);
      if (d <= ctx.cfg.rushMaxStart_m && (pl.reloading || pl.weaponEmpty || d < 8)) {
        if (n.order !== 'rush_melee') {
          const ld = sq.leader ? ctx.npcById[sq.leader] : null;
          if (ld && activeNpc(ld) && ld !== n) bark(ctx, ld, 'ai.squad.plan_rush', { refPos: n.pos });
        }
        order(ctx, n, 'rush_melee');
        n.wants = 'melee';
      }
    }
  }
  // Bounding advance: the squad is too far, or the player is suppressed or reloading.
  if (allowed(sq, 'bounding_advance') && pl && active.length >= 2) {
    const far = active.filter((n) => hdist(n.pos, pl.pos) > arch(ctx, n).ranges_m.preferred * 1.5 && n.order === '');
    if (far.length || pl.reloading) {
      const pick = (far.length ? far : active).filter((n) => arch(ctx, n).behaviours.includes('advance') && !n.tokens.fire && !n.flags.limp)[0];
      if (pick && !active.some((m) => m.intent === 'advance')) {
        order(ctx, pick, 'advance');
        pick.wants = 'advance';
      }
    }
  }
  setPlan(ctx, sq, 'hold_and_suppress');
  // Hold and suppress: one non-holder keeps the player's cover busy while he is in it; the rest use their own utility.
  let suppressor: NpcState | null = null;
  if (pl && pl.coverState === 'in_cover') {
    for (const n of active) {
      if (n.tokens.fire || !arch(ctx, n).behaviours.includes('suppress') || n.order === 'advance' || n.order === 'rush_melee') continue;
      if (n.order === 'suppress' && ctx.t - n.orderSince < 6) {
        suppressor = n;
        break;
      }
      if (!suppressor || n.lastTokenAt < suppressor.lastTokenAt) suppressor = n;
    }
  }
  for (const n of active) {
    if (n.order === 'advance' || n.order === 'rush_melee') {
      if (ctx.t - n.orderSince > 8 && n.intent !== n.order) order(ctx, n, '');
      continue;
    }
    if (n.order === 'retreat' || n.order === 'regroup' || n.order === 'rout' || n.order === 'search' || n.order === 'flank' || n.order === 'throw_explosive') order(ctx, n, '');
    if (n === suppressor) order(ctx, n, 'suppress');
    else if (n.order === 'suppress') order(ctx, n, '');
  }
}

/** Protection the player's shelter gives him against a point (the flank trigger, g.4). */
function playerCoverAgainst(ctx: AiContext, from: Vec3): number {
  const pl = ctx.player!;
  if (!pl.coverNormal) return 0;
  const dx = from.x - pl.pos.x;
  const dz = from.z - pl.pos.z;
  const l = Math.sqrt(dx * dx + dz * dz);
  if (l < 1e-6) return 0;
  const c = (pl.coverNormal.x * dx + pl.coverNormal.z * dz) / l;
  return c > 0.6 ? 1 : c > 0.3 ? 0.7 : 0;
}

function planWithoutContact(ctx: AiContext, sq: SquadState, active: NpcState[]): void {
  const mem = ctx.data.perception.memory;
  const pl = ctx.player;
  if (!pl) return;
  // Search when the target was known (alerted) but lost > forget_to_search_s.
  let lastSeen = -1;
  let known = false;
  for (const n of active) {
    const s = findSlot(n, pl.id);
    if (!s) continue;
    known = true;
    lastSeen = Math.max(lastSeen, s.lastSeenTime, s.lkpTime);
  }
  if (known && allowed(sq, 'search') && lastSeen >= 0 && ctx.t - lastSeen > mem.forget_to_search_s) {
    if (sq.plan !== 'search') {
      setPlan(ctx, sq, 'search');
      const sp = ctx.npcById[sq.leader ?? ''] ?? active[0]!;
      bark(ctx, activeNpc(sp) ? sp : active[0]!, 'ai.squad.search_started');
      active.forEach((n, i) => {
        order(ctx, n, 'search');
        n.beh.n['sector'] = i;
      });
      const [lo, hi] = mem.search_duration_s;
      sq.planData.startAt = ctx.t + lo + (hi - lo) * draw(ctx.st.seed, 'ai_squad', sq.id, sq);
    } else if (ctx.t > sq.planData.startAt) {
      const sp = ctx.npcById[sq.leader ?? ''] ?? active[0]!;
      bark(ctx, activeNpc(sp) ? sp : active[0]!, 'ai.squad.search_ended');
      setPlan(ctx, sq, 'none');
      for (const n of active) order(ctx, n, '');
    }
  } else if (sq.plan === 'search' && !known) setPlan(ctx, sq, 'none');
}

function handleLeader(ctx: AiContext, sq: SquadState, ms: NpcState[]): void {
  const ld = sq.leader ? ctx.npcById[sq.leader] : null;
  const ldDown = !!sq.leader && (!ld || !activeNpc(ld));
  const od = ctx.data.squads.leaders.on_death;
  if (ldDown && sq.successionAt < 0 && !sq.headless) {
    // Leader death (g.6).
    sq.plansDisabledUntil = ctx.t + od.plans_disabled_s;
    sq.fireTokenDelta = od.fire_token_delta;
    sq.successionAt = ctx.t + od.succession_delay_s;
    for (const n of ms) if (activeNpc(n)) addMorale(ctx, n, od.squad_morale_delta);
    const speaker = ms.filter(activeNpc)[Math.floor(draw(ctx.st.seed, 'ai_squad', sq.id, sq) * Math.max(1, ms.filter(activeNpc).length))];
    if (speaker) bark(ctx, speaker, 'ai.squad.leader_down');
    // Release any running plan.
    if (sq.planData.flanker) abortFlank(ctx, sq, 'leader_down');
  }
  if (sq.successionAt >= 0 && ctx.t >= sq.successionAt) {
    sq.successionAt = -1;
    const cands = ms.filter((n) => activeNpc(n) && n.id !== sq.leader);
    if (cands.length && draw(ctx.st.seed, 'ai_squad', sq.id, sq) < od.succession_chance) {
      cands.sort((a, b) => arch(ctx, b).combat.discipline - arch(ctx, a).combat.discipline || a.slot - b.slot);
      const s = cands[0]!;
      sq.leader = s.id;
      s.role = 'leader';
      sq.fireTokenDelta = 0; // tokens restored at full (g.6; data says successor_restores_frac, see README)
      sq.plansDisabledUntil = ctx.t;
      for (const n of cands) addMorale(ctx, n, 20);
      bark(ctx, s, 'ai.squad.succession');
    } else {
      sq.headless = true;
      emit(ctx, 'ai.squad.headless', { squad: sq.id, t: ctx.t });
    }
  }
}

// ------------------------------------------------------------------------------------------------- flank (g.4)

function tryFlank(ctx: AiContext, sq: SquadState, active: NpcState[]): boolean {
  const pl = ctx.player!;
  const cands = active.filter((n) => arch(ctx, n).behaviours.includes('flank') && !n.tokens.fire && n.hp >= n.hpMax * 0.5 && !n.flags.limp && n.id !== sq.leader);
  if (!cands.length) return false;
  cands.sort((a, b) => (b.role === 'flanker' ? 1 : 0) - (a.role === 'flanker' ? 1 : 0) || a.slot - b.slot);
  const flanker = cands[0]!;
  // Side: left or right of the player's cover normal (or facing), 60..120° off at 10..30 m.
  const base = pl.coverNormal ? { x: -pl.coverNormal.x, z: -pl.coverNormal.z } : { x: pl.aimDir.x, z: pl.aimDir.z };
  const bl = Math.sqrt(base.x * base.x + base.z * base.z) || 1;
  const bx = base.x / bl;
  const bz = base.z / bl;
  const [a0, a1] = ctx.cfg.flankArcDeg;
  const [r0, r1] = ctx.cfg.flankRadius_m;
  const ang = ((a0 + a1) / 2) * (Math.PI / 180);
  const r = Math.min(r1, Math.max(r0, hdist(flanker.pos, pl.pos) * 0.7));
  const cs = Math.cos(ang);
  const sn = Math.sin(ang);
  const pts = [-1, 1].map((sgn) => ({ x: pl.pos.x + (bx * cs - bz * sn * sgn) * r, y: pl.pos.y, z: pl.pos.z + (bz * cs + bx * sn * sgn) * r }));
  // Pick the side whose flank point is closer to the flanker and reachable.
  let best = -1;
  let bd = 1e9;
  pts.forEach((p, i) => {
    if (!ctx.ports.nav.reachable(flanker.pos, p)) return;
    const d = hdist(flanker.pos, p);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  if (best < 0) return false;
  const fp = pts[best]!;
  setPlan(ctx, sq, 'flank');
  sq.lastFlankAt = ctx.t;
  sq.planData = { flanker: flanker.id, side: best === 0 ? 'left' : 'right', flankPoint: fp, startAt: ctx.t + 1.0, barkAt: ctx.t };
  setToken(ctx, flanker, 'flank', true);
  order(ctx, flanker, 'flank');
  let sup = 0;
  for (const n of active) {
    if (n === flanker) continue;
    if (sup < 2 || !n.tokens.fire) {
      order(ctx, n, 'suppress');
      sup++;
    }
  }
  const leader = (sq.leader && ctx.npcById[sq.leader]) || active[0]!;
  const hook = bark(ctx, activeNpc(leader) ? leader : flanker, 'ai.squad.plan_flank', { refPos: fp, immediate: true });
  sq.planData.startAt = ctx.t + (hook?.action_delay_after_bark_s ?? 1.0);
  ctx.st.stats.flankPlans++;
  return true;
}

export function abortFlank(ctx: AiContext, sq: SquadState, why: string): void {
  const f = sq.planData.flanker ? ctx.npcById[sq.planData.flanker] : null;
  if (f) {
    setToken(ctx, f, 'flank', false);
    if (f.order === 'flank') {
      f.order = '';
      interrupt(ctx, f);
    }
  }
  emit(ctx, 'ai.squad.flank_aborted', { squad: sq.id, flanker: sq.planData.flanker, why, t: ctx.t });
  sq.planData = { flanker: null, side: null, flankPoint: null, startAt: 0, barkAt: 0 };
  sq.plan = 'hold_and_suppress';
  sq.planSince = ctx.t;
  for (const n of squadMembers(ctx, sq)) if (n.order === 'suppress') n.order = '';
}

function checkFlankAbort(ctx: AiContext, sq: SquadState): void {
  if (sq.plan !== 'flank' || !sq.planData.flanker) return;
  const f = ctx.npcById[sq.planData.flanker];
  if (!f || !activeNpc(f)) return abortFlank(ctx, sq, 'flanker_down');
  if (f.lastHitAt > sq.planSince) return abortFlank(ctx, sq, 'flanker_hit');
  if (ctx.t - sq.planSince > ctx.cfg.flankTimeout_s) return abortFlank(ctx, sq, 'timeout');
  if (ctx.t > sq.planData.startAt && f.beh.state !== 'attack' && playerAimingAt(ctx, f, 15, 0.1)) return abortFlank(ctx, sq, 'player_faced_flank');
  if (f.intent === 'flank' && f.beh.state === 'done') {
    setToken(ctx, f, 'flank', false);
    sq.planData.flanker = null;
    sq.plan = 'hold_and_suppress';
    f.order = '';
  }
}

// ------------------------------------------------------------------------------------------------- other plans

function tryFlush(ctx: AiContext, sq: SquadState, active: NpcState[]): boolean {
  const pl = ctx.player!;
  const target = pl.pos;
  const thrower = active
    .filter((n) => n.thrownLeft > 0 && arch(ctx, n).behaviours.includes('throw_explosive') && hdist(n.pos, pl.pos) > ctx.cfg.dynamiteNoSelf_m && hdist(n.pos, pl.pos) < 30)
    .sort((a, b) => (b.role === 'grenadier' ? 1 : 0) - (a.role === 'grenadier' ? 1 : 0) || (b.id === sq.leader ? 1 : 0) - (a.id === sq.leader ? 1 : 0) || a.slot - b.slot)[0];
  if (!thrower) return false;
  for (const m of active) if (m !== thrower && hdist(m.pos, target) < ctx.cfg.dynamiteNoAlly_m) return false;
  setPlan(ctx, sq, 'flush_with_explosive');
  sq.lastThrowAt = ctx.t;
  setToken(ctx, thrower, 'throw', true);
  order(ctx, thrower, 'throw_explosive');
  return true;
}

function runFallBack(ctx: AiContext, sq: SquadState, active: NpcState[]): void {
  if (sq.plan !== 'fall_back') {
    setPlan(ctx, sq, 'fall_back');
    const leader = (sq.leader && ctx.npcById[sq.leader]) || active[0]!;
    bark(ctx, activeNpc(leader) ? leader : active[0]!, 'ai.squad.plan_fall_back', { immediate: true });
  }
  // One moves, the others suppress (alternating bounds).
  const moving = active.filter((n) => n.intent === 'retreat' && n.beh.state !== 'done');
  if (!moving.length) {
    const next = [...active].sort((a, b) => a.coverSince - b.coverSince || a.slot - b.slot).find((n) => arch(ctx, n).behaviours.includes('retreat'));
    for (const n of active) order(ctx, n, n === next ? 'retreat' : 'suppress');
  }
}

function runRegroup(ctx: AiContext, sq: SquadState, active: NpcState[], c: Vec3): void {
  const pl = ctx.player!;
  const dx = c.x - pl.pos.x;
  const dz = c.z - pl.pos.z;
  const l = Math.sqrt(dx * dx + dz * dz) || 1;
  const back = 15;
  sq.rally = { x: c.x + (dx / l) * back, y: c.y, z: c.z + (dz / l) * back };
  setPlan(ctx, sq, 'regroup');
  for (const n of active) order(ctx, n, 'regroup');
}

/** Morale ticks: +2/s out of combat, and squad-level events. */
export function moraleRecovery(ctx: AiContext): void {
  if (ctx.tick % 60 !== 0) return;
  for (const n of ctx.st.npcs) {
    if (!activeNpc(n)) continue;
    const a = arch(ctx, n);
    if (n.awarenessState !== 'engaged' && n.morale < a.combat.morale_start) n.morale = Math.min(a.combat.morale_start, n.morale + 2);
  }
}
