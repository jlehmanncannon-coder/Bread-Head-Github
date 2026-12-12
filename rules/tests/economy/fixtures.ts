import { loadData } from '../helpers/data';
import type { EconomySources } from '../../src/economy/data';
import { createEconomyRules, type EconomyRules } from '../../src/economy/trade';
import type { EconomyPorts } from '../../src/economy/ports';

let cached: EconomyRules | null = null;

export function sources(): EconomySources {
  const honor = loadData('systems/honor.json');
  return {
    economy: loadData('systems/economy.json'),
    weapons: loadData('weapons/weapons.json'),
    ammo: loadData('weapons/ammo.json'),
    upgrades: loadData('weapons/upgrades.json'),
    tack: loadData('horses/tack.json'),
    breeds: loadData('horses/breeds.json'),
    world: loadData('world/world.json'),
    honorUnlocks: honor.effects.unlocks,
  };
}

/** Built once per test file (it is pure, so sharing is safe as long as tests never mutate it). */
export function rules(): EconomyRules {
  return (cached ??= createEconomyRules(sources()));
}

export function ports(over: Partial<EconomyPorts> = {}): EconomyPorts & { t: number } {
  const p: { t: number; now(): number } & Record<string, unknown> = {
    t: 5 * 3600,
    now(): number {
      return p.t;
    },
    chapter: () => 7,
    decency: () => 0,
    worldSeed: 1893,
    storyFlag: () => true,
    ...over,
  };
  return p as unknown as EconomyPorts & { t: number };
}
