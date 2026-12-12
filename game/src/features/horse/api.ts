/**
 * Contract for horses in the client. Owner: the horse lead (extend additively; do not remove or rename).
 */
import type { Vec3 } from '../../sim/math';

export interface SpawnHorseOptions {
  at: { x: number; y?: number; z: number };
  yaw?: number;
  /** Breed id from data/horses/breeds.json. */
  breedId?: string;
  /** Seed for a generated individual (genome, coat, stats) when no saved horse is given. */
  seed?: number;
  name?: string;
  /** True for the player's own horse (answers the whistle, bonded). */
  owned?: boolean;
  wild?: boolean;
  /** Story horse template from the genetics rules (e.g. 'horse_biscuit'); overrides breed and seed. */
  template?: string;
}

export interface HorseHudState {
  entityId: number;
  name: string;
  gait: string;
  speed_mps: number;
  stamina: number;
  maxStamina: number;
  /** 0..100 fear. */
  fear: number;
  bondLevel: number;
}

export interface HorseApi {
  spawn(options: SpawnHorseOptions): number;
  despawn(entityId: number): void;
  /** Put a figure on a horse, or take it off. Returns false if not possible right now. */
  mount(riderId: number, horseId: number, instant?: boolean): boolean;
  dismount(riderId: number, instant?: boolean): boolean;
  /** The horse a figure is riding, or null. */
  mountOf(riderId: number): number | null;
  riderOf(horseId: number): number | null;
  /** Call the player's horse. */
  whistle(): void;
  /** The player's current or nearest owned horse, for the HUD. */
  hud(): HorseHudState | null;
  /** Something frightening happened here (gunshot, predator, train). */
  scare(point: Vec3, intensity: number, kind: string): void;
}

declare module '../../game/features' {
  interface FeatureApis { horse?: HorseApi }
}

declare module '../../sim/events' {
  interface GameEvents {
    'horse:mounted': { riderId: number; horseId: number };
    'horse:dismounted': { riderId: number; horseId: number };
    'horse:gait': { horseId: number; gait: string };
    'horse:hoofbeat': { horseId: number; point: Vec3; surface: string; intensity: number };
    'horse:spooked': { horseId: number; level: number };
    'horse:rider_thrown': { riderId: number; horseId: number };
  }
}
