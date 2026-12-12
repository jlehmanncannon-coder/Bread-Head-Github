/**
 * The player character: entity components and the systems that drive them.
 *   PlayerControlSystem (fixed)  input -> motor -> Rapier character controller -> transform
 *   AvatarSystem        (frame)  interpolated transform + procedural animation -> blocky rig
 */
import { Animator } from '../sim/animation';
import { emptyMotorInput, motorPostMove, motorStep, newMotorState, type MotorInput, type MotorState } from '../sim/characterMotor';
import type { Entity, System } from '../sim/entities';
import { lerpAngle, lerpVec3, type Vec3 } from '../sim/math';
import { CharacterBody } from '../physics/characterController';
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

/** Reads actions into the local player's MotorInput (fixed step). */
export class PlayerInputSystem implements System<Game> {
  readonly name = 'player_input';
  fixedUpdate(g: Game): void {
    for (const e of g.world.query('motorInput', 'localPlayer')) {
      const inp = e.components.motorInput;
      const active = g.cameraRig.mode !== 'fly' && !g.consoleOpen;
      const a = g.actions;
      inp.moveX = active ? a.value('move_x') : 0;
      inp.moveY = active ? a.value('move_y') : 0;
      inp.viewYaw = g.cameraRig.yaw;
      inp.sprint = active && a.held('sprint');
      inp.walk = active && a.held('walk');
      inp.crouch = active && a.held('crouch');
      inp.jump = active && g.latch.consume('jump');
      inp.faceView = g.cameraRig.mode === 'fp' || (active && a.held('aim'));
    }
  }
}

/** Motor + physics for every character with a body (fixed step). */
export class CharacterMovementSystem implements System<Game> {
  readonly name = 'character_movement';
  private feet: Vec3 = { x: 0, y: 0, z: 0 };
  fixedUpdate(g: Game, dt: number): void {
    const player = g.player;
    if (player) {
      const p = player.transform.pos;
      g.physics.updateTiles(p.x, p.z, 2);
    }
    for (const e of g.world.query('motor', 'motorInput', 'body')) {
      const { motor, motorInput, body } = e.components;
      // no collider under us yet (fast travel / teleport): hold still until it streams in
      const t = e.transform.pos;
      if (!g.physics.hasTileAt(t.x, t.z)) continue;
      // crouch capsule swap (may be refused for lack of headroom)
      if (motorInput.crouch) { body.setCrouched(true); motor.standBlocked = false; }
      else motor.standBlocked = body.crouched && !body.setCrouched(false);
      const desired = motorStep(motor, motorInput, dt);
      const res = body.move(desired);
      motorPostMove(motor, res.grounded, desired, res.actual, dt);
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
    }
    g.physics.step();
  }
}

/** Interpolates transforms and animates rigs (per rendered frame). */
export class AvatarSystem implements System<Game> {
  readonly name = 'avatar';
  private tmp: Vec3 = { x: 0, y: 0, z: 0 };
  frameUpdate(g: Game, dt: number, alpha: number): void {
    for (const e of g.world.query('avatar', 'animator', 'motor')) {
      const { avatar, animator, motor } = e.components;
      const t = e.transform;
      const p = lerpVec3(this.tmp, t.prevPos, t.pos, alpha);
      avatar.root.position.set(p.x - g.origin.x, p.y, p.z - g.origin.z);
      avatar.root.rotation.y = lerpAngle(t.prevYaw, t.yaw, alpha);
      const pose = animator.update({
        speed: Math.hypot(motor.vel.x, motor.vel.z),
        grounded: motor.grounded || motor.airTime < 0.08,
        vy: motor.vel.y,
        crouching: motor.crouching,
        seated: false,
        lookPitch: e.components.localPlayer ? -g.cameraRig.pitch : 0,
        armsForward: e.components.localPlayer && g.cameraRig.mode === 'fp' ? 1 : 0,
      }, dt);
      avatar.applyPose(pose);
      if (e.components.localPlayer) avatar.setHeadVisible(g.cameraRig.mode !== 'fp');
    }
  }
}

/** Interpolated feet position of an entity (world). */
export function interpolatedFeet(e: Entity, alpha: number, out: Vec3): Vec3 {
  return lerpVec3(out, e.transform.prevPos, e.transform.pos, alpha);
}
