/**
 * Horses: the horse you can see and ride. Try it: /?lab=horse
 * See README.md in this folder.
 */
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import { HORSE_ACTIONS, HORSE_LATCHED } from './controls';
import { HorseControlSystem, HorseRenderSystem, HorseSimSystem, HorseWorld } from './horses';
import { installRules } from './rulesBridge';
import type { HorseApi } from './api';

/** The live horse world, for the lab and tests (other features use game.api.horse). */
export let horseWorld: HorseWorld | null = null;

export const feature: GameFeature = {
  name: 'horse',
  // after movement, characters and gunplay so the rider override runs after their frame systems
  order: 300,
  requires: ['rules'],
  async install(game: Game) {
    const w = new HorseWorld(game);
    horseWorld = w;
    game.api.horse = w as HorseApi;
    game.actions.add(...HORSE_ACTIONS);
    for (const id of HORSE_LATCHED) game.latch.watch(id);
    game.world.addSystem(new HorseControlSystem(w), 'character_movement');
    game.world.addSystem(new HorseSimSystem(w));
    game.world.addSystem(new HorseRenderSystem(w));
    await installRules(w);
    // gunfire spooks horses; the rider's own shots count separately (§d.4)
    game.events.on('weapon:fired', (e) => {
      const kind = /shotgun|scattergun/.test(e.weaponId) ? 'shotgun' : /rifle|carbine|repeater/.test(e.weaponId) ? 'rifle_shot' : 'pistol_shot';
      for (const he of w.horses.values()) {
        const h = he.components.horse!;
        if (h.riderId === e.shooterId) { h.riderShots++; continue; }
        const p = he.transform.pos;
        if (Math.hypot(p.x - e.pos.x, p.z - e.pos.z) <= Math.max(40, e.loudness_m)) h.stimuli.push({ id: kind, pos: { ...e.pos } });
      }
    });
    game.events.on('origin:rebased', () => { /* horses live under worldRoot, which moves with the origin */ });
    if (game.api.hud) game.api.hud.provide('horse', () => w.hud());
  },
  async lab(game: Game, query: URLSearchParams) {
    const { buildPaddock } = await import('./lab');
    await buildPaddock(game, horseWorld!, query);
  },
};
