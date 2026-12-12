/**
 * Pure helpers for the shared awareness model (doc 1.5). The live awareness meters run in the NPC / law sim;
 * these functions let every consumer agree on states, fill rates and witness weights. Data: law.json `perception`.
 */
import { clamp } from '../core';
import type { AwarenessState, Witness, WitnessChannel } from './types';

/** The subset of law.json `perception` these helpers read. */
export interface PerceptionData {
  sight_day_m: number;
  sight_night_m: number;
  sight_night_lit_m: number;
  peripheral_day_m: number;
  peripheral_night_m: number;
  peripheral_fill_mult: number;
  awareness_fill_at_5m_per_s: number;
  awareness_fill_at_edge_per_s: number;
  awareness_drain_per_s: number;
  states: { id: string; min: number }[];
  witness_weight: { recognised: number; witness: number; sound_only: number; told_mult: number };
}

/** Awareness 0..100 to state (doc 1.5 table). */
export function awarenessState(awareness: number, p: PerceptionData): AwarenessState {
  let best: AwarenessState = 'unaware';
  let bestMin = -Infinity;
  for (const s of p.states) if (awareness >= s.min && s.min >= bestMin) { best = s.id as AwarenessState; bestMin = s.min; }
  return best;
}

/** Sight range in metres for the time of day (doc 1.5). */
export function sightRangeM(p: PerceptionData, night: boolean, lit: boolean): number {
  return !night ? p.sight_day_m : lit ? p.sight_night_lit_m : p.sight_night_m;
}

/**
 * Awareness fill rate (points per second): 60/s at 5 m falling linearly to 10/s at the edge of range; 0 beyond.
 * Peripheral vision fills at `peripheral_fill_mult` (half speed).
 */
export function awarenessFillPerS(distanceM: number, rangeM: number, p: PerceptionData, peripheral = false): number {
  if (distanceM > rangeM) return 0;
  const near = 5;
  const t = rangeM <= near ? 0 : clamp((distanceM - near) / (rangeM - near), 0, 1);
  const rate = p.awareness_fill_at_5m_per_s + (p.awareness_fill_at_edge_per_s - p.awareness_fill_at_5m_per_s) * t;
  return peripheral ? rate * p.peripheral_fill_mult : rate;
}

/** Step one awareness meter (fill if stimulated, else drain at 15/s). Returns the new value 0..100. */
export function stepAwareness(current: number, fillPerS: number, dt: number, p: PerceptionData): number {
  return clamp(fillPerS > 0 ? current + fillPerS * dt : current - p.awareness_drain_per_s * dt, 0, 100);
}

/**
 * Consumer weight w (doc 1.5): 1.0 recognised, 0.7 witness, 0.3 sound-only suspicious, 0 otherwise.
 * A `told` witness gets 0.5 x the source's weight (pass `toldFromWeight`).
 */
export function witnessWeight(state: AwarenessState, channel: WitnessChannel, p: PerceptionData, toldFromWeight?: number): number {
  const ww = p.witness_weight;
  if (channel === 'told') return ww.told_mult * (toldFromWeight ?? 0);
  if (state === 'recognised') return ww.recognised;
  if (state === 'witness') return ww.witness;
  if (state === 'suspicious' && channel === 'sound') return ww.sound_only;
  return 0;
}

/** Build a witness record from an awareness value. */
export function makeWitness(
  id: string,
  awareness: number,
  channel: WitnessChannel,
  p: PerceptionData,
  extra: { gang?: boolean; npcClass?: Witness['npcClass'] } = {},
): Witness {
  let state = awarenessState(awareness, p);
  if (channel === 'sound' && state === 'recognised') state = 'witness'; // hearing alone never identifies
  const w: Witness = { id, channel, state, clarity: clamp(awareness / 100, 0, 1), identified: state === 'recognised', weight: witnessWeight(state, channel, p) };
  if (extra.gang) w.gang = true;
  if (extra.npcClass) w.npcClass = extra.npcClass;
  return w;
}

const LOWER: Record<AwarenessState, AwarenessState> = { recognised: 'witness', witness: 'suspicious', suspicious: 'unaware', unaware: 'unaware' };

/** Gossip: the receiver gets the same state one step lower and 0.5 x the weight (doc 1.5 "Told"). */
export function toldWitness(source: Witness, receiverId: string, p: PerceptionData, gang = false): Witness {
  const state = LOWER[source.state];
  const w: Witness = { id: receiverId, channel: 'told', state, clarity: source.clarity * 0.5, identified: state === 'recognised', weight: witnessWeight(state, 'told', p, source.weight) };
  if (gang) w.gang = true;
  return w;
}

/** A gang member's view of a Cover moment: clear sight (filled witness dot) or peripheral (half dot). */
export function gangWitness(id: string, view: 'clear' | 'peripheral'): Witness {
  return view === 'clear'
    ? { id, channel: 'sight', state: 'recognised', clarity: 1, identified: true, weight: 1, gang: true }
    : { id, channel: 'peripheral', state: 'witness', clarity: 0.7, identified: false, weight: 0.7, gang: true };
}
