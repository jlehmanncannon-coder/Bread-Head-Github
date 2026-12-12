/**
 * Off-mesh links found while building a tile (ai.md d.5): doors, stairs, ladders, vaults, jump-downs, windows,
 * fords and bridges. Explicit links are graph edges for the planner; door, stairs, ford and bridge links are
 * annotations over walkable cells that tell the AI what it is walking through.
 */
import { NavFlag, type NavLinkKind } from './config';
import type { NavAnchor, NavTileContents } from './ports';
import type { NavLink, NavLinkExec, P3 } from './types';
import { DIR_X, DIR_Z, NO_CON, cellAt, spanY } from './tile';
import { T_COVER_LOW, T_DOOR, T_LADDER, T_WINDOW, type BuildContext, type PrepBox } from './tileBuild';
import { datan2 } from './detmath';

export function buildLinks(ctx: BuildContext, contents: NavTileContents): NavLink[] {
  const links: NavLink[] = [];
  const t = ctx.tile;
  const cfg = ctx.cfg;
  const P = ctx.profiles.length;
  const FOOT = 1;
  const allMask = (1 << P) - 1;
  const cellOf = ctx.spanCellOf;
  const add = (
    kind: NavLinkKind,
    sa: number,
    sb: number,
    a: P3,
    b: P3,
    cost_s: number,
    profileMask: number,
    oneWay: boolean,
    explicit: boolean,
    exec: NavLinkExec,
  ) => {
    links.push({ id: links.length, kind, a, b, spanA: sa, spanB: sb, cost_s, profileMask, oneWay, explicit, exec });
  };
  const pos = (s: number): P3 => {
    const c = cellOf[s]!;
    return { x: t.originX + ((c % t.n) + 0.5) * t.cell_m, y: spanY(t, s), z: t.originZ + (((c / t.n) | 0) + 0.5) * t.cell_m };
  };

  /** Nearest walkable span (for `bit`) to a point, within `radius` m horizontally and `maxDy` vertically. */
  const findSpan = (x: number, y: number, z: number, bit: number, radius: number, maxDy: number, below = false): number => {
    const r = Math.max(0, Math.ceil(radius / t.cell_m));
    const ci = Math.floor((x - t.originX) / t.cell_m);
    const cj = Math.floor((z - t.originZ) / t.cell_m);
    let best = -1;
    let bestD = Infinity;
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        const i = ci + di;
        const j = cj + dj;
        if (i < 0 || j < 0 || i >= t.n || j >= t.n) continue;
        const qx = t.originX + (i + 0.5) * t.cell_m - x;
        const qz = t.originZ + (j + 0.5) * t.cell_m - z;
        const dh2 = qx * qx + qz * qz;
        if (dh2 > radius * radius + 1e-9 && !(di === 0 && dj === 0)) continue;
        for (let s = j * t.n + i; ; ) {
          if (t.pmask[s]! & bit) {
            const dy = spanY(t, s) - y;
            if (Math.abs(dy) <= maxDy && (!below || dy <= 0.05)) {
              const d = dh2 + dy * dy * 4;
              if (d < bestD) {
                bestD = d;
                best = s;
              }
            }
          }
          s = t.next[s]!;
          if (!s) break;
        }
      }
    }
    return best;
  };
  const inTile = (x: number, z: number) => cellAt(t, x, z) >= 0;
  const axes = (b: PrepBox) => {
    // local x axis in world = (cos, -sin), local z axis = (sin, cos); thin axis is the normal
    const thinX = b.hx <= b.hz;
    const nx = thinX ? b.cos : b.sin;
    const nz = thinX ? -b.sin : b.cos;
    const half = thinX ? b.hx : b.hz;
    const len = thinX ? b.hz * 2 : b.hx * 2;
    return { nx, nz, ux: -nz, uz: nx, half, len };
  };
  const groundAt = (x: number, z: number) => {
    const c = cellAt(t, x, z);
    return c >= 0 ? ctx.terrain[c]! : 0;
  };

  // --- doors (annotations; door cells are walkable with a time cost when closed) ---
  for (let d = 0; d < ctx.doorBoxes.length; d++) {
    const b = ctx.doorBoxes[d]!;
    const spans: number[] = [];
    for (let s = 0; s < t.spanCount; s++) if (ctx.spanDoor[s] === d) spans.push(s);
    const ax = axes(b);
    const y = b.bottom;
    const off = ax.half + 0.6;
    const sa = findSpan(b.cx + ax.nx * off, y, b.cz + ax.nz * off, FOOT, 0.6, 0.6);
    const sb = findSpan(b.cx - ax.nx * off, y, b.cz - ax.nz * off, FOOT, 0.6, 0.6);
    const state = b.src.doorState ?? 'closed';
    add(
      'door',
      sa,
      sb,
      sa >= 0 ? pos(sa) : { x: b.cx + ax.nx * off, y, z: b.cz + ax.nz * off },
      sb >= 0 ? pos(sb) : { x: b.cx - ax.nx * off, y, z: b.cz - ax.nz * off },
      state === 'closed' ? cfg.doorClosed_s : 0,
      FOOT,
      false,
      false,
      { kind: 'door', doorId: ctx.doorIds[d]!, state, width_m: ax.len, normalX: ax.nx, normalZ: ax.nz, spans },
    );
  }
  // door anchors without a door collider: open doorways
  for (const a of contents.anchors) {
    if (!/^door(_|$)/.test(a.name) || !inTile(a.x, a.z)) continue;
    if (ctx.doorBoxes.some((b) => Math.hypot(b.cx - a.x, b.cz - a.z) < 1.2)) continue;
    const fx = -dsinA(a.yaw);
    const fz = -dcosA(a.yaw);
    const sa = findSpan(a.x + fx * 0.4, a.y, a.z + fz * 0.4, FOOT, 0.7, 0.6);
    const sb = findSpan(a.x - fx * 1.0, a.y, a.z - fz * 1.0, FOOT, 0.7, 0.6);
    if (sa < 0 || sb < 0) continue;
    add('door', sa, sb, pos(sa), pos(sb), 0, FOOT, false, false, {
      kind: 'door',
      doorId: `${a.owner}:${a.name}`,
      state: a.name === 'door_locked' ? 'locked' : 'open',
      width_m: a.width_m ?? 1,
      normalX: fx,
      normalZ: fz,
      spans: [],
    });
  }

  // --- run anchors (stairs_N_bottom/top, ladder_N_bottom/top) ---
  const runs = new Map<string, { kind: 'stairs' | 'ladder'; bottom?: NavAnchor; top?: NavAnchor }>();
  for (const a of contents.anchors) {
    const m = /^(stairs|ladder)_(\d+)_(bottom|top)$/.exec(a.name);
    if (!m) continue;
    const key = `${a.owner}|${m[1]}_${m[2]}`;
    const r = runs.get(key) ?? { kind: m[1] as 'stairs' | 'ladder' };
    if (m[3] === 'bottom') r.bottom = a;
    else r.top = a;
    runs.set(key, r);
  }
  const ladderEnds: P3[] = [];
  const footRegion = (s: number) => t.region[s]!; // profile 0 block
  for (const key of [...runs.keys()].sort()) {
    const r = runs.get(key)!;
    if (!r.bottom || !r.top || !inTile(r.bottom.x, r.bottom.z) || !inTile(r.top.x, r.top.z)) continue;
    const sb = findSpan(r.bottom.x, r.bottom.y, r.bottom.z, FOOT, 1.0, 0.7);
    const st = findSpan(r.top.x, r.top.y, r.top.z, FOOT, 1.0, 0.7);
    if (sb < 0 || st < 0 || sb === st) continue;
    const pb = pos(sb);
    const pt = pos(st);
    const climb = pt.y - pb.y;
    if (r.kind === 'ladder') {
      add('ladder', sb, st, pb, pt, Math.abs(climb) / cfg.ladderClimb_mps + 1, FOOT, false, true, {
        kind: 'ladder',
        climb_m: climb,
        faceYaw: r.bottom.yaw,
        rate_mps: cfg.ladderClimb_mps,
      });
      ladderEnds.push(pb, pt);
    } else {
      const runLen = Math.hypot(pt.x - pb.x, pt.z - pb.z);
      const walked = footRegion(sb) !== 0 && footRegion(sb) === footRegion(st);
      add('stairs', sb, st, pb, pt, ((runLen + Math.abs(climb)) * cfg.stairsMult) / 1.5, FOOT, false, !walked, {
        kind: 'stairs',
        rise_m: climb,
        run_m: runLen,
      });
    }
  }

  // --- stairs from 'stairs' collider steps (annotation: walked over cells) ---
  {
    const seen = new Uint8Array(t.spanCount);
    const stack: number[] = [];
    for (let s0 = 0; s0 < t.spanCount; s0++) {
      if (seen[s0] || !(t.flags[s0]! & NavFlag.Stairs) || !(t.flags[s0]! & NavFlag.Walkable)) continue;
      let lo = s0;
      let hi = s0;
      stack.length = 0;
      stack.push(s0);
      seen[s0] = 1;
      while (stack.length) {
        const s = stack.pop()!;
        if (t.h[s]! < t.h[lo]! || (t.h[s] === t.h[lo] && s < lo)) lo = s;
        if (t.h[s]! > t.h[hi]! || (t.h[s] === t.h[hi] && s < hi)) hi = s;
        const c = cellOf[s]!;
        for (let d = 0; d < 4; d++) {
          const l = (t.con[s]! >> (d * 3)) & 7;
          if (l === NO_CON) continue;
          const i = (c % t.n) + DIR_X[d]!;
          const j = ((c / t.n) | 0) + DIR_Z[d]!;
          if (i < 0 || j < 0 || i >= t.n || j >= t.n) continue;
          let k = j * t.n + i;
          for (let q = 0; q < l; q++) k = t.next[k]!;
          if (!seen[k] && t.flags[k]! & NavFlag.Stairs && t.flags[k]! & NavFlag.Walkable) {
            seen[k] = 1;
            stack.push(k);
          }
        }
      }
      const rise = (t.h[hi]! - t.h[lo]!) / 100;
      if (rise < 0.6) continue;
      const pl = pos(lo);
      const ph = pos(hi);
      if (links.some((l) => l.kind === 'stairs' && Math.hypot(l.a.x - pl.x, l.a.z - pl.z) < 1.5 && Math.abs(l.a.y - pl.y) < 0.5)) continue;
      add('stairs', lo, hi, pl, ph, ((Math.hypot(ph.x - pl.x, ph.z - pl.z) + rise) * cfg.stairsMult) / 1.5, FOOT, false, false, {
        kind: 'stairs',
        rise_m: rise,
        run_m: Math.hypot(ph.x - pl.x, ph.z - pl.z),
      });
    }
  }

  // --- ladder colliders (and over-tall 'stairs' boxes) without run anchors ---
  for (const b of ctx.boxes) {
    if (b.tag !== T_LADDER) continue;
    if (!inTile(b.cx, b.cz)) continue;
    if (ladderEnds.some((p) => Math.hypot(p.x - b.cx, p.z - b.cz) < 1.6)) continue;
    const ax = axes(b);
    const off = ax.half + 0.45;
    let best: { sb: number; st: number } | null = null;
    for (const sgn of [1, -1]) {
      const bx = b.cx + ax.nx * off * sgn;
      const bz = b.cz + ax.nz * off * sgn;
      const sb = findSpan(bx, Math.max(b.bottom, groundAt(bx, bz)), bz, FOOT, 0.6, 0.6);
      if (sb < 0) continue;
      // top: a surface near the box top on either side or just over it
      let st = -1;
      for (const s2 of [-sgn, 0, sgn]) {
        st = findSpan(b.cx + ax.nx * (ax.half + 0.5) * s2, b.top, b.cz + ax.nz * (ax.half + 0.5) * s2, FOOT, 1.0, 0.9);
        if (st >= 0 && spanY(t, st) - spanY(t, sb) > 1.2) break;
        st = -1;
      }
      if (st >= 0) {
        best = { sb, st };
        break;
      }
    }
    if (!best) continue;
    const pb = pos(best.sb);
    const pt = pos(best.st);
    add('ladder', best.sb, best.st, pb, pt, (pt.y - pb.y) / cfg.ladderClimb_mps + 1, FOOT, false, true, {
      kind: 'ladder',
      climb_m: pt.y - pb.y,
      faceYaw: datan2(-ax.nx, -ax.nz),
      rate_mps: cfg.ladderClimb_mps,
    });
    ladderEnds.push(pb, pt);
  }
  // plain 'ladder' anchors (at the foot) and 'roof_access' anchors (at the top)
  for (const a of contents.anchors) {
    if ((a.name !== 'ladder' && a.name !== 'roof_access') || !inTile(a.x, a.z)) continue;
    if (ladderEnds.some((p) => Math.hypot(p.x - a.x, p.z - a.z) < 1.6 && Math.abs(p.y - a.y) < 1.0)) continue;
    let sb = -1;
    let st = -1;
    if (a.name === 'ladder') {
      sb = findSpan(a.x, a.y, a.z, FOOT, 1.0, 0.7);
      if (sb < 0) continue;
      // highest walkable span within 1.5 m, at least 1.5 m above
      st = highestAbove(t, cellOf, a.x, a.z, spanY(t, sb) + 1.5, 1.5);
    } else {
      st = findSpan(a.x, a.y, a.z, FOOT, 1.0, 0.7);
      if (st < 0) continue;
      sb = highestBelow(t, a.x, a.z, spanY(t, st) - 1.5, 1.5);
    }
    if (sb < 0 || st < 0) continue;
    const pb = pos(sb);
    const pt = pos(st);
    add('ladder', sb, st, pb, pt, (pt.y - pb.y) / cfg.ladderClimb_mps + 1, FOOT, false, true, {
      kind: 'ladder',
      climb_m: pt.y - pb.y,
      faceYaw: a.yaw,
      rate_mps: cfg.ladderClimb_mps,
    });
    ladderEnds.push(pb, pt);
  }

  // --- vaults over low cover (fences, crates, low walls) ---
  for (const b of ctx.boxes) {
    if (b.tag !== T_COVER_LOW) continue;
    const ax = axes(b);
    if (ax.half * 2 > cfg.vaultMaxDepth_m) continue;
    const g = groundAt(b.cx, b.cz);
    if (b.top - g > cfg.vaultMaxHeight_m || b.top - g < 0.45) continue;
    const count = Math.max(1, Math.floor((ax.len - 0.7) / 1.0) + 1);
    for (let k = 0; k < count; k++) {
      const along = count === 1 ? 0 : -((count - 1) * 1.0) / 2 + k * 1.0;
      const px = b.cx + ax.ux * along;
      const pz = b.cz + ax.uz * along;
      const off = ax.half + 0.5;
      const xa = px + ax.nx * off;
      const za = pz + ax.nz * off;
      const xb = px - ax.nx * off;
      const zb = pz - ax.nz * off;
      if (!inTile(xa, za) || !inTile(xb, zb)) continue;
      const sa = findSpan(xa, groundAt(xa, za), za, FOOT, 0.45, 0.5);
      const sb = findSpan(xb, groundAt(xb, zb), zb, FOOT, 0.45, 0.5);
      if (sa < 0 || sb < 0 || sa === sb) continue;
      add('vault', sa, sb, pos(sa), pos(sb), cfg.vault_s, FOOT, false, true, { kind: 'vault', height_m: b.top - g, depth_m: ax.half * 2 });
    }
  }

  // --- windows (climb through) ---
  for (const b of ctx.boxes) {
    if (b.tag !== T_WINDOW) continue;
    const ax = axes(b);
    const off = ax.half + 0.5;
    const xa = b.cx + ax.nx * off;
    const za = b.cz + ax.nz * off;
    const xb = b.cx - ax.nx * off;
    const zb = b.cz - ax.nz * off;
    if (!inTile(xa, za) || !inTile(xb, zb)) continue;
    const sa = findSpan(xa, b.bottom, za, FOOT, 0.5, 1.2, true);
    const sb = findSpan(xb, b.bottom, zb, FOOT, 0.5, 1.2, true);
    if (sa < 0 || sb < 0) continue;
    const sill = b.bottom - Math.max(spanY(t, sa), spanY(t, sb));
    if (sill > 1.2) continue;
    add('window', sa, sb, pos(sa), pos(sb), cfg.window_s, FOOT, false, true, { kind: 'window', sill_m: Math.max(0, sill) });
  }

  // --- jump-downs: ledge edges with a drop of 0.45 to 3.5 m (one-way) ---
  {
    const accepted: { x: number; z: number; d: number }[] = [];
    const n = t.n;
    for (let s = 0; s < t.spanCount; s++) {
      if (!(t.pmask[s]! & FOOT) || t.flags[s]! & (NavFlag.Wade | NavFlag.Swim)) continue;
      const c = cellOf[s]!;
      const i = c % n;
      const j = (c / n) | 0;
      const ys = spanY(t, s);
      for (let d = 0; d < 4; d++) {
        const ni = i + DIR_X[d]!;
        const nj = j + DIR_Z[d]!;
        if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
        const l = (t.con[s]! >> (d * 3)) & 7;
        if (l !== NO_CON) {
          let k = nj * n + ni;
          for (let q = 0; q < l; q++) k = t.next[k]!;
          if (t.pmask[k]! & FOOT) continue; // walkable neighbour: not an edge
        }
        // landing: highest foot-walkable span in the neighbour cell (or the one beyond) below the ledge
        let land = -1;
        for (let reach = 1; reach <= 2 && land < 0; reach++) {
          const li = i + DIR_X[d]! * reach;
          const lj = j + DIR_Z[d]! * reach;
          if (li < 0 || lj < 0 || li >= n || lj >= n) break;
          for (let k = lj * n + li; ; ) {
            const drop = ys - spanY(t, k);
            if (t.pmask[k]! & FOOT && drop > 0.45 && drop <= cfg.jumpDownMax_m && ctx.ceil[k]! >= drop + 1.0) land = k;
            k = t.next[k]!;
            if (!k) break;
          }
          if (reach === 1 && land < 0) {
            // the neighbour column must be open above the ledge to reach the far cell
            const k0 = nj * n + ni;
            if (spanY(t, k0) > ys - 0.45 || ctx.ceil[k0]! < ys - spanY(t, k0) + 1.0) break;
          }
        }
        if (land < 0) continue;
        const p = pos(s);
        if (accepted.some((q) => q.d === d && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 4)) continue;
        accepted.push({ x: p.x, z: p.z, d });
        const pl = pos(land);
        add('jump_down', s, land, p, pl, cfg.jumpDown_s, FOOT, true, true, { kind: 'jump_down', drop_m: p.y - pl.y });
      }
    }
  }

  // --- fords and bridges from world.json road_crossings ---
  for (const cr of contents.crossings) {
    if (!inTile(cr.x, cr.z)) continue;
    const dl = Math.hypot(cr.dirX, cr.dirZ) || 1;
    const dx = cr.dirX / dl;
    const dz = cr.dirZ / dl;
    if (cr.kind === 'ford') {
      const ends: number[] = [];
      for (const sgn of [-1, 1]) {
        let found = -1;
        for (let r = 0.5; r <= cr.riverWidth_m / 2 + 20 && found < 0; r += t.cell_m) {
          const x = cr.x + dx * r * sgn;
          const z = cr.z + dz * r * sgn;
          if (!inTile(x, z)) break;
          const c = cellAt(t, x, z);
          const s = c;
          if (t.pmask[s]! & FOOT && t.water[s]! < cfg.wadeMin_m * 10) found = s;
        }
        ends.push(found);
      }
      if (ends[0]! < 0 || ends[1]! < 0) continue;
      let mask = 0;
      for (let p = 0; p < P; p++) if (ctx.profiles[p]!.maxWade_m >= Math.min(cr.depth_m, 1.19)) mask |= 1 << p;
      add('ford', ends[0]!, ends[1]!, pos(ends[0]!), pos(ends[1]!), 0, mask, false, false, {
        kind: 'ford',
        depth_m: cr.depth_m,
        width_m: cr.riverWidth_m,
        ...(cr.name ? { name: cr.name } : {}),
      });
    } else if (cr.kind === 'bridge') {
      const ends: number[] = [];
      for (const sgn of [-1, 1]) {
        let found = -1;
        let last = -1;
        for (let r = 0; r <= cr.riverWidth_m / 2 + 30; r += t.cell_m) {
          const x = cr.x + dx * r * sgn;
          const z = cr.z + dz * r * sgn;
          if (!inTile(x, z)) break;
          const c = cellAt(t, x, z);
          // the highest walkable span in the column (the deck)
          let top = -1;
          for (let s = c; ; ) {
            if (t.pmask[s]! & FOOT) top = s;
            s = t.next[s]!;
            if (!s) break;
          }
          if (top < 0) continue;
          last = top;
          if (!(t.flags[top]! & (NavFlag.Bridge | NavFlag.Wade | NavFlag.Swim)) && r > cr.riverWidth_m / 2) {
            found = top;
            break;
          }
        }
        ends.push(found >= 0 ? found : last);
      }
      if (ends[0]! < 0 || ends[1]! < 0) continue;
      const pa = pos(ends[0]!);
      const pb = pos(ends[1]!);
      add('bridge', ends[0]!, ends[1]!, pa, pb, 0, allMask, false, false, {
        kind: 'bridge',
        length_m: Math.hypot(pb.x - pa.x, pb.z - pa.z),
        ...(cr.name ? { name: cr.name } : {}),
        chokepoint: true,
      });
    }
  }
  return links;
}

function dsinA(a: number): number {
  return dsinImpl(a);
}
function dcosA(a: number): number {
  return dcosImpl(a);
}
import { dcos as dcosImpl, dsin as dsinImpl } from './detmath';
import type { NavTileData } from './types';

function highestAbove(t: NavTileData, _cellOf: Int32Array, x: number, z: number, minY: number, radius: number): number {
  let best = -1;
  let bestY = -Infinity;
  const r = Math.ceil(radius / t.cell_m);
  const c0 = cellAt(t, x, z);
  if (c0 < 0) return -1;
  const ci = c0 % t.n;
  const cj = (c0 / t.n) | 0;
  for (let dj = -r; dj <= r; dj++)
    for (let di = -r; di <= r; di++) {
      const i = ci + di;
      const j = cj + dj;
      if (i < 0 || j < 0 || i >= t.n || j >= t.n) continue;
      for (let s = j * t.n + i; ; ) {
        const y = spanY(t, s);
        if (t.pmask[s]! & 1 && y >= minY && y > bestY) {
          bestY = y;
          best = s;
        }
        s = t.next[s]!;
        if (!s) break;
      }
    }
  return best;
}

function highestBelow(t: NavTileData, x: number, z: number, maxY: number, radius: number): number {
  let best = -1;
  let bestY = -Infinity;
  const r = Math.ceil(radius / t.cell_m);
  const c0 = cellAt(t, x, z);
  if (c0 < 0) return -1;
  const ci = c0 % t.n;
  const cj = (c0 / t.n) | 0;
  for (let dj = -r; dj <= r; dj++)
    for (let di = -r; di <= r; di++) {
      const i = ci + di;
      const j = cj + dj;
      if (i < 0 || j < 0 || i >= t.n || j >= t.n) continue;
      for (let s = j * t.n + i; ; ) {
        const y = spanY(t, s);
        if (t.pmask[s]! & 1 && y <= maxY && y > bestY) {
          bestY = y;
          best = s;
        }
        s = t.next[s]!;
        if (!s) break;
      }
    }
  return best;
}

export { T_DOOR };
