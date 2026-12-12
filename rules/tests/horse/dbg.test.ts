import { it } from 'vitest';
import { makeTerrain } from '../../src/horse';
import { ride, rig } from './helpers';
it('dbg', () => {
  const tree = { id: 't', kind: 'solid' as const, shape: { type: 'circle' as const, x: 60, z: 0, r: 0.7 }, baseY: 0, topY: 10, jumpable: false };
  const o = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree] }) });
  ride(o, (rr) => { if (rr.h.pos.x > 40 && rr.h.pos.x < 62 && Math.round(rr.t*60)%3===0) console.log(JSON.stringify([rr.t.toFixed(2), rr.h.pos.x.toFixed(1), rr.h.pos.z.toFixed(2), (rr.h.avoidOffset*57.3).toFixed(1), rr.h.avoidOverrideT.toFixed(2), rr.h.avoidOverrideId])); return { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: rr.h.pos.x > 50 && rr.h.pos.x < 56 ? 0.3 : 0 }; }, 8);
});
