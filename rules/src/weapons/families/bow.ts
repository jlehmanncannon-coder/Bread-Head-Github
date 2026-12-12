/**
 * Bows (D.11). Nocked → hold fire → Drawing (f rises over draw_full_s) → Full; held past hold_stable_s the
 * sway shakes ×(1 + 2·ramp) over hold_shake_ramp_s. Release → arrow at v_max × (v_min_frac + (1 − v_min_frac) f)
 * → Nocking (per_round_s). Releasing before quick_release_threshold_s caps f at 0.45. Alt-fire lets down (0.2 s).
 * Longbow club form: release within 0.15 s after reaching full draw: spread ×0.5 and +5 Nerve on a hit.
 */
import type { Family, K } from '../kit';
import { canShoot, consumeFire, cue, discharge, event, isIdle, newSpec, progress, rest, startAct, wantReload, consumeReload } from '../kit';
import type { WeaponState } from '../state';
import { clamp } from '../../core';
import { m1 } from '../types';
import * as T from '../tuning';
import { reserve, take } from './common';

const drawFullS = (k: K): number => (k.def.bow?.draw_full_s ?? 0.55) * m1(k.mods.bow_draw_time_mult);
const hasClubForm = (k: K): boolean => (k.def.special_rules ?? []).some((r) => /club form/i.test(r));

function nock(w: WeaponState, k: K): boolean {
  if (w.chambers[0]!.r === 'L') return false;
  if (reserve(w, k) <= 0) return false;
  startAct(w, 'nocking', k.def.reload.per_round_s ?? 0.45);
  cue(w, k, 'nock');
  return true;
}

function release(w: WeaponState, k: K): void {
  const b = w.bow!;
  const bd = k.def.bow!;
  let f = b.f;
  if (b.t < bd.quick_release_threshold_s) f = Math.min(f, T.BOW_QUICK_RELEASE_MAX_F);
  const clubForm = hasClubForm(k) && b.f >= 1 && b.fullT <= T.LONGBOW_CLUB_FORM_S;
  const a = w.chambers[0]!.a ?? w.ammoId ?? '';
  w.chambers[0] = { r: 'E', a: null };
  consumeFire(w);
  cue(w, k, 'string_release');
  const flags: Record<string, unknown> = { power: f };
  if (clubForm) flags.clubForm = true;
  discharge(w, k, newSpec(a, { flags }), {
    speedMult: bd.v_min_frac + (1 - bd.v_min_frac) * f,
    spreadMult: clubForm ? T.LONGBOW_CLUB_FORM_SPREAD_MULT : 1,
    extraEffects: clubForm ? [`nerve_on_hit:${T.LONGBOW_CLUB_FORM_NERVE}`] : [],
  });
  b.f = 0;
  b.t = 0;
  b.fullT = 0;
  b.holdT = 0;
  rest(w);
  if (!nock(w, k)) rest(w, 'empty');
}

/** Sway multiplier while holding at full draw (D.11). */
export function bowShakeMult(w: WeaponState, k: K): number {
  const b = w.bow;
  const bd = k.def.bow;
  if (!b || !bd || w.act !== 'draw' || b.f < 1) return 1;
  const ramp = clamp((b.fullT - bd.hold_stable_s) / bd.hold_shake_ramp_s, 0, 1);
  return 1 + T.BOW_SHAKE_GAIN * ramp;
}

export const bow: Family = {
  react(w, k) {
    if (w.act === 'draw') {
      if (take(k, 'altPressed')) {
        startAct(w, 'letdown', T.BOW_LETDOWN_S);
        cue(w, k, 'let_down');
        return true;
      }
      if (!k.fireHeld) {
        release(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w) && w.act !== 'empty') return false;
    if (wantReload(w)) {
      consumeReload(w);
      if (nock(w, k)) return true;
    }
    if (w.chambers[0]!.r === 'L' && k.fireHeld && canShoot(w, k) && (k.firePressed || w.fireBufUntil >= w.clock || !w.heldSinceShot)) {
      w.fireBufUntil = -1;
      const b = w.bow!;
      b.f = 0;
      b.t = 0;
      b.fullT = 0;
      rest(w, 'draw');
      cue(w, k, 'string_draw');
      return true;
    }
    if (w.chambers[0]!.r !== 'L' && w.act !== 'empty' && nock(w, k)) return true;
    return false;
  },

  complete(w, k) {
    if (w.act === 'nocking') {
      const a = w.ammoId;
      if (a && k.supply.take(a, 1) > 0) {
        w.chambers[0] = { r: 'L', a };
        cue(w, k, 'nock', 'done');
        event(k, { type: 'round_loaded', count: 1, ammoId: a });
      }
      rest(w, w.chambers[0]!.r === 'L' ? 'idle' : 'empty');
      return;
    }
    if (w.act === 'letdown') {
      const b = w.bow!;
      b.f = 0;
      b.t = 0;
      b.fullT = 0;
      rest(w);
      w.heldSinceShot = true; // do not redraw until fire is pressed again
      return;
    }
    rest(w);
  },

  afterShot(w) {
    rest(w);
  },

  canReload(w, k) {
    return w.chambers[0]!.r !== 'L' && reserve(w, k) > 0;
  },
  startReload(w, k) {
    nock(w, k);
  },

  interrupt(w, _k, _reason) {
    if (w.act === 'draw' || w.act === 'letdown' || w.act === 'nocking') {
      const b = w.bow!;
      b.f = 0;
      b.t = 0;
      b.fullT = 0;
      rest(w, w.chambers[0]!.r === 'L' ? 'idle' : 'empty');
    }
    w.pendingFire = false;
  },

  tick(w, k, dt) {
    const b = w.bow!;
    if (w.act === 'draw') {
      b.t += dt;
      const was = b.f;
      b.f = Math.min(1, b.t / drawFullS(k));
      if (b.f >= 1) b.fullT += was >= 1 ? dt : Math.max(0, b.t - drawFullS(k));
      k.out.moveSpeedMult = k.def.bow?.draw_move_speed_mult ?? 0.6;
      k.out.swayMult *= bowShakeMult(w, k);
    }
  },

  pose(w, k, p) {
    const b = w.bow!;
    const pr = isIdle(w) ? 0 : progress(w);
    p.parts.string = w.act === 'draw' ? b.f : w.act === 'letdown' ? b.f * (1 - pr) : 0;
    p.parts.arrow = w.chambers[0]!.r === 'L' ? 1 : w.act === 'nocking' ? pr : 0;
    p.chambers = [w.chambers[0]!.r === 'L' ? 'live' : 'empty'];
    void k;
  },
};

export { progress };
