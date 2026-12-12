import { it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { catalog } from './helpers';
import { runScript, createWeapon, defaultReserve, mashPolicy, roundsInGun } from '../../src/weapons';
const log = (...a: unknown[]) => appendFileSync('/tmp/claude-0/s/908304630804/scratchpad/dbg.txt', a.join(' ') + '\n');
const cat = catalog();
it('dbg', () => {
  const id = 'thackeray_bolt_repeater';
  const w = createWeapon(cat, id, { drawn: true });
  const reserve = defaultReserve(cat, id, 30);
  let shots = 0; let prev = -1;
  const pol = mashPolicy(cat);
  runScript(cat, id, [], 30, { state: w, poses: false, reserve, policy: pol, onStep: (s, t) => {
    const tot = Object.values(reserve).reduce((a, b) => a + b, 0) + roundsInGun(s);
    if (prev >= 0 && tot !== prev) log(t.toFixed(3), 'tot', tot, s.act, JSON.stringify(s.chambers), s.tube.length, JSON.stringify(s.rl));
    prev = tot;
  } });
});
