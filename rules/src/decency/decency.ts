/**
 * Decency (doc section 5): the honour axis, -100..+100, start +5. How the world judges how he treats people.
 * Data: honor.json (bands, deeds, diminishing, effects); law.json `decency_band_mults` and `crimes[].decency`.
 * State is plain JSON (save domain "Decency / Standing").
 */
import { clamp, gameDay, type Effect, type EventBus, type GameTime } from '../core';
import type { Deed } from '../deeds';

// ---------------------------------------------------------------- data shapes

export interface DecencyDeedRule {
  delta?: number | [number, number];
  delta_per_500c?: number;
  daily_cap?: number;
  witness_scaled?: boolean;
  witnessed_mult?: number;
  low_class_delta?: number;
  refund_frac?: number;
  window_real_min?: number;
  cover_category?: string;
}

export interface HonorData {
  min: number;
  max: number;
  start: number;
  band_hysteresis: number;
  bands: { id: number; name: string; min: number; max: number }[];
  diminishing: { full_value_per_game_day: number; after_mult: number };
  deeds: Record<string, DecencyDeedRule>;
  effects: {
    legal_shop_price_per_point: number;
    fence_price_per_point: number;
    palaver_disposition_per_point: number;
    tier1_warning_instead_of_fine: { decency_min: number; crime_max_c: number };
    hunters_shoot_on_sight_max: number;
    unlocks: Record<string, string[]>;
  };
}

export interface LawBandMult {
  band: number;
  report_speed: number;
  new_bounty: number;
  stop_bonus_pts: number;
  hunter_tier_shift?: number;
  hunter_tier_shift_above_c?: number;
  hunter_surrender_offer_s?: number;
  poster: string;
}

export interface DecencyConfig {
  honor: HonorData;
  /** law.json `decency_band_mults` (doc 5.5). */
  lawBandMults: LawBandMult[];
  /** law.json crimes: decency for crime ids without an honor.json deed (doc 8.1 Decency column). */
  crimeDecency: Record<string, number>;
}

/**
 * Law crime ids that are the same act as an honor.json deed. Emitters may use either id; Decency applies the honor rule.
 * (`robbery_ht_property` -> `rob_ht_property` is the neutral one.)
 */
export const CRIME_TO_HONOR: Record<string, string> = {
  robbery_person: 'rob_person',
  robbery_store: 'rob_store',
  robbery_stagecoach: 'rob_stagecoach_passengers',
  robbery_train: 'rob_train_passengers',
  robbery_ht_property: 'rob_ht_property',
  menacing_witness: 'intimidate_witness',
};

/** Doc names that differ from honor.json ids (doc 5.3 table vs data). */
export const DOC_ALIASES: Record<string, string> = {
  loot_body: 'loot_civilian_body',
  cheat_at_cards: 'cheat_at_cards_caught',
};

export function buildDecencyConfig(honor: HonorData, law?: { decency_band_mults?: LawBandMult[]; crimes?: { id: string; decency?: number }[] }): DecencyConfig {
  const crimeDecency: Record<string, number> = {};
  for (const c of law?.crimes ?? []) if (typeof c.decency === 'number') crimeDecency[c.id] = c.decency;
  return { honor, lawBandMults: law?.decency_band_mults ?? [], crimeDecency };
}

// ---------------------------------------------------------------- state

export interface DecencyState {
  version: 1;
  value: number;
  /** Displayed band 1..7 (with hysteresis). */
  band: number;
  /** Diminishing-returns and daily-cap counters for `day`. */
  day: number;
  counts: Record<string, number>;
  dailySums: Record<string, number>;
  /** Recent harms for the Apologise refund (5 real min = 150 game min). */
  harms: { t: GameTime; target: string | null; delta: number; refunded: boolean }[];
  /** Ring of the last 50 changes (doc 1.6) for the HUD "why" and QA. */
  log: { t: GameTime; delta: number; source: string }[];
  /** Highest / lowest band ever reached (for unlocks). */
  reachedBands: number[];
}

declare module '../core/events' {
  interface RuleEvents {
    decency_band_changed: { from: number; to: number; value: number; name: string };
    /** Robbing the family's own property: neutral, and the game notices (internal monologue only; `gangNearby` = do not voice). */
    ht_inheritance_quip: { deedSeq: number; gangNearby: boolean };
  }
}

/** Raw band for a value (no hysteresis). */
export function rawBand(cfg: DecencyConfig, value: number): number {
  const v = clamp(value, cfg.honor.min, cfg.honor.max);
  for (const b of cfg.honor.bands) if (v >= b.min - 0.5 && v <= b.max + 0.5) return b.id;
  return v < 0 ? cfg.honor.bands[0]!.id : cfg.honor.bands[cfg.honor.bands.length - 1]!.id;
}

/**
 * Band with hysteresis (doc 5.2): to leave the current band the value must go `band_hysteresis` (3) points past
 * its edge (above max + 3 or below min - 3). Large jumps can move several bands at once.
 */
export function bandWithHysteresis(cfg: DecencyConfig, current: number, value: number): number {
  const h = cfg.honor.band_hysteresis;
  const bands = cfg.honor.bands;
  let b = current;
  for (;;) {
    const cur = bands.find((x) => x.id === b)!;
    if (value > cur.max + h && b < bands[bands.length - 1]!.id) b++;
    else if (value < cur.min - h && b > bands[0]!.id) b--;
    else break;
  }
  return b;
}

export function bandName(cfg: DecencyConfig, band: number): string {
  return cfg.honor.bands.find((b) => b.id === band)?.name ?? '';
}

export function createDecencyState(cfg: DecencyConfig, t: GameTime = 0, value = cfg.honor.start): DecencyState {
  const band = rawBand(cfg, value);
  return { version: 1, value, band, day: gameDay(t), counts: {}, dailySums: {}, harms: [], log: [], reachedBands: [band] };
}

export interface DecencyCtx {
  state: DecencyState;
  cfg: DecencyConfig;
  bus?: EventBus;
}

/** Change the value directly (mission / dialogue `decency` effects). Returns the applied delta. */
export function addDecency(ctx: DecencyCtx, delta: number, t: GameTime, source: string): number {
  const s = ctx.state;
  const old = s.value;
  s.value = clamp(old + delta, ctx.cfg.honor.min, ctx.cfg.honor.max);
  const applied = s.value - old;
  if (applied !== 0) {
    s.log.push({ t, delta: applied, source });
    while (s.log.length > 50) s.log.shift();
  }
  const nb = bandWithHysteresis(ctx.cfg, s.band, s.value);
  if (nb !== s.band) {
    const from = s.band;
    s.band = nb;
    if (!s.reachedBands.includes(nb)) s.reachedBands.push(nb);
    ctx.bus?.emit('decency_band_changed', { from, to: nb, value: s.value, name: bandName(ctx.cfg, nb) });
  }
  return applied;
}

function rollDay(s: DecencyState, t: GameTime): void {
  const d = gameDay(t);
  if (d !== s.day) { s.day = d; s.counts = {}; s.dailySums = {}; }
}

/** Resolve the honor.json rule for a deed type (aliases, crime ids). */
export function decencyRuleFor(cfg: DecencyConfig, type: string): { id: string; rule: DecencyDeedRule } | null {
  const id = DOC_ALIASES[type] ?? CRIME_TO_HONOR[type] ?? type;
  const rule = cfg.honor.deeds[id];
  if (rule) return { id, rule };
  if (type in cfg.crimeDecency) return { id: type, rule: { delta: cfg.crimeDecency[type] } };
  return null;
}

/** Is this deed a robbery / theft of Harrowgate Transcontinental property? (doc 5.3 `rob_ht_property`: 0) */
export function isHtRobbery(deed: Deed): boolean {
  if (deed.owner !== 'ht' && !deed.tags.includes('ht_property')) return false;
  return deed.tags.includes('robbery') || /^rob|^robbery|theft|loot/.test(deed.type);
}

/**
 * What Decency a deed is worth before diminishing returns (doc 5.3). Pure.
 * - range deltas (`help_stranger` 3..8): `data.template_delta` clamped into the range, else the low end;
 * - `donate`: +1 per $5 from `data.amount_c`;
 * - `rob_person`: low-class victims (`data.target_class == 'low'`) use `low_class_delta`;
 * - `witness_scaled`: x (0.5 + 0.5 x min(1, sum of witness weights));
 * - `witnessed_mult` (murder x2) when anyone saw it (sum w > 0);
 * - H.T. property: 0.
 */
export function deedDecencyValue(cfg: DecencyConfig, deed: Deed): { id: string; value: number; rule: DecencyDeedRule } | null {
  const r = decencyRuleFor(cfg, deed.type);
  if (!r) return null;
  if (isHtRobbery(deed)) return { id: 'rob_ht_property', value: 0, rule: r.rule };
  const rule = r.rule;
  let v = 0;
  if (Array.isArray(rule.delta)) {
    const td = deed.data?.template_delta;
    v = typeof td === 'number' ? clamp(td, rule.delta[0], rule.delta[1]) : rule.delta[0];
  } else if (typeof rule.delta === 'number') {
    v = rule.delta;
  } else if (typeof rule.delta_per_500c === 'number') {
    v = (Number(deed.data?.amount_c ?? 0) / 500) * rule.delta_per_500c;
  }
  if (typeof rule.low_class_delta === 'number' && deed.data?.target_class === 'low') v = rule.low_class_delta;
  const sumW = deed.witnesses.reduce((a, w) => a + w.weight, 0);
  if (rule.witness_scaled) v *= 0.5 + 0.5 * Math.min(1, sumW);
  if (typeof rule.witnessed_mult === 'number' && sumW > 0) v *= rule.witnessed_mult;
  return { id: r.id, value: v, rule };
}

/**
 * The Decency consumer of the deed pipeline (doc 1.5 step 2). Register:
 * `addDeedConsumer(pipeline, 'decency', (d) => decencyOnDeed(ctx, d))`. Returns the applied delta.
 */
export function decencyOnDeed(ctx: DecencyCtx, deed: Deed): number {
  const s = ctx.state;
  rollDay(s, deed.t);
  if (deed.type === 'apologise') return apologise(ctx, deed);
  const dv = deedDecencyValue(ctx.cfg, deed);
  if (!dv) return 0;
  if (dv.id === 'rob_ht_property') {
    ctx.bus?.emit('ht_inheritance_quip', { deedSeq: deed.seq, gangNearby: deed.witnesses.some((w) => w.gang && w.weight > 0) });
    return 0;
  }
  if (dv.value === 0) return 0;
  // Diminishing returns: full value the first 3 times per game day, then x0.25.
  const n = (s.counts[dv.id] = (s.counts[dv.id] ?? 0) + 1);
  const dim = ctx.cfg.honor.diminishing;
  let v = dv.value * (n <= dim.full_value_per_game_day ? 1 : dim.after_mult);
  // Daily caps (feed_animal +3/day, antagonize -3/day, donate +10/day).
  if (typeof dv.rule.daily_cap === 'number') {
    const cap = dv.rule.daily_cap;
    const used = s.dailySums[dv.id] ?? 0;
    v = cap >= 0 ? Math.max(0, Math.min(v, cap - used)) : Math.min(0, Math.max(v, cap - used));
    s.dailySums[dv.id] = used + v;
  }
  const applied = addDecency(ctx, v, deed.t, deed.type);
  if (applied < 0) {
    s.harms.push({ t: deed.t, target: deed.target, delta: applied, refunded: false });
    while (s.harms.length > 20) s.harms.shift();
  }
  return applied;
}

/** Apologise (doc 4.3): COOL after hurting someone within 5 real min refunds 25% of that harm. */
function apologise(ctx: DecencyCtx, deed: Deed): number {
  const s = ctx.state;
  const rule = ctx.cfg.honor.deeds.apologise ?? { refund_frac: 0.25, window_real_min: 5 };
  const windowGameS = (rule.window_real_min ?? 5) * 60 * 30;
  for (let i = s.harms.length - 1; i >= 0; i--) {
    const h = s.harms[i]!;
    if (h.refunded || deed.t - h.t > windowGameS) continue;
    if (deed.target !== null && h.target !== deed.target) continue;
    h.refunded = true;
    return addDecency(ctx, -h.delta * (rule.refund_frac ?? 0.25), deed.t, 'apologise');
  }
  return 0;
}

/** Apply an incoming `decency` Effect (missions, dialogue `honor:` keys, slip rewards). Returns true if handled. */
export function applyDecencyEffect(ctx: DecencyCtx, e: Effect, t: GameTime): boolean {
  if (e.kind !== 'decency') return false;
  addDecency(ctx, e.delta, t, e.reason ?? 'effect');
  return true;
}

// ---------------------------------------------------------------- queries (doc 5.4, 5.5)

export interface DecencyEffects {
  value: number;
  band: number;
  bandName: string;
  /** Legal shop price multiplier: 1 - 0.001 x Decency (+-10%). */
  legalShopPriceMult: number;
  /** Fence price multiplier: 1 + 0.0005 x Decency (crooks give saints worse deals). */
  fencePriceMult: number;
  /** Palaver disposition term: +0.25 x Decency (flip the sign for outlaw archetypes). */
  palaverDisposition: number;
  /** Tier-1 lawman gives a warning instead of arrest for crimes up to this many cents (0 = never). */
  lawWarningMaxC: number;
  /** Bounty hunters shoot on sight (else they try to take him alive). */
  huntersShootOnSight: boolean;
  /** Law multipliers for this band (doc 5.5). */
  law: { reportSpeed: number; newBounty: number; stopBonusPts: number; hunterTierShift: number; hunterTierShiftAboveC: number | null; surrenderOfferS: number; poster: string };
  /** Gang greeting / tease hook: `parson` at >= +60, `nervous` at <= -60, else `normal` (no Hunch change). */
  gangAttitude: 'parson' | 'nervous' | 'normal';
  /** Greeting key for barks and Town Talk (`decency_band` story hook). */
  greeting: string;
}

export function decencyEffects(cfg: DecencyConfig, state: Pick<DecencyState, 'value' | 'band'>): DecencyEffects {
  const D = state.value;
  const e = cfg.honor.effects;
  const lm = cfg.lawBandMults.find((m) => m.band === state.band);
  return {
    value: D,
    band: state.band,
    bandName: bandName(cfg, state.band),
    legalShopPriceMult: 1 + e.legal_shop_price_per_point * D,
    fencePriceMult: 1 + e.fence_price_per_point * D,
    palaverDisposition: e.palaver_disposition_per_point * D,
    lawWarningMaxC: D >= e.tier1_warning_instead_of_fine.decency_min ? e.tier1_warning_instead_of_fine.crime_max_c : 0,
    huntersShootOnSight: D <= e.hunters_shoot_on_sight_max,
    law: {
      reportSpeed: lm?.report_speed ?? 1,
      newBounty: lm?.new_bounty ?? 1,
      stopBonusPts: lm?.stop_bonus_pts ?? 0,
      hunterTierShift: lm?.hunter_tier_shift ?? 0,
      hunterTierShiftAboveC: lm?.hunter_tier_shift_above_c ?? null,
      surrenderOfferS: lm?.hunter_surrender_offer_s ?? 0,
      poster: lm?.poster ?? 'none',
    },
    gangAttitude: D >= 60 ? 'parson' : D <= -60 ? 'nervous' : 'normal',
    greeting: `band${state.band}`,
  };
}

/** Encounter template gate (doc 13 `decency_min` / `decency_max`). */
export function passesDecencyGate(value: number, gate: { decency_min?: number; decency_max?: number }): boolean {
  return (gate.decency_min === undefined || value >= gate.decency_min) && (gate.decency_max === undefined || value <= gate.decency_max);
}

/** Outfit / perk unlocks earned by reaching band 7 or band 1 (doc 5.4). */
export function decencyUnlocks(cfg: DecencyConfig, state: Pick<DecencyState, 'reachedBands'>): string[] {
  const out: string[] = [];
  for (const b of state.reachedBands) out.push(...(cfg.honor.effects.unlocks[`band${b}`] ?? []));
  return out;
}

/**
 * Endings (doc 5.4 / 6.10 ending matrix; story bible 7 gates). Decency is the bible's "honor".
 * People's Line needs honor >= 30 (and Trust >= 70, ledger delivered); The Horse needs honor >= 0 (and max bond).
 */
export function endingGates(decency: number, trust: number | null, flags: { ledger_delivered?: boolean; horse_bond_max?: boolean } = {}): Record<'chairman' | 'cousin' | 'peoples_line' | 'walk_out' | 'horse', boolean> {
  return {
    chairman: true,
    walk_out: true,
    cousin: !!flags.ledger_delivered,
    peoples_line: !!flags.ledger_delivered && (trust ?? 0) >= 70 && decency >= 30,
    horse: !!flags.horse_bond_max && decency >= 0,
  };
}

/** The Chairman ending's tone: high honor governs, low honor becomes a baron (bible 7). */
export const chairmanVariant = (decency: number): 'governor' | 'baron' => (decency >= 0 ? 'governor' : 'baron');
