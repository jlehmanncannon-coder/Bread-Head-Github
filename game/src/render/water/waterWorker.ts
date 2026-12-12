/// <reference lib="webworker" />
/**
 * Water baking worker: the river/lake mesh, the sea depth map, lake skylines and the pattern texture are built
 * here (about 0.3-1.5 s of terrain sampling) so the main thread never stalls. One message in, one message out.
 */
import { Terrain } from '../../sim/terrain';
import { WaterModel } from '../../sim/waterFlow';
import type { WorldDef } from '../../sim/worldDef';
import { bakeLakeHorizons } from './horizon';
import { buildInlandArrays, inlandTransfer, type InlandArrays } from './inlandMesh';
import { makeWaterPatternData } from './pattern';
import { bakeSeaDepth, type SeaDepthData } from './seaMesh';

export type Falls = { id: string; name: string; river: string; pos: [number, number]; drop_m: number };
export interface WaterBakeRequest { world: WorldDef; falls: Falls[]; quality: 'low' | 'medium' | 'high' }
export type WaterBakeResponse =
  | { ok: true; inland: InlandArrays; sea: SeaDepthData; horizon: { data: Uint8Array; rows: number } | null; pattern: Uint8Array; ms: number }
  | { ok: false; message: string };

const ctx = self as unknown as DedicatedWorkerGlobalScope;
ctx.onmessage = (ev: MessageEvent<WaterBakeRequest>) => {
  try {
    const t0 = performance.now();
    const { world, falls, quality } = ev.data;
    const terrain = new Terrain(world);
    const model = new WaterModel(terrain, { falls });
    const pattern = makeWaterPatternData();
    const inland = buildInlandArrays(model, terrain, { lakeCell: quality === 'low' ? 10 : 8, riverSpacing: quality === 'low' ? 10 : 7 });
    const sea = bakeSeaDepth(terrain, 40);
    const horizon = quality === 'high' ? bakeLakeHorizons(model, terrain) : null;
    const msg: WaterBakeResponse = { ok: true, inland, sea, horizon, pattern, ms: performance.now() - t0 };
    const transfer: ArrayBuffer[] = [...inlandTransfer(inland), sea.data.buffer as ArrayBuffer, pattern.buffer as ArrayBuffer];
    if (horizon) transfer.push(horizon.data.buffer as ArrayBuffer);
    ctx.postMessage(msg, transfer);
  } catch (e) {
    ctx.postMessage({ ok: false, message: e instanceof Error ? e.message : String(e) } satisfies WaterBakeResponse);
  }
};
