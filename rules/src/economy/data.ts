/**
 * Shapes of the parsed JSON the economy reads, plus id normalisation against world.json.
 * Functions take these objects as arguments; nothing here touches files.
 */

export type PriceC = number | [number, number];
export type Range = [number, number];
export type ChapterBand = 'ch1_2' | 'ch3_4' | 'ch5_6' | 'ch7';

export interface EconomyJson {
  price_index: { id: string; price_c: PriceC; note: string | null }[];
  region_mult: Record<string, number>;
  polish_fancy_shop_mult: number;
  polish_fancy_shop_min: number;
  shops: { id: string; where: string; sells: string[]; buys: Record<string, number | Range>; robbable: boolean; signet_eligible: boolean | string }[];
  income_targets_per_real_h_c: { bounties: Partial<Record<ChapterBand, Range>>; hunting: Partial<Record<ChapterBand, Range>>; fishing: Range };
  income_per_event_c: {
    gang_job_player_share: Partial<Record<ChapterBand, number>>;
    store_robbery: Range;
    stagecoach: Range;
    train_robbery: Partial<Record<ChapterBand, Range>>;
    bank_small: Partial<Record<ChapterBand, Range>>;
    treasure_map: Range;
    horse_race_purse: Range;
    cattle_drive_per_head: number;
    ghost_writing: Range;
  };
  mission_income_share: Partial<Record<ChapterBand, number>>;
  sinks_lifetime_c: Record<string, number | Range>;
  money_curve: { chapter: number; hours: Range; earned_c: number; spent_c: number; wallet_end_c: number }[];
  robbery: {
    store: {
      till_c: Range; till_s: number; safe_c: Range; safe_s: number; shotgun_chance_base: number; cooldown_game_days: number;
      /** Exploit fix (TUNING): each other store robbed in the same region within the window multiplies the haul by this (word travels; tills go to the bank). */
      region_repeat_mult?: number; region_window_game_days?: number;
    };
    stagecoach: {
      types: {
        passenger: { passengers: Range; each_c: Range };
        mail: { draft_chance: number; draft_c: Range; cash_letter_chance: number };
        strongbox: { c: Range; guards: Range; /** Haul by chapter band (steadier Chapter 1); `c` is the fallback. */ c_by_chapter?: Partial<Record<ChapterBand, Range>> };
      };
    };
    bank_small: { count: number; drill_s: number; drill_tier: number; dynamite_tier: number; vault_open_tier: number; cooldown_game_days: number };
    mansion: { night_only: boolean; valuables_c: Range; butler_knows_harrowgate: number };
    gang_split: { kitty: number; cash: number; others: number };
  };
  satchel: {
    consumable_stacks: number;
    stack_size: number;
    valuables: number;
    pelts: { small: number; medium: number; large: number };
    keepsakes: number;
    upgrade_tiers: number;
    upgrade_stacks: number;
    post_office_stash_c_per_day: number;
  };
  bounty_hunting: {
    concurrent_per_region: number;
    reroll_game_days: number;
    tiers: Record<'petty' | 'armed' | 'notorious', Range>;
    alive_mult: number;
    dead_mult: number;
    dead_or_alive_dead_mult: number;
    target_bribe_frac: number;
    gimmicks: string[];
    /** Poster rewards scale with the chapter (11.3 rates rise from $60-120/h to $150-250/h). */
    reward_mult_by_chapter?: Partial<Record<ChapterBand, number>>;
    /** Bounty hunters hogtied and delivered to a sheriff (8.6): pay per hunter, and the multiplier for the 1st, 2nd, 3rd... group delivered in the same region on the same game day (exploit fix). */
    hunter_delivery?: { pay_c: Range; same_region_day_mult: number[] };
  };
  hunting: {
    quality_mult: Record<string, number>;
    quality_start: number;
    bonus_matching_damage_class: number;
    bonus_vital_hit: number;
    penalty_over_hits: number;
  };
  camp: unknown;
  trains: { ticket_c_per_km: number; ticket_min_c: number; first_class_mult: number; no_ticket_fine_c: number; stock_car_c: number; robbery: { passenger_c: Range; line_cooldown_game_days: number } };
}

export interface WeaponsJson {
  weapons: { id: string; name: string; category: string; slot?: string; price_usd: number; tags?: string[]; unlock: { type: string; min_gunsmith_tier?: number; shops?: string[]; story_flag?: string; alt?: string; note?: string } }[];
}
export interface AmmoJson {
  ammo: { id: string; name: string; caliber_id: string; variant: string; price_usd_per_box: number; rounds_per_box: number; unlock: { type: string; min_gunsmith_tier?: number; min_gunsmith_rep?: number; shops?: string[]; story_flag?: string } }[];
}
export interface UpgradesJson {
  class_cost_factor: Record<string, number>;
  upgrades: { id: string; name: string; slot: string; tier: number; cost_usd_base: number; legendary: boolean; sources: string[]; unlock: { type: string; min_gunsmith_tier?: number; min_gunsmith_rep?: number; shops?: string[]; story_flag?: string; mastery_level?: number } }[];
}
export interface TackItemJson {
  id: string;
  display_name: string;
  price_usd: number;
  starter?: boolean;
  effects?: { inventory_slots?: number };
  cover_leak_tag?: unknown;
}
export type TackJson = Record<'saddles' | 'stirrups' | 'bridles' | 'blankets' | 'saddlebags' | 'horseshoes', TackItemJson[]>;
export interface BreedsJson {
  breeds: { id: string; display_name: string; regions: string[]; rarity: string; price_usd: { min: number; max: number } }[];
  other_mounts: { id: string; display_name: string; regions: string[]; rarity: string; price_usd: { min: number; max: number } }[];
}

export interface WorldJson {
  regions: { id: string; level: string; name: string }[];
  settlements: { id: string; name: string; region: string; population: number; services: string[]; has_station: boolean }[];
  pois?: { id: string; type: string; region: string; tags?: string[] }[];
}

/** Everything the catalogue and shops are built from. */
export interface EconomySources {
  economy: EconomyJson;
  weapons: WeaponsJson;
  ammo: AmmoJson;
  upgrades: UpgradesJson;
  tack: TackJson;
  breeds: BreedsJson;
  world: WorldJson;
  /** honor.json `effects.unlocks` (band 7 / band 1 outfits and perks), optional. */
  honorUnlocks?: Record<string, string[]>;
}

export const toCents = (usd: number): number => Math.round(usd * 100);

/** Canonical region ids from world.json (top-level regions only). */
export function canonicalRegions(world: WorldJson): string[] {
  return world.regions.filter((r) => r.level === 'region').map((r) => r.id);
}

/**
 * Map a possibly non-canonical region id to world.json's id: tries the id itself, then with/without "the_".
 * Returns null when nothing matches.
 */
export function normaliseRegionId(id: string, canonical: readonly string[]): string | null {
  if (canonical.includes(id)) return id;
  if (canonical.includes(`the_${id}`)) return `the_${id}`;
  if (id.startsWith('the_') && canonical.includes(id.slice(4))) return id.slice(4);
  return null;
}

export interface NormalisedRegionMult {
  mult: Record<string, number>;
  /** [as written, canonical] pairs that were renamed. */
  renamed: [string, string][];
  /** Ids that matched nothing. */
  unknown: string[];
}

export function normaliseRegionMult(raw: Record<string, number>, canonical: readonly string[]): NormalisedRegionMult {
  const mult: Record<string, number> = {};
  const renamed: [string, string][] = [];
  const unknown: string[] = [];
  for (const [k, v] of Object.entries(raw)) {
    const c = normaliseRegionId(k, canonical);
    if (!c) unknown.push(k);
    else {
      if (c !== k) renamed.push([k, c]);
      mult[c] = v;
    }
  }
  for (const c of canonical) mult[c] ??= 1;
  return { mult, renamed, unknown };
}

/** Which income bracket a chapter falls in (11.3: Ch1-2, Ch3-4, Ch5-7; some tables add a `ch7` key). */
export function chapterBand(chapter: number): ChapterBand {
  return chapter <= 2 ? 'ch1_2' : chapter <= 4 ? 'ch3_4' : 'ch5_6';
}

/** Read a per-chapter table: `ch7` when the table has it and the chapter is 7+, else the Ch5-6 bracket. */
export function byChapter<T>(table: Partial<Record<ChapterBand, T>>, chapter: number): T | undefined {
  if (chapter >= 7 && table.ch7 !== undefined) return table.ch7;
  return table[chapterBand(chapter)];
}

/** First chapter in which a story flag of the form `chapter_N_started` is true. */
export function chapterFromFlag(flag: string | undefined): number | undefined {
  const m = flag?.match(/^chapter_(\d+)_started$/);
  return m ? Number(m[1]) : undefined;
}
