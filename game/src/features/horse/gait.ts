/**
 * Footfall timing for the procedural gait (design/horses.md §c.3). Pure: no three, no DOM.
 *
 * A stride is one full cycle 0..1. Each leg has a phase offset within it; a leg's local phase
 * `frac(phase - offset)` is in stance while below the gait's duty factor and swings for the rest.
 * Legs are indexed LH, LF, RH, RF (left/right, hind/fore). Offsets are for the RIGHT lead and are
 * mirrored (left and right swapped) for the left lead.
 *
 * `GaitClock` advances the stride and swaps gaits at the next plant of the leading fore hoof, blending
 * the phase offsets over 0.25 s so legs never scissor. It reports each hoof plant as a contact event.
 * The rules' stepHorse will own the authoritative stride phase; the clock then just follows it
 * (see `follow`), keeping the same contact detection and offset blending.
 */

export type AnimGait = 'halt' | 'reverse' | 'walk' | 'trot' | 'amble' | 'canter' | 'gallop' | 'push' | 'swim';
export type Lead = 'left' | 'right';
export type LegId = 'LH' | 'LF' | 'RH' | 'RF';
export const LEGS: readonly LegId[] = ['LH', 'LF', 'RH', 'RF'];
export const isFore = (i: number): boolean => i === 1 || i === 3;
export const isLeft = (i: number): boolean => i === 0 || i === 1;

export interface GaitDef {
  /** Phase offsets LH, LF, RH, RF (right lead). */
  offsets: readonly [number, number, number, number];
  /** Stance fraction of the cycle. */
  duty: number;
  /** Reference stride frequency (Hz) at the reference speed for a 1.6 m horse. */
  fRef: number;
  /** Reference speed (m/s) for the stride frequency formula. */
  vRef: number;
  /** Hoof swing apex (m) for a 1.6 m horse. */
  apex: number;
  /** Body bob amplitude (m) and bobs per stride. */
  bob: number;
  bobsPerStride: number;
  /** Body pitch amplitude (deg) of the gait's rocking. */
  pitchDeg: number;
  /** Head nod (deg) and nods per stride. */
  nodDeg: number;
  nodsPerStride: number;
  /** Neck stretched forward (deg). */
  neckStretchDeg: number;
  /** Suspension window (cycle phase) or null. */
  suspension: readonly [number, number] | null;
  /** Rider torso pitch (deg), §c.5. */
  riderPitchDeg: number;
  /** Mount sway emitted for gunplay, §b.9. */
  sway: number;
}

const D = (d: GaitDef): GaitDef => d;

/** §c.3 footfall table plus §c.1, §c.5 and §b.9 presentation values. */
export const GAITS: Record<AnimGait, GaitDef> = {
  halt: D({ offsets: [0, 0.25, 0.5, 0.75], duty: 1, fRef: 0.95, vRef: 1.8, apex: 0.12, bob: 0, bobsPerStride: 2, pitchDeg: 0, nodDeg: 0, nodsPerStride: 2, neckStretchDeg: 0, suspension: null, riderPitchDeg: 0, sway: 0 }),
  walk: D({ offsets: [0, 0.25, 0.5, 0.75], duty: 0.65, fRef: 0.95, vRef: 1.8, apex: 0.12, bob: 0.02, bobsPerStride: 2, pitchDeg: 1, nodDeg: 6, nodsPerStride: 2, neckStretchDeg: 0, suspension: null, riderPitchDeg: 0, sway: 0.1 }),
  trot: D({ offsets: [0, 0.5, 0.5, 0], duty: 0.45, fRef: 1.4, vRef: 3.8, apex: 0.22, bob: 0.05, bobsPerStride: 2, pitchDeg: 1, nodDeg: 1, nodsPerStride: 2, neckStretchDeg: 2, suspension: [0.45, 0.5], riderPitchDeg: 5, sway: 0.55 }),
  amble: D({ offsets: [0, 0.25, 0.5, 0.75], duty: 0.55, fRef: 1.55, vRef: 4.6, apex: 0.15, bob: 0.008, bobsPerStride: 2, pitchDeg: 0.5, nodDeg: 4, nodsPerStride: 2, neckStretchDeg: 2, suspension: null, riderPitchDeg: 0, sway: 0.12 }),
  canter: D({ offsets: [0, 0.3, 0.3, 0.55], duty: 0.4, fRef: 1.7, vRef: 6.8, apex: 0.3, bob: 0.08, bobsPerStride: 1, pitchDeg: 4, nodDeg: 8, nodsPerStride: 1, neckStretchDeg: 5, suspension: [0.75, 1.0], riderPitchDeg: 10, sway: 0.3 }),
  gallop: D({ offsets: [0, 0.42, 0.12, 0.54], duty: 0.3, fRef: 2.2, vRef: 14.25, apex: 0.35, bob: 0.06, bobsPerStride: 1, pitchDeg: 6, nodDeg: 10, nodsPerStride: 1, neckStretchDeg: 12, suspension: [0.72, 1.0], riderPitchDeg: 25, sway: 0.45 }),
  push: D({ offsets: [0, 0.42, 0.12, 0.54], duty: 0.28, fRef: 2.2, vRef: 14.25, apex: 0.37, bob: 0.06, bobsPerStride: 1, pitchDeg: 6.5, nodDeg: 11, nodsPerStride: 1, neckStretchDeg: 15, suspension: [0.72, 1.0], riderPitchDeg: 35, sway: 0.7 }),
  reverse: D({ offsets: [0, 0.5, 0.5, 0], duty: 0.6, fRef: 0.9, vRef: 1.0, apex: 0.1, bob: 0.01, bobsPerStride: 2, pitchDeg: 0, nodDeg: 2, nodsPerStride: 2, neckStretchDeg: 0, suspension: null, riderPitchDeg: 0, sway: 0.1 }),
  swim: D({ offsets: [0, 0.5, 0.5, 0], duty: 0, fRef: 0.9, vRef: 1.4, apex: 0.25, bob: 0.03, bobsPerStride: 2, pitchDeg: 2, nodDeg: 3, nodsPerStride: 2, neckStretchDeg: -10, suspension: null, riderPitchDeg: 5, sway: 0.6 }),
};

/** Offsets for a gait and lead: the right-lead table, mirrored left/right for the left lead. */
export function legOffsets(gait: AnimGait, lead: Lead): [number, number, number, number] {
  const o = GAITS[gait].offsets;
  return lead === 'right' ? [o[0], o[1], o[2], o[3]] : [o[2], o[3], o[0], o[1]];
}

/** Stride frequency (Hz), §c.3: f = f_ref · sqrt(1.6 / H) · (v / v_ref)^0.35. */
export function strideHz(gait: AnimGait, speed: number, heightM: number): number {
  const g = GAITS[gait];
  const v = Math.max(Math.abs(speed), g.vRef * 0.2);
  return g.fRef * Math.sqrt(1.6 / heightM) * Math.pow(v / g.vRef, 0.35);
}

export const frac = (x: number): number => x - Math.floor(x);

/** Shortest signed difference b - a on the unit circle of phase. */
export function phaseDelta(a: number, b: number): number {
  let d = frac(b - a);
  if (d > 0.5) d -= 1;
  return d;
}

/** Gait shown for a given actual speed (§b.8 bands half-way between gait speeds, ±0.4 m/s hysteresis). */
export function gaitForSpeed(prev: AnimGait, speed: number, refs: { walk: number; trot: number; canter: number; gallop: number } = { walk: 1.8, trot: 3.8, canter: 6.8, gallop: 14.25 }): AnimGait {
  if (speed < -0.05) return 'reverse';
  const v = speed;
  const edges: [AnimGait, number][] = [
    ['halt', 0.25],
    ['walk', (refs.walk + refs.trot) / 2],
    ['trot', (refs.trot + refs.canter) / 2],
    ['canter', (refs.canter + refs.gallop) / 2],
    ['gallop', Infinity],
  ];
  const rank = (g: AnimGait) => edges.findIndex((e) => e[0] === g || (g === 'push' && e[0] === 'gallop') || (g === 'amble' && e[0] === 'trot'));
  let want = edges.length - 1;
  for (let i = 0; i < edges.length; i++) if (v < edges[i][1]) { want = i; break; }
  const cur = rank(prev);
  if (cur < 0 || cur === want) return cur < 0 ? edges[want][0] : prev;
  // hysteresis: only leave the current band once 0.4 m/s past its edge (halt edge uses 0.1)
  const h = cur === 0 || want === 0 ? 0.1 : 0.4;
  if (want > cur && v < edges[cur][1] + h) return prev;
  if (want < cur && v > edges[cur - 1][1] - h) return prev;
  return edges[want][0];
}

export interface Contact {
  leg: number;
  /** Simulation time of the plant (s). */
  t: number;
  gait: AnimGait;
}

/**
 * Stride clock with gait transitions. Deterministic for a given sequence of (gait, speed, dt).
 */
export class GaitClock {
  phase = 0;
  gait: AnimGait = 'halt';
  prevGait: AnimGait = 'halt';
  /** 0..1 blend from prevGait offsets to gait offsets. */
  blend = 1;
  lead: Lead = 'right';
  pending: AnimGait | null = null;
  pendingLead: Lead | null = null;
  hz = 0;
  time = 0;
  /** Blended per-leg offsets and local phases (LH, LF, RH, RF). */
  readonly offsets: [number, number, number, number] = [0, 0.25, 0.5, 0.75];
  readonly local: [number, number, number, number] = [0, 0.75, 0.5, 0.25];
  duty = 1;
  private lastLocal: [number, number, number, number] = [0, 0.75, 0.5, 0.25];
  /** Seconds the halt has lasted (legs settle square). */
  stillT = 0;

  constructor(readonly blendTime = 0.25) {}

  /** Leading fore leg index: RF for the right lead, LF for the left. */
  get leadFore(): number { return this.lead === 'right' ? 3 : 1; }

  /**
   * Advance by dt with the wanted gait and speed. Returns the hoof plants that happened in this step.
   * `lead` requests a lead (changes at the next suspension, i.e. a flying change).
   */
  step(dt: number, want: AnimGait, speed: number, heightM: number, lead: Lead = this.lead, out: Contact[] = []): Contact[] {
    this.time += dt;
    if (want !== this.gait && want !== this.pending) this.pending = want;
    if (want === this.gait) this.pending = null;
    if (lead !== this.lead) this.pendingLead = lead;

    const moving = this.gait !== 'halt';
    if (this.pending !== null && (!moving || this.pending === 'halt' && Math.abs(speed) < 0.05)) this.swap(this.pending);

    const g = this.gait === 'halt' ? GAITS.walk : GAITS[this.gait];
    this.hz = this.gait === 'halt' ? 0 : strideHz(this.gait, speed, heightM);
    if (this.gait === 'halt') this.stillT += dt; else this.stillT = 0;
    const before = this.phase;
    this.phase = frac(this.phase + this.hz * dt * (this.gait === 'reverse' ? 1 : 1));
    if (this.blend < 1) this.blend = Math.min(1, this.blend + dt / this.blendTime);

    // flying lead change in the suspension phase
    if (this.pendingLead && g.suspension && this.phase >= g.suspension[0]) {
      this.prevOffsetsSnapshot();
      this.lead = this.pendingLead;
      this.pendingLead = null;
      this.blend = 0;
    } else if (this.pendingLead && !g.suspension) {
      this.lead = this.pendingLead;
      this.pendingLead = null;
    }

    this.updateOffsets();
    const duty = this.dutyNow();
    this.duty = duty;
    for (let i = 0; i < 4; i++) {
      const l = frac(this.phase - this.offsets[i]);
      this.local[i] = l;
      // a plant is the local phase wrapping past 0 (end of swing)
      if (moving && duty > 0 && this.hz > 0 && phaseDelta(this.lastLocal[i], l) > 0 && l < this.lastLocal[i]) {
        out.push({ leg: i, t: this.time, gait: this.gait });
        // gait swap waits for the leading fore hoof to plant
        if (this.pending !== null && i === this.leadForeFor(this.gait)) { this.swap(this.pending); }
      }
      this.lastLocal[i] = l;
    }
    void before;
    return out;
  }

  /**
   * Follow an externally owned stride phase (the rules' stridePhase) instead of integrating our own.
   * Contact detection and offset blending work the same way.
   */
  follow(dt: number, gait: AnimGait, phase: number, hz: number, lead: Lead, out: Contact[] = []): Contact[] {
    this.time += dt;
    if (gait !== this.gait) { this.swap(gait); }
    if (lead !== this.lead) { this.prevOffsetsSnapshot(); this.lead = lead; this.blend = 0; }
    this.phase = frac(phase);
    this.hz = hz;
    if (this.blend < 1) this.blend = Math.min(1, this.blend + dt / this.blendTime);
    if (this.gait === 'halt') this.stillT += dt; else this.stillT = 0;
    this.updateOffsets();
    this.duty = this.dutyNow();
    const moving = this.gait !== 'halt';
    for (let i = 0; i < 4; i++) {
      const l = frac(this.phase - this.offsets[i]);
      this.local[i] = l;
      if (moving && this.duty > 0 && l < this.lastLocal[i] && this.lastLocal[i] - l > 0.5) out.push({ leg: i, t: this.time, gait: this.gait });
      this.lastLocal[i] = l;
    }
    return out;
  }

  /** In stance (hoof on the ground)? */
  stance(i: number): boolean { return this.gait === 'halt' || this.local[i] < this.duty; }

  /** True during the gait's suspension window (all hooves in the air). */
  get suspended(): boolean {
    const s = GAITS[this.gait].suspension;
    if (!s || this.blend < 1) return false;
    for (let i = 0; i < 4; i++) if (this.local[i] < this.duty) return false;
    return true;
  }

  private leadForeFor(gait: AnimGait): number {
    return gait === 'canter' || gait === 'gallop' || gait === 'push' ? this.leadFore : 1;
  }

  private prevOff: [number, number, number, number] = [0, 0.25, 0.5, 0.75];
  private prevDuty = 1;

  private prevOffsetsSnapshot(): void {
    for (let i = 0; i < 4; i++) this.prevOff[i] = this.offsets[i];
    this.prevDuty = this.duty;
  }

  private swap(to: AnimGait): void {
    this.prevOffsetsSnapshot();
    this.prevGait = this.gait;
    // starting from halt: begin the stride so the first plant comes quickly from a square stance
    if (this.gait === 'halt' && to !== 'halt') this.phase = 0.9;
    this.gait = to;
    this.pending = null;
    this.blend = 0;
  }

  private dutyNow(): number {
    const d = GAITS[this.gait].duty;
    const k = smooth(this.blend);
    return this.prevDuty + (d - this.prevDuty) * k;
  }

  private updateOffsets(): void {
    const target = legOffsets(this.gait === 'halt' ? 'walk' : this.gait, this.lead);
    const k = smooth(this.blend);
    for (let i = 0; i < 4; i++) {
      this.offsets[i] = frac(this.prevOff[i] + phaseDelta(this.prevOff[i], target[i]) * k);
    }
  }
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/**
 * Groups contacts into beats: plants within `window` seconds of each other count as one beat.
 * Used by the footfall checks (walk 4 beats, trot 2, canter 3, gallop 4 per stride).
 */
export function beats(contacts: readonly Contact[], window = 0.03): { t: number; legs: number[] }[] {
  const out: { t: number; legs: number[] }[] = [];
  for (const c of contacts) {
    const last = out[out.length - 1];
    if (last && c.t - last.t <= window) last.legs.push(c.leg);
    else out.push({ t: c.t, legs: [c.leg] });
  }
  return out;
}
