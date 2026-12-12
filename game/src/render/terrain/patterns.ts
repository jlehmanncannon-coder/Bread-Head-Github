/**
 * Tileable ground pattern texture, painted in code at start-up (no binary assets).
 *
 * One RGBA8 texture, every channel a different seamless grey pattern centred around 0.5:
 *   R  brush-stroke grass: short, slightly leaning dabs of light and dark (painted grass)
 *   G  cracked earth + pebbles: dark crack network (Worley cell borders) with light pebble dots
 *   B  wind ripples: wavy parallel ridges (sand), warped so they meander
 *   A  soft fractal noise (breakup, macro variation, rock grain)
 * The shader samples it at several world scales; see terrainMaterial.ts.
 */
import * as THREE from 'three';
import { mulberry32 } from '../../sim/rng';

export const PATTERN_SIZE = 256;

/** Tileable value noise on an `n`-cell lattice (wraps every `n` cells). */
function makeValueNoise(n: number, seed: number): (u: number, v: number) => number {
  const rnd = mulberry32(seed);
  const g = new Float32Array(n * n);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  return (u, v) => {
    const x = u * n, y = v * n;
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % n) + n) % n, y0 = ((yi % n) + n) % n, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
    const a = g[y0 * n + x0], b = g[y0 * n + x1], c = g[y1 * n + x0], d = g[y1 * n + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

function tileFbm(octaves: { n: number; amp: number }[], seed: number): (u: number, v: number) => number {
  const fns = octaves.map((o, i) => ({ f: makeValueNoise(o.n, seed + i * 101), amp: o.amp }));
  const total = octaves.reduce((s, o) => s + o.amp, 0);
  return (u, v) => { let s = 0; for (const o of fns) s += o.f(u, v) * o.amp; return s / total; };
}

/** Build the pattern texture data (exported for tests). */
export function buildPatternData(size = PATTERN_SIZE, seed = 1893): Uint8Array {
  const N = size;
  const data = new Uint8Array(N * N * 4);
  const rnd = mulberry32(seed);
  const fbm = tileFbm([{ n: 4, amp: 1 }, { n: 8, amp: 0.55 }, { n: 16, amp: 0.3 }, { n: 32, amp: 0.16 }], seed + 7);
  const warp = tileFbm([{ n: 4, amp: 1 }, { n: 8, amp: 0.4 }], seed + 31);

  // --- R: brush strokes ------------------------------------------------------------------
  const strokes = new Float32Array(N * N).fill(0.5);
  const nStrokes = Math.round(N * N * 0.055);
  for (let s = 0; s < nStrokes; s++) {
    const cx = rnd() * N, cy = rnd() * N;
    const len = 3 + rnd() * 6, wid = 0.9 + rnd() * 1.1;
    const ang = -Math.PI / 2 + (rnd() - 0.5) * 0.9; // mostly "up" the texture, leaning
    const val = rnd() < 0.5 ? 0.12 + rnd() * 0.2 : 0.7 + rnd() * 0.3;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const r = Math.ceil(len + wid);
    for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
      const along = ox * dx + oy * dy, across = -ox * dy + oy * dx;
      if (along < 0 || along > len) continue;
      const taper = wid * (1 - (along / len) * 0.8);
      const k = 1 - Math.abs(across) / Math.max(taper, 0.3);
      if (k <= 0) continue;
      const px = ((Math.floor(cx + ox) % N) + N) % N, py = ((Math.floor(cy + oy) % N) + N) % N;
      const i = py * N + px;
      strokes[i] += (val - strokes[i]) * Math.min(1, k * 1.4);
    }
  }

  // --- G: Worley cracks + pebbles ----------------------------------------------------------
  const cells = 12; // feature points on a 9x9 jittered grid (tileable)
  const fp: number[] = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) fp.push((i + 0.15 + rnd() * 0.7) / cells, (j + 0.15 + rnd() * 0.7) / cells);
  const pebbles: [number, number, number, number][] = [];
  for (let k = 0; k < Math.round(N * N * 0.0035); k++) pebbles.push([rnd() * N, rnd() * N, 0.8 + rnd() * 1.8, 0.75 + rnd() * 0.25]);
  const peb = new Float32Array(N * N);
  for (const [px, py, pr, pv] of pebbles) {
    const r = Math.ceil(pr + 1);
    for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
      const d = Math.hypot(ox, oy) / pr;
      if (d >= 1) continue;
      const x = ((Math.floor(px + ox) % N) + N) % N, y = ((Math.floor(py + oy) % N) + N) % N;
      // lit from the upper left: a tiny bevel so pebbles read as objects
      const shade = pv * (1 - d * d * 0.35) + (-(ox + oy) / (2 * pr)) * 0.15;
      peb[y * N + x] = Math.max(peb[y * N + x], shade);
    }
  }

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      // Worley F2 - F1 with wrap
      const wu = u + (warp(u, v) - 0.5) * 0.06, wv = v + (warp(v, u) - 0.5) * 0.06;
      let f1 = 9, f2 = 9;
      for (let k = 0; k < fp.length; k += 2) {
        let dx = Math.abs(wu - fp[k]), dy = Math.abs(wv - fp[k + 1]);
        dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy);
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      const edge = (f2 - f1) * cells; // 0 at a crack
      const crack = Math.min(1, edge / 0.09);
      let g = 0.5 + (fbm(u * 2 % 1, v * 2 % 1) - 0.5) * 0.35; // mottling
      g = g * (0.62 + 0.38 * crack);
      if (peb[i] > 0) g = Math.max(g, peb[i]);
      // B: ripples, crest lines meandering
      const ph = (v * 14 + (warp(u, v) - 0.5) * 3.2 + (fbm(u, v) - 0.5) * 0.8) * Math.PI * 2;
      const rip = Math.sin(ph);
      const b = 0.5 + 0.42 * (rip > 0 ? Math.pow(rip, 0.6) : -Math.pow(-rip, 1.8)); // sharp lee side
      const a = fbm(u, v);
      data[i * 4] = Math.round(Math.max(0, Math.min(1, strokes[i])) * 255);
      data[i * 4 + 1] = Math.round(Math.max(0, Math.min(1, g)) * 255);
      data[i * 4 + 2] = Math.round(Math.max(0, Math.min(1, b)) * 255);
      data[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, (a - 0.5) * 1.8 + 0.5)) * 255);
    }
  }
  return data;
}

let cached: THREE.DataTexture | null = null;

/** The shared pattern texture (built once). */
export function patternTexture(): THREE.DataTexture {
  if (cached) return cached;
  const t = new THREE.DataTexture(buildPatternData(), PATTERN_SIZE, PATTERN_SIZE, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  t.name = 'terrain_patterns';
  cached = t;
  return t;
}
