/**
 * The shared vocabulary for "something changed the player's standing".
 * Dialogue choices, missions, deeds, shops and encounters all emit these; the owning rule module applies them.
 * Money is in cents. Meter deltas are in points on that meter's own 0..100 scale unless stated.
 *
 * Naming (see docs/BRIEF.md section 10):
 *   cover    the secret-identity meter (0..100, higher is safer). Per-member suspicion is called Hunch.
 *   decency  the honour axis (kind versus cruel).
 *   nerve    the resource pool the slow-motion ability (The Gilded Hour) spends.
 */
export type Effect =
  | { kind: 'cover'; delta: number; reason?: string }
  | { kind: 'hunch'; member: string; delta: number; reason?: string }
  | { kind: 'decency'; delta: number; reason?: string }
  | { kind: 'money'; cents: number; reason?: string }
  | { kind: 'nerve'; delta: number }
  | { kind: 'health'; delta: number }
  | { kind: 'loyalty'; member: string; delta: number }
  | { kind: 'trust'; delta: number }
  | { kind: 'trail'; region: string; delta: number }
  | { kind: 'dossier'; delta: number }
  | { kind: 'snare'; delta: number }
  | { kind: 'bounty'; region: string; cents: number }
  | { kind: 'item'; id: string; count: number }
  | { kind: 'flag'; key: string; value: boolean | number | string }
  | { kind: 'custom'; type: string; data?: Record<string, unknown> };

export type EffectKind = Effect['kind'];

/** Anything that can receive effects. Each rule module handles the kinds it owns and ignores the rest. */
export interface EffectSink {
  apply(effect: Effect): void;
}

/** Fan effects out to several sinks. */
export function combineSinks(...sinks: EffectSink[]): EffectSink {
  return {
    apply(effect) {
      for (const s of sinks) s.apply(effect);
    },
  };
}
