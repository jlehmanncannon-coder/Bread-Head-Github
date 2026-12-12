/**
 * The AI world: state creation, spawning, and the fixed-step tick that runs every stage in the b.3 order:
 *   1 event intake   2 perception   3 squads   4 brains   5 tactical queries   7 behaviours   8 barks   9 statistical
 * (stage 6, paths, and the motor are the nav area's and the client's). Everything is driven by an explicit tick.
 */
import type { Effect, EventBus, Vec3 } from '../core';
import { anim } from './act';
import { bark } from './barks';
import { bAdvance, bDrag, bFlank, bFlee, bIdle, bInvestigate, bPeekFire, bPickUpWeapon, bReload, bRetreat, bRegroup, bRetrieveHat, bRush, bSearch, bSuppress, bSurrender, bTakeCover, bThrow } from './behaviours';
import { bAmbush, bCharge, bCrawl, bHoldPost, bLastStand, bRideBy, bSniper } from './behavioursMore';
import { reactionTime } from './accuracy';
import { startIntent, think, thinkInterval, updateTracking } from './brain';
import { agentDowned, bCapture, captureIntake, newCaptureState, runCaptureSquads } from './capture';
import { bCivilian, witnessDeeds } from './civilians';
import { bCompanion, companionDirector, recordKill } from './companion';
import { makeConfig, type AiConfig } from './config';
import { activeNpc, aliveNpc, arch, castRay, emit, type AiContext, type Budgets } from './context';
import type { AiData } from './data';
import { bDuel } from './duel';
import { hdist, vdist } from './detMath';
import { npcRelation, mayFire } from './factions';
import { updateLod } from './lod';
import { findSlot, notePeekSpot } from './memory';
import { decayAwareness, deliverShares, engage, inPlayerFrustum, intakeSounds, interrupt, propagateAlarms, runPerception, slotFor } from './perception';
import type { AiPorts, Figure, TickInputs } from './ports';
import { selectThinks, type ThinkCandidate } from './scheduler';
import { processBarkQueues } from './barks';
import { addMorale, moraleRecovery, runSquads } from './squad';
import { releaseCover, runTacticalQueries } from './tactical';
import { allocateGlobalTokens, pruneInFlight, setToken } from './tokens';
import { npcRelevance } from './lod';
import type { AiState, Command, IntentId, NpcState, PlanId, SquadState, TokenKind } from './types';

export const STEP_S = 1 / 60;

// ------------------------------------------------------------------------------------------------- creation

export interface CreateOptions {
  seed: number;
  /** Difficulty preset id from difficulty.json (defaults to the file's default_preset). */
  preset?: string;
  config?: Partial<AiConfig>;
  playerId?: string;
}

export function createAiState(data: AiData, opts: CreateOptions): AiState {
  const preset = opts.preset ?? data.difficulty.default_preset;
  if (!data.presetById[preset]) throw new Error(`unknown difficulty preset ${preset}; presets are ${data.presetIds.join(', ')}`);
  const emptyHolders = { fire: [], advance: [], flank: [], throw: [], melee: [], capture: [] } as AiState['holders'];
  return {
    version: 1,
    config: makeConfig(opts.config),
    seed: opts.seed >>> 0,
    tick: 0,
    acc: 0,
    preset,
    quality: 0,
    npcs: [],
    squads: [],
    reserved: {},
    dangers: [],
    pendingShares: [],
    holders: emptyHolders,
    lastTokenAllocTick: -1000,
    hitsInFlight: [],
    lastPlayerHitAt: -1e9,
    lastNearMissOnPlayerAt: -1e9,
    mercyUntil: -1e9,
    mercyCooldownUntil: -1e9,
    nextShotId: 1,
    nextUid: 1,
    player: {
      id: opts.playerId ?? 'player',
      coverState: 'none',
      coverSince: 0,
      leftCoverAt: -1e9,
      peekSpots: [],
      lastPeekSpotRepeatAt: -1e9,
      reloadingSince: -1,
      aimHistory: [],
      lastLethalShotAtAgentsAt: -1e9,
      firedAtLawAt: -1e9,
      surrenderedAt: -1e9,
      lastSeenByAnyAt: -1e9,
      hostileFactions: {},
      factionFire: {},
    },
    companion: { kills: [], suppressOnlyUntil: -1e9, lastCallAt: -1e9, lastPlayerAimHits: [], playerDamagedAt: {}, coveringUntil: -1e9 },
    statGroups: [],
    statClashes: [],
    stats: {
      shotsAtPlayer: 0,
      hitIntentShots: 0,
      forcedMissesSpacing: 0,
      forcedMissesUnseen: 0,
      barks: 0,
      flankPlans: 0,
      flanksExecuted: 0,
      dynamiteThrows: 0,
      tokenSamples: 0,
      tokenSum: 0,
      tokenTimeline: [],
      thinks: 0,
      thinksSkipped: 0,
      raysUsed: 0,
      maxRaysInTick: 0,
      maxThinksInTick: 0,
      maxQueriesInTick: 0,
      qualityChanges: [],
      lethalAgentCommands: 0,
      playerHitPlan: [],
    },
    witnessed: {},
    rngCounters: {},
    carry: null,
  };
}

export interface SpawnSpec {
  id: string;
  archetype: string;
  pos: Vec3;
  yaw?: number;
  role?: string;
  /** Ambush post / defended objective / kill-zone centre. */
  post?: Vec3 | null;
  mode?: string;
}

function tokensOff(): Record<TokenKind, boolean> {
  return { fire: false, advance: false, flank: false, throw: false, melee: false, capture: false };
}
function tokensT(): Record<TokenKind, number> {
  return { fire: -1, advance: -1, flank: -1, throw: -1, melee: -1, capture: -1 };
}

/** Spawn one NPC into a squad (a solo squad is created when `squadId` is omitted). Slots follow uid order. */
export function spawnNpc(st: AiState, data: AiData, spec: SpawnSpec, squadId?: number): NpcState {
  const a = data.archetypeById[spec.archetype];
  if (!a) throw new Error(`unknown archetype ${spec.archetype}`);
  if (st.npcs.some((n) => n.id === spec.id)) throw new Error(`duplicate npc id ${spec.id}`);
  let sq = squadId !== undefined ? st.squads.find((s) => s.id === squadId) : undefined;
  if (!sq) sq = newSquad(st, data, null, a.faction, [], '');
  const uid = st.nextUid++;
  const n: NpcState = {
    id: spec.id,
    uid,
    archetype: a.id,
    faction: a.faction,
    squad: sq.id,
    role: spec.role ?? a.roles[0] ?? 'suppressor',
    slot: st.npcs.length,
    lod: 0,
    demoteHeld: 0,
    pos: { ...spec.pos },
    vel: { x: 0, y: 0, z: 0 },
    yaw: spec.yaw ?? 0,
    stance: 'stand',
    hp: a.health.hp,
    hpMax: a.health.hp,
    morale: a.combat.morale_start,
    suppression: 0,
    bleedStacks: 0,
    flags: { inCover: false, peeking: false, reloading: false, mounted: a.mounted, downed: false, dead: false, surrendered: false, fled: false, restrained: false, hatLost: false, disarmed: false, limp: false, armWing: false, telegraphing: false, visibleToPlayer: false, stabilised: false, withdrawn: false },
    intent: 'idle',
    intentSince: 0,
    commitUntil: 0,
    lastIntent: 'idle',
    beh: { state: 'start', t: 0, n: {}, s: {}, v: {} },
    scores: {},
    memory: [],
    target: null,
    tTrack: 0,
    firstShotPending: true,
    tokens: tokensOff(),
    tokenSince: tokensT(),
    lastTokenAt: -1e9,
    coverPoint: -1,
    coverSince: 0,
    coverPenetrations: 0,
    coverQuery: '',
    coverQueryTick: 0,
    coverResult: -2,
    coverOpts: { cx: -1e9, cy: -1e9, cz: -1e9, radius: -1, ox: -1e9, oz: -1e9, objective: '', ax: -1e9, az: -1e9, amin: 0, amax: 0, profile: '' },
    navGoal: null,
    nextThinkTick: st.tick + 1 + (uid % 6),
    lastInterruptTick: -1000,
    thinkDueSince: 0,
    rngCounter: 0,
    flinchUntil: -1e9,
    flinchMult: 1,
    noFireUntil: -1e9,
    limpUntil: -1e9,
    armWingUntil: -1e9,
    lastHitAt: -1e9,
    lastNearMissAt: -1e9,
    lastNearMissBarkAt: -1e9,
    lastShotAt: -1e9,
    lastHitIntentAt: -1e9,
    peekSide: 0,
    hitWhilePeekingSide: 99,
    alarm: 0,
    alarmHoldUntil: -1e9,
    alarmRelayTick: -1,
    awarenessState: 'unaware',
    seenByPlayerSince: -1,
    seenByPlayer: false,
    lastSeenByPlayerAt: -1e9,
    heardByPlayerAt: -1e9,
    ammoInMag: 0,
    thrownLeft: a.loadout.thrown?.count ?? 0,
    mode: spec.mode ?? '',
    modeSince: st.tick / 60,
    home: { ...spec.pos },
    stats: { engagedAt: -1, firstCoverAt: -1, shots: 0, hitIntentShots: 0, openSince: -1, openViolations: 0, tokenTime: 0 },
    diedAt: -1,
    order: '',
    orderSince: 0,
    wants: '',
    reactUntil: -1e9,
    warnedAt: -1,
    hatPos: null,
    weaponPos: null,
    downedAt: -1,
    seenTimer: 0,
    nearMissCount: 0,
    post: spec.post ? { ...spec.post } : null,
  };
  st.npcs.push(n);
  sq.members.push(n.id);
  sq.startCount++;
  if (!sq.leader && (n.role === 'leader' || sq.members.length === 1)) sq.leader = n.id;
  if (n.role === 'leader') sq.leader = n.id;
  if (spec.post && sq.opening === 'ambush') n.mode = '';
  return n;
}

function newSquad(st: AiState, data: AiData, templateId: string | null, faction: string, plans: string[], opening: string): SquadState {
  const t = templateId ? data.templateById[templateId] : undefined;
  const id = st.squads.length ? st.squads[st.squads.length - 1]!.id + 1 : 1;
  const sq: SquadState = {
    id,
    template: templateId ?? '',
    faction,
    members: [],
    leader: null,
    plan: 'none',
    planSince: st.tick / 60,
    planData: { flanker: null, side: null, flankPoint: null, startAt: 0, barkAt: 0 },
    plansAllowed: (plans.length ? plans : ['hold_and_suppress', 'fall_back', 'regroup', 'rout', 'search']) as PlanId[],
    lastFlankAt: -1e9,
    lastThrowAt: -1e9,
    plansDisabledUntil: -1e9,
    fireTokenDelta: 0,
    successionAt: -1,
    headless: false,
    playerPinnedSince: -1,
    morale: 100,
    recentDeaths: [],
    startCount: 0,
    rally: null,
    fallbackAnchor: null,
    barkQueue: [],
    lastBarkAt: -1e9,
    barkCooldowns: {},
    barkHistory: {},
    rngCounter: 0,
    engagedWithPlayer: false,
    opening,
    openingDoneAt: -1,
    routAtLossesFrac: t?.rout_at_losses_frac ?? 0,
    tokenCaps: (t?.token_caps ?? {}) as SquadState['tokenCaps'],
    behaviourContext: t?.behaviour_context ?? '',
    capture: faction === 'plunkett_agency' ? newCaptureState(st.tick / 60, opening) : null,
  };
  st.squads.push(sq);
  return sq;
}

export interface SquadSpawnMember {
  id: string;
  pos: Vec3;
  yaw?: number;
  post?: Vec3 | null;
}

/**
 * Spawn a squad from a squads.json template. `members` gives ids and positions for every expanded template member
 * (members with `count` expand in order). Opening overrides the template's (ambush, warn, polite_approach...).
 */
export function spawnSquad(st: AiState, data: AiData, templateId: string, members: SquadSpawnMember[], opts: { opening?: string } = {}): SquadState {
  const t = data.templateById[templateId];
  if (!t) throw new Error(`unknown squad template ${templateId}`);
  const roster: { archetype: string; role: string }[] = [];
  for (const m of t.members) for (let i = 0; i < (m.count ?? 1); i++) roster.push({ archetype: m.archetype, role: m.role });
  if (members.length < roster.length) throw new Error(`template ${templateId} needs ${roster.length} members, got ${members.length}`);
  const sq = newSquad(st, data, templateId, t.faction, t.plans, opts.opening ?? t.opening ?? '');
  roster.forEach((r, i) => {
    const m = members[i]!;
    const n = spawnNpc(st, data, { id: m.id, archetype: r.archetype, pos: m.pos, yaw: m.yaw, role: r.role, post: m.post ?? null }, sq.id);
    if (sq.opening === 'ambush' && m.post) n.post = { ...m.post };
  });
  return sq;
}

// ------------------------------------------------------------------------------------------------- tick

export interface TickResult {
  commands: Command[];
  events: { type: string; payload: unknown }[];
  effects: Effect[];
  /** AI steps run this call (0 or more; the Gilded Hour runs fewer per real tick). */
  steps: number;
  work: Budgets;
}

/**
 * Advance the AI. `inputs.dt` is real seconds, scaled by `inputs.worldScale`; AI stages run once per crossed 1/60 s
 * world boundary (b.5 rule 4). Per-step inputs (hits, sounds...) are consumed by the first step of the call.
 */
export function tickAi(st: AiState, data: AiData, ports: AiPorts, inputs: TickInputs, bus?: EventBus | null): TickResult {
  const result: TickResult = { commands: [], events: [], effects: [], steps: 0, work: { rays: 0, thinks: 0, queries: 0, queryRays: 0, simplified: 0 } };
  st.acc += inputs.dt * (inputs.worldScale ?? 1);
  let first = true;
  while (st.acc >= STEP_S - 1e-9) {
    st.acc -= STEP_S;
    const stepInputs = first ? inputs : emptyStepInputs(inputs);
    first = false;
    const ctx = makeContext(st, data, ports, stepInputs, bus ?? null, result);
    step(ctx);
    result.steps++;
    result.work.rays += ctx.used.rays;
    result.work.thinks += ctx.used.thinks;
    result.work.queries += ctx.used.queries;
    result.work.queryRays += ctx.used.queryRays;
  }
  // If no step ran (Gilded Hour), inputs carry over to the next step: queue them.
  if (first) carryInputs(st, inputs);
  return result;
}

function emptyStepInputs(i: TickInputs): TickInputs {
  return { ...i, sounds: [], hits: [], nearMisses: [], explosions: [], deaths: [], blocksDestroyed: [], deeds: [], signals: [], captureHits: [], dangers: [], companionCommands: [], duelSignal: false };
}

/** Inputs that arrived during a real tick in which no world step ran (Gilded Hour) wait in the state. */
function carryInputs(st: AiState, i: TickInputs): void {
  const prev = st.carry;
  if (!prev) {
    st.carry = { ...i, player: null };
    return;
  }
  st.carry = mergeInputs(prev, i);
  st.carry.player = null;
}

function mergeInputs(a: TickInputs, b: TickInputs): TickInputs {
  return {
    ...b,
    sounds: a.sounds.concat(b.sounds),
    hits: a.hits.concat(b.hits),
    nearMisses: a.nearMisses.concat(b.nearMisses),
    explosions: a.explosions.concat(b.explosions),
    deaths: a.deaths.concat(b.deaths),
    blocksDestroyed: a.blocksDestroyed.concat(b.blocksDestroyed),
    deeds: a.deeds.concat(b.deeds),
    signals: a.signals.concat(b.signals),
    captureHits: a.captureHits.concat(b.captureHits),
    dangers: a.dangers.concat(b.dangers),
    companionCommands: (a.companionCommands ?? []).concat(b.companionCommands ?? []),
    duelSignal: !!(a.duelSignal || b.duelSignal),
  };
}

function makeContext(st: AiState, data: AiData, ports: AiPorts, inputs: TickInputs, bus: EventBus | null, result: TickResult): AiContext {
  let ins = inputs;
  if (st.carry) {
    ins = mergeInputs(st.carry, inputs);
    ins.player = inputs.player;
    st.carry = null;
  }
  const figs = [...ports.figures.all()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const figById: Record<string, Figure> = {};
  for (const f of figs) figById[f.id] = f;
  const npcById: Record<string, NpcState> = {};
  for (const n of st.npcs) npcById[n.id] = n;
  const squadById: Record<number, SquadState> = {};
  for (const s of st.squads) squadById[s.id] = s;
  const cfg = st.config;
  const q = st.quality;
  const player = ins.player;
  if (player) st.player.id = player.id;
  return {
    st,
    data,
    cfg,
    ports,
    preset: data.presetById[st.preset]!,
    inputs: ins,
    bus,
    out: result.commands,
    t: (st.tick + 1) * STEP_S,
    dt: STEP_S,
    tick: st.tick + 1,
    figs,
    figById,
    player,
    playerFig: player ? (figById[player.id] ?? null) : null,
    npcById,
    squadById,
    budget: { rays: cfg.budgetRays, thinks: cfg.budgetThinks, queries: cfg.budgetQueries * (q >= 2 ? 1 : 1), queryRays: cfg.budgetQueryRays, simplified: cfg.budgetSimplified },
    used: { rays: 0, thinks: 0, queries: 0, queryRays: 0, simplified: 0 },
    skipped: 0,
    effects: result.effects,
    events: result.events,
  };
}

function step(ctx: AiContext): void {
  const st = ctx.st;
  st.tick = ctx.tick;
  // Quality level is an input (b.5 rule 3): apply on the tick boundary and record it.
  if (ctx.inputs.quality !== undefined && ctx.inputs.quality !== st.quality) {
    st.quality = ctx.inputs.quality;
    st.stats.qualityChanges.push({ tick: st.tick, level: st.quality });
    emit(ctx, 'ai.quality', { level: st.quality, tick: st.tick });
  }
  syncFigures(ctx);
  // 1. Event intake.
  intakePlayer(ctx);
  intakeCombat(ctx);
  intakeSounds(ctx);
  captureIntake(ctx);
  witnessDeeds(ctx);
  // LOD (every 15 ticks).
  updateLod(ctx);
  // 2. Perception.
  const prevStates: Record<string, string> = {};
  for (const n of st.npcs) prevStates[n.id] = n.awarenessState;
  runPerception(ctx);
  decayAwareness(ctx);
  deliverShares(ctx);
  propagateAlarms(ctx);
  playerViewOfNpcs(ctx);
  onEngagements(ctx, prevStates);
  // 3. Squads, tokens, capture plans, companions.
  runSquads(ctx);
  runCaptureSquads(ctx);
  allocateGlobalTokens(ctx);
  companionDirector(ctx);
  moraleRecovery(ctx);
  // 4. Brains.
  runBrains(ctx);
  // 5. Tactical queries.
  runTacticalQueries(ctx);
  // 7. Behaviours.
  runBehaviours(ctx);
  // 8. Barks.
  processBarkQueues(ctx);
  // Book-keeping and metrics.
  housekeeping(ctx);
  st.stats.maxRaysInTick = Math.max(st.stats.maxRaysInTick, ctx.used.rays);
  st.stats.maxThinksInTick = Math.max(st.stats.maxThinksInTick, ctx.used.thinks);
  st.stats.maxQueriesInTick = Math.max(st.stats.maxQueriesInTick, ctx.used.queries);
}

function syncFigures(ctx: AiContext): void {
  for (const n of ctx.st.npcs) {
    const f = ctx.figById[n.id];
    if (!f) continue;
    n.pos = { x: f.pos.x, y: f.pos.y, z: f.pos.z };
    n.vel = { x: f.vel.x, y: f.vel.y, z: f.vel.z };
    n.yaw = f.yaw;
    if (!f.alive && !n.flags.dead) markDead(ctx, n);
  }
}

// ------------------------------------------------------------------------------------------------- intake

function intakePlayer(ctx: AiContext): void {
  const pl = ctx.player;
  const pm = ctx.st.player;
  if (!pl) return;
  // Cover state transitions (e.7).
  const covered = pl.coverState !== 'none';
  const wasCovered = pm.coverState !== 'none';
  if (covered && !wasCovered) {
    pm.coverSince = ctx.t;
    for (const sq of ctx.st.squads) {
      if (!sq.engagedWithPlayer) continue;
      const sp = (sq.leader && ctx.npcById[sq.leader]) || null;
      const speaker = sp && activeNpc(sp) ? sp : sq.members.map((id) => ctx.npcById[id]!).find((m) => m && activeNpc(m));
      if (speaker) bark(ctx, speaker, 'ai.squad.player_pinned', { refPos: pl.pos, shareEntity: pl.id });
    }
  }
  if (!covered && wasCovered) {
    pm.leftCoverAt = ctx.t;
    // Leaving cover: tokens re-evaluate within 0.5 s; first shot after re-acquire has m_first.
    ctx.st.lastTokenAllocTick = Math.min(ctx.st.lastTokenAllocTick, ctx.tick - 30);
    for (const n of ctx.st.npcs) if (n.target === pl.id) n.firstShotPending = true;
  }
  pm.coverState = pl.coverState;
  // Peek spots: peeking or leaning from the same spot twice within 6 s -> callout and pre-aim.
  if ((pl.coverState === 'peeking' || pl.coverState === 'leaning') && pl.peekPos) {
    const last = pm.peekSpots[pm.peekSpots.length - 1];
    const fresh = !last || ctx.t - last.t > 0.5 || vdist(last.pos, pl.peekPos) > 0.3;
    if (fresh) {
      const repeat = notePeekSpot(pm.peekSpots, pl.peekPos, ctx.t, ctx.data.perception.memory);
      if (repeat && ctx.t - pm.lastPeekSpotRepeatAt > 1) {
        pm.lastPeekSpotRepeatAt = ctx.t;
        const holder = ctx.st.npcs.find((n) => n.tokens.fire && activeNpc(n));
        if (holder) bark(ctx, holder, 'ai.perception.player_peek_spot_repeat', { refPos: pl.peekPos, shareEntity: pl.id });
      }
    } else last.t = ctx.t;
  }
  // Aim history (aimed_at terms, bound waits, rush blocks): keep 2.5 s.
  pm.aimHistory.push({ t: ctx.t, origin: { ...pl.aimOrigin }, dir: { ...pl.aimDir } });
  while (pm.aimHistory.length && ctx.t - pm.aimHistory[0]!.t > 2.5) pm.aimHistory.shift();
  if (pm.aimHistory.length > 160) pm.aimHistory.splice(0, pm.aimHistory.length - 160);
  // Reload seen (enemy_reloading_seen; morale +3 to those who see it).
  if (pl.reloading && pm.reloadingSince < 0) {
    pm.reloadingSince = ctx.t;
    for (const n of ctx.st.npcs) {
      const s = findSlot(n, pl.id);
      if (!s || !activeNpc(n) || ctx.t - s.lastSeenTime > 0.5) continue;
      const near = hdist(n.pos, pl.pos) <= 6 || s.visFrac > 0.3;
      if (!near) continue;
      addMorale(ctx, n, ctx.data.squads.morale.ai_additions['player_reloading_seen'] ?? 3);
      bark(ctx, n, 'ai.perception.player_reload_seen', { refPos: pl.pos });
    }
  } else if (!pl.reloading) pm.reloadingSince = -1;
  if (pl.surrendering && ctx.t - pm.surrenderedAt > 5) {
    pm.surrenderedAt = ctx.t;
    const law = ctx.st.npcs.find((n) => activeNpc(n) && (n.faction === 'lawmen' || n.faction === 'town_security') && hdist(n.pos, pl.pos) < 60);
    if (law) {
      bark(ctx, law, 'ai.law.surrender_accepted', { immediate: true });
      bark(ctx, law, 'ai.law.arrest_approach');
    }
  }
}

function markDead(ctx: AiContext, n: NpcState): void {
  if (n.flags.dead) return;
  n.flags.dead = true;
  n.diedAt = ctx.t;
  releaseCover(ctx, n);
  for (const k of ['fire', 'advance', 'flank', 'throw', 'melee', 'capture'] as const) if (n.tokens[k]) setToken(ctx, n, k, false);
  for (const k of ['fire', 'capture'] as const) ctx.st.holders[k] = ctx.st.holders[k].filter((h) => h.npc !== n.id);
  ctx.ports.nav.cancelPath(n.id);
  const sq = ctx.squadById[n.squad];
  if (sq) sq.recentDeaths.push({ id: n.id, t: ctx.t });
  emit(ctx, 'ai.npc.dead', { npc: n.id, t: ctx.t });
  agentDowned(ctx, n);
  // Allies in view: morale −20, engaged on the killer if known; nearest ally with LOS barks man_down within 1 s.
  let nearest: NpcState | null = null;
  for (const m of ctx.st.npcs) {
    if (m === n || !activeNpc(m) || m.faction !== n.faction) continue;
    const d = hdist(m.pos, n.pos);
    if (d > 40) continue;
    addMorale(ctx, m, -20);
    interrupt(ctx, m);
    if (!nearest || d < hdist(nearest.pos, n.pos)) nearest = m;
  }
  if (nearest) bark(ctx, nearest, 'ai.squad.ally_downed', { refPos: n.pos });
}

function intakeCombat(ctx: AiContext): void {
  const pl = ctx.player;
  const add = ctx.data.squads.morale.ai_additions;
  const acc = ctx.data.accuracy.gunplay_multipliers.m_flinch;
  for (const h of ctx.inputs.hits) {
    const shooterFig = h.shooterId ? ctx.figById[h.shooterId] : null;
    // The player as victim.
    if (pl && h.victimId === pl.id) {
      ctx.st.lastPlayerHitAt = Math.max(ctx.st.lastPlayerHitAt, h.t);
      const idx = ctx.st.hitsInFlight.findIndex((x) => x.shooter === h.shooterId);
      if (idx >= 0) ctx.st.hitsInFlight.splice(idx, 1);
      const sh = h.shooterId ? ctx.npcById[h.shooterId] : null;
      if (sh) {
        const sq = ctx.squadById[sh.squad];
        if (sq) for (const id of sq.members) {
          const m = ctx.npcById[id];
          if (m && activeNpc(m)) addMorale(ctx, m, add['player_hit_by_squad'] ?? 4);
        }
        if (arch(ctx, sh).behaviours.includes('taunt_pose')) anim(ctx, sh, 'taunt_pose', 1.0);
        if (arch(ctx, sh).class === 'agent') bark(ctx, sh, 'ai.plunkett.stinger_hit');
      }
      continue;
    }
    const n = ctx.npcById[h.victimId];
    if (!n || n.flags.dead) continue;
    // Player (or companion) as shooter: hostility and kill accounting.
    if (pl && h.shooterId === pl.id) {
      if (h.lethal) ctx.st.player.hostileFactions[n.faction] = ctx.t;
      ctx.st.player.factionFire[`player>${n.faction}`] = ctx.t;
      if (n.faction === 'lawmen' || n.faction === 'town_security' || n.faction === 'company_police') ctx.st.player.firedAtLawAt = ctx.t;
      ctx.st.companion.playerDamagedAt[n.id] = ctx.t;
    } else if (shooterFig && shooterFig.kind === 'npc') {
      ctx.st.player.factionFire[`${shooterFig.faction}>${n.faction}`] = ctx.t;
    }
    if (h.killed && pl) {
      const shooterNpc = h.shooterId ? ctx.npcById[h.shooterId] : null;
      const hostileToPlayer = (() => {
        const f = ctx.figById[pl.id];
        return f ? mayFire(npcRelation(ctx, n, f)) : true;
      })();
      if (hostileToPlayer && (h.shooterId === pl.id || (shooterNpc && arch(ctx, shooterNpc).class === 'companion'))) recordKill(ctx, h.shooterId !== pl.id);
      if (h.shooterId === pl.id && h.zone === 'head') for (const c of ctx.st.npcs) if (activeNpc(c) && arch(ctx, c).class === 'companion') bark(ctx, c, 'ai.companion.player_kill');
    }
    n.lastHitAt = ctx.t;
    n.hp = Math.max(0, n.hp - h.damage);
    // Flinch: m_flinch 0.5 for 0.5 s; next shot delayed 0.3 s; morale −10; interrupt.
    n.flinchUntil = ctx.t + acc.after_hit.s;
    n.flinchMult = acc.after_hit.mult;
    n.noFireUntil = Math.max(n.noFireUntil, ctx.t + 0.3);
    addMorale(ctx, n, -10);
    if (n.flags.peeking) n.hitWhilePeekingSide = n.peekSide;
    if (h.throughCover) n.coverPenetrations++;
    // Engaged on the shooter.
    if (shooterFig) {
      const s = slotFor(ctx, n, shooterFig, 'sight', 0.03 * hdist(n.pos, shooterFig.pos));
      s.lkp = { ...shooterFig.pos };
      s.lkpTime = ctx.t;
      engage(ctx, n, s);
    }
    interrupt(ctx, n);
    if (h.damage >= 25) n.noFireUntil = Math.max(n.noFireUntil, ctx.t + 0.15 + 0.01 * h.damage);
    for (const e of h.effects) {
      switch (e) {
        case 'arm_wing':
          n.flags.armWing = true;
          n.armWingUntil = ctx.t + 4;
          if (h.damage >= 30 && rndN(ctx, n) < 0.35) dropWeapon(ctx, n);
          break;
        case 'limp':
          n.flags.limp = true;
          n.limpUntil = ctx.t + 8;
          break;
        case 'disarm':
          dropWeapon(ctx, n);
          addMorale(ctx, n, -25);
          bark(ctx, n, 'ai.damage.disarmed');
          break;
        case 'bleed':
          n.bleedStacks++;
          addMorale(ctx, n, -10);
          break;
        case 'hat_off':
          n.flags.hatLost = true;
          n.hatPos = { x: n.pos.x + h.dir.x * 1.5, y: n.pos.y, z: n.pos.z + h.dir.z * 1.5 };
          n.noFireUntil = Math.max(n.noFireUntil, ctx.t + 1.2);
          addMorale(ctx, n, -15);
          bark(ctx, n, 'ai.damage.hat_lost');
          break;
        case 'buckle':
          n.noFireUntil = Math.max(n.noFireUntil, ctx.t + 2.5);
          addMorale(ctx, n, -20);
          anim(ctx, n, 'trousers_down', 2.5);
          bark(ctx, n, 'ai.damage.buckle', { immediate: true });
          break;
        case 'salt':
        case 'wax':
          addMorale(ctx, n, -20);
          break;
        case 'head_nonlethal':
          addMorale(ctx, n, -20);
          break;
        default:
          break;
      }
    }
    if (h.killed) {
      markDead(ctx, n);
      continue;
    }
    if (h.downed && arch(ctx, n).health.downed_allowed) {
      n.flags.downed = true;
      n.downedAt = ctx.t;
      releaseCover(ctx, n);
      for (const k of ['fire', 'advance', 'flank', 'throw', 'melee', 'capture'] as const) if (n.tokens[k]) setToken(ctx, n, k, false);
      startIntent(ctx, n, 'crawl');
      emit(ctx, 'ai.npc.downed', { npc: n.id, t: ctx.t });
      agentDowned(ctx, n);
      if (arch(ctx, n).class === 'companion') bark(ctx, n, 'ai.companion.downed', { immediate: true });
      for (const m of ctx.st.npcs) if (m !== n && activeNpc(m) && m.faction === n.faction && hdist(m.pos, n.pos) < 40) addMorale(ctx, m, -20);
    } else bark(ctx, n, 'ai.damage.hit_survived');
  }
  for (const m of ctx.inputs.nearMisses) {
    if (pl && m.victimId === pl.id) {
      ctx.st.lastNearMissOnPlayerAt = ctx.t;
      continue;
    }
    const n = ctx.npcById[m.victimId];
    if (!n || !activeNpc(n)) continue;
    // c.6: suppression +0.15 (cover hit +0.3), morale −2, engaged with error 3% d, flinch 0.8 for 0.3 s, interrupt.
    n.suppression = Math.min(1, n.suppression + (m.coverHit ? 0.3 : 0.15));
    addMorale(ctx, n, add['near_miss'] ?? -2);
    n.lastNearMissAt = ctx.t;
    if (m.dist <= 2) n.nearMissCount++;
    if (n.flags.peeking) n.hitWhilePeekingSide = n.peekSide;
    if (ctx.t >= n.flinchUntil || n.flinchMult > acc.after_near_miss.mult) {
      n.flinchUntil = ctx.t + acc.after_near_miss.s;
      n.flinchMult = acc.after_near_miss.mult;
    }
    anim(ctx, n, 'flinch', 0.15);
    const shooter = m.shooterId ? ctx.figById[m.shooterId] : null;
    if (shooter) {
      const s = slotFor(ctx, n, shooter, 'sound', 0.03 * hdist(n.pos, shooter.pos));
      if (s.source !== 'sight' || ctx.t - s.lastSeenTime > 0.3) {
        s.lkp = { ...shooter.pos };
        s.lkpTime = ctx.t;
        s.lkpUnc0 = 0.03 * hdist(n.pos, shooter.pos);
      }
      engage(ctx, n, s);
      if (pl && shooter.id === pl.id) {
        if (m.lethal) ctx.st.player.hostileFactions[n.faction] = ctx.t;
        ctx.st.player.factionFire[`player>${n.faction}`] = ctx.t;
        if (n.faction === 'lawmen' || n.faction === 'town_security' || n.faction === 'company_police') ctx.st.player.firedAtLawAt = ctx.t;
      }
    }
    interrupt(ctx, n);
    if (ctx.t - n.lastNearMissBarkAt >= 5) {
      n.lastNearMissBarkAt = ctx.t;
      bark(ctx, n, 'ai.damage.near_miss');
    }
  }
  for (const e of ctx.inputs.explosions) {
    for (const n of ctx.st.npcs) {
      if (!activeNpc(n)) continue;
      const d = hdist(n.pos, e.pos);
      if (d > Math.max(6, e.radius * 1.5)) continue;
      n.suppression = 1;
      addMorale(ctx, n, add['dynamite_landed_within_6m'] ?? -10);
      if (e.killed.some((k) => ctx.npcById[k]?.squad === n.squad)) addMorale(ctx, n, add['explosion_killed_ally'] ?? -25);
      interrupt(ctx, n);
    }
  }
  for (const id of ctx.inputs.deaths) {
    const n = ctx.npcById[id];
    if (n) markDead(ctx, n);
  }
  for (const d of ctx.inputs.dangers) ctx.st.dangers.push({ pos: { ...d.pos }, radius: d.radius, until: ctx.t + d.duration_s, kind: d.kind });
  for (const cid of ctx.inputs.blocksDestroyed) {
    for (const n of ctx.st.npcs) {
      if (n.coverPoint < 0) continue;
      const cp = ctx.ports.cover.get(n.coverPoint);
      if (!cp || cp.colliderId === cid) {
        n.coverPenetrations = 99;
        interrupt(ctx, n);
      }
    }
  }
  // Danger reaction: anyone settled within 6 m of a fresh dynamite or firebomb moves (e.5).
  for (const dz of ctx.st.dangers) {
    if (dz.kind !== 'dynamite' && dz.kind !== 'firebomb') continue;
    for (const n of ctx.st.npcs) if (activeNpc(n) && hdist(n.pos, dz.pos) < ctx.data.cover.leave_rules.dynamite_within_m && n.intent !== 'take_cover') interrupt(ctx, n);
  }
}

function rndN(ctx: AiContext, n: NpcState): number {
  return ((n.uid * 2654435761 + ctx.tick * 40503) >>> 0) / 4294967296;
}

function dropWeapon(ctx: AiContext, n: NpcState): void {
  if (n.flags.disarmed) return;
  n.flags.disarmed = true;
  n.weaponPos = { x: n.pos.x + 1.5, y: n.pos.y, z: n.pos.z + 0.5 };
  ctx.out.push({ k: 'drop_weapon', npc: n.id });
  const w = ctx.ports.weapons.state(n.id);
  if (w.hasSecondary) {
    // Draw the secondary first (i.3).
    ctx.out.push({ k: 'switch_weapon', npc: n.id, slot: 'secondary' });
    bark(ctx, n, 'ai.weapon.empty_switch');
    n.flags.disarmed = false;
    n.noFireUntil = Math.max(n.noFireUntil, ctx.t + 0.3 + 0.3);
  }
  setToken(ctx, n, 'fire', false);
}

// ------------------------------------------------------------------------------------------------- perception helpers

/** The f.1 "seen" rule and the visible_to_player flag: frustum + LOS ray from the camera, every 0.1 s per NPC. */
function playerViewOfNpcs(ctx: AiContext): void {
  const pl = ctx.player;
  if (!pl) return;
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n) || n.lod !== 0) continue;
    if ((ctx.tick + n.slot) % 6 !== 0) {
      if (n.flags.visibleToPlayer) n.lastSeenByPlayerAt = ctx.t;
      continue;
    }
    const head = { x: n.pos.x, y: n.pos.y + (n.stance === 'crouch' ? 1.1 : 1.65), z: n.pos.z };
    let vis = false;
    if (inPlayerFrustum(ctx, head, 0)) {
      const r = castRay(ctx, pl.camera.pos, head, 'rays', true);
      vis = !!r && !r.blocked;
      if (!vis) {
        const torso = { x: n.pos.x, y: n.pos.y + (n.stance === 'crouch' ? 0.75 : 1.15), z: n.pos.z };
        const r2 = castRay(ctx, pl.camera.pos, torso, 'rays', true);
        vis = !!r2 && !r2.blocked;
      }
    }
    n.flags.visibleToPlayer = vis;
    if (vis) {
      n.lastSeenByPlayerAt = ctx.t;
      n.seenTimer += 6 * ctx.dt;
      if (n.seenTimer >= ctx.cfg.seenMin_s && !n.seenByPlayer) {
        n.seenByPlayer = true;
        emit(ctx, 'ai.seen_by_player', { npc: n.id, t: ctx.t });
      }
    } else n.seenTimer = 0;
    if (!n.seenByPlayer && ctx.t - n.heardByPlayerAt < 0.2) n.seenByPlayer = true;
  }
}

/** Reaction delays (h.5) and spot_enemy barks when an NPC becomes engaged. */
function onEngagements(ctx: AiContext, prev: Record<string, string>): void {
  for (const n of ctx.st.npcs) {
    if (!activeNpc(n)) continue;
    const was = prev[n.id];
    if (n.awarenessState === 'engaged' && was !== 'engaged') {
      const s = n.target ? findSlot(n, n.target) : n.memory.find((m) => m.awareness >= 100) ?? null;
      const surprised = was === 'unaware' || was === 'suspicious';
      let peripheral = false;
      if (s) {
        const fwd = { x: Math.sin(n.yaw), z: Math.cos(n.yaw) };
        const dx = s.lkp.x - n.pos.x;
        const dz = s.lkp.z - n.pos.z;
        const l = Math.sqrt(dx * dx + dz * dz) || 1;
        peripheral = (fwd.x * dx + fwd.z * dz) / l < 0.57;
      }
      n.reactUntil = ctx.t + reactionTime(ctx.data.accuracy, arch(ctx, n), ctx.preset, peripheral, surprised, n.suppression);
      interrupt(ctx, n);
      const sq = ctx.squadById[n.squad];
      if (s && sq && !sq.members.some((id) => id !== n.id && prev[id] === 'engaged')) {
        bark(ctx, n, 'ai.perception.first_contact', { refPos: s.lkp, shareEntity: s.entityId });
        if (n.faction === 'railroad_guards' || n.faction === 'town_security' || n.faction === 'company_police') bark(ctx, n, 'ai.guard.alarm', { immediate: true });
        if (sq.opening === 'intro_line' && sq.openingDoneAt < 0) {
          sq.openingDoneAt = ctx.t;
          const ld = (sq.leader && ctx.npcById[sq.leader]) || n;
          bark(ctx, ld, 'ai.hunter.intro', { immediate: true });
        }
      }
      // Lawmen warn first (f.23).
      if (pl(ctx) && (n.faction === 'lawmen' || n.faction === 'town_security' || n.faction === 'company_police') && n.warnedAt < 0) {
        const anyWarned = ctx.st.npcs.some((m) => m.faction === n.faction && m.warnedAt >= 0 && ctx.t - m.warnedAt < 30);
        if (!anyWarned && ctx.t - ctx.st.player.firedAtLawAt > 60) {
          bark(ctx, n, 'ai.law.warning', { immediate: true });
          n.warnedAt = ctx.t;
          for (const m of ctx.st.npcs) if (m.faction === n.faction && m.warnedAt < 0) m.warnedAt = ctx.t;
        } else if (anyWarned) n.warnedAt = ctx.st.npcs.find((m) => m.faction === n.faction && m.warnedAt >= 0)!.warnedAt;
      }
    }
    if (was === 'engaged' && n.awarenessState !== 'engaged' && n.target) bark(ctx, n, 'ai.perception.lost_contact', { shareEntity: n.target });
  }
}

function pl(ctx: AiContext): boolean {
  return !!ctx.player;
}

// ------------------------------------------------------------------------------------------------- brains and behaviours

function runBrains(ctx: AiContext): void {
  const cands: ThinkCandidate[] = [];
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n) || n.lod > 1) continue;
    if (n.nextThinkTick <= ctx.tick) cands.push({ slot: n.slot, dueTick: n.nextThinkTick, relevance: npcRelevanceCheap(ctx, n) });
  }
  if (!cands.length) return;
  const sel = selectThinks(cands, ctx.tick, ctx.budget.thinks, ctx.cfg.maxThinkSlipTicks);
  for (const slot of sel.run) {
    const n = ctx.st.npcs[slot]!;
    ctx.used.thinks++;
    updateTracking(ctx, n);
    think(ctx, n);
    n.nextThinkTick = ctx.tick + Math.max(1, Math.round(thinkInterval(ctx, n) / ctx.dt));
  }
  for (const slot of sel.skip) {
    const n = ctx.st.npcs[slot]!;
    ctx.st.stats.thinksSkipped++;
    n.nextThinkTick = ctx.tick + Math.max(1, Math.round(thinkInterval(ctx, n) / ctx.dt));
  }
}

function npcRelevanceCheap(ctx: AiContext, n: NpcState): number {
  return npcRelevance(ctx, n);
}

type Behaviour = (ctx: AiContext, n: NpcState) => void;
const BEHAVIOURS: Record<IntentId, Behaviour> = {
  idle: bIdle,
  investigate: bInvestigate,
  search: bSearch,
  take_cover: bTakeCover,
  peek_fire: bPeekFire,
  suppress: bSuppress,
  reload_in_cover: bReload,
  advance: bAdvance,
  flank: bFlank,
  rush_melee: bRush,
  throw_explosive: bThrow,
  retreat: bRetreat,
  regroup: bRegroup,
  flee: bFlee,
  surrender: bSurrender,
  drag_wounded: bDrag,
  retrieve_hat: bRetrieveHat,
  pick_up_weapon: bPickUpWeapon,
  sniper_overwatch: bSniper,
  mounted_ride_by: bRideBy,
  mounted_charge: bCharge,
  hold_post: bHoldPost,
  ambush: bAmbush,
  last_stand: bLastStand,
  crawl: bCrawl,
  capture: bCapture,
  companion_follow: bCompanion,
  civilian: bCivilian,
  duel: bDuel,
};

function runBehaviours(ctx: AiContext): void {
  let sctx: AiContext | null = null;
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n)) continue;
    if (n.flags.restrained) continue;
    if (n.lod >= 2) continue;
    let c = ctx;
    if (n.lod === 1) {
      // Simplified: motor every 4th tick.
      if ((ctx.tick + n.slot) % 4 !== 0) continue;
      sctx ??= { ...ctx, dt: ctx.dt * 4 };
      c = sctx;
    }
    // Timed effects.
    if (n.flags.limp && ctx.t >= n.limpUntil) n.flags.limp = false;
    if (n.flags.armWing && ctx.t >= n.armWingUntil) n.flags.armWing = false;
    if (n.flags.telegraphing && n.beh.n['lock'] !== 1) n.flags.telegraphing = false;
    // Reaction gate (h.5): no motor response before reactUntil; just turn toward the stimulus.
    if (ctx.t < n.reactUntil && n.intent !== 'crawl' && n.intent !== 'flee' && n.beh.n['lock'] !== 1) {
      const s = n.target ? findSlot(n, n.target) : null;
      if (s) c.out.push({ k: 'face', npc: n.id, at: s.lkp });
      continue;
    }
    const before = n.beh.state;
    const beforeIntent = n.intent;
    BEHAVIOURS[n.intent](c, n);
    if (n.intent === beforeIntent && n.beh.state === before) n.beh.t += c.dt;
    else if (n.intent === beforeIntent && n.beh.state !== before) {
      /* fresh sub-state: t stays 0 so entry actions run next tick */
    }
  }
}

// ------------------------------------------------------------------------------------------------- housekeeping

const TRANSIT: ReadonlySet<IntentId> = new Set<IntentId>(['rush_melee', 'advance', 'mounted_ride_by', 'mounted_charge', 'flee', 'surrender', 'crawl', 'flank', 'retreat', 'regroup', 'drag_wounded', 'retrieve_hat', 'pick_up_weapon', 'throw_explosive', 'capture', 'companion_follow', 'civilian', 'duel', 'last_stand', 'ambush', 'search', 'investigate', 'idle']);

function housekeeping(ctx: AiContext): void {
  const st = ctx.st;
  // Suppression decays (gunplay K.6 owns the rate; 0.25/s after 1 s without a near miss here).
  for (const n of st.npcs) {
    if (n.suppression > 0.6 && n.beh.n['suppBark'] !== 1 && activeNpc(n)) {
      n.beh.n['suppBark'] = 1;
      bark(ctx, n, 'ai.state.suppressed');
    } else if (n.suppression < 0.4 && n.beh.n['suppBark'] === 1) n.beh.n['suppBark'] = 0;
    if (n.suppression > 0 && ctx.t - n.lastNearMissAt > 1) n.suppression = Math.max(0, n.suppression - 0.25 * ctx.dt);
    // Open-stand violation (F1): in the open with a known threat > 1.5 s while cover exists within 12 m.
    if (n.lod === 0 && activeNpc(n) && n.awarenessState === 'engaged' && !n.flags.inCover && !TRANSIT.has(n.intent) && !(n.intent === 'take_cover' && (n.beh.state === 'move' || n.beh.state === 'query' || n.beh.state === 'settle'))) {
      if (n.stats.openSince < 0) n.stats.openSince = ctx.t;
      else if (ctx.t - n.stats.openSince > 1.5 && n.beh.n['openFlagged'] !== 1) {
        const s = n.target ? findSlot(n, n.target) : null;
        const coverNear = ctx.ports.cover.near(n.pos, 12).some((c) => !s || c.normal.x * (s.lkp.x - c.pos.x) + c.normal.z * (s.lkp.z - c.pos.z) > 0);
        if (coverNear) {
          n.stats.openViolations++;
          n.beh.n['openFlagged'] = 1;
          emit(ctx, 'ai.debug.open_stand_violation', { npc: n.id, intent: n.intent, state: n.beh.state, t: ctx.t });
        }
      }
    } else n.stats.openSince = -1;
    if (n.tokens.fire) n.stats.tokenTime += ctx.dt;
  }
  st.dangers = st.dangers.filter((d) => d.until > ctx.t);
  pruneInFlight(st, ctx.t);
  for (const sq of st.squads) sq.recentDeaths = sq.recentDeaths.filter((d) => ctx.t - d.t < 10);
  if (ctx.tick % 30 === 0) {
    const inUse = st.npcs.filter((n) => n.tokens.fire).length;
    st.stats.tokenSamples++;
    st.stats.tokenSum += inUse;
    st.stats.tokenTimeline.push(inUse);
    if (st.stats.tokenTimeline.length > 2400) st.stats.tokenTimeline.shift();
  }
  if (st.stats.playerHitPlan.length > 400) st.stats.playerHitPlan.splice(0, st.stats.playerHitPlan.length - 400);
}

// ------------------------------------------------------------------------------------------------- queries for clients and tests

export function npcById(st: AiState, id: string): NpcState | undefined {
  return st.npcs.find((n) => n.id === id);
}

/** Mark an NPC restrained (netted, hogtied) or released, e.g. companions or gang members netted by agents. */
export function setRestrained(st: AiState, id: string, on: boolean): void {
  const n = npcById(st, id);
  if (n) n.flags.restrained = on;
}
