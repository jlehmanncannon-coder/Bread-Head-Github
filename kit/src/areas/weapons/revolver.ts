import { PAL, drawText, shade } from '../../core';
import type { KitModel, PartBuilder, Vec3 } from '../../core';
import { discZ, dot, line, tubeZ } from './geom';
import type { YZ } from './geom';
import { engrave, gems, sightAnchors } from './dress';
import type { Panel } from './dress';
import { IVORY, PEARL } from './look';
import { Gun, Rig, rot, slide } from './rig';
import { startGun, finishGun } from './common';
import type { WeaponData } from './data';
import type { WeaponOptions } from './look';

/**
 * Revolvers. Design space: bore axis at y = 0, cylinder rear face at z = 0, muzzle toward -Z.
 * Frame numbers are scaled by `scale` (1 = the big Army frame); barrel length comes from the data.
 */
export interface RevolverSpec {
  kind: 'revolver';
  frame: 'army' | 'remington' | 'navy' | 'breaktop' | 'thunderer' | 'swingout' | 'grapeshot' | 'presentation';
  grip: 'plow' | 'birdshead' | 'round';
  ejector: 'housing' | 'none' | 'swing';
  barrelShape: 'round' | 'octagon';
  topStrap: boolean;
  web: boolean;
  gate: boolean;
  doubleAction: boolean;
  chambers: number;
  lanyard: boolean;
  scale: number;
  furniture: 'match' | 'brass';
  defaults: Partial<WeaponOptions>;
}

export function buildRevolver(w: WeaponData, spec: RevolverSpec, options: Partial<WeaponOptions>, seed: number): KitModel {
  const s = spec.scale;
  const k = (v: number) => v * s;
  // grip centre in design space; the rig shifts it to the origin
  const gripC: YZ = [k(-0.088), k(0.034)];
  const { g, rig } = startGun(w, spec.defaults, options, seed, [0, -gripC[0], -gripC[1]], spec.furniture);
  const o = g.o;
  const body = rig.body;

  let B = w.barrel_length_m || 0.15;
  if (o.barrel === 'short') B = Math.max(0.075, B * 0.62);
  if (o.barrel === 'long') B *= 1.35;
  const shape = o.barrel === 'octagon' ? 'octagon' : spec.barrelShape;
  const chambers = o.chambers || spec.chambers;
  const grapeshot = spec.frame === 'grapeshot';

  // --- key dimensions (Army frame, scaled)
  const T = 1.15; // toy thickening of cross-sections
  const rb = k(0.0092 * T) * (grapeshot ? 1.05 : 1);
  const cr = k(0.0205 * T) * (chambers > 7 ? 1.18 : 1);
  const cyY = grapeshot ? -k(0.017) : -k(0.0135);
  const cyLen = k(0.041);
  const cz0 = 0, cz1 = -cyLen;
  const frontZ = cz1 - k(0.012); // front face of the frame
  const muzzleZ = cz1 - B;
  const topY = cyY + cr + k(0.007); // top strap top
  const botY = cyY - cr - k(0.009); // frame bottom
  const hxF = k(0.0145) * (chambers > 7 ? 1.12 : 1);
  const breaktop = spec.frame === 'breaktop';
  const swing = spec.frame === 'swingout';

  // ---------------------------------------------------------------- frame (static)
  // rear frame: recoil shield and hammer housing, flowing into the backstrap
  const rearPts: YZ[] = [
    [topY, cz0 - k(0.002)],
    [topY, k(0.006)],
    [k(0.006), k(0.02)],
    [k(-0.012), k(0.027)],
    [botY, k(0.016)],
    [botY, cz0 - k(0.002)],
  ];
  g.slab(body, rearPts, hxF, 'frame');
  // bottom strap under the cylinder
  g.bar(body, 0, botY + k(0.0045), cz0, frontZ, hxF * 2, k(0.009), 'frame');
  // frame front post (the barrel shank)
  if (!breaktop) {
    g.slab(body, [
      [spec.topStrap ? topY : rb * 0.8, cz1],
      [spec.topStrap ? topY - k(0.002) : rb * 0.8, frontZ],
      [botY + k(0.012), frontZ - k(0.004)],
      [botY, frontZ + k(0.006)],
      [botY, cz1],
    ], hxF * 0.92, 'frame');
  } else {
    g.slab(body, [[cyY - cr * 0.6, cz1], [cyY - cr * 0.6, frontZ], [botY, frontZ], [botY, cz1]], hxF * 0.92, 'frame');
  }
  if (spec.topStrap && !breaktop) {
    g.bar(body, 0, topY - k(0.0035), cz0 + k(0.004), cz1, k(0.019), k(0.007), 'frame');
    // rear sight groove
    g.bar(body, 0, topY + 0.0003, k(0.004), k(-0.006), k(0.004), 0.0008, 'bore');
  }
  if (breaktop) {
    // the latch hump at the top of the frame, in front of the hammer
    g.slab(body, [[topY + k(0.006), k(0.0)], [topY + k(0.006), k(0.008)], [topY - k(0.004), k(0.014)], [topY - k(0.004), k(-0.002)]], k(0.008), 'frame');
  }

  // ---------------------------------------------------------------- grip frame and panels
  const gripOutline = gripShape(o.gripShape === 'birdshead' ? 'birdshead' : spec.grip);
  const gripPts = gripOutline.map(([y, z]) => [k(y), k(z)] as YZ);
  const gripFrameRole = spec.furniture === 'brass' ? 'furn' : g.paint.f.mottle ? 'barrel' : 'frame';
  g.slab(body, gripPts, k(0.0115), gripFrameRole);
  // panels: the same outline pulled in from the straps
  const cx = gripPts.reduce((a, p) => a + p[1], 0) / gripPts.length;
  const cy = gripPts.reduce((a, p) => a + p[0], 0) / gripPts.length;
  const panelPts: YZ[] = [];
  for (const [y, z] of gripPts) {
    const zz = cx + (z - cx) * 0.8;
    const clip = botY - k(0.004) + Math.max(0, zz - k(0.012)) * 1.6;
    const q: YZ = [Math.min(clip, cy + (y - cy) * 0.88), zz];
    const last = panelPts[panelPts.length - 1];
    if (!last || Math.abs(last[0] - q[0]) + Math.abs(last[1] - q[1]) > 1e-4) panelPts.push(q);
  }
  const gripRole = o.grip === 'wood' && spec.frame === 'presentation' ? IVORY : 'grip';
  g.slab(body, panelPts, k(0.0175), gripRole);
  gripDetails(g, body, cy, cx, k(0.0175), s, spec);
  if (o.wrap !== 'none') {
    // wrapped grip: bands across the panels
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const yy = cy + k(0.025) - t * k(0.05);
      g.box(body, [k(0.037), k(0.006), k(0.05)], [0, yy, cx + (yy - cy) * -0.35], o.wrap === 'silk' ? PAL.velvet : o.wrap === 'bandana' ? PAL.signRed : PAL.canvas, [-0.35, 0, 0]);
    }
  }

  // ---------------------------------------------------------------- trigger guard
  const tgFront = k(-0.038), tgBot = k(-0.067);
  const guard: YZ[] = spec.doubleAction
    ? [[botY, tgFront - k(0.006)], [k(-0.06), tgFront - k(0.004)], [tgBot - k(0.002), k(-0.024)], [k(-0.064), k(-0.006)], [k(-0.052), k(-0.003)]]
    : [[botY, tgFront], [k(-0.058), tgFront + k(0.001)], [tgBot, k(-0.028)], [tgBot, k(-0.014)], [k(-0.06), k(-0.004)], [k(-0.05), k(-0.003)]];
  g.chain(body, guard, k(0.009), k(0.0055), gripFrameRole);
  if (grapeshot) g.chain(body, [[tgBot, k(-0.02)], [tgBot - k(0.012), k(-0.008)], [tgBot - k(0.008), k(0.004)]], k(0.008), k(0.005), gripFrameRole);

  // ---------------------------------------------------------------- barrel group (static, or hinged on a break-top)
  const hinge: Vec3 = [0, botY + k(0.004), frontZ + k(0.004)];
  const bpb = breaktop ? rig.pb(hinge) : body;
  const sides = shape === 'octagon' ? 8 : 10;
  g.tube(bpb, rb, cz1 - k(0.002), muzzleZ, 0, 0, sides, 'barrel', { phase: shape === 'octagon' ? Math.PI / 8 : 0, cap1: g.paint.c('barrel') });
  // muzzle bore (dark disc)
  tubeZ(bpb, rb * 0.42, muzzleZ + 0.0005, muzzleZ - 0.0004, 0, 0, 6, PAL.ink);
  // front sight blade
  const fsTop = rb + k(0.0072);
  const fsZ = muzzleZ + k(0.009);
  g.slab(bpb, [[rb - 0.001, fsZ + k(0.006)], [fsTop, fsZ + k(0.002)], [fsTop, fsZ - k(0.002)], [rb - 0.001, fsZ - k(0.004)]], k(0.0016), spec.frame === 'presentation' ? 'gold' : 'trim');
  if (spec.frame === 'presentation') g.box(bpb, [k(0.0042), k(0.0042), k(0.0042)], [0, fsTop - k(0.001), fsZ], PAL.paintWhite);
  if (breaktop) {
    // top strap and rib travel with the barrel, plus the barrel lug underneath
    g.bar(bpb, 0, topY - k(0.0035), cz0 + k(0.004), cz1, k(0.019), k(0.007), 'frame');
    g.bar(bpb, 0, rb + k(0.002), cz1, muzzleZ + k(0.004), k(0.006), k(0.004), 'barrel');
    g.slab(bpb, [[cyY - cr * 0.55, cz1], [-rb * 0.6, cz1], [-rb * 0.6, cz1 - B * 0.7], [cyY - cr * 0.3, cz1 - B * 0.62]], k(0.0062), 'barrel');
    g.slab(bpb, [[cyY - cr * 0.6, cz1], [cyY - cr * 0.6, frontZ], [botY + k(0.004), frontZ + k(0.002)]], hxF * 0.8, 'frame');
    // rear sight notch on the latch
    g.bar(bpb, 0, topY + 0.0003, k(0.004), k(-0.004), k(0.004), 0.0008, 'bore');
  }
  if (!spec.topStrap && !breaktop) {
    // open-top: a notch sight block on the barrel breech
    g.box(body, [k(0.009), k(0.006), k(0.008)], [0, rb + k(0.002), cz1 - k(0.006)], 'barrel');
  }
  // ejector housing on the right under the barrel
  const hLen = Math.min(k(0.125), B * 0.66);
  const ejX = k(0.0085), ejY = cyY + k(0.001);
  if (spec.ejector === 'housing') {
    g.tube(body, k(0.0056), frontZ + k(0.002), frontZ - hLen, ejX, ejY, 6, 'barrel', { phase: 0 });
    g.box(body, [k(0.004), k(0.005), k(0.008)], [ejX - k(0.004), ejY + k(0.004), frontZ - hLen + k(0.006)], 'barrel');
  }
  if (spec.web) {
    // the web under the barrel that makes this frame unmistakable
    g.slab(body, [[-rb * 0.5, frontZ], [botY + k(0.006), frontZ], [-rb * 0.6, frontZ - hLen]], k(0.0065), 'frame');
  }
  if (grapeshot) {
    // the shot barrel underneath: the cylinder's arbor carried forward as a smoothbore
    const shotLen = B * 0.68;
    g.tube(body, k(0.0115), frontZ + k(0.004), cz1 - shotLen, 0, cyY - k(0.004), 10, 'barrel', { phase: 0 });
    tubeZ(body, k(0.0075), cz1 - shotLen + 0.0005, cz1 - shotLen - 0.0004, 0, cyY - k(0.004), 6, PAL.ink);
    g.bar(body, 0, (cyY - k(0.004) + 0) / 2, frontZ - shotLen * 0.6, frontZ - shotLen * 0.7, k(0.012), Math.abs(cyY) + k(0.01), 'barrel');
    // loading lever along the left side
    g.bar(body, -k(0.01), cyY - k(0.012), frontZ, frontZ - shotLen * 0.85, k(0.004), k(0.005), 'trim');
  }
  // base pin head
  if (!swing && !breaktop) g.box(body, [k(0.006), k(0.006), k(0.004)], [0, cyY, frontZ - k(0.002)], 'trim');

  // ---------------------------------------------------------------- cylinder (moving)
  const cylPivot: Vec3 = [0, cyY, 0];
  const cranePivot: Vec3 = [-k(0.006), botY + k(0.003), cz1];
  if (swing) {
    const crane = rig.pb(cranePivot);
    g.box(crane, [k(0.01), k(0.012), k(0.008)], [-k(0.004), botY + k(0.008), frontZ + k(0.005)], 'frame');
    rig.part('crane', crane, cranePivot, rot('z', 1.25, 'swung_out'));
  }
  const cyl = rig.pb(cylPivot);
  const flute = (i: number) => (i % 2 === 1 ? shade(g.paint.c('barrel'), -0.32) : g.paint.c('barrel'));
  tubeZ(cyl, cr, cz0 - k(0.001), cz1 + k(0.001), 0, cyY, chambers * 2, g.paint.c('barrel'), { sideColor: flute, phase: Math.PI / (chambers * 2) * 0, cap0: g.paint.c('barrel'), cap1: g.paint.c('barrel') });
  for (let i = 0; i < chambers; i++) {
    const a = (i / chambers) * Math.PI * 2 + Math.PI / chambers;
    const ry = cyY + Math.cos(a) * cr * 0.6, rz = Math.sin(a) * cr * 0.6;
    discZ(cyl, rz, ry, cz1 - 0.0011, cr * 0.25, PAL.ink, -1, 6);
    // cartridge heads at the back, brass
    discZ(cyl, rz, ry, cz0 + 0.0011, cr * 0.27, PAL.brass, 1, 6);
  }
  if (spec.frame === 'presentation') {
    // gold cylinder with engraved bands
    for (const z of [cz0 - k(0.006), cz1 + k(0.006)]) tubeZ(cyl, cr + 0.0004, z + 0.0012, z - 0.0012, 0, cyY, chambers * 2, shade(PAL.gold, -0.35), { cap0: null, cap1: null });
  }
  rig.part('cylinder', cyl, swing ? cylPivot : cylPivot, {
    type: 'index', axis: 'z', rest: 0, limit: -(Math.PI * 2) / chambers, step: -(Math.PI * 2) / chambers, count: chambers, at_limit: 'next_chamber',
    note: 'clockwise seen from behind; advances one chamber per cock',
  }, swing ? 'crane' : breaktop ? undefined : undefined);

  // ---------------------------------------------------------------- hammer
  const hamPivot: Vec3 = [k(-0.004), k(0.016), 0];
  hamPivot[1] = Math.min(hamPivot[1], topY - k(0.004));
  const ham = rig.pb(hamPivot);
  const spurBig = o.hammer === 'fan' ? 1.35 : 1;
  const sb = (spurBig - 1) * k(0.008);
  const hamPts: YZ[] = [
    [k(-0.012), k(0.008)], [k(0.002), k(0.004)], [topY - k(0.003), k(0.004)], [topY + k(0.005), k(0.011)],
    [topY + k(0.011) + sb, k(0.022)], [topY + k(0.015) + sb, k(0.033) + sb], [topY + k(0.009) + sb, k(0.036) + sb],
    [topY + k(0.002), k(0.026)], [k(-0.002), k(0.022)], [k(-0.012), k(0.018)],
  ];
  const hamRole = spec.frame === 'presentation' ? 'gold' : spec.frame === 'army' || spec.frame === 'remington' ? 'frame' : 'trim';
  g.slab(ham, hamPts, k(0.005) * (o.hammer === 'fan' ? 1.5 : 1), hamRole);
  // checkered spur
  for (let i = 0; i < 3; i++) {
    const zz = k(0.025) + i * k(0.0035) + sb;
    const yy = topY + k(0.011) + sb + i * k(0.0012);
    for (const sd of [1, -1] as const) line(ham, sd * (k(0.005) * (o.hammer === 'fan' ? 1.5 : 1) + 0.0003), sd, [yy - k(0.005), zz], [yy + k(0.002), zz], k(0.0011), shade(g.paint.c(hamRole), -0.35));
  }
  if (o.hammer === 'tambourine') {
    // legendary: two little jingles on a pin through the spur
    for (const sd of [1, -1]) tubeZ(ham, k(0.006), k(0.032), k(0.029), sd * k(0.009), topY + k(0.012), 6, PAL.brass);
    ham.box([k(0.022), k(0.002), k(0.002)], [0, topY + k(0.012), k(0.0305)], PAL.steel);
  }
  if (grapeshot) {
    // selector nose on the hammer (flips between the cylinder and the shot barrel)
    g.box(ham, [k(0.004), k(0.008), k(0.006)], [0, topY - k(0.006), k(0.002)], 'trim');
  }
  rig.part('hammer', ham, hamPivot, rot('x', 0.72, 'cocked', { note: 'positive = spur back; half-cock (loading) is 0.35' }));

  // ---------------------------------------------------------------- trigger
  const tp: Vec3 = [0, botY + k(0.002), spec.doubleAction ? k(-0.026) : k(-0.02)];
  const trg = rig.pb(tp);
  const tRole = o.trigger === 'light' || spec.frame === 'presentation' ? 'gold' : 'trim';
  g.chain(trg, [[tp[1], tp[2]], [k(-0.058), tp[2] + k(0.001)], [k(-0.064), tp[2] + k(0.006)]], k(0.0045), k(0.0042), tRole);
  rig.part('trigger', trg, tp, rot('x', -0.28, 'pulled'));

  // ---------------------------------------------------------------- loading gate / ejector / latch
  const gateZ = k(0.0045);
  const chamberSide: Vec3 = [hxF + k(0.002), cyY - cr * 0.35, gateZ];
  if (spec.gate) {
    const gp: Vec3 = [hxF + 0.0005, cyY - cr * 0.75, gateZ];
    const gate = rig.pb(gp);
    g.box(gate, [k(0.003), cr * 0.85, k(0.01)], [hxF + k(0.0015), cyY - cr * 0.33, gateZ], 'frame');
    rig.part('loading_gate', gate, gp, rot('z', -1.45, 'open', { note: 'hinged at its lower edge, swings out to the right' }));
  }
  if (spec.ejector === 'housing') {
    const ep: Vec3 = [ejX + k(0.0055), ejY, frontZ - hLen + k(0.012)];
    const ej = rig.pb(ep);
    g.box(ej, [k(0.004), k(0.006), k(0.007)], ep, 'trim');
    g.bar(ej, ejX, ejY, ep[2], frontZ + k(0.006), k(0.0025), k(0.0025), 'steel');
    rig.part('ejector_rod', ej, ep, slide('z', Math.min(cyLen + k(0.01), hLen * 0.8), 'pushed_through_chamber'));
  } else if (spec.ejector === 'swing') {
    const ep: Vec3 = [0, cyY, cz1 - B * 0.42];
    const ej = rig.pb(ep);
    g.bar(ej, 0, cyY, ep[2], cz1 - k(0.001), k(0.004), k(0.004), 'steel');
    g.box(ej, [k(0.0065), k(0.0065), k(0.008)], ep, 'trim');
    rig.part('ejector_rod', ej, ep, slide('z', cyLen * 0.8, 'pushed', {}), 'crane');
  }
  if (breaktop) {
    const lp: Vec3 = [0, topY + k(0.002), k(0.01)];
    const latch = rig.pb(lp);
    g.box(latch, [k(0.018), k(0.006), k(0.008)], [0, topY + k(0.004), k(0.009)], 'trim');
    rig.part('latch', latch, lp, rot('x', 0.5, 'released'));
  }
  if (breaktop) {
    // the barrel group is the hinged unit; the cylinder rides in it
    rig.part('barrel_group', bpb, hinge, rot('x', -1.0, 'open', { note: 'muzzle drops; the cylinder and extractor star tip up with it' }));
    reparent(rig, 'cylinder', 'barrel_group');
  }

  // ---------------------------------------------------------------- lanyard ring, presentation extras
  const butt = gripPts.reduce((a, p) => (p[0] < a[0] ? p : a), gripPts[0]!);
  if (spec.lanyard || spec.frame === 'presentation') {
    const ly = butt[0] - k(0.006), lz = butt[1] + k(0.004);
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      for (const sd of [1, -1] as const) line(body, sd * k(0.0018), sd, [ly + Math.cos(a0) * k(0.006), lz + Math.sin(a0) * k(0.006)], [ly + Math.cos(a1) * k(0.006), lz + Math.sin(a1) * k(0.006)], k(0.0022), g.paint.c('trim'));
    }
    rig.anchor('lanyard', [0, ly - k(0.006), lz]);
    if (spec.frame === 'presentation') {
      // a silk tassel, because of course
      g.chain(body, [[ly - k(0.006), lz], [ly - k(0.02), lz + k(0.004)], [ly - k(0.03), lz + k(0.002)]], k(0.003), k(0.003), PAL.velvet);
      tubeZ(body, k(0.0055), lz, lz + 0.0001, 0, ly - k(0.04), 6, PAL.velvet, { r1: 0 });
      body.box([k(0.008), k(0.016), k(0.008)], [0, ly - k(0.042), lz + k(0.002)], PAL.velvet);
      body.box([k(0.009), k(0.003), k(0.009)], [0, ly - k(0.033), lz + k(0.002)], PAL.gold);
    }
  }

  // ---------------------------------------------------------------- engraving
  const panels: Panel[] = [
    { x: hxF, y0: botY + k(0.003), y1: topY - k(0.004), z0: k(0.004), z1: k(0.018), main: true },
    { x: hxF * 0.92, y0: botY + k(0.004), y1: cyY + cr * 0.5, z0: cz1 - k(0.001), z1: frontZ + k(0.001) },
    { x: rb * Math.cos(Math.PI / sides) - (spec.ejector === 'housing' ? 0 : 0), y0: -rb * 0.75, y1: rb * 0.75, z0: frontZ - k(0.005), z1: frontZ - Math.min(B * 0.55, k(0.09)), side: spec.ejector === 'housing' ? -1 : undefined },
    { x: hxF, y0: botY + k(0.002), y1: botY + k(0.008), z0: cz0 - k(0.003), z1: frontZ + k(0.004) },
  ];
  engrave(g, body, panels);
  if (spec.frame === 'presentation') {
    // monogram on the barrel, gold medallions and rubies on the ivory
    body.push([rb * Math.cos(Math.PI / sides) + 0.0006, 0, frontZ - B * 0.6], [0, -Math.PI / 2, 0]);
    drawText(body, 'H.T.', { height: rb * 0.95, center: [0, 0, 0], color: shade(PAL.gold, -0.5), maxWidth: B * 0.3 });
    body.pop();
    for (const sd of [1, -1] as const) dot(body, sd * (k(0.0175) + 0.0006), sd, cy + k(0.012), cx - k(0.004), k(0.0065), PAL.gold, 8);
    gems(body, k(0.0175) + 0.0009, [[cy + k(0.012), cx - k(0.004)], [cy - k(0.016), cx + k(0.004)]], k(0.003));
  }

  // ---------------------------------------------------------------- anchors
  const muzzleParent = breaktop ? 'barrel_group' : undefined;
  rig.anchor('muzzle', [0, 0, muzzleZ], muzzleParent);
  if (grapeshot) rig.anchor('muzzle_2', [0, cyY - k(0.004), cz1 - B * 0.68]);
  const rear: Vec3 = spec.topStrap || breaktop ? [0, topY + 0.0003, k(0.002)] : [0, rb + k(0.005), cz1 - k(0.006)];
  sightAnchors(rig, { front: [0, fsTop, fsZ], rear });
  if (breaktop) {
    rig.anchor('ejection', [0, cyY, cz0], 'barrel_group');
    rig.anchor('loading', [0, cyY + cr * 0.6, cz0], 'barrel_group');
  } else if (swing) {
    rig.anchor('ejection', [0, cyY, cz0], 'cylinder');
    rig.anchor('loading', [0, cyY + cr * 0.6, cz0], 'cylinder');
  } else {
    rig.anchor('ejection', chamberSide);
    rig.anchor('loading', [chamberSide[0] + k(0.004), chamberSide[1], chamberSide[2]]);
  }
  rig.anchor('support_hand', [0, butt[0] - k(0.01), butt[1] - k(0.01)]);
  rig.anchor('thumb', [0, topY + k(0.014) + sb, k(0.032) + sb], 'hammer');
  rig.anchor('holster', [0, cyY, cz1 / 2]);
  if (w.tags.includes('stock_lug') || o.stock === 'shoulder') rig.anchor('stock_lug', [0, butt[0], butt[1] + k(0.01)]);
  if (o.stock === 'shoulder') shoulderStock(g, butt, s);

  rig.poses.cocked = { hammer: 1 };
  rig.poses.fired = { trigger: 1 };
  if (breaktop) {
    rig.poses.open = { hammer: 0.35, latch: 1, barrel_group: 1 };
    rig.poses.loading = { hammer: 0.35, latch: 1, barrel_group: 1 };
  } else if (swing) {
    rig.poses.open = { crane: 1 };
    rig.poses.loading = { crane: 1, ejector_rod: 1 };
  } else {
    rig.poses.open = { hammer: 0.35, loading_gate: 1 };
    rig.poses.loading = { hammer: 0.35, loading_gate: 1, ejector_rod: spec.ejector === 'housing' ? 1 : 0 };
  }

  return finishGun(g, w, {
    mechanism: breaktop ? 'break_top_revolver' : swing ? 'swing_out_revolver' : spec.doubleAction ? 'double_action_revolver' : 'single_action_revolver',
    chambers,
    bores: grapeshot ? [[0, 0], [0, cyY - k(0.004)]] : [[0, 0]],
    double_action: spec.doubleAction,
  });
}

/** Move an already registered part under another part, keeping its world placement. */
export function reparent(rig: Rig, name: string, parent: string): void {
  const obj = rig.m.parts[name]!, par = rig.m.parts[parent]!;
  const pp = rig.pivotOf(parent)!, cp = rig.pivotOf(name)!;
  par.add(obj);
  const local: Vec3 = [cp[0] - pp[0], cp[1] - pp[1], cp[2] - pp[2]];
  obj.position.set(...local);
  rig.motions[name] = { ...rig.motions[name]!, pivot: local, parent };
}

/** Grip outlines in Army-frame design space (unscaled). */
function gripShape(kind: 'plow' | 'birdshead' | 'round'): YZ[] {
  if (kind === 'birdshead') {
    return [
      [-0.044, -0.006], [-0.078, 0.0], [-0.106, 0.004], [-0.12, 0.016], [-0.124, 0.034], [-0.116, 0.052],
      [-0.1, 0.062], [-0.082, 0.07], [-0.06, 0.066], [-0.038, 0.05], [-0.018, 0.034], [-0.006, 0.026], [-0.044, 0.026],
    ];
  }
  if (kind === 'round') {
    return [
      [-0.044, -0.006], [-0.08, 0.004], [-0.108, 0.014], [-0.12, 0.028], [-0.12, 0.048], [-0.11, 0.062],
      [-0.09, 0.066], [-0.062, 0.058], [-0.036, 0.044], [-0.016, 0.032], [-0.006, 0.026], [-0.044, 0.026],
    ];
  }
  return [
    [-0.044, -0.006], [-0.08, 0.004], [-0.11, 0.014], [-0.126, 0.022], [-0.133, 0.036], [-0.129, 0.058],
    [-0.11, 0.07], [-0.08, 0.068], [-0.052, 0.056], [-0.028, 0.041], [-0.008, 0.028], [-0.044, 0.028],
  ];
}

function gripDetails(g: Gun, pb: PartBuilder, cy: number, cz: number, hx: number, s: number, spec: RevolverSpec): void {
  const o = g.o;
  const x = hx + 0.0005;
  if (o.grip === 'stag') {
    const r = g.rng.fork('stag');
    for (let i = 0; i < 7; i++) {
      const y = cy + r.range(-0.03, 0.03) * s, z = cz + r.range(-0.014, 0.014) * s;
      for (const sd of [1, -1] as const) dot(pb, sd * x, sd, y, z, 0.0022 * s, 0x7a6248, 5);
    }
  } else if (o.grip === 'pearl') {
    const r = g.rng.fork('pearl');
    for (let i = 0; i < 4; i++) {
      const y = cy + r.range(-0.028, 0.028) * s, z = cz + r.range(-0.012, 0.012) * s;
      for (const sd of [1, -1] as const) dot(pb, sd * x, sd, y, z, 0.006 * s, i % 2 ? 0xd6e6e2 : 0xf0dbe4, 6);
    }
    void PEARL;
  } else if (o.grip === 'rubber' || o.grip === 'checkered') {
    for (let i = -2; i <= 2; i++) {
      for (const sd of [1, -1] as const) {
        line(pb, sd * x, sd, [cy + 0.028 * s, cz + i * 0.006 * s - 0.01 * s], [cy - 0.028 * s, cz + i * 0.006 * s + 0.01 * s], 0.0011 * s, 0x1a1817);
      }
    }
  } else if (o.grip === 'wood' && spec.frame !== 'presentation') {
    // a grip screw
    for (const sd of [1, -1] as const) dot(pb, sd * x, sd, cy + 0.004 * s, cz, 0.0028 * s, g.paint.c('trim'), 5);
  }
}

/** Detachable shoulder stock clipped to the butt (stock_lug weapons). */
function shoulderStock(g: Gun, butt: YZ, s: number): void {
  const pb = g.rig.body;
  const y = butt[0], z = butt[1];
  g.slab(pb, [
    [y + 0.012 * s, z - 0.004], [y + 0.0, z + 0.08], [y + 0.012, z + 0.25], [y - 0.1, z + 0.25], [y - 0.05, z + 0.1], [y - 0.012, z + 0.01],
  ], 0.017, 'wood');
  g.bar(pb, 0, y - 0.044, z + 0.25, z + 0.257, 0.036, 0.114, 'furn');
  g.box(pb, [0.03, 0.012, 0.02], [0, y, z + 0.004], 'trim');
}
