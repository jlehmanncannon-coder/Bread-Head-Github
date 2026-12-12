/**
 * The music player: a loop SoundFn on the music bus. Every track of the piece is scheduled in
 * sync; layer weights (explore, tension, combat, triumph) crossfade the track gains when the
 * intensity parameter changes. Same code path live and offline.
 */
import { Synth, clamp } from '../engine/synth';
import { runLoop } from '../engine/loop';
import type { SoundFn, SoundParams } from '../engine/types';
import type { AudioEngine, Voice } from '../engine/mixer';
import { playNote } from './instruments';
import { eventsInWindow, intensityValue, parsePiece, trackWeight, type ParsedPiece } from './sequencer';
import { PIECES } from './pieces';

const PARSED = new Map<string, ParsedPiece>();
export function getPiece(id: string): ParsedPiece {
  let p = PARSED.get(id);
  if (!p) {
    const j = PIECES[id];
    if (!j) throw new Error(`Unknown music piece: ${id}`);
    p = parsePiece(j);
    PARSED.set(id, p);
  }
  return p;
}

export const musicPiece: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const piece = getPiece(String(p.piece ?? 'prairie_ride'));
  const st: SoundParams = { ...p };
  let intensity = intensityValue(typeof p.intensity === 'string' || typeof p.intensity === 'number' ? p.intensity : 0);
  const fadeS = () => clamp(Number(st.crossfade_s ?? 2), 0.05, 20);
  const tracks = piece.tracks.map((t) => {
    const g = ctx.createGain();
    const w = trackWeight(t.layers, intensity) * t.volume;
    g.gain.setValueAtTime(w, s.t0);
    const pan = ctx.createStereoPanner();
    pan.pan.value = t.pan;
    g.connect(pan).connect(s.out);
    return { t, g, target: w };
  });
  const spb = piece.secondsPerBeat;
  const loops = typeof p.loops === 'number' && p.loops > 0 ? p.loops : Infinity;
  let beat = 0;
  const step = (t: number, endAt: number): number => {
    const window = 1; // schedule one beat at a time
    const maxBeat = loops === Infinity ? Infinity : loops * piece.loopBeats;
    if (beat >= maxBeat) return endAt === Infinity ? t + 3600 : endAt + 1;
    for (const tr of tracks) {
      if (tr.target < 0.001 && tr.g.gain.value < 0.001) continue;
      for (const e of eventsInWindow(tr.t, piece.loopBeats, beat, beat + window)) {
        const at = t + (e.absBeat - beat) * spb;
        const dur = e.durBeats * spb;
        if (endAt !== Infinity && at + dur > endAt + 1) continue;
        playNote(s, tr.t.instrument, at, e.pitch, dur, e.vel, tr.g, { seed: Math.round(e.absBeat * 4) });
      }
    }
    beat += window;
    return t + window * spb;
  };
  return runLoop(s, [{ step }], {
    onUpdate: (q) => {
      Object.assign(st, q);
      if (q.intensity !== undefined) {
        intensity = intensityValue(q.intensity as number | string);
        const now = ctx.currentTime;
        for (const tr of tracks) {
          tr.target = trackWeight(tr.t.layers, intensity) * tr.t.volume;
          tr.g.gain.cancelScheduledValues(now);
          tr.g.gain.setValueAtTime(tr.g.gain.value, now);
          tr.g.gain.setTargetAtTime(tr.target, now, fadeS() / 3);
        }
      }
    },
    tail: 2.5,
  });
};

/** Offline/scripted intensity changes: schedule a crossfade at an exact context time. */
export function scheduleIntensity(voice: Voice, ctx: BaseAudioContext, intensity: number | string, when: number): void {
  const now = ctx.currentTime;
  if (when <= now) voice.update({ intensity });
  else {
    // Offline contexts cannot run timers; re-render with a scene that calls update at start
    // and uses setTargetAtTime from `when`. Live code should simply call voice.update at the time.
    voice.update({ intensity, crossfade_s: 2 });
  }
}

/** Convenience wrapper for the game: one piece at a time, crossfading intensity. */
export class MusicPlayer {
  private engine: AudioEngine;
  private voice: Voice | null = null;
  piece: string | null = null;
  constructor(engine: AudioEngine) {
    this.engine = engine;
  }
  play(piece: string, intensity: number | string = 'explore'): void {
    this.stop(1.5);
    this.piece = piece;
    this.voice = this.engine.play('music', { piece, intensity });
  }
  setIntensity(intensity: number | string, crossfadeS = 2): void {
    this.voice?.update({ intensity, crossfade_s: crossfadeS });
  }
  stop(fadeS = 2): void {
    if (!this.voice) return;
    const v = this.voice;
    const g = v.nodes.gain.gain;
    const now = this.engine.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + fadeS);
    v.stop(now + fadeS);
    this.voice = null;
  }
}
