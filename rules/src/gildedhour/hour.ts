/**
 * The Gilded Hour (design/gunplay.md F; DECISIONS D12, D13, D14). Plain-data state, stepped in REAL time.
 * It slows the world, speeds the player relative to it, ticks the heirloom watch (the Tick), keeps the chain,
 * spends Nerve through the NervePool port, and at tier 5 bills the family account ("On the Account").
 * It never aims, marks, queues or bends anything: every shot is the player's.
 */
import type { Effect, EventBus } from '../core';
import { hashString } from '../core';
import type { NervePool } from './ports';
import * as T from './tuning';
import './events';

export type Tier = 1 | 2 | 3 | 4 | 5;

export interface GildedConfig {
  /** Highest unlocked tier (story flags; 1 from Chapter 1). */
  tier: Tier;
  preset: T.DifficultyPreset;
  /** Player override of the world scale, clamped to 0.30..0.70. */
  worldScaleOverride?: number;
  /** Story flag `global.on_the_account` (tier 5 billing needs it as well as tier 5). */
  onTheAccountUnlocked?: boolean;
  /** Region id for the Trail the account charge raises. */
  region?: string;
  /** Duels have their own slow phase (K.11): the Hour is disabled. */
  inDuel?: boolean;
  worldScaleTable?: Partial<Record<T.DifficultyPreset, number>>;
}

export interface GildedState {
  v: 1;
  active: boolean;
  /** Real seconds since activation. */
  tActive: number;
  cooldown: number;
  /** Real seconds since the last watch tick, and the current interval. */
  sinceTick: number;
  interval: number;
  chain: number;
  /** On-tick shots in flight awaiting their result: shot id → tell credit. */
  pending: string[];
  rewardsDoubled: boolean;
  finaleArmed: boolean;
  valetAvailable: boolean;
  nerveSpent: number;
  /** On the Account billing for this activation. */
  account: { t: number; billedC: number; fracC: number; seenReported: boolean; open: boolean } | null;
  tier: Tier;
}

export function createGildedHour(): GildedState {
  return { v: 1, active: false, tActive: 0, cooldown: 0, sinceTick: 0, interval: T.GH_TICK_S, chain: 0, pending: [], rewardsDoubled: false, finaleArmed: false, valetAvailable: false, nerveSpent: 0, account: null, tier: 1 };
}

export interface GildedInput {
  /** Toggle key pressed this step (Z / L3+R3 in controls.json). */
  togglePressed?: boolean;
  /** Tier 5: the player agrees to keep going on the account when Nerve hits 0 (default true when unlocked). */
  payOnAccount?: boolean;
  /** A gang member is within 30 m with line of sight (Cover's sight port answers this). */
  gangInView?: boolean;
  /** Shots fired by the player this step (weapons output), so the Hour can charge 4 Nerve each and judge the tick. */
  shots?: { id: string; onTick: boolean }[];
}

/** What the rest of the frame needs from the Hour this step. */
export interface GildedModifiers {
  active: boolean;
  /** Time scale for NPCs, projectiles, physics, smoke, animals. Projectiles already in flight simply slow down. */
  worldScale: number;
  /** Player weapon state machine and ADS: real dt × this (feed weapons as gilded.actionScale). */
  actionScale: number;
  /** Player locomotion: real dt × this. */
  moveScale: number;
  /** Gamepad max turn rate multiplier (camera and aim input stay in real time). */
  turnMult: number;
  /** Tick timing at the START of this step, real seconds. */
  tick: { since_s: number; until_s: number; window_s: number };
  offTickKickMult: number;
  swayMult: number;
  recoveryMult: number;
  valet: boolean;
  /** Draw every live projectile as a golden streak. */
  goldenStreaks: boolean;
  /** Billing the family account this step (Cover's ostentation tick reads it). */
  onTheAccount: boolean;
}

export interface GildedStepOutput {
  mods: GildedModifiers;
  /** The watch ticked during this step (audio click, reticle ring, 15 ms rumble), real offsets. */
  ticks: number[];
  effects: Effect[];
  started: boolean;
  ended: boolean;
  endReason?: 'toggle' | 'empty' | 'duel';
  /** Off-tick shots this step reset the chain. */
  chainBroken: boolean;
}

export function worldScaleFor(cfg: GildedConfig): number {
  if (cfg.worldScaleOverride !== undefined) return Math.min(T.GH_WORLD_SCALE_MAX, Math.max(T.GH_WORLD_SCALE_MIN, cfg.worldScaleOverride));
  return cfg.worldScaleTable?.[cfg.preset] ?? T.GH_WORLD_SCALE[cfg.preset];
}

export const tickWindowS = (cfg: GildedConfig): number => (cfg.preset === 'greenhorn' ? T.GH_TICK_WINDOW_GREENHORN_S : T.GH_TICK_WINDOW_S);
export const tickIntervalFor = (chain: number): number => Math.max(T.GH_TICK_MIN_S, T.GH_TICK_S - T.GH_TICK_STEP_S * Math.min(chain, 5));
/** F.1 drain per real second after t seconds active. */
export const drainRate = (t: number): number => T.GH_DRAIN_BASE * (1 + T.GH_DRAIN_RAMP * t);
/** Tier 5 billing rate (cents per second) after t seconds on the account: $2/s doubling every 2 s, cap $64/s. */
export const accountRateC = (t: number): number => Math.min(T.GH_ACCOUNT_CAP_C_PER_S, T.GH_ACCOUNT_START_C_PER_S * Math.pow(2, Math.floor(t / T.GH_ACCOUNT_DOUBLING_S + 1e-9)));

/** Modifiers to hand the weapons area (and locomotion, camera, ballistics) this step. */
export function gildedModifiers(s: GildedState, cfg: GildedConfig): GildedModifiers {
  const ws = s.active ? worldScaleFor(cfg) : 1;
  const t2 = s.active && s.tier >= 2;
  return {
    active: s.active,
    worldScale: ws,
    actionScale: s.active ? Math.min(1, T.GH_PLAYER_ACTION_K * ws) : 1,
    moveScale: s.active ? Math.min(1, T.GH_PLAYER_MOVE_K * ws) : 1,
    turnMult: s.active ? T.GH_TURN_MULT : 1,
    tick: s.active ? { since_s: s.sinceTick, until_s: s.interval - s.sinceTick, window_s: tickWindowS(cfg) } : { since_s: 99, until_s: 99, window_s: 0 },
    offTickKickMult: t2 ? T.GH_TIER2_OFFTICK_KICK_MULT : 1,
    swayMult: t2 ? T.GH_TIER2_SWAY_MULT : 1,
    recoveryMult: t2 ? T.GH_TIER2_RECOVERY_MULT : 1,
    valet: s.active && s.tier >= 3 && s.valetAvailable,
    goldenStreaks: s.active,
    onTheAccount: s.active && !!s.account?.open,
  };
}

/** Feed the weapons area: the subset it reads (kit.GildedWeaponMods plus arms' sway/recovery). */
export function weaponModifiers(m: GildedModifiers): { actionScale: number; tick?: { since_s: number; until_s: number; window_s: number }; offTickKickMult: number; valet: boolean; swayMult: number; recoveryMult: number } {
  return m.active
    ? { actionScale: m.actionScale, tick: m.tick, offTickKickMult: m.offTickKickMult, valet: m.valet, swayMult: m.swayMult, recoveryMult: m.recoveryMult }
    : { actionScale: 1, offTickKickMult: 1, valet: false, swayMult: 1, recoveryMult: 1 };
}

/** Is a moment `offset_s` real seconds into the step on the tick? */
export function isOnTick(m: GildedModifiers, offset_s = 0): boolean {
  if (!m.active) return false;
  return m.tick.since_s + offset_s <= m.tick.window_s + 1e-9 || m.tick.until_s - offset_s <= m.tick.window_s + 1e-9;
}

function end(s: GildedState, cfg: GildedConfig, out: GildedStepOutput, reason: 'toggle' | 'empty' | 'duel', bus?: EventBus): void {
  closeAccount(s, cfg, out);
  bus?.emit('gunplay.gilded_hour_end', { duration_s: s.tActive, nerve_spent: s.nerveSpent, reason, chain: s.chain });
  s.active = false;
  s.cooldown = T.GH_COOLDOWN_S;
  s.chain = 0;
  s.pending = [];
  s.finaleArmed = false;
  s.rewardsDoubled = false;
  out.ended = true;
  out.endReason = reason;
}

function closeAccount(s: GildedState, cfg: GildedConfig, out: GildedStepOutput): void {
  const a = s.account;
  if (!a || !a.open) return;
  a.open = false;
  // D13: an On the Account charge. Trail +20 + 1 per $10 (cover.json signet_credit trail_base / trail_per_1000c).
  const region = cfg.region ?? 'any';
  out.effects.push({ kind: 'trail', region, delta: 20 + Math.floor(a.billedC / 1000) });
  out.effects.push({ kind: 'custom', type: 'on_the_account', data: { source: 'gilded_hour', phase: 'close', total_c: a.billedC, duration_s: a.t, region } });
}

/**
 * Step the Hour by REAL dt. Spends drain and shot costs through `nerve`, emits Effects for the account,
 * and announces events on `bus`.
 */
export function stepGildedHour(s: GildedState, inp: GildedInput, dt: number, cfg: GildedConfig, nerve: NervePool, bus?: EventBus): GildedStepOutput {
  s.tier = cfg.tier;
  const out: GildedStepOutput = { mods: gildedModifiers(s, cfg), ticks: [], effects: [], started: false, ended: false, chainBroken: false };
  s.cooldown = Math.max(0, s.cooldown - dt);
  if (s.active && cfg.inDuel) end(s, cfg, out, 'duel', bus);
  if (inp.togglePressed) {
    if (s.active) end(s, cfg, out, 'toggle', bus);
    else if (s.cooldown <= 0 && !cfg.inDuel && nerve.value() >= T.GH_MIN_ENTER) {
      s.active = true;
      s.tActive = 0;
      s.sinceTick = 0;
      s.chain = 0;
      s.interval = tickIntervalFor(0);
      s.pending = [];
      s.rewardsDoubled = false;
      s.finaleArmed = false;
      s.valetAvailable = cfg.tier >= 3;
      s.nerveSpent = 0;
      s.account = null;
      out.started = true;
      bus?.emit('gunplay.gilded_hour_start', { tier: cfg.tier, world_scale: worldScaleFor(cfg) });
    }
  }
  // modifiers describe the step as it starts (after a toggle on this step)
  out.mods = gildedModifiers(s, cfg);
  if (!s.active) return out;

  // shots fired this step: 4 Nerve each; off-tick shots break the chain
  for (const sh of inp.shots ?? []) {
    s.nerveSpent += nerve.spend(T.GH_SHOT_COST, 'gilded_hour_shot');
    if (sh.onTick) s.pending.push(sh.id);
    else if (s.chain > 0 || !out.chainBroken) {
      const lost = s.chain;
      s.chain = 0;
      s.interval = tickIntervalFor(0);
      out.chainBroken = true;
      bus?.emit('gunplay.tick_missed', { shotId: sh.id, chain_lost: lost, reason: 'off_tick' });
    }
  }

  // drain, then the account
  const want = drainRate(s.tActive) * dt;
  const got = nerve.spend(want, 'gilded_hour');
  s.nerveSpent += got;
  const short = want - got > 1e-9;
  if (short) {
    const canPay = cfg.tier >= 5 && !!cfg.onTheAccountUnlocked && inp.payOnAccount !== false;
    if (!canPay) {
      end(s, cfg, out, 'empty', bus);
      out.mods = gildedModifiers(s, cfg);
      return out;
    }
    if (!s.account) {
      s.account = { t: 0, billedC: 0, fracC: 0, seenReported: false, open: true };
      // one ledger mark per activation (D13)
      out.effects.push({ kind: 'custom', type: 'on_the_account', data: { source: 'gilded_hour', phase: 'open', ledger_marks: 1, region: cfg.region ?? 'any' } });
    }
    const a = s.account;
    a.open = true;
    const c = accountRateC(a.t) * dt + a.fracC;
    const whole = Math.floor(c);
    a.fracC = c - whole;
    a.t += dt;
    if (whole > 0) {
      a.billedC += whole;
      // the family is billed, not the wallet (D13): fortune_drawn rises; economy/cover apply it
      out.effects.push({ kind: 'custom', type: 'on_the_account', data: { source: 'gilded_hour', phase: 'charge', cents: whole, total_c: a.billedC, region: cfg.region ?? 'any' } });
    }
    if (inp.gangInView && !a.seenReported) {
      a.seenReported = true;
      // a Major `money` Cover deed on the gang member(s) who saw the coins spill (D13); same custom type the economy area uses
      out.effects.push({ kind: 'custom', type: 'cover_money_deed', data: { what: 'on_the_account', severity: 'major', source: 'gilded_hour', amount_c: a.billedC } });
    }
  } else if (s.account?.open) closeAccount(s, cfg, out);

  // the watch
  s.tActive += dt;
  let t = s.sinceTick + dt;
  let off = 0;
  while (t >= s.interval - 1e-12) {
    off += s.interval - s.sinceTick;
    t -= s.interval;
    s.sinceTick = 0;
    out.ticks.push(off);
  }
  s.sinceTick = t;
  out.mods.onTheAccount = !!s.account?.open;
  return out;
}

/** Tier 3: mark The Valet used (weapons report it in WeaponStepOutput.valetConsumed). */
export function consumeValet(s: GildedState): void {
  s.valetAvailable = false;
}

export interface ShotResolution {
  shotId: string;
  hit: boolean;
  /** What the hit achieved (C.6 / F.2). */
  trick?: T.TrickKind | null;
  /** Hit the enemy's current gilded tell (tier 4). */
  onTell?: boolean;
  target?: string;
  /** Upgrade multipliers (legacy keys poise_gain_mult / trick_shot_poise_mult). */
  nerveGainMult?: number;
  trickShotNerveMult?: number;
  /** Extra Nerve the shot itself carried (longbow club form: effect nerve_on_hit:5). */
  bonusNerve?: number;
}

export interface ResolutionOutput {
  nerveGained: number;
  /** Chain 3+: the comedy weak-point trick always triggers fully, morale cost ×1.5. */
  trickAlways: boolean;
  moraleMult: number;
  /** Grand Finale fired: stun everyone within radius for stun_s, morale −30. */
  finale: { radius_m: number; stun_s: number; morale: number } | null;
  chain: number;
}

/**
 * The world resolved a projectile (time of flight later): update the chain and grant style Nerve.
 * Style gains apply whether or not the Hour is active (Nerve refills from style, F.2).
 */
export function resolveShot(s: GildedState, r: ShotResolution, nerve: NervePool, bus?: EventBus): ResolutionOutput {
  const res: ResolutionOutput = { nerveGained: 0, trickAlways: false, moraleMult: 1, finale: null, chain: s.chain };
  const i = s.pending.indexOf(r.shotId);
  const wasOnTick = i >= 0;
  if (wasOnTick) s.pending.splice(i, 1);
  const comedy = !!r.trick && T.COMEDY_WEAK_POINTS.has(r.trick);
  if (s.active && wasOnTick) {
    if (r.hit) {
      const step = r.onTell && s.tier >= 4 ? T.GH_TELL_CHAIN : 1;
      s.chain = Math.min(T.GH_CHAIN_CAP, s.chain + step);
      if (s.chain >= T.GH_CHAIN_DOUBLE_REWARDS) s.rewardsDoubled = true;
      if (s.chain >= T.GH_CHAIN_CAP) s.finaleArmed = true;
      s.interval = tickIntervalFor(s.chain);
      bus?.emit('gunplay.tick_hit', { shotId: r.shotId, chain: s.chain });
    } else {
      const lost = s.chain;
      s.chain = 0;
      s.interval = tickIntervalFor(0);
      bus?.emit('gunplay.tick_missed', { shotId: r.shotId, chain_lost: lost, reason: 'miss' });
    }
  }
  if (s.active && r.hit && comedy) {
    if (s.chain >= T.GH_CHAIN_TRICK_ALWAYS) {
      res.trickAlways = true;
      res.moraleMult = T.GH_TRICK_MORALE_MULT;
    }
    if (s.finaleArmed) {
      res.finale = { radius_m: T.GH_FINALE_RADIUS_M, stun_s: T.GH_FINALE_STUN_S, morale: T.GH_FINALE_MORALE };
      s.finaleArmed = false;
      s.chain = 0;
      s.interval = tickIntervalFor(0);
    }
  }
  if (r.hit && r.trick) {
    let amt = T.NERVE_REWARD[r.trick] ?? 0;
    if (amt > 0) {
      if (s.active && s.rewardsDoubled) amt *= 2;
      if (s.active && r.onTell && s.tier >= 4) amt *= T.GH_TELL_REWARD_MULT;
      amt *= (r.nerveGainMult ?? 1) * (r.trickShotNerveMult ?? 1);
      res.nerveGained += nerve.gain(amt, `gunplay.${r.trick}`);
    }
  }
  if (r.hit && r.bonusNerve) res.nerveGained += nerve.gain(r.bonusNerve * (r.nerveGainMult ?? 1), 'gunplay.club_form');
  res.chain = s.chain;
  return res;
}

/** Tier 4: the gilded tell an enemy shows at `tActive` (moves every 1.5 s; deterministic per enemy). */
export function currentTell(enemyId: string, tActive: number): (typeof T.GH_TELLS)[number] {
  const slot = Math.floor(tActive / T.GH_TELL_SHIFT_S);
  return T.GH_TELLS[hashString(`${enemyId}|${slot}`) % T.GH_TELLS.length]!;
}

/** K.11 Lightning draw: a one-time chain of 3 (the duel's slow phase is separate). */
export function grantChain(s: GildedState, n: number): void {
  s.chain = Math.min(T.GH_CHAIN_CAP, Math.max(s.chain, n));
  s.interval = tickIntervalFor(s.chain);
}
