import { it } from 'vitest';
import { makeTerrain, referenceStats } from '../../src/horse';
import { EAST, ride, rig, gallopEast, flat } from './helpers';
it('dbg', () => {
  const w = rig(); w.h.speed = 1.8; w.h.anim.gait = 'walk'; w.h.selectedGait = 'walk';
  ride(w, { moveHeld: true, gait: 'walk', steerMode: 'rein', steer: 1 }, 1.5);
  console.log(JSON.stringify(['lean', w.h.speed, w.h.yawRate, w.h.anim.lean]));
  const r = rig({ energy: 6 / 7, terrain: flat('grass') }); r.h.rider.riderMassKg = 0;
  ride(r, gallopEast, 200, (_rr, o) => o.winded);
  const fg = r.outs.findIndex((o) => o.gait === 'gallop');
  console.log(JSON.stringify(['gallop', (r.outs.length - fg) / 60, r.outs.length / 60]));
  const fence = { id: 'f', kind: 'solid' as const, shape: { type: 'box' as const, x: 60, z: 0, hx: 0.15, hz: 4, yaw: 0 }, baseY: 0, topY: 0.7 };
  const j = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [fence] }) });
  ride(j, (rr) => ({ moveHeld: true, gait: 'trot', desiredHeading: EAST, jump: rr.h.pos.x > 52 && rr.h.pos.x < 56 }), 30, (rr) => rr.h.pos.x > 70);
  console.log(JSON.stringify(['trotjump', j.h.pos.x, j.outs.flatMap(o => o.cues).filter(c => c.type !== 'hoofbeat').map(c => c.type)]));
  for (const [h, gait] of [[2.0, 'walk'], [4.0, 'gallop']] as const) {
    const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 60, z0: -50, x1: 400, z1: 50 }, height: -h }], obstacles: [] });
    const d = rig({ terrain: t });
    ride(d, { moveHeld: true, gait, desiredHeading: EAST }, 14);
    console.log(JSON.stringify(['drop', h, gait, d.h.pos.x.toFixed(2), d.h.pos.y, d.outs.flatMap(o => o.cues).filter(c => c.type !== 'hoofbeat' && c.type !== 'gait_changed').map(c => JSON.stringify(c)).slice(0, 6)]));
  }
  const gt = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 60, z0: -50, x1: 64.5, z1: 50 }, height: -5 }], obstacles: [] });
  const g = rig({ terrain: gt });
  ride(g, gallopEast, 15, (rr) => rr.h.pos.x > 75);
  console.log(JSON.stringify(['gap', g.h.pos.x.toFixed(2), g.h.pos.y, g.outs.flatMap(o => o.cues).filter(c => c.type !== 'hoofbeat' && c.type !== 'gait_changed').map(c => JSON.stringify(c)).slice(0, 6)]));
  void referenceStats;
});
