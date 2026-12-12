/**
 * The list of everything the render script renders, and the browser-side runner.
 * Families map to folders under audio/renders/.
 */
import { EVENT_LIST, EVENTS } from './events';
import { renderEvent, renderScene, type RenderOptions, type RenderResult } from './engine/offline';
import type { SoundParams } from './engine/types';
import { SCENES } from './scenes';

export interface RenderJob {
  /** File name without extension. */
  name: string;
  family: string;
  event?: string;
  scene?: string;
  params?: SoundParams;
  opts?: RenderOptions;
  /** What the job is for: 'sound' (deliverable), 'check' (verification only). */
  kind?: 'sound' | 'check';
}

export function renderJobs(): RenderJob[] {
  const jobs: RenderJob[] = [];
  for (const e of EVENT_LIST) {
    if (e.variants && e.variants.length) {
      for (const v of e.variants) jobs.push({ name: `${e.id}__${v.name}`, family: e.family, event: e.id, params: v.params });
    } else jobs.push({ name: e.id, family: e.family, event: e.id, params: {} });
  }
  for (const sc of Object.values(SCENES)) jobs.push({ name: sc.name, family: sc.family, scene: sc.name, kind: sc.kind });
  return jobs;
}

export async function runJob(job: RenderJob): Promise<RenderResult> {
  if (job.scene) {
    const sc = SCENES[job.scene];
    if (!sc) throw new Error('unknown scene ' + job.scene);
    return renderScene(EVENTS, sc.seconds, sc.setup, { ...sc.opts, ...job.opts });
  }
  return renderEvent(EVENTS, job.event!, job.params ?? {}, { seed: 1, ...job.opts });
}

function toB64(f: Float32Array): string {
  const u8 = new Uint8Array(f.buffer, f.byteOffset, f.byteLength);
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CH)));
  return btoa(s);
}

/** Browser-side: render and return interleaved-free channel data as base64 Float32. */
export async function runJobB64(job: RenderJob): Promise<{ channels: string[]; sampleRate: number; renderMs: number; seconds: number; startAt: number }> {
  const r = await runJob(job);
  const channels: string[] = [];
  for (let c = 0; c < r.buffer.numberOfChannels; c++) channels.push(toB64(r.buffer.getChannelData(c)));
  return { channels, sampleRate: r.buffer.sampleRate, renderMs: r.renderMs, seconds: r.seconds, startAt: r.startAt };
}
