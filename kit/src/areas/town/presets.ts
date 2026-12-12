import { PAL } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { TownBuilding, resolveOptions } from './building';
import type { Layout, TownOptions } from './building';
import { awning, chimney, falseFront, hangingSign, porch, signBoard, wallLamp } from './features';
import type { FalseFrontShape } from './features';
import { ceilingLamp } from './interior';
import { boxF } from './prim';
import { SIGN_STYLES } from './colors';
import { flatRoof, gableRoof, hipRoof, shedRoof } from './roofs';
import type { Opening, OpeningKind } from './walls';

/**
 * The common recipe: shell + roof + (false front) + porch + sign + chimney, configured declaratively.
 * Types pass `interior` and `extras` callbacks for what makes them themselves.
 */
export interface StorefrontCfg {
  roof: 'gable_z' | 'gable_x' | 'hip' | 'shed' | 'flat';
  pitch?: number;
  falseFront?: FalseFrontShape;
  /** Extra height of the false front above the minimum that hides the roof. */
  frontLift?: number;
  porch?: 'shed' | 'balcony' | 'none';
  balconyRoof?: boolean;
  railing?: boolean;
  door?: { kind?: OpeningKind; w?: number; x?: number; transom?: boolean };
  ground?: 'shop' | 'window' | 'barred' | 'none';
  groundN?: number;
  shopW?: number;
  upper?: 'window' | 'french' | 'none';
  upperN?: number;
  sideN?: number;
  sideKind?: 'window' | 'barred' | 'arched';
  backN?: number;
  /** Shutters on the front windows. */
  shutters?: boolean;
  /** Shutters on the side windows too (costs triangles). */
  sideShutters?: boolean;
  sign?: 'false_front' | 'hanging' | 'wall' | 'plaque' | 'porch_top' | 'none';
  chimney?: 'brick' | 'stone' | 'pipe';
  chimneySide?: -1 | 1;
  awnings?: boolean;
  lamps?: boolean;
  /** Extra openings added to the front wall. */
  frontExtra?: Opening[];
  /** Openings replaced on a side wall. */
  leftOps?: (b: TownBuilding) => Opening[];
  rightOps?: (b: TownBuilding) => Opening[];
  interior?: (b: TownBuilding, info: FrontInfo) => { stairwell?: { x0: number; x1: number; z0: number; z1: number } } | void;
  extras?: (b: TownBuilding, info: FrontInfo) => void;
}

export interface FrontInfo {
  front: Opening[];
  frontTop: number;
  doorX: number;
  doorW: number;
  roofTopAt: (x: number, z: number) => number;
  signY: number;
  /** Top of the porch beam (for porch-top signs); 0 without a porch roof. */
  beamTop: number;
}

const DOOR_PLAQUE_Y = 2.55;

export const DEFAULT_LAYOUT: Layout = { porch: 2.4, street: 0.8, plinth: 0.3, storeyH: 3.2 };

export function storefront(b: TownBuilding, cfg: StorefrontCfg): FrontInfo {
  const { W, D, rng, o } = b;
  const pitch = cfg.pitch ?? (cfg.roof === 'gable_z' ? 0.42 : 0.55);
  const r = rng.fork('front');
  // ---- front openings
  const dk = cfg.door?.kind ?? 'door';
  const dw = cfg.door?.w ?? (dk === 'double_door' || dk === 'swing' ? 1.6 : dk === 'big_door' ? 3.4 : 1.05);
  const narrow = W < 7 && (cfg.ground === 'shop' || cfg.ground === undefined);
  const doorX = cfg.door?.x ?? (narrow ? W / 2 - 0.55 - dw / 2 - 0.3 : 0);
  const front: Opening[] = [b.door(doorX, dk, dw, { transom: cfg.door?.transom })];
  const ground = cfg.ground ?? 'shop';
  const gap: [number, number] = [doorX - dw / 2 - 0.25, doorX + dw / 2 + 0.25];
  if (ground === 'shop') {
    for (const [a, c] of [
      [-W / 2 + 0.55, gap[0] - 0.15],
      [gap[1] + 0.15, W / 2 - 0.55],
    ] as const) {
      const space = c - a;
      if (space < 1.0) continue;
      const w = Math.min(cfg.shopW ?? 2.4, space - 0.2);
      front.push({ kind: 'shop', x: (a + c) / 2, y: b.FL + 0.55, w, h: 1.85 });
    }
  } else if (ground === 'window' || ground === 'barred') {
    const n = cfg.groundN ?? Math.max(2, Math.floor(W / 3));
    const ops = b.windowRow('front', 0, n, { shutters: cfg.shutters, kind: ground === 'barred' ? 'barred' : 'window' }, [gap]);
    front.push(...ops);
  }
  for (let k = 1; k < o.storeys; k++) {
    if (cfg.upper === 'none') continue;
    const n = Math.max(2, (cfg.upperN ?? Math.floor(W / 2.6)) + (cfg.upperN ? 0 : r.int(-1, 0)));
    if (cfg.upper === 'french' && k === 1) {
      const L = W - 1.2;
      for (let i = 0; i < n; i++) front.push({ kind: 'french', x: -L / 2 + (L * (i + 0.5)) / n, y: b.y(k) + 0.02, w: 0.95, h: 2.25 });
    } else {
      front.push(...b.windowRow('front', k, n, { shutters: cfg.shutters }));
    }
  }
  if (cfg.frontExtra) front.push(...cfg.frontExtra);
  // ---- roof heights
  const rise = cfg.roof === 'gable_z' ? (W / 2) * pitch : cfg.roof === 'gable_x' ? (D / 2) * pitch : cfg.roof === 'shed' ? Math.max(0.6, D * 0.1) : 0;
  let frontTop = b.Ht;
  if (cfg.falseFront) {
    frontTop = cfg.roof === 'flat' ? b.Ht + 1.3 : b.Ht + rise + 0.45;
    frontTop = Math.max(frontTop, b.Ht + 1.5) + (cfg.frontLift ?? 0) + r.range(0, 0.3);
  }
  const parapet = cfg.roof === 'flat' ? b.Ht + 0.7 : undefined;
  if (cfg.roof === 'flat' && !cfg.falseFront) frontTop = parapet!;
  // ---- side and back windows
  const sideN = cfg.sideN ?? Math.max(1, Math.floor(D / 4));
  const side = (s: 'left' | 'right'): Opening[] => {
    const custom = s === 'left' ? cfg.leftOps : cfg.rightOps;
    if (custom) return custom(b);
    const out: Opening[] = [];
    for (let k = 0; k < o.storeys; k++) {
      const kind = cfg.sideKind ?? 'window';
      const extra: Partial<Opening> = { kind, shutters: cfg.sideShutters && kind === 'window' };
      if (kind === 'arched') Object.assign(extra, { w: 0.9, h: 1.9 });
      out.push(...b.windowRow(s, k, sideN, extra, [], 1.0));
    }
    return out;
  };
  const back: Opening[] = [];
  for (let k = 0; k < o.storeys; k++) back.push(...b.windowRow('back', k, cfg.backN ?? (W > 7 ? 2 : 1), {}, [], 1.2));
  b.walls({ front, back, left: side('left'), right: side('right'), frontTop, sideTop: parapet });
  // ---- interior (before floors so stairs can cut a stairwell)
  const info: FrontInfo = {
    front,
    frontTop,
    doorX,
    doorW: dw,
    roofTopAt: () => b.Ht,
    signY: 0,
    beamTop: 0,
  };
  let stairwell: { x0: number; x1: number; z0: number; z1: number } | undefined;
  if (o.interior) {
    const res = cfg.interior?.(b, info);
    if (res && res.stairwell) stairwell = res.stairwell;
    if (!b.m.anchors.interior) b.m.anchor('interior', [0, b.FL, b.zc]);
    if (o.lit) ceilingLamp(b, 0, b.zc);
  }
  b.floors(stairwell);
  // ---- roof
  const ff = !!cfg.falseFront;
  const roofD = ff ? D - b.t : D;
  const roofCz = ff ? b.zc + b.t / 2 : b.zc;
  if (o.cutaway) {
    // no roof: dollhouse view
  } else if (cfg.roof === 'gable_z') {
    gableRoof(b, { ridge: 'z', pitch, ovFront: ff ? 0 : 0.35, d: roofD, cz: roofCz, barge: !ff, atticWindow: !ff });
    info.roofTopAt = (x) => b.Ht + rise * (1 - Math.min(1, Math.abs(x) / (W / 2)));
  } else if (cfg.roof === 'gable_x') {
    gableRoof(b, { ridge: 'x', pitch, barge: true });
    info.roofTopAt = (_x, z) => b.Ht + rise * (1 - Math.min(1, Math.abs(z - b.zc) / (D / 2)));
  } else if (cfg.roof === 'hip') {
    const h = hipRoof(b, { pitch });
    info.roofTopAt = () => h.ridgeY;
  } else if (cfg.roof === 'shed') {
    shedRoof(b, { d: roofD, cz: roofCz, rise, ov: ff ? 0.3 : 0.35 });
    info.roofTopAt = (_x, z) => b.Ht + rise * (1 - (z - b.zF) / D);
  } else {
    flatRoof(b, { parapetTop: parapet });
  }
  if (ff) falseFront(b, { top: frontTop, shape: cfg.falseFront, braceFoot: info.roofTopAt(W * 0.3, b.zF + 1.5) });
  // ---- porch
  if (cfg.porch !== 'none' && b.P > 0.1) {
    porch(b, { roof: cfg.porch ?? 'shed', railing: cfg.railing, balconyRoof: cfg.balconyRoof });
    info.beamTop = cfg.porch === 'balcony' ? 0 : Math.min(b.Ht, b.y(1)) - 0.2 - Math.min(0.5, b.P * 0.18);
  } else if (b.P > 0.1) {
    porch(b, { roof: 'none' });
  } else if (b.FL > 0.12) {
    // no boardwalk: a stone step at the door
    const s: [number, number, number] = [dw + 0.8, b.FL, 0.45];
    const c: [number, number, number] = [doorX, b.FL / 2, b.zF - 0.225];
    boxF(b.pb, s, c, PAL.stoneGrey, 'XxYz');
    b.m.collider(c, s, 'stairs', undefined, 'stone');
  }
  // ---- sign
  const sign = cfg.sign ?? (ff ? 'false_front' : 'hanging');
  const text = b.signText;
  if (text) {
    if (sign === 'false_front') {
      const low = cfg.porch === 'balcony' && !cfg.balconyRoof ? b.Ht : Math.max(b.Ht, b.y(1));
      const h = Math.min(1.7, (frontTop - low) * 0.72);
      info.signY = (low + frontTop) / 2 + 0.02;
      signBoard(b, { text, sub: b.signSub, y: info.signY, w: Math.min(W * 0.84, W - 0.6), h });
    } else if (sign === 'wall') {
      info.signY = b.Ht - 0.55;
      signBoard(b, { text, sub: b.signSub, y: info.signY, w: W * 0.7, h: 0.75 });
    } else if (sign === 'porch_top' && info.beamTop > 0) {
      const h = 0.9;
      info.signY = info.beamTop + 0.38 + h / 2;
      // must stand out against the porch roof behind it
      const style = Math.abs((b.col.sign.board >> 16) - (b.col.roof >> 16)) < 40 ? SIGN_STYLES[0]! : b.col.sign;
      signBoard(b, { text, sub: b.signSub, y: info.signY, z: b.zPorch + 0.12, w: Math.min(W * 0.75, 6.5), h, style: style.board === b.col.roof ? SIGN_STYLES[2]! : style });
      for (const sx of [-0.35, 0.35]) boxF(b.pb, [0.1, 0.7, 0.1], [sx * Math.min(W * 0.75, 6.5), info.beamTop + 0.35, b.zPorch + 0.2], b.col.trim, 'XxZz');
    } else if (sign === 'plaque') {
      // small name board over the door
      info.signY = b.FL + DOOR_PLAQUE_Y;
      signBoard(b, { text, sub: b.signSub, x: doorX, y: info.signY, w: Math.min(1.5, dw + 0.5), h: 0.34 });
    } else if (sign === 'hanging') {
      info.signY = b.FL + 2.55;
      hangingSign(b, { x: doorX + (doorX > 0 ? -1 : 1) * (dw / 2 + 0.8), y: info.signY, text, w: 1.3, h: 0.62 });
    }
  }
  // ---- awnings and lamps
  // awnings only where no porch roof would hide them
  if (cfg.awnings && (cfg.porch === 'none' || b.P < 0.1)) {
    for (const op of front) if (op.kind === 'shop') awning(b, { x: op.x, w: op.w + 0.3, y: op.y + op.h + 0.35 });
  }
  if (cfg.lamps ?? true) wallLamp(b, doorX + dw / 2 + 0.35, b.FL + 2.0);
  // ---- chimney
  if (cfg.chimney) {
    const sx = cfg.chimneySide ?? (r.chance(0.5) ? -1 : 1);
    if (cfg.chimney === 'pipe') {
      const x = sx * W * 0.25, z = b.zB - 1.5;
      chimney(b, { x, z, base: info.roofTopAt(x, z) - 0.3, top: info.roofTopAt(x, z) + 1.3, kind: 'pipe' });
    } else if (cfg.roof === 'gable_x') {
      const x = sx * (W / 2 - 0.9), z = b.zc + 0.4;
      chimney(b, { x, z, base: b.Ht - 0.5, top: b.Ht + rise + 0.6, kind: cfg.chimney });
    } else {
      const x = sx * (W / 2 - 0.9), z = b.zB - 1.6;
      chimney(b, { x, z, base: b.Ht - 0.5, top: info.roofTopAt(x, z) + 1.0, kind: cfg.chimney });
    }
  }
  cfg.extras?.(b, info);
  return info;
}

/**
 * Wrap a type recipe as a KitEntry with sensible variants. Every entry builds with no arguments.
 */
export function townEntry(def: {
  id: string;
  name: string;
  type: string;
  defaults: TownOptions;
  layout?: Partial<Layout>;
  tags?: string[];
  variants?: { id: string; name: string; options: Partial<TownOptions> }[];
  build: (b: TownBuilding) => void;
}): KitEntry<TownOptions> {
  return {
    id: def.id,
    name: def.name,
    category: `building/town/${def.type}`,
    tags: ['town', 'building', ...(def.tags ?? [])],
    variants: [
      { id: 'interior', name: 'With interior', options: { interior: true } },
      { id: 'night', name: 'Night, lit', options: { lit: true } },
      { id: 'cutaway', name: 'Interior, roof off', options: { interior: true, cutaway: true } },
      ...(def.variants ?? []),
    ],
    build(options: Partial<TownOptions> = {}, seed = 1): KitModel {
      const o = resolveOptions(def.defaults, options);
      const b = new TownBuilding(def.id, def.type, o, seed, { ...DEFAULT_LAYOUT, ...def.layout });
      def.build(b);
      return b.finish();
    },
  };
}
