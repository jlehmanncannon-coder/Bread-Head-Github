/** Boundaries and working land (filled in below). */
import type { Ground } from './ground';
import type { Territory } from './data';
import type { RailPlan } from './rail';
import type { RoadPlan } from './roads';
import type { Piece, SmokeSource } from './types';

export interface LandPlan { pieces: Piece[]; smoke: SmokeSource[] }

export function planLand(g: Ground, world: Territory, rail: RailPlan, roads: RoadPlan): LandPlan {
  void g; void world; void rail; void roads;
  return { pieces: [], smoke: [] };
}
