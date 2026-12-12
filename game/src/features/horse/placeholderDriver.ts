/**
 * TEMPORARY PLACEHOLDER. DELETE WHEN @rules/horse LANDS (rulesDriver.ts replaces it).
 *
 * Moves the horse at the design doc's reference gait speeds so the rig, rider and camera can be
 * built and judged before the rules package's stepHorse exists. It has no obstacles, no jumps, no
 * fear and a crude stamina; none of its numbers are authoritative and nothing else may copy them.
 */
import type { Vec3 } from '../../sim/math';
import { GaitClock, GAITS, gaitForSpeed, type AnimGait } from './gait';
import { legsFromClock, makeDims, type LegDrive } from './pose';
import type { DriverContext, HorseDriver, HorseFrame, MountRequest, RideInput } from './driver';

const LADDER: AnimGait[] = ['halt', 'walk', 'trot', 'canter', 'gallop'];
const SPEED: Record<string, number> = { halt: 0, walk: 1.8, trot: 3.8, canter: 6.8, gallop: 14.25, push: 15.7, reverse: -1 };
const TURN: Record<string, number> = { halt: 100, walk: 110, trot: 95, canter: 75, gallop: 55, push: 45, reverse: 60 };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class PlaceholderDriver implements HorseDriver {
  readonly kind = 'placeholder' as const;
  readonly frame: HorseFrame;
  readonly topSpeed: number;
  private sel: AnimGait = 'walk';
  private clock = new GaitClock();
  private legs: LegDrive[] = [];
  private riderT = 0;
  private shown: AnimGait = 'halt';

  constructor(pos: Vec3, heading: number, readonly heightM: number) {
    this.topSpeed = 14.25 * Math.min(1, Math.max(0.8, 0.55 + 0.3 * heightM));
    this.frame = {
      pos: { ...pos }, vel: { x: 0, y: 0, z: 0 }, heading, yawRate: 0, speed: 0, lean: 0, pitch: 0, riderLean: 0,
      gait: 'halt', selectedGait: 'walk', action: 'none', actionU: 0, airborne: false, stamina: 150, staminaMax: 150, winded: false,
      fear: 0, hpFrac: 1, bondLevel: 0, mountSway: 0, stridePhase: 0, strideHz: 0, lead: 'right', suspension: false, cruise: false,
      roadFollow: false, brainMode: 'waiting', waterState: 'dry', rider: { phase: 'none', variant: null, side: null, t: 0, dur: 0 },
      cues: [], legs: null, prevGait: 'halt', blend: 1,
    };
  }

  place(pos: Vec3, heading: number): void { Object.assign(this.frame.pos, pos); this.frame.heading = heading; this.frame.speed = 0; }

  step(inp: RideInput, dt: number, ctx: DriverContext): HorseFrame {
    const f = this.frame;
    f.cues = [];
    const ridden = f.rider.phase === 'mounted';
    if (ridden) {
      if (inp.gait) this.sel = inp.gait;
      const i = LADDER.indexOf(this.sel);
      if (inp.gaitUp) this.sel = LADDER[Math.min(4, Math.max(1, i + 1))]!;
      if (inp.gaitDown) this.sel = LADDER[Math.max(1, i - 1)]!;
      if (inp.cruiseToggle) f.cruise = !f.cruise;
      if (inp.brake) f.cruise = false;
    }
    const go = ridden && (inp.moveHeld || f.cruise);
    let gait: AnimGait = go ? this.sel : 'halt';
    if (gait === 'gallop' && inp.push && f.stamina > 1) gait = 'push';
    let target = go ? SPEED[gait]! * (gait === 'gallop' || gait === 'push' ? this.topSpeed / 14.25 : 1) : 0;
    if (ridden && inp.brake && Math.abs(f.speed) < 0.3 && !go) target = -1;
    const a0 = 4.0;
    if (f.speed < target) f.speed = Math.min(target, f.speed + a0 * (1 - 0.55 * f.speed / this.topSpeed) * dt);
    else f.speed = Math.max(target, f.speed - (inp.brake ? 9 : 3) * dt);
    // steering: camera-relative heading, yaw rate filtered with tau 0.1 s
    let want = 0;
    const shown = gaitForSpeed(this.shown, f.speed);
    const wmax = (TURN[shown] ?? 100) * Math.PI / 180;
    if (ridden && inp.desiredHeading !== null && (inp.moveHeld || f.cruise)) want = Math.max(-wmax, Math.min(wmax, wrap(inp.desiredHeading - f.heading) * 6));
    if (ridden && inp.steerMode === 'rein') want = inp.steer * wmax;
    f.yawRate += (want - f.yawRate) * (1 - Math.exp(-dt / 0.1));
    f.heading = wrap(f.heading + f.yawRate * dt);
    f.pos.x += -Math.sin(f.heading) * f.speed * dt;
    f.pos.z += -Math.cos(f.heading) * f.speed * dt;
    const g = ctx.probe.sample(f.pos.x, f.pos.z);
    f.pos.y = g.height;
    f.vel.x = -Math.sin(f.heading) * f.speed; f.vel.z = -Math.cos(f.heading) * f.speed; f.vel.y = 0;
    // ground pitch from the terrain under fore and hind hooves
    const ahead = ctx.probe.sample(f.pos.x - Math.sin(f.heading) * 0.6, f.pos.z - Math.cos(f.heading) * 0.6).height;
    const behind = ctx.probe.sample(f.pos.x + Math.sin(f.heading) * 0.6, f.pos.z + Math.cos(f.heading) * 0.6).height;
    f.pitch += (Math.atan2(ahead - behind, 1.2) - f.pitch) * (1 - Math.exp(-dt / 0.12));
    f.lean += (Math.max(-0.21, Math.min(0.21, Math.atan(f.speed * f.yawRate / 9.81))) - f.lean) * (1 - Math.exp(-dt / 0.12));
    f.riderLean = f.lean * 1.2;
    // crude stamina
    const rate = shown === 'gallop' ? (gait === 'push' ? -8 : -1.2) : shown === 'canter' ? 1.5 : shown === 'trot' ? 4 : 8;
    f.stamina = Math.max(0, Math.min(f.staminaMax, f.stamina + rate * dt));
    // rider timeline
    if (f.rider.phase === 'mounting' || f.rider.phase === 'dismounting') {
      this.riderT += dt;
      f.rider.t = this.riderT;
      if (this.riderT >= f.rider.dur) {
        const was = f.rider.phase;
        f.rider.phase = was === 'mounting' ? 'mounted' : 'none';
        f.cues.push(was === 'mounting' ? { type: 'mounted', variant: f.rider.variant ?? 'standard' } : { type: 'dismounted', variant: 'dismount' });
      }
    }
    // stride: the client's own clock while placeholder
    const prev = this.shown;
    this.shown = shown === 'gallop' && gait === 'push' ? 'push' : shown;
    if (prev !== this.shown) f.cues.push({ type: 'gait_changed', from: prev, to: this.shown });
    const lead = f.yawRate > 0.15 ? 'left' : f.yawRate < -0.15 ? 'right' : this.clock.lead;
    const contacts = this.clock.step(dt, this.shown, f.speed, this.heightM, lead);
    for (const c of contacts) f.cues.push({ type: 'hoofbeat', leg: c.leg, surface: g.surface, intensity: Math.min(1, 0.3 + Math.abs(f.speed) / 15), pos: { ...f.pos } });
    this.legs = legsFromClock(this.clock, f.speed, makeDimsCached(this.heightM), this.legs);
    f.legs = this.legs;
    f.gait = this.clock.gait; f.prevGait = this.clock.prevGait; f.blend = this.clock.blend;
    f.stridePhase = this.clock.phase; f.strideHz = this.clock.hz; f.lead = this.clock.lead; f.suspension = this.clock.suspended;
    f.selectedGait = this.sel;
    f.mountSway = Math.min(1, (GAITS[this.shown]?.sway ?? 0) + 0.004 * Math.abs(f.yawRate * 57.3));
    return f;
  }

  mount(req: MountRequest) {
    const f = this.frame;
    const dx = req.riderPos.x - f.pos.x, dz = req.riderPos.z - f.pos.z;
    if (Math.hypot(dx, dz) > 2.6 || f.rider.phase !== 'none') return { ok: false, reason: 'too_far', dur: 0, side: 'left' as const, variant: 'standard' };
    const rx = Math.cos(f.heading), rz = -Math.sin(f.heading);
    const side = dx * rx + dz * rz > 0 ? 'right' as const : 'left' as const;
    const running = Math.hypot(req.riderVel.x, req.riderVel.z) > 3;
    const dur = req.instant ? 0 : running ? 0.35 : 0.6;
    f.rider = { phase: dur ? 'mounting' : 'mounted', variant: running ? 'running' : 'standard', side, t: 0, dur };
    if (running) { f.speed = Math.max(f.speed, Math.hypot(req.riderVel.x, req.riderVel.z)); this.sel = f.speed > 5 ? 'canter' : 'trot'; }
    this.riderT = 0;
    return { ok: true, dur, side, variant: f.rider.variant! };
  }

  dismount(_kind: 'tap' | 'hold', _cameraYaw: number, instant = false) {
    const f = this.frame;
    if (f.rider.phase !== 'mounted') return { ok: false, reason: 'not_mounted', dur: 0, side: 'left' as const };
    const dur = instant ? 0 : 0.5;
    f.rider = { phase: dur ? 'dismounting' : 'none', variant: 'dismount', side: 'left', t: 0, dur };
    f.cruise = false;
    this.riderT = 0;
    return { ok: true, dur, side: 'left' as const };
  }

  whistle() { return { result: 'placeholder' }; }
  follow(): void {}
  hitch(): boolean { return false; }
}

const dimsCache = new Map<number, ReturnType<typeof makeDims>>();
function makeDimsCached(h: number) {
  let d = dimsCache.get(h);
  if (!d) dimsCache.set(h, (d = makeDims(h)));
  return d;
}
