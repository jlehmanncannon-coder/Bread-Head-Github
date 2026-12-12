import { describe, expect, it } from 'vitest';
import { NavFlag, PROFILE_FOOT, PROFILE_RIDER, PROFILE_WAGON } from '../../src/nav/config';
import { buildNavTile } from '../../src/nav/tileBuild';
import { cellAt, spanY, tileBytes, tileTransferables } from '../../src/nav/tile';
import type { NavTileData } from '../../src/nav/types';
import { box, cityBlock, contents, flat, prairie, ramp, river, townBlock, wallWithDoor } from './fixtures';

const FOOT = 1;
const RIDER = 2;
const WAGON = 4;

function walkableAt(t: NavTileData, x: number, z: number, bit = FOOT): boolean {
  const c = cellAt(t, x, z);
  for (let s = c; ; ) {
    if (t.pmask[s]! & bit) return true;
    s = t.next[s]!;
    if (!s) return false;
  }
}

function regionAt(t: NavTileData, x: number, z: number, p = 0): number {
  return t.region[p * t.spanCount + cellAt(t, x, z)]!;
}

describe('nav tile build (ai.md d.2, d.3)', () => {
  it('uses 1 m cells in the wilderness and 0.5 m cells in built tiles', () => {
    const wild = buildNavTile({ tx: 3, tz: 4, contents: contents([]) }, flat(5));
    expect(wild.cell_m).toBe(1);
    expect(wild.n).toBe(64);
    expect(wild.originX).toBe(192);
    expect(wild.originZ).toBe(256);
    const built = buildNavTile({ tx: 0, tz: 0, contents: contents([box([10, 5, 10], [11, 6, 11], 'prop')]) }, flat(5));
    expect(built.cell_m).toBe(0.5);
    expect(built.n).toBe(128);
    const settled = buildNavTile({ tx: 0, tz: 0, contents: contents([], [], [], true) }, flat(5));
    expect(settled.cell_m).toBe(0.5);
  });

  it('a box on flat ground blocks exactly the cells it overlaps', () => {
    // 1 × 1 m crate, 1.5 m tall, aligned to the 0.5 m grid at x 10..11, z 20..21
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents([box([10, 5, 20], [11, 6.5, 21], 'cover_high')]) }, flat(5));
    const blocked: string[] = [];
    for (let j = 36; j < 46; j++)
      for (let i = 16; i < 26; i++) {
        const c = j * t.n + i;
        if (!(t.flags[c]! & NavFlag.Walkable)) blocked.push(`${i},${j}`);
      }
    expect(blocked.sort()).toEqual(['20,40', '20,41', '21,40', '21,41'].sort());
    // a thin wall exactly on a cell border blocks both sides (no leaks between cell centres)
    const w = buildNavTile({ tx: 0, tz: 0, contents: contents([box([19.95, 5, 0], [20.05, 8, 64], 'wall')]) }, flat(5));
    expect(walkableAt(w, 19.75, 30)).toBe(false);
    expect(walkableAt(w, 20.25, 30)).toBe(false);
    expect(walkableAt(w, 19.25, 30)).toBe(true);
    expect(w.regionCount[0]).toBe(2);
  });

  it('a yawed box blocks its rotated footprint', () => {
    const b = { cx: 32, cy: 6, cz: 32, sx: 8, sy: 2, sz: 0.4, yaw: Math.PI / 4, tag: 'wall' };
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents([b]) }, flat(5));
    // along the rotated long axis (local x = (cos, -sin) in world) the cells are blocked
    expect(walkableAt(t, 32 + 2 * Math.SQRT1_2, 32 - 2 * Math.SQRT1_2)).toBe(false);
    // along the unrotated x axis, 2 m out, they are free
    expect(walkableAt(t, 34.1, 32.1)).toBe(true);
  });

  it('step limit: a 0.4 m platform is walked onto, a 0.5 m one is not', () => {
    const t = buildNavTile(
      {
        tx: 0,
        tz: 0,
        contents: contents([box([10, 5, 10], [14, 5.4, 14], 'floor'), box([30, 5, 10], [34, 5.5, 14], 'floor')]),
      },
      flat(5),
    );
    expect(spanY(t, cellAt(t, 12, 12))).toBeCloseTo(5.4, 2);
    expect(regionAt(t, 12, 12)).toBe(regionAt(t, 5, 5));
    const hi = cellAt(t, 32, 12);
    expect(spanY(t, hi)).toBeCloseTo(5.5, 2);
    expect(t.region[hi]).not.toBe(regionAt(t, 5, 5));
    // wagons have a 0.25 m step: the 0.4 m platform is its own region for them
    expect(t.region[2 * t.spanCount + cellAt(t, 12, 12)]).not.toBe(t.region[2 * t.spanCount + cellAt(t, 5, 5)]);
  });

  it('slope limits by profile: foot 35°, rider 30°, wagon 12°', () => {
    const grade = (deg: number) => Math.tan((deg * Math.PI) / 180);
    const at = (deg: number) => {
      const t = buildNavTile({ tx: 0, tz: 0, contents: contents([]) }, ramp(10, 50, grade(deg)));
      const c = cellAt(t, 30.5, 30.5);
      return t.pmask[c]!;
    };
    expect(at(8)).toBe(FOOT | RIDER | WAGON);
    expect(at(20)).toBe(FOOT | RIDER);
    expect(at(33)).toBe(FOOT);
    expect(at(40)).toBe(0);
    const steep = buildNavTile({ tx: 0, tz: 0, contents: contents([]) }, ramp(10, 50, grade(40)));
    expect(steep.flags[cellAt(steep, 30.5, 30.5)]! & NavFlag.Steep).toBeTruthy();
    // cost rises with slope above 15° (d.2): 10 + 20 × (20 - 15) / 20 = 15
    const t20 = buildNavTile({ tx: 0, tz: 0, contents: contents([]) }, ramp(10, 50, grade(20)));
    expect(t20.cost[cellAt(t20, 30.5, 30.5)]).toBe(15);
  });

  it('water: wade 0.6 to 1.2 m, swim deeper; riders wade, wagons wade a ford, nobody swims on a normal path', () => {
    // river 20 m wide at x = 32, 2 m deep, a 0.8 m ford at z = 32
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents([]) }, river(32, 20, 2, 32, 0.8));
    const deep = cellAt(t, 32.5, 10.5);
    const ford = cellAt(t, 32.5, 32.5);
    expect(t.flags[deep]! & NavFlag.Swim).toBeTruthy();
    expect(t.flags[ford]! & NavFlag.Wade).toBeTruthy();
    expect(t.cost[ford]).toBe(30);
    expect(t.cost[deep]).toBe(100);
    expect(t.pmask[ford]).toBe(FOOT | RIDER | WAGON);
    expect(t.pmask[deep]).toBe(FOOT); // foot may swim, but only on flee paths
    expect(t.region[deep]).toBe(0); // swim cells are not in any region
    // the two banks are one region only through the ford
    expect(regionAt(t, 5, 5)).toBe(regionAt(t, 60, 60));
  });

  it('clearance: distance transform in half-cells; riders need 0.8 m, wagons 1.2 m', () => {
    // a 3 m wide corridor between two walls (x 20..23)
    const t = buildNavTile(
      { tx: 0, tz: 0, contents: contents([box([19.8, 5, 0], [20, 8, 64], 'wall'), box([23, 5, 0], [23.2, 8, 64], 'wall')]) },
      flat(5),
    );
    const row = [20.25, 20.75, 21.25, 21.75, 22.25, 22.75].map((x) => t.clear[cellAt(t, x, 30.25)]!);
    expect(row).toEqual([2, 4, 6, 6, 4, 2]);
    expect(walkableAt(t, 20.25, 30.25, RIDER)).toBe(false);
    expect(walkableAt(t, 21.25, 30.25, RIDER)).toBe(true);
    expect(walkableAt(t, 21.25, 30.25, WAGON)).toBe(true); // only the two centre cells fit a 2.4 m wagon
    expect(walkableAt(t, 20.75, 30.25, WAGON)).toBe(false);
  });

  it('a wall splits regions; a door joins them on foot only', () => {
    const solid = buildNavTile({ tx: 0, tz: 0, contents: contents(wallWithDoor(20, 5, 30, 0, undefined)) }, flat(5));
    expect(solid.regionCount[0]).toBe(2);
    const door = buildNavTile({ tx: 0, tz: 0, contents: contents(wallWithDoor(20, 5, 30, 1.2, { id: 'd' })) }, flat(5));
    expect(door.regionCount[0]).toBe(1);
    expect(regionAt(door, 10, 10, 1)).not.toBe(regionAt(door, 30, 10, 1)); // riders do not fit
    const doorSpans = [...Array(door.spanCount).keys()].filter((s) => door.flags[s]! & NavFlag.Door);
    expect(doorSpans.length).toBeGreaterThan(0);
    // door openings are their own labels in the foot cut labelling, so a lock needs no rebuild
    expect(door.regionCutCount).toBe(3);
    const locked = buildNavTile({ tx: 0, tz: 0, contents: contents(wallWithDoor(20, 5, 30, 1.2, { id: 'd', doorState: 'locked' })) }, flat(5));
    const ls = [...Array(locked.spanCount).keys()].filter((s) => locked.flags[s]! & NavFlag.DoorLocked);
    expect(ls.length).toBe(doorSpans.length);
  });

  it('raised walkable surfaces: storeys, roofs and porches become extra spans in the same cell', () => {
    const t = buildNavTile(
      {
        tx: 0,
        tz: 0,
        contents: contents([box([10, 5, 10], [20, 5.2, 20], 'floor'), box([10, 8, 10], [20, 8.2, 20], 'floor'), box([10, 11, 10], [20, 11.3, 20], 'roof')]),
      },
      flat(5),
    );
    const c = cellAt(t, 15, 15);
    const ys: number[] = [];
    for (let s = c; ; ) {
      ys.push(+spanY(t, s).toFixed(2));
      s = t.next[s]!;
      if (!s) break;
    }
    expect(ys).toEqual([5.2, 8.2, 11.3]);
    expect(t.flags[c]! & NavFlag.Interior).toBeTruthy();
  });

  it('cover-adjacent and vault-edge flags', () => {
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents([box([10, 5, 10], [14, 6, 10.1], 'cover_low')]) }, flat(5));
    const next = cellAt(t, 12.25, 10.75);
    expect(t.flags[next]! & NavFlag.CoverAdjacent).toBeTruthy();
    expect(t.flags[next]! & NavFlag.VaultEdge).toBeTruthy();
  });

  it('is a pure function: same inputs, same bytes; the transferable buffers survive a structured clone', () => {
    const boxes = townBlock(0, 0, 50);
    const a = buildNavTile({ tx: 0, tz: 0, contents: contents(boxes) }, prairie);
    const b = buildNavTile({ tx: 0, tz: 0, contents: contents(boxes) }, prairie);
    expect(a.hash).toBe(b.hash);
    expect(Buffer.from(a.h.buffer).equals(Buffer.from(b.h.buffer))).toBe(true);
    expect(Buffer.from(a.con.buffer).equals(Buffer.from(b.con.buffer))).toBe(true);
    expect(JSON.stringify(a.links)).toBe(JSON.stringify(b.links));
    // what a worker would post back
    const bufs = tileTransferables(a);
    expect(bufs.length).toBeGreaterThanOrEqual(10);
    const clone = structuredClone(a, { transfer: bufs }) as NavTileData;
    expect(clone.hash).toBe(b.hash);
    expect(clone.h.length).toBe(b.h.length);
  });

  it('memory: a wilderness tile is under 100 KB; a built town tile about 0.3 to 0.5 MB', () => {
    const wild = buildNavTile({ tx: 0, tz: 0, contents: contents([]) }, prairie);
    const town = buildNavTile({ tx: 0, tz: 0, contents: contents(townBlock(0, 0, 50)) }, prairie);
    expect(tileBytes(wild)).toBeLessThan(100 * 1024);
    expect(tileBytes(town)).toBeLessThan(600 * 1024);
  });

  it('profiles are inputs: a custom profile list is honoured', () => {
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents([]), profiles: [PROFILE_FOOT, PROFILE_WAGON, PROFILE_RIDER] }, flat(5));
    expect(t.profiles).toEqual(['foot', 'wagon', 'rider']);
    expect(t.regionCount.length).toBe(3);
  });

  it('a dense city block builds with every storey linked', () => {
    const t = buildNavTile({ tx: 0, tz: 0, contents: contents(cityBlock(0, 0, 5)) }, flat(5));
    expect(t.links.filter((l) => l.kind === 'stairs').length).toBeGreaterThanOrEqual(16);
    expect(t.links.filter((l) => l.kind === 'door').length).toBe(16);
    expect(t.entrances.length).toBeGreaterThan(8);
  });
});
