import { it } from 'vitest';
import { aiData } from './_data';
import { fiveOutlaws, stepArena } from '../../src/ai/arena';

it('prof', () => {
  const data = aiData();
  const rt = fiveOutlaws(data, { seed: 1 });
  let lastMode = '';
  while (!rt.arena.over && rt.arena.t < 60) {
    stepArena(rt);
    const b = rt.arena.bot;
    const p = rt.arena.figures[0]!;
    const m = `${b.mode}/${b.coverState}/cp${b.coverPoint}/known${Object.keys(b.known).length}/tgt${b.target}/mag${p.weapon.mag}`;
    if (m !== lastMode) { console.log(rt.arena.t.toFixed(2), m, p.pos.x.toFixed(1), p.pos.z.toFixed(1), 'peek', p.peek, p.stance); lastMode = m; }
  }
}, 60000);
