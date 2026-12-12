import { it } from 'vitest';
import { aiData } from './_data';
import { fiveOutlaws, stepArena } from '../../src/ai/arena';
import { tickAi } from '../../src/ai/world';

it('prof', () => {
  const data = aiData();
  const rt = fiveOutlaws(data, { seed: 1 });
  let n = 0;
  while (!rt.arena.over && rt.arena.t < 20) { stepArena(rt); n++; }
  const st = rt.arena.ai;
  for (let i = 0; i < 600; i++) {
    const s = performance.now();
    tickAi(st, data, rt.ports, { dt: 1/60, worldScale: 1, player: null, sounds: [], hits: [], nearMisses: [], explosions: [], deaths: [], blocksDestroyed: [], deeds: [], signals: [], captureHits: [], dangers: [] });
    const d = performance.now() - s;
    if (d > 100 || i % 100 === 0) console.log('tick', i, d.toFixed(1));
  }
  console.log('done');
}, 60000);
