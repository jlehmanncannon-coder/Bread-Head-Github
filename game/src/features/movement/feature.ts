/**
 * Movement: how the player's (and every figure's) body and camera behave on foot. See README.md.
 *   /?lab=movement   the obstacle course
 */
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import { CharacterMovementSystem, PlayerInputSystem } from '../../game/player';
import { COMMANDS } from '../../game/console';
import type { System } from '../../sim/entities';
import type { MotorInput } from '../../sim/characterMotor';
import { CameraFeelSystem } from './cameraFeel';
import { featureNumbers, PLAYER_MOTOR } from './params';
import { MovementRuntime } from './runtime';
import { settingsFromQuery } from './settings';
import './api';

declare module '../../game/features' {
  interface FeatureApis {
    /** The full runtime behind game.api.movement (settings, water map, probes) for tools and the lab. */
    movementRuntime?: MovementRuntime;
  }
}

/** Reads the movement feature's own buttons (dive roll, duck behind) and stamina into the player's MotorInput. */
class MovementInputSystem implements System<Game> {
  readonly name = 'movement_input';
  /** Scripted input (lab, cutscenes): replaces the player's input fields while set. */
  override: Partial<MotorInput> | null = null;
  constructor(private rt: MovementRuntime, private pis: PlayerInputSystem | undefined) {}
  fixedUpdate(g: Game): void {
    const active = g.cameraRig.mode !== 'fly' && !g.consoleOpen;
    const roll = g.latch.consume('roll') && active;
    const cover = g.latch.consume('take_cover') && active;
    if (this.pis) { this.pis.prefs.crouchToggle = this.rt.settings.crouchToggle; this.pis.prefs.sprintToggle = this.rt.settings.sprintToggle; }
    for (const e of g.world.query('motorInput', 'localPlayer')) {
      const inp = e.components.motorInput;
      inp.roll = roll;
      inp.shelter = cover;
      inp.canSprint = this.rt.stamina.value > 0;
      if (this.override) Object.assign(inp, this.override);
      // a one-shot press in the override fires once
      if (this.override) { this.override.jump = false; this.override.roll = false; this.override.shelter = false; }
    }
  }
}

export const feature: GameFeature = {
  name: 'movement',
  order: 20,
  install(game) {
    const rt = new MovementRuntime(game);
    const nums = featureNumbers();
    // the player's (and new figures') tuning comes from data/systems/player.json
    for (const e of game.world.query('motor')) e.components.motor.params = PLAYER_MOTOR;
    game.events.on('figure:spawned', ({ entityId }) => {
      const m = game.world.entities.get(entityId)?.components.motor;
      if (m && !m.params) m.params = PLAYER_MOTOR;
    });
    rt.settings.headBob = nums.headBobDefault;
    Object.assign(rt.settings, settingsFromQuery(new URLSearchParams(location.search), rt.settings));

    // controls (systems.md 20.1 / data/systems/controls.json): Q duck behind, Left Alt dive roll, Y shoulder swap,
    // Caps Lock walk toggle, C crouch toggle; Left Ctrl stays unbound (Ctrl+W closes the tab).
    const a = game.actions;
    if (!a.has('take_cover')) a.add({ id: 'take_cover', type: 'button', bindings: [{ key: 'KeyQ' }, { padButton: 5 }] });
    if (!a.has('roll')) a.add({ id: 'roll', type: 'button', bindings: [{ key: 'AltLeft' }] });
    if (a.has('toggle_shoulder')) a.rebind('toggle_shoulder', [{ key: 'KeyY' }, { padButton: 11 }]);
    if (a.has('walk')) a.rebind('walk', [{ key: 'CapsLock' }]);
    if (a.has('crouch')) a.rebind('crouch', [{ key: 'KeyC' }, { padButton: 1 }]);
    game.latch.watch('take_cover', 'roll');

    const cms = game.world.systems.find((s) => s.name === 'character_movement') as CharacterMovementSystem | undefined;
    if (!cms || !(cms instanceof CharacterMovementSystem)) throw new Error('character_movement system not found');
    cms.hooks.push(rt);
    const pis = game.world.systems.find((s) => s.name === 'player_input') as PlayerInputSystem | undefined;
    const input = new MovementInputSystem(rt, pis instanceof PlayerInputSystem ? pis : undefined);
    game.world.addSystem(input, 'character_movement');
    const feel = new CameraFeelSystem(rt);
    game.world.addSystem(feel);

    // camera numbers from the data file
    const cs = game.cameraRig.settings;
    cs.tpDistance = nums.camDistance; cs.sprintDistance = nums.camSprintDistance; cs.springTime = nums.camSpring;
    cs.collisionRadius = nums.camRadius; cs.easeOutTime = nums.camEaseOut; cs.sprintFovBoost = nums.camSprintFov;
    game.cameraRig.setZoom(nums.camDistance);
    game.events.on('player:teleported', () => game.cameraRig.snapFollow());

    game.api.movement = rt;
    game.api.movementRuntime = rt;
    (rt as unknown as { input: MovementInputSystem }).input = input;
    (rt as unknown as { feel: CameraFeelSystem }).feel = feel;

    COMMANDS.move = {
      help: 'move [bob|reducemotion|autovault|sprinttoggle|crouchhold] toggle a movement option, or print state',
      run: (g, args) => {
        const s = rt.settings;
        const k = (args[0] ?? '').toLowerCase();
        if (k === 'bob') s.headBob = !s.headBob;
        else if (k === 'reducemotion') s.reduceMotion = !s.reduceMotion;
        else if (k === 'autovault') s.autoVault = !s.autoVault;
        else if (k === 'sprinttoggle') s.sprintToggle = !s.sprintToggle;
        else if (k === 'crouchhold') s.crouchToggle = !s.crouchToggle;
        return JSON.stringify({ settings: s, state: rt.state(g.player.id), stamina: rt.staminaLevel() });
      },
    };
  },
  async lab(game, query) {
    const { buildLab } = await import('./lab');
    await buildLab(game, query);
  },
};

export type { MovementInputSystem };
