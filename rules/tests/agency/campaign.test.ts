/**
 * A scripted 30-hour campaign: seven chapters, a player who wires home now and then, signs for luxuries, rides
 * H.T. trains, robs one, gets recognised and photographed, and deals with the agents the Director sends.
 * Prints the hourly curves to tests/agency/__snapshots__/campaign_curves.txt and checks the bands the doc intends.
 */
import { describe, expect, it } from 'vitest';
import { aharness, v } from './harness';
import { Rng } from '../../src/core';
import {
  agentDowned,
  beginCapture,
  chapterFloorCap,
  encounterAmbush,
  encounterEscaped,
  encounterPalaver,
  encounterSpotted,
  endEncounter,
  heat,
  onHtTrainBoarded,
  resolveEscape,
  setChapter,
  trailOf,
} from '../../src/agency';

/** Hours per chapter (7 chapters, 30 h). */
const CHAPTER_HOURS = [3, 4, 4, 5, 5, 4, 5];
/** Where he spends most of each chapter (D51 region gates; Ch7 is Grand Terminus). */
const CHAPTER_POS = [v(2000, 2000), v(6000, 2000), v(2000, 2000), v(6000, 2000), v(2000, 2000), v(2000, 2000), v(9000, 2000)];

interface Row {
  hour: number;
  chapter: number;
  dossier: number;
  tier: number;
  trail: number;
  encounters: number;
  captures: number;
}

function simulate(seed: number) {
  const h = aharness(seed, 1);
  const rng = new Rng(seed * 101);
  const rows: Row[] = [];
  let hour = 0;
  let encountersThisHour = 0;
  let total = 0;
  for (let ch = 1; ch <= 7; ch++) {
    setChapter(h.s, h.ctx, ch);
    for (let hh = 0; hh < CHAPTER_HOURS[ch - 1]!; hh++) {
      encountersThisHour = 0;
      for (let minute = 0; minute < 60; minute++) {
        // 20 minutes an hour in camp, the rest out in the chapter's region.
        h.p.pos = minute < 20 ? v(500, 500) : CHAPTER_POS[ch - 1]!;
        h.p.inGT = ch === 7 && minute >= 20;
        h.p.context = minute % 3 === 0 ? 'town' : 'road';
        h.p.polish = 30 + ch * 5;
        // Scripted behaviour (per real minute).
        if (minute === 30) {
          if (rng.chance(0.35 + 0.08 * ch)) heat(h.s, h.ctx, 'recognised_unsilenced');
          if (ch >= 2 && rng.chance(0.5)) heat(h.s, h.ctx, 'signet_credit', { amount_c: rng.int(20, 300) * 100 });
          if (rng.chance(0.4)) onHtTrainBoarded(h.s, h.ctx, `ht_${hour}`, h.p.pos);
          if (ch >= 3 && rng.chance(0.15)) heat(h.s, h.ctx, 'photographed');
          if (rng.chance(0.3)) heat(h.s, h.ctx, 'fresh_notes_spent', { amount_c: rng.int(20, 200) * 100 });
        }
        if (minute === 40 && hh === 0) {
          heat(h.s, h.ctx, 'wire_home', { draft: ch >= 4 && rng.chance(0.5) ? 2 : ch >= 2 ? 1 : 0, telegraph: { id: 'tg', pos: v(2050, 2000) } });
          if (ch >= 2) heat(h.s, h.ctx, 'rob_ht_property');
          if (ch >= 3) heat(h.s, h.ctx, 'newspaper_well_spoken_bandit');
        }
        h.run(60, 5);
        // Resolve whatever encounter the Director started, the way a player might.
        const e = h.s.encounter;
        if (e) {
          encountersThisHour++;
          total++;
          const roll = rng.next();
          if (e.type === 'courier') {
            encounterSpotted(h.s, h.ctx);
            encounterPalaver(h.s, h.ctx, roll < 0.1 ? 'warm' : 'cool', { accept: roll < 0.1 });
          } else if (e.type === 'trap' && roll < 0.5) {
            endEncounter(h.s, h.ctx, 'avoided_trap');
          } else if (roll < 0.12) {
            beginCapture(h.s, h.ctx, { reason: 'bagged', region_bounty_c: 0, gang_witnesses: [], weapons: [], outfit_id: null, rough_consumables: [], horse_in_whistle_range: true, spirits: 50 });
            resolveEscape(h.s, h.ctx, { route: rng.chance(0.15) ? 'terminus_gauntlet' : 'window_leap', exit_region: 'big_lonesome', trunk_recovered: true });
          } else {
            encounterAmbush(h.s, h.ctx);
            if (roll < 0.3) agentDowned(h.s, h.ctx, false);
            if (roll > 0.985 && ch >= 5) agentDowned(h.s, h.ctx, true);
            if (h.s.encounter) encounterEscaped(h.s, h.ctx);
          }
          if (h.s.encounter) endEncounter(h.s, h.ctx, 'scripted');
        }
        if (h.s.capture) resolveEscape(h.s, h.ctx, { route: 'window_leap', exit_region: 'big_lonesome', trunk_recovered: true });
      }
      hour++;
      rows.push({ hour, chapter: ch, dossier: h.s.dossier, tier: h.s.tier, trail: Math.round(trailOf(h.s, h.ctx.ports.world.regionAt(CHAPTER_POS[ch - 1]!))), encounters: encountersThisHour, captures: h.s.capture_count });
    }
  }
  return { rows, total };
}

describe('a 30-hour campaign', () => {
  it('escalates within the chapter bands; encounters stay a seasoning, not a spawn loop', async () => {
    const seeds = [1, 2, 3, 4, 5];
    const runs = seeds.map(simulate);
    for (const { rows } of runs) {
      for (const r of rows) {
        const [f, c] = chapterFloorCap(aharness().ctx.data, r.chapter);
        expect(r.tier).toBeGreaterThanOrEqual(f);
        expect(r.tier).toBeLessThanOrEqual(c);
      }
      for (let i = 1; i < rows.length; i++) expect(rows[i]!.dossier).toBeGreaterThanOrEqual(rows[i - 1]!.dossier);
      const endOf = (ch: number) => rows.filter((r) => r.chapter === ch).at(-1)!;
      // The doc's intent: each chapter opens the next tier band and the agency fills it.
      expect(endOf(1).tier).toBe(1);
      expect(endOf(2).tier).toBe(2);
      expect(endOf(3).tier).toBe(3);
      expect(endOf(4).tier).toBe(4);
      expect(endOf(5).tier).toBe(4);
      expect(endOf(6).tier).toBe(5);
      expect(endOf(7).tier).toBe(5);
      // Pacing: the Director's minimum gaps keep encounters <= 60/gap per hour, and the pursuit is never absent.
      for (const r of rows) expect(r.encounters).toBeLessThanOrEqual(Math.ceil(60 / [14, 11, 9, 7, 6][r.tier - 1]!) + 1);
      const late = rows.filter((r) => r.chapter >= 4);
      expect(late.reduce((a, r) => a + r.encounters, 0) / late.length).toBeGreaterThan(1.5);
      const caps = rows.at(-1)!.captures;
      expect(caps).toBeGreaterThanOrEqual(2);
      expect(caps).toBeLessThanOrEqual(15);
    }
    const header = 'hour  ch  dossier  tier  trail  enc/h  captures';
    const table = (rows: Row[]) =>
      rows.map((r) => `${String(r.hour).padStart(4)}  ${r.chapter}   ${String(Math.round(r.dossier)).padStart(6)}   ${r.tier}    ${String(r.trail).padStart(4)}   ${String(r.encounters).padStart(4)}   ${String(r.captures).padStart(5)}`).join('\n');
    const mean = (k: keyof Row) => runs[0]!.rows.map((_, i) => runs.reduce((a, r) => a + (r.rows[i]![k] as number), 0) / runs.length);
    const md = mean('dossier');
    const me = mean('encounters');
    const curve = md.map((d, i) => `${String(i + 1).padStart(4)}  ch${runs[0]!.rows[i]!.chapter}  ${'#'.repeat(Math.round(d / 8)).padEnd(40)} ${d.toFixed(0).padStart(4)}  enc/h ${me[i]!.toFixed(1)}`).join('\n');
    const text = [
      '30-hour scripted campaign (agency). Chapters 1-7 of 3/4/4/5/5/4/5 hours. Seed 1 in full, then the mean Dossier curve over 5 seeds.',
      'Tier bands by chapter (DECISIONS 24): [1,1] [1,2] [2,3] [2,4] [3,4] [3,5] [4,5]. Tier thresholds: 20 / 50 / 100 / 170.',
      '',
      header,
      table(runs[0]!.rows),
      '',
      'mean Dossier (each # = 8 points) and encounters per hour, 5 seeds:',
      curve,
      '',
      `total encounters per seed: ${runs.map((r) => r.total).join(', ')}; captures per seed: ${runs.map((r) => r.rows.at(-1)!.captures).join(', ')}`,
      '',
    ].join('\n');
    await expect(text).toMatchFileSnapshot('./__snapshots__/campaign_curves.txt');
  }, 60000);
});
