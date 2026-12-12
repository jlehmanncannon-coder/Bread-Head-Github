import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { runCampaign, renderCurves } from './campaign';
it('probe', () => {
  const rs = (['careful', 'average', 'careless'] as const).map((s) => runCampaign(s));
  const out = renderCurves(...rs);
  writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/probe.txt', out);
}, 600000);
