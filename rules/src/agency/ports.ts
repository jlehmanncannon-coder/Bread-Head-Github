/**
 * Ports for the agency module. Shapes that the law module also declares (Deed, Witness, SpawnRequest,
 * SpawnPort) are repeated here on purpose (areas never import each other); they are structurally identical,
 * so one implementation serves both.
 */
import type { GameTime, Vec3 } from '../core';

/** Deed record, design/systems.md 1.5. */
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

export interface Witness {
  npc_id: string;
  channel: 'sight' | 'sound' | 'told';
  clarity: number;
  identified: boolean;
}

export interface ClockPort {
  now(): GameTime;
  realS(): number;
}

export interface MoneyPort {
  cashC(): number;
  freshNotesC(): number;
}

export interface PerceptionPort {
  /** True if `pos` is inside the camera frustum or has line of sight to the player. */
  inPlayerView(pos: Vec3): boolean;
}

export type PlaceContext = 'town' | 'road' | 'rail' | 'wilderness';

export interface Place {
  id: string;
  pos: Vec3;
  region: string;
}

export interface RouteGuess {
  /** Where the guess came from, in the doc's priority order. */
  source: 'mission_waypoint' | 'settlements' | 'camp_trail';
  points: Vec3[];
}

export interface RailRoute {
  /** Rail distance from the nearest line in the capture region to Grand Terminus (km). */
  route_km: number;
  line_id: string;
  /** Already in the Gilded Delta: "the scenic route" loop. */
  in_delta: boolean;
}

export interface AgencyWorldPort {
  regionAt(pos: Vec3): string;
  settlementAt(pos: Vec3): string | null;
  contextAt(pos: Vec3): PlaceContext;
  /** All region ids (for "+N in every region" sources). */
  regions(): string[];
  /** Roads, rail stations, telegraph offices agents can come from. */
  spawnOrigins(region: string): { id: string; kind: string; pos: Vec3; region: string }[];
  /** The Director's route prediction (9.6): mission waypoint, else road between the last 2 settlements, else trail to camp. */
  predictedRoute(): RouteGuess | null;
  /** Camp position, used only for the 400 m exclusion (the agency itself does not know it). */
  campPos(): Vec3 | null;
  nearestPostOffice(pos: Vec3): Place | null;
  nearestStable(pos: Vec3): Place | null;
  nearestTelegraph(pos: Vec3): Place | null;
  railToTerminus(pos: Vec3): RailRoute;
  /** Rail distance (m) from the nearest station on the network to `pos` (Plunkett Special dispatch). */
  railDistanceToNearestStationM(pos: Vec3): number;
}

export type Disguise = 'none' | 'false_moustache' | 'disguise_kit' | 'theatrical';

export interface AgencyPlayerPort {
  pos(): Vec3;
  chapter(): number;
  polish(): number;
  grime(): number;
  disguise(): Disguise;
  upperOutfit(): boolean;
  inGrandTerminus(): boolean;
  /** In a mission flagged `no_agency`. */
  inNoAgencyMission(): boolean;
  /** Gang members with him right now (within ~25 m). */
  gangNearby(): string[];
  /** Gang members who can see him right now (for `agency` Cover deeds). */
  gangWatching(): string[];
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

export interface Orders {
  kind: string;
  target: Vec3;
  search_radius_m?: number;
  engage_range_m?: number;
  nonlethal?: boolean;
  lantern?: boolean;
  hints?: string[];
}

export interface SpawnRequest {
  id: string;
  faction: 'law' | 'agency' | 'bounty_hunter';
  region: string;
  origin: { id: string; kind: string; pos: Vec3 };
  members: SpawnMember[];
  /** Squad template id from data/ai/squads.json, when one fits. */
  squad_template?: string;
  /** Lethal force allowed. Plunkett: always false. */
  lethal: boolean;
  orders: Orders;
  tell?: string;
  meta?: Record<string, unknown>;
}

export interface SpawnPort {
  request(req: SpawnRequest): void;
  dismiss(requestId: string, reason: string): void;
}

export interface AgencyPorts {
  clock: ClockPort;
  money: MoneyPort;
  perception: PerceptionPort;
  world: AgencyWorldPort;
  player: AgencyPlayerPort;
  spawn: SpawnPort;
}
