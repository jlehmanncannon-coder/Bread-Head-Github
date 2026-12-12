import { EventBus } from '../../src/core';
import { createFounder, genomeFromMap, type HorseRecord } from '../../src/genetics';
import { defaultEconomy, newStable, type StableContext } from '../../src/stable';
import { T, breeds, coats, tack } from '../genetics/fixture';

export function makeCtx(o: { cash?: number; roster?: number; paddock?: number } = {}) {
  const wallet = { cents: o.cash ?? 1_000_000 };
  const caps = { roster: o.roster ?? 5, paddock: o.paddock ?? 6 };
  const bus = new EventBus();
  const events: { type: string; payload: any }[] = [];
  for (const type of ['horse.pairing_made', 'horse.pairing_did_not_take', 'horse.foal_born', 'horse.foal_grew', 'horse.sold', 'horse.trait_discovered', 'horse.show_placed'] as const)
    bus.on(type, (payload: any) => events.push({ type, payload }));
  const ctx: StableContext = {
    t: T,
    breeds,
    coats,
    tack,
    bus,
    ports: {
      clock: { now: () => 0 },
      money: { balanceCents: () => wallet.cents },
      economy: defaultEconomy(),
      capacity: { rosterSlots: () => caps.roster, paddockSlots: () => caps.paddock },
    },
  };
  const pay = (effects: { kind: string; cents?: number }[]) => effects.forEach((e) => e.kind === 'money' && (wallet.cents += e.cents!));
  return { ctx, wallet, caps, events, pay };
}

export function adult(uid: string, sex: 'male' | 'female', breedId = 'mustang', spec: Record<string, [string, string]> = {}, birthDay = -20): HorseRecord {
  const h = createFounder(T, breeds, { uid, name: uid, key: `adult|${uid}`, breedId, sex, birthDay });
  if (Object.keys(spec).length) {
    const fixed = genomeFromMap(T, spec);
    for (const L of T.loci) if (spec[L.id]) (L.part === 'coat' ? h.genome.coat : L.part === 'perf' ? h.genome.perf : h.genome.special)[L.index] = (L.part === 'coat' ? fixed.coat : L.part === 'perf' ? fixed.perf : fixed.special)[L.index]!;
  }
  return h;
}

export { T, breeds, coats, tack, newStable };
