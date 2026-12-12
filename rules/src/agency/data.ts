/**
 * Typed view of data/systems/agency.json (and the agency bits of economy.json `trains`), normalised on load.
 * Old region ids are mapped to canonical ones; doc-over-data corrections are listed in `fixes`.
 */

export const REGION_ID_ALIASES: Record<string, string> = {
  gilded_delta: 'the_gilded_delta',
  whisperpines: 'the_whisperpines',
  scorch: 'the_scorch',
};
export const canonicalRegion = (id: string): string => REGION_ID_ALIASES[id] ?? id;

export const GILDED_DELTA = 'the_gilded_delta';

export interface ArchetypeDef {
  id: string;
  tier_min: number;
  tool?: string;
  [k: string]: unknown;
}

export interface TrapDef {
  id: string;
  tell: string;
  springs: string;
  gates: { polish_min?: number; grime_min?: number; tier_min?: number; cover_risk?: string };
}

/** One agency tool (agency.json `tools`, DECISIONS D45). Values are Snare points / seconds. */
export interface ToolDef {
  id: string;
  name?: string;
  archetypes: string[];
  /** Snare on hit. */
  snare?: number;
  /** Timed restraint (net, parcel gun). */
  restrain_s?: number;
  /** Timed trip / prone (bolas). */
  trip_s?: number;
  /** Extra Snare per second while the tool holds him (catch-pole). */
  snare_per_s_held?: number;
  /** Snare per second while applied (Chaperone's embrace). */
  snare_per_s?: number;
  /** Drowsy seconds (draught, chloroform). */
  drowsy_s?: number;
  snare_per_s_while_drowsy?: number;
  /** Area tools (phial cloud): Snare per second inside. */
  snare_per_s_inside?: number;
  cloud_s?: number;
  polish?: number;
  [k: string]: unknown;
}

/**
 * Chapter each region opens (DECISIONS D51; progression.json keys its gates by gate id, not region).
 * 8 = the epilogue. Agency "every region" sources only reach regions that are open.
 */
export const REGION_OPENS_CHAPTER: Record<string, number> = {
  big_lonesome: 1,
  buttermilk_valley: 1,
  the_whisperpines: 3,
  hollerhorn_mountains: 4,
  the_scorch: 5,
  mudcat_bayou: 6,
  the_gilded_delta: 7,
  hickory_hollows: 8,
};

export function regionOpen(region: string, chapter: number): boolean {
  return chapter >= (REGION_OPENS_CHAPTER[canonicalRegion(region)] ?? 1);
}

export interface RouteDef {
  id: string;
  [k: string]: unknown;
}

export interface AgencyData {
  trail: {
    min: number;
    max: number;
    decay_per_game_day: number;
    decay_mult_other_region: number;
    decay_mult_home_turf: number;
    home_turf_regions: string[];
    camp_decay_mult: number;
  };
  dossier: { tiers: { tier: number; min: number }[]; chapter_floor_cap: Record<string, [number, number]> };
  heat_sources: Record<string, any>;
  reducers: {
    decoy_wire: { cost_c: number; moves_trail: number; per_game_day: number };
    disguise_trail_gain_mult: number;
    return_to_sender: { trail: number; dossier: number; postage_c: number };
    informant: { cost_c: number; trail: number; over_game_days: number };
    grime_threshold: number;
    grime_recognition_mult: number;
    escaped_encounter_trail: number;
    escaped_encounter_dossier: number;
  };
  director: {
    check_interval_real_s: number;
    trail_min: number;
    camp_exclusion_radius_m: number;
    tier_base: number[];
    trail_exponent: number;
    min_gap_real_min: number[];
    trap_tier_min: number;
    trap_distance_m: [number, number];
    agents_wait_if_gang_members_ge: number;
    context_weights: Record<string, string[]>;
  };
  archetypes: Record<string, ArchetypeDef>;
  nonlethal_rules: {
    min_player_hp: number;
    overflow_to_snare: boolean;
    never_target_horses: boolean;
    lethal_response: { fallback_m: number; reinforce_next_tier: boolean; invoice_dossier: number; invoice_decency: number };
    bureaucracy: { every_s: number; chance: number; pause_s: number };
  };
  snare: {
    min: number;
    max: number;
    decay_per_s: number;
    decay_requires_no_agent_within_m: number;
    struggle_per_alternation: number;
    struggle_max_useful_hz: number;
    hold_to_struggle_per_s: number;
    knife_cut: number;
    knife_cut_s: number;
    bagged_anim_s: number;
  };
  talk_options: {
    bribe_c_per_tier: number;
    fresh_notes_bribe_mult: number;
    bribe_trail: number;
    impersonate_polish_min: number;
    impersonate_base: number;
    impersonate_polish_div: number;
    hard_retreat_m: number;
  };
  traps: TrapDef[];
  tools: Record<string, ToolDef>;
  capture: {
    time_to_arrival_real_min: { min: number; max: number };
    agents_max: number;
    chaperone_tier_min: number;
    staff: { valet: number; chef: number; maid: [number, number]; porter: number };
    car_modules: string[];
    consist_cars: [number, number];
    min_viable_routes: number;
    routes: Record<string, RouteDef>;
    complications: string[];
    complications_per_capture: number;
    terminus_gauntlet: { duration_real_s: number; dossier: number; gossip: number; always_escapes: boolean };
    losses: {
      cod_fee_frac: number;
      cod_delay_game_days: number;
      bounty_paid_frac: number;
      grime: number;
      polish: number;
      time_game_days: [number, number];
      trunk_on_path_chance: number;
    };
    cover_costs: {
      witnessed_snatch_flat: number;
      formal_wear_per_witness: number;
      absence_gossip: number;
      society_story_chance: number;
      society_story_gossip: number;
      society_story_delay_game_days: number;
    };
    escalation: { agent_plus_every_captures: number; sympathy_per_capture: number; sympathy_item_at: number; frequent_traveller_feat_at: number };
  };
  /** economy.json `trains` (agency-relevant bits). */
  trains: { snatch_team_chance_tier3: number; plunkett_special_kmh: number; conductor_knows_harrowgate: Record<string, number> };
}

export interface NormalisedAgencyData {
  data: AgencyData;
  fixes: string[];
}

/** Chapters in the story (docs/BRIEF.md section 10): seven and an epilogue (treated as chapter 8). */
export const STORY_CHAPTERS = 7;

/** Old tool names used in archetypes and callers, mapped to `tools` ids. */
export const TOOL_ALIASES: Record<string, string> = {
  net: 'throw_net',
  dogs: 'bloodhound_pair',
  grapple: 'chaperone_grapple',
  camera: 'field_camera',
  valet_touch: 'tape_measure',
  grapple_start: 'chaperone_grapple',
  phial: 'sleeping_draught_phial',
  chloroform: 'chloroform_kerchief',
};

function normaliseTools(raw: any, archetypes: Record<string, ArchetypeDef>, fixes: string[]): Record<string, ToolDef> {
  const out: Record<string, ToolDef> = {};
  for (const t of (raw.tools ?? []) as ToolDef[]) out[t.id] = { ...t, archetypes: [...(t.archetypes ?? [])] };
  if (!raw.tools) {
    // Older data: derive tools from the archetypes' inline numbers.
    fixes.push('agency.json has no `tools` list (DECISIONS D45): tools derived from archetypes');
    const a = (id: string) => archetypes[id] ?? ({} as ArchetypeDef);
    out['throw_net'] = { id: 'throw_net', archetypes: ['netman'], snare: Number(a('netman')['snare'] ?? 60), restrain_s: Number(a('netman')['restrain_s'] ?? 2.5) };
    out['lasso'] = { id: 'lasso', archetypes: ['roper'], snare: Number(a('roper')['snare'] ?? 40) };
    out['bolas'] = { id: 'bolas', archetypes: ['bolas_man'], snare: Number(a('bolas_man')['snare'] ?? 35), trip_s: Number(a('bolas_man')['prone_s'] ?? 1.5) };
    out['bloodhound_pair'] = { id: 'bloodhound_pair', archetypes: ['bloodhound_handler'], snare: Number(a('bloodhound_handler')['dog_snare'] ?? 25) };
    out['chaperone_grapple'] = { id: 'chaperone_grapple', archetypes: ['chaperone'], snare_per_s: Number(a('chaperone')['snare_per_s'] ?? 20) };
    out['tape_measure'] = { id: 'tape_measure', archetypes: ['valet'], snare: Number(a('valet')['snare_per_touch'] ?? 15), polish: Number(a('valet')['polish_per_touch'] ?? 5) };
    out['sleeping_draught'] = { id: 'sleeping_draught', archetypes: ['apothecary'], drowsy_s: Number(a('apothecary')['drowsy_s'] ?? 10), snare_per_s_while_drowsy: Number(a('apothecary')['drowsy_snare_per_s'] ?? 8) };
  }
  // Archetype records that still name a tool by an old name.
  for (const arch of Object.values(archetypes)) {
    const t = arch.tool;
    if (t && !out[t] && TOOL_ALIASES[t] && out[TOOL_ALIASES[t]!]) fixes.push(`agency.json archetypes.${arch.id}.tool "${t}" is not a tools id; read as "${TOOL_ALIASES[t]}"`);
  }
  return out;
}

export function toolId(data: AgencyData, id: string): string {
  return data.tools[id] ? id : TOOL_ALIASES[id] ?? id;
}

/**
 * Normalise agency.json. `trains` is economy.json's `trains` block (optional).
 */
export function normaliseAgencyData(raw: any, trains?: any): NormalisedAgencyData {
  const fixes: string[] = [];
  const home = (raw.trail.home_turf_regions as string[]).map((r) => {
    const c = canonicalRegion(r);
    if (c !== r) fixes.push(`agency.json trail.home_turf_regions: "${r}" normalised to "${c}" (fix the file)`);
    return c;
  });
  const archetypes: Record<string, ArchetypeDef> = {};
  for (const a of raw.archetypes as ArchetypeDef[]) archetypes[a.id] = { ...a };
  const routes: Record<string, RouteDef> = {};
  for (const r of raw.capture.routes as RouteDef[]) routes[r.id] = { ...r };

  const fc: Record<string, [number, number]> = {};
  for (const [k, v] of Object.entries(raw.dossier.chapter_floor_cap as Record<string, [number, number]>)) fc[k] = [v[0], v[1]];
  const maxCh = Math.max(...Object.keys(fc).map(Number));
  if (maxCh < STORY_CHAPTERS + 1) {
    const last = fc[String(maxCh)]!;
    for (let ch = maxCh + 1; ch <= STORY_CHAPTERS + 1; ch++) fc[String(ch)] = [last[0], last[1]];
    fixes.push(
      `agency.json dossier.chapter_floor_cap stops at chapter ${maxCh}; the story has ${STORY_CHAPTERS} chapters and an epilogue (BRIEF 10): chapters ${maxCh + 1}-${STORY_CHAPTERS + 1} reuse [${last.join(', ')}]`,
    );
  }

  const cw: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(raw.director.context_weights as Record<string, string[]>)) cw[k] = [...v];
  // Doc 13 template 40 (agency_impostor, T2+, towns and stations) and 14.5 (Plunkett Special, T5, rail) are
  // agency encounters the Director owns but the data's context lists omit.
  if (!cw['town']?.includes('impostor')) {
    cw['town'] = [...(cw['town'] ?? []), 'impostor'];
    cw['rail'] = [...(cw['rail'] ?? []), 'impostor'];
    fixes.push('agency.json director.context_weights lacks the agency_impostor encounter (doc 13 #40, T2+ towns/stations): added to town and rail');
  }
  if (!cw['rail']?.includes('special_delivery')) {
    cw['rail'] = [...(cw['rail'] ?? []), 'special_delivery'];
    cw['road'] = [...(cw['road'] ?? []), 'special_delivery'];
    fixes.push('agency.json director.context_weights lacks the Plunkett Special (doc 9.4 / 14.5, Tier 5): added to rail and road');
  }

  const data: AgencyData = {
    trail: { ...raw.trail, home_turf_regions: home },
    dossier: { tiers: raw.dossier.tiers, chapter_floor_cap: fc },
    heat_sources: raw.heat_sources,
    reducers: raw.reducers,
    director: { ...raw.director, context_weights: cw },
    archetypes,
    nonlethal_rules: raw.nonlethal_rules,
    snare: raw.snare,
    talk_options: raw.talk_options,
    traps: raw.traps,
    tools: normaliseTools(raw, archetypes, fixes),
    capture: { ...raw.capture, routes },
    trains: {
      snatch_team_chance_tier3: trains?.snatch_team_chance_tier3 ?? 0.2,
      plunkett_special_kmh: trains?.plunkett_special_kmh ?? (archetypes['special_delivery']?.['rail_speed_kmh'] as number) ?? 70,
      conductor_knows_harrowgate: trains?.conductor_knows_harrowgate ?? { ht: 0.5, gilded_limited: 0.9 },
    },
  };
  return { data, fixes };
}
