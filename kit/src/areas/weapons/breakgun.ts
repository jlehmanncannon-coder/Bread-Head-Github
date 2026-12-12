import { PAL, drawText, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';
import { tubeZ } from './geom';
import { engrave } from './dress';
import { finishGun, startGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';
import { barrel, barrelLength, longCommon, pistolGripO, screws, stock, swivel } from './longgun';
import { rot } from './rig';

/** Break-open long guns: side-by-side shotguns and rifles, the single goose gun, the agency's parcel gun. */
export interface BreakSpec {
  kind: 'break';
  model: 'sxs' | 'single' | 'parcel';
  hammers: boolean;
  rifle: boolean;
  rb: number;
  stockStyle: 'straight' | 'pistol' | 'english';
  forend: 'splinter' | 'beavertail';
  furniture: 'match' | 'brass' | 'steel' | 'iron';
  defaults: Partial<WeaponOptions>;
}

export function buildBreak(w: WeaponData, spec: BreakSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const O = spec.stockStyle === 'pistol' ? pistolGripO(-0.025, -0.021) : ([0, 0, 0] as Vec3);
  const { g, rig } = startGun(w, spec.defaults, options, seed, O, spec.furniture);
  const o = g.o;
  const body = rig.body;
  const smooth = !spec.rifle;
  const B = barrelLength(g, w.barrel_length_m || 0.7, smooth);
  const parcel = spec.model === 'parcel';
  const doubles = spec.model === 'sxs';

  const rb = spec.rb;
  const zR = -0.025; // where the stock meets the action
  const zB = -0.075; // standing breech face
  const zK = zB - 0.06; // knuckle / hinge
  const boreY = parcel ? 0.058 : 0.05;
  const yb = boreY - rb - 0.016;
  const xs = doubles ? [rb * 0.98, -rb * 0.98] : [0];
  const muzzleZ = zB - B;
  const hx = doubles ? rb * 2 : Math.max(rb + 0.006, 0.019);

  // ------------------------------------------------ action (static)
  g.slab(body, [
    [boreY + rb * (doubles ? 0.75 : 0.55), zB],
    [boreY + rb * 0.6 - 0.006, zR - 0.004],
    [boreY - 0.03, zR + 0.006],
    [yb, zR],
    [yb, zK + 0.006],
    [yb + 0.01, zK],
    [boreY - rb, zK],
    [boreY - rb, zB],
  ], hx * 0.98, 'frame');
  // top tang and trigger plate
  g.bar(body, 0, boreY + rb * 0.25, zR - 0.01, zR + 0.06, 0.012, 0.005, 'frame');
  g.bar(body, 0, -0.024, zR, zR + 0.07, 0.011, 0.005, 'frame');
  screws(g, body, hx * 0.98, [[boreY - 0.016, zB + 0.03], [yb + 0.01, zK + 0.03]]);
  if (spec.hammers) {
    // lock plates for the hammers
    g.slab(body, [[boreY + 0.004, zB + 0.004], [boreY - 0.004, zR + 0.06], [boreY - 0.03, zR + 0.06], [boreY - 0.034, zB + 0.004]], hx * 0.98 + 0.002, 'frame');
  }

  // ------------------------------------------------ barrel group (hinged)
  const hinge: Vec3 = [0, yb + 0.008, zK + 0.006];
  const bg = rig.pb(hinge);
  for (const x of xs) {
    if (parcel) {
      g.tube(bg, rb, zB, muzzleZ + 0.09, x, boreY, 10, PAL.paintNavy);
      g.tube(bg, rb * 1.05, muzzleZ + 0.09, muzzleZ, x, boreY, 10, 'brass', { r1: rb * 1.75, cap1: PAL.canvas });
      for (const z of [zB - 0.02, muzzleZ + 0.13]) g.tube(bg, rb * 1.1, z, z - 0.018, x, boreY, 10, 'brass');
      // the net, packed into the bell
      tubeZ(bg, rb * 1.3, muzzleZ + 0.004, muzzleZ - 0.002, x, boreY, 8, 0xb8a27a);
      bg.push([x + rb + 0.0006, boreY, (zB + muzzleZ) / 2 + 0.03], [0, -Math.PI / 2, 0]);
      drawText(bg, 'PLUNKETT', { height: 0.013, center: [0, 0, 0], color: PAL.signGold, maxWidth: B * 0.55 });
      bg.pop();
    } else {
      barrel(g, bg, zB, muzzleZ, boreY, rb, rb * (smooth ? 0.92 : 0.86), 'round', x);
    }
  }
  if (doubles) {
    // top rib, bottom rib filler, lumps
    g.bar(bg, 0, boreY + rb * 0.78, zB, muzzleZ + 0.004, 0.007, 0.004, 'barrel');
    g.bar(bg, 0, boreY - rb * 0.6, zB, muzzleZ + 0.004, 0.008, 0.006, 'barrel');
  }
  g.bar(bg, 0, boreY - rb - 0.006, zB - 0.002, zK + 0.006, hx * 0.8, 0.012, 'barrel');
  // forend
  const fz1 = zK - (spec.forend === 'beavertail' ? 0.22 : 0.17);
  g.slab(bg, [
    [boreY - rb * 0.5, zK + 0.004], [boreY - rb * 0.5, fz1 + 0.006], [boreY - rb - 0.018, fz1], [boreY - rb - 0.026, fz1 + 0.04], [boreY - rb - 0.026, zK + 0.004],
  ], doubles ? hx * (spec.forend === 'beavertail' ? 1.05 : 0.8) : hx, parcel ? 'wood' : 'wood');
  g.bar(bg, 0, boreY - rb - 0.021, zK + 0.002, zK - 0.03, doubles ? hx * 1.0 : hx * 1.6, 0.012, 'frame');
  if (o.choke === 'full' && doubles) void 0;
  if (spec.rifle && doubles) {
    // sling eye under the barrels
    g.box(bg, [0.006, 0.012, 0.012], [0, boreY - rb - 0.004, muzzleZ + 0.15], 'trim');
  }
  rig.part('barrel_group', bg, hinge, rot('x', parcel ? -0.7 : -0.62, 'open', { note: 'muzzles drop about the hinge pin; anchors muzzle, muzzle_2, loading ride with it' }));

  // ------------------------------------------------ stock
  const st = stock(g, body, {
    style: spec.stockStyle === 'english' ? 'straight' : spec.stockStyle, butt: spec.stockStyle === 'english' ? 'shotgun' : 'shotgun',
    zFront: zR, frontTop: boreY - 0.006, frontBot: yb, buttZ: parcel ? 0.27 : 0.325, heelY: 0.018, toeY: -0.1,
    wristTop: 0.021, wristBot: -0.021, role: parcel ? PAL.paintNavy : 'wood',
  });

  // ------------------------------------------------ hammers, top lever, triggers
  const hp0: Vec3 = [0, boreY - 0.018, zB + 0.035];
  const hamXs = spec.hammers ? (doubles ? [hx + 0.002, -hx - 0.002] : [hx * 0.5 + 0.004]) : [];
  hamXs.forEach((hxp, i) => {
    const hp: Vec3 = [hxp, hp0[1], hp0[2]];
    const ham = rig.pb(hp);
    g.slab(ham, [
      [hp[1] - 0.004, hp[2] - 0.006], [boreY + 0.004, hp[2] - 0.016], [boreY + 0.012, hp[2] - 0.02], [boreY + 0.02, hp[2] - 0.012],
      [boreY + 0.026, hp[2] + 0.008], [boreY + 0.02, hp[2] + 0.012], [boreY + 0.008, hp[2] - 0.002], [hp[1] - 0.002, hp[2] + 0.008],
    ], 0.0045, 'trim', hxp);
    rig.part(i === 0 ? 'hammer' : 'hammer_2', ham, hp, rot('x', 0.65, 'cocked'));
  });
  const lp: Vec3 = [0, boreY + rb * 0.25 + 0.004, zB + 0.03];
  if (!parcel) {
    const tl = rig.pb(lp);
    g.bar(tl, 0, lp[1], zB + 0.012, zB + 0.065, 0.011, 0.005, 'trim');
    g.box(tl, [0.016, 0.006, 0.012], [0.004, lp[1], zB + 0.06], 'trim');
    rig.part('top_lever', tl, lp, rot('y', 0.6, 'open', { note: 'swings right to unlock the barrels' }));
  } else {
    // the agency's side latch
    const lp2: Vec3 = [hx, boreY - 0.01, zB + 0.01];
    const tl = rig.pb(lp2);
    g.box(tl, [0.006, 0.012, 0.03], [hx + 0.003, boreY - 0.01, zB + 0.02], 'brass');
    rig.part('top_lever', tl, lp2, rot('y', 0.5, 'open'));
  }
  const nTrig = doubles ? 2 : 1;
  for (let i = 0; i < nTrig; i++) {
    const tp: Vec3 = [0, yb + 0.002, zR - 0.012 + i * 0.022];
    const trg = rig.pb(tp);
    g.chain(trg, [[tp[1], tp[2]], [yb - 0.016, tp[2] + 0.001], [yb - 0.024, tp[2] + 0.007]], 0.005, 0.0045, o.trigger === 'light' ? 'gold' : 'trim');
    rig.part(i === 0 ? 'trigger' : 'trigger_2', trg, tp, rot('x', -0.3, 'pulled'));
  }
  g.chain(body, [[yb, zR - 0.03], [yb - 0.022, zR - 0.026], [yb - 0.034, zR - 0.006], [yb - 0.034, zR + 0.03], [-0.03, zR + 0.06]], 0.009, 0.0055, spec.furniture === 'brass' ? 'furn' : 'frame');

  // ------------------------------------------------ dressing and anchors
  engrave(g, body, [{ x: hx * 0.98, y0: yb + 0.004, y1: boreY + rb * 0.4, z0: zR - 0.006, z1: zK + 0.008, main: true }]);
  if (parcel) {
    body.push([-(hx + 0.0006), -0.035, 0.17], [0, Math.PI / 2, 0]);
    drawText(body, 'WE NEVER NAP', { height: 0.0085, center: [0, 0, 0], color: PAL.signGold, maxWidth: 0.16 });
    body.pop();
  }
  const slingFront: Vec3 = [0, boreY - rb - 0.006, spec.rifle ? muzzleZ + 0.15 : fz1 + 0.01];
  swivel(g, body, st.slingRear);
  const sl = longCommon(g, bg, {
    sights: {
      barrelTopFront: boreY + rb * (doubles ? 0.95 : 0.9), barrelTopRear: boreY + rb * (doubles ? 0.95 : 1), frontZ: muzzleZ + (parcel ? 0.1 : 0.014), rearZ: zB - (spec.rifle ? 0.12 : 0.01),
      tangY: boreY + rb * 0.25 + 0.003, tangZ: zR + 0.03, height: rb * (doubles ? 1 : 1) + 0.008, boreY, mountY: boreY + rb, mountZ: zB - 0.05, rifle: spec.rifle,
    },
    slingFront, slingRear: st.slingRear,
    supportHand: [0, boreY - rb - 0.03, (zK + fz1) / 2],
    scopeMount: w.tags.includes('rifle_length') || w.tags.includes('long_rifle') ? [0, boreY + rb, zB - 0.05] : undefined,
    ejection: [0, boreY, zB], ejectionParent: 'barrel_group',
    loading: [0, boreY, zB], loadingParent: 'barrel_group',
  }, body);
  void sl;
  // muzzles ride with the barrels
  rig.anchor('muzzle', [xs[0]!, boreY, parcel ? muzzleZ : muzzleZ], 'barrel_group');
  if (doubles) rig.anchor('muzzle_2', [xs[1]!, boreY, muzzleZ], 'barrel_group');
  void shade;

  rig.poses.cocked = spec.hammers ? { hammer: 1, hammer_2: 1 } : {};
  rig.poses.open = { top_lever: 1, barrel_group: 1 };
  rig.poses.loading = { top_lever: 1, barrel_group: 1 };
  return finishGun(g, w, {
    mechanism: parcel ? 'break_action_net_launcher' : doubles ? (spec.rifle ? 'break_action_double_rifle' : 'break_action_double_shotgun') : 'break_action_single',
    bores: xs.map((x) => [x, boreY]),
    barrel_count: xs.length,
  });
}
