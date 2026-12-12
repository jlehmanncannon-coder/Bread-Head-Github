import { PAL, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { tubeX } from './geom';
import type { YZ } from './geom';
import { engrave } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import { band, barrel, barrelLength, forend, longCommon, pistolGripO, screws, stock, swivel, triggerGroup } from './longgun';
import type { BarrelShape } from './longgun';
import type { Gun } from './rig';
import { rot, slide } from './rig';

// ====================================================================== shared rifle skeleton

interface Skeleton {
  zR: number;
  zF: number;
  boreY: number;
  yb: number;
  yt: number;
  rb: number;
  muzzleZ: number;
  B: number;
}

interface StockOpts {
  style: 'straight' | 'pistol';
  butt: 'crescent' | 'carbine' | 'flat' | 'shotgun';
  /** 'full': military stock to near the muzzle with bands; 'half': rifle forend; 'short': stub forend. */
  forend: 'full' | 'half' | 'short' | 'slide';
  forendLen?: number;
  cap?: 'metal' | 'schnabel' | 'band' | 'none' | 'nose_brass';
  bands?: number;
  ramrod?: boolean;
  /** A light, slim stock (boys' and small-game rifles). */
  small?: boolean;
}

function skeleton(g: Gun, w: WeaponData, recLen: number, recH: number, rb: number, smooth = false): Skeleton {
  const B = barrelLength(g, w.barrel_length_m || 0.7, smooth);
  const zR = -0.035;
  const zF = zR - recLen;
  const yb = 0.012;
  const yt = yb + recH;
  const boreY = yt - recH * 0.4;
  return { zR, zF, boreY, yb, yt, rb: rb * (g.o.barrel === 'octagon' ? 1.12 : 1), muzzleZ: zF - B, B };
}

function furnishing(g: Gun, sk: Skeleton, so: StockOpts) {
  const body = g.body;
  const st = stock(g, body, {
    style: so.style, butt: so.butt, zFront: sk.zR, frontTop: sk.yt - 0.012, frontBot: sk.yb,
    buttZ: so.small ? 0.28 : 0.3, heelY: so.small ? 0.016 : 0.02, toeY: so.small ? -0.072 : -0.1, wristTop: so.small ? 0.018 : 0.022,
    wristBot: so.small ? -0.018 : -0.022, hx: so.small ? 0.0145 : undefined,
  });
  const below = sk.boreY - sk.rb;
  let fz1 = sk.zF;
  if (so.forend !== 'slide') {
    const len = so.forend === 'full' ? sk.B - (so.forendLen ?? 0.08) : so.forendLen ?? (so.forend === 'half' ? 0.3 : 0.18);
    fz1 = sk.zF - Math.min(len, sk.B - 0.05);
    forend(g, body, {
      z0: sk.zF + 0.004, z1: fz1, top: sk.boreY + (so.forend === 'full' ? sk.rb * 0.2 : -sk.rb * 0.2), bottom: below - (so.forend === 'full' ? 0.026 : 0.02),
      hx: sk.rb + (so.forend === 'full' ? 0.006 : 0.004), cap: so.cap ?? 'metal',
    });
    const nb = so.bands ?? 0;
    for (let i = 0; i < nb; i++) {
      const z = fz1 + 0.03 + i * Math.min(0.2, (sk.zF - fz1) * 0.35);
      band(g, body, z, sk.boreY + sk.rb + 0.003, below - 0.028, sk.rb + 0.008, 0.016);
    }
    if (so.ramrod) {
      g.tube(body, 0.0035, fz1 + 0.01, sk.muzzleZ + 0.012, 0, below - 0.008, 6, 'steel');
      g.tube(body, 0.0055, sk.muzzleZ + 0.022, sk.muzzleZ + 0.012, 0, below - 0.008, 6, 'steel');
    }
  }
  return { st, fz1, below };
}

function finishLong(g: Gun, w: WeaponData, sk: Skeleton, st: { slingRear: Vec3 }, fz1: number, extra: { tang?: number; rearZ?: number; ejection: Vec3; loading: Vec3; ejectionParent?: string; loadingParent?: string; slingFront?: Vec3; support?: Vec3; height?: number }) {
  const slingFront: Vec3 = extra.slingFront ?? [0, sk.boreY - sk.rb - 0.03, fz1 + 0.06];
  swivel(g, g.body, slingFront);
  swivel(g, g.body, st.slingRear);
  longCommon(g, g.body, {
    sights: {
      barrelTopFront: sk.boreY + sk.rb * 0.92, barrelTopRear: sk.boreY + sk.rb, frontZ: sk.muzzleZ + 0.022, rearZ: extra.rearZ ?? sk.zF - 0.12,
      tangY: extra.tang ?? 0.03, tangZ: sk.zR + 0.03, height: extra.height ?? sk.rb + 0.013, boreY: sk.boreY, mountY: sk.yt, mountZ: sk.zR - (sk.zR - sk.zF) * 0.5,
      rifle: !w.tags.includes('smoothbore'),
    },
    slingFront, slingRear: st.slingRear,
    supportHand: extra.support ?? [0, sk.boreY - sk.rb - 0.03, sk.zF - 0.16],
    scopeMount: w.tags.includes('rifle_length') || w.tags.includes('long_rifle') ? [0, sk.yt, sk.zR - (sk.zR - sk.zF) * 0.5] : undefined,
    ejection: extra.ejection, ejectionParent: extra.ejectionParent, loading: extra.loading, loadingParent: extra.loadingParent,
  });
  g.rig.anchor('muzzle', [0, sk.boreY, sk.muzzleZ]);
}

/** A side-lock hammer on the right (trapdoor, Sharps, muzzle-loader) with its lock plate. */
function sideHammer(g: Gun, sk: Skeleton, x: number, z: number, big = 1): void {
  const body = g.body;
  g.slab(body, [[sk.boreY + 0.004, z - 0.03], [sk.boreY - 0.002, z + 0.06], [sk.boreY - 0.026, z + 0.07], [sk.boreY - 0.03, z - 0.03]], 0.003, 'frame', x + 0.003);
  const hp: Vec3 = [x + 0.006, sk.boreY - 0.012, z + 0.01];
  const ham = g.rig.pb(hp);
  g.slab(ham, [
    [hp[1] - 0.006, hp[2] - 0.004], [sk.boreY + 0.008, hp[2] - 0.022], [sk.boreY + 0.016, hp[2] - 0.024], [sk.boreY + 0.018, hp[2] - 0.012],
    [sk.boreY + 0.024 * big, hp[2] + 0.012], [sk.boreY + 0.018 * big, hp[2] + 0.018], [sk.boreY + 0.008, hp[2] + 0.002], [hp[1] - 0.002, hp[2] + 0.01],
  ], 0.004, 'frame', x + 0.006);
  g.rig.part('hammer', ham, hp, rot('x', 0.7, 'cocked'));
}

/** A central hammer rising from the receiver tang. */
function centreHammer(g: Gun, sk: Skeleton, z: number, big = 1, role: string = 'trim'): void {
  const hp: Vec3 = [0, sk.boreY - 0.012, z];
  const ham = g.rig.pb(hp);
  const top = sk.yt + 0.016 * big;
  g.slab(ham, [
    [hp[1] - 0.008, hp[2] - 0.004], [sk.yt - 0.004, hp[2] - 0.01], [top - 0.004, hp[2] - 0.006], [top + 0.003, hp[2] + 0.012],
    [top - 0.002, hp[2] + 0.024], [top - 0.008, hp[2] + 0.014], [sk.yt - 0.006, hp[2] + 0.008], [hp[1] - 0.004, hp[2] + 0.008],
  ], 0.0055 * big, role);
  g.rig.part('hammer', ham, hp, rot('x', 0.65, 'cocked'));
}

// ====================================================================== block actions

export interface BlockSpec {
  kind: 'block';
  model: 'trapdoor' | 'rolling' | 'sharps' | 'hepburn' | 'favorite';
  recLen: number;
  recH: number;
  rb: number;
  barrelShape: BarrelShape;
  stock: StockOpts;
  furniture: 'match' | 'brass' | 'steel';
  defaults: Partial<WeaponOptions>;
}

export function buildBlock(w: WeaponData, spec: BlockSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const O = spec.stock.style === 'pistol' ? pistolGripO(-0.035) : ([0, 0, 0] as Vec3);
  const { g, rig } = startGun(w, spec.defaults, options, seed, O, spec.furniture);
  const sk = skeleton(g, w, spec.recLen, spec.recH, spec.rb);
  const body = rig.body;
  const { zR, zF, boreY, yb, yt, rb } = sk;
  const hx = spec.model === 'favorite' ? 0.0145 : 0.019;
  const m = spec.model;

  // receiver
  const rec: YZ[] = m === 'trapdoor'
    ? [[boreY + rb, zF], [boreY + rb, zF + 0.075], [boreY - 0.004, zR - 0.01], [boreY - 0.012, zR], [yb, zR], [yb, zF]]
    : m === 'rolling'
      ? [[boreY + rb + 0.002, zF], [boreY + rb + 0.004, zF + 0.012], [boreY + 0.008, zR - 0.02], [boreY - 0.004, zR], [yb, zR], [yb - 0.006, zF + 0.03], [yb, zF]]
      : [[yt - 0.006, zF], [yt, zF + 0.012], [yt, zR - 0.016], [yt - 0.014, zR], [yb, zR], [yb, zF + 0.01], [yb + 0.006, zF]];
  g.slab(body, rec, hx, 'frame');
  screws(g, body, hx, [[boreY - 0.016, zF + 0.025], [boreY - 0.02, zR - 0.025]]);
  barrel(g, body, zF + 0.004, sk.muzzleZ, boreY, rb, rb * (spec.barrelShape === 'octagon' ? 1 : 0.88), o(g).barrel === 'octagon' ? 'octagon' : spec.barrelShape);
  const { st, fz1 } = furnishing(g, sk, spec.stock);
  g.bar(body, 0, 0.026, zR, zR + 0.06, 0.012, 0.005, 'frame');

  let ejection: Vec3 = [0, boreY + 0.01, zF + 0.04];
  let loading: Vec3 = [0, boreY, zF + 0.01];
  if (m === 'trapdoor') {
    // the trapdoor: a hinged block on top of the breech
    const bp: Vec3 = [0, boreY + rb + 0.002, zF + 0.004];
    const blk = rig.pb(bp);
    g.slab(blk, [[boreY + rb + 0.004, zF + 0.004], [boreY + rb + 0.004, zF + 0.07], [boreY + 0.002, zF + 0.084], [boreY - 0.012, zF + 0.084], [boreY - 0.012, zF + 0.004]], hx * 0.85, 'frame');
    g.box(blk, [0.012, 0.008, 0.01], [0, boreY + rb + 0.006, zF + 0.074], 'trim');
    rig.part('breech_block', blk, bp, rot('x', -1.75, 'open', { note: 'hinged at its front; flips up and forward' }));
    sideHammer(g, sk, hx, zR - 0.02);
    triggerGroup(g, yb, zR - 0.02);
    ejection = [0, boreY + 0.02, zF + 0.04];
    loading = [0, boreY, zF + 0.02];
    rig.poses.open = { hammer: 0.5, breech_block: 1 };
  } else if (m === 'rolling') {
    const bp: Vec3 = [0, boreY - 0.022, zR - 0.045];
    const blk = rig.pb(bp);
    g.slab(blk, [[boreY - 0.024, zR - 0.06], [boreY + 0.01, zR - 0.064], [boreY + 0.026, zR - 0.056], [boreY + 0.022, zR - 0.046], [boreY + 0.01, zR - 0.044], [boreY - 0.024, zR - 0.034]], hx * 0.8, 'frame');
    rig.part('breech_block', blk, bp, rot('x', 0.95, 'open', { note: 'thumb the spur back: the block rolls back about its pin' }));
    const hp: Vec3 = [0, boreY - 0.02, zR - 0.016];
    const ham = rig.pb(hp);
    g.slab(ham, [[boreY - 0.024, zR - 0.026], [boreY + 0.006, zR - 0.03], [boreY + 0.03, zR - 0.02], [boreY + 0.036, zR - 0.002], [boreY + 0.028, zR + 0.004], [boreY + 0.008, zR - 0.006], [boreY - 0.024, zR - 0.006]], hx * 0.8, 'frame');
    rig.part('hammer', ham, hp, rot('x', 0.75, 'cocked'));
    triggerGroup(g, yb, zR - 0.02);
    rig.poses.open = { hammer: 1, breech_block: 1 };
  } else {
    // falling blocks: a lever (guard or side lever) drops the block straight down
    const bp: Vec3 = [0, boreY, zF + 0.03];
    const blk = rig.pb(bp);
    g.bar(blk, 0, boreY - 0.004, zF + 0.006, zF + 0.055, hx * 1.6, yt - yb - 0.02, shade(g.paint.c('frame'), -0.12));
    g.bar(blk, 0, yt - 0.009, zF + 0.006, zF + 0.055, hx * 1.6 + 0.0004, 0.004, 'trim');
    rig.part('breech_block', blk, bp, slide('y', -(yt - yb) * 0.55, 'open'));
    if (m === 'sharps') sideHammer(g, sk, hx, zR - 0.02, 1.1);
    else centreHammer(g, sk, zR - 0.014, m === 'favorite' ? 0.8 : 1);
    if (m === 'hepburn') {
      const lp: Vec3 = [hx + 0.003, boreY - 0.01, zF + 0.05];
      const lev = rig.pb(lp);
      g.chain(lev, [[lp[1], lp[2]], [boreY - 0.03, lp[2] + 0.03], [boreY - 0.034, lp[2] + 0.045]], 0.005, 0.006, 'trim', hx + 0.003);
      rig.part('lever', lev, lp, rot('x', 0.9, 'open', { drives: ['breech_block'], note: 'side lever on the right' }));
      triggerGroup(g, yb, zR - 0.02);
    } else {
      // the trigger guard is the lever
      const lp: Vec3 = [0, yb - 0.002, zF + 0.012];
      const lev = rig.pb(lp);
      const lb = yb - (m === 'favorite' ? 0.036 : 0.04);
      g.chain(lev, [[lp[1], lp[2]], [yb - 0.004, zR - 0.055], [lb, zR - 0.05], [lb - 0.002, zR - 0.01], [lb + 0.012, zR + 0.024], [-0.014, zR + 0.05]], 0.009, 0.0065, 'frame');
      rig.part('lever', lev, lp, rot('x', 0.85, 'open', { drives: ['breech_block'] }));
      triggerGroup(g, yb, zR - 0.025, 'furn', false);
    }
    rig.poses.open = { lever: 1, breech_block: 1, hammer: 0.5 };
  }
  rig.poses.cocked = { hammer: 1 };
  rig.poses.loading = rig.poses.open;
  engrave(g, body, [{ x: hx, y0: yb + 0.004, y1: boreY + 0.004, z0: zR - 0.008, z1: zF + 0.012, main: true }]);
  finishLong(g, w, sk, st, fz1, { ejection, loading, rearZ: zF - (sk.B > 0.8 ? 0.18 : 0.12) });
  return finishGun(g, w, { mechanism: `block_${m}`, bores: [[0, boreY]] });
}

const o = (g: Gun) => g.o;

// ====================================================================== bolt actions

export interface BoltSpec {
  kind: 'bolt';
  model: 'hotchkiss' | 'side_gate';
  rb: number;
  stock: StockOpts;
  defaults: Partial<WeaponOptions>;
}

export function buildBolt(w: WeaponData, spec: BoltSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0], 'match');
  const sk = skeleton(g, w, 0.19, 0.046, spec.rb);
  const body = rig.body;
  const { zR, zF, boreY, yb, rb } = sk;
  const rr = 0.016;
  // round receiver with a flat underside and the trigger housing below
  g.tube(body, rr, zR - 0.004, zF, 0, boreY, 10, 'frame');
  g.bar(body, 0, (boreY + yb) / 2 - 0.004, zR - 0.01, zF + 0.01, 0.026, boreY - yb, 'frame');
  barrel(g, body, zF + 0.004, sk.muzzleZ, boreY, rb, rb * 0.82, o(g).barrel === 'octagon' ? 'octagon' : 'round');
  // a stepped reinforce at the breech
  g.tube(body, rb * 1.18, zF, zF - 0.07, 0, boreY, 10, 'barrel');
  const { st, fz1 } = furnishing(g, sk, spec.stock);
  // ejection port on the right
  g.bar(body, rr * 0.95, boreY + 0.004, zR - 0.03, zR - 0.1, 0.002, 0.014, 'bore');
  let loading: Vec3 = [0, boreY + 0.012, zR - 0.07];
  if (spec.model === 'side_gate') {
    // the side magazine box bulging on the right, and its gate
    g.slab(body, [[boreY - 0.002, zF + 0.02], [boreY - 0.002, zR - 0.04], [yb - 0.012, zR - 0.05], [yb - 0.012, zF + 0.03]], 0.008, 'frame', rr + 0.006);
    const gp: Vec3 = [rr + 0.016, yb - 0.008, zF + 0.04];
    const gate = rig.pb(gp);
    g.box(gate, [0.004, boreY - yb + 0.004, 0.11], [rr + 0.016, (boreY + yb) / 2 - 0.004, zF + 0.085], 'frame');
    g.box(gate, [0.006, 0.006, 0.012], [rr + 0.019, boreY - 0.006, zF + 0.085], 'trim');
    rig.part('loading_gate', gate, gp, rot('z', -1.35, 'open', { note: 'hinged along its lower edge, falls open to the right' }));
    loading = [rr + 0.02, boreY - 0.012, zF + 0.085];
    // magazine cut-off lever
    g.box(body, [0.004, 0.006, 0.016], [-rr - 0.002, boreY - 0.004, zR - 0.02], 'trim');
  }
  // the bolt: rotates up on its axis, then slides back
  const bp: Vec3 = [0, boreY, zR];
  const bolt = rig.pb(bp);
  const bRole = o(g).bolt === 'polished' ? PAL.nickel : 'bright';
  g.tube(bolt, 0.0105, zR - 0.1, zR + 0.03, 0, boreY, 8, bRole);
  g.tube(bolt, 0.008, zR + 0.03, zR + 0.045, 0, boreY, 6, 'trim');
  // handle and knob, out to the right and down
  g.seg(bolt, [boreY, zR + 0.008], [boreY - 0.004, zR + 0.012], 0.05, 0.007, bRole, 0.03);
  tubeX(bolt, 0.0085, 0.05, 0.062, boreY - 0.006, zR + 0.012, 8, g.paint.c(bRole));
  rig.part('bolt', bolt, bp, {
    type: 'rotate_slide', axis: 'z', rest: 0, limit: 1.25, slide_axis: 'z', slide_limit: 0.095, split: 0.35, at_limit: 'open',
    note: 'first 35% of travel lifts the handle (rotation about z), the rest draws the bolt back',
  });
  triggerGroup(g, yb, zR - 0.025);
  rig.poses.open = { bolt: 1 };
  rig.poses.loading = spec.model === 'side_gate' ? { loading_gate: 1 } : { bolt: 1 };
  rig.poses.cocked = {};
  engrave(g, body, [{ x: 0.013, y0: yb + 0.002, y1: boreY - 0.006, z0: zR - 0.012, z1: zF + 0.02, main: true }]);
  finishLong(g, w, sk, st, fz1, { ejection: [rr + 0.002, boreY + 0.006, zR - 0.065], loading });
  return finishGun(g, w, { mechanism: `bolt_${spec.model}`, bores: [[0, boreY]] });
}

// ====================================================================== pump

export interface PumpSpec {
  kind: 'pump';
  rb: number;
  defaults: Partial<WeaponOptions>;
}

export function buildPump(w: WeaponData, spec: PumpSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0], 'match');
  const sk = skeleton(g, w, 0.2, 0.068, spec.rb, true);
  const body = rig.body;
  const { zR, zF, boreY, yb, yt, rb } = sk;
  const hx = 0.021;
  g.slab(body, [[yt - 0.006, zF], [yt, zF + 0.012], [yt, zR - 0.02], [yt - 0.018, zR], [yb, zR], [yb, zF + 0.01], [yb + 0.006, zF]], hx, 'frame');
  g.bar(body, hx, boreY + 0.002, zR - 0.04, zR - 0.12, 0.002, 0.022, 'bore');
  barrel(g, body, zF + 0.004, sk.muzzleZ, boreY, rb, rb * 0.9, 'round');
  const rt = 0.0105;
  const ty = boreY - rb - rt + 0.0015;
  const tubeEnd = o(g).magazine === 'extended' ? sk.muzzleZ + 0.03 : zF - sk.B * 0.7;
  g.tube(body, rt, zF + 0.004, tubeEnd, 0, ty, 8, 'barrel');
  g.tube(body, rt * 1.12, tubeEnd + 0.012, tubeEnd, 0, ty, 8, 'trim');
  band(g, body, tubeEnd + 0.02, boreY + rb * 0.5, ty - rt * 0.8, rb, 0.01);
  const { st } = furnishing(g, sk, { style: 'straight', butt: 'shotgun', forend: 'slide' });
  // the slide handle: grooved wood around the tube, rides the action bars
  const pp: Vec3 = [0, ty, zF - 0.05];
  const pump = rig.pb(pp);
  const p0 = zF - 0.045, p1 = zF - 0.205;
  g.tube(pump, rt + 0.012, p0, p1, 0, ty - 0.003, 8, 'wood', { sy: 0.9 });
  for (let i = 1; i < 6; i++) g.tube(pump, rt + 0.0125, p0 - i * 0.027, p0 - i * 0.027 - 0.004, 0, ty - 0.003, 8, 'woodDark', { cap0: null, cap1: null });
  g.bar(pump, -0.012, ty + 0.004, p0 + 0.002, zF + 0.01, 0.003, 0.005, 'trim');
  rig.part('pump', pump, pp, slide('z', 0.095, 'back', { drives: ['bolt', 'hammer'] }));
  const bp: Vec3 = [0, boreY, zR - 0.02];
  const bolt = rig.pb(bp);
  g.bar(bolt, hx - 0.003, boreY + 0.002, zR - 0.04, zR - 0.12, 0.004, 0.018, 'bright');
  rig.part('bolt', bolt, bp, slide('z', 0.08, 'open'));
  centreHammer(g, sk, zR - 0.016, 1, 'trim');
  triggerGroup(g, yb, zR - 0.025, 'frame');
  rig.poses.open = { pump: 1, bolt: 1, hammer: 1 };
  rig.poses.loading = {};
  rig.poses.cocked = { hammer: 1 };
  engrave(g, body, [{ x: hx, y0: yb + 0.004, y1: yt - 0.008, z0: zR - 0.012, z1: zF + 0.01, main: true }]);
  finishLong(g, w, sk, st, p1, {
    ejection: [hx + 0.002, boreY + 0.002, zR - 0.08], loading: [0, yb - 0.002, zF + 0.04],
    slingFront: [0, ty - rt - 0.004, tubeEnd + 0.02], support: [0, ty - 0.02, (p0 + p1) / 2], height: rb + 0.008,
  });
  return finishGun(g, w, { mechanism: 'pump', bores: [[0, boreY]] });
}

// ====================================================================== muzzle-loader

export interface MuzzleSpec {
  kind: 'muzzle';
  rb: number;
  defaults: Partial<WeaponOptions>;
}

export function buildMuzzleloader(w: WeaponData, spec: MuzzleSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0], 'brass');
  const sk = skeleton(g, w, 0.06, 0.04, spec.rb);
  const body = rig.body;
  const { zR, zF, boreY, yb, rb } = sk;
  // breech plug and tang
  g.tube(body, rb * 1.05, zR, zF, 0, boreY, 6, 'barrel', { phase: 0 });
  barrel(g, body, zF + 0.002, sk.muzzleZ, boreY, rb, rb * 0.9, 'hex');
  const { st, fz1 } = furnishing(g, sk, { style: 'straight', butt: 'flat', forend: 'full', forendLen: 0.09, cap: 'nose_brass', bands: 2, ramrod: false });
  g.slab(body, [[boreY - rb * 0.6, zR + 0.003], [boreY - rb * 0.6, zF], [yb, zF], [yb, zR + 0.003]], 0.017, 'wood');
  // percussion lock on the right: plate, nipple, hammer
  sideHammer(g, sk, 0.017, zR - 0.03, 1.15);
  g.box(body, [0.008, 0.012, 0.008], [rb + 0.004, boreY + 0.004, zF + 0.012], 'trim');
  triggerGroup(g, yb, zR - 0.02, 'furn');
  // ramrod under the barrel, withdrawn through the muzzle
  const rp: Vec3 = [0, boreY - rb - 0.012, sk.muzzleZ + 0.02];
  const rr = rig.pb(rp);
  g.tube(rr, 0.0035, fz1 + 0.05, sk.muzzleZ + 0.01, 0, rp[1], 6, 'steel');
  g.tube(rr, 0.0055, sk.muzzleZ + 0.022, sk.muzzleZ + 0.008, 0, rp[1], 6, 'brass');
  rig.part('ramrod', rr, rp, slide('z', -0.75, 'withdrawn', { note: 'drawn forward out of its pipes; turn it and ram down the bore' }));
  g.bar(body, 0, rp[1], sk.muzzleZ + 0.11, sk.muzzleZ + 0.13, 0.01, 0.01, 'brass');
  rig.poses.cocked = { hammer: 1 };
  rig.poses.open = { hammer: 0.5 };
  rig.poses.loading = { ramrod: 1, hammer: 0.5 };
  finishLong(g, w, sk, st, fz1, {
    ejection: [0.02, boreY + 0.006, zF + 0.012], loading: [0, boreY, sk.muzzleZ], rearZ: zF - 0.2, tang: 0.03,
  });
  return finishGun(g, w, { mechanism: 'muzzleloader', bores: [[0, boreY]], load_phases: ['powder', 'bullet', 'ram', 'cap'] });
}
