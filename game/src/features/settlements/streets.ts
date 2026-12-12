/**
 * Street surfaces: each street is a ribbon draped on the terrain (dirt with wheel ruts, boards,
 * cobbles), merged into one mesh per settlement. City streetcar rails are inlaid as two dark strips.
 * Also the street graph published through the API.
 */
import * as THREE from 'three';
import { arcLengths, closestOnPolyline, hash01, pointAt, resample, segDist, type Vec2 } from './geom';
import type { SettlementPlan, StreetPlan } from './types';

const SURFACE: Record<StreetPlan['surface'], [number, number]> = {
  dirt: [0xa88a5e, 0x8e7450], gravel: [0xa49a86, 0x8c8474], cobble: [0x8e8478, 0x7a7068], boards: [0x9a7a52, 0x7a5e3e], grass: [0x8fa05a, 0x7a8c4c],
};

export function buildStreetMesh(plan: SettlementPlan, height: (x: number, z: number) => number, origin: Vec2, extra: { pts: Vec2[]; width: number; color: number }[] = []): THREE.Mesh | null {
  const pos: number[] = [], col: number[] = [], nor: number[] = [];
  const c = new THREE.Color();
  const push = (x: number, y: number, z: number, color: number) => { pos.push(x - origin[0], y, z - origin[1]); c.setHex(color); col.push(c.r, c.g, c.b); nor.push(0, 1, 0); };
  const ribbon = (pts: Vec2[], width: number, colors: [number, number], lift: number, seed: string, ruts: boolean) => {
    const P = resample(pts, 3);
    if (P.length < 2) return;
    const arc = arcLengths(P);
    for (let i = 1; i < P.length; i++) {
      const a = pointAt(P, arc, arc[i - 1]!), b = pointAt(P, arc, arc[i]!);
      const na: Vec2 = [a.t[1], -a.t[0]], nb: Vec2 = [b.t[1], -b.t[0]];
      // three strips across: edge, middle (ruts), edge
      const cuts = ruts ? [-0.5, -0.22, -0.12, 0.12, 0.22, 0.5] : [-0.5, 0.5];
      for (let k = 1; k < cuts.length; k++) {
        const u0 = cuts[k - 1]! * width, u1 = cuts[k]! * width;
        const rut = ruts && (k === 2 || k === 4);
        const tone = hash01(seed, i, k) < 0.5 ? colors[0] : mix(colors[0], colors[1], 0.35);
        const color = rut ? colors[1] : tone;
        const q = [
          [a.p[0] + na[0] * u0, a.p[1] + na[1] * u0], [a.p[0] + na[0] * u1, a.p[1] + na[1] * u1],
          [b.p[0] + nb[0] * u1, b.p[1] + nb[1] * u1], [b.p[0] + nb[0] * u0, b.p[1] + nb[1] * u0],
        ];
        const y = q.map(([x, z]) => height(x!, z!) + lift);
        // two triangles, counter-clockwise seen from above
        push(q[0]![0]!, y[0]!, q[0]![1]!, color); push(q[2]![0]!, y[2]!, q[2]![1]!, color); push(q[1]![0]!, y[1]!, q[1]![1]!, color);
        push(q[0]![0]!, y[0]!, q[0]![1]!, color); push(q[3]![0]!, y[3]!, q[3]![1]!, color); push(q[2]![0]!, y[2]!, q[2]![1]!, color);
      }
    }
  };
  // widest first so narrow lanes draw over them
  const sorted = plan.streets.slice().sort((a, b) => b.width - a.width);
  for (const st of sorted) {
    const lift = st.kind === 'path' ? 0.07 : st.kind === 'main' || st.kind === 'avenue' ? 0.05 : 0.06;
    ribbon(st.pts, st.width, SURFACE[st.surface] ?? SURFACE.dirt, lift, st.id, st.width >= 9 && st.surface === 'dirt');
  }
  for (const e of extra) ribbon(e.pts, e.width, [e.color, e.color], 0.09, 'x', false);
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  const mat = streetMaterial();
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = `streets_${plan.id}`;
  mesh.position.set(origin[0], 0, origin[1]);
  mesh.receiveShadow = true;
  return mesh;
}

let mat: THREE.Material | null = null;
function streetMaterial(): THREE.Material {
  if (!mat) mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return mat;
}

function mix(a: number, b: number, t: number): number {
  const f = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
}

/** Streetcar rails as two strips either side of the loop's centre line. */
export function railStrips(pts: Vec2[], gauge = 1.435): { pts: Vec2[]; width: number; color: number }[] {
  const P = resample(pts, 4);
  const arc = arcLengths(P);
  const out: { pts: Vec2[]; width: number; color: number }[] = [];
  for (const s of [-gauge / 2, gauge / 2]) {
    const line: Vec2[] = [];
    for (let i = 0; i < P.length; i++) { const t = pointAt(P, arc, arc[i]!).t; line.push([P[i]![0] + t[1] * s, P[i]![1] - t[0] * s]); }
    out.push({ pts: line, width: 0.16, color: 0x3a3a3e });
  }
  return out;
}

// ------------------------------------------------------------------ street graph

export interface StreetGraph {
  nodes: { id: number; x: number; z: number }[];
  edges: { a: number; b: number; street: string; length: number; width: number; pts: Vec2[] }[];
}

/** Nodes at street ends and junctions, edges along streets between them. */
export function streetGraph(plan: SettlementPlan): StreetGraph {
  const nodes: StreetGraph['nodes'] = [];
  const edges: StreetGraph['edges'] = [];
  const nodeAt = (x: number, z: number): number => {
    for (const n of nodes) if (Math.hypot(n.x - x, n.z - z) < 3) return n.id;
    nodes.push({ id: nodes.length, x, z });
    return nodes.length - 1;
  };
  const streets = plan.streets;
  for (const st of streets) {
    const arc = arcLengths(st.pts);
    const total = arc.at(-1)!;
    const cuts = new Set<number>([0, total]);
    for (const o of streets) {
      if (o === st) continue;
      // o's ends touching st
      for (const end of [o.pts[0]!, o.pts.at(-1)!]) {
        const cp = closestOnPolyline(st.pts, end[0], end[1]);
        if (cp.d <= st.width / 2 + o.width / 2 + 1) cuts.add(Math.round(cp.s * 10) / 10);
      }
      // crossings
      for (let i = 1; i < o.pts.length; i++) {
        for (let j = 1; j < st.pts.length; j++) {
          const hit = intersect(o.pts[i - 1]!, o.pts[i]!, st.pts[j - 1]!, st.pts[j]!);
          if (hit) cuts.add(Math.round((arc[j - 1]! + hit * (arc[j]! - arc[j - 1]!)) * 10) / 10);
        }
      }
    }
    const list = [...cuts].sort((a, b) => a - b);
    for (let i = 1; i < list.length; i++) {
      if (list[i]! - list[i - 1]! < 0.5) continue;
      const pa = pointAt(st.pts, arc, list[i - 1]!).p, pb = pointAt(st.pts, arc, list[i]!).p;
      const a = nodeAt(pa[0], pa[1]), b = nodeAt(pb[0], pb[1]);
      if (a === b) continue;
      const sub: Vec2[] = [pa];
      for (let k = 0; k < st.pts.length; k++) if (arc[k]! > list[i - 1]! && arc[k]! < list[i]!) sub.push(st.pts[k]!);
      sub.push(pb);
      edges.push({ a, b, street: st.id, length: list[i]! - list[i - 1]!, width: st.width, pts: sub });
    }
  }
  return { nodes, edges };
}

/** Parameter along ab where it crosses cd, or null. */
function intersect(a: Vec2, b: Vec2, c: Vec2, d: Vec2): number | null {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0]! * s[1]! - r[1]! * s[0]!;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1]! - (c[1] - a[1]) * s[0]!) / den;
  const u = ((c[0] - a[0]) * r[1]! - (c[1] - a[1]) * r[0]!) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  // return the parameter along cd (the street being cut)
  return u;
}

export { segDist };
