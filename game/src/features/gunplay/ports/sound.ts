/**
 * Sound behind a small interface. Gunplay names what happened (event id from the audio package's event
 * table, parameters, world position); the port plays it.
 *
 * Until the audio package's engine is wired, PlaceholderSound stands in: deliberately crude beeps and
 * clicks (a square-wave blip for a shot, ticks for mechanism cues) so timing can be judged by ear.
 * It is not a synthesis of the real recipes.
 */
import type { Vec3 } from '../../../sim/math';

export type SoundParams = Record<string, number | string | boolean>;

export interface SoundPort {
  /** Fire-and-forget one-shot. `pos` null = non-spatial (interface, the player's own confirm sounds). */
  play(id: string, params: SoundParams, pos: Vec3 | null): void;
  /** Listener pose (world). Called once per frame. */
  listener(pos: Vec3, forward: Vec3, up: Vec3): void;
  /** World time scale for the Gilded Hour (lowpass and pitch), 1 = normal. */
  setTimeScale(scale: number): void;
  /** Resume the audio context after a user gesture. */
  resume(): void;
  readonly placeholder: boolean;
}

export class PlaceholderSound implements SoundPort {
  readonly placeholder = true;
  private ctx: AudioContext | null = null;
  private lp: BiquadFilterNode | null = null;
  private lx = 0; private ly = 0; private lz = 0;
  volume = 0.25;
  /** Counts for tests and the lab readout. */
  readonly counts: Record<string, number> = {};

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AC = (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!AC) return null;
    try {
      this.ctx = new AC();
      this.lp = this.ctx.createBiquadFilter();
      this.lp.type = 'lowpass';
      this.lp.frequency.value = 20000;
      this.lp.connect(this.ctx.destination);
    } catch { this.ctx = null; }
    return this.ctx;
  }

  resume(): void { void this.ensure()?.resume().catch(() => undefined); }

  listener(pos: Vec3): void { this.lx = pos.x; this.ly = pos.y; this.lz = pos.z; }

  setTimeScale(scale: number): void { if (this.lp) this.lp.frequency.value = scale < 0.99 ? 900 : 20000; }

  play(id: string, params: SoundParams, pos: Vec3 | null): void {
    this.counts[id] = (this.counts[id] ?? 0) + 1;
    const ctx = this.ensure();
    if (!ctx || ctx.state !== 'running' || !this.lp) return;
    let gain = this.volume;
    if (pos) {
      const d = Math.hypot(pos.x - this.lx, pos.y - this.ly, pos.z - this.lz);
      gain *= 1 / (1 + d / 15);
    }
    // crude: one blip whose pitch and length say roughly what it was
    const kind = id.startsWith('gun_shot') || id === 'shot' ? 'shot' : id.startsWith('impact') ? 'impact' : id.startsWith('ui') || id.startsWith('hit') ? 'ui' : 'click';
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = kind === 'shot' ? 'square' : 'triangle';
    const f = kind === 'shot' ? 140 : kind === 'impact' ? 320 : kind === 'ui' ? 1400 : 2200;
    const len = kind === 'shot' ? 0.09 : kind === 'ui' ? 0.05 : 0.02;
    o.frequency.setValueAtTime(f, t);
    if (kind === 'shot') o.frequency.exponentialRampToValueAtTime(50, t + len);
    g.gain.setValueAtTime(gain * (kind === 'click' ? 0.4 : 1), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.lp);
    o.start(t);
    o.stop(t + len + 0.01);
    void params;
  }
}
