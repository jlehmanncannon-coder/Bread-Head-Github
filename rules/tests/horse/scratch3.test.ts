import { it } from 'vitest';
import { courseA, courseD, runCourse } from '../../src/horse';
it('dbg', () => {
  const s = courseA().find(x => x.course.id === 'A4_cliff7')!;
  const r = runCourse(s.course);
  console.log(JSON.stringify(r.refusals.map(x => [x.t.toFixed(2), r.headings[Math.round(x.t * 60)]?.speed.toFixed(2)])));
  const rd = runCourse(courseD());
  for (const c of rd.collisions.filter(c => c.kind !== 'bump').slice(0, 5)) {
    const i = Math.round(c.t * 60);
    console.log(JSON.stringify([c, rd.headings.slice(i - 60, i + 1).filter((_, k) => k % 10 === 0).map(x => [(x.heading * 57.3).toFixed(0), x.speed.toFixed(1)])]));
  }
});
