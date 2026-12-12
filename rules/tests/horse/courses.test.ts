/**
 * The feel-playtest courses of design/horses.md §l.1b, run by the course harness. Results are written to a
 * readable snapshot (tests/horse/courses.snapshot.md); the metrics with exit targets are asserted.
 */
import { describe, expect, it } from 'vitest';
import { SIM_DT } from '../../src/core';
import { courseA, courseB, courseC, courseD, makeTerrain, referenceStats, runCourse, timeToTurn, type CourseResult } from '../../src/horse';

const EAST = Math.PI / 2;
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const lines: string[] = [];
const row = (...cells: (string | number)[]) => lines.push(`| ${cells.join(' | ')} |`);
const summary = (r: CourseResult) =>
  `${f2(r.distanceM)} m in ${f2(r.timeS)} s; collisions ${r.collisions.length} (${r.collisions.map((c) => `${c.kind} ${c.obstacleId} @ ${f2(c.speed)} m/s${c.overridden ? ' forced' : ''}`).join(', ') || 'none'}); jumps ${r.jumps}; refusals ${r.refusals.length} (${[...new Set(r.refusals.map((x) => x.reason))].join(', ') || 'none'}); skids ${r.skids}; rider falls ${r.riderFalls.length}${r.riderFalls.length ? ` (${r.riderFalls.map((f) => f.reason).join(', ')})` : ''}; final x ${f2(r.finalState.pos.x)} y ${f2(r.finalState.pos.y)}; HP ${f2(r.finalState.hp)}`;

describe('feel playtest courses (§l.1b)', { timeout: 300_000 }, () => {
  const metrics: { name: string; measured: string; target: string; met: boolean | null }[] = [];
  let totalTime = 0;
  let nonPlayerFalls = 0;

  it('Course A: Hoof Gauntlet stations', () => {
    lines.push('## Course A: Hoof Gauntlet (stations)', '', '| Station | Check | Result |', '|---|---|---|');
    for (const st of courseA()) {
      const r = runCourse(st.course);
      totalTime += r.timeS;
      nonPlayerFalls += r.riderFallsNotPlayerCaused;
      row(st.course.title, st.check, summary(r));
      const id = st.course.id;
      if (id === 'A1_logs') {
        expect(r.jumps).toBe(2);
        expect(r.collisions).toEqual([]);
        expect(r.finalState.pos.x).toBeGreaterThan(170);
      }
      if (id === 'A2_wall') {
        expect(r.refusals[0]?.reason).toBe('too_high');
        expect(r.collisions).toEqual([]);
        expect(r.riderFalls).toEqual([]);
      }
      if (id === 'A3_drop3') {
        expect(r.refusals[0]?.reason).toBe('cliff');
        expect(r.finalState.pos.y).toBeCloseTo(-3, 6);
        expect(r.riderFalls).toEqual([]);
      }
      if (id === 'A4_cliff7') {
        expect(r.finalState.pos.y).toBeCloseTo(0, 6);
        expect(r.riderFalls).toEqual([]);
      }
      if (id === 'A5_turn90') {
        const t = timeToTurn(r, 5, 90)!;
        metrics.push({ name: 'time to turn 90° at canter (course A gate)', measured: `${f2(t)} s`, target: '≤ 1.3 s', met: t <= 1.3 });
        expect(t).toBeLessThanOrEqual(1.3);
      }
      if (id === 'A6_turn180_bond3') {
        const t = timeToTurn(r, 7, 180, 5)!;
        metrics.push({ name: 'time to turn 180° at gallop with Whip-Around (bond 3)', measured: `${f2(t)} s`, target: '≤ 1.8 s', met: t <= 1.8 });
        expect(t).toBeLessThanOrEqual(1.8);
      }
      if (id === 'A6_turn180_bond0') {
        const t = timeToTurn(r, 7, 180, 5)!;
        metrics.push({ name: 'time to turn 180° at gallop, bond 0 (brake and turn, skid)', measured: `${f2(t)} s`, target: '≤ 1.8 s', met: t <= 1.8 });
      }
      if (id === 'A7_ford') {
        expect(r.riderFalls).toEqual([]);
        expect(r.finalState.pos.x).toBeGreaterThan(80);
      }
    }
    lines.push('');
  });

  it('Course B: 2 km mixed terrain', () => {
    const r = runCourse(courseB());
    totalTime += r.timeS;
    nonPlayerFalls += r.riderFallsNotPlayerCaused;
    lines.push('## Course B: mixed-terrain route', '', summary(r), '');
    metrics.push({ name: 'unintended solid collisions at canter or faster, course B', measured: `${f2(r.unintendedFastCollisionsPerKm)} per km`, target: '≤ 0.2 per km', met: r.unintendedFastCollisionsPerKm <= 0.2 });
    metrics.push({ name: 'tree-clip rider falls, course B', measured: String(r.treeClipFalls), target: '0', met: r.treeClipFalls === 0 });
    expect(r.distanceM).toBeGreaterThan(2000);
    expect(r.unintendedFastCollisionsPerKm).toBeLessThanOrEqual(0.2);
    expect(r.treeClipFalls).toBe(0);
  });

  it('Course C: town street and 20 running mounts', () => {
    const c = courseC();
    const r = runCourse(c.street);
    totalTime += r.timeS;
    nonPlayerFalls += r.riderFallsNotPlayerCaused;
    lines.push('## Course C: town street', '', summary(r) + `; tramples ${r.tramples}`, '');
    let fails = 0;
    for (const m of c.mounts) {
      const mr = runCourse(m);
      if (!mr.cues.some((q) => q.type === 'mounted' && q.variant === 'running')) fails++;
    }
    lines.push(`Running mounts: ${20 - fails} of 20 succeeded.`, '');
    metrics.push({ name: 'failed running mounts (course C, 20 tries)', measured: String(fails), target: '≤ 1', met: fails <= 1 });
    expect(fails).toBeLessThanOrEqual(1);
    expect(r.tramples).toBe(0);
    expect(r.finalState.pos.x).toBeGreaterThan(290);
  });

  it('Course D: forest slalom over several seeds', () => {
    lines.push('## Course D: forest slalom', '', '| Seed | Result |', '|---|---|');
    let km = 0;
    let fast = 0;
    for (const seed of [5, 6, 7, 8, 9, 10]) {
      const r = runCourse(courseD(referenceStats(), seed));
      totalTime += r.timeS;
      nonPlayerFalls += r.riderFallsNotPlayerCaused;
      km += r.distanceM / 1000;
      fast += r.collisions.filter((x) => x.fast && !x.overridden).length;
      row(seed, `${r.title}: ${summary(r)}`);
      expect(r.finalState.pos.x).toBeGreaterThan(800);
    }
    lines.push('');
    const perKm = fast / km;
    metrics.push({ name: 'unintended solid collisions at canter or faster, course D (6 seeds)', measured: `${f2(perKm)} per km (${fast} in ${f2(km)} km)`, target: '≤ 0.5 per km', met: perKm <= 0.5 });
    expect(perKm).toBeLessThanOrEqual(0.5);
  });

  it('inputs to hold a gait for 60 s, and input-to-response latency', () => {
    const t = makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [] });
    const r = runCourse({ id: 'hold', title: 'hold gallop 60 s', terrain: t, stats: referenceStats(), start: { pos: { x: 0, y: 0, z: 0 }, heading: EAST }, duration: 70, timeline: [{ t: 0, input: { moveHeld: true, gait: 'gallop', desiredHeading: EAST } }] });
    const reached = r.headings.findIndex((h) => h.gait === 'gallop');
    const held = r.headings.slice(reached, reached + Math.round(60 / SIM_DT)).every((h) => h.gait === 'gallop');
    metrics.push({ name: 'inputs needed to hold a gait for 60 s', measured: `${r.inputPresses - 1} selection + 1 held key, no repeats (cruise: 1 toggle, 0 held)`, target: '1', met: held });
    expect(held).toBe(true);
    // response: the very first step after the input changes speed (and yaw for a steer)
    const first = r.headings[0]!;
    metrics.push({ name: 'input to first horse response', measured: first.speed > 0 ? 'same simulation step (0 frames of added latency)' : 'late', target: '≤ 1 frame after the input is read', met: first.speed > 0 });
    expect(first.speed).toBeGreaterThan(0);
  });

  it('summary and snapshot', async () => {
    const perHour = nonPlayerFalls / (totalTime / 3600);
    metrics.push({ name: 'rider falls not caused by the player (all courses)', measured: `${nonPlayerFalls} in ${f2(totalTime / 60)} simulated minutes (${f2(perHour)} per hour)`, target: '≤ 0.2 per hour', met: perHour <= 0.2 });
    metrics.push({ name: 'player-rated feel; blind preference vs genre benchmark', measured: 'needs human testers', target: '≥ 4.2; ≥ 70% / 60%', met: null });
    expect(perHour).toBeLessThanOrEqual(0.2);
    const head = [
      '# Horse feel playtest courses (design/horses.md §l.1b)',
      '',
      'Generated by tests/horse/courses.test.ts with the reference horse (all scores 50, H 1.6 m, 550 kg, no tack). Deterministic: re-running gives identical numbers.',
      '',
      '| Metric | Measured | Exit target | Met |',
      '|---|---|---|---|',
      ...metrics.map((m) => `| ${m.name} | ${m.measured} | ${m.target} | ${m.met === null ? 'n/a' : m.met ? 'yes' : '**no**'} |`),
      '',
    ];
    await expect([...head, ...lines].join('\n') + '\n').toMatchFileSnapshot('./courses.snapshot.md');
  });
});
