export type PoolId = 'health' | 'stamina' | 'nerve' | 'fed' | 'grime';

export interface PoolChangedEvent {
  pool: PoolId;
  value: number;
  cap: number;
  delta: number;
  reason: string;
}

export interface PlayerDiedEvent {
  outcome: 'respawn' | 'mission_restart' | 'agency_capture' | 'winded';
  respawn_at: 'doctor' | 'camp' | 'road' | 'checkpoint' | 'capture_car' | 'in_place';
  doctor_fee_c: number;
  legal_fee_c: number;
  time_skip_game_h: number;
}

declare module '../core/events' {
  interface RuleEvents {
    /** Discrete pool changes (damage, heals, spends, gains, meals). Continuous regen/drain is not announced per tick. */
    pool_changed: PoolChangedEvent;
    player_died: PlayerDiedEvent;
  }
}

export {};
