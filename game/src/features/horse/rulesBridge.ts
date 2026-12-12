/**
 * Wires the rules package into the horse world: @rules/horse (stepHorse) is the driver of every horse and
 * @rules/genetics generates each horse (genome -> coat key and locomotion stats) from (breed, seed) or a template.
 */
import type { HorseWorld } from './horses';
import { RulesDriver } from './rulesDriver';
import { generateHorse, generateWild, templateHorse, breedOf, type GeneratedHorse } from './horseGen';

export async function installRules(w: HorseWorld): Promise<void> {
  const bus = w.game.api.rules?.bus;
  const day = () => Math.floor(w.game.api.rules?.day ?? 40);
  w.lookFactory = (breedId, seed, o) => {
    const g: GeneratedHorse = o.template ? templateHorse(o.template, day())
      : o.wild && breedId.startsWith('herd_') ? generateWild(breedId, seed, 1893, day())
      : generateHorse(breedId, seed, day());
    return { coatKey: g.coatKey, heightM: g.heightM, legScale: g.legScale, name: g.name || undefined, breedId: breedOf(g.record), stats: g.stats };
  };
  w.driverFactory = (o) => new RulesDriver({
    id: o.id, pos: o.pos, heading: o.heading, stats: o.look.stats as never, owned: o.owned, seed: o.seed, bus,
    tack: o.wild ? {} : { saddle: o.tack.saddle, stirrups: o.tack.stirrups, bridle: o.tack.bridle, blanket: o.tack.blanket, saddlebags: o.tack.saddlebags, shoes: o.tack.shoes },
  });
}
