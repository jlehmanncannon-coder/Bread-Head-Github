/**
 * The remaining combat behaviours: sniper overwatch and the sniper duel (f.18), mounted ride-by and charge (f.17),
 * holding a post when defending a building or train (f.19, f.20), the ambush (f.21), the boss last stand (f.22),
 * and the downed crawl (i.4).
 */
import { aimAt, anim, canFire, face, fireAt, moveTo, playerAimingAt, setPeek, setStance, stopMove, telegraph, u } from './act';
import { bark } from './barks';
import { go, holdAndShoot, peekCycle, presetRank, targetSlot, targetVisible, telegraphLength } from './behaviours';
import { startIntent } from './brain';
import { aliveNpc, arch, emit, type AiContext } from './context';
import { dcos, dsin, hdir, hdist } from './detMath';
import { interrupt } from './perception';
import { releaseCover, requestCover } from './tactical';
import type { NpcState } from './types';

function finish(ctx: AiContext, n: NpcState): void {
  go(n, 'done');
  n.beh.n['lock'] = 0;
  n.flags.telegraphing = false;
  interrupt(ctx, n);
}

// ------------------------------------------------------------------------------------------------- f.18 sniper

export function bSniper(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  const s = targetSlot(n);
  if (!s || !n.target) return finish(ctx, n);
  const tp = { x: s.lkp.x, y: s.lkp.y + 1.2, z: s.lkp.z };
  const d = hdist(n.pos, s.lkp);
  switch (b.state) {
    case 'start':
      requestCover(ctx, n, 'sniper', { profile: 'marksman', radius: 40 });
      go(n, 'post');
      return;
    case 'post': {
      if (n.coverResult === -2 && b.t < 1) return;
      const cp = n.coverPoint >= 0 ? ctx.ports.cover.get(n.coverPoint) : null;
      if (!cp || moveTo(ctx, n, cp.pos, 'run', 0, 0.4) || b.t > 15) {
        n.flags.inCover = !!cp;
        n.coverSince = ctx.t;
        b.n['shots'] = 0;
        n.nearMissCount = 0;
        go(n, 'overwatch');
      }
      return;
    }
    case 'overwatch': {
      face(ctx, n, tp);
      setStance(ctx, n, 'crouch');
      // Scanning glint whenever facing the player inside 150 m (gunplay K.4); 1 Hz pulse.
      if (pl && d <= 150 && Math.floor(ctx.t) !== Math.floor(ctx.t - ctx.dt)) ctx.out.push({ k: 'telegraph', npc: n.id, kind: 'glint', duration_s: 0.2, targetId: n.target });
      // Sniper duel: the player's scope glint (proposal A12) seen inside the cone -> 50% duck, 50% shortened glint and fire.
      if (pl && pl.scoped && pl.ads && d <= 150 && ctx.ports.env.light() === 'day' && playerAimingAt(ctx, n, 3, 0.1) && b.n['duelRolled'] !== 1) {
        b.n['duelRolled'] = 1;
        bark(ctx, n, 'ai.perception.player_glint_seen');
        if (u(ctx, n) < 0.5) return go(n, 'duck');
        b.n['short'] = 1;
        return go(n, 'aim');
      }
      if (targetVisible(ctx, n) && canFire(ctx, n) && b.t > 0.5) go(n, 'aim');
      if ((b.n['shots'] ?? 0) >= ctx.cfg.sniperRelocateShots || n.nearMissCount >= ctx.cfg.sniperRelocateNearMisses) go(n, 'relocate');
      return;
    }
    case 'duck':
      setPeek(ctx, n, 'hide');
      if (b.t >= 1.5) {
        b.n['duelRolled'] = 0;
        go(n, 'overwatch');
      }
      return;
    case 'aim': {
      const tg = b.n['short'] === 1 ? { kind: 'glint' as const, s: 0.6 } : telegraphLength(ctx, n, d);
      if (b.t === 0) {
        setPeek(ctx, n, 'up');
        if (n.tokens.fire || n.target !== pl?.id) telegraph(ctx, n, tg.kind, tg.s, n.target);
        b.n['lock'] = 1;
      }
      aimAt(ctx, n, tp, true);
      if (b.t >= tg.s) {
        b.n['lock'] = 0;
        n.flags.telegraphing = false;
        if (canFire(ctx, n)) {
          fireAt(ctx, n, n.target, { telegraphDone: n.tokens.fire || n.target !== pl?.id });
          b.n['shots'] = (b.n['shots'] ?? 0) + 1;
        }
        b.n['short'] = 0;
        go(n, 'reload');
      }
      return;
    }
    case 'reload': {
      setPeek(ctx, n, 'hide');
      const w = ctx.ports.weapons.state(n.id);
      if (b.t === 0 && w.magazine <= 0) ctx.out.push({ k: 'reload', npc: n.id, slot: w.slot });
      if ((w.magazine > 0 && !w.reloading && b.t > 0.3) || b.t > w.reload_s + 0.5) go(n, 'overwatch');
      return;
    }
    case 'relocate': {
      // Move to another post 20–60 m away (visible crouched run).
      if (b.t === 0) {
        const away = hdir(s.lkp, n.pos);
        const side = u(ctx, n) < 0.5 ? -1 : 1;
        const dist = 20 + 40 * u(ctx, n);
        releaseCover(ctx, n);
        requestCover(ctx, n, 'sniper', { profile: 'marksman', center: { x: n.pos.x - away.z * side * dist, y: n.pos.y, z: n.pos.z + away.x * side * dist }, radius: 20 });
        emit(ctx, 'ai.sniper.relocate', { npc: n.id, t: ctx.t });
      }
      if (b.t > 0.2) go(n, 'post');
      return;
    }
    default:
      return;
  }
}

// ------------------------------------------------------------------------------------------------- f.17 mounted

export function bRideBy(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const s = targetSlot(n);
  if (!s || !n.target) return finish(ctx, n);
  const P = s.lkp;
  switch (b.state) {
    case 'start': {
      // Line up: a pass line parallel to the player, offset 8–12 m, starting 40–60 m away.
      const [o0, o1] = ctx.cfg.ridebyOffset_m;
      const off = (o0 + (o1 - o0) * u(ctx, n)) * ((b.n['passes'] ?? 0) % 2 === 0 ? 1 : -1);
      const toMe = hdir(P, n.pos);
      const along = { x: -toMe.z, z: toMe.x };
      const startD = 40 + 20 * u(ctx, n);
      b.v['a'] = { x: P.x + toMe.x * off + along.x * -startD * 0.2, y: P.y, z: P.z + toMe.z * off + along.z * -startD * 0.2 };
      b.v['end'] = { x: P.x + toMe.x * off - along.x * startD, y: P.y, z: P.z + toMe.z * off - along.z * startD };
      b.v['start'] = { x: P.x + toMe.x * off + along.x * startD, y: P.y, z: P.z + toMe.z * off + along.z * startD };
      go(n, 'approach');
      return;
    }
    case 'approach': {
      ctx.out.push({ k: 'ride', npc: n.id, to: b.v['end']!, gait: 'gallop' });
      const lateral = hdist(n.pos, P);
      // Fire window: lateral range under 15 m, shots only at the stride apex (gunplay E.7).
      const apex = (ctx.t * 2.2) % 1 < 0.08;
      if (lateral < ctx.cfg.ridebyFireLateral_m && apex && canFire(ctx, n)) {
        face(ctx, n, { x: P.x, y: P.y + 1.2, z: P.z });
        fireAt(ctx, n, n.target, { strideApex: true, telegraphDone: n.tokens.fire && (b.n['tg'] ?? 0) === 1 });
        b.n['shotsFired'] = (b.n['shotsFired'] ?? 0) + 1;
      } else if (lateral < 25 && (b.n['tg'] ?? 0) === 0 && n.tokens.fire) {
        telegraph(ctx, n, 'raise', ctx.preset.gunplay_mirror.telegraph_s, n.target);
        b.n['tg'] = 1;
      }
      if (hdist(n.pos, b.v['end']!) < 6 || b.t > 20) {
        b.n['passes'] = (b.n['passes'] ?? 0) + 1;
        n.flags.telegraphing = false;
        b.n['tg'] = 0;
        if (b.n['passes']! >= ctx.cfg.ridebyPasses || n.hp < n.hpMax * 0.5) return go(n, 'dismount');
        go(n, 'start');
      }
      return;
    }
    case 'dismount':
      ctx.out.push({ k: 'dismount', npc: n.id });
      n.flags.mounted = false;
      startIntent(ctx, n, 'take_cover');
      return;
    default:
      return;
  }
}

export function bCharge(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const s = targetSlot(n);
  const pl = ctx.player;
  if (!s || !n.target) return finish(ctx, n);
  switch (b.state) {
    case 'start': {
      bark(ctx, n, 'ai.behaviour.rush_started', { immediate: true });
      b.n['lock'] = 1;
      go(n, 'lead');
      return;
    }
    case 'lead':
      face(ctx, n, s.lkp);
      if (b.t >= 1.0) {
        b.n['lock'] = 0;
        go(n, 'gallop');
      }
      return;
    case 'gallop': {
      ctx.out.push({ k: 'ride', npc: n.id, to: s.lkp, gait: 'gallop' });
      const d = hdist(n.pos, s.lkp);
      if ((ctx.t * 2.2) % 1 < 0.08 && canFire(ctx, n)) fireAt(ctx, n, n.target, { strideApex: true, telegraphDone: false });
      // Break off at 6 m if the player is behind cover taller than 1.2 m (the horse refuses).
      if (d < 6 && pl && pl.coverState !== 'none') return go(n, 'break');
      if (d < 2 || b.t > 10) return go(n, 'break');
      return;
    }
    case 'break': {
      const away = hdir(s.lkp, n.pos);
      ctx.out.push({ k: 'ride', npc: n.id, to: { x: n.pos.x + away.x * 30, y: n.pos.y, z: n.pos.z + away.z * 30 }, gait: 'canter' });
      if (b.t > 3) finish(ctx, n);
      return;
    }
    default:
      return;
  }
}

// ------------------------------------------------------------------------------------------------- f.19 / f.20 hold a post

export function bHoldPost(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const sq = ctx.squadById[n.squad];
  const objective = n.post ?? n.home;
  switch (b.state) {
    case 'start':
      requestCover(ctx, n, 'anchor', { center: objective, radius: 15, objective: { pos: objective, id: sq?.behaviourContext ? `${sq.behaviourContext}:${sq.id}` : null }, profile: 'anchor' });
      // The anchor nearest a door closes it on alarm (f.19.3).
      if (b.n['doors'] !== 1 && sq?.behaviourContext === 'defend_building') {
        b.n['doors'] = 1;
        ctx.out.push({ k: 'interact', npc: n.id, what: 'close_door', targetId: null });
      }
      go(n, 'claim');
      return;
    case 'claim': {
      if (n.coverResult === -2 && b.t < 1) return;
      const cp = n.coverPoint >= 0 ? ctx.ports.cover.get(n.coverPoint) : null;
      if (!cp || moveTo(ctx, n, cp.pos, 'run', 0, 0.4) || b.t > 10) {
        n.flags.inCover = !!cp;
        n.coverSince = ctx.t;
        go(n, 'hold');
      }
      return;
    }
    case 'hold':
      if (n.target) peekCycle(ctx, n, false);
      return;
    default:
      return;
  }
}

// ------------------------------------------------------------------------------------------------- f.21 ambush

export function bAmbush(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  const sq = ctx.squadById[n.squad];
  const zone = n.post!;
  switch (b.state) {
    case 'start':
      setStance(ctx, n, 'crouch');
      stopMove(ctx, n);
      go(n, 'set');
      return;
    case 'set': {
      setPeek(ctx, n, 'hide');
      if (!pl) return;
      const d = hdist(pl.pos, zone);
      const speed = Math.max(1, Math.sqrt(pl.vel.x * pl.vel.x + pl.vel.z * pl.vel.z));
      const killR = 8;
      // The 3 s tell before the trigger (systems rule): glint, spurs, whinny, smoke.
      if (b.n['told'] !== 1 && (d - killR) / speed <= 3) {
        b.n['told'] = 1;
        anim(ctx, n, 'ambush_tell', 3);
        emit(ctx, 'ai.ambush.tell', { npc: n.id, squad: n.squad, t: ctx.t });
      }
      const detected = n.seenByPlayer;
      if ((sq && sq.openingDoneAt > 0) || d <= killR || detected) {
        if (sq && sq.openingDoneAt <= 0) {
          sq.openingDoneAt = ctx.t;
          emit(ctx, 'ai.ambush.trigger', { squad: sq.id, t: ctx.t });
        }
        bark(ctx, n, 'ai.perception.first_contact');
        go(n, 'volley');
      }
      return;
    }
    case 'volley': {
      // Opening volley: near-miss drama shots only, for 1.2 s; never damage on any preset.
      setPeek(ctx, n, 'up');
      if (n.target && canFire(ctx, n) && b.t > 0.1 + 0.3 * ((n.slot % 4) / 4)) fireAt(ctx, n, n.target, { forceMode: 'drama', telegraphDone: false });
      if (b.t >= ctx.cfg.ambushVolley_s) {
        n.mode = 'ambush_done';
        finish(ctx, n);
      }
      return;
    }
    default:
      return;
  }
}

// ------------------------------------------------------------------------------------------------- f.22 last stand

export function bLastStand(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const s = targetSlot(n);
  if (!s || !n.target) return finish(ctx, n);
  if (b.state === 'start') {
    bark(ctx, n, 'ai.squad.taunt_window', { immediate: true });
    emit(ctx, 'ai.last_stand', { npc: n.id, t: ctx.t });
    releaseCover(ctx, n);
    setStance(ctx, n, 'stand');
    go(n, 'walk');
  }
  if (b.state === 'walk') {
    moveTo(ctx, n, s.lkp, 'walk', 1, 3);
    face(ctx, n, s.lkp);
    // Telegraph ×1.5 and hit-intent interval −30% are applied in telegraphLength / fireAt for this intent.
    if (b.s['cyc'] === undefined) b.s['cyc'] = 'acquire';
    peekCycle(ctx, n, false);
    if (b.t >= ctx.cfg.lastStandMax_s) {
      n.mode = 'last_stand_done';
      startIntent(ctx, n, 'take_cover');
    }
  }
}

// ------------------------------------------------------------------------------------------------- i.4 downed crawl

export function bCrawl(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const a = arch(ctx, n);
  if (!aliveNpc(n)) return;
  if (b.state === 'start') {
    setStance(ctx, n, 'prone');
    anim(ctx, n, 'downed_arm_up', 999);
    releaseCover(ctx, n);
    // 40% toss the gun and surrender (gunplay).
    b.n['toss'] = a.combat.can_surrender && u(ctx, n) < 0.4 ? 1 : 0;
    let best = null as null | { x: number; y: number; z: number };
    for (const c of ctx.ports.cover.near(n.pos, 4.8)) if (!best || hdist(c.pos, n.pos) < hdist(best, n.pos)) best = c.pos;
    b.v['goal'] = best ?? n.pos;
    go(n, 'crawl');
  }
  if (b.n['toss'] === 1 && b.t > 0.6 && b.n['tossed'] !== 1) {
    b.n['tossed'] = 1;
    ctx.out.push({ k: 'drop_weapon', npc: n.id });
    n.flags.surrendered = true;
    bark(ctx, n, 'ai.state.surrender');
    emit(ctx, 'ai.state.surrender', { npc: n.id, t: ctx.t, downed: true });
  }
  if (b.state === 'crawl') {
    moveTo(ctx, n, b.v['goal']!, 'crawl', 0, 0.4);
    // Sidearm every 2 s at spread ×3: miss placement on the easier presets, hit-intent allowed on the harder half.
    if (b.n['tossed'] !== 1 && n.target && canFire(ctx, n) && ctx.t - n.lastShotAt >= 2 && targetVisible(ctx, n)) {
      const hard = presetRank(ctx) >= Math.ceil(ctx.data.difficulty.presets.length / 2);
      fireAt(ctx, n, n.target, { forceMode: hard && n.tokens.fire ? undefined : 'suppress', spreadMult: 3, telegraphDone: hard && n.tokens.fire });
    }
  }
  // Bleed-out: 8 s (gunplay DOWNED_S), companions 30 s, unless stabilised (dragged or hogtied).
  const limit = a.class === 'companion' ? ctx.cfg.companionBleedout_s : 8;
  if (!n.flags.stabilised && ctx.t - n.downedAt >= limit && n.mode !== 'bled_out') {
    n.mode = 'bled_out';
    emit(ctx, 'ai.npc.bleed_out', { npc: n.id, t: ctx.t, companion: a.class === 'companion' });
  }
}

/** Gentle orbit helper used by tests of the mounted maths. */
export function orbitPoint(cx: number, cz: number, r: number, ang: number): { x: number; z: number } {
  return { x: cx + dcos(ang) * r, z: cz + dsin(ang) * r };
}

export { holdAndShoot };
