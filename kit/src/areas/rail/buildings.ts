import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { ColorInput, KitEntry, Vec3 } from '../../core';
import { RP, TRACK_RAIL_Y, bar, boxF, cylY, cylZ, endText, ladder, panel, quadN, railing, round3, sideText, triN } from './common';
import { lamp, quadSide } from './carshell';
import { drawTextLite } from './lettering';
import { layTrack, straightPath } from './track';

/**
 * Line-side buildings and fittings. Origin on the ground at the footprint centre unless noted.
 * Where a building serves a track, `meta.track_x_m` is the x of that track's centreline
 * (the track runs along Z) and its rail head is at TRACK_RAIL_Y.
 */

// ---------------------------------------------------------------------------------------------
// Rectangular building helper: walls with door and window openings, gable roof
// ---------------------------------------------------------------------------------------------
type Side = '+x' | '-x' | '+z' | '-z';
interface Opening {
  side: Side;
  /** Centre along the wall (z for x-walls, x for z-walls). */
  at: number;
  w: number;
  y0: number;
  y1: number;
  kind: 'door' | 'window' | 'gap';
  /** Door part name; the leaf is hinged on its low-coordinate edge and swings inward. */
  part?: string;
  open?: number;
}

interface WallsOpts {
  w: number; // x size
  d: number; // z size
  h: number;
  floorY: number;
  t?: number;
  color: number;
  inner?: number;
  trim?: number;
  openings?: Opening[];
  battens?: boolean;
}

function walls(b: PartBuilder, m: ModelBuilder, o: WallsOpts): void {
  const t = o.t ?? 0.15;
  const inner = o.inner ?? PAL.woodHoney;
  const trim = o.trim ?? PAL.paintWhite;
  const sides: { side: Side; len: number; n: Vec3 }[] = [
    { side: '+x', len: o.d, n: [1, 0, 0] },
    { side: '-x', len: o.d, n: [-1, 0, 0] },
    { side: '+z', len: o.w, n: [0, 0, 1] },
    { side: '-z', len: o.w, n: [0, 0, -1] },
  ];
  for (const sd of sides) {
    const ops = (o.openings ?? []).filter((p) => p.side === sd.side).sort((a, c) => a.at - c.at);
    const isX = sd.side[1] === 'x';
    const sgn = sd.side[0] === '+' ? 1 : -1;
    // x-walls run the full depth; z-walls fit between them
    const half = isX ? o.d / 2 : o.w / 2 - t;
    const place = (u0: number, u1: number, y0: number, y1: number) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
      const c: Vec3 = isX ? [sgn * (o.w / 2 - t / 2), (y0 + y1) / 2, (u0 + u1) / 2] : [(u0 + u1) / 2, (y0 + y1) / 2, sgn * (o.d / 2 - t / 2)];
      const size: Vec3 = isX ? [t, y1 - y0, u1 - u0] : [u1 - u0, y1 - y0, t];
      const fc: (ColorInput | undefined)[] = [];
      const innerIdx = isX ? (sgn > 0 ? 1 : 0) : sgn > 0 ? 5 : 4;
      fc[innerIdx] = inner;
      boxF(b, size, c, o.color, [], fc);
      m.collider(c, size, 'wall');
    };
    let u = -half;
    const yb = o.floorY;
    const yt = o.floorY + o.h;
    for (const p of ops) {
      const a = p.at - p.w / 2;
      const c = p.at + p.w / 2;
      place(u, a, yb, yt);
      place(a, c, yb, yb + p.y0);
      place(a, c, yb + p.y1, yt);
      // frame trim and glass / door leaf
      const outer = isX ? sgn * (o.w / 2 + 0.005) : sgn * (o.d / 2 + 0.005);
      const frameAt = (uu: number, y: number, fw: number, fh: number) => {
        const c3: Vec3 = isX ? [outer, y, uu] : [uu, y, outer];
        panel(b, isX ? 'x' : 'z', sgn as 1 | -1, c3, fw, fh, trim);
      };
      frameAt(p.at, yb + p.y1 + 0.06, p.w + 0.2, 0.12);
      if (p.kind === 'window') {
        frameAt(p.at, yb + p.y0 - 0.05, p.w + 0.16, 0.1);
        const mid = isX ? o.w / 2 - t / 2 : o.d / 2 - t / 2;
        for (const n of [1, -1] as const) {
          if (isX) quadSide(b, sgn * mid, n, yb + p.y0, yb + p.y1, a, c, PAL.glass);
          else panel(b, 'z', n, [p.at, yb + (p.y0 + p.y1) / 2, sgn * mid], p.w, p.y1 - p.y0, PAL.glass);
        }
        // muntin
        const mc: Vec3 = isX ? [sgn * (o.w / 2 - t / 2), yb + (p.y0 + p.y1) / 2, p.at] : [p.at, yb + (p.y0 + p.y1) / 2, sgn * (o.d / 2 - t / 2)];
        b.box(isX ? [t + 0.02, 0.04, p.w] : [p.w, 0.04, t + 0.02], mc, trim);
      } else if (p.kind === 'door') {
        const dp = new PartBuilder();
        const dw = p.w - 0.04;
        const dh = p.y1 - p.y0 - 0.02;
        // leaf authored with its hinge at the origin, extending along +u
        if (isX) {
          dp.box([0.06, dh, dw], [0, dh / 2, dw / 2], shade(o.color, -0.2), { faceColors: [undefined, undefined, undefined, undefined, undefined, undefined] });
          dp.box([0.08, 0.06, 0.06], [sgn * 0.05, dh * 0.48, dw - 0.12], PAL.brass);
        } else {
          dp.box([dw, dh, 0.06], [dw / 2, dh / 2, 0], shade(o.color, -0.2));
          dp.box([0.06, 0.06, 0.08], [dw - 0.12, dh * 0.48, sgn * 0.05], PAL.brass);
        }
        const piv: Vec3 = isX ? [sgn * (o.w / 2 - t / 2), yb + p.y0 + 0.01, a + 0.02] : [a + 0.02, yb + p.y0 + 0.01, sgn * (o.d / 2 - t / 2)];
        const name = p.part ?? `door_${sd.side[0] === '+' ? 'p' : 'n'}${sd.side[1]}_${round3(p.at)}`;
        const part = m.part(name, dp.build(name), piv);
        part.rotation.y = (isX ? -sgn : sgn) * (p.open ?? 0);
        const anc: Vec3 = isX ? [sgn * (o.w / 2 + 0.6), yb + p.y0, p.at] : [p.at, yb + p.y0, sgn * (o.d / 2 + 0.6)];
        m.anchor(name, anc, [0, isX ? (sgn > 0 ? Math.PI / 2 : -Math.PI / 2) : sgn > 0 ? 0 : Math.PI, 0]);
        m.collider(isX ? [piv[0], yb + (p.y0 + p.y1) / 2, p.at] : [p.at, yb + (p.y0 + p.y1) / 2, piv[2]], isX ? [t, p.y1 - p.y0, p.w] : [p.w, p.y1 - p.y0, t], 'door');
      }
      u = c;
    }
    place(u, half, yb, yt);
    if (o.battens) {
      const outer = isX ? sgn * (o.w / 2 + 0.004) : sgn * (o.d / 2 + 0.004);
      for (let uu = -half + 0.3; uu < half - 0.1; uu += 0.6) {
        if (ops.some((p) => Math.abs(uu - p.at) < p.w / 2 + 0.12)) continue;
        if (isX) quadSide(b, outer, sgn as 1 | -1, yb, yt, uu - 0.03, uu + 0.03, shade(o.color, -0.12));
        else panel(b, 'z', sgn as 1 | -1, [uu, (yb + yt) / 2, outer], 0.06, o.h, shade(o.color, -0.12));
      }
    }
  }
}

/** Gable roof with its ridge along Z (default) or X, overhangs, and a roof collider. */
function gableRoof(b: PartBuilder, m: ModelBuilder, w: number, d: number, eaveY: number, rise: number, color: number, ridgeAlong: 'z' | 'x' = 'z', ovSide = 0.5, ovEnd = 0.4, gableEnd: number = color, underside: number = PAL.woodWarm): void {
  const thick = 0.12;
  if (ridgeAlong === 'z') {
    const half = w / 2 + ovSide;
    const ang = Math.atan2(rise, w / 2);
    const slab = half / Math.cos(ang);
    for (const s of [-1, 1]) {
      b.box([slab, thick, d + ovEnd * 2], [s * (half / 2), eaveY - ovSide * Math.tan(ang) + (half * Math.tan(ang)) / 2 + thick / 2, 0], color, {
        rot: [0, 0, -s * ang],
        faceColors: [undefined, undefined, undefined, underside],
      });
    }
    for (const e of [-1, 1] as const) {
      triN(b, [-w / 2, eaveY, e * d / 2], [w / 2, eaveY, e * d / 2], [0, eaveY + rise, e * d / 2], gableEnd, [0, 0, e]);
      triN(b, [-w / 2, eaveY, e * (d / 2 - 0.02)], [w / 2, eaveY, e * (d / 2 - 0.02)], [0, eaveY + rise, e * (d / 2 - 0.02)], underside, [0, 0, -e]);
    }
    m.collider([0, eaveY + rise / 2, 0], [w, rise, d], 'roof');
  } else {
    const half = d / 2 + ovSide;
    const ang = Math.atan2(rise, d / 2);
    const slab = half / Math.cos(ang);
    for (const s of [-1, 1]) {
      b.box([w + ovEnd * 2, thick, slab], [0, eaveY - ovSide * Math.tan(ang) + (half * Math.tan(ang)) / 2 + thick / 2, s * (half / 2)], color, {
        rot: [s * ang, 0, 0],
        faceColors: [undefined, undefined, undefined, underside],
      });
    }
    for (const e of [-1, 1] as const) {
      triN(b, [e * w / 2, eaveY, -d / 2], [e * w / 2, eaveY, d / 2], [e * w / 2, eaveY + rise, 0], gableEnd, [e, 0, 0]);
      triN(b, [e * (w / 2 - 0.02), eaveY, -d / 2], [e * (w / 2 - 0.02), eaveY, d / 2], [e * (w / 2 - 0.02), eaveY + rise, 0], underside, [-e, 0, 0]);
    }
    m.collider([0, eaveY + rise / 2, 0], [w, rise, d], 'roof');
  }
}

function signBoard(b: PartBuilder, text: string, c: Vec3, facing: 'x+' | 'x-' | 'z+' | 'z-', w: number, h: number, bg: number = PAL.paintCream, ink: number = PAL.ink): void {
  const [x, y, z] = c;
  if (facing[0] === 'z') {
    const e = facing[1] === '+' ? 1 : -1;
    b.box([w, h, 0.06], [x, y, z], bg, { faceColors: [PAL.woodDark, PAL.woodDark, PAL.woodDark, PAL.woodDark] });
    b.box([w + 0.1, 0.06, 0.08], [x, y + h / 2, z], PAL.woodDark);
    b.box([w + 0.1, 0.06, 0.08], [x, y - h / 2, z], PAL.woodDark);
    endText(b, text, e as 1 | -1, x, y, z + e * 0.03, h * 0.55, ink, w - 0.25);
  } else {
    const s = facing[1] === '+' ? 1 : -1;
    b.box([0.06, h, w], [x, y, z], bg, { faceColors: [undefined, undefined, PAL.woodDark, PAL.woodDark, PAL.woodDark, PAL.woodDark] });
    b.box([0.08, 0.06, w + 0.1], [x, y + h / 2, z], PAL.woodDark);
    b.box([0.08, 0.06, w + 0.1], [x, y - h / 2, z], PAL.woodDark);
    sideText(b, text, s as 1 | -1, x + s * 0.03, y, z, h * 0.55, ink, w - 0.25);
  }
}

// ---------------------------------------------------------------------------------------------
// Small wooden depot
// ---------------------------------------------------------------------------------------------
export interface DepotOptions {
  stationName: string;
  paint: number;
  trim: number;
  doorsOpen: number;
  cutaway: boolean;
}

export const depot: KitEntry<DepotOptions> = {
  id: 'rail_depot',
  name: 'Small wooden depot (waiting room, ticket window, platform)',
  category: 'rail/structure',
  tags: ['building', 'interior', 'station'],
  variants: [
    { id: 'pickaxe', name: 'Pickaxe (mountain colours)', options: { stationName: 'PICKAXE', paint: PAL.paintSage, trim: PAL.paintBarn } },
    { id: 'humble_pie', name: 'Humble Pie', options: { stationName: 'HUMBLE PIE', paint: PAL.paintCream, trim: PAL.paintGreen } },
    { id: 'cutaway', name: 'Cutaway', options: { cutaway: true } },
  ],
  build(o = {}) {
    const name = (o.stationName ?? 'ADEQUATE').toUpperCase();
    const paint = o.paint ?? PAL.paintMustard;
    const trim = o.trim ?? PAL.woodRed;
    const m = new ModelBuilder('rail_depot');
    const b = new PartBuilder();
    const W = 6.4;
    const D = 14;
    const floorY = TRACK_RAIL_Y;
    const H = 3.4;
    const eaveY = floorY + H;
    const platX0 = W / 2;
    const platX1 = W / 2 + 3.2;
    const trackX = platX1 + 1.65;
    // foundation and floor
    boxF(b, [W, floorY, D], [0, floorY / 2, 0], PAL.stoneGrey, ['-y'], [undefined, undefined, PAL.woodDark]);
    m.collider([0, floorY / 2, 0], [W, floorY, D], 'floor');
    // walls: waiting room (front, -Z), office (middle, with bay window), freight room (rear)
    const open = o.doorsOpen ?? 0;
    walls(b, m, {
      w: W,
      d: D,
      h: H,
      floorY,
      color: paint,
      trim,
      inner: PAL.woodHoney,
      battens: true,
      openings: [
        { side: '+x', at: -3.6, w: 1.1, y0: 0, y1: 2.3, kind: 'door', part: 'door_waiting', open },
        { side: '+x', at: -5.6, w: 0.9, y0: 0.9, y1: 2.3, kind: 'window' },
        { side: '+x', at: -1.6, w: 0.9, y0: 0.9, y1: 2.3, kind: 'window' },
        { side: '+x', at: 0.7, w: 1.6, y0: 0.0, y1: 2.6, kind: 'gap' }, // bay window opening
        { side: '+x', at: 2.6, w: 0.95, y0: 0, y1: 2.3, kind: 'door', part: 'door_office', open },
        { side: '+x', at: 5.3, w: 2.0, y0: 0, y1: 2.5, kind: 'gap' }, // freight door (sliding part)
        { side: '-x', at: -3.6, w: 1.1, y0: 0, y1: 2.3, kind: 'door', part: 'door_street', open },
        { side: '-x', at: -5.6, w: 0.9, y0: 0.9, y1: 2.3, kind: 'window' },
        { side: '-x', at: -1.6, w: 0.9, y0: 0.9, y1: 2.3, kind: 'window' },
        { side: '-x', at: 1.8, w: 0.9, y0: 0.9, y1: 2.3, kind: 'window' },
        { side: '-z', at: 0, w: 1.2, y0: 0.9, y1: 2.4, kind: 'window' },
        { side: '+z', at: 0, w: 1.0, y0: 0.9, y1: 2.2, kind: 'window' },
      ],
    });
    // bay window for the operator, onto the platform
    const bayZ = 0.7;
    boxF(b, [0.7, 0.9, 1.8], [W / 2 + 0.35, floorY + 0.45, bayZ], paint, ['-y']);
    for (const dz of [-0.85, 0.85]) b.box([0.7, 1.7, 0.12], [W / 2 + 0.35, floorY + 1.75, bayZ + dz], paint);
    quadSide(b, W / 2 + 0.66, 1, floorY + 0.95, floorY + 2.5, bayZ - 0.8, bayZ + 0.8, PAL.glass);
    quadSide(b, W / 2 + 0.64, -1, floorY + 0.95, floorY + 2.5, bayZ - 0.8, bayZ + 0.8, PAL.glass);
    boxF(b, [0.8, 0.4, 2.0], [W / 2 + 0.38, floorY + 2.8, bayZ], paint);
    b.box([0.9, 0.1, 2.1], [W / 2 + 0.4, floorY + 3.05, bayZ], trim);
    m.collider([W / 2 + 0.35, floorY + 1.5, bayZ], [0.7, 3.0, 1.8], 'wall');
    // freight room sliding door (part) on the trackside wall
    const fd = new PartBuilder();
    fd.box([0.08, 2.5, 2.1], [0, 1.25, 0], shade(paint, -0.15));
    bar(fd, [0.05, 0.1, -1.0], [0.05, 2.4, 1.0], 0.08, trim);
    const fdp = m.part('freight_door', fd.build('freight_door'), [W / 2 + 0.06, floorY, 5.3]);
    fdp.position.z -= open * 2.0;
    b.box([0.08, 0.08, 4.4], [W / 2 + 0.08, floorY + 2.6, 4.3], PAL.iron);
    // interior partitions with the ticket window
    const pz0 = -0.6; // waiting room | office
    const pz1 = 3.6; // office | freight
    const inX = W / 2 - 0.15;
    const part = (z: number, gapAt: number | null, gapW: number, winY: [number, number] | null) => {
      const segs: [number, number][] = gapAt === null ? [[-inX, inX]] : [[-inX, gapAt - gapW / 2], [gapAt + gapW / 2, inX]];
      for (const [x0, x1] of segs) {
        boxF(b, [x1 - x0, H, 0.1], [(x0 + x1) / 2, floorY + H / 2, z], PAL.woodHoney, ['-y', '+y']);
        m.collider([(x0 + x1) / 2, floorY + H / 2, z], [x1 - x0, H, 0.1], 'wall');
      }
      if (gapAt !== null && winY) {
        boxF(b, [gapW, winY[0], 0.1], [gapAt, floorY + winY[0] / 2, z], PAL.woodHoney, ['-y']);
        boxF(b, [gapW, H - winY[1], 0.1], [gapAt, floorY + (winY[1] + H) / 2, z], PAL.woodHoney, ['+y']);
        m.collider([gapAt, floorY + winY[0] / 2, z], [gapW, winY[0], 0.1], 'cover_low');
        m.collider([gapAt, floorY + (winY[1] + H) / 2, z], [gapW, H - winY[1], 0.1], 'wall');
      } else if (gapAt !== null) {
        boxF(b, [gapW, H - 2.2, 0.1], [gapAt, floorY + (2.2 + H) / 2, z], PAL.woodHoney, ['+y']);
      }
    };
    part(pz0, -1.4, 0.9, [1.0, 1.6]); // ticket window
    part(pz1, -1.5, 1.0, null); // doorway office -> freight room
    // ticket window grille, counter shelf, the agent's desk and telegraph in the bay
    for (let k = 0; k < 5; k++) b.box([0.02, 0.6, 0.02], [-1.8 + k * 0.2, floorY + 1.3, pz0], PAL.brass);
    b.box([1.1, 0.05, 0.5], [-1.4, floorY + 1.0, pz0], PAL.woodDark);
    m.anchor('ticket_window', [-1.4, floorY, pz0 - 0.6], [0, Math.PI, 0]);
    m.anchor('ticket_agent', [-1.4, floorY, pz0 + 0.6], [0, 0, 0]);
    boxF(b, [0.6, 0.8, 1.6], [W / 2 - 0.45, floorY + 0.4, bayZ], PAL.woodDark, ['-y']);
    b.box([0.3, 0.18, 0.25], [W / 2 - 0.45, floorY + 0.89, bayZ + 0.3], PAL.brass); // telegraph key
    m.collider([W / 2 - 0.45, floorY + 0.4, bayZ], [0.6, 0.8, 1.6], 'cover_low');
    boxF(b, [0.45, 0.48, 0.45], [W / 2 - 1.1, floorY + 0.24, bayZ], PAL.woodWarm, ['-y']);
    m.anchor('seat_agent', [W / 2 - 1.1, floorY + 0.5, bayZ], [0, -Math.PI / 2, 0]);
    // safe in the office corner
    boxF(b, [0.7, 0.9, 0.7], [-W / 2 + 0.55, floorY + 0.45, 2.9], 0x3b4a3f, ['-y'], [PAL.gold]);
    m.collider([-W / 2 + 0.55, floorY + 0.45, 2.9], [0.7, 0.9, 0.7], 'cover_low');
    m.anchor('safe', [-W / 2 + 1.3, floorY, 2.9], [0, -Math.PI / 2, 0]);
    // waiting room: benches along walls, stove, a timetable board
    let n = 1;
    for (const [x, z0, z1] of [[-W / 2 + 0.45, -6.6, -4.4], [-W / 2 + 0.45, -2.8, -0.9]] as const) {
      boxF(b, [0.5, 0.45, z1 - z0], [x, floorY + 0.225, (z0 + z1) / 2], PAL.woodWarm, ['-y']);
      boxF(b, [0.08, 0.5, z1 - z0], [x - 0.22, floorY + 0.7, (z0 + z1) / 2], PAL.woodWarm, ['-y']);
      m.collider([x, floorY + 0.4, (z0 + z1) / 2], [0.5, 0.8, z1 - z0], 'cover_low');
      for (let z = z0 + 0.4; z < z1; z += 0.7) {
        m.anchor(`seat_${n++}`, [x, floorY + 0.47, z], [0, -Math.PI / 2, 0]);
      }
    }
    cylY(b, 0.28, 0.9, [0.8, floorY + 0.45, -5.6], PAL.ironDark, 8);
    cylY(b, 0.08, H - 0.9, [0.8, floorY + 0.9 + (H - 0.9) / 2, -5.6], PAL.ironDark, 6);
    m.collider([0.8, floorY + 0.45, -5.6], [0.6, 0.9, 0.6], 'cover_low');
    b.box([1.2, 0.8, 0.04], [0, floorY + 1.7, -D / 2 + 0.17], PAL.paintCream);
    // freight room: crates and a hand truck
    for (const [x, z, h] of [[-1.8, 5.8, 0.8], [-1.8, 4.8, 0.6], [-0.8, 6.2, 1.0]] as const) {
      boxF(b, [0.9, h, 0.8], [x, floorY + h / 2, z], PAL.woodPale, ['-y']);
      m.collider([x, floorY + h / 2, z], [0.9, h, 0.8], 'cover_low');
    }
    // roof with a deep trackside overhang over the platform, brackets, chimney
    if (!o.cutaway) {
      gableRoof(b, m, W, D, eaveY, 1.9, PAL.shingleRed, 'z', 1.6, 0.6, paint, PAL.woodWarm);
      for (const s of [-1, 1]) {
        for (let z = -D / 2 + 1; z <= D / 2 - 1; z += 3) bar(b, [s * (W / 2 + 0.05), eaveY - 0.9, z], [s * (W / 2 + 1.0), eaveY - 0.25, z], 0.12, trim);
      }
      boxF(b, [0.6, 2.6, 0.6], [-1.2, eaveY + 1.0, -2.0], PAL.brickRed, ['-y']);
      b.box([0.75, 0.12, 0.75], [-1.2, eaveY + 2.34, -2.0], PAL.brickBrown);
    }
    // station name boards: on both gable ends and on the trackside wall under the eave
    for (const e of [-1, 1] as const) signBoard(b, name, [0, eaveY + 0.38, e * (D / 2 + 0.05)], e > 0 ? 'z+' : 'z-', Math.min(3.4, 0.6 + name.length * 0.3), 0.5);
    signBoard(b, name, [W / 2 + 0.1, eaveY - 0.45, -2.8], 'x+', Math.min(4.2, 0.6 + name.length * 0.3), 0.55);
    // the platform (walkable) with a baggage cart and a lamp post
    const pl = 26;
    boxF(b, [platX1 - platX0, floorY - 0.02, pl], [(platX0 + platX1) / 2, (floorY - 0.02) / 2, 0], PAL.woodWeathered, ['-y'], [shade(PAL.woodWeathered, -0.25)]);
    for (let z = -pl / 2 + 0.5; z < pl / 2; z += 1.6) panel(b, 'y', 1, [(platX0 + platX1) / 2, floorY - 0.015, z], platX1 - platX0, 0.04, shade(PAL.woodWeathered, -0.15));
    b.box([0.2, 0.06, pl], [platX1 - 0.1, floorY - 0.01, 0], PAL.paintWhite); // edge line
    m.collider([(platX0 + platX1) / 2, (floorY - 0.02) / 2, 0], [platX1 - platX0, floorY - 0.02, pl], 'floor');
    const cartX = platX0 + 1.4;
    boxF(b, [1.0, 0.1, 2.0], [cartX, floorY + 0.5, 8.0], PAL.woodWarm);
    for (const dz of [-0.7, 0.7]) b.prism(0.25 / Math.cos(Math.PI / 8), 0.08, 8, [cartX - 0.5, floorY + 0.25, 8 + dz], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    for (const dz of [-0.7, 0.7]) b.prism(0.25 / Math.cos(Math.PI / 8), 0.08, 8, [cartX + 0.5, floorY + 0.25, 8 + dz], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    boxF(b, [0.6, 0.5, 0.8], [cartX, floorY + 0.8, 8.2], PAL.leather, ['-y']);
    m.collider([cartX, floorY + 0.5, 8.0], [1.0, 1.0, 2.0], 'cover_low');
    cylY(b, 0.06, 3.0, [platX1 - 0.4, floorY + 1.5, -9], PAL.ironDark, 6);
    lamp(b, platX1 - 0.4, floorY + 3.1, -9);
    m.anchor('platform', [(platX0 + platX1) / 2, floorY, 0]);
    m.anchor('stationmaster', [platX1 - 0.8, floorY, -2], [0, -Math.PI / 2, 0]);
    m.add(b.build('depot'));
    return m.finish({
      kind: 'depot', material: 'wood',
      station_name: name,
      footprint_m: [round3(platX1 + W / 2), pl],
      floor_y_m: floorY,
      track_x_m: round3(trackX),
      rail_head_y_m: TRACK_RAIL_Y,
      rooms: ['waiting room', 'ticket office', 'freight room'],
      seats: n - 1,
      interior: true,
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Platform generator with canopy
// ---------------------------------------------------------------------------------------------
export const platform: KitEntry<{ length: number; canopy: boolean; width: number }> = {
  id: 'rail_platform',
  name: 'Platform with canopy (generator: length)',
  category: 'rail/structure',
  tags: ['station', 'generator', 'walkable'],
  variants: [
    { id: 'open', name: 'No canopy', options: { canopy: false } },
    { id: 'long', name: '60 m', options: { length: 60 } },
  ],
  build(o = {}) {
    const L = o.length ?? 30;
    const w = o.width ?? 3.6;
    const m = new ModelBuilder('rail_platform');
    const b = new PartBuilder();
    const top = TRACK_RAIL_Y;
    boxF(b, [w, top, L], [0, top / 2, 0], PAL.woodWeathered, ['-y'], [shade(PAL.woodWeathered, -0.3), shade(PAL.woodWeathered, -0.3)]);
    for (let z = -L / 2 + 0.8; z < L / 2; z += 1.6) panel(b, 'y', 1, [0, top + 0.004, z], w, 0.04, shade(PAL.woodWeathered, -0.15));
    b.box([0.2, 0.02, L], [w / 2 - 0.1, top + 0.01, 0], PAL.paintWhite);
    m.collider([0, top / 2, 0], [w, top, L], 'floor');
    // steps down at the far end, and a ramp at the near end
    b.wedge([w, top, 1.8], [0, top / 2, L / 2 + 0.9], PAL.woodWeathered, { rot: [0, Math.PI, 0] });
    let canopyTop = top;
    if (o.canopy ?? true) {
      const postX = -w / 2 + 0.5;
      const ch = 3.3;
      for (let z = -L / 2 + 2; z <= L / 2 - 1.9; z += 4) {
        cylY(b, 0.09, ch, [postX, top + ch / 2, z], PAL.paintGreen, 6);
        bar(b, [postX, top + ch - 0.7, z], [postX + 1.0, top + ch, z], 0.08, PAL.paintGreen);
        bar(b, [postX, top + ch - 0.7, z], [postX - 0.8, top + ch, z], 0.08, PAL.paintGreen);
        m.collider([postX, top + ch / 2, z], [0.2, ch, 0.2], 'prop');
      }
      // butterfly canopy: two slopes draining to the middle, with a fretted valance
      const rw = w + 0.4;
      for (const s of [-1, 1]) {
        b.box([rw / 2 + 0.1, 0.08, L - 1], [postX + (s * rw) / 4, top + ch + 0.12 + 0.08, 0], PAL.tinRoof, { rot: [0, 0, s * 0.12], faceColors: [undefined, undefined, undefined, PAL.woodWarm] });
        const vx = postX + s * (rw / 2);
        for (let z = -L / 2 + 0.75; z < L / 2 - 0.5; z += 0.5) {
          triN(b, [vx, top + ch + 0.25, z - 0.25], [vx, top + ch + 0.25, z + 0.25], [vx, top + ch - 0.05, z], PAL.paintCream, [s, 0, 0]);
          triN(b, [vx - s * 0.01, top + ch + 0.25, z - 0.25], [vx - s * 0.01, top + ch + 0.25, z + 0.25], [vx - s * 0.01, top + ch - 0.05, z], PAL.paintCream, [-s, 0, 0]);
        }
      }
      m.collider([postX, top + ch + 0.25, 0], [rw, 0.3, L - 1], 'roof');
      canopyTop = top + ch + 0.4;
      // benches and a hanging lamp every other bay
      for (let z = -L / 2 + 4; z <= L / 2 - 4; z += 8) {
        boxF(b, [0.5, 0.45, 1.8], [postX - 0.05, top + 0.225, z], PAL.woodWarm, ['-y']);
        boxF(b, [0.08, 0.45, 1.8], [postX - 0.28, top + 0.65, z], PAL.woodWarm, ['-y']);
        m.collider([postX - 0.05, top + 0.4, z], [0.5, 0.8, 1.8], 'cover_low');
        lamp(b, postX + 0.6, top + ch - 0.4, z + 2);
      }
    }
    m.anchor('platform_start', [0, top, L / 2]);
    m.anchor('platform_end', [0, top, -L / 2]);
    m.add(b.build('platform'));
    return m.finish({ kind: 'platform', material: 'wood', length_m: L, width_m: w, top_y_m: top, track_x_m: round3(w / 2 + 1.65), rail_head_y_m: TRACK_RAIL_Y, canopy_top_y_m: round3(canopyTop) });
  },
};

// ---------------------------------------------------------------------------------------------
// Water tower
// ---------------------------------------------------------------------------------------------
export const waterTower: KitEntry<{ spoutLowered: number }> = {
  id: 'rail_water_tower',
  name: 'Water tower with swinging spout',
  category: 'rail/structure',
  tags: ['water', 'interactive'],
  variants: [{ id: 'filling', name: 'Spout lowered', options: { spoutLowered: 1 } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_water_tower');
    const b = new PartBuilder();
    const R = 2.6;
    const legH = 6.0;
    const tankH = 3.6;
    const wood = PAL.woodWarm;
    const dark = shade(wood, -0.3);
    // six legs on stone footings with bracing
    const legs: [number, number][] = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      legs.push([Math.sin(a) * (R - 0.4), Math.cos(a) * (R - 0.4)]);
    }
    for (const [x, z] of legs) {
      boxF(b, [0.6, 0.4, 0.6], [x * 1.12, 0.2, z * 1.12], PAL.stoneGrey, ['-y']);
      bar(b, [x * 1.12, 0.4, z * 1.12], [x, legH, z], 0.3, dark);
    }
    for (let k = 0; k < 6; k++) {
      const [x0, z0] = legs[k]!;
      const [x1, z1] = legs[(k + 1) % 6]!;
      const f = 1.06;
      bar(b, [x0 * f, 1.0, z0 * f], [x1, legH - 0.6, z1], 0.1, dark);
      bar(b, [x0 * 1.03, legH * 0.5, z0 * 1.03], [x1 * 1.03, legH * 0.5, z1 * 1.03], 0.12, dark);
      m.collider([x0, legH / 2, z0], [0.4, legH, 0.4], 'prop');
    }
    // deck with a walkway rim and railing
    b.prism((R + 0.7) / Math.cos(Math.PI / 12), 0.25, 12, [0, legH + 0.125, 0], PAL.woodWeathered);
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI * 2;
      const a1 = ((k + 1) / 12) * Math.PI * 2;
      const r = R + 0.62;
      bar(b, [Math.sin(a0) * r, legH + 1.2, Math.cos(a0) * r], [Math.sin(a1) * r, legH + 1.2, Math.cos(a1) * r], 0.05, dark);
      b.box([0.06, 0.95, 0.06], [Math.sin(a0) * r, legH + 0.72, Math.cos(a0) * r], dark);
    }
    m.collider([0, legH + 0.125, 0], [(R + 0.7) * 2, 0.25, (R + 0.7) * 2], 'floor');
    // tank with hoops and a conical roof with a finial
    const ty = legH + 0.25 + tankH / 2;
    b.prism(R / Math.cos(Math.PI / 12), tankH, 12, [0, ty, 0], PAL.woodHoney, { radiusTop: (R - 0.1) / Math.cos(Math.PI / 12), capColor: RP.water });
    for (const y of [0.4, 1.4, 2.4, 3.3]) b.prism((R + 0.03 - y * 0.03) / Math.cos(Math.PI / 12), 0.08, 12, [0, legH + 0.25 + y, 0], PAL.ironDark);
    b.prism((R + 0.4) / Math.cos(Math.PI / 12), 1.6, 12, [0, legH + 0.25 + tankH + 0.8, 0], PAL.shingleRed, { radiusTop: 0.05, capColor: PAL.woodWarm });
    cylY(b, 0.08, 0.6, [0, legH + tankH + 2.1, 0], PAL.ironDark, 6);
    m.collider([0, ty, 0], [R * 1.8, tankH, R * 1.8], 'wall');
    // lettering on the tank, facing the track (+X)
    sideText(b, 'H.T.', 1, R - 0.02, ty + 0.3, 0, 0.7, PAL.paintWhite, 1.8);
    // spout (part): pivot on the tank side facing the track; raised by default, lowered to fill a tender
    const pivot: Vec3 = [R + 0.05, legH + 0.75, 0];
    const sp = new PartBuilder();
    const spLen = 3.4;
    sp.box([spLen, 0.36, 0.42], [spLen / 2, 0, 0], PAL.woodDark, { faceColors: [PAL.ironDark] });
    sp.box([0.4, 0.5, 0.5], [0.15, 0, 0], PAL.ironDark);
    sp.box([0.12, 0.6, 0.5], [spLen - 0.06, -0.2, 0], PAL.ironDark);
    const spout = m.part('spout', sp.build('spout'), pivot);
    const tipTarget = 3.4; // tender hatch top above the ground at the track
    const trackX = R + 1.95;
    const lowered = -Math.atan2(pivot[1] - tipTarget, trackX - pivot[0]);
    const raised = 1.25;
    const f = o.spoutLowered ?? 0;
    spout.rotation.z = raised + (lowered - raised) * f;
    m.anchor('spout_tip', [spLen, -0.4, 0], [0, 0, 0], spout);
    // counterweight chain and pull rope down to the ground
    b.box([0.05, legH - 1.5, 0.05], [R + 0.3, (legH + 1.5) / 2 + 0.2, 0.6], PAL.rope);
    b.box([0.3, 0.4, 0.3], [R + 0.3, legH * 0.5, 0.6], PAL.ironDark);
    m.anchor('pull_rope', [R + 0.8, 0, 0.6], [0, -Math.PI / 2, 0]);
    // ladder up a leg to the deck, then up the tank
    const lg = ladder(b, m, 'ladder_1', -R - 0.75, 0, 0, legH + 0.25, 'x-', PAL.ironDark, 0.45, 0.05);
    const lg2 = ladder(b, m, 'ladder_2', -R - 0.05, 0.8, legH + 0.25, legH + tankH + 0.4, 'x-', PAL.ironDark, 0.45, 0.05);
    m.add(b.build('water_tower'));
    return m.finish({
      kind: 'water_tower', material: 'wood',
      track_x_m: round3(trackX),
      rail_head_y_m: TRACK_RAIL_Y,
      capacity_l: 75000,
      spout: { part: 'spout', axis: 'z', raised_rad: raised, lowered_rad: round3(lowered) },
      ladders: [lg, lg2],
      height_m: round3(legH + tankH + 2.4),
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Water column (standpipe)
// ---------------------------------------------------------------------------------------------
export const waterColumn: KitEntry<{ armRad: number }> = {
  id: 'rail_water_column',
  name: 'Water column (standpipe with swing arm)',
  category: 'rail/structure',
  tags: ['water', 'interactive'],
  variants: [{ id: 'over_track', name: 'Arm swung over the track', options: { armRad: -Math.PI / 2 } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_water_column');
    const b = new PartBuilder();
    const iron = 0x3d4a52;
    boxF(b, [1.0, 0.3, 1.0], [0, 0.15, 0], PAL.stoneGrey, ['-y']);
    cylY(b, 0.22, 3.6, [0, 2.1, 0], iron, 10);
    cylY(b, 0.3, 0.3, [0, 0.45, 0], iron, 10);
    cylY(b, 0.28, 0.2, [0, 3.95, 0], PAL.brass, 10);
    // valve wheel on the side
    cylZ(b, 0.25, 0.04, [0, 1.1, 0.32], PAL.signRed, 8);
    // swing arm (part) rotating about the column's axis; arm points toward +Z when stowed
    const arm = new PartBuilder();
    arm.box([0.32, 0.32, 3.0], [0, 0, 1.5], iron);
    arm.box([0.4, 0.4, 0.4], [0, 0, 0], PAL.brass);
    arm.box([0.34, 0.9, 0.34], [0, -0.55, 2.9], PAL.leatherDark); // leather hose bag
    arm.box([0.36, 0.06, 0.36], [0, -1.0, 2.9], PAL.brass);
    const ap = m.part('arm', arm.build('arm'), [0, 4.2, 0]);
    ap.rotation.y = o.armRad ?? 0;
    m.anchor('hose', [0, -1.05, 2.9], [0, 0, 0], ap);
    // a drip of a sign
    signBoard(b, 'WATER', [0, 2.2, -0.26], 'z-', 0.9, 0.3, PAL.paintCream, PAL.paintBlue);
    m.collider([0, 2.0, 0], [0.5, 4.0, 0.5], 'cover_high');
    m.add(b.build('water_column'));
    return m.finish({ kind: 'water_column', material: 'metal', track_x_m: 2.9, rail_head_y_m: TRACK_RAIL_Y, arm: { part: 'arm', axis: 'y', over_track_rad: round3(-Math.PI / 2) }, note: 'stand with the track along Z at x = +2.9 m; swing the arm by -PI/2 to reach it' });
  },
};

// ---------------------------------------------------------------------------------------------
// Coaling stage
// ---------------------------------------------------------------------------------------------
export const coalingStage: KitEntry<{ chutesDown: number }> = {
  id: 'rail_coaling_stage',
  name: 'Coaling stage (elevated bins with chutes)',
  category: 'rail/structure',
  tags: ['fuel', 'interactive', 'walkable'],
  variants: [{ id: 'coaling', name: 'Chutes lowered', options: { chutesDown: 1 } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_coaling_stage');
    const b = new PartBuilder();
    const L = 12;
    const W = 5;
    const deckY = 4.6;
    const wood = PAL.woodWeathered;
    const dark = shade(wood, -0.3);
    for (let z = -L / 2 + 0.3; z <= L / 2; z += 2.85) {
      for (const x of [-W / 2 + 0.2, 0, W / 2 - 0.2]) {
        boxF(b, [0.3, deckY, 0.3], [x, deckY / 2, z], dark, ['-y', '+y']);
        m.collider([x, deckY / 2, z], [0.3, deckY, 0.3], 'prop');
      }
      bar(b, [-W / 2 + 0.2, 0.5, z], [W / 2 - 0.2, deckY - 0.4, z], 0.12, dark);
    }
    boxF(b, [W + 0.4, 0.3, L + 0.4], [0, deckY + 0.15, 0], wood, [], [undefined, undefined, PAL.woodGrey]);
    m.collider([0, deckY + 0.15, 0], [W + 0.4, 0.3, L + 0.4], 'floor');
    // coal bins along the trackside edge (+X), each with a hinged chute (part)
    const chuteNames: string[] = [];
    for (const [i, z] of [-3.6, 0, 3.6].entries()) {
      const bx = W / 2 - 0.9;
      boxF(b, [1.6, 1.3, 3.0], [bx, deckY + 0.3 + 0.65, z], PAL.woodDark, ['-y'], [undefined, undefined, PAL.coal]);
      b.gable([2.6, 0.4, 1.4], [bx, deckY + 1.6 + 0.2, z], PAL.coal, { rot: [0, Math.PI / 2, 0] });
      m.collider([bx, deckY + 0.95, z], [1.6, 1.3, 3.0], 'cover_high');
      const ch = new PartBuilder();
      ch.box([2.2, 0.08, 1.2], [1.1, 0, 0], PAL.iron);
      for (const s of [-1, 1]) ch.box([2.2, 0.3, 0.06], [1.1, 0.15, s * 0.6], PAL.iron);
      const name = `chute_${i + 1}`;
      const part = m.part(name, ch.build(name), [W / 2 + 0.2, deckY + 0.6, z]);
      part.rotation.z = 0.9 - (o.chutesDown ?? 0) * 1.35;
      chuteNames.push(name);
    }
    // a coal cart and a shovel on the deck
    boxF(b, [1.0, 0.6, 1.4], [-1.2, deckY + 0.6, 1.5], PAL.iron, ['-y'], [undefined, undefined, PAL.coal]);
    b.box([0.05, 0.05, 1.2], [-1.2, deckY + 0.45, -1.0], PAL.woodPale, { rot: [0.3, 0.4, 0] });
    // stairs up the far side
    for (let k = 0; k < 15; k++) boxF(b, [1.0, 0.06, 0.32], [-W / 2 - 0.6, 0.3 + k * 0.3, L / 2 - 0.4 - k * 0.3], PAL.woodGrey, []);
    bar(b, [-W / 2 - 1.1, 1.3, L / 2 - 0.4], [-W / 2 - 1.1, deckY + 1.0, L / 2 - 0.4 - 4.5], 0.06, dark);
    m.collider([-W / 2 - 0.6, deckY / 2, L / 2 - 2.6], [1.0, deckY, 4.6], 'stairs');
    m.anchor('stairs_foot', [-W / 2 - 0.6, 0, L / 2 + 0.3], [0, Math.PI, 0]);
    railing(b, [-W / 2, -L / 2], [-W / 2, L / 2 - 4.8], deckY + 0.3, 1.0, 4, dark);
    m.add(b.build('coaling_stage'));
    return m.finish({ kind: 'coaling_stage', material: 'wood', track_x_m: round3(W / 2 + 2.0), rail_head_y_m: TRACK_RAIL_Y, deck_y_m: deckY + 0.3, chutes: chuteNames, chute_axis: 'z', chute_lowered_rad: -0.45 });
  },
};

// ---------------------------------------------------------------------------------------------
// Sand house
// ---------------------------------------------------------------------------------------------
export const sandHouse: KitEntry<Record<string, never>> = {
  id: 'rail_sand_house',
  name: 'Sand house (drying stove, elevated bin, spout)',
  category: 'rail/structure',
  tags: ['fuel', 'building'],
  build() {
    const m = new ModelBuilder('rail_sand_house');
    const b = new PartBuilder();
    const W = 4.5;
    const D = 5.5;
    boxF(b, [W, 0.2, D], [0, 0.1, 0], PAL.stoneGrey, ['-y']);
    walls(b, m, {
      w: W,
      d: D,
      h: 3.0,
      floorY: 0.2,
      color: PAL.brickRed,
      trim: PAL.stoneLight,
      inner: PAL.brickBrown,
      openings: [
        { side: '-z', at: 0, w: 1.1, y0: 0, y1: 2.2, kind: 'door', part: 'door' },
        { side: '-x', at: 0, w: 0.8, y0: 1.0, y1: 2.0, kind: 'window' },
      ],
    });
    gableRoof(b, m, W, D, 3.2, 1.3, PAL.slate, 'z', 0.35, 0.3, PAL.brickRed);
    boxF(b, [0.5, 1.8, 0.5], [-1.0, 4.3, 1.5], PAL.brickBrown, ['-y']);
    // sand drying stove inside and a heap of sand
    cylY(b, 0.35, 1.0, [-1.2, 0.7, 1.4], PAL.ironDark, 8);
    b.gable([2.0, 0.6, 1.6], [0.8, 0.5, 1.2], 0xd9c48a, { rot: [0, Math.PI / 2, 0] });
    // elevated sand bin on posts by the track (+X) with a hinged spout (part)
    const bx = W / 2 + 1.3;
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) boxF(b, [0.2, 4.0, 0.2], [bx + dx, 2.0, dz], PAL.woodDark, ['-y']);
    b.prism(0.9 / Math.cos(Math.PI / 8), 1.3, 8, [bx, 4.65, 0], PAL.iron, { capColor: 0xd9c48a });
    b.prism(0.15, 0.9, 8, [bx, 3.55, 0], PAL.iron, { radiusTop: 0.9 / Math.cos(Math.PI / 8) });
    const sp = new PartBuilder();
    sp.box([1.6, 0.14, 0.14], [0.8, 0, 0], PAL.iron);
    sp.box([0.16, 0.3, 0.16], [1.6, -0.12, 0], PAL.iron);
    const spout = m.part('sand_spout', sp.build('sand_spout'), [bx, 3.1, 0]);
    spout.rotation.z = 0.7;
    m.anchor('sand_tip', [1.6, -0.3, 0], [0, 0, 0], spout);
    m.collider([bx, 2.0, 0], [1.2, 4.0, 1.2], 'prop');
    signBoard(b, 'SAND', [0, 2.9, -D / 2 - 0.05], 'z-', 1.4, 0.4);
    m.add(b.build('sand_house'));
    return m.finish({ kind: 'sand_house', material: 'brick', track_x_m: round3(bx + 1.8), rail_head_y_m: TRACK_RAIL_Y, spout: { part: 'sand_spout', axis: 'z', lowered_rad: -0.35 } });
  },
};

// ---------------------------------------------------------------------------------------------
// Section house (track crew cottage)
// ---------------------------------------------------------------------------------------------
export const sectionHouse: KitEntry<{ paint: number; cutaway: boolean }> = {
  id: 'rail_section_house',
  name: 'Section house (track crew cottage)',
  category: 'rail/structure',
  tags: ['building', 'interior'],
  variants: [{ id: 'cutaway', name: 'Cutaway', options: { cutaway: true } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const paint = o.paint ?? rng.pick([PAL.paintSage, PAL.paintMustard, PAL.woodRed]);
    const m = new ModelBuilder('rail_section_house');
    const b = new PartBuilder();
    const W = 6;
    const D = 8;
    const fy = 0.45;
    boxF(b, [W, fy, D], [0, fy / 2, 0], PAL.stoneGrey, ['-y'], [undefined, undefined, PAL.woodDark]);
    m.collider([0, fy / 2, 0], [W, fy, D], 'floor');
    walls(b, m, {
      w: W,
      d: D,
      h: 2.8,
      floorY: fy,
      color: paint,
      trim: PAL.paintWhite,
      battens: true,
      openings: [
        { side: '-z', at: 0.8, w: 1.0, y0: 0, y1: 2.2, kind: 'door', part: 'door' },
        { side: '-z', at: -1.6, w: 0.9, y0: 0.9, y1: 2.1, kind: 'window' },
        { side: '+x', at: -1.5, w: 0.9, y0: 0.9, y1: 2.1, kind: 'window' },
        { side: '+x', at: 1.8, w: 0.9, y0: 0.9, y1: 2.1, kind: 'window' },
        { side: '-x', at: 0, w: 0.9, y0: 0.9, y1: 2.1, kind: 'window' },
      ],
    });
    if (!o.cutaway) {
      gableRoof(b, m, W, D, fy + 2.8, 1.7, PAL.shingle, 'x', 0.45, 0.35, paint);
      boxF(b, [0.55, 2.4, 0.55], [1.8, fy + 3.6, 1.5], PAL.brickRed, ['-y']);
    }
    // porch along the front with posts and a lean-to roof
    boxF(b, [W, 0.12, 1.8], [0, fy - 0.06, -D / 2 - 0.9], PAL.woodWeathered, ['-y']);
    for (const x of [-W / 2 + 0.2, 0, W / 2 - 0.2]) b.box([0.12, 2.5, 0.12], [x, fy + 1.25, -D / 2 - 1.7], PAL.paintWhite);
    b.box([W + 0.4, 0.08, 2.1], [0, fy + 2.62, -D / 2 - 0.95], PAL.shingle, { rot: [-0.18, 0, 0] });
    m.collider([0, fy - 0.06, -D / 2 - 0.9], [W, 0.12, 1.8], 'floor');
    m.collider([0, fy + 2.65, -D / 2 - 0.95], [W + 0.4, 0.2, 2.1], 'roof');
    for (let k = 0; k < 3; k++) b.box([0.3, 0.2 + k * 0.0, 0.3], [-W / 2 - 0.4, 0.1, -D / 2 - 0.6 + k * 0.35], PAL.woodGrey);
    // interior: four bunks, table, stove
    for (const [x, z] of [[-W / 2 + 0.55, 1.5], [-W / 2 + 0.55, 3.0]] as const) {
      boxF(b, [0.9, 0.45, 1.9], [x, fy + 0.225, z - 0.6], PAL.woodDark, ['-y'], [undefined, undefined, PAL.canvas]);
      b.box([0.9, 0.08, 1.9], [x, fy + 1.4, z - 0.6], PAL.canvas, { faceColors: [PAL.woodDark, PAL.woodDark] });
      m.collider([x, fy + 0.225, z - 0.6], [0.9, 0.45, 1.9], 'cover_low');
    }
    boxF(b, [1.2, 0.75, 0.9], [0.6, fy + 0.375, 0.6], PAL.woodWarm, ['-y']);
    m.collider([0.6, fy + 0.375, 0.6], [1.2, 0.75, 0.9], 'cover_low');
    cylY(b, 0.26, 0.9, [1.8, fy + 0.45, 1.5], PAL.ironDark, 8);
    for (let k = 0; k < 4; k++) m.anchor(`bunk_${k + 1}`, [-W / 2 + 0.55, fy + (k % 2 ? 1.5 : 0.5), (k < 2 ? 0.9 : 2.4)], [Math.PI / 2, 0, 0]);
    // tool rack outside: picks and spike mauls leaning on a rail
    b.box([0.1, 1.0, 2.0], [W / 2 + 0.3, fy + 0.5, -1.0], PAL.woodDark);
    for (let k = 0; k < 4; k++) bar(b, [W / 2 + 0.45, 0.05, -1.8 + k * 0.45], [W / 2 + 0.38, 1.2, -1.7 + k * 0.45], 0.05, PAL.woodPale);
    m.add(b.build('section_house'));
    return m.finish({ kind: 'section_house', material: 'wood', footprint_m: [W, D + 1.8], bunks: 4, interior: true });
  },
};

// ---------------------------------------------------------------------------------------------
// Semaphore signal
// ---------------------------------------------------------------------------------------------
export const semaphore: KitEntry<{ clear: boolean }> = {
  id: 'rail_signal_semaphore',
  name: 'Semaphore signal (arm as a part)',
  category: 'rail/structure',
  tags: ['signal', 'interactive'],
  variants: [{ id: 'clear', name: 'Arm lowered: proceed', options: { clear: true } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_signal_semaphore');
    const b = new PartBuilder();
    const H = 7.0;
    boxF(b, [0.8, 0.4, 0.8], [0, 0.2, 0], PAL.stoneGrey, ['-y']);
    b.prism(0.16, H, 6, [0, H / 2 + 0.4, 0], PAL.paintWhite, { radiusTop: 0.11 });
    cylY(b, 0.18, 0.3, [0, H + 0.55, 0], PAL.ironDark, 6, 0.02);
    // lamp box behind the spectacle, facing the approaching train (-Z)
    b.box([0.35, 0.4, 0.35], [0.2, H - 0.6, 0.2], PAL.ironDark);
    m.anchor('lamp', [0.2, H - 0.6, -0.05]);
    // arm (part): pivot on the post, arm sticks out toward +X, spectacle plate below the pivot
    const arm = new PartBuilder();
    arm.box([1.6, 0.3, 0.05], [0.95, 0, -0.05], PAL.signRed);
    arm.box([0.18, 0.31, 0.055], [1.4, 0, -0.05], PAL.paintWhite);
    arm.box([0.1, 0.8, 0.04], [0.15, -0.4, -0.05], PAL.ironDark);
    arm.prism(0.12, 0.03, 8, [0.2, -0.35, -0.08], PAL.signRed, { rot: [Math.PI / 2, 0, 0] });
    arm.prism(0.12, 0.03, 8, [0.2, -0.7, -0.08], 0x4f9a5a, { rot: [Math.PI / 2, 0, 0] });
    const ap = m.part('arm', arm.build('arm'), [0.05, H - 0.25, -0.1]);
    ap.rotation.z = o.clear ? -0.75 : 0;
    // ladder and a little platform for the lamp man
    const lg = ladder(b, m, 'ladder_1', 0, 0.12, 0.4, H - 0.9, 'z+', PAL.ironDark, 0.36, 0.08);
    b.box([0.8, 0.06, 0.7], [0.1, H - 0.95, 0.35], PAL.ironDark);
    // operating wire down the post
    b.box([0.03, H - 1.0, 0.03], [0.14, H / 2, -0.12], PAL.steel);
    m.collider([0, H / 2, 0], [0.4, H, 0.4], 'prop');
    m.add(b.build('semaphore'));
    return m.finish({ kind: 'semaphore', material: 'metal', arm: { part: 'arm', axis: 'z', stop_rad: 0, clear_rad: -0.75 }, track_x_m: -2.4, rail_head_y_m: TRACK_RAIL_Y, faces: 'the arm and lamp face -Z: trains approaching from -Z read it; stand it at x = -2.4 m left of the track', ladders: [lg] });
  },
};

// ---------------------------------------------------------------------------------------------
// Telegraph pole
// ---------------------------------------------------------------------------------------------
export const telegraphPole: KitEntry<{ crossarms: number; lean: number }> = {
  id: 'rail_telegraph_pole',
  name: 'Telegraph pole (wire anchors)',
  category: 'rail/structure',
  tags: ['prop', 'wire'],
  variants: [{ id: 'single', name: 'Single crossarm', options: { crossarms: 1 } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const arms = o.crossarms ?? 2;
    const lean = o.lean ?? rng.range(-0.03, 0.03);
    const m = new ModelBuilder('rail_telegraph_pole');
    const b = new PartBuilder();
    const H = 7.5;
    b.push([0, 0, 0], [lean, 0, lean * 0.5]);
    const leanG = new THREE.Group();
    leanG.rotation.set(lean, 0, lean * 0.5);
    m.root.add(leanG);
    b.prism(0.14, H, 6, [0, H / 2, 0], PAL.woodWeathered, { radiusTop: 0.1 });
    let wire = 1;
    for (let a = 0; a < arms; a++) {
      const y = H - 0.35 - a * 0.7;
      b.box([2.0, 0.12, 0.12], [0, y, 0], PAL.woodWeathered);
      bar(b, [-0.55, y - 0.05, 0.08], [0, y - 0.55, 0.08], 0.05, PAL.iron);
      bar(b, [0.55, y - 0.05, 0.08], [0, y - 0.55, 0.08], 0.05, PAL.iron);
      for (const x of [-0.85, -0.45, 0.45, 0.85]) {
        b.box([0.03, 0.12, 0.03], [x, y + 0.12, 0], PAL.woodDark);
        cylY(b, 0.05, 0.12, [x, y + 0.24, 0], 0x6fa58c, 6, 0.035);
        m.anchor(`wire_${wire++}`, [x, y + 0.3, 0], [0, 0, 0], leanG);
      }
    }
    b.pop();
    m.collider([0, H / 2, 0], [0.3, H, 0.3], 'prop');
    m.add(b.build('telegraph_pole'));
    return m.finish({ kind: 'telegraph_pole', material: 'wood', wires: wire - 1, spacing_m: 40, wire_rule: 'connect wire_n of one pole to wire_n of the next, sagging ~1% of the span' });
  },
};

// ---------------------------------------------------------------------------------------------
// Mail crane
// ---------------------------------------------------------------------------------------------
export const mailCrane: KitEntry<{ armsOut: number }> = {
  id: 'rail_mail_crane',
  name: 'Mail crane (pouch for non-stop pickup)',
  category: 'rail/structure',
  tags: ['prop', 'interactive', 'mail'],
  variants: [{ id: 'set', name: 'Pouch hung out for pickup', options: { armsOut: 1 } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_mail_crane');
    const b = new PartBuilder();
    const H = 4.2;
    boxF(b, [0.6, 0.3, 0.6], [0, 0.15, 0], PAL.stoneGrey, ['-y']);
    boxF(b, [0.22, H, 0.22], [0, H / 2 + 0.3, 0], PAL.woodWeathered, ['-y']);
    for (let k = 0; k < 8; k++) b.box([0.4, 0.04, 0.04], [0, 0.7 + k * 0.4, 0.13], PAL.iron); // steps
    const arms = new PartBuilder();
    const out = 0.95;
    for (const y of [H - 0.2, H - 1.9]) {
      arms.box([out, 0.08, 0.08], [out / 2, y, 0], PAL.iron);
      arms.box([0.06, 0.18, 0.06], [out, y - (y > H - 1 ? 0.12 : -0.12), 0], PAL.iron);
    }
    // the mail pouch strapped between the arm tips
    arms.box([0.42, 1.25, 0.3], [out, H - 1.05, 0], PAL.canvas);
    arms.box([0.44, 0.06, 0.32], [out, H - 0.8, 0], PAL.leatherDark);
    arms.box([0.44, 0.06, 0.32], [out, H - 1.3, 0], PAL.leatherDark);
    const ap = m.part('arms', arms.build('arms'), [0.1, 0.3, 0]);
    ap.rotation.z = (1 - (o.armsOut ?? 0)) * 1.4;
    m.anchor('pouch', [out, H - 1.05, 0], [0, 0, 0], ap);
    m.collider([0, H / 2 + 0.3, 0], [0.3, H, 0.3], 'prop');
    m.add(b.build('mail_crane'));
    return m.finish({ kind: 'mail_crane', material: 'wood', track_x_m: 2.25, rail_head_y_m: TRACK_RAIL_Y, arms: { part: 'arms', axis: 'z', stowed_rad: 1.4, set_rad: 0 } });
  },
};

// ---------------------------------------------------------------------------------------------
// Turntable and roundhouse
// ---------------------------------------------------------------------------------------------
export const TURNTABLE_R = 10.5;

export const turntable: KitEntry<{ bridgeRad: number; radius: number }> = {
  id: 'rail_turntable',
  name: 'Turntable (rotating bridge)',
  category: 'rail/structure',
  tags: ['interactive', 'track'],
  variants: [{ id: 'turned', name: 'Bridge turned 30 degrees', options: { bridgeRad: Math.PI / 6 } }],
  build(o = {}) {
    const R = o.radius ?? TURNTABLE_R;
    const m = new ModelBuilder('rail_turntable');
    const b = new PartBuilder();
    const pitY = -0.75;
    const cope = 0.32;
    const n = 20;
    // pit: inner wall ring, coping ring, floor disc, circular running rail
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2;
      const a1 = ((k + 1) / n) * Math.PI * 2;
      const p = (r: number, a: number, y: number): Vec3 => [Math.sin(a) * r, y, Math.cos(a) * r];
      const am = (a0 + a1) / 2;
      quadN(b, p(R, a0, pitY), p(R, a1, pitY), p(R, a1, cope), p(R, a0, cope), PAL.stoneGrey, [-Math.sin(am), 0, -Math.cos(am)]);
      quadN(b, p(R, a0, cope), p(R, a1, cope), p(R + 0.8, a1, cope), p(R + 0.8, a0, cope), PAL.stoneLight, [0, 1, 0]);
      quadN(b, p(R + 0.8, a0, cope), p(R + 0.8, a1, cope), p(R + 0.8, a1, 0), p(R + 0.8, a0, 0), PAL.stoneGrey, [Math.sin(am), 0, Math.cos(am)]);
      triN(b, [0, pitY, 0], p(R, a0, pitY), p(R, a1, pitY), 0x8a7f6c, [0, 1, 0]);
      quadN(b, p(R - 0.5, a0, pitY + 0.12), p(R - 0.5, a1, pitY + 0.12), p(R - 0.42, a1, pitY + 0.12), p(R - 0.42, a0, pitY + 0.12), RP.railSteel, [0, 1, 0]);
    }
    cylY(b, 0.9, 0.5, [0, pitY + 0.25, 0], PAL.stoneLight, 8);
    // approach track stub on the lead (+Z) side
    const lead = straightPath(6).map((p) => ({ ...p, z: p.z + R + 6.8 }));
    layTrack(b, lead, {});
    // the bridge (part): plate girders, ties, rails, end trucks and the armstrong push bars
    const br = new PartBuilder();
    const bl = R * 2 - 0.2;
    for (const s of [-1, 1]) {
      boxF(br, [0.3, 0.9, bl], [s * 1.1, -0.45 + 0.29 - 0.0, 0], 0x3d4650, []);
      br.box([0.5, 0.06, bl], [s * 1.1, 0.29 - 0.03, 0], 0x2d343c);
    }
    for (let k = 0; k < Math.floor(bl / 0.8); k++) boxF(br, [2.8, 0.16, 0.22], [0, 0.29 - 0.08 + 0.0, -bl / 2 + 0.4 + k * 0.8], RP.tie, ['-y']);
    for (const s of [-1, 1]) boxF(br, [0.075, 0.17, bl], [s * 0.7525, 0.29 + 0.085, 0], RP.railSteel, ['-y']);
    for (const e of [-1, 1]) {
      br.box([2.6, 0.3, 0.6], [0, pitY + 0.5 - 0.0, e * (bl / 2 - 0.4)], PAL.ironDark);
      bar(br, [1.4, 0.5, e * (bl / 2 - 0.2)], [2.8, 1.0, e * (bl / 2 + 0.6)], 0.12, PAL.woodDark);
      bar(br, [-1.4, 0.5, e * (bl / 2 - 0.2)], [-2.8, 1.0, e * (bl / 2 + 0.6)], 0.12, PAL.woodDark);
    }
    // operator's shanty-less version: a lever stand in the middle
    br.box([0.3, 1.0, 0.3], [1.6, 0.8, 0], PAL.iron);
    const bp = m.part('bridge', br.build('bridge'), [0, 0, 0]);
    bp.rotation.y = o.bridgeRad ?? 0;
    m.anchor('bridge_end_a', [0, TRACK_RAIL_Y, bl / 2], [0, Math.PI, 0], bp);
    m.anchor('bridge_end_b', [0, TRACK_RAIL_Y, -bl / 2], [0, 0, 0], bp);
    m.anchor('push_bar', [2.8, 0, bl / 2 + 0.9], [0, Math.PI, 0], bp);
    m.anchor('rail_lead', [0, TRACK_RAIL_Y, R + 6.8], [0, Math.PI, 0]);
    m.collider([0, (pitY + cope) / 2, 0], [R * 1.4, cope - pitY, R * 1.4], 'prop');
    m.add(b.build('turntable'));
    return m.finish({
      kind: 'turntable', material: 'metal',
      radius_m: R,
      bridge_length_m: round3(bl),
      pit_floor_y_m: pitY,
      rail_head_y_m: TRACK_RAIL_Y,
      bridge: { part: 'bridge', axis: 'y', note: 'stall k of a roundhouse is at bridge rotation = PI + roundhouse stall angle' },
      note: 'pit floor is below the formation; the terrain must be cut there',
    });
  },
};

export interface RoundhouseOptions {
  stalls: number;
  stallDeg: number;
  depth: number;
  doorsOpen: number;
}

export const roundhouse: KitEntry<RoundhouseOptions> = {
  id: 'rail_roundhouse',
  name: 'Roundhouse section (generator: stalls)',
  category: 'rail/structure',
  tags: ['building', 'generator', 'interior'],
  variants: [
    { id: 'five', name: 'Five stalls', options: { stalls: 5 } },
    { id: 'open', name: 'Doors open', options: { doorsOpen: 1 } },
  ],
  build(o = {}) {
    const N = o.stalls ?? 3;
    const deg = o.stallDeg ?? 9;
    const dA = (deg * Math.PI) / 180;
    const depth = o.depth ?? 24;
    const R0 = TURNTABLE_R + 0.8 + 3.5; // front wall radius (apron between pit and doors)
    const R1 = R0 + depth;
    const hF = 6.2; // front wall height
    const hB = 4.6; // back wall height
    const brick = PAL.brickRed;
    const m = new ModelBuilder('rail_roundhouse');
    const b = new PartBuilder();
    const angles: number[] = [];
    // stalls fan around -Z (the turntable sits at the origin)
    const pt = (r: number, a: number, y: number): Vec3 => [Math.sin(a) * r, y, -Math.cos(a) * r];
    for (let k = 0; k < N; k++) {
      const ac = (k - (N - 1) / 2) * dA;
      angles.push(ac);
      const a0 = ac - dA / 2;
      const a1 = ac + dA / 2;
      // track into the stall and an inspection pit
      const tp = straightPath(depth + 2.5).map((p) => ({ ...p, x: Math.sin(ac) * (R0 - 3.5 + p.s), z: -Math.cos(ac) * (R0 - 3.5 + p.s), h: ac }));
      layTrack(b, tp, { caps: false });
      const pc0 = pt(R0 + 2, ac, 0.3);
      const pc1 = pt(R1 - 3, ac, 0.3);
      quadN(b, [pc0[0] - Math.cos(ac) * 0.5, 0.3, pc0[2] - Math.sin(ac) * 0.5], [pc0[0] + Math.cos(ac) * 0.5, 0.3, pc0[2] + Math.sin(ac) * 0.5], [pc1[0] + Math.cos(ac) * 0.5, 0.3, pc1[2] + Math.sin(ac) * 0.5], [pc1[0] - Math.cos(ac) * 0.5, 0.3, pc1[2] - Math.sin(ac) * 0.5], 0x2a2724, [0, 1, 0]);
      // back wall segment with a window
      const bA = pt(R1, a0, 0);
      const bB = pt(R1, a1, 0);
      const nB: Vec3 = [Math.sin(ac), 0, -Math.cos(ac)];
      quadN(b, bA, bB, [bB[0], hB, bB[2]], [bA[0], hB, bA[2]], brick, nB);
      quadN(b, [bA[0] - nB[0] * 0.3, 0, bA[2] - nB[2] * 0.3], [bB[0] - nB[0] * 0.3, 0, bB[2] - nB[2] * 0.3], [bB[0] - nB[0] * 0.3, hB, bB[2] - nB[2] * 0.3], [bA[0] - nB[0] * 0.3, hB, bA[2] - nB[2] * 0.3], PAL.brickBrown, [-nB[0], 0, -nB[2]]);
      const wc = pt(R1 + 0.01, ac, 2.6);
      const tw: Vec3 = [Math.cos(ac), 0, Math.sin(ac)];
      quadN(b, [wc[0] - tw[0] * 0.9, 1.6, wc[2] - tw[2] * 0.9], [wc[0] + tw[0] * 0.9, 1.6, wc[2] + tw[2] * 0.9], [wc[0] + tw[0] * 0.9, 3.6, wc[2] + tw[2] * 0.9], [wc[0] - tw[0] * 0.9, 3.6, wc[2] - tw[2] * 0.9], PAL.glassDark, nB);
      const cb: Vec3 = pt(R1 - 0.15, ac, hB / 2);
      m.collider(cb, [R1 * dA, hB, 0.3], 'wall', -ac);
      // roof slab: slopes from the front wall down to the back wall
      const f0 = pt(R0 - 0.6, a0, hF + 0.3);
      const f1 = pt(R0 - 0.6, a1, hF + 0.3);
      const r0 = pt(R1 + 0.5, a0, hB);
      const r1 = pt(R1 + 0.5, a1, hB);
      quadN(b, f0, f1, r1, r0, PAL.slate, [0, 1, 0]);
      quadN(b, f0, r0, r1, f1, PAL.woodWarm, [0, -1, 0]);
      const rc = pt((R0 + R1) / 2, ac, (hF + hB) / 2 + 0.2);
      m.collider(rc, [((R0 + R1) / 2) * dA, 0.4, depth], 'roof', -ac);
      // smoke jack over the stall
      const sj = pt(R0 + 4, ac, hF + 0.6);
      b.box([0.8, 1.6, 0.8], [sj[0], sj[1], sj[2]], PAL.ironDark, { rot: [0, -ac, 0] });
      b.box([1.1, 0.1, 1.1], [sj[0], sj[1] + 0.85, sj[2]], PAL.ironDark, { rot: [0, -ac, 0] });
      // front: big doors (parts), hinged at the stall's posts, opening outward
      const dw = R0 * dA / 2 - 0.25;
      for (const side of [-1, 1] as const) {
        const hingeA = ac + side * (dA / 2 - 0.25 / R0);
        const hp = pt(R0, hingeA, 0);
        const dp = new PartBuilder();
        dp.box([dw, 5.0, 0.12], [-side * dw / 2, 2.5, 0], PAL.woodRed);
        bar(dp, [-side * 0.1, 0.2, 0.07], [-side * (dw - 0.1), 4.8, 0.07], 0.12, PAL.paintCream);
        dp.box([dw, 0.12, 0.14], [-side * dw / 2, 2.5, 0], PAL.paintCream);
        const name = `door_${k + 1}_${side < 0 ? 'l' : 'r'}`;
        const part = m.part(name, dp.build(name), hp);
        part.rotation.y = -ac + side * (o.doorsOpen ?? 0) * 1.6;
      }
      // brick over the door head
      const hA = pt(R0, a0, 5.0);
      const hBp = pt(R0, a1, 5.0);
      quadN(b, hA, hBp, [hBp[0], hF, hBp[2]], [hA[0], hF, hA[2]], brick, [-Math.sin(ac), 0, Math.cos(ac)]);
      m.anchor(`stall_${k + 1}`, pt(R0 + 1.5, ac, TRACK_RAIL_Y), [0, -ac, 0]);
    }
    // posts at every stall boundary and the two solid end walls
    for (let k = 0; k <= N; k++) {
      const a = (k - N / 2) * dA;
      const p = pt(R0, a, hF / 2);
      b.box([0.6, hF, 0.6], p, brick, { rot: [0, -a, 0] });
      m.collider(p, [0.6, hF, 0.6], 'wall', -a);
      if (k === 0 || k === N) {
        const s = k === 0 ? -1 : 1;
        const mid = pt((R0 + R1) / 2, a, 0);
        const n: Vec3 = [s * Math.cos(a), 0, s * Math.sin(a)];
        const A = pt(R0, a, 0);
        const B = pt(R1, a, 0);
        quadN(b, A, B, [B[0], hB, B[2]], [A[0], hF, A[2]], brick, n);
        quadN(b, [A[0] - n[0] * 0.3, 0, A[2] - n[2] * 0.3], [B[0] - n[0] * 0.3, 0, B[2] - n[2] * 0.3], [B[0] - n[0] * 0.3, hB, B[2] - n[2] * 0.3], [A[0] - n[0] * 0.3, hF, A[2] - n[2] * 0.3], PAL.brickBrown, [-n[0], 0, -n[2]]);
        m.collider([mid[0], (hF + hB) / 4, mid[2]], [0.3, (hF + hB) / 2, depth], 'wall', -a);
      }
    }
    // name over the middle stall
    const mc = pt(R0 - 0.05, 0, 5.6);
    b.push(mc, [0, Math.PI, 0]);
    b.box([4.6, 0.6, 0.06], [0, 0, 0], PAL.paintCream);
    drawTextLite(b, 'ENGINE HOUSE', { height: 0.32, center: [0, 0, 0.035], color: PAL.ink, facing: 'back', maxWidth: 4.3 });
    b.pop();
    m.add(b.build('roundhouse'));
    return m.finish({
      kind: 'roundhouse', material: 'brick',
      stalls: N,
      stall_angle_deg: deg,
      stall_angles_rad: angles.map(round3),
      front_radius_m: round3(R0),
      depth_m: depth,
      rail_head_y_m: TRACK_RAIL_Y,
      origin: 'turntable centre: place rail_turntable at this origin',
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Engine shed
// ---------------------------------------------------------------------------------------------
export const engineShed: KitEntry<{ length: number; doorsOpen: number; cutaway: boolean }> = {
  id: 'rail_engine_shed',
  name: 'Engine shed (single track, smoke monitor)',
  category: 'rail/structure',
  tags: ['building', 'interior', 'generator'],
  variants: [
    { id: 'open', name: 'Doors open', options: { doorsOpen: 1 } },
    { id: 'cutaway', name: 'Cutaway', options: { cutaway: true, doorsOpen: 1 } },
  ],
  build(o = {}) {
    const L = o.length ?? 28;
    const W = 7.5;
    const H = 6.0;
    const m = new ModelBuilder('rail_engine_shed');
    const b = new PartBuilder();
    const wood = PAL.woodRed;
    const ops: Opening[] = [];
    for (let z = -L / 2 + 3; z < L / 2 - 2; z += 4) {
      ops.push({ side: '+x', at: z, w: 1.4, y0: 2.2, y1: 4.2, kind: 'window' });
      ops.push({ side: '-x', at: z, w: 1.4, y0: 2.2, y1: 4.2, kind: 'window' });
    }
    ops.push({ side: '-z', at: 0, w: 5.0, y0: 0, y1: 5.4, kind: 'gap' });
    ops.push({ side: '+z', at: 2.5, w: 1.0, y0: 0, y1: 2.2, kind: 'door', part: 'door_back' });
    walls(b, m, { w: W, d: L, h: H, floorY: 0, color: wood, trim: PAL.paintCream, inner: shade(wood, -0.2), battens: true, openings: ops });
    // big front doors (parts), hinged on the jambs, swinging out
    for (const s of [-1, 1] as const) {
      const dp = new PartBuilder();
      dp.box([2.5, 5.3, 0.12], [-s * 1.25, 2.65, 0], shade(wood, -0.1));
      bar(dp, [-s * 0.1, 0.2, -0.07], [-s * 2.4, 5.1, -0.07], 0.14, PAL.paintCream);
      bar(dp, [-s * 2.4, 0.2, -0.07], [-s * 0.1, 5.1, -0.07], 0.14, PAL.paintCream);
      dp.box([2.5, 0.14, 0.14], [-s * 1.25, 2.65, -0.07], PAL.paintCream);
      const part = m.part(s < 0 ? 'door_l' : 'door_r', dp.build('door'), [s * 2.5, 0, -L / 2]);
      part.rotation.y = s * (o.doorsOpen ?? 0) * 1.7;
    }
    if (!o.cutaway) {
      gableRoof(b, m, W, L, H, 2.0, PAL.slate, 'z', 0.5, 0.4, wood, shade(wood, -0.3));
      // smoke monitor along the ridge with louvres
      boxF(b, [1.6, 0.9, L - 3], [0, H + 2.2, 0], PAL.woodDark, ['-y'], [PAL.ironDark, PAL.ironDark]);
      b.gable([L - 2.8, 0.45, 2.2], [0, H + 2.65 + 0.225, 0], PAL.slate, { rot: [0, Math.PI / 2, 0] });
      for (let z = -L / 2 + 4; z < L / 2 - 3; z += 6) {
        b.box([0.7, 1.4, 0.7], [0, H + 3.3, z], PAL.ironDark);
      }
    }
    // track, inspection pit, workbench, drums
    const tp = straightPath(L + 4).map((p) => ({ ...p, z: p.z + L / 2 + 2 }));
    layTrack(b, tp, { caps: true });
    quadN(b, [-0.5, 0.29, -L / 2 + 3], [0.5, 0.29, -L / 2 + 3], [0.5, 0.29, L / 2 - 4], [-0.5, 0.29, L / 2 - 4], 0x2a2724, [0, 1, 0]);
    boxF(b, [0.9, 0.9, 4.0], [-W / 2 + 0.6, 0.45, 4.0], PAL.woodDark, ['-y'], [undefined, undefined, PAL.woodPale]);
    b.box([0.3, 0.25, 0.4], [-W / 2 + 0.6, 1.02, 3.0], PAL.iron); // vise
    m.collider([-W / 2 + 0.6, 0.45, 4.0], [0.9, 0.9, 4.0], 'cover_low');
    for (const z of [7.5, 8.2]) {
      cylY(b, 0.3, 0.9, [W / 2 - 0.5, 0.45, z], 0x3d5a46, 8);
      m.collider([W / 2 - 0.5, 0.45, z], [0.6, 0.9, 0.6], 'cover_low');
    }
    signBoard(b, 'H.T. ENGINE SHED', [0, 5.75, -L / 2 - 0.1], 'z-', 4.8, 0.5);
    m.anchor('door_front', [0, TRACK_RAIL_Y, -L / 2 - 1.0], [0, 0, 0]);
    m.anchor('rail_start', [0, TRACK_RAIL_Y, L / 2 + 2], [0, Math.PI, 0]);
    m.anchor('rail_end', [0, TRACK_RAIL_Y, -L / 2 - 2], [0, 0, 0]);
    m.add(b.build('engine_shed'));
    return m.finish({ kind: 'engine_shed', material: 'wood', length_m: L, width_m: W, rail_head_y_m: TRACK_RAIL_Y, interior: true });
  },
};
