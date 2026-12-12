/**
 * Brim Dial layout for dialogue choices (design/systems.md 4.1 and 17.6).
 * WARM top, HARD right, COOL bottom, WRY left, ASK centre; POSH sits in the COOL slot and glows gold.
 * Two options with the same tone take the slot and the centre.
 */
import type { Tone } from './types';

export type DialSlot = 'top' | 'right' | 'bottom' | 'left' | 'centre';

export const TONE_SLOT: Record<Tone, DialSlot> = { warm: 'top', hard: 'right', cool: 'bottom', wry: 'left', ask: 'centre', posh: 'bottom' };
const FALLBACK_ORDER: DialSlot[] = ['top', 'right', 'bottom', 'left', 'centre'];

export interface DialPlacement {
  key: string;
  slot: DialSlot;
  /** POSH options glow gold. */
  glow: 'gold' | null;
  /** Seconds the stick/mouse must dwell before it commits (HARD options; 4.1). 0 = commit on release. */
  dwell_s: number;
  /** True when the option could not take its tone's slot. */
  displaced: boolean;
}

export interface DialOptions {
  /** honor.json interaction.hard_dwell_s. */
  hard_dwell_s?: number;
}

export function layoutDial(options: readonly { key: string; tone?: Tone }[], opts: DialOptions = {}): DialPlacement[] {
  const dwell = opts.hard_dwell_s ?? 0.4;
  const taken = new Set<DialSlot>();
  const out = new Map<string, DialPlacement>();
  const place = (key: string, tone: Tone | undefined, slot: DialSlot, displaced: boolean) => {
    taken.add(slot);
    out.set(key, { key, slot, glow: tone === 'posh' ? 'gold' : null, dwell_s: tone === 'hard' ? dwell : 0, displaced });
  };
  const later: { key: string; tone?: Tone }[] = [];
  for (const o of options) {
    if (!o.tone) {
      later.push(o);
      continue;
    }
    const want = TONE_SLOT[o.tone];
    if (!taken.has(want)) place(o.key, o.tone, want, false);
    else if (!taken.has('centre')) place(o.key, o.tone, 'centre', false);
    else later.push(o);
  }
  for (const o of later) {
    const free = FALLBACK_ORDER.find((s) => !taken.has(s));
    if (free) place(o.key, o.tone, free, !!o.tone);
  }
  return options.map((o) => out.get(o.key)!).filter(Boolean);
}
