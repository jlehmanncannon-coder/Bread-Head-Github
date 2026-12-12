/**
 * Shared AI types: the blackboards (NPC, squad, world), intents and the command vocabulary.
 * Everything here is plain data so the whole AI state survives a JSON round trip (saves, replays, servers).
 * design/ai.md b.2 (blackboards), b.1.2 (intents), f (behaviours).
 */
import type { Vec3 } from '../core';

// ---------------------------------------------------------------------------------------------
// Ids and small enums
// ---------------------------------------------------------------------------------------------

/** Entity id at the port boundary (player, NPCs, animals). The player's id is given in PlayerInput. */
export type EntityId = string;

/** AI level of detail (b.4): 0 full, 1 simplified, 2 statistical, 3 dormant. */
export type Lod = 0 | 1 | 2 | 3;

/** Quality governor level (b.3). Recorded as an input; Q0 is normal. */
export type QualityLevel = 0 | 1 | 2 | 3;

export type AwarenessState = 'unaware' | 'suspicious' | 'alerted' | 'engaged';

export type Gait = 'walk' | 'run' | 'sprint' | 'crawl' | 'drag';
export type MountGait = 'walk' | 'trot' | 'canter' | 'gallop';
export type Stance = 'stand' | 'crouch' | 'prone' | 'kneel' | 'hands_up';
export type PlayerCoverState = 'none' | 'in_cover' | 'peeking' | 'leaning' | 'blind_firing';
export type LightKey = 'day' | 'dusk' | 'night_moon' | 'night_dark';
export type HeightClass = 'low' | 'low_tall' | 'high';

/** Token kinds (g.2). `fire`, `offscreen` and `capture` pools are global; the others are per squad. */
export type TokenKind = 'fire' | 'advance' | 'flank' | 'throw' | 'melee' | 'capture';
export const TOKEN_KINDS: readonly TokenKind[] = ['fire', 'advance', 'flank', 'throw', 'melee', 'capture'];

/**
 * Intents the utility brain chooses between (b.1.2). Behaviour-catalog ids in archetypes.json map onto these
 * (see brain.ts BEHAVIOUR_TO_INTENTS); several catalog entries share one intent (e.g. every capture_* tool).
 */
export type IntentId =
  | 'idle'
  | 'investigate'
  | 'search'
  | 'take_cover'
  | 'peek_fire'
  | 'suppress'
  | 'reload_in_cover'
  | 'advance'
  | 'flank'
  | 'rush_melee'
  | 'throw_explosive'
  | 'retreat'
  | 'regroup'
  | 'flee'
  | 'surrender'
  | 'drag_wounded'
  | 'retrieve_hat'
  | 'pick_up_weapon'
  | 'sniper_overwatch'
  | 'mounted_ride_by'
  | 'mounted_charge'
  | 'hold_post'
  | 'ambush'
  | 'last_stand'
  | 'crawl'
  | 'capture'
  | 'companion_follow'
  | 'civilian'
  | 'duel';

export const INTENT_ORDER: readonly IntentId[] = [
  'idle',
  'investigate',
  'search',
  'take_cover',
  'peek_fire',
  'suppress',
  'reload_in_cover',
  'advance',
  'flank',
  'rush_melee',
  'throw_explosive',
  'retreat',
  'regroup',
  'flee',
  'surrender',
  'drag_wounded',
  'retrieve_hat',
  'pick_up_weapon',
  'sniper_overwatch',
  'mounted_ride_by',
  'mounted_charge',
  'hold_post',
  'ambush',
  'last_stand',
  'crawl',
  'capture',
  'companion_follow',
  'civilian',
  'duel',
];

// ---------------------------------------------------------------------------------------------
// Commands: what the AI asks the body to do this tick. The client applies them through the same motor and
// weapon inputs the player uses. Every command names the NPC by entity id.
// ---------------------------------------------------------------------------------------------

export type FireMode = 'hit' | 'miss' | 'suppress' | 'blind' | 'drama';
export type MissKind = 'ground_in_front' | 'player_cover_face' | 'surface_behind_in_view' | 'air_whizz';
export type PeekMode = 'hide' | 'up' | 'lean_left' | 'lean_right' | 'stand' | 'blind';
export type TelegraphKind = 'raise' | 'glint' | 'fuse' | 'brass_glow' | 'twirl' | 'whirl' | 'cork_pop' | 'flash_tray' | 'spin_up' | 'hiccup' | 'haymaker' | 'lunge';

export type CaptureTool =
  | 'net'
  | 'parcel_gun'
  | 'lasso'
  | 'bolas'
  | 'catch_pole'
  | 'grapple'
  | 'fitting'
  | 'chloroform'
  | 'phial'
  | 'camera';

export type Command =
  /** Steer toward `to` (the Navigator's steering target this tick) at a gait. */
  | { k: 'move'; npc: EntityId; to: Vec3; gait: Gait }
  | { k: 'stop'; npc: EntityId }
  /** Turn body and head toward a point. */
  | { k: 'face'; npc: EntityId; at: Vec3 }
  /** Point the weapon (raised) or lower it. */
  | { k: 'aim'; npc: EntityId; at: Vec3; raised: boolean }
  /**
   * Fire the current weapon along `dir` from `origin`. `mode` is the roll result: `hit` aims at an exposed hit box,
   * every other mode is a deliberate visible miss or suppression. The projectile is real either way.
   * `lethal` false means nonlethal ammo and the damage floor (Plunkett). `damageMult` is the companion scale.
   */
  | {
      k: 'fire';
      npc: EntityId;
      slot: 'primary' | 'secondary';
      origin: Vec3;
      dir: Vec3;
      aimPoint: Vec3;
      mode: FireMode;
      missKind?: MissKind;
      targetId: EntityId | null;
      shotId: number;
      lethal: boolean;
      damageMult: number;
      floorHp?: number;
      zone?: string;
      predictedImpactS: number;
    }
  | { k: 'reload'; npc: EntityId; slot: 'primary' | 'secondary' }
  | { k: 'switch_weapon'; npc: EntityId; slot: 'primary' | 'secondary' }
  | { k: 'stance'; npc: EntityId; stance: Stance }
  /** Cover exposure state (e.4): hide, peek up, lean, stand-to-fire over low_tall, blind fire. */
  | { k: 'peek'; npc: EntityId; mode: PeekMode }
  /** A visible tell the client must show for `duration_s` (raise-and-hold, scope glint, lit fuse...). */
  | { k: 'telegraph'; npc: EntityId; kind: TelegraphKind; duration_s: number; targetId: EntityId | null }
  | { k: 'bark'; npc: EntityId; category: string; hook: string; landmark: string | null; side: 'left' | 'right' | null; exploitable: boolean }
  | { k: 'use_link'; npc: EntityId; linkId: string; kind: string }
  | { k: 'light_fuse'; npc: EntityId; item: string; fuse_s: number }
  | { k: 'throw'; npc: EntityId; item: string; target: Vec3; origin: Vec3; fuse_s: number; lethal: boolean }
  | { k: 'melee'; npc: EntityId; targetId: EntityId; move: 'haymaker' | 'shove' | 'shotgun_hip' }
  | { k: 'capture_tool'; npc: EntityId; tool: CaptureTool; targetId: EntityId; aimPoint: Vec3; snare: number; restrain_s: number }
  | { k: 'drop_weapon'; npc: EntityId }
  | { k: 'pick_up'; npc: EntityId; at: Vec3 }
  | { k: 'ride'; npc: EntityId; to: Vec3; gait: MountGait }
  | { k: 'dismount'; npc: EntityId }
  | { k: 'anim'; npc: EntityId; name: string; duration_s: number }
  | { k: 'interact'; npc: EntityId; what: 'flip_table' | 'close_door' | 'drag' | 'revive' | 'hogtie' | 'cut_free' | 'pick_up_hat'; targetId: string | null };

export type CommandKind = Command['k'];

// ---------------------------------------------------------------------------------------------
// Memory (c.4)
// ---------------------------------------------------------------------------------------------

export type MemorySource = 'sight' | 'sound' | 'told';

export interface PeekSpot {
  pos: Vec3;
  t: number;
}

export interface MemorySlot {
  entityId: EntityId;
  faction: string;
  isPlayer: boolean;
  /** Last-known position and when it was set. */
  lkp: Vec3;
  lkpTime: number;
  /** Uncertainty at lkpTime (grows at memory.lkp_uncertainty_m.growth_mps). */
  lkpUnc0: number;
  /** EMA velocity (tau 0.25 s). */
  vel: Vec3;
  lastSeenTime: number;
  /** Visible fraction estimate from rotating body-part rays. */
  visFrac: number;
  /** Per body part visibility samples (perception.json body_parts order). */
  parts: number[];
  partCursor: number;
  /** Awareness of this entity (0..100). */
  awareness: number;
  lastStimulusTime: number;
  threat: number;
  inCover: boolean;
  coverNormal: { x: number; z: number };
  peekSpots: PeekSpot[];
  source: MemorySource;
  /** Tick on which this pair's sight is next updated, and the world time of the last update. */
  nextVisTick: number;
  lastVisT: number;
  /** Continuous visibility start (for tracking) or -1. */
  visibleSince: number;
  /** When visibility was last lost (for the 50% keep rule), -1 if never. */
  lostAt: number;
  /** Tracking time accumulated before the loss (for the keep rule). */
  trackBeforeLoss: number;
  /** Engaged hold: awareness stays 100 until this time. */
  engagedUntil: number;
}

// ---------------------------------------------------------------------------------------------
// Cover points (e.1). Generated by coverGen.ts or supplied by the nav/client through CoverSource.
// ---------------------------------------------------------------------------------------------

export interface CoverPoint {
  id: number;
  pos: Vec3;
  /** Unit XZ normal pointing from the point INTO the cover. */
  normal: { x: number; z: number };
  heightClass: HeightClass;
  /** Top of the protecting geometry (world Y). */
  topY: number;
  peek: { over: boolean; leanLeft: boolean; leanRight: boolean };
  material: string;
  colliderId: string;
  /** 0..1 remaining block integrity; 1 when indestructible. */
  integrity: number;
  roomId: number;
  /** Named landmark (for barks) if the cover object has one. */
  landmark: string | null;
  /** Objective firing post id this point belongs to, if any (defend, anchor). */
  objective?: string | null;
}

// ---------------------------------------------------------------------------------------------
// NPC blackboard (hot + cold in one plain record; see README for why not typed arrays)
// ---------------------------------------------------------------------------------------------

export interface BehaviourScratch {
  /** Sub-state name inside the intent's FSM. */
  state: string;
  /** Time in this sub-state (world s). */
  t: number;
  /** Free scratch used by the FSMs; numbers, strings, booleans and vectors only. */
  n: Record<string, number>;
  s: Record<string, string>;
  v: Record<string, Vec3>;
}

export interface NpcFlags {
  inCover: boolean;
  peeking: boolean;
  reloading: boolean;
  mounted: boolean;
  downed: boolean;
  dead: boolean;
  surrendered: boolean;
  fled: boolean;
  restrained: boolean;
  hatLost: boolean;
  disarmed: boolean;
  limp: boolean;
  armWing: boolean;
  telegraphing: boolean;
  visibleToPlayer: boolean;
  stabilised: boolean;
  withdrawn: boolean;
}

export interface NpcStats {
  engagedAt: number;
  firstCoverAt: number;
  shots: number;
  hitIntentShots: number;
  openSince: number;
  openViolations: number;
  tokenTime: number;
}

/** Flattened (JSON-safe) options of a queued cover query; -1e9 means "unset". */
export interface CoverQueryOpts {
  cx: number;
  cy: number;
  cz: number;
  radius: number;
  ox: number;
  oz: number;
  objective: string;
  ax: number;
  az: number;
  amin: number;
  amax: number;
  profile: string;
}

export interface NpcState {
  id: EntityId;
  uid: number;
  archetype: string;
  faction: string;
  squad: number;
  role: string;
  slot: number;
  lod: Lod;
  /** Time (s) all demotion conditions have held (b.4). */
  demoteHeld: number;
  pos: Vec3;
  vel: Vec3;
  yaw: number;
  stance: Stance;
  hp: number;
  hpMax: number;
  morale: number;
  suppression: number;
  bleedStacks: number;
  flags: NpcFlags;
  intent: IntentId;
  intentSince: number;
  commitUntil: number;
  /** Previous intent (for momentum and debug). */
  lastIntent: IntentId;
  beh: BehaviourScratch;
  /** Utility scores from the last think, by intent (debug overlay; last 16 kept in scoreLog). */
  scores: Partial<Record<IntentId, number>>;
  memory: MemorySlot[];
  /** Entity id of the current primary target (or null). */
  target: EntityId | null;
  tTrack: number;
  /** True until the first hit-intent shot after (re)acquiring (m_first). */
  firstShotPending: boolean;
  tokens: Record<TokenKind, boolean>;
  tokenSince: Record<TokenKind, number>;
  lastTokenAt: number;
  coverPoint: number;
  coverSince: number;
  coverPenetrations: number;
  /** Pending cover query kind or '' */
  coverQuery: string;
  coverQueryTick: number;
  /** -2 pending or none asked, -1 nothing found, else the chosen point id. */
  coverResult: number;
  coverOpts: CoverQueryOpts;
  /** Current navigation goal (so we only re-request a path when it changes). */
  navGoal: Vec3 | null;
  nextThinkTick: number;
  lastInterruptTick: number;
  thinkDueSince: number;
  rngCounter: number;
  /** World times of timed effects. */
  flinchUntil: number;
  flinchMult: number;
  noFireUntil: number;
  limpUntil: number;
  armWingUntil: number;
  lastHitAt: number;
  lastNearMissAt: number;
  lastNearMissBarkAt: number;
  lastShotAt: number;
  lastHitIntentAt: number;
  /** Peek side memory (e.4): -1 left, 1 right, 0 over. */
  peekSide: number;
  hitWhilePeekingSide: number;
  /** General alarm without a known target (0..100): heard an ally's shot, a bell, a relay. */
  alarm: number;
  alarmHoldUntil: number;
  /** Perception: tick of the next hearing/alarm relay, -1 none. */
  alarmRelayTick: number;
  awarenessState: AwarenessState;
  /** Last time the player saw this NPC (f.1 "seen" rule): first frame of continuous on-screen visibility. */
  seenByPlayerSince: number;
  seenByPlayer: boolean;
  lastSeenByPlayerAt: number;
  /** World time this NPC last fired a shot the player heard within 40 m. */
  heardByPlayerAt: number;
  ammoInMag: number;
  thrownLeft: number;
  /** Plunkett / companion / civilian sub-state names (kept generic). */
  mode: string;
  modeSince: number;
  /** Home position (spawn), used by defend / return to patrol. */
  home: Vec3;
  stats: NpcStats;
  diedAt: number;
  /** Squad order for this member (an intent id or '') and when it was given (b.1: ordered_to(intent)). */
  order: string;
  orderSince: number;
  /** Token the NPC is asking for ('' none): advance, melee, throw, capture. */
  wants: string;
  /** Reaction gate (h.5): no motor response before this time. */
  reactUntil: number;
  /** Lawmen: when the warning bark went out (f.23), -1 never. */
  warnedAt: number;
  hatPos: Vec3 | null;
  weaponPos: Vec3 | null;
  downedAt: number;
  /** Accumulated continuous on-screen visible time for the f.1 "seen" rule. */
  seenTimer: number;
  /** Last near miss positions (sniper relocation rule). */
  nearMissCount: number;
  /** Ambush / scripted opening point (kill zone centre) or null. */
  post: Vec3 | null;
}

// ---------------------------------------------------------------------------------------------
// Squad blackboard (b.2)
// ---------------------------------------------------------------------------------------------

export type PlanId =
  | 'none'
  | 'hold_and_suppress'
  | 'flank'
  | 'bounding_advance'
  | 'flush_with_explosive'
  | 'rush'
  | 'fall_back'
  | 'regroup'
  | 'rout'
  | 'search'
  | 'capture_corral'
  | 'capture_mounted_sweep'
  | 'defend_point';

export interface QueuedBark {
  npc: EntityId;
  category: string;
  hook: string;
  priority: number;
  exploitable: boolean;
  queuedAt: number;
  landmark: string | null;
  side: 'left' | 'right' | null;
  /** Information carried for c.5 sharing (memory slot of the speaker for this entity). */
  shareEntity: EntityId | null;
}

export interface PendingShare {
  speaker: EntityId;
  squad: number;
  entity: EntityId;
  dueAt: number;
  radius: number;
  alarmOnly: boolean;
}

export interface SquadState {
  id: number;
  template: string;
  faction: string;
  members: EntityId[];
  leader: EntityId | null;
  plan: PlanId;
  planSince: number;
  planData: { flanker: EntityId | null; side: 'left' | 'right' | null; flankPoint: Vec3 | null; startAt: number; barkAt: number };
  plansAllowed: PlanId[];
  lastFlankAt: number;
  lastThrowAt: number;
  plansDisabledUntil: number;
  /** -1 none; else the token delta active until succession. */
  fireTokenDelta: number;
  successionAt: number;
  headless: boolean;
  playerPinnedSince: number;
  morale: number;
  /** Recent deaths for squad-morale weighting: [entity, time]. */
  recentDeaths: { id: EntityId; t: number }[];
  startCount: number;
  rally: Vec3 | null;
  fallbackAnchor: Vec3 | null;
  barkQueue: QueuedBark[];
  lastBarkAt: number;
  /** Per (npc|category) cooldown end times. */
  barkCooldowns: Record<string, number>;
  /** Last 3 line indices per category (line variety). */
  barkHistory: Record<string, number[]>;
  rngCounter: number;
  engagedWithPlayer: boolean;
  opening: string;
  openingDoneAt: number;
  routAtLossesFrac: number;
  tokenCaps: Partial<Record<TokenKind, number>>;
  behaviourContext: string;
  /** Plunkett capture state (capture.ts), null for other squads. */
  capture: CaptureSquadState | null;
}

// ---------------------------------------------------------------------------------------------
// Plunkett capture (j.4)
// ---------------------------------------------------------------------------------------------

export type CapturePhase = 'shadowing' | 'approach' | 'ambush' | 'snatch' | 'bagged' | 'escaped';
export type CaptureProtocol = 'A' | 'B' | 'C';

export interface EscapeLane {
  dir: { x: number; z: number };
  value: number;
  freeM: number;
}

export interface CaptureSquadState {
  phase: CapturePhase;
  protocol: CaptureProtocol;
  ringR: number;
  lastShrinkAt: number;
  lanes: EscapeLane[];
  /** Indices into lanes: two blocked, one funnel. */
  blocked: number[];
  funnel: number;
  lastPlanAt: number;
  formationBarkAt: number;
  pendingFormation: number;
  lastThrowAt: number;
  lastThrowResolvedAt: number;
  restraintEndsAt: number;
  immunityUntil: number;
  lastSnareGainAt: number;
  startedAt: number;
  bureaucracyNextAt: number;
  bureaucracyUntil: number;
  bureaucrats: EntityId[];
  withdrawUntil: number;
  downedCount: number;
  snareGiven: number;
  lethalSeenAt: number;
}

// ---------------------------------------------------------------------------------------------
// World tactical blackboard (b.2)
// ---------------------------------------------------------------------------------------------

export interface DangerZone {
  pos: Vec3;
  radius: number;
  until: number;
  kind: 'dynamite' | 'firebomb' | 'ally_hit' | 'aim_line' | 'explosion' | 'predator';
}

export interface InFlightHit {
  shooter: EntityId;
  impactAt: number;
}

export interface TokenHolderInfo {
  npc: EntityId;
  since: number;
  rotateAt: number;
}

export interface AiStats {
  shotsAtPlayer: number;
  hitIntentShots: number;
  forcedMissesSpacing: number;
  forcedMissesUnseen: number;
  barks: number;
  flankPlans: number;
  /** Flank plans whose flanker reached the flank point (o.2 'flank plans executed'). */
  flanksExecuted: number;
  dynamiteThrows: number;
  tokenSamples: number;
  tokenSum: number;
  tokenTimeline: number[];
  thinks: number;
  thinksSkipped: number;
  raysUsed: number;
  maxRaysInTick: number;
  maxThinksInTick: number;
  maxQueriesInTick: number;
  qualityChanges: { tick: number; level: QualityLevel }[];
  lethalAgentCommands: number;
  /** Hit-intent shot predicted impact times on the player (for spacing checks). */
  playerHitPlan: number[];
}

export interface CompanionWorldState {
  /** Kills over the last 60 s by side: [time, byCompanion]. */
  kills: { t: number; companion: boolean }[];
  suppressOnlyUntil: number;
  lastCallAt: number;
  lastPlayerAimHits: { id: EntityId; t: number }[];
  /** Enemy id -> last time the player damaged it. */
  playerDamagedAt: Record<string, number>;
  coveringUntil: number;
}

export interface StatGroup {
  squadId: number;
  faction: string;
  pos: Vec3;
  members: { archetype: string; hp_frac: number; skill: number; weaponClass: string }[];
  morale: number;
  activity: 'idle' | 'travel' | 'clash' | 'rout';
  inSettlement: boolean;
}

export interface StatClash {
  id: number;
  a: number;
  b: number;
  second: number;
  over: boolean;
}

export interface AiState {
  version: 1;
  config: import('./config').AiConfig;
  seed: number;
  tick: number;
  /** World-time accumulator (b.5 rule 4). */
  acc: number;
  preset: string;
  quality: QualityLevel;
  npcs: NpcState[];
  squads: SquadState[];
  /** Reserved cover points: point id -> npc id. */
  reserved: Record<string, EntityId>;
  dangers: DangerZone[];
  pendingShares: PendingShare[];
  /** Global token holders (fire / capture) by kind. */
  holders: Record<TokenKind, TokenHolderInfo[]>;
  lastTokenAllocTick: number;
  hitsInFlight: InFlightHit[];
  lastPlayerHitAt: number;
  lastNearMissOnPlayerAt: number;
  mercyUntil: number;
  mercyCooldownUntil: number;
  nextShotId: number;
  nextUid: number;
  player: PlayerMemory;
  companion: CompanionWorldState;
  statGroups: StatGroup[];
  statClashes: StatClash[];
  stats: AiStats;
  /** Deeds witnessed already (npc|deed) so each witness hand-off is emitted once per threshold. */
  witnessed: Record<string, number>;
  rngCounters: Record<string, number>;
  /** Per-step inputs waiting for the next world step (only during the Gilded Hour). */
  carry: import('./ports').TickInputs | null;
}

/** What the AI remembers about the player across ticks (pin timer, peek spots, aim history). */
export interface PlayerMemory {
  id: EntityId;
  coverState: PlayerCoverState;
  coverSince: number;
  leftCoverAt: number;
  peekSpots: PeekSpot[];
  lastPeekSpotRepeatAt: number;
  reloadingSince: number;
  aimHistory: { t: number; origin: Vec3; dir: Vec3 }[];
  lastLethalShotAtAgentsAt: number;
  firedAtLawAt: number;
  surrenderedAt: number;
  lastSeenByAnyAt: number;
  /** Faction -> last time the player hit or nearly hit one of its members with lethal intent. */
  hostileFactions: Record<string, number>;
  /** "attackerFaction>victimFaction" -> last time (wary stance turns hostile when fired upon). */
  factionFire: Record<string, number>;
}
