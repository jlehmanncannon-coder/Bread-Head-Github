/**
 * The headless ARENA: a tiny 2D-plus-height world that implements every AI port (flat ground, boxes as cover and
 * walls, straight-line navigation with obstacle checks, simple projectiles with travel time, thrown dynamite, capture
 * tools) and a scripted or simple-policy player. It runs whole gunfights deterministically from a seed and reports
 * the design/ai.md o.2 metrics. All state is plain data (JSON round-trips mid-fight).
 */
import { EventBus, type Effect, type Vec3 } from '../../core';
import { rngAt } from '../aiRng';
import { generateCoverPoints } from '../coverGen';
import { reloadTime, type AiData } from '../data';
import { datan2, dcos, dsin, hdist, vdist } from '../detMath';
import { inPlayerFrustumRaw } from './view';
import type { AiPorts, BallisticTable, CaptureHitEvent, ExplosionEvent, Figure, HitEvent, NearMissEvent, NpcWeaponState, PlayerInput, SoundEvent, TickInputs } from '../ports';
import { buildNavGraph, findPath, insideAny, rayBoxes, toCollider, walkClear, type ABox, type NavGraph } from './geometry';
import { simpleBallisticTable } from '../accuracy';
import { createAiState, spawnNpc, spawnSquad, tickAi, type TickResult } from '../world';
import type { AiConfig } from '../config';
import type { AiState, Command, CoverPoint, PeekMode, Stance } from '../types';
import { botStep, newBotState, type BotPolicy, type BotState } from './playerBot';

// ------------------------------------------------------------------------------------------------- state

export interface ArenaWeapon {
  id: string | null;
  ammo: string | null;
  secondary: string | null;
  slot: 'primary' | 'secondary';
  mag: number;
  cap: number;
  reloadingUntil: number;
  readyAt: number;
  reload_s: number;
  thrownLeft: number;
  disarmed: boolean;
}

export interface ArenaFigure {
  id: string;
  kind: 'player' | 'npc';
  faction: string;
  archetype: string | null;
  pos: Vec3;
  vel: Vec3;
  yaw: number;
  stance: Stance;
  peek: PeekMode;
  alive: boolean;
  downed: boolean;
  surrendered: boolean;
  hp: number;
  hpMax: number;
  moveTo: Vec3 | null;
  gait: string;
  speedMult: number;
  mounted: boolean;
  weapon: ArenaWeapon;
  firedAt: number;
  restrainedUntil: number;
  isGang: boolean;
  /** Path cache for the nav port. */
  path: Vec3[];
  pathGoal: Vec3 | null;
  pathIdx: number;
}

export interface Projectile {
  id: number;
  owner: string;
  pos: Vec3;
  vel: Vec3;
  lethal: boolean;
  damage: number;
  floorHp: number;
  pellet: number;
  born: number;
  near: string[];
  alive: boolean;
}

export interface ThrownItem {
  id: number;
  owner: string;
  item: string;
  to: Vec3;
  landAt: number;
  blastAt: number;
  done: boolean;
  firebomb: boolean;
}

export interface CaptureShot {
  agent: string;
  tool: string;
  aim: Vec3;
  arriveAt: number;
  restrain_s: number;
  done: boolean;
}

export interface FightMetrics {
  firstEngageAt: number;
  firstShotAt: number;
  endAt: number;
  playerShots: number;
  playerKills: number;
  playerHits: number;
  playerDamage: number;
  playerDamageInCover: number;
  unexplainedHits: number;
  nearMissesOnPlayer: number;
  playerHitTimes: number[];
  playerDied: boolean;
  outcome: string;
  combatStart: number;
}

export interface ArenaState {
  seed: number;
  t: number;
  tick: number;
  boxes: ABox[];
  bounds: { min: Vec3; max: Vec3 };
  figures: ArenaFigure[];
  projectiles: Projectile[];
  thrown: ThrownItem[];
  captureShots: CaptureShot[];
  nextId: number;
  pending: { sounds: SoundEvent[]; hits: HitEvent[]; nearMisses: NearMissEvent[]; explosions: ExplosionEvent[]; deaths: string[]; captureHits: CaptureHitEvent[] };
  ai: AiState;
  bot: BotState;
  playerId: string;
  snare: number;
  agency: boolean;
  hostileEncounter: boolean;
  metrics: FightMetrics;
  over: boolean;
  /** Recorded per-tick quality inputs (replays). */
  qualityInputs: Record<string, number>;
  log: string[];
}

export interface ArenaSetup {
  seed: number;
  preset?: string;
  boxes: ABox[];
  bounds: { min: Vec3; max: Vec3 };
  player: { pos: Vec3; yaw?: number; weapon?: string; policy?: BotPolicy; hp?: number };
  config?: Partial<AiConfig>;
  agency?: boolean;
  hostileEncounter?: boolean;
}

const PLAYER_ID = 'player';

function makeWeapon(data: AiData, primary: string | null, secondary: string | null, ammoOverrides: Record<string, string>, thrown: number): ArenaWeapon {
  const def = primary ? data.weaponById[primary] : undefined;
  const usable = def && def.category !== 'melee' && def.category !== 'thrown' && def.action_type !== 'lasso' ? def : undefined;
  const id = usable ? usable.id : secondary && data.weaponById[secondary] && data.weaponById[secondary]!.category !== 'melee' && data.weaponById[secondary]!.category !== 'thrown' ? secondary : primary && def && def.category === 'thrown' ? primary : null;
  const w = id ? data.weaponById[id] : undefined;
  const cap = w ? Math.max(1, w.capacity) : 0;
  return {
    id,
    ammo: id ? (ammoOverrides[id] ?? w?.default_ammo_id ?? null) : null,
    secondary: id === secondary ? null : secondary,
    slot: id === secondary ? 'secondary' : 'primary',
    mag: cap,
    cap,
    reloadingUntil: -1,
    readyAt: 0,
    reload_s: reloadTime(w),
    thrownLeft: thrown,
    disarmed: false,
  };
}

export function createArena(data: AiData, setup: ArenaSetup): ArenaState {
  const ai = createAiState(data, { seed: setup.seed, ...(setup.preset ? { preset: setup.preset } : {}), ...(setup.config ? { config: setup.config } : {}), playerId: PLAYER_ID });
  const pw = setup.player.weapon ?? 'thackeray_m73_homesteader';
  const player: ArenaFigure = {
    id: PLAYER_ID,
    kind: 'player',
    faction: 'player',
    archetype: null,
    pos: { ...setup.player.pos },
    vel: { x: 0, y: 0, z: 0 },
    yaw: setup.player.yaw ?? Math.PI / 2,
    stance: 'stand',
    peek: 'hide',
    alive: true,
    downed: false,
    surrendered: false,
    hp: setup.player.hp ?? 150,
    hpMax: setup.player.hp ?? 150,
    moveTo: null,
    gait: 'walk',
    speedMult: 1,
    mounted: false,
    weapon: makeWeapon(data, pw, 'bellweather_arbiter', {}, 0),
    firedAt: -10,
    restrainedUntil: -1,
    isGang: false,
    path: [],
    pathGoal: null,
    pathIdx: 0,
  };
  return {
    seed: setup.seed,
    t: 0,
    tick: 0,
    boxes: setup.boxes.map((b) => ({ ...b, min: { ...b.min }, max: { ...b.max } })),
    bounds: setup.bounds,
    figures: [player],
    projectiles: [],
    thrown: [],
    captureShots: [],
    nextId: 1,
    pending: { sounds: [], hits: [], nearMisses: [], explosions: [], deaths: [], captureHits: [] },
    ai,
    bot: newBotState(setup.player.policy ?? 'peeker'),
    playerId: PLAYER_ID,
    snare: 0,
    agency: !!setup.agency,
    hostileEncounter: setup.hostileEncounter ?? true,
    metrics: { firstEngageAt: -1, firstShotAt: -1, endAt: -1, playerShots: 0, playerKills: 0, playerHits: 0, playerDamage: 0, playerDamageInCover: 0, unexplainedHits: 0, nearMissesOnPlayer: 0, playerHitTimes: [], playerDied: false, outcome: '', combatStart: -1 },
    over: false,
    qualityInputs: {},
    log: [],
  };
}

function npcFigure(data: AiData, id: string, archetype: string, pos: Vec3, yaw: number): ArenaFigure {
  const a = data.archetypeById[archetype]!;
  return {
    id,
    kind: 'npc',
    faction: a.faction,
    archetype,
    pos: { ...pos },
    vel: { x: 0, y: 0, z: 0 },
    yaw,
    stance: 'stand',
    peek: 'hide',
    alive: true,
    downed: false,
    surrendered: false,
    hp: a.health.hp,
    hpMax: a.health.hp,
    moveTo: null,
    gait: 'walk',
    speedMult: a.combat.move_speed_mult,
    mounted: a.mounted,
    weapon: makeWeapon(data, a.loadout.primary, a.loadout.secondary, a.loadout.ammo_overrides, a.loadout.thrown?.count ?? 0),
    firedAt: -10,
    restrainedUntil: -1,
    isGang: a.class === 'companion',
    path: [],
    pathGoal: null,
    pathIdx: 0,
  };
}

/** Add a squad from a template; members are placed at `positions` (expanded template order). */
export function addSquad(arena: ArenaState, data: AiData, template: string, positions: Vec3[], opts: { opening?: string; posts?: (Vec3 | null)[]; idPrefix?: string } = {}): void {
  const t = data.templateById[template]!;
  const roster: string[] = [];
  for (const m of t.members) for (let i = 0; i < (m.count ?? 1); i++) roster.push(m.archetype);
  const prefix = opts.idPrefix ?? `${template}_${arena.ai.squads.length + 1}`;
  const members = roster.map((arch, i) => {
    const id = `${prefix}_${i}`;
    const pos = positions[i % positions.length]!;
    arena.figures.push(npcFigure(data, id, arch, pos, -Math.PI / 2));
    return { id, pos, yaw: -Math.PI / 2, post: opts.posts?.[i] ?? null };
  });
  spawnSquad(arena.ai, data, template, members, opts.opening ? { opening: opts.opening } : {});
}

/** Add a single NPC (solo squad). */
export function addNpc(arena: ArenaState, data: AiData, id: string, archetype: string, pos: Vec3, opts: { mode?: string; post?: Vec3 | null } = {}): void {
  arena.figures.push(npcFigure(data, id, archetype, pos, -Math.PI / 2));
  spawnNpc(arena.ai, data, { id, archetype, pos, yaw: -Math.PI / 2, ...(opts.mode ? { mode: opts.mode } : {}), post: opts.post ?? null });
}

// ------------------------------------------------------------------------------------------------- body model

export function figHeight(f: ArenaFigure): number {
  const moving = Math.abs(f.vel.x) + Math.abs(f.vel.z) > 0.6;
  if (f.downed || f.stance === 'prone') return 0.45;
  if (moving && f.gait !== 'crawl') return 1.8;
  if (f.peek === 'hide' || f.peek === 'blind') return f.stance === 'crouch' ? 0.95 : 1.8;
  if (f.stance === 'crouch' || f.stance === 'kneel') return f.peek === 'up' ? 1.45 : 1.2;
  return 1.8;
}

/** Lateral offset of the body when leaning out (lean_left/right). */
export function leanOffset(f: ArenaFigure): { x: number; z: number } {
  if (f.peek !== 'lean_left' && f.peek !== 'lean_right') return { x: 0, z: 0 };
  const side = f.peek === 'lean_left' ? -1 : 1;
  const fx = dsin(f.yaw);
  const fz = dcos(f.yaw);
  return { x: -fz * 0.55 * side, z: fx * 0.55 * side };
}

export function bodyCenter(f: ArenaFigure): Vec3 {
  const o = leanOffset(f);
  return { x: f.pos.x + o.x, y: f.pos.y, z: f.pos.z + o.z };
}

function bodyParts(f: ArenaFigure): Vec3[] {
  const h = figHeight(f);
  const c = bodyCenter(f);
  const fx = dsin(f.yaw);
  const fz = dcos(f.yaw);
  const rx = -fz;
  const rz = fx;
  const at = (lat: number, frac: number): Vec3 => ({ x: c.x + rx * lat, y: c.y + h * frac, z: c.z + rz * lat });
  return [at(0, 0.92), at(0, 0.64), at(-0.27, 0.64), at(0.27, 0.64), at(-0.1, 0.25), at(0.1, 0.25)];
}

// ------------------------------------------------------------------------------------------------- ports

export interface ArenaRuntime {
  arena: ArenaState;
  data: AiData;
  ports: AiPorts;
  graph: NavGraph;
  cover: CoverPoint[];
  coverById: Record<number, CoverPoint>;
  bus: EventBus;
  tables: Record<string, BallisticTable>;
  /** Called with every tick result (tests). */
  onTick?: (r: TickResult) => void;
}

export function figureById(arena: ArenaState, id: string): ArenaFigure | undefined {
  return arena.figures.find((f) => f.id === id);
}

/** Build the runtime (ports, nav graph, cover points) for an arena state. Derived data only: safe to rebuild. */
export function makeRuntime(arena: ArenaState, data: AiData): ArenaRuntime {
  const graph = buildNavGraph(arena.boxes, 0.35, arena.bounds);
  const cover = generateCoverPoints(data.cover, arena.boxes.map(toCollider), { walkable: (p) => p.x > arena.bounds.min.x && p.x < arena.bounds.max.x && p.z > arena.bounds.min.z && p.z < arena.bounds.max.z });
  const coverById: Record<number, CoverPoint> = {};
  for (const c of cover) coverById[c.id] = c;
  const tables: Record<string, BallisticTable> = {};
  const rt: ArenaRuntime = { arena, data, graph, cover, coverById, bus: new EventBus(), tables, ports: null as unknown as AiPorts };
  const figs = () => rt.arena.figures;
  const byId = (id: string) => rt.arena.figures.find((f) => f.id === id);
  const toFigure = (f: ArenaFigure): Figure => {
    const sp = Math.sqrt(f.vel.x * f.vel.x + f.vel.z * f.vel.z);
    return {
      id: f.id,
      kind: f.kind,
      faction: f.faction,
      pos: f.pos,
      vel: f.vel,
      yaw: f.yaw,
      stance: f.stance,
      motion: sp < 0.3 ? 'still' : sp < 2.5 ? 'walk' : sp < 6 ? 'run' : 'sprint',
      alive: f.alive,
      mounted: f.mounted,
      lit: false,
      inFoliage: false,
      isGangMember: f.isGang,
      hpFrac: f.hp / f.hpMax,
      downed: f.downed,
      surrendered: f.surrendered,
      parts: bodyParts(f),
      firedRecently: rt.arena.t - f.firedAt < 1.5,
    };
  };
  rt.ports = {
    world: {
      ray(from, to) {
        const r = rayBoxes(rt.arena.boxes, from, to);
        return { blocked: r.id !== null, smoke: 0, t: r.t, colliderId: r.id };
      },
      terrainHeight: () => 0,
    },
    nav: {
      requestPath(agentId, from, goal) {
        const f = byId(agentId);
        if (!f) return 'failed';
        if (f.pathGoal && hdist(f.pathGoal, goal) < 0.3) return 'ready';
        const p = findPath(rt.graph, rt.arena.boxes, from, goal);
        f.pathGoal = { ...goal };
        f.path = p ?? [goal];
        f.pathIdx = 0;
        return p ? 'ready' : 'partial';
      },
      pathStatus(agentId) {
        const f = byId(agentId);
        return f && f.pathGoal ? 'ready' : 'none';
      },
      steer(agentId, from) {
        const f = byId(agentId);
        if (!f || !f.pathGoal || !f.path.length) return null;
        while (f.pathIdx < f.path.length - 1 && hdist(from, f.path[f.pathIdx]!) < 0.4) f.pathIdx++;
        // Skip ahead when a later waypoint is directly reachable (string pulling).
        while (f.pathIdx < f.path.length - 1 && walkClear(rt.arena.boxes, from, f.path[f.pathIdx + 1]!, 0.3)) f.pathIdx++;
        const wp = f.path[f.pathIdx]!;
        let rem = hdist(from, wp);
        for (let i = f.pathIdx; i < f.path.length - 1; i++) rem += hdist(f.path[i]!, f.path[i + 1]!);
        return { point: wp, link: null, remaining_m: rem, arrived: f.pathIdx === f.path.length - 1 && hdist(from, wp) < 0.4 };
      },
      cancelPath(agentId) {
        const f = byId(agentId);
        if (f) {
          f.pathGoal = null;
          f.path = [];
        }
      },
      reachable: (_a, b) => !insideAny(rt.arena.boxes, b, 0.2),
      pathDistance: () => null,
      nearestWalkable: (p) => p,
      probeLane(from, dx, dz, maxM) {
        let free = maxM;
        for (let s = 0.5; s <= maxM; s += 0.5) {
          const p = { x: from.x + dx * s, y: 0, z: from.z + dz * s };
          const out = p.x < rt.arena.bounds.min.x || p.x > rt.arena.bounds.max.x || p.z < rt.arena.bounds.min.z || p.z > rt.arena.bounds.max.z;
          if (out || insideAny(rt.arena.boxes, p, 0.3)) {
            free = s - 0.5;
            break;
          }
        }
        const end = { x: from.x + dx * free, y: 0, z: from.z + dz * free };
        const leads = rt.cover.some((c) => hdist(c.pos, end) < 2.5);
        return { freeM: free, blockedBy: free < maxM ? 'wall' : null, roadOrDoor: false, leadsToCover: leads };
      },
      fleeDirection: () => null,
      roomId: () => 0,
    },
    figures: {
      all: () => figs().map(toFigure),
      get: (id) => {
        const f = byId(id);
        return f ? toFigure(f) : null;
      },
    },
    cover: {
      near(center, radius) {
        const out: CoverPoint[] = [];
        for (const c of rt.cover) if (hdist(c.pos, center) <= radius) out.push(c);
        return out;
      },
      get: (id) => rt.coverById[id] ?? null,
    },
    env: {
      light: () => 'day',
      weather: () => 'clear',
      interior: () => null,
      masking: () => 1,
    },
    weapons: {
      state(npcId): NpcWeaponState {
        const f = byId(npcId);
        const w = f?.weapon;
        if (!f || !w) return { weaponId: null, ammoId: null, slot: 'primary', magazine: 0, capacity: 0, reloading: false, readyIn_s: 0, reload_s: 1.5, hasSecondary: false, thrownLeft: 0, disarmed: false };
        return {
          weaponId: w.disarmed ? null : w.id,
          ammoId: w.ammo,
          slot: w.slot,
          magazine: w.mag,
          capacity: w.cap,
          reloading: w.reloadingUntil > rt.arena.t,
          readyIn_s: Math.max(0, w.readyAt - rt.arena.t),
          reload_s: w.reload_s,
          hasSecondary: !!w.secondary,
          thrownLeft: w.thrownLeft,
          disarmed: w.disarmed,
        };
      },
    },
    ballistics: {
      table(weaponId) {
        const t = rt.tables[weaponId];
        if (t) return t;
        const w = rt.data.weaponById[weaponId];
        const tb = simpleBallisticTable(w?.ballistics?.muzzle_velocity_mps ?? 300, w?.ballistics?.zero_range_m ?? 25, w?.ballistics?.sight_height_m ?? 0.02);
        rt.tables[weaponId] = tb;
        return tb;
      },
    },
  };
  return rt;
}

// ------------------------------------------------------------------------------------------------- step

function playerInput(rt: ArenaRuntime): PlayerInput | null {
  const a = rt.arena;
  const p = figureById(a, a.playerId);
  if (!p || !p.alive) return null;
  const b = a.bot;
  const eye = { x: p.pos.x, y: p.pos.y + (figHeight(p) - 0.15), z: p.pos.z };
  const cp = b.coverPoint >= 0 ? rt.coverById[b.coverPoint] : undefined;
  return {
    id: p.id,
    pos: p.pos,
    vel: p.vel,
    hp: p.hp,
    hpMax: p.hpMax,
    snare: a.snare,
    coverState: b.coverState,
    coverNormal: cp && b.coverState !== 'none' ? cp.normal : null,
    peekPos: b.coverState === 'peeking' || b.coverState === 'leaning' ? eye : null,
    aimOrigin: eye,
    aimDir: b.aimDir,
    ads: b.ads,
    scoped: false,
    reloading: p.weapon.reloadingUntil > a.t,
    weaponEmpty: p.weapon.mag <= 0,
    firedThisTick: b.firedThisTick,
    gildedHour: false,
    sprinting: p.gait === 'sprint' && Math.abs(p.vel.x) + Math.abs(p.vel.z) > 3,
    mounted: false,
    surrendering: false,
    restrained: p.restrainedUntil > a.t,
    camera: { pos: eye, forward: b.aimDir, hFovDeg: 90, vFovDeg: 60 },
    lawTier: 0,
    agencyEncounter: a.agency,
    hostileEncounter: a.hostileEncounter,
    hunterContract: false,
    robbingTrain: false,
    region: 'arena',
    horsePos: null,
  };
}

export function stepArena(rt: ArenaRuntime, quality?: number): TickResult {
  const a = rt.arena;
  const pin = playerInput(rt);
  const inputs: TickInputs = {
    dt: 1 / 60,
    worldScale: 1,
    player: pin,
    sounds: a.pending.sounds,
    hits: a.pending.hits,
    nearMisses: a.pending.nearMisses,
    explosions: a.pending.explosions,
    deaths: a.pending.deaths,
    blocksDestroyed: [],
    deeds: [],
    signals: [],
    captureHits: a.pending.captureHits,
    dangers: [],
  };
  if (quality !== undefined) {
    inputs.quality = quality as 0 | 1 | 2 | 3;
    a.qualityInputs[String(a.tick)] = quality;
  } else if (a.qualityInputs[String(a.tick)] !== undefined) inputs.quality = a.qualityInputs[String(a.tick)] as 0 | 1 | 2 | 3;
  a.pending = { sounds: [], hits: [], nearMisses: [], explosions: [], deaths: [], captureHits: [] };
  const res = tickAi(a.ai, rt.data, rt.ports, inputs, rt.bus);
  a.t += 1 / 60;
  a.tick++;
  // Reset motor intents; commands set them for this tick.
  for (const f of a.figures) if (f.kind === 'npc') f.moveTo = null;
  applyCommands(rt, res.commands);
  applyEffects(rt, res.effects);
  for (const e of res.events) onEvent(rt, e.type, e.payload as Record<string, unknown>);
  if (pin) botStep(rt);
  integrate(rt);
  stepProjectiles(rt);
  stepThrown(rt);
  stepCapture(rt);
  metricsTick(rt);
  rt.onTick?.(res);
  return res;
}

// ------------------------------------------------------------------------------------------------- commands

function npcSpeed(gait: string): number {
  switch (gait) {
    case 'walk':
      return 1.5;
    case 'run':
      return 5;
    case 'sprint':
      return 7;
    case 'crawl':
      return 0.6;
    case 'drag':
      return 1.2;
    default:
      return 3.5;
  }
}

function applyCommands(rt: ArenaRuntime, cmds: readonly Command[]): void {
  const a = rt.arena;
  for (const c of cmds) {
    const f = figureById(a, c.npc);
    if (!f || !f.alive) continue;
    switch (c.k) {
      case 'move':
        f.moveTo = c.to;
        f.gait = c.gait;
        break;
      case 'stop':
        f.moveTo = null;
        break;
      case 'face':
      case 'aim': {
        const at = c.k === 'face' ? c.at : c.at;
        const dx = at.x - f.pos.x;
        const dz = at.z - f.pos.z;
        if (Math.abs(dx) + Math.abs(dz) > 1e-6) f.yaw = datan2(dx, dz);
        break;
      }
      case 'stance':
        f.stance = c.stance;
        if (c.stance === 'hands_up') f.surrendered = true;
        break;
      case 'peek':
        f.peek = c.mode;
        break;
      case 'fire':
        fire(rt, f, c);
        break;
      case 'reload':
        if (f.weapon.id && f.weapon.reloadingUntil <= a.t && f.weapon.mag < f.weapon.cap) f.weapon.reloadingUntil = a.t + f.weapon.reload_s;
        a.pending.sounds.push({ pos: f.pos, radius: 6, kind: 'reload', sourceId: f.id });
        break;
      case 'switch_weapon':
        if (f.weapon.secondary) {
          const d = rt.data.weaponById[f.weapon.secondary];
          f.weapon = { ...f.weapon, id: f.weapon.secondary, secondary: null, slot: 'secondary', mag: d ? Math.max(1, d.capacity) : 6, cap: d ? Math.max(1, d.capacity) : 6, reload_s: reloadTime(d), disarmed: false, readyAt: a.t + 0.6 };
        }
        break;
      case 'drop_weapon':
        f.weapon.disarmed = !f.weapon.secondary;
        break;
      case 'pick_up':
        f.weapon.disarmed = false;
        break;
      case 'throw': {
        const flight = hdist(f.pos, c.target) / 12 + 0.3;
        a.thrown.push({ id: a.nextId++, owner: f.id, item: c.item, to: { ...c.target }, landAt: a.t + flight, blastAt: a.t + c.fuse_s, done: false, firebomb: c.item.includes('firebomb') });
        f.weapon.thrownLeft = Math.max(0, f.weapon.thrownLeft - 1);
        a.pending.sounds.push({ pos: f.pos, radius: 15, kind: 'other', sourceId: f.id });
        break;
      }
      case 'capture_tool': {
        const ranged = c.tool !== 'grapple' && c.tool !== 'fitting' && c.tool !== 'catch_pole' && c.tool !== 'chloroform';
        if (ranged) {
          const speed = c.tool === 'parcel_gun' ? 28 : c.tool === 'lasso' ? 30 : c.tool === 'camera' ? 1e3 : 14;
          a.captureShots.push({ agent: f.id, tool: c.tool, aim: { ...c.aimPoint }, arriveAt: a.t + hdist(f.pos, c.aimPoint) / speed, restrain_s: c.restrain_s, done: false });
        } else if (c.tool === 'catch_pole' && hdist(f.pos, c.aimPoint) <= 2.7) {
          const p = figureById(a, a.playerId);
          if (p) p.restrainedUntil = Math.max(p.restrainedUntil, a.t + 1.0);
        }
        break;
      }
      case 'interact':
        if (c.what === 'revive' && c.targetId) {
          const t = figureById(a, c.targetId);
          if (t) {
            t.downed = false;
            t.hp = Math.max(t.hp, t.hpMax * 0.3);
          }
        }
        break;
      default:
        break;
    }
  }
}

function fire(rt: ArenaRuntime, f: ArenaFigure, c: Extract<Command, { k: 'fire' }>): void {
  const a = rt.arena;
  const w = f.weapon;
  if (!w.id || w.disarmed || w.mag <= 0 || w.reloadingUntil > a.t || w.readyAt > a.t + 1e-9) return;
  const def = rt.data.weaponById[w.id];
  w.mag--;
  w.readyAt = a.t + (def?.timings?.min_shot_interval_s ?? 0.3);
  f.firedAt = a.t;
  const speed = def?.ballistics?.muzzle_velocity_mps ?? 300;
  const preset = rt.data.presetById[a.ai.preset]!;
  const toPlayer = c.targetId === a.playerId;
  const base = def?.damage?.muzzle_torso_damage_ref ?? 40;
  const dmg = base * c.damageMult * (toPlayer ? preset.gunplay_mirror.npc_damage_mult : 1) * (c.lethal ? 1 : 0.6);
  a.projectiles.push({ id: a.nextId++, owner: f.id, pos: { ...c.origin }, vel: { x: c.dir.x * speed, y: c.dir.y * speed, z: c.dir.z * speed }, lethal: c.lethal, damage: dmg, floorHp: c.floorHp ?? 0, pellet: def?.category === 'shotgun' ? 0.12 : 0, born: a.t, near: [], alive: true });
  a.pending.sounds.push({ pos: f.pos, radius: def?.noise_radius_m ?? 180, kind: 'gunshot', sourceId: f.id });
  if (a.metrics.firstShotAt < 0) a.metrics.firstShotAt = a.t;
}

/** Player fire (bot). */
export function playerFire(rt: ArenaRuntime, dir: Vec3): boolean {
  const a = rt.arena;
  const p = figureById(a, a.playerId)!;
  const w = p.weapon;
  if (!w.id || w.mag <= 0 || w.reloadingUntil > a.t || w.readyAt > a.t + 1e-9 || p.restrainedUntil > a.t) return false;
  const def = rt.data.weaponById[w.id];
  w.mag--;
  w.readyAt = a.t + (def?.timings?.min_shot_interval_s ?? 0.3);
  p.firedAt = a.t;
  const speed = def?.ballistics?.muzzle_velocity_mps ?? 380;
  const origin = { x: p.pos.x, y: p.pos.y + figHeight(p) - 0.2, z: p.pos.z };
  a.projectiles.push({ id: a.nextId++, owner: p.id, pos: origin, vel: { x: dir.x * speed, y: dir.y * speed, z: dir.z * speed }, lethal: true, damage: def?.damage?.muzzle_torso_damage_ref ?? 60, floorHp: 0, pellet: 0, born: a.t, near: [], alive: true });
  a.pending.sounds.push({ pos: p.pos, radius: def?.noise_radius_m ?? 180, kind: 'gunshot', sourceId: p.id });
  a.metrics.playerShots++;
  if (a.metrics.firstShotAt < 0) a.metrics.firstShotAt = a.t;
  return true;
}

function applyEffects(rt: ArenaRuntime, effects: readonly Effect[]): void {
  for (const e of effects) if (e.kind === 'snare') rt.arena.snare = Math.min(100, rt.arena.snare + e.delta);
}

function onEvent(rt: ArenaRuntime, type: string, p: Record<string, unknown>): void {
  const a = rt.arena;
  if (type === 'ai.npc.bleed_out') {
    const f = figureById(a, p['npc'] as string);
    if (f && f.alive) {
      f.alive = false;
      a.pending.deaths.push(f.id);
    }
  }
  if (type === 'ai.perception.engaged' && a.metrics.firstEngageAt < 0) a.metrics.firstEngageAt = a.t;
}

// ------------------------------------------------------------------------------------------------- motion

function integrate(rt: ArenaRuntime): void {
  const a = rt.arena;
  const dt = 1 / 60;
  for (const f of a.figures) {
    if (!f.alive) {
      f.vel = { x: 0, y: 0, z: 0 };
      continue;
    }
    if (f.restrainedUntil > a.t || (f.surrendered && f.kind === 'npc')) {
      f.vel = { x: 0, y: 0, z: 0 };
      continue;
    }
    const target = f.moveTo;
    if (!target) {
      f.vel = { x: 0, y: 0, z: 0 };
      continue;
    }
    let sp = npcSpeed(f.gait) * f.speedMult;
    if (f.downed) sp = Math.min(sp, 0.6);
    const dx = target.x - f.pos.x;
    const dz = target.z - f.pos.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < 1e-4) {
      f.vel = { x: 0, y: 0, z: 0 };
      continue;
    }
    const stepLen = Math.min(d, sp * dt);
    let nx = f.pos.x + (dx / d) * stepLen;
    let nz = f.pos.z + (dz / d) * stepLen;
    // Collide: slide along boxes, stay in bounds.
    if (insideAny(a.boxes, { x: nx, y: 0, z: nz }, 0.3)) {
      if (!insideAny(a.boxes, { x: nx, y: 0, z: f.pos.z }, 0.3)) nz = f.pos.z;
      else if (!insideAny(a.boxes, { x: f.pos.x, y: 0, z: nz }, 0.3)) nx = f.pos.x;
      else {
        nx = f.pos.x;
        nz = f.pos.z;
      }
    }
    nx = Math.max(a.bounds.min.x, Math.min(a.bounds.max.x, nx));
    nz = Math.max(a.bounds.min.z, Math.min(a.bounds.max.z, nz));
    f.vel = { x: (nx - f.pos.x) / dt, y: 0, z: (nz - f.pos.z) / dt };
    f.pos = { x: nx, y: 0, z: nz };
    if (Math.abs(f.vel.x) + Math.abs(f.vel.z) > 0.5 && f.kind === 'npc' && f.gait !== 'crawl') f.peek = 'hide';
  }
  // Reload completion.
  for (const f of a.figures) {
    const w = f.weapon;
    if (w.reloadingUntil > 0 && w.reloadingUntil <= a.t) {
      w.mag = w.cap;
      w.reloadingUntil = -1;
    }
  }
}

// ------------------------------------------------------------------------------------------------- projectiles

function segCapsule(a0: Vec3, a1: Vec3, base: Vec3, h: number): { d: number; t: number; y: number } {
  // Closest approach between segment a0→a1 and the vertical axis segment at base (y..y+h). Sampled (cheap, exact enough).
  let best = { d: 1e9, t: 0, y: 0 };
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = { x: a0.x + (a1.x - a0.x) * t, y: a0.y + (a1.y - a0.y) * t, z: a0.z + (a1.z - a0.z) * t };
    const yy = Math.max(base.y, Math.min(base.y + h, p.y));
    const d = Math.sqrt((p.x - base.x) ** 2 + (p.y - yy) ** 2 + (p.z - base.z) ** 2);
    if (d < best.d) best = { d, t, y: p.y - base.y };
  }
  return best;
}

function stepProjectiles(rt: ArenaRuntime): void {
  const a = rt.arena;
  const dt = 1 / 60;
  for (const pr of a.projectiles) {
    if (!pr.alive) continue;
    const from = pr.pos;
    const to = { x: from.x + pr.vel.x * dt, y: from.y + pr.vel.y * dt - 0.5 * 9.81 * dt * dt, z: from.z + pr.vel.z * dt };
    pr.vel = { x: pr.vel.x, y: pr.vel.y - 9.81 * dt, z: pr.vel.z };
    const box = rayBoxes(a.boxes, from, to);
    let hitFig: ArenaFigure | null = null;
    let hitT = box.id ? box.t : 2;
    let hitY = 0;
    for (const f of a.figures) {
      if (!f.alive || f.id === pr.owner) continue;
      const h = figHeight(f);
      const c = bodyCenter(f);
      const sc = segCapsule(from, to, c, h);
      if (sc.d < 0.28 + pr.pellet && sc.t < hitT) {
        hitT = sc.t;
        hitFig = f;
        hitY = sc.y / h;
      }
    }
    // Near misses for everyone the segment passes (closest approach < 1.5 m), once per projectile.
    const end = hitT <= 1 ? { x: from.x + (to.x - from.x) * hitT, y: from.y + (to.y - from.y) * hitT, z: from.z + (to.z - from.z) * hitT } : to;
    for (const f of a.figures) {
      if (!f.alive || f.id === pr.owner || f === hitFig || pr.near.includes(f.id)) continue;
      const sc = segCapsule(from, end, bodyCenter(f), figHeight(f));
      const coverHit = !!box.id && hitT === box.t && vdist(end, f.pos) < 1.5;
      if (sc.d < 1.5 || coverHit) {
        pr.near.push(f.id);
        a.pending.nearMisses.push({ victimId: f.id, shooterId: pr.owner, closestPoint: end, dist: Math.min(sc.d, coverHit ? 1.0 : sc.d), lethal: pr.lethal, coverHit });
        if (f.id === a.playerId) a.metrics.nearMissesOnPlayer++;
      }
    }
    if (hitFig) {
      pr.alive = false;
      damage(rt, hitFig, pr, hitY, end);
    } else if (box.id) {
      pr.alive = false;
    } else {
      pr.pos = to;
      if (a.t - pr.born > 3 || to.y < -1) pr.alive = false;
    }
  }
  a.projectiles = a.projectiles.filter((p) => p.alive);
}

function zoneOf(frac: number): HitEvent['zone'] {
  if (frac > 0.85) return 'head';
  if (frac > 0.5) return 'torso';
  return 'leg';
}

function damage(rt: ArenaRuntime, f: ArenaFigure, pr: Projectile, frac: number, at: Vec3): void {
  const a = rt.arena;
  const r = rngAt(a.seed, 'arena_dmg', pr.id, 0);
  let zone = zoneOf(frac);
  if (zone === 'torso' && r < 0.2) zone = 'arm';
  // Arena stand-in for gunplay's zone table: heads ×2.5 on NPCs, ×1.25 on the player (no one-shot heroes).
  const mult = zone === 'head' ? (f.kind === 'player' ? 1.25 : 2.5) : zone === 'torso' ? 1 : zone === 'arm' ? 0.6 : 0.7;
  const arch = f.archetype ? rt.data.archetypeById[f.archetype] : undefined;
  const dmg = pr.damage * mult * (zone === 'torso' ? (arch?.health.torso_armour_mult ?? 1) : 1);
  const effects: string[] = [];
  if (zone === 'leg') effects.push('limp');
  if (zone === 'arm') effects.push('arm_wing');
  if (rngAt(a.seed, 'arena_dmg', pr.id, 1) < 0.15) effects.push('bleed');
  if (zone === 'arm' && rngAt(a.seed, 'arena_dmg', pr.id, 2) < 0.1) effects.push('disarm');
  let killed = false;
  let downed = false;
  const before = f.hp;
  f.hp -= dmg;
  if (f.kind === 'player') {
    const pl = f;
    if (pr.floorHp > 0 && pl.hp < pr.floorHp) {
      a.snare = Math.min(100, a.snare + (pr.floorHp - pl.hp));
      pl.hp = pr.floorHp;
    }
    a.metrics.playerHits++;
    a.metrics.playerDamage += Math.min(before, dmg);
    if (a.bot.coverState !== 'none') a.metrics.playerDamageInCover += Math.min(before, dmg);
    a.metrics.playerHitTimes.push(a.t);
    // Unexplained: shooter not in frustum and not seen in the last 3 s.
    const sh = a.ai.npcs.find((n) => n.id === pr.owner);
    if (sh && !inPlayerFrustumRaw(a.bot.aimDir, { x: pl.pos.x, y: pl.pos.y + 1.5, z: pl.pos.z }, sh.pos, 90, 60) && a.t - sh.lastSeenByPlayerAt > 3) a.metrics.unexplainedHits++;
    if (pl.hp <= 0) {
      if (a.agency) {
        pl.hp = 1;
        a.snare = 100;
      } else {
        pl.alive = false;
        killed = true;
        a.metrics.playerDied = true;
      }
    }
  } else if (f.hp <= 0) {
    const overflow = -f.hp;
    if (arch?.health.downed_allowed && zone !== 'head' && overflow < 25 && !f.downed) {
      downed = true;
      f.downed = true;
      f.hp = 1;
    } else {
      killed = true;
      f.alive = false;
    }
    if (pr.owner === a.playerId) a.metrics.playerKills++;
  }
  a.pending.hits.push({ victimId: f.id, shooterId: pr.owner, damage: dmg, zone, pos: at, dir: { x: pr.vel.x / 400, y: 0, z: pr.vel.z / 400 }, lethal: pr.lethal, killed, downed, effects, throughCover: false, t: a.t });
}

function stepThrown(rt: ArenaRuntime): void {
  const a = rt.arena;
  for (const th of a.thrown) {
    if (th.done) continue;
    if (th.firebomb && a.t >= th.landAt) {
      // Fire pool: 15 dmg/s within 3.5 m for 8 s after landing.
      if (a.t - th.landAt > 8) th.done = true;
      for (const f of a.figures) if (f.alive && hdist(f.pos, th.to) < 3.5) f.hp -= 15 / 60;
      continue;
    }
    if (a.t >= th.blastAt) {
      th.done = true;
      const killed: string[] = [];
      for (const f of a.figures) {
        if (!f.alive) continue;
        const d = hdist(f.pos, th.to);
        if (d >= 4.5) continue;
        const dmg = 220 * (1 - d / 4.5) * (f.kind === 'player' ? rt.data.presetById[a.ai.preset]!.gunplay_mirror.npc_damage_mult : 1);
        f.hp -= dmg;
        const k = f.hp <= 0;
        if (f.kind === 'player') {
          a.metrics.playerHits++;
          a.metrics.playerDamage += dmg;
          if (a.bot.coverState !== 'none') a.metrics.playerDamageInCover += dmg;
          a.metrics.playerHitTimes.push(a.t);
          if (k) {
            f.alive = false;
            a.metrics.playerDied = true;
          }
        } else if (k) {
          f.alive = false;
          killed.push(f.id);
        }
        a.pending.hits.push({ victimId: f.id, shooterId: th.owner, damage: dmg, zone: 'torso', pos: th.to, dir: { x: 0, y: 1, z: 0 }, lethal: true, killed: k, downed: false, effects: [], throughCover: false, t: a.t });
      }
      a.pending.explosions.push({ pos: th.to, radius: 4.5, killed });
      a.pending.sounds.push({ pos: th.to, radius: 400, kind: 'explosion', sourceId: th.owner });
      a.log.push(`t=${a.t.toFixed(2)} dynamite blast at ${th.to.x.toFixed(1)},${th.to.z.toFixed(1)} land_to_blast=${(th.blastAt - th.landAt).toFixed(2)}`);
    }
  }
  a.thrown = a.thrown.filter((t) => !t.done || a.t - t.blastAt < 0.1);
}

function stepCapture(rt: ArenaRuntime): void {
  const a = rt.arena;
  const p = figureById(a, a.playerId);
  for (const s of a.captureShots) {
    if (s.done || a.t < s.arriveAt) continue;
    s.done = true;
    let hit = false;
    if (p && p.alive) {
      const ag = figureById(a, s.agent);
      const losClear = ag ? rayBoxes(a.boxes, { x: ag.pos.x, y: 1.5, z: ag.pos.z }, { x: p.pos.x, y: 1.2, z: p.pos.z }).id === null : false;
      const near = hdist(p.pos, s.aim) <= (s.tool === 'net' || s.tool === 'parcel_gun' ? 1.6 : s.tool === 'phial' ? 2.0 : 1.2);
      const dodged = a.bot.dodgeUntil > a.t;
      const immune = a.bot.immuneUntil > a.t;
      hit = losClear && (s.tool === 'camera' || near) && !dodged && !(immune && s.restrain_s > 0);
      if (hit && s.restrain_s > 0) {
        p.restrainedUntil = Math.max(p.restrainedUntil, a.t + s.restrain_s);
        a.bot.restraintLog.push({ start: a.t, end: a.t + s.restrain_s });
        a.bot.immuneUntil = a.t + s.restrain_s + 1.0;
      }
    }
    a.pending.captureHits.push({ agentId: s.agent, tool: s.tool as CaptureHitEvent['tool'], hit });
  }
  a.captureShots = a.captureShots.filter((s) => !s.done);
  // Systems Snare decay: only while no agent is within 4 m (assumed 4/s here; systems owns the number).
  if (a.agency && p) {
    const close = a.figures.some((f) => f.kind === 'npc' && f.alive && !f.downed && hdist(f.pos, p.pos) <= 4);
    if (!close && p.restrainedUntil <= a.t) a.snare = Math.max(0, a.snare - 4 / 60);
  }
}

// ------------------------------------------------------------------------------------------------- metrics and end

function metricsTick(rt: ArenaRuntime): void {
  const a = rt.arena;
  if (a.over) return;
  const p = figureById(a, a.playerId);
  if (a.metrics.combatStart < 0 && a.metrics.firstShotAt >= 0) a.metrics.combatStart = a.metrics.firstShotAt;
  if (!p || !p.alive) {
    end(rt, 'player_dead');
    return;
  }
  if (a.agency) {
    const sq = a.ai.squads.find((s) => s.capture);
    if (sq?.capture?.phase === 'bagged' || a.snare >= 100) return end(rt, 'bagged');
    if (sq?.capture?.phase === 'escaped') return end(rt, 'escaped');
    return;
  }
  const hostiles = a.ai.npcs.filter((n) => {
    const arch = rt.data.archetypeById[n.archetype]!;
    return arch.class !== 'companion' && arch.class !== 'civilian';
  });
  if (hostiles.length && hostiles.every((n) => n.flags.dead || n.flags.downed || n.flags.surrendered || n.flags.fled)) end(rt, 'enemies_out');
}

function end(rt: ArenaRuntime, outcome: string): void {
  const a = rt.arena;
  a.over = true;
  a.metrics.endAt = a.t;
  a.metrics.outcome = outcome;
}

/** Run until the fight ends or `maxS` world seconds pass. */
export function runArena(rt: ArenaRuntime, maxS = 300): void {
  while (!rt.arena.over && rt.arena.t < maxS) stepArena(rt);
  if (!rt.arena.over) end(rt, 'timeout');
}
