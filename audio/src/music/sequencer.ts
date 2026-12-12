/**
 * Pure music sequencing (no Web Audio): parse the JSON note format (audio/music/FORMAT.md)
 * into timed note events, apply swing, and compute layer weights for the intensity crossfade.
 */
export const LAYERS = ['explore', 'tension', 'combat', 'triumph'] as const;
export type Layer = (typeof LAYERS)[number];

export const DYNAMICS: Record<string, number> = { ppp: 0.15, pp: 0.25, p: 0.38, mp: 0.5, mf: 0.65, f: 0.8, ff: 0.92, fff: 1 };

export interface TrackJson {
  id: string;
  instrument: string;
  layers: string[];
  volume?: number;
  pan?: number;
  transpose?: number;
  /** Default dynamic for notes without one. */
  dynamic?: string | number;
  /** Sequential notation (see FORMAT.md) or explicit events. */
  notes: string | Array<{ beat: number; pitch: string | number; dur: number; vel?: number | string }>;
}

export interface PieceJson {
  format: string;
  id: string;
  title: string;
  composer?: string;
  tempo_bpm: number;
  time_signature: [number, number];
  key: string;
  swing?: number;
  loop_bars: number;
  tracks: TrackJson[];
}

export interface NoteEvent {
  /** Beat from the start of the loop (after swing). */
  beat: number;
  /** MIDI note, or a drum name. */
  pitch: number | string;
  durBeats: number;
  vel: number;
}

export interface ParsedTrack {
  id: string;
  instrument: string;
  layers: Layer[];
  volume: number;
  pan: number;
  events: NoteEvent[];
}

export interface ParsedPiece {
  id: string;
  title: string;
  tempoBpm: number;
  secondsPerBeat: number;
  beatsPerBar: number;
  loopBeats: number;
  loopSeconds: number;
  tracks: ParsedTrack[];
  warnings: string[];
}

const NOTE_RE = /^([A-Ga-g])([#b]?)(-?\d)$/;
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C4" = 60, "A4" = 69, "F#3", "Bb2". Returns null if not a note name. */
export function noteToMidi(name: string): number | null {
  const m = NOTE_RE.exec(name.trim());
  if (!m) return null;
  const pc = SEMI[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 12 * (Number(m[3]) + 1) + pc;
}

function parseDur(s: string): number {
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return a / b;
  }
  return Number(s);
}

function parseVel(s: string | number | undefined, def: number): number {
  if (s === undefined || s === '') return def;
  if (typeof s === 'number') return Math.max(0, Math.min(1, s));
  if (s in DYNAMICS) return DYNAMICS[s];
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : def;
}

/** Swing: the off-beat eighth (beat fraction 0.5) is delayed to 0.5 + swing / 2; others interpolate. */
export function swingBeat(beat: number, swing: number): number {
  if (!swing) return beat;
  const i = Math.floor(beat);
  const f = beat - i;
  const mid = 0.5 + swing / 2;
  const g = f <= 0.5 ? (f / 0.5) * mid : mid + ((f - 0.5) / 0.5) * (1 - mid);
  return i + g;
}

/** Parse the sequential notation: "| D4:1:mf [D3,A3]:2 r:1/2 kick:1 |". */
export function parseSequence(seq: string, beatsPerBar: number, defVel: number, transpose: number, warnings: string[], trackId: string): NoteEvent[] {
  const out: NoteEvent[] = [];
  let beat = 0;
  let barStart = 0;
  let bar = 0;
  for (const raw of seq.split(/\s+/).filter(Boolean)) {
    if (raw === '|') {
      if (beat !== barStart && Math.abs(beat - barStart - beatsPerBar) > 1e-6) warnings.push(`${trackId}: bar ${bar + 1} has ${+(beat - barStart).toFixed(3)} beats, expected ${beatsPerBar}`);
      if (beat !== barStart) bar++;
      barStart = beat;
      continue;
    }
    const parts = raw.split(':');
    const head = parts[0];
    const dur = parseDur(parts[1] ?? '1');
    if (!Number.isFinite(dur) || dur <= 0) {
      warnings.push(`${trackId}: bad duration in "${raw}"`);
      continue;
    }
    const vel = parseVel(parts[2], defVel);
    const legato = parts[3] === 'stac' ? 0.5 : parts[3] === 'ten' ? 1.0 : 0.92;
    if (head === 'r' || head === 'R') {
      beat += dur;
      continue;
    }
    const pitches = head.startsWith('[') ? head.slice(1, -1).split(',') : [head];
    for (const p of pitches) {
      const m = noteToMidi(p);
      if (m === null) out.push({ beat, pitch: p, durBeats: dur * legato, vel }); // drum name
      else out.push({ beat, pitch: m + transpose, durBeats: dur * legato, vel });
    }
    beat += dur;
  }
  return out;
}

export function parsePiece(j: PieceJson): ParsedPiece {
  const warnings: string[] = [];
  const [num, den] = j.time_signature;
  // Beats are quarter notes; 6/8 = 3 quarter-note beats per bar.
  const beatsPerBar = (num * 4) / den;
  const loopBeats = j.loop_bars * beatsPerBar;
  const tracks: ParsedTrack[] = j.tracks.map((t) => {
    const defVel = parseVel(t.dynamic, DYNAMICS.mf);
    let events: NoteEvent[];
    if (typeof t.notes === 'string') events = parseSequence(t.notes, beatsPerBar, defVel, t.transpose ?? 0, warnings, t.id);
    else
      events = t.notes.map((n) => {
        const m = typeof n.pitch === 'number' ? n.pitch : noteToMidi(n.pitch);
        return { beat: n.beat, pitch: m === null ? String(n.pitch) : m + (t.transpose ?? 0), durBeats: n.dur, vel: parseVel(n.vel, defVel) };
      });
    const total = events.reduce((a, e) => Math.max(a, e.beat + e.durBeats), 0);
    if (total > loopBeats + 1e-6) warnings.push(`${t.id}: notes run to beat ${total.toFixed(2)}, past the loop (${loopBeats})`);
    const layers = t.layers.filter((l): l is Layer => (LAYERS as readonly string[]).includes(l));
    if (layers.length !== t.layers.length) warnings.push(`${t.id}: unknown layer in ${JSON.stringify(t.layers)}`);
    return {
      id: t.id,
      instrument: t.instrument,
      layers,
      volume: t.volume ?? 0.8,
      pan: t.pan ?? 0,
      events: events.map((e) => ({ ...e, beat: swingBeat(e.beat, j.swing ?? 0) })).sort((a, b) => a.beat - b.beat),
    };
  });
  const spb = 60 / j.tempo_bpm;
  return { id: j.id, title: j.title, tempoBpm: j.tempo_bpm, secondsPerBeat: spb, beatsPerBar, loopBeats, loopSeconds: loopBeats * spb, tracks, warnings };
}

/** Intensity is a number 0..3 (explore 0, tension 1, combat 2, triumph 3) or a layer name. */
export function intensityValue(x: number | string): number {
  if (typeof x === 'number') return Math.max(0, Math.min(3, x));
  const i = (LAYERS as readonly string[]).indexOf(x);
  return i < 0 ? 0 : i;
}

/** Weight of a layer at an intensity: triangular, 1 at its own index, 0 one step away. */
export function layerWeight(layer: Layer, intensity: number): number {
  return Math.max(0, 1 - Math.abs(intensity - LAYERS.indexOf(layer)));
}

/**
 * A track's weight is the sum of its layers' weights, capped at 1. The triangular weights of
 * neighbouring layers sum to 1, so a track in [tension, combat] stays at full level all the way
 * between them instead of dipping at 1.5.
 */
export function trackWeight(layers: Layer[], intensity: number): number {
  return Math.min(1, layers.reduce((a, l) => a + layerWeight(l, intensity), 0));
}

/** Note events in [fromBeat, toBeat) over a looping piece, with absolute beats. */
export function eventsInWindow(track: ParsedTrack, loopBeats: number, fromBeat: number, toBeat: number): Array<NoteEvent & { absBeat: number }> {
  const out: Array<NoteEvent & { absBeat: number }> = [];
  const firstLoop = Math.floor(fromBeat / loopBeats);
  const lastLoop = Math.floor((toBeat - 1e-9) / loopBeats);
  for (let L = firstLoop; L <= lastLoop; L++) {
    for (const e of track.events) {
      const ab = L * loopBeats + e.beat;
      if (ab >= fromBeat && ab < toBeat) out.push({ ...e, absBeat: ab });
    }
  }
  return out;
}
