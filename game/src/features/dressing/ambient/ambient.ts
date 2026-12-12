/** Ambient life (stub, filled in below). */
import * as THREE from 'three';
import type { Game } from '../../../game/game';
import type { WorldPlan } from '../plan/plan';

export interface AmbientOptions { trains: boolean }

export class Ambient {
  readonly group = new THREE.Group();
  constructor(readonly game: Game, readonly plan: WorldPlan, readonly opts: AmbientOptions) {
    this.group.name = 'dressing_ambient';
    game.worldRoot.add(this.group);
  }
  update(_g: Game, _dt: number): void {}
  setTrains(on: boolean): void { this.opts.trains = on; }
  get drawCalls(): number { return 0; }
  stats(): Record<string, unknown> { return {}; }
}
