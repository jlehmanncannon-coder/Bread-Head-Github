/// <reference lib="webworker" />
/**
 * Meshing worker: builds terrain chunk meshes and scatter tiles off the main thread and
 * transfers the typed arrays back (zero-copy).
 */
import { buildChunkMesh } from '../sim/chunkMesh';
import { generateScatterTile, type ScatterKind } from '../sim/scatter';
import { Terrain } from '../sim/terrain';
import type { WorldDef } from '../sim/worldDef';
import { SurfacePainter } from './terrain/surfacePainter';

/** Per-region values the detailed terrain material needs (sRGB 0..1 colours). */
export interface SurfaceTable { rock: [number, number, number][]; ground: [number, number, number][]; strata: number[]; snowLine: number[]; seaLevel: number }

export type WorkerRequest =
  | { type: 'init'; world: WorldDef }
  | { type: 'chunk'; id: number; x0: number; z0: number; size: number; res: number; fx?: boolean }
  | { type: 'surfaceTable'; id: number }
  | { type: 'scatter'; id: number; x0: number; z0: number; size: number; kinds: ScatterKind[] };

export type WorkerResponse =
  | { type: 'ready'; ms: number }
  | { type: 'chunk'; id: number; positions: Float32Array; colors: Uint8Array; skirt: Uint8Array; indices: Uint16Array | Uint32Array; surf?: Uint8Array; minY: number; maxY: number; bytes: number; triangles: number; ms: number }
  | { type: 'surfaceTable'; id: number; table: SurfaceTable; ms: number }
  | { type: 'scatter'; id: number; data: Float32Array; ms: number }
  | { type: 'error'; id: number; message: string };

let terrain: Terrain | null = null;
let painter: SurfacePainter | null = null;
const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (ev: MessageEvent<WorkerRequest>) => {
  const msg = ev.data;
  const t0 = performance.now();
  try {
    if (msg.type === 'init') {
      terrain = new Terrain(msg.world);
      painter = null;
      ctx.postMessage({ type: 'ready', ms: performance.now() - t0 } satisfies WorkerResponse);
      return;
    }
    if (!terrain) throw new Error('worker not initialised');
    if (msg.type === 'chunk') {
      if (msg.fx && !painter) painter = new SurfacePainter(terrain);
      const m = buildChunkMesh(terrain, msg.x0, msg.z0, msg.size, msg.res, undefined, msg.fx ? painter ?? undefined : undefined);
      const res: WorkerResponse = { type: 'chunk', id: msg.id, positions: m.positions, colors: m.colors, skirt: m.skirt, indices: m.indices, ...(m.surf ? { surf: m.surf } : {}), minY: m.minY, maxY: m.maxY, bytes: m.bytes, triangles: m.triangles, ms: performance.now() - t0 };
      const transfer: ArrayBuffer[] = [m.positions.buffer as ArrayBuffer, m.colors.buffer as ArrayBuffer, m.skirt.buffer as ArrayBuffer, m.indices.buffer as ArrayBuffer];
      if (m.surf) transfer.push(m.surf.buffer as ArrayBuffer);
      ctx.postMessage(res, transfer);
    } else if (msg.type === 'surfaceTable') {
      if (!painter) painter = new SurfacePainter(terrain);
      ctx.postMessage({ type: 'surfaceTable', id: msg.id, table: { ...painter.regionTable(), seaLevel: terrain.seaLevel }, ms: performance.now() - t0 } satisfies WorkerResponse);
    } else if (msg.type === 'scatter') {
      const data = generateScatterTile(terrain, msg.x0, msg.z0, msg.size, msg.kinds);
      ctx.postMessage({ type: 'scatter', id: msg.id, data, ms: performance.now() - t0 } satisfies WorkerResponse, [data.buffer]);
    }
  } catch (e) {
    ctx.postMessage({ type: 'error', id: 'id' in msg ? msg.id : -1, message: (e as Error).stack ?? String(e) } satisfies WorkerResponse);
  }
};
