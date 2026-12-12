/**
 * Contract for settlements: where every town, building, door and street is. Owner: the settlements
 * programmer (extend additively; never rename or remove). Other features import TYPES from here and
 * call game.api.settlements, checking it exists. All coordinates are world metres.
 *
 * Plans arrive asynchronously (a worker plans the 29 settlements after boot, nearest first): call
 * `whenPlanned(id)` or check `planned(id)`. Everything is plain data, safe to keep.
 */
import type { BuildingPlan, DoorPlan, SettlementPlan, StreetPlan, Vec2, Vec3 } from './types';
import type { StreetGraph } from './streets';

export type { BuildingPlan, DoorPlan, SettlementPlan, StreetPlan, StreetGraph, Vec2, Vec3 };

/** A building as other features see it. */
export interface BuildingInfo {
  id: string;
  settlement: string;
  /** World-data kind ('saloon', 'general_store', 'house', 'tenement'...). */
  kind: string;
  services: string[];
  name: string;
  signText: string;
  /** Footprint centre and yaw (front faces (-sin yaw, -cos yaw)). */
  x: number; y: number; z: number; yaw: number;
  /** Frontage and depth, metres. */
  w: number; d: number;
  height: number;
  door: DoorPlan;
  /** Furnished interior the player can walk into. */
  interior: boolean;
  landmark?: string;
  district?: string;
}

export interface SettlementSummary { id: string; name: string; region: string; centre: Vec2; radius: number; population: number; motto: string; shape: string; planned: boolean }

export interface SettlementsApi {
  /** All 29 settlements (planned or not). */
  list(): SettlementSummary[];
  planned(id: string): boolean;
  /** Resolves when the settlement's plan exists (null if no such settlement). */
  whenPlanned(id: string): Promise<SettlementPlan | null>;
  /** The full plan (streets, buildings, props, lamps, chimneys, reserved strips). */
  plan(id: string): SettlementPlan | null;
  /** The settlement whose radius contains the point, nearest centre first. */
  at(x: number, z: number): SettlementSummary | null;
  buildings(id: string): BuildingInfo[];
  building(buildingId: string): BuildingInfo | null;
  /** Nearest building of a kind or service ('saloon', 'gunsmith', 'train_station'...), optionally within one settlement. */
  nearest(kind: string, x: number, z: number, settlementId?: string): BuildingInfo | null;
  /** Street graph: nodes at ends and junctions, edges with polylines and widths. */
  streets(id: string): StreetGraph | null;
  /** Chimney smoke anchors (world): real kit anchors where built, plan estimates elsewhere. */
  chimneys(id?: string): Vec3[];
  /** Street lamp glass positions (world). */
  lamps(id?: string): Vec3[];
  /** Is a world point on a building footprint (with margin)? For navigation and spawning. */
  blocked(x: number, z: number, margin?: number): BuildingInfo | null;
  /** Costs and counts for budgets and the lab. */
  report(): Record<string, unknown>;
}

declare module '../../game/features' { interface FeatureApis { settlements?: SettlementsApi } }
