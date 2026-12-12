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
}

export const DEFAULT_PALETTE: CowboyPalette = {
  skin: '#eab48c', shirt: '#e9dcc0', vest: '#7b4a2b', pants: '#46658f', boots: '#5a3520',
  hat: '#b98a52', hatBand: '#3b2618', bandana: '#c8372d', belt: '#2f2016', buckle: '#e0b33c', hair: '#6a3f22', eyes: '#1c1c22',
};

type BoneName = 'hips' | 'torso' | 'neck' | 'armL' | 'elbowL' | 'wristL' | 'armR' | 'elbowR' | 'wristR' | 'legL' | 'kneeL' | 'ankleL' | 'legR' | 'kneeR' | 'ankleR';

/** Rest heights, metres above the feet. */
export const RIG_DIMS = {
  hipsY: 0.92, ankleY: 0.09, kneeY: 0.47, hipJointY: 0.87, waistY: 1.0, shoulderY: 1.40, neckY: 1.46,
  headSize: 0.31, upperArm: 0.29, lowerArm: 0.25, height: 1.8, eyeY: 1.64,
};

export class CharacterRig {
  readonly root = new THREE.Group();
  readonly bones = {} as Record<BoneName, THREE.Group>;
  readonly sockets: Record<'hand_r' | 'hand_l' | 'hip_r' | 'back' | 'head_top' | 'seat', THREE.Object3D>;
  readonly seatOffset = new THREE.Vector3(0, 0.86, 0.02);
  /** Meshes making up the head (hidden in first person). */
  readonly headMeshes: THREE.Mesh[] = [];
  private material: THREE.MeshPhongMaterial;
  private parts = new Map<THREE.Group, THREE.BufferGeometry[]>();

  constructor(pal: CowboyPalette = DEFAULT_PALETTE) {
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
    const armL = bone('armL', torso, -0.305, D.shoulderY - D.waistY, 0);
    const armR = bone('armR', torso, 0.305, D.shoulderY - D.waistY, 0);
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
    this.box(hips, 0.46, 0.065, 0.28, 0, 0.065, 0, pal.belt);
    this.box(hips, 0.085, 0.055, 0.02, 0, 0.065, -0.145, pal.buckle);
    this.box(hips, 0.07, 0.2, 0.12, 0.25, -0.04, 0.02, pal.belt); // holster (empty)
    // --- torso: shirt, vest panels, bandana, collar, chest pocket
    this.box(torso, 0.46, 0.44, 0.25, 0, 0.23, 0, pal.shirt);
    this.box(torso, 0.5, 0.2, 0.27, 0, 0.36, 0, pal.shirt); // broad shoulders
    this.box(torso, 0.15, 0.4, 0.03, -0.155, 0.21, -0.13, pal.vest);
    this.box(torso, 0.15, 0.4, 0.03, 0.155, 0.21, -0.13, pal.vest);
    this.box(torso, 0.48, 0.42, 0.03, 0, 0.22, 0.135, pal.vest);
    this.box(torso, 0.04, 0.4, 0.27, -0.235, 0.21, 0, pal.vest);
    this.box(torso, 0.04, 0.4, 0.27, 0.235, 0.21, 0, pal.vest);
    this.box(torso, 0.05, 0.05, 0.02, 0.155, 0.32, -0.148, pal.buckle); // sheriff-free brass button
    this.box(torso, 0.3, 0.07, 0.29, 0, 0.445, 0, pal.bandana);
    this.box(torso, 0.16, 0.1, 0.03, 0, 0.39, -0.145, pal.bandana);
    this.box(torso, 0.08, 0.06, 0.03, 0, 0.32, -0.145, pal.bandana);
    // --- head (neck bone): head block, hair, face, hat
    const hs = D.headSize;
    const head = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => this.box(neck, w, h, d, x, y, z, c);
    head(0.13, 0.05, 0.13, 0, 0.02, 0, pal.skin); // neck
    head(hs, hs, hs * 0.94, 0, 0.04 + hs / 2, 0, pal.skin);
    head(hs + 0.01, 0.07, hs * 0.94 + 0.01, 0, 0.04 + hs - 0.05, 0.005, pal.hair); // hair under the hat
    head(hs + 0.012, 0.12, 0.08, 0, 0.04 + hs - 0.1, 0.12, pal.hair); // back of the hair
    const fz = -hs * 0.47 - 0.006;
    head(0.05, 0.07, 0.02, -0.068, 0.22, fz, pal.eyes);
    head(0.05, 0.07, 0.02, 0.068, 0.22, fz, pal.eyes);
    head(0.018, 0.022, 0.01, -0.058, 0.237, fz - 0.011, '#ffffff'); // eye glints
    head(0.018, 0.022, 0.01, 0.078, 0.237, fz - 0.011, '#ffffff');
    head(0.075, 0.022, 0.02, -0.07, 0.275, fz, pal.hair); // eyebrows
    head(0.075, 0.022, 0.02, 0.07, 0.275, fz, pal.hair);
    head(0.055, 0.06, 0.045, 0, 0.17, fz - 0.012, '#d99c74'); // nose
    head(0.18, 0.04, 0.025, 0, 0.12, fz - 0.004, pal.hair); // moustache
    head(0.035, 0.06, 0.025, -0.08, 0.095, fz - 0.004, pal.hair);
    head(0.035, 0.06, 0.025, 0.08, 0.095, fz - 0.004, pal.hair);
    head(0.03, 0.06, 0.12, -hs / 2 - 0.012, 0.17, 0, '#d99c74'); // ears
    head(0.03, 0.06, 0.12, hs / 2 + 0.012, 0.17, 0, '#d99c74');
    const hatY = 0.04 + hs + 0.005;
    head(0.62, 0.035, 0.56, 0, hatY, 0, pal.hat); // brim
    head(0.5, 0.03, 0.12, 0, hatY + 0.025, 0.23, pal.hat); // brim curl back
    head(0.12, 0.03, 0.4, -0.27, hatY + 0.025, 0, pal.hat); // brim curl sides
    head(0.12, 0.03, 0.4, 0.27, hatY + 0.025, 0, pal.hat);
    head(0.33, 0.05, 0.31, 0, hatY + 0.04, 0, pal.hatBand);
    head(0.32, 0.14, 0.3, 0, hatY + 0.13, 0, pal.hat); // crown
    head(0.1, 0.03, 0.31, 0, hatY + 0.205, 0, pal.hat); // crown crease ridge
    // --- arms: shirt sleeves, vest-free forearms, hands
    for (const [arm, elbow, wrist] of [[armL, elbowL, wristL], [armR, elbowR, wristR]] as const) {
      this.box(arm, 0.135, D.upperArm + 0.03, 0.14, 0, -D.upperArm / 2 + 0.01, 0, pal.shirt);
      this.box(elbow, 0.125, D.lowerArm, 0.13, 0, -D.lowerArm / 2, 0, pal.shirt);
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
      if (g === neck) this.headMeshes.push(mesh);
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
    b.hips.rotation.set(0, p.hipsTwist, 0);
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
