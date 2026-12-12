/**
 * The Plunkett National Detective Agency's capture combat (j.4). They never try to kill the hero: nets, lassos,
 * bolas, catch-poles, a sleeping draught, a camera, minders who will not leave, and a corral that blocks the two best
 * escape lanes and baits the third. The capture meter is the systems Snare meter: we emit core `snare` Effects.
 * Lethal force by the player moves them from Protocol A (polite) to B (prudent) to C (withdraw and return).
 */
import type { Effect, Vec3 } from '../core';
import { draw } from './aiRng';
import { aimAt, canFire, face, fireAt, moveTo, playerAimingAt, setStance, stopMove, telegraph, u } from './act';
import { bark } from './barks';
import { go, targetVisible } from './behaviours';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { dcos, dsin, hdir, hdist, PI } from './detMath';
import { findSlot } from './memory';
import { squadMembers, squadMorale } from './squad';
import { releaseCover, requestCover } from './tactical';
import { setToken } from './tokens';
import type { CaptureSquadState, CaptureTool, EscapeLane, NpcState, SquadState, TelegraphKind } from './types';

export interface ToolSpec {
  tool: CaptureTool;
  range_m: number;
  telegraph: TelegraphKind;
  telegraph_s: number;
  snare: number;
  restrain_s: number;
  ranged: boolean;
}

/** j.4.3 table. Telegraph of the net uses the preset's capture.throw_telegraph_s. */
export function toolSpecs(throwTelegraph_s: number): Record<CaptureTool, ToolSpec> {
  return {
    net: { tool: 'net', range_m: 8, telegraph: 'brass_glow', telegraph_s: throwTelegraph_s, snare: 60, restrain_s: 2.5, ranged: true },
    parcel_gun: { tool: 'parcel_gun', range_m: 20, telegraph: 'raise', telegraph_s: 0.6, snare: 60, restrain_s: 2.5, ranged: true },
    lasso: { tool: 'lasso', range_m: 14, telegraph: 'twirl', telegraph_s: 0.25, snare: 40, restrain_s: 2.0, ranged: true },
    bolas: { tool: 'bolas', range_m: 25, telegraph: 'whirl', telegraph_s: 0.8, snare: 35, restrain_s: 1.5, ranged: true },
    catch_pole: { tool: 'catch_pole', range_m: 2.4, telegraph: 'lunge', telegraph_s: 0.5, snare: 30, restrain_s: 0, ranged: false },
    grapple: { tool: 'grapple', range_m: 1.0, telegraph: 'lunge', telegraph_s: 0, snare: 20, restrain_s: 0, ranged: false },
    fitting: { tool: 'fitting', range_m: 1.0, telegraph: 'lunge', telegraph_s: 0, snare: 15, restrain_s: 0, ranged: false },
    chloroform: { tool: 'chloroform', range_m: 1.0, telegraph: 'lunge', telegraph_s: 0.4, snare: 0, restrain_s: 0, ranged: false },
    phial: { tool: 'phial', range_m: 18, telegraph: 'cork_pop', telegraph_s: 0.6, snare: 8, restrain_s: 0, ranged: true },
    camera: { tool: 'camera', range_m: 35, telegraph: 'flash_tray', telegraph_s: 3.0, snare: 0, restrain_s: 0, ranged: true },
  };
}

const TOOL_OF: Record<string, CaptureTool> = {
  throw_net: 'net',
  plunkett_parcel_gun: 'parcel_gun',
  big_lonesome_lariat: 'lasso',
  bolas: 'bolas',
  catch_pole: 'catch_pole',
  steamer_trunk_shield: 'grapple',
  tape_measure: 'fitting',
  chloroform_kerchief: 'chloroform',
  sleeping_draught_phial: 'phial',
  field_camera: 'camera',
};

/** Capture tools an agent carries, best first for the current protocol. */
export function toolsOf(ctx: AiContext, n: NpcState): CaptureTool[] {
  const a = arch(ctx, n);
  const out: CaptureTool[] = [];
  for (const t of a.loadout.tools) if (TOOL_OF[t]) out.push(TOOL_OF[t]!);
  if (a.loadout.primary && TOOL_OF[a.loadout.primary]) out.push(TOOL_OF[a.loadout.primary]!);
  return out;
}

export function newCaptureState(t: number, opening: string): CaptureSquadState {
  return {
    phase: opening === 'ambush' ? 'ambush' : opening === 'polite_approach' ? 'approach' : 'shadowing',
    protocol: 'A',
    ringR: 12,
    lastShrinkAt: t,
    lanes: [],
    blocked: [],
    funnel: -1,
    lastPlanAt: -1,
    formationBarkAt: -1,
    pendingFormation: -1,
    lastThrowAt: -1e9,
    lastThrowResolvedAt: -1e9,
    restraintEndsAt: -1e9,
    immunityUntil: -1e9,
    lastSnareGainAt: t,
    startedAt: t,
    bureaucracyNextAt: t + 45,
    bureaucracyUntil: -1,
    bureaucrats: [],
    withdrawUntil: -1,
    downedCount: 0,
    snareGiven: 0,
    lethalSeenAt: -1,
  };
}

// ------------------------------------------------------------------------------------------------- escape lanes (j.4.2)

/** Lane value = free/40 + 1.0 horse within 20° & 60 m + 0.5 road or door + 0.3 to cover − 1.0 blocked within 8 m. */
export function laneValue(freeM: number, horseAligned: boolean, roadOrDoor: boolean, leadsToCover: boolean, blockedWithin8: boolean): number {
  return freeM / 40 + (horseAligned ? 1 : 0) + (roadOrDoor ? 0.5 : 0) + (leadsToCover ? 0.3 : 0) - (blockedWithin8 ? 1 : 0);
}

export function castLanes(ctx: AiContext, from: Vec3, horse: Vec3 | null): EscapeLane[] {
  const lanes: EscapeLane[] = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i * PI * 2) / 12;
    const dx = dsin(ang);
    const dz = dcos(ang);
    const pr = ctx.ports.nav.probeLane(from, dx, dz, 40);
    let horseAligned = false;
    if (horse) {
      const hd = hdist(from, horse);
      if (hd <= 60 && hd > 0.5) {
        const h = hdir(from, horse);
        horseAligned = h.x * dx + h.z * dz >= dcos((20 * PI) / 180);
      }
    }
    lanes.push({ dir: { x: dx, z: dz }, value: laneValue(pr.freeM, horseAligned, pr.roadOrDoor, pr.leadsToCover, pr.blockedBy !== null && pr.freeM < 8), freeM: pr.freeM });
  }
  return lanes;
}

/** The two best lanes are blocked; the third-best is the funnel (deliberately left open). Ties by index. */
export function rankLanes(lanes: readonly EscapeLane[]): { blocked: number[]; funnel: number } {
  const idx = lanes.map((_, i) => i).sort((a, b) => lanes[b]!.value - lanes[a]!.value || a - b);
  return { blocked: [idx[0]!, idx[1]!], funnel: idx[2]! };
}

// ------------------------------------------------------------------------------------------------- squad level

function foreman(ctx: AiContext, sq: SquadState): NpcState | null {
  for (const id of sq.members) {
    const n = ctx.npcById[id];
    if (n && activeNpc(n)) return n;
  }
  return null;
}

function effect(ctx: AiContext, e: Effect, agent: NpcState | null): void {
  ctx.effects.push(e);
  emit(ctx, 'ai.capture.effect', { effect: e, agent: agent?.id ?? null, t: ctx.t });
}

export function addSnare(ctx: AiContext, sq: SquadState, agent: NpcState | null, delta: number): void {
  const cs = sq.capture!;
  const d = delta * ctx.preset.capture.snare_gain_mult;
  if (d <= 0) return;
  cs.snareGiven += d;
  cs.lastSnareGainAt = ctx.t;
  effect(ctx, { kind: 'snare', delta: d }, agent);
}

function setPhase(ctx: AiContext, sq: SquadState, phase: CaptureSquadState['phase']): void {
  const cs = sq.capture!;
  if (cs.phase === phase) return;
  emit(ctx, 'ai.capture.phase', { squad: sq.id, from: cs.phase, to: phase, t: ctx.t });
  cs.phase = phase;
}

/** Inputs that concern the agency: lethal shots near agents, restraint transitions, capture tool outcomes. */
export function captureIntake(ctx: AiContext): void {
  const pl = ctx.player;
  for (const sq of ctx.st.squads) {
    const cs = sq.capture;
    if (!cs) continue;
    // Protocol B: the first lethal shot that hits an agent or passes within 1.5 m of one.
    const lethalNear =
      ctx.inputs.hits.some((h) => h.lethal && pl && h.shooterId === pl.id && sq.members.includes(h.victimId)) ||
      ctx.inputs.nearMisses.some((m) => m.lethal && pl && m.shooterId === pl.id && m.dist <= 1.5 && sq.members.includes(m.victimId));
    if (lethalNear && cs.protocol === 'A') {
      cs.protocol = 'B';
      cs.lethalSeenAt = ctx.t;
      cs.ringR = Math.max(cs.ringR, ctx.cfg.captureProtocolB_m);
      const f = foreman(ctx, sq);
      if (f) bark(ctx, f, 'ai.plunkett.first_lethal_shot', { immediate: true });
      emit(ctx, 'ai.plunkett.first_lethal_shot', { squad: sq.id, t: ctx.t });
      emit(ctx, 'ai.plunkett.reinforce', { squad: sq.id, t: ctx.t, reason: 'lethal_response' });
      if (cs.phase === 'approach' || cs.phase === 'shadowing' || cs.phase === 'ambush') setPhase(ctx, sq, 'snatch');
    }
    for (const id of ctx.inputs.deaths) {
      if (!sq.members.includes(id)) continue;
      const f = foreman(ctx, sq);
      if (f) bark(ctx, f, 'ai.plunkett.agent_killed', { immediate: true });
      emit(ctx, 'ai.plunkett.agent_killed', { squad: sq.id, agent: id, t: ctx.t });
    }
    for (const ch of ctx.inputs.captureHits) {
      if (!sq.members.includes(ch.agentId)) continue;
      cs.lastThrowResolvedAt = ctx.t;
      if (!ch.hit) continue;
      const spec = toolSpecs(ctx.preset.capture.throw_telegraph_s)[ch.tool];
      const agent = ctx.npcById[ch.agentId] ?? null;
      if (spec.snare > 0 && ch.tool !== 'phial') addSnare(ctx, sq, agent, spec.snare);
      if (ch.tool === 'phial') cs.restraintEndsAt = ctx.t; // drowsy cloud handled per second in the cloud (client)
      if (spec.restrain_s > 0) cs.restraintEndsAt = ctx.t + spec.restrain_s;
      if (ch.tool === 'camera' && pl) effect(ctx, { kind: 'trail', region: pl.region, delta: 25 }, agent);
    }
    if (pl) {
      if (pl.restrained) cs.restraintEndsAt = Math.max(cs.restraintEndsAt, ctx.t);
      else if (cs.restraintEndsAt >= ctx.t - ctx.dt && cs.restraintEndsAt <= ctx.t + 10 && cs.immunityUntil < cs.restraintEndsAt) {
        // Restraint just ended: 1.0 s of restraint immunity (no chain-stun lock).
        cs.immunityUntil = ctx.t + ctx.cfg.restraintImmunity_s;
      }
    }
  }
}

/** The foreman's corral plan every 0.5 s, plus phase transitions and protocols. */
export function runCaptureSquads(ctx: AiContext): void {
  for (const sq of ctx.st.squads) {
    const cs = sq.capture;
    if (!cs) continue;
    if (cs.phase === 'bagged' || cs.phase === 'escaped') continue;
    const pl = ctx.player;
    const ms = squadMembers(ctx, sq);
    const active = ms.filter(activeNpc);
    const f = foreman(ctx, sq);
    if (!pl || !f) {
      if (!active.length) setPhase(ctx, sq, 'escaped');
      continue;
    }
    sq.engagedWithPlayer = cs.phase === 'snatch' || cs.phase === 'ambush';
    // BAGGED (j.4.6): Snare >= 100.
    if (pl.snare >= 100) {
      bark(ctx, f, 'ai.plunkett.bagged', { immediate: true });
      setPhase(ctx, sq, 'bagged');
      const near = [...active].sort((a, b) => hdist(a.pos, pl.pos) - hdist(b.pos, pl.pos) || a.slot - b.slot).slice(0, 2);
      for (const n of near) ctx.out.push({ k: 'interact', npc: n.id, what: 'hogtie', targetId: pl.id });
      emit(ctx, 'ai.plunkett.bagged', { squad: sq.id, t: ctx.t, agents: near.map((n) => n.id) });
      continue;
    }
    // Agents vs the gang (j.4.7): no engagement while >= 2 gang members within 40 m of the player.
    let gang = 0;
    for (const fg of ctx.figs) if (fg.isGangMember && fg.alive && hdist(fg.pos, pl.pos) <= 40) gang++;
    // Protocol C (j.4.5): 2 agents downed or killed, or squad morale < 30.
    cs.downedCount = ms.filter((n) => n.flags.dead || n.flags.downed).length;
    sq.morale = squadMorale(ctx, sq);
    if (cs.protocol !== 'C' && (cs.downedCount >= 2 || sq.morale < 30)) {
      cs.protocol = 'C';
      cs.withdrawUntil = ctx.t + 15;
      emit(ctx, 'ai.plunkett.protocol_c', { squad: sq.id, t: ctx.t });
    }
    if (cs.protocol === 'C' && ctx.t >= cs.withdrawUntil && cs.withdrawUntil > 0) {
      // Return with reinforcements if any arrived (new members since the withdrawal), else "we shall write".
      const fresh = active.filter((n) => n.stats.engagedAt < 0 && n.diedAt < 0 && ctx.t - n.modeSince < 20 && n.mode === 'reinforcement');
      if (fresh.length) {
        cs.protocol = 'B';
        cs.withdrawUntil = -1;
      } else {
        bark(ctx, f, 'ai.plunkett.escaped', { immediate: true });
        setPhase(ctx, sq, 'escaped');
        for (const n of active) n.flags.withdrawn = true;
        emit(ctx, 'ai.plunkett.withdrawn', { squad: sq.id, t: ctx.t });
        continue;
      }
    }
    // Stalemate (j.4.6): 180 s with no Snare gained and no agent within 8 m.
    const anyClose = active.some((n) => hdist(n.pos, pl.pos) <= 8);
    if (anyClose) cs.lastSnareGainAt = ctx.t; // the stalemate clock runs only while nobody is within 8 m
    if (!anyClose && ctx.t - cs.lastSnareGainAt >= ctx.cfg.captureStalemate_s) {
      bark(ctx, f, 'ai.plunkett.escaped', { immediate: true });
      emit(ctx, 'ai.plunkett.stalemate', { squad: sq.id, t: ctx.t });
      setPhase(ctx, sq, 'escaped');
      for (const n of active) n.flags.withdrawn = true;
      continue;
    }
    // Escape by distance / broken LOS (systems rules are authoritative; this is the AI's own give-up).
    const seenRecently = active.some((n) => {
      const s = findSlot(n, pl.id);
      return !!s && ctx.t - s.lastSeenTime < 30;
    });
    if (cs.phase === 'snatch' && (!seenRecently || active.every((n) => hdist(n.pos, pl.pos) > 80))) {
      bark(ctx, f, 'ai.plunkett.escaped', { immediate: true });
      setPhase(ctx, sq, 'escaped');
      for (const n of active) n.flags.withdrawn = true;
      continue;
    }
    // Phase flow.
    if (cs.phase === 'shadowing' && (active.some((n) => n.seenByPlayer) || ctx.t - cs.startedAt > 20) && gang < 2) setPhase(ctx, sq, 'approach');
    if (cs.phase === 'approach') {
      const talker = active.find((n) => n.role === 'talker') ?? f;
      const talked = talker.beh.n['greeted'] === 1 && ctx.t - (talker.beh.n['greetedAt'] ?? ctx.t) > 6;
      if (talked || playerAimingAt(ctx, talker, 10, 0.3) || pl.sprinting) setPhase(ctx, sq, 'snatch');
    }
    if (cs.phase === 'ambush' && ctx.t - cs.startedAt > 1.5) setPhase(ctx, sq, 'snatch');
    if (gang >= 2 && cs.phase !== 'snatch') continue;
    // Corral plan every 0.5 s.
    if (ctx.tick % 30 !== (sq.id * 7) % 30 && cs.lastPlanAt >= 0) {
      tighten(ctx, cs);
      continue;
    }
    cs.lastPlanAt = ctx.t;
    const lanes = castLanes(ctx, pl.pos, pl.horsePos);
    const r = rankLanes(lanes);
    const changed = cs.blocked.length !== 2 || cs.blocked[0] !== r.blocked[0] || cs.blocked[1] !== r.blocked[1];
    if (changed && cs.lanes.length) {
      // Formation change: bark 1.0 s before it takes effect, naming the lane about to shut.
      if (cs.pendingFormation < 0) {
        cs.pendingFormation = ctx.t + 1.0;
        const lane = lanes[r.blocked[0]!]!;
        const ref = { x: pl.pos.x + lane.dir.x * cs.ringR, y: pl.pos.y, z: pl.pos.z + lane.dir.z * cs.ringR };
        bark(ctx, f, 'ai.plunkett.formation_change', { refPos: ref, immediate: true });
        emit(ctx, 'ai.plunkett.formation_change', { squad: sq.id, lanes: r, t: ctx.t });
      } else if (ctx.t >= cs.pendingFormation) {
        cs.pendingFormation = -1;
        cs.lanes = lanes;
        cs.blocked = r.blocked;
        cs.funnel = r.funnel;
      }
    } else if (!cs.lanes.length) {
      cs.lanes = lanes;
      cs.blocked = r.blocked;
      cs.funnel = r.funnel;
    }
    tighten(ctx, cs);
    // Bureaucracy (j.4.6): every 45 s, 30% chance two agents argue for 4 s and leave their lane open.
    if (ctx.t >= cs.bureaucracyNextAt) {
      cs.bureaucracyNextAt = ctx.t + 45;
      if (draw(ctx.st.seed, 'ai_squad', sq.id, sq) < 0.3 && active.length >= 3) {
        const pair = active.filter((n) => n.role !== 'talker').slice(0, 2);
        if (pair.length === 2) {
          cs.bureaucrats = pair.map((n) => n.id);
          cs.bureaucracyUntil = ctx.t + 4;
          bark(ctx, pair[0]!, 'ai.plunkett.bureaucracy', { immediate: true });
          emit(ctx, 'ai.plunkett.bureaucracy', { squad: sq.id, agents: cs.bureaucrats, t: ctx.t });
        }
      }
    }
    if (ctx.t > cs.bureaucracyUntil) cs.bureaucrats = [];
  }
}

function tighten(ctx: AiContext, cs: CaptureSquadState): void {
  const pl = ctx.player;
  if (!pl) return;
  const speed = Math.sqrt(pl.vel.x * pl.vel.x + pl.vel.z * pl.vel.z);
  const minR = cs.protocol === 'B' ? ctx.cfg.captureProtocolB_m : ctx.cfg.captureRingMin_m;
  if (speed >= 2) {
    cs.lastShrinkAt = ctx.t; // the timer pauses while he moves (or sprints at a blocker)
    return;
  }
  if (ctx.t - cs.lastShrinkAt >= ctx.cfg.captureShrink_s && cs.ringR > minR) {
    cs.ringR = Math.max(minR, cs.ringR - 1);
    cs.lastShrinkAt = ctx.t;
  }
}

// ------------------------------------------------------------------------------------------------- agent level

/** Where this agent stands in the formation. */
export function formationSpot(ctx: AiContext, sq: SquadState, n: NpcState): Vec3 | null {
  const pl = ctx.player;
  const cs = sq.capture;
  if (!pl || !cs || !cs.lanes.length) return null;
  const R = cs.ringR;
  const at = (dx: number, dz: number, r: number): Vec3 => ({ x: pl.pos.x + dx * r, y: pl.pos.y, z: pl.pos.z + dz * r });
  const lane = (i: number) => cs.lanes[i]!.dir;
  const active = squadMembers(ctx, sq).filter(activeNpc);
  const role = n.role;
  if (cs.bureaucrats.includes(n.id)) return null; // arguing: stays put, lane open
  if (role === 'minder' || role === 'shield_bearer') {
    // Minders stay within 4 m of the heir (Snare never decays while any agent is within 4 m).
    return at(lane(cs.blocked[0]!).x, lane(cs.blocked[0]!).z, 2.5);
  }
  if (role === 'corraller' || role === 'tracker') {
    const blockers = active.filter((m) => m.role === 'corraller' || m.role === 'tracker');
    const k = blockers.indexOf(n);
    const li = cs.blocked[k % 2]!;
    return at(lane(li).x, lane(li).z, R);
  }
  if (role === 'netter' || role === 'talker' || role === 'roper') {
    // Pincer at ±60° around the funnel, ~120° apart, inside net range.
    const pinc = active.filter((m) => m.role === 'netter' || m.role === 'talker' || m.role === 'roper');
    const k = pinc.indexOf(n);
    const f = lane(cs.funnel);
    const ang = ((k % 2 === 0 ? 60 : -60) * PI) / 180;
    const dx = f.x * dcos(ang) - f.z * dsin(ang);
    const dz = f.x * dsin(ang) + f.z * dcos(ang);
    const r = cs.protocol === 'B' ? Math.min(R, 14) : Math.min(R, 7);
    // Blockers missing? The first netter covers the best lane instead.
    if (!active.some((m) => m.role === 'corraller' || m.role === 'minder' || m.role === 'shield_bearer') && k === 0 && cs.phase === 'snatch') {
      const b0 = lane(cs.blocked[0]!);
      return at(b0.x, b0.z, Math.min(R, 7));
    }
    return at(dx, dz, r);
  }
  if (role === 'overwatch') {
    const f = lane(cs.funnel);
    return at(f.x, f.z, R + 8);
  }
  return at(lane(cs.blocked[1]!).x, lane(cs.blocked[1]!).z, R);
}

/** The agent's behaviour for intent `capture`. */
export function bCapture(ctx: AiContext, n: NpcState): void {
  const sq = ctx.squadById[n.squad];
  const cs = sq?.capture;
  const pl = ctx.player;
  const b = n.beh;
  if (!sq || !cs || !pl) return;
  const a = arch(ctx, n);
  if (cs.phase === 'bagged' || cs.phase === 'escaped') {
    stopMove(ctx, n);
    return;
  }
  const d = hdist(n.pos, pl.pos);
  // Protocol C: fall back 10 m, regroup out of sight for 15 s.
  if (cs.protocol === 'C' && ctx.t < cs.withdrawUntil) {
    const away = hdir(pl.pos, n.pos);
    moveTo(ctx, n, { x: n.pos.x + away.x * 10, y: n.pos.y, z: n.pos.z + away.z * 10 }, 'run', 2, 1.5);
    return;
  }
  // Shadowing: keep 40–80 m, out of the frustum when possible.
  if (cs.phase === 'shadowing') {
    if (d < 40) {
      const away = hdir(pl.pos, n.pos);
      moveTo(ctx, n, { x: pl.pos.x + away.x * 55, y: n.pos.y, z: pl.pos.z + away.z * 55 }, 'walk', 4, 3);
    } else if (d > 80) moveTo(ctx, n, pl.pos, 'walk', 4, 60);
    else stopMove(ctx, n);
    return;
  }
  // Approach: the talker walks up in the open, hat in hand; others drift into corral positions while he talks.
  if (cs.phase === 'approach' && n.role === 'talker') {
    face(ctx, n, pl.pos);
    if (d > 4.2) moveTo(ctx, n, pl.pos, 'walk', 2, 4);
    else {
      stopMove(ctx, n);
      if (b.n['greeted'] !== 1) {
        b.n['greeted'] = 1;
        b.n['greetedAt'] = ctx.t;
        bark(ctx, n, 'ai.plunkett.approach', { immediate: true });
        emit(ctx, 'ai.plunkett.approach', { npc: n.id, t: ctx.t });
      }
    }
    return;
  }
  // Polite periodic request bark (6–10 s) by the talker or foreman.
  if ((n.role === 'talker' || sq.members[0] === n.id) && ctx.t - (b.n['lastReq'] ?? -100) > 6 + 4 * ((n.uid % 7) / 7)) {
    b.n['lastReq'] = ctx.t;
    bark(ctx, n, 'ai.plunkett.request_tick');
  }
  // Protocol A: duck politely behind the nearest prop for 1.5 s when the player aims at them.
  if (cs.protocol === 'A' && b.s['tool'] === undefined && playerAimingAt(ctx, n, 8, 0.2) && b.n['duckUntil'] === undefined) {
    b.n['duckUntil'] = ctx.t + 1.5;
  }
  if (b.n['duckUntil'] !== undefined) {
    if (ctx.t < b.n['duckUntil']!) {
      setStance(ctx, n, 'crouch');
      stopMove(ctx, n);
      return;
    }
    delete b.n['duckUntil'];
    setStance(ctx, n, 'stand');
  }
  // Protocol B: real cover with the capture profile, ranged tools only.
  if (cs.protocol === 'B' && n.coverPoint < 0 && b.n['coverAsked'] !== 1 && n.role !== 'minder' && n.role !== 'shield_bearer') {
    b.n['coverAsked'] = 1;
    requestCover(ctx, n, 'normal', { profile: 'capture', center: pl.pos, radius: 20 });
  }
  // Tool use in progress?
  if (b.s['tool'] !== undefined) return toolUse(ctx, sq, n);
  // Move to the formation spot (or B-cover).
  let spot = formationSpot(ctx, sq, n);
  if (cs.protocol === 'B' && n.coverPoint >= 0) {
    const cp = ctx.ports.cover.get(n.coverPoint);
    if (cp) spot = cp.pos;
  }
  // The Chaperone's luggage advance: walk at 4 m/s, never runs, never stops.
  const minder = n.role === 'minder' || n.role === 'shield_bearer';
  if (minder) spot = pl.pos;
  if (spot) {
    const gait = minder ? 'walk' : d > 15 ? 'run' : 'walk';
    moveTo(ctx, n, spot, gait, 1, minder ? 0.9 : 1.0);
  }
  face(ctx, n, pl.pos);
  // Contact tools for minders.
  if (minder && d <= 1.2) {
    const tools = toolsOf(ctx, n);
    const sp = toolSpecs(ctx.preset.capture.throw_telegraph_s);
    if (tools.includes('grapple')) {
      // Snare +20/s while grappling.
      addSnare(ctx, sq, n, sp.grapple.snare * ctx.dt);
      if (b.n['grappling'] !== 1) {
        b.n['grappling'] = 1;
        ctx.out.push({ k: 'capture_tool', npc: n.id, tool: 'grapple', targetId: pl.id, aimPoint: pl.pos, snare: sp.grapple.snare, restrain_s: 0 });
      }
    } else if (tools.includes('fitting') && ctx.t - (b.n['lastTouch'] ?? -10) >= 2) {
      b.n['lastTouch'] = ctx.t;
      ctx.out.push({ k: 'capture_tool', npc: n.id, tool: 'fitting', targetId: pl.id, aimPoint: pl.pos, snare: sp.fitting.snare, restrain_s: 0 });
      addSnare(ctx, sq, n, sp.fitting.snare);
    }
  } else b.n['grappling'] = 0;
  // Start a capture tool when holding a capture token and the gaps allow.
  if (cs.phase !== 'snatch' && cs.phase !== 'ambush') return;
  if (!n.tokens.capture) {
    // Stinger fire (rock salt, wax) with a fire token: nonlethal, legs.
    if (n.tokens.fire && n.target === pl.id && canFire(ctx, n) && targetVisible(ctx, n) && ctx.t - n.lastShotAt > ctx.preset.hit_intent_interval_s) {
      if (b.n['stingTg'] === undefined) {
        telegraph(ctx, n, 'raise', ctx.preset.gunplay_mirror.telegraph_s, pl.id);
        b.n['stingTg'] = ctx.t;
      } else if (ctx.t - b.n['stingTg']! >= ctx.preset.gunplay_mirror.telegraph_s) {
        aimAt(ctx, n, pl.pos, true);
        const m = fireAt(ctx, n, pl.id, { telegraphDone: true });
        n.flags.telegraphing = false;
        delete b.n['stingTg'];
        if (m === 'hit') bark(ctx, n, 'ai.plunkett.stinger_hit');
      }
    }
    return;
  }
  const choice = pickTool(ctx, n, cs, d);
  if (!choice) return;
  if (ctx.t < cs.immunityUntil) return; // restraint immunity
  if (ctx.t < cs.restraintEndsAt) return; // a restraint is running: no chain-stun
  if (ctx.t - Math.max(cs.lastThrowAt, cs.lastThrowResolvedAt) < ctx.cfg.captureThrowGap_s) return;
  if (cs.lastThrowAt > cs.lastThrowResolvedAt && ctx.t - cs.lastThrowAt < 2.5) return; // previous throw unresolved
  b.s['tool'] = choice;
  b.n['toolT'] = 0;
  go(n, 'tool');
  void a;
}

function pickTool(ctx: AiContext, n: NpcState, cs: CaptureSquadState, d: number): CaptureTool | null {
  const sp = toolSpecs(ctx.preset.capture.throw_telegraph_s);
  const tools = toolsOf(ctx, n);
  for (const t of tools) {
    const s = sp[t];
    if (t === 'grapple' || t === 'fitting') continue;
    if (cs.protocol === 'B' && !s.ranged) continue; // ranged tools only under Protocol B
    if (t === 'chloroform') {
      // Only from behind.
      const pl = ctx.player!;
      const behind = pl.aimDir.x * (n.pos.x - pl.pos.x) + pl.aimDir.z * (n.pos.z - pl.pos.z) < 0;
      if (!behind || d > s.range_m) continue;
      return t;
    }
    if (d <= s.range_m && (t !== 'net' || d >= 1.5)) return t;
  }
  return null;
}

function toolUse(ctx: AiContext, sq: SquadState, n: NpcState): void {
  const cs = sq.capture!;
  const pl = ctx.player!;
  const b = n.beh;
  const tool = b.s['tool'] as CaptureTool;
  const sp = toolSpecs(ctx.preset.capture.throw_telegraph_s)[tool];
  const tt = (b.n['toolT'] = (b.n['toolT'] ?? 0) + ctx.dt);
  stopMove(ctx, n);
  face(ctx, n, pl.pos);
  if (tt <= ctx.dt + 1e-9) {
    telegraph(ctx, n, sp.telegraph, sp.telegraph_s, pl.id);
    b.n['lock'] = 1;
    if (tool === 'net' || tool === 'parcel_gun' || tool === 'bolas' || tool === 'lasso') bark(ctx, n, 'ai.plunkett.capture_windup', { immediate: true });
    emit(ctx, 'ai.plunkett.capture_windup', { npc: n.id, tool, t: ctx.t });
  }
  if (tt >= sp.telegraph_s) {
    b.n['lock'] = 0;
    n.flags.telegraphing = false;
    // Camera: the 3 s exposure needs LOS throughout; it reveals her with a flash.
    ctx.out.push({ k: 'capture_tool', npc: n.id, tool, targetId: pl.id, aimPoint: { x: pl.pos.x, y: pl.pos.y + 0.6, z: pl.pos.z }, snare: sp.snare * ctx.preset.capture.snare_gain_mult, restrain_s: sp.restrain_s });
    cs.lastThrowAt = ctx.t;
    if (tool === 'catch_pole' || tool === 'chloroform') {
      // Contact tools resolve immediately when in reach.
      if (hdist(n.pos, pl.pos) <= sp.range_m + 0.3) {
        if (sp.snare > 0) addSnare(ctx, sq, n, sp.snare);
        cs.lastThrowResolvedAt = ctx.t;
      }
    }
    emit(ctx, 'ai.plunkett.capture_throw', { npc: n.id, tool, t: ctx.t });
    delete b.s['tool'];
    setToken(ctx, n, 'capture', false);
    go(n, 'formation');
    void u;
  }
}

/** Agents downed hand the player a business card (comic pickup, no stats). */
export function agentDowned(ctx: AiContext, n: NpcState): void {
  if (arch(ctx, n).class !== 'agent') return;
  emit(ctx, 'ai.plunkett.business_card', { npc: n.id, pos: n.pos, t: ctx.t });
  void aliveNpc;
  void releaseCover;
}
