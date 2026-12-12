import { EventBus as RulesBus, GAME_SECONDS_PER_REAL_SECOND, Rng, gameDay, hourOfDay, type Effect, type EffectSink } from '@rules/core';
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import type { RulesApi } from './api';

class RulesBridge implements RulesApi, System<Game> {
  readonly name = 'rules';
  readonly bus = new RulesBus();
  readonly rng: Rng;
  time = 0;
  private sinks: EffectSink[] = [];
  readonly log: Effect[] = [];

  constructor(seed: number, startHour: number) {
    this.rng = new Rng(seed);
    this.time = startHour * 3600;
  }

  get day(): number { return gameDay(this.time); }
  get hour(): number { return hourOfDay(this.time); }

  addSink(sink: EffectSink): void { this.sinks.push(sink); }

  apply(effect: Effect): void {
    this.log.push(effect);
    if (this.log.length > 500) this.log.shift();
    for (const s of this.sinks) s.apply(effect);
  }

  fixedUpdate(_g: Game, dt: number): void {
    this.time += dt * GAME_SECONDS_PER_REAL_SECOND;
  }
}

export const feature: GameFeature = {
  name: 'rules',
  order: 0,
  install(game) {
    const seed = Number(new URLSearchParams(location.search).get('seed') ?? 1893);
    const bridge = new RulesBridge(seed, game.clock.hours);
    game.api.rules = bridge;
    game.world.addSystem(bridge, game.world.systems[0]?.name);
  },
};
