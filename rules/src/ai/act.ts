/**
 * Motor and weapon helpers shared by every behaviour: moving along the Navigator's path, facing, stance, peeking,
 * telegraphs, and firing (the hit-intent roll with the hard rules of h.1, lead, miss placement, hit spacing).
 */
import type { Vec3 } from '../core';
import { draw } from './aiRng';
import { coneSample, hitProbability, maxBurst, pickZone, placeMiss, solveLead, simpleBallisticTable, zonePoint, zoneWeights } from './accuracy';
import { companionFireCheck } from './companion';
import { arch, emit, isPlayerId, type AiContext } from './context';
import { weaponClass } from './data';
import { dcos, DEG2RAD, hdist, vdist, vnorm, vsub } from './detMath';
import { npcRelation } from './factions';
import { findSlot, matchesPeekSpot } from './memory';
import { eyeHeight, inPlayerFrustum, yawToDir } from './perception';
import type { PathPriority } from './ports';
import { mercyMult, spacingAllows } from './tokens';
import type { FireMode, Gait, MissKind, NpcState, PeekMode, Stance, TelegraphKind } from './types';

export function u(ctx: AiContext, n: NpcState): number {
  return draw(ctx.st.seed, 'ai', n.uid, n);
}

// ------------------------------------------------------------------------------------------------- movement

/**
 * Move toward `goal` along the Navigator's path. Emits a `move` (or `use_link`) command and returns true on arrival.
 * The path is (re)requested only when the goal moves more than 0.5 m.
 */
export function moveTo(ctx: AiContext, n: NpcState, goal: Vec3, gait: Gait, priority: PathPriority = 2, arriveR = 0.5, exposureMult = 1): boolean {
  if (hdist(n.pos, goal) <= arriveR) {
    if (n.navGoal) {
      ctx.ports.nav.cancelPath(n.id);
      n.navGoal = null;
    }
    ctx.out.push({ k: 'stop', npc: n.id });
    return true;
  }
  if (!n.navGoal || hdist(n.navGoal, goal) > 0.5) {
    n.navGoal = { x: goal.x, y: goal.y, z: goal.z };
    const threat = n.target ? (findSlot(n, n.target)?.lkp ?? null) : null;
    ctx.ports.nav.requestPath(n.id, n.pos, goal, { priority, exposureMult, threat });
  }
  const st = ctx.ports.nav.steer(n.id, n.pos);
  if (!st) {
    // Path pending (sliced): hold position this tick.
    return false;
  }
  if (st.link) ctx.out.push({ k: 'use_link', npc: n.id, linkId: st.link.id, kind: st.link.kind });
  ctx.out.push({ k: 'move', npc: n.id, to: st.point, gait: n.flags.limp && gait === 'sprint' ? 'run' : gait });
  if (st.arrived) return hdist(n.pos, goal) <= Math.max(arriveR, 1.0);
  return false;
}

export function stopMove(ctx: AiContext, n: NpcState): void {
  if (n.navGoal) {
    ctx.ports.nav.cancelPath(n.id);
    n.navGoal = null;
  }
  ctx.out.push({ k: 'stop', npc: n.id });
}

export function face(ctx: AiContext, n: NpcState, at: Vec3): void {
  ctx.out.push({ k: 'face', npc: n.id, at });
}

export function setStance(ctx: AiContext, n: NpcState, s: Stance): void {
  if (n.stance !== s) {
    n.stance = s;
    ctx.out.push({ k: 'stance', npc: n.id, stance: s });
  }
}

export function setPeek(ctx: AiContext, n: NpcState, mode: PeekMode): void {
  n.flags.peeking = mode !== 'hide' && mode !== 'blind';
  ctx.out.push({ k: 'peek', npc: n.id, mode });
}

export function telegraph(ctx: AiContext, n: NpcState, kind: TelegraphKind, duration_s: number, targetId: string | null): void {
  n.flags.telegraphing = true;
  ctx.out.push({ k: 'telegraph', npc: n.id, kind, duration_s, targetId });
  emit(ctx, 'ai.telegraph', { npc: n.id, kind, duration_s, target: targetId, t: ctx.t });
}

export function anim(ctx: AiContext, n: NpcState, name: string, duration_s: number): void {
  ctx.out.push({ k: 'anim', npc: n.id, name, duration_s });
}

// ------------------------------------------------------------------------------------------------- weapon helpers

export function muzzleOf(ctx: AiContext, n: NpcState): Vec3 {
  const p = ctx.data.perception;
  const fwd = yawToDir(n.yaw);
  return { x: n.pos.x + fwd.x * 0.3, y: n.pos.y + eyeHeight(p, n.stance, n.flags.mounted) - 0.12, z: n.pos.z + fwd.z * 0.3 };
}

/** Is the weapon ready to fire a round now? */
export function canFire(ctx: AiContext, n: NpcState): boolean {
  if (ctx.t < n.noFireUntil) return false;
  const w = ctx.ports.weapons.state(n.id);
  return !!w.weaponId && !w.disarmed && !w.reloading && w.magazine > 0 && w.readyIn_s <= 0;
}

export function magFrac(ctx: AiContext, n: NpcState): number {
  const w = ctx.ports.weapons.state(n.id);
  if (!w.weaponId || w.capacity <= 0) return 0;
  return w.magazine / w.capacity;
}

export function burstSize(ctx: AiContext, n: NpcState): number {
  const w = ctx.ports.weapons.state(n.id);
  const def = w.weaponId ? ctx.data.weaponById[w.weaponId] : null;
  return Math.max(1, maxBurst(ctx.data.accuracy, def, weaponClass(def)));
}

/** Is the shot lethal (weapon/ammo and stance)? Plunkett and nonlethal archetypes never fire lethal rounds. */
export function shotIsLethal(ctx: AiContext, n: NpcState): boolean {
  const a = arch(ctx, n);
  if (a.lethality === 'nonlethal' || a.class === 'agent') return false;
  const w = ctx.ports.weapons.state(n.id);
  if (w.ammoId && /wax|rock_salt|net/.test(w.ammoId)) return false;
  return true;
}

export interface FireOptions {
  /** Force a miss mode (suppression, blind fire, ambush volley...). */
  forceMode?: FireMode;
  /** Aim at this point instead of the target (suppress the player's cover face). */
  point?: Vec3 | null;
  /** Extra spread (blind fire +8°, downed ×3). */
  spreadAddDeg?: number;
  spreadMult?: number;
  /** Treat as the contact shot of a rush (range term ×1.0 per f.9). */
  contact?: boolean;
  strideApex?: boolean;
  /** Hit-intent allowed only if this is true (telegraph done in this exposure). */
  telegraphDone: boolean;
}

/**
 * Fire one round at the NPC's target. Applies the hard rules (h.1): no token -> no roll (suppression shot); target
 * unseen by the player -> forced miss; hit-spacing gap -> forced miss; Plunkett -> nonlethal zones. Returns the mode.
 */
export function fireAt(ctx: AiContext, n: NpcState, targetId: string, opts: FireOptions): FireMode | null {
  if (!canFire(ctx, n)) return null;
  const tgt = ctx.figById[targetId];
  const slot = findSlot(n, targetId);
  if (!tgt || !slot) return null;
  const a = arch(ctx, n);
  if (tgt.isChild) return null; // children are untargetable (l)
  if (a.class === 'companion') {
    // k.2 fire discipline.
    const c = companionFireCheck(ctx, n, targetId);
    if (c === 'no') return null;
    if (c === 'suppress' && (opts.forceMode === undefined || opts.forceMode === 'hit')) opts = { ...opts, forceMode: 'suppress' };
  }
  const acc = ctx.data.accuracy;
  const w = ctx.ports.weapons.state(n.id);
  const wdef = w.weaponId ? ctx.data.weaponById[w.weaponId] : undefined;
  const muzzle = muzzleOf(ctx, n);
  const isPlayer = isPlayerId(ctx, targetId);
  const stance = npcRelation(ctx, n, tgt);
  const lethal = shotIsLethal(ctx, n) && stance !== 'capture';
  const companion = a.class === 'companion';
  const visible = ctx.t - slot.lastSeenTime < 0.3 && slot.visFrac >= ctx.data.perception.sight.visible_threshold;
  const tgtPos = visible ? tgt.pos : slot.lkp;
  const d = vdist(muzzle, tgtPos);
  let mode: FireMode = opts.forceMode ?? 'hit';
  let reason = '';
  let missKind: MissKind | undefined;
  // Hard rules.
  if (mode === 'hit') {
    if (!visible) {
      mode = 'suppress';
      reason = 'not_visible';
    } else if (isPlayer && !n.tokens.fire) {
      mode = 'suppress';
      reason = 'no_token';
    } else if (isPlayer && !opts.telegraphDone) {
      mode = 'suppress';
      reason = 'no_telegraph';
    } else if (isPlayer && ctx.t - n.lastHitIntentAt < ctx.preset.hit_intent_interval_s * (n.intent === 'last_stand' ? 0.7 : 1)) {
      mode = 'suppress';
      reason = 'interval';
    }
  }
  // Lawmen warn first (f.23).
  if (mode === 'hit' && isPlayer && (a.faction === 'lawmen' || a.faction === 'town_security' || a.faction === 'company_police')) {
    if (ctx.player?.surrendering) return null; // never shoot a surrendered player
    const firedAtLaw = ctx.t - ctx.st.player.firedAtLawAt < 60;
    if (!firedAtLaw && (n.warnedAt < 0 || ctx.t - n.warnedAt < ctx.cfg.lawWarnWait_s)) {
      mode = 'suppress';
      reason = 'warning';
    }
  }
  // Roll.
  let p = 0;
  let terms: Record<string, number> = {};
  let rollU = 1;
  if (mode === 'hit') {
    const pl = ctx.player;
    const targetCover = isPlayer && pl ? (pl.coverState === 'none' ? null : pl.coverState === 'in_cover' ? 'full_cover' : pl.coverState === 'blind_firing' ? 'blind_firing' : pl.coverState) : null;
    const tm = tgt.mounted ? `mounted_${tgt.mountGait ?? 'walk'}` : tgt.motion === 'still' ? 'standing' : tgt.motion === 'walk' ? 'walking' : tgt.motion === 'run' ? 'running' : tgt.motion === 'sprint' ? 'sprinting' : 'standing';
    const selfSpeed = Math.sqrt(n.vel.x * n.vel.x + n.vel.z * n.vel.z);
    const selfMove = selfSpeed < 0.3 ? 'still' : selfSpeed < 2.5 ? 'walking' : selfSpeed < 6 ? 'running' : 'sprinting';
    const peekAdd = isPlayer && pl && pl.peekPos && matchesPeekSpot(ctx.st.player.peekSpots.slice(0, -1), pl.peekPos, ctx.t, ctx.data.perception.memory) ? ctx.preset.peek_spot_punish_add : 0;
    const npcVsNpc = !isPlayer;
    const r = hitProbability(acc, {
      d: opts.contact ? Math.min(d, 2) : d,
      effectiveRange_m: wdef?.effective_range_m ?? 45,
      skill: a.combat.accuracy_skill,
      tTrack: n.tTrack,
      aimSettle_s: a.combat.aim_settle_s,
      aimSettleMult: ctx.preset.aim_settle_mult,
      first: n.firstShotPending,
      targetMove: tm,
      targetCover,
      visibility: slot.parts.length && ctx.ports.env.light().startsWith('night') && !tgt.lit ? 'night_unlit' : 'clear',
      flinch: ctx.t < n.flinchUntil ? n.flinchMult : 1,
      mDiff: npcVsNpc ? acc.ai_multipliers.m_npc_vs_npc.m_diff : ctx.preset.gunplay_mirror.m_diff,
      visFrac: slot.visFrac,
      suppression: n.suppression,
      wound: { armWing: n.flags.armWing, limp: n.flags.limp, downed: n.flags.downed, bleedStacks: n.bleedStacks, backupAfterDisarm: n.flags.disarmed },
      selfMove,
      mount: n.flags.mounted ? 'gallop' : 'standing',
      strideApex: !!opts.strideApex,
      peekSpotAdd: peekAdd,
      mercy: isPlayer ? mercyMult(ctx) : 1,
      cap: npcVsNpc ? acc.ai_multipliers.m_npc_vs_npc.p_cap : ctx.preset.p_hit_cap,
    });
    p = r.p;
    terms = r.terms;
    rollU = u(ctx, n);
    n.lastHitIntentAt = ctx.t;
    n.stats.hitIntentShots++;
    if (isPlayer) ctx.st.stats.hitIntentShots++;
    n.firstShotPending = false;
    if (rollU >= p) {
      mode = 'miss';
      reason = 'roll';
    }
  }
  // Ballistics: lead and holdover.
  const table = (w.weaponId ? ctx.ports.ballistics.table(w.weaponId, w.ammoId) : null) ?? simpleBallisticTable(wdef?.ballistics?.muzzle_velocity_mps ?? 300, wdef?.ballistics?.zero_range_m ?? 25, wdef?.ballistics?.sight_height_m ?? 0.02);
  const fwdT = yawToDir(tgt.yaw);
  const lat = { x: -fwdT.z, z: fwdT.x };
  let aimPt0: Vec3;
  let zone: string | undefined;
  const heightScale = tgt.stance === 'crouch' || tgt.stance === 'kneel' ? 0.65 : tgt.stance === 'prone' ? 0.25 : 1;
  if (mode === 'hit') {
    const bias = !lethal ? 'nonlethal' : a.combat.aim_bias === 'legs' || stance === 'hostile_alive' ? 'legs' : 'torso';
    const weights = zoneWeights(acc, bias, ctx.data.factions.stances['hostile_alive']?.limb_bias ?? 0.5, u(ctx, n));
    zone = pickZone(weights, u(ctx, n));
    aimPt0 = zonePoint(tgtPos, zone, heightScale, lat, u(ctx, n) < 0.5 ? -1 : 1);
  } else if (opts.point) {
    aimPt0 = opts.point;
  } else {
    const pl = ctx.player;
    const inCover = isPlayer && !!pl && pl.coverState !== 'none';
    const drama = mode === 'drama' || reason === 'not_seen';
    const mp = placeMiss(acc, {
      shooterMuzzle: muzzle,
      targetPos: tgtPos,
      targetHeight: 1.8 * heightScale,
      targetInCover: inCover,
      coverNormal: inCover && pl ? pl.coverNormal : null,
      drama,
      u: [u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n)],
    });
    aimPt0 = mp.point;
    if (mode !== 'drama' && mode !== 'blind' && mode !== 'suppress') mode = 'miss';
    zone = undefined;
    missKind = mp.kind;
  }
  const leadSkill = n.flags.mounted ? acc.lead.mounted_shooter_lead_skill : acc.lead.lead_skill_default;
  const vEst = mode === 'hit' ? slot.vel : { x: 0, y: 0, z: 0 };
  const lead = solveLead(table, muzzle, aimPt0, vEst, leadSkill, acc.lead.solver_iterations);
  // Unseen-first-shot and spacing rules are applied at roll time on the predicted impact.
  const impactAt = ctx.t + lead.tof;
  if (mode === 'hit' && isPlayer) {
    if (!n.flags.visibleToPlayer && !n.seenByPlayer) {
      mode = 'drama';
      reason = 'not_seen';
      ctx.st.stats.forcedMissesUnseen++;
    } else if (!spacingAllows(ctx.st, impactAt, ctx.preset.min_gap_between_player_hits_s)) {
      mode = 'miss';
      reason = 'spacing';
      ctx.st.stats.forcedMissesSpacing++;
    }
    if (mode !== 'hit') {
      // Re-place as a visible miss.
      const pl = ctx.player!;
      const inCover = pl.coverState !== 'none';
      const mp = placeMiss(acc, {
        shooterMuzzle: muzzle,
        targetPos: tgtPos,
        targetHeight: 1.8 * heightScale,
        targetInCover: inCover,
        coverNormal: inCover ? pl.coverNormal : null,
        drama: mode === 'drama',
        u: [u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n)],
      });
      const l2 = solveLead(table, muzzle, mp.point, { x: 0, y: 0, z: 0 }, leadSkill, 1);
      lead.aim = l2.aim;
      lead.tof = l2.tof;
      zone = undefined;
      missKind = mp.kind;
    }
  }
  let dir = vnorm(vsub(lead.aim, muzzle));
  const hip = (wdef?.spread?.hip_deg ?? 1) * (opts.spreadMult ?? 1) + (opts.spreadAddDeg ?? 0);
  if (mode === 'hit') {
    // The roll is the authority: the cone sample is clamped so the round stays on the chosen box; + 0.2° error.
    const clampDeg = Math.max(0.05, (0.12 / Math.max(1, d)) * 57.2958);
    dir = coneSample(dir, acc.hit_shot.aim_error_deg * 2, u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n), clampDeg);
  } else {
    dir = coneSample(dir, hip, u(ctx, n), u(ctx, n), u(ctx, n), u(ctx, n));
  }
  const shotId = ctx.st.nextShotId++;
  const damageMult = companion ? ctx.cfg.companionDamageMult : 1;
  const cmd = {
    k: 'fire' as const,
    npc: n.id,
    slot: w.slot,
    origin: muzzle,
    dir,
    aimPoint: lead.aim,
    mode,
    targetId,
    shotId,
    lethal,
    damageMult,
    ...(lethal ? {} : { floorHp: 1 }),
    ...(zone ? { zone } : {}),
    ...(missKind ? { missKind } : {}),
    predictedImpactS: impactAt,
  };
  ctx.out.push(cmd);
  n.lastShotAt = ctx.t;
  n.stats.shots++;
  if (a.class === 'agent' && lethal) ctx.st.stats.lethalAgentCommands++;
  if (isPlayer) {
    ctx.st.stats.shotsAtPlayer++;
    if (mode === 'hit') {
      ctx.st.hitsInFlight.push({ shooter: n.id, impactAt });
      ctx.st.stats.playerHitPlan.push(impactAt);
    }
    if (ctx.player && hdist(n.pos, ctx.player.pos) <= ctx.cfg.heardShotWithin_m) n.heardByPlayerAt = ctx.t;
  }
  emit(ctx, 'ai.shot', {
    npc: n.id,
    target: targetId,
    shotId,
    mode,
    reason,
    p,
    roll: rollU,
    terms,
    lethal,
    t: ctx.t,
    impactAt,
    offscreen: isPlayer ? !inPlayerFrustum(ctx, n.pos, 0) : false,
  });
  return mode;
}

/** Aim at a point (raised weapon). */
export function aimAt(ctx: AiContext, n: NpcState, at: Vec3, raised = true): void {
  ctx.out.push({ k: 'aim', npc: n.id, at, raised });
}

/** Weapon burst size and an RNG-drawn value inside [lo, hi]. */
export function between(ctx: AiContext, n: NpcState, lo: number, hi: number): number {
  return lo + (hi - lo) * u(ctx, n);
}

/** Has the player's aim been within `deg` of this NPC (or `radius` m of it) during the last `window` seconds? */
export function playerAimingAt(ctx: AiContext, n: NpcState, deg: number, window = 0.25): boolean {
  const pl = ctx.player;
  if (!pl) return false;
  const chest = { x: n.pos.x, y: n.pos.y + 1.2, z: n.pos.z };
  for (let i = ctx.st.player.aimHistory.length - 1; i >= 0; i--) {
    const a = ctx.st.player.aimHistory[i]!;
    if (ctx.t - a.t > window) break;
    const v = vsub(chest, a.origin);
    const l = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    if (l < 1e-6) return true;
    const c = (v.x * a.dir.x + v.y * a.dir.y + v.z * a.dir.z) / l;
    if (c >= cosDeg(deg)) return true;
  }
  return false;
}

const COS_CACHE: Record<number, number> = {};
export function cosDeg(deg: number): number {
  return (COS_CACHE[deg] ??= dcos(deg * DEG2RAD));
}
