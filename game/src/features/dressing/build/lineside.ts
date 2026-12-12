/**
 * Lineside pieces: telegraph poles with sagging wires, mile posts, whistle boards, crossbucks,
 * switch stands, water towers and section houses. Where the kit has (or later gains) a model for one,
 * it is used; otherwise these are dressing's own stand-ins (see kitlib.ts WANTED).
 */
import type { Piece } from '../plan/types';
import { COLORS, livery, type BuildCtx } from './ctx';
import { shade } from './sink';
import { bakeText } from './text';

type V3 = [number, number, number];

/** Local (x across, y up, z forward) -> world for a piece. */
export function local(p: Piece, y0: number): (lx: number, ly: number, lz: number) => V3 {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return (lx, ly, lz) => [p.x + lx * c + lz * s, y0 + ly, p.z - lx * s + lz * c];
}

const POLE_H = 7.2;

export function buildPole(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('tpole');
  if (rep && ctx.lod === 0 && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  const lean = (((p.seed >>> 4) % 100) / 100 - 0.5) * 0.06;
  const L = local(p, y);
  const top: V3 = L(lean, POLE_H, lean * 0.5);
  const w = ctx.lod === 1 ? 0.32 : 0.22;
  k.beam(L(0, -0.3, 0), top, w, w, shade(0x7d6450, ((p.seed % 9) - 4) * 0.02), 32);
  if (ctx.lod === 1) {
    k.beam(L(-0.9, POLE_H - 0.45, 0), L(0.9, POLE_H - 0.45, 0), 0.16, 0.16, COLORS.timberDark);
    return;
  }
  const arms = (p.p?.arms as number) ?? 1;
  const armY = [POLE_H - 0.45, POLE_H - 1.15].slice(0, arms);
  for (const ay of armY) {
    k.beam(L(-0.95, ay, 0), L(0.95, ay, 0), 0.12, 0.12, COLORS.timberDark);
    for (const ox of [-0.8, -0.3, 0.3, 0.8]) {
      const [ix, iy, iz] = L(ox, ay + 0.12, 0);
      k.box(ix, iy, iz, 0.07, 0.14, 0.07, p.yaw, 0x6f9a8a, 8); // green glass insulators
    }
  }
  ctx.col(p.x, y + POLE_H / 2, p.z, 0.25, POLE_H, 0.25, p.yaw, 'prop', 'wood');
  // wires to the next pole, sagging
  const next = p.p?.next as number[] | null;
  if (!next) return;
  const [nx, ny, nz] = next;
  const dx = nx - p.x, dz = nz - p.z;
  const span = Math.hypot(dx, dz);
  const sag = 0.35 + span * 0.008;
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  for (const ay of armY) {
    for (const ox of [-0.8, 0.8]) {
      const ax = p.x + ox * c, az = p.z - ox * s;
      const bx = nx + ox * c, bz = nz - ox * s;
      const ya = y + ay + 0.2, yb = ny + ay + 0.2;
      const N = 4;
      let prev: V3 = [ax, ya, az];
      for (let i = 1; i <= N; i++) {
        const t = i / N;
        const pt: V3 = [ax + (bx - ax) * t, ya + (yb - ya) * t - sag * 4 * t * (1 - t), az + (bz - az) * t];
        k.beam(prev, pt, 0.025, 0.025, 0x2e2a28, 48);
        prev = pt;
      }
    }
  }
}

/** A white board on a post with black lettering. Front faces -Z local. */
function board(ctx: BuildCtx, p: Piece, y: number, w: number, h: number, postH: number, lines: string[], textH: number, colBoard = COLORS.paintWhite, colText = COLORS.ink): void {
  const k = ctx.sink;
  const L = local(p, y);
  const [px, , pz] = L(0, 0, 0.05);
  k.box(px, y + postH / 2, pz, 0.12, postH, 0.12, p.yaw, COLORS.timberDark, 8);
  const [bx, by, bz] = L(0, postH - h / 2 + 0.05, 0);
  k.box(bx, by, bz, w, h, 0.05, p.yaw, colBoard, 0);
  if (ctx.lod === 0) bakeText(k, lines, { x: bx, y: by, z: bz, yaw: p.yaw, h: textH, color: colText, maxWidth: w - 0.12, at: [0, 0, -0.03], back: 0.06 });
}

export function buildMilepost(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const miles = (p.p?.miles as number) ?? 0;
  if (ctx.kitPlace('prop_yard_mile_post', { text: p.text?.[0] ?? '', miles }, p.seed, p.x, y, p.z, p.yaw)) return;
  board(ctx, p, y, 0.5, 0.6, 1.2, [p.text?.[0] ?? '', `${miles} MI`], 0.08);
}

export function buildWhistle(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('whistle');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  board(ctx, p, y, 0.6, 0.75, 2.2, ['W'], 0.5);
  ctx.col(p.x, y + 1.1, p.z, 0.15, 2.2, 0.15, p.yaw, 'prop', 'wood');
}

export function buildCrossbuck(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('crossbuck');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  const L = local(p, y);
  k.box(p.x, y + 1.6, p.z, 0.14, 3.2, 0.14, p.yaw, COLORS.paintWhite, 8);
  if (ctx.lod === 1) { k.box(...L(0, 2.8, -0.1), 2.2, 0.3, 0.05, p.yaw, COLORS.paintWhite, 8); return; }
  for (const r of [0.6, -0.6]) {
    const c = Math.cos(r), s = Math.sin(r);
    const a = L(-1.2 * c, 2.75 - 1.2 * s, -0.1), b = L(1.2 * c, 2.75 + 1.2 * s, -0.1);
    k.beam(a, b, 0.32, 0.04, COLORS.paintWhite, 0);
  }
  // lettering on the two arms would need rotated text; a plate below carries the joke instead
  const [bx, by, bz] = L(0, 1.75, -0.1);
  k.box(bx, by, bz, 1.5, 0.42, 0.04, p.yaw, COLORS.paintWhite, 0);
  bakeText(k, ['RAILROAD CROSSING', 'LOOK BOTH WAYS. AGAIN.'], { x: bx, y: by, z: bz, yaw: p.yaw, h: 0.09, color: COLORS.ink, maxWidth: 1.4, at: [0, 0, -0.025] });
  ctx.col(p.x, y + 1.6, p.z, 0.2, 3.2, 0.2, p.yaw, 'prop', 'wood');
}

export function buildSwitchStand(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('switch_stand');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  k.box(p.x, y + 0.2, p.z, 0.5, 0.4, 0.5, p.yaw, COLORS.timberDark, 8);
  k.box(p.x, y + 0.9, p.z, 0.08, 1.2, 0.08, p.yaw, COLORS.iron, 8);
  const L = local(p, y);
  k.box(...L(0, 1.55, 0), 0.4, 0.4, 0.04, p.yaw, COLORS.signRed, 0);
  k.box(...L(0, 1.55, 0), 0.04, 0.4, 0.4, p.yaw, 0x3f8a4a, 0);
  k.beam(L(0, 0.45, 0), L(0.6, 0.6, 0), 0.05, 0.05, COLORS.iron);
}

/** Water tower: a staved tank on a timber frame with a spout swung toward the track (-Z). */
export function buildWaterTower(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('water_tower');
  if (rep && ctx.kitPlace(rep, { name: p.text?.[0] }, p.seed, p.x, y, p.z, p.yaw, { big: true })) return;
  const L = local(p, y);
  const liv = livery((p.p?.company as string) ?? '');
  const legH = 6.5, r = 2.6, tankH = 4.2;
  if (ctx.lod === 2) {
    k.box(p.x, y + legH / 2, p.z, 3.6, legH, 3.6, p.yaw, COLORS.timberDark, 8);
    k.prism(p.x, y + legH, p.z, r, tankH, 6, COLORS.timber, r);
    k.prism(p.x, y + legH + tankH, p.z, r + 0.3, 1.4, 6, liv.body, 0);
    return;
  }
  for (const [lx, lz] of [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]]) {
    k.beam(L(lx * 1.15, 0, lz * 1.15), L(lx, legH, lz), 0.32, 0.32, COLORS.timberDark);
    if (ctx.lod === 0) k.box(...L(lx * 1.15, 0.2, lz * 1.15), 0.7, 0.5, 0.7, p.yaw, COLORS.stoneDark, 8);
  }
  if (ctx.lod === 0) {
    for (const yy of [2.2, 4.4]) {
      for (const [a, b] of [[[-1.8, -1.8], [1.8, -1.8]], [[1.8, -1.8], [1.8, 1.8]], [[1.8, 1.8], [-1.8, 1.8]], [[-1.8, 1.8], [-1.8, -1.8]]] as const) {
        k.beam(L(a[0], yy, a[1]), L(b[0], yy, b[1]), 0.16, 0.16, COLORS.timberDark);
      }
    }
    k.beam(L(-1.9, 0.3, -1.9), L(1.75, legH - 0.2, -1.75), 0.1, 0.14, shade(COLORS.timberDark, 0.1));
    k.beam(L(1.9, 0.3, -1.9), L(-1.75, legH - 0.2, -1.75), 0.1, 0.14, shade(COLORS.timberDark, 0.1));
  }
  k.box(p.x, y + legH + 0.15, p.z, 4.6, 0.3, 4.6, p.yaw, COLORS.timberDark, 0);
  k.prism(p.x, y + legH + 0.3, p.z, r, tankH, 12, shade(COLORS.timber, 0.05), r);
  // iron hoops, livery band and conical roof
  for (const hy of [0.8, 2.0, 3.2]) k.prism(p.x, y + legH + 0.3 + hy, p.z, r + 0.04, 0.12, 12, COLORS.ironDark, r + 0.04, undefined, false);
  k.prism(p.x, y + legH + tankH + 0.3, p.z, r + 0.35, 1.5, 12, liv.body, 0.15);
  // spout
  k.beam(L(0, legH + 1.2, -r + 0.2), L(0, legH - 0.2, -r - 2.4), 0.3, 0.3, COLORS.ironDark);
  if (ctx.lod === 0) {
    k.beam(L(0, legH + 0.3, -r), L(0, 0.2, -r - 0.2), 0.1, 0.1, COLORS.ironDark); // valve rod
    // the name, painted on a board on the tank
    const [bx, by, bz] = L(0, legH + 2.2, -r - 0.06);
    k.box(bx, by, bz, 3.0, 0.7, 0.06, p.yaw, liv.body, 0);
    bakeText(k, [p.text?.[0] ?? ''], { x: bx, y: by, z: bz, yaw: p.yaw, h: 0.28, color: liv.trim, maxWidth: 2.8, at: [0, 0, -0.035] });
    ctx.col(p.x, y + legH / 2, p.z, 4, legH, 4, p.yaw, 'cover_high', 'wood');
  }
}

/** Section house: a crew cabin, a tool house, and a handcar on its set-out track. */
export function buildSectionHouse(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const L = local(p, y);
  const liv = livery((p.p?.company as string) ?? '');
  // cabin: prefer the kit's line shack (it is the right size), then a stand-in
  const placed = ctx.kitPlace('rural_line_shack', {}, p.seed, p.x, y, p.z, p.yaw, { big: true });
  if (!placed || ctx.lod === 2) {
    k.box(p.x, y + 1.6, p.z, 6, 3.2, 4.5, p.yaw, ctx.lod === 2 ? 0xb5823e : 0xc29150, 8);
    const [rx, ry, rz] = L(0, 3.2, 0);
    k.box(rx, ry + 0.6, rz, 6.4, 1.2, 4.9, p.yaw, liv.body, 8);
  }
  if (ctx.lod === 2) return;
  // tool house, painted company colours, with the section number
  const [tx, , tz] = L(6.5, 0, 0.5);
  k.box(tx, y + 1.25, tz, 3.2, 2.5, 3, p.yaw, liv.body, 8);
  const [gx, gy, gz] = L(6.5, 2.5, 0.5);
  k.box(gx, gy + 0.3, gz, 3.6, 0.6, 3.4, p.yaw, COLORS.tin, 8);
  if (ctx.lod === 1) return;
  const [nx, ny, nz] = L(6.5, 1.9, -1.02);
  bakeText(k, [p.text?.[0] ?? 'SECTION'], { x: nx, y: ny, z: nz, yaw: p.yaw, h: 0.2, color: liv.trim, maxWidth: 3 });
  ctx.col(tx, y + 1.25, tz, 3.2, 2.5, 3, p.yaw, 'wall', 'wood');
  // the handcar on a short set-out
  const [hx, , hz] = L(3, 0, -4.5);
  if (!ctx.kitPlace('rail_handcar', {}, p.seed, hx, y + 0.35, hz, p.yaw + Math.PI / 2)) k.box(hx, y + 0.7, hz, 1.8, 0.5, 2.6, p.yaw, COLORS.timber, 8);
  for (const off of [-1.2, 1.2]) {
    const a = L(3 + off, 0.2, -6), b = L(3 + off, 0.2, -3);
    k.beam(a, b, 0.08, 0.14, COLORS.railSide);
  }
  // a woodpile, a water barrel, a bench
  ctx.kitPlace('rural_log_pile', {}, p.seed + 3, ...L(-4.2, 0, 1.5), p.yaw + Math.PI / 2);
  ctx.kitPlace('prop_street_rain_barrel', {}, p.seed + 5, ...L(-2.8, 0, -2.6), p.yaw);
  ctx.kitPlace('prop_street_bench', {}, p.seed + 7, ...L(0, 0, -3.0), p.yaw + Math.PI);
}
