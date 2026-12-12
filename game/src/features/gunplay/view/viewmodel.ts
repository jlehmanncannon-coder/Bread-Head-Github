/**
 * First-person viewmodel: blocky arms and the weapon in front of the camera, drawn in its own pass
 * over a cleared depth buffer (game.afterRender), so it never clips into walls.
 *
 * Everything here is cosmetic and procedural, driven by the weapon pose the rules output
 * (carry progress, part travel, reload, the lever dip, visual kick) and by ADS progress:
 * - hip: the gun sits low right with a slight cant; idle sway, walk bob and a little look-lag;
 * - aimed: the gun's `aim` anchor sits exactly on the view axis, sights aligned, no cant, no lag;
 * - the lever throw dips the viewmodel by at most 1.5 degrees and returns; the camera never moves (D.5).
 */
import * as THREE from 'three';
import { DEFAULT_PALETTE } from '../../../render/characterRig';
import type { GunModel } from '../ports/models';
import { VIEWMODEL } from '../tuning';

export interface ViewmodelFrame {
  /** 0..1 eased ADS progress. */
  ads: number;
  /** 0 holstered (below the view) .. 1 up. */
  carry: number;
  reloading: boolean;
  /** 0..1 through the current reload act, for the hand motion. */
  reloadPhase: number;
  dipDeg: number;
  kickM: number;
  /** Transient recoil (deg): the gun rises with the view a bit more than the camera. */
  recoilPitchDeg: number;
  /** Ground speed m/s and whether moving on the ground, for the bob. */
  speed: number;
  grounded: boolean;
  /** Look delta this frame (radians), for look-lag. */
  lookDx: number;
  lookDy: number;
  /** Real seconds. */
  dt: number;
  /** World light, from the sky: direction (world, toward the light), colours and intensities. */
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  /** Camera world rotation, to bring the light into view space. */
  cameraQuat: THREE.Quaternion;
  /** Gilded Hour warm grade 0..1. */
  gilded: number;
}

const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qi = new THREE.Quaternion();
const _e = new THREE.Euler();
const _m = new THREE.Matrix4();
const _hand = new THREE.Vector3();
const _support = new THREE.Vector3();
const _Z = new THREE.Vector3(0, 0, 1);

/** A box limb stretched between two points each frame. */
class Limb {
  readonly mesh: THREE.Mesh;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, private readonly thick: number) {
    this.mesh = new THREE.Mesh(geo, mat);
  }
  set(a: THREE.Vector3, b: THREE.Vector3): void {
    _v.subVectors(b, a);
    const len = _v.length();
    this.mesh.position.copy(a).addScaledVector(_v, 0.5);
    this.mesh.quaternion.setFromUnitVectors(_Z, _v.multiplyScalar(1 / Math.max(len, 1e-6)));
    this.mesh.scale.set(this.thick, this.thick, len);
  }
}

function coloredBox(w: number, h: number, d: number, color: string): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const c = new THREE.Color(color);
  const n = g.attributes.position!.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export class Viewmodel {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  /** Everything in view space hangs here. */
  private readonly rigRoot = new THREE.Group();
  private readonly gunHolder = new THREE.Group();
  private gun: GunModel | null = null;
  private twoHanded = false;
  private readonly sun = new THREE.DirectionalLight(0xffffff, 2);
  private readonly hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  private readonly armR: Limb;
  private readonly armL: Limb;
  private readonly handR: THREE.Mesh;
  private readonly handL: THREE.Mesh;
  private readonly cuffR: THREE.Mesh;
  private readonly cuffL: THREE.Mesh;
  private t = 0;
  private bobPhase = 0;
  private bobAmp = 0;
  private lagX = 0;
  private lagY = 0;
  private aimLocal = new THREE.Vector3(0, 0.07, 0);
  private sightPitch = 0;
  visible = true;
  /** Muzzle flash drawn in the viewmodel pass so it sits exactly on the gun's muzzle on screen. */
  private readonly flashGroup = new THREE.Group();
  private readonly flashLight = new THREE.PointLight(0xffb060, 0, 3, 2);
  private flashT = 1;

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(VIEWMODEL.fov, aspect, 0.01, 10);
    this.scene.add(this.rigRoot, this.sun, this.hemi, this.sun.target);
    this.rigRoot.add(this.gunHolder);
    const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x202020, flatShading: true });
    const pal = DEFAULT_PALETTE;
    const sleeve = coloredBox(1, 1, 1, pal.shirt);
    this.armR = new Limb(sleeve, mat, 0.085);
    this.armL = new Limb(sleeve, mat, 0.085);
    const hand = coloredBox(0.085, 0.095, 0.1, pal.skin);
    const cuff = coloredBox(0.105, 0.105, 0.04, pal.vest);
    this.handR = new THREE.Mesh(hand, mat);
    this.handL = new THREE.Mesh(hand, mat);
    this.cuffR = new THREE.Mesh(cuff, mat);
    this.cuffL = new THREE.Mesh(cuff, mat);
    this.rigRoot.add(this.armR.mesh, this.armL.mesh, this.handR, this.handL, this.cuffR, this.cuffL);
    // flash: three crossed additive quads (two along the bore, one face-on) and a short light on the hands
    const tex = flashTexture();
    const geo = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: 0xffe0a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }));
      if (i === 0) { m.rotation.y = Math.PI / 2; m.scale.set(0.2, 0.08, 1); m.position.z = -0.07; }
      if (i === 1) { m.rotation.set(0, Math.PI / 2, Math.PI / 2); m.scale.set(0.2, 0.08, 1); m.position.z = -0.07; m.rotation.order = 'YXZ'; }
      if (i === 2) { m.scale.set(0.09, 0.09, 1); m.position.z = -0.01; }
      m.renderOrder = 10;
      this.flashGroup.add(m);
    }
    this.flashGroup.visible = false;
    this.scene.add(this.flashLight);
  }

  /** Show the muzzle flash for two frames (J.3). */
  flash(scale: number): void {
    this.flashT = 0;
    this.flashGroup.scale.setScalar(scale);
    this.flashGroup.rotation.z = Math.random() * Math.PI;
  }

  setAspect(aspect: number): void { this.camera.aspect = aspect; this.camera.updateProjectionMatrix(); }

  /** Put a weapon in the hands (null = empty hands, lowered). */
  setGun(gun: GunModel | null, twoHanded: boolean): void {
    if (this.gun) this.gunHolder.remove(this.gun.root);
    this.gun = gun;
    this.twoHanded = twoHanded;
    if (!gun) return;
    gun.root.position.set(0, 0, 0);
    gun.root.rotation.set(0, 0, 0);
    gun.root.updateMatrixWorld(true);
    this.gunHolder.add(gun.root);
    gun.root.traverse((o) => { o.frustumCulled = false; });
    (gun.anchors.muzzle ?? gun.root).add(this.flashGroup);
    // where the sight line is, in gun space: the aim anchor, and the pitch that levels rear-to-front
    const aim = gun.anchors.aim ?? gun.anchors.sight_rear;
    this.aimLocal.set(0, 0.07, 0);
    if (aim) this.localOf(gun, aim, this.aimLocal);
    this.sightPitch = 0;
    const r = gun.anchors.sight_rear, f = gun.anchors.sight_front;
    if (r && f) {
      this.localOf(gun, r, _v2);
      this.localOf(gun, f, _v);
      const dz = _v2.z - _v.z;
      if (dz > 0.02) this.sightPitch = -Math.atan2(_v.y - _v2.y, dz); // rotation that levels rear-to-front
    }
  }

  /** Position of an anchor in the gun's root space. */
  private localOf(gun: GunModel, o: THREE.Object3D, out: THREE.Vector3): THREE.Vector3 {
    gun.root.updateMatrixWorld(true);
    out.setFromMatrixPosition(o.matrixWorld);
    _m.copy(gun.root.matrixWorld).invert();
    return out.applyMatrix4(_m);
  }

  /** Muzzle position and forward direction in VIEW space (for flash placement in first person). */
  muzzleView(outPos: THREE.Vector3, outDir: THREE.Vector3): boolean {
    const m = this.gun?.anchors.muzzle;
    if (!m || !this.gun) return false;
    this.rigRoot.updateMatrixWorld(true);
    outPos.setFromMatrixPosition(m.matrixWorld);
    outDir.set(0, 0, -1).applyQuaternion(this.gun.root.getWorldQuaternion(_q));
    return true;
  }

  /** An anchor's position in view space (ejection port for cases). */
  anchorView(name: string, out: THREE.Vector3): boolean {
    const a = this.gun?.anchors[name];
    if (!a) return false;
    this.rigRoot.updateMatrixWorld(true);
    out.setFromMatrixPosition(a.matrixWorld);
    return true;
  }

  update(f: ViewmodelFrame): void {
    const V = VIEWMODEL;
    this.t += f.dt;
    const ads = f.ads;
    const hip = 1 - ads;
    // --- walk bob (fades out when aimed)
    const moving = f.grounded ? Math.min(1, f.speed / 3.5) : 0;
    this.bobAmp += (moving - this.bobAmp) * Math.min(1, f.dt * 8);
    this.bobPhase += f.dt * (1.6 + f.speed * 0.55) * Math.PI;
    const bob = this.bobAmp * (1 - ads * 0.85);
    const bobX = Math.sin(this.bobPhase) * V.bobAmp * bob;
    const bobY = -Math.abs(Math.cos(this.bobPhase)) * V.bobAmp * 1.2 * bob;
    // --- idle sway (hip only; aimed sway is real and moves the camera)
    const idle = hip * V.idleAmp;
    const swX = Math.sin(this.t * V.idleHz * 2 * Math.PI) * idle;
    const swY = Math.sin(this.t * V.idleHz * 4 * Math.PI + 0.7) * idle * 0.6;
    // --- look lag: the gun trails the view a touch and catches up (never the aim itself)
    const lagK = V.lookLag * (1 - ads * 0.9);
    this.lagX = clampAbs(this.lagX + f.lookDx * lagK, V.lookLagMax);
    this.lagY = clampAbs(this.lagY + f.lookDy * lagK, V.lookLagMax);
    const decay = Math.exp(-f.dt * 14);
    this.lagX *= decay; this.lagY *= decay;

    // --- base placement: hip vs aimed
    const hipPos = this.twoHanded ? V.hipTwoHanded : V.hipOneHanded;
    const relief = this.twoHanded ? V.adsEyeRelief.two_handed : V.adsEyeRelief.one_handed;
    // aimed: aim anchor on the axis at -relief, rotated so the sight line is level
    // P = (0, 0, -relief) - Rx(sightPitch) * aimLocal
    const cs = Math.cos(this.sightPitch), sn = Math.sin(this.sightPitch), A = this.aimLocal;
    const ax = -A.x, ay = -(A.y * cs - A.z * sn);
    const az = -relief - (A.y * sn + A.z * cs);
    let px = lerp(hipPos.x, ax, ads), py = lerp(hipPos.y, ay, ads), pz = lerp(hipPos.z, az, ads);
    let rx = lerp(0.02, this.sightPitch, ads), ry = lerp(0.035, 0, ads), rz = lerp(V.hipCant, 0, ads);
    px += bobX + swX - this.lagX * 0.6; py += bobY + swY + this.lagY * 0.6;
    ry += this.lagX * 1.2; rx += this.lagY * 1.2;
    rz += -bobX * 1.5 * V.bobRoll / V.bobAmp * 0.02;
    // --- carry: lowered below the view and turned when holstered or drawing
    const c = easeOut(f.carry);
    py -= (1 - c) * V.loweredDrop;
    rx -= (1 - c) * 0.9;
    // --- reload: roll the gun toward the support hand, tilt up
    const rl = f.reloading ? 1 : 0;
    this.reloadBlend += (rl - this.reloadBlend) * Math.min(1, f.dt * 12);
    const rb = this.reloadBlend;
    rz += rb * (this.twoHanded ? 0.55 : 0.75);
    rx += rb * 0.25;
    px -= rb * 0.06; py += rb * 0.03;
    // --- lever dip (D.5, at most 1.5 degrees) and the visual kick
    rx -= (f.dipDeg * Math.PI) / 180;
    pz += f.kickM;
    rx += f.kickM * 2.2 + (f.recoilPitchDeg * Math.PI / 180) * 0.35;
    py += f.kickM * 0.2;

    this.gunHolder.position.set(px, py, pz);
    this.gunHolder.rotation.set(rx, ry, rz, 'YXZ');
    this.gunHolder.updateMatrixWorld(true);

    // --- hands and arms
    const gun = this.gun;
    _hand.set(0, -0.045, 0.02).applyMatrix4(this.gunHolder.matrixWorld);
    this.handR.position.copy(_hand);
    this.handR.quaternion.copy(this.gunHolder.quaternion);
    const elbowR = _v2.set(0.3 + hip * 0.04, -0.46, -0.16 + ads * 0.04);
    this.cuffR.position.copy(_hand).lerp(elbowR, 0.18);
    this.cuffR.quaternion.copy(this.handR.quaternion);
    this.armR.set(this.cuffR.position, elbowR);
    let showL = true;
    if (gun && this.twoHanded && gun.anchors.support_hand && rb < 0.5) {
      _support.setFromMatrixPosition(gun.anchors.support_hand.matrixWorld);
    } else if (gun && rb > 0.01 && gun.anchors.loading) {
      // reloading: the support hand works at the loading gate / breech, with a small per-round pump
      _support.setFromMatrixPosition(gun.anchors.loading.matrixWorld);
      _support.x += 0.05 - Math.sin(f.reloadPhase * Math.PI) * 0.04;
      _support.y -= 0.03 + Math.sin(f.reloadPhase * Math.PI) * 0.03;
    } else if (!this.twoHanded && ads > 0.05) {
      // one-handed gun aimed: the support hand cups the grip (two-hand hold)
      _support.set(-0.035, -0.065, 0.0).applyMatrix4(this.gunHolder.matrixWorld);
      _support.x = lerp(-0.25, _support.x, ads);
      _support.y = lerp(-0.5, _support.y, ads);
    } else showL = false;
    this.handL.visible = this.armL.mesh.visible = this.cuffL.visible = showL && c > 0.05;
    if (showL) {
      this.handL.position.copy(_support);
      this.handL.quaternion.copy(this.gunHolder.quaternion);
      const elbowL = _v.set(-0.26, -0.46, -0.14);
      this.cuffL.position.copy(_support).lerp(elbowL, 0.18);
      this.cuffL.quaternion.copy(this.handL.quaternion);
      this.armL.set(this.cuffL.position, elbowL);
    }
    this.handR.visible = this.armR.mesh.visible = this.cuffR.visible = !!gun || c > 0.05;

    // --- light in view space, plus the Gilded Hour's warm grade
    _qi.copy(f.cameraQuat).invert();
    this.sun.position.copy(f.sunDir).applyQuaternion(_qi).multiplyScalar(5);
    this.sun.target.position.set(0, 0, 0);
    this.sun.color.copy(f.sunColor);
    this.sun.intensity = f.sunIntensity;
    this.hemi.color.copy(f.hemiSky);
    this.hemi.groundColor.copy(f.hemiGround);
    this.hemi.intensity = f.hemiIntensity;
    // hemisphere "up" in view space
    this.hemi.position.set(0, 1, 0).applyQuaternion(_qi);
    if (f.gilded > 0) {
      this.sun.color.lerp(GOLD, f.gilded * 0.35);
      this.hemi.color.lerp(GOLD, f.gilded * 0.35);
    }
    // flash: visible for 1/30 s, the light a little longer
    this.flashT += f.dt;
    this.flashGroup.visible = this.flashT < 1 / 30;
    this.flashLight.intensity = this.flashT < 0.06 ? 6 * (1 - this.flashT / 0.06) : 0;
    if (this.flashLight.intensity > 0) this.flashGroup.getWorldPosition(this.flashLight.position);
    // a viewmodel FOV that narrows slightly when aimed so the gun reads larger
    const fov = V.fov * (1 - 0.12 * ads);
    if (Math.abs(this.camera.fov - fov) > 1e-3) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    void _e;
  }
  private reloadBlend = 0;

  /** Draw over the frame with a cleared depth buffer. */
  render(renderer: THREE.WebGLRenderer): void {
    if (!this.visible) return;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
    renderer.autoClear = auto;
  }
}

const GOLD = new THREE.Color(0xffe2a8);

function flashTexture(): THREE.Texture {
  const size = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,240,1)');
  g.addColorStop(0.3, 'rgba(255,215,110,0.9)');
  g.addColorStop(0.65, 'rgba(255,130,30,0.3)');
  g.addColorStop(1, 'rgba(255,80,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clampAbs = (v: number, m: number) => (v > m ? m : v < -m ? -m : v);
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
