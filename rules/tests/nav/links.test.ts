import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { NavFlag } from '../../src/nav/config';
import { buildNavTile } from '../../src/nav/tileBuild';
import { buildTrainNav, trainBoardingLinks, trainPath, trainToWorld, worldToTrain, type TrainCarSpec } from '../../src/nav/train';
import { P, box, contents, flat, navWith, pathNow, river, twoStorey, wallWithDoor } from './fixtures';

describe('links (ai.md d.5, d.6)', () => {
  it('a wall with one door: the path goes through the door; a locked door makes the far side unreachable', () => {
    const bus = new EventBus();
    const failed: unknown[] = [];
    bus.on('nav:path_failed', (e) => failed.push(e));
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: wallWithDoor(20, 5, 30, 1.2, { id: 'gate', doorState: 'closed' }) }], { bus });
    const t = nav.tile(0, 0)!;
    const door = t.links.find((l) => l.kind === 'door')!;
    expect(door.exec.kind === 'door' && door.exec.doorId).toBe('gate');
    expect(door.cost_s).toBe(0.6);
    expect(door.explicit).toBe(false);
    const r = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    expect(r.status.state).toBe('ready');
    // the corridor crosses x = 20 within the door gap (z 29.4 .. 30.6)
    let crossZ = NaN;
    for (let i = 1; i < r.corridor.length; i++) {
      const a = r.corridor[i - 1]!;
      const b = r.corridor[i]!;
      if ((a.x - 20) * (b.x - 20) <= 0 && a.x !== b.x) crossZ = a.z + ((20 - a.x) / (b.x - a.x)) * (b.z - a.z);
    }
    expect(crossZ).toBeGreaterThan(29.4);
    expect(crossZ).toBeLessThan(30.6);
    // open door: cheaper by the door time
    const closedCost = r.status.cost;
    nav.setDoorState('gate', 'open');
    const r2 = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    expect(r2.status.cost).toBeLessThan(closedCost - 15);
    // locked: unreachable, partial path to the closest point, event emitted
    nav.setDoorState('gate', 'locked');
    expect(nav.isReachable(P(10, 5, 10), P(30, 5, 10), 'foot')).toBe(false);
    const r3 = pathNow(nav, P(10, 5, 10), P(30, 5, 10));
    expect(r3.status.state).toBe('partial');
    expect(r3.status.reason).toBe('unreachable');
    // the earlier paths through the door were replanned and failed too; this one reported once
    expect(failed.filter((e: any) => e.id === r3.id).length).toBe(1);
    expect(failed.length).toBe(3);
    const end = r3.corridor[r3.corridor.length - 1]!;
    // d.10 rule 1: the closest cell of our own side to the target
    expect(end.x).toBeLessThan(20);
    expect(end.x).toBeGreaterThan(19);
    expect(Math.abs(end.z - 10)).toBeLessThan(0.6);
    expect(r3.status.expansions).toBeLessThan(400);
  });

  it('a two-storey building: the stairs join the storeys, the path climbs them', () => {
    const h = twoStorey(10, 10, 5);
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: h.boxes }]);
    const t = nav.tile(0, 0)!;
    const stairs = t.links.filter((l) => l.kind === 'stairs');
    expect(stairs.length).toBe(1);
    expect(stairs[0]!.exec.kind === 'stairs' && stairs[0]!.exec.rise_m).toBeCloseTo(2.8, 1);
    expect(nav.isReachable(P(15, 5, 5), P(17, 8.15, 15), 'foot')).toBe(true);
    const r = pathNow(nav, P(15, 5, 5), P(17, 8.15, 15));
    expect(r.status.state).toBe('ready');
    const last = r.corridor[r.corridor.length - 1]!;
    expect(last.y).toBeCloseTo(8.15, 2);
    // the corridor passes the stairwell (x 11..15.5, z 10.2..11.6) on its way up
    expect(r.corridor.some((c) => c.x > 10.9 && c.x < 15.6 && c.z > 10.1 && c.z < 11.7 && c.y > 5.3 && c.y < 8)).toBe(true);
    // riders cannot go upstairs
    expect(nav.isReachable(P(15, 5, 5), P(17, 8.15, 15), 'rider')).toBe(false);
  });

  it('a ladder to a roof: an explicit link with the climb data; foot only', () => {
    const h = twoStorey(10, 10, 5, { ladderToRoof: true });
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: h.boxes }]);
    const t = nav.tile(0, 0)!;
    const ladder = t.links.find((l) => l.kind === 'ladder')!;
    expect(ladder.explicit).toBe(true);
    expect(ladder.profileMask).toBe(1);
    expect(ladder.exec.kind === 'ladder' && ladder.exec.climb_m).toBeCloseTo(6.2, 1);
    expect(ladder.cost_s).toBeCloseTo(6.2 / 1.2 + 1, 1);
    const r = pathNow(nav, P(25, 5, 14), P(15, 11.2, 14));
    expect(r.status.state).toBe('ready');
    expect(r.corridor.some((c) => c.link === 'ladder')).toBe(true);
    const li = r.corridor.findIndex((c) => c.link === 'ladder');
    expect(r.corridor[li + 1]!.y).toBeCloseTo(11.2, 1);
    expect(nav.link(r.corridor[li]!.linkRef!)!.kind).toBe('ladder');
    expect(nav.isReachable(P(25, 5, 14), P(15, 11.2, 14), 'rider')).toBe(false);
  });

  it('run anchors (kit ctx.run): stairs_N / ladder_N bottom and top pair into links', () => {
    const boxes = [box([20, 5, 20], [30, 8, 30], 'floor')]; // a 3 m high deck with no stairs
    const anchors = [
      { owner: 'deck', name: 'ladder_1_bottom', x: 19.5, y: 5, z: 25, yaw: 0 },
      { owner: 'deck', name: 'ladder_1_top', x: 20.5, y: 8, z: 25, yaw: 0 },
    ];
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents(boxes, anchors) }, flat(5));
    const l = t.links.find((q) => q.kind === 'ladder')!;
    expect(l).toBeTruthy();
    expect(l.a.y).toBeCloseTo(5, 2);
    expect(l.b.y).toBeCloseTo(8, 2);
  });

  it('vault over a 1.0 m fence; no vault over a 1.5 m wall', () => {
    const t = buildNavTile(
      { tx: 0, tz: 0, contents: contents([box([20, 5, 10], [20.1, 6, 20], 'cover_low'), box([40, 5, 10], [40.1, 6.5, 20], 'cover_low')]) },
      flat(5),
    );
    const vaults = t.links.filter((l) => l.kind === 'vault');
    expect(vaults.length).toBe(10); // one per metre of a 10 m fence (inset 0.35 m)
    expect(vaults.every((v) => Math.abs((v.a.x + v.b.x) / 2 - 20.05) < 0.6)).toBe(true);
    expect(vaults[0]!.cost_s).toBe(0.5);
    expect(vaults[0]!.exec.kind === 'vault' && vaults[0]!.exec.height_m).toBeCloseTo(1.0, 2);
    // a fence across the whole tile: the path vaults it
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: [box([20, 5, 0], [20.1, 6, 64], 'cover_low')] }]);
    const r = pathNow(nav, P(10, 5, 30), P(30, 5, 30));
    expect(r.status.state).toBe('ready');
    expect(r.corridor.some((c) => c.link === 'vault')).toBe(true);
    expect(nav.isReachable(P(10, 5, 30), P(30, 5, 30), 'foot')).toBe(true);
    expect(nav.isReachable(P(10, 5, 30), P(30, 5, 30), 'rider')).toBe(false);
  });

  it('jump-down is one-way', () => {
    // a 2.5 m platform with no way up
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: [box([20, 5, 20], [30, 7.5, 30], 'floor')] }]);
    const t = nav.tile(0, 0)!;
    const jumps = t.links.filter((l) => l.kind === 'jump_down');
    expect(jumps.length).toBeGreaterThan(4);
    expect(jumps.every((j) => j.oneWay && j.a.y > j.b.y && j.exec.kind === 'jump_down' && j.exec.drop_m <= 3.5)).toBe(true);
    const down = pathNow(nav, P(25, 7.5, 25), P(10, 5, 10));
    expect(down.status.state).toBe('ready');
    expect(down.corridor.some((c) => c.link === 'jump_down')).toBe(true);
    const up = pathNow(nav, P(10, 5, 10), P(25, 7.5, 25));
    expect(up.status.state).toBe('partial');
    // a 4 m drop is too high
    const t4 = buildNavTile({ tx: 0, tz: 0, contents: contents([box([20, 5, 20], [30, 9, 30], 'floor')]) }, flat(5));
    expect(t4.links.filter((l) => l.kind === 'jump_down').length).toBe(0);
  });

  it('window: climb through (0.8 s) where the sill is low enough', () => {
    const boxes = [
      box([20, 5, 0], [20.2, 8, 30], 'wall'),
      box([20, 5, 32], [20.2, 8, 64], 'wall'),
      box([20, 5, 30], [20.2, 5.9, 32], 'wall'), // under the sill
      box([20, 7.2, 30], [20.2, 8, 32], 'wall'), // lintel
      box([20.05, 5.9, 30], [20.15, 7.2, 32], 'window'),
    ];
    const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes }]);
    const w = nav.tile(0, 0)!.links.find((l) => l.kind === 'window')!;
    expect(w.cost_s).toBe(0.8);
    expect(w.exec.kind === 'window' && w.exec.sill_m).toBeCloseTo(0.9, 2);
    const r = pathNow(nav, P(10, 5, 31), P(30, 5, 31));
    expect(r.corridor.some((c) => c.link === 'window')).toBe(true);
  });

  it('a river with one ford: the path wades the ford and never swims; flee paths may swim', () => {
    const crossings = [{ kind: 'ford', x: 32, z: 32, dirX: 1, dirZ: 0, riverWidth_m: 20, depth_m: 0.8, name: 'Test Ford' }];
    const nav = navWith(river(32, 20, 2, 32, 0.8), [{ tx: 0, tz: 0, crossings }]);
    const t = nav.tile(0, 0)!;
    const ford = t.links.find((l) => l.kind === 'ford')!;
    expect(ford.profileMask).toBe(7);
    // the ends are the first cells shallower than wading depth (0.6 m) on each bank
    expect(ford.a.x).toBeLessThan(26);
    expect(ford.b.x).toBeGreaterThan(38);
    expect(ford.a.x).toBeGreaterThan(20);
    for (const profile of ['foot', 'rider', 'wagon']) {
      const r = pathNow(nav, P(5, 20, 5), P(60, 20, 5), profile);
      expect(r.status.state).toBe('ready');
      // every corridor segment crossing the river does so at the ford (|z - 32| < 3)
      for (let i = 1; i < r.corridor.length; i++) {
        const a = r.corridor[i - 1]!;
        const b = r.corridor[i]!;
        for (let k = 0; k <= 20; k++) {
          const x = a.x + ((b.x - a.x) * k) / 20;
          const z = a.z + ((b.z - a.z) * k) / 20;
          if (Math.abs(x - 32) < 10) expect(Math.abs(z - 32)).toBeLessThan(3.5);
        }
      }
    }
    // no ford: only a flee path (allowSwim) crosses
    const deep = navWith(river(32, 20, 2, -100, 0.8), [{ tx: 0, tz: 0 }]);
    expect(pathNow(deep, P(5, 20, 5), P(60, 20, 5)).status.state).toBe('partial');
    const flee = pathNow(deep, P(5, 20, 5), P(60, 20, 5), 'foot', { allowSwim: true });
    expect(flee.status.state).toBe('ready');
  });

  it('a bridge: a deck collider over the river; wagons cross on it; the link marks a chokepoint', () => {
    const deck = box([20, 19.8, 30], [44, 20.2, 36], 'floor');
    const crossings = [{ kind: 'bridge', x: 32, z: 33, dirX: 1, dirZ: 0, riverWidth_m: 20, depth_m: 2, name: 'Test Bridge' }];
    const nav = navWith(river(32, 20, 2, -100, 2), [{ tx: 0, tz: 0, boxes: [deck], crossings }]);
    const t = nav.tile(0, 0)!;
    const b = t.links.find((l) => l.kind === 'bridge')!;
    expect(b.exec.kind === 'bridge' && b.exec.chokepoint).toBe(true);
    let top = 66 * t.n + 64;
    while (t.next[top]) top = t.next[top]!;
    expect(t.flags[top]! & NavFlag.Bridge).toBeTruthy();
    const r = pathNow(nav, P(5, 20, 33), P(60, 20, 33), 'wagon');
    expect(r.status.state).toBe('ready');
    expect(r.corridor.every((c) => Math.abs(c.x - 32) > 9 || (c.z > 30 && c.z < 36))).toBe(true);
    expect(nav.isReachable(P(5, 20, 5), P(60, 20, 5), 'wagon')).toBe(true);
  });

  it('mount: walk to the horse, mount, ride on', () => {
    const nav = navWith(flat(5), [{ tx: 0, tz: 0 }]);
    const id = nav.requestPath({ start: P(5, 5, 5), goal: P(55, 5, 55), profile: 'rider', mount: { at: P(15, 5, 5) } });
    nav.runUntilIdle();
    expect(nav.status(id)!.state).toBe('ready');
    const c = nav.corridor(id);
    const m = c.findIndex((q) => q.link === 'mount');
    expect(m).toBeGreaterThan(0);
    expect(Math.hypot(c[m]!.x - 15, c[m]!.z - 5)).toBeLessThan(0.8);
    expect(Math.hypot(c[c.length - 1]!.x - 55, c[c.length - 1]!.z - 55)).toBeLessThan(0.8);
    const d = nav.requestPath({ start: P(5, 5, 5), goal: P(30, 5, 30), profile: 'rider', dismount: true });
    nav.runUntilIdle();
    expect(nav.corridor(d).some((q) => q.link === 'dismount')).toBe(true);
  });
});

describe('trains (d.6)', () => {
  const car = (type: string): TrainCarSpec => ({
    type,
    length_m: 14,
    floorY_m: 1.2,
    colliders: [
      // floor, two side walls with an aisle between, end platforms, a roof walkway
      box([-1.4, 1.0, -7], [1.4, 1.2, 7], 'floor'),
      box([-1.4, 1.2, -6], [-1.25, 3.4, 6], 'wall'),
      box([1.25, 1.2, -6], [1.4, 3.4, 6], 'wall'),
      box([-1.4, 1.2, -6], [-0.5, 3.4, -5.9], 'wall'),
      box([0.5, 1.2, -6], [1.4, 3.4, -5.9], 'wall'),
      box([-1.4, 1.2, 5.9], [-0.5, 3.4, 6], 'wall'),
      box([0.5, 1.2, 5.9], [1.4, 3.4, 6], 'wall'),
      box([-1.4, 3.4, -6], [1.4, 3.6, 6], 'roof'),
    ],
  });

  it('a car-local path across three cars stays valid as the train moves', () => {
    const train = buildTrainNav([car('coach'), car('coach'), car('coach')]);
    expect(train.couplers.length).toBe(2);
    expect(train.world.loaded().length).toBe(3);
    const pitch = train.pitch_m;
    const from = { x: 0, y: 1.2, z: pitch / 2 - 4 };
    const to = { x: 0, y: 1.2, z: 2 * pitch + pitch / 2 + 4 };
    const p = trainPath(train, from, to);
    expect(p.reached).toBe(true);
    const local = JSON.stringify(p.points);
    const a = p.points.map((q) => trainToWorld({ x: 100, y: 10, z: 200, yaw: 0 }, q));
    const b = p.points.map((q) => trainToWorld({ x: 900, y: 12, z: -50, yaw: 1.1 }, q));
    expect(JSON.stringify(trainPath(train, from, to).points)).toBe(local); // no rebuild, same local path
    // world points are the local path under each transform (distances preserved)
    for (let i = 1; i < a.length; i++) {
      const da = Math.hypot(a[i]!.x - a[i - 1]!.x, a[i]!.z - a[i - 1]!.z);
      const db = Math.hypot(b[i]!.x - b[i - 1]!.x, b[i]!.z - b[i - 1]!.z);
      expect(db).toBeCloseTo(da, 4);
    }
    const back = worldToTrain({ x: 900, y: 12, z: -50, yaw: 1.1 }, b[1]!);
    expect(back.x).toBeCloseTo(p.points[1]!.x, 4);
    expect(back.z).toBeCloseTo(p.points[1]!.z, 4);
    expect(p.points[p.points.length - 1]!.z).toBeGreaterThan(2 * pitch);
    // the roof is separate (no ladders in this car): not reachable from the aisle
    const roof = trainPath(train, from, { x: 0, y: 3.6, z: pitch / 2 });
    expect(roof.reached).toBe(false);
  });

  it('boarding is dynamic: from the ground below 3 m/s; from a horse alongside with a small speed difference', () => {
    const train = buildTrainNav([car('coach'), car('coach')]);
    const tr = { x: 0, y: 0, z: 0, yaw: 0 };
    const bp = trainToWorld(tr, train.cars[0]!.boardPoints[0]!);
    const onFoot = { x: bp.x - 1, z: bp.z, vx: 0, vz: 0, mounted: false };
    expect(trainBoardingLinks(train, tr, 2, onFoot).length).toBeGreaterThan(0);
    expect(trainBoardingLinks(train, tr, 4, onFoot).length).toBe(0);
    // the train runs toward -z at 12 m/s; a rider alongside at 11 m/s may board, at 9 m/s may not
    const rider = (v: number) => ({ x: bp.x - 1.2, z: bp.z, vx: 0, vz: -v, mounted: true });
    expect(trainBoardingLinks(train, tr, 12, rider(11)).some((o) => o.fromHorse)).toBe(true);
    expect(trainBoardingLinks(train, tr, 12, rider(9)).length).toBe(0);
  });
});
