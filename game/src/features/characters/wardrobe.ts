/**
 * Wardrobe adapter: dresses figures from the kit's OUTFITS (@kit/areas/wardrobe).
 *
 *  - Body colours of an outfit go into the figure's palette slots (skin, shirt, sleeves, cuffs, trousers,
 *    boots, eyes); the rig's own hat, hair, moustache, vest, bandana and holster groups are switched off
 *    (the same as the rig's BARE mode).
 *  - Pieces: for crowd figures every piece is one instance of ONE THREE.BatchedMesh (one draw call for all
 *    hats, hair, coats... of the whole crowd; WebGL2 multi-draw), placed each frame from the figure's bone
 *    matrices and the piece's `meta.rig_bone` / `rig_offset_m`. For detailed rigs (the player) the pieces
 *    are real meshes parented to the bones, as the kit README describes.
 *  - The hat piece rides the figure's `hat` bone slot, so it can be shot off and tumble like any hat.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Rng, hashString } from '@rules/core';
import { OUTFITS, PIECE_BY_ID, col } from '@kit/areas/wardrobe';
import type { KitModel } from '@kit/core';
import type { CharacterRig } from '../../render/characterRig';
import { GROUP } from './crowd/rigParts';
import { refreshLinear, type Looks } from './dressing';
import type { FigureState } from './figure';
import { B, BONE_COUNT, type BoneSlot } from './zones';

type OutfitDef = (typeof OUTFITS)[number];

const SKIN_KEYS = ['skinPorcelain', 'skinPeach', 'skinRosy', 'skinTan', 'skinOlive', 'skinBronze', 'skinUmber', 'skinDeep'];
const HAIR_KEYS = ['hairJet', 'hairRaven', 'hairChestnut', 'hairBrown', 'hairAuburn', 'hairGinger', 'hairSandy', 'hairFlaxen', 'hairAsh', 'hairGrey', 'hairSilver', 'hairWhite'];

/** Outfits suited to each clothing role (ids from OUTFITS). */
const ROLE_OUTFITS: Record<string, string[]> = {
  townsfolk: ['outfit_farmer', 'outfit_saloon_keeper', 'outfit_preacher', 'outfit_doctor', 'outfit_schoolteacher', 'outfit_ranchers_wife', 'outfit_saloon_singer', 'outfit_miner', 'outfit_logger', 'outfit_prospector', 'outfit_undertaker', 'outfit_conductor', 'outfit_cowhand', 'outfit_banker', 'outfit_gambler', 'outfit_engineer', 'outfit_city_swell', 'outfit_bayou_trapper'],
  rancher: ['outfit_cowhand', 'outfit_farmer', 'outfit_ranchers_wife'],
  lawman: ['outfit_sheriff', 'outfit_deputy'],
  outlaw: ['outfit_gunslinger', 'outfit_masked_bandit', 'outfit_cowhand', 'outfit_prospector'],
  agent: ['outfit_plunkett_agent'],
  gentry: ['outfit_banker', 'outfit_city_swell', 'outfit_gambler'],
  gang: ['outfit_gunslinger', 'outfit_cowhand', 'outfit_captain', 'outfit_masked_bandit'],
  player: ['outfit_hero_outlaw'],
};

export function outfitIds(): string[] { return OUTFITS.map((o) => o.id); }

/** Choose an outfit for a role with a seed (only ids that exist in OUTFITS). */
export function pickOutfit(role: string, seed: number): string | null {
  const known = new Set(OUTFITS.map((o) => o.id));
  const list = (ROLE_OUTFITS[role] ?? ROLE_OUTFITS.townsfolk!).filter((id) => known.has(id));
  if (!list.length) return null;
  return list[new Rng((seed >>> 0) ^ hashString(`outfit:${role}`)).int(0, list.length - 1)]!;
}

/** A resolved piece: geometry key plus where it hangs. */
export interface PieceUse {
  key: string;
  id: string;
  bone: number;
  offset: [number, number, number];
  slot: string;
  build: () => KitModel;
}

const RIG_BONE: Record<string, BoneSlot> = {
  hips: 'hips', torso: 'torso', neck: 'neck', armL: 'armL', elbowL: 'elbowL', wristL: 'wristL', armR: 'armR', elbowR: 'elbowR', wristR: 'wristR',
  legL: 'legL', kneeL: 'kneeL', ankleL: 'ankleL', legR: 'legR', kneeR: 'kneeR', ankleR: 'ankleR',
};

const c3 = new THREE.Color();
const hex = (n: number) => `#${c3.setHex(n).getHexString()}`;

/**
 * Dress looks from an outfit: palette from the body, groups switched to bare, and the piece list.
 * Seed 1 is the kit's canonical look; other seeds vary skin and hair colour (as the kit's `dress`).
 */
export function applyOutfit(looks: Looks, outfitId: string, seed: number): PieceUse[] {
  const def = OUTFITS.find((o) => o.id === outfitId) as OutfitDef | undefined;
  if (!def) return [];
  const rng = new Rng(seed * 7919 + 13);
  const vary = seed !== 1;
  const skinKey = vary ? rng.pick(SKIN_KEYS) : def.body.skin;
  const hairKey = vary ? rng.pick(HAIR_KEYS) : undefined;
  const b = def.body;
  const skin = col(skinKey, 0xeab48c);
  looks.colors.skin = hex(skin);
  looks.colors.skinShade = hex(new THREE.Color(skin).multiplyScalar(0.86).getHex());
  looks.colors.shirt = hex(col(b.shirt, 0xe9dcc0));
  looks.colors.sleeves = hex(col(b.sleeves ?? b.shirt, 0xe9dcc0));
  looks.colors.cuffs = hex(col(b.cuffs ?? b.sleeves ?? b.shirt, 0xe9dcc0));
  looks.colors.pants = looks.colors.trousers = hex(col(b.trousers, 0x46658f));
  looks.colors.boots = hex(col(b.boots, 0x5a3520));
  if (b.eyes !== undefined) looks.colors.eyes = hex(col(b.eyes, 0x1c1c22));
  looks.outfit = def.id;
  const uses: PieceUse[] = [];
  let replacesBrows = false;
  for (const ref of def.pieces) {
    const entry = PIECE_BY_ID.get(ref.id);
    if (!entry) continue;
    const isHair = entry.tags?.some((t) => t === 'hair' || t === 'face_hair' || t === 'brows');
    const opts = { ...(ref.options ?? {}), skin: skin, onFigure: false } as Record<string, unknown>;
    if (hairKey !== undefined && isHair) opts.color = hairKey;
    const key = `${ref.id}|${JSON.stringify(opts)}`;
    // meta without building twice: build once here (cheap: tens of boxes) and keep the model for the library
    const model = entry.build(opts as never, 1);
    const meta = model.meta;
    if (Array.isArray(meta.replaces) && (meta.replaces as string[]).includes('brows')) replacesBrows = true;
    if (meta.slot === 'hair' && hairKey !== undefined) looks.colors.hair = hex(col(hairKey, 0x6a3f22));
    if (typeof meta.sleeve_color === 'number' || typeof meta.sleeve_color === 'string') looks.colors.sleeves = hex(col(meta.sleeve_color as number, 0));
    const slot = String(meta.slot);
    const boneName: BoneSlot = slot === 'hat' ? 'hat' : RIG_BONE[String(meta.rig_bone)] ?? 'torso';
    uses.push({ key, id: ref.id, bone: B[boneName], offset: (meta.rig_offset_m as [number, number, number]) ?? [0, 0, 0], slot, build: () => model });
  }
  if (!looks.colors.hair) looks.colors.hair = '#6a3f22';
  // bare body: no baked hat, hair, moustache, vest, bandana, belt or holster; keep brows unless replaced
  let mask = (1 << GROUP.body) | (1 << GROUP.mouth);
  if (!replacesBrows) mask |= 1 << GROUP.brows;
  looks.mask = mask;
  refreshLinear(looks);
  return uses;
}

/** The hat piece's zone box (centre and half extents in hat/neck space), from its geometry bounds. */
export function hatBoxOf(uses: PieceUse[]): [number, number, number, number, number, number] | null {
  const hat = uses.find((u) => u.slot === 'hat');
  if (!hat) return null;
  const box = new THREE.Box3().setFromObject(hat.build().root);
  if (box.isEmpty()) return null;
  const o = hat.offset;
  return [(box.min.x + box.max.x) / 2 + o[0], (box.min.y + box.max.y) / 2 + o[1], (box.min.z + box.max.z) / 2 + o[2],
    (box.max.x - box.min.x) / 2, (box.max.y - box.min.y) / 2, (box.max.z - box.min.z) / 2];
}

/** Flatten a kit model into one geometry with position, normal and color, in the piece's own space. */
function flatten(model: KitModel): THREE.BufferGeometry | null {
  const geos: THREE.BufferGeometry[] = [];
  model.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.root.matrixWorld).invert();
  model.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    let g = (o.geometry as THREE.BufferGeometry).clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.color) {
      const n = g.attributes.position!.count, cc = new Float32Array(n * 3).fill(0.8);
      g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    } else if (g.attributes.color.itemSize === 4) {
      const src = g.attributes.color as THREE.BufferAttribute, n = src.count, cc = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { cc[i * 3] = src.getX(i); cc[i * 3 + 1] = src.getY(i); cc[i * 3 + 2] = src.getZ(i); }
      g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    }
    if (!g.index) {
      const n = g.attributes.position!.count, idx = new Uint32Array(n);
      for (let i = 0; i < n; i++) idx[i] = i;
      g.setIndex(new THREE.BufferAttribute(idx, 1));
    }
    g.clearGroups();
    geos.push(g);
  });
  if (!geos.length) return null;
  const merged = geos.length === 1 ? geos[0]! : mergeGeometries(geos, false);
  return merged;
}

interface BatchItem { instance: number; bone: number; offset: THREE.Matrix4 }

/** All crowd wardrobe pieces in one BatchedMesh. */
export class WardrobeBatch {
  readonly mesh: THREE.BatchedMesh;
  private geoIds = new Map<string, number>();
  private byFigure = new Map<number, BatchItem[]>();
  private m = new THREE.Matrix4();
  private bm = new THREE.Matrix4();
  /** Triangles per figure (for stats). */
  readonly tris = new Map<number, number>();
  private geoTris = new Map<number, number>();
  drawn = 0;
  triangles = 0;

  constructor() {
    const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 20, specular: 0x1a1a1a, flatShading: true });
    this.mesh = new THREE.BatchedMesh(2048, 200_000, 600_000, mat);
    this.mesh.name = 'crowd_wardrobe';
    this.mesh.frustumCulled = false;
    this.mesh.perObjectFrustumCulled = false;
    this.mesh.sortObjects = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  private geometry(use: PieceUse): number {
    const have = this.geoIds.get(use.key);
    if (have !== undefined) return have;
    const g = flatten(use.build());
    if (!g) { this.geoIds.set(use.key, -1); return -1; }
    const need = { v: g.attributes.position!.count, i: g.index!.count };
    // grow the batch if this piece does not fit
    const self = this.mesh as unknown as { _maxVertexCount: number; _maxIndexCount: number; _nextIndexStart: number; _nextVertexStart: number };
    if (self._nextVertexStart + need.v > self._maxVertexCount || self._nextIndexStart + need.i > self._maxIndexCount) {
      this.mesh.setGeometrySize(Math.max(self._maxVertexCount * 2, self._nextVertexStart + need.v), Math.max(self._maxIndexCount * 2, self._nextIndexStart + need.i));
    }
    const id = this.mesh.addGeometry(g);
    this.geoIds.set(use.key, id);
    this.geoTris.set(id, need.i / 3);
    g.dispose();
    return id;
  }

  /** Give a crowd figure its pieces (replacing any it had). */
  dress(figureId: number, uses: PieceUse[]): void {
    this.undress(figureId);
    const items: BatchItem[] = [];
    let tris = 0;
    for (const u of uses) {
      const gid = this.geometry(u);
      if (gid < 0) continue;
      if (this.mesh.instanceCount >= this.mesh.maxInstanceCount) this.mesh.setInstanceCount(this.mesh.maxInstanceCount * 2);
      const instance = this.mesh.addInstance(gid);
      items.push({ instance, bone: u.bone, offset: new THREE.Matrix4().makeTranslation(u.offset[0], u.offset[1], u.offset[2]) });
      tris += this.geoTris.get(gid) ?? 0;
    }
    this.byFigure.set(figureId, items);
    this.tris.set(figureId, tris);
  }

  undress(figureId: number): void {
    const items = this.byFigure.get(figureId);
    if (!items) return;
    for (const it of items) this.mesh.deleteInstance(it.instance);
    this.byFigure.delete(figureId);
    this.tris.delete(figureId);
  }

  /** Place pieces of figures being drawn; hide the rest. `drawn` = figure ids the crowd draws this frame. */
  update(figures: Iterable<FigureState>, drawn: Set<number>): void {
    let n = 0, tris = 0;
    for (const f of figures) {
      const items = this.byFigure.get(f.id);
      if (!items) continue;
      const show = drawn.has(f.id);
      for (const it of items) {
        this.mesh.setVisibleAt(it.instance, show);
        if (!show) continue;
        this.bm.fromArray(f.mats, it.bone * 16);
        this.m.multiplyMatrices(this.bm, it.offset);
        this.mesh.setMatrixAt(it.instance, this.m);
      }
      if (show) { n++; tris += this.tris.get(f.id) ?? 0; }
    }
    this.drawn = n;
    this.triangles = tris;
    this.mesh.visible = n > 0;
  }

  get pieceKinds(): number { return this.geoIds.size; }
}

/** Parent a detailed rig's pieces to its bones (the kit README way). The hat goes in `rig.hat`. */
export function dressRig(rig: CharacterRig, uses: PieceUse[]): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  const bones = rig.bones as unknown as Record<string, THREE.Object3D>;
  for (const u of uses) {
    const model = u.build();
    const boneName = Object.entries(B).find(([, i]) => i === u.bone)?.[0] ?? 'torso';
    const parent = boneName === 'hat' ? (rig.hat ?? bones.neck!) : bones[boneName] ?? bones.torso!;
    model.root.position.set(u.offset[0], u.offset[1], u.offset[2]);
    model.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
    parent.add(model.root);
    if (boneName === 'hat' || boneName === 'neck') model.root.traverse((o) => { if (o instanceof THREE.Mesh) rig.headMeshes.push(o); });
    out.push(model.root);
  }
  return out;
}

export const WARDROBE_BONES = BONE_COUNT;
