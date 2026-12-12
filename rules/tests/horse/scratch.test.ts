import { it } from 'vitest';
import { rig, ride, gallopEast, EAST, flat } from './helpers';
const L = (...a: any[]) => console.log(JSON.stringify(a));
it('scratch', () => {
  const r = rig();
  ride(r, gallopEast, 8);
  const x0 = r.h.pos.x; const v0 = r.h.speed;
  ride(r, { brake: true, desiredHeading: EAST }, 4, (rr) => rr.h.speed < 0.01);
  L('stop', v0, r.h.pos.x - x0);
  for (const surf of ['road', 'mud'] as const) {
    const r2 = rig({ terrain: flat(surf) }); r2.h.anim.gait = "gallop";
    r2.h.speed = 14.25;
    const pts: any[] = [];
    ride(r2, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 1.0, (rr) => { pts.push({ ...rr.h.pos }); return false; });
    // diameter after a half circle
    let maxd = 0; const p0 = pts[0];
    ride(r2, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 6, (rr) => { maxd = Math.max(maxd, Math.hypot(rr.h.pos.x - p0.x, rr.h.pos.z - p0.z)); return false; });
    L(surf, 'diam/2', maxd / 2, 'v', r2.h.speed, 'w', r2.h.yawRate * 57.3, 'R=v/w', r2.h.speed / r2.h.yawRate, 'skids', r2.outs.filter(o => o.cues.some(c => c.type === 'skid')).length, 'S', r2.h.stamina);
  }
  // 90 at canter, camera mode
  const r4 = rig(); r4.h.speed = 6.8; r4.h.selectedGait = 'canter';
  ride(r4, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 1);
  const h0 = r4.h.heading; let tt: number | null = null; const t0 = r4.t;
  ride(r4, { moveHeld: true, gait: 'canter', desiredHeading: EAST + Math.PI / 2 }, 3, (rr) => { if (tt === null && Math.abs(rr.h.heading - h0) >= 88 * Math.PI / 180) tt = rr.t - t0; return false; });
  L('turn90 canter', tt, r4.h.heading - h0);
  // gallop duration
  const r5 = rig({ energy: 6 / 7, terrain: flat('grass') });
  r5.h.rider.riderMassKg = 0;
  ride(r5, gallopEast, 200, (rr, o) => o.winded);
  L('gallop until winded', r5.t, 'dist', r5.h.pos.x, 'S0', 150);
});
it('overshoot', () => {
  const r4 = rig(); r4.h.speed = 6.8; r4.h.anim.gait = 'canter';
  ride(r4, { moveHeld: true, gait: 'canter', desiredHeading: 0 }, 3);
  console.log(JSON.stringify(['min heading (overshoot below 0)', Math.min(...r4.outs.map(o => o.heading)) * 57.3, 'final', r4.h.heading * 57.3]));
});
