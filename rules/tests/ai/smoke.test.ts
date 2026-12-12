import { it } from 'vitest';
import { aiData } from './_data';
import { fiveOutlaws, runArena, fightReport } from '../../src/ai/arena';

it('smoke', () => {
  const data = aiData();
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const rt = fiveOutlaws(data, { seed });
    const t0 = performance.now();
    runArena(rt, 300);
    const r = fightReport(rt, data);
    const { timeToFirstCover_s, ...rest } = r;
    console.log(seed, (performance.now() - t0).toFixed(0), 'ms', JSON.stringify({ ttfc: timeToFirstCover_s.map((x) => +x.toFixed(2)), ...rest }));
    console.log(rt.arena.log.join('\n'));
  }
}, 300000);
