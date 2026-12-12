import { PAL, drawText, shade } from '../../core';
import type { PartBuilder, Vec3 } from '../../core';
import { bar, curve, dot, line, tubeZ } from './geom';
import type { YZ } from './geom';
import { IVORY, RUBY } from './look';
import type { Gun, Rig } from './rig';

/** A flat side area that can carry engraving: x is the face position (positive), both sides get it. */
export interface Panel {
  x: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  /** Only the +X side (1) or -X side (-1). Default both. */
  side?: 1 | -1;
  /** The main panel gets the nickname / crest. */
  main?: boolean;
}

/** Fine contrasting trim lines on the given panels, in the style chosen by options.engraving. */
export function engrave(g: Gun, pb: PartBuilder, panels: Panel[]): void {
  const style = g.o.engraving;
  if (style === 'none') return;
  const lineCol = style === 'gold_inlay' ? PAL.gold : g.paint.f.line;
  for (const p of panels) {
    const sides: (1 | -1)[] = p.side ? [p.side] : [1, -1];
    for (const s of sides) {
      const x = s * (p.x + 0.0006);
      const h = p.y1 - p.y0, L = p.z1 - p.z0;
      const wdt = Math.max(0.0009, Math.min(Math.abs(h), Math.abs(L)) * 0.07);
      const ln = (a: YZ, b: YZ, col = lineCol) => line(pb, x, s, a, b, wdt, col);
      const P = (u: number, v: number): YZ => [p.y0 + v * h, p.z0 + u * L];
      const border = () => {
        ln(P(0.04, 0.1), P(0.96, 0.1));
        ln(P(0.04, 0.9), P(0.96, 0.9));
      };
      const vine = (v: number, amp: number, n: number, curls: boolean, col = lineCol) => {
        for (let i = 0; i < n; i++) {
          const u0 = 0.08 + (i / n) * 0.84, u1 = 0.08 + ((i + 1) / n) * 0.84;
          const a = P(u0, v + Math.sin(i * 1.9) * amp), b = P(u1, v + Math.sin((i + 1) * 1.9) * amp);
          ln(a, b, col);
          if (curls && i % 2 === 0) {
            const c = P((u0 + u1) / 2, v + amp * 1.6), d = P(u0 + (u1 - u0) * 0.15, v + amp * 1.9);
            ln(b, c, col);
            ln(c, d, col);
          }
        }
      };
      if (style === 'scroll') {
        vine(0.5, 0.18, 4, true);
      } else if (style === 'presentation') {
        border();
        vine(0.5, 0.16, 5, true);
      } else if (style === 'gold_inlay') {
        border();
        vine(0.5, 0.12, 3, false);
      } else if (style === 'frontier') {
        // mountains, sun and a ground line
        ln(P(0.05, 0.15), P(0.95, 0.15));
        const peaks: [number, number][] = [[0.05, 0.2], [0.25, 0.7], [0.4, 0.35], [0.58, 0.8], [0.78, 0.3], [0.95, 0.5]];
        for (let i = 0; i < peaks.length - 1; i++) ln(P(...peaks[i]!), P(...peaks[i + 1]!));
        dot(pb, x, s, p.y0 + 0.78 * h, p.z0 + 0.86 * L, Math.min(Math.abs(h), Math.abs(L)) * 0.12, lineCol, 5);
      } else if (style === 'crest' || style === 'nickname') {
        border();
        if (p.main && s === 1) {
          if (style === 'crest') crest(pb, x, s, p.y0 + h / 2, p.z0 + L / 2, Math.min(Math.abs(h), Math.abs(L)) * 0.36, lineCol);
          else nicknameText(pb, g.o.nickname, x, p, lineCol);
        }
      }
    }
  }
}

/** A Certain Family Crest: a little shield with an H on it. Nobody would recognise it. Probably. */
export function crest(pb: PartBuilder, x: number, s: 1 | -1, y: number, z: number, r: number, col: number): void {
  dot(pb, x, s, y, z, r, PAL.gold, 6);
  const x2 = x + s * 0.0004;
  const w = r * 0.18;
  line(pb, x2, s, [y - r * 0.55, z - r * 0.35], [y + r * 0.55, z - r * 0.35], w, shade(col, -0.4));
  line(pb, x2, s, [y - r * 0.55, z + r * 0.35], [y + r * 0.55, z + r * 0.35], w, shade(col, -0.4));
  line(pb, x2, s, [y, z - r * 0.35], [y, z + r * 0.35], w, shade(col, -0.4));
}

function nicknameText(pb: PartBuilder, text: string, x: number, p: Panel, col: number): void {
  const h = Math.abs(p.y1 - p.y0) * 0.45;
  const L = Math.abs(p.z1 - p.z0) * 0.8;
  pb.push([x, (p.y0 + p.y1) / 2, (p.z0 + p.z1) / 2], [0, -Math.PI / 2, 0]);
  drawText(pb, text.slice(0, 10), { height: h, center: [0, 0, -0.0002], color: col, maxWidth: L });
  pb.pop();
}

/** Gems for the gaudiest pieces. */
export function gems(pb: PartBuilder, x: number, pts: [number, number][], r: number): void {
  for (const s of [1, -1] as const) for (const [y, z] of pts) dot(pb, s * x, s, y, z, r, RUBY, 6);
}

// ---------------------------------------------------------------- sights

export interface SightLine {
  front: Vec3;
  rear: Vec3;
}

/** sight_front, sight_rear and aim (2 cm behind the rear sight on the sight axis). */
export function sightAnchors(rig: Rig, s: SightLine, aimBack = 0.02): void {
  rig.anchor('sight_front', s.front);
  rig.anchor('sight_rear', s.rear);
  const d: Vec3 = [s.rear[0] - s.front[0], s.rear[1] - s.front[1], s.rear[2] - s.front[2]];
  const L = Math.hypot(...d) || 1;
  rig.anchor('aim', [s.rear[0] + (d[0] / L) * aimBack, s.rear[1] + (d[1] / L) * aimBack, s.rear[2] + (d[2] / L) * aimBack]);
}

export interface LongSightSpec {
  /** Top of the barrel at the front sight and at the rear sight. */
  barrelTopFront: number;
  barrelTopRear: number;
  frontZ: number;
  rearZ: number;
  /** Where a tang sight would stand (top of the wrist, behind the receiver). */
  tangY: number;
  tangZ: number;
  /** Height of the sight line above the bore for plain iron sights. */
  height: number;
  boreY: number;
  /** Receiver top for the scope mount. */
  mountY: number;
  mountZ: number;
  /** Rifles only: shotguns ignore express/tang/globe. */
  rifle: boolean;
}

/** Iron sights, target sights or a scope for a long gun. Returns the sight line. */
export function longSights(g: Gun, pb: PartBuilder, s: LongSightSpec): SightLine {
  const kind = g.o.sights;
  const blade = (z: number, top: number, base: number, role: string | number = 'trim') => {
    g.box(pb, [0.003, top - base, 0.012], [0, (top + base) / 2, z], role);
  };
  const notch = (z: number, top: number, base: number, role: string | number = 'trim') => {
    // two ears with a gap: a buckhorn/notch rear sight
    g.box(pb, [0.016, (top - base) * 0.55, 0.006], [0, base + (top - base) * 0.275, z], role);
    g.box(pb, [0.005, top - base, 0.006], [0.0055, (top + base) / 2, z], role);
    g.box(pb, [0.005, top - base, 0.006], [-0.0055, (top + base) / 2, z], role);
  };
  if (kind === 'scope_short' || kind === 'scope_long') return scope(g, pb, s, kind === 'scope_long');
  const sightY = s.boreY + s.height;
  if (s.rifle && (kind === 'tang' || kind === 'globe' || kind === 'plunkett')) {
    const ty = Math.max(sightY + 0.012, s.tangY + 0.04);
    // tang peep: a post with an eye disc
    g.box(pb, [0.005, ty - s.tangY, 0.006], [0, (ty + s.tangY) / 2 - 0.004, s.tangZ], 'trim');
    g.box(pb, [0.012, 0.012, 0.004], [0, ty, s.tangZ], kind === 'plunkett' ? 'brass' : 'trim');
    g.box(pb, [0.014, 0.008, 0.01], [0, s.tangY + 0.002, s.tangZ], 'trim');
    if (kind === 'globe') {
      // hooded globe front + spirit level
      g.box(pb, [0.004, ty - s.barrelTopFront - 0.008, 0.01], [0, (ty + s.barrelTopFront) / 2 - 0.004, s.frontZ], 'trim');
      tubeZ(pb, 0.008, s.frontZ - 0.012, s.frontZ + 0.012, 0, ty, 6, g.paint.c('trim'), { cap0: null, cap1: null });
      bar(pb, 0, ty + 0.009, s.frontZ + 0.016, s.frontZ + 0.03, 0.006, 0.005, PAL.glass);
    } else {
      blade(s.frontZ, ty, s.barrelTopFront - 0.002);
    }
    if (kind === 'plunkett') {
      // regulation sight with its inspection tag and stamp
      g.box(pb, [0.002, 0.03, 0.02], [0.009, ty - 0.022, s.tangZ - 0.004], PAL.paintCream);
      g.box(pb, [0.0025, 0.008, 0.008], [0.009, ty - 0.026, s.tangZ - 0.004], PAL.signRed);
    }
    return { front: [0, ty, s.frontZ], rear: [0, ty, s.tangZ] };
  }
  if (s.rifle && kind === 'express') {
    // standing block with three folding leaves on a quarter rib, bead front on a ramp
    g.bar(pb, 0, s.barrelTopRear + 0.003, s.rearZ - 0.03, s.rearZ + 0.02, 0.014, 0.006, 'trim');
    for (let i = 0; i < 3; i++) {
      const z = s.rearZ - 0.012 + i * 0.01;
      const top = sightY - i * 0.002;
      g.box(pb, [0.016, top - s.barrelTopRear - 0.004, 0.002], [0, (top + s.barrelTopRear + 0.004) / 2, z], i === 0 ? 'trim' : PAL.paintWhite);
    }
    g.box(pb, [0.006, sightY - s.barrelTopFront, 0.02], [0, (sightY + s.barrelTopFront) / 2, s.frontZ + 0.006], 'trim');
    g.box(pb, [0.005, 0.005, 0.005], [0, sightY - 0.0015, s.frontZ], IVORY);
    return { front: [0, sightY, s.frontZ], rear: [0, sightY, s.rearZ - 0.012] };
  }
  const bead = kind === 'bead';
  blade(s.frontZ, sightY, s.barrelTopFront - 0.002, bead ? 'trim' : 'trim');
  if (bead) g.box(pb, [0.005, 0.005, 0.005], [0, sightY, s.frontZ], PAL.gold);
  notch(s.rearZ, sightY, s.barrelTopRear - 0.002);
  return { front: [0, sightY, s.frontZ], rear: [0, sightY, s.rearZ] };
}

/** A brass-bodied tube scope on two ring mounts. Long = 8x fixed, short = 4x. */
export function scope(g: Gun, pb: PartBuilder, s: LongSightSpec, long: boolean): SightLine {
  const len = long ? 0.66 : 0.4;
  const r = 0.0105;
  const y = s.mountY + 0.026;
  const zRear = s.mountZ + (long ? 0.13 : 0.1);
  const zFront = zRear - len;
  const tubeCol = long ? PAL.brass : shade(PAL.gunBlue, -0.1);
  tubeZ(pb, r, zRear - 0.05, zFront + 0.05, 0, y, 8, g.paint.c(long ? 'brass' : 'trim'));
  tubeZ(pb, r * 1.35, zRear, zRear - 0.05, 0, y, 8, tubeCol, { cap0: PAL.glassDark });
  tubeZ(pb, r * 1.25, zFront + 0.05, zFront, 0, y, 8, tubeCol, { cap1: PAL.glass });
  // mounts
  for (const z of [s.mountZ + 0.02, s.mountZ - (long ? 0.4 : 0.22)]) {
    const base = z < s.mountZ ? s.barrelTopRear : s.mountY;
    g.box(pb, [0.012, y - base - r + 0.002, 0.014], [0, (y - r + base) / 2 + 0.001, z], 'trim');
    g.box(pb, [0.028, 0.006, 0.016], [0, y - r * 0.4, z], 'trim');
  }
  return { front: [0, y, zFront], rear: [0, y, zRear] };
}

/** A leather sling hanging between two points, with swivels. */
export function sling(g: Gun, pb: PartBuilder, a: Vec3, b: Vec3, sag = 0.09): void {
  const mid: YZ = [Math.min(a[1], b[1]) - sag, (a[2] + b[2]) / 2];
  const pts = curve([a[1], a[2]], mid, [b[1], b[2]], 4);
  g.chain(pb, pts, 0.02, 0.004, 'leather', -0.004);
}

export interface WrapRegion {
  /** Centre line of the region (a straight run along Z at height y). */
  y: number;
  z0: number;
  z1: number;
  hx: number;
  h: number;
}

/** Grip and wrist wraps: rawhide bands, laced leather sleeve, a silk ribbon bow, a lucky bandana. */
export function wrap(g: Gun, pb: PartBuilder, r: WrapRegion): void {
  const k = g.o.wrap;
  if (k === 'none') return;
  const n = k === 'leather' ? 1 : k === 'rawhide' || k === 'suede' ? 4 : 0;
  const len = r.z1 - r.z0;
  if (k === 'leather' || k === 'suede') {
    g.bar(pb, 0, r.y, r.z0, r.z1, r.hx * 2 + 0.004, r.h + 0.004, k === 'suede' ? 0x9a7656 : 'leather');
    for (let i = 0; i < 4; i++) for (const s of [1, -1] as const) {
      const z = r.z0 + (i + 0.5) * (len / 4);
      line(pb, s * (r.hx + 0.0026), s, [r.y - r.h * 0.2, z - 0.004], [r.y + r.h * 0.2, z + 0.004], 0.003, g.paint.c('leatherDark'));
    }
  } else if (n) {
    for (let i = 0; i < n; i++) {
      const z = r.z0 + (i + 0.5) * (len / n);
      g.bar(pb, 0, r.y, z - len / (n * 3.2), z + len / (n * 3.2), r.hx * 2 + 0.004, r.h + 0.004, PAL.canvas);
    }
  } else if (k === 'silk') {
    const z = (r.z0 + r.z1) / 2;
    g.bar(pb, 0, r.y, z - 0.004, z + 0.004, r.hx * 2 + 0.004, r.h + 0.004, PAL.velvet);
    const by = r.y - r.h / 2 - 0.004;
    pb.box([0.004, 0.012, 0.018], [r.hx + 0.003, by, z - 0.006], PAL.velvet, { rot: [0.6, 0, 0] });
    pb.box([0.004, 0.012, 0.018], [r.hx + 0.003, by, z + 0.006], PAL.velvet, { rot: [-0.6, 0, 0] });
    pb.box([0.003, 0.05, 0.006], [r.hx + 0.003, by - 0.025, z + 0.004], shade(PAL.velvet, 0.1), { rot: [0.25, 0, 0] });
  } else if (k === 'bandana') {
    const z = (r.z0 + r.z1) / 2;
    g.bar(pb, 0, r.y, z - 0.018, z + 0.018, r.hx * 2 + 0.005, r.h + 0.005, PAL.signRed);
    pb.box([0.004, 0.045, 0.03], [r.hx + 0.004, r.y - r.h / 2 - 0.018, z + 0.01], PAL.signRed, { rot: [0.35, 0, 0] });
    g.box(pb, [0.0045, 0.004, 0.004], [r.hx + 0.004, r.y, z - 0.008], PAL.paintWhite);
    g.box(pb, [0.0045, 0.004, 0.004], [r.hx + 0.004, r.y + 0.006, z + 0.008], PAL.paintWhite);
  }
}
