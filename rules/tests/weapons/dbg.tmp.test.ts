import { it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { catalog } from './helpers';
import { runScript } from '../../src/weapons';
const log = (...a: unknown[]) => appendFileSync('/tmp/claude-0/s/908304630804/scratchpad/dbg.txt', a.join(' ') + '\n');
it('dbg', () => {
  const tl = runScript(catalog(), 'bellweather_arbiter', [{ t: 0, sprinting: true }, { t: 0.5, sprinting: false, fire: true, tap: ['fire'] }], 1.5, { onStep: (w, t) => { if (t > 0.45 && t < 0.7) log(t.toFixed(3), w.sprintLock, w.fireBufUntil, w.clock, w.pendingFire, w.act, w.hammer); } });
  log(JSON.stringify(tl.shots.map(s=>s.t)), JSON.stringify(tl.cues.map(c=>c.type+c.t)));
});
