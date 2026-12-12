/** Points of interest dressed as places (filled in below). */
import type { Ground } from './ground';
import type { Territory } from './data';
import type { RailPlan } from './rail';
import type { RoadPlan } from './roads';
import type { Piece, SmokeSource } from './types';

export interface PoiPlan { pieces: Piece[]; smoke: SmokeSource[]; problems: string[]; byPoi: Map<string, Piece[]> }

export function planPois(g: Ground, world: Territory, rail: RailPlan, roads: RoadPlan): PoiPlan {
  void g; void world; void rail; void roads;
  return { pieces: [], smoke: [], problems: [], byPoi: new Map() };
}
