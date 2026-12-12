import { it } from 'vitest';
import { aiData } from './_data';
import { fiveOutlaws, runFight, survey } from '../../src/ai/arena';

it('smoke', () => {
  const data = aiData();
  const reps = [];
  const t0 = performance.now();
  for (let seed = 1; seed <= 20; seed++) reps.push(runFight(() => fiveOutlaws(data, { seed }), data));
  console.log('ms', (performance.now() - t0).toFixed(0));
  console.log(survey(reps).text);
}, 600000);
