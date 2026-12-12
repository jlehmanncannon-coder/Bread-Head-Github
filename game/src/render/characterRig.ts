/**
 * The blocky toy cowboy: a procedural rig built from boxes in code. Our own proportions:
 * about 1.8 m to the top of the head (1.95 m with hat), chunky head, short limbs.
 *
 * Hierarchy (root sits at the feet, faces -Z, so rotation.y = Transform.yaw):
 *   root > hips > { legL/legR > knee > ankle(foot), torso > { neck(head, hat), armL/armR > elbow > wrist(hand) } }
 *
 * Each bone owns ONE mesh (its boxes merged with vertex colours), so a character costs ~16 draw calls.
 *
 * Extension points:
 *   - rig.sockets.hand_r / hand_l: attach weapons/tools. Local -Z points along the fingers
 *     (forward when the arm is raised), +Y is the back of the hand.
 *   - rig.sockets.hip_r (holster), back (long gun), head_top (hat swaps).
 *   - rig.seatOffset: vector root -> saddle contact point. To ride, place root so that
 *     root + seatOffset sits on the horse's saddle socket and animate with AnimInput.seated = true.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Pose } from '../sim/animation';

export interface CowboyPalette {
  skin: string; shirt: string; vest: string; pants: string; boots: string;
  hat: string; hatBand: string; bandana: string; belt: string; buckle: string; hair: string; eyes: string;
  /** Optional sleeve colour (defaults to `shirt`); a coat's sleeves, for wardrobe-dressed figures. */
  sleeves?: string;
  /** Optional mouth colour; when set, a small mouth box is drawn below the nose. */
  mouth?: string;
}

/** Options for building a rig (all optional; the defaults build the classic cowboy). */
export interface CharacterRigOptions {
  /** false builds only the bones and sockets (no geometry), for figures a crowd renderer draws. Default true. */
  meshes?: boolean;
  /** true puts the hat boxes in their own mesh under `rig.hat`, so it can be knocked off. Default false. */
  separateHat?: boolean;
  /**
   * BARE mode for figures dressed from the kit wardrobe: no hat, hair, sideburns, moustache, vest, bandana,
   * belt, buckle or holster baked in. Default false.
   */
  bare?: boolean;
  /** Draw the default eyebrows (wardrobe brow pieces replace them). Default true. */
  brows?: boolean;
  /** Shoulder joint distance from the centre line, m. Default 0.305 (arms touch the torso sides at rest). */
  shoulderX?: number;
}

export const DEFAULT_PALETTE: CowboyPalette = {
  skin: '#eab48c', shirt: '#e9dcc0', vest: '#7b4a2b', pants: '#46658f', boots: '#5a3520',
  hat: '#b98a52', hatBand: '#3b2618', bandana: '#c8372d', belt: '#2f2016', buckle: '#e0b33c', hair: '#6a3f22', eyes: '#1c1c22',
};

type BoneName = 'hips' | 'torso' | 'neck' | 'armL' | 'elbowL' | 'wristL' | 'armR' | 'elbowR' | 'wristR' | 'legL' | 'kneeL' | 'ankleL' | 'legR' | 'kneeR' | 'ankleR';

/** Rest heights, metres above the feet. */
export const RIG_DIMS = {
  hipsY: 0.9, ankleY: 0.09, kneeY: 0.46, hipJointY: 0.85, waistY: 0.97, shoulderY: 1.32, neckY: 1.4,
  headSize: 0.36, upperArm: 0.27, lowerArm: 0.24, height: 1.8, eyeY: 1.64,
};

export class CharacterRig {
  readonly root = new THREE.Group();
  readonly bones = {} as Record<BoneName, THREE.Group>;
  readonly sockets: Record<'hand_r' | 'hand_l' | 'hip_r' | 'back' | 'head_top' | 'seat', THREE.Object3D>;
  readonly seatOffset = new THREE.Vector3(0, 0.86, 0.02);
  /** Meshes making up the head (hidden in first person). */
  readonly headMeshes: THREE.Mesh[] = [];
  /**
   * The hat as its own object (child of the neck bone), when built with `{ separateHat: true }`;
   * otherwise null and the hat is merged into the head mesh. Lets a hat be knocked off.
   */
  readonly hat: THREE.Group | null = null;
  private material: THREE.MeshPhongMaterial;
  private parts = new Map<THREE.Group, THREE.BufferGeometry[]>();
  private buildMeshes = true;

  /**
   * @param opts.meshes false builds only the bones and sockets (no geometry): for figures that a crowd
   *   renderer draws instanced, while gunplay and horses still use the sockets. Default true.
   * @param opts.separateHat true puts the hat boxes in their own mesh under `rig.hat`. Default false.
   */
  constructor(pal: CowboyPalette = DEFAULT_PALETTE, opts: CharacterRigOptions = {}) {
    this.buildMeshes = opts.meshes ?? true;
    const bare = !!opts.bare;
    const brows = opts.brows ?? true;
    const shoulderX = opts.shoulderX ?? 0.305;
    this.root.name = 'cowboy';
    this.material = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x2a2a2a, flatShading: true });
    const D = RIG_DIMS;
    const bone = (name: BoneName, parent: THREE.Object3D, x: number, y: number, z: number): THREE.Group => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(x, y, z);
      parent.add(g);
      this.bones[name] = g;
      return g;
    };
    const hips = bone('hips', this.root, 0, D.hipsY, 0);
    const torso = bone('torso', hips, 0, D.waistY - D.hipsY, 0);
    const neck = bone('neck', torso, 0, D.neckY - D.waistY, 0);
    const armL = bone('armL', torso, -shoulderX, D.shoulderY - D.waistY, 0);
    const armR = bone('armR', torso, shoulderX, D.shoulderY - D.waistY, 0);
    const elbowL = bone('elbowL', armL, 0, -D.upperArm, 0);
    const elbowR = bone('elbowR', armR, 0, -D.upperArm, 0);
    const wristL = bone('wristL', elbowL, 0, -D.lowerArm, 0);
    const wristR = bone('wristR', elbowR, 0, -D.lowerArm, 0);
    const legL = bone('legL', hips, -0.11, D.hipJointY - D.hipsY, 0);
    const legR = bone('legR', hips, 0.11, D.hipJointY - D.hipsY, 0);
    const kneeL = bone('kneeL', legL, 0, D.kneeY - D.hipJointY, 0);
    const kneeR = bone('kneeR', legR, 0, D.kneeY - D.hipJointY, 0);
    const ankleL = bone('ankleL', kneeL, 0, D.ankleY - D.kneeY, 0);
    const ankleR = bone('ankleR', kneeR, 0, D.ankleY - D.kneeY, 0);

    // --- hips: belt, buckle, holster
    this.box(hips, 0.44, 0.17, 0.26, 0, 0.0, 0, pal.pants);
    if (!bare) {
      this.box(hips, 0.46, 0.065, 0.28, 0, 0.065, 0, pal.belt);
      this.box(hips, 0.085, 0.055, 0.02, 0, 0.065, -0.145, pal.buckle);
      this.box(hips, 0.07, 0.2, 0.12, 0.25, -0.04, 0.02, pal.belt); // holster (empty)
    }
    // --- torso: shirt, vest panels, bandana, brass button
    this.box(torso, 0.46, 0.42, 0.25, 0, 0.21, 0, pal.shirt);
    this.box(torso, 0.52, 0.18, 0.27, 0, 0.33, 0, pal.shirt); // broad shoulders
    if (!bare) {
    this.box(torso, 0.15, 0.37, 0.03, -0.155, 0.2, -0.13, pal.vest);
    this.box(torso, 0.15, 0.37, 0.03, 0.155, 0.2, -0.13, pal.vest);
    this.box(torso, 0.48, 0.39, 0.03, 0, 0.21, 0.135, pal.vest);
    this.box(torso, 0.04, 0.37, 0.27, -0.235, 0.2, 0, pal.vest);
    this.box(torso, 0.04, 0.37, 0.27, 0.235, 0.2, 0, pal.vest);
    this.box(torso, 0.045, 0.045, 0.02, 0.155, 0.29, -0.148, pal.buckle);
    this.box(torso, 0.045, 0.045, 0.02, 0.155, 0.17, -0.148, pal.buckle);
    this.box(torso, 0.3, 0.07, 0.29, 0, 0.405, 0, pal.bandana);
    this.box(torso, 0.17, 0.1, 0.03, 0, 0.35, -0.145, pal.bandana);
    this.box(torso, 0.08, 0.06, 0.03, 0, 0.28, -0.145, pal.bandana);
    }
    // --- head (neck bone): head block, hair, face, hat. Big head = toy charm.
    const hs = D.headSize;
    const head = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => this.box(neck, w, h, d, x, y, z, c);
    const hy = (f: number) => 0.04 + hs * f; // height on the head, 0 = chin, 1 = crown
    head(0.14, 0.05, 0.14, 0, 0.02, 0, pal.skin); // neck
    head(hs, hs, hs * 0.92, 0, hy(0.5), 0, pal.skin);
    if (!bare) {
      head(hs + 0.012, 0.08, hs * 0.92 + 0.012, 0, hy(0.9), 0.004, pal.hair); // hair under the hat
      head(hs + 0.014, 0.16, 0.09, 0, hy(0.72), 0.14, pal.hair); // back of the hair
      head(0.03, 0.1, 0.1, -hs / 2 - 0.008, hy(0.72), 0.08, pal.hair); // sideburns
      head(0.03, 0.1, 0.1, hs / 2 + 0.008, hy(0.72), 0.08, pal.hair);
    }
    const fz = -hs * 0.46 - 0.006;
    head(0.06, 0.085, 0.02, -0.08, hy(0.56), fz, pal.eyes);
    head(0.06, 0.085, 0.02, 0.08, hy(0.56), fz, pal.eyes);
    head(0.022, 0.026, 0.01, -0.068, hy(0.6), fz - 0.011, '#ffffff'); // eye glints
    head(0.022, 0.026, 0.01, 0.092, hy(0.6), fz - 0.011, '#ffffff');
    if (brows) {
      head(0.085, 0.025, 0.02, -0.08, hy(0.73), fz, pal.hair); // eyebrows
      head(0.085, 0.025, 0.02, 0.08, hy(0.73), fz, pal.hair);
    }
    head(0.06, 0.07, 0.05, 0, hy(0.42), fz - 0.015, '#dc9e76'); // nose
    if (!bare) {
      head(0.2, 0.045, 0.03, 0, hy(0.29), fz - 0.006, pal.hair); // moustache
      head(0.04, 0.07, 0.03, -0.09, hy(0.22), fz - 0.006, pal.hair);
      head(0.04, 0.07, 0.03, 0.09, hy(0.22), fz - 0.006, pal.hair);
    }
    if (pal.mouth) head(0.1, 0.024, 0.012, 0, hy(0.18), fz, pal.mouth);
    head(0.03, 0.08, 0.13, -hs / 2 - 0.012, hy(0.48), 0, '#dc9e76'); // ears
    head(0.03, 0.08, 0.13, hs / 2 + 0.012, hy(0.48), 0, '#dc9e76');
    const hatY = hy(1) + 0.004;
    let hatParent: THREE.Group = neck;
    if (opts.separateHat) {
      hatParent = new THREE.Group();
      hatParent.name = 'hat';
      neck.add(hatParent);
      this.hat = hatParent;
    }
    const hat = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => { if (!bare) this.box(hatParent, w, h, d, x, y, z, c); };
    hat(0.7, 0.04, 0.64, 0, hatY, 0, pal.hat); // brim
    hat(0.56, 0.035, 0.12, 0, hatY + 0.03, 0.27, pal.hat); // brim curl back
    hat(0.12, 0.035, 0.46, -0.31, hatY + 0.03, 0, pal.hat); // brim curls at the sides
    hat(0.12, 0.035, 0.46, 0.31, hatY + 0.03, 0, pal.hat);
    hat(0.38, 0.055, 0.35, 0, hatY + 0.045, 0, pal.hatBand);
    hat(0.37, 0.16, 0.34, 0, hatY + 0.145, 0, pal.hat); // crown
    hat(0.12, 0.035, 0.35, 0, hatY + 0.235, 0, pal.hat); // crown crease ridge
    // --- arms: shirt sleeves, vest-free forearms, hands
    for (const [arm, elbow, wrist] of [[armL, elbowL, wristL], [armR, elbowR, wristR]] as const) {
      this.box(arm, 0.135, D.upperArm + 0.03, 0.14, 0, -D.upperArm / 2 + 0.01, 0, pal.sleeves ?? pal.shirt);
      this.box(elbow, 0.125, D.lowerArm, 0.13, 0, -D.lowerArm / 2, 0, pal.sleeves ?? pal.shirt);
      this.box(elbow, 0.135, 0.05, 0.14, 0, -D.lowerArm + 0.03, 0, pal.vest); // cuff
      this.box(wrist, 0.11, 0.12, 0.12, 0, -0.06, 0, pal.skin);
      this.box(wrist, 0.035, 0.06, 0.04, 0, -0.03, -0.07, pal.skin); // thumb
    }
    // --- legs: jeans, boot shafts, boots with heels
    for (const [leg, knee, ankle] of [[legL, kneeL, ankleL], [legR, kneeR, ankleR]] as const) {
      const ul = D.hipJointY - D.kneeY, ll = D.kneeY - D.ankleY;
      this.box(leg, 0.17, ul + 0.04, 0.19, 0, -ul / 2, 0, pal.pants);
      this.box(knee, 0.155, ll * 0.45, 0.17, 0, -ll * 0.22, 0, pal.pants);
      this.box(knee, 0.17, ll * 0.6, 0.185, 0, -ll * 0.7, 0, pal.boots);
      this.box(ankle, 0.16, 0.085, 0.3, 0, -0.045, -0.055, pal.boots);
      this.box(ankle, 0.14, 0.03, 0.06, 0, -0.075, 0.08, '#2a1a10'); // heel
    }
    for (const [g, geos] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(geos, false)!, this.material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `${g.name}_mesh`;
      g.add(mesh);
      if (g === neck || g === this.hat) this.headMeshes.push(mesh);
      geos.forEach((x) => x.dispose());
    }
    this.parts.clear();

    const socket = (name: string, parent: THREE.Object3D, x: number, y: number, z: number, rx = 0): THREE.Object3D => {
      const o = new THREE.Object3D();
      o.name = `socket_${name}`;
      o.position.set(x, y, z);
      o.rotation.x = rx;
      parent.add(o);
      return o;
    };
    this.sockets = {
      hand_r: socket('hand_r', wristR, 0, -0.07, 0, -Math.PI / 2),
      hand_l: socket('hand_l', wristL, 0, -0.07, 0, -Math.PI / 2),
      hip_r: socket('hip_r', hips, 0.25, -0.04, 0.02),
      back: socket('back', torso, 0, 0.25, 0.16),
      head_top: socket('head_top', neck, 0, hatY, 0),
      seat: socket('seat', this.root, 0, this.seatOffset.y, this.seatOffset.z),
    };
  }

  private box(parent: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, hex: string): void {
    if (!this.buildMeshes) return;
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    const c = new THREE.Color(hex);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    let arr = this.parts.get(parent);
    if (!arr) this.parts.set(parent, (arr = []));
    arr.push(g);
  }

  /** Apply a procedural pose (see sim/animation.ts for sign conventions). */
  applyPose(p: Pose): void {
    const b = this.bones;
    b.hips.position.y = RIG_DIMS.hipsY + p.hipsY;
    // bodyPitch / bodyRoll (optional) tip the whole figure about the hips: swimming, rolls, tumbles, vaults
    b.hips.rotation.set(-(p.bodyPitch ?? 0), p.hipsTwist, p.bodyRoll ?? 0);
    b.torso.rotation.set(-p.torsoPitch, p.torsoTwist, p.torsoRoll);
    b.neck.rotation.set(-p.headPitch, p.headYaw, 0);
    b.armL.rotation.set(p.armL.swing, 0, -p.armL.spread);
    b.armR.rotation.set(p.armR.swing, 0, p.armR.spread);
    b.elbowL.rotation.set(p.armL.bend, 0, 0);
    b.elbowR.rotation.set(p.armR.bend, 0, 0);
    b.legL.rotation.set(p.legL.swing, 0, -p.legL.spread);
    b.legR.rotation.set(p.legR.swing, 0, p.legR.spread);
    b.kneeL.rotation.set(-p.legL.bend, 0, 0);
    b.kneeR.rotation.set(-p.legR.bend, 0, 0);
    b.ankleL.rotation.set(p.legL.foot, 0, 0);
    b.ankleR.rotation.set(p.legR.foot, 0, 0);
  }

  setHeadVisible(v: boolean): void { for (const m of this.headMeshes) m.visible = v; }

  dispose(): void {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.material.dispose();
  }
}
