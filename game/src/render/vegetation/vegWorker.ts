/// <reference lib="webworker" />
/**
 * Vegetation worker: generates vegetation and grass tiles off the main thread and transfers the
 * typed arrays back (zero-copy). It owns its own Terrain and VegContext.
 */
import { Terrain } from '../../sim/terrain';
import type { WorldDef } from '../../sim/worldDef';
import type { VegPlan } from './biomes';
import { VegContext } from './context';
import { generateGrassTile, generateVegTile, type GrassTileData, type VegLayer, type VegTileData } from './placement';

export type VegRequest =
  | { type: 'init'; world: WorldDef; plan: VegPlan }
  | { type: 'tile'; id: number; layer: VegLayer; x0: number; z0: number }
  | { type: 'grass'; id: number; x0: number; z0: number; density: number };

export type VegResponse =
  | { type: 'ready'; ms: number }
  | { type: 'tile'; id: number; data: VegTileData; ms: number }
  | { type: 'grass'; id: number; data: GrassTileData; ms: number }
  | { type: 'error'; id: number; message: string };

let ctx: VegContext | null = null;
const self_ = self as unknown as DedicatedWorkerGlobalScope;

self_.onmessage = (ev: MessageEvent<VegRequest>) => {
  const msg = ev.data;
  const t0 = performance.now();
  try {
    if (msg.type === 'init') {
      ctx = new VegContext(new Terrain(msg.world), msg.plan);
      self_.postMessage({ type: 'ready', ms: performance.now() - t0 } satisfies VegResponse);
      return;
    }
    if (!ctx) throw new Error('vegetation worker not initialised');
    if (msg.type === 'tile') {
      const data = generateVegTile(ctx, msg.layer, msg.x0, msg.z0);
      self_.postMessage({ type: 'tile', id: msg.id, data, ms: performance.now() - t0 } satisfies VegResponse,
        [data.groups.buffer, data.mats.buffer, data.cols.buffer, data.solids.buffer]);
    } else if (msg.type === 'grass') {
      const data = generateGrassTile(ctx, msg.x0, msg.z0, msg.density);
      self_.postMessage({ type: 'grass', id: msg.id, data, ms: performance.now() - t0 } satisfies VegResponse,
        [data.groups.buffer, data.mats.buffer, data.cols.buffer, data.tips.buffer]);
    }
  } catch (e) {
    self_.postMessage({ type: 'error', id: 'id' in msg ? msg.id : -1, message: (e as Error).stack ?? String(e) } satisfies VegResponse);
  }
};
