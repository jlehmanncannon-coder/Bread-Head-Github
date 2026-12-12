import type { Vec3 } from '../../core';

/**
 * Our own copy of the game character rig's rest proportions (game/src/render/characterRig.ts,
 * RIG_DIMS and the box sizes in its constructor). Not imported, so the kit stays independent;
 * if the rig changes, change these numbers. Metres, root at the feet, figure faces -Z, +X is its right.
 */
export const RIG = {
  hipsY: 0.9,
  ankleY: 0.09,
  kneeY: 0.46,
  hipJointY: 0.85,
  waistY: 0.97,
  shoulderY: 1.32,
  neckY: 1.4,
  headSize: 0.36,
  upperArm: 0.27,
  lowerArm: 0.24,
  shoulderX: 0.305,
  legX: 0.11,
} as const;

/** Head box, in NECK-bone space. */
export const HEAD = {
  w: 0.36,
  h: 0.36,
  d: 0.36 * 0.92,
  cy: 0.04 + 0.36 / 2, // 0.22
  top: 0.04 + 0.36, // 0.40
  /** z of the face plane (front, -Z face of the head box). */
  faceZ: -(0.36 * 0.92) / 2, // -0.1656
} as const;

/** Torso boxes, in TORSO-bone space (bone sits at the waist, 0.97 m). */
export const TORSO = {
  w: 0.46, h: 0.42, d: 0.25, // shirt box, y 0..0.42
  shW: 0.52, shH: 0.18, shD: 0.27, shY: 0.33, // shoulder box, y 0.24..0.42
} as const;

/**
 * Space allowed for hair inside a hat: hair stays within |x| <= HAT_INNER.x and |z| <= HAT_INNER.z
 * in the band from 6 cm below head_top upward; hat crowns start at least 5 mm outside it.
 */
export const HAT_INNER = { x: 0.195, z: 0.182 } as const;

export type BoneName =
  | 'root' | 'hips' | 'torso' | 'neck'
  | 'armL' | 'elbowL' | 'wristL' | 'armR' | 'elbowR' | 'wristR'
  | 'legL' | 'kneeL' | 'ankleL' | 'legR' | 'kneeR' | 'ankleR';

/** Bone tree with rest offsets from the parent, exactly as the game rig builds it. */
export const BONES: Record<Exclude<BoneName, 'root'>, { parent: BoneName; offset: Vec3 }> = {
  hips: { parent: 'root', offset: [0, RIG.hipsY, 0] },
  torso: { parent: 'hips', offset: [0, RIG.waistY - RIG.hipsY, 0] },
  neck: { parent: 'torso', offset: [0, RIG.neckY - RIG.waistY, 0] },
  armL: { parent: 'torso', offset: [-RIG.shoulderX, RIG.shoulderY - RIG.waistY, 0] },
  armR: { parent: 'torso', offset: [RIG.shoulderX, RIG.shoulderY - RIG.waistY, 0] },
  elbowL: { parent: 'armL', offset: [0, -RIG.upperArm, 0] },
  elbowR: { parent: 'armR', offset: [0, -RIG.upperArm, 0] },
  wristL: { parent: 'elbowL', offset: [0, -RIG.lowerArm, 0] },
  wristR: { parent: 'elbowR', offset: [0, -RIG.lowerArm, 0] },
  legL: { parent: 'hips', offset: [-RIG.legX, RIG.hipJointY - RIG.hipsY, 0] },
  legR: { parent: 'hips', offset: [RIG.legX, RIG.hipJointY - RIG.hipsY, 0] },
  kneeL: { parent: 'legL', offset: [0, RIG.kneeY - RIG.hipJointY, 0] },
  kneeR: { parent: 'legR', offset: [0, RIG.kneeY - RIG.hipJointY, 0] },
  ankleL: { parent: 'kneeL', offset: [0, RIG.ankleY - RIG.kneeY, 0] },
  ankleR: { parent: 'kneeR', offset: [0, RIG.ankleY - RIG.kneeY, 0] },
};

export const ATTACH_NAMES = [
  'head_top', 'face', 'head', 'neck', 'chest', 'back', 'torso', 'hips',
  'shoulder_l', 'shoulder_r', 'forearm_l', 'forearm_r', 'hand_l', 'hand_r',
  'thigh_l', 'thigh_r', 'shin_l', 'shin_r', 'foot_l', 'foot_r',
] as const;
export type AttachName = (typeof ATTACH_NAMES)[number];
/** Attach names without the side suffix, for pieces that come in left and right. */
export type SidedBase = 'shoulder' | 'forearm' | 'hand' | 'thigh' | 'shin' | 'foot';

export interface AttachDef {
  bone: Exclude<BoneName, 'root'>;
  /** Offset from the bone origin in bone space (no rotation: every attach point is axis-aligned with its bone). */
  offset: Vec3;
  /** The game rig socket at the same place, if there is one. */
  socket?: string;
  basis: string;
}

const sided = (base: SidedBase, side: 'l' | 'r'): AttachDef => {
  const S = side.toUpperCase() as 'L' | 'R';
  const sx = side === 'l' ? '-' : '+';
  const map: Record<SidedBase, [Exclude<BoneName, 'root'>, string]> = {
    shoulder: [`arm${S}`, `arm${S} bone origin (shoulder joint, torso local (${sx}0.305, 0.35, 0)); upper-arm box 0.135 x 0.30 x 0.14 hangs along -Y from y +0.025`],
    forearm: [`elbow${S}`, `elbow${S} bone origin (elbow joint, 0.27 below the shoulder); forearm box 0.125 x 0.24 x 0.13 hangs along -Y`],
    hand: [`wrist${S}`, `wrist${S} bone origin (wrist joint). NOT sockets.hand_${side}, which is 7 cm lower and pitched -90 deg. Hand box 0.11 x 0.12 x 0.12 hangs along -Y, thumb toward -Z`],
    thigh: [`leg${S}`, `leg${S} bone origin (hip joint, hips local (${sx}0.11, -0.05, 0)); thigh box 0.17 x 0.43 x 0.19 hangs along -Y`],
    shin: [`knee${S}`, `knee${S} bone origin (knee joint, 0.39 below the hip joint); shin 0.155-0.17 wide hangs 0.37 along -Y, boot shaft from -0.148 down`],
    foot: [`ankle${S}`, `ankle${S} bone origin (ankle joint, 0.09 above the sole); foot box 0.16 x 0.085 x 0.30 centred (0, -0.045, -0.055), toe toward -Z`],
  };
  const [bone, basis] = map[base];
  return { bone, offset: [0, 0, 0], basis };
};

export const ATTACH: Record<AttachName, AttachDef> = {
  head_top: {
    bone: 'neck', offset: [0, HEAD.top + 0.004, 0], socket: 'head_top',
    basis: 'rig.sockets.head_top: neck bone local (0, 0.404, 0), 4 mm above the top face of the 0.36 m head box',
  },
  head: { bone: 'neck', offset: [0, HEAD.cy, 0], basis: 'centre of the head box: neck bone local (0, 0.22, 0); head box 0.36 x 0.36 x 0.331' },
  face: {
    bone: 'neck', offset: [0, HEAD.cy, HEAD.faceZ],
    basis: 'centre of the face plane (the -Z face of the head box): neck bone local (0, 0.22, -0.1656); eyes at (+-0.08, +0.022), nose tip 4.6 cm proud at y -0.03',
  },
  neck: {
    bone: 'torso', offset: [0, RIG.neckY - RIG.waistY, 0],
    basis: 'base of the neck, parented to the TORSO bone (so neckwear does not turn with the head): torso local (0, 0.43, 0), the neck bone rest origin',
  },
  chest: { bone: 'torso', offset: [0, 0.21, -0.125], basis: 'centre of the torso front: torso local (0, 0.21, -0.125); shoulder box front is 1 cm further out at z -0.135' },
  back: { bone: 'torso', offset: [0, 0.21, 0.125], basis: 'centre of the torso back: torso local (0, 0.21, 0.125); rig.sockets.back is 4 cm higher and 3.5 cm further back' },
  torso: { bone: 'torso', offset: [0, 0.21, 0], basis: 'centre of the torso (shirt) box: torso local (0, 0.21, 0); box 0.46 x 0.42 x 0.25, shoulder box 0.52 x 0.18 x 0.27 on top' },
  hips: { bone: 'hips', offset: [0, 0, 0], basis: 'hips bone origin (0.90 m above the feet at rest); hips box 0.44 x 0.17 x 0.26 centred on it; rig.sockets.hip_r at (0.25, -0.04, 0.02)' },
  shoulder_l: sided('shoulder', 'l'), shoulder_r: sided('shoulder', 'r'),
  forearm_l: sided('forearm', 'l'), forearm_r: sided('forearm', 'r'),
  hand_l: sided('hand', 'l'), hand_r: sided('hand', 'r'),
  thigh_l: sided('thigh', 'l'), thigh_r: sided('thigh', 'r'),
  shin_l: sided('shin', 'l'), shin_r: sided('shin', 'r'),
  foot_l: sided('foot', 'l'), foot_r: sided('foot', 'r'),
};

/** Rest-pose position of a bone origin above the feet. */
export function boneRest(bone: BoneName): Vec3 {
  if (bone === 'root') return [0, 0, 0];
  const b = BONES[bone];
  const p = boneRest(b.parent);
  return [p[0] + b.offset[0], p[1] + b.offset[1], p[2] + b.offset[2]];
}

/** Rest-pose position of an attach point above the feet. */
export function attachRest(name: AttachName): Vec3 {
  const a = ATTACH[name];
  const p = boneRest(a.bone);
  return [p[0] + a.offset[0], p[1] + a.offset[1], p[2] + a.offset[2]];
}

/**
 * Torso layering. Outer surface z (front, negative) of each layer over the upper chest, relative to the
 * torso bone. The shirt box front is -0.125 below the shoulder box and -0.135 on it. Each layer sits
 * clear of the one beneath by at least 5 mm, so badges and chains can be placed on any of them.
 */
export const LAYER_Z = { skin: -0.13, shirt: -0.136, vest: -0.148, coat: -0.163 } as const;
/** Half-widths (x) of the side panels of each layer; the arms overlap from x 0.2375. */
export const LAYER_X = { shirt: 0.23, vest: 0.24, coat: 0.255 } as const;
