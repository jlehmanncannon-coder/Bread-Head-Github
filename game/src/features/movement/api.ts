/**
 * Contract for on-foot movement and the camera's feel. Owner: the movement lead (extend additively).
 */
import type { Vec3 } from '../../sim/math';

export type Stance = 'stand' | 'crouch' | 'slide' | 'shelter' | 'mantle' | 'climb' | 'swim' | 'air' | 'downed' | 'seated';

export interface MovementApi {
  stance(entityId: number): Stance;
  /** Horizontal speed in m/s and whether the feet are on the ground, for spread, sound and animation. */
  speed(entityId: number): number;
  grounded(entityId: number): boolean;
  /** Push a figure (explosions, hits, trample). Impulse in N·s; the motor decides the stagger. */
  impulse(entityId: number, impulse: Vec3): void;
  /** Stop a figure's own movement for a while (stagger, stun, scripted moments). */
  lock(entityId: number, seconds: number, reason: string): void;
  /** Camera trauma 0..1 added to the shake (explosions, landings, near misses). Recoil kick is NOT this: gunplay writes cameraRig.offsetPitch/offsetYaw itself. */
  shake(trauma: number): void;
  /** While the player is behind low or high shelter: which, and the direction to peek. Null when not sheltering. */
  shelter(entityId: number): { kind: 'low' | 'high'; normal: Vec3 } | null;
}

declare module '../../game/features' {
  interface FeatureApis { movement?: MovementApi }
}

declare module '../../sim/events' {
  interface GameEvents {
    'move:footstep': { entityId: number; point: Vec3; surface: string; pace: 'walk' | 'run' | 'sprint' | 'crouch'; foot: 'l' | 'r' };
    'move:jump': { entityId: number };
    'move:land': { entityId: number; speed_mps: number; damage: number };
    'move:stance': { entityId: number; stance: Stance };
  }
}
