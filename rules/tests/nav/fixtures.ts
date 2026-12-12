/** Hand-made worlds for the nav tests: samplers and collider sets with known answers. */
import type { NavBox, NavGroundSample, NavHeightSampler, NavTileContents, NavAnchor, NavCrossing } from '../../src/nav/ports';

export const flat =
  (y = 10, surface = 0): NavHeightSampler =>
  (_x, _z, out: NavGroundSample) => {
    out.height_m = y;
    out.waterDepth_m = 0;
    out.surface = surface;
  };

/** Gentle rolling prairie with a few steep knolls (deterministic, sin-free so it is cheap and exact). */
export const prairie: NavHeightSampler = (x, z, out) => {
  const u = x * 0.02;
  const v = z * 0.017;
  const fu = u - Math.floor(u);
  const fv = v - Math.floor(v);
  const bump = 4 * fu * (1 - fu) * 4 * fv * (1 - fv);
  out.height_m = 50 + bump * 3 + x * 0.01;
  out.waterDepth_m = 0;
  out.surface = Math.abs(z - 40) < 3 ? 1 : 0;
};

/** A river running north-south at x in [xr - w/2, xr + w/2], depth `depth` at the centre, shallow (`fordDepth`) near z = fordZ. */
export function river(xr: number, w: number, depth: number, fordZ: number, fordDepth: number, y = 20): NavHeightSampler {
  return (x, z, out) => {
    const d = Math.abs(x - xr);
    out.surface = 0;
    if (d < w / 2) {
      const t = 1 - d / (w / 2);
      const dep = Math.abs(z - fordZ) < 3 ? fordDepth : depth;
      out.height_m = y - dep * Math.min(1, t * 2);
      out.waterDepth_m = y - out.height_m;
    } else {
      out.height_m = y;
      out.waterDepth_m = 0;
    }
  };
}

/** A slope rising along +x at `deg` degrees between x0 and x1. */
export function ramp(x0: number, x1: number, grade: number, y = 0): NavHeightSampler {
  return (x, _z, out) => {
    out.height_m = y + Math.max(0, Math.min(x, x1) - x0) * grade;
    out.waterDepth_m = 0;
    out.surface = 0;
  };
}

/** Axis-aligned box from min/max corners. */
export function box(min: [number, number, number], max: [number, number, number], tag: string, extra: Partial<NavBox> = {}): NavBox {
  return {
    cx: (min[0] + max[0]) / 2,
    cy: (min[1] + max[1]) / 2,
    cz: (min[2] + max[2]) / 2,
    sx: max[0] - min[0],
    sy: max[1] - min[1],
    sz: max[2] - min[2],
    yaw: 0,
    tag,
    ...extra,
  };
}

export function contents(boxes: NavBox[], anchors: NavAnchor[] = [], crossings: NavCrossing[] = [], inSettlement = false): NavTileContents {
  return { boxes, anchors, crossings, inSettlement };
}

/** A wall running north-south at x = wx (0.2 m thick) across the whole tile, with a door gap of `gap` m at z = dz. */
export function wallWithDoor(wx: number, y: number, dz: number, gap: number, door?: Partial<NavBox>, z0 = 0, z1 = 64): NavBox[] {
  const out: NavBox[] = [
    box([wx - 0.1, y, z0], [wx + 0.1, y + 3, dz - gap / 2], 'wall'),
    box([wx - 0.1, y, dz + gap / 2], [wx + 0.1, y + 3, z1], 'wall'),
  ];
  if (door) out.push(box([wx - 0.05, y, dz - gap / 2], [wx + 0.05, y + 2.2, dz + gap / 2], 'door', door));
  return out;
}

/**
 * A two-storey building, 10 × 8 m, at (bx, bz) min corner, ground y. Ground floor slab, upper floor slab at 3 m with a
 * stairwell, a straight stair of 15 steps along +x on the west side, a flat roof at 6 m, walls with a front door on the
 * north side (z = bz) at x = bx + 5.
 */
export function twoStorey(bx: number, bz: number, y: number, opts: { ladderToRoof?: boolean; doorState?: 'open' | 'closed' | 'locked' } = {}): { boxes: NavBox[]; anchors: NavAnchor[] } {
  const W = 10;
  const D = 8;
  const H = 3;
  const t = 0.2;
  const boxes: NavBox[] = [];
  // walls (north wall split for the door)
  boxes.push(box([bx, y, bz], [bx + 4.4, y + 2 * H, bz + t], 'wall'));
  boxes.push(box([bx + 5.6, y, bz], [bx + W, y + 2 * H, bz + t], 'wall'));
  boxes.push(box([bx + 4.4, y + 2.3, bz], [bx + 5.6, y + 2 * H, bz + t], 'wall')); // lintel
  boxes.push(box([bx + 4.4, y, bz + 0.05], [bx + 5.6, y + 2.2, bz + 0.15], 'door', { id: 'house:door_front', doorState: opts.doorState ?? 'closed' }));
  boxes.push(box([bx, y, bz + D - t], [bx + W, y + 2 * H, bz + D], 'wall'));
  boxes.push(box([bx, y, bz], [bx + t, y + 2 * H, bz + D], 'wall'));
  boxes.push(box([bx + W - t, y, bz], [bx + W, y + 2 * H, bz + D], 'wall'));
  // ground slab
  boxes.push(box([bx, y, bz], [bx + W, y + 0.15, bz + D], 'floor'));
  // upper floor (top at y + 3.15) with a stairwell over x in [bx+0.2, bx+5.0], z in [bz+0.2, bz+1.4]
  boxes.push(box([bx + 5.0, y + H, bz + t], [bx + W - t, y + H + 0.15, bz + D - t], 'floor'));
  boxes.push(box([bx + t, y + H, bz + 1.4], [bx + 5.0, y + H + 0.15, bz + D - t], 'floor'));
  // stairs: 15 thin step slabs (0.2 m rise, 0.3 m run) along +x from x = bx+0.5 to bx+5.0, 1.2 m wide
  for (let k = 0; k < 15; k++) {
    const x0 = bx + 0.5 + k * 0.3;
    const top = y + 0.15 + (k + 1) * 0.2;
    boxes.push(box([x0, top - 0.05, bz + t], [x0 + 0.3, top, bz + 1.4], 'stairs'));
  }
  // flat roof
  boxes.push(box([bx, y + 2 * H, bz], [bx + W, y + 2 * H + 0.2, bz + D], 'roof'));
  const anchors: NavAnchor[] = [];
  if (opts.ladderToRoof) {
    // exterior ladder on the east wall
    boxes.push(box([bx + W, y, bz + 3.7], [bx + W + 0.1, y + 2 * H + 0.2, bz + 4.3], 'ladder'));
  }
  return { boxes, anchors };
}

export type { NavBox };
