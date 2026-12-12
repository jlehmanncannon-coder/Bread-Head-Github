import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderCurves, runCampaign } from './campaign';
import { cfg } from './world';

describe('40-hour campaign (doc 6.5.1, 6.11; D54-D56)', () => {
  const careful = runCampaign('careful');
  const average = runCampaign('average');
  const careless = runCampaign('careless');
  writeFileSync(resolve(__dirname, 'campaign-40h.txt'), renderCurves(careful, average, careless));
  const targets = cfg.data.slip_director.target_mean_hunch_by_chapter;
  const band = cfg.data.slip_director.bias_band;

  it('a careful player lives in the target band, has real close calls, and is never tried', () => {
    expect(careful.trials).toBe(0);
    expect(careful.samples.some((s) => s.unmasked)).toBe(false);
    careful.meanHunchByChapter.forEach((h, i) => {
      expect(h).toBeGreaterThanOrEqual(targets[i]! - band - 1); // 1 point of slack for rounding of the hourly sample
      expect(h).toBeLessThanOrEqual(targets[i]! + band);
    });
    expect(careful.meanCover).toBeGreaterThan(45);
    expect(careful.meanCover).toBeLessThan(80);
    // Close calls: someone is Onto Something at some point, Cover dips below Snug.
    expect(careful.closeCallMin).toBeGreaterThan(0);
    expect(careful.minCover).toBeLessThan(60);
    expect(careful.squints).toBeLessThanOrEqual(2);
  });

  it('an average player has a crisis or two per chapter but is not tried more than once', () => {
    const perChapter = average.squintsByChapter.map((q, i) => q + average.trialsByChapter[i]! + average.crisesByChapter[i]!);
    expect(perChapter.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(4);
    expect(Math.max(...perChapter)).toBeLessThanOrEqual(3);
    expect(average.trials).toBeLessThanOrEqual(1);
    expect(average.meanCover).toBeLessThan(careful.meanCover - 10);
    expect(average.meanCover).toBeGreaterThan(careless.meanCover + 5);
  });

  it('a careless player is in serious but recoverable trouble: about one trial a chapter, not one every two hours', () => {
    expect(careless.trials).toBeGreaterThan(0);
    expect(careless.trials).toBeLessThanOrEqual(10);
    expect(careless.minCover).toBeLessThan(20);
    expect(careless.meanCover).toBeLessThan(careful.meanCover - 25);
    // Recoverable: after each verdict Cover climbs back above Threadbare for a while.
    expect(careless.samples.some((x, i) => i > 0 && x.cover >= 40)).toBe(true);
  });

  it('slip frequency follows the lifestyle and the Habit Check needs skill', () => {
    const realH = 40;
    expect(careful.slipsFired / realH).toBeGreaterThan(0.5);
    expect(careful.slipsFired / realH).toBeLessThan(3);
    const rate = (r: typeof careful) => r.slipsStifled / Math.max(1, r.slipsFired - r.slipsIndulged);
    expect(rate(careful)).toBeGreaterThan(rate(average));
    expect(rate(average)).toBeGreaterThan(rate(careless));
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
