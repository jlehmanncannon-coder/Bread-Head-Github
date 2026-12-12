/**
 * Pure hoofbeat rhythm (no Web Audio): footfall phases from design/horses.md section c.3,
 * stride frequency from the same section, and a phase tracker that turns the animation's
 * stride phase into footfall events, so hooves lock to the legs.
 */
export type Gait = 'walk' | 'trot' | 'amble' | 'canter' | 'gallop';
export type Leg = 'LH' | 'LF' | 'RH' | 'RF';
export const GAITS: readonly Gait[] = ['walk', 'trot', 'amble', 'canter', 'gallop'];

/** Footfall phase (0..1) of each leg within one stride, right lead (horses.md c.3). */
export const FOOTFALL_PHASES: Record<Gait, Record<Leg, number>> = {
  walk: { LH: 0.0, LF: 0.25, RH: 0.5, RF: 0.75 },
  trot: { LH: 0.0, LF: 0.5, RH: 0.5, RF: 0.0 },
  amble: { LH: 0.0, LF: 0.25, RH: 0.5, RF: 0.75 },
  canter: { LH: 0.0, LF: 0.3, RH: 0.3, RF: 0.55 },
  gallop: { LH: 0.0, LF: 0.42, RH: 0.12, RF: 0.54 },
};

/** Reference stride frequency (Hz) and speed (m/s) for the s = 50 reference horse. */
export const F_REF: Record<Gait, number> = { walk: 0.95, trot: 1.4, amble: 1.55, canter: 1.7, gallop: 2.2 };
export const V_REF: Record<Gait, number> = { walk: 1.8, trot: 3.8, amble: 4.6, canter: 6.8, gallop: 14.25 };

/** f = f_ref(gait) * sqrt(1.6 / H) * (v / v_ref(gait))^0.35 (horses.md c.3). */
export function strideFrequency(gait: Gait, speedMps = V_REF[gait], heightM = 1.6): number {
  return F_REF[gait] * Math.sqrt(1.6 / heightM) * Math.pow(Math.max(0.1, speedMps) / V_REF[gait], 0.35);
}

export interface Footfall {
  leg: Leg;
  phase: number;
  fore: boolean;
}

/** Footfalls of one stride, sorted by phase. Left lead mirrors left and right. */
export function footfallPattern(gait: Gait, lead: 'right' | 'left' = 'right'): Footfall[] {
  const p = FOOTFALL_PHASES[gait];
  const mirror: Record<Leg, Leg> = { LH: 'RH', RH: 'LH', LF: 'RF', RF: 'LF' };
  return (Object.keys(p) as Leg[])
    .map((leg) => ({ leg: lead === 'left' ? mirror[leg] : leg, phase: p[leg], fore: leg.endsWith('F') }))
    .sort((a, b) => a.phase - b.phase || a.leg.localeCompare(b.leg));
}

/** Audible beats per stride: footfalls closer than 0.03 of a stride merge into one beat. */
export function beatPhases(gait: Gait): number[] {
  const beats: number[] = [];
  for (const f of footfallPattern(gait)) if (!beats.length || f.phase - beats[beats.length - 1] > 0.03) beats.push(f.phase);
  return beats;
}

export interface TimedFootfall extends Footfall {
  t: number;
  stride: number;
}

/** All footfalls in [0, duration) seconds for a constant stride frequency, starting at phase0. */
export function footfallTimes(gait: Gait, strideHz: number, durationS: number, phase0 = 0, lead: 'right' | 'left' = 'right'): TimedFootfall[] {
  const pat = footfallPattern(gait, lead);
  const out: TimedFootfall[] = [];
  const T = 1 / strideHz;
  for (let k = 0; ; k++) {
    let any = false;
    for (const f of pat) {
      const t = (k + f.phase - phase0) * T;
      if (t < 0) continue;
      if (t >= durationS) continue;
      any = true;
      out.push({ ...f, t, stride: k });
    }
    if (!any && (k - phase0) * T >= durationS) break;
    if (k > 100000) break;
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * Locks hoof sounds to the animation. Each frame, pass the stride phase the animation is
 * using (0..1, wrapping). Returns the footfalls whose phase was crossed since the last call,
 * with the fraction of the frame at which each happened (for sub-frame scheduling).
 */
export class HoofTracker {
  gait: Gait;
  lead: 'right' | 'left';
  private last: number | null = null;
  constructor(gait: Gait, lead: 'right' | 'left' = 'right') {
    this.gait = gait;
    this.lead = lead;
  }
  setGait(g: Gait): void {
    this.gait = g;
  }
  update(phase: number): Array<Footfall & { frameFrac: number }> {
    const p = ((phase % 1) + 1) % 1;
    const prev = this.last;
    this.last = p;
    if (prev === null) return [];
    // Forward distance travelled this frame, assuming less than one stride per frame.
    const span = (p - prev + 1) % 1;
    if (span === 0) return [];
    const out: Array<Footfall & { frameFrac: number }> = [];
    for (const f of footfallPattern(this.gait, this.lead)) {
      const d = (f.phase - prev + 1) % 1; // distance from prev to this footfall
      if (d > 0 && d <= span) out.push({ ...f, frameFrac: d / span });
      else if (d === 0 && span > 0 && prev === f.phase) continue;
    }
    return out.sort((a, b) => a.frameFrac - b.frameFrac);
  }
}
