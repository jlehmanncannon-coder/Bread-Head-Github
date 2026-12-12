import { it } from 'vitest';
import { aiData } from './_data';
import { fiveOutlaws, runArena, fightReport } from '../../src/ai/arena';

it('smoke', () => {
  const data = aiData();
  for (const seed of [1, 2, 3]) {
    const rt = fiveOutlaws(data, { seed });
    const t0 = performance.now();
    runArena(rt, 300);
    const r = fightReport(rt, data);
    console.log(seed, (performance.now() - t0).toFixed(0), 'ms', JSON.stringify(r));
    console.log(rt.arena.log.slice(0, 10).join('\n'));
  }
}, 120000);
