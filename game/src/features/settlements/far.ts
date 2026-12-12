/**
 * The far level of detail: every building in the Territory as a merged low-poly silhouette (body,
 * roof, steeple, dome, chimney, the wheel...), plus a mesh of lit windows that glows at night, plus
 * the street-lamp glow points. Each is ONE draw call for the whole map. Cells whose near/mid kit
 * models are showing are hidden through a small data texture read in the vertex shader, so the
 * silhouettes never poke through the detailed buildings.
 */
import * as THREE from 'three';
import { hash01 } from './geom';
import type { BuildingPlan, SettlementPlan } from './types';

const TEX_W = 1024;

class Emitter {
  pos: number[] = []; nor: number[] = []; col: number[] = []; cell: number[] = [];
  private c = new THREE.Color();
  constructor(private readonly withNormals = true) {}
  tri(a: number[], b: number[], c: number[], color: number, cell: number): void {
    const ux = b[0]! - a[0]!, uy = b[1]! - a[1]!, uz = b[2]! - a[2]!;
    const vx = c[0]! - a[0]!, vy = c[1]! - a[1]!, vz = c[2]! - a[2]!;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    this.c.setHex(color);
    for (const p of [a, b, c]) {
      this.pos.push(p[0]!, p[1]!, p[2]!);
      if (this.withNormals) this.nor.push(nx, ny, nz);
      this.col.push(this.c.r, this.c.g, this.c.b);
      this.cell.push(cell);
    }
  }
  quad(a: number[], b: number[], c: number[], d: number[], color: number, cell: number): void { this.tri(a, b, c, color, cell); this.tri(a, c, d, color, cell); }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    if (this.withNormals) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aCell', new THREE.Float32BufferAttribute(this.cell, 1));
    g.computeBoundingSphere();
    return g;
  }
}

/** A box in a building frame: local centre (lx, ly, lz) and half sizes, yawed. */
function frameOf(b: { x: number; z: number; yaw: number }) {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  return (lx: number, y: number, lz: number): number[] => [b.x + lx * c + lz * s, y, b.z - lx * s + lz * c];
}

function box(e: Emitter, P: (x: number, y: number, z: number) => number[], x: number, y0: number, z: number, hw: number, h: number, hd: number, side: number, top: number, cell: number): void {
  const y1 = y0 + h;
  const A = P(x - hw, y0, z - hd), B = P(x + hw, y0, z - hd), C = P(x + hw, y0, z + hd), D = P(x - hw, y0, z + hd);
  const E = P(x - hw, y1, z - hd), F = P(x + hw, y1, z - hd), G = P(x + hw, y1, z + hd), H = P(x - hw, y1, z + hd);
  e.quad(A, E, F, B, side, cell); // front (-z)
  e.quad(B, F, G, C, shade(side, -0.08), cell);
  e.quad(C, G, H, D, shade(side, -0.04), cell);
  e.quad(D, H, E, A, shade(side, -0.1), cell);
  e.quad(E, H, G, F, top, cell);
}

/** Gable with ridge along local Z. */
function gableZ(e: Emitter, P: (x: number, y: number, z: number) => number[], y0: number, hw: number, hd: number, h: number, roof: number, end: number, cell: number): void {
  const A = P(-hw, y0, -hd), B = P(hw, y0, -hd), C = P(hw, y0, hd), D = P(-hw, y0, hd), R0 = P(0, y0 + h, -hd), R1 = P(0, y0 + h, hd);
  e.quad(B, R0, R1, C, roof, cell); e.quad(D, R1, R0, A, shade(roof, -0.12), cell);
  e.tri(A, R0, B, end, cell); e.tri(C, R1, D, shade(end, -0.06), cell);
}

function pyramid(e: Emitter, P: (x: number, y: number, z: number) => number[], x: number, z: number, y0: number, r: number, h: number, sides: number, color: number, cell: number, rTop = 0): void {
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2 + Math.PI / sides, a1 = ((i + 1) / sides) * Math.PI * 2 + Math.PI / sides;
    const b0 = P(x + Math.sin(a0) * r, y0, z + Math.cos(a0) * r), b1 = P(x + Math.sin(a1) * r, y0, z + Math.cos(a1) * r);
    const t0 = P(x + Math.sin(a0) * rTop, y0 + h, z + Math.cos(a0) * rTop), t1 = P(x + Math.sin(a1) * rTop, y0 + h, z + Math.cos(a1) * rTop);
    const c = shade(color, -0.12 * Math.abs(Math.sin(a0 + 0.6)));
    if (rTop > 0) { e.quad(b0, t0, t1, b1, c, cell); e.tri(t0, P(x, y0 + h, z), t1, color, cell); } else e.tri(b0, t0, b1, c, cell);
  }
}

export function shade(hex: number, t: number): number {
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t)));
  return (f((hex >> 16) & 255) << 16) | (f((hex >> 8) & 255) << 8) | f(hex & 255);
}

/** The silhouette of one building into the emitter. */
export function silhouette(e: Emitter, b: BuildingPlan, cell: number): void {
  const P = frameOf(b);
  const hw = b.w / 2 - 0.3, hd = b.d / 2 - 0.3;
  const y0 = b.y - Math.max(0.3, b.foundation);
  const body = b.color, roof = b.roofColor;
  const k = b.kind, e2 = b.entry;
  if (b.storeys === 0 || k === 'boat_dock' || e2 === 'standin:dock' || e2 === 'standin:bridge') {
    if (e2 === 'standin:bridge' || e2 === 'standin:dock' || k === 'boat_dock') box(e, P, 0, b.y - 0.4, 0, b.w / 2, 0.6, b.d / 2, 0x6d5a4a, 0x8a7356, cell);
    else if (k === 'stockyards' || k === 'corral') {
      for (const z of [-hd, hd]) box(e, P, 0, b.y, z, hw, 1.5, 0.15, 0x8a7356, 0x8a7356, cell);
      for (const x of [-hw, hw]) box(e, P, x, b.y, 0, 0.15, 1.5, hd, 0x8a7356, 0x8a7356, cell);
    }
    return;
  }
  if (k === 'attraction' || e2 === 'city_expo_wheel') {
    const R = 33, cy = b.y + 37;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      box(e, P, Math.sin(a) * R, cy + Math.cos(a) * R - 1.2, 0, 1.4, 2.4, 1.6, i % 2 ? 0xc9a227 : 0xeeeadf, 0xeeeadf, cell);
    }
    for (const s of [-1, 1]) box(e, P, s * 8, b.y, 0, 0.8, 37, 1.2, 0x3a3a40, 0x3a3a40, cell);
    box(e, P, 0, b.y, 0, 11, 3, 6, 0xeeeadf, 0xc9a227, cell);
    return;
  }
  if (k === 'chimney') { pyramid(e, P, 0, 0, b.y, Math.min(hw, hd) * 0.9, b.height, 8, body, cell, Math.min(hw, hd) * 0.55); return; }
  if (k === 'tower' || e2 === 'standin:electric_tower') { pyramid(e, P, 0, 0, b.y, hw * 0.9, b.height, 4, 0xeeeadf, cell, 1.2); return; }
  if (k === 'lighthouse' || e2 === 'city_lighthouse') { pyramid(e, P, 0, 0, b.y, hw * 0.9, b.height, 8, 0xeeeadf, cell, hw * 0.55); pyramid(e, P, 0, 0, b.y + b.height, hw * 0.6, 3, 8, 0xb5412f, cell); return; }
  if (k === 'water_tower') {
    for (const [x, z] of [[-1.8, -1.8], [1.8, 1.8], [1.8, -1.8], [-1.8, 1.8]]) box(e, P, x!, b.y, z!, 0.2, 6.5, 0.2, 0x7b7468, 0x7b7468, cell);
    pyramid(e, P, 0, 0, b.y + 6.5, 2.8, 4.2, 8, 0xc49a5e, cell, 2.8);
    pyramid(e, P, 0, 0, b.y + 10.7, 3, 1.4, 8, 0x6a5a4c, cell);
    return;
  }
  if (k === 'gasworks') { pyramid(e, P, 0, 0, b.y, Math.min(hw, hd) * 0.95, b.height, 12, 0x6d6a66, cell, Math.min(hw, hd) * 0.95); return; }
  if (e2 === 'standin:grain_elevator' || e2 === 'city_grain_elevator') {
    box(e, P, -hw * 0.3, b.y, 0, hw * 0.55, b.height * 0.75, hd * 0.8, 0xbdb5a4, 0xa9adab, cell);
    box(e, P, hw * 0.45, b.y, 0, hw * 0.35, b.height, hd * 0.6, 0x9a8c7a, 0x9aa3a6, cell);
    return;
  }
  if (e2 === 'standin:roundhouse') {
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 0.15 + (i / 11) * Math.PI * 1.2;
      const r = hw * 0.72;
      const PP = frameOf({ x: P(Math.sin(a) * r, 0, Math.cos(a) * r)[0]!, z: P(Math.sin(a) * r, 0, Math.cos(a) * r)[2]!, yaw: b.yaw + a });
      box(e, PP, 0, b.y, 0, hw * 0.14, 9, hw * 0.27, 0xa5523c, 0x9aa3a6, cell);
    }
    return;
  }
  // ordinary buildings: body + roof (+ steeple, dome, tower)
  const roofH = b.roof === 'gable' || b.roof === 'hip' ? Math.min(4, b.w * 0.35) : b.roof === 'spire' ? 2.6 : b.roof === 'dome' ? 0 : 0;
  let bodyH = Math.max(2.4, b.height - roofH - (b.roof === 'spire' ? 9.4 : 0) - (b.y - y0) * 0);
  if (b.landmark && (b.roof === 'spire' || b.roof === 'dome')) bodyH = Math.min(bodyH, 18);
  if (b.landmark && k === 'station' && b.entry === 'standin:union_station') {
    box(e, P, 0, y0, -hd * 0.55, hw, 16 + (b.y - y0), hd * 0.45, body, 0xbdb5a4, cell);
    box(e, P, 0, b.y, hd * 0.45, hw - 3, 12, hd * 0.55, 0x9aa3a6, 0x9aa3a6, cell);
    gableZ(e, frameOf({ x: P(0, 0, hd * 0.45)[0]!, z: P(0, 0, hd * 0.45)[2]!, yaw: b.yaw + Math.PI / 2 }), b.y + 12, hd * 0.55, hw - 3, 6, 0x9aa3a6, 0x9fc4d6, cell);
    box(e, P, -hw + 10, b.y, -hd * 0.6, 5, 40, 5, body, 0xbdb5a4, cell);
    pyramid(e, P, -hw + 10, -hd * 0.6, b.y + 40, 7, 8, 4, 0x555c66, cell);
    return;
  }
  box(e, P, 0, y0, 0, hw, bodyH + (b.y - y0), hd, body, shade(roof, 0.1), cell);
  const top = b.y + bodyH;
  if (b.roof === 'gable' || b.roof === 'hip') gableZ(e, P, top, hw + 0.3, hd + 0.3, roofH, roof, body, cell);
  if (b.roof === 'false_front') box(e, P, 0, top, -hd + 0.15, hw, 1.4, 0.15, body, body, cell);
  if (b.roof === 'spire') {
    gableZ(e, P, top, hw + 0.3, hd + 0.3, 2.6, roof, body, cell);
    const sw = Math.min(hw, 4) * (b.landmark ? 1.6 : 0.7);
    box(e, P, 0, top, -hd + sw, sw, b.landmark ? 16 : 4, sw, body, body, cell);
    pyramid(e, P, 0, -hd + sw, top + (b.landmark ? 16 : 4), sw * 1.1, b.landmark ? b.height - bodyH - 16 : 6, 4, roof, cell);
  }
  if (b.roof === 'dome') {
    const r = Math.min(hw, hd) * (b.landmark ? 0.6 : 0.8);
    const dh = b.landmark ? Math.max(4, b.height - bodyH) : r * 0.8;
    pyramid(e, P, 0, 0, top, r, dh * 0.7, 8, k === 'hall' ? 0xc9a23f : roof, cell, r * 0.55);
    pyramid(e, P, 0, 0, top + dh * 0.7, r * 0.55, dh * 0.3, 8, k === 'hall' ? 0xc9a23f : roof, cell);
  }
  if (b.landmark && k === 'office' && b.height >= 30) box(e, P, 0, top, 0, hw * 0.4, 3, hd * 0.4, 0x555c66, 0x555c66, cell);
}

/** Lit windows: quads just proud of the silhouette's long faces. Seeded per building. */
export function litWindows(e: Emitter, b: BuildingPlan, cell: number): void {
  if (b.storeys < 1 || b.role === 'industry' || b.role === 'yard' || b.kind === 'chimney' || b.kind === 'water_tower' || b.entry.startsWith('prop_')) return;
  const P = frameOf(b);
  const hw = b.w / 2 - 0.25, hd = b.d / 2 - 0.25;
  const storeys = b.landmark && b.height > 25 ? Math.min(10, Math.floor(b.height / 4)) : Math.min(b.storeys, 6);
  const sh = b.landmark ? 3.8 : b.entry.startsWith('city_') ? 3.7 : 3.2;
  const rate = 0.18 + 0.55 * b.nightLit;
  const warm = [0xffd27a, 0xffc060, 0xffe2a0, 0xffb050];
  for (const face of [-1, 1]) {
    const n = Math.max(1, Math.floor((hw * 2) / 3));
    for (let s = 0; s < storeys; s++) {
      for (let i = 0; i < n; i++) {
        if (hash01(b.id, face, s, i) > rate) continue;
        const x = -hw + ((hw * 2) / n) * (i + 0.5);
        const y = b.y + s * sh + sh * 0.45;
        const z = face * (hd + 0.04);
        const ww = 0.5, wh = 0.7;
        const c = warm[Math.floor(hash01(b.id, 'c', s, i) * warm.length)]!;
        const A = P(x - ww, y - wh, z), B = P(x + ww, y - wh, z), C = P(x + ww, y + wh, z), D = P(x - ww, y + wh, z);
        if (face < 0) e.quad(A, D, C, B, c, cell); else e.quad(A, B, C, D, c, cell);
      }
    }
  }
}

export interface FarCellRef { index: number }

export class FarLod {
  readonly group = new THREE.Group();
  readonly hidden: THREE.DataTexture;
  private readonly hiddenData: Uint8Array;
  private silMesh: THREE.Mesh | null = null;
  private winMesh: THREE.Mesh | null = null;
  private lampPoints: THREE.Points | null = null;
  private readonly silMat: THREE.MeshLambertMaterial;
  private readonly winMat: THREE.MeshBasicMaterial;
  private readonly lampMat: THREE.PointsMaterial;
  readonly uniforms = { uHidden: { value: null as THREE.DataTexture | null }, uNight: { value: 0 } };
  private parts = new Map<string, { sil: Emitter; win: Emitter; lamps: number[] }>();
  private dirty = false;
  triangles = 0;
  windowQuads = 0;
  lampCount = 0;

  constructor(readonly maxCells = 8192) {
    this.group.name = 'settlements_far';
    this.hiddenData = new Uint8Array(TEX_W * Math.ceil(maxCells / TEX_W));
    this.hidden = new THREE.DataTexture(this.hiddenData, TEX_W, Math.ceil(maxCells / TEX_W), THREE.RedFormat, THREE.UnsignedByteType);
    this.hidden.needsUpdate = true;
    this.uniforms.uHidden.value = this.hidden;
    const patch = (shader: THREE.WebGLProgramParametersWithUniforms, night: boolean) => {
      shader.uniforms.uHidden = this.uniforms.uHidden;
      if (night) shader.uniforms.uNight = this.uniforms.uNight;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float aCell;\nuniform sampler2D uHidden;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n\t{ int ci = int(aCell + 0.5); float hid = texelFetch(uHidden, ivec2(ci % ${TEX_W}, ci / ${TEX_W}), 0).r; transformed *= (1.0 - step(0.5, hid)); }`);
      if (night) shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform float uNight;`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n\tdiffuseColor.rgb *= 1.6 * uNight;`);
    };
    this.silMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.silMat.onBeforeCompile = (s) => patch(s, false);
    this.silMat.customProgramCacheKey = () => 'settlements_far_sil';
    this.winMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
    this.winMat.onBeforeCompile = (s) => patch(s, true);
    this.winMat.customProgramCacheKey = () => 'settlements_far_win';
    this.lampMat = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: true, color: 0xffd98a, map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  }

  /** Add (or replace) a settlement's silhouettes. `cellOf` maps a building to its cell index. */
  setSettlement(plan: SettlementPlan, cellOf: (b: BuildingPlan) => number): void {
    const sil = new Emitter(true), win = new Emitter(false);
    for (const b of plan.buildings) {
      const c = cellOf(b);
      silhouette(sil, b, c);
      litWindows(win, b, c);
    }
    const lamps: number[] = [];
    for (const l of plan.lamps) lamps.push(l.x, l.y + 0.1, l.z);
    this.parts.set(plan.id, { sil, win, lamps });
    this.dirty = true;
  }

  setHidden(index: number, hidden: boolean): void {
    if (index < 0 || index >= this.hiddenData.length) return;
    const v = hidden ? 255 : 0;
    if (this.hiddenData[index] === v) return;
    this.hiddenData[index] = v;
    this.hidden.needsUpdate = true;
  }

  /** Rebuild the merged meshes if a settlement was added. Cheap (a few ms for the whole map). */
  flush(): void {
    if (!this.dirty) return;
    this.dirty = false;
    const merge = (list: Emitter[], normals: boolean): THREE.BufferGeometry => {
      const e = new Emitter(normals);
      for (const x of list) { e.pos.push(...[]); }
      let n = 0; for (const x of list) n += x.pos.length;
      const pos = new Float32Array(n), col = new Float32Array(n), nor = normals ? new Float32Array(n) : null, cell = new Float32Array(n / 3);
      let o = 0, oc = 0;
      for (const x of list) {
        pos.set(x.pos, o); col.set(x.col, o); if (nor) nor.set(x.nor, o); cell.set(x.cell, oc);
        o += x.pos.length; oc += x.cell.length;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aCell', new THREE.BufferAttribute(cell, 1));
      g.computeBoundingSphere();
      return g;
    };
    const parts = [...this.parts.values()];
    const silG = merge(parts.map((p) => p.sil), true);
    const winG = merge(parts.map((p) => p.win), false);
    this.triangles = silG.getAttribute('position').count / 3;
    this.windowQuads = winG.getAttribute('position').count / 6;
    if (this.silMesh) { this.silMesh.geometry.dispose(); this.silMesh.geometry = silG; } else {
      this.silMesh = new THREE.Mesh(silG, this.silMat); this.silMesh.name = 'settlement_silhouettes'; this.silMesh.frustumCulled = false; this.silMesh.matrixAutoUpdate = false; this.group.add(this.silMesh);
    }
    if (this.winMesh) { this.winMesh.geometry.dispose(); this.winMesh.geometry = winG; } else {
      this.winMesh = new THREE.Mesh(winG, this.winMat); this.winMesh.name = 'settlement_windows'; this.winMesh.frustumCulled = false; this.winMesh.matrixAutoUpdate = false; this.group.add(this.winMesh);
    }
    const lp: number[] = [];
    for (const p of parts) lp.push(...p.lamps);
    this.lampCount = lp.length / 3;
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    lg.computeBoundingSphere();
    if (this.lampPoints) { this.lampPoints.geometry.dispose(); this.lampPoints.geometry = lg; } else {
      this.lampPoints = new THREE.Points(lg, this.lampMat); this.lampPoints.name = 'settlement_lamps'; this.lampPoints.frustumCulled = false; this.lampPoints.matrixAutoUpdate = false; this.group.add(this.lampPoints);
    }
  }

  /** 0 by day, 1 at night. */
  setNight(night: number): void {
    this.uniforms.uNight.value = night;
    if (this.winMesh) this.winMesh.visible = night > 0.05;
    if (this.lampPoints) { this.lampPoints.visible = night > 0.05; this.lampMat.opacity = Math.min(1, night * 1.3); }
  }
}

let glow: THREE.Texture | null = null;
function glowTexture(): THREE.Texture {
  if (glow) return glow;
  const N = 64;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2);
    const a = Math.max(0, 1 - d);
    const v = Math.round(255 * Math.pow(a, 1.6));
    const i = (y * N + x) * 4;
    data[i] = 255; data[i + 1] = 230; data[i + 2] = 170; data[i + 3] = v;
  }
  glow = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  glow.needsUpdate = true;
  return glow;
}
