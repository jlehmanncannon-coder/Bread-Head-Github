/**
 * The Family Purse (doc 7): Wire Home, signing on Father's account, Fresh H.T. Notes and washing them, and the
 * family lawyers. Each returns the Effects other modules apply (money, Fresh Notes, Trail, Dossier, agency dispatch)
 * and applies its own Cover consequences (Polish, deeds seen by the gang, society-page stories).
 *
 * Effect vocabulary used here (custom types, documented in README):
 *   { kind: 'custom', type: 'fresh_notes', data: { cents } }        Fresh H.T. Notes balance change (economy owns it)
 *   { kind: 'custom', type: 'agency_dispatch', data: { reason, office?, eta_real_min? } }
 *   { kind: 'custom', type: 'accountant_encounter', data: { region } }
 *   { kind: 'custom', type: 'clear_all_bounties' }                  law: pay every bounty, masked ones too
 *   { kind: 'custom', type: 'town_talk', data: { settlement, tag: 'posh', weight } }
 */
import { gangWitness, type Deed } from '../deeds';
import type { Effect } from '../core';
import { chapter, now, realSToGameS, recordDeed, type CoverCtx } from './context';
import { addKnownTake, coverOnDeed, type CoverSinkHolder } from './gains';
import { addPolish } from './polish';
import type { GangView } from './ports';
import type { ActionResult } from './types';

const onDeed = (ctx: CoverCtx, d: Deed) => coverOnDeed(ctx as CoverCtx & CoverSinkHolder, d);
const fp = (ctx: CoverCtx) => ctx.cfg.data.family_purse;

/** Queue a society-page story: G +gain when the paper reaches camp, unless bought up (doc 16.2). */
export function scheduleSocietyStory(ctx: CoverCtx, id: string, delayGameDays: number, gossip = ctx.cfg.data.gossip.newspaper_gain): void {
  ctx.state.stories.push({ id, dueT: now(ctx) + delayGameDays * 86400, gossip, remainingFrac: 1 });
}

/** Buy Up the Edition: `copiesRemainingFrac` 0 = every copy bought (G gain cancelled), partial scales it. */
export function buyUpEdition(ctx: CoverCtx, storyId: string, copiesRemainingFrac = 0): boolean {
  const st = ctx.state.stories.find((x) => x.id === storyId);
  if (!st) return false;
  st.remainingFrac = Math.max(0, Math.min(st.remainingFrac, copiesRemainingFrac));
  return true;
}

/** Wire Home tiers available this chapter. */
export function wireHomeTiers(ctx: CoverCtx): string[] {
  return fp(ctx).wire_home.tiers.filter((t) => chapter(ctx) >= t.unlock_chapter).map((t) => t.id);
}

/**
 * Wire Harrowgate Transcontinental (doc 7.1). Money arrives as Fresh Notes after a delay (delivered by the hourly tick).
 * Trail / Dossier now; Polish now; society story or agent team as the tier says. Cooldown 3 game days.
 */
export function wireHome(ctx: CoverCtx, tierId: string, office: string, region: string): ActionResult {
  const s = ctx.state;
  const w = fp(ctx).wire_home;
  const tier = w.tiers.find((t) => t.id === tierId);
  if (!tier) return { ok: false, reason: 'unknown_tier', effects: [] };
  if (chapter(ctx) < tier.unlock_chapter) return { ok: false, reason: 'locked', effects: [] };
  const t = now(ctx);
  if (t < s.purse.wireReadyT) return { ok: false, reason: 'cooldown', effects: [] };
  s.purse.wireReadyT = t + w.cooldown_game_days * 86400;
  s.purse.fortuneDrawnC += tier.amount_c;
  s.purse.pendingWires.push({ tier: tier.id, arriveT: t + tier.arrive_game_h * 3600, amountC: tier.amount_c, office, region });
  addPolish(ctx, tier.polish);
  const effects: Effect[] = [
    { kind: 'trail', region, delta: tier.trail },
    { kind: 'dossier', delta: tier.dossier },
  ];
  if (tier.society_story) scheduleSocietyStory(ctx, `wire_${tier.id}_${t}`, 2);
  if (tier.agent_team_dispatched) effects.push({ kind: 'custom', type: 'agency_dispatch', data: { reason: 'letter_of_credit', office, eta_game_h: tier.arrive_game_h } });
  return { ok: true, effects };
}

/** Deliver wires whose time has come (called by the hourly tick; also callable directly). */
export function deliverWires(ctx: CoverCtx): Effect[] {
  const t = now(ctx);
  const out: Effect[] = [];
  const keep = [];
  for (const w of ctx.state.purse.pendingWires) {
    if (w.arriveT <= t) out.push({ kind: 'custom', type: 'fresh_notes', data: { cents: w.amountC, office: w.office } });
    else keep.push(w);
  }
  ctx.state.purse.pendingWires = keep;
  return out;
}

/**
 * "Put it on Father's account" (doc 7.2): an `upper`-tier purchase up to $500 is signed for. No money spent.
 * Trail +20 + 1 per $10, Dossier +2, Polish +10, ledger mark (3 in 7 days -> Accountant encounter).
 * Any gang member within 30 m: a Major money deed and a recognition deed.
 */
export function signOnFathersAccount(ctx: CoverCtx, amountC: number, region: string, gangNearby: GangView[] = ctx.ports.sight?.gangInView(fp(ctx).signet_credit.gang_radius_m) ?? []): ActionResult {
  const s = ctx.state;
  const sc = fp(ctx).signet_credit;
  const t = now(ctx);
  if (amountC <= 0 || amountC > sc.max_purchase_c) return { ok: false, reason: 'amount', effects: [] };
  if (t < s.purse.signetFrozenUntil) return { ok: false, reason: 'account_frozen', effects: [] };
  addPolish(ctx, sc.polish);
  const effects: Effect[] = [
    { kind: 'trail', region, delta: sc.trail_base + Math.floor(amountC / 1000) * sc.trail_per_1000c },
    { kind: 'dossier', delta: sc.dossier },
  ];
  s.purse.ledgerMarks = s.purse.ledgerMarks.filter((m) => m > t - sc.ledger_window_game_days * 86400);
  s.purse.ledgerMarks.push(t);
  if (s.purse.ledgerMarks.length >= sc.ledger_marks_for_accountant) {
    effects.push({ kind: 'custom', type: 'accountant_encounter', data: { region } });
    s.purse.ledgerMarks = [];
    if (sc.freeze_days_after_accountant) s.purse.signetFrozenUntil = t + sc.freeze_days_after_accountant * 86400;
  }
  if (gangNearby.length) {
    const ws = gangNearby.map((g) => gangWitness(g.id, g.view));
    recordDeed(ctx, { type: 'purchase', t, severity: 'major', tags: ['posh'], data: { amount_c: amountC, min_base: ctx.cfg.data.money_rules.purchase_ratio_steps[0]?.base ?? 3, signet: true } }, ws, onDeed);
    recordDeed(ctx, { type: 'recognition', t, severity: 'moderate', tags: ['posh'], data: { signet: true } }, ws, onDeed);
  }
  return { ok: true, effects };
}

/**
 * Spending Fresh Notes at a shop (doc 7.3): Trail +5 per $100; if a member sees, a Cover money deed (base 10).
 * Returns the Trail effect; the shop deducts the notes.
 */
export function spendFreshNotes(ctx: CoverCtx, amountC: number, region: string, seenBy: GangView[] = []): ActionResult {
  const fn = fp(ctx).fresh_notes;
  const effects: Effect[] = [{ kind: 'trail', region, delta: (amountC / 10000) * fn.trail_per_10000c_spent }];
  if (seenBy.length) recordDeed(ctx, { type: 'fresh_notes_spent', t: now(ctx), tags: ['posh'], data: { amount_c: amountC } }, seenBy.map((g) => gangWitness(g.id, g.view)), onDeed);
  return { ok: true, effects };
}

export type WashMethod = 'fence' | 'poker' | 'faro' | 'found_on_job' | 'jeweller';

/**
 * Wash Fresh Notes into clean cash (doc 7.3). `amountC` of notes in; returns Effects for notes out, cash in, Trail.
 * Poker: 10% chance per buy-in of a gambler remark (Town Talk posh +3) using the `slips` stream.
 * Found on the job: up to $200 counts fully as Known Take; more makes a member check the haul (Minor money deed).
 * Jeweller: 80%, the cash arrives after 1 game day (returned as a `delay_game_days` field on the money effect's reason).
 */
export function washNotes(ctx: CoverCtx, method: WashMethod, amountC: number, opts: { region: string; settlement?: string; jobWitnesses?: GangView[] }): ActionResult {
  const w = fp(ctx).fresh_notes.washing;
  const effects: Effect[] = [{ kind: 'custom', type: 'fresh_notes', data: { cents: -amountC } }];
  switch (method) {
    case 'fence':
      effects.push({ kind: 'money', cents: Math.floor(amountC * w.fence_rate), reason: 'wash_fence' });
      effects.push({ kind: 'trail', region: opts.region, delta: w.fence_trail });
      break;
    case 'poker':
      effects.push({ kind: 'custom', type: 'poker_chips', data: { cents: amountC } });
      if (ctx.rng.chance(w.poker_remark_chance)) effects.push({ kind: 'custom', type: 'town_talk', data: { settlement: opts.settlement ?? '', tag: 'posh', weight: 3 } });
      break;
    case 'faro':
      effects.push({ kind: 'custom', type: 'faro_chips', data: { cents: Math.floor(amountC * w.faro_rate) } });
      break;
    case 'found_on_job': {
      const clean = Math.min(amountC, w.found_on_job_cap_c);
      effects.push({ kind: 'money', cents: amountC, reason: 'wash_found_on_job' });
      addKnownTake(ctx, clean);
      if (amountC > w.found_on_job_cap_c && opts.jobWitnesses?.length) {
        recordDeed(ctx, { type: 'purchase', t: now(ctx), severity: 'minor', data: { amount_c: amountC - clean, haul_check: true } }, opts.jobWitnesses.map((g) => gangWitness(g.id, g.view)), onDeed);
      }
      break;
    }
    case 'jeweller':
      effects.push({ kind: 'custom', type: 'delayed_money', data: { cents: Math.floor(amountC * w.jeweller_route_rate), delay_game_days: w.jeweller_route_game_days } });
      break;
  }
  return { ok: true, effects };
}

/**
 * "Have Father's lawyers settle my... affairs" (doc 7.4): every bounty paid. Trail +60 in every region, Dossier +12,
 * a Field Office pair dispatched (5 real min), Father's telegram. The first use per chapter is quiet; further uses in
 * the same chapter also run a society-page story.
 */
export function wireFamilyLawyers(ctx: CoverCtx, office: string): ActionResult {
  const s = ctx.state;
  const fl = fp(ctx).family_lawyers;
  const ch = String(chapter(ctx));
  const used = s.purse.lawyerUsesByChapter[ch] ?? 0;
  s.purse.lawyerUsesByChapter[ch] = used + 1;
  const regions = ctx.ports.regions?.() ?? [];
  const effects: Effect[] = [
    { kind: 'custom', type: 'clear_all_bounties' },
    ...regions.map((r) => ({ kind: 'trail', region: r, delta: fl.trail_all_regions }) as Effect),
    { kind: 'dossier', delta: fl.dossier },
    { kind: 'custom', type: 'agency_dispatch', data: { reason: 'family_lawyers', office, eta_real_min: fl.agents_eta_real_min } },
    { kind: 'item', id: 'telegram_bounties_settled', count: 1 },
  ];
  if (used >= fl.uses_per_chapter && fl.second_use_society_story) scheduleSocietyStory(ctx, `lawyers_${now(ctx)}`, 2);
  return { ok: true, effects };
}

/** "Remaining: $41,377,204.15 and rising." The fortune grows 37 cents per real second of game time elapsed. */
export function fortuneRemainingC(ctx: CoverCtx): number {
  const f = fp(ctx);
  return Math.floor(f.fortune_display_start_c + f.fortune_growth_c_per_real_s * (now(ctx) / realSToGameS(1)) - ctx.state.purse.fortuneDrawnC);
}
