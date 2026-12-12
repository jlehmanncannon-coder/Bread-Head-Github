/**
 * Geometry library: for each species and LOD level, every variant's model merged into ONE
 * BufferGeometry (so a species costs one draw call per LOD, whatever its variant count), with
 *   aVar  - which variant the vertex belongs to (the shader drops the others per instance),
 *   aWind - sway in metres at unit wind (0 on trunks and rocks, rising toward the tips),
 *   aLod  - this level's fade-in/fade-out distances (metres at LOD scale 1).
 * Built lazily on first use and cached.
 */
import * as THREE from 'three';
import { buildModel } from './models';
import type { Lod } from './models/types';
import { fadeBand, SPECIES } from './species';

export interface LodGeometry {
  geometry: THREE.BufferGeometry;
  /** Triangles of each variant (for honest stats). */
  trisPerVariant: number[];
  /** Visible distance band [start, end] in metres (LOD scale 1). */
  range: [number, number];
}

const cache = new Map<string, LodGeometry | null>();

/** Distance bands of a species' LOD levels: [fadeIn start, fadeIn end, fadeOut start, fadeOut end] or null. */
export function lodBands(speciesIndex: number): ([number, number, number, number] | null)[] {
  const s = SPECIES[speciesIndex];
  const levels = [s.near, s.mid, s.far];
  const out: ([number, number, number, number] | null)[] = [null, null, null];
  let prevEnd = 0;
  for (let l = 0; l < 3; l++) {
    const end = levels[l];
    if (!end || end <= prevEnd) continue;
    const bIn = prevEnd > 0 ? fadeBand(prevEnd) : 0;
    const bOut = fadeBand(end);
    // the next level (if any) fades in over the same band this one fades out
    out[l] = prevEnd > 0 ? [prevEnd - bIn, prevEnd, end - bOut, end] : [-1, 0, end - bOut, end];
    prevEnd = end;
  }
  return out;
}

export function getLodGeometry(speciesIndex: number, lod: Lod): LodGeometry | null {
  const key = `${speciesIndex}_${lod}`;
  if (cache.has(key)) return cache.get(key)!;
  const band = lodBands(speciesIndex)[lod];
  if (!band) { cache.set(key, null); return null; }
  const sp = SPECIES[speciesIndex];
  const parts: THREE.BufferGeometry[] = [];
  const tris: number[] = [];
  for (let v = 0; v < sp.variants; v++) {
    const mesh = buildModel(speciesIndex, v, lod).build(`${sp.id}_${v}_${lod}`);
    const g = mesh.geometry;
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const n = pos.count;
    let top = 0.01;
    for (let i = 0; i < n; i++) top = Math.max(top, pos.getY(i));
    const stiff = sp.stiff ?? 0;
    const wind = new Float32Array(n), vars = new Float32Array(n), lods = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const y = pos.getY(i) / top;
      const r = Math.hypot(pos.getX(i), pos.getZ(i)) / Math.max(sp.radius, 0.1);
      const t = Math.max(0, (y - stiff) / Math.max(0.05, 1 - stiff));
      // tips and outer branches move most; trunks and bases not at all
      wind[i] = sp.sway * Math.pow(t, 1.5) * (0.85 + 0.3 * Math.min(1, r));
      vars[i] = v;
      lods[i * 4] = band[0]; lods[i * 4 + 1] = band[1]; lods[i * 4 + 2] = band[2]; lods[i * 4 + 3] = band[3];
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', pos);
    out.setAttribute('normal', g.getAttribute('normal'));
    out.setAttribute('color', g.getAttribute('color'));
    out.setAttribute('aWind', new THREE.BufferAttribute(wind, 1));
    out.setAttribute('aVar', new THREE.BufferAttribute(vars, 1));
    out.setAttribute('aLod', new THREE.BufferAttribute(lods, 4));
    parts.push(out);
    tris.push(n / 3);
    g.dispose();
  }
  const geometry = mergeNonIndexed(parts);
  geometry.computeBoundingSphere();
  const res: LodGeometry = { geometry, trisPerVariant: tris, range: [Math.max(0, band[0]), band[3]] };
  cache.set(key, res);
  return res;
}

/** Concatenate non-indexed geometries with identical attribute sets. */
function mergeNonIndexed(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  const names = Object.keys(parts[0].attributes);
  for (const name of names) {
    const itemSize = parts[0].getAttribute(name).itemSize;
    let len = 0;
    for (const p of parts) len += p.getAttribute(name).count * itemSize;
    const arr = new Float32Array(len);
    let o = 0;
    for (const p of parts) {
      const a = p.getAttribute(name) as THREE.BufferAttribute;
      arr.set(a.array as Float32Array, o);
      o += a.count * itemSize;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
  }
  return out;
}

// ------------------------------------------------------------------------------------- grass

let grassGeos: THREE.BufferGeometry[] | null = null;

/** Grass clump geometries by GrassKind: blades, blades with flower heads, wheat. Unit height. */
export function getGrassGeometries(): THREE.BufferGeometry[] {
  if (grassGeos) return grassGeos;
  const mk = (build: (tri: (a: number[], b: number[], c: number[], frac: [number, number, number], shade: number, flag: number) => void) => void) => {
    const pos: number[] = [], blade: number[] = [], col: number[] = [];
    build((a, b, c, frac, shade, flag) => {
      pos.push(...a, ...b, ...c);
      blade.push(frac[0], shade, flag, frac[1], shade, flag, frac[2], shade, flag);
      col.push(1, 1, 1, 1, 1, 1, 1, 1, 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const nrm = new Float32Array(pos.length);
    for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('aBlade', new THREE.Float32BufferAttribute(blade, 3));
    g.computeBoundingSphere();
    return g;
  };
  // deterministic little generator
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blades = (tri: Parameters<Parameters<typeof mk>[0]>[0], n: number, flag: number, spread = 0.22, lean = 0.3) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.8;
      const r = 0.03 + rnd() * spread;
      const bx = Math.cos(a) * r, bz = Math.sin(a) * r;
      const h = 0.65 + rnd() * 0.35;
      const l = lean * (0.5 + rnd());
      const tx = bx + Math.cos(a) * l * h, tz = bz + Math.sin(a) * l * h;
      const w = 0.045 + rnd() * 0.03;
      const px = -Math.sin(a) * w, pz = Math.cos(a) * w;
      const shade = 0.82 + rnd() * 0.3;
      tri([bx - px, 0, bz - pz], [bx + px, 0, bz + pz], [tx, h, tz], [0, 0, h], shade, flag === 1 ? 2 : flag);
    }
  };
  const grass = mk((tri) => blades(tri, 7, 0));
  const flowers = mk((tri) => {
    blades(tri, 5, 1);
    for (let i = 0; i < 3; i++) {
      const a = rnd() * Math.PI * 2, r = 0.05 + rnd() * 0.12;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.9 + rnd() * 0.25;
      // stem (thin blade) and a small 4-triangle diamond head
      tri([x - 0.015, 0, z], [x + 0.015, 0, z], [x, h, z], [0, 0, h], 0.9, 2);
      const s = 0.06;
      tri([x - s, h, z], [x, h + s, z], [x + s, h, z], [1, 1, 1], 1, 1);
      tri([x - s, h, z], [x + s, h, z], [x, h - s * 0.7, z], [1, 1, 1], 1, 1);
      tri([x, h, z - s], [x, h + s, z], [x, h, z + s], [1, 1, 1], 1, 1);
      tri([x, h, z - s], [x, h, z + s], [x, h - s * 0.7, z], [1, 1, 1], 1, 1);
    }
  });
  const wheat = mk((tri) => {
    for (let i = 0; i < 6; i++) {
      const x = (rnd() - 0.5) * 0.4, z = (rnd() - 0.5) * 0.4, h = 0.85 + rnd() * 0.15;
      const lx = (rnd() - 0.5) * 0.1, lz = (rnd() - 0.5) * 0.1;
      tri([x - 0.02, 0, z], [x + 0.02, 0, z], [x + lx, h * 0.8, z + lz], [0, 0, 0.8], 0.85 + rnd() * 0.2, 0);
      // seed head: two crossed diamonds
      const hx = x + lx, hz = z + lz, y0 = h * 0.75, y1 = h * 1.05;
      tri([hx - 0.035, (y0 + y1) / 2, hz], [hx, y0, hz], [hx + 0.035, (y0 + y1) / 2, hz], [0.95, 0.9, 0.95], 1.05, 0);
      tri([hx - 0.035, (y0 + y1) / 2, hz], [hx + 0.035, (y0 + y1) / 2, hz], [hx, y1, hz], [0.95, 0.95, 1], 1.1, 0);
      tri([hx, (y0 + y1) / 2, hz - 0.035], [hx, y0, hz], [hx, (y0 + y1) / 2, hz + 0.035], [0.95, 0.9, 0.95], 0.95, 0);
      tri([hx, (y0 + y1) / 2, hz - 0.035], [hx, (y0 + y1) / 2, hz + 0.035], [hx, y1, hz], [0.95, 0.95, 1], 1.0, 0);
    }
  });
  grassGeos = [grass, flowers, wheat];
  return grassGeos;
}

/** Triangles per grass clump, by kind. */
export function grassTris(kind: number): number { return getGrassGeometries()[kind].getAttribute('position').count / 3; }
