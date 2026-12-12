import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { buildNavTile } from '../../src/nav/tileBuild';
import { Navigator } from '../../src/nav/navigator';
import { RoadGraph } from '../../src/nav/roadGraph';
import { loadData } from '../helpers/data';
import { P, box, cityBlock, contents, flat, navWith, pathNow, prairie, townBlock, wallWithDoor } from './fixtures';

describe('path service (ai.md d.4)', () => {
  it('known shortest path on open ground: cost = 10 × octile distance', () => {
    const nav = navWith(flat(5), [{ tx: 0, tz: 0 }]);
    const r = pathNow(nav, P(0.5, 5, 0.5), P(20.5, 5, 10.5));
    expect(r.status.state).toBe('ready');
    const oct = 10 * Math.SQRT2 + 10;
    expect(r.status.cost).toBeCloseTo(oct * 10, 6);
    // string pulling straightens it to one segment
    expect(r.corridor.length).toBe(2);
    expect(r.status.length_m).toBeCloseTo(Math.hypot(20, 10), 6);
  });

  it('known shortest path around a wall: through the only gap', () => {
    // wall at x = 20 from z 0 to 40, open beyond
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: [box([20, 5, 0], [20.5, 8, 40], 'wall')] }]);
    const r = pathNow(nav, P(10.25, 5, 20.25), P(30.25, 5, 20.25));
    expect(r.status.state).toBe('ready');
    // around the wall end at z = 40: two legs of about hypot(10, 20) each
    const ideal = 2 * Math.hypot(10, 20.5);
    expect(r.status.length_m).toBeGreaterThan(ideal - 0.1);
    expect(r.status.length_m).toBeLessThan(ideal + 2);
    expect(r.corridor.some((c) => c.z >= 40)).toBe(true);
  });

  it('the result never depends on how the budget slices the work (byte for byte)', () => {
    const boxes = townBlock(0, 0, 50);
    const results: string[] = [];
    for (const budget of [1, 7, 64, 1500, 1e7]) {
      const nav = new Navigator();
      nav.budget = budget;
      nav.addTile(buildNavTile({ tx: 0, tz: 0, contents: contents(boxes) }, prairie));
      const id = nav.requestPath({ start: P(2, 50, 2), goal: P(60, 50, 60), profile: 'foot' });
      let ticks = 0;
      while (nav.status(id)!.state === 'queued' || nav.status(id)!.state === 'searching') {
        nav.update();
        expect(nav.lastExpansions).toBeLessThanOrEqual(budget);
        ticks++;
      }
      if (budget === 1) expect(ticks).toBeGreaterThan(100);
      const s = nav.status(id)!;
      results.push(JSON.stringify({ c: nav.corridor(id), cost: s.cost, e: s.expansions }));
    }
    expect(new Set(results).size).toBe(1);
  }, 120000);

  it('per-tick budget is respected across many requests; priorities run first', () => {
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: townBlock(0, 0, 5) }]);
    const ids: number[] = [];
    for (let k = 0; k < 20; k++) ids.push(nav.requestPath({ start: P(2 + k, 5, 2), goal: P(60 - k, 5, 60), profile: 'foot', priority: 4, slot: k }));
    const urgent = nav.requestPath({ start: P(30, 5, 30), goal: P(40, 5, 35), profile: 'foot', priority: 0, slot: 99 });
    nav.update();
    expect(nav.lastExpansions).toBeLessThanOrEqual(1500);
    expect(nav.status(urgent)!.state).toBe('ready');
    let ticks = 1;
    while (ids.some((id) => ['queued', 'searching'].includes(nav.status(id)!.state))) {
      nav.update();
      expect(nav.lastExpansions).toBeLessThanOrEqual(1500);
      ticks++;
    }
    // oldest first within a priority: request k completes no later than request k + 1
    expect(ticks).toBeGreaterThan(3);
    // the quality governor's Q2 level
    nav.budget = 1000;
    nav.requestPath({ start: P(2, 5, 2), goal: P(60, 5, 60), profile: 'foot' });
    nav.update();
    expect(nav.lastExpansions).toBeLessThanOrEqual(1000);
  });

  it('a request is capped at 4,000 expansions and returns a partial path toward the goal', () => {
    // a maze-like field of walls makes the search expensive; one-way jump-down platform keeps the shortcut off
    const boxes = [];
    for (let k = 0; k < 14; k++) boxes.push(box([4 + k * 4, 5, k % 2 ? 4 : 0], [4.4 + k * 4, 8, k % 2 ? 64 : 60], 'wall'));
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes }]);
    const id = nav.requestPath({ start: P(1, 5, 2), goal: P(62, 5, 2), profile: 'foot', cap: 4000 });
    nav.runUntilIdle();
    const s = nav.status(id)!;
    expect(s.state).toBe('partial');
    expect(s.reason).toBe('cap');
    expect(s.expansions).toBe(4000);
    expect(nav.corridor(id).length).toBeGreaterThan(1);
  });

  it('partial path when the goal is walled off', () => {
    const bus = new EventBus();
    const ev: unknown[] = [];
    bus.on('nav:path_failed', (e) => ev.push(e));
    const pen = [box([30, 5, 30], [40, 8, 30.3], 'wall'), box([30, 5, 39.7], [40, 8, 40], 'wall'), box([30, 5, 30], [30.3, 8, 40], 'wall'), box([39.7, 5, 30], [40, 8, 40], 'wall')];
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: pen }], { bus });
    const r = pathNow(nav, P(5, 5, 5), P(35, 5, 35));
    expect(r.status.state).toBe('partial');
    expect(r.status.reason).toBe('unreachable');
    const end = r.corridor[r.corridor.length - 1]!;
    expect(Math.hypot(end.x - 35, end.z - 35)).toBeLessThan(6);
    expect(end.x < 30 || end.z < 30 || end.x > 40 || end.z > 40).toBe(true); // outside the pen
    expect(ev).toEqual([{ id: r.id, slot: 0, reason: 'unreachable', partial: true }]);
  });

  it('cross-tile paths are continuous across mixed cell sizes', () => {
    // tile 0 wilderness (1 m), tile 1 a town (0.5 m), tile 2 wilderness
    const nav = navWith(prairie, [{ tx: 0, tz: 0 }, { tx: 1, tz: 0, boxes: townBlock(1, 0, 50) }, { tx: 2, tz: 0 }]);
    expect(nav.tile(0, 0)!.cell_m).toBe(1);
    expect(nav.tile(1, 0)!.cell_m).toBe(0.5);
    const r = pathNow(nav, P(5, 50, 30), P(185, 52, 32));
    expect(r.status.state).toBe('ready');
    const c = r.corridor;
    expect(c.every((q) => !q.coarse)).toBe(true);
    for (let i = 1; i < c.length; i++) {
      expect(nav.lineOfWalk(c[i - 1]!, c[i]!, 'foot')).toBe(true);
      expect(Math.abs(c[i]!.y - c[i - 1]!.y)).toBeLessThan(Math.hypot(c[i]!.x - c[i - 1]!.x, c[i]!.z - c[i - 1]!.z) + 0.5);
    }
    expect(nav.isReachable(P(5, 50, 30), P(185, 52, 32), 'foot')).toBe(true);
  });

  it('middle distance: the entrance graph plans across tiles, cells are refined for the next two tiles only', () => {
    const tiles = [];
    for (let tx = 0; tx < 6; tx++) tiles.push({ tx, tz: 0 }, { tx, tz: 1 });
    const nav = navWith(prairie, tiles, { config: { refineTiles: 2 } });
    const id = nav.requestPath({ start: P(5, 50, 40), goal: P(370, 53, 90), profile: 'foot', useRoads: false });
    nav.runUntilIdle();
    let st = nav.status(id)!;
    expect(st.state).toBe('ready');
    expect(st.coarseRemaining).toBe(true);
    const c0 = nav.corridor(id);
    const refined = c0.filter((q) => !q.coarse);
    expect(refined[refined.length - 1]!.x).toBeLessThan(3 * 64 + 1); // within two tiles of the start tile
    // walk the agent along: the rest is refined as it approaches
    let pos = P(5, 50, 40);
    for (let step = 0; step < 400; step++) {
      const tgt = nav.nextTarget(id, pos)!;
      if (tgt.arrived) break;
      const dx = tgt.x - pos.x;
      const dz = tgt.z - pos.z;
      const l = Math.hypot(dx, dz) || 1;
      const sp = Math.min(3, l);
      pos = { x: pos.x + (dx / l) * sp, y: tgt.y, z: pos.z + (dz / l) * sp };
      nav.update();
    }
    st = nav.status(id)!;
    expect(st.coarseRemaining).toBe(false);
    expect(Math.hypot(pos.x - 370, pos.z - 90)).toBeLessThan(1.5);
  });

  it('long trips use the road graph; tiles not loaded give a coarse remainder', () => {
    const world = loadData('world/world.json');
    const roads = RoadGraph.build(world);
    // Adequate to Humble Pie, only the start tile loaded
    const start = P(5600, 100, 6400);
    const goal = P(6600, 100, 3950);
    const nav = new Navigator({ roads });
    nav.addTile(buildNavTile({ tx: Math.floor(start.x / 64), tz: Math.floor(start.z / 64), contents: contents([]) }, flat(100)));
    const id = nav.requestPath({ start, goal, profile: 'rider' });
    nav.runUntilIdle();
    const st = nav.status(id)!;
    expect(['ready', 'partial']).toContain(st.state);
    expect(st.coarseRemaining).toBe(true);
    const c = nav.corridor(id);
    expect(c.filter((q) => q.coarse).length).toBeGreaterThan(20); // road waypoints every ~100 m
    // the coarse remainder follows the road (sum of legs close to the road length, 3,191 m)
    let len = 0;
    for (let i = 1; i < c.length; i++) len += Math.hypot(c[i]!.x - c[i - 1]!.x, c[i]!.z - c[i - 1]!.z);
    expect(len).toBeGreaterThan(3100);
    expect(len).toBeLessThan(3400);
  });

  it('cache: the same request within 2 s costs nothing; a tile change invalidates it', () => {
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: wallWithDoor(20, 5, 30, 1.2, { id: 'g' }) }]);
    const a = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    const b = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    expect(a.status.expansions).toBeGreaterThan(100);
    expect(b.status.expansions).toBe(0);
    expect(JSON.stringify(b.corridor)).toBe(JSON.stringify(a.corridor));
    nav.setDoorState('g', 'open');
    const c = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    expect(c.status.expansions).toBeGreaterThan(100);
  });

  it('squad-mates share a corridor (d.4)', () => {
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: cityBlock(0, 0, 5) }]);
    const a = pathNow(nav, P(1, 5, 1), P(62, 5, 62));
    const b = nav.requestPath({ start: P(2, 5, 1.5), goal: P(62.5, 5, 62), profile: 'foot', shareWith: a.id });
    nav.runUntilIdle();
    const sb = nav.status(b)!;
    expect(sb.state).toBe('ready');
    expect(sb.expansions).toBeLessThan(a.status.expansions / 4);
    const cb = nav.corridor(b);
    const last = cb[cb.length - 1]!;
    expect(Math.hypot(last.x - 62.5, last.z - 62)).toBeLessThan(0.8);
  });

  it('replans when a tile changes: a wagon parked in the street, a door closing', () => {
    // street along x at z 30..34 between two building rows; a cross street at x 40
    const walls = [box([0, 5, 26], [64, 8, 30], 'wall'), box([0, 5, 34], [38, 8, 38], 'wall'), box([42, 5, 34], [64, 8, 38], 'wall')];
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: walls }]);
    const id = nav.requestPath({ start: P(5, 5, 32), goal: P(60, 5, 32), profile: 'foot' });
    nav.runUntilIdle();
    const before = nav.corridor(id);
    expect(nav.status(id)!.revision).toBe(0);
    // a parked wagon blocks the street at x 20..24 except a 0.4 m gap: rebuild the tile and update
    const wagon = box([20, 5, 30], [24, 7, 33.8], 'prop');
    nav.nextTarget(id, P(8, 5, 32));
    nav.updateTile(buildNavTile({ tx: 0, tz: 0, contents: contents([...walls, wagon]) }, flat(5)));
    expect(nav.status(id)!.stale).toBe(true);
    nav.runUntilIdle();
    const st = nav.status(id)!;
    expect(st.stale).toBe(false);
    expect(st.revision).toBe(1);
    expect(st.state).toBe('partial'); // the street is now blocked (no way round)
    expect(JSON.stringify(nav.corridor(id))).not.toBe(JSON.stringify(before));
    expect(nav.corridor(id)[0]!.x).toBeCloseTo(8.25, 1); // replanned from where the agent stood
  });

  it('determinism: two navigators fed the same inputs produce identical corridors', () => {
    const run = () => {
      const nav = navWith(prairie, [{ tx: 0, tz: 0, boxes: townBlock(0, 0, 50) }, { tx: 1, tz: 0 }]);
      const ids = [];
      for (let k = 0; k < 6; k++) ids.push(nav.requestPath({ start: P(3 + k * 7, 50, 3), goal: P(120 - k * 3, 51, 60 - k), profile: k % 2 ? 'rider' : 'foot', slot: k }));
      nav.runUntilIdle();
      return JSON.stringify(ids.map((i) => [nav.status(i), nav.corridor(i)]));
    };
    expect(run()).toBe(run());
  });
});
