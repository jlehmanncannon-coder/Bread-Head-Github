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
    expect(careful.minCover).toBeGreaterThanOrEqual(20);
    expect(careful.meanCover).toBeGreaterThanOrEqual(45);
    // Not a flat line: the director keeps suspicion alive.
    expect(careful.samples.some((s) => s.cover < 75)).toBe(true);
  });

  it('a careless player collapses: Cover falls to Unmasked and the trial convenes', () => {
    expect(careless.trials).toBeGreaterThan(0);
    expect(careless.minCover).toBeLessThan(5);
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
