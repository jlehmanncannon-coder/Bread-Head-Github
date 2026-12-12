import { it } from 'vitest';
import { PartBuilder } from '../../src/core';
import { entries } from '../../src/areas/rural';
it('profile', () => {
  const ids = (process.env.PROF ?? '').split(',');
  for (const id of ids) {
    const e = entries.find((x) => x.id === id);
    if (!e) continue;
    const counts: Record<string, number> = {};
    const orig = PartBuilder.prototype.tri;
    PartBuilder.prototype.tri = function (this: PartBuilder, ...args: Parameters<typeof orig>) {
      const st = new Error().stack!.split('\n').slice(2).find((l) => l.includes('areas/rural') && !l.includes('lib.ts:3') ) ?? '?';
      const m = st.match(/rural\/(\w+\.ts):(\d+)/);
      const k = m ? `${m[1]}:${m[2]}` : '?';
      counts[k] = (counts[k] ?? 0) + 1;
      return orig.apply(this, args);
    } as typeof orig;
    e.build({}, 1);
    PartBuilder.prototype.tri = orig;
    require('fs').appendFileSync('/tmp/claude-0/s/908304630804/scratchpad/prof.txt', id + ' ' + Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k}=${v}`).join('  ') + '\n');
  }
});
