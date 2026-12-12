/** A small pool of vegetation workers with per-job promises (same pattern as render/workerPool.ts). */
import type { WorldDef } from '../../sim/worldDef';
import type { VegPlan } from './biomes';
import type { VegRequest, VegResponse } from './vegWorker';

type Job = Exclude<VegRequest, { type: 'init' }>;
type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

export class VegPool {
  private workers: Worker[] = [];
  private busy: number[] = [];
  private pending = new Map<number, { resolve: (r: VegResponse) => void; reject: (e: Error) => void; worker: number }>();
  private nextId = 1;
  readonly ready: Promise<void>;

  constructor(world: WorldDef, plan: VegPlan, count: number) {
    const readies: Promise<void>[] = [];
    for (let i = 0; i < count; i++) {
      const w = new Worker(new URL('./vegWorker.ts', import.meta.url), { type: 'module', name: `vegetation-${i}` });
      this.workers.push(w);
      this.busy.push(0);
      readies.push(new Promise((resolve, reject) => {
        w.onmessage = (ev: MessageEvent<VegResponse>) => {
          const msg = ev.data;
          if (msg.type === 'ready') { resolve(); return; }
          const p = this.pending.get(msg.id);
          if (!p) return;
          this.pending.delete(msg.id);
          this.busy[p.worker]--;
          if (msg.type === 'error') p.reject(new Error(msg.message));
          else p.resolve(msg);
        };
        w.onerror = (e) => reject(new Error(`vegetation worker failed: ${e.message}`));
      }));
      w.postMessage({ type: 'init', world, plan } satisfies VegRequest);
    }
    this.ready = Promise.all(readies).then(() => undefined);
  }

  get inflight(): number { return this.pending.size; }

  run<T extends VegResponse>(req: DistributiveOmit<Job, 'id'>): Promise<T> {
    const id = this.nextId++;
    let wi = 0;
    for (let i = 1; i < this.busy.length; i++) if (this.busy[i] < this.busy[wi]) wi = i;
    this.busy[wi]++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (r: VegResponse) => void, reject, worker: wi });
      this.workers[wi].postMessage({ ...req, id } as VegRequest);
    });
  }

  dispose(): void { for (const w of this.workers) w.terminate(); this.workers = []; }
}
