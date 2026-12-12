/** Plans settlements off the main thread. Pure planner + engine terrain (both DOM-free). */
import { Terrain } from '../../sim/terrain';
import type { WorldDef } from '../../sim/worldDef';
import { planOne } from './plans';
import { buildContext, type RawWorld } from './worldData';

self.onmessage = (e: MessageEvent<{ def: WorldDef; worldText: string; order: string[] }>) => {
  const { def, worldText, order } = e.data;
  const raw = JSON.parse(worldText) as RawWorld;
  const terrain = new Terrain(def);
  const ctx = buildContext(raw, (x, z) => terrain.height(x, z));
  for (const id of order) {
    try {
      const plan = planOne(raw, ctx, id);
      (self as unknown as Worker).postMessage({ id, plan });
    } catch (err) {
      (self as unknown as Worker).postMessage({ id, error: err instanceof Error ? `${err.message}\n${err.stack}` : String(err) });
    }
  }
  (self as unknown as Worker).postMessage({ done: true });
};
