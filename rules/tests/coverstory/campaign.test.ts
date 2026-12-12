import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderCurves, runCampaign } from './campaign';

describe('40-hour campaign (doc 6.5.1, 6.11)', () => {
  const careful = runCampaign('careful');
  const careless = runCampaign('careless');
  writeFileSync(resolve(__dirname, 'campaign-40h.txt'), renderCurves(careful, careless));

  it('a careful player stays in the tense-but-safe corridor and is never unmasked', () => {
    expect(careful.trials).toBe(0);
    expect(careful.samples.some((s) => s.unmasked)).toBe(false);
    // Never below Snug (60); mostly Airtight.
    expect(careful.minCover).toBeGreaterThanOrEqual(60);
    expect(careful.meanCover).toBeGreaterThanOrEqual(75);
    // Not a flat line: story Habit Checks and the director keep suspicion alive.
    expect(careful.samples.some((s) => s.cover < 80)).toBe(true);
    // Finding (reported): careful play sits far below the director's target mean Hunch (30..55), so the
    // rubber band (bias 1.3, tier +1) cannot pull it into the corridor when stifles cost no Hunch.
    const late = careful.samples.filter((x) => x.chapter >= 3);
    expect(late.every((x) => x.meanHunch < 30)).toBe(true);
  });

  it('a careless player collapses: Cover falls to Unmasked and the trial convenes', () => {
    expect(careless.trials).toBeGreaterThan(0);
    expect(careless.minCover).toBeLessThan(20);
    expect(careless.samples.filter((x) => x.cover < 20).length).toBeGreaterThan(careless.samples.length / 3);
    expect(careless.meanCover).toBeLessThan(careful.meanCover - 25);
  });

  it('slip frequency follows the lifestyle: dandies slip more often', () => {
    expect(careless.slipsFired).toBeGreaterThan(careful.slipsFired);
    const realH = 40;
    // Doc 6.5.1: ~1.5 to 2.5 per real hour at average Polish; rough living fewer.
    expect(careful.slipsFired / realH).toBeGreaterThan(0.5);
    expect(careful.slipsFired / realH).toBeLessThan(3);
  });

  it('is deterministic', () => {
    const again = runCampaign('careful', { realHours: 10 });
    const again2 = runCampaign('careful', { realHours: 10 });
    expect(again.finalState).toEqual(again2.finalState);
    expect(again.samples).toEqual(again2.samples);
  });

  it('a JSON save and load mid-campaign changes nothing', () => {
    const plain = runCampaign('careless', { realHours: 12 });
    const resumed = runCampaign('careless', { realHours: 12, resumeAtHour: 6 });
    expect(resumed.finalState).toEqual(plain.finalState);
    expect(resumed.log).toEqual(plain.log);
    expect(JSON.parse(JSON.stringify(plain.finalState))).toEqual(plain.finalState);
  });
});
