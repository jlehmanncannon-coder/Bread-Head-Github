/**
 * Horse entities and the systems that run them.
 *
 *   horse_control (fixed, before character_movement)  mounted input -> RideInput; freezes the rider's own motor
 *   horse_sim     (fixed, after physics)               driver.step for every horse; rider follows the saddle; events
 *   horse_render  (frame, after avatar)                interpolation, gait pose, rider pose, riding camera, HUD
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Entity, System } from '../../sim/entities';
import { clamp, lerp, lerpAngle, wrapAngle, type Vec3 } from '../../sim/math';
import { restPose, type Pose } from '../../sim/animation';
import { CoatPainter, parseCoatKey, SAMPLE_COATS } from './coat';
import { GaitClock, isFore, type AnimGait } from './gait';
import { HorsePoser, legsFromClock, makeDims, type HorseDims, type LegDrive, type PoseInput } from './pose';
import { HorseRig, STARTER_TACK, NO_TACK, type TackSpec } from './rig';
import { breedLook } from './breeds';
import { HorseTerrainProbe } from './probe';
import { emptyRideInput, type DriverContext, type HorseDriver, type HorseFrame, type RideInput, type Stimulus } from './driver';
import { RideControls, emptyReadings, type ControlReadings } from './controls';
import { cameraRow, CAMERA_ROWS, mountPath, riderPose } from './riding';
import type { HorseApi, HorseHudState, SpawnHorseOptions } from './api';
import { HorseSound } from './sound';

export interface HorseRuntime {
  entityId: number;
  name: string;
  breedId: string;
  owned: boolean;
  wild: boolean;
  seed: number;
  coatKey: string;
  driver: HorseDriver;
  rig: HorseRig;
  poser: HorsePoser;
  dims: HorseDims;
  input: RideInput;
  riderId: number | null;
  /** Client stride clock, used when the driver does not animate the stride itself. */
  clock: GaitClock;
  legs: LegDrive[];
  /** Hoof plants seen by the animation (leg, sim time, gait), newest last; capped. */
  contacts: { leg: number; t: number; gait: AnimGait }[];
  lastStance: boolean[];
  animT: number;
  lastGait: string;
  stimuli: Stimulus[];
  riderShots: number;
  /** Frames since the last pose update (far LOD). */
  lodSkip: number;
  frameDt: number;
  /** Look target for the head (world), e.g. the player on foot nearby. */
  lookAt: Vec3 | null;
  hitched: boolean;
}

export interface RideState {
  horseId: number;
  phase: 'mounting' | 'mounted' | 'dismounting';
  t: number;
  dur: number;
  side: 'left' | 'right' | 'rear' | 'above';
  from: Vec3;
  to: Vec3;
  variant: string;
}

declare module '../../sim/entities' {
  interface Components {
    horse: HorseRuntime;
    riding: RideState;
  }
}

const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpM = new THREE.Matrix4();
const tmpE = new THREE.Euler(0, 0, 0, 'YXZ');

/** Factory for the per-horse driver; the rules adapter replaces the placeholder here. */
export type DriverFactory = (opts: { pos: Vec3; heading: number; heightM: number; breedId: string; seed: number; owned: boolean; wild: boolean; id: string; tack: TackSpec; look: GeneratedLook }) => HorseDriver;

/** What the coat and stats source returns for a new horse. `stats` is opaque here (the driver reads it). */
export interface GeneratedLook { coatKey: string; heightM: number; legScale?: number; name?: string; breedId?: string; stats?: unknown }

export interface HorseLook { coatKey?: string; tack?: TackSpec; heightM?: number; legScale?: number }

export class HorseWorld implements HorseApi {
  readonly probe: HorseTerrainProbe;
  readonly controls = new RideControls();
  readonly readings: ControlReadings = emptyReadings();
  driverFactory: DriverFactory;
  /** Coat and stats source (genetics when it lands); returns the coat key and height for a (breed, seed). */
  lookFactory: (breedId: string, seed: number, opts: { template?: string; wild?: boolean }) => GeneratedLook;
  readonly horses = new Map<number, Entity>();
  /** The player's own (or last ridden) horse. */
  playerHorse: number | null = null;
  private wheelAcc = 0;
  private useHeldT = 0;
  private useConsumed = false;
  private whistleHeldT = 0;
  private lastLookT = 0;
  private pendingYaw = 0;
  private lastHeading = 0;
  private camYFilt = NaN;
  private shakeY = 0;
  private savedCam: { fov: number; pivot: number; zoom: number } | null = null;
  private time = 0;
  private overlay: HTMLDivElement | null = null;
  private promptOff: (() => void) | null = null;
  private seq = 1;
  /** Draw-call friendly LOD distances (m). */
  lod = { poseEvery2: 60, poseEvery4: 150, hide: 900 };
  /** Per-step CPU cost of the simulation and of the animation, averaged (ms). */
  readonly cost = { simMs: 0, animMs: 0, simSteps: 0, animFrames: 0 };
  /** Set while a lab script drives the player's horse; input from the keyboard is then ignored. */
  scripted: RideInput | null = null;
  readonly riderPose: Pose = restPose();
  readonly sound = new HorseSound();

  constructor(readonly game: Game) {
    this.probe = new HorseTerrainProbe(game);
    this.driverFactory = () => { throw new Error('horse driver not installed (rulesBridge)'); };
    this.lookFactory = (breedId, seed) => {
      const keys = Object.values(SAMPLE_COATS);
      return { coatKey: keys[seed % keys.length]!, heightM: breedLook(breedId).heightM };
    };
  }

  // ------------------------------------------------------------------------------------------- API
  spawn(o: SpawnHorseOptions, look: HorseLook = {}): number {
    const g = this.game;
    const seed = (o.seed ?? this.seq * 7919) >>> 0;
    const gen = this.lookFactory(o.breedId ?? 'mustang', seed, { template: o.template, wild: o.wild });
    const breedId = gen.breedId ?? o.breedId ?? 'mustang';
    const bl = breedLook(breedId);
    const heightM = look.heightM ?? gen.heightM ?? bl.heightM;
    const coatKey = look.coatKey ?? gen.coatKey;
    const y = o.at.y ?? g.terrain.height(o.at.x, o.at.z);
    const pos = { x: o.at.x, y, z: o.at.z };
    const e = g.world.create(`horse_${this.seq++}`, pos, ['horse']);
    const dims = makeDims(heightM, bl.build, look.legScale ?? gen.legScale ?? 1);
    const coat = new CoatPainter(parseCoatKey(coatKey, seed));
    const tack = look.tack ?? (o.wild ? NO_TACK : o.owned ? STARTER_TACK : STARTER_TACK);
    const rig = new HorseRig(dims, coat, tack, e.name);
    g.worldRoot.add(rig.root);
    const heading = o.yaw ?? 0;
    e.transform.yaw = e.transform.prevYaw = heading;
    const driver = this.driverFactory({ pos, heading, heightM, breedId, seed, owned: !!o.owned, wild: !!o.wild, id: e.name, tack, look: { ...gen, coatKey } });
    const name = o.name ?? gen.name ?? `${coat.displayName} ${bl.name}`;
    e.components.horse = {
      entityId: e.id, name, breedId, owned: !!o.owned, wild: !!o.wild, seed, coatKey, driver, rig,
      poser: new HorsePoser(dims, seed), dims, input: emptyRideInput(), riderId: null,
      clock: new GaitClock(), legs: [], contacts: [], lastStance: [true, true, true, true], animT: 0, lastGait: 'halt',
      stimuli: [], riderShots: 0, lodSkip: 0, frameDt: 0, lookAt: null, hitched: false,
    };
    this.horses.set(e.id, e);
    if (o.owned && this.playerHorse === null) this.playerHorse = e.id;
    this.placeRig(e, 1);
    return e.id;
  }

  despawn(id: number): void {
    const e = this.horses.get(id);
    if (!e) return;
    const h = e.components.horse!;
    if (h.riderId !== null) this.dismount(h.riderId, true);
    this.game.worldRoot.remove(h.rig.root);
    h.rig.dispose();
    this.horses.delete(id);
    this.game.world.destroy(id);
    if (this.playerHorse === id) this.playerHorse = null;
  }

  mount(riderId: number, horseId: number, instant = false): boolean {
    const g = this.game;
    const rider = g.world.entities.get(riderId), he = this.horses.get(horseId);
    if (!rider || !he || rider.components.riding) return false;
    const h = he.components.horse!;
    if (h.riderId !== null) return false;
    const m = rider.components.motor;
    const vel = m ? { x: m.vel.x, y: m.vel.y, z: m.vel.z } : { x: 0, y: 0, z: 0 };
    const seatY = he.transform.pos.y + h.dims.bodyY + h.dims.seat[1] + h.rig.seatLift;
    const res = h.driver.mount({
      riderPos: { ...rider.transform.pos }, riderVel: vel, riderFacing: rider.transform.yaw,
      heightAboveSaddle: rider.transform.pos.y - seatY, instant,
    });
    if (!res.ok) return false;
    h.riderId = riderId;
    rider.components.riding = {
      horseId, phase: res.dur > 0 ? 'mounting' : 'mounted', t: 0, dur: res.dur, side: res.side,
      from: { ...rider.transform.pos }, to: { ...rider.transform.pos }, variant: res.variant,
    };
    if (rider.components.localPlayer) { this.playerHorse = horseId; this.enterCamera(); }
    this.sound.play('saddle_mount', {}, he.transform.pos);
    if (res.dur <= 0) g.events.emit('horse:mounted', { riderId, horseId });
    return true;
  }

  dismount(riderId: number, instant = false): boolean {
    const rider = this.game.world.entities.get(riderId);
    const ride = rider?.components.riding;
    if (!rider || !ride) return false;
    const he = this.horses.get(ride.horseId);
    const h = he?.components.horse;
    if (!he || !h) { delete rider.components.riding; return true; }
    if (ride.phase === 'dismounting' && !instant) return false;
    const res = h.driver.dismount(instant ? 'tap' : 'tap', this.game.cameraRig.yaw, instant);
    if (!res.ok && !instant) return false;
    ride.phase = 'dismounting';
    ride.t = 0;
    ride.dur = instant ? 0 : res.dur || 0.5;
    ride.side = res.side ?? 'left';
    ride.from = { ...rider.transform.pos };
    ride.to = this.dismountSpot(he, ride.side);
    this.sound.play('saddle_dismount', {}, he.transform.pos);
    if (instant) this.finishDismount(rider, he);
    return true;
  }

  mountOf(riderId: number): number | null {
    return this.game.world.entities.get(riderId)?.components.riding?.horseId ?? null;
  }

  riderOf(horseId: number): number | null {
    return this.horses.get(horseId)?.components.horse?.riderId ?? null;
  }

  whistle(): void {
    const id = this.playerHorse;
    const he = id !== null ? this.horses.get(id) : undefined;
    if (!he) { this.game.api.hud?.toast('No horse to call.'); return; }
    this.sound.play('player_whistle', {}, this.game.player.transform.pos);
    const res = he.components.horse!.driver.whistle(this.ctxFor(he.components.horse!));
    if (res.result === 'out_of_range') this.game.api.hud?.subtitle({ speaker: 'Cash', text: "Too far. She's got her own life.", seconds: 3 });
  }

  hud(): HorseHudState | null {
    const id = this.playerHorse;
    const he = id !== null ? this.horses.get(id) : undefined;
    if (!he) return null;
    const h = he.components.horse!, f = h.driver.frame;
    return { entityId: he.id, name: h.name, gait: f.gait, speed_mps: Math.abs(f.speed), stamina: f.stamina, maxStamina: f.staminaMax, fear: f.fear, bondLevel: f.bondLevel };
  }

  scare(point: Vec3, intensity: number, kind: string): void {
    for (const he of this.horses.values()) {
      const h = he.components.horse!;
      const p = he.transform.pos;
      const d = Math.hypot(p.x - point.x, p.z - point.z);
      if (d > Math.max(30, intensity * 60)) continue;
      h.stimuli.push({ id: kind, pos: { x: point.x, y: point.y, z: point.z } });
    }
  }

  /** Additive: drive a horse from AI or a script (replaces the player's input for that horse). */
  drive(horseId: number, input: Partial<RideInput>): void {
    const h = this.horses.get(horseId)?.components.horse;
    if (h) Object.assign(h.input, input);
  }

  // ------------------------------------------------------------------------------- context, input
  ctxFor(h: HorseRuntime): DriverContext {
    const g = this.game;
    const p = g.player;
    const riding = !!p.components.riding;
    return {
      probe: this.probe,
      gameTime: g.api.rules?.time ?? g.clock.hours * 3600,
      isNight: g.clock.hours < 6 || g.clock.hours > 20,
      player: { pos: p.transform.pos, vel: p.components.motor?.vel ?? { x: 0, y: 0, z: 0 }, facing: p.transform.yaw, onFoot: !riding, crouched: p.components.motor?.crouching },
      stimuli: h.stimuli,
      riderShots: h.riderShots,
      combatActive: false,
    };
  }

  /** Read the player's actions for one fixed step (called by horse_control). */
  readPlayer(dt: number): void {
    const g = this.game, a = g.actions, r = this.readings;
    const active = g.cameraRig.mode !== 'fly' && !g.consoleOpen;
    r.moveX = active ? a.value('move_x') : 0;
    r.moveY = active ? a.value('move_y') : 0;
    r.stickX = active ? a.value('horse_stick_x') : 0;
    r.stickY = active ? a.value('horse_stick_y') : 0;
    r.cameraYaw = g.cameraRig.yaw;
    r.spurHeld = active && a.held('horse_spur');
    r.spurPressed = active && g.latch.consume('horse_spur');
    r.gaitDownPressed = active && g.latch.consume('horse_gait_down');
    r.brakePad = active && a.held('horse_brake_pad');
    r.jumpPressed = active && g.latch.consume('horse_jump');
    r.cruisePressed = active && g.latch.consume('horse_cruise');
    r.sideMod = active && a.held('horse_side_mod');
    r.sideL = active && a.held('horse_side_l');
    r.sideR = active && a.held('horse_side_r');
    r.calmHeld = active && (a.held('horse_calm_pad') || (a.held('horse_use') && this.useHeldT > 0.4));
    r.aiming = active && a.held('aim');
    r.wheel = this.wheelAcc; this.wheelAcc = 0;
    void dt;
  }

  // ----------------------------------------------------------------------------------- systems
  controlStep(dt: number): void {
    const g = this.game;
    const p = g.player;
    const ride = p.components.riding;
    const a = g.actions;
    // F: tap mounts or dismounts; held while riding it calms
    const usePressed = g.latch.consume('horse_use');
    if (a.held('horse_use')) this.useHeldT += dt; else { this.useHeldT = 0; this.useConsumed = false; }
    if (usePressed && !this.useConsumed) {
      if (ride && ride.phase === 'mounted') this.pendingDismount = true;
      else if (!ride) {
        const near = this.nearestHorse(p.transform.pos, 2.6);
        if (near !== null) { this.mount(p.id, near); this.useConsumed = true; }
      }
    }
    // dismount on release of a short tap, so a hold can calm instead
    if (this.pendingDismount && !a.held('horse_use')) {
      this.pendingDismount = false;
      if (this.useHeldTWas < 0.4) this.dismount(p.id);
    }
    this.useHeldTWas = this.useHeldT || this.useHeldTWas;
    if (!a.held('horse_use') && !this.pendingDismount) this.useHeldTWas = 0;
    // whistle: tap = call, hold 0.5 s on foot = follow me
    if (a.held('horse_whistle')) this.whistleHeldT += dt;
    if (g.latch.consume('horse_whistle') && !ride) this.whistle();
    if (!a.held('horse_whistle')) {
      if (this.whistleHeldT >= 0.5 && !ride && this.playerHorse !== null) this.horses.get(this.playerHorse)?.components.horse?.driver.follow(true);
      this.whistleHeldT = 0;
    }
    if (g.latch.consume('horse_pat') && ride?.phase === 'mounted') g.api.hud?.toast('Good horse.', { seconds: 1.2 });
    if (!ride) return;
    // the rider's own motor stands still while seated (we place the body ourselves)
    const mi = p.components.motorInput;
    if (mi) { mi.moveX = 0; mi.moveY = 0; mi.jump = false; mi.sprint = false; mi.crouch = false; mi.walk = false; }
    const he = this.horses.get(ride.horseId);
    if (!he || ride.phase !== 'mounted') return;
    const h = he.components.horse!;
    this.readPlayer(dt);
    this.readings.currentGait = h.driver.frame.gait;
    const inp = this.scripted ?? this.controls.step(this.readings, dt);
    Object.assign(h.input, inp);
    if (this.scripted) { this.scripted.gaitUp = false; this.scripted.gaitDown = false; this.scripted.jump = false; this.scripted.cruiseToggle = false; }
  }
  private pendingDismount = false;
  private useHeldTWas = 0;

  simStep(dt: number): void {
    const g = this.game;
    const t0 = performance.now();
    this.time += dt;
    for (const he of this.horses.values()) {
      const h = he.components.horse!;
      const f = h.driver.step(h.input, dt, this.ctxFor(h));
      h.stimuli.length = 0;
      h.riderShots = 0;
      he.transform.pos.x = f.pos.x; he.transform.pos.y = f.pos.y; he.transform.pos.z = f.pos.z;
      he.transform.yaw = f.heading;
      // one-step edges are consumed
      h.input.gaitUp = false; h.input.gaitDown = false; h.input.jump = false; h.input.holdOn = false; h.input.cruiseToggle = false;
      if (h.riderId === null) { h.input.moveHeld = false; h.input.desiredHeading = null; }
      this.cues(he, f);
    }
    this.cost.simMs = lerp(this.cost.simMs, performance.now() - t0, 0.05);
    this.cost.simSteps++;
    // riders follow their saddles
    for (const e of g.world.query('riding')) this.riderStep(e, dt);
  }

  private cues(he: Entity, f: HorseFrame): void {
    const g = this.game, h = he.components.horse!;
    for (const c of f.cues) {
      switch (c.type) {
        case 'hoofbeat':
          g.events.emit('horse:hoofbeat', { horseId: he.id, point: c.pos, surface: c.surface, intensity: c.intensity });
          this.sound.hoof(c.leg, f.gait, c.surface, !!h.rig.tack.shoes && h.rig.tack.shoes !== 'shoes_barefoot', c.pos);
          if (h.riderId === g.player.id) this.shakeY = Math.max(this.shakeY, (h.driver.camera?.shakeM ?? CAMERA_ROWS.shake[f.gait] ?? 0) * Math.max(0.5, c.intensity));
          break;
        case 'gait_changed': g.events.emit('horse:gait', { horseId: he.id, gait: c.to }); break;
        case 'spooked': g.events.emit('horse:spooked', { horseId: he.id, level: c.fear }); this.sound.play(c.level === 'startle' ? 'horse_snort' : 'horse_scream', {}, he.transform.pos); break;
        case 'snort': case 'nicker': this.sound.play(`horse_${c.type}`, {}, he.transform.pos); break;
        case 'skid': this.sound.play('horse_skid', { surface: this.sound.surface(this.probe.sample(f.pos.x, f.pos.z).surface) }, he.transform.pos); break;
        case 'jump': this.sound.play('horse_jump', {}, he.transform.pos); break;
        case 'landed': this.sound.play('horse_land', { height: Math.max(0.3, Math.min(3, c.dropM)) }, he.transform.pos); break;
        case 'rider_thrown': if (h.riderId !== null) { const r = h.riderId; g.events.emit('horse:rider_thrown', { riderId: r, horseId: he.id }); this.throwRider(r, c.launch); } break;
        default: break;
      }
    }
    // mount sway for gunplay while the player rides
    if (h.riderId !== null && g.api.gunplay) g.api.gunplay.setMountSway(h.riderId, f.rider.phase === 'mounted' ? f.mountSway : 0);
  }

  private throwRider(riderId: number, launch: Vec3): void {
    const r = this.game.world.entities.get(riderId);
    this.dismount(riderId, true);
    const m = r?.components.motor;
    if (m) { m.vel.x = launch.x; m.vel.y = launch.y; m.vel.z = launch.z; }
  }

  private riderStep(e: Entity, dt: number): void {
    const ride = e.components.riding!;
    const he = this.horses.get(ride.horseId);
    if (!he) { delete e.components.riding; return; }
    ride.t += dt;
    const seated = this.seatedFeet(he, tmpFeet);
    const t = e.transform;
    if (ride.phase === 'mounting') {
      const u = ride.dur > 0 ? ride.t / ride.dur : 1;
      mountPath(u, ride.from, seated, t.pos);
      if (u >= 1) { ride.phase = 'mounted'; this.game.events.emit('horse:mounted', { riderId: e.id, horseId: he.id }); }
    } else if (ride.phase === 'mounted') {
      t.pos.x = seated.x; t.pos.y = seated.y; t.pos.z = seated.z;
    } else {
      const u = ride.dur > 0 ? ride.t / ride.dur : 1;
      ride.to = this.dismountSpot(he, ride.side === 'right' ? 'right' : 'left');
      mountPath(1 - u, ride.to, seated, t.pos);
      if (u >= 1) { this.finishDismount(e, he); return; }
    }
    t.yaw = he.transform.yaw;
    const m = e.components.motor;
    if (m) { m.vel.x = 0; m.vel.y = 0; m.vel.z = 0; m.facing = t.yaw; m.grounded = true; m.airTime = 0; }
    e.components.body?.teleport(t.pos);
  }

  private finishDismount(e: Entity, he: Entity): void {
    const ride = e.components.riding!;
    const spot = this.dismountSpot(he, ride.side === 'right' ? 'right' : 'left');
    e.transform.pos = { ...spot };
    e.transform.prevPos = { ...spot };
    e.components.body?.teleport(spot);
    const m = e.components.motor;
    if (m) { m.vel.x = 0; m.vel.y = 0; m.vel.z = 0; m.facing = he.transform.yaw; }
    delete e.components.riding;
    const h = he.components.horse!;
    h.riderId = null;
    h.input = emptyRideInput();
    if (e.components.localPlayer) this.exitCamera();
    this.game.api.gunplay?.setMountSway(e.id, 0);
    this.game.events.emit('horse:dismounted', { riderId: e.id, horseId: he.id });
  }

  /** Feet of a seated rider (root position such that root + seatOffset = the saddle), physics-step resolution. */
  private seatedFeet(he: Entity, out: Vec3): Vec3 {
    const h = he.components.horse!, d = h.dims, f = h.driver.frame;
    const yaw = f.heading, sz = d.seat[2];
    // the seat in the root frame, local z rotated by the heading (local -Z is forward)
    out.x = f.pos.x + Math.sin(yaw) * sz;
    out.z = f.pos.z + Math.cos(yaw) * sz;
    out.y = f.pos.y + d.bodyY + d.seat[1] + h.rig.seatLift - 0.86 - Math.sin(f.pitch) * sz;
    return out;
  }

  /** Where the rider lands on dismount: beside the near side, clear of colliders. */
  private dismountSpot(he: Entity, side: 'left' | 'right' | 'rear' | 'above'): Vec3 {
    const f = he.components.horse!.driver.frame;
    const rx = Math.cos(f.heading), rz = -Math.sin(f.heading);
    const s = side === 'right' ? 1 : -1;
    const x = f.pos.x + rx * 1.05 * s - Math.sin(f.heading) * -0.1;
    const z = f.pos.z + rz * 1.05 * s - Math.cos(f.heading) * -0.1;
    return { x, y: this.game.terrain.height(x, z) + 0.02, z };
  }

  nearestHorse(p: Vec3, maxDist: number): number | null {
    let best: number | null = null, bd = maxDist;
    for (const he of this.horses.values()) {
      const h = he.components.horse!;
      if (h.riderId !== null || h.wild) continue;
      const q = he.transform.pos;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < bd) { bd = d; best = he.id; }
    }
    return best;
  }

  // ------------------------------------------------------------------------------- render frame
  frame(dt: number, alpha: number): void {
    const g = this.game;
    const t0 = performance.now();
    if (!g.consoleOpen) this.wheelAcc += -Math.sign(g.actions.value('zoom'));
    const cam = g.cameraRig.camera.position;
    for (const he of this.horses.values()) {
      const h = he.components.horse!;
      h.frameDt += dt;
      // far LOD: pose less often, hide beyond the fog
      const p = he.transform.pos;
      const dist = Math.hypot(p.x - g.origin.x - cam.x, p.z - g.origin.z - cam.z);
      h.rig.root.visible = dist < this.lod.hide;
      const every = dist > this.lod.poseEvery4 ? 4 : dist > this.lod.poseEvery2 ? 2 : 1;
      this.placeRig(he, alpha);
      if (!h.rig.root.visible || ++h.lodSkip < every) continue;
      h.lodSkip = 0;
      this.animate(he, h.frameDt);
      h.frameDt = 0;
    }
    this.cost.animMs = lerp(this.cost.animMs, performance.now() - t0, 0.05);
    this.cost.animFrames++;
    // riders and camera
    for (const e of g.world.query('riding')) this.placeRider(e, dt);
    this.camera(dt);
    this.updateOverlay();
    const cr = g.cameraRig, fw = cr.forward({ x: 0, y: 0, z: 0 });
    const ride = g.player.components.riding;
    const rh = ride ? this.horses.get(ride.horseId) : undefined;
    this.sound.frame(cr.pos, fw, rh ? { exertion: rh.components.horse!.driver.frame.anim?.exertion ?? 0.2, pos: rh.transform.pos } : null);
  }

  private placeRig(he: Entity, alpha: number): void {
    const h = he.components.horse!, t = he.transform;
    const r = h.rig.root;
    r.position.set(lerp(t.prevPos.x, t.pos.x, alpha), lerp(t.prevPos.y, t.pos.y, alpha), lerp(t.prevPos.z, t.pos.z, alpha));
    r.rotation.y = lerpAngle(t.prevYaw, t.yaw, alpha);
  }

  /** Pose one horse for this frame from its driver frame. */
  animate(he: Entity, dt: number): void {
    const h = he.components.horse!, f = h.driver.frame, d = h.dims;
    h.animT += dt;
    // legs: the driver's (rules) per-leg frame, else our own stride clock
    let legs: readonly LegDrive[];
    let gd: { gait: AnimGait; prevGait: AnimGait; blend: number; phase: number; hz: number };
    if (f.legs) { legs = f.legs; gd = { gait: f.gait, prevGait: f.prevGait, blend: f.blend, phase: f.stridePhase, hz: f.strideHz }; }
    else {
      h.clock.follow(dt, f.gait, f.stridePhase, f.strideHz, f.lead);
      legs = legsFromClock(h.clock, f.speed, d, h.legs);
      gd = { gait: h.clock.gait, prevGait: h.clock.prevGait, blend: h.clock.blend, phase: h.clock.phase, hz: h.clock.hz };
    }
    // contact events from the animation itself (stance begins)
    for (let i = 0; i < 4; i++) {
      const st = legs[i]!.stance;
      if (st && !h.lastStance[i] && gd.gait !== 'halt') {
        h.contacts.push({ leg: i, t: h.animT, gait: gd.gait });
        if (h.contacts.length > 400) h.contacts.splice(0, 100);
      }
      h.lastStance[i] = st;
    }
    // per-hoof ground under each hoof, relative to the root's ground
    const ground: [number, number, number, number] = [0, 0, 0, 0];
    const yaw = f.heading, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const terr = this.game.terrain;
    for (let i = 0; i < 4; i++) {
      const piv = d.pivots[i]!;
      const along = -piv[2] + legs[i]!.along;
      const x = f.pos.x + rx * piv[0] + fx * along, z = f.pos.z + rz * piv[0] + fz * along;
      // the slope is already in the body pitch; leave the residual per hoof
      const pitchY = Math.tan(f.pitch) * along;
      ground[i] = (this.probe.zones.length ? this.probe.sample(x, z).height : terr.height(x, z)) - f.pos.y - pitchY;
    }
    const pl = this.game.player;
    let lookYaw: number | null = null;
    const look = h.lookAt ?? (!pl.components.riding ? pl.transform.pos : null);
    if (look && h.riderId === null) {
      const dx = look.x - f.pos.x, dz = look.z - f.pos.z;
      if (dx * dx + dz * dz < 36) lookYaw = wrapAngle(Math.atan2(-dx, -dz) - yaw);
    }
    if (h.riderId === pl.id) lookYaw = clamp(wrapAngle(this.game.cameraRig.yaw - yaw), -0.9, 0.9) * 0.5;
    const inp: PoseInput = {
      dt, speed: f.speed, yawRate: f.yawRate, lean: f.lean, groundPitch: f.pitch, ground,
      action: f.action === 'jump' || f.action === 'drop' ? 'jump' : f.action === 'rear' || f.action === 'bolt' && f.actionU < 0.3 ? 'rear' : f.action === 'refuse' || f.action === 'cliff_refuse' ? 'refuse'
        : f.action === 'startle' || f.action === 'jolt' ? 'startle' : f.action === 'stagger' || f.action === 'stumble' ? 'stagger' : 'none',
      actionU: f.actionU, airborne: f.airborne, fear: f.fear,
      exertion: f.anim?.exertion ?? clamp(Math.abs(f.speed) / 15 + (1 - f.stamina / Math.max(1, f.staminaMax)) * 0.3, 0, 1),
      lookYaw, attentionYaw: null, ridden: h.riderId !== null,
      grazing: f.anim?.grazing ?? (f.brainMode === 'grazing' || (h.riderId === null && !h.owned && Math.abs(f.speed) < 0.1 && (h.seed & 3) === 0)),
      tired: f.anim?.tired ?? (f.stamina < 0.25 * f.staminaMax ? 1 : 0), swimming: f.waterState === 'swim',
    };
    const pose = h.poser.update(gd, legs, inp);
    h.rig.applyPose(pose);
  }

  private placeRider(e: Entity, dt: number): void {
    const ride = e.components.riding!;
    const he = this.horses.get(ride.horseId);
    const av = e.components.avatar;
    if (!he || !av) return;
    const h = he.components.horse!, f = h.driver.frame, g = this.game;
    h.rig.root.updateMatrixWorld(true);
    const seatW = h.rig.seatWorld(tmpV);
    const u = ride.phase === 'mounted' ? 1 : ride.dur > 0 ? clamp(ride.t / ride.dur, 0, 1) : 1;
    const seat = ride.phase === 'mounting' ? u : ride.phase === 'dismounting' ? 1 - u : 1;
    const fp = e.components.localPlayer && g.cameraRig.mode === 'fp';
    const pose = riderPose({
      gait: f.gait, phase: f.stridePhase, postUp: f.gait === 'trot' && (f.stridePhase % 0.5) < 0.25,
      riderLean: f.riderLean, bodyRoll: h.poser.pose.bodyRoll, bodyPitch: h.poser.pose.bodyPitch,
      lookPitch: e.components.localPlayer ? -g.cameraRig.pitch : 0, seat, side: ride.side, fp: !!fp, t: this.time,
      torsoPitch: f.anim?.riderPitch ?? null,
    }, this.riderPose);
    av.applyPose(pose);
    // root: seat socket minus the rider's seat offset, oriented with the horse body (partly)
    const root = av.root;
    if (seat >= 0.999) {
      h.rig.bones.body.getWorldQuaternion(tmpQ);
      tmpE.setFromQuaternion(tmpQ, 'YXZ');
      tmpE.x *= 0.5; tmpE.z *= 0.6;
      root.quaternion.setFromEuler(tmpE);
      const off = av.seatOffset;
      tmpV2.set(-off.x, -off.y, -off.z).applyQuaternion(root.quaternion);
      root.position.set(seatW.x + tmpV2.x, seatW.y + tmpV2.y, seatW.z + tmpV2.z);
    } else {
      // mounting/dismounting: follow the sim path, interpolated
      const t = e.transform;
      root.position.set(t.pos.x - g.origin.x, t.pos.y, t.pos.z - g.origin.z);
      const sideTurn = ride.side === 'right' ? 1 : -1;
      root.rotation.set(0, he.transform.yaw + sideTurn * (1 - seat) * 1.2, 0);
    }
    // the camera follows the rider's feet: put the transform there, with first-person head stabilisation
    if (e.components.localPlayer) {
      const t = e.transform;
      const wx = root.position.x + g.origin.x, wz = root.position.z + g.origin.z;
      let wy = root.position.y;
      if (isNaN(this.camYFilt)) this.camYFilt = wy;
      this.camYFilt = lerp(this.camYFilt, wy, 1 - Math.exp(-dt / 0.15));
      if (seat >= 0.999) wy = this.camYFilt + (wy - this.camYFilt) * (g.cameraRig.mode === 'fp' ? 0.15 : 0.5);
      // look-ahead along the horse's heading (third person)
      const la = g.cameraRig.mode === 'tp' && seat >= 0.999 ? cameraRow(f.speed).lookAhead : 0;
      t.pos.x = wx - Math.sin(f.heading) * la; t.pos.z = wz - Math.cos(f.heading) * la;
      t.pos.y = wy + this.shakeY * Math.sin(this.time * 90);
      t.prevPos.x = t.pos.x; t.prevPos.y = t.pos.y; t.prevPos.z = t.pos.z;
      this.shakeY *= Math.exp(-dt / 0.06);
    }
  }

  // ------------------------------------------------------------------------------------- camera
  private enterCamera(): void {
    const c = this.game.cameraRig;
    if (!this.savedCam) this.savedCam = { fov: c.settings.fov, pivot: c.settings.tpPivotHeight, zoom: c.settings.tpDistance };
    this.lastHeading = this.horses.get(this.playerHorse ?? -1)?.transform.yaw ?? 0;
    this.camYFilt = NaN;
  }

  private exitCamera(): void {
    const c = this.game.cameraRig;
    if (this.savedCam) {
      c.settings.fov = this.savedCam.fov;
      c.settings.tpPivotHeight = this.savedCam.pivot;
      c.setZoom(this.savedCam.zoom);
      this.savedCam = null;
    }
  }

  private camera(dt: number): void {
    const g = this.game, p = g.player, ride = p.components.riding;
    if (!ride || !this.savedCam) return;
    const he = this.horses.get(ride.horseId);
    if (!he) return;
    const f = he.components.horse!.driver.frame;
    const c = g.cameraRig;
    const rc = he.components.horse!.driver.camera;
    const row = rc ? { distance: rc.distanceM, height: rc.heightOverSaddleM, fov: rc.fovDeg, lookAhead: rc.lookAheadM, recenter: rc.recenterDelayS } : cameraRow(f.speed);
    const yawLag = rc?.yawLagS ?? 0.25;
    const seated = ride.phase === 'mounted' ? 1 : clamp(ride.t / Math.max(ride.dur, 1e-3), 0, 1) * (ride.phase === 'mounting' ? 1 : 0);
    // distance, height over the saddle (the rider's feet are 0.86 m below the seat), speed-reactive FOV
    c.settings.tpPivotHeight = lerp(this.savedCam.pivot, 0.86 + row.height, seated);
    c.setZoom(lerp(this.savedCam.zoom, row.distance, seated));
    c.settings.fov = this.savedCam.fov + (row.fov - 70) * seated;
    // yaw: never fights the mouse; follows the horse with a 0.25 s lag in turns the player steers sideways,
    // and recentres behind the horse after the gait's delay with no look input
    const looking = Math.abs(g.actions.value('look_x')) + Math.abs(g.actions.value('look_y')) > 1e-5;
    this.time += 0;
    if (looking) this.lastLookT = this.time;
    const dHead = wrapAngle(f.heading - this.lastHeading);
    this.lastHeading = f.heading;
    const sideways = Math.abs(this.readings.moveX) > 0.2 || Math.abs(this.readings.stickX) > 0.3;
    if (!looking && sideways) this.pendingYaw += dHead;
    else this.pendingYaw = 0;
    const k = 1 - Math.exp(-dt / yawLag);
    if (!looking && sideways) { const step = this.pendingYaw * k; c.yaw = wrapAngle(c.yaw + step); this.pendingYaw -= step; }
    else if (!looking && row.recenter !== null && this.time - this.lastLookT > row.recenter && Math.abs(f.speed) > 1 && !this.readings.aiming) {
      c.yaw = wrapAngle(c.yaw + wrapAngle(f.heading - c.yaw) * k);
    }
  }

  // -------------------------------------------------------------------------------------- HUD
  private updateOverlay(): void {
    const g = this.game;
    const p = g.player;
    // interaction prompt on foot near a horse
    const near = !p.components.riding ? this.nearestHorse(p.transform.pos, 2.6) : null;
    if (g.api.hud) {
      if (near !== null && !this.promptOff) this.promptOff = g.api.hud.prompt('horse_mount', { action: 'use_mount', label: 'Mount' });
      if (near === null && this.promptOff) { this.promptOff(); this.promptOff = null; }
      return;
    }
    if (!this.overlay) {
      const div = document.createElement('div');
      div.id = 'horse-hud';
      div.style.cssText = 'position:absolute;left:16px;bottom:16px;font:600 13px/1.35 ui-monospace,monospace;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;min-width:190px';
      g.hud.appendChild(div);
      this.overlay = div;
    }
    const s = this.hud();
    const ride = p.components.riding;
    if (!s || (!ride && near === null)) { this.overlay.innerHTML = near !== null ? '<b>F</b> Mount' : ''; return; }
    const he = this.horses.get(s.entityId)!;
    const f = he.components.horse!.driver.frame;
    const bar = (v: number, col: string) => `<span style="display:inline-block;width:120px;height:7px;background:#0007;vertical-align:middle"><span style="display:block;height:100%;width:${(clamp(v, 0, 1) * 100).toFixed(0)}%;background:${col}"></span></span>`;
    this.overlay.innerHTML = ride
      ? `${s.name}<br>${f.gait.toUpperCase()}${f.cruise ? ' · CRUISE' : ''}  ${s.speed_mps.toFixed(1)} m/s  <span style="opacity:.7">[${f.selectedGait}]</span><br>stamina ${bar(s.stamina / s.maxStamina, f.winded ? '#e0a040' : '#8fd16a')}<br>fear&nbsp;&nbsp;&nbsp; ${bar(s.fear / 100, '#e05050')}<br><span style="opacity:.6">${he.components.horse!.driver.kind === 'placeholder' ? 'PLACEHOLDER DRIVER' : ''}</span>`
      : '<b>F</b> Mount';
  }
}

const tmpFeet: Vec3 = { x: 0, y: 0, z: 0 };
const tmpV2 = new THREE.Vector3();
void tmpM; void isFore;

export class HorseControlSystem implements System<Game> {
  readonly name = 'horse_control';
  constructor(private readonly w: HorseWorld) {}
  fixedUpdate(_g: Game, dt: number): void { this.w.controlStep(dt); }
}
export class HorseSimSystem implements System<Game> {
  readonly name = 'horse_sim';
  constructor(private readonly w: HorseWorld) {}
  fixedUpdate(_g: Game, dt: number): void { this.w.simStep(dt); }
}
export class HorseRenderSystem implements System<Game> {
  readonly name = 'horse_render';
  constructor(private readonly w: HorseWorld) {}
  frameUpdate(_g: Game, dt: number, alpha: number): void { this.w.frame(dt, alpha); }
}
