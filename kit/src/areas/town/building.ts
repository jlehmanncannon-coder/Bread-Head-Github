import { ModelBuilder, PAL, PartBuilder, Rng, hashString, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { resolveColors } from './colors';
import type { Colors, PaintChoice, WallStyle } from './colors';
import { Frame, boxF, decal, decalBack, decalUp, rectMinusHole } from './prim';
import { HAS_LEAF, PASSABLE, drawWall, treatMaterial } from './walls';
import type { Opening, OpeningKind } from './walls';

/** Options every town building accepts. All optional when calling build(). */
export interface TownOptions {
  /** Frontage along the street (X), metres. */
  width: number;
  /** Depth of the enclosed body (Z), metres. The porch and street strip are added in front. */
  depth: number;
  storeys: number;
  style: WallStyle;
  paint: PaintChoice;
  signText: string;
  /** Second, smaller line of lettering. Empty for none. */
  signSub: string;
  /** Build floors, furniture, counter, stairs so a fight can happen inside. */
  interior: boolean;
  /** Night: windows glow, lamps lit. */
  lit: boolean;
  /** Debug / dollhouse view: leave the roofs off so the interior shows from above. */
  cutaway?: boolean;
}

/** Layout numbers a building type chooses (not exposed as options). */
export interface Layout {
  /** Covered porch / boardwalk depth in front of the body (0 for none). */
  porch: number;
  /** Street strip in front of the boardwalk for steps, rails, troughs. Part of the footprint. */
  street: number;
  /** Ground floor level above the street (boardwalk height). */
  plinth: number;
  storeyH: number;
  thickness?: number;
}

export interface PartMotion {
  axis: 'x' | 'y' | 'z';
  /** Rotation (radians) of the part about its pivot when fully open / swung. */
  open_rad: number;
  /** Batwing doors swing both ways: use +/- open_rad. */
  swings_both?: boolean;
  /** Continuous spin (barber pole) in radians per second, or a free swing (bell). */
  spin_rad_s?: number;
  note?: string;
}

export interface DoorInfo {
  parts: string[];
  kind: OpeningKind;
  /** Centre of the doorway in model space, on the wall centre line. */
  center: Vec3;
  width: number;
  height: number;
  wall: Side;
}

export type Side = 'front' | 'back' | 'left' | 'right';

const THICK: Record<WallStyle, number> = { frontier_timber: 0.14, clapboard: 0.16, log: 0.28, hill_stone: 0.4 };

export const STOREY_H = 3.2;
export const DOOR_H = 2.15;

/** Merge defaults and caller options. Undefined values in `options` do not override. */
export function resolveOptions(defaults: TownOptions, options: Partial<TownOptions> = {}): TownOptions {
  const o = { ...defaults };
  for (const [k, v] of Object.entries(options)) if (v !== undefined) (o as Record<string, unknown>)[k] = v;
  o.storeys = Math.max(1, Math.round(o.storeys));
  o.width = Math.max(3, o.width);
  o.depth = Math.max(3, o.depth);
  return o;
}

/**
 * One building under construction. Holds the layout, colours, the static body PartBuilder,
 * and the ModelBuilder (parts, anchors, colliders). Feature functions in features.ts,
 * roofs.ts and interior.ts draw into it.
 *
 * Layout along Z (front is -Z, the street):
 *   zStreet (front edge of footprint) | street strip | zPorch (front edge of boardwalk) | porch | zF (front wall face) | body | zB (back wall face)
 */
export class TownBuilding {
  readonly m: ModelBuilder;
  readonly pb = new PartBuilder();
  readonly rng: Rng;
  readonly o: TownOptions;
  readonly col: Colors;
  readonly type: string;
  readonly W: number;
  readonly D: number;
  readonly P: number;
  readonly S: number;
  readonly T: number;
  readonly H: number;
  readonly FL: number;
  readonly t: number;
  readonly zStreet: number;
  readonly zPorch: number;
  readonly zF: number;
  readonly zB: number;
  readonly zc: number;
  /** Top of the side walls (eaves). */
  readonly Ht: number;
  /** 0 = pristine, 1 = falling apart. Drives a crooked sign, boarded windows, patches. */
  readonly wear: number;
  readonly frames: Record<Side, Frame>;
  readonly doors: DoorInfo[] = [];
  readonly motion: Record<string, PartMotion> = {};
  readonly meta: Record<string, unknown> = {};
  private boardedLeft = 1;
  /** Collider material of the ground floor ('wood', or 'dirt' for stables and forges). */
  floorMat = 'wood';
  /** Stair runs so far, for stairs_N_bottom / stairs_N_top anchors. */
  stairRuns = 0;
  /** Extra AI door records (interior doors such as cell doors): { anchor, width_m, leads }. */
  readonly doorMeta: { anchor: string; width_m: number; leads: 'outside' | 'room' | 'roof' | 'stairs' }[] = [];
  /** Highest point of any roof or false front so far, for anchors and sanity. */
  top = 0;
  signText: string;
  signSub: string;

  constructor(id: string, type: string, o: TownOptions, seed: number, layout: Layout) {
    this.o = o;
    this.type = type;
    this.rng = new Rng((seed * 2654435761) ^ hashString(id));
    this.m = new ModelBuilder(id);
    this.col = resolveColors(o.style, o.paint, o.lit, this.rng);
    this.wear = this.rng.fork('wear').next();
    this.W = o.width;
    this.D = o.depth;
    this.P = layout.porch;
    this.S = layout.street;
    this.T = this.D + this.P + this.S;
    this.H = layout.storeyH;
    this.FL = layout.plinth;
    this.t = layout.thickness ?? THICK[o.style];
    this.zStreet = -this.T / 2;
    this.zPorch = this.zStreet + this.S;
    this.zF = this.zPorch + this.P;
    this.zB = this.T / 2;
    this.zc = (this.zF + this.zB) / 2;
    this.Ht = this.FL + o.storeys * this.H;
    this.top = this.Ht;
    this.signText = o.signText;
    this.signSub = o.signSub;
    const t = this.t;
    this.frames = {
      front: new Frame([0, 0, this.zF + t / 2], 0),
      back: new Frame([0, 0, this.zB - t / 2], Math.PI),
      right: new Frame([this.W / 2 - t / 2, 0, this.zc], -Math.PI / 2),
      left: new Frame([-this.W / 2 + t / 2, 0, this.zc], Math.PI / 2),
    };
  }

  /** Floor level of storey k (0 = ground). */
  y(k: number): number {
    return this.FL + k * this.H;
  }

  /** Length of the wall on a side (front/back span full width; sides fit between them). */
  wallLength(side: Side): number {
    return side === 'front' || side === 'back' ? this.W : this.D - 2 * this.t;
  }

  /** Frame-local x on a side wall for a model-space z (or x for front/back). */
  along(side: Side, world: number): number {
    switch (side) {
      case 'front':
        return world;
      case 'back':
        return -world;
      case 'right':
        return world - this.zc;
      case 'left':
        return -(world - this.zc);
    }
  }

  /** Interior clear rectangle (inside the walls), model space. */
  get inside(): { x0: number; x1: number; z0: number; z1: number } {
    return { x0: -this.W / 2 + this.t, x1: this.W / 2 - this.t, z0: this.zF + this.t, z1: this.zB - this.t };
  }

  // ---------------------------------------------------------------- openings helpers

  door(x: number, kind: OpeningKind = 'door', w = 1.05, extra: Partial<Opening> = {}): Opening {
    const h = kind === 'big_door' ? 3.0 : kind === 'swing' ? DOOR_H + 0.1 : DOOR_H;
    return { kind, x, y: this.FL, w, h, ...extra };
  }

  window(x: number, storey: number, extra: Partial<Opening> = {}): Opening {
    const w = extra.w ?? 0.9;
    const h = extra.h ?? (storey === 0 ? 1.45 : 1.4);
    const sill = storey === 0 ? 0.85 : 0.9;
    let boarded = extra.boarded ?? false;
    if (extra.boarded === undefined && this.wear > 0.8 && this.boardedLeft > 0 && this.rng.fork('board' + x + storey).chance(0.25)) {
      boarded = true;
      this.boardedLeft--;
    }
    return { kind: 'window', x, y: this.y(storey) + sill, w, h, ...extra, boarded };
  }

  /** A row of n evenly spaced windows on a wall, skipping any that would hit `avoid` x-ranges. */
  windowRow(side: Side, storey: number, n: number, extra: Partial<Opening> = {}, avoid: [number, number][] = [], margin = 0.6): Opening[] {
    const L = this.wallLength(side) - margin * 2;
    const out: Opening[] = [];
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (L * (i + 0.5)) / n;
      const w = extra.w ?? 0.9;
      const half = w / 2 + (extra.shutters ? w * 0.5 + 0.15 : 0.15);
      if (avoid.some(([a, b]) => x + half > a && x - half < b)) continue;
      out.push(this.window(x, storey, extra));
    }
    return out;
  }

  // ---------------------------------------------------------------- shell

  /**
   * The four walls with their openings. `frontTop` lets the front wall rise into a false front.
   * Door-type openings get hinged leaves as moving parts, a 'door' collider and a DoorInfo.
   */
  walls(spec: { front: Opening[]; back?: Opening[]; left?: Opening[]; right?: Opening[]; frontTop?: number; sideTop?: number; skip?: Side[] }): void {
    const sides: Side[] = ['front', 'back', 'left', 'right'];
    for (const side of sides) {
      if (spec.skip?.includes(side)) continue;
      const ops = spec[side] ?? [];
      const front = side === 'front';
      drawWall(this, {
        frame: this.frames[side],
        length: this.wallLength(side),
        height: front ? spec.frontTop ?? this.Ht : spec.sideTop ?? this.Ht,
        thickness: this.t,
        outer: front ? this.col.front : this.col.side,
        inner: this.col.inner,
        line: front ? this.col.line : this.col.sideLine,
        treat: front ? this.col.frontTreat : this.col.sideTreat,
        openings: ops,
        ends: front || side === 'back',
        inside: this.o.interior,
        lineScale: side === 'back' ? 1.5 : 1,
      });
      for (const op of ops) if (HAS_LEAF.has(op.kind) || op.kind === 'open') this.doorway(side, op);
    }
    this.top = Math.max(this.top, spec.frontTop ?? 0);
    this.corners(spec.sideTop ?? this.Ht, spec.skip ?? []);
    this.bands(spec);
  }

  /** Corner boards, log ends or quoins. */
  private corners(h: number, skip: Side[]): void {
    const { pb, W, t, zF, zB, col } = this;
    const treat = col.sideTreat;
    const pts: [number, number, number, number][] = [
      [-W / 2, zF, -1, -1],
      [W / 2, zF, 1, -1],
      [-W / 2, zB, -1, 1],
      [W / 2, zB, 1, 1],
    ];
    for (const [x, z, sx, sz] of pts) {
      if ((sz < 0 && skip.includes('front')) || (sz > 0 && skip.includes('back'))) continue;
      if ((sx < 0 && skip.includes('left')) || (sx > 0 && skip.includes('right'))) continue;
      if (treat === 'clapboard' || treat === 'board') {
        const c = treat === 'clapboard' ? col.trim : shade(col.side, -0.25);
        boxF(pb, [0.16, h, 0.16], [x - sx * 0.06, h / 2, z - sz * 0.06], c, 'XxYZz');
      } else if (treat === 'log') {
        for (let y = 0.3, i = 0; y < h - 0.1; y += 0.6, i++) {
          const along = i % 2 === 0;
          const size: Vec3 = along ? [0.62, 0.28, 0.3] : [0.3, 0.28, 0.62];
          boxF(pb, size, [x - sx * (along ? 0.08 : t / 2) + sx * 0.0, y, z - sz * (along ? t / 2 : 0.08)], shade(col.side, -0.08), 'XxYyZz', {
            X: shade(col.side, sx > 0 && along ? 0.15 : -0.08),
            x: shade(col.side, sx < 0 && along ? 0.15 : -0.08),
            Z: shade(col.side, sz > 0 && !along ? 0.15 : -0.08),
            z: shade(col.side, sz < 0 && !along ? 0.15 : -0.08),
          });
        }
      } else if (treat === 'stone' || treat === 'brick') {
        const q = treat === 'brick' ? PAL.stoneLight : shade(col.side, -0.18);
        for (let y = 0.25, i = 0; y < h - 0.15; y += 0.42, i++) {
          const big = i % 2 === 0;
          // only the two outward faces and the top of each block: the corner reads as stacked stone
          boxF(pb, [big ? 0.55 : 0.32, 0.36, 0.05], [x - sx * (big ? 0.27 : 0.16), y, z + sz * 0.02], q, (sz < 0 ? 'z' : 'Z') + 'Y');
          boxF(pb, [0.05, 0.36, big ? 0.32 : 0.55], [x + sx * 0.02, y, z - sz * (big ? 0.16 : 0.27)], q, (sx > 0 ? 'X' : 'x') + 'Y');
        }
      }
    }
  }

  /** Foundation skirt, storey belts and an eave frieze: the few trim boxes that sell the style. */
  private bands(spec: { frontTop?: number; skip?: Side[] }): void {
    const { pb, col } = this;
    const sides: Side[] = ['front', 'back', 'left', 'right'];
    for (const side of sides) {
      if (spec.skip?.includes(side)) continue;
      const f = this.frames[side];
      const L = this.wallLength(side);
      const zf = -this.t / 2;
      f.begin(pb);
      if (this.FL > 0.05) boxF(pb, [L + (side === 'front' || side === 'back' ? 0.04 : 0), this.FL, 0.05], [0, this.FL / 2, zf - 0.025], col.found, 'XxYz');
      const trimC = col.sideTreat === 'log' ? shade(col.side, -0.3) : col.trim;
      for (let k = 1; k < this.o.storeys; k++) boxF(pb, [L, 0.12, 0.05], [0, this.y(k) - 0.06, zf - 0.025], trimC, 'XxYyz');
      const eave = side === 'front' && spec.frontTop ? spec.frontTop : this.Ht;
      if (col.sideTreat !== 'log' || side === 'front') boxF(pb, [L + 0.02, 0.2, 0.06], [0, eave - 0.1, zf - 0.03], trimC, 'XxYyz');
      f.end(pb);
    }
  }

  /** Hinged leaves for a doorway, plus its collider, DoorInfo and motion meta. */
  private doorway(side: Side, op: Opening): void {
    const f = this.frames[side];
    const parts: string[] = [];
    const leafY = op.kind === 'swing' ? 0.42 : 0;
    const leafH = op.kind === 'swing' ? 1.2 : op.h - 0.02;
    const pair = op.kind === 'double_door' || op.kind === 'swing' || op.kind === 'big_door';
    const suffix = side === 'front' ? '' : `_${side}`;
    if (op.kind !== 'open') {
      if (pair) {
        const lw = op.w / 2;
        for (const [hs, base] of [[-1, `door_l${suffix}`], [1, `door_r${suffix}`]] as const) {
          const name = this.uniquePart(base);
          this.leaf(f, op, name, op.x + (hs * op.w) / 2, -hs as 1 | -1, lw, leafY, leafH);
          parts.push(name);
        }
      } else {
        const name = this.uniquePart(op.part ?? (op.kind === 'loft' ? `loft_door${suffix}` : `door${suffix}`));
        const hingeLeft = this.rng.fork('hinge' + op.x).chance(0.5);
        this.leaf(f, op, name, op.x + (hingeLeft ? -op.w / 2 : op.w / 2), hingeLeft ? 1 : -1, op.w, leafY, leafH);
        parts.push(name);
      }
    }
    if (op.kind !== 'loft') {
      if (op.kind !== 'open') f.collider(this.m, [op.x, op.y + op.h / 2, 0], [op.w, op.h, this.t], 'door', op.kind === 'heavy_door' ? 'metal' : 'wood');
      this.doors.push({ parts, kind: op.kind, center: f.pt([op.x, op.y, 0]), width: op.w, height: op.h, wall: side });
    }
  }

  /** 'door', then 'door_2', 'door_3'... so several doors on one wall never collide. */
  uniquePart(base: string): string {
    if (!this.m.parts[base]) return base;
    let i = 2;
    while (this.m.parts[`${base}_${i}`]) i++;
    return `${base}_${i}`;
  }

  /**
   * One door leaf as a moving part. dir = +1: hinge on the frame-local left, leaf extends to +x.
   * Opens inward (into the building) by rotation.y = motion.open_rad.
   */
  private leaf(f: Frame, op: Opening, name: string, hingeX: number, dir: 1 | -1, w: number, y: number, h: number): void {
    const p = new PartBuilder();
    const c = this.col;
    p.push([0, 0, 0], [0, f.theta, 0]);
    const lw = w - 0.03;
    const cx = (dir * w) / 2;
    const heavy = op.kind === 'heavy_door';
    const th = heavy ? 0.12 : op.kind === 'big_door' ? 0.08 : 0.06;
    const base = heavy ? PAL.woodDark : op.kind === 'big_door' || op.kind === 'loft' ? (c.frontTreat === 'clapboard' ? c.trim : shade(c.front, -0.08)) : c.door;
    const dark = shade(base, -0.22);
    boxF(p, [lw, h, th], [cx, y + h / 2, 0], base, 'XxYyZz');
    const zo = -th / 2 - 0.003, zi = th / 2 + 0.003;
    const x0 = cx - lw / 2 + 0.1, x1 = cx + lw / 2 - 0.1;
    if (op.kind === 'swing') {
      for (let i = 0; i < 4; i++) {
        const sx = x0 + ((x1 - x0) * (i + 0.5)) / 4;
        decal(p, sx - 0.03, sx + 0.03, y + 0.15, y + h - 0.2, zo, dark);
        decalBack(p, sx - 0.03, sx + 0.03, y + 0.15, y + h - 0.2, zi, dark);
      }
      boxF(p, [lw + 0.02, 0.1, th + 0.02], [cx, y + h - 0.05, 0], shade(base, 0.2), 'XxYyZz');
    } else if (op.kind === 'big_door' || op.kind === 'loft') {
      const n = Math.max(2, Math.round(lw / 0.3));
      for (let i = 1; i < n; i++) {
        const sx = cx - lw / 2 + (lw * i) / n;
        decal(p, sx - 0.015, sx + 0.015, y + 0.05, y + h - 0.05, zo, dark);
      }
      for (const fy of [0.12, 0.88]) boxF(p, [lw - 0.1, 0.16, 0.04], [cx, y + h * fy, -th / 2 - 0.02], c.trim, 'XxYyz');
      const len = Math.hypot(lw - 0.2, h * 0.76);
      p.box([len, 0.14, 0.035], [cx, y + h / 2, -th / 2 - 0.02], c.trim, { rot: [0, 0, Math.atan2(h * 0.76, lw - 0.2) * -dir] });
    } else {
      // two raised panels each face, glazed upper panel on shop doors
      const glazed = op.transom || op.kind === 'double_door';
      decal(p, x0, x1, y + 0.2, y + h * 0.42, zo, dark);
      decal(p, x0, x1, y + h * 0.5, y + h - 0.18, zo, glazed ? c.glass : dark);
      decalBack(p, x0, x1, y + 0.2, y + h * 0.42, zi, dark);
      decalBack(p, x0, x1, y + h * 0.5, y + h - 0.18, zi, glazed ? c.glass : dark);
      if (heavy) {
        for (const fy of [0.22, 0.78]) boxF(p, [lw, 0.08, th + 0.02], [cx, y + h * fy, 0], PAL.iron, 'YyZz');
      }
      boxF(p, [0.07, 0.07, th + 0.1], [dir * (w - 0.12), y + 1.0, 0], PAL.brass, 'XxYyZz');
    }
    p.pop();
    const pivot = f.pt([hingeX, op.y, 0]);
    this.m.part(name, p.build(name), pivot);
    const open = op.kind === 'loft' ? dir * 1.5 : -dir * 1.45;
    this.motion[name] = {
      axis: 'y',
      open_rad: open,
      ...(op.kind === 'swing' ? { swings_both: true, note: 'batwing: swings both ways, springs back' } : {}),
      ...(op.kind === 'loft' ? { note: 'opens outward' } : {}),
    };
  }

  // ---------------------------------------------------------------- floors

  /**
   * Ground floor slab and the floors between storeys. `stairwell` cuts a hole for stairs.
   * Without an interior the upper floors become a plain ceiling so the open door shows no void.
   */
  floors(stairwell?: { x0: number; x1: number; z0: number; z1: number }): void {
    const { pb, m, col } = this;
    const r = this.inside;
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    decalUp(pb, r.x0, r.x1, r.z0, r.z1, this.FL, col.floor);
    if (this.o.interior) {
      for (let x = r.x0 + 0.5; x < r.x1 - 0.2; x += 0.75) decalUp(pb, x, x + 0.03, r.z0, r.z1, this.FL + 0.003, shade(col.floor, -0.15));
    }
    m.collider([cx, this.FL / 2, cz], [r.x1 - r.x0, Math.max(this.FL, 0.05), r.z1 - r.z0], 'floor', undefined, this.floorMat);
    const levels = this.o.cutaway ? 0 : this.o.interior ? this.o.storeys - 1 : Math.min(1, this.o.storeys - 1);
    for (let k = 1; k <= levels; k++) {
      const y = this.y(k);
      const pieces = this.o.interior && stairwell && k === 1 ? rectMinusHole(r, stairwell) : [r];
      for (const q of pieces) {
        const s: Vec3 = [q.x1 - q.x0, 0.18, q.z1 - q.z0];
        const c: Vec3 = [(q.x0 + q.x1) / 2, y - 0.09, (q.z0 + q.z1) / 2];
        boxF(pb, s, c, col.floor, 'XxYyZz', { y: shade(col.inner, -0.1), X: shade(col.floor, -0.2), x: shade(col.floor, -0.2), Z: shade(col.floor, -0.2), z: shade(col.floor, -0.2) });
        m.collider(c, s, 'floor');
      }
    }
  }

  // ---------------------------------------------------------------- finish

  finish(extra: Record<string, unknown> = {}): KitModel {
    this.m.add(this.pb.build('body'));
    // One anchor per exterior doorway, just outside it. The first front door is 'door'.
    const out: Record<Side, [number, number]> = { front: [0, -1], back: [0, 1], left: [-1, 0], right: [1, 0] };
    const doorsMeta: { anchor: string; width_m: number; leads: 'outside' | 'room' | 'roof' | 'stairs' }[] = [];
    this.doors.forEach((d, i) => {
      const first = d.wall === 'front' && !this.m.anchors.door;
      let name = first ? 'door' : d.parts[0] ?? `doorway_${d.wall}`;
      if (!first) name = name.startsWith('door') ? `${name}_out` : name;
      if (this.m.anchors[name]) name = `${name}_${i}`;
      const [ox, oz] = out[d.wall];
      const pos: Vec3 =
        d.wall === 'front'
          ? [d.center[0], this.FL, Math.min(d.center[2] - 0.9, this.zF - 0.6)]
          : [d.center[0] + ox * (this.t + 0.6), this.FL, d.center[2] + oz * (this.t + 0.6)];
      this.m.anchor(name, pos);
      doorsMeta.push({ anchor: name, width_m: r2(d.width), leads: 'outside' });
    });
    doorsMeta.push(...this.doorMeta);
    // Materials: anything not set explicitly falls back by tag (bullets and sound read these).
    const wallMat = treatMaterial(this.col.sideTreat);
    const roofMat = this.col.roof === PAL.tinRoof ? 'metal' : this.col.roof === PAL.slate ? 'stone' : this.col.roof === PAL.thatch ? 'straw' : 'wood';
    const byTag: Record<string, string> = { wall: wallMat, window: 'glass', door: 'wood', roof: roofMat, floor: this.floorMat, bars: 'metal' };
    for (const c of this.m.colliders) if (!c.material) c.material = byTag[c.tag ?? ''] ?? 'wood';
    return this.m.finish({
      material: wallMat,
      storey_height_m: this.H,
      type: this.type,
      footprint_m: [r2(this.W), r2(this.T)],
      body_m: [r2(this.W), r2(this.D)],
      storeys: this.o.storeys,
      height_m: r2(this.top),
      has_interior: this.o.interior,
      sign_text: this.signText,
      sign_sub: this.signSub,
      style: this.o.style,
      paint: this.col.paint,
      lit: this.o.lit,
      floor_y: this.FL,
      storey_h: this.H,
      wall_thickness_m: this.t,
      front_wall_z: r2(this.zF),
      street_edge_z: r2(this.zStreet),
      doors: doorsMeta,
      doorways: this.doors.map((d) => ({ ...d, center: d.center.map(r2) })),
      part_motion: this.motion,
      ...this.meta,
      ...extra,
    });
  }
}

const r2 = (v: number): number => Math.round(v * 100) / 100;

/** Whether an opening is a walk-through gap. */
export function isPassable(op: Opening): boolean {
  return PASSABLE.has(op.kind);
}
