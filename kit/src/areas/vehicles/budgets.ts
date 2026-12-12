/** Triangle budgets for the vehicles area, and the entries allowed over them (with the reason). */
export function budgetFor(id: string, category: string): number {
  if (category.startsWith('demo/')) return Infinity;
  if (id === 'vehicle_stagecoach' || id === 'vehicle_harrowgate_state_carriage') return 1800;
  if (id === 'vehicle_riverboat') return 6000;
  if (id === 'vehicle_coastal_steamship') return 5000;
  if (category === 'vehicle/water/small') return 800;
  if (category.startsWith('vehicle/water/')) return 1200;
  return 1200;
}

/** Entries knowingly over budget: id -> reason. Keep this short. */
export const BUDGET_EXCEPTIONS: Record<string, string> = {};
