import { test } from 'vitest';
import map from '../../../data/systems/controls.json';
import { parseControlMap, gestureLabel } from '../../src/features/hud/controls/parse';
test('dump', () => {
  for (const e of parseControlMap(map as never)) {
    console.log(`${e.action} [${e.context}] KBM: ${e.kbm.map((g) => gestureLabel(g) + (g.qualifier ? ` {${g.qualifier}}` : '')).join(' | ')}  PAD: ${e.pad.map((g) => gestureLabel(g) + (g.qualifier ? ` {${g.qualifier}}` : '')).join(' | ')}${e.issues.length ? '  !! ' + e.issues.join(' / ') : ''}`);
  }
});
