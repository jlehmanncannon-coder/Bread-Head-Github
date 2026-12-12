import { PAL, shade } from '../../core';
import type { PartBuilder, Vec3 } from '../../core';
import { discZ, dot, line, tubeX, tubeY } from './geom';
import type { YZ } from './geom';
import { longSights, sightAnchors, sling, wrap } from './dress';
import type { LongSightSpec, SightLine } from './dress';
import type { Gun } from './rig';

/**
 * Shared long-gun pieces. Long guns are authored directly with the firing hand at the origin
 * (the wrist of the stock), bore along -Z, butt toward +Z.
 */
export interface StockSpec {
  style: 'straight' | 'pistol' | 'military' | 'english';
  butt: 'crescent' | 'carbine' | 'flat' | 'shotgun';
  /** Where the stock meets the receiver (z) and the receiver's top/bottom there. */
  zFront: number;
  frontTop: number;
  frontBot: number;
  /** Butt end before options (saddle cut shortens it). */
  buttZ: number;
  heelY: number;
  toeY: number;
  /** Wrist height at the hand. */
  wristTop?: number;
  wristBot?: number;
  hx?: number;
  role?: string | number;
}

export interface StockResult {
  buttZ: number;
  heel: YZ;
  toe: YZ;
  /** Where a rear sling swivel goes. */
  slingRear: Vec3;
}

export function stock(g: Gun, pb: PartBuilder, st: StockSpec): StockResult {
  const o = g.o;
  const role = st.role ?? 'wood';
  const hx = st.hx ?? 0.0175;
  const buttZ = st.buttZ - (o.stock === 'saddle' ? 0.075 : 0);
  const wt = st.wristTop ?? 0.024, wb = st.wristBot ?? -0.022;
  const zF = st.zFront;
  const L = buttZ - zF;
  const pts: YZ[] = [
    [st.frontTop, zF, hx * 0.95],
    [wt + 0.002, zF + Math.min(0.06, L * 0.2), hx * 0.92],
    [wt + (st.heelY - wt) * 0.25 + 0.006, zF + L * 0.42, hx * 1.05],
    [st.heelY, buttZ, hx * 1.18],
    [st.toeY, buttZ, hx * 1.18],
  ];
  if (st.style === 'pistol') {
    pts.push(
      [st.toeY + (wb - 0.02 - st.toeY) * 0.62, zF + L * 0.55, hx * 1.05],
      [wb - 0.016, zF + 0.135, hx],
      [wb - 0.062, zF + 0.098, hx * 0.95],
      [wb - 0.068, zF + 0.07, hx * 0.95],
      [wb - 0.014, zF + 0.038, hx * 0.92],
      [st.frontBot, zF, hx * 0.95],
    );
  } else {
    pts.push(
      [st.toeY + (wb - st.toeY) * 0.68, zF + L * 0.45, hx * 1.08],
      [wb, zF + Math.min(0.07, L * 0.24), hx * 0.92],
      [st.frontBot, zF, hx * 0.95],
    );
  }
  g.slab(pb, pts, hx, role);
  if (st.style === 'pistol') g.box(pb, [hx * 1.75, 0.005, 0.03], [0, wb - 0.066, zF + 0.084], 'furn', [-0.25, 0, 0]);

  // butt plate / pad / gavel
  const heel: YZ = [st.heelY, buttZ], toe: YZ = [st.toeY, buttZ];
  const bh = st.heelY - st.toeY;
  if (o.stock === 'pad') {
    g.slab(pb, [[st.heelY, buttZ - 0.002], [st.heelY - 0.002, buttZ + 0.022], [st.toeY + 0.002, buttZ + 0.022], [st.toeY, buttZ - 0.002]], hx * 1.18, 0x5a2f26);
    g.box(pb, [hx * 2.4, bh * 0.8, 0.002], [0, (st.heelY + st.toeY) / 2, buttZ + 0.012], 0x3a1f18);
  } else if (o.stock === 'gavel') {
    tubeY(pb, 0.034, st.toeY - 0.006, st.heelY + 0.006, 0, buttZ + 0.03, 8, g.paint.c('brass'));
    for (const y of [st.toeY + 0.01, st.heelY - 0.01]) tubeY(pb, 0.036, y - 0.003, y + 0.003, 0, buttZ + 0.03, 8, shade(PAL.brass, -0.3));
    g.box(pb, [0.02, 0.03, 0.02], [0, (st.heelY + st.toeY) / 2, buttZ + 0.004], 'brass');
  } else if (st.butt === 'crescent') {
    g.slab(pb, [
      [st.heelY + 0.002, buttZ - 0.012], [st.heelY + 0.001, buttZ + 0.012], [st.heelY - bh * 0.25, buttZ + 0.004],
      [st.toeY + bh * 0.3, buttZ + 0.004], [st.toeY - 0.004, buttZ + 0.024], [st.toeY - 0.006, buttZ + 0.012], [st.toeY, buttZ - 0.01],
    ], hx * 1.2, 'furn');
  } else if (st.butt === 'carbine') {
    g.slab(pb, [[st.heelY + 0.001, buttZ - 0.01], [st.heelY, buttZ + 0.006], [(st.heelY + st.toeY) / 2, buttZ + 0.012], [st.toeY, buttZ + 0.008], [st.toeY - 0.001, buttZ - 0.01]], hx * 1.2, 'furn');
  } else if (st.butt === 'shotgun') {
    g.slab(pb, [[st.heelY + 0.001, buttZ - 0.004], [st.heelY, buttZ + 0.006], [st.toeY, buttZ + 0.006], [st.toeY - 0.001, buttZ - 0.004]], hx * 1.2, st.style === 'english' ? 'wood' : 'furn');
  } else {
    g.slab(pb, [[st.heelY, buttZ - 0.003], [st.heelY, buttZ + 0.005], [st.toeY, buttZ + 0.005], [st.toeY, buttZ - 0.003]], hx * 1.2, 'furn');
  }
  if (o.stock === 'cheekpiece') {
    g.slab(pb, [[wt + 0.008, zF + L * 0.45], [st.heelY - 0.006, buttZ - 0.05], [st.heelY - 0.045, buttZ - 0.05], [wt - 0.03, zF + L * 0.5]], 0.005, 'wood', -hx * 1.1);
  }
  if (o.stock === 'cuff') {
    // leather cuff with a row of shells on the right
    const zc = buttZ - 0.1;
    const yc = (st.heelY + st.toeY) / 2 + 0.008;
    g.bar(pb, 0, yc, zc - 0.045, zc + 0.045, hx * 2.5, bh * 0.62, 'leather');
    for (let i = 0; i < 4; i++) {
      const z = zc - 0.024 + i * 0.016;
      g.box(pb, [0.012, 0.03, 0.011], [hx * 1.25 + 0.002, yc + 0.004, z], i % 2 ? PAL.brass : PAL.signRed);
    }
  }
  if (o.grip === 'checkered') {
    for (const s of [1, -1] as const) for (let i = 0; i < 4; i++) {
      line(pb, s * (hx * 0.93 + 0.0006), s, [wt - 0.004, zF + 0.02 + i * 0.012], [wb + 0.004, zF + 0.035 + i * 0.012], 0.0014, shade(g.paint.c('wood'), -0.35));
    }
  }
  wrap(g, pb, { y: (wt + wb) / 2, z0: zF + 0.02, z1: zF + 0.09, hx: hx * 0.93, h: wt - wb });
  return { buttZ, heel, toe, slingRear: [0, st.toeY + (wb - st.toeY) * 0.55 - 0.004, zF + (buttZ - zF) * 0.62] };
}

export type BarrelShape = 'round' | 'octagon' | 'half_octagon' | 'hex';

/** A barrel from z0 (breech) to z1 (muzzle) with a dark bore at the muzzle. */
export function barrel(g: Gun, pb: PartBuilder, z0: number, z1: number, y: number, r: number, rMuzzle: number, shape: BarrelShape, x = 0, role = 'barrel'): void {
  const sides = shape === 'octagon' ? 8 : shape === 'hex' ? 6 : 8;
  const phase = shape === 'octagon' ? Math.PI / 8 : shape === 'hex' ? 0 : 0;
  if (shape === 'half_octagon') {
    const zm = z0 + (z1 - z0) * 0.35;
    g.tube(pb, r, z0, zm, x, y, 8, role, { phase: Math.PI / 8, cap0: null, cap1: null });
    g.tube(pb, r * 0.95, zm, z1, x, y, 8, role, { r1: rMuzzle, cap0: null });
  } else {
    g.tube(pb, r, z0, z1, x, y, sides, role, { phase, r1: rMuzzle, cap0: null });
  }
  discZ(pb, x, y, z1 - 0.0006, rMuzzle * (g.o.choke === 'cylinder' ? 0.72 : 0.6), PAL.ink, -1, 6);
  if (g.o.choke === 'full') g.tube(pb, rMuzzle * 1.12, z1 + 0.02, z1, x, y, 8, 'trim', { cap0: null });
  if (g.o.choke === 'cylinder') g.tube(pb, rMuzzle * 1.04, z1 + 0.006, z1, x, y, 8, 'bright', { cap0: null });
}

/** Effective barrel length after barrel options. */
export function barrelLength(g: Gun, B: number, smoothbore: boolean): number {
  switch (g.o.barrel) {
    case 'short': return B * 0.75;
    case 'long': return B * 1.2;
    case 'sawn': return smoothbore ? Math.min(B, 0.3) : B;
    case 'hide36': return 0.914;
    default: return B;
  }
}

export interface ForendSpec {
  z0: number;
  z1: number;
  /** Top of the wood (usually just under the bore line). */
  top: number;
  bottom: number;
  hx: number;
  cap: 'metal' | 'schnabel' | 'band' | 'none' | 'nose_brass';
  role?: string | number;
}

export function forend(g: Gun, pb: PartBuilder, f: ForendSpec): void {
  const nose = f.cap === 'schnabel' ? 0.012 : 0.004;
  g.slab(pb, [
    [f.top, f.z0], [f.top, f.z1 + nose], [f.top - 0.004, f.z1], [f.bottom + (f.cap === 'schnabel' ? -0.004 : 0.006), f.z1], [f.bottom, f.z1 + 0.03], [f.bottom, f.z0],
  ], f.hx, f.role ?? 'wood');
  if (f.cap === 'metal' || f.cap === 'nose_brass') {
    g.bar(pb, 0, (f.top + f.bottom) / 2 + 0.001, f.z1 + 0.012, f.z1 - 0.002, f.hx * 2 + 0.003, f.top - f.bottom + 0.004, f.cap === 'nose_brass' ? 'brass' : 'furn');
  }
  if (f.cap === 'band') g.bar(pb, 0, (f.top + f.bottom) / 2 + 0.002, f.z1 + 0.018, f.z1 + 0.006, f.hx * 2 + 0.004, f.top - f.bottom + 0.012, 'furn');
}

/** A barrel band around barrel and whatever hangs under it. */
export function band(g: Gun, pb: PartBuilder, z: number, yTop: number, yBot: number, hx: number, w = 0.012, role = 'furn'): void {
  g.bar(pb, 0, (yTop + yBot) / 2, z - w / 2, z + w / 2, hx * 2, yTop - yBot, role);
}

/** Saddle ring on the left of a carbine receiver: a bar and a flat ring. */
export function saddleRing(g: Gun, pb: PartBuilder, x: number, y: number, z0: number, z1: number): void {
  g.bar(pb, -x - 0.002, y, z0, z1, 0.004, 0.004, 'trim');
  const cy = y - 0.014, cz = (z0 + z1) / 2, r = 0.013;
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    line(pb, -x - 0.004, -1, [cy + Math.cos(a0) * r, cz + Math.sin(a0) * r], [cy + Math.cos(a1) * r, cz + Math.sin(a1) * r], 0.003, g.paint.c('trim'));
    line(pb, -x - 0.0035, 1, [cy + Math.cos(a0) * r, cz + Math.sin(a0) * r], [cy + Math.cos(a1) * r, cz + Math.sin(a1) * r], 0.003, g.paint.c('trim'));
  }
}

/** Screws on a receiver side. */
export function screws(g: Gun, pb: PartBuilder, x: number, pts: [number, number][]): void {
  for (const s of [1, -1] as const) for (const [y, z] of pts) dot(pb, s * (x + 0.0005), s, y, z, 0.0026, shade(g.paint.c('frame'), -0.3), 5);
}

export interface LongFinish {
  sights: LongSightSpec;
  slingFront: Vec3;
  slingRear: Vec3;
  supportHand: Vec3;
  scopeMount?: Vec3;
  ejection: Vec3;
  loading: Vec3;
  loadingParent?: string;
  ejectionParent?: string;
}

/** Sights, sling, and the standard long-gun anchors. Returns the sight line. */
export function longCommon(g: Gun, pb: PartBuilder, f: LongFinish, slingPb: PartBuilder = pb): SightLine {
  const rig = g.rig;
  const s = longSights(g, pb, f.sights);
  sightAnchors(rig, s);
  if (g.o.sling) sling(g, slingPb, f.slingFront, f.slingRear);
  rig.anchor('sling_front', f.slingFront);
  rig.anchor('sling_rear', f.slingRear);
  rig.anchor('support_hand', f.supportHand);
  if (f.scopeMount) rig.anchor('scope_mount', f.scopeMount);
  rig.anchor('ejection', f.ejection, f.ejectionParent);
  rig.anchor('loading', f.loading, f.loadingParent);
  rig.anchor('shoulder', [0, (f.slingRear[1] + 0.03), f.slingRear[2] + 0.12]);
  return s;
}

/** Sling swivel loops, visible when a sling is fitted. */
export function swivel(g: Gun, pb: PartBuilder, p: Vec3): void {
  if (!g.o.sling) return;
  tubeX(pb, 0.006, -0.002, 0.002, p[1] - 0.004, p[2], 6, g.paint.c('trim'), { cap0: null, cap1: null });
}

/** A trigger (part) and a trigger guard loop under the action. Set triggers add a second blade. */
export function triggerGroup(g: Gun, yb: number, zT: number, guardRole: string = 'furn', guard = true): void {
  const rig = g.rig;
  const tp: Vec3 = [0, yb + 0.002, zT];
  const trg = rig.pb(tp);
  const role = g.o.trigger === 'light' ? 'gold' : 'trim';
  g.chain(trg, [[tp[1], tp[2]], [yb - 0.016, tp[2] + 0.001], [yb - 0.024, tp[2] + 0.007]], 0.005, 0.0045, role);
  if (g.o.trigger === 'set') g.chain(trg, [[tp[1], tp[2] + 0.014], [yb - 0.018, tp[2] + 0.016], [yb - 0.022, tp[2] + 0.021]], 0.004, 0.004, role);
  rig.part('trigger', trg, tp, { type: 'rotate', axis: 'x', rest: 0, limit: -0.3, at_limit: 'pulled' });
  if (guard) g.chain(g.body, [[yb, zT - 0.03], [yb - 0.024, zT - 0.026], [yb - 0.036, zT - 0.008], [yb - 0.036, zT + 0.03], [Math.min(yb - 0.02, -0.026), zT + 0.06]], 0.009, 0.0055, guardRole);
}

/** Origin shift for pistol-grip stocks: the firing hand holds the pistol grip, not the wrist. */
export function pistolGripO(zFront: number, wristBot = -0.022): Vec3 {
  return [0, -(wristBot - 0.04), -(zFront + 0.078)];
}
