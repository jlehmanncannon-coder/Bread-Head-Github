/**
 * What the stable needs from outside (rules/README.md rule 5). Integration wires these to systems' economy,
 * the game clock and the ranch/slot ownership records. Money never moves here: it leaves as `money` Effects.
 */
import type { EventBus, GameTime } from '../core';
import type { BreedsData, CoatsData, GeneticsTables, TackData } from '../genetics';

export interface ClockPort {
  /** Game time in game seconds (core/time). */
  now(): GameTime;
}

export interface MoneyPort {
  /** The player's cash in cents, to refuse purchases they cannot afford. */
  balanceCents(): number;
}

/**
 * Prices are owned by systems (DECISIONS D32, D33 and gaps). Every price the stable charges is asked for by id.
 * `DEFAULT_PRICES_C` holds the horse doc's hook values for tests and for integration until economy.json has rows.
 */
export type PriceId =
  | 'roster_slot' // next roster slot (slots 6 to 15)
  | 'ranch_upgrade' // paddock 6 -> 12 -> 24
  | 'breeding_stall_day'
  | 'stable_hand_day'
  | 'doctor_single_locus'
  | 'doctor_colour_panel'
  | 'doctor_health_panel'
  | 'doctor_performance_appraisal'
  | 'doctor_treat_reading'
  | 'vet_heal_base'
  | 'vet_carted_min'
  | 'vet_carted_max'
  | 'show_entry'
  | 'event_purse';

export interface EconomyPort {
  /** Price in cents. `ctx` names the thing priced (an event id for purses and entries, a slot number). */
  priceCents(id: PriceId, ctx?: { eventId?: string; slot?: number; level?: number }): number;
  /** Fraction of value a stable pays when buying from the player (systems' vendor buy ratio). */
  vendorBuyRatio(stableId: string): number;
  /** Shop markup over value when the player buys (1.0 = value). */
  vendorSellMarkup(stableId: string): number;
  /** Registered-brand breeder reputation bonus on buy offers, 0..0.25. */
  breederReputationBonus(): number;
  /** Equine insurance premium rate per game week and payout rate (Hardcore Horses only); systems prices it. */
  insuranceRates(): { premium_per_week: number; payout: number };
}

/** Capacity bought from systems: roster slots (5..15) and the one ranch (DECISIONS D32). */
export interface CapacityPort {
  rosterSlots(): number;
  /** Paddock capacity of the player's ranch: 0 without a ranch, else 6 / 12 / 24. */
  paddockSlots(): number;
}

export interface StablePorts {
  clock: ClockPort;
  money: MoneyPort;
  economy: EconomyPort;
  capacity: CapacityPort;
}

/** Everything a stable function needs: parsed data, ports and the bus. */
export interface StableContext {
  t: GeneticsTables;
  breeds: BreedsData;
  coats: CoatsData;
  tack?: TackData;
  ports: StablePorts;
  bus?: EventBus;
}

/** The horse doc's price hooks in cents (systems' economy.json wins once it has rows). */
export const DEFAULT_PRICES_C: Record<PriceId, number> = {
  roster_slot: 5000,
  ranch_upgrade: 50000,
  breeding_stall_day: 300,
  stable_hand_day: 25,
  doctor_single_locus: 500,
  doctor_colour_panel: 4000,
  doctor_health_panel: 2500,
  doctor_performance_appraisal: 3000,
  doctor_treat_reading: 300,
  vet_heal_base: 500,
  vet_carted_min: 500,
  vet_carted_max: 6000,
  show_entry: 200,
  event_purse: 10000,
};

/** Doc purses where the doc gives one (Terminus Cup $250). */
export const DEFAULT_PURSES_C: Record<string, number> = { terminus_cup: 25000 };

/** A self-contained economy for tests and early integration. */
export function defaultEconomy(over: Partial<Record<PriceId, number>> = {}): EconomyPort {
  return {
    priceCents: (id, ctx) => (id === 'event_purse' && ctx?.eventId && DEFAULT_PURSES_C[ctx.eventId] !== undefined ? DEFAULT_PURSES_C[ctx.eventId]! : over[id] ?? DEFAULT_PRICES_C[id]),
    vendorBuyRatio: () => 0.6,
    vendorSellMarkup: () => 1.0,
    breederReputationBonus: () => 0,
    insuranceRates: () => ({ premium_per_week: 0.03, payout: 0.75 }),
  };
}
