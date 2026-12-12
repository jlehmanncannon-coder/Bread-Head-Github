/**
 * Crowd memory: Town Talk (3.6). Each settlement keeps a ledger of what its residents witnessed.
 * Weights decay with a 3-game-day half-life (21 for big deeds), spread daily to settlements within 6 km
 * (40%, or 60% along rail), and feed prices, Palaver disposition, lawman wariness and Camp Gossip.
 */
import { clamp, distance, gameDay, type GameTime } from '../core';
import { stateOfWitness } from './awareness';
import { crimeFor, type LawData } from './data';
import type { Deed, Witness } from './ports';
import { emit, type LawContext, type LawState, type TalkEntry } from './state';

/**
 * Town Talk weight per deed type. No data file carries `town_talk_weight` yet (design 3.6 names the field):
 * these defaults are derived from the doc; pass your own table to override. Crimes not listed weigh
 * -(bounty in dollars / 2.5), clamped to [-40, -2]. Positive is admired, negative is feared.
 */
export const DEFAULT_TALK_WEIGHTS: Record<string, number> = {
  help_stranger: 6,
  return_lost_item: 4,
  return_lost_pet: 4,
  donate: 3,
  spare_enemy: 3,
  saved_town: 30,
  massacre: -60,
  brawl: -2,
  posh_kindness_tip: 4,
  posh_palaver: 3,
  slip: 3,
  deliver_hunter: 5,
  pay_bounty_voluntarily: 2,
};

export function talkWeight(data: LawData, deed: Deed, table: Record<string, number> = DEFAULT_TALK_WEIGHTS): number {
  const mag = deed.magnitude > 0 ? deed.magnitude : 1;
  if (deed.deed_type in table) return table[deed.deed_type]! * Math.min(3, mag);
  const crime = crimeFor(data, deed.deed_type);
  if (crime) return -clamp(crime.bounty_c / 250, 2, 40);
  if ((deed.tags ?? []).includes('posh')) return 3;
  return 0;
}

function halfLife(data: LawData, e: TalkEntry): number {
  return e.big ? data.town_talk.big_deed_half_life_game_days : data.town_talk.half_life_game_days;
}

/** Current weight of an entry. */
export function entryWeight(data: LawData, e: TalkEntry, now: GameTime): number {
  const days = Math.max(0, gameDay(now) - e.day);
  return e.weight * Math.pow(0.5, days / halfLife(data, e));
}

/** Record a witnessed deed in the settlement where it happened (needs >= 1 resident Witness). */
export function townTalkOnDeed(s: LawState, ctx: LawContext, deed: Deed, witnesses: Witness[], table?: Record<string, number>): TalkEntry | null {
  const { ports, data } = ctx;
  const settlement = ports.world.settlementAt(deed.pos);
  if (!settlement) return null;
  const seen = witnesses.filter((w) => {
    const st = stateOfWitness(data.perception, w);
    if (st !== 'witness' && st !== 'recognised') return false;
    const npc = ports.npcs.get(w.npc_id);
    return !npc || npc.settlement === null || npc.settlement === settlement;
  });
  if (!seen.length) return null;
  const w = talkWeight(data, deed, table);
  if (w === 0) return null;
  const e: TalkEntry = {
    deed_type: deed.deed_type,
    weight: w,
    day: gameDay(ports.clock.now()),
    identified: seen.some((x) => x.identified) && !deed.masked,
    masked_profile_id: deed.masked ? `masked_${ports.player.outfit().join('+')}` : null,
    posh: (deed.tags ?? []).includes('posh'),
    big: data.town_talk.big_deeds.includes(crimeFor(data, deed.deed_type)?.id ?? deed.deed_type),
    from: null,
    spread: false,
  };
  (s.town_talk[settlement] ??= []).push(e);
  return e;
}

/** Daily: drop faded entries; first-hand entries with |weight| >= 5 copy to neighbours within 6 km (once). */
export function townTalkDaily(s: LawState, ctx: LawContext): void {
  const { data, ports } = ctx;
  const now = ports.clock.now();
  const tt = data.town_talk;
  const all = ports.world.settlements();
  for (const [sid, entries] of Object.entries(s.town_talk)) {
    const here = all.find((x) => x.id === sid);
    for (const e of entries) {
      const w = entryWeight(data, e, now);
      if (e.from !== null || e.spread || Math.abs(w) < tt.spread_min_weight || !here) continue;
      e.spread = true;
      for (const other of all) {
        if (other.id === sid || distance(other.pos, here.pos) > tt.spread_radius_m) continue;
        const frac = here.rail_links.includes(other.id) ? tt.spread_frac_rail : tt.spread_frac;
        (s.town_talk[other.id] ??= []).push({ ...e, weight: w * frac, day: gameDay(now), from: sid });
      }
    }
  }
  for (const sid of Object.keys(s.town_talk)) {
    s.town_talk[sid] = s.town_talk[sid]!.filter((e) => Math.abs(entryWeight(data, e, now)) >= 0.5);
    if (!s.town_talk[sid]!.length) delete s.town_talk[sid];
  }
}

export interface TalkSummary {
  positive: number;
  negative: number;
  /** Multiplier on legal shop prices: 1 +/- up to 10% (feared men pay more). */
  price_mult: number;
  /** Palaver base disposition, +/- 15. */
  palaver: number;
  /** Lawmen are wary on sight (Tier 1 pre-alert): negative identified weight >= 20. */
  prealert: boolean;
  /** Posh entries ("the fancy-talking fella") with weight >= 10, for Camp Gossip (6.3). */
  posh_entries: number;
}

export function townTalkSummary(s: LawState, data: LawData, settlement: string, now: GameTime): TalkSummary {
  const tt = data.town_talk;
  let pos = 0;
  let neg = 0;
  let negIdentified = 0;
  let posh = 0;
  for (const e of s.town_talk[settlement] ?? []) {
    const w = entryWeight(data, e, now);
    if (w > 0) pos += w;
    else neg += w;
    if (w < 0 && e.identified) negIdentified += -w;
    if (e.posh && Math.abs(w) >= tt.posh_gossip_weight) posh++;
  }
  const sum = pos + neg;
  return {
    positive: pos,
    negative: neg,
    price_mult: 1 + clamp(-sum * 0.005, -tt.price_mod_max, tt.price_mod_max),
    palaver: clamp(sum * 0.75, -tt.palaver_mod_max, tt.palaver_mod_max),
    prealert: negIdentified >= tt.lawman_prealert_weight,
    posh_entries: posh,
  };
}

/** When the player walks into a pre-alerted town, tell the AI (once per entry into the town). */
export function prealertStep(s: LawState, ctx: LawContext): void {
  const here = ctx.ports.world.settlementAt(ctx.ports.player.pos());
  if (here === s.prealert_in) return;
  s.prealert_in = here;
  if (here && townTalkSummary(s, ctx.data, here, ctx.ports.clock.now()).prealert) emit(ctx, 'law:prealert', { settlement: here });
}
