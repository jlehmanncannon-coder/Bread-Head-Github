/**
 * The interface feature: heads-up display, prompts, dialogue choices, menus, the map and the control bindings.
 * Installs early so other features can call game.api.hud during their own install; the control map is applied
 * on the first frame (and again on settings changes), after everyone has registered their actions.
 * Lab: /?lab=hud
 */
import type { GameFeature } from '../../game/features';
import { Hud } from './hud';
import './ui/hud.css';

const worldRaw = import.meta.glob('../../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

export const feature: GameFeature = {
  name: 'hud',
  order: 5,
  async install(game) {
    let world: Record<string, unknown> | null = null;
    const key = Object.keys(worldRaw)[0];
    if (key) {
      try { world = JSON.parse(await worldRaw[key]!()) as Record<string, unknown>; } catch (e) { console.warn('[hud] world.json unreadable; the map and compass places are off', e); }
    }
    const hud = new Hud(game, world);
    game.api.hud = hud;
    game.world.addSystem(hud);
    (window as unknown as { __hud?: Hud }).__hud = hud;
    const q = new URLSearchParams(location.search);
    const scripted = !!q.get('lab') || navigator.webdriver || q.get('title') === '0';
    if (!scripted) { hud.showTitle(); hud.showFirstRun(); }
  },
  async lab(game, query) {
    const { runLab } = await import('./lab');
    await runLab(game, query);
  },
};
