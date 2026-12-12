import * as THREE from 'three';
import { PAL, PartBuilder, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { curve, ring, seg3, tubeY, tubeZ } from './geom';
import type { YZ } from './geom';
import { engrave, sightAnchors } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import type { Gun } from './rig';
import { rot } from './rig';

// ====================================================================== bows

export interface BowSpec {
  kind: 'bow';
  length: number;
  braceZ: number;
  drawM: number;
  twoTone: boolean;
  defaults: Partial<WeaponOptions>;
}

/**
 * A strung bow held at its grip (the origin), limbs up and down, string toward +Z, arrow toward -Z.
 * Pose with poseWeapon(model, { string: f }) for a draw fraction f: limbs bend and the string follows.
 */
export function buildBow(w: WeaponData, spec: BowSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0]);
  const o = g.o;
  const body = rig.body;
  const half = spec.length / 2;
  const riser = 0.09;
  const wood = g.paint.c('wood');
  const back = spec.twoTone ? shade(PAL.woodPale, 0.1) : shade(wood, 0.12);
  // riser and grip
  g.box(body, [0.03, riser * 2, 0.034], [0, 0, 0.002], 'wood');
  const gripCol = o.wrap === 'suede' ? 0x9a7656 : o.wrap === 'silk' ? PAL.velvet : PAL.leather;
  body.box([0.034, 0.1, 0.038], [0, -0.006, 0.002], gripCol);
  // arrow shelf on the left
  g.box(body, [0.008, 0.006, 0.02], [-0.018, 0.048, 0.002], 'leatherDark');
  if (o.sights === 'bow_pin') {
    g.box(body, [0.004, 0.004, 0.03], [-0.02, 0.07, -0.01], 'brass');
    g.box(body, [0.006, 0.006, 0.006], [-0.02, 0.07, -0.026], PAL.gold);
  }
  // limbs: 4 tapering segments following a reflexed curve to the tips
  const tipY = half - 0.01;
  const tipZ = spec.braceZ;
  const limb = (dir: 1 | -1): { pb: PartBuilder; tip: Vec3; pivot: Vec3 } => {
    const pivot: Vec3 = [0, dir * riser, 0];
    const pb = rig.pb(pivot);
    const pts = curve([dir * riser, 0], [dir * (riser + (tipY - riser) * 0.6), -0.01], [dir * tipY, tipZ], 4);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!, b = pts[i + 1]!;
      const t = i / (pts.length - 1);
      const wx = 0.034 * (1 - t * 0.5), th = 0.03 * (1 - t * 0.45);
      const dy = b[0] - a[0], dz = b[1] - a[1];
      const len = Math.hypot(dy, dz);
      const ang = Math.atan2(-dy, dz);
      // local +y faces the target on the top limb and the archer on the bottom limb
      const fc = dir === 1 ? [wood, wood, back, wood, wood, wood] : [wood, wood, wood, back, wood, wood];
      pb.box([wx, th, len + th * 0.3], [0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wood, { rot: [ang, 0, 0], faceColors: fc.map((c) => g.paint.c(c)) });
    }
    // horn nock at the tip
    pb.box([0.016, 0.03, 0.016], [0, dir * (tipY - 0.005), tipZ - 0.002], 0xe6d9b8);
    return { pb, tip: [0, dir * tipY, tipZ], pivot };
  };
  const top = limb(1), bot = limb(-1);
  rig.part('limb_top', top.pb, top.pivot, rot('x', 0.3, 'full_draw', { note: 'tip comes back toward the archer' }));
  rig.part('limb_bottom', bot.pb, bot.pivot, rot('x', -0.3, 'full_draw'));
  // string: a part at the nocking point with two child halves that re-aim at the limb tips
  const nockY = 0.012;
  const nock: Vec3 = [0, nockY, tipZ];
  const sp = rig.pb(nock);
  sp.box([0.006, 0.008, 0.006], nock, PAL.brass);
  const holder = rig.part('string', sp, nock, { type: 'bow_draw', axis: 'z', rest: 0, limit: spec.drawM, at_limit: 'full_draw', note: 'use poseWeapon/applyPartMotion: also bends the limbs and re-aims the string halves' });
  const strCol = o.string === 'waxed' ? 0xd9b65a : 0xe8e0cc;
  const halfTop = tipY - nockY, halfBot = tipY + nockY;
  for (const [name, len, dir] of [['string_top_holder', halfTop, 1], ['string_bottom_holder', halfBot, -1]] as const) {
    const grp = new THREE.Group();
    grp.name = name;
    const pb = new PartBuilder();
    pb.box([0.0035, len, 0.0035], [0, (dir * len) / 2, 0], strCol);
    grp.add(pb.build(name.replace('_holder', '')));
    holder.add(grp);
  }
  rig.anchor('nock', nock, 'string');
  rig.anchor('arrow_rest', [-0.018, 0.054, 0.0]);
  rig.anchor('muzzle', [-0.018, 0.054, -0.02]);
  sightAnchors(rig, { front: o.sights === 'bow_pin' ? [-0.02, 0.07, -0.026] : [-0.018, 0.054, -0.02], rear: [-0.018, 0.054, tipZ + spec.drawM] }, 0.02);
  rig.anchor('support_hand', [0, nockY, tipZ]);
  rig.anchor('sling_front', [0.016, riser, 0]);
  rig.anchor('sling_rear', [0.016, -riser, 0]);
  rig.poses.drawn = { string: 1 };
  rig.poses.half = { string: 0.5 };
  rig.poses.cocked = { string: 1 };
  rig.poses.open = {};
  rig.poses.loading = {};
  const model = finishGun(g, w, {
    mechanism: 'bow',
    bow: {
      draw_m: spec.drawM, limb_bend: 0.3,
      tip_top: [top.tip[0], top.tip[1] - riser, top.tip[2]], tip_bottom: [bot.tip[0], bot.tip[1] + riser, bot.tip[2]],
      half_top: halfTop, half_bottom: halfBot,
    },
    length_axis: 'y',
  });
  model.meta.length_m = spec.length;
  return model;
}

// ====================================================================== thrown and melee

export interface HandSpec {
  kind: 'hand';
  model: 'throwing_knife' | 'hatchet' | 'dynamite' | 'firebomb' | 'bowie' | 'cane' | 'skillet';
  defaults: Partial<WeaponOptions>;
}

export function buildHand(w: WeaponData, spec: HandSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0], 'steel');
  const body = rig.body;
  const blade = g.o.finish === 'gold' ? PAL.gold : g.o.finish === 'nickel' ? PAL.nickel : shade(PAL.steel, 0.15);
  const extra: Record<string, unknown> = {};
  let strikeA: Vec3 = [0, 0, -0.05], strikeB: Vec3 = [0, 0, -0.2];
  switch (spec.model) {
    case 'throwing_knife': {
      // one-piece spear-point knife, cord-wrapped handle
      g.slab(body, [[0, -0.045], [0.011, -0.07], [0.01, -0.17], [0, -0.215], [-0.01, -0.17], [-0.011, -0.07]], 0.0018, blade, 0, shade(blade, -0.25));
      g.bar(body, 0, 0, 0.06, -0.045, 0.008, 0.016, 'steel');
      for (let i = 0; i < 5; i++) g.bar(body, 0, 0, 0.05 - i * 0.02 + 0.006, 0.05 - i * 0.02 - 0.006, 0.011, 0.02, PAL.rope);
      g.bar(body, 0, 0, 0.068, 0.058, 0.009, 0.012, 'steel');
      rig.anchor('tip', [0, 0, -0.215]);
      strikeA = [0, 0, -0.07]; strikeB = [0, 0, -0.215];
      break;
    }
    case 'hatchet': {
      g.tube(body, 0.012, 0.09, -0.3, 0, 0, 6, 'wood', { sy: 1.25 });
      // head: poll on top, bit hanging down with a flared edge
      g.bar(body, 0, 0.003, -0.27, -0.33, 0.026, 0.04, 'steel');
      g.slab(body, [[-0.012, -0.27], [-0.012, -0.33], [-0.09, -0.36], [-0.105, -0.345], [-0.095, -0.255], [-0.07, -0.248]], 0.0055, blade, 0, shade(blade, -0.3));
      g.bar(body, 0, -0.098, -0.25, -0.362, 0.004, 0.012, shade(blade, 0.25));
      for (let i = 0; i < 3; i++) g.bar(body, 0, 0, 0.05 - i * 0.025, 0.04 - i * 0.025, 0.027, 0.032, 'leather');
      rig.anchor('edge', [0, -0.1, -0.305]);
      rig.anchor('head', [0, 0, -0.3]);
      strikeA = [0, -0.06, -0.3]; strikeB = [0, -0.105, -0.3];
      extra.melee_capable = true;
      break;
    }
    case 'dynamite': {
      g.tube(body, 0.0145, 0.1, -0.1, 0, 0, 8, PAL.signRed, { cap0: 0xd9c9a0, cap1: 0xd9c9a0 });
      g.tube(body, 0.0148, 0.03, -0.03, 0, 0, 8, PAL.paintCream, { cap0: null, cap1: null });
      g.seg(body, [0, -0.1], [0.012, -0.13], 0.004, 0.004, 0x3a3328);
      g.seg(body, [0.012, -0.13], [0.008, -0.155], 0.004, 0.004, 0x3a3328);
      rig.anchor('fuse', [0, 0.008, -0.157]);
      rig.anchor('tip', [0, 0.008, -0.157]);
      extra.fuse_s = 3.5;
      break;
    }
    case 'firebomb': {
      // salt-glazed jug: brown shoulders, cream belly, held by the handle
      const jy = -0.02, jz = -0.06;
      tubeY(body, 0.06, jy - 0.08, jy + 0.02, 0, jz, 8, 0xd9c9a0, { r1: 0.065 });
      tubeY(body, 0.065, jy + 0.02, jy + 0.06, 0, jz, 8, 0x8a5a32, { r1: 0.03 });
      tubeY(body, 0.018, jy + 0.06, jy + 0.09, 0, jz, 6, 0x8a5a32);
      g.chain(body, [[jy + 0.075, jz + 0.016], [jy + 0.08, jz + 0.06], [jy + 0.03, jz + 0.07]], 0.016, 0.012, 0x8a5a32);
      // the rag wick, lit end up
      body.box([0.03, 0.05, 0.02], [0.004, jy + 0.11, jz - 0.004], PAL.cloth, { rot: [0.2, 0.3, 0.15] });
      body.box([0.02, 0.025, 0.012], [0.008, jy + 0.14, jz - 0.012], 0xe8892f, { rot: [0.3, 0.2, 0] });
      rig.anchor('wick', [0.008, jy + 0.15, jz - 0.012]);
      rig.anchor('fire', [0.008, jy + 0.15, jz - 0.012]);
      rig.anchor('tip', [0, jy + 0.06, jz - 0.065]);
      break;
    }
    case 'bowie': {
      // clip-point blade, brass guard, stag-ish handle
      g.slab(body, [[0.02, -0.06], [0.022, -0.2], [0.012, -0.25], [0.0, -0.3], [-0.012, -0.27], [-0.018, -0.2], [-0.018, -0.06]], 0.0028, blade, 0, shade(blade, -0.25));
      g.bar(body, 0, 0.018, -0.07, -0.2, 0.0062, 0.004, shade(blade, -0.2));
      g.bar(body, 0, 0.0, -0.05, -0.062, 0.016, 0.06, 'brass');
      g.slab(body, [[0.014, -0.05], [0.016, 0.06], [0.006, 0.075], [-0.014, 0.072], [-0.016, -0.05]], 0.012, g.o.grip === 'stag' || g.o.grip === 'wood' ? 'grip' : 'grip');
      g.bar(body, 0, 0.0, 0.07, 0.08, 0.02, 0.028, 'brass');
      rig.anchor('tip', [0, 0, -0.3]);
      strikeA = [0, -0.018, -0.07]; strikeB = [0, 0, -0.3];
      engrave(g, body, [{ x: 0.0028, y0: -0.012, y1: 0.016, z0: -0.08, z1: -0.19, main: true }]);
      break;
    }
    case 'cane': {
      // malacca shaft, silver knob above the hand, brass ferrule at the tip
      g.tube(body, 0.011, 0.03, -0.86, 0, 0, 8, 0x9c6a3a, { r1: 0.009, cap1: PAL.brass });
      for (const z of [-0.2, -0.45, -0.7]) g.tube(body, 0.0115, z, z - 0.008, 0, 0, 8, 0x7a4e2a, { cap0: null, cap1: null });
      g.tube(body, 0.01, -0.86, -0.9, 0, 0, 8, 'brass');
      const knob = g.o.finish === 'gold' ? PAL.gold : PAL.nickel;
      g.tube(body, 0.014, 0.03, 0.045, 0, 0, 8, knob);
      g.tube(body, 0.024, 0.045, 0.085, 0, 0, 8, knob, { r1: 0.016 });
      g.tube(body, 0.016, 0.085, 0.1, 0, 0, 8, knob, { r1: 0.004 });
      rig.anchor('tip', [0, 0, -0.9]);
      strikeA = [0, 0, -0.4]; strikeB = [0, 0, -0.9];
      extra.flicks_hats = true;
      break;
    }
    case 'skillet': {
      // cast iron: a pan with a pour spout, face up
      const pz = -0.24, r = 0.13;
      tubeY(body, r, -0.02, 0.02, 0, pz, 12, PAL.ironDark, { r1: r * 1.08, cap1: PAL.coal });
      g.slab(body, [[0.008, -0.1], [0.012, 0.06], [0.002, 0.075], [-0.008, 0.06], [-0.012, -0.1]], 0.016, PAL.ironDark);
      g.box(body, [0.012, 0.01, 0.012], [0, 0.004, 0.07], PAL.coal);
      rig.anchor('face', [0, 0.02, pz]);
      rig.anchor('tip', [0, 0, pz - r]);
      strikeA = [0, 0, pz + r * 0.5]; strikeB = [0, 0, pz - r];
      extra.deflects_bullet_front = true;
      break;
    }
  }
  rig.anchor('hit_start', strikeA);
  rig.anchor('hit_end', strikeB);
  rig.anchor('support_hand', [0, 0, 0.02]);
  rig.poses.cocked = {};
  rig.poses.open = {};
  rig.poses.loading = {};
  return finishGun(g, w, { mechanism: spec.model, two_handed: false, ...extra });
}

// ====================================================================== lasso

export function buildLasso(w: WeaponData, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, {}, options, seed, [0, 0, 0]);
  const rope = g.o.wrap === 'rawhide' ? 0x9c7a4a : g.o.wrap === 'silk' ? PAL.velvet : PAL.rope;
  const body = rig.body;
  // the spoke runs from the hand to the honda; the loop hangs open, ready to twirl
  const loopC: Vec3 = [0, 0.02, -0.42];
  const lp: Vec3 = [0, 0, 0];
  const loop = rig.pb(lp);
  ring(loop, loopC, [1, 0, 0], [0, 0.18, 0.98], 0.36, 10, 0.014, g.paint.c(rope), (i) => 1 + (i % 3 === 0 ? 0.04 : -0.02));
  seg3(loop, [0, 0, 0], [0, 0.02 + 0.36 * 0.18, -0.42 + 0.36 * 0.98], 0.014, 0.014, g.paint.c(rope));
  loop.box([0.024, 0.02, 0.03], [0, 0.02 + 0.36 * 0.18, -0.42 + 0.36 * 0.98], shade(rope, -0.25));
  rig.part('loop', loop, lp, { type: 'spin', axis: 'y', rest: 0, limit: Math.PI * 2, at_limit: 'one_turn', note: 'twirl: spin about y over the head (hold the arm up)' });
  // the coils, carried in the other hand
  const cp: Vec3 = [-0.28, -0.05, 0.02];
  const coil = rig.pb(cp);
  for (let i = 0; i < 3; i++) ring(coil, [cp[0] - i * 0.012, cp[1] - 0.12 - i * 0.012, cp[2]], [0, 1, 0], [0, 0, 1], 0.14 + i * 0.012, 8, 0.012, g.paint.c(rope));
  seg3(coil, [cp[0], cp[1], cp[2]], [0, 0, 0], 0.012, 0.012, g.paint.c(rope));
  rig.part('coil', coil, cp, rot('x', 0.4, 'paying_out'));
  body.box([0.03, 0.03, 0.03], [0, 0, 0], shade(rope, -0.2));
  rig.anchor('honda', [0, 0.02 + 0.36 * 0.18, -0.42 + 0.36 * 0.98], 'loop');
  rig.anchor('loop_center', loopC, 'loop');
  rig.anchor('muzzle', [0, 0.02, -0.78], 'loop');
  rig.anchor('support_hand', cp);
  rig.anchor('tip', [0, 0.02, -0.78], 'loop');
  rig.poses.cocked = { loop: 0.25 };
  rig.poses.open = {};
  rig.poses.loading = {};
  return finishGun(g, w, { mechanism: 'lasso', rope_length_m: 12, loop_diameter_m: 0.72 });
}

void tubeZ;
export type { YZ, Gun };
