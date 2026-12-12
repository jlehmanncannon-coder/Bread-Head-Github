import { PAL, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { dot, line, tubeZ } from './geom';
import type { YZ } from './geom';
import { engrave, sightAnchors } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import type { Gun } from './rig';
import { rot, slide } from './rig';

export interface PistolSpec {
  kind: 'pistol';
  model: 'toggle_auto' | 'derringer' | 'signal';
  defaults: Partial<WeaponOptions>;
}

export function buildPistol(w: WeaponData, spec: PistolSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  if (spec.model === 'toggle_auto') return toggleAuto(w, spec, options, seed);
  if (spec.model === 'derringer') return derringer(w, spec, options, seed);
  return signal(w, spec, options, seed);
}

function gripPanels(g: Gun, pts: YZ[], hx: number, inset = 0.82): void {
  const cy = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  g.slab(g.body, pts, hx * 0.7, 'frame');
  g.slab(g.body, pts.map(([y, z]) => [cy + (y - cy) * 0.9, cz + (z - cz) * inset] as YZ), hx, 'grip');
  for (const s of [1, -1] as const) {
    if (g.o.grip === 'rubber' || g.o.grip === 'checkered') {
      for (let i = -1; i <= 1; i++) line(g.body, s * (hx + 0.0005), s, [cy + 0.02, cz + i * 0.006 - 0.006], [cy - 0.02, cz + i * 0.006 + 0.006], 0.001, 0x1a1817);
    } else if (g.o.grip === 'stag' || g.o.grip === 'pearl') {
      dot(g.body, s * (hx + 0.0005), s, cy + 0.008, cz, 0.004, g.o.grip === 'stag' ? 0x7a6248 : 0xd6e6e2, 6);
    }
  }
}

/** The toggle-locked self-loader: long barrel, toggle on top, a grip in the middle and a big spring housing behind the hand. */
function toggleAuto(w: WeaponData, spec: PistolSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0]);
  const o = g.o;
  const body = rig.body;
  const B = w.barrel_length_m || 0.165;
  const boreY = 0.072;
  const zBr = -0.035; // breech face
  const muzzleZ = zBr - B;
  const rb = 0.0095;
  const hx = 0.0135;
  // lower frame running from the barrel shank back over the hand into the spring housing
  g.slab(body, [
    [boreY - 0.012, zBr - 0.05], [boreY - 0.012, 0.028], [boreY + 0.012, 0.04], [boreY + 0.019, 0.066], [boreY + 0.014, 0.094],
    [boreY - 0.004, 0.11], [boreY - 0.024, 0.106], [boreY - 0.036, 0.084], [boreY - 0.036, 0.05], [0.03, 0.034], [0.026, zBr - 0.04],
  ], hx, 'frame');
  // grip, almost upright, with the magazine inside
  const grip: YZ[] = [[0.03, -0.02], [-0.06, -0.012], [-0.068, -0.006], [-0.068, 0.028], [-0.06, 0.034], [0.034, 0.03]];
  gripPanels(g, grip, 0.016, 0.78);
  // trigger guard and trigger
  g.chain(body, [[0.028, zBr - 0.02], [0.0, zBr - 0.018], [-0.01, zBr - 0.004], [-0.008, -0.012], [0.0, -0.02]], 0.008, 0.005, 'frame');
  const tp: Vec3 = [0, 0.026, zBr + 0.006];
  const trg = rig.pb(tp);
  g.chain(trg, [[tp[1], tp[2]], [0.008, tp[2] + 0.002], [0.002, tp[2] + 0.006]], 0.0045, 0.004, o.trigger === 'light' ? 'gold' : 'trim');
  rig.part('trigger', trg, tp, rot('x', -0.3, 'pulled'));

  // slide: barrel and barrel extension recoil together
  const sp: Vec3 = [0, boreY, zBr];
  const sl = rig.pb(sp);
  g.tube(sl, rb, zBr - 0.04, muzzleZ, 0, boreY, 10, 'barrel', { r1: rb * 0.9 });
  tubeZ(sl, rb * 0.5, muzzleZ + 0.0005, muzzleZ - 0.0005, 0, boreY, 6, PAL.ink);
  g.tube(sl, rb * 1.3, zBr + 0.004, zBr - 0.045, 0, boreY, 10, 'barrel');
  g.slab(sl, [[boreY + 0.013, zBr - 0.002], [boreY + 0.013, 0.02], [boreY - 0.01, 0.025], [boreY - 0.01, zBr - 0.002]], hx * 0.95, 'barrel');
  g.box(sl, [0.003, 0.006, 0.01], [0, boreY + rb + 0.003, muzzleZ + 0.008], 'trim');
  rig.part('slide', sl, sp, slide('z', 0.014, 'recoiled', { drives: ['toggle'], note: 'short recoil; the toggle then buckles up' }));
  // toggle links on top, hinged at the breech block
  const tgp: Vec3 = [0, boreY + 0.006, zBr + 0.016];
  const tg = rig.pb(tgp);
  g.bar(tg, 0, boreY + 0.006, zBr + 0.012, 0.035, 0.016, 0.014, o.toggle === 'star' ? 0x3b3d4a : 'bright');
  const knobRole = o.toggle === 'star' ? PAL.gold : 'bright';
  for (const s of [1, -1]) g.box(tg, [0.008, 0.016, 0.016], [s * 0.012, boreY + 0.008, 0.03], knobRole);
  if (o.toggle === 'star') for (const s of [1, -1] as const) dot(tg, s * 0.0162, s, boreY + 0.008, 0.03, 0.006, PAL.gold, 5);
  rig.part('toggle', tg, tgp, rot('x', -0.75, 'open', { note: 'buckles upward; carried by the slide' }), 'slide');
  // detachable magazine: floorplate shows at the bottom of the grip
  const mp: Vec3 = [0, -0.066, 0.008];
  const mag = rig.pb(mp);
  g.bar(mag, 0, -0.066 + 0.04, -0.008, 0.024, 0.018, 0.09, 'trim');
  g.bar(mag, 0, -0.07, -0.012, 0.028, 0.022, 0.006, 'trim');
  rig.part('magazine', mag, mp, slide('y', -0.11, 'out'));
  engrave(g, body, [{ x: hx, y0: boreY - 0.03, y1: boreY + 0.006, z0: 0.04, z1: 0.1, main: true }]);

  rig.anchor('muzzle', [0, boreY, muzzleZ], 'slide');
  sightAnchors(rig, { front: [0, boreY + rb + 0.006, muzzleZ + 0.008], rear: [0, boreY + 0.022, 0.075] });
  g.box(body, [0.012, 0.006, 0.01], [0, boreY + 0.019, 0.075], 'trim');
  rig.anchor('ejection', [0, boreY + 0.02, zBr + 0.02]);
  rig.anchor('loading', [0, -0.075, 0.008]);
  rig.anchor('support_hand', [0, -0.075, 0.0]);
  rig.anchor('stock_lug', [0, -0.05, 0.036]);
  rig.anchor('holster', [0, boreY - 0.01, -0.03]);
  rig.poses.open = { slide: 1, toggle: 1 };
  rig.poses.loading = { magazine: 1, slide: 1, toggle: 1 };
  rig.poses.cocked = {};
  return finishGun(g, w, { mechanism: 'toggle_lock_self_loader', bores: [[0, boreY]] });
}

/** Two stacked barrels that tip up, a bird's-head grip and a sheathed spur trigger. */
function derringer(w: WeaponData, spec: PistolSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0]);
  const body = rig.body;
  const B = w.barrel_length_m || 0.076;
  const y1 = 0.038, y2 = 0.021, rb = 0.0085;
  const zBr = -0.012;
  const muzzleZ = zBr - B;
  const hx = 0.011;
  // frame: a standing breech and a spine under the barrels
  g.slab(body, [[y1 + 0.006, zBr], [y1 + 0.004, 0.012], [0.03, 0.022], [0.01, 0.018], [0.008, zBr - 0.02], [y2 - rb, zBr - 0.02], [y2 - rb, zBr]], hx, 'frame');
  // bird's-head grip
  const grip: YZ[] = [[0.012, -0.004], [-0.02, 0.0], [-0.036, 0.008], [-0.04, 0.02], [-0.032, 0.032], [-0.016, 0.034], [0.006, 0.03], [0.024, 0.022]];
  gripPanels(g, grip, 0.0135, 0.8);
  // sheath and spur trigger
  g.slab(body, [[0.012, -0.012], [0.0, -0.01], [0.0, -0.004], [0.012, -0.002]], 0.006, 'frame');
  const tp: Vec3 = [0, 0.01, -0.008];
  const trg = rig.pb(tp);
  g.chain(trg, [[0.01, -0.008], [0.0, -0.008], [-0.006, -0.006]], 0.004, 0.004, 'trim');
  rig.part('trigger', trg, tp, rot('x', -0.25, 'pulled'));
  // barrels tip up about the top hinge
  const hp: Vec3 = [0, y1 + rb, zBr - 0.004];
  const bg = rig.pb(hp);
  for (const y of [y1, y2]) {
    g.tube(bg, rb, zBr, muzzleZ, 0, y, 8, 'barrel');
    tubeZ(bg, rb * 0.5, muzzleZ + 0.0005, muzzleZ - 0.0005, 0, y, 6, PAL.ink);
  }
  // the rib on top, with its little hump
  g.slab(bg, [[y1 + rb - 0.001, zBr], [y1 + rb + 0.006, zBr - 0.02], [y1 + rb + 0.004, muzzleZ + 0.01], [y1 + rb - 0.001, muzzleZ]], 0.003, 'barrel');
  g.bar(bg, 0, (y1 + y2) / 2, zBr, muzzleZ + 0.002, rb * 1.1, y1 - y2, 'barrel');
  rig.part('barrel_group', bg, hp, rot('x', 0.8, 'open', { note: 'barrels pivot up on the top hinge' }));
  // hammer
  const hm: Vec3 = [0, 0.026, 0.012];
  const ham = rig.pb(hm);
  g.slab(ham, [[0.022, 0.006], [y1 + 0.004, 0.008], [y1 + 0.012, 0.016], [y1 + 0.01, 0.026], [y1 + 0.004, 0.022], [0.026, 0.02]], 0.004, 'trim');
  rig.part('hammer', ham, hm, rot('x', 0.7, 'cocked'));
  // locking lever on the right
  g.box(body, [0.003, 0.006, 0.012], [hx + 0.0015, y2, zBr + 0.004], 'trim');
  engrave(g, body, [{ x: hx, y0: 0.012, y1: y1, z0: 0.0, z1: zBr - 0.016, main: true }]);

  rig.anchor('muzzle', [0, y1, muzzleZ], 'barrel_group');
  rig.anchor('muzzle_2', [0, y2, muzzleZ], 'barrel_group');
  sightAnchors(rig, { front: [0, y1 + rb + 0.005, muzzleZ + 0.012], rear: [0, y1 + rb + 0.006, zBr - 0.018] });
  rig.anchor('ejection', [0, (y1 + y2) / 2, zBr], 'barrel_group');
  rig.anchor('loading', [0, y1, zBr], 'barrel_group');
  rig.anchor('support_hand', [0, -0.045, 0.012]);
  rig.anchor('holster', [0, 0.02, -0.03]);
  rig.poses.cocked = { hammer: 1 };
  rig.poses.open = { hammer: 0.4, barrel_group: 1 };
  rig.poses.loading = { hammer: 0.4, barrel_group: 1 };
  void shade;
  return finishGun(g, w, { mechanism: 'over_under_derringer', bores: [[0, y1], [0, y2]] });
}

/** A brass flare pistol with a barrel like a drainpipe. */
function signal(w: WeaponData, spec: PistolSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, 0, 0], 'brass');
  const body = rig.body;
  const B = w.barrel_length_m || 0.15;
  const boreY = 0.06, rb = 0.0175;
  const zBr = -0.03;
  const muzzleZ = zBr - B;
  const hx = 0.013;
  g.slab(body, [[boreY + 0.004, zBr], [boreY + 0.002, 0.018], [0.04, 0.03], [0.03, 0.02], [0.03, zBr - 0.03], [boreY - rb, zBr - 0.03], [boreY - rb, zBr]], hx, 'frame');
  const grip: YZ[] = [[0.034, -0.016], [-0.05, -0.006], [-0.06, 0.0], [-0.062, 0.022], [-0.054, 0.03], [0.012, 0.03], [0.036, 0.024]];
  gripPanels(g, grip, 0.0165, 0.82);
  g.chain(body, [[0.03, zBr - 0.016], [0.004, zBr - 0.016], [-0.006, zBr - 0.004], [-0.006, -0.014], [0.002, -0.02]], 0.008, 0.005, 'furn');
  const tp: Vec3 = [0, 0.028, zBr + 0.008];
  const trg = rig.pb(tp);
  g.chain(trg, [[tp[1], tp[2]], [0.008, tp[2] + 0.002], [0.002, tp[2] + 0.006]], 0.0045, 0.004, 'trim');
  rig.part('trigger', trg, tp, rot('x', -0.3, 'pulled'));
  const hp: Vec3 = [0, boreY - rb - 0.002, zBr - 0.024];
  const bg = rig.pb(hp);
  g.tube(bg, rb, zBr, muzzleZ, 0, boreY, 10, 'furn');
  tubeZ(bg, rb * 0.78, muzzleZ + 0.0005, muzzleZ - 0.0005, 0, boreY, 8, PAL.ink);
  g.tube(bg, rb * 1.1, muzzleZ + 0.014, muzzleZ, 0, boreY, 10, 'furn');
  g.bar(bg, 0, boreY - rb, zBr - 0.002, zBr - 0.03, 0.012, 0.008, 'furn');
  rig.part('barrel_group', bg, hp, rot('x', -0.75, 'open'));
  const hm: Vec3 = [0, boreY - 0.01, 0.012];
  const ham = rig.pb(hm);
  g.slab(ham, [[boreY - 0.014, 0.004], [boreY + 0.004, 0.002], [boreY + 0.016, 0.012], [boreY + 0.014, 0.026], [boreY + 0.008, 0.02], [boreY - 0.012, 0.018]], 0.0045, 'trim');
  rig.part('hammer', ham, hm, rot('x', 0.7, 'cocked'));
  engrave(g, body, [{ x: hx, y0: 0.034, y1: boreY, z0: 0.012, z1: zBr - 0.02, main: true }]);
  rig.anchor('muzzle', [0, boreY, muzzleZ], 'barrel_group');
  sightAnchors(rig, { front: [0, boreY + rb + 0.002, muzzleZ + 0.01], rear: [0, boreY + rb + 0.002, zBr + 0.006] });
  rig.anchor('ejection', [0, boreY, zBr], 'barrel_group');
  rig.anchor('loading', [0, boreY, zBr], 'barrel_group');
  rig.anchor('support_hand', [0, -0.068, 0.012]);
  rig.anchor('holster', [0, boreY, -0.08]);
  rig.poses.cocked = { hammer: 1 };
  rig.poses.open = { barrel_group: 1 };
  rig.poses.loading = { barrel_group: 1, hammer: 0.4 };
  return finishGun(g, w, { mechanism: 'break_action_signal_pistol', bores: [[0, boreY]] });
}
