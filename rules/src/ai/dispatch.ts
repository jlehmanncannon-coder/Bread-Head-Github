/**
 * Apply AI commands through the same motor and weapon inputs the player uses. The client may also consume the
 * command list directly; this is the reference wiring (the arena uses its own equivalent).
 */
import type { MotorControl, WeaponControl } from './ports';
import type { Command } from './types';

export interface CommandSinks {
  motor: MotorControl;
  weapons: WeaponControl;
  /** Everything that is presentation only (barks, telegraphs, anims, peeks, interactions). */
  presentation?: (c: Command) => void;
}

export function dispatchCommands(cmds: readonly Command[], sinks: CommandSinks): void {
  for (const c of cmds) {
    switch (c.k) {
      case 'move':
        sinks.motor.move(c.npc, c.to, c.gait);
        break;
      case 'stop':
        sinks.motor.stop(c.npc);
        break;
      case 'face':
        sinks.motor.face(c.npc, c.at);
        break;
      case 'stance':
        sinks.motor.stance(c.npc, c.stance);
        break;
      case 'use_link':
        sinks.motor.useLink(c.npc, c.linkId);
        break;
      case 'ride':
        sinks.motor.ride(c.npc, c.to, c.gait);
        break;
      case 'fire':
        sinks.weapons.fire(c.npc, { slot: c.slot, origin: c.origin, dir: c.dir, lethal: c.lethal, damageMult: c.damageMult, ...(c.floorHp !== undefined ? { floorHp: c.floorHp } : {}), shotId: c.shotId });
        break;
      case 'reload':
        sinks.weapons.reload(c.npc, c.slot);
        break;
      case 'switch_weapon':
        sinks.weapons.switchTo(c.npc, c.slot);
        break;
      case 'throw':
        sinks.weapons.throwItem(c.npc, c.item, c.origin, c.target, c.fuse_s);
        break;
      case 'capture_tool':
        sinks.weapons.useCaptureTool(c.npc, c.tool, c.targetId, c.aimPoint);
        break;
      default:
        sinks.presentation?.(c);
    }
  }
}
