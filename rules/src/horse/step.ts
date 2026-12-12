/**
 * stepHorse: the one per-frame entry point. Sub-steps at ≤ 1/60 s, runs fear, rider timers, the brain (when
 * unridden), locomotion, animation, health, care and bond, then returns the readable output and cues.
 */
import { clamp, wrapAngle, DEG, SIM_DT, GAME_SECONDS_PER_REAL_SECOND } from '../core';
import type { HorseState } from './state';
import type { HorseContext, HorseCue, HorseInput, HorseOutput } from './types';
import { emptyInput } from './types';
import { neutralTack, type TackEffects } from './tack';
import { derive, gaitSpeed, type Derived } from './derive';
import { HORSE_TUNABLES, GAIT_RANK, type HorseTunables } from './tunables';
import { addOwnShot, addStimulus, defaultFactors, stepFear, newFear, type FearFactors } from './fear';
import { abuse, awardBond, careFromTime, careFromTravel, newBond, newCare, newInjuries, rollDay, visitRegion } from './bond';
import { brainInput, setMode } from './brain';
import { interpretInput, stepLocomotion, startAction, throwRider, hpBand, type Env, type Intent } from './locomotion';
import { advanceAnim, mountSway } from './anim';
import { fwd, right, yawOf } from './geom';
import { emitCues } from './events';
import type { TreatId } from './ports';
import type { TackLoadout } from './tack';

export interface CreateHorseOptions {
  id: string;
  pos?: { x: number; y: number; z: number };
  heading?: number;
  owned?: boolean;
  bondXp?: number;
  seed?: number;
  favouriteTreat?: TreatId | null;
  tack?: TackLoadout;
  /** Stats are needed to fill HP and stamina to their maxima. */
  derived?: Derived;
}

export function createHorse(o: CreateHorseOptions): HorseState {
  const pos = o.pos ?? { x: 0, y: 0, z: 0 };
  const heading = o.heading ?? 0;
  const hpMax = o.derived?.hpMax ?? 280;
  const sMax = o.derived?.sMax ?? 150;
  return {
    version: 1,
    id: o.id,
    owned: o.owned ?? true,
    t: 0,
    rng: (o.seed ?? 1) >>> 0,
    pos: { ...pos },
    heading,
    yawRate: 0,
    speed: 0,
    velYaw: heading,
    lateral: 0,
    vy: 0,
    grounded: true,
    aLong: 0,
    selectedGait: 'halt',
    gait: 'halt',
    cruise: false,
    pushHeldT: 0,
    steerRamp: 0,
    course: heading,
    forwardHoldT: 0,
    forcedDrop: false,
    jumpedId: null,
    jumpedT: -99,
    jumpBufferT: 0,
    reverseHeldT: 0,
    ambleEnabled: false,
    skidT: 0,
    skidCooldown: 0,
    action: { kind: 'none', t: 0, dur: 0 },
    runUp: 10,
    avoidOffset: 0,
    avoidOverrideT: 0,
    avoidOverrideId: null,
    avoidBlocked: false,
    brokenSoft: [],
    trampled: {},
    waterState: 'dry',
    swimZeroT: 0,
    slideBack: false,
    stamina: sMax,
    regenDelay: 0,
    windedT: 0,
    gallopLocked: false,
    pushLocked: false,
    hp: hpMax,
    injuries: newInjuries(),
    inCombatT: 0,
    fear: newFear(),
    bond: newBond(o.bondXp ?? 0),
    care: newCare(o.favouriteTreat ?? null),
    rider: { phase: 'none', variant: null, side: null, t: 0, dur: 0, thrownT: 0, thrownFastGetUp: false, riderMassKg: 80 },
    brain: { mode: 'waiting', target: null, anchor: { ...pos }, t: 0, idleT: 0, whistleCooldown: 0, arrivalT: null, farGameS: 0, downedT: 0, cartedT: 0, weave: 0, driftN: 0 },
    cargo: { longGuns: [], inventoryKg: 0, stowed: null, wet: false },
    anim: {
      phase: 0,
      gait: 'halt',
      pending: null,
      blend: 1,
      prevGait: 'halt',
      strideHz: 0,
      lead: 'right',
      pendingLead: null,
      turnHoldT: 0,
      turnSign: 0,
      lean: 0,
      pitch: 0,
      riderLean: 0,
      springY: 0,
      springV: 0,
      earL: 0,
      earR: 0,
      nextSwish: 5,
      nextBlink: 4,
      nextShift: 8,
      nextTwitch: 10,
      swishT: 0,
      blinkT: 0,
      shiftT: 0,
      cockedHind: null,
      shiverT: 0,
      soundT: 99,
      soundYaw: 0,
      postGallopT: 99,
      legPhase: [0, 0, 0, 0],
    },
    tack: { ...(o.tack ?? {}) },
    odo: { total: 0, fast: 0 },
    lastCollisionT: -99,
    contactId: null,
    roadFollow: false,
    cinematic: false,
    cinematicRecover: false,
    lastStamina: sMax,
    annoyedT: 0,
    heldBy: null,
    boardedAt: null,
  };
}

/** Deep copy of plain-data state. */
export function cloneHorse(h: HorseState): HorseState {
  return JSON.parse(JSON.stringify(h)) as HorseState;
}

export interface HorseStepResult {
  state: HorseState;
  out: HorseOutput;
}

/** Pure step: returns a new state; the input state is untouched. */
export function stepHorse(state: HorseState, input: HorseInput, dt: number, ctx: HorseContext): HorseStepResult {
  const h = cloneHorse(state);
  const out = stepHorseInPlace(h, input, dt, ctx);
  return { state: h, out };
}

/** Same as stepHorse but mutates `h` (cheaper; for many horses). */
export function stepHorseInPlace(h: HorseState, input: HorseInput, dt: number, ctx: HorseContext): HorseOutput {
  const tun = ctx.tunables ?? HORSE_TUNABLES;
  const n = Math.max(1, Math.ceil(dt / SIM_DT - 1e-9));
  const sub = dt / n;
  const cues: HorseCue[] = [];
  const s0 = h.stamina;
  for (let i = 0; i < n; i++) {
    const inp = i === 0 ? input : withoutEdges(input);
    subStep(h, inp, sub, ctx, cues, tun, i === 0, dt);
  }
  const tack = ctx.tack ?? neutralTack();
  const d = derive(ctx.stats, tack, h.care, h.bond.level, tun);
  const out = buildOutput(h, d, tack, tun, cues, s0, dt);
  h.lastStamina = h.stamina;
  if (h.action.kind !== 'refuse') h.heldBy = null;
  emitCues(ctx.bus, h.id, cues);
  ctx.bus?.emit('horse.tick_state', {
    uid: h.id,
    gait: out.gait,
    mount_sway: out.mountSway,
    stride_phase: out.stridePhase,
    stride_hz: out.strideHz,
    suspension: out.suspension,
    airborne: out.airborne,
    yaw_rate_dps: (out.yawRate * 180) / Math.PI,
  });
  return out;
}

/** Edge inputs fire on the first sub-step only, so batching never repeats a press. */
export function withoutEdges(inp: HorseInput): HorseInput {
  return { ...inp, gaitUp: false, gaitDown: false, jump: false, holdOn: false, cruiseToggle: false };
}

function fearFactors(h: HorseState, d: Derived, ctx: HorseContext, tack: TackEffects): FearFactors {
  const st = ctx.stats;
  return defaultFactors({
    kTemp: d.kTemp,
    bondLevel: h.bond.level,
    tackMult: tack.spookFearMult,
    peripheralMult: tack.peripheralFearMult,
    isNight: !!ctx.isNight,
    owlEye: !!st.special.owl_eye,
    nightFearMult: st.night_fear_mult ?? 1,
    speciesMult: st.species_mods?.fear_mult ?? 1,
    gunfireMult: st.special.stoneheart ? 0.4 : 1,
    slow: GAIT_RANK[h.anim.gait] <= GAIT_RANK.walk,
  });
}

function subStep(h: HorseState, inp: HorseInput, dt: number, ctx: HorseContext, cues: HorseCue[], tun: HorseTunables, first: boolean, frameDt: number): void {
  const tack = ctx.tack ?? neutralTack();
  const stats = ctx.stats;
  const d = derive(stats, tack, h.care, h.bond.level, tun);
  h.t += dt;
  const levelUp = (from: number, to: number) => cues.push({ type: 'bond_level_up', from, to });
  const ridden = h.rider.phase === 'mounted';
  const env: Env = { stats, tack, tun, d, terrain: ctx.terrain, ctx, cues, bond: h.bond.level, ridden, ai: !ridden };
  const mode = h.brain.mode;
  const alive = mode !== 'dead' && mode !== 'carted' && mode !== 'stabled';
  rollDay(h.bond, ctx.gameTime);

  // ---- carted / stabled / dead horses only tick timers
  if (!alive || mode === 'downed') {
    downedTick(h, ctx, dt, cues, tun);
    careFromTime(h, ctx.gameTime, mode === 'stabled' || mode === 'carted', mode === 'stabled', cues, tun);
    return;
  }

  // ---- damage
  if (first && ctx.hits?.length) {
    for (const hit of ctx.hits) {
      const before = h.hp;
      h.hp = Math.max(0, h.hp - hit.amount);
      h.inCombatT = 10;
      if (hit.amount >= tun.hp.bleedFrac * d.hpMax && !h.injuries.bleeding) {
        h.injuries.bleeding = true;
        cues.push({ type: 'injury', injury: 'bleeding' });
      }
      if (hit.kind === 'bite') addStimulus(h.fear, 'bitten', 0, fearFactors(h, d, ctx, tack), h.t, {}, tun);
      if (hit.byOwner) {
        const r = abuse(h, 30, tun);
        cues.push({ type: 'abuse', reason: 'shot_own_horse', xpLost: 30 });
        if (r.to < r.from) cues.push({ type: 'bond_level_up', from: r.from, to: r.to });
      }
      // a single hit of ≥ 50% HP at canter or faster throws the rider (§b.7.8)
      if (ridden && hit.amount >= tun.rider.bigHitFrac * d.hpMax && GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter) throwRider(h, env, 'big_hit');
      // every lock can be interrupted by damage
      if (h.rider.phase === 'mounting' || h.rider.phase === 'dismounting') {
        h.rider.phase = 'none';
        h.rider.variant = null;
        cues.push({ type: 'mount_interrupted' });
        setMode(h, 'waiting');
      }
      void before;
    }
  }
  if (first && ctx.lassoed && ridden) throwRider(h, env, 'lassoed');
  if (first && (ctx.snakebite ?? false) && h.injuries.snakebiteGameS <= 0) {
    h.injuries.snakebiteGameS = 600;
    cues.push({ type: 'injury', injury: 'snakebite' });
  }

  // ---- fear stimuli
  const ff = fearFactors(h, d, ctx, tack);
  const fearBefore = h.fear.value;
  if (first) {
    for (const st of ctx.stimuli ?? []) {
      const dist = st.pos ? Math.hypot(st.pos.x - h.pos.x, st.pos.z - h.pos.z) : 0;
      addStimulus(h.fear, st.id, dist, ff, h.t, { dt: frameDt, predator: st.predator, peripheral: st.peripheral, source: st.pos ? { x: st.pos.x, z: st.pos.z } : undefined }, tun);
      if (st.pos) {
        h.anim.soundT = 0;
        h.anim.soundYaw = wrapAngle(yawOf(st.pos.x - h.pos.x, st.pos.z - h.pos.z) - h.heading);
      }
    }
    for (let i = 0; i < (ctx.riderShots ?? 0); i++) if (ridden) addOwnShot(h.fear, ff, h.t, tun);
  }
  const bolting = h.action.kind === 'bolt';
  const playerNear = ctx.player ? Math.hypot(ctx.player.pos.x - h.pos.x, ctx.player.pos.z - h.pos.z) < 3 : false;
  const calmXp = stepFear(h.fear, dt, inp.calm && (ridden || playerNear), h.bond.level, tack.calmRateMult, bolting, tun);
  if (calmXp) awardBond(h, 'calm', tun.bond.calmXp, stats, tack, ctx.gameTime, cues, tun, levelUp);
  if (h.fear.boltRecovered) {
    h.fear.boltRecovered = false;
    awardBond(h, 'danger', tun.bond.dangerXp, stats, tack, ctx.gameTime, cues, tun, levelUp);
  }
  fearResponse(h, env, inp, fearBefore, dt, tun);

  // ---- rider timers
  riderTimers(h, env, dt, tun);

  // ---- choose the controlling input
  const nowRidden = h.rider.phase === 'mounted';
  env.ridden = nowRidden;
  env.ai = !nowRidden;
  let intent: Intent;
  let effInput: HorseInput = inp;
  if (nowRidden) {
    intent = interpretInput(h, inp, dt, env);
    roadAndCinematic(h, inp, intent, env, dt);
  } else if (h.rider.phase === 'mounting' && h.rider.variant === 'running') {
    // the horse keeps its speed and heading through a running mount
    effInput = { ...emptyInput(), moveHeld: true, gait: h.selectedGait === 'halt' ? 'walk' : h.selectedGait, desiredHeading: h.heading };
    intent = interpretInput(h, effInput, dt, env);
  } else if (h.rider.phase === 'mounting' || h.rider.phase === 'dismounting') {
    effInput = h.rider.variant === 'bail_out' ? { ...emptyInput(), moveHeld: false } : emptyInput();
    intent = interpretInput(h, effInput, dt, env);
  } else {
    effInput = brainInput(h, ctx, d, dt, cues, tun);
    intent = interpretInput(h, effInput, dt, env);
  }

  // ---- locomotion and animation
  const odo0 = h.odo.total;
  const fast0 = h.odo.fast;
  stepLocomotion(h, intent, effInput, dt, env);
  advanceAnim(h, d, dt, ctx.terrain, cues, tun, nowRidden);
  h.annoyedT = Math.max(0, h.annoyedT - dt);

  // ---- health
  if (h.injuries.bleeding) h.hp = Math.max(0, h.hp - tun.hp.bleedPerS * dt);
  h.inCombatT = Math.max(0, h.inCombatT - dt);
  if (!ctx.combatActive && h.inCombatT <= 0 && h.hp > 0 && h.hp < tun.hp.regenCap * d.hpMax && !h.injuries.bleeding)
    h.hp = Math.min(tun.hp.regenCap * d.hpMax, h.hp + tun.hp.regen * tack.healthRegenMult * dt);
  if (h.hp <= 0) goDown(h, env, ctx, cues);

  // ---- care, energy, bond from travel
  const moved = h.odo.total - odo0;
  const fastM = h.odo.fast - fast0;
  if (moved > 0) {
    const g = ctx.terrain.sample(h.pos.x, h.pos.z);
    const shod = !!tack.shoesId && tack.shoesId !== 'shoes_barefoot';
    const lifeBefore = h.care.shoeKm;
    careFromTravel(h, moved, g.surface === 'stone' || g.surface === 'rail_ballast', g.surface === 'mud' || g.surface === 'mud_deep', shod, stats, tack, tun);
    if (shod && tack.shoeWearLifeKm !== null && lifeBefore < tack.shoeWearLifeKm && h.care.shoeKm >= tack.shoeWearLifeKm) cues.push({ type: 'injury', injury: 'thrown_shoe' });
    h.care.energy = clamp(h.care.energy - (tun.stamina.energyPerKmFast * fastM) / 1000, 0, 1);
    if (nowRidden && !h.cinematic) {
      h.bond.rideMetres += moved * (h.cruise || h.roadFollow ? 0.5 : 1);
      while (h.bond.rideMetres >= tun.bond.rideMetresPerXp) {
        h.bond.rideMetres -= tun.bond.rideMetresPerXp;
        awardBond(h, 'ride', 1, stats, tack, ctx.gameTime, cues, tun, levelUp);
      }
    }
  }
  if (h.waterState === 'swim') h.care.cleanliness = clamp(h.care.cleanliness - 5 * dt, 30, 100);
  if (nowRidden && ctx.region) visitRegion(h, ctx.region, stats, tack, ctx.gameTime, tun, levelUp);
  const resting = h.brain.mode === 'hitched';
  const { starvingAbuse } = careFromTime(h, ctx.gameTime, resting, false, cues, tun);
  if (starvingAbuse) {
    abuse(h, 50, tun);
    cues.push({ type: 'abuse', reason: 'starved', xpLost: 50 });
  }
  if (h.bond.forcedDropsToday >= 3) {
    h.bond.forcedDropsToday = -1e6; // once per game day; the daily reset sets it back to 0
    abuse(h, 30, tun);
    cues.push({ type: 'abuse', reason: 'forced_drops', xpLost: 30 });
  }
}

/** §d.4 ridden responses and §d.7 riderless flight. */
function fearResponse(h: HorseState, env: Env, inp: HorseInput, before: number, dt: number, tun: HorseTunables): void {
  const f = h.fear;
  const v = f.value;
  const ridden = h.rider.phase === 'mounted';
  if (f.value > tun.fear.snort && before <= tun.fear.snort) env.cues.push({ type: 'snort' });
  // tell window for the fear throw
  if (f.tellT > 0) {
    if (inp.holdOn || inp.jump) f.holdOnPressed = true;
    f.tellT -= dt;
    if (f.tellT <= 0) {
      f.tellT = 0;
      if (!f.holdOnPressed && ridden && env.d.throwResist < tun.rider.rearSeverity) throwRider(h, env, 'fear');
    }
  }
  if (!ridden) {
    // riderless: flee 60 to 120 m past 40
    const m = h.brain.mode;
    if (v > tun.fear.flee && before <= tun.fear.flee && (m === 'waiting' || m === 'grazing' || m === 'following' || m === 'idle' || m === 'called' || m === 'sheltering')) {
      setMode(h, 'fleeing');
      h.brain.target = null;
      env.cues.push({ type: 'spooked', level: 'flee', fear: v });
    }
    kickPredators(h, env, tun);
    return;
  }
  const act = h.action.kind;
  const busy = act === 'jump' || act === 'drop' || act === 'crash' || act === 'fall' || !h.grounded;
  if (busy) return;
  if (v >= tun.fear.rear && before < tun.fear.rear && act !== 'rear' && act !== 'bolt') {
    startAction(h, 'rear', tun.fear.rearS);
    h.cruise = false;
    env.cues.push({ type: 'spooked', level: 'rear', fear: v });
  } else if (v >= tun.fear.startle && before < tun.fear.startle && act === 'none') {
    // 0.3 s hop sideways, away from the source
    const src = f.source;
    let sgn = 1;
    if (src) {
      const r = right(h.heading);
      sgn = (h.pos.x - src.x) * r.x + (h.pos.z - src.z) * r.z >= 0 ? 1 : -1;
    }
    startAction(h, 'startle', tun.fear.startleS);
    h.lateral = (sgn * tun.fear.startleHop) / tun.fear.startleS;
    if (h.cruise) {
      h.cruise = false;
      env.cues.push({ type: 'cruise', on: false });
    }
    env.cues.push({ type: 'spooked', level: 'startle', fear: v });
  }
  // fear 100 with a bond 0 or 1 rider: 0.8 s tell (ears pinned, head toss), then a throw unless Hold On
  if (v >= tun.fear.throwAt - 1e-9 && before < tun.fear.throwAt - 1e-9 && env.bond <= 1 && f.tellT <= 0) {
    f.tellT = tun.rider.tellS;
    f.holdOnPressed = false;
    env.cues.push({ type: 'tell', window: tun.rider.tellS });
  }
  kickPredators(h, env, tun);
}

function kickPredators(h: HorseState, env: Env, tun: HorseTunables): void {
  if (h.fear.value >= tun.fear.rear || h.fear.kickCooldown > 0) return;
  for (const t of env.ctx.threats ?? []) {
    if (t.kind !== 'predator' && t.kind !== 'wolf') continue;
    if (Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z) <= tun.fear.kickRange) {
      h.fear.kickCooldown = tun.fear.kickCooldown;
      env.cues.push({ type: 'kick', target: t.id, damage: tun.fear.kickDamage });
      break;
    }
  }
}

function riderTimers(h: HorseState, env: Env, dt: number, tun: HorseTunables): void {
  const r = h.rider;
  if (r.phase === 'mounting' || r.phase === 'dismounting') {
    r.t += dt;
    if (r.t >= r.dur) {
      const variant = r.variant!;
      if (r.phase === 'mounting') {
        r.phase = 'mounted';
        setMode(h, 'ridden');
        if (h.bond.level === 0) h.annoyedT = 3;
        env.cues.push({ type: 'mounted', variant });
      } else {
        r.phase = 'none';
        r.variant = null;
        setMode(h, 'waiting');
        env.cues.push({ type: 'dismounted', variant });
      }
    }
  } else if (r.phase === 'thrown') {
    r.thrownT += dt;
    if (r.thrownT >= tun.rider.controlCapS) {
      r.phase = 'none';
    }
    if (h.brain.mode === 'ridden') {
      setMode(h, 'returning');
    }
  }
}

function goDown(h: HorseState, env: Env, _ctx: HorseContext, cues: HorseCue[]): void {
  const m = h.brain.mode;
  if (m === 'downed' || m === 'dead' || m === 'carted') return;
  if (h.rider.phase === 'mounted' || h.rider.phase === 'mounting') throwRider(h, env, 'downed');
  h.speed = 0;
  h.cruise = false;
  // Owned horses are downed, never killed, in the first version (coordinator ruling; Hardcore Horses is deferred).
  if (h.owned) {
    setMode(h, 'downed');
    h.brain.downedT = env.tun.downed.windowS;
    cues.push({ type: 'downed' });
  } else {
    setMode(h, 'dead');
    cues.push({ type: 'dead' });
  }
}

function downedTick(h: HorseState, ctx: HorseContext, dt: number, cues: HorseCue[], tun: HorseTunables): void {
  const b = h.brain;
  if (b.mode === 'downed') {
    b.downedT -= dt;
    const far = ctx.player ? Math.hypot(ctx.player.pos.x - h.pos.x, ctx.player.pos.z - h.pos.z) > tun.downed.leaveM : false;
    if (b.downedT <= 0 || far) {
      setMode(h, 'carted');
      b.cartedT = tun.downed.cartedFetchS;
      cues.push({ type: 'carted' });
    }
  } else if (b.mode === 'carted') {
    b.cartedT = Math.max(0, b.cartedT - dt);
  }
  void GAME_SECONDS_PER_REAL_SECOND;
}

/** Road follow assist and cinematic travel (§b.9). Modifies the intent. */
function roadAndCinematic(h: HorseState, inp: HorseInput, intent: Intent, env: Env, dt: number): void {
  const { tun, ctx, d } = env;
  const wasRoad = h.roadFollow;
  const wasCine = h.cinematic;
  h.roadFollow = false;
  // cinematic: needs a waypoint and the road network within 30 m; cancels on any movement input, fear > 30, combat
  if (inp.cinematic && ctx.waypoint && ctx.roads) {
    const cancel = inp.moveHeld || Math.abs(inp.steer) > 0.1 || inp.brake || h.fear.value > tun.road.cinematicFearCancel || !!ctx.combatActive;
    const near = ctx.roads.nearest(h.pos.x, h.pos.z, h.heading, 30, ctx.waypoint);
    if (cancel || !near) {
      if (wasCine) env.cues.push({ type: 'cinematic', on: false, reason: cancel ? 'input' : 'no_road' });
      h.cinematic = false;
    } else h.cinematic = true;
  } else {
    if (wasCine) env.cues.push({ type: 'cinematic', on: false, reason: 'released' });
    h.cinematic = false;
  }
  if (h.cinematic) {
    const frac = h.stamina / Math.max(1, d.sMax);
    if (frac <= tun.road.cinematicGallopTo) h.cinematicRecover = true;
    if (frac >= tun.road.cinematicCanterTo) h.cinematicRecover = false;
    intent.gait = h.cinematicRecover ? 'canter' : 'gallop';
    intent.forward = true;
  }
  if ((!h.cruise && !h.cinematic) || !ctx.roads) {
    if (wasRoad) env.cues.push({ type: 'road_follow', on: false });
    return;
  }
  const road = ctx.roads.nearest(h.pos.x, h.pos.z, h.heading, tun.road.captureM + (h.cinematic ? 22 : 0), ctx.waypoint ?? null);
  if (!road) {
    if (wasRoad) env.cues.push({ type: 'road_follow', on: false });
    return;
  }
  const headErr = wrapAngle(road.tangentYaw - h.heading);
  const r = right(road.tangentYaw);
  const lat = (h.pos.x - road.point.x) * r.x + (h.pos.z - road.point.z) * r.z - (road.laneOffset ?? 0);
  if (!h.cinematic && (Math.abs(lat) > tun.road.captureM || Math.abs(headErr) > tun.road.captureDeg * DEG)) {
    if (wasRoad) env.cues.push({ type: 'road_follow', on: false });
    return;
  }
  h.roadFollow = true;
  if (!wasRoad) env.cues.push({ type: 'road_follow', on: true });
  const band = h.anim.gait;
  const omegaMax = (tun.omegaMaxDeg[band] ?? 55) * DEG * d.handling;
  const omegaAssist = clamp(-tun.road.latGain * lat + tun.road.headGain * headErr, -omegaMax, omegaMax);
  // player input always wins smoothly
  let playerMag = 0;
  let omegaPlayer = 0;
  if (inp.steerMode === 'rein' || inp.aiming) {
    playerMag = clamp(Math.abs(inp.steer), 0, 1);
    omegaPlayer = inp.steer * omegaMax;
  } else if (inp.desiredHeading !== null && inp.moveHeld) {
    const err = wrapAngle(inp.desiredHeading - h.heading);
    playerMag = clamp(Math.abs(err) / (45 * DEG), 0, 1);
    omegaPlayer = clamp(tun.headingGain * err, -omegaMax, omegaMax);
  }
  const omega = omegaAssist + (omegaPlayer - omegaAssist) * playerMag;
  intent.targetYaw = null;
  intent.steer = omegaMax > 0 ? omega / omegaMax : 0;
  intent.courseYaw = h.heading;
  // bend slowdown v ≤ sqrt(6 / curvature): applied by capping the gait's speed through a brake when faster
  if (road.curvature > 1e-4) {
    const vBend = Math.sqrt(tun.road.bendAccel / road.curvature);
    if (Math.abs(h.speed) > vBend + 0.2) intent.brake = true;
    else if (gaitSpeed(d, intent.gait, h.bond.level, tun) > vBend) {
      // pick the fastest gait under the bend speed
      const order = ['gallop', 'canter', 'trot', 'walk'] as const;
      for (const g of order) if (GAIT_RANK[g] <= GAIT_RANK[intent.gait] && gaitSpeed(d, g, h.bond.level, tun) <= vBend) {
        intent.gait = g;
        break;
      }
    }
  }
  void dt;
}

function buildOutput(h: HorseState, d: Derived, tack: TackEffects, tun: HorseTunables, cues: HorseCue[], s0: number, dt: number): HorseOutput {
  const f = fwd(h.velYaw);
  const r = right(h.heading);
  const vel = { x: f.x * h.speed + r.x * h.lateral, y: h.grounded ? 0 : h.vy, z: f.z * h.speed + r.z * h.lateral };
  const G = 1;
  const aMax = tun.gripBudget * G;
  const aLat = Math.abs(h.speed * h.yawRate);
  const gripUsage = Math.hypot(h.aLong, aLat) / aMax;
  const rate = (h.stamina - s0) / Math.max(dt, 1e-9);
  const drainState: HorseOutput['drainState'] = rate > 0.05 ? 'regen' : rate > -0.05 ? 'flat' : rate > -3 ? 'drain' : 'heavy';
  const suspension = !h.grounded || isSusp(h);
  return {
    pos: { ...h.pos },
    vel,
    heading: h.heading,
    yawRate: h.yawRate,
    speed: h.speed,
    lean: h.anim.lean,
    pitch: h.anim.pitch,
    riderLean: h.anim.riderLean,
    gait: h.anim.gait,
    selectedGait: h.selectedGait,
    action: h.action.kind,
    airborne: !h.grounded,
    stamina: h.stamina / Math.max(1, d.sMax),
    staminaMaxFrac: d.sMax / tun.stamina.refStaminaMax,
    winded: h.windedT > 0,
    drainState,
    gripUsage,
    skidding: h.skidT > 0,
    slipAngle: wrapAngle(h.heading - h.velYaw),
    hpFrac: h.hp / d.hpMax,
    hpBand: hpBand(h, d, tun),
    fear: h.fear.value,
    cruise: h.cruise,
    roadFollow: h.roadFollow,
    cinematic: h.cinematic,
    waterState: h.waterState,
    brainMode: h.brain.mode,
    mountSway: mountSway(h, h.bond.level, tun),
    strideHz: h.anim.strideHz,
    stridePhase: h.anim.phase,
    suspension,
    lead: h.anim.lead,
    cues,
  };
  void tack;
}

function isSusp(h: HorseState): boolean {
  const g = h.anim.gait;
  const p = h.anim.phase;
  if (g === 'canter') return p >= 0.75;
  if (g === 'gallop' || g === 'push') return p >= 0.72;
  if (g === 'trot') return (p >= 0.45 && p < 0.5) || p >= 0.95;
  return false;
}
