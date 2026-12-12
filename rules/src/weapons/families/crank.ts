/**
 * Crank gun (D.15, Crankworth Battery Gun, emplaced). Mount (draw) 0.8 s, dismount (holster) 0.3 s.
 * Hold fire: the rate ramps 0 → 7 rounds/s over spinup_s. Tapping fire at ≥ 4 Hz (counted over a 0.6 s window)
 * drums it to 10 rounds/s. Release: the rate decays to 0 over 0.5 s and shots continue. Heat +1.6 per shot,
 * −8/s; at 100 it jams for 3 s. The 40-round hopper reloads in 3.5 s (a fresh strip).
 */
import type { Family, K } from '../kit';
import { consumeReload, cue, discharge, event, finishReload, isIdle, newSpec, progress, rest, startAct, wantReload } from '../kit';
import type { WeaponState } from '../state';
import { capacityOf } from '../state';
import { clamp } from '../../core';
import * as T from '../tuning';
import { reserve } from './common';

function cd(k: K) {
  return k.def.crank!;
}

function startHopper(w: WeaponState, k: K, auto: boolean): void {
  consumeReload(w);
  w.fireBufUntil = -1;
  w.reloading = true;
  w.rl = { stage: 'item', kind: 'hopper', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
  event(k, { type: 'reload_started', kind: 'hopper' });
  startAct(w, 'hopper', k.def.reload.full_s ?? T.CRANK_HOPPER_RELOAD_S);
  w.crank!.rate = 0;
  w.crank!.spinning = false;
}

/** Drumming threshold: at least floor(hz × window) + 1 presses inside the window (3 presses in 0.6 s at 4 Hz). */
export function drumThreshold(hz: number, window: number): number {
  return Math.floor(hz * window + 1e-9) + 1;
}

export const crank: Family = {
  react(w, k) {
    if (!isIdle(w)) return false;
    if (wantReload(w) && this.canReload(w, k)) {
      startHopper(w, k, false);
      return true;
    }
    return false;
  },

  complete(w, k) {
    switch (w.act) {
      case 'overheat':
        w.jammed = false;
        cue(w, k, 'jam_clear');
        rest(w);
        return;
      case 'hopper': {
        const a = w.ammoId;
        const cap = capacityOf(k.def, k.mods);
        const got = a ? k.supply.take(a, cap - w.tube.length) : 0;
        for (let i = 0; i < got; i++) w.tube.push(a!);
        event(k, { type: 'round_loaded', count: got, ammoId: a ?? '' });
        cue(w, k, 'mag_in');
        rest(w);
        finishReload(w, k, false);
        return;
      }
      default:
        rest(w);
    }
  },

  afterShot() {},

  canReload(w, k) {
    return w.tube.length < capacityOf(k.def, k.mods) && reserve(w, k) > 0;
  },
  startReload(w, k, auto) {
    startHopper(w, k, auto);
  },

  interrupt(w, k, reason) {
    if (w.act === 'hopper') {
      rest(w);
      finishReload(w, k, true, reason);
    }
    w.crank!.rate = 0;
    w.crank!.spinning = false;
  },

  tick(w, k, dt) {
    const c = w.crank!;
    const d = cd(k);
    c.heat = Math.max(0, c.heat - d.heat_cool_per_s * dt);
    if (k.firePressed) c.taps.push(w.clock);
    c.taps = c.taps.filter((t) => w.clock - t <= d.rhythm_window_s + 1e-9);
    c.drumming = c.taps.length >= drumThreshold(d.rhythm_tap_hz_min, d.rhythm_window_s);
    const busy = !isIdle(w) || w.carry !== 'ready';
    const active = !busy && (k.fireHeld || c.taps.length > 0) && !k.ctx.sprinting;
    const accel = d.base_rate_rps / d.spinup_s;
    const decel = d.base_rate_rps / d.spindown_s;
    const target = active ? (c.drumming ? d.rhythm_rate_rps : d.base_rate_rps) : 0;
    const r0 = c.rate;
    const r1 = busy ? 0 : target > r0 ? Math.min(target, r0 + accel * dt) : Math.max(target, r0 - decel * dt);
    c.rate = r1;
    c.spinning = r1 > 0;
    if (busy) return;
    const t0 = w.clock - dt;
    const inc = 0.5 * (r0 + r1) * dt;
    const phase0 = c.phase;
    let phase = phase0 + inc;
    let n = 0;
    while (phase >= 1) {
      phase -= 1;
      if (!w.tube.length) {
        phase = 0;
        if (k.settings.autoReloadOnEmpty && this.canReload(w, k)) startHopper(w, k, true);
        else {
          cue(w, k, 'dry_click');
          event(k, { type: 'dry_fire' });
        }
        break;
      }
      const a = w.tube.shift()!;
      n++;
      const saved = w.clock;
      w.clock = t0 + dt * clamp(inc > 0 ? (n - phase0) / inc : 1, 0, 1);
      discharge(w, k, newSpec(a), { extraEffects: [`smoke_mult:${d.smoke_per_shot_mult}`] });
      w.clock = saved;
      c.heat += d.heat_per_shot;
      if (c.heat >= d.overheat_threshold) {
        w.jammed = true;
        c.rate = 0;
        phase = 0;
        startAct(w, 'overheat', d.overheat_jam_s);
        cue(w, k, 'overheat');
        event(k, { type: 'jam', cause: 'overheat' });
        break;
      }
    }
    c.phase = isIdle(w) ? phase : 0;
    c.turns += 0.5 * (r0 + r1) * dt * 0.25;
    if (c.drumming && active) cue(w, k, 'crank_drum');
  },

  pose(w, k, p) {
    const c = w.crank!;
    p.parts.crank = c.turns;
    p.parts.barrel_group = c.turns * 0.4;
    p.parts.heat = c.heat / cd(k).overheat_threshold;
    p.parts.hopper = w.act === 'hopper' ? progress(w) : 0;
    p.tubeCount = w.tube.length;
  },
};

/** Clamp an emplaced gun's aim: yaw rate ≤ 90°/s, pitch in [−15°, +25°] (degrees). */
export function crankAim(def: { crank?: { yaw_rate_max_dps: number; pitch_limits_deg: [number, number] } }, curYawDeg: number, _curPitchDeg: number, wantYawDeg: number, wantPitchDeg: number, dt: number): { yaw: number; pitch: number } {
  const cdef = def.crank;
  if (!cdef) return { yaw: wantYawDeg, pitch: wantPitchDeg };
  let dy = ((wantYawDeg - curYawDeg + 540) % 360) - 180;
  const max = cdef.yaw_rate_max_dps * dt;
  dy = clamp(dy, -max, max);
  return { yaw: curYawDeg + dy, pitch: clamp(wantPitchDeg, cdef.pitch_limits_deg[0], cdef.pitch_limits_deg[1]) };
}
