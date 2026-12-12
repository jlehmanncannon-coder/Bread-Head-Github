/**
 * Melee (D.13): light (fire) and heavy (alt-fire) attacks with windup, active and recover times from data.
 * Light attacks chain (3 maximum): a light press during active/recover queues the next swing, which starts
 * the moment the current recover begins. Block: hold ADS (melee damage taken ×0.3; the skillet stops frontal
 * bullets: the damage area reads `blocking` and the weapon's data). Each active step emits a MeleeSwing.
 */
import type { Family, K } from '../kit';
import { consumeFire, cue, isIdle, progress, rest, startAct, wantFire } from '../kit';
import type { WeaponState } from '../state';
import type { MeleeDef } from '../types';
import * as T from '../tuning';
import { take } from './common';

const md = (k: K): MeleeDef => k.def.damage!.melee!;

function startSwing(w: WeaponState, k: K, heavy: boolean): void {
  const m = w.melee!;
  m.heavy = heavy;
  m.chain = heavy ? 1 : m.chain + 1;
  m.queued = '';
  startAct(w, 'windup', heavy ? md(k).heavy_windup_s : md(k).light_windup_s);
  cue(w, k, 'melee_windup', heavy ? 'heavy' : `light${m.chain}`);
}

function swing(w: WeaponState, k: K): void {
  const m = w.melee!;
  const d = md(k);
  k.out.melee.push({ heavy: m.heavy, chainIndex: m.chain, damage: m.heavy ? d.heavy_damage : d.light_damage, reach_m: d.reach_m, stagger: d.stagger, progress: progress(w) });
}

export const melee: Family = {
  react(w, k) {
    const m = w.melee!;
    if (w.act === 'active' || w.act === 'recover' || w.act === 'windup') {
      if (!m.heavy && m.chain < T.MELEE_CHAIN_MAX && wantFire(w) && !m.queued) {
        consumeFire(w);
        m.queued = 'light';
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (take(k, 'altPressed') && !k.adsHeld) {
      m.chain = 0;
      startSwing(w, k, true);
      return true;
    }
    if (wantFire(w) && !k.adsHeld) {
      consumeFire(w);
      m.chain = 0;
      startSwing(w, k, false);
      return true;
    }
    return false;
  },

  complete(w, k) {
    const m = w.melee!;
    const d = md(k);
    switch (w.act) {
      case 'windup':
        startAct(w, 'active', m.heavy ? d.heavy_active_s : d.light_active_s);
        cue(w, k, 'melee_active');
        swing(w, k);
        return;
      case 'active':
        if (m.queued === 'light') {
          startSwing(w, k, false);
          return;
        }
        startAct(w, 'recover', m.heavy ? d.heavy_recover_s : d.light_recover_s);
        cue(w, k, 'melee_recover');
        return;
      case 'recover':
        if (m.queued === 'light' && m.chain < T.MELEE_CHAIN_MAX) {
          startSwing(w, k, false);
          return;
        }
        m.chain = 0;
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
    const m = w.melee!;
    m.chain = 0;
    m.queued = '';
    if (!isIdle(w)) rest(w);
  },

  tick(w, k) {
    if (w.act === 'active') swing(w, k);
    k.out.blocking = k.adsHeld && isIdle(w) && w.carry === 'ready';
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    p.parts.swing = w.act === 'windup' ? -pr : w.act === 'active' ? pr : w.act === 'recover' ? 1 - pr : 0;
    p.parts.block = k.adsHeld ? 1 : 0;
  },
};
