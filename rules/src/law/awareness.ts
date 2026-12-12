/**
 * The awareness meter (design 1.5): one meter per NPC per stimulus source, 0..100.
 * Fill 60/s at 5 m falling linearly to 10/s at the edge of range; drain 15/s without stimulus.
 * Visual awareness stops at 99; 100 (Recognised) also needs the face seen inside the recognition range
 * for the face time multiplied by face cover and crowd.
 *
 * The client samples the senses (cones, LOS, walls) and passes plain facts; this module does the arithmetic.
 */
import { clamp } from '../core';
import type { PerceptionData, RegionQuirks } from './data';
import type { FaceCover, Witness, WitnessChannel } from './ports';

export type AwarenessState = 'unaware' | 'suspicious' | 'witness' | 'recognised';

export interface AwarenessMeter {
  value: number;
  /** Seconds of qualifying face exposure accumulated. */
  face_s: number;
  /** Strongest channel that has fed this meter. */
  channel: WitnessChannel | null;
}

export interface AwarenessSample {
  distance_m: number;
  /** Player inside the 110 degree sight cone with clear LOS to head or torso. */
  in_sight_cone: boolean;
  /** Player inside the 220 degree peripheral cone with LOS. */
  in_peripheral: boolean;
  night: boolean;
  /** Player carries a lit lantern or stands in a lit area. */
  player_lit: boolean;
  /** A gunshot was heard this step; `through_walls` uses the shorter range. */
  gunshot?: { distance_m: number; through_walls: boolean; masked_by_noise?: boolean };
  /** Fist fight, scream or breaking glass this step. */
  commotion_distance_m?: number;
  /** Face visible (not turned away). */
  face_visible: boolean;
  face_cover: FaceCover;
  /** NPCs around the observer. 6+ doubles recognition time. */
  crowd_size: number;
  /** NPC perceptiveness 0.5..1.5 (3.2); multiplies the fill rate. Default 1. */
  perceptiveness?: number;
  /** Region quirk (Whisperpines 0.7 sight, 150 m gunshots, Delta crowd x2) */
  quirks?: Partial<RegionQuirks>;
  /** Fraction cut from recognition range by torn posters, 0..0.5 (8.4). */
  recognition_range_cut?: number;
}

export const newMeter = (): AwarenessMeter => ({ value: 0, face_s: 0, channel: null });

export function sightRange(p: PerceptionData, night: boolean, lit: boolean, sightMult = 1): number {
  return (night ? (lit ? p.sight_night_lit_m : p.sight_night_m) : p.sight_day_m) * sightMult;
}

/** Fill rate at a distance inside a sense of range `range`: 60/s at <= 5 m to 10/s at the edge. */
export function fillRate(p: PerceptionData, distance: number, range: number): number {
  if (distance > range) return 0;
  const near = 5;
  if (distance <= near || range <= near) return p.awareness_fill_at_5m_per_s;
  const t = (distance - near) / (range - near);
  return p.awareness_fill_at_5m_per_s + (p.awareness_fill_at_edge_per_s - p.awareness_fill_at_5m_per_s) * t;
}

/** Seconds of face exposure needed for recognition: 1.0 s x face cover x crowd. */
export function recognitionTime(p: PerceptionData, cover: FaceCover, crowdSize: number, crowdQuirkMult = 1): number {
  const coverMult = p.recognition.cover_mult[cover] ?? 1;
  const crowd = crowdSize >= p.recognition.crowd_size ? p.recognition.crowd_mult : 1;
  // The Delta quirk ("crowds of 6+ double recognition time") restates the general crowd rule; never stack it twice.
  const crowdMult = crowdSize >= p.recognition.crowd_size ? Math.max(crowd, crowdQuirkMult) : 1;
  return p.recognition.face_time_s * coverMult * crowdMult;
}

export function recognitionRange(p: PerceptionData, night: boolean, cut = 0): number {
  return (night ? p.recognition.night_m : p.recognition.day_m) * (1 - clamp(cut, 0, 0.5));
}

export function awarenessState(p: PerceptionData, value: number): AwarenessState {
  let s: AwarenessState = 'unaware';
  for (const st of p.states) if (value >= st.min) s = st.id as AwarenessState;
  return s;
}

/** Advance one meter by dt seconds. Pure: returns a new meter. */
export function stepAwareness(p: PerceptionData, m: AwarenessMeter, s: AwarenessSample, dt: number): AwarenessMeter {
  const q = s.quirks ?? {};
  const percept = s.perceptiveness ?? 1;
  const sight = sightRange(p, s.night, s.player_lit, q.sight_mult ?? 1);
  const periph = (s.night ? p.peripheral_night_m : p.peripheral_day_m) * (q.sight_mult ?? 1);
  let value = m.value;
  let channel = m.channel;
  let face = m.face_s;
  let stimulated = false;

  let rate = 0;
  if (s.in_sight_cone && s.distance_m <= sight) rate = fillRate(p, s.distance_m, sight);
  else if (s.in_peripheral && s.distance_m <= periph) rate = fillRate(p, s.distance_m, periph) * p.peripheral_fill_mult;
  if (rate > 0) {
    stimulated = true;
    value = Math.min(99, value + rate * percept * dt);
    channel = 'sight';
  }

  // Sound draws attention only: lifts to Suspicious, never past it.
  const gunRange = s.gunshot ? (s.gunshot.through_walls ? p.gunshot_through_walls_m : q.gunshot_m ?? p.gunshot_m) : 0;
  const heard = (s.gunshot && !s.gunshot.masked_by_noise && s.gunshot.distance_m <= gunRange) ||
    (s.commotion_distance_m !== undefined && s.commotion_distance_m <= p.commotion_m);
  if (heard) {
    stimulated = true;
    const suspicious = p.states.find((x) => x.id === 'suspicious')?.min ?? 30;
    const witnessMin = p.states.find((x) => x.id === 'witness')?.min ?? 70;
    if (value < suspicious) value = suspicious;
    if (channel !== 'sight') {
      channel = 'sound';
      value = Math.min(value, witnessMin - 1);
    }
  }

  // Recognition: face inside range, in the sight cone.
  const recRange = recognitionRange(p, s.night, s.recognition_range_cut ?? 0);
  if (s.in_sight_cone && s.face_visible && s.distance_m <= recRange) {
    face += dt * percept;
  } else {
    face = Math.max(0, face - dt);
  }

  if (!stimulated) value = Math.max(0, value - p.awareness_drain_per_s * dt);

  const need = recognitionTime(p, s.face_cover, s.crowd_size, q.crowd_recognition_mult ?? 1);
  const witnessMin = p.states.find((x) => x.id === 'witness')?.min ?? 70;
  if (channel === 'sight' && value >= witnessMin && face >= need) value = 100;
  return { value, face_s: face, channel };
}

/** The Witness record a meter yields for the deed pipeline. */
export function witnessFromMeter(p: PerceptionData, npcId: string, m: AwarenessMeter): Witness | null {
  const st = awarenessState(p, m.value);
  if (st === 'unaware' || !m.channel) return null;
  return { npc_id: npcId, channel: m.channel, clarity: clamp(m.value / 100, 0, 1), identified: st === 'recognised' };
}

/** Awareness state implied by a Witness record. */
export function stateOfWitness(p: PerceptionData, w: Witness): AwarenessState {
  if (w.identified) return 'recognised';
  if (w.channel === 'sight') return awarenessState(p, Math.min(99, w.clarity * 100));
  return w.clarity * 100 >= (p.states.find((x) => x.id === 'suspicious')?.min ?? 30) ? 'suspicious' : 'unaware';
}

/** Witness weight (1.5): 1.0 recognised, 0.7 witness, 0.3 sound-only suspicious, 0.5 x source for told. */
export function witnessWeight(p: PerceptionData, w: Witness, toldSourceWeight = 0.7): number {
  if (w.channel === 'told') return p.witness_weight.told_mult * toldSourceWeight;
  const st = stateOfWitness(p, w);
  if (st === 'recognised') return p.witness_weight.recognised;
  if (st === 'witness') return p.witness_weight.witness;
  if (st === 'suspicious' && w.channel === 'sound') return p.witness_weight.sound_only;
  return 0;
}

/** Can this witness start a report? Witness (70) or Recognised (100), seen not heard or told. */
export function canReport(p: PerceptionData, w: Witness): boolean {
  if (w.channel !== 'sight') return false;
  const st = stateOfWitness(p, w);
  return st === 'witness' || st === 'recognised';
}

/** 8.4 masks: pulling a bandana up in view makes the viewer Suspicious; a full mask in town at Tier 0 makes lawmen Suspicious. */
export function maskSuspicion(args: { cover: FaceCover; pulled_up_in_view: boolean; in_town: boolean; tier: number; viewer_is_lawman: boolean }): boolean {
  if (args.pulled_up_in_view && (args.cover === 'bandana' || args.cover === 'full_mask')) return true;
  return args.cover === 'full_mask' && args.in_town && args.tier === 0 && args.viewer_is_lawman;
}
