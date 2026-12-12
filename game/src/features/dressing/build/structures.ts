/**
 * Railway structures: bridges and trestles over every span the plan found (timber trestle, pile
 * trestle, plate girder on stone piers, through truss, iron viaduct, stone arch, swing bridge), tunnel
 * portals and the rock lid over the terrain's slot, and timber cribbing in cuttings.
 *
 * Spans arrive as <= 40 m chunks; members are laid at global arc positions so chunks join seamlessly.
 */
import { pointAt, type RailPath, type Span } from '../plan/rail';
import type { Piece } from '../plan/types';
import { COLORS, type BuildCtx } from './ctx';
import { shade } from './sink';
import { TIE_TOP, rib } from './track';
import { bakeText } from './text';

type V3 = [number, number, number];

interface Layout {
  /** Truss spans [s0, s1] (truss and swing bridges only). */
  truss: [number, number][];
  /** Wet interval. */
  wet0: number; wet1: number;
  /** Stone piers / tower positions. */
  piers: number[];
}
const layouts = new WeakMap<Span, Layout>();

function layoutOf(ctx: BuildCtx, S: Span, c: RailPath): Layout {
  let L = layouts.get(S);
  if (L) return L;
  let wet0 = Infinity, wet1 = -Infinity;
  for (let s = S.s0; s <= S.s1; s += 2) {
    const q = pointAt(c, s);
    if (ctx.g.wet(q.x, q.z, 0)) { wet0 = Math.min(wet0, s); wet1 = Math.max(wet1, s); }
  }
  if (!Number.isFinite(wet0)) { wet0 = S.s0; wet1 = S.s1; }
  const truss: [number, number][] = [];
  const piers: number[] = [];
  if (S.kind === 'truss' || S.kind === 'swing') {
    const a = Math.max(S.s0, wet0 - 6), b = Math.min(S.s1, wet1 + 6);
    const n = Math.max(1, Math.round((b - a) / 55));
    const l = (b - a) / n;
    for (let i = 0; i < n; i++) truss.push([a + i * l, a + (i + 1) * l]);
    for (let i = 0; i <= n; i++) piers.push(a + i * l);
    // approach girders on piers every 18 m
    for (let s = a - 18; s > S.s0 + 6; s -= 18) piers.push(s);
    for (let s = b + 18; s < S.s1 - 6; s += 18) piers.push(s);
  } else if (S.kind === 'girder') {
    const n = Math.max(1, Math.round((S.s1 - S.s0) / 18));
    for (let i = 1; i < n; i++) piers.push(S.s0 + ((S.s1 - S.s0) * i) / n);
  } else if (S.kind === 'viaduct') {
    const n = Math.max(1, Math.round((S.s1 - S.s0) / 30));
    for (let i = 0; i < n; i++) piers.push(S.s0 + ((S.s1 - S.s0) * (i + 0.5)) / n);
  } else if (S.kind === 'stone_arch') {
    const n = Math.max(1, Math.round((S.s1 - S.s0) / 14));
    for (let i = 1; i < n; i++) piers.push(S.s0 + ((S.s1 - S.s0) * i) / n);
  }
  L = { truss, wet0, wet1, piers };
  layouts.set(S, L);
  return L;
}

/** World point at arc s, offset o to the right, height y above the bed there. */
function at(c: RailPath, s: number, o: number, y: number): V3 {
  const q = pointAt(c, s);
  return [q.x - q.tz * o, q.y + y, q.z + q.tx * o];
}

/** Arc stations from a to b every `step` (global multiples), with both ends. */
function stationsOf(a: number, b: number, step: number): number[] {
  const out = [a];
  for (let s = Math.ceil(a / step) * step; s < b; s += step) if (s > a + 0.05) out.push(s);
  if (b - out[out.length - 1] > 0.02) out.push(b);
  return out;
}

const inChunk = (s: number, a: number, b: number) => s >= a && s < b;

export function buildSpan(ctx: BuildCtx, p: Piece): void {
  const S = ctx.plan.rail.spans[p.p!.span as number];
  const c = ctx.plan.rail.centres[S.centre];
  const a = p.p!.s0 as number, b = p.p!.s1 as number;
  const L = layoutOf(ctx, S, c);
  const W = S.double ? 2.3 : S.gauge < 1.2 ? 0.8 : 1;
  const lod = ctx.lod;
  const k = ctx.sink;
  const capY = -0.34; // underside of the deck stringers, relative to the bed line
  const inTruss = (s: number) => L.truss.some(([t0, t1]) => s >= t0 - 0.01 && s <= t1 + 0.01);
  const iron = S.kind === 'truss' || S.kind === 'swing' || S.kind === 'girder' || S.kind === 'viaduct';
  const ironCol = S.line.startsWith('ssp') ? COLORS.ironDark : COLORS.bridgeGreen;

  // ---------------------------------------------------------------- deck colliders (walkable)
  if (lod === 0) {
    for (let s = a; s < b; s += 4) {
      const s1 = Math.min(b, s + 4);
      const q = pointAt(c, (s + s1) / 2);
      ctx.col(q.x, q.y + TIE_TOP - 0.25, q.z, S.double ? 9 : 4.4, 0.5, s1 - s + 0.3, Math.atan2(q.tx, q.tz), 'floor', iron ? 'metal' : 'wood');
    }
  }

  // ---------------------------------------------------------------- abutments at the span ends
  for (const [end, dir] of [[S.s0, -1], [S.s1, 1]] as const) {
    if (!inChunk(end, a, b + (end === S.s1 ? 0.01 : 0))) continue;
    const q = pointAt(c, end);
    const yaw = Math.atan2(-q.tx, -q.tz);
    const g = Math.min(ctx.h(q.x, q.z), q.y - 1);
    const h = q.y + 0.1 - (g - 1.5);
    const cx = q.x + q.tx * dir * 1.6, cz = q.z + q.tz * dir * 1.6;
    const col = S.kind === 'timber_trestle' || S.kind === 'pile_trestle' ? COLORS.timberDark : COLORS.stone;
    if (lod === 2) k.box(cx, q.y + 0.1 - h / 2, cz, 5 * W, h, 3.2, yaw, col, 8);
    else {
      k.box(cx, q.y + 0.1 - h / 2, cz, 5.2 * W, h, 3.2, yaw, col, 8, shade(col, 0.08));
      if (lod === 0) ctx.col(cx, q.y + 0.1 - h / 2, cz, 5.2 * W, h, 3.2, yaw, 'wall', col === COLORS.stone ? 'stone' : 'wood');
    }
  }

  // ---------------------------------------------------------------- per-kind substructure
  const kindAt = (s: number): Span['kind'] => {
    if (S.kind === 'truss' || S.kind === 'swing') return inTruss(s) ? 'truss' : (S.height > 16 ? 'viaduct' : 'girder');
    return S.kind;
  };

  // continuous members along the chunk (stringers / girders / chords)
  const st = stationsOf(a, b, lod === 2 ? 10 : 2);
  for (let j = 0; j < st.length - 1; j++) {
    const s0 = st[j], s1 = st[j + 1];
    const kd = kindAt((s0 + s1) / 2);
    const qa = pointAt(c, s0), qb = pointAt(c, s1);
    if (kd === 'girder' || kd === 'viaduct' || kd === 'truss') {
      const D = kd === 'truss' ? 0.9 : kd === 'viaduct' ? 1.5 : 1.3;
      for (const o of [-1.05 * W, 1.05 * W]) {
        if (lod === 2) { rib(ctx, qa, qb, o + 0.2, capY, o + 0.2, capY - D, ironCol); continue; }
        rib(ctx, qa, qb, o + 0.2, capY, o + 0.2, capY - D, ironCol);
        rib(ctx, qa, qb, o - 0.2, capY - D, o - 0.2, capY, shade(ironCol, -0.1));
        rib(ctx, qa, qb, o + 0.2, capY - D, o - 0.2, capY - D, shade(ironCol, -0.3));
      }
    } else if (kd === 'stone_arch') {
      // deck slab with parapets
      const hw = 2.4 * W;
      rib(ctx, qa, qb, -hw, 0.18, hw, 0.18, COLORS.ballast);
      for (const sg of [-1, 1]) {
        const o = hw * sg;
        rib(ctx, qa, qb, o - 0.25, 0.95, o + 0.25, 0.95, shade(COLORS.stone, 0.1));
        rib(ctx, qa, qb, o + 0.25, 0.95, o + 0.25, -1.4, COLORS.stone);
        rib(ctx, qa, qb, o - 0.25, -1.4, o - 0.25, 0.95, COLORS.stone);
      }
    } else if (lod < 2) {
      // timber: outer stringers and a walkway plank line
      for (const o of [-1.0 * W, 1.0 * W]) {
        rib(ctx, qa, qb, o + 0.18, capY + 0.02, o + 0.18, capY - 0.3, COLORS.timberDark);
        rib(ctx, qa, qb, o - 0.18, capY - 0.3, o - 0.18, capY + 0.02, COLORS.timberDark);
      }
    } else {
      rib(ctx, qa, qb, 1.2 * W, 0.2, 1.2 * W, capY - 0.5, COLORS.timberDark);
      rib(ctx, qa, qb, -1.2 * W, capY - 0.5, -1.2 * W, 0.2, COLORS.timberDark);
    }
  }

  // discrete supports: bents, piers, towers, arches
  const kind0 = S.kind;
  if (kind0 === 'timber_trestle' || kind0 === 'pile_trestle' || ((kind0 === 'truss' || kind0 === 'swing') && S.height <= 16 && false)) {
    const step = kind0 === 'pile_trestle' ? 4.2 : 4.6;
    for (let s = Math.ceil((a - S.s0 - 2) / step) * step + S.s0 + 2; s < b; s += step) {
      if (s < a || s > S.s1 - 1.5) continue;
      if (lod === 2 && Math.round((s - S.s0) / step) % 3 !== 0) continue;
      if (kind0 === 'pile_trestle') pileBent(ctx, c, s, W, lod); else timberBent(ctx, c, s, W, lod);
    }
  } else {
    // approaches of truss bridges over dry land: timber bents when low, else girder piers
    for (const s of L.piers) {
      if (!inChunk(s, a, b)) continue;
      const kd = kindAt(s);
      if (kd === 'viaduct' && !(S.kind === 'truss' || S.kind === 'swing')) ironTower(ctx, c, s, W, lod, ironCol);
      else if (kd === 'stone_arch') stonePier(ctx, c, s, W, lod, 2.2, capY - 1.3);
      else stonePier(ctx, c, s, W, lod, 2.4, capY - (kd === 'truss' ? 0.9 : 1.3));
    }
    if (S.kind === 'stone_arch') stoneArches(ctx, c, S, L, a, b, W, lod);
    for (const [t0, t1] of L.truss) trussPanels(ctx, c, S, t0, t1, a, b, W, lod, ironCol, t0 === L.truss[0][0] ? S.name : null);
    if (S.kind === 'swing') {
      const mid = (L.truss[0][0] + L.truss[L.truss.length - 1][1]) / 2;
      if (inChunk(mid, a, b)) {
        const q = pointAt(c, mid);
        const g = ctx.h(q.x, q.z);
        k.prism(q.x, g - 1, q.z, 4.2 * W, q.y + capY - 1 - g + 1, 10, COLORS.stone, 4.2 * W);
      }
    }
  }
}

function timberBent(ctx: BuildCtx, c: RailPath, s: number, W: number, lod: number): void {
  const k = ctx.sink;
  const q = pointAt(c, s);
  const top = q.y - 0.34 - 0.3;
  const ground = (o: number) => ctx.h(q.x - q.tz * o, q.z + q.tx * o);
  const g0 = ground(0);
  const H = top - g0;
  if (H < 0.4) return;
  const spread = 1.35 * W + 0.17 * H;
  const P = (o: number, y: number): V3 => [q.x - q.tz * o, y, q.z + q.tx * o];
  const yaw = Math.atan2(-q.tx, -q.tz);
  const col = shade(COLORS.timber, ((Math.round(s) * 13) % 7 - 3) * 0.015);
  const w = lod === 2 ? 0.6 : 0.3;
  // cap beam
  k.box(q.x, top + 0.15, q.z, 3.4 * W, 0.3, 0.4, yaw, COLORS.timberDark, 0);
  const posts: [number, number][] = lod === 2 ? [[-1.35 * W, -spread], [1.35 * W, spread]]
    : [[-1.35 * W, -spread], [-0.6 * W, -0.6 * W], [0.6 * W, 0.6 * W], [1.35 * W, spread]];
  for (const [ot, ob] of posts) k.beam(P(ot, top), P(ob, ground(ob) - 0.3), w, w, col);
  if (lod === 2) return;
  // sill, girts and sway bracing every ~5.5 m
  k.beam(P(-spread - 0.3, ground(-spread) + 0.15), P(spread + 0.3, ground(spread) + 0.15), 0.3, 0.3, COLORS.timberDark);
  const levels = Math.max(1, Math.round(H / 5.5));
  let prevY = top, prevO = 1.35 * W;
  for (let i = 1; i <= levels; i++) {
    const y = top - (H * i) / levels;
    const o = 1.35 * W + (spread - 1.35 * W) * (i / levels);
    if (i < levels) k.beam(P(-o - 0.2, y), P(o + 0.2, y), 0.22, 0.22, col);
    if (lod === 0 || H > 8) {
      k.beam(P(-prevO, prevY), P(o, y), 0.14, 0.2, shade(col, -0.12));
      k.beam(P(prevO, prevY), P(-o, y), 0.14, 0.2, shade(col, -0.12));
    }
    prevY = y; prevO = o;
  }
  if (lod === 0) ctx.col(q.x, g0 + H / 2, q.z, spread * 2, H, 0.5, yaw, 'cover_high', 'wood');
}

function pileBent(ctx: BuildCtx, c: RailPath, s: number, W: number, lod: number): void {
  const k = ctx.sink;
  const q = pointAt(c, s);
  const top = q.y - 0.34 - 0.3;
  const yaw = Math.atan2(-q.tx, -q.tz);
  const P = (o: number, y: number): V3 => [q.x - q.tz * o, y, q.z + q.tx * o];
  const offs = lod === 2 ? [-1.4 * W, 1.4 * W] : [-1.5 * W, -0.5 * W, 0.5 * W, 1.5 * W];
  k.box(q.x, top + 0.15, q.z, 3.6 * W, 0.3, 0.4, yaw, COLORS.creosote, 0);
  let low = Infinity;
  for (const o of offs) {
    const g = ctx.h(q.x - q.tz * o, q.z + q.tx * o) - 0.6;
    low = Math.min(low, g);
    k.beam(P(o, top), P(o * 1.05, g), lod === 2 ? 0.5 : 0.3, lod === 2 ? 0.5 : 0.3, COLORS.creosote);
  }
  if (lod === 2 || top - low < 2.5) return;
  const w = ctx.g.water(q.x, q.z);
  const by = Number.isFinite(w) ? w + 0.4 : low + 1;
  k.beam(P(-1.8 * W, by), P(1.8 * W, by), 0.2, 0.25, shade(COLORS.creosote, 0.1));
  k.beam(P(-1.5 * W, top - 0.2), P(1.5 * W, by), 0.14, 0.2, shade(COLORS.creosote, 0.15));
}

function stonePier(ctx: BuildCtx, c: RailPath, s: number, W: number, lod: number, len: number, topRel: number): void {
  const k = ctx.sink;
  const q = pointAt(c, s);
  const top = q.y + topRel;
  const yaw = Math.atan2(-q.tx, -q.tz);
  let g = Infinity;
  for (const o of [-2 * W, 0, 2 * W]) g = Math.min(g, ctx.h(q.x - q.tz * o, q.z + q.tx * o));
  const H = top - g + 1.2;
  if (H < 0.5) return;
  const w = 3.8 * W;
  // pier with a cap and a battered footing
  k.box(q.x, top - H / 2, q.z, w, H, len, yaw, COLORS.stone, 8, shade(COLORS.stone, 0.1));
  if (lod < 2) {
    k.box(q.x, top + 0.15, q.z, w + 0.5, 0.3, len + 0.4, yaw, shade(COLORS.stone, 0.12), 8);
    const fh = Math.min(3, H * 0.25);
    k.box(q.x, g - 1.2 + fh / 2, q.z, w + 1.0, fh, len + 1.0, yaw, COLORS.stoneDark, 8);
    // cutwaters when standing in water
    if (ctx.g.wet(q.x, q.z, 0)) {
      for (const d of [-1, 1]) {
        const cx = q.x + q.tz * 0 + (-q.tz) * 0 + q.tx * 0, cz = q.z;
        void cx; void cz;
        const ox = -q.tz * (w / 2 + 0.6) * d, oz = q.tx * (w / 2 + 0.6) * d;
        k.prism(q.x + ox, g - 1.2, q.z + oz, len * 0.55, H - 1.5, 4, COLORS.stoneDark, len * 0.45, yaw + Math.PI / 4);
      }
    }
  }
  if (lod === 0) ctx.col(q.x, top - H / 2, q.z, w, H, len, yaw, 'wall', 'stone');
}

function ironTower(ctx: BuildCtx, c: RailPath, s: number, W: number, lod: number, col: number): void {
  const k = ctx.sink;
  for (const ds of [-4.5, 4.5]) {
    const q = pointAt(c, s + ds);
    const top = q.y - 0.34 - 1.5;
    const g0 = ctx.h(q.x, q.z);
    const H = top - g0;
    if (H < 1) continue;
    const spread = 1.4 * W + 0.1 * H;
    const P = (o: number, y: number): V3 => [q.x - q.tz * o, y, q.z + q.tx * o];
    const ground = (o: number) => ctx.h(q.x - q.tz * o, q.z + q.tx * o);
    const w = lod === 2 ? 0.7 : 0.35;
    k.beam(P(-1.4 * W, top), P(-spread, ground(-spread) - 0.5), w, w, col);
    k.beam(P(1.4 * W, top), P(spread, ground(spread) - 0.5), w, w, col);
    if (lod === 2) continue;
    k.box(q.x, top + 0.1, q.z, 3.4 * W, 0.25, 0.4, Math.atan2(-q.tx, -q.tz), col, 0);
    const levels = Math.max(1, Math.round(H / 7));
    let pY = top, pO = 1.4 * W;
    for (let i = 1; i <= levels; i++) {
      const y = top - (H * i) / levels;
      const o = 1.4 * W + (spread - 1.4 * W) * (i / levels);
      k.beam(P(-o, y), P(o, y), 0.18, 0.18, col);
      k.beam(P(-pO, pY), P(o, y), 0.08, 0.12, shade(col, -0.15));
      k.beam(P(pO, pY), P(-o, y), 0.08, 0.12, shade(col, -0.15));
      pY = y; pO = o;
    }
    // footings
    for (const o of [-spread, spread]) {
      const [fx, , fz] = P(o, 0);
      k.box(fx, ground(o) + 0.2, fz, 1.4, 1.2, 1.4, Math.atan2(-q.tx, -q.tz), COLORS.stoneDark, 8);
    }
    if (lod === 0) ctx.col(q.x, g0 + H / 2, q.z, spread * 2, H, 0.6, Math.atan2(-q.tx, -q.tz), 'cover_high', 'metal');
  }
  // longitudinal struts between the two bents
  if (lod === 0 || lod === 1) {
    const qa = pointAt(c, s - 4.5), qb = pointAt(c, s + 4.5);
    for (const sg of [-1, 1]) {
      const o = 1.6 * W * sg;
      for (const dy of [2.5, 9, 16]) {
        const ya = qa.y - 0.34 - 1.5 - dy, yb = qb.y - 0.34 - 1.5 - dy;
        if (ya < ctx.h(qa.x, qa.z) + 1) continue;
        k.beam([qa.x - qa.tz * o, ya, qa.z + qa.tx * o], [qb.x - qb.tz * o, yb, qb.z + qb.tx * o], 0.14, 0.14, col);
      }
    }
  }
}

function trussPanels(ctx: BuildCtx, c: RailPath, S: Span, t0: number, t1: number, a: number, b: number, _W: number, lod: number, col: number, name: string | null): void {
  const k = ctx.sink;
  const o = S.double ? 4.7 : S.gauge < 1.2 ? 2.0 : 2.5;
  const H = S.gauge < 1.2 ? 5 : 6.5;
  const yb = -0.34 - 0.5; // bottom chord, relative to the bed
  const n = Math.max(2, Math.round((t1 - t0) / 5.5));
  const pl = (t1 - t0) / n;
  const w = lod === 2 ? 0.7 : 0.32;
  for (let i = 0; i < n; i++) {
    const s0 = t0 + i * pl, s1 = s0 + pl;
    if (!inChunk(s0, a, b)) continue;
    const first = i === 0, last = i === n - 1;
    for (const sg of [-1, 1]) {
      const oo = o * sg;
      // bottom chord
      k.beam(at(c, s0, oo, yb), at(c, s1, oo, yb), w, w + 0.1, col);
      // top chord (end panels are the inclined end posts)
      if (first) k.beam(at(c, s0, oo, yb), at(c, s1, oo, yb + H), w + 0.06, w + 0.06, col);
      else if (last) k.beam(at(c, s0, oo, yb + H), at(c, s1, oo, yb), w + 0.06, w + 0.06, col);
      else k.beam(at(c, s0, oo, yb + H), at(c, s1, oo, yb + H), w + 0.06, w + 0.06, col);
      if (lod === 2) continue;
      // verticals and Pratt diagonals sloping down toward the middle
      if (!first) k.beam(at(c, s0, oo, yb), at(c, s0, oo, yb + H), 0.22, 0.22, shade(col, 0.05));
      if (!first && !last) {
        if (i < n / 2) k.beam(at(c, s0, oo, yb + H), at(c, s1, oo, yb), 0.12, 0.2, shade(col, -0.08));
        else k.beam(at(c, s0, oo, yb), at(c, s1, oo, yb + H), 0.12, 0.2, shade(col, -0.08));
      }
    }
    if (lod === 2) continue;
    // top lateral struts and the portal brace with the bridge's name
    if (!first) k.beam(at(c, s0, -o, yb + H), at(c, s0, o, yb + H), 0.2, 0.2, col);
    if (!first && !last && lod === 0) {
      k.beam(at(c, s0, -o, yb + H), at(c, s1, o, yb + H), 0.08, 0.08, shade(col, -0.2));
      k.beam(at(c, s0, o, yb + H), at(c, s1, -o, yb + H), 0.08, 0.08, shade(col, -0.2));
    }
    if (first || last) {
      const sp = first ? s1 : s0;
      const q = pointAt(c, sp);
      const yaw = Math.atan2(first ? q.tx : -q.tx, first ? q.tz : -q.tz);
      const [px, py, pz] = at(c, sp, 0, yb + H - 0.9);
      k.box(px, py, pz, o * 2, 0.9, 0.18, yaw, col, 0);
      if (name && first && lod === 0) {
        bakeText(k, [name.toUpperCase().replace(/\s*\(.*\)/, '')], { x: px, y: py, z: pz, yaw, h: 0.36, color: COLORS.paintCream, maxWidth: o * 2 - 0.4, at: [0, 0, -0.1] });
      }
    }
  }
}

function stoneArches(ctx: BuildCtx, c: RailPath, S: Span, Lay: Layout, a: number, b: number, W: number, lod: number): void {
  const k = ctx.sink;
  const edges = [S.s0, ...Lay.piers, S.s1];
  const hw = 2.4 * W;
  for (let i = 0; i < edges.length - 1; i++) {
    const e0 = edges[i] + (i === 0 ? 0 : 1.1), e1 = edges[i + 1] - (i === edges.length - 2 ? 0 : 1.1);
    const mid = (e0 + e1) / 2;
    if (!inChunk(mid, a, b)) continue;
    const R = (e1 - e0) / 2;
    const q = pointAt(c, mid);
    const yaw = Math.atan2(-q.tx, -q.tz);
    const spring = q.y - 1.4 - R;
    const segs = lod === 2 ? 4 : 8;
    for (let j = 0; j < segs; j++) {
      const a0 = Math.PI * (j / segs), a1 = Math.PI * ((j + 1) / segs);
      const sa = mid - Math.cos(a0) * R, sb = mid - Math.cos(a1) * R;
      const ya = spring + Math.sin(a0) * R, yb2 = spring + Math.sin(a1) * R;
      // arch ring block and the spandrel fill above it
      const pa = pointAt(c, sa), pb = pointAt(c, sb);
      const cx = (pa.x + pb.x) / 2, cz = (pa.z + pb.z) / 2;
      const yLow = Math.min(ya, yb2);
      const topY = q.y - 0.1;
      k.box(cx, (yLow + topY) / 2, cz, hw * 2, topY - yLow, Math.abs(sb - sa) + 0.05, yaw, COLORS.stone, 8);
      if (lod < 2) k.box(cx, yLow - 0.25, cz, hw * 2 + 0.1, 0.5, Math.abs(sb - sa) + 0.05, yaw, COLORS.stoneDark, 4);
    }
    // the ground under a short arch at the ends: fill from the spring down
    for (const e of [e0, e1]) {
      const qe = pointAt(c, e);
      const g = ctx.h(qe.x, qe.z);
      if (spring > g) k.box(qe.x, (spring + g - 1) / 2, qe.z, hw * 2, spring - g + 1, 2.2, yaw, COLORS.stone, 8);
    }
  }
}

// -------------------------------------------------------------------------------------------- tunnels

export function buildLid(ctx: BuildCtx, p: Piece): void {
  const t = ctx.plan.rail.tunnels[p.p!.tunnel as number];
  const c = ctx.plan.rail.centres[t.centre];
  const a = p.p!.s0 as number, b = p.p!.s1 as number;
  const lod = ctx.lod;
  const k = ctx.sink;
  const reg = ctx.g.terrain.regions[ctx.g.terrain.biomeIndex(p.x, p.z)].def.palette;
  const topCol = parseInt(reg.ground_alt.slice(1), 16), sideCol = parseInt(reg.steep.slice(1), 16);
  const E = t.double ? 40 : 36;
  const offs: number[] = [];
  const step = lod === 2 ? 12 : 4;
  for (let o = -E; o <= E + 0.01; o += step) offs.push(o);
  const bore = t.double ? 5.4 : 3.4;
  const st = stationsOf(a, b, lod === 2 ? 12 : 4);
  const rows = st.map((s) => {
    const q = pointAt(c, s);
    const hL = ctx.h(q.x - q.tz * -E, q.z + q.tx * -E), hR = ctx.h(q.x - q.tz * E, q.z + q.tx * E);
    return offs.map((o) => {
      const x = q.x - q.tz * o, z = q.z + q.tx * o;
      const h = Math.abs(o) >= E - 0.01 ? (o < 0 ? hL : hR) : ctx.h(x, z);
      const lin = hL + (hR - hL) * (o + E) / (2 * E);
      const top = Math.abs(o) >= E - 0.01 ? h : Math.max(lin, h + 0.15, q.y + 7.2);
      const bot = Math.abs(o) <= bore ? q.y + 6.2 : Math.max(Math.min(h - 0.3, top - 0.5), q.y + 6.2);
      return { x, z, top, bot };
    });
  });
  for (let j = 0; j < rows.length - 1; j++) {
    const A = rows[j], B = rows[j + 1];
    for (let i = 0; i < offs.length - 1; i++) {
      // top surface (walk -o -> +o at each station; rows go along +s)
      k.quad([A[i].x, A[i].top, A[i].z], [A[i + 1].x, A[i + 1].top, A[i + 1].z], [B[i + 1].x, B[i + 1].top, B[i + 1].z], [B[i].x, B[i].top, B[i].z], shade(topCol, ((i + j) % 3) * 0.03 - 0.03));
      if (lod < 2 && Math.abs(offs[i] + step / 2) < E - 4) {
        // underside, seen from the bore
        k.quad([A[i + 1].x, A[i + 1].bot, A[i + 1].z], [A[i].x, A[i].bot, A[i].z], [B[i].x, B[i].bot, B[i].z], [B[i + 1].x, B[i + 1].bot, B[i + 1].z], 0x3a3430);
      }
    }
  }
  // the rock face at the chunk ends where the tunnel starts or ends
  for (const [s, dir] of [[t.s0, -1], [t.s1, 1]] as const) {
    if (Math.abs(s - a) > 0.01 && Math.abs(s - b) > 0.01) continue;
    const R = Math.abs(s - a) < 0.01 ? rows[0] : rows[rows.length - 1];
    for (let i = 0; i < offs.length - 1; i++) {
      const lo0 = Math.min(R[i].bot, R[i].top), lo1 = Math.min(R[i + 1].bot, R[i + 1].top);
      const v: [V3, V3, V3, V3] = [[R[i].x, lo0, R[i].z], [R[i + 1].x, lo1, R[i + 1].z], [R[i + 1].x, R[i + 1].top, R[i + 1].z], [R[i].x, R[i].top, R[i].z]];
      if (dir < 0) k.quad(v[0], v[1], v[2], v[3], sideCol); else k.quad(v[1], v[0], v[3], v[2], sideCol);
    }
  }
  if (lod === 0) {
    for (let s = a; s < b; s += 8) {
      const q = pointAt(c, Math.min(b, s + 4));
      const row = rows[Math.min(rows.length - 1, Math.round((s + 4 - a) / 4))];
      let sum = 0, n = 0;
      for (let i = 0; i < offs.length; i++) if (Math.abs(offs[i]) < 18) { sum += row[i].top; n++; }
      const top = sum / Math.max(1, n);
      ctx.col(q.x, top - 1, q.z, 36, 2, 8.2, Math.atan2(q.tx, q.tz), 'floor', 'stone');
    }
  }
}

/** Stone portal with an arched bore, wing walls, the tunnel's name and a date stone. */
export function buildPortal(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const lod = ctx.lod;
  const dbl = !!p.p?.double;
  const yaw = p.yaw, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const y = ctx.y(p);
  // local -> world: X across, Z into the tunnel (front faces -Z, out)
  const L = (lx: number, ly: number, lz: number): V3 => [p.x + lx * cs + lz * sn, y + ly, p.z - lx * sn + lz * cs];
  const box = (lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, col: number, skip = 8) => {
    const [wx, wy, wz] = L(lx, ly, lz);
    k.box(wx, wy, wz, sx, sy, sz, yaw, col, skip, shade(col, 0.08));
  };
  const bore = dbl ? 5.2 : 3.0;
  const Wp = dbl ? 11 : 8.5;
  const Ht = 10;
  const col = COLORS.stone;
  // piers either side of the bore, the lintel over it and a stepped arch
  box(-(bore + (Wp - bore) / 2), Ht / 2 - 1, 0.8, Wp - bore, Ht, 1.6, col);
  box(bore + (Wp - bore) / 2, Ht / 2 - 1, 0.8, Wp - bore, Ht, 1.6, col);
  box(0, 7.6, 0.8, bore * 2 + 0.1, Ht - 7.6 + 1.4, 1.6, col);
  if (lod < 2) {
    for (let i = 0; i < 4; i++) {
      const w = bore * (1 - (i + 1) * 0.22);
      box(-(bore - w / 2) + 0.0, 5.4 + i * 0.55 + 0.27, 0.8, bore - w, 0.55, 1.6, col);
      box(bore - w / 2, 5.4 + i * 0.55 + 0.27, 0.8, bore - w, 0.55, 1.6, col);
    }
    // voussoir ring, keystone, coping and wing walls splaying outward
    box(0, 7.75, -0.05, 1.0, 1.0, 0.3, shade(col, 0.15));
    box(0, Ht - 0.8, -0.1, Wp * 2 + 0.4, 0.4, 2.0, shade(col, 0.12), 0);
    for (const sgn of [-1, 1]) {
      const [wx, wy, wz] = L(sgn * (Wp + 2.6), Ht / 2 - 2, -3.2);
      k.box(wx, wy, wz, 1.2, Ht - 2, 7, yaw - sgn * 0.45, shade(col, -0.05), 8);
    }
    // the dark throat
    for (const sgn of [-1, 1]) box(sgn * (bore - 0.05), 3, 4, 0.1, 6.4, 6, 0x2c2622);
    box(0, 6.25, 4, bore * 2, 0.1, 6, 0x2c2622);
    // name board
    if (lod === 0) {
      const [nx, ny, nz] = L(0, 8.9, -0.12);
      k.box(nx, ny, nz + 0, Math.min(Wp * 1.6, 9), 0.8, 0.12, yaw, COLORS.paintCream, 8);
      bakeText(k, [p.text?.[0] ?? 'TUNNEL'], { x: nx, y: ny, z: nz, yaw, h: 0.42, color: COLORS.ink, maxWidth: Math.min(Wp * 1.6, 9) - 0.5, at: [0, 0, -0.07] });
      const [dx, dy, dz] = L(0, 7.75, -0.22);
      bakeText(k, ['1883'], { x: dx, y: dy, z: dz, yaw, h: 0.26, color: COLORS.ink, maxWidth: 0.9 });
      ctx.col(...L(-(bore + (Wp - bore) / 2), Ht / 2 - 1, 0.8), Wp - bore, Ht, 1.6, yaw, 'wall', 'stone');
      ctx.col(...L(bore + (Wp - bore) / 2, Ht / 2 - 1, 0.8), Wp - bore, Ht, 1.6, yaw, 'wall', 'stone');
    }
  }
}

/** Timber cribbing: horizontal logs stacked along local X, front face toward -Z (the track). */
export function buildCrib(ctx: BuildCtx, p: Piece): void {
  const k = ctx.sink;
  const len = (p.p?.len as number) ?? 4.6;
  const h = (p.p?.h as number) ?? 2;
  const y = ctx.y(p);
  const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw);
  const lean = p.kind === 'crib' ? 0.25 : 0.12;
  const courses = Math.max(1, Math.round(h / 0.32));
  const lod = ctx.lod;
  for (let i = 0; i < courses; i++) {
    if (lod === 1 && i % 2) continue;
    const yy = y + 0.16 + i * 0.32;
    const back = i * 0.32 * lean;
    const cx = p.x + back * sn, cz = p.z + back * cs;
    k.box(cx, yy, cz, len + 0.1, 0.3, 0.32, p.yaw, shade(COLORS.timberGrey, (i % 3) * 0.04 - 0.05), 8);
    if (lod === 0 && i % 2 === 1) {
      for (const lx of [-len / 2 + 0.4, 0, len / 2 - 0.4]) {
        const hx = cx + lx * cs + 0.5 * sn, hz = cz - lx * sn + 0.5 * cs;
        k.box(hx, yy + 0.02, hz, 0.26, 0.26, 1.3, p.yaw, COLORS.timberDark, 8);
      }
    }
  }
  if (lod === 0) ctx.col(p.x + (h * lean / 2) * sn, y + h / 2, p.z + (h * lean / 2) * cs, len, h, 0.6, p.yaw, 'cover_high', 'wood');
}
