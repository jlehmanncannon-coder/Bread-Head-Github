import { it } from 'vitest';
import { appendFileSync } from 'node:fs';
const console = { log: (...a: unknown[]) => appendFileSync('/tmp/claude-0/s/908304630804/scratchpad/dbg.txt', a.join(' ') + '\n') };
import { catalog } from './helpers';
import { runScript, defaultReserve, mashPolicy, readyToFire } from '../../src/weapons';
it('dbg', () => {
  const cat = catalog();
  for (const id of ['bellweather_arbiter','gristmill_trapdoor']) {
  const reserve = defaultReserve(cat, id, 0);
  const dry = runScript(cat, id, [], 20, { poses: false, policy: mashPolicy(cat), reserve, settings: { autoReloadOnEmpty: false } });
  const w = dry.state; console.log(id, JSON.stringify({act:w.act,ch:w.chambers,idx:w.idx,h:w.hammer,open:w.open, rl:w.reloading}), dry.shots.length);
  for (const k of Object.keys(reserve)) reserve[k] = 999;
  const tl = runScript(cat, id, [{ t: 0, tap: ['reload'] }], 5, { state: w, reserve, poses: false, onStep:(s,t)=>{ if (t<0.1||readyToFire(cat,s)) {} } });
  console.log(tl.cues.map(c=>c.type+'@'+c.t.toFixed(3)).join(' '));
  }
});
