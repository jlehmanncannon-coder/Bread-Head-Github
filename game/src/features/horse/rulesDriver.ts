/**
 * The horse driver backed by @rules/horse: every speed, turn, skid, jump, refusal, stamina, fear and rider timing
 * comes from `stepHorseInPlace`; the per-leg stride data comes from `poseHorse`.
 *
 * Yaw conventions differ and are converted HERE only:
 *   engine / three.js: yaw 0 faces -Z, +PI/2 faces -X (west); forward = (-sin, -cos)
 *   rules:             yaw 0 faces -Z, +PI/2 faces +X (east);  forward = (+sin, -cos)
 * so rulesYaw = -engineYaw, and signed turn quantities (yaw rate, lean, steer bearing) flip sign.
 */
import tackJson from '../../../../data/horses/tack.json';
import {
  createHorse, stepHorseInPlace, poseHorse, derive, resolveTack, mountHorse, dismountHorse, whistleHorse, followPlayer,
  hitchHorse, unhitchHorse, emptyInput, cameraRig,
  type HorseState, type HorseStats, type TackEffects, type TackData, type HorseInput, type HorseContext, type HorseCue,
  type Derived, type Gait, type TackLoadout, type StimulusId,
} from '@rules/horse';
import type { EventBus as RulesBus } from '@rules/core';
import type { Vec3 } from '../../sim/math';
import type { AnimGait } from './gait';
import type { LegDrive } from './pose';
import type { DriverContext, FrameCue, HorseDriver, HorseFrame, MountRequest, RideInput } from './driver';

const TACK = tackJson as unknown as TackData;
const LEG_INDEX: Record<string, number> = { LH: 0, LF: 1, RH: 2, RF: 3 };
const DEG = Math.PI / 180;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const STIM = new Set<StimulusId>(['pistol_shot', 'rifle_shot', 'shotgun', 'bullet_impact', 'explosion', 'predator_seen', 'predator_charging', 'bear_roar', 'rattlesnake', 'alligator_lunge', 'bitten', 'stampede']);

export interface RulesDriverOptions {
  id: string;
  pos: Vec3;
  /** Engine yaw. */
  heading: number;
  stats: HorseStats;
  owned: boolean;
  tack: TackLoadout;
  seed: number;
  bondXp?: number;
  bus?: RulesBus;
}

export class RulesDriver implements HorseDriver {
  readonly kind = 'rules' as const;
  readonly frame: HorseFrame;
  state: HorseState;
  stats: HorseStats;
  tack: TackEffects;
  d: Derived;
  private inp: HorseInput = emptyInput();
  private legs: LegDrive[] = [0, 1, 2, 3].map(() => ({ along: 0, lift: 0, stance: true, phase: 0 }));
  private bus?: RulesBus;
  /** Camera values from the rules' cameraRig for the client camera. */
  camera: ReturnType<typeof cameraRig> | null = null;

  constructor(o: RulesDriverOptions) {
    this.stats = o.stats;
    this.tack = resolveTack(TACK, o.tack);
    this.bus = o.bus;
    this.d = derive(o.stats, this.tack, { hunger: 100, cleanliness: 100, hooves: 100, energy: 1 } as never, 0);
    this.state = createHorse({ id: o.id, pos: o.pos, heading: -o.heading, owned: o.owned, seed: o.seed, bondXp: o.bondXp ?? 0, tack: o.tack, derived: this.d });
    this.d = derive(o.stats, this.tack, this.state.care, this.state.bond.level);
    this.frame = {
      pos: { ...o.pos }, vel: { x: 0, y: 0, z: 0 }, heading: o.heading, yawRate: 0, speed: 0, lean: 0, pitch: 0, riderLean: 0,
      gait: 'halt', selectedGait: 'halt', action: 'none', actionU: 0, airborne: false, stamina: this.d.sMax, staminaMax: this.d.sMax,
      winded: false, fear: 0, hpFrac: 1, bondLevel: this.state.bond.level, mountSway: 0, stridePhase: 0, strideHz: 0, lead: 'right',
      suspension: false, cruise: false, roadFollow: false, brainMode: this.state.brain.mode, waterState: 'dry',
      rider: { phase: 'none', variant: null, side: null, t: 0, dur: 0 }, cues: [], legs: this.legs, prevGait: 'halt', blend: 1,
    };
  }

  get topSpeed(): number { return this.d.gallop; }
  get heightM(): number { return this.d.H; }

  setTack(loadout: TackLoadout): void {
    this.state.tack = { ...loadout };
    this.tack = resolveTack(TACK, loadout);
    this.d = derive(this.stats, this.tack, this.state.care, this.state.bond.level);
  }

  place(pos: Vec3, heading: number): void {
    this.state.pos = { ...pos };
    this.state.heading = -heading; this.state.velYaw = -heading; this.state.course = -heading;
    this.state.speed = 0; this.state.yawRate = 0;
    this.state.brain.anchor = { ...pos };
    Object.assign(this.frame.pos, pos);
    this.frame.heading = heading;
  }

  private ctx(c: DriverContext): HorseContext {
    const stimuli = c.stimuli.filter((s) => STIM.has(s.id as StimulusId)).map((s) => ({ id: s.id as StimulusId, pos: s.pos }));
    return {
      stats: this.stats, tack: this.tack, terrain: c.probe, bus: this.bus, gameTime: c.gameTime, isNight: c.isNight,
      combatActive: c.combatActive, riderShots: c.riderShots, stimuli,
      player: c.player ? { pos: c.player.pos, vel: c.player.vel, facing: -c.player.facing, onFoot: c.player.onFoot, crouched: c.player.crouched } : undefined,
    };
  }

  step(r: RideInput, dt: number, c: DriverContext): HorseFrame {
    const i = this.inp;
    i.steerMode = r.steerMode;
    i.desiredHeading = r.desiredHeading === null ? null : wrap(-r.desiredHeading);
    i.steer = r.steer; i.moveHeld = r.moveHeld; i.gait = r.gait as Gait | null; i.gaitUp = r.gaitUp; i.gaitDown = r.gaitDown;
    i.push = r.push; i.brake = r.brake; i.sidestep = r.sidestep; i.jump = r.jump; i.holdOn = r.holdOn; i.calm = r.calm;
    i.cruiseToggle = r.cruiseToggle; i.cinematic = r.cinematic; i.aiming = r.aiming; i.ambleEnabled = r.ambleEnabled;
    const ctx = this.ctx(c);
    const out = stepHorseInPlace(this.state, i, dt, ctx);
    if (this.state.bond.level !== this.frame.bondLevel || this.state.t % 2 < dt) this.d = derive(this.stats, this.tack, this.state.care, this.state.bond.level);
    const pose = poseHorse(this.state, this.d, null, undefined, this.d.sMax, null);
    this.camera = cameraRig(this.state, this.d);
    const f = this.frame, s = this.state;
    f.pos.x = out.pos.x; f.pos.y = out.pos.y; f.pos.z = out.pos.z;
    f.vel.x = out.vel.x; f.vel.y = out.vel.y; f.vel.z = out.vel.z;
    f.heading = wrap(-out.heading);
    f.yawRate = -out.yawRate;
    f.speed = out.speed;
    f.lean = -out.lean; f.riderLean = -out.riderLean; f.pitch = out.pitch;
    f.gait = pose.gait as AnimGait; f.prevGait = pose.prevGait as AnimGait; f.blend = pose.blend;
    f.selectedGait = out.selectedGait as AnimGait;
    f.action = out.action as HorseFrame['action'];
    f.actionU = s.action.dur > 0 ? Math.min(1, s.action.t / s.action.dur) : 0;
    f.airborne = out.airborne;
    f.staminaMax = this.d.sMax; f.stamina = out.stamina * this.d.sMax; f.winded = out.winded;
    f.fear = out.fear; f.hpFrac = out.hpFrac; f.bondLevel = s.bond.level;
    f.mountSway = out.mountSway; f.stridePhase = out.stridePhase; f.strideHz = out.strideHz; f.lead = out.lead; f.suspension = out.suspension;
    f.cruise = out.cruise; f.roadFollow = out.roadFollow; f.brainMode = out.brainMode; f.waterState = out.waterState;
    f.rider.phase = s.rider.phase; f.rider.variant = s.rider.variant; f.rider.side = s.rider.side; f.rider.t = s.rider.t; f.rider.dur = s.rider.dur;
    for (let k = 0; k < 4; k++) {
      const L = pose.legs[k]!, o = this.legs[k]!;
      o.along = L.along; o.lift = L.lift; o.stance = L.stance; o.phase = L.phase;
    }
    f.legs = this.legs;
    const earsTogether = Math.abs(pose.earYawLDeg - pose.earYawRDeg) < 1 && Math.abs(pose.earYawLDeg) > 3;
    f.anim = {
      earYaw: earsTogether ? [-pose.earYawLDeg * DEG, -pose.earYawRDeg * DEG] : null,
      earsPinned: pose.earsPinned, grazing: pose.grazing, exertion: (pose.breathingHz - 0.25) / 1.35,
      tired: pose.headDropDeg > 0 ? 1 : 0, riderPitch: pose.riderTorsoPitchDeg * DEG, riderPostUp: pose.riderPostUp,
    };
    f.cues = out.cues.map(cueOf).filter((x): x is FrameCue => x !== null);
    return f;
  }

  mount(req: MountRequest) {
    const { state, result } = mountHorse(this.state, { pos: req.riderPos, vel: req.riderVel, facing: -req.riderFacing }, { stats: this.stats, tack: this.tack, gameTime: 0, bus: this.bus });
    if (!result.ok) return { ok: false, reason: result.reason, dur: 0, side: 'left' as const, variant: 'standard' };
    this.state = state;
    // the rules' side is in its own frame (bearing < 0 = left of the heading), unchanged by the yaw flip
    let dur = result.durationS ?? 0.6;
    if (req.instant) { this.state.rider.phase = 'mounted'; this.state.rider.t = this.state.rider.dur; dur = 0; }
    return { ok: true, dur, side: (result.side ?? 'left'), variant: result.variant ?? 'standard' };
  }

  dismount(kind: 'tap' | 'hold', cameraYaw: number, instant = false) {
    if (instant && this.state.rider.phase !== 'none') {
      this.state.rider.phase = 'none';
      this.state.cruise = false;
      return { ok: true, dur: 0, side: 'left' as const };
    }
    const { state, result } = dismountHorse(this.state, kind, false, -cameraYaw, { stats: this.stats, tack: this.tack, gameTime: 0, bus: this.bus });
    if (!result.ok) return { ok: false, reason: result.reason, dur: 0, side: 'left' as const };
    this.state = state;
    return { ok: true, dur: result.durationS ?? 0.5, side: (this.state.rider.side === 'right' ? 'right' : 'left') as 'left' | 'right' };
  }

  whistle(c: DriverContext) {
    const { state, outcome } = whistleHorse(this.state, this.ctx(c));
    this.state = state;
    return { result: outcome.result };
  }

  follow(on: boolean): void { if (on) this.state = followPlayer(this.state).state; }

  hitch(post: Vec3 | null): boolean {
    const r = post ? hitchHorse(this.state, post) : unhitchHorse(this.state);
    this.state = r.state;
    return r.ok;
  }

  serialize(): unknown { return this.state; }
}

function cueOf(c: HorseCue): FrameCue | null {
  switch (c.type) {
    case 'hoofbeat': return { type: 'hoofbeat', leg: LEG_INDEX[c.leg] ?? 0, surface: c.surface, intensity: c.intensity, pos: c.pos };
    case 'gait_changed': return { type: 'gait_changed', from: c.from, to: c.to };
    case 'spooked': return { type: 'spooked', level: c.level, fear: c.fear };
    case 'rider_thrown': return { type: 'rider_thrown', reason: c.reason, launch: c.launch };
    case 'jump': return { type: 'jump', height: c.height };
    case 'landed': return { type: 'landed', dropM: c.dropM, hard: c.hard };
    case 'refuse': return { type: 'refuse', reason: c.reason };
    case 'skid': return { type: 'skid' };
    case 'collision': return { type: 'collision', kind: c.kind, vN: c.vN };
    case 'snort': case 'nicker': case 'winded': return { type: c.type };
    case 'mounted': case 'dismounted': return { type: c.type, variant: c.variant };
    case 'cruise': return { type: 'cruise', on: c.on };
    default: return { type: 'other', name: c.type };
  }
}
