/**
 * Lasso throw phase (D.14). Ready → hold fire → Twirl (0.25 s windup, may be held) → release → Throw: a loop
 * projectile at 18 m/s (Shot kind 'lasso'). The catch test is the world's: feed input.lasso.caught / missed.
 * Missed (or no answer within range/speed + 0.5 s) → Recover 0.7 s. Roped: hold fire for tension (a human is
 * pulled off his feet after 0.6 s), interact to hogtie (2.2 s), alt-fire to release, a cut rope frees it.
 */
import type { Vec3 } from '../../core';
import { DEG, dot, normalize, sub, length } from '../../core';
import type { Family, K } from '../kit';
import { canShoot, consumeFire, cue, discharge, isIdle, newSpec, progress, rest, startAct } from '../kit';
import type { WeaponState } from '../state';
import type { WeaponDef } from '../types';
import * as T from '../tuning';
import { take } from './common';

function ld(k: K) {
  return k.def.lasso!;
}

function throwLoop(w: WeaponState, k: K): void {
  consumeFire(w);
  cue(w, k, 'lasso_throw');
  discharge(w, k, newSpec(''), { speedOverride: ld(k).throw_speed_mps, kind: 'lasso', extraEffects: [`catch_radius_m:${ld(k).catch_radius_m}`, `range_m:${ld(k).range_m}`] });
  k.out.events.push({ type: 'lasso_thrown' });
  w.lasso!.stage = 'thrown';
  startAct(w, 'thrown', ld(k).range_m / ld(k).throw_speed_mps + 0.5);
}

export const lasso: Family = {
  react(w, k) {
    const L = w.lasso!;
    const res = k.input.lasso;
    if (L.stage === 'thrown' && res) {
      if (res.caught) {
        L.stage = 'roped';
        L.target = res.caught;
        k.out.events.push({ type: 'lasso_attach', target: res.caught });
        L.pulled = false;
        L.t = 0;
        rest(w, 'roped');
        return true;
      }
      if (res.missed) {
        L.stage = 'recover';
        startAct(w, 'recover', ld(k).recover_miss_s);
        return true;
      }
    }
    if (L.stage === 'roped') {
      if (res?.cut || take(k, 'altPressed')) {
        cue(w, k, 'lasso_release');
        k.out.events.push({ type: 'lasso_release', target: L.target ?? '', reason: res?.cut ? 'cut' : 'released' });
        L.stage = 'ready';
        L.target = null;
        rest(w);
        return true;
      }
      if (take(k, 'interactPressed')) {
        L.stage = 'hogtie';
        startAct(w, 'hogtie', ld(k).hogtie_s);
        return true;
      }
      return false;
    }
    if (w.act === 'twirl') {
      if (!k.fireHeld) {
        throwLoop(w, k);
        return true;
      }
      return false;
    }
    if (w.act === 'twirl_up' || !isIdle(w)) return false;
    if (L.stage === 'ready' && k.fireHeld && canShoot(w, k) && (k.firePressed || !w.heldSinceShot)) {
      w.fireBufUntil = -1;
      L.stage = 'twirl';
      startAct(w, 'twirl_up', ld(k).windup_s);
      cue(w, k, 'lasso_twirl');
      return true;
    }
    return false;
  },

  complete(w, k) {
    const L = w.lasso!;
    switch (w.act) {
      case 'twirl_up':
        if (k.fireHeld) rest(w, 'twirl');
        else throwLoop(w, k);
        return;
      case 'thrown':
      case 'recover':
        L.stage = 'ready';
        rest(w);
        return;
      case 'hogtie':
        cue(w, k, 'lasso_hogtied');
        k.out.events.push({ type: 'lasso_release', target: L.target ?? '', reason: 'hogtied' });
        L.stage = 'ready';
        L.target = null;
        rest(w);
        return;
      default:
        rest(w);
    }
  },

  afterShot(w) {
    rest(w);
  },
  canReload: () => false,
  startReload: () => {},

  interrupt(w) {
    const L = w.lasso!;
    if (L.stage === 'twirl' || w.act === 'twirl_up' || w.act === 'twirl') {
      L.stage = 'ready';
      rest(w);
    }
    w.pendingFire = false;
  },

  tick(w, k, dt) {
    const L = w.lasso!;
    if (L.stage === 'roped' && w.act === 'roped') {
      if (k.fireHeld) {
        L.t += dt;
        if (!L.pulled) cue(w, k, 'lasso_tension');
        if (!L.pulled && L.t >= T.LASSO_TENSION_S) {
          L.pulled = true;
          cue(w, k, 'lasso_pulled', L.target ?? '');
        }
      } else L.t = 0;
    }
  },

  pose(w, k, p) {
    const L = w.lasso!;
    const pr = isIdle(w) ? 0 : progress(w);
    p.parts.loop = w.act === 'twirl_up' ? pr : w.act === 'twirl' ? 1 : 0;
    p.parts.tension = L.stage === 'roped' && k.fireHeld ? Math.min(1, L.t / T.LASSO_TENSION_S) : 0;
    p.parts.hogtie = w.act === 'hogtie' ? pr : 0;
  },
};

export interface LassoCandidate {
  id: string;
  pos: Vec3;
}

/** The target nearest the reticle within the assist cone and range (D.14 highlight), or null. */
export function lassoHighlight(def: WeaponDef, origin: Vec3, dir: Vec3, candidates: readonly LassoCandidate[]): string | null {
  const l = def.lasso;
  if (!l) return null;
  const d = normalize(dir);
  let best: string | null = null;
  let bestAng = l.assist_cone_deg * DEG;
  for (const c of candidates) {
    const v = sub(c.pos, origin);
    const dist = length(v);
    if (dist <= 1e-6 || dist > l.range_m) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, dot(normalize(v), d))));
    if (ang <= bestAng) {
      bestAng = ang;
      best = c.id;
    }
  }
  return best;
}
