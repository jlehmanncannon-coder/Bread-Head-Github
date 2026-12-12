import { PAL, shade } from '../../core';
import type { Vec3 } from '../../core';
import { Bld, chimney, door, frontPorch, gableRoof, shedInfill, shedRoof, shell, steps, stovePipe } from './lib';
import type { DoorOpts, Opening, Side, Siding } from './lib';

/** Shorthand for a window opening. `sill` is above the wall base (floor). */
export function win(side: Side, at: number, sill = 0.9, w = 0.8, h = 1.1, shutters = false): Opening {
  return { side, at, sill, w, h, kind: 'window', shutters };
}

export interface HouseOpts {
  w: number;
  d: number;
  /** Wall height above the floor. */
  wallH: number;
  /** Floor top above the ground. */
  fy: number;
  t?: number;
  siding: Siding;
  lineStep?: number;
  wall: number;
  trim?: number;
  lineColor?: number;
  frame?: number;
  shutter?: number;
  glass?: number;
  foundation?: number;
  floorColor?: number;
  roof: {
    kind: 'gable' | 'shed' | 'none';
    axis?: 'x' | 'z';
    rise: number;
    color: number;
    over?: number;
    overEnd?: number;
    courses?: number;
    holes?: number;
    gableColor?: number;
    thick?: number;
    flip?: boolean;
  };
  door?: (Partial<DoorOpts> & { at: number }) | null;
  extraDoors?: (Partial<DoorOpts> & { at: number; side: Side; name: string })[];
  windows?: Opening[];
  porch?: { depth: number; rail?: boolean; roof?: number; post?: number; deck?: number; w?: number; x?: number; roofY?: number; noSteps?: boolean } | null;
  /** Floor on stilts (caller adds the stilts): no solid foundation. */
  raised?: boolean;
  chimney?: { kind: 'stone' | 'pipe'; side?: 'left' | 'right'; x?: number; z?: number; color?: number } | null;
  /** Front stoop steps when there is no porch. */
  stoop?: boolean;
  doorOpen?: number;
}

export interface HouseInfo {
  wallTop: number;
  roofTop: number;
  doorZ: number;
}

/**
 * Generic rectangular building: foundation/floor, four walls with openings, roof, main door
 * (part `door`), optional porch, chimney. Adds anchors `door` and `interior`.
 */
export function buildHouse(B: Bld, o: HouseOpts): HouseInfo {
  const { w, d, fy, wallH } = o;
  const t = o.t ?? 0.16;
  const wallTop = fy + wallH;
  const found = o.foundation ?? PAL.stoneGrey;
  // floor / foundation
  if (o.raised) {
    B.box([w + 0.08, 0.2, d + 0.08], [0, fy - 0.1, 0], PAL.woodDark, 'floor');
    B.b.box([w - 2 * t, 0.02, d - 2 * t], [0, fy + 0.01, 0], o.floorColor ?? PAL.woodWarm);
  } else if (fy > 0.01) {
    B.box([w + 0.08, fy, d + 0.08], [0, fy / 2, 0], found, 'floor');
    B.b.box([w - 2 * t, 0.02, d - 2 * t], [0, fy + 0.01, 0], o.floorColor ?? PAL.woodWarm);
  } else {
    B.box([w - 2 * t, 0.04, d - 2 * t], [0, 0.02, 0], o.floorColor ?? PAL.woodWarm, 'floor');
  }
  const openings: Opening[] = [...(o.windows ?? [])];
  const dr = o.door;
  const dw = dr?.dw ?? 1.0;
  const dh = dr?.dh ?? 2.1;
  if (dr) openings.push({ side: dr.side ?? 'front', at: dr.at, w: dw, h: dh, sill: 0, kind: 'door' });
  for (const ed of o.extraDoors ?? []) openings.push({ side: ed.side, at: ed.at, w: ed.dw ?? 1.0, h: ed.dh ?? 2.1, sill: 0, kind: 'door' });
  shell(B, {
    w,
    d,
    h: wallH,
    y0: fy,
    t,
    color: o.wall,
    siding: o.siding,
    lineStep: o.lineStep,
    lineColor: o.lineColor,
    trim: o.trim,
    frame: o.frame,
    shutter: o.shutter,
    glass: o.glass,
    openings,
  });
  if (dr) {
    door(B, {
      w,
      d,
      t,
      y0: fy,
      color: dr.color ?? shade(o.wall, -0.3),
      trim: dr.trim,
      style: dr.style ?? 'plank',
      hinge: dr.hinge ?? 'min',
      open: o.doorOpen ?? 0,
      ...dr,
      dw,
      dh,
    });
  }
  for (const ed of o.extraDoors ?? []) {
    door(B, { w, d, t, y0: fy, color: ed.color ?? shade(o.wall, -0.3), open: o.doorOpen ?? 0, ...ed });
  }
  // roof
  let roofTop = wallTop;
  const r = o.roof;
  if (r.kind === 'gable') {
    gableRoof(B, {
      w,
      d,
      y: wallTop,
      rise: r.rise,
      color: r.color,
      gableColor: r.gableColor ?? o.wall,
      axis: r.axis ?? 'x',
      over: r.over,
      overEnd: r.overEnd,
      courses: r.courses,
      holes: r.holes,
      thick: r.thick,
    });
    roofTop = wallTop + r.rise + 0.2;
  } else if (r.kind === 'shed') {
    shedRoof(B, { w, d, yLow: wallTop, yHigh: wallTop + r.rise, color: r.color, over: r.over, holes: r.holes, flip: r.flip, thick: r.thick });
    shedInfill(B, w, d, wallTop, wallTop + r.rise, t, o.wall, r.flip);
    // raise the high wall to meet the roof
    const zHigh = r.flip ? -d / 2 + t / 2 : d / 2 - t / 2;
    B.box([w, r.rise, t], [0, wallTop + r.rise / 2, zHigh], o.wall);
    roofTop = wallTop + r.rise + 0.2;
  }
  // porch / stoop
  const doorSide = dr?.side ?? 'front';
  const doorZ = -d / 2;
  if (o.porch && doorSide === 'front') {
    const p = o.porch;
    frontPorch(B, {
      w: p.w ?? w,
      x: p.x ?? 0,
      z: -d / 2,
      depth: p.depth,
      floorY: fy,
      roofY: p.roofY ?? wallTop - 0.25,
      wallTopY: (p.roofY ?? wallTop - 0.25) + Math.min(0.55, p.depth * 0.25),
      color: p.deck ?? PAL.woodWeathered,
      post: p.post ?? o.trim ?? PAL.woodPale,
      roof: p.roof ?? r.color,
      rail: p.rail,
      stepsAt: dr?.at ?? 0,
      raised: o.raised,
      noSteps: p.noSteps,
    });
  } else if (o.stoop && fy > 0.1 && dr && doorSide === 'front') {
    steps(B, dr.at, -d / 2 - 0.28 * Math.max(1, Math.round(fy / 0.2)), fy, 1.3, PAL.woodWeathered);
  }
  // chimney
  const ch = o.chimney;
  if (ch) {
    if (ch.kind === 'stone') {
      const sx = ch.side === 'right' ? 1 : -1;
      const x = ch.x ?? sx * (w / 2 + 0.3);
      const z = ch.z ?? 0;
      const top = (r.kind === 'gable' && (r.axis ?? 'x') === 'x' ? wallTop + r.rise : roofTop) + 0.7;
      chimney(B, x, z, 0, top, ch.color ?? PAL.stoneLight, 0.7);
    } else {
      const x = ch.x ?? w / 4;
      const z = ch.z ?? d / 6;
      stovePipe(B, x, z, wallTop - 0.4, roofTop + 0.6);
    }
  }
  // anchors
  if (dr) {
    const side = dr.side ?? 'front';
    const out = side === 'front' && o.porch ? (o.porch.depth - 0.7) : 0.7;
    const a: Vec3 =
      side === 'front'
        ? [dr.at, side === 'front' && (o.porch || o.stoop) ? fy : 0, -d / 2 - out]
        : side === 'back'
          ? [dr.at, 0, d / 2 + 0.7]
          : side === 'left'
            ? [-w / 2 - 0.7, 0, dr.at]
            : [w / 2 + 0.7, 0, dr.at];
    if (side === 'front' && !o.porch) {
      a[1] = 0;
      if (o.stoop && fy > 0.1) a[2] = -d / 2 - 0.28 * Math.max(1, Math.round(fy / 0.2)) - 0.4;
    }
    B.anchor('door', a);
  }
  for (const ed of o.extraDoors ?? []) {
    const p: Vec3 =
      ed.side === 'back' ? [ed.at, 0, d / 2 + 0.7] : ed.side === 'left' ? [-w / 2 - 0.7, 0, ed.at] : ed.side === 'right' ? [w / 2 + 0.7, 0, ed.at] : [ed.at, 0, -d / 2 - 0.7];
    B.anchor(ed.name, p);
  }
  B.anchor('interior', [0, fy, 0]);
  return { wallTop, roofTop, doorZ };
}
