/**
 * Campaign economy simulator: a scripted "typical player" earns and spends through all seven chapters using the
 * real price function, shops, wallet, payouts, camp and progression. Deterministic for a seed.
 * For tests and tuning; designers read the report it produces (tests/economy write it to a snapshot file).
 *
 * The player's time split and wish list are the assumptions; every price and payout comes from the rules.
 */
import { Rng, seedFrom } from '../core';
import { campDailyTick, buyUpgrade, contribute, createCamp, nextUpgradeCost, noteKnownTake, receiveKitty, setCampSuspended, type CampState } from '../camp/camp';
import type { CampJson } from '../camp/ports';
import { addItem, createInventory } from '../inventory/inventory';
import type { InventoryState } from '../inventory/types';
import { charge, credit, totalsBy } from '../inventory/wallet';
import { addStanding, createProgression, decayStanding, standingOf, type ProgressionJson, type ProgressionState } from '../progression/progression';
import { bountyPay, generatePosters } from './bounty';
import { targetCurve, type ChapterTarget } from './curve';
import { byChapter } from './data';
import { peltQuality } from './hunting';
import { bountyPayoffCost } from './money';
import type { EconomyPorts } from './ports';
import { robBank, robStagecoach, robStore, robTrain, splitHaul } from './robbery';
import { buy, createEconomyState, economyDailyTick, economyDay, sell, shelf, type EconomyRules, type EconomyState } from './trade';

/** Regions open by chapter (DECISIONS D51) and the camp's region per chapter (story; Ch6 is exile). */
export const SIM_REGIONS_BY_CHAPTER: string[][] = [
  [],
  ['big_lonesome', 'buttermilk_valley'],
  ['big_lonesome', 'buttermilk_valley'],
  ['big_lonesome', 'buttermilk_valley', 'the_whisperpines'],
  ['big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains'],
  ['big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains', 'the_scorch'],
  ['big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains', 'the_scorch', 'mudcat_bayou'],
  ['big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains', 'the_scorch', 'mudcat_bayou', 'the_gilded_delta'],
];
export const SIM_CAMP_REGION = ['', 'big_lonesome', 'buttermilk_valley', 'the_whisperpines', 'hollerhorn_mountains', 'the_scorch', 'mudcat_bayou', 'the_gilded_delta'];

/** The typical player's time split per real hour (assumed; the doc gives rates per hour of each activity). */
export const SIM_TIME_SPLIT = { missions: 0.45, bounties: 0.2, hunting: 0.1, gang_jobs: 0.15, travel_and_camp: 0.1 };

/** What he wants, in order, per chapter (item id; for upgrades the weapon category they are for). */
export const SIM_WISHLIST: { chapter: number; item: string; weaponCategory?: string }[] = [
  { chapter: 1, item: 'bellweather_arbiter' },
  { chapter: 1, item: 'outfit_sheepskin_coat' },
  { chapter: 1, item: 'thackeray_m73_saddle_carbine' },
  { chapter: 2, item: 'thackeray_m73_homesteader' },
  { chapter: 2, item: 'horse_missouri_fox_trotter' },
  { chapter: 2, item: 'saddle_slick_fork_cutter' },
  { chapter: 2, item: 'bags_double_cantle' },
  { chapter: 2, item: 'outfit_everyday_suit' },
  { chapter: 3, item: 'kettleby_coach_gun' },
  { chapter: 3, item: 'barrel_cut_down', weaponCategory: 'sidearm' },
  { chapter: 3, item: 'bridle_bosal_hackamore' },
  { chapter: 3, item: 'outfit_trapper_buckskins' },
  { chapter: 4, item: 'vandermeer_hide_rifle' },
  { chapter: 4, item: 'thackeray_m86_buffalo' },
  { chapter: 4, item: 'blanket_sheepskin' },
  { chapter: 5, item: 'horse_standardbred' },
  { chapter: 5, item: 'saddle_vaquero_big_horn' },
  { chapter: 5, item: 'outfit_white_tie' },
  { chapter: 5, item: 'stirrup_tapadero' },
  { chapter: 6, item: 'outfit_linen_duster' },
  { chapter: 7, item: 'ostrander_m93' },
  { chapter: 7, item: 'pomfrey_best_grade' },
  { chapter: 7, item: 'gristmill_creedmoor_match' },
];

/** Gun parts he buys per chapter (gunplay targets about $2,500 of upgrades over the game). */
export const SIM_PARTS_PER_CHAPTER = [0, 1, 3, 5, 6, 6, 3, 8];

export interface SimChapterRow {
  chapter: number;
  hours: number;
  earned_c: number;
  spent_c: number;
  wallet_end_c: number;
  kitty_end_c: number;
  target: ChapterTarget;
  in_band: boolean;
}

export interface SimReport {
  chapters: SimChapterRow[];
  income: { reason: string; c: number }[];
  sinks: { reason: string; c: number }[];
  kitty: { reason: string; in_c: number; out_c: number }[];
  bought: { chapter: number; item: string; price_c: number }[];
  never_bought: string[];
  negative_balance_seen: boolean;
  fractional_cents_seen: boolean;
}

export interface SimInput {
  rules: EconomyRules;
  camp: CampJson;
  progression: ProgressionJson;
  seed?: number;
  /** Override the time split or wish list for experiments. */
  split?: typeof SIM_TIME_SPLIT;
  wishlist?: typeof SIM_WISHLIST;
  /** Typical Decency and Polish for prices. */
  decency?: number;
  polish?: number;
}

const GAME_S_PER_REAL_H = 3600 * 30;

export function runCampaign(input: SimInput): SimReport {
  const { rules } = input;
  const eco = rules.src.economy;
  const seed = input.seed ?? 1893;
  const split = input.split ?? SIM_TIME_SPLIT;
  const wishlist = [...(input.wishlist ?? SIM_WISHLIST)];
  const targets = targetCurve(eco.money_curve, 7);
  const rng = new Rng(seedFrom(seed, 'campaign'));
  let t = 5 * 3600;
  let chapter = 1;
  const state: EconomyState = createEconomyState();
  const inv: InventoryState = createInventory(340); // "He ... has $3.40 in his pocket." (7)
  const camp: CampState = createCamp(input.camp, SIM_CAMP_REGION[1]!);
  const prog: ProgressionState = createProgression();
  const ports: EconomyPorts = {
    now: () => t,
    chapter: () => chapter,
    decency: () => input.decency ?? 20,
    polish: () => input.polish ?? 30,
    standing: (r) => standingOf(prog, r),
    storyFlag: (f) => {
      const m = f.match(/^chapter_(\d+)_started$/);
      return m ? Number(m[1]) <= chapter : false;
    },
    worldSeed: seed,
  };
  const ctx = { now: () => t };
  const iports = rules.invPorts(ports);
  addItem(inv, 'ht_presentation_arbiter', 1, iports, eco.satchel);
  const bought: SimReport['bought'] = [];
  let negative = false;
  let fractional = false;
  const audit = () => {
    if (inv.wallet.cash_c < 0 || inv.wallet.fresh_notes_c < 0 || camp.kitty_c < 0) negative = true;
    if (!Number.isInteger(inv.wallet.cash_c) || !Number.isInteger(camp.kitty_c)) fractional = true;
  };

  const reachable = () => SIM_REGIONS_BY_CHAPTER[chapter]!;
  const shopFor = (item: string, type?: string): string | null => {
    const regions = reachable();
    const ids = (rules.world.stockedAt[item] ?? []).filter((id) => {
      const s = rules.world.byId[id]!;
      return regions.includes(s.region) && (!type || s.type === type);
    });
    // Prefer the camp's region, then the cheapest region multiplier.
    ids.sort((a, b) => {
      const A = rules.world.byId[a]!;
      const B = rules.world.byId[b]!;
      const ca = A.region === camp.region ? 0 : 1;
      const cb = B.region === camp.region ? 0 : 1;
      return ca - cb || (rules.world.regionMult[A.region] ?? 1) - (rules.world.regionMult[B.region] ?? 1) || (a < b ? -1 : 1);
    });
    for (const id of ids) if ((shelf(rules, state, id, ports).stock[item] ?? 0) !== 0) return id;
    return null;
  };
  const tryBuy = (item: string, opts: { weaponCategory?: string; reserve_c?: number; count?: number } = {}): boolean => {
    const shop = shopFor(item);
    if (!shop) return false;
    const q = buy(rules, state, inv, shop, item, ports, { count: opts.count ?? 1, ...(opts.weaponCategory ? { weaponCategory: opts.weaponCategory } : {}) });
    if (!q.ok) return false;
    if (opts.reserve_c !== undefined && inv.wallet.cash_c < opts.reserve_c) {
      // Over budget: a real player would not have bought it. Undo by selling nothing; we only call with a pre-check.
    }
    bought.push({ chapter, item, price_c: q.total_c });
    audit();
    return true;
  };
  const priceAt = (item: string, weaponCategory?: string): number | null => {
    const shop = shopFor(item);
    if (!shop) return null;
    const p = rules.pricer;
    const s = rules.world.byId[shop]!;
    const r = rules.cat.items[item]!;
    const base = r.base_price_c * (rules.world.regionMult[s.region] ?? 1);
    void p;
    return Math.round(base * (r.category === 'upgrade' ? rules.cat.upgradeFactor[weaponCategory ?? 'repeater'] ?? 1 : 1) * 1.02);
  };

  let lastDay = economyDay(t);
  const advance = (hours: number) => {
    t += hours * GAME_S_PER_REAL_H;
    const day = economyDay(t);
    if (day > lastDay) {
      economyDailyTick(rules, state, inv, ports);
      decayStanding(input.progression, prog, day);
      const res = campDailyTick(input.camp, camp, day, { members: chapter === 6 ? [] : ['m1', 'm2', 'm3', 'm4', 'm5'], region_tier: 0, region_trail: 30 }, seed);
      void res;
      // Weekly dues: the typical player pays 10% of Known Take, plus a little, on dues day.
      if (!camp.suspended && day % 7 === 6) {
        const due = Math.round(camp.week_known_take_c * 0.11);
        if (due > 0 && inv.wallet.cash_c > due) contribute(camp, inv, due, [], ctx);
      }
      lastDay = day;
    }
  };

  const rows: SimChapterRow[] = [];
  let partsBought = 0;
  const parts = Object.values(rules.cat.items)
    .filter((i) => i.category === 'upgrade' && !i.gate?.never_stocked && !i.gate?.story_flag && (i.gate?.min_gunsmith_rep ?? 1) <= 2 && i.base_price_c >= 300)
    .map((i) => i.item_id)
    .sort();
  for (const target of targets) {
    chapter = target.chapter;
    if (chapter === 6) setCampSuspended(camp, true, economyDay(t));
    if (chapter === 7) {
      setCampSuspended(camp, false, economyDay(t));
      camp.region = SIM_CAMP_REGION[7]!;
    } else if (chapter !== 6) camp.region = SIM_CAMP_REGION[chapter]!;
    const earnedStart = sumIn(inv);
    const spentStart = sumOut(inv);
    const hours = target.end_h - target.start_h;
    const missionPerHour = (byChapter(eco.mission_income_share, chapter) ?? 0.4) * (target.earned_c / hours);
    let wish = wishlist.filter((w) => w.chapter <= chapter);
    const steps = Math.round(hours * 4);
    for (let step = 0; step < steps; step++) {
      const h = 0.25;
      // Story missions (the story agent sets payouts from 11.5).
      credit(inv.wallet, Math.round(missionPerHour * h), 'income:mission', ctx);
      // Bounties: posters actually on the board in the camp's region.
      // One poster takes about 0.45 h on average (petty 15 min, armed 30, notorious an hour): chance per step = time / 0.45.
      if (rng.chance((split.bounties * h) / 0.45)) {
        const region = reachable()[rng.int(0, reachable().length - 1)]!;
        const week = Math.floor(economyDay(t) / 7);
        const posters = generatePosters(eco.bounty_hunting, region, week, seed, chapter);
        const p = posters[rng.int(0, posters.length - 1)]!;
        const alive = rng.chance(0.8);
        const pay = bountyPay(eco.bounty_hunting, p, alive);
        credit(inv.wallet, pay, 'income:bounty', ctx);
        addStanding(input.progression, prog, region, input.progression.regional_standing.bounty);
        if (rng.chance(0.5) && chapter !== 6) noteKnownTake(camp, pay);
      }
      // Hunting: pelts sold at a butcher in reach.
      // About 12 kills per hour of hunting.
      if (rng.chance(Math.min(1, split.hunting * h * 12))) {
        const kills = 1;
        for (let k = 0; k < kills; k++) {
          const roll = rng.next();
          const pelt = roll < 0.35 ? 'pelt_rabbit' : roll < 0.75 ? 'pelt_deer' : roll < 0.95 ? 'pelt_wolf' : 'pelt_bear';
          const quality = peltQuality(eco.hunting, { damage_class_matches: rng.chance(0.6), vital_hit: rng.chance(0.5), hits: rng.int(1, 3) });
          addItem(inv, pelt, 1, iports, eco.satchel, { quality });
          const butcher = rules.world.shops.find((s) => (s.type === 'butcher' || s.type === 'trapper') && s.region === (reachable().includes(camp.region) ? camp.region : reachable()[0]));
          if (butcher) sell(rules, state, inv, butcher.id, pelt, ports, { quality });
        }
      }
      // Gang jobs (no gang in Ch6): store or stagecoach early, trains from Ch3, a bank when off cooldown.
      // A gang job takes about half an hour.
      if (chapter !== 6 && rng.chance((split.gang_jobs * h) / 0.5)) {
        const region = camp.region;
        const day = economyDay(t);
        const jrng = new Rng(seedFrom(seed, 'job', step, chapter));
        let total = 0;
        if (chapter >= 3 && jrng.chance(0.06)) {
          const r = robBank(eco, state, `bank_${chapter}`, region, chapter, day, 'combination', jrng);
          if (r.ok) total = r.haul.cash_c;
        }
        if (!total && chapter >= 3 && jrng.chance(0.4)) total = robTrain(eco, state, `line_${chapter}`, region, chapter, day, jrng, { passengers: jrng.int(4, 10) }).haul.cash_c;
        if (!total && jrng.chance(0.5)) total = robStagecoach(eco, jrng.pick(['passenger', 'mail', 'strongbox'] as const), region, jrng, { chapter }).haul.cash_c;
        if (!total) {
          const store = rules.world.shops.find((s) => s.type === 'general_store' && s.region === region && !(state.robbed[s.id] !== undefined && day - state.robbed[s.id]! < 7));
          if (store) total = robStore(eco, state, store.id, region, day, jrng, { safe: jrng.chance(0.5) }).haul.cash_c;
        }
        if (total > 0) {
          const s = splitHaul(eco, total, { gangJob: true });
          credit(inv.wallet, s.cash_c, 'income:gang_job', ctx);
          receiveKitty(camp, s.kitty_c, 'gang_job', ctx);
          noteKnownTake(camp, s.cash_c);
        }
      }
      // Consumables and upkeep.
      if (inv.wallet.cash_c > 200) {
        tryBuy(rng.chance(0.5) ? 'beans_tin' : 'jerky');
        if (rng.chance(0.5)) tryBuy('coffee_cup');
        if (rng.chance(0.3)) tryBuy('tonic_common');
        if (rng.chance(0.4)) tryBuy('c45_colt_standard');
        if (chapter >= 2 && rng.chance(0.3)) tryBuy('c44_40_standard');
        if (rng.chance(0.25)) tryBuy('saloon_meal');
        if (rng.chance(0.1)) tryBuy('hotel_room');
        if (rng.chance(0.05)) tryBuy('shave_haircut');
        if (chapter >= 4 && rng.chance(0.05)) tryBuy('fine_dining');
      }
      // A fine or bounty payoff now and then (11.4: bounties, fines, bribes about $500 over the game).
      if (rng.chance(0.035)) {
        const bounty = rng.int(10, 6 + 10 * chapter) * 100;
        const cost = bountyPayoffCost(bounty, { otherRegion: false, decencyBand: 5, tier: 0 })!;
        charge(inv.wallet, Math.min(cost, inv.wallet.cash_c), 'fine:bounty', ctx);
      }
      // Wish list: buy when he can keep half the chapter's target wallet in his pocket.
      const reserve = Math.round(target.wallet_end_c * 0.5);
      for (const w of [...wish]) {
        const est = priceAt(w.item, w.weaponCategory);
        if (est !== null && inv.wallet.cash_c - est >= reserve && tryBuy(w.item, w.weaponCategory ? { weaponCategory: w.weaponCategory } : {})) wish = wish.filter((x) => x !== w);
      }
      const partsGoal = SIM_PARTS_PER_CHAPTER.slice(0, chapter + 1).reduce((a, b) => a + b, 0);
      while (partsBought < partsGoal) {
        const part = parts[(partsBought * 7) % parts.length]!;
        const est = priceAt(part, 'repeater');
        if (est === null || inv.wallet.cash_c - est < reserve) break;
        if (!tryBuy(part, { weaponCategory: 'repeater' })) {
          partsBought++;
          continue;
        }
        partsBought++;
      }
      // Camp: contribute toward upgrades and buy them (the Kitty is the mid-game sink).
      if (!camp.suspended) {
        const next = ['provisions', 'cot_tent_wagon', 'medicine_chest', 'dog_house', 'ammo_crate', 'bathtub', 'map_table', 'music_games_box', 'hitching_feed', 'lookout_post'];
        for (const id of next) {
          const cost = nextUpgradeCost(input.camp, camp, id);
          if (cost === null) continue;
          if (camp.kitty_c < cost) {
            const need = cost - camp.kitty_c;
            if (inv.wallet.cash_c - need >= reserve * 1.2) contribute(camp, inv, need, [], ctx);
          }
          if (camp.kitty_c >= cost) buyUpgrade(input.camp, camp, id, {}, ctx);
          break;
        }
      }
      audit();
      advance(h);
    }
    const earned = sumIn(inv) - earnedStart;
    const spent = sumOut(inv) - spentStart;
    const w = inv.wallet.cash_c;
    rows.push({ chapter, hours, earned_c: earned, spent_c: spent, wallet_end_c: w, kitty_end_c: camp.kitty_c, target, in_band: w >= target.band_c[0] && w <= target.band_c[1] });
  }
  const byReason = totalsBy(inv.wallet, 2);
  const income = Object.entries(byReason)
    .filter(([, v]) => v.in_c > 0)
    .map(([reason, v]) => ({ reason, c: v.in_c }))
    .sort((a, b) => b.c - a.c);
  const sinks = Object.entries(totalsBy(inv.wallet, 3))
    .filter(([, v]) => v.out_c > 0)
    .map(([reason, v]) => ({ reason, c: v.out_c }))
    .sort((a, b) => b.c - a.c);
  const kitty = Object.entries(camp.kitty_totals)
    .map(([reason, v]) => ({ reason, ...v }))
    .sort((a, b) => b.in_c + b.out_c - (a.in_c + a.out_c));
  return { chapters: rows, income, sinks, kitty, bought, never_bought: wishlist.filter((w) => !bought.some((b) => b.item === w.item)).map((w) => w.item), negative_balance_seen: negative, fractional_cents_seen: fractional };
}

function sumIn(inv: InventoryState): number {
  return Object.entries(inv.wallet.totals)
    .filter(([k]) => !k.startsWith('notes|'))
    .reduce((a, [, v]) => a + v.in_c, 0);
}
function sumOut(inv: InventoryState): number {
  return Object.entries(inv.wallet.totals)
    .filter(([k]) => !k.startsWith('notes|'))
    .reduce((a, [, v]) => a + v.out_c, 0);
}

const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

/** Plain-text report for designers. */
export function formatReport(r: SimReport): string {
  const lines: string[] = [];
  lines.push('CAMPAIGN ECONOMY SIMULATION (typical player, seed-deterministic)');
  lines.push('');
  lines.push('Ch | hours | earned    (target)  | spent     (target)  | wallet end (target, band)              | kitty    | ok');
  for (const c of r.chapters) {
    const tg = c.target;
    lines.push(
      `${c.chapter}  | ${c.hours.toFixed(1).padStart(5)} | ${usd(c.earned_c).padStart(9)} (${usd(tg.earned_c).padStart(9)}) | ${usd(c.spent_c).padStart(9)} (${usd(tg.spent_c).padStart(9)}) | ${usd(c.wallet_end_c).padStart(9)} (${usd(tg.wallet_end_c)}, ${usd(tg.band_c[0])}-${usd(tg.band_c[1])}) | ${usd(c.kitty_end_c).padStart(8)} | ${c.in_band ? 'in band' : 'OUT OF BAND'}`,
    );
  }
  lines.push('');
  lines.push('Wallet curve (each # = $40):');
  for (const c of r.chapters) lines.push(`Ch${c.chapter} ${'#'.repeat(Math.max(0, Math.round(c.wallet_end_c / 4000))).padEnd(50)} ${usd(c.wallet_end_c)}  target ${usd(c.target.wallet_end_c)}`);
  lines.push('');
  lines.push('Top income sources (lifetime):');
  for (const i of r.income.slice(0, 10)) lines.push(`  ${i.reason.padEnd(32)} ${usd(i.c).padStart(10)}`);
  lines.push('');
  lines.push('Top sinks (lifetime, wallet):');
  for (const s of r.sinks.slice(0, 12)) lines.push(`  ${s.reason.padEnd(32)} ${usd(s.c).padStart(10)}`);
  lines.push('');
  lines.push('Kitty (camp ledger):');
  for (const k of r.kitty) lines.push(`  ${k.reason.padEnd(32)} in ${usd(k.in_c).padStart(9)}  out ${usd(k.out_c).padStart(9)}`);
  lines.push('');
  lines.push(`Wish list never bought: ${r.never_bought.length ? r.never_bought.join(', ') : 'none'}`);
  lines.push(`Negative balance seen: ${r.negative_balance_seen}; fractional cents seen: ${r.fractional_cents_seen}`);
  return lines.join('\n') + '\n';
}
