import { it } from 'vitest';
import { courseD, runCourse, autoAvoid, derive, neutralTack, HORSE_TUNABLES, holdLine } from '../../src/horse';
it('dbg', () => {
  const c = courseD();
  const tree: any = c.terrain.obstacles(0,0,2000).find(o => o.id === 'tree_d0275')!.shape;
  runCourse({ ...c, duration: 4.9, hook: (v, ctx) => { if (v.t > 3.8 && Math.round(v.t*60) % 6 === 0) {
    const d = derive(c.stats, neutralTack());
    const env: any = { stats: c.stats, tack: neutralTack(), tun: HORSE_TUNABLES, d, terrain: c.terrain, ctx, cues: [], bond: 0, ridden: true, ai: false };
    const course = holdLine(v, 0, 20);
    const av = autoAvoid(v.h, env, course, false, []);
    console.log(JSON.stringify([v.t.toFixed(2), (v.h.pos.x - tree.x).toFixed(2), (v.h.pos.z - tree.z).toFixed(2), 'hd', (v.h.heading*57.3).toFixed(0), 'course', (course*57.3).toFixed(1), 'th', (av.offset*57.3).toFixed(1), av.blocked, av.obstacleId, av.obstacleDist.toFixed(1), v.h.avoidOverrideId]));
  } } });
});
