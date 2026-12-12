/**
 * Cover's clocked updates (doc 1.2): the Hourly tick (gossip diffusion, Polish drift, fine clothing, deliveries,
 * newspapers) and the Daily tick at 04:00 (Hunch decay, gossip decay, fatigue, band behaviours, demands).
 * `advanceCover` runs every boundary crossed since the last call, so time skips (sleep, jail, capture) catch up.
 */
import { type Effect, type GameTime } from '../core';
import { activeMembers, chapter, now, today, traitsOf, type CoverCtx } from './context';
import { addGossip } from './gains';
import { addHunch, refreshCover } from './hunch';
import { heirloomFound, fineClothingHour } from './lifestyle';
import { addPolish, polishHourlyDelta } from './polish';
import { deliverWires } from './purse';

const HOUR = 3600;
const DAY = 86400;
const DAILY_OFFSET = 4 * HOUR;

/** One game hour. Returns Effects for other modules (Fresh Notes arriving). */
export function coverHourly(ctx: CoverCtx): Effect[] {
  const s = ctx.state;
  const data = ctx.cfg.data;
  const effects: Effect[] = [];
  const player = ctx.ports.player;
  // Polish drift.
  const outfit = player?.outfitClass() ?? 'middle';
  const grime = player?.grime() ?? 0;
  addPolish(ctx, polishHourlyDelta(data, grime, outfit === 'upper' || outfit === 'formal'));
  if (s.revealed) return [...effects, ...deliverWires(ctx)];
  // Gossip diffusion to members in camp (doc 6.2): only lifts up to G.
  const g = data.gossip;
  const party = ctx.ports.roster.partyNight?.() ? g.party_mult : 1;
  for (const m of activeMembers(ctx)) {
    if (m.status !== 'active' && m.status !== 'hostile_knower') continue;
    if (!ctx.ports.roster.inCamp(m.id)) continue;
    if (s.gossip > m.hunch) {
      const d = g.diffusion_rate_per_game_h * s.gossip * (g.diffusion_gossip_offset + traitsOf(ctx, m.id).gossip) * party;
      addHunch(ctx, m.id, d, { gossipCap: s.gossip, involve: false, noRefresh: true });
    }
  }
  // Fine clothing in camp.
  const inCamp = player?.inCamp() ?? false;
  if (inCamp && (outfit === 'upper' || outfit === 'formal')) {
    fineClothingHour(ctx, activeMembers(ctx).filter((m) => ctx.ports.roster.inCamp(m.id)).map((m) => m.id));
  }
  if (inCamp && grime >= data.lower_sources.grime_camp_threshold) s.grimyInCampDay = today(ctx);
  // Newspapers reaching camp.
  const t = now(ctx);
  const keep = [];
  for (const st of s.stories) {
    if (st.dueT <= t) addGossip(ctx, st.gossip * st.remainingFrac);
    else keep.push(st);
  }
  s.stories = keep;
  effects.push(...deliverWires(ctx));
  refreshCover(ctx);
  return effects;
}

/** The daily tick at 04:00 (doc 1.2). Returns Effects for other modules. */
export function coverDaily(ctx: CoverCtx): Effect[] {
  const s = ctx.state;
  const data = ctx.cfg.data;
  const effects: Effect[] = [];
  const t = now(ctx);
  const day = today(ctx);
  // Sample Cover for the Trust computation (average across chapters 1..5).
  if (!s.revealed && chapter(ctx) <= ctx.cfg.extras.trust.last_cover_chapter) {
    s.coverSamples.sum += s.cover;
    s.coverSamples.n += 1;
  }
  if (s.revealed) return effects;
  const members = activeMembers(ctx);
  // Natural decay: -2 if no Cover deed involved the member in the last day; never below the floor.
  for (const m of members) {
    if (m.lastInvolvedT === null || m.lastInvolvedT <= t - DAY) addHunch(ctx, m.id, -data.hunch.daily_decay, { involve: false, noRefresh: true });
  }
  // Grime >= 50 while in camp: -1 per member.
  if (s.grimyInCampDay >= day - 1) {
    for (const m of members) if (ctx.ports.roster.inCamp(m.id)) addHunch(ctx, m.id, data.lower_sources.grime_camp_daily, { involve: false, noRefresh: true });
    s.grimyInCampDay = -10;
  }
  // Camp Gossip decays 5 a day.
  addGossip(ctx, -data.gossip.daily_decay);
  // Excuse fatigue: one use forgotten every 3 game days (Common Touch rank 3: twice as fast).
  const fmult = ctx.ports.progression?.excuseFatigueDecayMult?.() ?? 1;
  for (const m of members) {
    m.fatigueClock += fmult;
    while (m.fatigueClock >= data.fib.fatigue_decay_one_use_per_game_days) {
      m.fatigueClock -= data.fib.fatigue_decay_one_use_per_game_days;
      for (const k of Object.keys(m.excuseUses)) {
        m.excuseUses[k] = Math.max(0, m.excuseUses[k]! - 1);
        if (m.excuseUses[k] === 0) delete m.excuseUses[k];
      }
    }
    m.firstHand = m.firstHand.filter((e) => e.t > t - DAY);
  }
  // Band behaviours (doc 6.9).
  const bands = Object.fromEntries(data.member_bands.map((b) => [b.id, b]));
  const player = ctx.ports.player;
  const searchReduction = player?.satchelSearchReduction?.() ?? 0;
  for (const m of members) {
    if (m.status !== 'active') continue;
    const h = m.hunch;
    if (h >= Number(bands.suspicious?.min ?? 50) && h < Number(bands.onto_something?.min ?? 70)) {
      if (day >= m.nextQuizDay) { m.quizDue = true; m.nextQuizDay = day + Number(bands.suspicious?.quiz_every_game_days ?? 2); }
    }
    if (h >= Number(bands.onto_something?.min ?? 70) && h < Number(bands.nearly_there?.min ?? 90)) {
      m.baitDue = true;
      const p = Math.max(0, Number(bands.onto_something?.satchel_search_chance_per_night ?? 0.25) - searchReduction);
      if (ctx.rng.chance(p)) {
        const heirlooms = player?.carriedHeirlooms() ?? [];
        if (heirlooms.length) heirloomFound(ctx, m.id, 'heirloom', heirlooms[0]);
        if ((player?.freshNotesCarriedC() ?? 0) > 0) heirloomFound(ctx, m.id, 'fresh_notes');
      }
    }
    if (h >= Number(bands.nearly_there?.min ?? 90) && h < data.hunch.max && m.confidedDay !== day) {
      const closest = traitsOf(ctx, m.id).closest;
      if (closest && s.members[closest]) {
        m.confidedDay = day;
        addHunch(ctx, closest, Number(bands.nearly_there?.confide_gain_to_closest ?? 10), { noRefresh: true });
      }
    }
  }
  // Hostile Knowers spread it to one member a day: the most talkative member not yet at 100.
  for (const m of members) {
    if (m.status !== 'hostile_knower') continue;
    const target = members
      .filter((o) => o.id !== m.id && o.status === 'active' && o.hunch < data.hunch.max)
      .sort((a, b) => traitsOf(ctx, b.id).gossip - traitsOf(ctx, a.id).gossip || s.order.indexOf(a.id) - s.order.indexOf(b.id))[0];
    if (target) addHunch(ctx, target.id, data.squint.hostile_knower_spread_per_day, { noRefresh: true });
  }
  // Bought members: demands and missed payments.
  for (const m of members) {
    if (m.status !== 'bought') continue;
    if (m.boughtDueByDay !== null && day > m.boughtDueByDay) {
      m.status = 'active';
      m.boughtDueByDay = null;
      m.squintRestricted = true;
      m.squintArmed = true;
      addHunch(ctx, m.id, data.hunch.max, { noRefresh: true });
      effects.push({ kind: 'custom', type: 'bought_payment_missed', data: { member: m.id } });
    } else if (m.boughtDueByDay === null && day >= m.boughtNextDemandDay) {
      m.boughtDueByDay = day + ctx.cfg.extras.bought_grace_game_days;
      effects.push({ kind: 'custom', type: 'bought_demand', data: { member: m.id, cents: data.squint.bought_demand_c_per_chapter * chapter(ctx) } });
    }
  }
  // Confidants: weekly loose-lips roll.
  for (const m of members) {
    if (m.status !== 'confidant' || day < m.looseLipsDay) continue;
    m.looseLipsDay = day + 7;
    if (ctx.rng.chance(data.squint.loose_lips_weekly_chance_per_gossip * traitsOf(ctx, m.id).gossip)) addGossip(ctx, data.squint.loose_lips_gossip);
  }
  // Exile ends on its own clock (the probation job still decides the return Hunch).
  if (s.exileUntil !== null && t >= s.exileUntil && !s.probationJob) s.exileUntil = null;
  refreshCover(ctx);
  return effects;
}

/** Is `t` a daily boundary (04:00)? */
const isDailyBoundary = (t: GameTime) => (((t - DAILY_OFFSET) % DAY) + DAY) % DAY === 0;

/**
 * Run every Hourly and Daily boundary between the last call and `ports.clock.now()`. The clock port must report the
 * boundary time while a tick runs, so this temporarily overrides `now` via `withTime`. Returns all Effects.
 */
export function advanceCover(ctx: CoverCtx): Effect[] {
  const s = ctx.state;
  const target = ctx.ports.clock.now();
  const out: Effect[] = [];
  let next = Math.floor(s.clock.lastHourT / HOUR) * HOUR + HOUR;
  while (next <= target) {
    const at = next;
    const tctx: CoverCtx = { ...ctx, ports: { ...ctx.ports, clock: { now: () => at, chapter: () => ctx.ports.clock.chapter() } } };
    out.push(...coverHourly(tctx));
    if (isDailyBoundary(at) && at > s.clock.lastDailyT) {
      out.push(...coverDaily(tctx));
      s.clock.lastDailyT = at;
    }
    s.clock.lastHourT = at;
    next += HOUR;
  }
  return out;
}
