import { it } from 'vitest';
import { courseD, runCourse } from '../../src/horse';
it('dbg', () => {
  const c = courseD();
  const tree: any = c.terrain.obstacles(0,0,2000).find(o => o.id === 'tree_d0275')!.shape;
  const near = c.terrain.obstacles(tree.x, tree.z, 12).map((o: any) => [o.id, (o.shape.x - tree.x).toFixed(1), (o.shape.z - tree.z).toFixed(1), (o.shape.r ?? 0).toFixed(2), o.topY.toFixed(1)]);
  console.log(JSON.stringify(['tree', tree.x.toFixed(1), tree.z.toFixed(1), near]));
  runCourse({ ...c, duration: 4.9, hook: (v) => { if (v.t > 3.5 && Math.round(v.t*60) % 6 === 0) console.log(JSON.stringify([v.t.toFixed(2), (v.h.pos.x - tree.x).toFixed(2), (v.h.pos.z - tree.z).toFixed(2), (v.h.heading*57.3).toFixed(0), v.h.speed.toFixed(1), (v.h.avoidOffset*57.3).toFixed(1), v.h.avoidBlocked])); } });
});
