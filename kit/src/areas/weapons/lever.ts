import { PAL, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { line, tubeZ } from './geom';
import type { YZ } from './geom';
import { engrave } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import { band, barrel, barrelLength, forend, longCommon, pistolGripO, saddleRing, screws, stock, swivel } from './longgun';
import type { BarrelShape } from './longgun';
import { rot, slide } from './rig';

/** Lever actions: the toggle-link rifles, the big-bore '86, the slick '92, the butt-fed carbine and the lever shotgun. */
export interface LeverSpec {
  kind: 'lever';
  model: 'toggle' | 'm86' | 'm92' | 'henry' | 'spencer' | 'm87';
  carbine: boolean;
  recLen: number;
  recH: number;
  barrelShape: BarrelShape;
  rb: number;
  tube: 'full' | 'half' | 'integral' | 'butt';
  forend: 'rifle' | 'carbine' | 'none' | 'shotgun';
  butt: 'crescent' | 'carbine' | 'shotgun';
  stockStyle: 'straight' | 'pistol';
  dustCover: boolean;
  gate: boolean;
  saddleRing: boolean;
  furniture: 'brass' | 'match' | 'steel';
  defaults: Partial<WeaponOptions>;
}

export function buildLever(w: WeaponData, spec: LeverSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const O = spec.stockStyle === 'pistol' ? pistolGripO(-0.04) : ([0, 0, 0] as Vec3);
  const { g, rig } = startGun(w, spec.defaults, options, seed, O, spec.furniture);
  const o = g.o;
  const body = rig.body;
  const smooth = w.tags.includes('smoothbore');
  const B = barrelLength(g, w.barrel_length_m || 0.6, smooth);

  // ------------------------------------------------ layout
  const zR = -0.04;
  const zF = zR - spec.recLen;
  const yb = 0.014;
  const yt = yb + spec.recH;
  const boreY = yt - spec.recH * 0.36;
  const rb = spec.rb * (o.barrel === 'octagon' ? 1.12 : 1);
  const shape: BarrelShape = o.barrel === 'octagon' ? 'octagon' : spec.barrelShape;
  const muzzleZ = zF - B;
  const recHx = spec.model === 'm87' ? 0.022 : spec.model === 'm92' ? 0.0165 : 0.0185;

  // ------------------------------------------------ receiver
  const rec: YZ[] = spec.model === 'spencer'
    ? [[yt - 0.006, zF], [yt, zF + 0.01], [yt, zR - 0.012], [yt - 0.016, zR], [yb - 0.012, zR], [yb - 0.018, zR - 0.03], [yb - 0.018, zF + 0.02], [yb - 0.004, zF]]
    : spec.model === 'm87'
      ? [[boreY + 0.012, zF], [yt - 0.004, zF + 0.03], [yt - 0.004, zR - 0.075], [yb + 0.002, zR], [yb, zR - 0.01], [yb, zF + 0.012], [yb + 0.008, zF]]
      : [[yt - 0.007, zF], [yt, zF + 0.014], [yt, zR - 0.014], [yt - 0.016, zR], [yb + 0.004, zR], [yb, zR - 0.012], [yb, zF + 0.012], [yb + 0.007, zF]];
  const recRole = spec.furniture === 'brass' && o.finish !== 'nickel' && o.finish !== 'gold' ? 'furn' : 'frame';
  g.slab(body, rec, recHx, recRole);
  // upper and lower tangs over the wrist
  g.bar(body, 0, 0.026, zR, zR + 0.07, 0.012, 0.005, recRole);
  g.seg(body, [yb - 0.001, zR + 0.002], [-0.019, zR + 0.072], 0.011, 0.005, recRole);
  screws(g, body, recHx, [[boreY - 0.016, zR - 0.03], [boreY - 0.004, zF + 0.035]]);
  // receiver side plate line
  if (spec.model === 'toggle' || spec.model === 'm86' || spec.model === 'm92') {
    for (const s of [1, -1] as const) line(body, s * (recHx + 0.0005), s, [yb + spec.recH * 0.3, zF + spec.recLen * 0.18], [yb + spec.recH * 0.3, zF + spec.recLen * 0.72], 0.002, shade(g.paint.c(recRole), -0.25));
  }
  if (spec.model === 'm87') {
    // open top where the rolling block sits; a dark well
    g.bar(body, 0, yt - 0.002, zR - 0.07, zR - 0.005, recHx * 1.2, 0.002, 'bore');
  }

  // ------------------------------------------------ barrel, tube, forend
  barrel(g, body, zF + 0.004, muzzleZ, boreY, rb, rb * (shape === 'round' ? 0.94 : 1), shape);
  const rt = smooth ? 0.0105 : 0.0085;
  const tubeY = boreY - rb - rt + 0.0015;
  let tubeEnd = zF;
  if (spec.tube === 'full') tubeEnd = muzzleZ + 0.02 + (o.magazine === 'extended' ? 0 : 0);
  else if (spec.tube === 'half') tubeEnd = o.magazine === 'extended' ? muzzleZ + 0.03 : zF - B * 0.62;
  else if (spec.tube === 'integral') tubeEnd = muzzleZ + 0.11;
  if (spec.tube !== 'butt') {
    g.tube(body, rt, zF + 0.002, tubeEnd, 0, tubeY, 8, 'barrel', { cap0: null });
    if (spec.tube !== 'integral') g.tube(body, rt * 1.12, tubeEnd + 0.012, tubeEnd, 0, tubeY, 8, 'trim', { cap0: null });
    if (spec.tube === 'integral') {
      // the slot the follower runs in
      g.bar(body, rt * 0.6, tubeY, zF - 0.01, tubeEnd + 0.01, 0.003, 0.003, 'bore');
    }
  }
  const forendLen = spec.forend === 'carbine' ? 0.2 : spec.forend === 'shotgun' ? 0.24 : 0.25;
  const fz1 = Math.max(zF - forendLen, muzzleZ + 0.08);
  if (spec.forend !== 'none') {
    forend(g, body, {
      z0: zF + 0.002, z1: fz1, top: boreY - rb * 0.15, bottom: tubeY - rt - 0.006, hx: rb + 0.004,
      cap: spec.forend === 'carbine' ? 'band' : 'metal',
    });
  }
  if (spec.tube === 'full' || spec.tube === 'half' || spec.tube === 'integral') {
    const bz = spec.tube === 'integral' ? zF - 0.04 : tubeEnd + 0.03;
    if (spec.tube !== 'integral') band(g, body, bz, boreY + rb * 0.6, tubeY - rt * 0.8, rb * 0.95, 0.01);
  }
  if (spec.carbine && spec.forend !== 'none') band(g, body, (fz1 + muzzleZ) / 2 + 0.05, boreY + rb + 0.002, boreY - rb - 0.004, rb + 0.002, 0.01);

  // ------------------------------------------------ stock
  const st = stock(g, body, {
    style: spec.stockStyle, butt: spec.butt, zFront: zR, frontTop: yt - 0.018, frontBot: spec.model === 'spencer' ? yb - 0.012 : yb + 0.002,
    buttZ: spec.carbine ? 0.285 : 0.295, heelY: 0.021, toeY: -0.1, wristTop: 0.022,
  });
  if (spec.tube === 'butt') {
    // the cartridge tube lives in the butt; its cap shows in the butt plate
    const my = -0.032;
    const mp: Vec3 = [0, my, st.buttZ];
    const mag = rig.pb(mp);
    g.tube(mag, 0.009, st.buttZ - 0.2, st.buttZ + 0.012, 0, my, 8, 'barrel', { cap1: g.paint.c('brass') });
    g.box(mag, [0.006, 0.012, 0.006], [0, my, st.buttZ + 0.014], 'brass');
    rig.part('magazine', mag, mp, slide('z', 0.24, 'withdrawn', { note: 'butt tube pulls straight out of the stock' }));
  }
  if (spec.saddleRing) saddleRing(g, body, recHx, boreY - 0.012, zR - 0.06, zR - 0.02);

  // ------------------------------------------------ moving parts
  // trigger
  const tp: Vec3 = [0, yb + 0.002, zR - 0.028];
  const trg = rig.pb(tp);
  const tRole = o.trigger === 'light' ? 'gold' : 'trim';
  g.chain(trg, [[tp[1], tp[2]], [yb - 0.016, tp[2] + 0.001], [yb - 0.024, tp[2] + 0.007]], 0.005, 0.0045, tRole);
  if (o.trigger === 'set') g.chain(trg, [[tp[1], tp[2] + 0.01], [yb - 0.02, tp[2] + 0.014]], 0.004, 0.004, tRole);
  rig.part('trigger', trg, tp, rot('x', -0.3, 'pulled'));

  // lever
  const big = o.lever === 'big_loop' ? 1.35 : 1;
  const lp: Vec3 = [0, yb - 0.002, zF + 0.028];
  const lev = rig.pb(lp);
  const loopFront = zR - 0.055 - (big - 1) * 0.03;
  const lb = yb - 0.06 * big;
  const leverPts: YZ[] = spec.model === 'spencer'
    ? [[yb - 0.012, lp[2]], [yb - 0.02, zR - 0.06], [lb, zR - 0.055], [lb - 0.004, zR - 0.015], [lb + 0.012, zR + 0.024], [-0.016, zR + 0.05]]
    : [[lp[1], lp[2]], [yb - 0.004, loopFront + 0.004], [yb - 0.03, loopFront], [lb + 0.004, loopFront + 0.018], [lb, zR - 0.01], [lb + 0.014, zR + 0.024], [-0.014, zR + 0.05]];
  g.chain(lev, leverPts, 0.0095, 0.0068, 'trim');
  if (spec.model !== 'spencer') g.bar(lev, 0, yb - 0.001, lp[2] - 0.005, loopFront + 0.006, 0.012, 0.007, 'trim');
  rig.part('lever', lev, lp, rot('x', o.lever === 'short' ? 0.62 : spec.model === 'spencer' ? 0.7 : 0.95, 'open', {
    drives: spec.model === 'm87' ? ['breech_block', 'hammer'] : spec.model === 'spencer' ? [] : ['bolt', 'hammer'],
    note: 'loop swings down and forward',
  }));

  // bolt (Winchester-type toggle and vertical-lock actions), or the rolling breech of the lever shotgun
  let ejection: Vec3 = [0, yt + 0.004, zR - spec.recLen * 0.35];
  let ejParent: string | undefined;
  if (spec.model === 'm87') {
    const bp: Vec3 = [0, yb + 0.012, zR - 0.07];
    const blk = rig.pb(bp);
    g.slab(blk, [[boreY - 0.012, zR - 0.072], [yt - 0.004, zR - 0.072], [yt - 0.004, zR - 0.016], [boreY + 0.006, zR - 0.004], [boreY - 0.012, zR - 0.004]], recHx * 0.8, 'frame');
    rig.part('breech_block', blk, bp, rot('x', 0.85, 'open', { note: 'rolls back and down with the lever, carrying the hammer' }));
    ejection = [0, boreY + 0.01, zR - 0.07];
  } else if (spec.model !== 'spencer') {
    const bolt0: Vec3 = [0, boreY, zR - 0.004];
    const bolt = rig.pb(bolt0);
    const bl = spec.recLen * 0.5;
    g.bar(bolt, 0, boreY, zR - bl, zR - 0.002, 0.014, 0.017, o.bolt === 'polished' ? PAL.nickel : 'trim');
    g.box(bolt, [0.008, 0.008, 0.01], [0, boreY + 0.006, zR + 0.002], o.bolt === 'polished' ? PAL.nickel : 'trim');
    rig.part('bolt', bolt, bolt0, slide('z', bl * 0.85, 'open'));
    if (spec.dustCover) {
      const dc0: Vec3 = [0, yt, zR - 0.01];
      const dc = rig.pb(dc0);
      g.bar(dc, 0, yt + 0.002, zR - 0.075, zR - 0.012, 0.014, 0.004, 'trim');
      g.bar(dc, 0, yt + 0.005, zR - 0.022, zR - 0.016, 0.006, 0.004, 'trim');
      rig.part('dust_cover', dc, dc0, slide('z', 0.055, 'open', { note: 'rides back on the bolt' }));
    }
  }

  // hammer
  const hp: Vec3 = spec.model === 'm87' ? [0, boreY - 0.004, zR - 0.03] : [0, boreY - 0.014, zR - 0.012];
  const ham = rig.pb(hp);
  const hTop = yt + (spec.model === 'spencer' ? 0.024 : 0.018);
  g.slab(ham, [
    [hp[1] - 0.008, hp[2] - 0.004], [yt - 0.004, hp[2] - 0.008], [hTop - 0.006, hp[2] - 0.004], [hTop + 0.002, hp[2] + 0.012],
    [hTop - 0.003, hp[2] + 0.024], [hTop - 0.009, hp[2] + 0.014], [yt - 0.006, hp[2] + 0.008], [hp[1] - 0.004, hp[2] + 0.008],
  ], 0.0055, 'trim');
  rig.part('hammer', ham, hp, rot('x', 0.62, 'cocked'), spec.model === 'm87' ? 'breech_block' : undefined);

  // loading gate on the right, or the front-loading sleeve of the toggle rifle without a forend
  let loading: Vec3 = [recHx + 0.004, boreY - 0.02, zF + 0.035];
  let loadParent: string | undefined;
  if (spec.gate) {
    const gp: Vec3 = [recHx, boreY - 0.021, zF + 0.02];
    const gate = rig.pb(gp);
    g.box(gate, [0.003, 0.017, 0.034], [recHx + 0.0012, boreY - 0.021, zF + 0.037], shade(g.paint.c(recRole), -0.15));
    rig.part('loading_gate', gate, gp, rot('y', -0.5, 'pressed_in', { note: 'spring gate; rear edge swings inward as a cartridge pushes it' }));
  } else if (spec.tube === 'integral') {
    const sp: Vec3 = [0, boreY, tubeEnd];
    const slv = rig.pb(sp);
    g.tube(slv, rt * 1.05, tubeEnd + 0.002, muzzleZ + 0.012, 0, tubeY, 8, 'trim');
    g.tube(slv, rt * 1.25, muzzleZ + 0.026, muzzleZ + 0.012, 0, tubeY, 8, 'trim');
    g.box(slv, [0.006, 0.01, 0.01], [0, (boreY + tubeY) / 2, muzzleZ + 0.02], 'trim');
    rig.part('magazine_sleeve', slv, sp, rot('z', -1.2, 'open', { note: 'the muzzle end of the tube swings aside to load from the front' }));
    loading = [0, tubeY, tubeEnd];
    loadParent = undefined;
  } else if (spec.tube === 'butt') {
    loading = [0, -0.032, st.buttZ + 0.012];
  } else if (spec.model === 'm87') {
    loading = [0, boreY + 0.012, zR - 0.05];
    loadParent = undefined;
  }

  // ------------------------------------------------ engraving, anchors
  engrave(g, body, [
    { x: recHx, y0: yb + 0.005, y1: yt - 0.008, z0: zR - 0.012, z1: zF + 0.012, main: true },
  ]);
  const slingFront: Vec3 = [0, tubeY - rt - 0.004, Math.max(tubeEnd + 0.05, muzzleZ + 0.1)];
  swivel(g, body, slingFront);
  swivel(g, body, st.slingRear);
  const rifle = !smooth;
  longCommon(g, body, {
    sights: {
      barrelTopFront: boreY + rb * 0.94, barrelTopRear: boreY + rb, frontZ: muzzleZ + 0.022, rearZ: zF - (spec.carbine ? 0.06 : 0.11),
      tangY: 0.03, tangZ: zR + 0.03, height: rb + 0.012, boreY, mountY: yt, mountZ: zR - spec.recLen * 0.5, rifle,
    },
    slingFront, slingRear: st.slingRear,
    supportHand: [0, boreY - rb - 0.03, (zF + fz1) / 2 - 0.02],
    scopeMount: w.tags.includes('rifle_length') || w.tags.includes('long_rifle') ? [0, yt, zR - spec.recLen * 0.5] : undefined,
    ejection, ejectionParent: ejParent, loading, loadingParent: loadParent,
  });
  rig.anchor('muzzle', [0, boreY, muzzleZ]);
  if (smooth) void tubeZ;

  rig.poses.cocked = { hammer: 1 };
  rig.poses.open = spec.model === 'm87' ? { lever: 1, breech_block: 1, hammer: 1 } : spec.model === 'spencer' ? { lever: 1, hammer: 1 } : { lever: 1, bolt: 1, hammer: 1, dust_cover: 1 };
  rig.poses.loading = spec.gate ? { loading_gate: 1, hammer: 0 } : spec.tube === 'integral' ? { magazine_sleeve: 1 } : spec.tube === 'butt' ? { magazine: 1 } : { lever: 1, breech_block: 1, hammer: 1 };
  return finishGun(g, w, {
    mechanism: `lever_${spec.model}`,
    bores: [[0, boreY]],
    receiver: { rear_z: zR, front_z: zF, top_y: yt },
  });
}
