/**
 * Road pieces: signposts (the kit's generator with real destinations), road bridges (covered or
 * timber, ramped and walkable), ford posts, plank signs, footbridges, roadside litter, and plain kit
 * models placed by id.
 */
import type { Piece } from '../plan/types';
import { COLORS, type BuildCtx } from './ctx';
import { shade } from './sink';
import { bakeText } from './text';
import { local } from './lineside';

type V3 = [number, number, number];

export function buildSignpost(ctx: BuildCtx, p: Piece): void {
  const y = ctx.y(p);
  const arms = (p.p?.arms as { text: string; yaw: number }[]) ?? [];
  if (ctx.kitPlace('prop_street_signpost', { arms }, p.seed, p.x, y, p.z, 0)) return;
  // stand-in: a post with plain boards
  const k = ctx.sink;
  k.box(p.x, y + 1.35, p.z, 0.12, 2.7, 0.12, 0, COLORS.timberDark, 8);
  arms.forEach((a, i) => {
    const dx = Math.cos(a.yaw), dz = -Math.sin(a.yaw);
    const yy = y + 2.45 - i * 0.26;
    k.box(p.x + dx * 0.8, yy, p.z + dz * 0.8, 1.5, 0.18, 0.04, a.yaw, COLORS.paintCream, 0);
  });
}

export function buildPlankSign(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const L = local(p, y);
  const lines = p.text ?? [];
  const w = Math.min(2.2, Math.max(1.0, Math.max(...lines.map((l) => l.length)) * 0.075 + 0.3));
  const h = 0.3 + lines.length * 0.2;
  for (const sx of [-w / 2 + 0.1, w / 2 - 0.1]) {
    const [px, , pz] = L(sx, 0, 0.04);
    k.box(px, y + 0.8, pz, 0.1, 1.6, 0.1, p.yaw, COLORS.timberDark, 8);
  }
  const [bx, by, bz] = L(0, 1.25, 0);
  k.box(bx, by, bz, w, h, 0.05, p.yaw, shade(COLORS.timberGrey, 0.15), 0);
  if (ctx.lod === 0) bakeText(k, lines, { x: bx, y: by, z: bz, yaw: p.yaw, h: 0.11, color: COLORS.ink, maxWidth: w - 0.15, at: [0, 0, -0.03] });
  ctx.col(bx, y + 0.8, bz, w, 1.6, 0.15, p.yaw, 'prop', 'wood');
}

export function buildFordPost(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  k.box(p.x, y + 0.55, p.z, 0.16, 1.3, 0.16, 0, COLORS.paintWhite, 8);
  k.box(p.x, y + 1.12, p.z, 0.18, 0.18, 0.18, 0, COLORS.signRed, 8);
  // depth marks
  if (ctx.lod === 0) for (const my of [0.3, 0.6, 0.9]) k.box(p.x, y + my, p.z, 0.17, 0.04, 0.17, 0, COLORS.ink, 8);
  ctx.col(p.x, y + 0.6, p.z, 0.16, 1.3, 0.16, 0, 'prop', 'wood');
}

/** Road bridge chunk: deck along p.pts (x, y, z triples), bents to the ground, rails; covered over the channel. */
export function buildRoadBridge(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const pts = p.p!.pts as number[];
  const W = (p.p!.width as number) + 1;
  const covered = p.p!.style === 'covered';
  const lod = ctx.lod;
  const n = pts.length / 3;
  const P = (i: number): V3 => [pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]];
  const deckCol = 0x9a7a58;
  for (let i = 0; i < n - 1; i++) {
    const a = P(i), b = P(i + 1);
    let tx = b[0] - a[0], tz = b[2] - a[2];
    const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const nx = -tz, nz = tx;
    const O = (q: V3, o: number, dy: number): V3 => [q[0] + nx * o, q[1] + dy, q[2] + nz * o];
    // deck planks (top) and edge beams
    k.quad(O(a, -W / 2, 0.15), O(a, W / 2, 0.15), O(b, W / 2, 0.15), O(b, -W / 2, 0.15), shade(deckCol, (i % 3) * 0.03));
    k.quad(O(a, W / 2, 0.15), O(a, W / 2, -0.45), O(b, W / 2, -0.45), O(b, W / 2, 0.15), COLORS.timberDark);
    k.quad(O(a, -W / 2, -0.45), O(a, -W / 2, 0.15), O(b, -W / 2, 0.15), O(b, -W / 2, -0.45), COLORS.timberDark);
    if (lod === 2) continue;
    k.quad(O(a, W / 2, -0.45), O(a, -W / 2, -0.45), O(b, -W / 2, -0.45), O(b, W / 2, -0.45), shade(COLORS.timberDark, -0.3));
    if (covered) {
      // board walls with a window strip, and a pitched roof
      const wallCol = 0x9c2f24;
      for (const sg of [-1, 1]) {
        const o = (W / 2) * sg;
        const lo = O(a, o, 0.15), hi = O(a, o, 4.0), lo2 = O(b, o, 0.15), hi2 = O(b, o, 4.0);
        if (sg > 0) { k.quad(lo, lo2, hi2, hi, wallCol); k.quad(hi, hi2, lo2, lo, shade(wallCol, -0.35)); }
        else { k.quad(lo2, lo, hi, hi2, wallCol); k.quad(hi2, hi, lo, lo2, shade(wallCol, -0.35)); }
      }
      const ridgeA = O(a, 0, 5.6), ridgeB = O(b, 0, 5.6);
      for (const sg of [-1, 1]) {
        const ea = O(a, (W / 2 + 0.5) * sg, 3.8), eb = O(b, (W / 2 + 0.5) * sg, 3.8);
        if (sg > 0) k.quad(ridgeA, ea, eb, ridgeB, 0x6a5a4c); else k.quad(ea, ridgeA, ridgeB, eb, 0x6a5a4c);
      }
    } else if (lod === 0 || i % 2 === 0) {
      // rails and posts
      for (const sg of [-1, 1]) {
        const o = (W / 2 - 0.1) * sg;
        k.beam(O(a, o, 1.05), O(b, o, 1.05), 0.12, 0.12, COLORS.timberGrey);
        k.beam(O(a, o, 0.1), O(a, o, 1.1), 0.14, 0.14, COLORS.timberGrey);
      }
    }
    // bents every other station (4 m): posts down to the ground or river bed
    if (i % 2 === 0) {
      for (const o of lod === 1 ? [-W / 2 + 0.3, W / 2 - 0.3] : [-W / 2 + 0.3, 0, W / 2 - 0.3]) {
        const top = O(a, o, -0.45);
        const g = ctx.h(top[0], top[2]);
        if (top[1] - g > 0.3) k.beam(top, [top[0], g - 0.5, top[2]], 0.3, 0.3, COLORS.creosote);
      }
      const t0 = O(a, -W / 2 + 0.3, -0.6), t1 = O(a, W / 2 - 0.3, -0.6);
      if (t0[1] - ctx.h(a[0], a[2]) > 1.5) k.beam(t0, t1, 0.25, 0.3, COLORS.timberDark);
    }
    if (lod === 0) {
      const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, my = (a[1] + b[1]) / 2;
      const pitch = Math.atan2(b[1] - a[1], l);
      // walkable deck: a box per 2 m station, thick enough to ride over; slopes become small steps
      ctx.col(mx, my - 0.1 + Math.abs(pitch) * 0.3, mz, W, 0.5, l + 0.2, Math.atan2(tx, tz), 'floor', 'wood');
      if (!covered) {
        for (const sg of [-1, 1]) ctx.col(mx + nx * (W / 2) * sg, my + 0.7, mz + nz * (W / 2) * sg, 0.15, 1.1, l, Math.atan2(tx, tz), 'cover_low', 'wood');
      } else {
        for (const sg of [-1, 1]) ctx.col(mx + nx * (W / 2) * sg, my + 2.1, mz + nz * (W / 2) * sg, 0.15, 4, l, Math.atan2(tx, tz), 'wall', 'wood');
      }
    }
  }
  // the name over the portal of a covered bridge, or on a board at the first end
  if (p.p!.first && p.text && lod === 0) {
    const a = P(0), b = P(1);
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
    bakeText(k, [p.text[0]], { x: a[0], y: a[1] + (covered ? 4.6 : 1.6), z: a[2], yaw, h: covered ? 0.32 : 0.18, color: covered ? COLORS.paintCream : COLORS.ink, maxWidth: W - 0.4, at: [0, 0, -0.05] });
    if (!covered) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      k.box(a[0], a[1] + 1.6, a[2] + 0.02 * c, W * 0.8, 0.36, 0.05, yaw, COLORS.paintCream, 0);
      void s;
    } else {
      k.box(a[0], a[1] + 4.6, a[2], W - 0.2, 0.6, 0.05, yaw, 0x6a2a20, 0);
    }
  }
}

export function buildFootbridge(ctx: BuildCtx, p: Piece): void {
  const y = p.y ?? ctx.y(p);
  const len = (p.p?.len as number) ?? 6;
  const rope = !!p.p?.rope;
  const id = rope ? 'prop_yard_rope_bridge' : 'prop_yard_plank_footbridge';
  const opts = rope ? { length: Math.min(16, len), sag: Math.min(1.2, len * 0.05) } : { length: Math.min(6, len) };
  // the kit's bridges run along local X
  if (ctx.kitPlace(id, opts, p.seed, p.x, y, p.z, p.yaw)) {
    // anchor posts on both banks
    const k = ctx.sink;
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    for (const d of [-1, 1]) for (const sg of [-0.7, 0.7]) {
      const x = p.x + c * (len / 2 + 0.3) * d + s * sg, z = p.z - s * (len / 2 + 0.3) * d + c * sg;
      k.box(x, ctx.h(x, z) + 0.6, z, 0.18, 1.4, 0.18, p.yaw, COLORS.timberDark, 8);
    }
    return;
  }
  const k = ctx.sink;
  k.box(p.x, y + 0.3, p.z, len, 0.15, 1.2, p.yaw, COLORS.timberGrey, 8);
  if (ctx.lod === 0) ctx.col(p.x, y + 0.25, p.z, len, 0.3, 1.2, p.yaw, 'floor', 'wood');
}

/** Roadside oddments. */
export function buildLitter(ctx: BuildCtx, p: Piece): void {
  const what = p.p?.what as string;
  const y = ctx.y(p);
  const k = ctx.sink;
  const L = local(p, y);
  switch (what) {
    case 'wheel':
      if (ctx.kitPlace('prop_street_wheel_leaning', {}, p.seed, p.x, y, p.z, p.yaw)) return;
      break;
    case 'cart':
      if (ctx.kitPlace('vehicle_two_wheel_cart', { tipped: true }, p.seed, p.x, y, p.z, p.yaw)) return;
      break;
    case 'trunk':
      if (ctx.kitPlace('prop_loot_luggage_trunk', {}, p.seed, p.x, y, p.z, p.yaw)) return;
      break;
    case 'barrel':
      if (ctx.kitPlace('prop_street_barrel', {}, p.seed, p.x, y, p.z, p.yaw)) return;
      break;
    case 'crate':
      if (ctx.kitPlace('prop_street_crate', {}, p.seed, p.x, y, p.z, p.yaw)) return;
      break;
    default:
      break;
  }
  if (what === 'boot') {
    // one lost boot, upright, slightly sorry for itself
    k.box(...L(0, 0.17, 0), 0.12, 0.34, 0.14, p.yaw, 0x4a2f1c, 8);
    k.box(...L(0, 0.05, -0.08), 0.12, 0.1, 0.3, p.yaw, 0x4a2f1c, 8);
    k.box(...L(0, 0.01, -0.06), 0.13, 0.03, 0.32, p.yaw, 0x2d1d12, 8);
    return;
  }
  if (what === 'skull' || what === 'bones') { buildBones(ctx, p, what === 'bones'); return; }
  // a generic dropped bundle
  k.box(...L(0, 0.2, 0), 0.6, 0.4, 0.5, p.yaw, 0xbca27a, 8);
}

/** A cow skull with horns; with `skeleton` a ribcage and scattered bones too. */
export function buildBones(ctx: BuildCtx, p: Piece, skeleton: boolean): void {
  const k = ctx.sink;
  const y = ctx.y(p);
  const L = local(p, y);
  const rep = ctx.kit.replacement(skeleton ? 'bones' : 'skull');
  if (rep && ctx.kitPlace(rep, {}, p.seed, p.x, y, p.z, p.yaw)) return;
  k.box(...L(0, 0.12, 0), 0.3, 0.22, 0.42, p.yaw, COLORS.bone, 8);
  k.box(...L(0, 0.08, -0.3), 0.2, 0.14, 0.24, p.yaw, COLORS.bone, 8);
  k.beam(L(-0.12, 0.2, 0.15), L(-0.45, 0.32, 0.05), 0.06, 0.06, shade(COLORS.bone, -0.1));
  k.beam(L(0.12, 0.2, 0.15), L(0.45, 0.32, 0.05), 0.06, 0.06, shade(COLORS.bone, -0.1));
  if (ctx.lod === 0) for (const ex of [-0.08, 0.08]) k.box(...L(ex, 0.16, -0.18), 0.07, 0.07, 0.04, p.yaw, 0x3a3028, 8);
  if (!skeleton) return;
  // spine and ribs arching over it
  k.beam(L(0, 0.12, 0.6), L(0, 0.15, 2.2), 0.1, 0.1, COLORS.bone);
  for (let i = 0; i < 6; i++) {
    const z = 0.8 + i * 0.25;
    for (const sg of [-1, 1]) {
      k.beam(L(0, 0.15, z), L(sg * 0.35, 0.45, z), 0.05, 0.05, COLORS.bone);
      k.beam(L(sg * 0.35, 0.45, z), L(sg * 0.42, 0.02, z + 0.05), 0.05, 0.05, COLORS.bone);
    }
  }
  k.beam(L(0.5, 0.03, 2.4), L(0.9, 0.03, 2.9), 0.07, 0.07, COLORS.bone);
  k.beam(L(-0.6, 0.03, 1.9), L(-1.1, 0.03, 2.1), 0.07, 0.07, COLORS.bone);
}

/** A kit model placed by id, with optional options, size class and wet flag (boats). */
export function buildKit(ctx: BuildCtx, p: Piece): void {
  const id = p.p!.id as string;
  const y = p.y ?? ctx.y(p);
  const big = !!p.p?.big;
  const ok = ctx.kitPlace(id, (p.p?.opts as Record<string, unknown>) ?? {}, p.seed, p.x, y, p.z, p.yaw, { big, collide: !p.p?.noCollide });
  if (ok && ctx.lod < 2) return;
  // silhouette at far (or a plain stand-in if the kit lacks the model)
  const far = p.p?.far as [number, number, number, number] | undefined;
  if (ctx.lod === 2 && !far) return;
  if (!ok && ctx.lod < 2 && !far) {
    ctx.kit.standins.add(id);
    ctx.sink.box(p.x, y + 0.5, p.z, 1, 1, 1, p.yaw, 0x9a8c7a, 8);
    return;
  }
  if (far) {
    const [w, h, d, col] = far;
    ctx.sink.box(p.x, y + h / 2, p.z, w, h, d, p.yaw, col, 8);
    if (ctx.lod === 2 && h > 3) {
      // a roof wedge reads as a building at distance
      const [rx, ry, rz] = [p.x, y + h + h * 0.18, p.z];
      ctx.sink.box(rx, ry, rz, w * 0.7, h * 0.36, d * 0.95, p.yaw, shade(col, -0.25), 8);
    }
  }
}
