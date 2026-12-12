import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { meta } from './common';
import { Ctx } from './ctx';
import { dome } from './features';
import {
  ALL, FACE, NO_BACK, column, spandrel, disc, doorLeaf, fan, figure, flagpole, lathe, oquad, otri, plainWindow, pyramid, rect, ring, slab, slabMM, wallLamp,
} from './geom';
import { CPAL } from './palette';

const CAT = 'building/city/expo';
const FLAGS: [number, number][] = [
  [PAL.paintRed, PAL.paintWhite],
  [PAL.paintNavy, PAL.paintMustard],
  [PAL.paintGreen, PAL.paintWhite],
  [PAL.velvet, PAL.gold],
  [PAL.paintTeal, PAL.paintCream],
  [PAL.paintPlum, PAL.paintWhite],
];

// ----------------------------------------------------------------------------- exposition hall (landmark)

export const expoHall: KitEntry<{ length: number; lit: boolean; doorOpen: number }> = {
  id: 'city_expo_hall',
  name: 'Exposition hall (iron-and-glass palace)',
  category: CAT,
  tags: ['landmark', 'story', 'finale'],
  variants: [
    { id: 'lit', name: 'Night (lit)', options: { lit: true } },
    { id: 'open', name: 'Doors open', options: { doorOpen: 1.4 } },
  ],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_hall', seed);
    ctx.mat = 'glass';
    const b = ctx.b;
    const lit = options.lit ?? false;
    const L = Math.max(60, Math.min(160, options.length ?? 110));
    const r = 20;
    const Dp = r * 2;
    const z0 = -r;
    const wh = 9;
    const base = 2;
    const glassC = lit ? PAL.glassLit : PAL.glass;
    const iron = CPAL.ironGreen;
    const brick = PAL.brickRed;
    const ow = 12;
    // brick plinth walls and glass curtain walls (front has the portal gap)
    const wall = (x0: number, x1: number, zA: number, zB: number) => {
      slabMM(b, [x0, 0, zA], [x1, base, zB], brick, ALL & ~FACE.ny);
      slabMM(b, [x0, base, zA], [x1, wh, zB], glassC, ALL & ~FACE.ny & ~FACE.py);
      slabMM(b, [x0, wh - 0.5, zA - 0.1], [x1, wh, zB + 0.1], iron, ALL & ~FACE.ny);
      ctx.colMM([x0, 0, zA], [x1, base, zB], 'wall', 'brick');
      ctx.colMM([x0, base, zA], [x1, wh, zB], 'window');
    };
    wall(-L / 2, -ow / 2, z0, z0 + 0.4);
    wall(ow / 2, L / 2, z0, z0 + 0.4);
    wall(-L / 2, L / 2, r - 0.4, r);
    // mullions on the long walls
    for (const face of [0, Math.PI]) {
      ctx.at([0, 0, face ? r : z0], face, () => {
        for (let x = -L / 2; x <= L / 2 + 0.01; x += 4) if (Math.abs(x) > ow / 2 || face) rect(b, x - 0.12, base, x + 0.12, wh - 0.5, -0.02, iron);
      });
    }
    // barrel vault: glass strips, iron ribs
    const n = 12;
    const pt = (th: number, x: number, out = 0): Vec3 => [x, wh + (r + out) * Math.sin(th), -(r + out) * Math.cos(th)];
    for (let k = 0; k < n; k++) {
      const t0 = (k / n) * Math.PI;
      const t1 = ((k + 1) / n) * Math.PI;
      const tm = (t0 + t1) / 2;
      const nrm: Vec3 = [0, Math.sin(tm), -Math.cos(tm)];
      oquad(b, pt(t0, -L / 2), pt(t0, L / 2), pt(t1, L / 2), pt(t1, -L / 2), k % 4 === 1 ? shade(glassC, -0.12) : glassC, nrm);
      oquad(b, pt(t0, -L / 2), pt(t0, L / 2), pt(t1, L / 2), pt(t1, -L / 2), shade(PAL.glass, -0.3), [0, -nrm[1], -nrm[2]]);
      for (let x = -L / 2; x <= L / 2 + 0.01; x += 10) oquad(b, pt(t0, x - 0.25, 0.08), pt(t0, x + 0.25, 0.08), pt(t1, x + 0.25, 0.08), pt(t1, x - 0.25, 0.08), iron, nrm);
    }
    // ridge walkway with a rail (rooftop chases end here)
    slab(b, [L, 0.3, 2.0], [0, wh + r + 0.15, 0], iron);
    for (const s of [-1, 1]) slab(b, [L, 0.06, 0.06], [0, wh + r + 1.2, s * 0.95], PAL.ironDark, FACE.nz | FACE.pz | FACE.py);
    ctx.colMM([-L / 2, wh + r, -1], [L / 2, wh + r + 0.3, 1], 'roof', 'metal');
    ctx.colMM([-L / 2, wh + r + 0.3, -1], [L / 2, wh + r + 1.25, -0.9], 'cover_low', 'metal');
    ctx.colMM([-L / 2, wh + r + 0.3, 0.9], [L / 2, wh + r + 1.25, 1], 'cover_low', 'metal');
    for (let i = 0; i < 4; i++) {
      const hw = r * Math.sqrt(1 - ((i + 0.5) / 4) ** 2);
      ctx.colMM([-L / 2, wh + (r * i) / 4, -hw], [L / 2, wh + (r * (i + 1)) / 4, hw], 'roof');
    }
    // gable ends: glass lunettes with radial bars
    for (const s of [-1, 1] as const) {
      ctx.at([(s * L) / 2, 0, 0], (-s * Math.PI) / 2, () => {
        slabMM(b, [-r, 0, 0], [r, base, 0.4], brick, ALL & ~FACE.ny);
        rect(b, -r, base, r, wh, -0.01, glassC);
        rect(b, -r, base, r, wh, -0.01, glassC);
        fan(b, 0, wh, r, 12, -0.01, glassC);
        ring(b, 0, wh, r - 0.4, r + 0.1, 12, -0.03, iron);
        ring(b, 0, wh, 3, 4, 6, -0.03, iron);
        for (let k = 1; k < 8; k++) {
          const a = (k / 8) * Math.PI;
          oquad(b, [Math.cos(a) * 4, wh + Math.sin(a) * 4, -0.03], [Math.cos(a) * r, wh + Math.sin(a) * r, -0.03], [Math.cos(a) * r + 0.2, wh + Math.sin(a) * r, -0.03], [Math.cos(a) * 4 + 0.2, wh + Math.sin(a) * 4, -0.03], iron, [0, 0, -1]);
        }
        for (let x = -r + 4; x < r; x += 4) rect(b, x - 0.12, base, x + 0.12, wh, -0.02, iron);
      });
      ctx.colMM([(s * L) / 2 - 0.2, 0, -r], [(s * L) / 2 + 0.2, wh, r], 'window');
      ctx.colMM([(s * L) / 2 - 0.2, wh, -r * 0.8], [(s * L) / 2 + 0.2, wh + r * 0.8, r * 0.8], 'window');
    }
    // floor
    slabMM(b, [-L / 2, 0, z0 + 0.4], [L / 2, 0.05, r - 0.4], CPAL.tile, FACE.py);
    ctx.colMM([-L / 2, 0, z0 + 0.4], [L / 2, 0.05, r - 0.4], 'floor', 'stone');

    // ------------------------------------------------ the grand entrance portal
    const pz0 = z0 - 8;
    const ph = 22;
    const oh = 14;
    const stone = shade(PAL.stoneLight, 0.12);
    ctx.withMat('stone', () => {
      slabMM(b, [-15, 0, pz0], [-ow / 2, ph, z0 + 0.4], stone, ALL & ~FACE.ny);
      slabMM(b, [ow / 2, 0, pz0], [15, ph, z0 + 0.4], stone, ALL & ~FACE.ny);
      slabMM(b, [-ow / 2, oh, pz0], [ow / 2, ph, z0 + 0.4], stone, ALL & ~FACE.ny, [undefined, undefined, undefined, shade(stone, -0.3)]);
      ctx.colMM([-15, 0, pz0], [-ow / 2, ph, z0 + 0.4], 'wall');
      ctx.colMM([ow / 2, 0, pz0], [15, ph, z0 + 0.4], 'wall');
      ctx.colMM([-ow / 2, oh, pz0], [ow / 2, ph, z0 + 0.4], 'wall');
      ctx.colMM([-15, ph, pz0], [15, ph + 0.2, z0 + 0.4], 'roof');
    });
    ctx.at([0, 0, pz0], 0, () => {
      ring(b, 0, oh - ow / 2, ow / 2, ow / 2 + 1.2, 6, -0.02, PAL.gold);
      spandrel(b, 0, oh - ow / 2, ow / 2, oh, 6, -0.01, stone);
      spandrel(b, 0, oh - ow / 2, ow / 2, oh, 6, 8.39, shade(stone, -0.2), 1);
      slab(b, [30.6, 1.0, 0.6], [0, ph - 0.5, -0.3], stone, NO_BACK);
      slab(b, [30.6, 3.6, 0.2], [0, oh + 3.6, -0.1], PAL.paintNavy, NO_BACK);
      drawText(b, 'GRAND CONTINENTAL RAILWAY', { height: 1.1, center: [0, oh + 4.5, -0.21], color: PAL.gold, maxWidth: 28 });
      drawText(b, 'CONVENTION & EXPOSITION', { height: 1.1, center: [0, oh + 2.7, -0.21], color: PAL.gold, maxWidth: 28 });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) column(b, s * (ow / 2 + 1.6 + i * 3.4), 0, -0.6, oh, 0.55, stone, PAL.gold);
      // attic with the year and a gilded figure of Progress (pointing, as Progress does)
      slab(b, [12, 3, 1], [0, ph + 1.5, 4], stone);
      drawText(b, '1893', { height: 2.0, center: [0, ph + 1.5, 3.49], color: PAL.gold });
      figure(b, 0, ph + 3, 4, 3.2, PAL.gold, { point: true });
      ctx.anchor('sign', [0, oh + 3.6, -0.5]);
    });
    for (const s of [-1, 1]) {
      const cx = s * 15;
      ctx.colMM([-0.25 + s * (ow / 2 + 1.6), 0, pz0 - 1.2], [0.25 + s * (ow / 2 + 1.6), 0.01, pz0], 'prop', 'stone');
      // flanking towers with domes and flags
      const tx = cx + s * 4;
      slabMM(b, [tx - 4, 0, pz0 - 1], [tx + 4, 32, pz0 + 7], stone, ALL & ~FACE.ny);
      ctx.colMM([tx - 4, 0, pz0 - 1], [tx + 4, 32, pz0 + 7], 'wall', 'stone');
      ctx.at([tx, 0, pz0 - 1], 0, () => {
        for (let y = 4; y < 30; y += 6) plainWindow(b, 0, y, 1.4, 3.4, stone, lit ? PAL.glassLit : PAL.glassDark);
        slab(b, [8.6, 0.6, 0.6], [0, 32 - 0.3, -0.3], PAL.gold, NO_BACK);
      });
      lathe(b, [[4.2, 0], [4.0, 1.5], [3.0, 3.6], [1.4, 5.0], [0.3, 5.6]], 8, [tx, 32, pz0 + 3], CPAL.verdigris, { phase: Math.PI / 8 });
      flagpole(b, tx, 37.6, pz0 + 3, 6, ...FLAGS[s < 0 ? 0 : 3]!, 3);
    }
    // the great doors at the inner end of the portal (parts)
    const dh = 9;
    for (const s of [-1, 1] as const) {
      const leaf = doorLeaf(ow / 2, dh, CPAL.ironGreen, s < 0 ? 1 : -1, glassC);
      const p = ctx.part(s < 0 ? 'door_l' : 'door_r', leaf.build('door'), [(s * ow) / 2, 0, z0 + 0.2]);
      p.rotation.y = s * (options.doorOpen ?? 0);
    }
    slabMM(b, [-ow / 2, dh, z0], [ow / 2, oh, z0 + 0.4], glassC);
    ctx.colMM([-ow / 2, dh, z0], [ow / 2, oh, z0 + 0.4], 'window');
    ctx.colMM([-ow / 2, 0, z0 + 0.15], [ow / 2, dh, z0 + 0.25], 'door', 'metal');
    ctx.door('door', [0, 0, pz0 - 1.5], ow, 'room');

    // ------------------------------------------------ interior: exhibits, the dais, the empty seat
    const dz = r - 6;
    ctx.withMat('wood', () => {
      slabMM(b, [-9, 0, dz - 3], [9, 1.2, dz + 3], PAL.woodDark, ALL & ~FACE.ny, [undefined, undefined, PAL.velvet]);
      ctx.colMM([-9, 0, dz - 3], [9, 1.2, dz + 3], 'floor');
      for (const s of [-1, 1]) {
        slab(b, [1.2, 0.3, 0.6], [s * 9.6, 0.15, dz - 2.4], PAL.woodDark);
        slab(b, [1.2, 0.3, 0.6], [s * 9.6, 0.45, dz - 1.8], PAL.woodDark);
        slab(b, [1.2, 0.3, 0.6], [s * 9.6, 0.75, dz - 1.2], PAL.woodDark);
        ctx.colMM([s * 9.6 - 0.6, 0, dz - 2.7], [s * 9.6 + 0.6, 1.2, dz - 0.9], 'stairs');
        ctx.run('stairs', [s * 9.6, 0, dz - 3.2], [s * 9.6, 1.2, dz - 0.6]);
      }
      // lectern and the chair reserved for the heir, with a placard
      slab(b, [1.0, 1.2, 0.7], [-3, 1.8, dz - 1.5], PAL.woodWarm);
      ctx.colMM([-3.5, 1.2, dz - 1.85], [-2.5, 2.4, dz - 1.15], 'cover_low');
      slab(b, [1.4, 0.5, 1.2], [3, 1.45, dz + 0.5], PAL.velvet);
      slab(b, [1.4, 2.6, 0.3], [3, 2.5, dz + 1.1], PAL.velvet);
      slab(b, [1.7, 0.3, 0.4], [3, 3.9, dz + 1.1], PAL.gold);
      slab(b, [0.9, 0.3, 0.05], [3, 1.9, dz - 0.15], PAL.paintCream);
      drawText(b, 'RESERVED', { height: 0.12, center: [3, 1.9, dz - 0.18], color: PAL.ink, maxWidth: 0.8 });
      ctx.anchor('convention_seat', [3, 1.2, dz + 0.3], Math.PI);
      ctx.anchor('lectern', [-3, 1.2, dz - 2.3], Math.PI);
      ctx.anchor('counter', [-3, 1.2, dz - 2.3], Math.PI);
      // board banner behind the dais
      slab(b, [16, 3, 0.1], [0, 6, r - 0.6], PAL.paintNavy);
      drawText(b, 'HARROWGATE TRANSCONTINENTAL', { height: 0.7, center: [0, 6.4, r - 0.66], color: PAL.gold, maxWidth: 15 });
      drawText(b, 'BOARD OF DIRECTORS', { height: 0.45, center: [0, 5.3, r - 0.66], color: PAL.paintCream, maxWidth: 15 });
      // benches for the delegates (low cover in the finale shoot-out)
      for (let row = 0; row < 5; row++) for (const s of [-1, 1]) {
        const z = dz - 7 - row * 2.2;
        slab(b, [7, 0.5, 0.5], [s * 5, 0.45, z], PAL.woodWarm);
        slab(b, [7, 0.6, 0.12], [s * 5, 0.8, z + 0.3], PAL.woodWarm);
        ctx.colMM([s * 5 - 3.5, 0, z - 0.25], [s * 5 + 3.5, 1.1, z + 0.36], 'cover_low');
      }
    });
    // exhibits: a giant engine on a plinth, a dynamo, and national flags along the nave
    for (const s of [-1, 1]) {
      const ex = s * 32;
      slabMM(b, [ex - 5, 0, -6], [ex + 5, 0.8, 6], PAL.stoneLight);
      ctx.colMM([ex - 5, 0, -6], [ex + 5, 0.8, 6], 'cover_low', 'stone');
      if (s < 0) {
        for (const yaw of [Math.PI / 2, -Math.PI / 2]) ctx.at([ex + 1.5, 0.8, 0], yaw, () => ctx.at([0, 0, -0.32], 0, () => {
          ring(b, 0, 3.2, 2.4, 3.1, 12, 0, PAL.iron, 0, Math.PI * 2);
          disc(b, 0, 3.2, 0.01, 0.6, 6, PAL.brass);
        }));
        b.box([0.6, 6.4, 6.4], [ex + 1.5, 0.8 + 3.2, 0], PAL.ironDark, { rot: [Math.PI / 4, 0, 0] });
        lathe(b, [[1.1, 0], [1.1, 5]], 8, [ex - 2.5, 0.8, 0], PAL.brass);
        ctx.col([ex, 4, 0], [5, 6.4, 6.4], 'cover_high', 0, 'metal');
      } else {
        lathe(b, [[2.2, 0], [2.2, 2.6], [1.0, 3.4], [0.4, 5]], 10, [ex, 0.8, 0], PAL.copper);
        slab(b, [6, 1.4, 2.2], [ex, 1.5, 0], PAL.iron);
        ctx.col([ex, 3, 0], [6, 4.4, 4.4], 'cover_high', 0, 'metal');
      }
      slab(b, [4, 0.6, 0.06], [ex, 1.2, -6.04], PAL.ink);
      drawText(b, s < 0 ? 'THE ENGINE OF PROGRESS' : 'THE DYNAMO OF TOMORROW', { height: 0.22, center: [ex, 1.2, -6.08], color: PAL.gold, maxWidth: 3.8 });
    }
    for (let x = -L / 2 + 8; x < L / 2 - 4; x += 12) {
      if (Math.abs(x) < 12) continue;
      const [c1, c2] = FLAGS[Math.abs(Math.round(x / 12)) % FLAGS.length]!;
      slab(b, [0.08, 1.8, 2.4], [x, wh + 3, 0], c1);
      slab(b, [0.09, 1.0, 2.4], [x, wh + 1.8, 0], c2);
    }
    for (const s of [-1, 1]) wallLampPair(ctx, s * (ow / 2 + 3.2), pz0, lit);
    ctx.anchor('interior', [0, 0, z0 + 6]);
    ctx.anchor('roof_access', [0, wh + r + 0.3, 0]);
    ctx.anchor('dais', [0, 1.2, dz]);
    return ctx.finish(meta('exposition_hall', [L, Dp + 9], 1, 'glass', wh + r + 0.3, true, { length_m: L, portal_height_m: 39 }));
  },
};

function wallLampPair(ctx: Ctx, x: number, z: number, lit: boolean): void {
  ctx.at([0, 0, z], 0, () => wallLamp(ctx.b, x, 3.6, lit));
}

// ----------------------------------------------------------------------------- rotunda

export const expoRotunda: KitEntry<{ lit: boolean }> = {
  id: 'city_expo_rotunda',
  name: 'Rotunda pavilion',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_rotunda', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const R = 12;
    const h = 9;
    const stone = shade(PAL.plaster, 0.2);
    const lit = options.lit ?? false;
    lathe(b, [[R + 3, 0], [R + 3, 0.6], [R, 0.6], [R, h], [R + 0.6, h], [R + 0.6, h + 1.2]], 16, [0, 0, 0], [shade(stone, -0.1), shade(stone, -0.1), stone, PAL.gold, stone], { capTop: false });
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * Math.PI * 2;
      const x = Math.sin(a) * (R + 2);
      const z = Math.cos(a) * (R + 2);
      column(b, x, 0.6, z, h - 0.6, 0.38, stone, PAL.gold);
      ctx.col([x, h / 2, z], [0.8, h - 0.6, 0.8], 'cover_high');
      if (Math.abs(a - Math.PI) > 0.4) {
        ctx.at([Math.sin(a) * R * 0.99, 0, Math.cos(a) * R * 0.99], a + Math.PI, () => {
          plainWindow(b, 0, 2.2, 1.6, 4, stone, lit ? PAL.glassLit : PAL.glass);
          fan(b, 0, 6.2, 0.8, 3, -0.01, shade(stone, -0.5));
        });
      }
    }
    lathe(b, [[R + 2.6, h + 1.2], [R + 2.6, h + 1.7], [R - 0.2, h + 1.7]], 16, [0, 0, 0], stone, { capTop: false });
    for (let k = 0; k < 6; k++) ctx.col([0, h / 2, 0], [R * 1.9, h, R * 0.8], 'wall', (k * Math.PI) / 6);
    // entrance porch on the front
    const pz = -R - 2;
    slabMM(b, [-3, h - 1.2, pz - 2], [3, h + 1.7, -R + 1], stone);
    b.gable([1.8, 2.0, 6.4], [0, h + 2.7, pz - 0.5], stone, { rot: [0, Math.PI / 2, 0] });
    ctx.at([0, 0, -R], 0, () => {
      rect(b, -1.6, 0.6, 1.6, 5, -0.02, PAL.woodDark);
      fan(b, 0, 5, 1.6, 4, -0.02, PAL.glassDark);
    });
    ctx.colMM([-1.6, 0, -R - 0.2], [1.6, 5, -R + 0.4], 'door', 'wood');
    ctx.door('door', [0, 0.6, pz - 2.5], 3.2, 'room');
    const top = dome(ctx, 0, h + 1.7, 0, R - 0.4, PAL.gold, stone, 3, 16);
    ctx.anchor('sign', [0, h - 0.6, pz - 2]);
    drawText(b, 'PAVILION OF THE FUTURE', { height: 0.6, center: [0, h + 0.25, pz - 2.01], color: PAL.ink, maxWidth: 5.6 });
    return ctx.finish(meta('rotunda', [2 * R + 6, 2 * R + 6], 1, 'stone', h + 1.7, false, { dome_top_m: Math.round(top * 10) / 10 }));
  },
};

// ----------------------------------------------------------------------------- national pavilions

interface PavOpts {
  lit: boolean;
}

/** Timber chalet in a mountain style: steep roof, wraparound balcony, carved bargeboards. */
export const pavilionChalet: KitEntry<PavOpts> = {
  id: 'city_expo_pavilion_chalet',
  name: 'National pavilion: alpine chalet',
  category: CAT,
  build(_o = {}, seed = 1) {
    const ctx = new Ctx('city_expo_pavilion_chalet', seed);
    ctx.mat = 'wood';
    const b = ctx.b;
    const W = 12;
    const D = 10;
    slabMM(b, [-W / 2, 0, -D / 2], [W / 2, 1.0, D / 2], PAL.stoneGrey);
    slabMM(b, [-W / 2, 1.0, -D / 2], [W / 2, 6.5, D / 2], PAL.woodWarm, ALL & ~FACE.ny);
    ctx.colMM([-W / 2, 0, -D / 2], [W / 2, 6.5, D / 2], 'wall');
    b.gable([D + 3, 4.5, W + 2.4], [0, 6.5 + 2.25, 0], PAL.woodDark, { rot: [0, Math.PI / 2, 0], endColor: PAL.woodHoney });
    ctx.at([0, 0, -D / 2], 0, () => {
      for (const x of [-3.5, 3.5]) plainWindow(b, x, 2.0, 1.2, 1.6, PAL.woodWarm, PAL.glassDark);
      for (const x of [-2, 0, 2]) plainWindow(b, x, 7.2, 0.9, 1.3, PAL.woodHoney, PAL.glassDark);
      rect(b, -0.8, 1.0, 0.8, 3.4, -0.02, PAL.woodRed);
      // balcony on the gable end
      slab(b, [W, 0.15, 1.4], [0, 5.0, -0.7], PAL.woodDark, NO_BACK);
      for (let x = -W / 2 + 0.3; x < W / 2; x += 0.5) slab(b, [0.2, 0.9, 0.05], [x, 5.55, -1.35], PAL.woodHoney, FACE.nz | FACE.pz);
      slab(b, [W, 0.1, 0.12], [0, 6.0, -1.35], PAL.woodDark);
      // heart cut-outs, a cuckoo clock (non-functional), flower boxes
      for (const x of [-3.5, 3.5]) slab(b, [1.4, 0.3, 0.3], [x, 1.85, -0.15], PAL.paintRed, NO_BACK);
      disc(b, 0, 9.4, -0.05, 0.5, 8, PAL.paintCream);
      drawText(b, 'CHALET', { height: 0.4, center: [0, 4.4, -0.03], color: PAL.paintCream, maxWidth: 3 });
    });
    ctx.colMM([-W / 2, 4.9, -D / 2 - 1.4], [W / 2, 5.1, -D / 2], 'floor');
    ctx.colMM([-0.8, 1.0, -D / 2 - 0.1], [0.8, 3.4, -D / 2 + 0.1], 'door');
    for (let i = 0; i < 3; i++) slab(b, [2, 0.33, 0.4], [0, 0.165 + i * 0.33, -D / 2 - 1.0 + i * 0.4 - 0.2], PAL.stoneGrey);
    ctx.colMM([-1, 0, -D / 2 - 1.4], [1, 1.0, -D / 2], 'stairs', 'stone');
    ctx.run('stairs', [0, 0, -D / 2 - 1.8], [0, 1.0, -D / 2 + 0.3]);
    ctx.door('door', [0, 0, -D / 2 - 1.8], 1.6, 'room');
    flagpole(b, W / 2 + 1.5, 0, -D / 2, 9, PAL.paintRed, PAL.paintWhite);
    return ctx.finish(meta('pavilion', [W, D], 2, 'wood', 6.5, false, { style: 'alpine chalet' }));
  },
};

/** Stuccoed southern villa with an arcaded loggia, tiled hip roof and a little belvedere. */
export const pavilionVilla: KitEntry<PavOpts> = {
  id: 'city_expo_pavilion_villa',
  name: 'National pavilion: southern villa',
  category: CAT,
  build(_o = {}, seed = 1) {
    const ctx = new Ctx('city_expo_pavilion_villa', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const W = 16;
    const D = 11;
    const h = 7;
    const st = 0xe9cfa3;
    slabMM(b, [-W / 2, 0, -D / 2 + 2.5], [W / 2, h, D / 2], st, ALL & ~FACE.ny);
    ctx.colMM([-W / 2, 0, -D / 2 + 2.5], [W / 2, h, D / 2], 'wall');
    // arcaded loggia across the front
    slabMM(b, [-W / 2, 3.6, -D / 2], [W / 2, h, -D / 2 + 2.5], st, ALL & ~FACE.pz, [undefined, undefined, undefined, shade(st, -0.2)]);
    ctx.colMM([-W / 2, 3.6, -D / 2], [W / 2, h, -D / 2 + 2.5], 'roof');
    ctx.at([0, 0, -D / 2], 0, () => {
      for (let i = 0; i < 6; i++) {
        const x = -W / 2 + 0.3 + ((W - 0.6) * (i + 0.5)) / 6;
        fan(b, x, 2.9, 1.0, 4, -0.01, st, Math.PI, 2 * Math.PI);
        ring(b, x, 2.9, 1.1, 1.25, 4, -0.02, CPAL.terracotta);
        for (const s of [-1, 1]) if ((i === 0 && s < 0) || s > 0) {
          const cx = x + s * 1.18;
          column(b, cx, 0, 0.2, 3.6, 0.18, PAL.paintWhite, PAL.paintWhite);
          ctx.col([cx, 1.8, 0.2], [0.4, 3.6, 0.4], 'cover_high');
        }
      }
      for (let i = 0; i < 6; i++) plainWindow(b, -W / 2 + 0.3 + ((W - 0.6) * (i + 0.5)) / 6, 4.6, 0.9, 1.6, st, PAL.glassDark);
      drawText(b, 'VILLA', { height: 0.5, center: [0, 6.5, -0.02], color: CPAL.terracotta, maxWidth: 4 });
    });
    ctx.at([0, 0, -D / 2 + 2.5], 0, () => rect(b, -1, 0, 1, 2.6, -0.02, PAL.woodDark));
    ctx.colMM([-1, 0, -D / 2 + 2.4], [1, 2.6, -D / 2 + 2.6], 'door', 'wood');
    slabMM(b, [-W / 2, 0, -D / 2], [W / 2, 0.05, -D / 2 + 2.5], CPAL.terracotta, FACE.py);
    hipRoofSimple(ctx, W + 1.0, D + 1.0, h, 2.6, CPAL.terracotta);
    // belvedere
    slabMM(b, [-1.6, h + 1.4, -0.5], [1.6, h + 4.2, 2.7], st);
    pyramid(b, 0, h + 4.2, 1.1, 4.0, 4.0, 1.4, CPAL.terracotta);
    ctx.door('door', [0, 0, -D / 2 - 0.8], 2, 'room');
    flagpole(b, 0, h + 5.6, 1.1, 3, PAL.paintGreen, PAL.paintWhite);
    return ctx.finish(meta('pavilion', [W, D], 2, 'stone', h, false, { style: 'southern villa' }));
  },
};

function hipRoofSimple(ctx: Ctx, w: number, d: number, y: number, h: number, color: number): void {
  ctx.b.box([w, 0.2, d], [0, y + 0.1, 0], color);
  const b = ctx.b;
  const x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2;
  const r0: Vec3 = [x0 + d / 2, y + h, 0];
  const r1: Vec3 = [x1 - d / 2, y + h, 0];
  const yy = y + 0.2;
  oquad(b, [x0, yy, z0], [x1, yy, z0], r1, r0, color, [0, 1, -1]);
  oquad(b, [x1, yy, z1], [x0, yy, z1], r0, r1, color, [0, 1, 1]);
  otri(b, [x0, yy, z0], [x0, yy, z1], r0, shade(color, -0.1), [-1, 1, 0]);
  otri(b, [x1, yy, z1], [x1, yy, z0], r1, shade(color, -0.1), [1, 1, 0]);
  ctx.colMM([x0 + 1, y, z0 + 1], [x1 - 1, y + h * 0.5, z1 - 1], 'roof');
}

/** Tiered-roof pavilion: three diminishing storeys, each with flared eaves. */
export const pavilionTiered: KitEntry<PavOpts> = {
  id: 'city_expo_pavilion_tiered',
  name: 'National pavilion: tiered roofs',
  category: CAT,
  build(_o = {}, seed = 1) {
    const ctx = new Ctx('city_expo_pavilion_tiered', seed);
    ctx.mat = 'wood';
    const b = ctx.b;
    const red = PAL.paintBarn;
    const tile = PAL.slate;
    let y = 0;
    slabMM(b, [-7, 0, -7], [7, 1.0, 7], PAL.stoneLight);
    ctx.colMM([-7, 0, -7], [7, 1.0, 7], 'floor', 'stone');
    y = 1.0;
    const sizes = [10, 7.4, 5];
    sizes.forEach((s, i) => {
      const hh = i === 0 ? 4.2 : 3.0;
      slabMM(b, [-s / 2, y, -s / 2], [s / 2, y + hh, s / 2], i === 0 ? red : PAL.paintCream, ALL & ~FACE.ny);
      ctx.colMM([-s / 2, y, -s / 2], [s / 2, y + hh, s / 2], 'wall');
      for (let k = 0; k < 4; k++) {
        ctx.at([0, 0, 0], (k * Math.PI) / 2, () =>
          ctx.at([0, 0, -s / 2], 0, () => {
            for (let x = -s / 2 + 0.8; x < s / 2 - 0.5; x += 1.4) rect(b, x - 0.08, y, x + 0.08, y + hh, -0.01, i === 0 ? shade(red, -0.3) : red);
            if (i > 0) plainWindow(b, 0, y + 0.8, 1.2, 1.4, PAL.paintCream, PAL.glassDark);
          }),
        );
      }
      y += hh;
      // flared eave: a shallow hip roof plus upturned corner tips
      const e = s + 3.2;
      lathe(b, [[e * 0.72, 0], [e * 0.6, 0.35], [s * 0.45, 1.3]], 4, [0, y, 0], tile, { phase: Math.PI / 4, capTop: i === 2 });
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) b.prism(0.18, 0.9, 4, [dx * e * 0.5, y + 0.4, dz * e * 0.5], PAL.gold, { radiusTop: 0 });
      ctx.colMM([-s / 2, y, -s / 2], [s / 2, y + 0.4, s / 2], 'roof');
      y += 0.9;
    });
    lathe(b, [[0.6, 0], [0.4, 1.0], [0.15, 3.2], [0, 3.6]], 6, [0, y + 0.4, 0], PAL.gold);
    ctx.at([0, 0, -5], 0, () => {
      rect(b, -1.0, 1.0, 1.0, 3.7, -0.02, PAL.ink);
      board(ctx, 'TIERS', 0, 4.65, 2.6, 0.6);
    });
    ctx.colMM([-1, 1.0, -5.1], [1, 3.7, -4.9], 'door');
    slab(b, [3, 0.5, 1.4], [0, 0.25, -7.7], PAL.stoneLight);
    slab(b, [3, 0.5, 1.0], [0, 0.75, -7.5], PAL.stoneLight);
    ctx.colMM([-1.5, 0, -8.4], [1.5, 1.0, -7], 'stairs', 'stone');
    ctx.run('stairs', [0, 0, -8.8], [0, 1.0, -6.6]);
    ctx.door('door', [0, 0, -8.8], 2, 'room');
    return ctx.finish(meta('pavilion', [14, 15.4], 3, 'wood', y, false, { style: 'tiered roofs' }));
  },
};

function board(ctx: Ctx, text: string, x: number, y: number, w: number, h: number): void {
  slab(ctx.b, [w, h, 0.08], [x, y, -0.04], PAL.ink, NO_BACK);
  drawText(ctx.b, text, { height: h * 0.55, center: [x, y, -0.085], color: PAL.gold, maxWidth: w - 0.2 });
}

// ----------------------------------------------------------------------------- observation wheel (landmark)

export const observationWheel: KitEntry<{ gondolas: number; angle: number; lit: boolean }> = {
  id: 'city_expo_wheel',
  name: 'Giant observation wheel',
  category: CAT,
  tags: ['landmark', 'moving'],
  variants: [{ id: 'turned', name: 'Turned a little', options: { angle: 0.35 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_wheel', seed);
    ctx.mat = 'metal';
    const b = ctx.b;
    const R = 24;
    const hubY = R + 4.6;
    const halfW = 2.6;
    const iron = shade(CPAL.ironGreen, 0.05);
    const lit = options.lit ?? false;
    // A-frame towers either side of the wheel
    for (const s of [-1, 1]) {
      const z = s * (halfW + 1.4);
      for (const dx of [-1, 1]) {
        const x0 = dx * 11;
        const len = Math.hypot(x0, hubY);
        b.box([0.9, len, 0.9], [x0 / 2, hubY / 2, z], iron, { rot: [0, 0, Math.atan2(x0, hubY)] });
        slabMM(b, [x0 - 1.2, 0, z - 1.2], [x0 + 1.2, 1.2, z + 1.2], PAL.stoneLight);
        ctx.colMM([x0 - 1.2, 0, z - 1.2], [x0 + 1.2, 1.2, z + 1.2], 'cover_high', 'stone');
        ctx.col([x0 * 0.75, hubY * 0.25, z], [1.2, hubY * 0.5, 1.2], 'prop');
      }
      slab(b, [12, 0.5, 0.5], [0, hubY * 0.45, z], iron);
      ctx.col([0, hubY, z], [2, 2, 1], 'prop');
    }
    slab(b, [1.4, 1.4, 2 * halfW + 4.6], [0, hubY, 0], PAL.ironDark);
    // ---- the wheel: a part rotating about Z through the hub
    const w = new PartBuilder();
    const segs = 32;
    for (const zr of [-halfW, halfW]) {
      for (let i = 0; i < segs; i++) {
        const a = ((i + 0.5) / segs) * Math.PI * 2;
        const len = 2 * R * Math.sin(Math.PI / segs) + 0.05;
        w.box([len, 0.7, 0.35], [Math.cos(a) * R, Math.sin(a) * R, zr], iron, { rot: [0, 0, a + Math.PI / 2] });
        w.box([len * 0.95, 0.3, 0.25], [Math.cos(a) * (R - 1.6), Math.sin(a) * (R - 1.6), zr], iron, { rot: [0, 0, a + Math.PI / 2] });
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        w.box([R, 0.14, 0.14], [Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, zr * 0.8], PAL.ironDark, { rot: [0, 0, a] });
      }
    }
    w.box([3.2, 3.2, 2 * halfW + 0.4], [0, 0, 0], PAL.gold, { rot: [0, 0, Math.PI / 4] });
    // bulbs on the rim
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      slab(w, [0.35, 0.35, 0.35], [Math.cos(a) * (R + 0.45), Math.sin(a) * (R + 0.45), -halfW], lit ? PAL.lampGlow : PAL.paintCream);
    }
    const wheel = ctx.part('wheel', w.build('wheel'), [0, hubY, 0]);
    wheel.rotation.z = options.angle ?? 0;
    // gondolas hang from the rim on their own pivots (children of the wheel; counter-rotate to keep level)
    const n = Math.max(8, Math.min(24, Math.round(options.gondolas ?? 16)));
    const cols = [PAL.paintRed, PAL.paintCream, PAL.paintNavy, PAL.paintMustard];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const g = new PartBuilder();
      const c = cols[i % cols.length]!;
      slab(g, [0.15, 1.0, 0.15], [0, -0.5, 0], PAL.ironDark);
      slab(g, [3.4, 0.25, 2.4], [0, -1.1, 0], PAL.gold);
      slabMM(g, [-1.6, -3.6, -1.1], [1.6, -1.25, 1.1], c);
      for (const zz of [-1.11, 1.11]) {
        const n2: Vec3 = [0, 0, Math.sign(zz)];
        for (const x of [-0.8, 0.8]) oquad(g, [x - 0.55, -2.9, zz], [x + 0.55, -2.9, zz], [x + 0.55, -1.7, zz], [x - 0.55, -1.7, zz], lit ? PAL.glassLit : PAL.glass, n2);
      }
      const gp = ctx.part(`gondola_${i + 1}`, g.build('gondola'), [Math.cos(a) * R, Math.sin(a) * R, 0], wheel);
      gp.rotation.z = -(options.angle ?? 0);
      ctx.m.anchor(`seat_${i + 1}`, [0, -3.5, 0], [0, 0, 0], gp);
    }
    // boarding platform with stairs at the bottom
    const py = hubY - R - 3.6 - 0.05;
    slabMM(b, [-5, 0, -halfW - 4], [5, py, -halfW + 0.9], PAL.woodWarm, ALL & ~FACE.ny);
    ctx.colMM([-5, 0, -halfW - 4], [5, py, -halfW + 0.9], 'floor', 'wood');
    for (const s of [-1, 1]) slab(b, [0.08, 1.0, 4.9], [s * 5, py + 0.5, -halfW - 1.55], PAL.ironDark, FACE.px | FACE.nx | FACE.py);
    ctx.colMM([5 - 0.05, py, -halfW - 4], [5 + 0.05, py + 1, -halfW + 0.9], 'cover_low', 'metal');
    ctx.colMM([-5 - 0.05, py, -halfW - 4], [-5 + 0.05, py + 1, -halfW + 0.9], 'cover_low', 'metal');
    const steps = Math.ceil(py / 0.2);
    for (let k = 0; k < steps; k++) slab(b, [3, 0.2, 0.3], [0, 0.1 + k * 0.2, -halfW - 4 - (steps - k) * 0.3 + 0.15], PAL.woodWarm, ALL & ~FACE.ny & ~FACE.pz);
    ctx.colMM([-1.5, 0, -halfW - 4 - steps * 0.3], [1.5, py, -halfW - 4], 'stairs', 'wood');
    ctx.run('stairs', [0, 0, -halfW - 4.5 - steps * 0.3], [0, py, -halfW - 3.5]);
    ctx.anchor('board', [0, py, -halfW - 0.2], Math.PI);
    ctx.door('door', [0, 0, -halfW - 4.6 - steps * 0.3], 3, 'stairs');
    // ticket kiosk
    slabMM(b, [7, 0, -halfW - 7], [10, 2.8, -halfW - 4], PAL.paintCream);
    pyramid(b, 8.5, 2.8, -halfW - 5.5, 3.6, 3.6, 1.2, PAL.paintRed);
    ctx.at([8.5, 0, -halfW - 7], 0, () => {
      plainWindow(b, 0, 1.1, 1.4, 1.0, PAL.paintCream, PAL.glassDark);
      slab(b, [2.6, 0.5, 0.05], [0, 2.4, -0.03], PAL.paintRed, NO_BACK);
      drawText(b, 'WHEEL 50C', { height: 0.28, center: [0, 2.4, -0.06], color: PAL.paintCream, maxWidth: 2.4 });
    });
    ctx.colMM([7, 0, -halfW - 7], [10, 2.8, -halfW - 4], 'wall', 'wood');
    ctx.anchor('counter', [8.5, 0, -halfW - 7.8], Math.PI);
    ctx.anchor('sign', [8.5, 2.4, -halfW - 7.2]);
    return ctx.finish(meta('observation_wheel', [24, 16], 1, 'metal', hubY + R, false, {
      wheel_diameter_m: 2 * R, hub_height_m: hubY, gondolas: n, wheel_axis: 'z', rpm: 0.4,
      note: 'Rotate parts.wheel about Z; set each gondola_N rotation.z = -wheel.rotation.z to keep cars level.',
      gondola_box_m: [3.2, 2.35, 2.2],
    }));
  },
};

// ----------------------------------------------------------------------------- exposition gate

export const expoGate: KitEntry<{ lit: boolean }> = {
  id: 'city_expo_gate',
  name: 'Exposition gate with ticket booths',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_gate', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const stone = shade(PAL.plaster, 0.25);
    const lit = options.lit ?? false;
    const ow = 8;
    const ph = 13;
    for (const s of [-1, 1]) {
      const x = s * (ow / 2 + 2);
      slabMM(b, [x - 2, 0, -2], [x + 2, ph, 2], stone, ALL & ~FACE.ny);
      ctx.colMM([x - 2, 0, -2], [x + 2, ph, 2], 'wall');
      lathe(b, [[2.2, 0], [2.0, 1.2], [1.2, 2.6], [0.3, 3.2]], 8, [x, ph, 0], CPAL.verdigris, { phase: Math.PI / 8 });
      flagpole(b, x, ph + 3.2, 0, 5, ...FLAGS[s < 0 ? 1 : 2]!, 2.4);
      ctx.at([x, 0, -2], 0, () => {
        for (const y of [3, 7]) plainWindow(b, 0, y, 1.0, 2.2, stone, PAL.glassDark);
        rect(b, -2, ph - 1.2, 2, ph - 0.8, -0.02, PAL.gold);
      });
    }
    // arch and lettered beam
    slabMM(b, [-ow / 2, 8.5, -1.6], [ow / 2, 11, 1.6], stone, ALL, [undefined, undefined, undefined, shade(stone, -0.25)]);
    ctx.colMM([-ow / 2, 8.5, -1.6], [ow / 2, 11, 1.6], 'wall');
    ctx.at([0, 0, -1.6], 0, () => {
      spandrel(b, 0, 8.5 - ow / 2, ow / 2, 8.5, 6, -0.01, stone);
      spandrel(b, 0, 8.5 - ow / 2, ow / 2, 8.5, 6, 3.21, stone, 1);
      ring(b, 0, 8.5 - ow / 2, ow / 2 - 0.4, ow / 2, 6, -0.02, PAL.gold, 0, Math.PI);
      slab(b, [16, 2.4, 0.3], [0, 12, -0.6], PAL.paintNavy, NO_BACK);
      drawText(b, 'EXPOSITION', { height: 1.2, center: [0, 12.3, -0.92], color: PAL.gold, maxWidth: 15 });
      drawText(b, 'GRAND CONTINENTAL RAILWAY CONVENTION 1893', { height: 0.32, center: [0, 11.3, -0.92], color: PAL.paintCream, maxWidth: 15 });
      ctx.anchor('sign', [0, 12, -1]);
    });
    // ticket booths with turnstiles
    for (const s of [-1, 1] as const) {
      const x = s * 12;
      slabMM(b, [x - 1.8, 0, -1.8], [x + 1.8, 3.0, 1.8], PAL.paintCream, ALL & ~FACE.ny);
      lathe(b, [[2.7, 0], [0, 1.8]], 8, [x, 3.0, 0], PAL.paintRed, { phase: Math.PI / 8 });
      slab(b, [0.2, 1.2, 0.2], [x, 5.4, 0], PAL.gold);
      ctx.at([x, 0, -1.8], 0, () => {
        plainWindow(b, 0, 1.2, 1.8, 1.1, PAL.paintCream, lit ? PAL.glassLit : PAL.glass);
        slab(b, [2.2, 0.1, 0.4], [0, 1.15, -0.2], PAL.woodDark, NO_BACK);
        drawText(b, 'TICKETS', { height: 0.3, center: [0, 2.65, -0.02], color: PAL.signRed, maxWidth: 3 });
      });
      ctx.colMM([x - 1.8, 0, -1.8], [x + 1.8, 3.0, 1.8], 'wall', 'wood');
      ctx.anchor(`ticket_${s < 0 ? 1 : 2}`, [x, 0, -2.6], Math.PI);
      for (let k = 0; k < 2; k++) {
        const tx = x - s * (3 + k * 1.4);
        lathe(b, [[0.15, 0], [0.15, 1.0]], 6, [tx, 0, 0], PAL.brass);
        for (let j = 0; j < 3; j++) b.box([0.9, 0.05, 0.05], [tx, 0.9, 0], PAL.brass, { rot: [0, (j * Math.PI) / 3, 0] });
        ctx.colMM([tx - 0.15, 0, -0.15], [tx + 0.15, 1.0, 0.15], 'prop', 'metal');
      }
    }
    ctx.anchor('counter', [-12, 0, -2.6], Math.PI);
    // low walls running off either side
    for (const s of [-1, 1]) {
      slabMM(b, s < 0 ? [-26, 0, -0.4] : [14.5, 0, -0.4], s < 0 ? [-14.5, 1.2, 0.4] : [26, 1.2, 0.4], stone, ALL & ~FACE.ny);
      ctx.colMM(s < 0 ? [-26, 0, -0.4] : [14.5, 0, -0.4], s < 0 ? [-14.5, 1.2, 0.4] : [26, 1.2, 0.4], 'cover_low');
    }
    ctx.door('door', [0, 0, -3], ow, 'outside');
    return ctx.finish(meta('exposition_gate', [52, 4], 1, 'stone', 11, false, { ticket_booths: 2 }));
  },
};

// ----------------------------------------------------------------------------- bandstand

export const bandstand: KitEntry<{ lit: boolean }> = {
  id: 'city_expo_bandstand',
  name: 'Bandstand',
  category: CAT,
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_bandstand', seed);
    ctx.mat = 'wood';
    const b = ctx.b;
    const R = 5;
    const ph = 1.3;
    const lit = options.lit ?? false;
    lathe(b, [[R, 0], [R, ph], [R + 0.2, ph], [R + 0.2, ph + 0.12]], 8, [0, 0, 0], [PAL.stoneLight, PAL.paintWhite, PAL.paintWhite], { phase: Math.PI / 8, capColor: PAL.woodHoney });
    for (let k = 0; k < 4; k++) ctx.col([0, ph / 2, 0], [R * 1.84, ph, R * 0.76], 'floor', (k * Math.PI) / 4, 'stone');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.sin(a) * (R - 0.15);
      const z = Math.cos(a) * (R - 0.15);
      lathe(b, [[0.12, 0], [0.1, 3.4]], 6, [x, ph, z], PAL.paintWhite);
      ctx.col([x, ph + 1.7, z], [0.25, 3.4, 0.25], 'prop');
      if (Math.abs(a - Math.PI) > 0.5) {
        const a1 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
        const x1 = Math.sin(a1) * (R - 0.15);
        const z1 = Math.cos(a1) * (R - 0.15);
        const len = Math.hypot(x1 - x, z1 - z);
        b.box([len, 0.8, 0.06], [(x + x1) / 2, ph + 0.5, (z + z1) / 2], PAL.ironDark, { rot: [0, Math.atan2(-(z1 - z), x1 - x), 0] });
      }
    }
    lathe(b, [[R + 0.8, 0], [R * 0.75, 0.9], [R * 0.35, 1.8], [0.4, 2.6], [0.4, 3.2], [0, 3.5]], 8, [0, ph + 3.4, 0], [PAL.paintRed, PAL.paintRed, PAL.paintCream, PAL.gold, PAL.gold], { phase: Math.PI / 8, capBottom: true, capColor: PAL.paintCream });
    ctx.col([0, ph + 3.8, 0], [R * 1.6, 0.6, R * 1.6], 'roof');
    slab(b, [0.3, 0.3, 0.3], [0, ph + 3.0, 0], lit ? PAL.lampGlow : PAL.brass);
    // steps on the front, and music stands
    for (let k = 0; k < 6; k++) slab(b, [2.0, 0.22, 0.3], [0, 0.11 + k * 0.22, -R - 1.65 + k * 0.3], PAL.stoneLight, ALL & ~FACE.ny);
    ctx.colMM([-1, 0, -R - 1.8], [1, ph, -R], 'stairs', 'stone');
    ctx.run('stairs', [0, 0, -R - 2.2], [0, ph, -R + 0.5]);
    for (const x of [-2, 0, 2]) {
      slab(b, [0.05, 1.1, 0.05], [x, ph + 0.55, 1], PAL.ironDark);
      slab(b, [0.6, 0.45, 0.04], [x, ph + 1.2, 0.95], PAL.ironDark);
    }
    ctx.anchor('stage', [0, ph, 0.5], Math.PI);
    ctx.door('door', [0, 0, -R - 2.2], 2, 'stairs');
    return ctx.finish(meta('bandstand', [2 * R + 1.6, 2 * R + 2], 1, 'wood', ph + 3.4, false, { has_entrance: true }));
  },
};

// ----------------------------------------------------------------------------- flag-lined promenade

export const promenade: KitEntry<{ length: number; lit: boolean }> = {
  id: 'city_expo_promenade',
  name: 'Flag-lined promenade (length)',
  category: CAT,
  tags: ['generator'],
  variants: [{ id: 'long', name: '80 m', options: { length: 80 } }],
  build(options = {}, seed = 1) {
    const ctx = new Ctx('city_expo_promenade', seed);
    ctx.mat = 'stone';
    const b = ctx.b;
    const rng = ctx.rng;
    const L = Math.max(16, Math.min(160, options.length ?? 40));
    const W = 12;
    const lit = options.lit ?? false;
    // paving runs along Z (the walking direction is toward -Z, the front)
    slabMM(b, [-W / 2, 0, -L / 2], [W / 2, 0.06, L / 2], CPAL.paving, FACE.py | FACE.px | FACE.nx | FACE.pz | FACE.nz);
    for (let z = -L / 2 + 2; z < L / 2; z += 4) oquad(b, [-W / 2 + 1, 0.065, z - 0.05], [W / 2 - 1, 0.065, z - 0.05], [W / 2 - 1, 0.065, z + 0.05], [-W / 2 + 1, 0.065, z + 0.05], CPAL.pavingDark, [0, 1, 0]);
    for (const s of [-1, 1]) slabMM(b, [s * W / 2 - (s > 0 ? 1.2 : 0), 0, -L / 2], [s * W / 2 + (s < 0 ? 1.2 : 0), 0.1, L / 2], CPAL.grass, FACE.py);
    ctx.colMM([-W / 2, 0, -L / 2], [W / 2, 0.06, L / 2], 'floor');
    let k = 0;
    for (let z = -L / 2 + 4; z <= L / 2 - 3.9; z += 8) {
      for (const s of [-1, 1]) {
        const x = s * (W / 2 - 0.6);
        const [c1, c2] = FLAGS[(k + (s > 0 ? 3 : 0)) % FLAGS.length]!;
        ctx.at([x, 0, z], s < 0 ? 0 : Math.PI, () => flagpole(b, 0, 0, 0, 8, c1, c2, 1.6));
        slabMM(b, [x - 0.3, 0, z - 0.3], [x + 0.3, 0.5, z + 0.3], PAL.stoneLight);
        ctx.colMM([x - 0.3, 0, z - 0.3], [x + 0.3, 8, z + 0.3], 'prop', 'metal');
        // lamp standard and a bench halfway to the next flag
        const lz = z + 4;
        if (lz < L / 2 - 1) {
          lathe(b, [[0.18, 0], [0.08, 0.5], [0.07, 3.6]], 6, [x, 0, lz], PAL.ironDark);
          slab(b, [0.4, 0.5, 0.4], [x, 3.85, lz], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.2));
          ctx.colMM([x - 0.2, 0, lz - 0.2], [x + 0.2, 4.1, lz + 0.2], 'prop', 'metal');
          const bx = x - s * 1.0;
          slab(b, [0.6, 0.45, 2.0], [bx, 0.45, lz + 2], PAL.woodWarm);
          slab(b, [0.1, 0.55, 2.0], [bx + s * 0.3, 0.95, lz + 2], PAL.woodWarm);
          ctx.colMM([bx - 0.3, 0, lz + 1], [bx + 0.3, 1.2, lz + 3], 'cover_low', 'wood');
        }
      }
      // bunting across the walk
      const n = 10;
      for (let i = 0; i < n; i++) {
        const xa = -W / 2 + 0.6 + ((W - 1.2) * i) / n;
        const xb = xa + (W - 1.2) / n;
        const sag = (t: number) => 7.2 - 0.9 * Math.sin(Math.PI * t);
        const ya = sag(i / n);
        const yb = sag((i + 1) / n);
        const c = rng.pick([PAL.paintRed, PAL.paintCream, PAL.paintNavy, PAL.paintMustard]);
        otri(b, [xa, ya, z], [xb, yb, z], [(xa + xb) / 2, (ya + yb) / 2 - 0.6, z], c, [0, 0, -1]);
        otri(b, [xa, ya, z], [xb, yb, z], [(xa + xb) / 2, (ya + yb) / 2 - 0.6, z], c, [0, 0, 1]);
      }
      k++;
    }
    ctx.door('door', [0, 0, -L / 2 - 0.5], W, 'outside');
    return ctx.finish(meta('promenade', [W + 2.4, L], 0, 'stone', 0.06, false, { length_m: L }));
  },
};

export const expoEntries = [expoHall, expoRotunda, pavilionChalet, pavilionVilla, pavilionTiered, observationWheel, expoGate, bandstand, promenade];
