/**
 * Reads the boxes of the real rig (render/characterRig.ts) and tags every box with the bone it rides on,
 * the palette slot it is painted with, and a group that can be switched off per figure (hat, hair,
 * moustache, vest...). The crowd renderer builds one instanced geometry from this list, so crowd figures
 * are the same shape as the player's rig and follow any change to it.
 *
 * Trick: build a throwaway rig with a coded palette (each palette entry is a distinct pure red), then
 * decode each box's colour back into a slot. Colours the rig hard-codes (eye glints, nose, heels) stay
 * fixed or map to a derived slot.
 */
import * as THREE from 'three';
import { CharacterRig, type CowboyPalette } from '../../../render/characterRig';
import { B, type BoneSlot } from '../zones';

/** Palette slots: the rig's palette keys in order, then derived and spare slots. */
export const SLOTS = ['skin', 'shirt', 'vest', 'pants', 'boots', 'hat', 'hatBand', 'bandana', 'belt', 'buckle', 'hair', 'eyes',
  'skinShade', 'trousers', 'sleeves', 'cuffs'] as const;
export type SlotName = (typeof SLOTS)[number];
export const SLOT: Readonly<Record<SlotName, number>> = Object.fromEntries(SLOTS.map((s, i) => [s, i])) as Record<SlotName, number>;
export const PALETTE_SLOTS = 16;

/** Switchable groups (bit index in the per-figure mask). */
export const GROUPS = ['body', 'hat', 'hair', 'moustache', 'brows', 'bandana', 'vest', 'holster', 'trousersDown', 'heldPistol', 'heldLong', 'sideburns', 'mouth'] as const;
export type GroupName = (typeof GROUPS)[number];
export const GROUP: Readonly<Record<GroupName, number>> = Object.fromEntries(GROUPS.map((g, i) => [g, i])) as Record<GroupName, number>;

export interface RigBox {
  bone: number;
  /** Palette slot, or -1 to keep `color` (linear RGB). */
  slot: number;
  color: [number, number, number];
  group: number;
  /** Centre and size in bone space. */
  center: [number, number, number];
  size: [number, number, number];
  /** Level-of-detail class: 0 detail only, 1 mid, 2 far. Each LOD draws boxes with lod >= its own index. */
  lod: number;
}

const PALETTE_KEYS: (keyof CowboyPalette)[] = ['skin', 'shirt', 'vest', 'pants', 'boots', 'hat', 'hatBand', 'bandana', 'belt', 'buckle', 'hair', 'eyes'];
const code = (i: number) => `#${(16 * (i + 1)).toString(16).padStart(2, '0')}0000`;

const RIG_BONE_SLOTS: Record<string, BoneSlot> = {
  hips: 'hips', torso: 'torso', neck: 'neck', armL: 'armL', elbowL: 'elbowL', wristL: 'wristL', armR: 'armR', elbowR: 'elbowR', wristR: 'wristR',
  legL: 'legL', kneeL: 'kneeL', ankleL: 'ankleL', legR: 'legR', kneeR: 'kneeR', ankleR: 'ankleR', hat: 'hat',
};

let cached: RigBox[] | null = null;

/** The rig's boxes, tagged (computed once). */
export function rigBoxes(): RigBox[] {
  if (cached) return cached;
  const pal = {} as CowboyPalette;
  PALETTE_KEYS.forEach((k, i) => { pal[k] = code(i); });
  const decode = PALETTE_KEYS.map((_, i) => new THREE.Color(code(i)).r);
  const nose = new THREE.Color('#dc9e76');
  const rig = new CharacterRig(pal, { separateHat: true });
  const out: RigBox[] = [];
  rig.root.updateMatrixWorld(true);
  rig.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const owner = o.parent!;
    const boneName = RIG_BONE_SLOTS[owner.name];
    if (!boneName) return;
    const g = o.geometry as THREE.BufferGeometry;
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = g.attributes.color as THREE.BufferAttribute;
    for (let v0 = 0; v0 + 24 <= pos.count; v0 += 24) {
      let minx = Infinity, miny = Infinity, minz = Infinity, maxx = -Infinity, maxy = -Infinity, maxz = -Infinity;
      for (let v = v0; v < v0 + 24; v++) {
        const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
        minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); minz = Math.min(minz, z); maxz = Math.max(maxz, z);
      }
      const r = col.getX(v0), gg = col.getY(v0), b = col.getZ(v0);
      let slot = -1;
      if (gg < 1e-4 && b < 1e-4) {
        let best = 1e9;
        decode.forEach((d, i) => { const e = Math.abs(d - r); if (e < best) { best = e; slot = i; } });
        if (best > 1e-3) slot = -1;
      } else if (Math.abs(r - nose.r) < 1e-3 && Math.abs(gg - nose.g) < 1e-3 && Math.abs(b - nose.b) < 1e-3) slot = SLOT.skinShade;
      const center: [number, number, number] = [(minx + maxx) / 2, (miny + maxy) / 2, (minz + maxz) / 2];
      const size: [number, number, number] = [maxx - minx, maxy - miny, maxz - minz];
      // sleeves and cuffs get their own slots so a coat or shirt can colour them separately
      const armBone = boneName.startsWith('arm') || boneName.startsWith('elbow');
      if (armBone && slot === SLOT.shirt) slot = SLOT.sleeves;
      else if (armBone && slot === SLOT.vest) slot = SLOT.cuffs;
      out.push({ bone: B[boneName], slot, color: [r, gg, b], group: classify(boneName, slot, center), center, size, lod: lodClass(slot, size) });
    }
  });
  rig.dispose();
  cached = out;
  return out;
}

function classify(bone: BoneSlot, slot: number, c: [number, number, number]): number {
  if (bone === 'hat') return GROUP.hat;
  if (bone === 'neck' && slot === SLOT.hair) {
    if (c[2] < -0.15) return c[1] < 0.2 ? GROUP.moustache : GROUP.brows;
    if (Math.abs(c[0]) > 0.18 && c[1] < 0.34) return GROUP.sideburns;
    return GROUP.hair;
  }
  if (bone === 'torso' && slot === SLOT.bandana) return GROUP.bandana;
  if (bone === 'torso' && (slot === SLOT.vest || slot === SLOT.buckle)) return GROUP.vest;
  if (bone === 'hips' && slot === SLOT.belt && c[0] > 0.2) return GROUP.holster;
  return GROUP.body;
}

function lodClass(slot: number, s: [number, number, number]): number {
  const vol = s[0] * s[1] * s[2];
  if (vol >= 1.5e-3) return 2;
  if (slot === SLOT.eyes || vol >= 1.8e-4) return 1;
  return 0;
}

/** Boxes the rig does not have: trousers round the ankles, and placeholder guns for figures nobody armed. */
export function extraBoxes(): RigBox[] {
  const lin = (hex: string): [number, number, number] => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const steel = lin('#3b3d44'), wood = lin('#6b4423'), brass = lin('#b08a3a');
  const box = (bone: BoneSlot, group: GroupName, slot: number, color: [number, number, number], center: [number, number, number], size: [number, number, number], lod = 1): RigBox =>
    ({ bone: B[bone], slot, color, group: GROUP[group], center, size, lod });
  return [
    box('neck', 'mouth', -1, lin('#6e3226'), [0, 0.105, -0.1716], [0.1, 0.024, 0.012], 1),
    box('ankleL', 'trousersDown', SLOT.trousers, [0, 0, 0], [0, 0.03, -0.02], [0.23, 0.09, 0.25], 2),
    box('ankleR', 'trousersDown', SLOT.trousers, [0, 0, 0], [0, 0.03, -0.02], [0.23, 0.09, 0.25], 2),
    // revolver in the hand socket: grip at the origin, barrel toward -Z, +Y is the back of the hand
    box('weapon', 'heldPistol', -1, wood, [0, -0.01, 0.025], [0.032, 0.1, 0.045]),
    box('weapon', 'heldPistol', -1, steel, [0, 0.05, -0.015], [0.046, 0.05, 0.075]),
    box('weapon', 'heldPistol', -1, steel, [0, 0.06, -0.13], [0.026, 0.028, 0.17]),
    // long gun: stock, receiver, barrel, brass band
    box('weapon', 'heldLong', -1, wood, [0, -0.02, 0.15], [0.045, 0.1, 0.32]),
    box('weapon', 'heldLong', -1, steel, [0, 0.04, -0.03], [0.046, 0.065, 0.16]),
    box('weapon', 'heldLong', -1, steel, [0, 0.055, -0.42], [0.028, 0.028, 0.66]),
    box('weapon', 'heldLong', -1, wood, [0, 0.03, -0.28], [0.04, 0.04, 0.3]),
    box('weapon', 'heldLong', -1, brass, [0, 0.045, -0.43], [0.044, 0.044, 0.03], 0),
  ];
}

/** Where a loose hat's centre sits in hat (neck) space, for turning a hat transform into a bone matrix. */
export const HAT_PIVOT: [number, number, number] = [0, 0.48, 0];
/** Held-weapon pivot (socket space) for a dropped weapon. */
export const WEAPON_PIVOT: [number, number, number] = [0, 0.03, -0.1];
