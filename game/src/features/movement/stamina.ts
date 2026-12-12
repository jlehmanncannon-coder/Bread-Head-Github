/**
 * Stamina behind a small port. The canonical player pools live in the rules package (`@rules/player`,
 * systems.md 2.1); this file adapts them. Whoever owns the player's PlayerState (the characters / player
 * feature) can hand theirs over with `movement.setStaminaSource(...)`; until then movement keeps a private
 * rules PlayerState and reads only its stamina.
 */
import { createPlayer, playerConfig, staminaCap, tickPlayer, spendStamina, type PlayerConfig, type PlayerJson, type PlayerState } from '@rules/player';
import { PLAYER_JSON } from './params';

export interface StaminaTick {
  sprinting: boolean;
  swimming: boolean;
  fastSwimming: boolean;
  submerged: boolean;
}

/** What movement needs from the stamina pool. */
export interface StaminaSource {
  readonly value: number;
  readonly cap: number;
  /** Advance regen / drains for dt real seconds. Sources owned elsewhere may ignore this and tick themselves. */
  tick(dt: number, t: StaminaTick): void;
  /** One-off costs (dive roll). Returns false when the bar was empty (the action still happens). */
  spend(action: 'dive_roll'): boolean;
}

/** Adapter over a rules PlayerState. */
export class RulesStamina implements StaminaSource {
  readonly state: PlayerState;
  readonly cfg: PlayerConfig;
  /** When false, tick() does nothing (the owner of `state` ticks it). */
  ownsTick: boolean;
  constructor(state?: PlayerState, cfg?: PlayerConfig, ownsTick = !state) {
    this.cfg = cfg ?? playerConfig(PLAYER_JSON as unknown as PlayerJson);
    this.state = state ?? createPlayer(this.cfg);
    this.ownsTick = ownsTick;
  }
  get value(): number { return this.state.stamina; }
  get cap(): number { return staminaCap(this.state, this.cfg); }
  tick(dt: number, t: StaminaTick): void {
    if (!this.ownsTick) return;
    tickPlayer(this.state, this.cfg, dt, { sprinting: t.sprinting, swimming: t.swimming, fast_swimming: t.fastSwimming, submerged: t.submerged });
  }
  spend(action: 'dive_roll'): boolean { return spendStamina(this.state, this.cfg, action); }
}

/** Fallback if the rules package fails to load: the same rules in miniature (systems.md 2.1 stamina table). */
export class PlaceholderStamina implements StaminaSource {
  value = 100;
  readonly cap = 100;
  private since = 99;
  tick(dt: number, t: StaminaTick): void {
    if (t.sprinting && this.value > 0) { this.value = Math.max(0, this.value - 10 * dt); this.since = 0; return; }
    if (t.fastSwimming) { this.value = Math.max(0, this.value - 8 * dt); this.since = 0; return; }
    if (t.swimming) { this.value = Math.min(this.cap, this.value + 5 * dt); return; }
    this.since += dt;
    if (this.since >= 1) this.value = Math.min(this.cap, this.value + 20 * dt);
  }
  spend(): boolean { const had = this.value > 0; this.value = Math.max(0, this.value - 15); this.since = 0; return had; }
}

export function defaultStamina(): StaminaSource {
  try { return new RulesStamina(); } catch (e) { console.warn('[movement] rules stamina unavailable, using placeholder', e); return new PlaceholderStamina(); }
}
