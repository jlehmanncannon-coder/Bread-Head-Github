import type { SettlementPlan } from './types';
import type { PlanContext, RawGrandTerminus, RawSettlement } from './worldData';
import { planSettlement } from './planner';
export function planCity(s: RawSettlement, _gt: RawGrandTerminus, ctx: PlanContext): SettlementPlan {
  return planSettlement({ ...s, street_plan: { type: 'main_street', buildings: [] } }, ctx);
}
