/**
 * Camera feel (frame rate): sprint framing (3.2 -> 3.6 m, +5 deg FOV), trauma shake, first-person head bob
 * (off by default), landing dip, lower pivot for low stances. Writes only the camera rig's cosmetic channels
 * (sprintBlend, shake*, posOffset, pivotDrop): it never touches yaw/pitch or gunplay's offsets, so aiming is
 * never disturbed and look input is never smoothed.
 */
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import { clamp } from '../../sim/math';
import type { MovementRuntime } from './runtime';

/** Smooth pseudo-noise in [-1, 1] (sum of incommensurate sines), cheap and deterministic. */
function noise(t: number, seed: number): number {
  return (Math.sin(t * 1.0 + seed) * 0.5 + Math.sin(t * 2.17 + seed * 1.7) * 0.3 + Math.sin(t * 3.71 + seed * 2.3) * 0.2);
}

export class CameraFeelSystem implements System<Game> {
  readonly name = 'movement_camera';
  private sprint = 0;
  private time = 0;
  private dipY = 0;
  private dipV = 0;
  private drop = 0;
  /** Last applied values, for tests. */
  readonly last = { shakeDeg: 0, bobY: 0, dipY: 0, sprint: 0 };

  constructor(private rt: MovementRuntime) {}

  frameUpdate(g: Game, dt: number): void {
    const rig = g.cameraRig;
    const s = this.rt.settings;
    const e = g.player;
    const m = e?.components.motor;
    if (!m) return;
    this.time += dt;
    const calm = s.reduceMotion;
    // sprint framing
    const sp = Math.hypot(m.vel.x, m.vel.z);
    const wantSprint = m.sprinting && sp > 5.4 && m.mode === 'ground' && !m.aiming ? 1 : 0;
    this.sprint += (wantSprint - this.sprint) * (1 - Math.exp(-dt / 0.18));
    rig.sprintBlend = this.sprint;
    rig.settings.sprintFovBoost = calm ? 0 : s.sprintFovBoost;
    // low stances lower the pivot / eye
    const dropWant = m.mode === 'slide' ? 0.35 : m.mode === 'roll' ? 0.45 : m.mode === 'swim' ? 0.45 : m.mode === 'down' ? (m.downLeft > 0 || m.downed ? 1.1 : 0.5) : 0;
    this.drop += (dropWant - this.drop) * (1 - Math.exp(-dt / 0.07));
    rig.pivotDrop = this.drop;
    // trauma shake: angle = trauma^2 x 2.5 deg, decay 1.6/s (gunplay.md J.6), x0.6 in third person
    this.rt.trauma = Math.max(0, this.rt.trauma - 1.6 * dt);
    const tr = this.rt.trauma;
    const k = calm ? 0 : clamp(s.shakeScale, 0, 1) * (rig.mode === 'tp' ? 0.6 : 1);
    const amp = tr * tr * k * (2.5 * Math.PI / 180);
    const t = this.time * 18;
    rig.shakePitch = amp * noise(t, 1.3);
    rig.shakeYaw = amp * noise(t, 4.1);
    rig.shakeRoll = amp * 0.6 * noise(t, 7.7);
    this.last.shakeDeg = (amp * 180) / Math.PI;
    // landing dip: a critically damped spring kicked by the impact
    if (this.rt.landImpact > 0) {
      if (s.landingDip && !calm) this.dipV -= Math.min(2.2, 0.12 * this.rt.landImpact);
      this.rt.landImpact = 0;
    }
    const w = 16;
    this.dipV += (-w * w * this.dipY - 2 * w * this.dipV) * Math.min(dt, 0.05);
    this.dipY += this.dipV * Math.min(dt, 0.05);
    this.dipY = clamp(this.dipY, -0.25, 0.05);
    // head bob (first person, off by default)
    let bobY = 0, bobX = 0;
    if (s.headBob && !calm && rig.mode === 'fp' && m.grounded && m.mode === 'ground' && sp > 0.5) {
      const a = 0.022 * Math.min(1, sp / 5);
      const ph = m.gaitPhase * Math.PI * 2;
      bobY = -a * (0.5 + 0.5 * Math.cos(2 * (ph - Math.PI / 2)));
      bobX = a * 0.5 * Math.sin(ph);
    }
    const dip = this.dipY * (rig.mode === 'fp' ? 1 : 0.5);
    rig.posOffset.x = Math.cos(rig.yaw) * bobX;
    rig.posOffset.z = -Math.sin(rig.yaw) * bobX;
    rig.posOffset.y = bobY + dip;
    this.last.bobY = bobY; this.last.dipY = dip; this.last.sprint = this.sprint;
  }
}
