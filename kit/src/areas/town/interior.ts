import { PAL, PartBuilder, shade } from '../../core';
import type { Vec3 } from '../../core';
import type { TownBuilding } from './building';
import { Frame, boxF, decal } from './prim';
import { drawWall } from './walls';

/**
 * Interior pieces. Call only when b.o.interior is true (the type builders check).
 * All heights are relative to the ground floor level b.FL unless a y is given.
 */

/**
 * A shop counter along X. The clerk stands on the +Z side (away from the door).
 * Adds a 'cover_low' collider and the 'counter' anchor (where the shopkeeper stands).
 */
export function counter(b: TownBuilding, o: { x0: number; x1: number; z: number; color?: number; top?: number; returnLen?: number }): void {
  const { pb, m } = b;
  const y = b.FL;
  const len = o.x1 - o.x0;
  const cx = (o.x0 + o.x1) / 2;
  const body = o.color ?? PAL.woodWarm;
  const top = o.top ?? PAL.woodDark;
  boxF(pb, [len, 1.0, 0.6], [cx, y + 0.5, o.z], body, 'XxZz');
  boxF(pb, [len + 0.1, 0.07, 0.72], [cx, y + 1.035, o.z - 0.04], top, 'XxYyZz');
  for (let x = o.x0 + 0.5; x < o.x1 - 0.3; x += 0.9) decal(pb, x, x + 0.6, y + 0.2, y + 0.85, o.z - 0.303, shade(body, -0.15));
  m.collider([cx, y + 0.53, o.z], [len + 0.1, 1.07, 0.72], 'cover_low');
  if (o.returnLen) {
    const rz = o.z + 0.3 + o.returnLen / 2;
    const rx = o.x0 + 0.3;
    boxF(pb, [0.6, 1.0, o.returnLen], [rx, y + 0.5, rz], body, 'XxZz');
    boxF(pb, [0.72, 0.07, o.returnLen], [rx, y + 1.035, rz], top, 'XxYyZz');
    m.collider([rx, y + 0.53, rz], [0.72, 1.07, o.returnLen], 'cover_low');
  }
  m.anchor('counter', [cx, y, o.z + 0.8], [0, Math.PI, 0]);
}

/** Interior wall across X at depth z with a doorway gap at doorX (no leaf). 'wall' colliders. */
export function partition(b: TownBuilding, o: { z: number; doorX: number; height?: number; y0?: number; doorW?: number }): void {
  const r = b.inside;
  const y0 = o.y0 ?? b.FL;
  const h = o.height ?? b.H - 0.18;
  const dw = o.doorW ?? 1.0;
  drawWall(b, {
    frame: new Frame([(r.x0 + r.x1) / 2, 0, o.z], 0),
    length: r.x1 - r.x0,
    height: y0 + h,
    bottom: y0,
    thickness: 0.12,
    outer: b.col.inner,
    inner: shade(b.col.inner, -0.06),
    line: b.col.inner,
    treat: 'plain',
    partition: true,
    openings: [{ kind: 'open', x: o.doorX - (r.x0 + r.x1) / 2, y: y0, w: dw, h: 2.15 }],
  });
  const name = `inner_door_${b.doorMeta.filter((d) => d.leads === 'room').length + 1}`;
  b.m.anchor(name, [o.doorX, y0, o.z - 0.6]);
  b.doorMeta.push({ anchor: name, width_m: dw, leads: 'room' });
}

/**
 * Straight stairs along Z, rising toward +Z from z0 to the next floor. Returns the stairwell
 * rectangle to cut from the upper floor (pass to b.floors). 'stairs' collider covers the flight.
 */
export function stairs(b: TownBuilding, o: { x: number; z0: number; w?: number }): { x0: number; x1: number; z0: number; z1: number } {
  const { pb, m } = b;
  const w = o.w ?? 1.0;
  const rise = b.H;
  const n = Math.ceil(rise / 0.2);
  const rh = rise / n;
  const run = 0.27;
  const c = shade(b.col.floor, -0.1);
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * rh;
    boxF(pb, [w, h, run], [o.x, b.FL + h / 2, o.z0 + run * (i + 0.5)], c, 'XxYz', { Y: shade(c, 0.12) });
  }
  const L = n * run;
  m.collider([o.x, b.FL + rise / 2, o.z0 + L / 2], [w, rise, L], 'stairs');
  // banister on the open side
  const side = o.x < 0 ? 1 : -1;
  const bx = o.x + (side * w) / 2;
  const a = Math.atan2(rise, L);
  pb.box([0.07, 0.07, Math.hypot(L, rise)], [bx, b.FL + rise / 2 + 0.9, o.z0 + L / 2], PAL.woodDark, { rot: [-a, 0, 0] });
  for (const f of [0.1, 0.5, 0.9]) {
    boxF(pb, [0.06, 0.9, 0.06], [bx, b.FL + rise * f + 0.45, o.z0 + L * f], PAL.woodDark, 'XxZz');
  }
  m.anchor('upstairs', [o.x, b.y(1), o.z0 + L + 0.5]);
  const k = ++b.stairRuns;
  m.anchor(`stairs_${k}_bottom`, [o.x, b.FL, o.z0 - 0.4]);
  m.anchor(`stairs_${k}_top`, [o.x, b.y(1), o.z0 + L + 0.3]);
  b.doorMeta.push({ anchor: `stairs_${k}_bottom`, width_m: w, leads: 'stairs' });
  return { x0: o.x - w / 2 - 0.05, x1: o.x + w / 2 + 0.05, z0: o.z0 + 0.8, z1: o.z0 + L };
}

/** Shelving against a wall facing -Z (back wall), with colourful goods. */
export function shelves(b: TownBuilding, o: { x0: number; x1: number; z: number; h?: number; goods?: number[] }): void {
  const { pb, m } = b;
  const r = b.rng.fork('shelves' + o.x0);
  const h = o.h ?? 2.2;
  const y = b.FL;
  const len = o.x1 - o.x0;
  const cx = (o.x0 + o.x1) / 2;
  const goods = o.goods ?? [PAL.paintRed, PAL.paintMustard, PAL.tin, PAL.paintBlue, PAL.canvas, PAL.paintGreen, PAL.copper];
  boxF(pb, [len, h, 0.05], [cx, y + h / 2, o.z + 0.2], PAL.woodDark, 'z');
  for (const sx of [o.x0, o.x1]) boxF(pb, [0.05, h, 0.45], [sx, y + h / 2, o.z], PAL.woodDark, 'XxYz');
  for (let k = 0; k < 4; k++) {
    const sy = y + 0.3 + k * ((h - 0.3) / 3.4);
    boxF(pb, [len, 0.04, 0.42], [cx, sy, o.z], PAL.woodWarm, 'Yz');
    if (k === 3) break;
    let x = o.x0 + 0.08;
    while (x < o.x1 - 0.3) {
      const gw = r.range(0.18, 0.45), gh = r.range(0.2, 0.45);
      boxF(pb, [gw, gh, 0.3], [x + gw / 2, sy + 0.02 + gh / 2, o.z + 0.02], r.pick(goods), 'XxYz');
      x += gw + r.range(0.04, 0.15);
    }
  }
  m.collider([cx, y + h / 2, o.z], [len, h, 0.45], 'cover_high');
}

/** Round-ish table with two stools: 'cover_low' (flip it and hide). */
export function table(b: TownBuilding, x: number, z: number, cloth?: number): void {
  const { pb, m } = b;
  const y = b.FL;
  pb.prism(0.5, 0.06, 8, [x, y + 0.76, z], cloth ?? PAL.woodWarm);
  boxF(pb, [0.12, 0.73, 0.12], [x, y + 0.365, z], PAL.woodDark, 'XxZz');
  boxF(pb, [0.5, 0.04, 0.5], [x, y + 0.02, z], PAL.woodDark, 'XxYZz');
  for (const s of [-1, 1]) {
    boxF(pb, [0.34, 0.06, 0.34], [x + s * 0.75, y + 0.45, z], PAL.woodHoney, 'XxYyZz');
    boxF(pb, [0.08, 0.42, 0.08], [x + s * 0.75, y + 0.21, z], PAL.woodDark, 'XxZz');
  }
  m.collider([x, y + 0.4, z], [1.0, 0.8, 1.0], 'flippable', undefined, 'wood');
}

/** Desk with a chair (offices, school, sheriff). Faces -Z. */
export function desk(b: TownBuilding, x: number, z: number, w = 1.4): void {
  const { pb, m } = b;
  const y = b.FL;
  boxF(pb, [w, 0.06, 0.7], [x, y + 0.76, z], PAL.woodDark, 'XxYyZz');
  for (const s of [-1, 1]) boxF(pb, [0.4, 0.73, 0.66], [x + s * (w / 2 - 0.2), y + 0.365, z], PAL.woodWarm, 'XxZz');
  boxF(pb, [0.45, 0.06, 0.45], [x, y + 0.46, z + 0.65], PAL.woodHoney, 'XxYyZz');
  boxF(pb, [0.45, 0.5, 0.06], [x, y + 0.73, z + 0.86], PAL.woodHoney, 'XxYyZz');
  m.collider([x, y + 0.4, z], [w, 0.8, 0.7], 'cover_low');
}

/** Bench / pew facing -Z. */
export function pew(b: TownBuilding, x: number, z: number, w: number): void {
  const { pb, m } = b;
  const y = b.FL;
  boxF(pb, [w, 0.06, 0.45], [x, y + 0.45, z], PAL.woodWarm, 'XxYyZz');
  boxF(pb, [w, 0.55, 0.06], [x, y + 0.75, z + 0.22], PAL.woodWarm, 'XxYZz');
  for (const s of [-1, 1]) boxF(pb, [0.06, 1.0, 0.5], [x + s * (w / 2), y + 0.5, z], PAL.woodDark, 'XxYZz');
  m.collider([x, y + 0.5, z], [w, 1.0, 0.5], 'cover_low');
}

/** Hanging lamp, lit at night. */
export function ceilingLamp(b: TownBuilding, x: number, z: number, y?: number): void {
  const { pb } = b;
  const yy = y ?? b.FL + b.H - 0.7;
  boxF(pb, [0.02, 0.5, 0.02], [x, yy + 0.4, z], PAL.ironDark, 'XxZz');
  boxF(pb, [0.24, 0.26, 0.24], [x, yy, z], b.o.lit ? PAL.lampGlow : PAL.glass, 'XxYyZz');
  boxF(pb, [0.34, 0.05, 0.34], [x, yy + 0.15, z], PAL.brass, 'XxYyZz');
}

/**
 * Iron bars across X (jail cells, teller cage) from x0 to x1 at z, with an optional cell door part.
 * Collider tag 'bars': blocks movement, lets bullets and insults through.
 */
export function bars(b: TownBuilding, o: { x0: number; x1: number; z: number; h?: number; door?: { x: number; w: number; part: string }; y0?: number }): void {
  const { pb, m } = b;
  const y = o.y0 ?? b.FL;
  const h = o.h ?? 2.3;
  const segs: [number, number][] = o.door ? [[o.x0, o.door.x - o.door.w / 2], [o.door.x + o.door.w / 2, o.x1]] : [[o.x0, o.x1]];
  const grid = (p: PartBuilder, a: number, c: number, ox: number, oz: number): void => {
    const len = c - a;
    const n = Math.max(1, Math.round(len / 0.16));
    for (let i = 0; i <= n; i++) boxF(p, [0.035, h, 0.035], [a + (len * i) / n - ox, y + h / 2, oz], PAL.ironDark, 'XxZz');
    for (const fy of [0.06, 0.5, 0.97]) boxF(p, [len, 0.05, 0.06], [(a + c) / 2 - ox, y + h * fy, oz], PAL.iron, 'XxYyZz');
  };
  for (const [a, c] of segs) {
    if (c - a < 0.05) continue;
    grid(pb, a, c, 0, o.z);
    m.collider([(a + c) / 2, y + h / 2, o.z], [c - a, h, 0.08], 'bars');
  }
  if (o.door) {
    const p = new PartBuilder();
    const hx = o.door.x - o.door.w / 2;
    grid(p, hx, hx + o.door.w, hx, 0);
    // geometry is relative to pivot: shift y back down
    const mesh = p.build(o.door.part);
    m.part(o.door.part, mesh, [hx, 0, o.z]);
    b.motion[o.door.part] = { axis: 'y', open_rad: 1.5, note: 'cell door, opens toward -Z' };
    m.collider([o.door.x, y + h / 2, o.z], [o.door.w, h, 0.08], 'door', undefined, 'metal');
    m.anchor(o.door.part, [o.door.x, y, o.z - 0.6]);
    b.doorMeta.push({ anchor: o.door.part, width_m: o.door.w, leads: 'room' });
  }
}

/** Plain bed (hotel, boarding house, doctor). */
export function bed(b: TownBuilding, x: number, z: number, y?: number, blanket?: number): void {
  const { pb, m } = b;
  const yy = y ?? b.FL;
  boxF(pb, [1.0, 0.45, 2.0], [x, yy + 0.225, z], PAL.woodWarm, 'XxYZz');
  boxF(pb, [0.96, 0.14, 1.5], [x, yy + 0.52, z + 0.22], blanket ?? PAL.paintRed, 'XxYZz');
  boxF(pb, [0.8, 0.12, 0.4], [x, yy + 0.51, z - 0.75], PAL.paintWhite, 'XxYZz');
  boxF(pb, [1.0, 0.9, 0.08], [x, yy + 0.45, z - 1.0], PAL.woodDark, 'XxYZz');
  m.collider([x, yy + 0.3, z], [1.0, 0.6, 2.0], 'cover_low');
}

/** Free-standing crate or barrel stack for back rooms: 'cover_low' or 'cover_high' by height. */
export function crates(b: TownBuilding, x: number, z: number, n = 2): void {
  const { pb, m } = b;
  const y = b.FL;
  const r = b.rng.fork('crates' + x + z);
  let top = 0;
  for (let i = 0; i < n; i++) {
    const s = r.range(0.55, 0.75);
    const c: Vec3 = [x + r.range(-0.1, 0.1), y + top + s / 2, z + r.range(-0.1, 0.1)];
    boxF(pb, [s, s, s], c, r.pick([PAL.woodHoney, PAL.woodPale, PAL.woodWarm]), 'XxYZz');
    top += s;
  }
  m.collider([x, y + top / 2, z], [0.85, top, 0.85], top > 1.2 ? 'cover_high' : 'cover_low');
}
