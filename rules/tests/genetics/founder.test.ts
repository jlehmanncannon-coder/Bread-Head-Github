import { describe, expect, it, vi } from 'vitest';
import {
  coatDisplayName,
  coatPhenotype,
  createFounder,
  createLegendary,
  createWildHorse,
  decodeGenome,
  deriveStats,
  encodeGenome,
  founderGenome,
  fromTemplate,
  geneticScore,
  genotypeMap,
  kinship,
  LEGENDS,
  pedigreeLookup,
  poolFreqs,
  rngForKey,
  traitG,
  updateShine,
  validateGenome,
  WILD_HERDS,
} from '../../src/genetics';
import { T, breeds, coats } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

describe('genome save format', () => {
  it('compact encode/decode and plain JSON both round-trip exactly; validation rejects bad indices', () => {
    for (let i = 0; i < 200; i++) {
      const g = founderGenome(T, rngForKey(`rt|${i}`), null);
      expect(decodeGenome(T, encodeGenome(g))).toEqual(g);
      expect(JSON.parse(JSON.stringify(g))).toEqual(g);
      expect(validateGenome(T, g)).toEqual([]);
    }
    const g = founderGenome(T, rngForKey('bad'), null);
    g.coat[10] = [9, 0];
    expect(validateGenome(T, g).length).toBe(1);
    expect(encodeGenome(founderGenome(T, rngForKey('len'), null)).split(':')[1]!.length).toBe(46);
  });
  it('append-only allele index guard: the shipped allele order is frozen', () => {
    // If this fails, someone reordered or removed alleles in genetics.json, which would corrupt every save.
    const frozen: Record<string, string[]> = {
      extension: ['extension_black', 'extension_red'],
      agouti: ['agouti_bay', 'agouti_seal', 'agouti_black'],
      cream: ['cream_none', 'cream_cream', 'cream_pearl'],
      dun: ['dun_dun', 'dun_nd1', 'dun_nd2'],
      champagne: ['champagne_none', 'champagne_ch'],
      silver: ['silver_none', 'silver_z'],
      grey: ['grey_none', 'grey_g'],
      roan: ['roan_none', 'roan_rn'],
      tobiano: ['tobiano_none', 'tobiano_to'],
      frame: ['frame_none', 'frame_o'],
      kit: ['kit_n', 'kit_sb1', 'kit_w', 'kit_w20'],
      splash: ['splash_none', 'splash_sw1'],
      leopard: ['leopard_none', 'leopard_lp'],
      patn1: ['patn1_none', 'patn1_patn1'],
      mstn: ['mstn_c', 'mstn_t'],
      dmrt1: ['dmrt1_c', 'dmrt1_a'],
    };
    const order = T.loci.map((l) => l.id);
    expect(order.slice(0, 16)).toEqual(Object.keys(frozen));
    for (const [id, alleles] of Object.entries(frozen)) expect(T.locus[id]!.alleles.slice(0, alleles.length)).toEqual(alleles);
    expect(order.slice(16)).toEqual(['ironfoot', 'owl_eye', 'bellows', 'stoneheart', 'sheen', 'wobble', 'glass_wind']);
    expect(T.traits.map((t) => t.id)).toEqual(['speed', 'acceleration', 'stamina', 'agility', 'strength', 'constitution', 'courage', 'calmness', 'willingness', 'conformation', 'height', 'white_marking', 'pattern_mod']);
  });
});

describe('founders', () => {
  it('founder allele frequencies over 10k draws are within +-0.01 of the breed table', () => {
    for (const id of ['paint_horse', 'appaloosa', 'akhal_teke']) {
      const { locusFreqs, plusFreqs } = poolFreqs(T, breeds, { [id]: 1 });
      const rng = rngForKey(`freq|${id}`);
      const counts = T.loci.map((L) => L.alleles.map(() => 0));
      const plus = T.traits.map(() => 0);
      const N = 10000;
      for (let i = 0; i < N; i++) {
        const g = founderGenome(T, rng, locusFreqs, plusFreqs);
        for (const L of T.loci) for (const a of (L.part === 'coat' ? g.coat : L.part === 'perf' ? g.perf : g.special)[L.index]!) counts[L.globalIndex]![a]!++;
        T.traits.forEach((_, ti) => (plus[ti]! += traitG(g, ti)));
      }
      counts.forEach((row, li) => row.forEach((c, a) => expect(Math.abs(c / (2 * N) - locusFreqs[li]![a]!)).toBeLessThan(0.01)));
      plus.forEach((c, ti) => expect(Math.abs(c / (20 * N) - plusFreqs[ti]!)).toBeLessThan(0.01));
    }
  });
  it('Suffolk founders are always chestnut; the same key gives the same horse', () => {
    for (let i = 0; i < 50; i++) expect(coatPhenotype(T, createFounder(T, breeds, { uid: 's', key: `suf|${i}`, breedId: 'suffolk_punch', birthDay: 0 }).genome, 0).colour).toMatch(/chestnut$/);
    const a = createFounder(T, breeds, { uid: 'x', key: 'same', breedId: 'arabian', birthDay: 0 });
    const b = createFounder(T, breeds, { uid: 'x', key: 'same', breedId: 'arabian', birthDay: 0 });
    expect(a).toEqual(b);
  });
  it('wild horses: seeded by the wild key, from the herd pool, related within the herd', () => {
    const herd = WILD_HERDS.find((h) => h.id === 'herd_lonesome_main')!;
    const members = Array.from({ length: 12 }, (_, slot) => createWildHorse(T, breeds, { worldSeed: 7, herdId: herd.id, slot, respawnGeneration: 0, uid: `w${slot}`, nowDay: 100 }));
    expect(members[0]!.sex).toBe('male');
    for (const m of members) {
      expect(Object.keys(herd.pool)).toContain(Object.keys(m.breed)[0]);
      expect(m.origin.herd_id).toBe(herd.id);
      expect(100 - m.birth_day).toBeGreaterThanOrEqual(6);
    }
    expect(createWildHorse(T, breeds, { worldSeed: 7, herdId: herd.id, slot: 3, respawnGeneration: 0, uid: 'w3', nowDay: 100 })).toEqual(members[3]);
    expect(createWildHorse(T, breeds, { worldSeed: 7, herdId: herd.id, slot: 3, respawnGeneration: 1, uid: 'w3', nowDay: 100 }).genome).not.toEqual(members[3]!.genome);
    expect(kinship(pedigreeLookup(members), 'w1', 'w2')).toBe(0.0625);
    const bach = createWildHorse(T, breeds, { worldSeed: 7, herdId: 'herd_lonesome_bachelors', slot: 2, respawnGeneration: 0, uid: 'b', nowDay: 100 });
    expect(bach.sex).toBe('male');
    expect(WILD_HERDS.length).toBe(11);
  });
  it('legendary bloodlines carry their fixed genes and look the part', () => {
    const looks: Record<string, string> = {};
    for (const L of LEGENDS) {
      for (let slot = 0; slot < L.members; slot++) {
        const h = createLegendary(T, breeds, { worldSeed: 3, legendId: L.id, slot, uid: `${L.id}${slot}`, birthDay: -30 });
        const gm = genotypeMap(T, h.genome);
        for (const [locus, pair] of Object.entries(L.fixed)) expect([...gm[locus]!].sort()).toEqual([...pair].sort());
        for (const [trait, c] of Object.entries(L.poly)) {
          const G = traitG(h.genome, T.traitIndex[trait]!);
          if (c.exact !== undefined) expect(G).toBe(c.exact);
          if (c.min !== undefined) expect(G).toBeGreaterThanOrEqual(c.min);
        }
        if (L.sex) expect(h.sex).toBe(L.sex);
        expect(h.origin.bloodline_id).toBe(L.id);
        looks[L.id] = coatDisplayName(coats, coatPhenotype(T, h.genome, 30));
      }
    }
    expect(looks['legend_thunderbelly']).toBe('Black Tobiano');
    expect(looks['legend_lantern_mares']).toBe('Silver Dapple Roan');
    expect(looks['legend_dust_devil']).toBe('Dunskin, metallic');
    expect(looks['legend_widow_fog']).toMatch(/Few-Spot$/);
    expect(looks['legend_bankers_folly']).toMatch(/^Chestnut Sabino/);
    expect(looks['legend_sawdust']).toBe('Bay Roan');
    const lm = [0, 1, 2].map((slot) => createLegendary(T, breeds, { worldSeed: 3, legendId: 'legend_lantern_mares', slot, uid: `lm${slot}`, birthDay: 0 }));
    expect(kinship(pedigreeLookup(lm), 'lm0', 'lm2')).toBe(0.125);
  });
  it('Biscuit from template horse_biscuit: Akhal-Teke mare, metallic Palomino, star, shine 1.0 when clean', () => {
    const b = fromTemplate(T, breeds, 'horse_biscuit', { uid: 'h_biscuit', nowDay: 400 });
    const p = coatPhenotype(T, b.genome, 21);
    expect([p.colour, p.pattern, p.finish, p.grey, p.face, p.legs]).toEqual(['cream_chestnut', 'solid', 'metallic', 'none', 'star', 'none']);
    expect(coatDisplayName(coats, p)).toBe('Palomino, metallic');
    expect(b.sex).toBe('female');
    expect(b.breed).toEqual({ akhal_teke: 1 });
    expect(b.origin.papered).toBe(true);
    expect(400 - b.birth_day).toBe(21);
    expect(traitG(b.genome, T.traitIndex['speed']!)).toBeGreaterThanOrEqual(15);
    expect(traitG(b.genome, T.traitIndex['stamina']!)).toBeGreaterThanOrEqual(16);
    expect(geneticScore(T, b.genome, 'courage')).toBeCloseTo(55, 9);
    expect(geneticScore(T, b.genome, 'calmness')).toBeCloseTo(35, 9);
    expect(b.favourite_treat).toBe('sugar_cube');
    expect(b.bond_xp).toBe(700);
    expect(updateShine(T, b)).toBe(1);
    const s = deriveStats(T, { horse: b, nowDay: 400 });
    expect(s.shine).toBe(1);
    expect(s.bond_level).toBe(3);
    expect(fromTemplate(T, breeds, 'horse_biscuit', { uid: 'h_biscuit', nowDay: 400 }).genome).toEqual(b.genome);
    b.condition.clean = 40;
    expect(updateShine(T, b)).toBeCloseTo(0.4, 12);
  });
});
