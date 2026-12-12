/**
 * Companions (k): formation following, sheltering near the player, fire discipline (never within 6° of the player's
 * aim, never across him), the kill-share limiter, calling targets, covering fire, reviving, cutting him free, and the
 * four context commands. Companions otherwise use the ordinary combat intents with the `companion` cover profile.
 */
import type { Vec3 } from '../core';
import { cosDeg, face, moveTo, playerAimingAt, stopMove } from './act';
import { bark } from './barks';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { hdist, pointSegmentDist, vnorm, vsub } from './detMath';
import { isAllyStance, npcRelation } from './factions';
import { findSlot } from './memory';
import { inPlayerFrustum, interrupt } from './perception';
import type { NpcState } from './types';

/** Formation slots relative to the player's heading (k.1): on foot and mounted. */
export const SLOTS_FOOT: readonly [number, number][] = [
  [-3, -2],
  [3, -3],
  [0, -5],
];
export const SLOTS_MOUNTED: readonly [number, number][] = [
  [-4, -6],
  [4, -8],
  [0, -12],
];

export function formationSlot(playerPos: Vec3, heading: { x: number; z: number }, idx: number, mounted: boolean): Vec3 {
  const s = (mounted ? SLOTS_MOUNTED : SLOTS_FOOT)[idx % 3]!;
  const hl = Math.sqrt(heading.x * heading.x + heading.z * heading.z) || 1;
  const fx = heading.x / hl;
  const fz = heading.z / hl;
  // Right of heading f is (-f.z, f.x) (see coverGen); slot = right * s[0] + forward * s[1].
  const rx = -fz;
  const rz = fx;
  return { x: playerPos.x + rx * s[0] + fx * s[1], y: playerPos.y, z: playerPos.z + rz * s[0] + fz * s[1] };
}

export function isCompanion(ctx: AiContext, n: NpcState): boolean {
  return ctx.data.archetypeById[n.archetype]?.class === 'companion';
}

/** k.2 discipline: may this companion fire at `targetId` now, and how. */
export function companionFireCheck(ctx: AiContext, n: NpcState, targetId: string): 'no' | 'suppress' | 'yes' {
  const pl = ctx.player;
  const tgt = ctx.figById[targetId];
  const tn = ctx.npcById[targetId];
  if (!pl || !tgt) return 'no';
  if (tgt.downed || tgt.surrendered || tn?.flags.downed || tn?.flags.surrendered) return 'no';
  if (tn && tn.mode === 'duel') return 'no';
  const chest = { x: tgt.pos.x, y: tgt.pos.y + 1.2, z: tgt.pos.z };
  // Never within 6° of the player's aim ray.
  const v = vnorm(vsub(chest, pl.aimOrigin));
  if (v.x * pl.aimDir.x + v.y * pl.aimDir.y + v.z * pl.aimDir.z >= cosDeg(ctx.cfg.companionFireConeDeg)) return 'no';
  // Never a line that passes within 0.8 m of the player.
  const muzzle = { x: n.pos.x, y: n.pos.y + 1.4, z: n.pos.z };
  if (pointSegmentDist({ x: pl.pos.x, y: pl.pos.y + 1.0, z: pl.pos.z }, muzzle, chest) < (ctx.data.factions.friendly_fire.ally_clearance_m ?? 0.8)) return 'no';
  // Never finish an enemy the player damaged in the last 1.5 s; never take a kill on a boss.
  const dmgAt = ctx.st.companion.playerDamagedAt[targetId] ?? -1e9;
  const boss = tn ? !ctx.data.archetypeById[tn.archetype]!.health.downed_allowed : false;
  const lowHp = tn ? tn.hp / Math.max(1, tn.hpMax) < 0.35 : false;
  if ((ctx.t - dmgAt < 1.5 || boss) && lowHp) return 'suppress';
  if (ctx.t < ctx.st.companion.suppressOnlyUntil) return 'suppress';
  if (n.mode === 'quiet') return 'no';
  return 'yes';
}

/** Kill-share limiter (k.2): above 40% of kills in the last 60 s -> suppression only for 10 s. */
export function recordKill(ctx: AiContext, byCompanion: boolean): void {
  const c = ctx.st.companion;
  c.kills.push({ t: ctx.t, companion: byCompanion });
  c.kills = c.kills.filter((k) => ctx.t - k.t <= 60);
  const comp = c.kills.filter((k) => k.companion).length;
  const share = c.kills.length ? comp / c.kills.length : 0;
  if (byCompanion && share > ctx.cfg.companionKillShareMax) {
    c.suppressOnlyUntil = ctx.t + 10;
    emit(ctx, 'ai.companion.kill_share_limit', { share, t: ctx.t });
  }
}

export function killShare(ctx: AiContext): number {
  const ks = ctx.st.companion.kills.filter((k) => ctx.t - k.t <= 60);
  return ks.length ? ks.filter((k) => k.companion).length / ks.length : 0;
}

/**
 * Target choice (k.2): enemies the player is not engaging (not aimed at for 2 s), preferring those flanking him,
 * holding fire tokens he cannot see, and those in the open.
 */
export function companionTarget(ctx: AiContext, n: NpcState): string | null {
  const pl = ctx.player;
  if (!pl) return null;
  let best: string | null = null;
  let bs = -1;
  for (const s of n.memory) {
    if (s.threat <= 0 || s.awareness < 70) continue;
    const fig = ctx.figById[s.entityId];
    if (!fig || !fig.alive || fig.downed || fig.surrendered) continue;
    if (isAllyStance(npcRelation(ctx, n, fig))) continue;
    const en = ctx.npcById[s.entityId];
    let sc = 1;
    const aimedByPlayer = en ? playerAimingAt(ctx, en, 6, 2.0) : false;
    if (aimedByPlayer) sc *= 0.2;
    if (en && en.tokens.fire && !inPlayerFrustum(ctx, en.pos, 0)) sc *= 2;
    if (en && !en.flags.inCover) sc *= 1.4;
    // Flank threat: to the side of or behind the player's facing.
    const f = pl.aimDir;
    const toE = vnorm(vsub(fig.pos, pl.pos));
    if (f.x * toE.x + f.z * toE.z < 0.3) sc *= 1.5;
    sc /= 1 + hdist(n.pos, fig.pos) / 40;
    if (sc > bs) {
      bs = sc;
      best = s.entityId;
    }
  }
  return best;
}

/** Calling targets (k.3): a hostile the player has not had in frustum for 3 s and that is engaged. */
export function companionCalls(ctx: AiContext, n: NpcState): void {
  const c = ctx.st.companion;
  if (ctx.t - c.lastCallAt < 5 || !ctx.player) return;
  for (const s of n.memory) {
    const en = ctx.npcById[s.entityId];
    if (!en || !activeNpc(en) || en.awarenessState !== 'engaged') continue;
    if (ctx.t - s.lastSeenTime > 0.5) continue;
    if (ctx.t - en.lastSeenByPlayerAt <= 3 || inPlayerFrustum(ctx, en.pos, 0)) continue;
    c.lastCallAt = ctx.t;
    bark(ctx, n, 'ai.companion.target_called', { refPos: en.pos, immediate: true });
    emit(ctx, 'ai.companion.target_called', { npc: n.id, target: en.id, outline_s: 2, t: ctx.t });
    return;
  }
}

/** The companion_follow behaviour, plus revive and cut-free duties. */
export function bCompanion(ctx: AiContext, n: NpcState): void {
  const pl = ctx.player;
  if (!pl) return;
  const comps = ctx.st.npcs.filter((m) => isCompanion(ctx, m) && aliveNpc(m));
  const idx = comps.indexOf(n);
  // Cut the player free from a net or lasso (k.3) when in view.
  if (pl.restrained && hdist(n.pos, pl.pos) < 25) {
    if (moveTo(ctx, n, pl.pos, 'run', 1, 1.2)) {
      n.beh.n['cut'] = (n.beh.n['cut'] ?? 0) + ctx.dt;
      if (n.beh.n['cut']! >= 1.5) {
        ctx.out.push({ k: 'interact', npc: n.id, what: 'cut_free', targetId: pl.id });
        emit(ctx, 'ai.companion.cut_free', { npc: n.id, t: ctx.t, sawAgents: ctx.st.squads.some((s) => !!s.capture) });
        n.beh.n['cut'] = 0;
      }
    }
    return;
  }
  // Revive a downed companion (2 s).
  const down = comps.find((m) => m !== n && m.flags.downed && !m.flags.dead && hdist(m.pos, n.pos) < 20);
  if (down) {
    if (moveTo(ctx, n, down.pos, 'run', 0, 1.0)) {
      if ((n.beh.n['rev'] ?? 0) === 0) bark(ctx, n, 'ai.companion.revive_started');
      n.beh.n['rev'] = (n.beh.n['rev'] ?? 0) + ctx.dt;
      if (n.beh.n['rev']! >= ctx.cfg.revive_s) {
        ctx.out.push({ k: 'interact', npc: n.id, what: 'revive', targetId: down.id });
        down.flags.downed = false;
        down.hp = Math.max(down.hp, down.hpMax * 0.3);
        down.flags.stabilised = false;
        down.mode = '';
        interrupt(ctx, down);
        emit(ctx, 'ai.companion.revived', { npc: n.id, target: down.id, t: ctx.t });
        n.beh.n['rev'] = 0;
      }
    }
    return;
  }
  // Hold command: stay near the held point.
  if (n.mode === 'hold' && n.beh.v['hold']) {
    moveTo(ctx, n, n.beh.v['hold']!, 'run', 2, 1.0);
    return;
  }
  const heading = Math.abs(pl.vel.x) + Math.abs(pl.vel.z) > 0.3 ? { x: pl.vel.x, z: pl.vel.z } : { x: pl.aimDir.x, z: pl.aimDir.z };
  let slot = formationSlot(pl.pos, heading, Math.max(0, idx), pl.mounted);
  // Never stand in a 10° cone around the player's aim ray: step aside.
  const v = vnorm(vsub({ x: slot.x, y: slot.y + 1.2, z: slot.z }, pl.aimOrigin));
  if (v.x * pl.aimDir.x + v.y * pl.aimDir.y + v.z * pl.aimDir.z >= cosDeg(ctx.cfg.companionStandConeDeg)) slot = { x: slot.x - pl.aimDir.z * 2.5, y: slot.y, z: slot.z + pl.aimDir.x * 2.5 };
  const d = hdist(n.pos, pl.pos);
  const gait = d > 15 ? 'sprint' : d > 6 ? 'run' : 'walk';
  if (d < 2 || hdist(n.pos, slot) < 1.0) {
    stopMove(ctx, n);
    face(ctx, n, { x: pl.pos.x + pl.aimDir.x * 10, y: pl.pos.y, z: pl.pos.z + pl.aimDir.z * 10 });
  } else moveTo(ctx, n, slot, gait, 4, 1.0);
}

/** Companion commands (k.4) and covering fire triggers, once per step. */
export function companionDirector(ctx: AiContext): void {
  const pl = ctx.player;
  if (!pl) return;
  for (const c of ctx.inputs.companionCommands ?? []) {
    for (const n of ctx.st.npcs) {
      if (!isCompanion(ctx, n) || !aliveNpc(n)) continue;
      if (c.npc && c.npc !== n.id) continue;
      n.mode = c.cmd === 'follow' || c.cmd === 'loud' ? '' : c.cmd;
      if (c.point) n.beh.v['hold'] = c.point;
      bark(ctx, n, 'ai.companion.command_ack');
      interrupt(ctx, n);
    }
  }
  // Covering fire: the player sprints between covers in combat.
  const inCombat = ctx.st.npcs.some((m) => !isCompanion(ctx, m) && activeNpc(m) && m.awarenessState === 'engaged');
  if (inCombat && pl.sprinting && pl.coverState === 'none' && ctx.t >= ctx.st.companion.coveringUntil) {
    ctx.st.companion.coveringUntil = ctx.t + 2;
    for (const n of ctx.st.npcs) {
      if (!isCompanion(ctx, n) || !activeNpc(n)) continue;
      bark(ctx, n, 'ai.companion.suppressing');
      n.order = 'suppress';
      n.orderSince = ctx.t;
      interrupt(ctx, n);
    }
    emit(ctx, 'ai.companion.covering', { t: ctx.t });
  }
  if (ctx.t > ctx.st.companion.coveringUntil) for (const n of ctx.st.npcs) if (isCompanion(ctx, n) && n.order === 'suppress' && ctx.t - n.orderSince > 2) n.order = '';
  for (const n of ctx.st.npcs) if (isCompanion(ctx, n) && activeNpc(n) && ctx.tick % 15 === n.slot % 15) companionCalls(ctx, n);
  void findSlot;
  void arch;
}
