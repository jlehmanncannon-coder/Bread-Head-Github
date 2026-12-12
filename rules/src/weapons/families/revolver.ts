/**
 * Revolvers: single-action (D.2: cock per shot, auto-cock, slip-hammer/manual cock, fanning, Grapeshot
 * shot barrel) and double-action (D.3: DA pull with spread add, hold to repeat at da_interval, optional
 * single-action cock). Reloads: gate (eject spent then insert, chamber by chamber, live rounds skipped),
 * eject-all (open, eject all, insert × capacity, loading block batch), spare cylinder swap.
 */
import type { Family, K } from '../kit';
import { EPS, fireBuffered, beginReload, canShoot, commitFrac, consumeFire, consumeReload, cue, cycleS, emptyClick, endS, event, finishReload, fireDuringReload, isIdle, newSpec, openActionReact, perRoundS, perSpentS, progress, pull, rest, startAct, startS, wantFire, wantReload } from '../kit';
import type { WeaponState } from '../state';
import { capacityOf } from '../state';
import { m1 } from '../types';
import * as T from '../tuning';
import { anyLive, countLive, interruptBasic, reserve, take } from './common';

const isSA = (k: K): boolean => k.def.action_type === 'single_action_revolver';
const ejectAll = (k: K): boolean => k.def.reload_type === 'eject_all_single_insert';

/** Chamber that fires on the next discharge, given the hammer. */
function nextToFire(w: WeaponState, k: K): number {
  const n = w.chambers.length;
  if (!n) return 0;
  return isSA(k) && w.hammer < 1 ? (w.idx + 1) % n : w.idx;
}

function startCock(w: WeaponState, k: K): void {
  startAct(w, 'cocking', cycleS(w, k.def, k.mods));
  cue(w, k, 'hammer_cock');
}

function fanInterval(k: K): number {
  return (k.def.timings.fan_interval_s ?? 0.13) * m1(k.mods.fan_interval_mult);
}

function shoot(w: WeaponState, k: K, o: { da?: boolean; fan?: boolean }): void {
  const ch = w.chambers[w.idx]!;
  const ammo = ch.a ?? w.ammoId ?? '';
  ch.r = 'S';
  w.hammer = 0;
  cue(w, k, 'hammer_fall');
  const flags: Record<string, unknown> = { ...w.pendingFlags };
  let add = flags.drawFire ? T.DRAW_FIRE_SPREAD_ADD_DEG : 0;
  let kick = 1;
  let wear = 1;
  if (o.da) {
    add += k.def.spread?.da_spread_add_deg ?? 0;
    flags.doubleAction = true;
  }
  if (o.fan) {
    add += (k.def.spread?.fan_spread_deg ?? 3) * m1(k.mods.fan_spread_mult);
    kick = T.FAN_KICK_MULT;
    wear = T.FAN_WEAR_MULT;
    flags.fanned = true;
  }
  consumeFire(w);
  pull(w, k, newSpec(ammo, { extraSpreadDeg: add, kickMult: kick, wearMult: wear, flags }));
}

/** One fanning stroke: slap the hammer (rotating if down), fire or click. */
function fanStroke(w: WeaponState, k: K): void {
  const n = w.chambers.length;
  if (w.hammer < 1) w.idx = (w.idx + 1) % n;
  w.hammer = 1;
  if (w.chambers[w.idx]!.r === 'L') shoot(w, k, { fan: true });
  else {
    w.hammer = 0;
    cue(w, k, 'dry_click');
    event(k, { type: 'dry_fire' });
    startAct(w, 'fan', fanInterval(k));
  }
}

function startCylinderSwap(w: WeaponState, k: K): void {
  consumeReload(w);
  w.fireBufUntil = -1;
  w.reloading = true;
  w.rl = { stage: 'item', kind: 'cylinder_swap', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto: false };
  event(k, { type: 'reload_started', kind: 'cylinder_swap' });
  startAct(w, 'cyl_swap', k.mods.cylinder_swap_time_s ?? 2.2);
  cue(w, k, 'cylinder_swap');
}

function finishCylinderSwap(w: WeaponState, k: K): void {
  const spares = w.spares ?? [];
  let j = 0;
  for (let i = 1; i < spares.length; i++) if (spares[i]! > spares[j]!) j = i;
  const incoming = spares[j] ?? 0;
  spares[j] = countLive(w.chambers);
  const q0 = nextToFire(w, k);
  const n = w.chambers.length;
  for (let i = 0; i < n; i++) w.chambers[(q0 + i) % n] = i < incoming ? { r: 'L', a: w.spareAmmo ?? w.ammoId } : { r: 'E', a: null };
  w.idx = q0;
  w.hammer = isSA(k) ? 1 : 0;
  event(k, { type: 'round_loaded', count: incoming, ammoId: w.spareAmmo ?? w.ammoId ?? '' });
  cue(w, k, 'cylinder_swap', 'done');
  rest(w);
  finishReload(w, k, false);
}

function spareReady(w: WeaponState, k: K): boolean {
  if (!k.mods.cylinder_swap || !w.spares?.length) return false;
  const best = Math.max(...w.spares);
  return best > countLive(w.chambers);
}

function secAmmo(k: K): string {
  return k.def.secondary?.default_ammo_id ?? '';
}

export const revolver: Family = {
  react(w, k) {
    // ---- busy states that accept input
    if (w.reloading) {
      if (fireBuffered(w) && canShoot(w, k)) {
        if (w.act === 'cyl_swap' || w.act === 'sec_reload') {
          consumeFire(w);
          w.pendingFire = true;
          if (progress(w) < commitFrac(k.def)) {
            rest(w);
            finishReload(w, k, true, 'fire');
          } else if (w.rl) w.rl.stopAfterItem = true;
          return true;
        }
        if (w.act === 'reload_end') return false;
        fireDuringReload(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (openActionReact(w, k)) return true;
    if (w.open) return false; // an open gate or breech waits for reload (resume) or fire (close)
    // Grapeshot: alt-reload toggles the shot barrel (0.15 s)
    if (k.def.secondary && w.sec && take(k, 'altReloadPressed')) {
      startAct(w, 'toggle', k.def.secondary.toggle_s);
      cue(w, k, 'toggle');
      return true;
    }
    if (wantReload(w)) {
      consumeReload(w);
      if (this.canReload(w, k)) {
        this.startReload(w, k, false);
        return true;
      }
      cue(w, k, 'no_ammo');
      return false;
    }
    if (w.sec?.active) {
      if (wantFire(w) && canShoot(w, k)) {
        consumeFire(w);
        if (w.sec.ch.r === 'L') {
          const a = w.sec.ch.a ?? secAmmo(k);
          w.sec.ch.r = 'S';
          cue(w, k, 'hammer_fall');
          pull(w, k, newSpec(a, { secondary: true, flags: { secondary: true } }));
        } else emptyClick(w, k);
        return true;
      }
      return false;
    }
    const n = w.chambers.length;
    if (!n) return false;
    // fanning (hip only, single action, not dual wielding)
    if (isSA(k) && k.def.timings.fan_interval_s && (k.altPressed || (k.altHeld && w.fanning)) && !k.adsHeld && !k.env.dual && canShoot(w, k)) {
      take(k, 'altPressed');
      if (!anyLive(w.chambers)) {
        emptyClick(w, k);
        return true;
      }
      w.fanning = true;
      fanStroke(w, k);
      return true;
    }
    if (take(k, 'cockPressed') && w.hammer < 1) {
      startCock(w, k);
      return true;
    }
    if (isSA(k)) {
      if (w.hammer >= 1) {
        if (wantFire(w) && canShoot(w, k)) {
          if (w.chambers[w.idx]!.r === 'L') shoot(w, k, {});
          else {
            w.hammer = 0;
            emptyClick(w, k);
          }
          return true;
        }
        return false;
      }
      if (k.settings.autoCock || k.fireHeld) {
        startCock(w, k);
        return true;
      }
      return false;
    }
    // double action
    const repeat = k.fireHeld && w.heldSinceShot;
    if ((wantFire(w) || repeat) && canShoot(w, k)) {
      const da = w.hammer < 1;
      if (w.chambers[w.idx]!.r === 'L') shoot(w, k, { da });
      else {
        w.idx = (w.idx + 1) % n;
        w.hammer = 0;
        w.heldSinceShot = false;
        emptyClick(w, k);
      }
      return true;
    }
    return false;
  },

  complete(w, k) {
    const n = w.chambers.length;
    switch (w.act) {
      case 'cocking':
        if (isSA(k)) {
          w.idx = (w.idx + 1) % n;
          cue(w, k, 'cylinder_index');
        }
        w.hammer = 1;
        rest(w);
        return;
      case 'recover':
        rest(w);
        return;
      case 'fan':
        if (k.altHeld && !k.adsHeld && anyLive(w.chambers) && canShoot(w, k)) {
          fanStroke(w, k);
          return;
        }
        w.fanning = false;
        rest(w);
        if (!anyLive(w.chambers) && k.settings.autoReloadOnEmpty && this.canReload(w, k)) this.startReload(w, k, true);
        return;
      case 'toggle':
        if (w.sec) w.sec.active = !w.sec.active;
        rest(w);
        return;
      case 'cyl_swap':
        finishCylinderSwap(w, k);
        return;
      case 'sec_reload':
        if (w.sec) {
          const a = secAmmo(k);
          if (k.supply.take(a, 1) > 0) {
            w.sec.ch = { r: 'L', a };
            cue(w, k, 'insert');
            event(k, { type: 'round_loaded', count: 1, ammoId: a });
          }
        }
        rest(w);
        finishReload(w, k, false);
        return;
      default:
        rest(w);
    }
  },

  afterShot(w, k, spec) {
    if (w.sec?.active) {
      rest(w);
      return;
    }
    if (w.fanning) {
      startAct(w, 'fan', fanInterval(k));
      return;
    }
    if (isSA(k)) {
      if (k.settings.autoCock || k.fireHeld) startCock(w, k);
      else rest(w);
      return;
    }
    // DA: the cylinder already turned with the pull; next pull allowed after da_interval
    w.idx = (w.idx + 1) % w.chambers.length;
    const iv = spec.flags.doubleAction ? (k.def.timings.da_interval_s ?? 0.18) * m1(k.mods.da_interval_mult) : k.def.timings.min_shot_interval_s;
    startAct(w, 'recover', iv);
  },

  canReload(w, k) {
    if (w.sec?.active) return w.sec.ch.r !== 'L' && k.supply.count(secAmmo(k)) > 0;
    if (spareReady(w, k)) return true;
    if (reserve(w, k) <= 0) return false;
    if (ejectAll(k)) return w.chambers.some((c) => c.r !== 'L') || countLive(w.chambers) < capacityOf(k.def, k.mods);
    return w.chambers.some((c) => c.r !== 'L');
  },

  startReload(w, k, auto) {
    consumeReload(w);
    if (w.sec?.active) {
      w.reloading = true;
      w.rl = { stage: 'item', kind: 'secondary', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
      event(k, { type: 'reload_started', kind: 'secondary' });
      startAct(w, 'sec_reload', k.def.secondary!.reload_s);
      return;
    }
    if (spareReady(w, k)) return startCylinderSwap(w, k);
    w.fanning = false;
    beginReload(w, k, ejectAll(k) ? 'eject_all' : 'gate', auto);
    if (w.act === 'reload_start') w.hammer = 0.5;
  },

  interrupt(w, k, reason) {
    if (w.act === 'cyl_swap') {
      if (progress(w) >= commitFrac(k.def)) finishCylinderSwap(w, k);
      else {
        rest(w);
        finishReload(w, k, true, reason);
      }
      return;
    }
    if (w.act === 'sec_reload') {
      rest(w);
      finishReload(w, k, true, reason);
      return;
    }
    interruptBasic(w, k, reason, (s) => {
      s.fanning = false;
      rest(s);
    });
  },

  // ---- insert-loop hooks
  rStartDur: (_w, k) => startS(k.def, k.mods),
  rOpened(w, k) {
    const n = w.chambers.length;
    const q0 = nextToFire(w, k);
    w.rl!.order = Array.from({ length: n }, (_, i) => (q0 + i) % n);
    w.rl!.pos = 0;
    w.hammer = 0.5;
    if (ejectAll(k) && w.rl!.stage !== 'resumed') {
      // open and eject everything: live rounds go back to the reserve with no loss (D.3)
      for (const c of w.chambers) {
        if (c.r === 'L' && c.a) k.supply.give(c.a, 1);
        c.r = 'E';
        c.a = null;
      }
      cue(w, k, 'eject');
    }
  },
  rNext(w, k) {
    const rl = w.rl!;
    if (reserve(w, k) <= 0) return null;
    if (ejectAll(k) && k.mods.batch_insert && w.blockLoaded) {
      const emptyN = w.chambers.filter((c) => c.r !== 'L').length;
      if (emptyN > 0 && rl.pos === 0) return { type: 'batch', target: -1, dur: k.mods.batch_insert_time_s ?? 0.6, count: emptyN };
    }
    while (rl.pos < rl.order.length) {
      const i = rl.order[rl.pos]!;
      const c = w.chambers[i]!;
      if (c.r === 'S') return { type: 'eject', target: i, dur: perSpentS(k.def, k.mods) };
      if (c.r === 'E') return { type: 'insert', target: i, dur: perRoundS(k.def, k.mods) };
      rl.pos++;
    }
    return null;
  },
  rApply(w, _k, type, target, ammo) {
    const rl = w.rl;
    if (type === 'eject') {
      if (target >= 0) w.chambers[target] = { r: 'E', a: null };
      return;
    }
    if (type === 'batch') {
      let n = target;
      for (const i of rl?.order ?? []) {
        if (n <= 0) break;
        if (w.chambers[i]!.r !== 'L') {
          w.chambers[i] = { r: 'L', a: ammo };
          n--;
        }
      }
      w.blockLoaded = false;
      if (rl) rl.pos = rl.order.length;
      return;
    }
    if (target >= 0) w.chambers[target] = { r: 'L', a: ammo };
    if (rl) rl.pos++;
  },
  rEndDur: (_w, k) => endS(k.def, k.mods),
  rClosed(w, k) {
    const first = w.rl?.order[0];
    const n = w.chambers.length;
    let q0 = first ?? nextToFire(w, k);
    // after a partial reload start at the first live chamber in firing order
    for (let i = 0; i < n; i++) {
      const j = (q0 + i) % n;
      if (w.chambers[j]!.r === 'L') {
        q0 = j;
        break;
      }
    }
    w.idx = q0;
    w.hammer = isSA(k) && k.settings.autoCock ? 1 : 0;
    if (isSA(k) && !k.settings.autoCock) w.idx = (q0 - 1 + n) % n;
  },
  rFillAll(w, k) {
    const n = w.chambers.length;
    const q0 = nextToFire(w, k);
    const ammo = w.ammoId;
    for (let i = 0; i < n; i++) {
      const j = (q0 + i) % n;
      const c = w.chambers[j]!;
      if (c.r !== 'L' && ammo && k.supply.take(ammo, 1) > 0) w.chambers[j] = { r: 'L', a: ammo };
    }
    w.rl = { stage: 'end', kind: 'valet', order: Array.from({ length: n }, (_, i) => (q0 + i) % n), pos: 0, holding: null, target: -1, stopAfterItem: false, auto: false };
    event(k, { type: 'round_loaded', count: countLive(w.chambers), ammoId: ammo ?? '' });
  },

  pose(w, k, p) {
    const n = w.chambers.length;
    const pr = isIdle(w) ? 0 : progress(w);
    let hammer = w.hammer;
    if (w.act === 'cocking') hammer = pr;
    if (w.act === 'fan') hammer = Math.min(1, pr * 2);
    if (w.act === 'reload_start') hammer = 0.5 * pr;
    p.parts.hammer = hammer;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    const rot = w.act === 'cocking' && isSA(k) ? pr : 0;
    p.cylinderIndex = w.idx;
    p.cylinderRotation = rot;
    p.parts.cylinder = w.idx + rot;
    const gateOpen = w.open || w.reloading;
    const gate = w.act === 'reload_start' ? pr : w.act === 'reload_end' ? 1 - pr : gateOpen ? 1 : 0;
    if (k.def.reload_type === 'eject_all_single_insert') {
      if (k.def.tags.includes('single_action')) p.parts.barrel_group = gate;
      else p.parts.loading_gate = gate;
    } else p.parts.loading_gate = gate;
    p.parts.ejector_rod = w.act === 'eject' ? Math.sin(Math.PI * pr) : w.act === 'reload_start' && ejectAll(k) ? pr : 0;
    p.chambers = w.chambers.map((c) => (c.r === 'L' ? 'live' : c.r === 'S' ? 'spent' : 'empty'));
    if (w.sec) p.parts.secondary = w.sec.active ? 1 : 0;
    void n;
    void EPS;
  },
};
