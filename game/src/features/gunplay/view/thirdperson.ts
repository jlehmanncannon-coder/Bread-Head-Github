/**
 * Third-person presentation for any figure with a blocky rig: the gun in the right-hand socket when drawn,
 * holstered on the hip (sidearms) or slung on the back (long guns), and a raised-aim arm pose layered on
 * top of the procedural animation (the engine's Animator already ran this frame; we adjust the arm bones).
 * Long guns are held two-handed; one-handed guns take a two-hand hold while aiming.
 */
import * as THREE from 'three';
import type { CharacterRig } from '../../../render/characterRig';
import type { GunModel } from '../ports/models';

export interface HeldPose {
  /** 0 holstered .. 1 drawn. */
  carry: number;
  /** 0 low ready .. 1 aimed (ADS, or recently fired from the hip). */
  raise: number;
  /** Look pitch (radians, + up) and the yaw of the aim relative to the body (radians). */
  pitch: number;
  yawRel: number;
  twoHanded: boolean;
  reloading: boolean;
  /** Visual kick 0..~0.1 m. */
  kick: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class HeldWeapon {
  /** The model in the hand, if any; holstered copies live on hip and back. */
  inHand: GunModel | null = null;
  holsters = new Map<string, GunModel>();
  private readonly fix = new THREE.Group();

  constructor(readonly rig: CharacterRig) {
    this.fix.name = 'gun_in_hand';
    rig.sockets.hand_r.add(this.fix);
  }

  setInHand(m: GunModel | null): void {
    if (this.inHand) this.fix.remove(this.inHand.root);
    this.inHand = m;
    if (m) {
      m.root.position.set(0, 0, 0);
      m.root.rotation.set(0, 0, 0);
      this.fix.add(m.root);
    }
  }

  /** Put a holstered copy on the body (sidearm: hip, long gun: back). */
  setHolstered(key: string, m: GunModel | null, where: 'hip' | 'back'): void {
    const old = this.holsters.get(key);
    if (old) old.root.removeFromParent();
    this.holsters.delete(key);
    if (!m) return;
    this.holsters.set(key, m);
    if (where === 'hip') {
      this.rig.sockets.hip_r.add(m.root);
      // muzzle down along the leg, grip up and back
      m.root.position.set(0.03, 0.02, 0.02);
      m.root.rotation.set(Math.PI / 2 - 0.12, 0, 0);
    } else {
      this.rig.sockets.back.add(m.root);
      // slung diagonally across the back, muzzle up over the right shoulder
      m.root.position.set(0, -0.12, 0.05);
      m.root.rotation.set(-Math.PI / 2 + 0.25, 0, 0.55);
    }
  }

  setHolsterVisible(key: string, v: boolean): void { const m = this.holsters.get(key); if (m) m.root.visible = v; }

  /** Layer the aim pose onto the rig's arms (after the engine's Animator applied its pose this frame). */
  applyPose(p: HeldPose): void {
    const b = this.rig.bones;
    const c = p.carry;
    if (c <= 0.001) return;
    const pitch = Math.max(-1.1, Math.min(1.1, p.pitch));
    const raise = p.raise;
    // right arm: from low ready (forward, elbow bent) to aimed (straight along the view)
    const swingAim = Math.PI / 2 + pitch;
    const swingReady = 0.55 + pitch * 0.3;
    const swingR = lerp(swingReady, swingAim, raise) - (p.reloading ? 0.35 : 0);
    b.armR.rotation.x = lerp(b.armR.rotation.x, swingR, c);
    b.armR.rotation.z = lerp(b.armR.rotation.z, lerp(0.05, -0.32, raise), c);
    b.armR.rotation.y = lerp(b.armR.rotation.y, p.yawRel * 0.5, c);
    b.elbowR.rotation.x = lerp(b.elbowR.rotation.x, lerp(0.9, 0.12, raise) + p.kick * 4 + (p.reloading ? 0.6 : 0), c);
    // left arm: supports long guns always, pistols when aimed
    const support = p.twoHanded ? 1 : raise * 0.85;
    if (support > 0.01) {
      const swingL = lerp(0.6, Math.PI / 2 + pitch - 0.05, Math.max(raise, p.twoHanded ? 0.6 : 0));
      b.armL.rotation.x = lerp(b.armL.rotation.x, swingL, c * support);
      b.armL.rotation.z = lerp(b.armL.rotation.z, p.twoHanded ? 0.55 : 0.62, c * support);
      b.elbowL.rotation.x = lerp(b.elbowL.rotation.x, p.twoHanded ? 0.5 : 0.35, c * support);
    }
    // the torso turns a little toward the aim; the head follows the view
    b.torso.rotation.y += p.yawRel * 0.4 * c;
    // the gun rides the wrist socket; keep it level with the view as it comes up
    this.fix.rotation.set(lerp(0.2, 0, raise) - p.kick * 3, 0, 0);
  }
}
