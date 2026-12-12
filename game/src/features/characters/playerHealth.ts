/**
 * The player's Health through the player rules (@rules/player): the pool, its regen after the delay, death
 * and "Knocked Flat" (systems.md 2.5). The damage rules compute each hit; this pool keeps the number.
 *
 * Respawn is a STUB as far as the world allows today: there are no doctors, camps or road waypoints to look
 * up yet, so the player gets up where he fell after the card, and the clock jumps the doc's 4 game hours.
 */
import { EventBus as RulesBus } from '@rules/core';
import { createPlayer, damage as poolDamage, healthCap, playerConfig, resolveDeath, revive as poolRevive, tickPlayer, type DeathOutcome, type Difficulty, type PlayerConfig, type PlayerJson, type PlayerState } from '@rules/player';
import playerJson from '../../../../data/systems/player.json';

/** Deadpan lines for the sepia card (systems.md 2.5 gives the first; the rest are ours). */
export const KNOCKED_FLAT_LINES = [
  'He has been more embarrassed. Not often.',
  'A brief lie-down. Entirely voluntary.',
  'The ground came up to meet him. Rude of it.',
  'He will be telling this one differently.',
  'Resting his eyes. Strategically.',
];

export class PlayerHealth {
  readonly cfg: PlayerConfig;
  readonly state: PlayerState;
  /** Seconds left on the knocked-flat sequence (slump + card); 0 when up. */
  flatS = 0;
  outcome: DeathOutcome | null = null;
  agencyEncounter = false;

  constructor(readonly bus: RulesBus | null, difficulty: Difficulty = 'hand') {
    this.cfg = playerConfig(playerJson as unknown as PlayerJson);
    this.state = createPlayer(this.cfg, difficulty);
  }

  get health(): number { return this.state.health; }
  get cap(): number { return healthCap(this.state, this.cfg); }
  get difficulty(): Difficulty { return this.state.difficulty; }

  /** Lose HP the damage rules dealt. Returns true if this killed him. */
  take(hp: number, reason: string): boolean {
    return poolDamage(this.state, this.cfg, hp, reason, this.bus ?? undefined).died;
  }

  /** Regen and timers (fixed step). */
  tick(dt: number, sprinting: boolean): void {
    if (this.flatS > 0) return;
    tickPlayer(this.state, this.cfg, dt, { sprinting, outdoors: true }, { bus: this.bus ?? undefined });
  }

  /** HP 0: decide what it means here. */
  knockFlat(): DeathOutcome {
    this.outcome = resolveDeath(this.cfg, { in_mission: false, agency_encounter: this.agencyEncounter, wanted: null, doctor_m: null, camp_m: null, cash_c: 0 });
    return this.outcome;
  }

  getUp(): void {
    if (this.outcome) poolRevive(this.state, this.cfg, this.outcome, this.bus ?? undefined);
    this.outcome = null;
  }
}
