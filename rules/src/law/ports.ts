/**
 * Ports for the law module. Everything outside `law` and `core` reaches us through these small
 * interfaces; integration wires real implementations, tests pass fakes.
 *
 * Shapes follow design/systems.md section 1.5 exactly so the `deeds` module matches structurally.
 */
import type { GameTime, Vec3 } from '../core';

// ---------------------------------------------------------------- deeds (consumed)

/** A Deed record, design/systems.md 1.5. `t` is the emitter's world time; law reads time from the clock port instead. */
export interface Deed {
  deed_type: string;
  actor: string;
  target: string | null;
  pos: Vec3;
  t: number;
  magnitude: number;
  masked: boolean;
  tags: string[];
}

export type WitnessChannel = 'sight' | 'sound' | 'told';

/** Perception output for one NPC (1.5): `Witness[] { npc_id, channel, clarity 0..1, identified }`. */
export interface Witness {
  npc_id: string;
  channel: WitnessChannel;
  clarity: number;
  identified: boolean;
}

// ---------------------------------------------------------------- clock and money

export interface ClockPort {
  /** World time in game seconds (core GameTime). */
  now(): GameTime;
  /** Seconds of real (simulated, unpaused) play time; used for "real minute" gaps. */
  realS(): number;
}

export interface MoneyPort {
  cashC(): number;
  freshNotesC(): number;
}

// ---------------------------------------------------------------- NPCs

export type NpcClass = 'low' | 'middle' | 'upper';

/** The archetype record of 3.2 plus a few facts the law needs. */
export interface NpcInfo {
  id: string;
  pos: Vec3;
  archetype: string;
  class?: NpcClass;
  courage: number;
  civic: number;
  greed: number;
  armed: boolean;
  mounted: boolean;
  is_lawman: boolean;
  /** Home settlement, or null for rural NPCs. */
  settlement: string | null;
  /** e.g. 'moonshiner', 'company_police', 'gentry', 'resident'. */
  tags?: string[];
}

export interface NpcPort {
  get(id: string): NpcInfo | null;
}

// ---------------------------------------------------------------- perception (client)

export type FaceCover = 'none' | 'hat_low' | 'disguise_kit' | 'bandana' | 'theatrical' | 'full_mask';

export interface PerceptionPort {
  /** True if `pos` is inside the player's camera frustum or has line of sight to the player. Spawns must never be. */
  inPlayerView(pos: Vec3): boolean;
  /** Ids of lawmen/responders that currently have the player inside their sight cone. */
  lawSightings(): string[];
}

// ---------------------------------------------------------------- world

export type ReportPointKind = 'lawman' | 'sheriff_office' | 'telegraph_office' | 'rail_station' | 'call_box';
export interface ReportPoint {
  id: string;
  kind: ReportPointKind;
  pos: Vec3;
  region: string;
  settlement: string | null;
}

export type SpawnOriginKind =
  | 'law_station'
  | 'patrol_route'
  | 'rail_station'
  | 'county_seat'
  | 'bridge'
  | 'road'
  | 'ridge'
  | 'telegraph_office'
  | 'post_office';
export interface SpawnOrigin {
  id: string;
  kind: SpawnOriginKind;
  pos: Vec3;
  region: string;
  settlement?: string | null;
}

export interface SettlementInfo {
  id: string;
  region: string;
  pos: Vec3;
  has_telegraph: boolean;
  /** Settlements joined to this one by rail (Town Talk spreads at 60% along rail). */
  rail_links: string[];
  /** Outlaw towns (Mild Peril): witnesses ignore, Tier cap 0 inside. */
  lawless?: boolean;
}

export interface WorldPort {
  /** Region id at a point; canonical ids from world.json (old ids are normalised). */
  regionAt(pos: Vec3): string;
  settlementAt(pos: Vec3): string | null;
  settlement(id: string): SettlementInfo | null;
  settlements(): SettlementInfo[];
  reportPoints(region: string): ReportPoint[];
  /** Places responders can come from in a region: law stations, patrol routes, rail stations, bridges, county seat. */
  spawnOrigins(region: string): SpawnOrigin[];
  /** Points on the player's predicted route at least `minAheadM` ahead (for bounty-hunter set-ups). */
  routeAhead(minAheadM: number): Vec3[];
  /** Swamp terrain (Mudcat Bayou quirk: Tier decays 2x). */
  isSwamp(pos: Vec3): boolean;
  isWater(pos: Vec3): boolean;
}

// ---------------------------------------------------------------- the player

export interface HorseInfo {
  coat_id: string;
  /** 0..1, supplied by the horse agent. */
  distinctiveness: number;
}

export interface PlayerActivity {
  mission: boolean;
  camp: boolean;
  shop: boolean;
  menu: boolean;
  duel: boolean;
  combat: boolean;
}

export interface PlayerPort {
  pos(): Vec3;
  /** Top 3 garment+colour ids (8.4 description record). */
  outfit(): string[];
  /** White tie: never matches Cash's description. */
  formalWear(): boolean;
  horse(): HorseInfo | null;
  faceCover(): FaceCover;
  /** Decency band 1..7 (5.2). */
  decencyBand(): number;
  chapter(): number;
  activity(): PlayerActivity;
  onHtTrain(): boolean;
}

// ---------------------------------------------------------------- spawning (strategic layer only)

export type Faction = 'law' | 'agency' | 'bounty_hunter';

export type OrderKind =
  | 'talk'
  | 'arrest'
  | 'search'
  | 'track'
  | 'roadblock'
  | 'hold_high_ground'
  | 'rally_citizens'
  | 'ambush_alive'
  | 'shoot_on_sight'
  | 'stand_down'
  // agency
  | 'shadow'
  | 'approach'
  | 'snatch'
  | 'deliver_invitation'
  | 'stall'
  | 'follow'
  | 'dose_drink'
  | 'photograph'
  | 'set_trap'
  | 'board_train'
  | 'collect_at_telegraph';

export interface Orders {
  kind: OrderKind;
  /** Where to go: the last known position, a trap site, a telegraph office. */
  target: Vec3;
  search_radius_m?: number;
  engage_range_m?: number;
  nonlethal?: boolean;
  lantern?: boolean;
  /** Free-form hints for the AI (tracking hoofprints, dogs, rifle teams on mesas, "Come quietly, sir?"). */
  hints?: string[];
}

export interface SpawnMember {
  /** Flavour id (regional law force, hunter tier, agency archetype) for barks and loadouts. */
  role: string;
  /** AI archetype id from data/ai/archetypes.json (law_sheriff, plunkett_netman, guard_train ...). */
  archetype: string;
  /** Squad role from data/ai/squads.json (leader, talker, netter, minder, tracker ...). */
  squad_role?: string;
  count: number;
  mounted: boolean;
  hp?: number;
  tool?: string;
}

/**
 * A request to the client/AI to create and drive characters. Rules decide who and where; the origin
 * is always >= the doc's minimum distance from the player and never in view at the moment of request.
 */
export interface SpawnRequest {
  id: string;
  faction: Faction;
  region: string;
  origin: { id: string; kind: string; pos: Vec3 };
  members: SpawnMember[];
  /** Squad template id from data/ai/squads.json, when one fits (law_posse, plunkett_netman_pair ...). */
  squad_template?: string;
  /** Lethal force allowed (law, railroad guards, hunters who shoot on sight). Plunkett: always false. */
  lethal: boolean;
  orders: Orders;
  /** Short telegraph the player can notice before contact (lantern, dust cloud, scope glint, whinny). */
  tell?: string;
  /** Free-form extra data (tier, archetype, formation, invitation text id ...). */
  meta?: Record<string, unknown>;
}

export interface SpawnPort {
  request(req: SpawnRequest): void;
  /** Ask the AI to withdraw a group (escape, surrender, chase over). */
  dismiss(requestId: string, reason: string): void;
}

/** All law ports in one bundle. */
export interface LawPorts {
  clock: ClockPort;
  money: MoneyPort;
  npcs: NpcPort;
  perception: PerceptionPort;
  world: WorldPort;
  player: PlayerPort;
  spawn: SpawnPort;
}
