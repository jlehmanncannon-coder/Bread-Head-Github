/**
 * Reference feature: the smallest complete example of the pattern. Copy the shape, not the content.
 * Try it:  /?lab=sample
 */
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import { placeModel } from '../../game/place';
import { Rng } from '@rules/core';
import { entries as sampleModels } from '@kit/areas/sample';

/** 1. Publish a typed handle other features can use. */
export interface SampleApi { pings: number }
declare module '../../game/features' { interface FeatureApis { sample?: SampleApi } }

/** 2. Declare your events. */
declare module '../../sim/events' { interface GameEvents { 'sample:ping': { count: number } } }

/** 3. Systems do the work: fixedUpdate at 60 Hz for simulation, frameUpdate once per rendered frame. */
class SampleSystem implements System<Game> {
  readonly name = 'sample';
  constructor(private readonly api: SampleApi) {}
  fixedUpdate(g: Game): void {
    if (g.latch.consume('sample_ping')) {
      this.api.pings++;
      g.events.emit('sample:ping', { count: this.api.pings });
    }
  }
}

export const feature: GameFeature = {
  name: 'sample',
  order: 900,
  install(game) {
    const api: SampleApi = { pings: 0 };
    game.api.sample = api;
    // 4. Add your own actions; latch buttons the fixed step must not miss.
    game.actions.add({ id: 'sample_ping', type: 'button', bindings: [{ key: 'KeyP' }] });
    game.latch.watch('sample_ping');
    game.world.addSystem(new SampleSystem(api));
  },
  /** 5. A lab is a test scene near the default spawn. Keep it deterministic. */
  lab(game) {
    const rng = new Rng(1893);
    const p = game.player.transform.pos;
    const placed = [];
    for (const [i, entry] of sampleModels.entries()) {
      const model = entry.build({}, rng.int(1, 1000));
      placed.push(placeModel(game, model, { x: p.x - 2 + i * 4, z: p.z - 7 }, 0));
    }
    game.cameraRig.yaw = 0;
    game.cameraRig.pitch = -0.1;
    // 6. Expose helpers for scripts/lab.cjs --eval (headless checks cannot use the mouse).
    window.__lab!.placed = placed.length;
    window.__lab!.ping = () => { game.api.sample!.pings++; return game.api.sample!.pings; };
  },
};
