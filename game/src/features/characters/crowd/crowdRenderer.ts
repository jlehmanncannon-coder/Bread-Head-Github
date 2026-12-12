/**
 * Crowd renderer: every crowd figure in ONE draw call per level of detail.
 *
 * All figures share one geometry built from the rig's boxes (rigParts.ts). Each vertex carries the bone
 * it rides on, a palette slot and a switchable group. Per figure, one row of a float texture holds its 17
 * bone matrices (3 texels each, affine rows), its 16 palette colours and its group mask; the vertex shader
 * skins each vertex with `texelFetch(row = gl_InstanceID + offset, bone)`. Hidden groups collapse to a point.
 *
 *   LOD 0 (near):  every box, casts shadows
 *   LOD 1 (mid):   no glints, buttons, brows, thumbs
 *   LOD 2 (far):   big boxes only
 *   beyond:        not drawn
 *
 * CPU per frame: copy 17 matrices per drawn figure into the texture and upload it.
 */
import * as THREE from 'three';
import { BONE_COUNT } from '../zones';
import { extraBoxes, GROUP, PALETTE_SLOTS, rigBoxes, type RigBox } from './rigParts';

/** Texels per row: bones, then palette, then the mask/flash texel. */
const BONE_TEXELS = BONE_COUNT * 3;
const PAL_TEXEL = BONE_TEXELS;
const MASK_TEXEL = PAL_TEXEL + PALETTE_SLOTS;
export const ROW_TEXELS = MASK_TEXEL + 1;

export interface CrowdLodSettings {
  /** Upper distance of each LOD, metres. */
  near: number; mid: number; far: number;
}
export const DEFAULT_LOD: CrowdLodSettings = { near: 32, mid: 110, far: 320 };

/** What the renderer needs from one figure each frame. */
export interface CrowdItem {
  /** BONE_COUNT * 16 column-major matrices, origin-relative. */
  mats: Float32Array;
  /** PALETTE_SLOTS * 3 linear RGB. */
  palette: Float32Array;
  mask: number;
  flash: number;
  /** Bounding sphere centre (origin-relative) for culling. */
  cx: number; cy: number; cz: number;
}

function buildGeometry(boxes: RigBox[], lod: number): THREE.BufferGeometry {
  const keep = boxes.filter((b) => b.lod >= lod);
  const n = keep.length * 24;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const bone = new Float32Array(n), slot = new Float32Array(n), group = new Float32Array(n);
  const idx: number[] = [];
  keep.forEach((b, k) => {
    const g = new THREE.BoxGeometry(b.size[0], b.size[1], b.size[2]);
    g.translate(b.center[0], b.center[1], b.center[2]);
    const p = g.attributes.position as THREE.BufferAttribute, q = g.attributes.normal as THREE.BufferAttribute;
    for (let v = 0; v < 24; v++) {
      const o = k * 24 + v;
      pos[o * 3] = p.getX(v); pos[o * 3 + 1] = p.getY(v); pos[o * 3 + 2] = p.getZ(v);
      nor[o * 3] = q.getX(v); nor[o * 3 + 1] = q.getY(v); nor[o * 3 + 2] = q.getZ(v);
      col[o * 3] = b.color[0]; col[o * 3 + 1] = b.color[1]; col[o * 3 + 2] = b.color[2];
      bone[o] = b.bone; slot[o] = b.slot; group[o] = b.group;
    }
    const gi = g.index!;
    for (let i = 0; i < gi.count; i++) idx.push(gi.getX(i) + k * 24);
    g.dispose();
  });
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aBone', new THREE.BufferAttribute(bone, 1));
  geo.setAttribute('aSlot', new THREE.BufferAttribute(slot, 1));
  geo.setAttribute('aGroup', new THREE.BufferAttribute(group, 1));
  geo.setIndex(idx);
  geo.instanceCount = 0;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  return geo;
}

const HEADER = /* glsl */ `
uniform highp sampler2D uCrowd;
uniform int uRowOffset;
attribute float aBone;
attribute float aSlot;
attribute float aGroup;
vec4 crowdTexel(int x) { return texelFetch(uCrowd, ivec2(x, gl_InstanceID + uRowOffset), 0); }
`;
const SKIN = /* glsl */ `
int cb = int(aBone + 0.5) * 3;
vec4 cr0 = crowdTexel(cb), cr1 = crowdTexel(cb + 1), cr2 = crowdTexel(cb + 2);
vec4 cmask = crowdTexel(${MASK_TEXEL});
int cbits = int(cmask.x + 0.5);
float cvis = float((cbits >> int(aGroup + 0.5)) & 1);
vec4 cp = vec4(position, 1.0);
vec3 transformed = vec3(dot(cr0, cp), dot(cr1, cp), dot(cr2, cp)) * cvis;
`;
const SKIN_NORMAL = /* glsl */ `
int nb = int(aBone + 0.5) * 3;
vec3 objectNormal = normalize(vec3(dot(crowdTexel(nb).xyz, normal), dot(crowdTexel(nb + 1).xyz, normal), dot(crowdTexel(nb + 2).xyz, normal)));
`;
const COLOR = /* glsl */ `
vColor.rgb = aSlot < -0.5 ? color.rgb : crowdTexel(${PAL_TEXEL} + int(aSlot + 0.5)).rgb;
vColor.rgb = mix(vColor.rgb, vec3(1.0, 0.97, 0.9), crowdTexel(${MASK_TEXEL}).y);
`;

function patch(mat: THREE.Material, tex: { value: THREE.DataTexture }, rowOffset: { value: number }, withColor: boolean): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCrowd = tex;
    shader.uniforms.uRowOffset = rowOffset;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${HEADER}`)
      .replace('#include <beginnormal_vertex>', SKIN_NORMAL)
      .replace('#include <begin_vertex>', SKIN);
    if (withColor) shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>\n${COLOR}`);
  };
  mat.customProgramCacheKey = () => `crowd_figure_${withColor ? 'c' : 'd'}`;
}

export class CrowdRenderer {
  readonly group = new THREE.Group();
  private tex: { value: THREE.DataTexture };
  private data: Float32Array;
  private capacity = 0;
  private meshes: THREE.Mesh[] = [];
  private offsets: { value: number }[] = [];
  private trisPerLod: number[] = [];
  readonly lod: CrowdLodSettings;
  /** Last frame: figures drawn per LOD, draw calls issued by the crowd, triangles, CPU ms. */
  readonly stats = { figures: 0, drawn: [0, 0, 0], drawCalls: 0, triangles: 0, cpuMs: 0 };
  private frustum = new THREE.Frustum();
  private pm = new THREE.Matrix4();
  private sphere = new THREE.Sphere();
  private buckets: CrowdItem[][] = [[], [], []];

  constructor(lod: CrowdLodSettings = DEFAULT_LOD) {
    this.lod = lod;
    this.group.name = 'crowd';
    this.data = new Float32Array(0);
    this.tex = { value: new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType) };
    this.ensure(64);
    const boxes = [...rigBoxes(), ...extraBoxes()];
    for (let lodIx = 0; lodIx < 3; lodIx++) {
      const geo = buildGeometry(boxes, lodIx);
      const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x2a2a2a, flatShading: true });
      const off = { value: 0 };
      patch(mat, this.tex, off, true);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `crowd_lod${lodIx}`;
      mesh.frustumCulled = false;
      mesh.castShadow = lodIx === 0;
      mesh.receiveShadow = lodIx === 0;
      if (lodIx === 0) {
        const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        patch(depth, this.tex, off, false);
        mesh.customDepthMaterial = depth;
      }
      this.meshes.push(mesh);
      this.offsets.push(off);
      this.trisPerLod.push((geo.index!.count / 3) | 0);
      this.group.add(mesh);
    }
  }

  /** Triangles of one figure at each LOD. */
  get trianglesPerFigure(): number[] { return [...this.trisPerLod]; }

  private ensure(rows: number): void {
    if (rows <= this.capacity) return;
    let cap = Math.max(64, this.capacity);
    while (cap < rows) cap *= 2;
    const data = new Float32Array(ROW_TEXELS * 4 * cap);
    data.set(this.data.subarray(0, Math.min(this.data.length, data.length)));
    this.data = data;
    this.capacity = cap;
    this.tex.value.dispose();
    const t = new THREE.DataTexture(data, ROW_TEXELS, cap, THREE.RGBAFormat, THREE.FloatType);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    this.tex.value = t;
  }

  /**
   * Choose LODs, cull, fill the texture. `camPos` is origin-relative. `forceNear` lists items drawn even
   * when outside the view (so they still cast shadows into it).
   */
  update(items: Iterable<CrowdItem>, camera: THREE.PerspectiveCamera): void {
    const t0 = performance.now();
    const b = this.buckets;
    b[0].length = b[1].length = b[2].length = 0;
    camera.updateMatrixWorld();
    this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.pm);
    const cp = camera.position;
    let n = 0;
    for (const it of items) {
      n++;
      const d = Math.hypot(it.cx - cp.x, it.cy - cp.y, it.cz - cp.z);
      if (d > this.lod.far) continue;
      this.sphere.center.set(it.cx, it.cy, it.cz);
      this.sphere.radius = 1.6;
      if (d > 8 && !this.frustum.intersectsSphere(this.sphere)) continue;
      b[d < this.lod.near ? 0 : d < this.lod.mid ? 1 : 2].push(it);
    }
    const total = b[0].length + b[1].length + b[2].length;
    this.ensure(total);
    let row = 0, calls = 0, tris = 0;
    for (let l = 0; l < 3; l++) {
      this.offsets[l].value = row;
      for (const it of b[l]) this.writeRow(row++, it);
      const geo = this.meshes[l].geometry as THREE.InstancedBufferGeometry;
      geo.instanceCount = b[l].length;
      this.meshes[l].visible = b[l].length > 0;
      if (b[l].length) { calls++; tris += this.trisPerLod[l] * b[l].length; }
      this.stats.drawn[l] = b[l].length;
    }
    if (total > 0) this.tex.value.needsUpdate = true;
    this.stats.figures = n;
    this.stats.drawCalls = calls;
    this.stats.triangles = tris;
    this.stats.cpuMs = performance.now() - t0;
  }

  private writeRow(row: number, it: CrowdItem): void {
    const d = this.data, base = row * ROW_TEXELS * 4, m = it.mats;
    for (let bone = 0; bone < BONE_COUNT; bone++) {
      const s = bone * 16, o = base + bone * 12;
      d[o] = m[s]; d[o + 1] = m[s + 4]; d[o + 2] = m[s + 8]; d[o + 3] = m[s + 12];
      d[o + 4] = m[s + 1]; d[o + 5] = m[s + 5]; d[o + 6] = m[s + 9]; d[o + 7] = m[s + 13];
      d[o + 8] = m[s + 2]; d[o + 9] = m[s + 6]; d[o + 10] = m[s + 10]; d[o + 11] = m[s + 14];
    }
    const p = it.palette;
    for (let i = 0; i < PALETTE_SLOTS; i++) {
      const o = base + (PAL_TEXEL + i) * 4;
      d[o] = p[i * 3]; d[o + 1] = p[i * 3 + 1]; d[o + 2] = p[i * 3 + 2]; d[o + 3] = 1;
    }
    const o = base + MASK_TEXEL * 4;
    d[o] = it.mask; d[o + 1] = it.flash; d[o + 2] = 0; d[o + 3] = 0;
  }

  dispose(): void {
    for (const m of this.meshes) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.customDepthMaterial?.dispose(); }
    this.tex.value.dispose();
  }
}

/** Mask with every group on except the listed ones. */
export function maskWithout(...groups: number[]): number {
  let m = (1 << 16) - 1;
  for (const g of groups) m &= ~(1 << g);
  return m;
}
export { GROUP };
