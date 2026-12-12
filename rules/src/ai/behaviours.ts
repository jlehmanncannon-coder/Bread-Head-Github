/**
 * Behaviours (f): one small timed state machine per intent. They emit commands only (move, face, aim, fire, reload,
 * stance, peek, telegraph, bark, throw...). States marked no-cancel set beh.n.lock = 1 until they finish.
 * Times are world seconds; difficulty values come from the preset.
 */
import type { Vec3 } from '../core';
import { aimAt, anim, between, burstSize, canFire, face, fireAt, magFrac, moveTo, playerAimingAt, setPeek, setStance, stopMove, telegraph, u } from './act';
import { bark } from './barks';
import { startIntent } from './brain';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { quirkTells } from './data';
import { hdir, hdist, vdist } from './detMath';
import { findSlot } from './memory';
import { interrupt } from './perception';
import { addMorale, squadMembers } from './squad';
import { releaseCover, requestCover } from './tactical';
import { setToken } from './tokens';
import type { CoverPoint, MemorySlot, NpcState } from './types';

// ------------------------------------------------------------------------------------------------- helpers

export function go(n: NpcState, state: string): void {
  n.beh.state = state;
  n.beh.t = 0;
}

export function targetSlot(n: NpcState): MemorySlot | null {
  return n.target ? findSlot(n, n.target) : null;
}

export function targetVisible(ctx: AiContext, n: NpcState): boolean {
  const s = targetSlot(n);
  return !!s && ctx.t - s.lastSeenTime < 0.35 && s.visFrac >= ctx.data.perception.sight.visible_threshold;
}

function targetPoint(ctx: AiContext, n: NpcState): Vec3 | null {
  const s = targetSlot(n);
  if (!s) return null;
  const fig = ctx.figById[s.entityId];
  return targetVisible(ctx, n) && fig ? { x: fig.pos.x, y: fig.pos.y + 1.2, z: fig.pos.z } : { x: s.lkp.x, y: s.lkp.y + 1.2, z: s.lkp.z };
}

function currentCover(ctx: AiContext, n: NpcState): CoverPoint | null {
  return n.coverPoint >= 0 ? ctx.ports.cover.get(n.coverPoint) : null;
}

function done(ctx: AiContext, n: NpcState): void {
  go(n, 'done');
  n.beh.n['lock'] = 0;
  n.flags.telegraphing = false;
  interrupt(ctx, n);
}

/** Telegraph length before a hit-intent shot: preset raise-and-hold; scope glint 1.0 s beyond 60 m (F7). */
export function telegraphLength(ctx: AiContext, n: NpcState, d: number): { kind: 'raise' | 'glint' | 'spin_up' | 'twirl'; s: number } {
  const w = ctx.ports.weapons.state(n.id);
  const def = w.weaponId ? ctx.data.weaponById[w.weaponId] : null;
  const scoped = (def?.ballistics?.scope_magnification ?? 1) > 1 || def?.category === 'long_rifle';
  const mult = n.intent === 'last_stand' ? 1.5 : 1;
  if (scoped && d > 60) return { kind: 'glint', s: 1.0 * mult };
  if (def?.action_type === 'crank_gun') return { kind: 'spin_up', s: Math.max(ctx.preset.gunplay_mirror.telegraph_s, 0.8) * mult };
  return { kind: 'raise', s: ctx.preset.gunplay_mirror.telegraph_s * mult };
}

// ------------------------------------------------------------------------------------------------- peek and fire cycle (e.4, f.3, f.4)

/**
 * The peek / fire / duck cycle at the NPC's current cover point (or standing, crouched, in the open when it has none).
 * `suppressOnly` forces miss placement at the player's cover face (f.4). Returns true when one full cycle finished.
 */
export function peekCycle(ctx: AiContext, n: NpcState, suppressOnly: boolean): boolean {
  const a = arch(ctx, n);
  const cv = ctx.data.cover;
  const b = n.beh;
  const cp = currentCover(ctx, n);
  const tp = targetPoint(ctx, n);
  if (!tp || !n.target) return true;
  if (b.s['cyc'] === undefined) b.s['cyc'] = 'hide';
  const sub = b.s['cyc'];
  const subT = (b.n['cycT'] = (b.n['cycT'] ?? -ctx.dt) + ctx.dt);
  const toSub = (s: string) => {
    b.s['cyc'] = s;
    b.n['cycT'] = 0;
  };
  face(ctx, n, tp);
  const blindFire = n.suppression > cv.peek.blind_fire_suppression_threshold && !!cp;
  switch (sub) {
    case 'hide': {
      setStance(ctx, n, cp && cp.heightClass === 'high' ? 'stand' : 'crouch');
      if (subT === 0) setPeek(ctx, n, 'hide');
      if (b.n['hideFor'] === undefined) {
        const [lo, hi] = a.combat.hide_s;
        b.n['hideFor'] = (n.tokens.fire ? 0.6 : 1) * between(ctx, n, lo, hi);
      }
      if (subT >= b.n['hideFor']!) {
        delete b.n['hideFor'];
        if (blindFire) {
          toSub('blind');
          return false;
        }
        // Side choice: repeat previous side (70%, or always for "same side every time" quirks), switch if hit there.
        const tells = quirkTells(a, cv.peek.hat_tell_lead_s, cv.peek.same_side_repeat_chance);
        let side = n.peekSide;
        if (cp && (cp.peek.leanLeft || cp.peek.leanRight) && !(cp.peek.over && cp.heightClass !== 'high')) {
          const options = [cp.peek.leanLeft ? -1 : 0, cp.peek.leanRight ? 1 : 0].filter((x) => x !== 0);
          const repeat = options.includes(side) && u(ctx, n) < tells.sameSide && n.hitWhilePeekingSide !== side;
          side = repeat ? side : (options.find((o) => o !== n.peekSide) ?? options[0]!);
        } else side = 0;
        n.peekSide = side;
        b.n['hatLead'] = tells.hatLead_s;
        toSub(cp ? 'hat' : 'up');
      }
      return false;
    }
    case 'hat': {
      if (subT === 0) anim(ctx, n, n.peekSide === 0 ? 'hat_tell_rise' : 'hat_tell_brim', b.n['hatLead'] ?? 0.3);
      if (subT >= (b.n['hatLead'] ?? 0.3)) toSub('up');
      return false;
    }
    case 'up': {
      const tr = n.peekSide === 0 ? cv.peek.transition_s.peek_up : cv.peek.transition_s.lean_out;
      if (subT === 0) {
        setPeek(ctx, n, !cp ? 'up' : n.peekSide < 0 ? 'lean_left' : n.peekSide > 0 ? 'lean_right' : cp.heightClass === 'low_tall' ? 'stand' : 'up');
        if (!cp) setStance(ctx, n, 'crouch');
        b.n['exposedAt'] = ctx.t;
        const [lo, hi] = a.combat.peek_exposure_s;
        b.n['exposeFor'] = between(ctx, n, lo, hi);
      }
      aimAt(ctx, n, tp, true);
      if (subT >= tr) toSub('acquire');
      return false;
    }
    case 'acquire': {
      aimAt(ctx, n, tp, true);
      const vis = targetVisible(ctx, n);
      if (vis || subT >= 0.3) {
        const hitIntentReady = !suppressOnly && n.tokens.fire && vis && ctx.t - n.lastHitIntentAt >= ctx.preset.hit_intent_interval_s;
        if (hitIntentReady && n.target === ctx.player?.id) toSub('telegraph');
        else if (hitIntentReady && n.target !== ctx.player?.id) {
          b.n['tgDone'] = 1;
          toSub('fire');
        } else toSub('fire');
      }
      return false;
    }
    case 'telegraph': {
      const d = vdist(n.pos, tp);
      const tg = telegraphLength(ctx, n, d);
      if (subT === 0) {
        telegraph(ctx, n, tg.kind, tg.s, n.target);
        b.n['lock'] = 1; // a telegraph is a promise (f): no cancel
      }
      aimAt(ctx, n, tp, true);
      if (subT >= tg.s) {
        b.n['lock'] = 0;
        n.flags.telegraphing = false;
        b.n['tgDone'] = 1;
        toSub('fire');
      }
      return false;
    }
    case 'fire': {
      aimAt(ctx, n, tp, true);
      const exposedFor = ctx.t - (b.n['exposedAt'] ?? ctx.t);
      const shots = b.n['shots'] ?? 0;
      const maxShots = suppressOnly ? 99 : burstSize(ctx, n);
      if (exposedFor >= (b.n['exposeFor'] ?? 2) || shots >= maxShots || magFrac(ctx, n) <= 0) {
        b.n['shots'] = 0;
        b.n['tgDone'] = 0;
        toSub('duck');
        return false;
      }
      // Suppression shots at an interval; hit-intent shot right after the telegraph; burst follow-ups at the weapon cycle.
      const interval = suppressOnly ? 1 / Math.max(0.1, ctx.data.cover.player_cover_read.suppress_player_cover_shots_per_s) : b.n['tgDone'] ? 0 : between(ctx, n, ...ctx.data.accuracy.fire_cadence.suppression_shot_interval_s);
      if (b.n['nextShotAt'] === undefined) b.n['nextShotAt'] = ctx.t + (b.n['tgDone'] ? 0 : Math.min(interval, 0.5));
      // Unordered NPCs without a hit-intent shot only fire at a target they can see (no wasted suppression).
      const worthIt = suppressOnly || !!b.n['tgDone'] || targetVisible(ctx, n);
      if (ctx.t >= b.n['nextShotAt']! && canFire(ctx, n) && worthIt) {
        const sup = suppressOnly || !b.n['tgDone'];
        const pt = sup && ctx.player && n.target === ctx.player.id && ctx.player.coverState !== 'none' ? coverFacePoint(ctx, n) : null;
        const m = fireAt(ctx, n, n.target, { forceMode: sup ? 'suppress' : undefined, point: pt, telegraphDone: !!b.n['tgDone'] });
        if (m) {
          b.n['shots'] = shots + 1;
          if (m === 'hit' || m === 'miss' || m === 'drama') b.n['tgDone'] = 0;
          delete b.n['nextShotAt'];
          b.n['nextShotAt'] = ctx.t + (suppressOnly ? interval : Math.max(0.25, between(ctx, n, ...ctx.data.accuracy.fire_cadence.reaim_s) * 0.6));
        }
      }
      return false;
    }
    case 'blind': {
      if (subT === 0) setPeek(ctx, n, 'blind');
      if (subT >= 0.25 && canFire(ctx, n) && (b.n['blindShots'] ?? 0) < 2) {
        // Blind fire: never a hit-intent shot; spread +8° (e.4).
        fireAt(ctx, n, n.target, { forceMode: 'blind', spreadAddDeg: cv.peek.blind_fire_spread_add_deg, telegraphDone: false });
        b.n['blindShots'] = (b.n['blindShots'] ?? 0) + 1;
      }
      if (subT >= 1.2) {
        b.n['blindShots'] = 0;
        toSub('duck');
      }
      return false;
    }
    case 'duck':
    default: {
      if (subT === 0) setPeek(ctx, n, 'hide');
      if (subT >= cv.peek.transition_s.duck) {
        toSub('hide');
        b.n['cycles'] = (b.n['cycles'] ?? 0) + 1;
        return true;
      }
      return false;
    }
  }
}

/** A point on the player's cover face toward the shooter, at head height (f.4 suppression target). */
function coverFacePoint(ctx: AiContext, n: NpcState): Vec3 | null {
  const pl = ctx.player;
  if (!pl) return null;
  const nrm = pl.coverNormal ?? hdir(pl.pos, n.pos);
  const side = u(ctx, n) - 0.5;
  return { x: pl.pos.x + nrm.x * 0.55 - nrm.z * side, y: pl.pos.y + 1.0 + 0.4 * u(ctx, n), z: pl.pos.z + nrm.z * 0.55 + nrm.x * side };
}

// ------------------------------------------------------------------------------------------------- f.2 take cover

export function bTakeCover(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  switch (b.state) {
    case 'start':
      releaseCoverIfLeaving(ctx, n);
      if (arch(ctx, n).class === 'companion' && ctx.player) {
        // Companions shelter within 2.5–12 m of the player, out of his aim cone (k.1).
        const ce = ctx.data.cover.companion_extra;
        requestCover(ctx, n, 'companion', { center: ctx.player.pos, radius: ce.max_dist_from_player_m + 4, anchor: { pos: ctx.player.pos, min: ce.min_dist_from_player_m, max: ce.max_dist_from_player_m }, objective: { pos: ctx.player.pos, id: null } });
        bark(ctx, n, 'ai.companion.move_request');
      } else requestCover(ctx, n, n.role === 'rusher' && arch(ctx, n).cover_profile === 'rusher' ? 'rush' : 'normal', { radius: 12 });
      go(n, 'query');
      return;
    case 'query': {
      if (n.coverResult === -2) {
        if (b.t > 0.5) requestCover(ctx, n, 'normal', { radius: 12 });
        holdAndShoot(ctx, n);
        return;
      }
      if (n.coverResult === -1) {
        if (b.n['wide'] !== 1) {
          b.n['wide'] = 1;
          requestCover(ctx, n, 'normal', { radius: ctx.data.cover.scoring.candidate_radius_m });
          return;
        }
        go(n, 'nocover');
        return;
      }
      go(n, 'move');
      return;
    }
    case 'move': {
      const cp = currentCover(ctx, n);
      if (!cp) return go(n, 'start');
      const tp = targetPoint(ctx, n);
      const gait = playerAimingAt(ctx, n, 8, 0.5) || hdist(n.pos, cp.pos) > 6 ? 'sprint' : 'run';
      if (moveTo(ctx, n, cp.pos, gait, 0, 0.35)) go(n, 'settle');
      else if (tp && b.t > 0.4) face(ctx, n, tp);
      if (b.t > 12) go(n, 'start'); // stuck guard (nav owns real stuck handling)
      return;
    }
    case 'settle': {
      const cp = currentCover(ctx, n);
      stopMove(ctx, n);
      setStance(ctx, n, cp && cp.heightClass === 'high' ? 'stand' : 'crouch');
      setPeek(ctx, n, 'hide');
      const tp = targetPoint(ctx, n);
      if (tp) face(ctx, n, tp);
      if (b.t >= 0.3) {
        n.flags.inCover = true;
        n.coverSince = ctx.t;
        n.coverPenetrations = 0;
        if (n.stats.firstCoverAt < 0 && n.stats.engagedAt >= 0) n.stats.firstCoverAt = ctx.t;
        emit(ctx, 'ai.cover.settled', { npc: n.id, point: n.coverPoint, t: ctx.t });
        done(ctx, n);
      }
      return;
    }
    case 'nocover': {
      // No cover within 25 m: fire from where it stands, crouched, while a wider query re-runs every 1 s.
      holdAndShoot(ctx, n);
      if (b.t > 1) {
        b.n['wide'] = 1;
        requestCover(ctx, n, 'normal', { radius: ctx.data.cover.scoring.candidate_radius_m });
        go(n, 'query');
      }
      return;
    }
    default:
      // done: stay hidden, face the threat.
      holdHidden(ctx, n);
  }
}

function releaseCoverIfLeaving(ctx: AiContext, n: NpcState): void {
  n.flags.inCover = false;
  n.flags.peeking = false;
  void ctx;
}

function holdHidden(ctx: AiContext, n: NpcState): void {
  const tp = targetPoint(ctx, n);
  if (tp) face(ctx, n, tp);
}

/** Crouched firing from the current spot (no cover). */
export function holdAndShoot(ctx: AiContext, n: NpcState): void {
  setStance(ctx, n, 'crouch');
  if (n.target && arch(ctx, n).class !== 'civilian') peekCycle(ctx, n, false);
}

// ------------------------------------------------------------------------------------------------- f.3 / f.4

export function bPeekFire(ctx: AiContext, n: NpcState): void {
  if (!n.flags.inCover && n.beh.state === 'start' && currentCover(ctx, n)) {
    // Holding a reserved point but not settled (e.g. after a bound): settle first.
    const cp = currentCover(ctx, n)!;
    if (hdist(n.pos, cp.pos) > 0.8) {
      moveTo(ctx, n, cp.pos, 'run', 0, 0.35);
      return;
    }
    n.flags.inCover = true;
    n.coverSince = ctx.t;
  }
  if (n.beh.state === 'start') go(n, 'cycle');
  const finished = peekCycle(ctx, n, false);
  if (finished && n.beh.t > 0.5) {
    // After each cycle let the brain re-evaluate (reload, relocate, tokens).
    interrupt(ctx, n);
    if (magFrac(ctx, n) < 0.25) done(ctx, n);
  }
}

export function bSuppress(ctx: AiContext, n: NpcState): void {
  if (n.beh.state === 'start') go(n, 'cycle');
  peekCycle(ctx, n, true);
  if (n.beh.t > 6 && n.order !== 'suppress') done(ctx, n);
  if (magFrac(ctx, n) <= 0) done(ctx, n);
}

// ------------------------------------------------------------------------------------------------- f.10 reload

export function bReload(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const w = ctx.ports.weapons.state(n.id);
  if (b.state === 'start') {
    setPeek(ctx, n, 'hide');
    setStance(ctx, n, currentCover(ctx, n)?.heightClass === 'high' ? 'stand' : 'crouch');
    ctx.out.push({ k: 'reload', npc: n.id, slot: w.slot });
    n.flags.reloading = true;
    bark(ctx, n, 'ai.weapon.reload_started', { payload: { reload_s: w.reload_s } });
    go(n, 'reloading');
    return;
  }
  if (b.state === 'reloading') {
    const tp = targetPoint(ctx, n);
    if (tp) face(ctx, n, tp);
    if ((!w.reloading && w.magazine >= w.capacity && b.t > 0.1) || b.t > w.reload_s + 1.0) {
      n.flags.reloading = false;
      done(ctx, n);
    }
    // Cancels into firing only if the player appears within 6 m.
    if (ctx.player && hdist(n.pos, ctx.player.pos) < 6 && w.magazine > 0) {
      n.flags.reloading = false;
      done(ctx, n);
    }
  }
}

// ------------------------------------------------------------------------------------------------- f.5 advance (bounding)

export function bAdvance(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  switch (b.state) {
    case 'start': {
      n.wants = 'advance';
      const hook = bark(ctx, n, 'ai.move.request_cover', { immediate: true });
      b.n['delay'] = hook?.action_delay_after_bark_s ?? 0.6;
      go(n, 'request');
      return;
    }
    case 'request':
      holdHidden(ctx, n);
      if (b.t >= b.n['delay']! && n.tokens.advance) go(n, 'wait_open');
      else if (b.t > 4) abortAdvance(ctx, n);
      return;
    case 'wait_open':
      // Never move while aimed at (e.6): wait up to 1.5 s for the player's aim to leave.
      holdHidden(ctx, n);
      if (!playerAimingAt(ctx, n, ctx.cfg.boundWaitAimDeg, 0.1) || b.t >= ctx.cfg.boundWaitMax_s) {
        requestCover(ctx, n, 'advance');
        go(n, 'query');
      }
      return;
    case 'query':
      holdHidden(ctx, n);
      if (n.coverResult === -1) return abortAdvance(ctx, n);
      if (n.coverResult >= 0) {
        bark(ctx, n, 'ai.move.bound_started', { immediate: true });
        n.flags.inCover = false;
        go(n, 'bound');
      } else if (b.t > 1) abortAdvance(ctx, n);
      return;
    case 'bound': {
      const cp = currentCover(ctx, n);
      if (!cp) return abortAdvance(ctx, n);
      const hit = n.lastHitAt > n.intentSince;
      if (moveTo(ctx, n, cp.pos, hit ? 'run' : 'sprint', 0, 0.35)) go(n, 'settle');
      if (b.t > 8) go(n, 'settle');
      return;
    }
    case 'settle':
      stopMove(ctx, n);
      setStance(ctx, n, currentCover(ctx, n)?.heightClass === 'high' ? 'stand' : 'crouch');
      if (b.t >= 0.3) {
        n.flags.inCover = true;
        n.coverSince = ctx.t;
        n.wants = '';
        setToken(ctx, n, 'advance', false);
        if (n.order === 'advance') n.order = '';
        done(ctx, n);
      }
      return;
    default:
      holdHidden(ctx, n);
  }
}

function abortAdvance(ctx: AiContext, n: NpcState): void {
  n.wants = '';
  setToken(ctx, n, 'advance', false);
  if (n.order === 'advance') n.order = '';
  done(ctx, n);
}

// ------------------------------------------------------------------------------------------------- f.6 flank

export function bFlank(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const sq = ctx.squadById[n.squad];
  const fp = sq?.planData.flankPoint ?? null;
  if (!sq || !fp || sq.planData.flanker !== n.id) {
    if (b.state !== 'done') done(ctx, n);
    holdHidden(ctx, n);
    return;
  }
  switch (b.state) {
    case 'start':
      b.n['lock'] = 1; // the order bark leads the move by 1.0 s (no-cancel)
      go(n, 'bark_lead');
      return;
    case 'bark_lead':
      holdHidden(ctx, n);
      if (ctx.t >= sq.planData.startAt) {
        b.n['lock'] = 0;
        bark(ctx, n, 'ai.squad.flank_started', { refPos: fp, immediate: true });
        requestCover(ctx, n, 'flank', { center: fp, radius: 10 });
        n.flags.inCover = false;
        go(n, 'route');
      }
      return;
    case 'route':
      if (n.coverResult === -2 && b.t < 0.5) return;
      go(n, 'move');
      return;
    case 'move': {
      const cp = currentCover(ctx, n);
      const goal = cp ? cp.pos : fp;
      if (moveTo(ctx, n, goal, 'run', 1, 0.4, 2)) {
        n.flags.inCover = !!cp;
        if (cp) n.coverSince = ctx.t;
        ctx.st.stats.flanksExecuted++;
        emit(ctx, 'ai.squad.flank_executed', { npc: n.id, t: ctx.t });
        go(n, 'attack');
      }
      if (b.t > ctx.cfg.flankTimeout_s) done(ctx, n);
      return;
    }
    case 'attack':
      peekCycle(ctx, n, false);
      if (b.t >= 4) done(ctx, n);
      return;
    default:
      holdHidden(ctx, n);
  }
}

// ------------------------------------------------------------------------------------------------- f.9 rush with melee

export function bRush(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  const tp = targetPoint(ctx, n);
  if (!tp) return done(ctx, n);
  const a = arch(ctx, n);
  switch (b.state) {
    case 'start':
      n.wants = 'melee';
      go(n, 'await_token');
      return;
    case 'await_token':
      holdHidden(ctx, n);
      if (n.tokens.melee) {
        // f.9: never charge a player aiming at me within 5° and not reloading, unless I am a brute ("anyway").
        const brute = a.cover_profile === 'rusher' && a.combat.aggression >= 0.85;
        if (!brute && pl && playerAimingAt(ctx, n, ctx.cfg.rushAimBlockDeg, 0.2) && !pl.reloading) {
          if (b.t > 2) return endRush(ctx, n);
          return;
        }
        const hook = bark(ctx, n, 'ai.behaviour.rush_started', { immediate: true });
        b.n['lead'] = hook?.action_delay_after_bark_s ?? 0.5;
        b.n['lock'] = 1;
        n.flags.inCover = false;
        go(n, 'bark');
      } else if (b.t > 2.5) endRush(ctx, n);
      return;
    case 'bark':
      face(ctx, n, tp);
      if (b.t >= (b.n['lead'] ?? 0.5)) {
        b.n['lock'] = 0;
        go(n, 'charge');
      }
      return;
    case 'charge': {
      const d = hdist(n.pos, tp);
      if (d <= 2) return go(n, 'contact');
      // Stagger (>= 25 damage) -> 50% abort.
      if (n.lastHitAt > n.intentSince && ctx.t < n.noFireUntil && b.n['staggerRolled'] !== 1) {
        b.n['staggerRolled'] = 1;
        if (u(ctx, n) < ctx.cfg.rushAbortStaggerP) return endRush(ctx, n);
      }
      // Zigzag ±1 m at 1 Hz.
      const dir = hdir(n.pos, tp);
      const zig = Math.sin(ctx.t * Math.PI * 2) >= 0 ? 1 : -1;
      const goal = { x: tp.x - dir.z * zig, y: tp.y, z: tp.z + dir.x * zig };
      moveTo(ctx, n, goal, 'sprint', 1, 1.5);
      if (b.t > 4) endRush(ctx, n);
      return;
    }
    case 'contact': {
      face(ctx, n, tp);
      const w = ctx.ports.weapons.state(n.id);
      const def = w.weaponId ? ctx.data.weaponById[w.weaponId] : null;
      if (def?.category === 'shotgun' && canFire(ctx, n) && n.target) {
        fireAt(ctx, n, n.target, { contact: true, telegraphDone: n.tokens.fire });
      } else if (n.target) {
        telegraph(ctx, n, 'haymaker', 0.35, n.target);
        ctx.out.push({ k: 'melee', npc: n.id, targetId: n.target, move: 'haymaker' });
      }
      go(n, 'recover');
      return;
    }
    case 'recover':
      n.flags.telegraphing = false;
      if (b.t >= 1.0) endRush(ctx, n);
      return;
    default:
      holdHidden(ctx, n);
  }
}

function endRush(ctx: AiContext, n: NpcState): void {
  n.wants = '';
  setToken(ctx, n, 'melee', false);
  if (n.order === 'rush_melee') n.order = '';
  done(ctx, n);
}

// ------------------------------------------------------------------------------------------------- f.11 throw dynamite

export function bThrow(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  const sq = ctx.squadById[n.squad];
  const a = arch(ctx, n);
  const item = a.loadout.thrown?.id ?? 'territory_blasting_stick';
  switch (b.state) {
    case 'start': {
      const s = targetSlot(n);
      const target = pl && n.target === pl.id ? { ...pl.pos } : s ? { ...s.lkp } : null;
      if (!target || !n.tokens.throw) return endThrow(ctx, n);
      if (hdist(n.pos, target) < ctx.cfg.dynamiteNoSelf_m) return endThrow(ctx, n);
      for (const m of ctx.st.npcs) if (m !== n && activeNpc(m) && m.faction === n.faction && hdist(m.pos, target) < ctx.cfg.dynamiteNoAlly_m) return endThrow(ctx, n);
      b.v['target'] = target;
      const fuse = ctx.data.weaponById[item]?.thrown?.fuse_s ?? 3.5;
      b.n['fuse'] = fuse;
      ctx.out.push({ k: 'light_fuse', npc: n.id, item, fuse_s: fuse });
      telegraph(ctx, n, item.includes('firebomb') ? 'hiccup' : 'fuse', ctx.cfg.dynamiteLight_s + ctx.cfg.dynamiteWindup_s + (item.includes('firebomb') ? 0.4 : 0), n.target);
      bark(ctx, n, 'ai.behaviour.explosive_lit', { refPos: target, immediate: true, payload: { item, target } });
      b.n['lock'] = 1; // no-cancel from the match strike (f.11)
      go(n, 'light');
      return;
    }
    case 'light':
      face(ctx, n, b.v['target']!);
      if (b.t >= ctx.cfg.dynamiteLight_s + (item.includes('firebomb') ? 0.4 : 0)) {
        setStance(ctx, n, 'stand');
        setPeek(ctx, n, 'stand');
        go(n, 'windup');
      }
      return;
    case 'windup':
      face(ctx, n, b.v['target']!);
      if (b.t >= ctx.cfg.dynamiteWindup_s) go(n, 'throw');
      return;
    case 'throw': {
      const target = b.v['target']!;
      const [e0, e1] = ctx.cfg.dynamiteLandErr_m;
      let land = target;
      for (let k = 0; k < 6; k++) {
        const ang = u(ctx, n) * Math.PI * 2;
        const r = e0 + (e1 - e0) * u(ctx, n);
        const cand = { x: target.x + Math.cos(ang) * r, y: target.y, z: target.z + Math.sin(ang) * r };
        // Never lands within 1.5 m of an ally.
        if (!ctx.st.npcs.some((m) => m !== n && activeNpc(m) && m.faction === n.faction && hdist(m.pos, cand) < 1.5)) {
          land = cand;
          break;
        }
      }
      const flight = hdist(n.pos, land) / 12 + 0.3;
      const elapsed = ctx.cfg.dynamiteLight_s + ctx.cfg.dynamiteWindup_s;
      const nominal = (b.n['fuse'] ?? 3.5) - elapsed;
      // The thrower cooks so landing-to-blast is never less than the preset minimum (F12).
      const fuseLeft = Math.max(nominal, flight + ctx.preset.dynamite_min_land_to_blast_s);
      const origin = { x: n.pos.x, y: n.pos.y + 1.9, z: n.pos.z };
      ctx.out.push({ k: 'throw', npc: n.id, item, target: land, origin, fuse_s: fuseLeft, lethal: true });
      n.thrownLeft = Math.max(0, n.thrownLeft - 1);
      const radius = item.includes('firebomb') ? (ctx.data.cover.scoring.danger_radius_m['firebomb_pool'] ?? 3.5) : (ctx.data.cover.scoring.danger_radius_m['dynamite_landing'] ?? 5.5);
      ctx.st.dangers.push({ pos: land, radius, until: ctx.t + fuseLeft + (item.includes('firebomb') ? 8 : 0.2), kind: item.includes('firebomb') ? 'firebomb' : 'dynamite' });
      ctx.st.stats.dynamiteThrows++;
      emit(ctx, 'ai.behaviour.explosive_thrown', { npc: n.id, item, target: land, fuse_s: fuseLeft, flight_s: flight, landToBlast_s: fuseLeft - flight, t: ctx.t });
      if (sq) sq.lastThrowAt = ctx.t;
      b.n['lock'] = 0;
      endThrow(ctx, n);
      return;
    }
    default:
      holdHidden(ctx, n);
  }
}

function endThrow(ctx: AiContext, n: NpcState): void {
  setToken(ctx, n, 'throw', false);
  n.flags.telegraphing = false;
  if (n.order === 'throw_explosive') n.order = '';
  done(ctx, n);
}

// ------------------------------------------------------------------------------------------------- f.7 retreat, f.8 regroup

export function bRetreat(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  switch (b.state) {
    case 'start':
      n.flags.inCover = false;
      requestCover(ctx, n, 'retreat');
      go(n, 'query');
      return;
    case 'query':
      if (n.coverResult === -2) return;
      if (n.coverResult === -1) {
        // No cover farther back: move 12 m straight away from the threat.
        const s = targetSlot(n);
        const away = s ? hdir(s.lkp, n.pos) : { x: 0, z: 1 };
        b.v['goal'] = { x: n.pos.x + away.x * 12, y: n.pos.y, z: n.pos.z + away.z * 12 };
      }
      go(n, 'move');
      return;
    case 'move': {
      const cp = currentCover(ctx, n);
      const goal = b.v['goal'] ?? cp?.pos;
      if (!goal) return done(ctx, n);
      if (moveTo(ctx, n, goal, 'run', 0, 0.4, 1.5) || b.t > 10) go(n, 'settle');
      return;
    }
    case 'settle':
      stopMove(ctx, n);
      setStance(ctx, n, 'crouch');
      if (b.t >= 0.3) {
        n.flags.inCover = n.coverPoint >= 0 && !b.v['goal'];
        n.coverSince = ctx.t;
        if (n.order === 'retreat') n.order = 'suppress';
        done(ctx, n);
      }
      return;
    default:
      holdHidden(ctx, n);
  }
}

export function bRegroup(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const sq = ctx.squadById[n.squad];
  const rally = sq?.rally ?? n.home;
  switch (b.state) {
    case 'start':
      n.flags.inCover = false;
      releaseCover(ctx, n);
      go(n, 'move');
      return;
    case 'move':
      if (moveTo(ctx, n, rally, 'run', 2, 3) || b.t > 15) go(n, 'settle');
      return;
    case 'settle':
      stopMove(ctx, n);
      setStance(ctx, n, 'crouch');
      if (b.t >= 3) {
        if (sq) for (const m of squadMembers(ctx, sq)) if (activeNpc(m) && hdist(m.pos, rally) < 8) addMorale(ctx, m, 10);
        if (n.order === 'regroup') n.order = '';
        done(ctx, n);
      }
      return;
    default:
      holdHidden(ctx, n);
  }
}

// ------------------------------------------------------------------------------------------------- f.14 flee, f.15 surrender

export function bFlee(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  const s = targetSlot(n);
  const threat = s ? s.lkp : pl ? pl.pos : n.home;
  if (b.state === 'start') {
    n.flags.inCover = false;
    releaseCover(ctx, n);
    bark(ctx, n, 'ai.state.flee');
    const w = ctx.ports.weapons.state(n.id);
    const def = w.weaponId ? ctx.data.weaponById[w.weaponId] : null;
    if (def && def.category !== 'sidearm' && u(ctx, n) < 0.5) ctx.out.push({ k: 'drop_weapon', npc: n.id });
    n.mode = 'fleeing';
    n.modeSince = ctx.t;
    go(n, 'run');
  }
  const fd = ctx.ports.nav.fleeDirection(n.pos, threat) ?? hdir(threat, n.pos);
  const goal = { x: n.pos.x + fd.x * 20, y: n.pos.y, z: n.pos.z + fd.z * 20 };
  moveTo(ctx, n, goal, 'sprint', 3, 1);
  const d = pl ? hdist(n.pos, pl.pos) : 1e9;
  const quiet = ctx.t - Math.max(n.lastHitAt, n.lastNearMissAt) > 10;
  const sq = ctx.squadById[n.squad];
  if (d > 60 && quiet && sq && sq.plan !== 'rout' && squadMembers(ctx, sq).some((m) => activeNpc(m) && m.intent !== 'flee' && m !== n) && n.morale > 30) {
    n.mode = 'can_rally';
    interrupt(ctx, n);
  }
  if (d > 90 || b.t > 40) {
    n.flags.fled = true;
    stopMove(ctx, n);
    emit(ctx, 'ai.npc.fled', { npc: n.id, t: ctx.t });
  }
}

export function bSurrender(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const a = arch(ctx, n);
  if (b.state === 'start') {
    stopMove(ctx, n);
    releaseCover(ctx, n);
    setStance(ctx, n, 'hands_up');
    ctx.out.push({ k: 'drop_weapon', npc: n.id });
    if (!n.flags.hatLost && u(ctx, n) < 0.5) anim(ctx, n, 'hat_falls', 0.5);
    n.flags.surrendered = true;
    setToken(ctx, n, 'fire', false);
    bark(ctx, n, 'ai.state.surrender', { payload: { fake: a.combat.fake_surrender } });
    if (a.combat.fake_surrender) anim(ctx, n, 'hand_at_hip', 999);
    go(n, 'hands_up');
    return;
  }
  // Fake surrender (f.15): re-arm only if the player looks away (> 60°) for 3 s within 15 m. Never on the easiest preset.
  if (a.combat.fake_surrender && !isEasiestPreset(ctx) && ctx.player) {
    const pl = ctx.player;
    const away = !playerAimingAt(ctx, n, 60, 0.05);
    const near = hdist(n.pos, pl.pos) <= 15;
    b.n['awayFor'] = away && near ? (b.n['awayFor'] ?? 0) + ctx.dt : 0;
    if (b.n['awayFor']! >= 3) {
      n.flags.surrendered = false;
      n.morale = Math.max(n.morale, 30);
      emit(ctx, 'ai.state.fake_surrender_rearm', { npc: n.id, t: ctx.t });
      startIntent(ctx, n, 'take_cover');
    }
  }
}

/** The easiest preset in the data (fewest fire tokens; ties by lowest hit cap). No preset id is hard-coded. */
export function isEasiestPreset(ctx: AiContext): boolean {
  return presetRank(ctx) === 0;
}

/** Rank of the active preset by difficulty (0 = easiest), from the data. */
export function presetRank(ctx: AiContext): number {
  const ps = [...ctx.data.difficulty.presets].sort((a, b) => a.tokens.fire - b.tokens.fire || a.p_hit_cap - b.p_hit_cap);
  return ps.findIndex((p) => p.id === ctx.preset.id);
}

// ------------------------------------------------------------------------------------------------- f.16 drag a wounded friend

export function bDrag(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const ally = ctx.npcById[b.s['ally'] ?? ''] ?? null;
  switch (b.state) {
    case 'start': {
      let best: NpcState | null = null;
      for (const m of ctx.st.npcs) if (m !== n && m.squad === n.squad && aliveNpc(m) && m.flags.downed && !m.flags.stabilised && hdist(m.pos, n.pos) <= 10) best = best && hdist(best.pos, n.pos) < hdist(m.pos, n.pos) ? best : m;
      if (!best) return done(ctx, n);
      b.s['ally'] = best.id;
      const hook = bark(ctx, n, 'ai.behaviour.drag_started', { immediate: true });
      b.n['lead'] = hook?.action_delay_after_bark_s ?? 0.4;
      n.flags.inCover = false;
      go(n, 'bark');
      return;
    }
    case 'bark':
      if (b.t >= (b.n['lead'] ?? 0.4)) go(n, 'go');
      return;
    case 'go':
      if (!ally || !ally.flags.downed || ally.flags.dead) return done(ctx, n);
      if (n.lastHitAt > n.intentSince) return done(ctx, n);
      if (moveTo(ctx, n, ally.pos, 'run', 0, 1.0)) go(n, 'grab');
      return;
    case 'grab':
      if (b.t === 0) ctx.out.push({ k: 'interact', npc: n.id, what: 'drag', targetId: ally?.id ?? null });
      if (b.t >= 0.6) {
        // Nearest cover within 8 m.
        let best: CoverPoint | null = null;
        for (const c of ctx.ports.cover.near(n.pos, ctx.cfg.dragMax_m)) if (!best || hdist(c.pos, n.pos) < hdist(best.pos, n.pos)) best = c;
        b.v['goal'] = best ? best.pos : n.pos;
        go(n, 'drag');
      }
      return;
    case 'drag': {
      if (!ally || ally.flags.dead) return done(ctx, n);
      if (n.lastHitAt > n.intentSince) return done(ctx, n);
      const arrived = moveTo(ctx, n, b.v['goal']!, 'drag', 0, 0.6);
      if (arrived || b.t > ctx.cfg.dragMax_m / ctx.cfg.dragSpeed_mps + 2) {
        ally.flags.stabilised = true;
        emit(ctx, 'ai.behaviour.drag_done', { npc: n.id, ally: ally.id, t: ctx.t });
        const sq = ctx.squadById[n.squad];
        if (sq) for (const m of squadMembers(ctx, sq)) if (activeNpc(m)) addMorale(ctx, m, ctx.data.squads.morale.ai_additions['ally_dragged_to_safety_in_view'] ?? 10);
        done(ctx, n);
      }
      return;
    }
    default:
      holdHidden(ctx, n);
  }
}

// ------------------------------------------------------------------------------------------------- f.12 investigate, f.13 search

export function bInvestigate(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const s = targetSlot(n) ?? n.memory.find((m) => m.awareness >= 30) ?? null;
  switch (b.state) {
    case 'start':
      if (!s) return done(ctx, n);
      b.v['goal'] = { ...s.lkp };
      go(n, 'walk');
      return;
    case 'walk':
      aimAt(ctx, n, b.v['goal']!, n.awarenessState === 'alerted');
      if (moveTo(ctx, n, b.v['goal']!, 'walk', 2, 1.5) || b.t > 20) go(n, 'look');
      return;
    case 'look':
      face(ctx, n, { x: n.pos.x + Math.sin(b.t * 2), y: n.pos.y, z: n.pos.z + Math.cos(b.t * 2) });
      if (b.t >= 3) go(n, 'return');
      return;
    case 'return':
      if (moveTo(ctx, n, n.home, 'walk', 4, 1.5) || b.t > 30) done(ctx, n);
      return;
    default:
      return;
  }
}

export function bSearch(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const s = targetSlot(n) ?? n.memory.find((m) => m.threat > 0) ?? null;
  if (!s) return done(ctx, n);
  const mem = ctx.data.perception.memory;
  switch (b.state) {
    case 'start': {
      b.n['until'] = ctx.t + between(ctx, n, mem.search_duration_s[0], mem.search_duration_s[1]);
      b.n['radius'] = mem.search_radius_m.start;
      b.n['visited'] = 0;
      go(n, 'pick');
      return;
    }
    case 'pick': {
      const sector = (b.n['sector'] ?? 0) % 4;
      const r = Math.min(mem.search_radius_m.end, b.n['radius']!);
      // Hide points in this searcher's 90° sector around the LKP, ordered by distance from the LKP.
      const pts = ctx.ports.cover
        .near(s.lkp, r)
        .filter((c) => {
          const ang = Math.atan2(c.pos.z - s.lkp.z, c.pos.x - s.lkp.x);
          const sec = Math.floor(((ang + Math.PI) / (Math.PI / 2)) % 4);
          return sec === sector;
        })
        .sort((p, q) => hdist(p.pos, s.lkp) - hdist(q.pos, s.lkp) || p.id - q.id);
      const idx = b.n['visited']!;
      if (idx < pts.length) {
        b.v['goal'] = pts[idx]!.pos;
        b.n['visited'] = idx + 1;
      } else {
        b.n['radius'] = r + 5;
        b.n['visited'] = 0;
        b.v['goal'] = { x: s.lkp.x + (u(ctx, n) - 0.5) * r, y: s.lkp.y, z: s.lkp.z + (u(ctx, n) - 0.5) * r };
      }
      go(n, 'sweep');
      return;
    }
    case 'sweep':
      aimAt(ctx, n, b.v['goal']!, true);
      if (moveTo(ctx, n, b.v['goal']!, 'walk', 2, 1.0) || b.t > 15) go(n, 'peek_corner');
      if (ctx.t > b.n['until']!) end();
      return;
    case 'peek_corner':
      if (b.t >= 1.0) go(n, 'pick');
      return;
    default:
      return;
  }
  function end(): void {
    if (n.order === 'search') n.order = '';
    for (const m of n.memory) if (m.awareness < 100) m.threat = Math.min(m.threat, 0.5);
    done(ctx, n);
  }
}

// ------------------------------------------------------------------------------------------------- i.5 hat, i.3 pick up weapon

export function bRetrieveHat(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  if (!n.hatPos) return done(ctx, n);
  switch (b.state) {
    case 'start':
      n.flags.inCover = false;
      go(n, 'walk');
      return;
    case 'walk':
      if (moveTo(ctx, n, n.hatPos, 'walk', 3, 0.6) || b.t > 10) go(n, 'bend');
      return;
    case 'bend':
      if (b.t === 0) anim(ctx, n, 'pick_up_hat', 1.2);
      if (b.t >= 0.8 + 0.4) {
        ctx.out.push({ k: 'interact', npc: n.id, what: 'pick_up_hat', targetId: null });
        n.flags.hatLost = false;
        n.hatPos = null;
        done(ctx, n);
      }
      return;
    default:
      return;
  }
}

export function bPickUpWeapon(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  if (!n.weaponPos) return done(ctx, n);
  if (b.state === 'start') go(n, 'run');
  if (b.state === 'run' && (moveTo(ctx, n, n.weaponPos, 'sprint', 0, 0.6) || b.t > 4)) go(n, 'pick');
  if (b.state === 'pick') {
    if (b.t === 0) ctx.out.push({ k: 'pick_up', npc: n.id, at: n.weaponPos });
    if (b.t >= 0.5) {
      n.flags.disarmed = false;
      n.weaponPos = null;
      done(ctx, n);
    }
  }
}

// ------------------------------------------------------------------------------------------------- idle (tells)

export function bIdle(ctx: AiContext, n: NpcState): void {
  // c.2 readable tells: 30 head turn, 50 step toward and hand to holster, 70 weapon up.
  let best: MemorySlot | null = null;
  for (const s of n.memory) if (s.awareness >= 30 && (!best || s.awareness > best.awareness)) best = s;
  const aw = best ? best.awareness : n.alarm;
  if (best && aw >= 30) face(ctx, n, best.lkp);
  if (best && aw >= 50 && n.beh.n['stepped'] !== 1) {
    n.beh.n['stepped'] = 1;
    anim(ctx, n, 'hand_to_holster', 1.0);
    const d = hdir(n.pos, best.lkp);
    ctx.out.push({ k: 'move', npc: n.id, to: { x: n.pos.x + d.x * 0.7, y: n.pos.y, z: n.pos.z + d.z * 0.7 }, gait: 'walk' });
  }
  if (best && aw >= 70) aimAt(ctx, n, { x: best.lkp.x, y: best.lkp.y + 1.2, z: best.lkp.z }, true);
  if (n.beh.state === 'start') {
    stopMove(ctx, n);
    go(n, 'idle');
  }
}
