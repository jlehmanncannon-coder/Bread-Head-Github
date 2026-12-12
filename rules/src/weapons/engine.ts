/**
 * stepWeapon: advance one weapon by one fixed step. The logic is authoritative (A.2 #1): a shot leaves in the
 * same step the trigger input arrives whenever the weapon is ready, timed acts finish at sub-step precision
 * (leftover time carries into the next act), and aiming is never blocked here (ADS lives in arms.ts).
 *
 * Order inside a step:
 *   1. edges and buffers (fire 0.20 s, reload 0.30 s), carry requests, interrupts, sprint gate
 *   2. event loop: family.react() at each boundary, then advance to the next timer completion
 *   3. family.tick() for continuous processes (bow draw, crank rate, fuses)
 *   4. bloom decay, holster refills, pose
 */
import type { WeaponPose, WeaponStepOutput } from './output';
import { emptyOutput } from './output';
import type { WeaponState } from './state';
import type { Family, K, WeaponContext, WeaponInput } from './kit';
import { EPS, cancelReload, completeReloadAct, consumeFire, cue, discharge, drawS, event, holsterS, isIdle, progress, rest, settingsOf, startAct } from './kit';
import { decayBloom, defaultEnv } from './aim';
import * as T from './tuning';
import { FAMILIES } from './families';
import { refillWhileHolstered } from './families/common';
import { emitWeaponEvents } from './events';

export function familyFor(actionType: string): Family {
  const f = FAMILIES[actionType];
  if (!f) throw new Error(`no state machine for action_type '${actionType}'`);
  return f;
}

/**
 * Advance one weapon. Mutates `w` in place and returns this step's outputs.
 * `dt` is REAL seconds (1/60 on the client); the Gilded Hour's actionScale is applied inside.
 */
export function stepWeapon(w: WeaponState, input: WeaponInput, dt: number, ctx: WeaponContext): WeaponStepOutput {
  const def = ctx.catalog.weapons[w.defId];
  if (!def) throw new Error(`unknown weapon '${w.defId}'`);
  const fam = familyFor(def.action_type);
  const scale = ctx.gilded?.actionScale ?? 1;
  const dtA = Math.max(0, dt) * scale;
  const out = emptyOutput(basePose(w, def.action_type));
  const fire = !!input.fire;
  const alt = !!input.alt;
  const reload = !!input.reload;
  const k: K = {
    def,
    mods: w.mods,
    ctx,
    out,
    rng: ctx.rng,
    supply: ctx.supply,
    settings: settingsOf(ctx.settings),
    env: ctx.env ?? defaultEnv(),
    fam,
    t0: w.clock,
    scale,
    fireHeld: fire,
    firePressed: input.firePressed ?? (fire && !w.prevFire),
    fireReleased: !fire && w.prevFire,
    altHeld: alt,
    altPressed: input.altPressed ?? (alt && !w.prevAlt),
    altReleased: !alt && w.prevAlt,
    reloadHeld: reload,
    reloadPressed: input.reloadPressed ?? (reload && !w.prevReload),
    reloadReleased: !reload && w.prevReload,
    altReloadPressed: !!input.altReloadPressed,
    cockPressed: !!input.cockPressed,
    adsHeld: !!input.ads,
    interactPressed: !!input.interactPressed,
    input,
  };
  w.prevFire = fire;
  w.prevAlt = alt;
  w.prevReload = reload;
  if (!fire) {
    w.heldSinceShot = false;
    w.releasedSinceShot = true;
  }

  // 1. buffers
  if (k.firePressed) w.fireBufUntil = w.clock + T.INPUT_BUFFER_FIRE_S;
  if (k.reloadPressed) w.reloadBufUntil = w.clock + T.INPUT_BUFFER_RELOAD_S;

  // interrupts (swap, sprint, quick melee, mount) cancel any reload immediately (D.1)
  if (input.interrupt) interrupt(w, k, input.interrupt);

  // sprint gate (D.1 LocomotionSM): fire during sprint cancels the sprint, then fire after sprint_to_fire_s
  if (ctx.sprinting) {
    if (w.reloading) interrupt(w, k, 'sprint');
    if (k.firePressed || (k.adsHeld && !w.wasSprinting)) out.cancelSprint = true;
    if (k.firePressed) {
      out.cancelSprint = true;
      w.pendingFire = true;
      w.sprintLock = Math.max(w.sprintLock, def.timings.sprint_to_fire_s);
    }
  } else if (w.wasSprinting) {
    w.sprintLock = Math.max(w.sprintLock, def.timings.sprint_to_fire_s);
  }
  w.wasSprinting = !!ctx.sprinting;
  // a press during the sprint-to-fire recovery is held until the gun can fire (it may outlast the 0.20 s buffer)
  if (k.firePressed && w.sprintLock > 0) w.pendingFire = true;

  // carry requests
  carryRequests(w, k);

  // 2. event loop
  let remaining = dtA;
  for (let i = 0; i < 512; i++) {
    if (w.carry === 'ready' && !ctx.sprinting && fam.react(w, k)) continue;
    let next = Number.POSITIVE_INFINITY;
    if (w.carry === 'drawing' || w.carry === 'holstering') next = Math.min(next, w.carryDur - w.carryT);
    if (w.actDur >= 0 && w.carry !== 'holstered') next = Math.min(next, w.actDur - w.actT);
    if (w.sprintLock > 0 && !ctx.sprinting) next = Math.min(next, w.sprintLock);
    const stepT = Math.min(remaining, Math.max(0, next));
    w.clock += stepT;
    remaining -= stepT;
    if (w.carry === 'drawing' || w.carry === 'holstering') w.carryT += stepT;
    if (w.actDur >= 0 && w.carry !== 'holstered') w.actT += stepT;
    if (w.sprintLock > 0 && !ctx.sprinting) w.sprintLock = Math.max(0, w.sprintLock - stepT);
    let fired = false;
    if ((w.carry === 'drawing' || w.carry === 'holstering') && w.carryT >= w.carryDur - EPS) {
      finishCarry(w, k);
      fired = true;
    }
    if (w.actDur >= 0 && w.carry !== 'holstered' && w.actT >= w.actDur - EPS) {
      w.actT = w.actDur;
      completeAct(w, k);
      fired = true;
    }
    if (w.sprintLock <= EPS && next === w.sprintLock + stepT) fired = true;
    if (!fired && remaining <= EPS) break;
    if (!fired && stepT <= 0) break;
  }
  w.clock = k.t0 + dtA;

  // 3. continuous processes
  fam.tick?.(w, k, dtA);

  // 4. housekeeping
  [w.bloom, w.bloomHold] = decayBloom(def, w.bloom, w.bloomHold, dtA);
  if (w.pullback) w.pullback = Math.max(0, w.pullback - dtA);
  if (w.hotUntil && w.shotTimes && w.shotTimes.length && w.clock - w.shotTimes[w.shotTimes.length - 1]! >= T.HOT_BARREL_REST_S) {
    w.hotUntil = 0;
    w.shotTimes = [];
  }
  if (w.carry === 'holstered') {
    w.holsteredFor += dt;
    if (ctx.outOfCombat && w.holsteredFor >= T.OUT_OF_COMBAT_REFILL_S) refillWhileHolstered(w, k);
  } else w.holsteredFor = 0;
  if (w.fireBufUntil >= 0 && w.fireBufUntil < w.clock - EPS) w.fireBufUntil = -1;
  if (w.reloadBufUntil >= 0 && w.reloadBufUntil < w.clock - EPS) w.reloadBufUntil = -1;

  out.pose = basePose(w, def.action_type, def.reload_type);
  fam.pose(w, k, out.pose);
  if (ctx.bus) emitWeaponEvents(ctx.bus, ctx.shooter ?? 'player', w.defId, out, ctx.origin);
  return out;
}

function carryRequests(w: WeaponState, k: K): void {
  const { def, mods, input } = k;
  if (input.holster) {
    if (w.carry === 'ready') {
      interrupt(w, k, 'swap');
      w.carry = 'holstering';
      w.carryT = 0;
      w.carryDur = holsterS(def, mods);
      cue(w, k, 'holster');
    } else if (w.carry === 'drawing') {
      const f = w.carryDur > 0 ? w.carryT / w.carryDur : 1;
      w.carry = 'holstering';
      w.carryDur = holsterS(def, mods) * f;
      w.carryT = 0;
      cue(w, k, 'holster');
    }
    w.drawFire = false;
    return;
  }
  if (input.draw) {
    if (w.carry === 'holstered' || w.carry === 'holstering') {
      const f = w.carry === 'holstering' && w.carryDur > 0 ? 1 - w.carryT / w.carryDur : 1;
      w.carry = 'drawing';
      w.carryT = 0;
      w.carryDur = (k.ctx.drawOverride_s ?? drawS(def, mods)) * f;
      cue(w, k, 'draw');
    }
    if (input.drawFire) w.drawFire = true;
  }
}

function finishCarry(w: WeaponState, k: K): void {
  if (w.carry === 'drawing') {
    w.carry = 'ready';
    w.carryT = w.carryDur;
    // single-action revolvers are thumb-cocked as they come up (the draw includes the cock, D.2 draw-fire 0.30 s)
    if (k.def.action_type === 'single_action_revolver' && w.hammer < 1 && k.settings.autoCock && !w.open) advanceCylinderOnDraw(w);
    if (w.drawFire && k.fireHeld) {
      w.pendingFire = true;
      w.pendingFlags = { ...w.pendingFlags, drawFire: true };
    }
    w.drawFire = false;
  } else if (w.carry === 'holstering') {
    w.carry = 'holstered';
    w.carryT = 0;
  }
}

function advanceCylinderOnDraw(w: WeaponState): void {
  const n = w.chambers.length;
  if (!n) return;
  if (w.chambers[w.idx]?.r !== 'L' || w.hammer === 0) {
    // cocking rotates one chamber (only if the hammer was down after a shot)
    if (w.hammer === 0 && w.chambers[w.idx]?.r !== 'L') w.idx = (w.idx + 1) % n;
  }
  w.hammer = 1;
}

function completeAct(w: WeaponState, k: K): void {
  switch (w.act) {
    case 'hangfire': {
      const spec = w.hang;
      w.hang = null;
      rest(w);
      if (spec) {
        discharge(w, k, { ...spec, flags: { ...spec.flags, hangFire: true } });
        k.fam.afterShot(w, k, spec, true);
      }
      return;
    }
    case 'empty_click':
      rest(w);
      if (k.fam.afterEmptyClick) k.fam.afterEmptyClick(w, k);
      else if (k.settings.autoReloadOnEmpty && k.fam.canReload(w, k)) k.fam.startReload(w, k, true);
      return;
    case 'jam_clear':
      w.jammed = false;
      cue(w, k, 'jam_clear');
      rest(w);
      k.fam.afterJamClear?.(w, k);
      return;
  }
  if (completeReloadAct(w, k)) return;
  k.fam.complete(w, k);
}

function interrupt(w: WeaponState, k: K, reason: string): void {
  if (k.fam.interrupt) k.fam.interrupt(w, k, reason);
  else cancelReload(w, k, reason);
}

function basePose(w: WeaponState, actionType: string, reloadType?: string): WeaponPose {
  const carryProgress = w.carry === 'ready' ? 1 : w.carry === 'holstered' ? 0 : w.carry === 'drawing' ? (w.carryDur > 0 ? w.carryT / w.carryDur : 1) : w.carryDur > 0 ? 1 - w.carryT / w.carryDur : 0;
  return {
    weaponId: w.defId,
    actionType,
    state: w.act,
    progress: isIdle(w) ? 0 : progress(w),
    carry: w.carry,
    carryProgress,
    parts: {},
    viewmodelDip_deg: 0,
    visualKick_m: 0,
    reloading: w.reloading,
    valetHand: w.act === 'valet' ? 1 - progress(w) * 0.5 : 0,
    ...(reloadType ? {} : {}),
  };
}

export { consumeFire, startAct, event };
