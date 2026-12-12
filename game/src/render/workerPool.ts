/** A small pool of meshing workers with per-job promises. */
import type { WorldDef } from '../sim/worldDef';
import type { WorkerRequest, WorkerResponse } from './terrainWorker';

type JobRequest = Extract<WorkerRequest, { id: number }>;
type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;
type Pending = { resolve: (r: WorkerResponse) => void; reject: (e: Error) => void };

export class WorkerPool {
  private workers: Worker[] = [];
  private busy: number[] = [];
  private pending = new Map<number, Pending & { worker: number }>();
  private nextId = 1;
  readonly ready: Promise<void>;

  constructor(world: WorldDef, count: number) {
    const readies: Promise<void>[] = [];
    for (let i = 0; i < count; i++) {
      const w = new Worker(new URL('./terrainWorker.ts', import.meta.url), { type: 'module', name: `terrain-${i}` });
      this.workers.push(w);
      this.busy.push(0);
      readies.push(new Promise((resolve, reject) => {
        w.onmessage = (ev: MessageEvent<WorkerResponse>) => {
          const msg = ev.data;
          if (msg.type === 'ready') { resolve(); return; }
          const p = this.pending.get(msg.id);
          if (!p) return;
          this.pending.delete(msg.id);
          this.busy[p.worker]--;
          if (msg.type === 'error') p.reject(new Error(msg.message));
          else p.resolve(msg);
        };
        w.onerror = (e) => reject(new Error(`terrain worker failed: ${e.message}`));
      }));
      w.postMessage({ type: 'init', world } satisfies WorkerRequest);
    }
    this.ready = Promise.all(readies).then(() => undefined);
  }

  get size(): number { return this.workers.length; }
  get inflight(): number { return this.pending.size; }

  run<T extends WorkerResponse>(req: DistributiveOmit<JobRequest, 'id'>): Promise<T> {
    const id = this.nextId++;
    let wi = 0;
    for (let i = 1; i < this.busy.length; i++) if (this.busy[i] < this.busy[wi]) wi = i;
    this.busy[wi]++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (r: WorkerResponse) => void, reject, worker: wi });
      this.workers[wi].postMessage({ ...req, id } as WorkerRequest);
    });
  }

  dispose(): void { for (const w of this.workers) w.terminate(); this.workers = []; }
}
