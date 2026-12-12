/**
 * Horse sounds through the audio package's event table (audio/src/events.ts): one `horse_hoof` per footfall
 * the rules emit (so hooves are locked to the legs), a `horse_breathing` loop on the ridden horse driven by
 * exertion, vocal one-shots (snort, nicker, scream on a spook), skid, jump and land, splash, saddle foley and
 * the player's whistle. Counts are kept even when audio cannot start (headless checks read them).
 */
import { createAudio, type AudioEngine, type Voice } from '@audio/index';
import type { Vec3 } from '../../sim/math';

/** Probe surface -> audio HOOF_SURFACES ('dirt','grass','stone','planks','sand','mud','snow','water','gravel'). */
const SURF: Record<string, string> = {
  road: 'dirt', grass: 'grass', tall_grass: 'grass', forest: 'dirt', stone: 'stone', boardwalk: 'planks', bridge: 'planks', sand: 'sand',
  mud: 'mud', mud_deep: 'mud', snow_shallow: 'snow', snow_deep: 'snow', ice: 'stone', rail_ballast: 'gravel', track: 'gravel', shallow_water: 'water',
};
const LEGS = ['LH', 'LF', 'RH', 'RF'];

export class HorseSound {
  readonly counts: Record<string, number> = {};
  private ctx: AudioContext | null = null;
  private engine: AudioEngine | null = null;
  private breath: Voice | null = null;
  private opts: { position: Vec3; when?: number } = { position: { x: 0, y: 0, z: 0 } };

  constructor() {
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return;
    try {
      this.ctx = new AudioContext();
      this.engine = createAudio(this.ctx, { maxVoices: 32 });
      const resume = () => { if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined); };
      window.addEventListener('keydown', resume);
      window.addEventListener('mousedown', resume);
    } catch { this.ctx = null; this.engine = null; }
  }

  private get live(): boolean { return !!this.engine && this.ctx?.state === 'running'; }

  play(id: string, params: Record<string, unknown>, pos: Vec3 | null): void {
    this.counts[id] = (this.counts[id] ?? 0) + 1;
    if (!this.live) return;
    try {
      if (pos) { this.opts.position = pos; this.engine!.play(id, params as never, this.opts); }
      else this.engine!.play(id, params as never);
    } catch { /* unknown id or param: skip */ }
  }

  hoof(leg: number, gait: string, surface: string, shod: boolean, pos: Vec3): void {
    this.play('horse_hoof', { gait: gait === 'push' ? 'gallop' : gait, surface: SURF[surface] ?? 'dirt', leg: LEGS[leg] ?? 'LF', shod }, pos);
  }

  surface(s: string): string { return SURF[s] ?? 'dirt'; }

  /** Per frame: listener and the ridden horse's breathing loop (exertion 0..1, or null when not riding). */
  frame(listener: Vec3, forward: Vec3, breathing: { exertion: number; pos: Vec3 } | null): void {
    if (!this.live) return;
    this.engine!.setListener(listener, forward);
    if (breathing) {
      if (!this.breath) this.breath = this.engine!.play('horse_breathing', { exertion: breathing.exertion } as never, { position: breathing.pos });
      this.breath?.setPosition(breathing.pos);
      this.breath?.update({ exertion: breathing.exertion } as never);
    } else if (this.breath) { this.breath.stop(); this.breath = null; }
    this.engine!.update();
  }
}
