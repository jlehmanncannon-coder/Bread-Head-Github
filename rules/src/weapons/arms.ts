/**
 * Arms: everything one actor does with his weapons each step. Owns the loadout, which gun is in which hand,
 * swaps (holster and draw overlap by half: 0.5 × holster_s + draw_s), dual wield, the AimSM (ADS progress,
 * never blocked except while holstered), sway, the recoil spring, quick melee and the final aim direction.
 * Calls stepWeapon for the guns in hand and hands back shots, kicks, cues, poses and camera numbers.
 *
 * Per frame (see README): drain input → gildedhour.step → stepArms → dispatch shots → ballistics.
 */
import type { EventBus, Rng, Vec3 } from '../core';
import { DEG } from '../core';
import type { Loadout, HolsterSlot } from './loadout';
import { loadoutSupply, MOUNTED_LONG_DRAW_S } from './loadout';
import type { Catalog } from './types';
import type { WeaponState } from './state';
import type { Cue, MeleeSwing, RecoilImpulse, Shot, WeaponEvent, WeaponStepOutput } from './output';
import type { GildedWeaponMods, HandlingSettings, WeaponInput } from './kit';
import { stepWeapon } from './engine';
import type { MountEnv, MoveKey, RecoilState, SpreadEnv, SwayState } from './aim';
import { adsInS, adsOutS, applyKick, currentFovV, dirFromAngles, fovSensitivityMult, newRecoil, newSway, shakeDeg, stepAds, stepRecoil, stepSway } from './aim';
import * as T from './tuning';
import { m1 } from './types';

export interface ArmsState {
  v: 1;
  loadout: Loadout;
  /** Slot of the gun in (or coming to) the right hand, and the left gun when dual wielding. */
  main: HolsterSlot | null;
  off: HolsterSlot | null;
  /** Guns currently being put away. */
  leaving: HolsterSlot[];
  /** Waiting for the overlap point of the holster to start drawing. */
  pending: { slot: HolsterSlot | 'dual'; drawFire: boolean } | null;
  last: HolsterSlot | null;
  ads: number;
  recoil: RecoilState;
  sway: SwayState;
  quickMelee: number;
  quickMeleeT: number;
  dualReload: 'right' | null;
  swayExtra: number;
}

export function createArms(loadout: Loadout): ArmsState {
  return { v: 1, loadout, main: null, off: null, leaving: [], pending: null, last: null, ads: 0, recoil: newRecoil(), sway: newSway(), quickMelee: -1, quickMeleeT: 0, dualReload: null, swayExtra: 1 };
}

export interface ArmsInput {
  fire: boolean;
  firePressed?: boolean;
  alt?: boolean;
  altPressed?: boolean;
  reload?: boolean;
  reloadPressed?: boolean;
  altReloadPressed?: boolean;
  cockPressed?: boolean;
  ads?: boolean;
  steady?: boolean;
  interactPressed?: boolean;
  /** A Draw Point resolved by loadout.resolveDrawPoint (or 'last'). */
  select?: HolsterSlot | 'holster' | 'dual' | 'last';
  quickMelee?: boolean;
  mountChange?: boolean;
  lasso?: WeaponInput['lasso'];
  /** Enemy projectiles that passed within 1.5 m this step (player suppression). */
  nearMisses?: number;
}

export interface ArmsContext {
  catalog: Catalog;
  rng: Rng;
  settings?: Partial<HandlingSettings>;
  shooter?: string;
  /** Shot origin: first-person eye, or the third-person eye-line origin (E.6). */
  eye: Vec3;
  /** Camera look angles in radians (yaw 0 = north/−Z, + toward east/+X; pitch + up). */
  lookYaw: number;
  lookPitch: number;
  move?: MoveKey;
  crouched?: boolean;
  mount?: MountEnv | null;
  wet?: boolean;
  blindFire?: boolean;
  armWound?: boolean;
  sprinting?: boolean;
  speed_mps?: number;
  outOfCombat?: boolean;
  thirdPerson?: boolean;
  stamina?: number;
  woundSwayMult?: number;
  /** Gilded Hour modifiers (gildedhour.weaponModifiers), plus sway and recovery multipliers of tier 2. */
  gilded?: GildedWeaponMods & { swayMult?: number; recoveryMult?: number };
  hipVfov?: number;
  userAdsSens?: number;
  bus?: EventBus;
}

export interface ArmsOutput {
  shots: Shot[];
  recoil: RecoilImpulse[];
  cues: (Cue & { slot: HolsterSlot })[];
  events: (WeaponEvent & { slot: HolsterSlot })[];
  melee: MeleeSwing[];
  main: WeaponStepOutput | null;
  off: WeaponStepOutput | null;
  /** Final aim direction used for shots this step (look + sway + transient recoil). */
  aimDir: Vec3;
  /** Sway + transient recoil offset (degrees) the camera/reticle shows. */
  aimOffset: { pitch: number; yaw: number };
  /** Residual recoil (degrees): add once to the player's look angles. The game never fights his input. */
  lookDelta: { pitch: number; yaw: number };
  ads: number;
  fovV: number;
  sensMult: number;
  shakeDeg: number;
  fovPunchDeg: number;
  visualKick_m: number;
  cancelSprint: boolean;
  moveSpeedMult: number;
  valetConsumed: boolean;
  blocking: boolean;
  swapped: { from: string | null; to: string | null } | null;
}

const weaponAt = (a: ArmsState, s: HolsterSlot | null): WeaponState | null => (s ? a.loadout.slots[s] ?? null : null);

function canDrawMounted(ctx: ArmsContext, w: WeaponState): boolean {
  return !ctx.mount || ctx.catalog.weapons[w.defId]!.mounted.allowed;
}

/** Step one actor's arms by one fixed step. Mutates `a`. */
export function stepArms(a: ArmsState, inp: ArmsInput, dt: number, ctx: ArmsContext): ArmsOutput {
  const cat = ctx.catalog;
  const scale = ctx.gilded?.actionScale ?? 1;
  const dtA = dt * scale;
  const supply = loadoutSupply(a.loadout);
  const out: ArmsOutput = {
    shots: [],
    recoil: [],
    cues: [],
    events: [],
    melee: [],
    main: null,
    off: null,
    aimDir: { x: 0, y: 0, z: -1 },
    aimOffset: { pitch: 0, yaw: 0 },
    lookDelta: { pitch: 0, yaw: 0 },
    ads: 0,
    fovV: ctx.hipVfov ?? T.FOV_HIP_V,
    sensMult: 1,
    shakeDeg: 0,
    fovPunchDeg: 0,
    visualKick_m: 0,
    cancelSprint: false,
    moveSpeedMult: 1,
    valetConsumed: false,
    blocking: false,
    swapped: null,
  };
  const holster: Record<string, boolean> = {};
  const drawNow: Record<string, { drawFire: boolean; dual: boolean; delay: number }> = {};

  // ---- selection
  let sel = inp.select;
  if (sel === 'last') sel = a.last ?? undefined;
  const mainW = weaponAt(a, a.main);
  const nothingUp = !mainW || mainW.carry === 'holstered' || (mainW.carry === 'holstering' && !a.pending);
  if (!sel && nothingUp && !a.pending && inp.firePressed) {
    // quick draw (D.2 draw-fire): fire with the sidearm holstered draws it and fires if still held
    const s: HolsterSlot | null = a.loadout.slots.right_hip ? 'right_hip' : a.loadout.slots.left_hip ? 'left_hip' : null;
    if (s && canDrawMounted(ctx, a.loadout.slots[s]!)) {
      a.pending = { slot: s, drawFire: true };
    }
  }
  if (sel === 'holster') {
    for (const s of [a.main, a.off]) if (s) holster[s] = true;
    a.pending = null;
  } else if (sel) {
    const target = sel;
    const sameAsNow = target === 'dual' ? a.main === 'right_hip' && a.off === 'left_hip' : target === a.main && !a.off;
    const targetOk = target === 'dual' ? !!a.loadout.slots.right_hip && !!a.loadout.slots.left_hip : !!a.loadout.slots[target] && canDrawMounted(ctx, a.loadout.slots[target]!);
    if (targetOk && !(sameAsNow && mainW && mainW.carry !== 'holstering' && mainW.carry !== 'holstered')) {
      for (const s of [a.main, a.off]) if (s) holster[s] = true;
      a.pending = { slot: target, drawFire: false };
    }
  }
  // start holstering
  for (const s of Object.keys(holster) as HolsterSlot[]) {
    const w = a.loadout.slots[s];
    if (!w) continue;
    if (w.carry === 'ready' || w.carry === 'drawing') {
      if (!a.leaving.includes(s)) a.leaving.push(s);
    }
    if (s === a.main || s === a.off) {
      if (a.main === s) {
        a.last = s;
        a.main = null;
      }
      if (a.off === s) a.off = null;
    }
  }
  // when can the pending draw start? 50% into the slowest leaving holster (D.1 overlap)
  if (a.pending) {
    let delay = 0;
    for (const s of a.leaving) {
      const w = a.loadout.slots[s];
      if (!w) continue;
      const dur = holster[s] ? holsterDur(cat, w) : w.carryDur;
      const t = holster[s] ? 0 : w.carryT;
      delay = Math.max(delay, T.SWAP_OVERLAP_FRAC * dur - t);
    }
    if (delay <= dtA + 1e-9) {
      const p = a.pending;
      a.pending = null;
      const from = cat.weapons[weaponAt(a, a.last)?.defId ?? '']?.id ?? null;
      if (p.slot === 'dual') {
        a.main = 'right_hip';
        a.off = 'left_hip';
        drawNow.right_hip = { drawFire: false, dual: true, delay: Math.max(0, delay) };
        drawNow.left_hip = { drawFire: false, dual: true, delay: Math.max(0, delay) };
      } else {
        a.main = p.slot;
        a.off = null;
        drawNow[p.slot] = { drawFire: p.drawFire, dual: false, delay: Math.max(0, delay) };
      }
      a.leaving = a.leaving.filter((s) => !drawNow[s]);
      const to = weaponAt(a, a.main)?.defId ?? null;
      out.swapped = { from, to };
      ctx.bus?.emit('gunplay.weapon_swapped', { shooter: ctx.shooter ?? 'player', from, to, dual: !!a.off });
    }
  }

  const main = weaponAt(a, a.main);
  const off = weaponAt(a, a.off);
  const mdef = main ? cat.weapons[main.defId]! : null;
  const dual = !!off;

  // ---- AimSM (ADS orthogonal to the weapon state; blocked only while holstered)
  const drawLeft = main && main.carry === 'drawing' ? main.carryDur - main.carryT : 0;
  const adsAllowed = !!main && !dual && (main.carry === 'ready' || (main.carry === 'drawing' && drawLeft <= T.ADS_DRAW_LEAD_S + 1e-9)) && !ctx.sprinting && a.quickMelee < 0 && mdef!.action_type !== 'melee';
  if (ctx.sprinting && inp.ads) out.cancelSprint = true;
  a.ads = mdef ? stepAds(a.ads, !!inp.ads && adsAllowed, adsInS(mdef, main!.mods), adsOutS(mdef, main!.mods), dtA) : stepAds(a.ads, false, 0.1, 0.1, dtA);

  // ---- recoil decay, sway, aim direction
  stepRecoil(a.recoil, dt);
  const hot = main?.hotUntil ? T.HOT_BARREL_SWAY_MULT : 1;
  const sw = stepSway(
    a.sway,
    mdef ?? ({ sway: null } as never),
    main?.mods ?? {},
    {
      ads: a.ads,
      steady: !!inp.steady,
      crouched: !!ctx.crouched,
      longGun: !!mdef && (main!.mods.handedness_override ?? mdef.handedness) === 'two_handed',
      stamina: ctx.stamina ?? 1,
      woundMult: ctx.woundSwayMult ?? 1,
      extraMult: a.swayExtra * hot * (ctx.gilded?.swayMult ?? 1),
      mount: ctx.mount ?? null,
      nearMisses: inp.nearMisses ?? 0,
    },
    dt,
  );
  const offP = a.recoil.pitch + sw.pitch;
  const offY = a.recoil.yaw + sw.yaw;
  const aimDir = dirFromAngles(ctx.lookYaw + offY * DEG, ctx.lookPitch + offP * DEG);
  out.aimDir = aimDir;
  out.aimOffset = { pitch: offP, yaw: offY };

  // ---- quick melee (any weapon; cancels reloads)
  let interrupt: WeaponInput['interrupt'] | undefined;
  if (inp.quickMelee && a.quickMelee < 0 && main && main.carry === 'ready' && mdef!.action_type !== 'melee') {
    a.quickMelee = T.QUICK_MELEE_TOTAL_S;
    a.quickMeleeT = 0;
    interrupt = 'melee';
  }
  if (inp.mountChange) interrupt = 'mount';
  if (a.quickMelee >= 0) {
    a.quickMeleeT += dtA;
    const t = a.quickMeleeT / T.QUICK_MELEE_TOTAL_S;
    if (t >= 0.25 && t <= 0.55) {
      const sw2: MeleeSwing = { heavy: false, chainIndex: 0, damage: T.QUICK_MELEE_DAMAGE, reach_m: 1.0, stagger: 0.5, progress: (t - 0.25) / 0.3, quick: true };
      if (main?.mods.quick_melee_stagger_s) sw2.staggerTarget_s = main.mods.quick_melee_stagger_s;
      out.melee.push(sw2);
    }
    if (a.quickMeleeT >= T.QUICK_MELEE_TOTAL_S) a.quickMelee = -1;
  }
  const meleeBusy = a.quickMelee >= 0;

  // ---- dual reload sequencing (left first, then right)
  let reloadMain = !!inp.reloadPressed;
  let reloadOff = false;
  if (dual && inp.reloadPressed) {
    reloadMain = false;
    reloadOff = true;
    a.dualReload = 'right';
  }
  if (dual && (inp.firePressed || inp.altPressed)) a.dualReload = null;

  const baseEnv = (hand: 'left' | 'right' | null): SpreadEnv => ({
    ads: a.ads,
    move: ctx.move ?? 'standing',
    crouched: !!ctx.crouched,
    mount: ctx.mount ?? null,
    dual: hand,
    focus: dual && !!inp.ads,
    wet: !!ctx.wet,
    blindFire: !!ctx.blindFire,
    armWound: !!ctx.armWound,
  });

  const stepOne = (slot: HolsterSlot, w: WeaponState, wi: WeaponInput, hand: 'left' | 'right' | null): WeaponStepOutput => {
    const d = drawNow[slot];
    if (d) {
      wi.draw = true;
      if (d.drawFire) wi.drawFire = true;
    }
    const isScabbard = slot === 'scabbard_a' || slot === 'scabbard_b';
    const def = cat.weapons[w.defId]!;
    const drawOverride = d?.dual ? T.DUAL_DRAW_S : ctx.mount && (isScabbard || def.slot === 'long') ? MOUNTED_LONG_DRAW_S * m1(w.mods.draw_time_mult) : undefined;
    const delay = d ? d.delay / scale : 0;
    let o: WeaponStepOutput;
    const wctx = {
      catalog: cat,
      rng: ctx.rng,
      supply,
      shooter: ctx.shooter ?? 'player',
      origin: ctx.eye,
      dir: aimDir,
      env: baseEnv(hand),
      settings: ctx.settings ?? {},
      sprinting: !!ctx.sprinting,
      mounted: !!ctx.mount,
      speed_mps: ctx.speed_mps ?? 0,
      outOfCombat: !!ctx.outOfCombat,
      ...(ctx.gilded ? { gilded: ctx.gilded } : {}),
      ...(drawOverride !== undefined ? { drawOverride_s: drawOverride } : {}),
      ...(ctx.bus ? { bus: ctx.bus } : {}),
    };
    if (delay > 0 && delay < dt) {
      // the draw starts part-way through this step (exact swap overlap timing)
      o = stepWeapon(w, wi, dt - delay, wctx);
      for (const s of o.shots) s.tOffset_s += delay;
      for (const c of o.cues) c.tOffset_s += delay;
    } else o = stepWeapon(w, wi, dt, wctx);
    for (const c of o.cues) out.cues.push({ ...c, slot });
    for (const e of o.events) out.events.push({ ...e, slot });
    out.shots.push(...o.shots);
    out.recoil.push(...o.recoil);
    out.melee.push(...o.melee);
    if (o.cancelSprint) out.cancelSprint = true;
    if (o.valetConsumed) out.valetConsumed = true;
    if (o.blocking) out.blocking = true;
    out.moveSpeedMult = Math.min(out.moveSpeedMult, o.moveSpeedMult);
    return o;
  };

  const common = (): WeaponInput => ({
    fire: false,
    ads: !!inp.ads,
    ...(interrupt ? { interrupt } : {}),
  });

  // leaving weapons: keep holstering
  for (const s of [...a.leaving]) {
    const w = a.loadout.slots[s];
    if (!w) continue;
    const wi = common();
    if (holster[s]) wi.holster = true;
    stepOne(s, w, wi, null);
    if (w.carry === 'holstered') a.leaving = a.leaving.filter((x) => x !== s);
  }

  if (main && a.main) {
    const wi: WeaponInput = {
      ...common(),
      fire: !meleeBusy && inp.fire,
      firePressed: !meleeBusy && !!inp.firePressed,
      alt: dual ? false : !!inp.alt,
      altPressed: dual ? false : !!inp.altPressed,
      reload: !!inp.reload,
      reloadPressed: reloadMain,
      altReloadPressed: !!inp.altReloadPressed,
      cockPressed: !!inp.cockPressed,
      interactPressed: !!inp.interactPressed,
      ...(inp.lasso ? { lasso: inp.lasso } : {}),
    };
    out.main = stepOne(a.main, main, wi, dual ? 'right' : null);
    if (out.main.requestSwitchBack && a.last) a.pending = { slot: a.last, drawFire: false };
  }
  if (off && a.off) {
    const wi: WeaponInput = {
      ...common(),
      fire: !meleeBusy && !!inp.alt,
      firePressed: !meleeBusy && !!inp.altPressed,
      reloadPressed: reloadOff,
    };
    out.off = stepOne(a.off, off, wi, 'left');
    if (a.dualReload === 'right' && out.off.events.some((e) => e.type === 'reload_finished') && !off.reloading) {
      a.dualReload = null;
      // right gun next, in the same step if possible on the next frame
      main!.reloadBufUntil = main!.clock + T.INPUT_BUFFER_RELOAD_S;
    }
  }
  // everything else on the belt: holster timers (spare cylinder / tube / block refills)
  for (const [s, w] of Object.entries(a.loadout.slots) as [HolsterSlot, WeaponState][]) {
    if (!w || s === a.main || s === a.off || a.leaving.includes(s)) continue;
    stepOne(s, w, { fire: false }, null);
  }

  // ---- apply kicks (E.1)
  let residualP = 0;
  let residualY = 0;
  for (const r of out.recoil) {
    const res = applyKick(a.recoil, r.pitch_deg, r.yaw_deg, r.recovery_frac, r.recovery_time_s, ctx.gilded?.recoveryMult ?? 1);
    residualP += res.pitch;
    residualY += res.yaw;
    a.recoil.trauma = Math.min(1, a.recoil.trauma + r.trauma);
    a.recoil.fovPunch = Math.max(a.recoil.fovPunch, r.fov_punch_deg);
    a.recoil.visualKick = Math.max(a.recoil.visualKick, r.visual_kick_m);
  }
  out.lookDelta = { pitch: residualP, yaw: residualY };
  a.swayExtra = (out.main?.swayMult ?? 1) * (out.off?.swayMult ?? 1);

  // ---- camera numbers
  out.ads = a.ads;
  const hip = ctx.hipVfov ?? T.FOV_HIP_V;
  out.fovV = mdef ? currentFovV(mdef, main!.mods, mdef.action_type === 'melee' ? 0 : a.ads, hip, dual && !!inp.ads) : hip;
  out.sensMult = fovSensitivityMult(out.fovV, hip, a.ads > 0.5 ? ctx.userAdsSens ?? 1 : 1);
  out.shakeDeg = shakeDeg(a.recoil.trauma, !!ctx.thirdPerson);
  out.fovPunchDeg = a.recoil.fovPunch * (ctx.thirdPerson ? T.TP_SHAKE_MULT : 1);
  out.visualKick_m = a.recoil.visualKick;
  if (out.main) out.main.pose.visualKick_m = a.recoil.visualKick;
  if (out.off) out.off.pose.visualKick_m = a.recoil.visualKick;
  if (mdef && a.ads > 0) out.moveSpeedMult = Math.min(out.moveSpeedMult, m1(main!.mods.ads_move_speed_mult) === 1 ? 1 : m1(main!.mods.ads_move_speed_mult));
  return out;
}

function holsterDur(cat: Catalog, w: WeaponState): number {
  const def = cat.weapons[w.defId]!;
  return def.action_type === 'crank_gun' ? T.CRANK_DISMOUNT_S : def.timings.holster_s;
}
