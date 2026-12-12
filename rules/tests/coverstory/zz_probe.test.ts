import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { runCampaign } from './campaign';
it('probe', () => {
  const out: string[] = [];
  for (const style of ['careful', 'average', 'careless'] as const) {
    const rows = [7, 11, 23, 42].map((seed) => runCampaign(style, { seed }));
    for (const r of rows) out.push(`${style.padEnd(8)} meanC ${r.meanCover.toFixed(0).padStart(3)} minC ${r.minCover.toFixed(0).padStart(3)} H ${r.meanHunchByChapter.map((x) => x.toFixed(0).padStart(2)).join('/')} cris ${r.crisesByChapter.join('/')} HQ ${r.squintsByChapter.join('/')} tr ${r.trialsByChapter.join('/')} cc ${r.closeCallMin} st ${r.slipsStifled}/${r.slipsFired}`);
  }
  writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/probe.txt', out.join('\n') + '\n');
}, 900000);
