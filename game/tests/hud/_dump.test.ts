import { test } from 'vitest';
import map from '../../../data/systems/controls.json';
import bindings from '../../src/data/bindings.json';
import { buildPlan, findConflicts, toActionDefs } from '../../src/features/hud/controls/plan';
test('dump', () => {
  const plan = buildPlan(map as never, (bindings as never as { actions: never[] }).actions, { toggles: { crouch: true, walk: true } });
  const { defs, gestures } = toActionDefs(plan);
  console.log('actions', defs.length, 'gestures', gestures.length);
  for (const r of plan.rebinds) console.log('REBIND', JSON.stringify(r));
  for (const c of findConflicts(plan)) console.log('C', c.kind, c.device, c.input, c.a, c.b, c.contexts.join('/'), '::', c.detail);
  for (const gs of gestures) console.log('G', gs.name, gs.tapMax_s, gs.hold_s);
});
