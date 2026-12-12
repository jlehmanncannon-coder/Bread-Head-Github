/**
 * Characters: every figure that is not just the player's controls. Health and hit zones, reactions,
 * spawning and dressing NPCs, and the crowd renderer. See README.md.  Lab: /?lab=characters
 */
import type { GameFeature } from '../../game/features';
import { Characters } from './characters';
import { buildLab } from './lab';

export const feature: GameFeature = {
  name: 'characters',
  // after the rules bridge (0), before gunplay/AI so they find figures and the player's swapped rig
  order: 10,
  install(game) {
    const c = new Characters(game);
    c.install();
    game.api.characters = c;
    // HUD: health for the vitals widget, hit directions for the edge flashes
    const hud = game.api.hud;
    if (hud) hud.provide('health', () => ({ value: c.health.health, max: c.health.cap, hits: c.hitIndicators() }));
    else game.events.on('figure:spawned', () => { /* HUD may install later: it can poll game.api.characters */ });
  },
  async lab(game, query) {
    await buildLab(game, query);
  },
};
