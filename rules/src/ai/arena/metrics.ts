/**
 * Gunfight quality metrics (o.2) per fight and over a survey of seeds, with the doc's targets and a readable summary.
 */
import type { AiData } from '../data';
import type { ArenaRuntime } from './arena';
import { runArena } from './arena';

export interface FightReport {
  seed: number;
  outcome: string;
  length_s: number;
  timeToFirstCover_s: number[];
  openStandViolations: number;
  playerShots: number;
  playerKills: number;
  shotsPerKill: number;
  enemyShotsAtPlayer: number;
  playerHits: number;
  enemyShotsPerPlayerHit: number;
  playerDamage: number;
  damageShareInCover: number;
  unexplainedHits: number;
  flankPlans: number;
  flanksPerMin: number;
  dynamiteThrows: number;
  barksPerMin: number;
  nearMissesPerMin: number;
  playerDied: boolean;
  enemyOutcomes: { killed: number; surrendered: number; fled: number; downed: number };
  tokensMean: number;
  tokensMax: number;
  hitSpacingViolations: number;
  forcedMissesSpacing: number;
  forcedMissesUnseen: number;
  maxRaysInTick: number;
  maxThinksInTick: number;
  maxQueriesInTick: number;
}

export function fightReport(rt: ArenaRuntime, data: AiData): FightReport {
  const a = rt.arena;
  const m = a.metrics;
  const ai = a.ai;
  const start = m.combatStart >= 0 ? m.combatStart : m.firstEngageAt >= 0 ? m.firstEngageAt : 0;
  const length = Math.max(0.001, (m.endAt >= 0 ? m.endAt : a.t) - start);
  const minutes = length / 60;
  const ttfc: number[] = [];
  const out = { killed: 0, surrendered: 0, fled: 0, downed: 0 };
  let violations = 0;
  for (const n of ai.npcs) {
    if (n.stats.engagedAt >= 0 && n.stats.firstCoverAt >= 0) ttfc.push(n.stats.firstCoverAt - n.stats.engagedAt);
    violations += n.stats.openViolations;
    if (n.flags.dead) out.killed++;
    else if (n.flags.surrendered) out.surrendered++;
    else if (n.flags.fled) out.fled++;
    else if (n.flags.downed) out.downed++;
  }
  const gap = data.presetById[ai.preset]!.min_gap_between_player_hits_s;
  let spacing = 0;
  for (let i = 1; i < m.playerHitTimes.length; i++) if (m.playerHitTimes[i]! - m.playerHitTimes[i - 1]! < gap - 1e-9) spacing++;
  const tl = ai.stats.tokenTimeline;
  return {
    seed: a.seed,
    outcome: m.outcome,
    length_s: length,
    timeToFirstCover_s: ttfc,
    openStandViolations: violations,
    playerShots: m.playerShots,
    playerKills: m.playerKills,
    shotsPerKill: m.playerKills ? m.playerShots / m.playerKills : m.playerShots,
    enemyShotsAtPlayer: ai.stats.shotsAtPlayer,
    playerHits: m.playerHits,
    enemyShotsPerPlayerHit: m.playerHits ? ai.stats.shotsAtPlayer / m.playerHits : ai.stats.shotsAtPlayer,
    playerDamage: m.playerDamage,
    damageShareInCover: m.playerDamage > 0 ? m.playerDamageInCover / m.playerDamage : 0,
    unexplainedHits: m.unexplainedHits,
    flankPlans: ai.stats.flankPlans,
    flanksPerMin: ai.stats.flanksExecuted / minutes,
    dynamiteThrows: ai.stats.dynamiteThrows,
    barksPerMin: ai.stats.barks / minutes,
    nearMissesPerMin: m.nearMissesOnPlayer / minutes,
    playerDied: m.playerDied,
    enemyOutcomes: out,
    tokensMean: tl.length ? tl.reduce((s, x) => s + x, 0) / tl.length : 0,
    tokensMax: tl.length ? Math.max(...tl) : 0,
    hitSpacingViolations: spacing,
    forcedMissesSpacing: ai.stats.forcedMissesSpacing,
    forcedMissesUnseen: ai.stats.forcedMissesUnseen,
    maxRaysInTick: ai.stats.maxRaysInTick,
    maxThinksInTick: ai.stats.maxThinksInTick,
    maxQueriesInTick: ai.stats.maxQueriesInTick,
  };
}

export function runFight(make: () => ArenaRuntime, data: AiData, maxS = 300): FightReport {
  const rt = make();
  runArena(rt, maxS);
  return fightReport(rt, data);
}

const median = (xs: number[]): number => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const pct = (xs: number[], p: number): number => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};

export interface SurveyLine {
  metric: string;
  target: string;
  median: number;
  mean: number;
  p10: number;
  p90: number;
  inTarget: boolean;
}

/** Aggregate a survey against the o.2 targets. */
export function survey(reports: FightReport[]): { lines: SurveyLine[]; outcomes: Record<string, number>; text: string } {
  const line = (metric: string, target: string, xs: number[], lo: number, hi: number, use: 'median' | 'mean' = 'median'): SurveyLine => {
    const md = median(xs);
    const mn = mean(xs);
    const v = use === 'median' ? md : mn;
    return { metric, target, median: md, mean: mn, p10: pct(xs, 0.1), p90: pct(xs, 0.9), inTarget: v >= lo && v <= hi };
  };
  const all = <K extends keyof FightReport>(k: K) => reports.map((r) => r[k] as unknown as number);
  const ttfc = reports.flatMap((r) => r.timeToFirstCover_s);
  const lines: SurveyLine[] = [
    line('time to first cover (s, per NPC)', '1.0-2.5', ttfc, 1.0, 2.5),
    line('open-stand violations / encounter', '0', all('openStandViolations'), 0, 0, 'mean'),
    line('player shots per kill', '2.5-5', all('shotsPerKill'), 2.5, 5),
    line('enemy shots per player hit', '6-12', all('enemyShotsPerPlayerHit'), 6, 12),
    line('share of player damage taken in cover', '0.20-0.40', reports.filter((r) => r.playerDamage > 0).map((r) => r.damageShareInCover), 0.2, 0.4),
    line('unexplained hits / encounter', '0', all('unexplainedHits'), 0, 0, 'mean'),
    line('flank plans per minute', '0.5-1.5', all('flanksPerMin'), 0.5, 1.5),
    line('dynamite throws / encounter', '0-2', all('dynamiteThrows'), 0, 2),
    line('barks per minute', '8-16', all('barksPerMin'), 8, 16),
    line('near misses on player per minute', '15-40', all('nearMissesPerMin'), 15, 40),
    line('encounter length (s)', '60-150', all('length_s'), 60, 150),
    line('player deaths / encounter', '0.2-0.5', reports.map((r) => (r.playerDied ? 1 : 0)), 0.2, 0.5, 'mean'),
    line('fire tokens in use (mean per fight)', '<= 3 (Standard)', all('tokensMean'), 0, 3),
    line('fire tokens in use (max per fight)', '<= 3 (Standard)', all('tokensMax'), 0, 3),
    line('actual hits on player closer than the min gap', '0', all('hitSpacingViolations'), 0, 0, 'mean'),
  ];
  let killed = 0;
  let surrendered = 0;
  let fled = 0;
  let downed = 0;
  const outcomes: Record<string, number> = {};
  for (const r of reports) {
    killed += r.enemyOutcomes.killed;
    surrendered += r.enemyOutcomes.surrendered;
    fled += r.enemyOutcomes.fled;
    downed += r.enemyOutcomes.downed;
    outcomes[r.outcome] = (outcomes[r.outcome] ?? 0) + 1;
  }
  const tot = Math.max(1, killed + surrendered + fled + downed);
  const nonKilled = (surrendered + fled + downed) / tot;
  const f = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : 'n/a');
  const rows = lines.map((l) => `| ${l.metric} | ${l.target} | ${f(l.median)} | ${f(l.mean)} | ${f(l.p10)} | ${f(l.p90)} | ${l.inTarget ? 'yes' : 'NO'} |`);
  const text = [
    `fights: ${reports.length}; outcomes: ${Object.entries(outcomes).sort().map(([k, v]) => `${k} ${v}`).join(', ')}`,
    `enemy outcomes: killed ${killed}, downed ${downed}, surrendered ${surrendered}, fled ${fled} -> non-killed share ${(nonKilled * 100).toFixed(1)}% (target >= 20%: ${nonKilled >= 0.2 ? 'yes' : 'NO'})`,
    '',
    '| metric | target | median | mean | p10 | p90 | in target |',
    '|---|---|---|---|---|---|---|',
    ...rows,
  ].join('\n');
  return { lines, outcomes, text };
}
