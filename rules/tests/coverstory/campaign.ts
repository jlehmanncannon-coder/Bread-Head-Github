/**
 * A scripted 40-hour campaign for Cover: one careful player and one careless player, same seed, same gang.
 * Each real second runs the Slip Director; each game hour runs the scripted lifestyle and the Hourly/Daily ticks.
 * Chapters 1..5 (the Cover arc; Cover retires at the Chapter 5 reveal) are spread over the 40 hours, 8 h each.
 */
import { Rng, hourOfDay, gameDay } from '../../src/core';
import {
  addKnownTake,
  advanceCover,
  applyCaptureAftermath,
  arriveInCamp,
  bathe,
  campfireYarn,
  changeOutfit,
  chooseFib,
  coverOnDeed,
  coverView,
  establishLegend,
  excuseCancel,
  glanceAtWatch,
  polishEvent,
  proveLegend,
  rebutTrialWitness,
  reflexIndulge,
  reflexStep,
  resolveTrial,
  signOnFathersAccount,
  slipDirectorTick,
  spendFreshNotes,
  squintConfide,
  squintDenyRound,
  squintOptions,
  squintsReady,
  startSquint,
  startTrial,
  trialReady,
  answerQuiz,
  wireHome,
  completeProbationJob,
  springBait,
  type CoverCtx,
  type CoverState,
  type SquintState,
  forceHabitCheck,
  type MemberTraits,
  letThemWin,
  drinkUnderTable,
} from '../../src/coverstory';
import { appendDeed, gangWitness, type DeedLogState } from '../../src/deeds';
import { cfg, makeWorld, type Env } from './world';

export type Style = 'careful' | 'average' | 'careless';

/** Gauge skill per style (reflex.ts playGaugeAsHuman model): first reaction, visual-motor delay range, aim noise. */
export const SKILL: Record<Style, { react: [number, number]; delay: [number, number]; noise: number; indulge: number }> = {
  careful: { react: [0.25, 0.4], delay: [0.12, 0.25], noise: 3, indulge: 0.1 },
  average: { react: [0.3, 0.5], delay: [0.18, 0.35], noise: 6, indulge: 0.35 },
  careless: { react: [0.4, 0.7], delay: [0.25, 0.5], noise: 10, indulge: 0.7 },
};

export const CAMPAIGN_ROSTER: MemberTraits[] = [
  { id: 'chr_captain', perceptiveness: 1.2, gossip: 0.3, class_resentment: 1.4, worldliness: 0.8, can_confide: false, vice: 'none', fondness: 45, courage: 0.9, hard_questions_eligible: false },
  { id: 'chr_lettie', perceptiveness: 0.8, gossip: 0.4, class_resentment: 1.0, worldliness: 0.4, can_confide: false, vice: 'none', fondness: 85, courage: 0.8, hard_questions_eligible: false },
  { id: 'chr_deacon', perceptiveness: 1.1, gossip: 0.5, class_resentment: 1.5, worldliness: 0.7, can_confide: true, vice: 'none', fondness: 50, courage: 0.5 },
  { id: 'chr_pratt', perceptiveness: 1.4, gossip: 0.7, class_resentment: 0.8, worldliness: 1.0, can_confide: true, vice: 'cards', fondness: 30, courage: 0.4, closest: 'chr_dee' },
  { id: 'chr_hob', perceptiveness: 0.7, gossip: 0.4, class_resentment: 1.2, worldliness: 0.2, can_confide: true, vice: 'drink', fondness: 55, courage: 0.8 },
  { id: 'chr_dee', perceptiveness: 1.0, gossip: 0.9, class_resentment: 1.0, worldliness: 0.5, can_confide: true, vice: 'none', fondness: 60, courage: 0.6 },
  { id: 'chr_pip', perceptiveness: 0.9, gossip: 1.0, class_resentment: 0.6, worldliness: 0.1, can_confide: true, vice: 'none', fondness: 80, courage: 0.3 },
  { id: 'chr_virgil', perceptiveness: 1.3, gossip: 0.2, class_resentment: 0.9, worldliness: 0.9, can_confide: false, vice: 'none', fondness: 35, courage: 0.6, hard_questions_eligible: false },
];

export interface Sample { realH: number; chapter: number; cover: number; meanHunch: number; maxHunch: number; gossip: number; polish: number; slips: number; unmasked: boolean }
export interface CampaignResult {
  style: Style;
  samples: Sample[];
  slipsFired: number;
  slipsStifled: number;
  slipsIndulged: number;
  squints: number;
  trials: number;
  minCover: number;
  meanCover: number;
  /** Per chapter (index 0 = Chapter 1): Hard Questions, trials, crises (Cover fell below 40; ends when it is back to 50). */
  squintsByChapter: number[];
  trialsByChapter: number[];
  crisesByChapter: number[];
  /** Real minutes with some member Onto Something (Hunch >= 70) while Cover >= 40: close calls that did not become crises. */
  closeCallMin: number;
  /** Mean Hunch per chapter. */
  meanHunchByChapter: number[];
  finalState: CoverState;
  log: DeedLogState;
  rngState: number;
}

const REAL_S = 30; // game seconds per real second

/** Pick n members deterministically from those in camp. */
function pickViewers(rng: Rng, ids: string[], n: number): string[] {
  const pool = [...ids];
  rng.shuffle(pool);
  return pool.slice(0, n);
}

export function runCampaign(style: Style, opts: { realHours?: number; seed?: number; resumeAtHour?: number } = {}): CampaignResult {
  const realHours = opts.realHours ?? 40;
  const world = makeWorld({ seed: opts.seed ?? 7, roster: CAMPAIGN_ROSTER, t: 8 * 3600, startingHunch: 30 });
  let ctx: CoverCtx = world.ctx;
  const env: Env = world.env;
  const script = new Rng((opts.seed ?? 7) ^ 0x5eed);
  const careful = style === 'careful';
  const ids = CAMPAIGN_ROSTER.map((r) => r.id);
  let slipsFired = 0, slipsStifled = 0, slipsIndulged = 0, squints = 0, trials = 0;
  const squintsByChapter = [0, 0, 0, 0, 0], trialsByChapter = [0, 0, 0, 0, 0], crisesByChapter = [0, 0, 0, 0, 0];
  const hunchSum = [0, 0, 0, 0, 0], hunchN = [0, 0, 0, 0, 0];
  let inCrisis = false;
  let closeCallMin = 0;
  const samples: Sample[] = [];
  let captured = false;
  let favouriteExcuse = 'travelling_show';

  const totalS = realHours * 3600;
  const sk = SKILL[style];
  const average = style === 'average';
  /** Play the open card's gauge like a person: watch the marker with a delay, hold while it is above mid-band. */
  const stifleLikeAHuman = () => {
    const card = ctx.state.reflex!;
    const r = cfg.data.reflex;
    const mid = 100 * ((r.stiff_line_frac ?? 0) + r.breeding_line_frac) / 2;
    const react = script.range(sk.react[0], sk.react[1]);
    const lag = Math.round(60 * script.range(sk.delay[0], sk.delay[1]));
    const seen: number[] = [];
    let holding = false;
    let lastToggle = -1;
    let res = null;
    for (let i = 0; i < 600 && !res && ctx.state.reflex === card; i++) {
      const t = i / 60;
      seen.push(card.gauge.marker);
      if (t >= react && t - lastToggle >= 0.07) {
        const m = seen[Math.max(0, seen.length - 1 - lag)]! + sk.noise * (script.next() * 2 - 1);
        if ((m > mid) !== holding) { holding = !holding; lastToggle = t; }
      }
      res = reflexStep(ctx, 1 / 60, holding);
    }
    if (!ctx.state.fib && !ctx.state.reflex) slipsStifled++;
  };
  const resolveCard = () => {
    const card = ctx.state.reflex;
    if (!card) return;
    slipsFired++;
    const witnesses = card.witnesses.length;
    // Free slips (no witnesses) are indulged for the reward by careful and average players; otherwise indulge at the style's rate.
    if ((witnesses === 0 && style !== 'careless') || script.chance(sk.indulge)) { reflexIndulge(ctx); slipsIndulged++; }
    else stifleLikeAHuman();
    if (ctx.state.fib) {
      const offered = ctx.state.fib.offered;
      if (careful || (average && script.chance(0.6))) {
        // Choose the excuse with the best average cancel over the witnesses.
        const ws = Object.keys(ctx.state.fib.gains);
        let best = offered[0] ?? null;
        let bestV = -1;
        for (const e of offered) {
          const v = ws.reduce((a, w) => a + excuseCancel(ctx, w, e, ctx.state.fib!.category), 0) / Math.max(1, ws.length);
          if (v > bestV) { bestV = v; best = e; }
        }
        chooseFib(ctx, best);
      } else {
        // Always the same excuse if offered, else says nothing.
        chooseFib(ctx, offered.includes(favouriteExcuse) ? favouriteExcuse : null);
      }
    }
  };

  const handleConfrontations = () => {
    for (const m of squintsReady(ctx)) {
      if (ctx.state.squint || ctx.state.trial) break;
      if (!startSquint(ctx, m)) continue;
      squints++;
      squintsByChapter[env.chapter - 1]!++;
      const opt = squintOptions(ctx, m);
      if (careful || average) {
        // Deny with the best excuse each round; confide if the odds look bad and the member can keep a secret.
        const claims = ctx.state.squint!.claims;
        const bestFor = (cat: string) => cfg.data.excuses.map((e) => e.id).sort((a, b) => excuseCancel(ctx, m, b, cat) - excuseCancel(ctx, m, a, cat))[0]!;
        const expectedWins = claims.filter((c) => excuseCancel(ctx, m, bestFor(c.category), c.category) >= 0.5).length;
        if (expectedWins < 2 && opt.confide) { squintConfide(ctx); continue; }
        for (let guard = 0; guard < 3; guard++) {
          const sq = ctx.state.squint as SquintState | null;
          if (!sq) break;
          const c = sq.claims[sq.rounds.length]!;
          squintDenyRound(ctx, bestFor(c.category));
        }
      } else {
        let guard = 0;
        while (ctx.state.squint && guard++ < 3) squintDenyRound(ctx, favouriteExcuse);
      }
    }
    if (trialReady(ctx)) {
      trials++;
      trialsByChapter[env.chapter - 1]!++;
      const c = startTrial(ctx)!;
      c.witnesses.forEach((w, i) => {
        const cat = w.charge === 'hearsay' ? 'speech' : w.charge;
        const pick = careful || average
          ? cfg.data.excuses.map((e) => e.id).sort((a, b) => excuseCancel(ctx, w.member, b, cat) - excuseCancel(ctx, w.member, a, cat))[0]!
          : favouriteExcuse;
        rebutTrialWitness(ctx, i, pick);
      });
      const v = resolveTrial(ctx);
      if (v.verdict === 'probation') {
        env.t += 3 * 86400; // exile
        advanceCover(ctx);
        completeProbationJob(ctx);
      }
    }
  };

  const deed = (type: string, who: string[], data?: Record<string, string | number | boolean>) => {
    if (!who.length) return;
    coverOnDeed(ctx, appendDeed(ctx.log, { type, t: env.t, ...(data ? { data } : {}) }, who.map((w) => gangWitness(w, 'clear')), cfg.catalog));
  };

  // Hourly schedule: (game hour) -> where he is.
  const hourly = () => {
    const h = Math.floor(hourOfDay(env.t));
    const day = gameDay(env.t);
    const realH = (env.t - 8 * 3600) / REAL_S / 3600;
    env.chapter = Math.min(5, 1 + Math.floor(realH / 8));
    const inCampIds = ids;
    // Default: in camp evenings and nights, out on the trail by day (rides with 1-2 members), town at midday.
    if (h >= 18 || h < 7) {
      env.playerInCamp = true;
      env.inCamp = new Set(inCampIds);
      env.view = pickViewers(script, inCampIds, 3).map((id) => ({ id, view: script.chance(0.7) ? 'clear' : 'peripheral' }));
      env.situation = { sceneTags: ['camp'], inCombat: false, inChase: false, gallop: false, sinceObjectiveChangeS: Infinity };
    } else if (h >= 11 && h < 14) {
      env.playerInCamp = false;
      env.inCamp = new Set(inCampIds.slice(2));
      const gangInTown = careful ? script.chance(0.3) : script.chance(0.5);
      env.view = gangInTown ? pickViewers(script, inCampIds, 1).map((id) => ({ id, view: 'clear' as const })) : [];
      env.situation = { sceneTags: ['saloon', 'store', 'dinner', 'social'], inCombat: false, inChase: false, gallop: false, sinceObjectiveChangeS: Infinity };
    } else {
      env.playerInCamp = false;
      env.inCamp = new Set(inCampIds.slice(2));
      env.view = pickViewers(script, inCampIds, 2).map((id) => ({ id, view: 'clear' as const }));
      env.situation = { sceneTags: ['ride', 'mission_social'], inCombat: script.chance(0.2), inChase: false, gallop: script.chance(0.4), sinceObjectiveChangeS: Infinity };
    }
    const viewers = env.view.map((v) => v.id);
    // Lifestyle.
    if (careful) {
      env.grime = 55;
      env.outfit = 'low';
      if (h === 19) { polishEvent(ctx, 'camp_stew'); if (day % 2 === 0) deed('rough_eat_with_hands', viewers); }
      if (h === 21) { polishEvent(ctx, 'night_in_camp'); if (day % 3 === 0) campfireYarn(ctx, 0.5, inCampIds.slice(0, 4)); }
      if (h === 12 && day % 3 === 0) polishEvent(ctx, 'chew_tobacco');
      if (h === 16 && day % 5 === 0) { addKnownTake(ctx, 3000); deed('hostile_downed', viewers, { job: `job${day}` }); }
      if (h === 13) deed('purchase', viewers, { amount_c: 300 });
      if (env.chapter >= 2 && !ctx.state.activeLegends.includes('ex_butler')) { establishLegend(ctx, 'ex_butler'); proveLegend(ctx, 'ex_butler', inCampIds); }
      if (env.chapter >= 3 && !ctx.state.activeLegends.includes('jailhouse_scholar')) { establishLegend(ctx, 'jailhouse_scholar'); proveLegend(ctx, 'jailhouse_scholar', inCampIds); }
      for (const m of Object.values(ctx.state.members)) if (m.quizDue) answerQuiz(ctx, m.id, 'rough');
      for (const m of Object.values(ctx.state.members)) if (m.baitDue && h === 22) { m.baitDue = false; }
      env.heirlooms = [];
    } else if (average) {
      // Means well, lives a bit soft: camp most nights, a hotel every other day, one Legend from Chapter 3,
      // carries the watch every other day, wires home once a chapter, eats with his hands every third supper,
      // answers quizzes rough most of the time.
      env.grime = 30;
      env.outfit = 'middle';
      if (h === 19) { polishEvent(ctx, 'camp_stew'); if (day % 3 === 0) deed('rough_eat_with_hands', viewers); }
      // Watches the tintype row: tells Yarns to the three most suspicious, and plays a losing hand with a card
      // player or drinks with a drinker once they are Suspicious.
      const bySuspicion = [...ids].sort((a, b) => ctx.state.members[b]!.hunch - ctx.state.members[a]!.hunch);
      if (h === 21) { polishEvent(ctx, 'night_in_camp'); if (day % 4 === 0) campfireYarn(ctx, 0.4, bySuspicion.slice(0, 3)); }
      if (h === 22 && day % 3 === 1) {
        const top = ctx.state.members[bySuspicion[0]!]!;
        if (top.hunch >= 60) {
          const vice = CAMPAIGN_ROSTER.find((r) => r.id === top.id)!.vice;
          if (vice === 'cards') letThemWin(ctx, top.id, `cards${day}`);
          else if (vice === 'drink') drinkUnderTable(ctx, top.id, script.chance(0.5));
        }
      }
      if (h === 12 && day % 2 === 0) { polishEvent(ctx, 'hotel_bath'); polishEvent(ctx, 'fine_dining'); }
      if (h === 13) deed('purchase', viewers, { amount_c: 600 });
      if (h === 16 && day % 5 === 0) { addKnownTake(ctx, 3000); deed('hostile_downed', viewers, { job: `job${day}` }); }
      if (h === 12 && day % 10 === 5) wireHome(ctx, 'pocket_money', 'tg', 'big_lonesome');
      if (env.chapter >= 3 && !ctx.state.activeLegends.includes('ex_butler')) { establishLegend(ctx, 'ex_butler'); proveLegend(ctx, 'ex_butler', inCampIds); }
      for (const m of Object.values(ctx.state.members)) if (m.quizDue) answerQuiz(ctx, m.id, script.chance(0.7) ? 'rough' : 'posh');
      for (const m of Object.values(ctx.state.members)) if (m.baitDue && h === 22) { if (script.chance(0.5)) { if (springBait(ctx, m.id, 'vintage_named')) resolveCard(); } else m.baitDue = false; }
      env.heirlooms = day % 2 === 0 ? ['christening_watch'] : [];
      env.freshNotesC = 0;
    } else {
      env.grime = 5;
      env.outfit = h >= 18 ? 'upper' : 'middle';
      if (h === 12) { polishEvent(ctx, 'hotel_bath'); polishEvent(ctx, 'fine_dining'); polishEvent(ctx, 'havana_cigar'); }
      if (h === 13) deed('purchase', viewers, { amount_c: 2500 });
      if (h === 20) glanceAtWatch(ctx, env.view);
      if (h === 12 && env.chapter >= 1) wireHome(ctx, env.chapter >= 2 ? 'allowance' : 'pocket_money', 'tg', 'big_lonesome');
      if (h === 13 && day % 2 === 0) spendFreshNotes(ctx, 5000, 'big_lonesome', env.view);
      if (h === 12 && day % 4 === 0) signOnFathersAccount(ctx, 20000, 'big_lonesome', env.view);
      for (const m of Object.values(ctx.state.members)) if (m.quizDue) answerQuiz(ctx, m.id, 'posh');
      for (const m of Object.values(ctx.state.members)) if (m.baitDue && h === 22) springBait(ctx, m.id, 'vintage_named') && resolveCard();
      env.heirlooms = ['christening_watch'];
      env.freshNotesC = 5000;
    }
    // Story pressure, both players: a scripted Habit Check in front of two members on most days (D20).
    if (h === 15 && day % 4 !== 3) {
      const who = pickViewers(script, ids, 2).map((id) => ({ id, view: 'clear' as const }));
      const slip = ['latin_correction', 'stand_for_lady', 'vintage_named', 'my_good_man', 'these_people', 'correct_fork'][day % 6]!;
      ctx.state.slips.recent = ctx.state.slips.recent.filter((x) => x !== slip);
      if (forceHabitCheck(ctx, { id: `story_${day}`, slipId: slip, scriptDelta: -5, witnesses: who })) resolveCard();
    }
    // One agency capture at hour 20 (both players): careful changes and washes first, careless walks in.
    if (!captured && realH >= 20) {
      captured = true;
      applyCaptureAftermath(ctx, { absenceGameDays: 1 });
      if (careful) { changeOutfit(ctx, 'low'); bathe(ctx, 'river'); }
      else if (average) changeOutfit(ctx, 'low');
      arriveInCamp(ctx, inCampIds.slice(0, 5).map((id) => ({ id, view: 'clear' as const })));
    }
  };

  for (let s = 0; s < totalS; s++) {
    const before = env.t;
    env.t += REAL_S;
    if (Math.floor(env.t / 3600) !== Math.floor(before / 3600)) {
      advanceCover(ctx);
      hourly();
      handleConfrontations();
    }
    if (slipDirectorTick(ctx, 1)) resolveCard();
    if (s % 60 === 0) {
      const v = coverView(ctx);
      const hs = v.members.map((m) => m.hunch);
      const ci = env.chapter - 1;
      hunchSum[ci]! += hs.reduce((a, b) => a + b, 0) / hs.length;
      hunchN[ci]!++;
      if (!inCrisis && v.cover < 40) { inCrisis = true; crisesByChapter[ci]!++; }
      else if (inCrisis && v.cover >= 50) inCrisis = false;
      if (v.cover >= 40 && Math.max(...hs) >= 70) closeCallMin++;
    }
    if (s % 1800 === 0) {
      const v = coverView(ctx);
      const hs = v.members.map((m) => m.hunch);
      samples.push({
        realH: s / 3600, chapter: env.chapter, cover: v.cover, meanHunch: hs.reduce((a, b) => a + b, 0) / hs.length, maxHunch: Math.max(...hs),
        gossip: v.gossip, polish: v.polish, slips: slipsFired, unmasked: v.unmasked,
      });
    }
    if (opts.resumeAtHour !== undefined && s === opts.resumeAtHour * 3600) {
      // Save and load mid-campaign: everything that persists goes through JSON.
      const saved = JSON.stringify({ state: ctx.state, log: ctx.log, rng: ctx.rng.state });
      const parsed = JSON.parse(saved);
      const rng = new Rng(1);
      rng.state = parsed.rng;
      ctx = { ...ctx, state: parsed.state, log: parsed.log, rng };
    }
  }
  const covers = samples.map((x) => x.cover);
  return {
    style, samples, slipsFired, slipsStifled, slipsIndulged, squints, trials,
    minCover: Math.min(...covers), meanCover: covers.reduce((a, b) => a + b, 0) / covers.length,
    squintsByChapter, trialsByChapter, crisesByChapter, closeCallMin,
    meanHunchByChapter: hunchSum.map((x, i) => (hunchN[i] ? x / hunchN[i]! : 0)),
    finalState: ctx.state, log: ctx.log, rngState: ctx.rng.state,
  };
}

/** Plain-text curves for designers. */
export function renderCurves(...runs: CampaignResult[]): string {
  const lines: string[] = [];
  lines.push('Cover over a scripted 40-hour campaign (Chapters 1-5 spread 8 real hours each; seed 7).');
  lines.push('Generated by tests/coverstory/campaign.test.ts. Each row = 30 real minutes. Bar = displayed Cover (0..100).');
  lines.push('Habit Check gauge: two-sided (D54). Players play it as people do (reflex.ts model: reaction delay, aim noise).');
  lines.push('Careful: rough living, quick hands (delay 0.12-0.25 s), indulges free slips and 10% anyway, best Fib, Legends, Yarns, plausible money, washes after capture.');
  lines.push('Average: camp most nights, hotel every other day, delay 0.18-0.35 s, indulges 35%, best Fib 60% of the time, one Legend from Ch3, carries the watch, wires home once a chapter.');
  lines.push('Careless: hotels and fine dining, slow hands (0.25-0.5 s), indulges 70%, one favourite excuse, wires home, signs on Father\'s account, walks into camp in tails.');
  lines.push('');
  for (const r of runs) {
    lines.push(`${r.style.toUpperCase()}: slips ${r.slipsFired} (stifled ${r.slipsStifled}, indulged ${r.slipsIndulged}), Hard Questions ${r.squints}, trials ${r.trials}, min Cover ${r.minCover.toFixed(1)}, mean Cover ${r.meanCover.toFixed(1)}, close-call minutes ${r.closeCallMin}`);
    lines.push(`  per chapter 1-5: mean Hunch ${r.meanHunchByChapter.map((x) => x.toFixed(0)).join('/')}; crises (Cover < 40) ${r.crisesByChapter.join('/')}; Hard Questions ${r.squintsByChapter.join('/')}; trials ${r.trialsByChapter.join('/')}`);
  }
  lines.push('Director target mean Hunch by chapter: ' + cfg.data.slip_director.target_mean_hunch_by_chapter.slice(0, 5).join('/'));
  lines.push('');
  const head = runs.map((r) => `${r.style.padEnd(8)} cover meanH maxH`).join(' | ');
  lines.push(' real h  ch | ' + head);
  for (let i = 0; i < runs[0]!.samples.length; i++) {
    const x = runs[0]!.samples[i]!;
    const bar = (c: number) => '#'.repeat(Math.round(c / 5)).padEnd(20, '.');
    const f = (n: number, w = 5) => n.toFixed(0).padStart(w);
    const cols = runs.map((r) => { const y = r.samples[i]!; return `${bar(y.cover)} ${f(y.cover, 3)} ${f(y.meanHunch)} ${f(y.maxHunch)}${y.unmasked ? '!' : ' '}`; });
    lines.push(`${x.realH.toFixed(1).padStart(6)}  ${x.chapter}  | ${cols.join(' | ')}`);
  }
  lines.push('');
  return lines.join('\n');
}
