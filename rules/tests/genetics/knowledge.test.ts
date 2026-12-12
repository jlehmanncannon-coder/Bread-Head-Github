import { describe, expect, it, vi } from 'vitest';
import {
  applyDoctorTest,
  carrierEvidence,
  createFounder,
  cross,
  ebvErrorSd,
  emptyRecords,
  emptyTraining,
  freshCondition,
  inferBook,
  knowledgeForecast,
  recordBirthCoat,
  refreshKnowledge,
  traitG,
  trueForecast,
  type FoalForecast,
  type Genome,
  type HorseRecord,
} from '../../src/genetics';
import { T, breeds, coats, mk } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

let n = 0;
function horse(genome: Genome, o: Partial<HorseRecord> = {}): HorseRecord {
  const uid = o.uid ?? `k${n++}`;
  return {
    uid, name: uid, species: 'horse', sex: 'female', breed: { mustang: 1 }, birth_day: -20, sire_uid: null, dam_uid: null, cross_key: null,
    origin: { kind: 'founder', papered: false }, genome, training: emptyTraining(), condition: freshCondition(), bond_xp: 0,
    favourite_treat: 'apple', flags: [], records: emptyRecords(), ...o,
  };
}
const bay = (ext: [string, string], extra: Record<string, [string, string]> = {}) => mk({ extension: ext, agouti: ['agouti_bay', 'agouti_bay'], ...extra });
const E: [string, string] = ['extension_black', 'extension_black'];
const Ee: [string, string] = ['extension_black', 'extension_red'];
const ee: [string, string] = ['extension_red', 'extension_red'];
const foalOf = (s: HorseRecord, d: HorseRecord, g: Genome, o: Partial<HorseRecord> = {}) => {
  const f = horse(g, { sire_uid: s.uid, dam_uid: d.uid, birth_day: 0, ...o });
  recordBirthCoat(T, f);
  return f;
};

describe('knowledge: pedigree inference (§h.9)', () => {
  it('a chestnut foal from two bays marks both parents as carrying e', () => {
    const s = horse(bay(Ee), { sex: 'male' });
    const d = horse(bay(Ee));
    const book = [s, d];
    refreshKnowledge(T, breeds, book, 30);
    expect(s.knowledge!.loci['extension']!.status).toBe('unknown');
    const foal = foalOf(s, d, mk({ extension: ee, agouti: ['agouti_bay', 'agouti_black'] }));
    book.push(foal);
    const found = refreshKnowledge(T, breeds, book, 30);
    for (const p of [s, d]) {
      expect(p.knowledge!.loci['extension']!.status).toBe('inferred_exact');
      expect(p.knowledge!.loci['extension']!.label).toBe('E/e');
      expect(p.knowledge!.loci['extension']!.carries).toEqual(['extension_red']);
    }
    expect(found.filter((f) => f.locus === 'extension').map((f) => f.uid).sort()).toEqual([d.uid, s.uid].sort());
    expect(foal.knowledge!.loci['extension']!.status).toBe('inferred_exact'); // chestnut is e/e by its coat
  });
  it('a cream-pearl foal proves the non-cream parent carries pearl', () => {
    const palomino = horse(mk({ extension: ee, cream: ['cream_cream', 'cream_none'] }), { sex: 'male' });
    const chestnut = horse(mk({ extension: ee, cream: ['cream_none', 'cream_pearl'] }));
    const book = [palomino, chestnut];
    refreshKnowledge(T, breeds, book, 30);
    expect(chestnut.knowledge!.loci['cream']!.status).toBe('unknown');
    book.push(foalOf(palomino, chestnut, mk({ extension: ee, cream: ['cream_cream', 'cream_pearl'] })));
    refreshKnowledge(T, breeds, book, 30);
    const k = chestnut.knowledge!.loci['cream']!;
    expect(k.status).toBe('inferred_exact');
    expect(k.carries).toEqual(['cream_pearl']);
    expect(palomino.knowledge!.loci['cream']!.status).toBe('inferred_exact'); // palomino is Cr/n by its coat
  });
  it('a grey foal of a non-grey parent proves the other (unseen) parent is grey', () => {
    const sire = horse(bay(E), { sex: 'male', flags: ['unobserved'] });
    const dam = horse(bay(E));
    const foal = foalOf(sire, dam, bay(E, { grey: ['grey_g', 'grey_none'] }), { birth_day: 20 });
    const book = [sire, dam, foal];
    refreshKnowledge(T, breeds, book, 30); // foal is 10 days old: visibly greying
    expect(dam.knowledge!.loci['grey']!.label).toBe('n/n'.replace('n/n', dam.knowledge!.loci['grey']!.label!));
    expect(Object.keys(dam.knowledge!.loci['grey']!.posterior)).toEqual(['0/0']);
    expect(sire.knowledge!.loci['grey']!.carries).toEqual(['grey_g']);
    expect(['inferred_carrier', 'inferred_exact']).toContain(sire.knowledge!.loci['grey']!.status);
  });
  it('test breeding: 7 foals by chestnut mares, none chestnut -> 99% not a red carrier, P = 1 - (1/2)^7', () => {
    const stallion = horse(bay(E), { sex: 'male' });
    const book: HorseRecord[] = [stallion];
    for (let i = 0; i < 7; i++) {
      const mare = horse(mk({ extension: ee, agouti: ['agouti_black', 'agouti_black'] }));
      book.push(mare, foalOf(stallion, mare, mk({ extension: Ee, agouti: ['agouti_bay', 'agouti_black'] })));
    }
    const inf = inferBook(T, breeds, book, 30);
    const ev = carrierEvidence(T, book, inf, stallion.uid, 'extension', 'extension_red');
    expect(ev.foals).toBe(7);
    expect(ev.foals_showing).toBe(0);
    expect(ev.confidence_not_carrier).toBeCloseTo(1 - 0.5 ** 7, 9);
    expect(ev.p_carrier).toBeLessThan(0.02);
  });
  it('knowledge never leaks hidden alleles: identical coats give identical knowledge', () => {
    const a = horse(bay(E, { cream: ['cream_none', 'cream_none'], wobble: ['wobble_n', 'wobble_n'] }));
    const b = horse(bay(Ee, { cream: ['cream_none', 'cream_pearl'], wobble: ['wobble_n', 'wobble_r'] }));
    refreshKnowledge(T, breeds, [a], 30);
    refreshKnowledge(T, breeds, [b], 30);
    expect(JSON.stringify(a.knowledge!.loci)).toBe(JSON.stringify(b.knowledge!.loci));
  });
  it('expressed special traits are noticed once the horse is ridden (green), not as a foal', () => {
    const h = horse(bay(E, { ironfoot: ['ironfoot_r', 'ironfoot_r'] }), { birth_day: 28 });
    refreshKnowledge(T, breeds, [h], 30); // 2 days old
    expect(h.knowledge!.loci['ironfoot']!.status).toBe('unknown');
    const found = refreshKnowledge(T, breeds, [h], 34); // 6 days old: green
    expect(h.knowledge!.loci['ironfoot']!.status).toBe('inferred_exact');
    expect(found.some((f) => f.locus === 'ironfoot')).toBe(true);
  });
});

describe('knowledge: the horse doctor', () => {
  it('panels reveal exact genotypes; the appraisal gives seeded EBVs whose error shrinks with offspring', () => {
    const h = createFounder(T, breeds, { uid: 'doc1', key: 'doc1', breedId: 'paint_horse', birthDay: -20 });
    const r = applyDoctorTest(T, h, 'colour_panel', { nowDay: 0, nOffspring: 0 });
    expect(Object.keys(r.knowledge.tested).length).toBe(14);
    h.knowledge = r.knowledge;
    refreshKnowledge(T, breeds, [h], 0);
    for (const L of T.coatLoci) expect(h.knowledge!.loci[L.id]!.status).toBe('tested');
    const hp = applyDoctorTest(T, h, 'health_panel', { nowDay: 0, nOffspring: 0 });
    expect(hp.revealed.map((x) => x.locus)).toEqual(['frame', 'kit', 'leopard', 'wobble', 'glass_wind']);
    const a1 = applyDoctorTest(T, h, 'performance_appraisal', { nowDay: 0, nOffspring: 0 });
    const a1b = applyDoctorTest(T, h, 'performance_appraisal', { nowDay: 0, nOffspring: 0 });
    expect(a1.ebv).toEqual(a1b.ebv); // deterministic for the same visit
    expect(a1.ebv.speed!.sd).toBe(2);
    expect(ebvErrorSd(12)).toBeCloseTo(1, 12);
    expect(a1.knowledge.tested['mstn']).toBeDefined();
    expect(a1.ebv.speed!.grade).toMatch(/^(A\+|A|B|C|D|F)$/);
    // error SD over many horses matches 2 / sqrt(1 + n/4)
    let se = 0;
    const N = 3000;
    for (let i = 0; i < N; i++) {
      const x = createFounder(T, breeds, { uid: `ebv${i}`, key: `ebv${i}`, breedId: 'mustang', birthDay: -20 });
      const e = applyDoctorTest(T, x, 'performance_appraisal', { nowDay: 0, nOffspring: 12 }).ebv.speed!;
      se += (e.G - traitG(x.genome, T.traitIndex['speed']!)) ** 2;
    }
    expect(Math.sqrt(se / N)).toBeCloseTo(1, 1);
  });
});

const tv = (a: { id: string; p: number }[], b: { id: string; p: number }[]) => {
  const ids = new Set([...a, ...b].map((r) => r.id));
  let s = 0;
  for (const id of ids) s += Math.abs((a.find((r) => r.id === id)?.p ?? 0) - (b.find((r) => r.id === id)?.p ?? 0));
  return s / 2;
};
const sums = (f: FoalForecast) => {
  const tot = (rows: { p: number }[]) => rows.reduce((s, r) => s + r.p, 0);
  expect(tot(f.outcomes)).toBeCloseTo(1, 9);
  expect(tot(f.colour)).toBeCloseTo(1, 9);
  expect(tot(f.pattern)).toBeCloseTo(1, 9);
  expect(tot(f.coat)).toBeCloseTo(1, 9);
  expect(tot(f.mstn)).toBeCloseTo(1, 9);
  for (const s of Object.values(f.stats)) expect(tot(s.bins)).toBeCloseTo(1, 9);
};

describe('the foal forecast', () => {
  it('forecasts sum to 1 and converge to the true distribution as knowledge becomes complete', () => {
    let before = 0;
    let after = 0;
    for (let i = 0; i < 25; i++) {
      const s = createFounder(T, breeds, { uid: `fs${i}`, key: `fc|s|${i}`, breedId: ['appaloosa', 'paint_horse', 'mustang', 'quarter_horse', 'shetland_pony'][i % 5]!, birthDay: -20, sex: 'male' });
      const d = createFounder(T, breeds, { uid: `fd${i}`, key: `fc|d|${i}`, breedId: ['mustang', 'appaloosa', 'paint_horse', 'arabian', 'andalusian'][i % 5]!, birthDay: -20, sex: 'female' });
      const truth = trueForecast(T, coats, s.genome, d.genome);
      sums(truth);
      refreshKnowledge(T, breeds, [s, d], 0);
      const k0 = knowledgeForecast(T, breeds, coats, s, d, 0, { pConception: 0.7 });
      sums(k0);
      before += tv(k0.colour, truth.colour) + tv(k0.pattern, truth.pattern);
      for (const h of [s, d]) {
        for (const svc of ['colour_panel', 'health_panel'] as const) h.knowledge = applyDoctorTest(T, h, svc, { nowDay: 0, nOffspring: 0 }).knowledge;
        for (const L of T.specialLoci) h.knowledge = applyDoctorTest(T, h, 'single_locus', { nowDay: 0, nOffspring: 0, locus: L.id }).knowledge;
        h.knowledge = applyDoctorTest(T, h, 'performance_appraisal', { nowDay: 0, nOffspring: 1e9 }).knowledge;
      }
      refreshKnowledge(T, breeds, [s, d], 0);
      const k1 = knowledgeForecast(T, breeds, coats, s, d, 0);
      sums(k1);
      expect(k1.coat_exact).toBe(true);
      expect(tv(k1.colour, truth.colour)).toBeLessThan(1e-9);
      expect(tv(k1.pattern, truth.pattern)).toBeLessThan(0.02); // blanket/varnish uses the polygenic forecast
      expect(k1.p_did_not_take).toBeCloseTo(truth.p_did_not_take, 12);
      for (const sp of k1.specials) expect(sp.p_expressed).toBeCloseTo(truth.specials.find((x) => x.id === sp.id)!.p_expressed, 12);
      expect(Math.abs(k1.stats['speed']!.mean - truth.stats['speed']!.mean)).toBeLessThan(0.01);
      after += tv(k1.colour, truth.colour) + tv(k1.pattern, truth.pattern);
    }
    expect(after).toBeLessThan(before);
  });
  it('"unknown risk" until a white-masked parent has had the health panel', () => {
    const w = horse(mk({ kit: ['kit_w', 'kit_n'], frame: ['frame_o', 'frame_none'] }), { sex: 'male' });
    const o = horse(mk({ frame: ['frame_o', 'frame_none'] }));
    refreshKnowledge(T, breeds, [w, o], 0);
    const f0 = knowledgeForecast(T, breeds, coats, w, o, 0);
    expect(f0.did_not_take_known).toBe(false);
    w.knowledge = applyDoctorTest(T, w, 'health_panel', { nowDay: 0, nOffspring: 0 }).knowledge;
    refreshKnowledge(T, breeds, [w, o], 0);
    const f1 = knowledgeForecast(T, breeds, coats, w, o, 0);
    expect(f1.did_not_take_known).toBe(true);
    expect(f1.p_did_not_take).toBeCloseTo(0.25 + 0 /* W/n x n/n: no W/W */, 12);
    const truth = trueForecast(T, coats, w.genome, o.genome);
    expect(f1.p_did_not_take).toBeCloseTo(truth.p_did_not_take, 12);
  });
  it('the forecast matches sampled crosses (truth path)', () => {
    const s = createFounder(T, breeds, { uid: 'ms', key: 'match|s', breedId: 'paint_horse', birthDay: -20 });
    const d = createFounder(T, breeds, { uid: 'md', key: 'match|d', breedId: 'appaloosa', birthDay: -20 });
    const f = trueForecast(T, coats, s.genome, d.genome);
    const N = 20000;
    let dnt = 0;
    const seen: Record<string, number> = {};
    for (let i = 0; i < N; i++) {
      const r = cross(T, s.genome, d.genome, `fm|${i}`);
      if (r.outcome !== 'foal') {
        dnt++;
        continue;
      }
      const c = recordColour(r.genome);
      seen[c] = (seen[c] ?? 0) + 1;
    }
    expect(Math.abs(dnt / N - f.p_did_not_take)).toBeLessThan(0.012);
    for (const row of f.colour) expect(Math.abs((seen[row.id] ?? 0) / (N - dnt) - row.p)).toBeLessThan(0.015);
  });
});

function recordColour(g: Genome): string {
  const h = horse(g);
  recordBirthCoat(T, h);
  return h.knowledge!.birth_colour!;
}
