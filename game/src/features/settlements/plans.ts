/**
 * Plans for the whole Territory: every settlement through the town planner (Adequate with its
 * hand-tuned override), Grand Terminus through the city planner. Pure.
 */
import { ADEQUATE } from './adequate';
import { planCity } from './city';
import { planSettlement, type SettlementOverride } from './planner';
import type { SettlementPlan } from './types';
import type { PlanContext, RawWorld } from './worldData';

export const OVERRIDES: Record<string, SettlementOverride> = { adequate: ADEQUATE };

export function planOne(world: RawWorld, ctx: PlanContext, id: string): SettlementPlan | null {
  const s = world.settlements.find((x) => x.id === id);
  if (!s) return null;
  if (s.street_plan?.type === 'city' && world.grand_terminus) return planCity(s, world.grand_terminus, ctx);
  return planSettlement(s, ctx, OVERRIDES[s.id]);
}

export function planAll(world: RawWorld, ctx: PlanContext): SettlementPlan[] {
  return world.settlements.map((s) => planOne(world, ctx, s.id)!).filter(Boolean);
}
