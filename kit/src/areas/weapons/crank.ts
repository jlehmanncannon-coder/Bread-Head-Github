import { PAL, drawText, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { seg3, tubeX, tubeY, tubeZ } from './geom';
import { engrave, sightAnchors } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import { rot, slide } from './rig';

/**
 * The emplaced crank gun on its tripod. NOT hand-held: origin on the ground under the pivot,
 * muzzles toward -Z. Part chain: yoke (traverse, y) > elevation (x) > barrel_cluster (z), crank (x), hopper.
 */
export function buildCrank(w: WeaponData, options: Partial<WeaponOptions>, seed: number): KitModel {
  const defaults: Partial<WeaponOptions> = { finish: 'brass', wood: 'oak' };
  const { g, rig } = startGun(w, defaults, options, seed, [0, 0, 0], 'brass');
  const body = rig.body;
  const B = w.barrel_length_m || 0.81;
  const headY = 0.86;
  const trunY = 1.0;
  // ------------------------------------------------ tripod
  const head: Vec3 = [0, headY - 0.04, 0];
  const feet: Vec3[] = [[0, 0, -0.62], [-0.55, 0, 0.5], [0.55, 0, 0.5]];
  for (const f of feet) {
    seg3(body, head, f, 0.045, 0.045, g.paint.c('wood'));
    body.box([0.07, 0.02, 0.07], [f[0], 0.01, f[2]], g.paint.c('trim'));
  }
  tubeY(body, 0.07, headY - 0.08, headY, 0, 0, 8, g.paint.c('trim'));
  // ------------------------------------------------ yoke (traverse)
  const yp: Vec3 = [0, headY, 0];
  const yoke = rig.pb(yp);
  tubeY(yoke, 0.06, headY, headY + 0.03, 0, 0, 8, g.paint.c('frame'));
  for (const s of [1, -1]) {
    g.bar(yoke, s * 0.13, (headY + trunY) / 2 + 0.01, -0.03, 0.03, 0.022, trunY - headY + 0.02, 'frame');
  }
  g.bar(yoke, 0, headY + 0.03, -0.03, 0.03, 0.28, 0.02, 'frame');
  // trail handle for the gunner to swing it
  seg3(yoke, [0, headY + 0.02, 0.03], [0, headY - 0.05, 0.75], 0.03, 0.03, g.paint.c('wood'));
  rig.part('yoke', yoke, yp, rot('y', Math.PI / 4, 'traverse_right_45deg', { note: 'traverse about y, limited by the game (90 deg/s)' }));
  // ------------------------------------------------ elevation cradle: the breech casing
  const ep: Vec3 = [0, trunY, 0];
  const el = rig.pb(ep);
  const casZ0 = 0.06, casZ1 = 0.4;
  g.bar(el, 0, trunY + 0.01, casZ0, casZ1, 0.2, 0.2, 'frame');
  g.bar(el, 0, trunY + 0.115, casZ0 + 0.02, casZ1 - 0.02, 0.17, 0.012, shade(PAL.brass, -0.2));
  tubeX(el, 0.025, -0.15, 0.15, trunY, 0, 8, g.paint.c('trim'));
  // cascabel knob at the back
  tubeZ(el, 0.03, casZ1, casZ1 + 0.06, 0, trunY + 0.01, 8, g.paint.c('frame'), { r1: 0.018 });
  tubeZ(el, 0.024, casZ1 + 0.06, casZ1 + 0.1, 0, trunY + 0.01, 8, g.paint.c('frame'), { r1: 0 });
  // front frame that carries the barrel cluster
  g.bar(el, 0, trunY - 0.07, -0.05, casZ0 + 0.01, 0.07, 0.03, 'frame');
  // maker's plate (our own maker)
  el.push([0.1005, trunY + 0.02, (casZ0 + casZ1) / 2], [0, -Math.PI / 2, 0]);
  drawText(el, 'NO.3', { height: 0.03, center: [0, 0, 0], color: shade(PAL.brass, -0.55), maxWidth: 0.2 });
  el.pop();
  rig.part('elevation', el, ep, rot('x', 0.44, 'elevate_25deg', { rest: 0, note: 'positive raises the muzzles; design range -0.26 to +0.44 rad' }), 'yoke');
  // ------------------------------------------------ barrel cluster (spins about its axis)
  const ax = trunY + 0.01;
  const cp: Vec3 = [0, ax, 0];
  const cl = rig.pb(cp);
  const n = 10, R = 0.052, rb = 0.0105;
  const z0 = casZ0, z1 = casZ0 - B - 0.06;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * R, y = ax + Math.sin(a) * R;
    tubeZ(cl, rb, z0, z1, x, y, 6, g.paint.c('barrel'), { cap1: PAL.ink, cap0: null });
  }
  tubeZ(cl, 0.016, z0, z1 + 0.02, 0, ax, 8, g.paint.c('trim'));
  for (const z of [z0 - 0.02, z0 - B * 0.55, z1 + 0.03]) tubeZ(cl, R + rb + 0.008, z, z - 0.025, 0, ax, 10, g.paint.c('furn'), { cap0: z === z0 - 0.02 ? null : undefined });
  rig.part('barrel_cluster', cl, cp, { type: 'spin', axis: 'z', rest: 0, limit: Math.PI * 2, at_limit: 'one_turn', step: (Math.PI * 2) / n, count: n, note: 'one shot per barrel; 1 crank turn = 1 cluster turn in this model' }, 'elevation');
  // ------------------------------------------------ crank on the right
  const kp: Vec3 = [0.1, trunY + 0.01, casZ1 - 0.08];
  const ck = rig.pb(kp);
  tubeX(ck, 0.012, 0.1, 0.14, kp[1], kp[2], 6, g.paint.c('trim'));
  g.bar(ck, 0.145, kp[1] - 0.05, kp[2] - 0.012, kp[2] + 0.012, 0.012, 0.12, 'trim');
  tubeX(ck, 0.012, 0.15, 0.22, kp[1] - 0.1, kp[2], 6, g.paint.c('wood'));
  rig.part('crank', ck, kp, { type: 'spin', axis: 'x', rest: 0, limit: Math.PI * 2, at_limit: 'one_turn', drives: ['barrel_cluster'] }, 'elevation');
  // ------------------------------------------------ hopper on top
  const hp: Vec3 = [0, trunY + 0.11, 0.02];
  const hop = rig.pb(hp);
  g.slab(hop, [[trunY + 0.11, -0.03], [trunY + 0.34, -0.06], [trunY + 0.34, 0.08], [trunY + 0.11, 0.06]], 0.035, 'frame');
  g.bar(hop, 0, trunY + 0.345, -0.065, 0.085, 0.078, 0.012, 'trim');
  // cartridges showing at the top
  for (let i = 0; i < 4; i++) g.box(hop, [0.06, 0.012, 0.014], [0, trunY + 0.354, -0.04 + i * 0.03], PAL.brass);
  rig.part('hopper', hop, hp, slide('y', 0.2, 'lifted_off', { note: 'lift off for a fresh hopper (reload 3.5 s)' }), 'elevation');
  // ------------------------------------------------ sights and anchors
  g.box(el, [0.012, 0.03, 0.01], [0.08, trunY + 0.13, casZ1 - 0.02], 'trim');
  g.box(el, [0.006, 0.03, 0.01], [0.08, trunY + 0.13, casZ0 + 0.01], 'trim');
  engrave(g, el, [{ x: 0.1, y0: trunY - 0.08, y1: trunY + 0.0, z0: casZ1 - 0.01, z1: casZ0 + 0.01, main: true }]);
  rig.anchor('muzzle', [0, ax, z1], 'elevation');
  sightAnchors(rig, { front: [0.08, trunY + 0.145, casZ0 + 0.01], rear: [0.08, trunY + 0.145, casZ1 - 0.02] }, 0.02);
  rig.anchor('ejection', [0, ax - 0.1, casZ0 + 0.1], 'elevation');
  rig.anchor('loading', [0, trunY + 0.36, 0.01], 'hopper');
  rig.anchor('crank_handle', [0.22, kp[1] - 0.1, kp[2]], 'crank');
  rig.anchor('gunner', [0, 0, 1.0]);
  rig.anchor('gunner_eye', [0.08, trunY + 0.15, 0.62]);
  rig.anchor('support_hand', [-0.1, trunY + 0.02, casZ1]);
  rig.anchor('sling_front', [0, headY, -0.05]);
  rig.anchor('sling_rear', [0, headY - 0.05, 0.75]);
  rig.poses.cocked = {};
  rig.poses.open = { hopper: 1 };
  rig.poses.loading = { hopper: 1 };
  rig.poses.firing = { crank: 0.25, barrel_cluster: 0.25 };
  const model = finishGun(g, w, { mechanism: 'crank_gun', hand_held: false, emplaced: true, barrels: n, bores: [[0, ax]], note: 'origin on the ground under the pivot; muzzle anchor is on the cluster axis' });
  // length of the gun itself (not the tripod or trail)
  model.meta.length_m = Math.round((casZ1 + 0.1 - z1) * 1000) / 1000;
  return model;
}
