/** Gilded Hour events on the core EventBus (names per docs/INTERFACES.md where it names them). */
declare module '../core/events' {
  interface RuleEvents {
    'gunplay.gilded_hour_start': { tier: number; world_scale: number };
    'gunplay.gilded_hour_end': { duration_s: number; nerve_spent: number; reason: 'toggle' | 'empty' | 'duel'; chain: number };
    'gunplay.tick_hit': { shotId: string; chain: number };
    'gunplay.tick_missed': { shotId: string; chain_lost: number; reason: 'off_tick' | 'miss' };
  }
}
export {};
