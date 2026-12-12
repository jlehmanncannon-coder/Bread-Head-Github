/**
 * Contract for on-foot movement and the camera's feel. Owner: the movement lead (extend additively).
 */
import type { Vec3 } from '../../sim/math';

/** 'roll' (dive roll) and 'stagger' (pushed by an impulse) were added after the first version. */
export type Stance = 'stand' | 'crouch' | 'slide' | 'shelter' | 'mantle' | 'climb' | 'swim' | 'air' | 'downed' | 'seated' | 'roll' | 'stagger';

/** Detailed shelter state for gunplay (aim / exposure) and AI (is the player in cover). */
export interface ShelterInfo {
  kind: 'low' | 'high';
  /** Horizontal unit normal of the cover face, pointing out of the cover toward the figure. */
  normal: Vec3;
  /** Popped up over low cover, or stepped out around the end of high cover (while aiming). */
  peeking: boolean;
  /** At an end of the cover: -1 / +1 along the tangent (-normal.z, normal.x); 0 in the middle. */
  edge: -1 | 0 | 1;
  /** Fraction of the body exposed: 0 fully hidden, about 0.3 while peeking (gunplay.md K.5). */
  exposure: number;
  /** Seconds in shelter. */
  seconds: number;
}

/** Everything a HUD, AI or test might want to know about a figure's movement. */
export interface MovementState {
  stance: Stance;
  /** The motor's mode (characterMotor MotorMode). */
  mode: string;
  speed: number;
  vel: Vec3;
  grounded: boolean;
  /** Speed tier being driven toward: walk, jog, run, sprint, crouch, aim_walk, wade, deep_wade, swim, fast_swim, idle. */
  tier: string;
  sprinting: boolean;
  crouching: boolean;
  aiming: boolean;
  /** Scripted move in progress: vault, hop, climb, ladder_top, shelter_in; null otherwise. */
  action: string | null;
  waterDepth: number;
  slopeDeg: number;
  locked: boolean;
  lockReason: string | null;
  /** Landing being absorbed (soft, hard, roll, tumble, water) or null. */
  landing: string | null;
  rolling: boolean;
}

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
  // ---- additions ----
  /** Shelter with peek, edge and exposure. Null when not sheltering. */
  shelterInfo?(entityId: number): ShelterInfo | null;
  /** Full movement snapshot, or null for an unknown figure. */
  state?(entityId: number): MovementState | null;
  /** The player's stamina pool as movement sees it. */
  staminaLevel?(): { value: number; cap: number };
  /**
   * Hand movement the canonical stamina pool (whoever owns the player's rules PlayerState).
   * `tick` may be a no-op if the owner ticks the pool itself; movement then only reads `value` and calls `spend`.
   */
  setStaminaSource?(src: { readonly value: number; readonly cap: number; tick(dt: number, t: { sprinting: boolean; swimming: boolean; fastSwimming: boolean; submerged: boolean }): void; spend(action: 'dive_roll'): boolean }): void;
  /** Fall damage in HP for a fall of this height (systems.md 2.6), for previews and AI. */
  fallDamage?(heightM: number, rolled?: boolean): number;
  /** Register a box of water (troughs, pools, flooded cellars). Returns a remover. */
  addWater?(volume: { minX: number; maxX: number; minZ: number; maxZ: number; surfaceY: number; bottomY: number; id: string }): () => void;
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
