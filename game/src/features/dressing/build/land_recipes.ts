/**
 * Recipes for boundaries and working land: fences that follow the ground (barbed wire, post-and-rail,
 * white rail, zigzag split rail, dry stone, brush), gates, windmill pumps, stock tanks, haystacks,
 * stooks, mown fields, irrigation ditches, charcoal piles, stumps, mine tailings with adits, prospectors'
 * diggings, fish traps and trot lines. Kit models are used where the kit has them.
 */
import type { Piece } from '../plan/types';
import { COLORS, type BuildCtx } from './ctx';
import type { Recipe } from './recipes';
import { shade } from './sink';
import { local } from './lineside';

type V3 = [number, number, number];

function fence(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const pts = p.p!.pts as number[];
  const style = p.p!.style as string;
  const lod = ctx.lod;
  const n = pts.length / 2;
  const posts: V3[] = [];
  for (let i = 0; i < n; i++) posts.push([pts[i * 2], ctx.h(pts[i * 2], pts[i * 2 + 1]), pts[i * 2 + 1]]);
  const wood = shade(style === 'split_rail' ? 0x9a8468 : 0x8f7656, ((p.seed % 7) - 3) * 0.02);
  const white = 0xe8e2d2;
  const postCol = style === 'white_rail' ? white : style === 'barbed' ? 0x7a6650 : wood;
  if (style === 'stone') {
    for (let i = 0; i < n - 1; i++) {
      const a = posts[i], b = posts[i + 1];
      const dx = b[0] - a[0], dz = b[2] - a[2];
      const L = Math.hypot(dx, dz);
      const yaw = Math.atan2(-dz, dx);
      const y = Math.min(a[1], b[1]);
      k.box((a[0] + b[0]) / 2, y + 0.45, (a[2] + b[2]) / 2, L + 0.1, 0.9 + Math.abs(a[1] - b[1]), 0.6, yaw, shade(COLORS.stone, ((i * 3) % 5) * 0.03 - 0.06), 8);
      if (lod === 0) ctx.col((a[0] + b[0]) / 2, y + 0.45, (a[2] + b[2]) / 2, L, 0.9, 0.6, yaw, 'cover_low', 'stone');
    }
    return;
  }
  if (style === 'brush') {
    for (let i = 0; i < n - 1; i++) {
      const a = posts[i], b = posts[i + 1];
      const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.5, (a[2] + b[2]) / 2, L, 1.0, 0.7, yaw, shade(0x8a7a52, (i % 3) * 0.05 - 0.05), 8);
      if (lod === 0) ctx.col((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.5, (a[2] + b[2]) / 2, L, 1, 0.7, yaw, 'cover_low', 'wood');
    }
    return;
  }
  if (style === 'split_rail') {
    // zigzag "worm" fence: rails between alternating offset corners, no posts
    for (let i = 0; i < n - 1; i++) {
      const a = posts[i], b = posts[i + 1];
      const dx = b[0] - a[0], dz = b[2] - a[2];
      const L = Math.hypot(dx, dz) || 1;
      const nx = -dz / L, nz = dx / L;
      const oa = i % 2 ? 0.45 : -0.45, ob = i % 2 ? -0.45 : 0.45;
      const rails = lod === 0 ? [0.25, 0.55, 0.85, 1.15] : [0.4, 1.0];
      for (const ry of rails) {
        k.beam([a[0] + nx * oa, a[1] + ry, a[2] + nz * oa], [b[0] + nx * ob, b[1] + ry + 0.1, b[2] + nz * ob], 0.13, 0.13, shade(wood, ((i + ry * 10) % 3) * 0.04 - 0.04));
      }
      if (lod === 0) ctx.col((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.6, (a[2] + b[2]) / 2, L, 1.2, 0.9, Math.atan2(-dz, dx), 'cover_low', 'wood');
    }
    return;
  }
  // posts every 3 m (barbed: every other a lighter stake)
  const H = style === 'barbed' ? 1.25 : 1.3;
  for (let i = 0; i < n; i++) {
    if (lod === 1 && i % 2) continue;
    const [x, y, z] = posts[i];
    k.box(x, y + H / 2 - 0.1, z, lod === 1 ? 0.2 : 0.13, H + 0.2, lod === 1 ? 0.2 : 0.13, 0.3 * i, postCol, 8);
  }
  const rails = style === 'barbed' ? [0.45, 0.8, 1.12] : [0.5, 1.05];
  for (let i = 0; i < n - 1; i++) {
    const a = posts[i], b = posts[i + 1];
    for (const ry of rails) {
      if (style === 'barbed') {
        if (lod === 0) k.beam([a[0], a[1] + ry, a[2]], [b[0], b[1] + ry - 0.03, b[2]], 0.02, 0.02, 0x5a5650, 48);
      } else k.beam([a[0], a[1] + ry, a[2]], [b[0], b[1] + ry, b[2]], lod === 1 ? 0.16 : 0.1, lod === 1 ? 0.12 : 0.16, style === 'white_rail' ? white : shade(wood, 0.05));
    }
    if (lod === 0) {
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      ctx.col((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.6, (a[2] + b[2]) / 2, L, 1.2, 0.2, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), style === 'barbed' ? 'prop' : 'cover_low', 'wood');
    }
  }
}

function gate(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const len = (p.p?.len as number) ?? 3;
  // the kit gate spans local X; keep it open now and then
  const open = (p.seed % 3) === 0;
  if (ctx.kitPlace('prop_fence_gate', { width: Math.min(4, len), double: len > 3.2, ...(open ? { openRad: 1.2 } : {}) }, p.seed, p.x, y, p.z, p.yaw)) return;
  const k = ctx.sink;
  const L = local(p, y);
  for (const sx of [-len / 2, len / 2]) k.box(...L(sx, 0.75, 0), 0.2, 1.5, 0.2, p.yaw, COLORS.timberDark, 8);
  for (const ry of [0.4, 0.8, 1.2]) k.box(...L(0, ry, 0), len, 0.1, 0.06, p.yaw, COLORS.timberGrey, 0);
}

function windmill(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const k = ctx.sink;
  if (ctx.lod === 2) {
    // silhouette: a tall thin tower and the wheel
    const L = local(p, y);
    k.beam(L(0, 0, 0), L(0, 9, 0), 0.9, 0.9, COLORS.timberDark);
    k.box(...L(0, 9.4, -0.6), 3.2, 3.2, 0.25, p.yaw, COLORS.tin, 8);
    return;
  }
  if (ctx.kitPlace('rural_windmill_pump', {}, p.seed, p.x, y, p.z, p.yaw, { big: true })) return;
  const L = local(p, y);
  for (const [lx, lz] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) k.beam(L(lx, 0, lz), L(lx * 0.2, 9, lz * 0.2), 0.16, 0.16, COLORS.timber);
  k.box(...L(0, 9.4, -0.6), 3.0, 3.0, 0.15, p.yaw, COLORS.tin, 0);
}

function stockTank(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const k = ctx.sink;
  const rep = ctx.kit.replacement('stock_tank');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  // round galvanised tank with water in it
  k.prism(p.x, y - 0.1, p.z, 1.8, 0.85, 12, COLORS.tin, 1.8, undefined, false);
  k.prism(p.x, y - 0.1, p.z, 1.72, 0.78, 12, 0x5a8fa0, 1.72, undefined, true);
  k.prism(p.x, y + 0.7, p.z, 1.84, 0.06, 12, shade(COLORS.tin, -0.2), 1.84, undefined, true);
  if (ctx.lod === 0) ctx.col(p.x, y + 0.4, p.z, 3.4, 0.85, 3.4, 0, 'cover_low', 'metal');
}

function stook(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('stook');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  const k = ctx.sink;
  // sheaves leaned together: a squat four-sided cone with a tied top
  const c = shade(COLORS.hay, ((p.seed % 5) - 2) * 0.03);
  k.prism(p.x, y - 0.05, p.z, 0.55, 1.15, 4, c, 0.12, p.yaw);
  k.prism(p.x, y + 1.1, p.z, 0.14, 0.25, 4, shade(c, -0.1), 0.25, p.yaw + 0.4);
}

function haystack(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('haystack');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw, { big: true })) return;
  const k = ctx.sink;
  const c = shade(COLORS.hay, ((p.seed % 5) - 2) * 0.03);
  const sides = ctx.lod === 0 ? 8 : 6;
  // a loaf-shaped rick: drum, shoulder, crown
  k.prism(p.x, y - 0.1, p.z, 2.3, 1.6, sides, c, 2.5, p.yaw, false);
  k.prism(p.x, y + 1.5, p.z, 2.5, 1.2, sides, shade(c, 0.05), 1.6, p.yaw, false);
  k.prism(p.x, y + 2.7, p.z, 1.6, 0.9, sides, shade(c, 0.1), 0.2, p.yaw);
  if (ctx.lod === 0) ctx.col(p.x, y + 1.5, p.z, 4.4, 3, 4.4, p.yaw, 'cover_high', 'straw');
}

function field(ctx: BuildCtx, p: Piece): void {
  // mown stubble in stripes; drawn a few centimetres over the ground, following it on a coarse grid
  const k = ctx.sink;
  const w = p.p!.w as number, d = p.p!.d as number;
  const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw);
  const step = ctx.lod === 2 ? Math.max(w, d) / 3 : 6;
  const nx = Math.max(1, Math.round(w / step)), nz = Math.max(1, Math.round(d / step));
  const P = (i: number, j: number): V3 => {
    const lx = -w / 2 + (w * i) / nx, lz = -d / 2 + (d * j) / nz;
    const x = p.x + lx * cs + lz * sn, z = p.z - lx * sn + lz * cs;
    return [x, ctx.h(x, z) + (ctx.lod === 2 ? 0.35 : 0.06), z];
  };
  const base = p.p!.kind === 'stook' ? 0xd9c46a : 0xc8b45e;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const col = shade(base, (i % 2) * 0.06 - 0.03);
      k.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), col);
    }
  }
}

function ditch(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const [ax, az] = p.p!.a as [number, number], [bx, bz] = p.p!.b as [number, number];
  const L = Math.hypot(bx - ax, bz - az);
  const tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx;
  const n = Math.max(2, Math.round(L / 4));
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const pa: V3 = [ax + (bx - ax) * t0, 0, az + (bz - az) * t0], pb: V3 = [ax + (bx - ax) * t1, 0, az + (bz - az) * t1];
    const ya = ctx.h(pa[0], pa[2]), yb = ctx.h(pb[0], pb[2]);
    const O = (q: V3, y: number, o: number, dy: number): V3 => [q[0] + nx * o, y + dy, q[2] + nz * o];
    // water strip between two low dirt banks
    k.quad(O(pa, ya, -0.55, 0.04), O(pa, ya, 0.55, 0.04), O(pb, yb, 0.55, 0.04), O(pb, yb, -0.55, 0.04), 0x5a95a8);
    for (const sg of [-1, 1]) {
      const i0 = 0.55 * sg, o1 = 1.3 * sg;
      if (sg > 0) {
        k.quad(O(pa, ya, i0, 0.04), O(pa, ya, (i0 + o1) / 2, 0.28), O(pb, yb, (i0 + o1) / 2, 0.28), O(pb, yb, i0, 0.04), 0x7a6248);
        k.quad(O(pa, ya, (i0 + o1) / 2, 0.28), O(pa, ya, o1, -0.05), O(pb, yb, o1, -0.05), O(pb, yb, (i0 + o1) / 2, 0.28), 0x8c7454);
      } else {
        k.quad(O(pa, ya, (i0 + o1) / 2, 0.28), O(pa, ya, i0, 0.04), O(pb, yb, i0, 0.04), O(pb, yb, (i0 + o1) / 2, 0.28), 0x7a6248);
        k.quad(O(pa, ya, o1, -0.05), O(pa, ya, (i0 + o1) / 2, 0.28), O(pb, yb, (i0 + o1) / 2, 0.28), O(pb, yb, o1, -0.05), 0x8c7454);
      }
    }
  }
  // a little sluice board at the head
  const y = ctx.h(ax, az);
  k.box(ax, y + 0.3, az, 1.6, 0.6, 0.1, Math.atan2(tx, tz) + Math.PI / 2, COLORS.timberGrey, 8);
}

function charcoal(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const rep = ctx.kit.replacement('charcoal');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw, { big: true })) return;
  // an earth-covered charcoal clamp (dome) with a vent and a stack of cordwood beside it
  const sides = ctx.lod === 2 ? 6 : 10;
  k.prism(p.x, y - 0.3, p.z, 3.4, 1.2, sides, 0x4e4238, 2.6, p.yaw, false);
  k.prism(p.x, y + 0.9, p.z, 2.6, 1.0, sides, 0x5a4c40, 1.0, p.yaw, false);
  k.prism(p.x, y + 1.9, p.z, 1.0, 0.35, sides, 0x3a302a, 0.5, p.yaw);
  if (ctx.lod === 2) return;
  const L = local(p, y);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6 - r; c++) {
    const [lx, ly, lz] = L(-1.2 + c * 0.42 + r * 0.21, 0.2 + r * 0.38, 5);
    k.box(lx, ly, lz, 0.36, 0.36, 1.4, p.yaw, shade(COLORS.timber, (c % 3) * 0.05), 8);
  }
  if (ctx.lod === 0) ctx.col(p.x, y + 0.8, p.z, 5, 1.6, 5, p.yaw, 'cover_low', 'dirt');
}

function stump(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  ctx.sink.prism(p.x, y - 0.1, p.z, 0.45 + (p.seed % 4) * 0.08, 0.55, 6, 0x8a6a48, 0.42, p.yaw);
  ctx.sink.prism(p.x, y + 0.45, p.z, 0.42, 0.02, 6, 0xd9b98a, 0.42, p.yaw);
}

function tailings(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const S = (p.p?.size as number) ?? 7;
  const rep = ctx.kit.replacement('tailings');
  if (rep && ctx.kitPlace(rep, { size: S }, p.seed, p.x, y, p.z, p.yaw, { big: true })) return;
  const L = local(p, y);
  // a fan of spoil spilling downhill (front, -Z), lighter than the ground so it reads from far away
  const col = ctx.g.region(p.x, p.z) === 'hickory_hollows' ? 0x6a6058 : 0xb8a78a;
  const sides = ctx.lod === 2 ? 5 : 9;
  for (let i = 0; i < 3; i++) {
    const [cx, , cz] = L(0, 0, -S * 0.35 * i);
    const g = ctx.h(cx, cz);
    k.prism(cx, g - 0.6, cz, S * (0.9 - i * 0.18), S * 0.32 - i * 0.4, sides, shade(col, i * 0.05), S * 0.25, p.yaw + i);
  }
  if (ctx.lod === 2 || !p.p?.adit) return;
  // the adit uphill of the heap: a timbered opening with a short track and an ore cart
  const [ax, , az] = L(0, 0, S * 0.9);
  const ay = ctx.h(ax, az);
  if (!ctx.kitPlace('rural_mine_entrance', {}, p.seed, ax, ay, az, p.yaw, { big: true })) {
    const A = local({ ...p, x: ax, z: az }, ay);
    k.box(...A(-1.2, 1.2, 0), 0.3, 2.4, 0.3, p.yaw, COLORS.timberDark, 8);
    k.box(...A(1.2, 1.2, 0), 0.3, 2.4, 0.3, p.yaw, COLORS.timberDark, 8);
    k.box(...A(0, 2.5, 0), 3, 0.3, 0.3, p.yaw, COLORS.timberDark, 8);
    k.box(...A(0, 1.15, 0.3), 2.1, 2.3, 0.4, p.yaw, 0x2a2420, 8);
  }
  if (ctx.lod === 0) {
    // tipple track from the adit out over the heap
    const [t0x, , t0z] = L(-0.5, 0, S * 0.7), [t1x, , t1z] = L(-0.5, 0, -S * 0.2);
    for (const o of [-0.45, 0.45]) {
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      const yy0 = ctx.h(t0x, t0z) + 0.15, yy1 = Math.max(ctx.h(t1x, t1z), yy0 - 1) + 0.15;
      k.beam([t0x + o * c, yy0, t0z - o * s], [t1x + o * c, yy1, t1z - o * s], 0.06, 0.1, COLORS.railSide);
    }
    const [cx, , cz] = L(-0.5, 0, S * 0.1);
    ctx.kitPlace('vehicle_mine_ore_cart', {}, p.seed, cx, ctx.h(cx, cz) + 0.1, cz, p.yaw);
  }
}

function diggings(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const L = local(p, y);
  // three dug pits with spoil mounds, a sieve, a shovel stuck upright, a tent
  for (let i = 0; i < 3; i++) {
    const [px, , pz] = L(-3 + i * 3, 0, (i % 2) * 2 - 1);
    const g = ctx.h(px, pz);
    k.prism(px, g - 0.4, pz, 1.1, 0.75, 7, 0xa8764a, 0.6, i);
    k.prism(px + 0.9, g - 0.2, pz + 0.4, 0.55, 0.25, 6, 0x3e2e22, 0.55, i, true);
  }
  if (ctx.lod === 1) return;
  k.box(...L(2, 0.75, 2.2), 0.9, 0.08, 0.6, p.yaw + 0.3, COLORS.timberGrey, 0);
  k.beam(L(-1.4, 0, 1.5), L(-1.3, 1.1, 1.4), 0.04, 0.04, COLORS.timber);
  k.box(...L(-1.43, 0.1, 1.52), 0.22, 0.28, 0.03, p.yaw, COLORS.iron, 0);
  if (!ctx.kitPlace('prop_camp_tent_aframe', {}, p.seed, ...L(1, 0, 6), p.yaw + Math.PI)) k.prism(...L(1, 0, 6), 1.4, 1.4, 4, COLORS.paintCream, 0, p.yaw + Math.PI / 4);
  ctx.kitPlace('prop_camp_campfire', { lit: false }, p.seed + 1, ...L(3, 0, 4), p.yaw);
}

function fishTrap(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const rep = ctx.kit.replacement('fish_trap');
  const w = (p.p?.water as number) ?? ctx.h(p.x, p.z);
  const y = Math.max(ctx.h(p.x, p.z), -1e9);
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  const L = local(p, y);
  // a V of stakes in the shallows, mouth upstream, and a basket at the point
  const top = (Number.isFinite(w) ? w : y) + 0.5;
  for (let i = -5; i <= 5; i++) {
    if (i === 0) continue;
    const lx = i * 0.3, lz = Math.abs(i) * 0.35;
    const [sx, , sz] = L(lx, 0, lz);
    k.box(sx, (ctx.h(sx, sz) + top) / 2, sz, 0.07, top - ctx.h(sx, sz) + 0.3, 0.07, p.yaw, COLORS.timberGrey, 8);
  }
  const [bx, , bz] = L(0, 0, -0.4);
  k.prism(bx, (Number.isFinite(w) ? w : y) - 0.3, bz, 0.35, 0.6, 6, 0xb99b63, 0.25, p.yaw);
}

function trotLine(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const [ax, az] = p.p!.a as [number, number], [bx, bz] = p.p!.b as [number, number];
  const w = (p.p?.water as number);
  const wy = Number.isFinite(w) ? w : ctx.h(p.x, p.z);
  for (const [x, z] of [[ax, az], [bx, bz]]) k.box(x, ctx.h(x, z) + 0.5, z, 0.1, 1.2, 0.1, 0, COLORS.timberGrey, 8);
  const n = Math.max(3, Math.round(Math.hypot(bx - ax, bz - az) / 2.5));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    k.box(x, wy + 0.05, z, 0.2, 0.14, 0.2, i, i % 2 ? COLORS.paintWhite : COLORS.signRed, 8);
  }
  k.beam([ax, ctx.h(ax, az) + 0.9, az], [bx, ctx.h(bx, bz) + 0.9, bz], 0.015, 0.015, 0x3a332c, 48);
}

export const LAND_RECIPES: Record<string, Recipe> = {
  fence, gate, windmill, stock_tank: stockTank, stook, haystack, field, ditch, charcoal, stump, tailings, diggings, fish_trap: fishTrap, trot_line: trotLine,
};
