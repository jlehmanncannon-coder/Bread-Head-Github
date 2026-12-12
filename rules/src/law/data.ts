/**
 * Typed view of data/systems/law.json (plus npc.json `town_talk`), normalised on load.
 *
 * Normalisation:
 *  - region ids: old `gilded_delta` / `whisperpines` become the canonical `the_gilded_delta` / `the_whisperpines`
 *    (docs/BRIEF.md section 10); every rename is listed in `fixes`.
 *  - where the data disagrees with design/systems.md, the doc wins; each override is listed in `fixes`.
 *  - region quirk strings are parsed into numbers.
 */

export const REGION_ID_ALIASES: Record<string, string> = {
  gilded_delta: 'the_gilded_delta',
  whisperpines: 'the_whisperpines',
  scorch: 'the_scorch',
};

/** Canonical region id for any id we may meet in data or from older saves. */
export function canonicalRegion(id: string): string {
  return REGION_ID_ALIASES[id] ?? id;
}

/** Deed types used by honor.json / other emitters that mean a law crime (deed table naming differs between files). */
export const CRIME_ALIASES: Record<string, string> = {
  rob_person: 'robbery_person',
  rob_store: 'robbery_store',
  rob_stagecoach_passengers: 'robbery_stagecoach',
  rob_stagecoach_strongbox: 'robbery_stagecoach',
  rob_train_passengers: 'robbery_train',
  rob_ht_property: 'robbery_ht_property',
  intimidate_witness: 'menacing_witness',
  loot_body: 'loot_civilian_body',
  rob_bank: 'robbery_bank',
};

export interface CrimeDef {
  id: string;
  bounty_c: number;
  tier_added: number;
  needs_witness: boolean;
  decency: number;
  /** Fine charged instead of a bounty (brawl $2, return_to_sender $1 if a lawman sees it). */
  fine_c?: number;
}

export interface TierDef {
  tier: number;
  id: string;
  search_radius_m: number;
  escape_s: number;
  alive_cap: number;
  leave_region_hide_s?: number;
}

export interface RegionQuirks {
  sight_mult: number;
  gunshot_m: number | null;
  report_speed: number;
  bribe_cost_mult: number;
  never_report_tags: string[];
  swamp_tier_decay_mult: number;
  lawless_settlements: string[];
  marksmen_m: number | null;
  snow_tracks_game_days: number;
  call_box_every_m: number | null;
  crowd_recognition_mult: number;
  company_police_ignore_rival_claims: boolean;
  rifle_teams_on_mesas: boolean;
  guards_wire_next_station: boolean;
  few_witnesses: boolean;
}

export interface RegionLawDef {
  id: string;
  response_s: [number, number];
  tier_cap: number;
  quirk_text: string;
  quirks: RegionQuirks;
}

export interface BandMult {
  band: number;
  report_speed: number;
  new_bounty: number;
  stop_bonus_pts: number;
  hunter_tier_shift?: number;
  hunter_tier_shift_above_c?: number;
  hunter_surrender_offer_s?: number;
  poster: string;
}

export interface HunterTierDef {
  id: string;
  bounty_min_c: number;
  group: [number, number];
  hp: number;
  leader_hp?: number;
  flee_at_losses?: number;
  lasso?: boolean;
  dogs?: boolean;
}

export interface TownTalkData {
  half_life_game_days: number;
  big_deed_half_life_game_days: number;
  big_deeds: string[];
  spread_min_weight: number;
  spread_radius_m: number;
  spread_frac: number;
  spread_frac_rail: number;
  price_mod_max: number;
  palaver_mod_max: number;
  lawman_prealert_weight: number;
  posh_gossip_weight: number;
}

export interface PerceptionData {
  sight_day_m: number;
  sight_night_m: number;
  sight_night_lit_m: number;
  sight_cone_deg: number;
  peripheral_day_m: number;
  peripheral_night_m: number;
  peripheral_cone_deg: number;
  peripheral_fill_mult: number;
  gunshot_m: number;
  gunshot_through_walls_m: number;
  commotion_m: number;
  awareness_fill_at_5m_per_s: number;
  awareness_fill_at_edge_per_s: number;
  awareness_drain_per_s: number;
  states: { id: string; min: number }[];
  recognition: {
    day_m: number;
    night_m: number;
    face_time_s: number;
    cover_mult: Record<string, number>;
    crowd_size: number;
    crowd_mult: number;
  };
  witness_weight: { recognised: number; witness: number; sound_only: number; told_mult: number };
}

export interface LawData {
  perception: PerceptionData;
  crimes: Record<string, CrimeDef>;
  trespass_warning_s: number;
  brawl_fine_c: number;
  accidents: { collision_crime_speed_mps: number; sorry_window_s: number; npc_caused_never_crime: boolean };
  growth: {
    repeat_same_type_mult_step: number;
    repeat_cap: number;
    repeat_window_game_days: number;
    daily_growth: number;
    growth_cap: number;
    region_cap_c: number;
  };
  reporting: {
    deciding_s: [number, number];
    run_mps: number;
    ride_mps: number;
    telegraph_region_delay_s: number;
    posters_print_game_days: number;
    report_points: string[];
    stop_methods: {
      intimidate: { base: number; good_man_penalty: number; good_man_band_min: number };
      bribe: { base: number; cost_c: [number, number]; not_for: string[] };
      talk_down: { base: number; fail_speed_mult: number };
      tackle_hogtie: { base: number; crime_if_seen: string };
    };
    investigation_game_days: number;
    investigation_link_chance: number;
  };
  /** Indexed by tier 0..4. */
  tiers: TierDef[];
  spawn: { origins: string[]; min_distance_m: number; outside_frustum: boolean; no_los: boolean };
  surrender: { tiers: number[]; hold_holster_s: number; ceasefire_s: number; fine_max_c: number };
  description: {
    outfit_match_weight: number;
    horse_match_weight: number;
    roll_every_s: number;
    memory_game_days: number;
    poster_tear_recog_cut: number;
    poster_tear_cap: number;
  };
  regions: Record<string, RegionLawDef>;
  bounty_hunters: {
    bounty_min_c: number;
    gap_real_min: number;
    gap_after_win_real_min: number;
    max_per_real_hour: number;
    max_groups_alive: number;
    setup_ahead_m: number;
    tell_s: number;
    excluded_states: string[];
    tiers: HunterTierDef[];
    capture: { struggle_every_s: number };
    on_defeat: { deliver: { bounty_c: [number, number]; decency: number }; let_go: { decency: number } };
  };
  clearing: {
    pay: { fee_c: number; other_region_mult: number; requires_tier: number };
    bribe_lawman: { cost_c_per_tier: number; max_bounty_c: number; tiers: number[]; greed_min: number };
    lie_low: { clean_days: number; daily_reduction: number; floor_frac: number };
    alibi: { max_held: number; max_crime_c: number; window_game_days: number };
    decency_discount: Record<string, number>;
  };
  jail: {
    montage_s: number;
    time_game_days: number;
    cash_cost_frac: number;
    cash_cost_cap_c: number;
    jailbreak_bounty_c: number;
    gang_breakout: { spirits_min: number; fondness_min: number; hunch_all: number };
    agency_interception: { dossier_tier_min: number; chance: number; requires_telegraph: boolean };
  };
  death_while_wanted: { fee_frac_of_region_bounty: number; tier_reset: boolean; bounty_growth: boolean };
  decency_band_mults: Record<number, BandMult>;
  town_talk: TownTalkData;
}

export interface NormalisedLawData {
  data: LawData;
  /** Every rename or doc override applied, for the integration report. */
  fixes: string[];
}

/** Default Town Talk tunables (npc.json `town_talk`, design 3.6) used when none are passed. */
export const DEFAULT_TOWN_TALK: TownTalkData = {
  half_life_game_days: 3,
  big_deed_half_life_game_days: 21,
  big_deeds: ['robbery_bank', 'massacre', 'saved_town'],
  spread_min_weight: 5,
  spread_radius_m: 6000,
  spread_frac: 0.4,
  spread_frac_rail: 0.6,
  price_mod_max: 0.1,
  palaver_mod_max: 15,
  lawman_prealert_weight: 20,
  posh_gossip_weight: 10,
};

function num(text: string, re: RegExp): number | null {
  const m = re.exec(text);
  return m ? Number(m[1]) : null;
}

export function parseQuirks(text: string): RegionQuirks {
  const t = text ?? '';
  return {
    sight_mult: num(t, /sight_mult_([\d.]+)/) ?? 1,
    gunshot_m: num(t, /gunshot_m_([\d.]+)/),
    report_speed: num(t, /report_speed_([\d.]+)/) ?? 1,
    bribe_cost_mult: num(t, /bribe_cost_([\d.]+)/) ?? 1,
    never_report_tags: /moonshiners_never_report/.test(t) ? ['moonshiner'] : [],
    swamp_tier_decay_mult: num(t, /tier_decay_x([\d.]+)_in_swamp/) ?? 1,
    lawless_settlements: /mild_peril_tier_cap_0/.test(t) ? ['mild_peril'] : [],
    marksmen_m: num(t, /marksmen_([\d.]+)m/),
    snow_tracks_game_days: num(t, /snow_tracks_([\d.]+)_day/) ?? 0,
    call_box_every_m: num(t, /call_box_every_([\d.]+)m/),
    crowd_recognition_mult: num(t, /crowd_recognition_x([\d.]+)/) ?? 1,
    company_police_ignore_rival_claims: /company_police_ignore_rival_claims/.test(t),
    rifle_teams_on_mesas: /rifle_teams_on_mesas/.test(t),
    guards_wire_next_station: /guards_wire_next_station/.test(t),
    few_witnesses: /few_witnesses/.test(t),
  };
}

/** Doc-over-data corrections (design/systems.md wins). Each entry is applied and reported. */
const DOC_OVERRIDES: { what: string; apply(raw: any, data: LawData): boolean }[] = [
  {
    what: 'law.json regions.big_lonesome.response_s is 75; doc 8.5 says 60-90 s: using the range [60, 90]',
    apply(_raw, d) {
      const r = d.regions['big_lonesome'];
      if (r && r.response_s[0] === r.response_s[1] && r.response_s[0] !== 60) {
        r.response_s = [60, 90];
        return true;
      }
      return false;
    },
  },
  {
    what: 'law.json crimes.return_to_sender has no fine; doc 8.1 says "fine $1 if a lawman sees it": fine_c 100',
    apply(_raw, d) {
      const c = d.crimes['return_to_sender'];
      if (c && c.fine_c === undefined) {
        c.fine_c = 100;
        return true;
      }
      return false;
    },
  },
  {
    what: 'law.json crimes.brawl carries its $2 fine only as top-level brawl_fine_c: attached as crimes.brawl.fine_c',
    apply(_raw, d) {
      const c = d.crimes['brawl'];
      if (c && c.fine_c === undefined) {
        c.fine_c = d.brawl_fine_c;
        return true;
      }
      return false;
    },
  },
];

/**
 * Normalise parsed law.json. `townTalk` is npc.json's `town_talk` block (optional; doc defaults otherwise).
 * Accepts both canonical and old region ids.
 */
export function normaliseLawData(raw: any, townTalk?: Partial<TownTalkData>): NormalisedLawData {
  const fixes: string[] = [];
  const crimes: Record<string, CrimeDef> = {};
  for (const c of raw.crimes as CrimeDef[]) crimes[c.id] = { ...c };

  const tiers: TierDef[] = [];
  for (const t of raw.tiers as any[]) {
    tiers[t.tier] = {
      tier: t.tier,
      id: t.id,
      search_radius_m: t.search_radius_m ?? 0,
      escape_s: t.escape_s ?? 0,
      alive_cap: t.alive_cap ?? 0,
      leave_region_hide_s: t.leave_region_hide_s,
    };
  }

  const regions: Record<string, RegionLawDef> = {};
  for (const r of raw.regions as any[]) {
    const id = canonicalRegion(r.id);
    if (id !== r.id) fixes.push(`law.json regions: id "${r.id}" normalised to "${id}" (fix the file)`);
    const rs = Array.isArray(r.response_s) ? (r.response_s as [number, number]) : ([r.response_s, r.response_s] as [number, number]);
    regions[id] = { id, response_s: [rs[0], rs[1]], tier_cap: r.tier_cap, quirk_text: r.quirk ?? '', quirks: parseQuirks(r.quirk ?? '') };
  }

  const bands: Record<number, BandMult> = {};
  for (const b of raw.decency_band_mults as BandMult[]) bands[b.band] = { ...b };

  const data: LawData = {
    perception: raw.perception,
    crimes,
    trespass_warning_s: raw.trespass_warning_s ?? 10,
    brawl_fine_c: raw.brawl_fine_c ?? 200,
    accidents: raw.accidents,
    growth: raw.growth,
    reporting: raw.reporting,
    tiers,
    spawn: raw.spawn,
    surrender: raw.surrender,
    description: raw.description,
    regions,
    bounty_hunters: raw.bounty_hunters,
    clearing: raw.clearing,
    jail: raw.jail,
    death_while_wanted: raw.death_while_wanted,
    decency_band_mults: bands,
    town_talk: { ...DEFAULT_TOWN_TALK, ...(townTalk ?? {}) },
  };
  for (const o of DOC_OVERRIDES) if (o.apply(raw, data)) fixes.push(o.what);
  return { data, fixes };
}

/** Crime definition for a deed type, through the alias table. */
export function crimeFor(data: LawData, deedType: string): CrimeDef | null {
  return data.crimes[deedType] ?? data.crimes[CRIME_ALIASES[deedType] ?? ''] ?? null;
}

export function bandMult(data: LawData, band: number): BandMult {
  return data.decency_band_mults[Math.max(1, Math.min(7, Math.round(band)))] ?? data.decency_band_mults[4]!;
}

export function regionDef(data: LawData, region: string): RegionLawDef | null {
  return data.regions[canonicalRegion(region)] ?? null;
}
