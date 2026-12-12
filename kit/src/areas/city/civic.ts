import { PAL, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { meta } from './common';
import { Ctx } from './ctx';
import { clockWithHands } from './features';
import { ALL, FACE, NO_BACK, figure, ladder, lathe, oquad, ring, slab, slabMM, spandrel } from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/civic';

// ----------------------------------------------------------------------------- stone road bridge

export const stoneBridge: KitEntry<{ span: number; width: number; lit: boolean }> = {
  id: 'city_stone_bridge',
  name: 'Stone road bridge (generator: span)',
  category: CAT,
  tags: ['generator'],
  variants: [
    { id: 'single', name: 'Single arch, 12 m', options: { span: 12 } },
    { id: 'long', name: 'Five arches, 60 m', options: { span: 60 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_stone_bridge', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const lit = options.lit ?? false;
    const n = Math.max(1, Math.round((options.span ?? 36) / 12));
    const aw = 10;
    const pw = 2;
    const span = n * aw + (n - 1) * pw;
    const W = options.width ?? 10;
    const dy = 7;
    const ab = 6;
    const L = span + 2 * ab;
    const stone = PAL.stoneLight;
    const dark = shade(stone, -0.15);
    const springY = 1.5;
    const r = aw / 2;
    const archTop = springY + r;
    // the deck runs along Z (traffic goes along Z); the bridge spans a river running along X
    slabMM(b, [-W / 2, archTop, -L / 2], [W / 2, dy, L / 2], stone, ALL & ~FACE.ny & ~FACE.px & ~FACE.nx, [undefined, undefined, CPAL.road]);
    ctx.colMM([-W / 2, dy - 0.4, -L / 2], [W / 2, dy, L / 2], 'floor');
    // abutments, piers (with cutwaters) and the arch barrels
    const piers: number[] = [];
    for (let i = 0; i <= n; i++) piers.push(-span / 2 + i * (aw + pw) - pw / 2);
    for (const s of [-1, 1]) {
      const z0 = s < 0 ? -L / 2 : span / 2;
      const z1 = s < 0 ? -span / 2 : L / 2;
      slabMM(b, [-W / 2, -2, z0], [W / 2, archTop, z1], dark, ALL & ~FACE.ny & ~FACE.py);
      ctx.colMM([-W / 2, -2, z0], [W / 2, dy, z1], 'wall');
    }
    for (let i = 1; i < n; i++) {
      const z = piers[i]!;
      slabMM(b, [-W / 2, -2, z], [W / 2, archTop, z + pw], dark, ALL & ~FACE.ny & ~FACE.py);
      for (const s of [-1, 1]) lathe(b, [[pw / 2, -2], [pw / 2, springY], [0, springY + 1]], 4, [s * (W / 2), 0, z + pw / 2], dark, { phase: Math.PI / 4, capTop: false });
      ctx.colMM([-W / 2 - pw / 2, -2, z], [W / 2 + pw / 2, archTop, z + pw], 'wall');
    }
    const segs = 6;
    for (let i = 0; i < n; i++) {
      const zc = -span / 2 + i * (aw + pw) + aw / 2;
      // barrel soffit
      for (let k = 0; k < segs; k++) {
        const a0 = (k / segs) * Math.PI;
        const a1 = ((k + 1) / segs) * Math.PI;
        const p = (a: number, x: number): Vec3 => [x, springY + Math.sin(a) * r, zc + Math.cos(a) * r];
        const am = (a0 + a1) / 2;
        oquad(b, p(a0, -W / 2), p(a0, W / 2), p(a1, W / 2), p(a1, -W / 2), shade(dark, -0.1), [0, -Math.sin(am), -Math.cos(am)]);
      }
      // spandrel faces and voussoir rings on both sides
      for (const s of [-1, 1] as const) {
        ctx.at([(s * W) / 2, 0, zc], (-s * Math.PI) / 2, () => {
          spandrel(b, 0, springY, r, dy - 0.6, segs, 0, stone);
          ring(b, 0, springY, r, r + 0.6, segs, -0.03, PAL.stoneGrey);
          slab(b, [aw + pw, 0.3, 0.2], [0, dy - 0.45, -0.1], PAL.stoneGrey, NO_BACK);
        });
      }
    }
    // pier faces between arches up to the deck
    for (let i = 1; i < n; i++) {
      const z = piers[i]!;
      for (const s of [-1, 1]) slabMM(b, s < 0 ? [-W / 2 - 0.01, archTop, z] : [W / 2 - 0.01, archTop, z], s < 0 ? [-W / 2 + 0.01, dy - 0.6, z + pw] : [W / 2 + 0.01, dy - 0.6, z + pw], stone, s < 0 ? FACE.nx : FACE.px);
    }
    for (const s of [-1, 1]) {
      const zA = s < 0 ? -L / 2 : span / 2;
      const zB = s < 0 ? -span / 2 : L / 2;
      slabMM(b, [-W / 2, archTop, zA], [W / 2, dy, zB], stone, FACE.px | FACE.nx);
    }
    // parapets with lamp standards on the piers
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - 0.25);
      slabMM(b, [x - 0.25, dy, -L / 2], [x + 0.25, dy + 1.1, L / 2], stone, ALL & ~FACE.ny);
      slabMM(b, [x - 0.32, dy + 1.1, -L / 2], [x + 0.32, dy + 1.25, L / 2], PAL.stoneGrey, ALL & ~FACE.ny);
      ctx.colMM([x - 0.32, dy, -L / 2], [x + 0.32, dy + 1.25, L / 2], 'cover_low');
      for (let i = 0; i <= n; i++) {
        const z = i === 0 ? -span / 2 - 1 : i === n ? span / 2 + 1 : piers[i]! + pw / 2;
        lathe(b, [[0.2, 0], [0.09, 0.5], [0.08, 3.4]], 6, [x, dy + 1.25, z], PAL.ironDark);
        slab(b, [0.45, 0.55, 0.45], [x, dy + 1.25 + 3.65, z], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
      }
    }
    // pavements
    for (const s of [-1, 1]) slabMM(b, [s < 0 ? -W / 2 + 0.5 : W / 2 - 2.0, dy, -L / 2], [s < 0 ? -W / 2 + 2.0 : W / 2 - 0.5, dy + 0.15, L / 2], CPAL.paving, ALL & ~FACE.ny);
    ctx.door('door', [0, dy, -L / 2 - 0.5], W - 1, 'outside');
    ctx.anchor('far_end', [0, dy, L / 2 + 0.5], Math.PI);
    ctx.anchor('under_arch', [0, 0, -span / 2 + aw / 2], Math.PI / 2);
    return ctx.finish(meta('road_bridge', [W, L], 0, 'stone', dy, false, { span_m: span, arches: n, deck_height_m: dy, clearance_m: archTop, note: 'y = 0 is the river bank; footings go to y = -2.' }));
  },
};

// ----------------------------------------------------------------------------- iron footbridge

export const ironFootbridge: KitEntry<{ span: number }> = {
  id: 'city_iron_footbridge',
  name: 'Iron lattice footbridge with stairs',
  category: CAT,
  variants: [{ id: 'long', name: '30 m span', options: { span: 30 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_iron_footbridge', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const span = Math.max(10, Math.min(40, options.span ?? 18));
    const dy = 6.2;
    const W = 2.6;
    const th = 1.8;
    const iron = CPAL.ironGreen;
    // deck runs along X across a street / railway that runs along Z
    slabMM(b, [-span / 2, dy - 0.3, -W / 2], [span / 2, dy, W / 2], PAL.woodWeathered, ALL, [undefined, undefined, PAL.woodHoney, iron]);
    ctx.colMM([-span / 2, dy - 0.3, -W / 2], [span / 2, dy, W / 2], 'floor', 'wood');
    for (const s of [-1, 1]) {
      const z = s * (W / 2);
      slab(b, [span, 0.25, 0.15], [0, dy + th, z], iron);
      slab(b, [span, 0.25, 0.15], [0, dy, z], iron);
      const bays = Math.round(span / 2);
      const bw = span / bays;
      for (let i = 0; i < bays; i++) {
        const x = -span / 2 + bw * (i + 0.5);
        const len = Math.hypot(bw, th);
        b.box([len, 0.1, 0.08], [x, dy + th / 2, z], iron, { rot: [0, 0, Math.atan2(th, bw)] });
        b.box([len, 0.1, 0.08], [x, dy + th / 2, z], iron, { rot: [0, 0, -Math.atan2(th, bw)] });
        slab(b, [0.12, th, 0.12], [x - bw / 2, dy + th / 2, z], iron);
      }
      ctx.colMM([-span / 2, dy, z - 0.08], [span / 2, dy + th + 0.12, z + 0.08], 'cover_low');
    }
    // trestle towers and stair flights at both ends
    for (const s of [-1, 1]) {
      const x = s * (span / 2 + 1.0);
      for (const dz of [-1, 1]) slab(b, [0.3, dy, 0.3], [x, dy / 2, dz * (W / 2)], iron);
      slabMM(b, [x - 1.0, dy - 0.3, -W / 2], [x + 1.0, dy, W / 2], PAL.woodWeathered);
      ctx.colMM([x - 1.0, dy - 0.3, -W / 2], [x + 1.0, dy, W / 2], 'floor', 'wood');
      // stairs descend outward along X
      const run = dy * 1.1;
      const steps = Math.round(dy / 0.2);
      for (let k = 0; k < steps; k++) {
        const sx = x + s * (1.0 + ((k + 0.5) * run) / steps);
        const sy = dy - ((k + 1) * dy) / steps;
        oquad(b, [sx - 0.25, sy, -W / 2 + 0.2], [sx + 0.25, sy, -W / 2 + 0.2], [sx + 0.25, sy, W / 2 - 0.2], [sx - 0.25, sy, W / 2 - 0.2], PAL.woodHoney, [0, 1, 0]);
      }
      for (const dz of [-1, 1]) {
        const len = Math.hypot(run, dy);
        b.box([len, 0.3, 0.1], [x + s * (1.0 + run / 2), dy / 2, dz * (W / 2 - 0.15)], iron, { rot: [0, 0, -s * Math.atan2(dy, run)] });
        b.box([len, 0.06, 0.06], [x + s * (1.0 + run / 2), dy / 2 + 1.0, dz * (W / 2 - 0.15)], iron, { rot: [0, 0, -s * Math.atan2(dy, run)] });
      }
      ctx.colMM(s < 0 ? [x - 1 - run, 0, -W / 2] : [x + 1, 0, -W / 2], s < 0 ? [x - 1, dy, W / 2] : [x + 1 + run, dy, W / 2], 'stairs', 'wood');
      ctx.run('stairs', [x + s * (1.4 + run), 0, 0], [x + s * 0.5, dy, 0], (s * Math.PI) / 2);
      ctx.door(s < 0 ? 'door' : 'door_east', [x + s * (1.6 + run), 0, 0], 2.2, 'stairs', (s * Math.PI) / 2 + Math.PI);
    }
    // a little sign
    slab(b, [4, 0.6, 0.05], [0, dy + th + 0.6, -W / 2 - 0.1], PAL.paintCream);
    drawText(b, 'NO LOITERING', { height: 0.3, center: [0, dy + th + 0.6, -W / 2 - 0.13], color: PAL.signRed, maxWidth: 3.8 });
    return ctx.finish(meta('footbridge', [span + 2 * (dy * 1.1 + 2), W], 0, 'metal', dy, false, { span_m: span, clearance_m: dy - 0.3 }));
  },
};

// ----------------------------------------------------------------------------- grand fountain

export const grandFountain: KitEntry<{ lit: boolean }> = {
  id: 'city_grand_fountain',
  name: 'Grand fountain',
  category: CAT,
  build(_o = {}, seed = 1) {
    const ctx = new Ctx('city_grand_fountain', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const stone = shade(PAL.stoneLight, 0.1);
    const R = 7;
    lathe(b, [[R + 0.6, 0], [R + 0.6, 0.7], [R + 0.8, 0.7], [R + 0.8, 0.9], [R, 0.9], [R, 0.5]], 16, [0, 0, 0], stone, { capTop: false });
    lathe(b, [[R, 0.5], [0, 0.5]], 16, [0, 0, 0], CPAL.water, { capTop: false });
    for (let k = 0; k < 6; k++) ctx.col([0, 0.45, 0], [2 * R + 1.2, 0.9, (2 * R + 1.2) * 0.27], 'cover_low', (k * Math.PI) / 6);
    // tiers
    lathe(b, [[1.0, 0.5], [0.7, 2.6], [2.8, 2.9], [3.0, 3.3], [2.6, 3.3], [2.6, 3.1]], 12, [0, 0, 0], stone, { capTop: false });
    lathe(b, [[2.6, 3.1], [0, 3.1]], 12, [0, 0, 0], CPAL.water, { capTop: false });
    lathe(b, [[0.5, 3.1], [0.4, 4.8], [1.5, 5.0], [1.6, 5.3], [1.3, 5.3]], 10, [0, 0, 0], stone, { capTop: false });
    lathe(b, [[1.3, 5.2], [0, 5.2]], 10, [0, 0, 0], CPAL.water, { capTop: false });
    // falling water sheets and the top jet
    lathe(b, [[2.95, 3.25], [3.2, 0.55]], 12, [0, 0, 0], shade(CPAL.water, 0.25), { capTop: false });
    lathe(b, [[1.55, 5.25], [1.7, 3.15]], 10, [0, 0, 0], shade(CPAL.water, 0.25), { capTop: false });
    lathe(b, [[0.25, 5.2], [0.15, 6.8], [0.5, 7.2], [0, 7.6]], 6, [0, 0, 0], shade(CPAL.water, 0.35));
    ctx.col([0, 2.6, 0], [3.6, 5.2, 3.6], 'cover_high');
    // four spouting fish on plinths
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const x = Math.sin(a) * 4.8;
      const z = Math.cos(a) * 4.8;
      slab(b, [0.9, 1.0, 0.9], [x, 0.5, z], stone);
      lathe(b, [[0.2, 0], [0.45, 0.4], [0.3, 1.0], [0.1, 1.3]], 6, [x, 1.0, z], CPAL.verdigris);
      ctx.colMM([x - 0.45, 0, z - 0.45], [x + 0.45, 2.3, z + 0.45], 'cover_low');
    }
    ctx.door('door', [0, 0, -R - 1.5], 2, 'outside');
    ctx.anchor('water', [0, 0.5, 0]);
    return ctx.finish(meta('fountain', [2 * R + 1.6, 2 * R + 1.6], 0, 'stone', 0.9, false, { has_entrance: false, coins_in_it: 'some' }));
  },
};

// ----------------------------------------------------------------------------- statue of Cornelius Harrowgate I

export const patriarchStatue: KitEntry<{ pigeon: boolean }> = {
  id: 'city_patriarch_statue',
  name: 'Statue of Cornelius Harrowgate I',
  category: CAT,
  tags: ['story'],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_patriarch_statue', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const stone = PAL.stoneLight;
    const bronze = CPAL.bronze;
    // stepped base and plinth
    slabMM(b, [-3.4, 0, -3.4], [3.4, 0.35, 3.4], shade(stone, -0.1), ALL & ~FACE.ny);
    slabMM(b, [-2.8, 0.35, -2.8], [2.8, 0.7, 2.8], stone, ALL & ~FACE.ny);
    slabMM(b, [-2.0, 0.7, -2.0], [2.0, 4.4, 2.0], shade(stone, 0.08), ALL & ~FACE.ny);
    slabMM(b, [-2.3, 4.4, -2.3], [2.3, 4.8, 2.3], stone, ALL & ~FACE.ny);
    ctx.colMM([-3.4, 0, -3.4], [3.4, 0.7, 3.4], 'stairs');
    ctx.colMM([-2.3, 0.7, -2.3], [2.3, 4.8, 2.3], 'cover_high');
    // bronze patriarch: top hat, frock coat, pointing at the horizon (where the railroad will go)
    figure(b, 0, 4.8, 0, 2.6, bronze, { hat: true, point: true, coat: shade(bronze, -0.12) });
    slab(b, [0.12, 2.3, 0.12], [-0.95, 4.8 + 1.15, -0.4], shade(bronze, -0.2));
    ctx.col([0, 4.8 + 2.4, 0], [1.6, 4.8, 1.2], 'prop', 0, 'metal');
    if (options.pigeon ?? true) {
      slab(b, [0.22, 0.18, 0.32], [0.05, 4.8 + 2.6 * 1.97 + 0.09, 0.02], PAL.stoneGrey);
      slab(b, [0.1, 0.1, 0.1], [0.05, 4.8 + 2.6 * 1.97 + 0.22, -0.12], PAL.stoneGrey);
    }
    // inscriptions: front, and a franker one on the back
    slab(b, [3.2, 2.2, 0.05], [0, 2.6, -2.02], PAL.brass, NO_BACK);
    drawText(b, 'CORNELIUS', { height: 0.32, center: [0, 3.25, -2.055], color: PAL.ink, maxWidth: 3 });
    drawText(b, 'HARROWGATE I', { height: 0.32, center: [0, 2.75, -2.055], color: PAL.ink, maxWidth: 3 });
    drawText(b, 'HE LAID THE TRACK', { height: 0.16, center: [0, 2.2, -2.055], color: PAL.ink, maxWidth: 3 });
    drawText(b, '(OTHERS DUG)', { height: 0.14, center: [0, 1.85, -2.055], color: PAL.ink, maxWidth: 3 });
    drawText(b, 'ERECTED BY HIMSELF', { height: 0.2, center: [0, 2.6, 2.01], color: PAL.ink, facing: 'back', maxWidth: 3.6 });
    drawText(b, '1871', { height: 0.3, center: [0, 2.1, 2.01], color: PAL.ink, facing: 'back', maxWidth: 3.6 });
    ctx.anchor('sign', [0, 2.6, -2.2]);
    ctx.door('door', [0, 0, -3.9], 2, 'outside');
    return ctx.finish(meta('statue', [6.8, 6.8], 0, 'stone', 4.8, false, { has_entrance: false, subject: 'Cornelius Harrowgate I', statue_height_m: 2.6 * 1.97 }));
  },
};

// ----------------------------------------------------------------------------- triumphal arch

export const triumphalArch: KitEntry<{ inscription: string }> = {
  id: 'city_triumphal_arch',
  name: 'Triumphal arch',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_triumphal_arch', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const W = 22;
    const D = 8;
    const H = 20;
    const ow = 8;
    const oh = 13;
    const sw = 2.6;
    const sh = 6;
    const stone = shade(PAL.stoneLight, 0.1);
    const piers: [number, number][] = [[-W / 2, -ow / 2], [ow / 2, W / 2]];
    for (const [a, c] of piers) {
      // side passages through each pier
      const m = (a + c) / 2;
      slabMM(b, [a, 0, -D / 2], [m - sw / 2, H - 4, D / 2], stone, ALL & ~FACE.ny);
      slabMM(b, [m + sw / 2, 0, -D / 2], [c, H - 4, D / 2], stone, ALL & ~FACE.ny);
      slabMM(b, [m - sw / 2, sh, -D / 2], [m + sw / 2, H - 4, D / 2], stone, ALL & ~FACE.ny, [undefined, undefined, undefined, shade(stone, -0.25)]);
      ctx.colMM([a, 0, -D / 2], [m - sw / 2, H - 4, D / 2], 'wall');
      ctx.colMM([m + sw / 2, 0, -D / 2], [c, H - 4, D / 2], 'wall');
      ctx.colMM([m - sw / 2, sh, -D / 2], [m + sw / 2, H - 4, D / 2], 'wall');
      for (const zf of [-D / 2, D / 2]) {
        ctx.at([m, 0, zf], zf < 0 ? 0 : Math.PI, () => {
          ring(b, 0, sh - sw / 2, sw / 2, sw / 2 + 0.3, 4, -0.02, PAL.stoneGrey);
          spandrel(b, 0, sh - sw / 2, sw / 2, sh, 4, -0.01, stone);
          for (const s of [-1, 1]) {
            lathe(b, [[0.4, 0], [0.34, 9.5]], 8, [s * ((c - a) / 2 - 0.6), 0.6, -0.5], stone, { capTop: false });
            slab(b, [1.1, 0.6, 1.1], [s * ((c - a) / 2 - 0.6), 0.3, -0.5], PAL.stoneGrey);
            slab(b, [1.1, 0.5, 1.1], [s * ((c - a) / 2 - 0.6), 10.35, -0.5], PAL.gold);
          }
        });
      }
    }
    slabMM(b, [-ow / 2, oh, -D / 2], [ow / 2, H - 4, D / 2], stone, ALL & ~FACE.ny & ~FACE.py, [undefined, undefined, undefined, shade(stone, -0.3)]);
    ctx.colMM([-ow / 2, oh, -D / 2], [ow / 2, H - 4, D / 2], 'wall');
    for (const zf of [-D / 2, D / 2]) {
      ctx.at([0, 0, zf], zf < 0 ? 0 : Math.PI, () => {
        spandrel(b, 0, oh - ow / 2, ow / 2, oh, 6, -0.01, stone);
        ring(b, 0, oh - ow / 2, ow / 2, ow / 2 + 0.6, 6, -0.02, PAL.stoneGrey);
        slab(b, [1, 1.6, 0.3], [0, oh + 0.4, -0.15], PAL.gold, NO_BACK);
      });
    }
    // entablature and lettered attic
    slabMM(b, [-W / 2 - 0.3, H - 4, -D / 2 - 0.3], [W / 2 + 0.3, H - 3.2, D / 2 + 0.3], PAL.stoneGrey);
    slabMM(b, [-W / 2 + 0.5, H - 3.2, -D / 2 + 0.3], [W / 2 - 0.5, H, D / 2 - 0.3], stone);
    ctx.colMM([-W / 2 - 0.3, H - 4, -D / 2 - 0.3], [W / 2 + 0.3, H, D / 2 + 0.3], 'roof');
    const text = options.inscription ?? 'TO THE RAILROAD, WHICH CONQUERED DISTANCE';
    drawText(b, text, { height: 0.9, center: [0, H - 1.6, -D / 2 + 0.29], color: PAL.ink, maxWidth: W - 2 });
    drawText(b, 'AND MOST OF THE NEIGHBOURS', { height: 0.7, center: [0, H - 1.6, D / 2 - 0.29], color: PAL.ink, facing: 'back', maxWidth: W - 2 });
    // gilded group on top
    for (const [x, sc] of [[-3, 2.2], [0, 2.8], [3, 2.2]] as const) figure(b, x, H, 0, sc, PAL.gold, { point: x === 0 });
    slabMM(b, [-W / 2 + 0.5, H, -D / 2 + 0.3], [W / 2 - 0.5, H + 0.9, -D / 2 + 0.6], stone);
    ctx.colMM([-W / 2 + 0.5, H, -D / 2 + 0.3], [W / 2 - 0.5, H + 0.9, -D / 2 + 0.6], 'cover_low');
    ctx.anchor('roof_access', [0, H, 2]);
    ctx.door('door', [0, 0, -D / 2 - 1], ow, 'outside');
    ctx.anchor('sign', [0, H - 1.6, -D / 2 - 0.2]);
    return ctx.finish(meta('triumphal_arch', [W, D], 1, 'stone', H, false, { opening_m: [ow, oh] }));
  },
};

// ----------------------------------------------------------------------------- clock pillar

export const clockPillar: KitEntry<{ lit: boolean }> = {
  id: 'city_clock_pillar',
  name: 'Street clock pillar',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_clock_pillar', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const iron = CPAL.ironGreen;
    lathe(b, [[0.6, 0], [0.6, 0.5], [0.4, 0.7], [0.25, 1.2], [0.2, 4.8], [0.35, 5.0]], 8, [0, 0, 0], [iron, iron, iron, iron, PAL.gold]);
    ctx.col([0, 2.5, 0], [0.8, 5, 0.8], 'cover_high');
    const y = 5.0;
    slabMM(b, [-0.75, y, -0.75], [0.75, y + 1.6, 0.75], iron);
    for (const yaw of [0, Math.PI]) {
      ctx.at([0, 0, 0], yaw, () => ctx.at([0, 0, -0.75], 0, () => clockWithHands(ctx, 0, y + 0.8, 0.62, yaw ? '_back' : '')));
    }
    lathe(b, [[1.0, 0], [0.6, 0.5], [0.1, 1.0]], 4, [0, y + 1.6, 0], iron, { phase: Math.PI / 4 });
    slab(b, [0.3, 0.3, 0.3], [0, y + 2.6, 0], (options.lit ?? false) ? PAL.lampGlow : PAL.gold);
    ctx.col([0, y + 0.8, 0], [1.5, 1.6, 1.5], 'prop');
    drawText(b, 'BANK TIME', { height: 0.12, center: [0, y + 0.08, -0.76], color: PAL.gold, maxWidth: 1.4 });
    ctx.door('door', [0, 0, -1.2], 1, 'outside');
    return ctx.finish(meta('clock_pillar', [1.5, 1.5], 0, 'metal', y + 2.6, false, { has_entrance: false, clock_time: '11:52' }));
  },
};

// ----------------------------------------------------------------------------- elevated water tower

export const waterTower: KitEntry<{ lit: boolean }> = {
  id: 'city_water_tower',
  name: 'Elevated water tower',
  category: CAT,
  build(_o = {}, seed = 1) {
    const ctx = new Ctx('city_water_tower', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const iron = PAL.iron;
    const R = 5;
    const ty = 20;
    const legR = 4.2;
    const legs = 6;
    for (let i = 0; i < legs; i++) {
      const a = (i / legs) * Math.PI * 2;
      const x = Math.sin(a) * legR;
      const z = Math.cos(a) * legR;
      slab(b, [0.4, ty, 0.4], [x, ty / 2, z], iron);
      slabMM(b, [x - 0.6, 0, z - 0.6], [x + 0.6, 0.6, z + 0.6], PAL.stoneGrey);
      ctx.colMM([x - 0.6, 0, z - 0.6], [x + 0.6, ty, z + 0.6], 'cover_high');
      const a1 = ((i + 1) / legs) * Math.PI * 2;
      const x1 = Math.sin(a1) * legR;
      const z1 = Math.cos(a1) * legR;
      const seg = Math.hypot(x1 - x, z1 - z);
      for (const by of [6, 13]) {
        b.box([seg, 0.18, 0.18], [(x + x1) / 2, by, (z + z1) / 2], iron, { rot: [0, Math.atan2(-(z1 - z), x1 - x), 0] });
        const len = Math.hypot(seg, 7);
        b.box([len, 0.1, 0.1], [(x + x1) / 2, by + 3.5, (z + z1) / 2], iron, { rot: [0, Math.atan2(-(z1 - z), x1 - x), Math.atan2(7, seg)] });
      }
    }
    // balcony ring, tank, roof
    lathe(b, [[R + 1.2, ty - 0.2], [R + 1.2, ty], [0, ty]], 12, [0, 0, 0], PAL.ironDark, { capTop: false });
    lathe(b, [[R + 1.15, ty + 1.0], [R + 1.15, ty + 1.08], [R + 1.1, ty + 1.08]], 12, [0, 0, 0], PAL.ironDark, { capTop: false });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      slab(b, [0.06, 1.0, 0.06], [Math.sin(a) * (R + 1.12), ty + 0.5, Math.cos(a) * (R + 1.12)], PAL.ironDark, FACE.px | FACE.nx | FACE.pz | FACE.nz);
    }
    ctx.col([0, ty - 0.1, 0], [2 * R + 2.4, 0.2, 2 * R + 2.4], 'floor');
    for (let k = 0; k < 4; k++) ctx.col([0, ty + 0.55, 0], [2 * R + 2.4, 1.1, 0.12], 'cover_low', (k * Math.PI) / 4);
    lathe(b, [[R, ty], [R, ty + 7], [R + 0.3, ty + 7], [0.5, ty + 10], [0, ty + 10.3]], 12, [0, 0, 0], [CPAL.verdigris, CPAL.verdigris, shade(PAL.slate, 0.1), PAL.ironDark]);
    for (let k = 0; k < 3; k++) ctx.col([0, ty + 3.5, 0], [2 * R * 0.95, 7, 2 * R * 0.5], 'wall', (k * Math.PI) / 3);
    drawText(b, 'GRAND TERMINUS', { height: 0.8, center: [0, ty + 4.6, -R - 0.01], color: PAL.paintCream, maxWidth: 2 * R * 0.7 });
    drawText(b, 'WATER WORKS', { height: 0.6, center: [0, ty + 3.4, -R - 0.01], color: PAL.paintCream, maxWidth: 2 * R * 0.7 });
    // ladder up the front leg line to the balcony
    ctx.at([0, 0, -legR - 0.4], 0, () => {
      ladder(b, 0, 0, ty + 1.0, 0, PAL.ironDark);
      ctx.colMM([-0.3, 0, -0.05], [0.3, ty, 0.05], 'ladder');
    });
    ctx.run('ladder', [0, 0, -legR - 1.0], [0, ty, -R - 0.6], Math.PI);
    ctx.anchor('roof_access', [0, ty, -R - 0.6]);
    ctx.door('door', [0, 0, -legR - 1.0], 0.8, 'stairs');
    return ctx.finish(meta('water_tower', [2 * R + 2.4, 2 * R + 2.4], 0, 'metal', ty, false, { has_entrance: false, capacity_l: 450000 }));
  },
};

export const civicEntries = [stoneBridge, ironFootbridge, grandFountain, patriarchStatue, triumphalArch, clockPillar, waterTower];
