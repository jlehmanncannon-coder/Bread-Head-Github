/**
 * Line delivery model: what the client needs to present one spoken line or stage direction.
 * Durations are estimated from text length; the tunables are a parameter (no data file owns them yet).
 */
import { clamp } from '../core';
import type { DeliveredLine, LineKind, LineSpec } from './types';

export interface LineTiming {
  /** Reading/speaking rate. 2.6 words per second is an unhurried deadpan delivery. */
  words_per_s: number;
  /** Added to every line so short lines are readable. */
  pad_s: number;
  min_s: number;
  max_s: number;
  /** Extra pause per "..." or dash beat inside a line. */
  beat_s: number;
  /** Duration of a direction-only line, e.g. "(Silence at the creek.)". */
  direction_only_s: number;
  /** Duration used when only a line id is known and no text is available. */
  unknown_text_s: number;
}

export const DEFAULT_LINE_TIMING: LineTiming = {
  words_per_s: 2.6,
  pad_s: 0.6,
  min_s: 1.2,
  max_s: 12,
  beat_s: 0.35,
  direction_only_s: 2.0,
  unknown_text_s: 2.5,
};

/** Estimated on-screen duration of a line of text. Deterministic and locale-independent. */
export function estimateDuration(text: string | null | undefined, timing: LineTiming = DEFAULT_LINE_TIMING, directionOnly = false): number {
  if (!text || !text.trim()) return directionOnly ? timing.direction_only_s : timing.unknown_text_s;
  const words = text.trim().split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  const beats = (text.match(/\.\.\.|…|—|--/g) ?? []).length;
  let raw = timing.pad_s + words / timing.words_per_s + beats * timing.beat_s;
  if (directionOnly) raw = Math.max(raw, timing.direction_only_s);
  return Math.round(clamp(raw, timing.min_s, timing.max_s) * 100) / 100;
}

const SPEAKER_RE = /^([A-Z][A-Z0-9 .'’&-]*?[A-Z0-9.])\s*:\s*(.*)$/s;

/**
 * Parse a writers' line, e.g. `CAPTAIN: (a twitch of a smile) Fair.` or `(Silence at the creek.)`.
 * A leading parenthetical becomes `direction`; a line that is only a parenthetical has no speaker and no text.
 */
export function parseScriptLine(raw: string): LineSpec {
  const s = raw.trim();
  const m = SPEAKER_RE.exec(s);
  if (!m) {
    const d = leadingParen(s);
    if (d && !d.rest) return { direction: d.inner };
    if (d) return { direction: d.inner, text: d.rest };
    return { text: s };
  }
  const speaker = m[1]!.trim();
  const body = m[2]!.trim();
  const d = leadingParen(body);
  if (d) return d.rest ? { speaker, direction: d.inner, text: d.rest } : { speaker, direction: d.inner };
  return body ? { speaker, text: body } : { speaker };
}

/** Split "(dir) rest" with balanced parentheses. Returns null if the string does not start with "(". */
function leadingParen(s: string): { inner: string; rest: string } | null {
  if (!s.startsWith('(')) return null;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') depth++;
    else if (c === ')') {
      depth--;
      if (depth === 0) return { inner: s.slice(1, i).trim(), rest: s.slice(i + 1).trim() };
    }
  }
  return null;
}

export interface DeliverOptions {
  kind?: LineKind;
  timing?: LineTiming;
  /** Resolve text for a line id (mission data lines carry only ids). */
  lineText?: (lineId: string) => { text: string; speaker?: string } | undefined;
  ref?: string;
}

/** Turn a line spec into what the client presents. */
export function deliverLine(spec: LineSpec, opts: DeliverOptions = {}): DeliveredLine {
  const timing = opts.timing ?? DEFAULT_LINE_TIMING;
  let text = spec.text ?? null;
  let speaker = spec.speaker ?? spec.speakerRole ?? null;
  if (text === null && spec.lineId && opts.lineText) {
    const found = opts.lineText(spec.lineId);
    if (found) {
      text = found.text;
      if (!speaker && found.speaker) speaker = found.speaker;
    }
  }
  const directionOnly = text === null && !!spec.direction;
  const kind: LineKind = opts.kind ?? (speaker ? 'dialogue' : 'narration');
  const out: DeliveredLine = {
    speaker,
    text,
    kind,
    duration_s: estimateDuration(text ?? (directionOnly ? spec.direction : null), timing, directionOnly),
    skippable: kind !== 'bark',
    interruptsGameplay: kind !== 'bark',
  };
  if (spec.speakerRole) out.speakerRole = spec.speakerRole;
  if (spec.lineId) out.lineId = spec.lineId;
  if (spec.direction) out.direction = spec.direction;
  if (opts.ref) out.ref = opts.ref;
  return out;
}
