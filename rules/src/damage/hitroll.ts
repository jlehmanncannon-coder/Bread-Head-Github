/**
 * K.3 hit-intent roll for NPC shots at the player, and the difficulty lookups gunplay owns. Preset ids and values come
 * from data (`data/ai/difficulty.json` presets: `systems_preset_id`, `gunplay_mirror`, `min_gap_between_player_hits_s`);
 * nothing here hard-codes a preset name. The AI multiplies in its own extra terms (`data/ai/accuracy.json`
 * `ai_multipliers`) through `extraMults` (DECISIONS D42).
 */
import type { Rng } from '../core';

/** The shape of a difficulty preset as data carries it (extra fields are ignored). */
export interface DifficultyPresetData {
  systems_preset_id: string;
  gunplay_mirror?: { npc_damage_mult?: number; m_diff?: number };
  min_gap_between_player_hits_s?: number;
}

function preset(presets: readonly DifficultyPresetData[], id: string): DifficultyPresetData | undefined {
  return presets.find((p) => p.systems_preset_id === id);
}

/** NPC damage to the player x this (K.3). 1 if the preset is unknown. */
export function npcDamageScale(presets: readonly DifficultyPresetData[], presetId: string): number {
  return preset(presets, presetId)?.gunplay_mirror?.npc_damage_mult ?? 1;
}

/** m_diff of the K.3 roll. 1 if unknown. */
export function hitRollDifficultyMult(presets: readonly DifficultyPresetData[], presetId: string): number {
  return preset(presets, presetId)?.gunplay_mirror?.m_diff ?? 1;
}

/** Minimum spacing between hits on the player, s. 0 if unknown. */
export function minGapBetweenPlayerHitsS(presets: readonly DifficultyPresetData[], presetId: string): number {
  return preset(presets, presetId)?.min_gap_between_player_hits_s ?? 0;
}

export const HIT_P_BASE = 0.55;
export const HIT_R0_PER_EFFECTIVE_M = 40 / 45;

export interface HitChanceInput {
  distanceM: number;
  /** Shooter weapon `effective_range_m`. */
  effectiveRangeM: number;
  /** K.3 terms (1 when not applicable). */
  mMove?: number;
  mCover?: number;
  mVisibility?: number;
  mFlinch?: number;
  mDiff?: number;
  /** The AI's extra terms (m_track, m_first, m_occlusion, ...), multiplied in. */
  extraMults?: readonly number[];
  /** Override P_base amplitude (accuracy.json p_base.amplitude). */
  pBase?: number;
}

/** P_hit = P_base(d) x m_move x m_cover x m_visibility x m_flinch x m_diff x (AI terms), clamped to [0, 1]. */
export function npcHitChance(i: HitChanceInput): number {
  // R0 = 40 m x effective_range_m / 45.
  const r0 = HIT_R0_PER_EFFECTIVE_M * Math.max(1e-6, i.effectiveRangeM);
  let p = (i.pBase ?? HIT_P_BASE) * Math.exp(-Math.max(0, i.distanceM) / r0);
  p *= (i.mMove ?? 1) * (i.mCover ?? 1) * (i.mVisibility ?? 1) * (i.mFlinch ?? 1) * (i.mDiff ?? 1);
  for (const m of i.extraMults ?? []) p *= m;
  return Math.max(0, Math.min(1, p));
}

export type HitRollReason = 'hit' | 'roll_miss' | 'unseen_first_shot' | 'hit_spacing';

export interface HitRollInput {
  pHit: number;
  rng: Rng;
  /** World time now, s. */
  nowS: number;
  /** World time of the last hit on the player, s (-Infinity if none). */
  lastPlayerHitS: number;
  /** Minimum spacing (data, per preset). */
  minGapS: number;
  /** First shot from an enemy the player has not seen: always a visible miss. */
  unseenFirstShot?: boolean;
}

/**
 * Roll a hit-intent shot. The roll is always drawn (so rng streams do not depend on the gap), then the gap rule turns
 * an early hit into a visible miss at roll time. The projectile is real either way: aim at the exposed volume on a
 * hit, at a visible near-miss point otherwise.
 */
export function rollNpcHit(i: HitRollInput): { hit: boolean; reason: HitRollReason } {
  const rolled = i.rng.next() < i.pHit;
  if (i.unseenFirstShot) return { hit: false, reason: 'unseen_first_shot' };
  if (!rolled) return { hit: false, reason: 'roll_miss' };
  if (i.nowS - i.lastPlayerHitS < i.minGapS) return { hit: false, reason: 'hit_spacing' };
  return { hit: true, reason: 'hit' };
}
