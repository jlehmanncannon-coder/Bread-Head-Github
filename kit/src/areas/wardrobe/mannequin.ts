import * as THREE from 'three';
import { ModelBuilder, PartBuilder, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import { col, SKIN, type Col } from './palette';
import { ATTACH, ATTACH_NAMES, BONES, HEAD, RIG, type AttachName, type BoneName } from './rig';

/** Body colours: everything on the figure that is not an accessory. */
export interface Body {
  skin: Col;
  shirt: Col;
  /** Sleeve colour; defaults to the shirt. Set it to the coat colour when a coat is worn. */
  sleeves?: Col;
  /** Cuff band at the wrist; defaults to a darker sleeve. */
  cuffs?: Col;
  trousers: Col;
  boots: Col;
  eyes?: Col;
  /** Default eyebrow colour, or false for none (an eyebrow piece replaces them). */
  brows?: Col | false;
  /** Draw a small mouth line (the game rig has none; the moustache covers it). Default true. */
  mouth?: boolean;
}

export const NEUTRAL_BODY: Body = {
  skin: 0xcdb89c,
  shirt: 0xaaa59b,
  trousers: 0x8a857c,
  boots: 0x6c675f,
  eyes: 0x2a2626,
  brows: 0x6e6658,
};

export interface Figure {
  root: THREE.Group;
  bones: Record<BoneName, THREE.Group>;
  /** One empty per attach point, parented to the right bone, at the right place. */
  attach: Record<AttachName, THREE.Object3D>;
  /** The game rig's own sockets, at the same places as the rig. */
  sockets: Record<string, THREE.Object3D>;
}

const BONE_ORDER: Exclude<BoneName, 'root'>[] = [
  'hips', 'torso', 'neck', 'armL', 'elbowL', 'wristL', 'armR', 'elbowR', 'wristR',
  'legL', 'kneeL', 'ankleL', 'legR', 'kneeR', 'ankleR',
];

/**
 * A static copy of the game rig in rest pose, bare: no hat, hair, moustache, vest, bandana or belt.
 * Same bone tree, same boxes, so accessories that fit here fit the game. One mesh per bone (16 draw calls).
 */
export function buildFigure(body: Body = NEUTRAL_BODY): Figure {
  const skin = col(body.skin, SKIN.skinPeach);
  const shirt = col(body.shirt, NEUTRAL_BODY.shirt as number);
  const sleeves = col(body.sleeves, shirt);
  const cuffs = col(body.cuffs, shade(sleeves, -0.12));
  const trousers = col(body.trousers, NEUTRAL_BODY.trousers as number);
  const boots = col(body.boots, NEUTRAL_BODY.boots as number);
  const eyes = col(body.eyes, 0x1f1c20);

  const root = new THREE.Group();
  root.name = 'mannequin';
  const bones = { root } as Record<BoneName, THREE.Group>;
  for (const name of BONE_ORDER) {
    const def = BONES[name];
    const g = new THREE.Group();
    g.name = name;
    g.position.set(...def.offset);
    bones[def.parent].add(g);
    bones[name] = g;
  }
  const pbs = new Map<BoneName, PartBuilder>();
  const pb = (b: BoneName) => {
    let p = pbs.get(b);
    if (!p) pbs.set(b, (p = new PartBuilder()));
    return p;
  };

  // hips
  pb('hips').box([0.44, 0.17, 0.26], [0, 0, 0], trousers);
  // torso
  const t = pb('torso');
  t.box([0.46, 0.42, 0.25], [0, 0.21, 0], shirt);
  t.box([0.52, 0.18, 0.27], [0, 0.33, 0], shirt);
  t.box([0.035, 0.24, 0.006], [0, 0.12, -0.128], shade(shirt, -0.08));
  t.box([0.035, 0.17, 0.006], [0, 0.325, -0.138], shade(shirt, -0.08));
  t.box([0.19, 0.035, 0.18], [0, 0.432, 0], shade(shirt, -0.04));
  // head
  const h = pb('neck');
  const hy = (f: number) => 0.04 + HEAD.h * f;
  const fz = HEAD.faceZ - 0.006;
  h.box([0.14, 0.05, 0.14], [0, 0.02, 0], skin);
  h.box([HEAD.w, HEAD.h, HEAD.d], [0, HEAD.cy, 0], skin);
  for (const s of [-1, 1]) {
    h.box([0.06, 0.085, 0.02], [s * 0.08, hy(0.56), fz], eyes);
    h.box([0.022, 0.026, 0.01], [s * 0.08 + 0.012, hy(0.6), fz - 0.011], 0xf4f1ea);
    h.box([0.03, 0.08, 0.13], [s * (HEAD.w / 2 + 0.012), hy(0.48), 0], shade(skin, -0.07));
    if (body.brows !== false) h.box([0.085, 0.025, 0.02], [s * 0.08, hy(0.73), fz], col(body.brows, 0x5a4636));
  }
  h.box([0.06, 0.07, 0.05], [0, hy(0.42), fz - 0.015], shade(skin, -0.07));
  if (body.mouth !== false) h.box([0.075, 0.014, 0.01], [0, hy(0.2), HEAD.faceZ - 0.003], shade(skin, -0.38));
  // arms
  for (const S of ['L', 'R'] as const) {
    pb(`arm${S}`).box([0.135, RIG.upperArm + 0.03, 0.14], [0, -RIG.upperArm / 2 + 0.01, 0], sleeves);
    const e = pb(`elbow${S}`);
    e.box([0.125, RIG.lowerArm, 0.13], [0, -RIG.lowerArm / 2, 0], sleeves);
    e.box([0.135, 0.05, 0.14], [0, -RIG.lowerArm + 0.03, 0], cuffs);
    const w = pb(`wrist${S}`);
    w.box([0.11, 0.12, 0.12], [0, -0.06, 0], skin);
    w.box([0.035, 0.06, 0.04], [0, -0.03, -0.07], skin);
  }
  // legs
  const ul = RIG.hipJointY - RIG.kneeY, ll = RIG.kneeY - RIG.ankleY;
  for (const S of ['L', 'R'] as const) {
    pb(`leg${S}`).box([0.17, ul + 0.04, 0.19], [0, -ul / 2, 0], trousers);
    const k = pb(`knee${S}`);
    k.box([0.155, ll * 0.45, 0.17], [0, -ll * 0.22, 0], trousers);
    k.box([0.17, ll * 0.6, 0.185], [0, -ll * 0.7, 0], boots);
    const a = pb(`ankle${S}`);
    a.box([0.16, 0.085, 0.3], [0, -0.045, -0.055], boots);
    a.box([0.14, 0.03, 0.06], [0, -0.075, 0.08], 0x2a1a10);
  }
  for (const [b, p] of pbs) bones[b].add(p.build(`${b}_mesh`));

  const attach = {} as Record<AttachName, THREE.Object3D>;
  for (const name of ATTACH_NAMES) {
    const def = ATTACH[name];
    const o = new THREE.Object3D();
    o.name = `attach:${name}`;
    o.position.set(...def.offset);
    bones[def.bone].add(o);
    attach[name] = o;
  }
  const socket = (name: string, parent: BoneName, p: Vec3, rx = 0) => {
    const o = new THREE.Object3D();
    o.name = `socket_${name}`;
    o.position.set(...p);
    o.rotation.x = rx;
    bones[parent].add(o);
    return o;
  };
  const sockets = {
    hand_r: socket('hand_r', 'wristR', [0, -0.07, 0], -Math.PI / 2),
    hand_l: socket('hand_l', 'wristL', [0, -0.07, 0], -Math.PI / 2),
    hip_r: socket('hip_r', 'hips', [0.25, -0.04, 0.02]),
    back: socket('back', 'torso', [0, 0.25, 0.16]),
    head_top: socket('head_top', 'neck', [0, HEAD.top + 0.004, 0]),
    seat: socket('seat', 'root', [0, 0.86, 0.02]),
  };
  return { root, bones, attach, sockets };
}

/** Parent a built accessory to the figure at its meta.attach point. */
export function attachTo(fig: Figure, piece: KitModel): void {
  const name = piece.meta.attach as AttachName;
  const target = fig.attach[name];
  if (!target) throw new Error(`unknown attach point ${String(name)}`);
  target.add(piece.root);
}

/** Wrap a figure as a KitModel (anchors are the attach points plus the rig sockets). */
export function figureModel(fig: Figure, name: string, meta: Record<string, unknown>): KitModel {
  const m = new ModelBuilder(name);
  m.add(fig.root);
  for (const [k, o] of Object.entries(fig.attach)) m.anchors[k] = o;
  for (const [k, o] of Object.entries(fig.sockets)) m.anchors[`socket_${k}`] = o;
  return m.finish(meta);
}

export const mannequin: KitEntry<{ skin: Col; shirt: Col; trousers: Col; boots: Col }> = {
  id: 'wear_mannequin',
  name: 'Mannequin (bare game-rig proportions)',
  category: 'wardrobe/mannequin',
  tags: ['wardrobe', 'reference'],
  variants: [
    { id: 'peach', name: 'Peach skin', options: { skin: 'skinPeach' } },
    { id: 'umber', name: 'Umber skin', options: { skin: 'skinUmber' } },
  ],
  build(options = {}) {
    const fig = buildFigure({ ...NEUTRAL_BODY, ...options });
    return figureModel(fig, 'wear_mannequin', {
      kind: 'mannequin',
      height_m: RIG.neckY + HEAD.top,
      note: 'Static rest-pose copy of game/src/render/characterRig.ts without its baked hat, hair, moustache, vest, bandana, belt and holster. Anchors: every wardrobe attach point plus socket_* for the rig sockets.',
    });
  },
};
