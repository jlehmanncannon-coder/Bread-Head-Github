import { it } from 'vitest';
import { courseA, courseB, courseC, courseD, runCourse, timeToTurn } from '../../src/horse';
const L = (...a: any[]) => console.log(JSON.stringify(a));
const sum = (r: any) => ({ id: r.id, t: r.timeS.toFixed(1), dist: r.distanceM.toFixed(0), col: r.collisions.map((c: any) => `${c.kind}:${c.obstacleId}@${c.speed.toFixed(1)}${c.overridden ? 'O' : ''}`).slice(0, 8), ncol: r.collisions.length, perKm: r.unintendedFastCollisionsPerKm.toFixed(2), falls: r.riderFalls, jumps: r.jumps, refusals: r.refusals.map((x: any) => x.reason), skids: r.skids, tr: r.tramples, x: r.finalState.pos.x.toFixed(1), y: r.finalState.pos.y.toFixed(2), hp: r.finalState.hp.toFixed(0), act: r.finalState.action.kind, maxV: r.maxSpeed.toFixed(1) });
it('A', () => {
  for (const s of courseA()) {
    const r = runCourse(s.course);
    L(sum(r));
    if (s.course.id === 'A5_turn90') L('t90', timeToTurn(r, 5, 90));
    if (s.course.id.startsWith('A6')) L('t180', timeToTurn(r, 7, 180, 5));
  }
});
it('B', () => { L(sum(runCourse(courseB()))); });
it('C', () => { const c = courseC(); L(sum(runCourse(c.street))); let ok = 0; for (const m of c.mounts) { const r = runCourse(m); if (r.cues.some((q: any) => q.type === 'mounted')) ok++; } L('mounts ok', ok); });
it('D', () => { L(sum(runCourse(courseD()))); });
