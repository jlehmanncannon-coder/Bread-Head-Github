import { it } from 'vitest';
import { courseD, runCourse, stepHorseInPlace } from '../../src/horse';
it('dbg', () => {
  const c = courseD();
  const tree = c.terrain.obstacles(0,0,2000).find(o => o.id === 'tree_d0275')!;
  const rd = runCourse({ ...c, duration: 4.8, hook: (v) => { if (v.t > 3.9 && Math.round(v.t*60) % 3 === 0) { const h = v.h; const s: any = tree.shape; const dx = s.x - h.pos.x, dz = s.z - h.pos.z; const f = { x: Math.sin(h.heading), z: -Math.cos(h.heading) }; console.log(JSON.stringify([v.t.toFixed(2), 'along', (dx*f.x+dz*f.z).toFixed(2), 'lat', (dx*f.z*-1+dz*f.x*-1 === 0 ? 0 : (dx*Math.cos(h.heading)+dz*Math.sin(h.heading))).toFixed(2), 'r', s.r.toFixed(2), 'off', (h.avoidOffset*57.3).toFixed(1), 'blk', h.avoidBlocked, 'v', h.speed.toFixed(1), 'hd', (h.heading*57.3).toFixed(0), 'w', (h.yawRate*57.3).toFixed(0), 'ovr', h.avoidOverrideId])); } } });
  void stepHorseInPlace; void rd;
});
