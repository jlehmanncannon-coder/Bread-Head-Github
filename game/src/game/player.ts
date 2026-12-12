/**
 * The player character: entity components and the systems that drive them.
 *   PlayerInputSystem       (fixed)  input -> MotorInput (toggles for crouch / walk, optional sprint toggle)
 *   CharacterMovementSystem (fixed)  ground probe -> hooks.sense -> motor -> capsule height -> Rapier controller -> hooks.after
 *   AvatarSystem            (frame)  interpolated transform + procedural animation -> blocky rig
 *
 * Every figure with motor + motorInput + body runs through the same code: NPC controllers write
 * motorInput instead of PlayerInputSystem and get identical movement.
 *
 * Extension: the movement feature (src/features/movement) adds vaults, ledges, ladders, water, shelter,
 * footsteps and fall damage through `CharacterMovementSystem.hooks`. Without it the motor still walks,
 * runs, sprints, jumps, crouches, slides, rolls, swims (no water source) and handles slopes.
 */
import { Animator, type AnimInput } from '../sim/animation';
import {
  DEFAULT_MOTOR, emptyMotorInput, motorPostMove, motorStep, motorWantedHeight, newMotorState, type MotorInput, type MotorState,
} from '../sim/characterMotor';
import type { Components, Entity, System } from '../sim/entities';
import { lerpAngle, lerpVec3, type Vec3 } from '../sim/math';
import { CharacterBody, type GroundProbe } from '../physics/characterController';
import { CharacterRig } from '../render/characterRig';
import type { Game } from './game';

declare module '../sim/entities' {
  interface Components {
    /** Locomotion state (pure sim). */
    motor: MotorState;
    /** Intent for this step; written by a controller (player input, later AI). */
    motorInput: MotorInput;
    /** Rapier capsule. */
    body: CharacterBody;
    /** Procedural animation state. */
    animator: Animator;
    /** Blocky rig in the scene. */
    avatar: CharacterRig;
    /** Marks the entity the local player controls. */
    localPlayer: true;
    /**
     * Animation inputs another feature wants to force (e.g. `{ seated: true }` while riding,
     * `{ armsForward: 1 }` while aiming). Merged over what the AvatarSystem derives from the motor.
     */
    animExtra: Partial<AnimInput>;
  }
}

export function spawnPlayer(game: Game, feet: Vec3): Entity {
  const e = game.world.create('player', feet, ['player', 'character']);
  e.components.motor = newMotorState();
  e.components.motorInput = emptyMotorInput();
  e.components.body = new CharacterBody(game.physics, feet);
  e.components.animator = new Animator();
  e.components.avatar = new CharacterRig();
  e.components.localPlayer = true;
  game.scene.add(e.components.avatar.root);
  return e;
}

/** How the player's held buttons map to intent (systems.md 20.1 and the 21.1 "toggle instead of hold" option). */
export interface InputPrefs {
  /** C toggles crouch (default) instead of holding it. */
  crouchToggle: boolean;
  /** Shift toggles sprint instead of holding it (accessibility). */
  sprintToggle: boolean;
  /** Caps Lock toggles walking (default) instead of holding it. */
  walkToggle: boolean;
}

/** Reads actions into the local player's MotorInput (fixed step). */
export class PlayerInputSystem implements System<Game> {
  readonly name = 'player_input';
  readonly prefs: InputPrefs = { crouchToggle: true, sprintToggle: false, walkToggle: true };
  /** Toggle states (readable by HUD / tests). */
  crouchOn = false;
  walkOn = false;
  sprintOn = false;
  private watched = false;

  fixedUpdate(g: Game): void {
    const a = g.actions;
    if (!this.watched) { g.latch.watch('crouch', 'walk', 'sprint'); this.watched = true; }
    const active = g.cameraRig.mode !== 'fly' && !g.consoleOpen;
    const crouchPress = g.latch.consume('crouch') && active;
    const walkPress = g.latch.consume('walk') && active;
    const sprintPress = g.latch.consume('sprint') && active;
    for (const e of g.world.query('motorInput', 'localPlayer')) {
      const inp = e.components.motorInput;
      const motor = e.components.motor;
      inp.moveX = active ? a.value('move_x') : 0;
      inp.moveY = active ? a.value('move_y') : 0;
      inp.viewYaw = g.cameraRig.yaw;
      const moving = Math.hypot(inp.moveX, inp.moveY) > 0.1;
      // crouch: toggle by default; standing up again on jump, sprint, or a slide that ended standing
      if (motor) {
        if (motor.events.includes('jump') || (motor.events.includes('slide_end') && !motor.crouching)) this.crouchOn = false;
        if (motor.mode === 'swim' || motor.mode === 'climb') this.crouchOn = false;
      }
      if (this.prefs.crouchToggle) { if (crouchPress) this.crouchOn = !this.crouchOn; }
      else this.crouchOn = active && a.held('crouch');
      if (sprintPress && this.crouchOn && motor?.mode !== 'slide') this.crouchOn = false;
      if (this.prefs.walkToggle) { if (walkPress) this.walkOn = !this.walkOn; } else this.walkOn = active && a.held('walk');
      if (this.prefs.sprintToggle) { if (sprintPress) this.sprintOn = !this.sprintOn; if (!moving) this.sprintOn = false; }
      else this.sprintOn = active && a.held('sprint');
      inp.sprint = active && this.sprintOn;
      inp.walk = active && this.walkOn && !inp.sprint;
      // in the water C dives (held), never a toggle
      inp.crouch = active && (motor?.mode === 'swim' || motor?.mode === 'climb' ? a.held('crouch') : this.crouchOn);
      inp.jump = active && g.latch.consume('jump');
      inp.jumpHeld = active && a.held('jump');
      inp.aim = active && a.has('aim') && a.held('aim');
      inp.faceView = g.cameraRig.mode === 'fp' || !!inp.aim;
    }
  }
}

/** Something that wants to look at or steer every figure's movement each fixed step (the movement feature). */
export interface CharacterHooks {
  readonly name: string;
  /** Before the motor runs: read the world into motor.env, start verbs (vault, ladder, shelter), consume inputs. */
  sense?(g: Game, e: CharacterEntity, dt: number): void;
  /** After the body moved: events, damage, sounds. */
  after?(g: Game, e: CharacterEntity, dt: number): void;
}

export type CharacterEntity = Entity & { components: Required<Pick<Components, 'motor' | 'motorInput' | 'body'>> & Partial<Components> };

/** Motor + physics for every character with a body (fixed step). */
export class CharacterMovementSystem implements System<Game> {
  readonly name = 'character_movement';
  /** Features add hooks here (see CharacterHooks). Run in order. */
  readonly hooks: CharacterHooks[] = [];
  private feet: Vec3 = { x: 0, y: 0, z: 0 };
  private probe: GroundProbe = { dist: Infinity, nx: 0, ny: 1, nz: 0, meta: null };

  fixedUpdate(g: Game, dt: number): void {
    const player = g.player;
    if (player) {
      const p = player.transform.pos;
      g.physics.updateTiles(p.x, p.z, 2);
    }
    for (const e of g.world.query('motor', 'motorInput', 'body')) this.stepEntity(g, e, dt);
    g.physics.step();
  }

  /** One figure, one fixed step. Public so tools can step a single figure. */
  stepEntity(g: Game, e: CharacterEntity, dt: number): void {
    const { motor, motorInput, body } = e.components;
    // no collider under us yet (fast travel / teleport): hold still until it streams in
    const t = e.transform.pos;
    if (!g.physics.hasTileAt(t.x, t.z)) return;
    const p = motor.params ?? DEFAULT_MOTOR;
    // what is under the feet (slopes, footstep surface)
    const gp = body.probeGround(this.probe);
    const env = motor.env;
    env.groundNx = gp.nx; env.groundNy = gp.ny; env.groundNz = gp.nz; env.groundDist = gp.dist;
    env.groundTag = gp.meta?.tag ?? 'none';
    env.groundMaterial = gp.meta?.material ?? (gp.meta?.tag === 'terrain' ? 'dirt' : 'wood');
    for (const h of this.hooks) h.sense?.(g, e, dt);

    const desired = motorStep(motor, motorInput, dt, p);
    // capsule height for the mode (a refused stand-up keeps the figure crouched)
    const want = motorWantedHeight(motor, p);
    const ok = body.setHeight(want);
    if (want >= p.standHeight - 1e-3) motor.standBlocked = !ok;
    else motor.standBlocked = (motor.mode === 'slide' || motor.mode === 'roll' || motor.crouching) && !body.fitsAt(body.feet(this.feet), p.standHeight);
    body.setSnap(motor.mode !== 'swim' && motor.mode !== 'climb' && motor.mode !== 'traverse' && motor.vel.y <= 0.5);
    const res = motor.freeMove ? body.moveFree(desired) : body.move(desired);
    motorPostMove(motor, res.grounded, desired, res.actual, dt, p);
    body.feet(this.feet);
    // safety net: never end up under the terrain surface
    const ground = g.terrain.height(this.feet.x, this.feet.z);
    if (this.feet.y < ground - 0.75) {
      this.feet.y = ground + 0.05;
      body.teleport(this.feet);
      motor.vel.y = 0;
    }
    t.x = this.feet.x; t.y = this.feet.y; t.z = this.feet.z;
    e.transform.yaw = motor.facing;
    for (const h of this.hooks) h.after?.(g, e, dt);
  }
}

/** Interpolates transforms and animates rigs (per rendered frame). */
export class AvatarSystem implements System<Game> {
  readonly name = 'avatar';
  private tmp: Vec3 = { x: 0, y: 0, z: 0 };
  private inp: AnimInput = { speed: 0, grounded: true, vy: 0, crouching: false, seated: false, lookPitch: 0 };

  frameUpdate(g: Game, dt: number, alpha: number): void {
    for (const e of g.world.query('avatar', 'animator', 'motor')) {
      const { avatar, animator, motor } = e.components;
      const t = e.transform;
      const p = lerpVec3(this.tmp, t.prevPos, t.pos, alpha);
      avatar.root.position.set(p.x - g.origin.x, p.y, p.z - g.origin.z);
      const mp = motor.params ?? DEFAULT_MOTOR;
      const inp = this.inp;
      const m = motor.mode;
      const supported = m === 'traverse' || m === 'swim' || m === 'climb' || m === 'shelter' || m === 'down' || m === 'roll' || m === 'slide';
      inp.speed = Math.hypot(motor.vel.x, motor.vel.z);
      inp.grounded = motor.grounded || motor.airTime < 0.08 || supported;
      inp.vy = motor.vel.y;
      inp.crouching = motor.crouching && m !== 'swim';
      inp.seated = false;
      inp.lookPitch = e.components.localPlayer ? -g.cameraRig.pitch : 0;
      inp.armsForward = e.components.localPlayer && g.cameraRig.mode === 'fp' ? 1 : 0;
      inp.mode = m;
      inp.action = motor.traverse?.kind;
      inp.actionT = m === 'traverse' && motor.traverse ? motor.traverse.t / motor.traverse.dur
        : m === 'roll' ? Math.min(1, motor.modeTime / mp.rollTime)
          : 0;
      inp.phase = motor.gaitPhase;
      inp.pivot = motor.pivotLeft / mp.pivotTime;
      inp.land = motor.landKind;
      inp.landT = motor.landKind === 'hard' ? 1 - motor.landLeft / mp.hardLandTime : motor.landKind === 'soft' ? 1 - motor.landLeft / mp.softLandTime : 1;
      inp.shelter = motor.shelter?.kind ?? null;
      inp.peek = motor.shelter?.peek ?? 0;
      inp.peekSide = motor.shelter && motor.shelter.kind === 'high' ? motor.shelter.edge : 0;
      inp.down = motor.downLeft > 0 || motor.downed ? 1 : 0;
      inp.getUp = m === 'down' && motor.downLeft <= 0 && !motor.downed ? 1 - Math.max(0, motor.getUpLeft) / mp.getUpTime : 0;
      const extra = e.components.animExtra;
      const pose = animator.update(extra ? { ...inp, ...extra } : inp, dt);
      avatar.applyPose(pose);
      // lean into turns and accelerations about the feet (weight without delay); none while seated
      const seated = !!extra?.seated;
      avatar.root.rotation.order = 'YXZ';
      avatar.root.rotation.set(seated ? 0 : -motor.leanPitch, lerpAngle(t.prevYaw, t.yaw, alpha), seated ? 0 : motor.leanRoll);
      if (e.components.localPlayer) avatar.setHeadVisible(g.cameraRig.mode !== 'fp' && !g.cameraRig.tooClose);
    }
  }
}

/** Interpolated feet position of an entity (world). */
export function interpolatedFeet(e: Entity, alpha: number, out: Vec3): Vec3 {
  return lerpVec3(out, e.transform.prevPos, e.transform.pos, alpha);
}
