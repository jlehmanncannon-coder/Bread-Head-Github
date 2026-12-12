/**
 * The breeding loop over game time (design/horses.md §h.11): stud listings and fees, eligibility, covering
 * (overnight), the seeded cross, "didn't take" with the live-foal guarantee, gestation (2 game days), birth,
 * growth-stage announcements, hiring out a stallion, NPC foals of your stallion, and the pedigree book views.
 * Times are game days (GameTime / 86400). advanceStable() is idempotent for a given time and can be called every
 * slow tick.
 */
import { clamp, hashString, type Effect } from '../core';
import {
  ageDays,
  breedTag,
  coatDisplayName,
  coatPhenotype,
  conceptionChance,
  createFounder,
  cross,
  crossKey,
  emptyRecords,
  emptyTraining,
  freshCondition,
  growthStage,
  indexCoats,
  knowledgeForecast,
  majorWinsOf,
  mixBreeds,
  npcFoalKey,
  pairingRelatedness,
  pedigreeLookup,
  recordBirthCoat,
  rngForKey,
  winsOf,
  type FoalForecast,
  type HorseRecord,
  type PairingRelatedness,
  type Species,
} from '../genetics';
import type { StableContext } from './ports';
import {
  addExternal,
  bookList,
  emit,
  horseF,
  newUid,
  refreshBook,
  statsOf,
  valueCents,
  type Cover,
  type StableState,
} from './state';

// ------------------------------------------------------------------ species and fees

/** Foal species from parent species (genetics.json reproduction.species_crosses); null = cannot breed. */
export function foalSpecies(sire: Species, dam: Species): { species: Species; hinny: boolean } | null {
  if (sire === 'horse' && dam === 'horse') return { species: 'horse', hinny: false };
  if (sire === 'donkey' && dam === 'horse') return { species: 'mule', hinny: false };
  if (sire === 'horse' && dam === 'donkey') return { species: 'hinny', hinny: true };
  if (sire === 'donkey' && dam === 'donkey') return { species: 'donkey', hinny: false };
  return null;
}

const offspringOf = (s: StableState, uid: string) => bookList(s).filter((h) => h.sire_uid === uid || h.dam_uid === uid);

/** fee_usd = round(15 + 0.25 x stallion_value + 20 x major_wins + 10 x offspring_major_wins), in cents. */
export function studFeeCents(ctx: StableContext, s: StableState, stallionUid: string, nowDay: number): number {
  const h = s.book[stallionUid]!;
  const offMajor = offspringOf(s, stallionUid).reduce((n, k) => n + majorWinsOf(k), 0);
  const valueUsd = valueCents(ctx, s, stallionUid, nowDay) / 100;
  return Math.round(15 + 0.25 * valueUsd + 20 * majorWinsOf(h) + 10 * offMajor) * 100;
}

// ------------------------------------------------------------------ stud listings (2 to 4 per anchor stable, every 4 days)

const RARITY_WEIGHT: Record<string, number> = { common: 4, uncommon: 2, rare: 1, very_rare: 0.5 };

/** Breed pool of a region: breeds.json breeds listing that region, weighted by rarity. */
export function regionalBreedMix(ctx: StableContext, region: string): Record<string, number> {
  const mix: Record<string, number> = {};
  for (const b of ctx.breeds.breeds) if (b.regions.includes(region)) mix[b.id] = RARITY_WEIGHT[b.rarity] ?? 1;
  return Object.keys(mix).length ? mix : { mustang: 1 };
}

export interface StudListing {
  horse: HorseRecord;
  fee_cents: number;
  stable_id: string;
  period: number;
}

/**
 * NPC stallions standing at a stable this period (period = floor(day / 4)). Seeded by
 * `stud|{world_seed}|{stable_id}|{period}|{slot}`: papered, prime-aged; some come with doctor's tests.
 * Listing horses are not in the book until used (bookCover adds them as 'external').
 */
export function studListings(ctx: StableContext, s: StableState, stableId: string, region: string, nowDay: number): StudListing[] {
  const period = Math.floor(nowDay / 4);
  const meta = rngForKey(`stud|${s.world_seed}|${stableId}|${period}`);
  const n = meta.int(2, 4);
  const out: StudListing[] = [];
  for (let slot = 0; slot < n; slot++) {
    const key = `stud|${s.world_seed}|${stableId}|${period}|${slot}`;
    const r = rngForKey(`${key}|meta`);
    const mix = regionalBreedMix(ctx, region);
    const breedId = r.weighted(Object.keys(mix), (k) => mix[k]!);
    const uid = `stud_${hashString(key).toString(36)}`;
    const h =
      s.book[uid] ??
      createFounder(ctx.t, ctx.breeds, { uid, key, breedId, sex: 'male', birthDay: nowDay - r.range(10, 40), origin: { kind: 'stud', papered: true } });
    if (!s.book[uid]) {
      h.name = `${ctx.breeds.breeds.find((b) => b.id === breedId)?.display_name ?? 'Stud'} ${['Ace', 'Baron', 'Colonel', 'Duke', 'Emperor', 'General', 'Judge', 'Major'][hashString(uid) % 8]}`;
      // partial tests on the papers
      const tested: Record<string, string> = {};
      for (const L of ctx.t.coatLoci) if (r.chance(0.35)) tested[L.id] = genotypeKeyOf(h, L.id, ctx);
      h.knowledge = { loci: {}, tested, ebv: {}, appraisals: 0, treat_known: false, temperament_known: false };
    }
    const tmp: StableState = { ...s, book: { ...s.book, [uid]: h } };
    out.push({ horse: h, fee_cents: studFeeCents(ctx, tmp, uid, nowDay), stable_id: stableId, period });
  }
  return out;
}

function genotypeKeyOf(h: HorseRecord, locusId: string, ctx: StableContext): string {
  const L = ctx.t.locus[locusId]!;
  const p = (L.part === 'coat' ? h.genome.coat : L.part === 'perf' ? h.genome.perf : h.genome.special)[L.index]!;
  return p[0] <= p[1] ? `${p[0]}/${p[1]}` : `${p[1]}/${p[0]}`;
}

// ------------------------------------------------------------------ eligibility

export interface Eligibility {
  ok: boolean;
  reasons: string[];
}

/** Can this pair breed now? (age >= 6 days, not retired mares, rested, not in foal, sound, stallion once per day, species). */
export function breedingEligibility(ctx: StableContext, s: StableState, sire: HorseRecord, damUid: string, nowDay: number): Eligibility {
  const reasons: string[] = [];
  const dam = s.book[damUid];
  const g = ctx.t.gen.growth;
  if (!dam || s.status[damUid] !== 'owned') reasons.push('dam_not_owned');
  else {
    if (dam.sex !== 'female') reasons.push('dam_not_female');
    if (ageDays(dam, nowDay) < g.breeding_min_age_days) reasons.push('dam_too_young');
    if (growthStage(ctx.t.gen, ageDays(dam, nowDay)).id === 'retired') reasons.push('dam_retired');
    if ((s.mare_rest_until[damUid] ?? -Infinity) > nowDay) reasons.push('dam_resting');
    if (s.pregnancies.some((p) => p.dam_uid === damUid) || s.covers.some((c) => c.dam_uid === damUid)) reasons.push('dam_in_foal');
    if (s.location[damUid] === 'camp') reasons.push('dam_not_at_stable');
  }
  if (sire.sex !== 'male') reasons.push('sire_not_male');
  if (ageDays(sire, nowDay) < g.breeding_min_age_days) reasons.push('sire_too_young');
  if (s.status[sire.uid] === 'owned' || s.status[sire.uid] === undefined || s.status[sire.uid] === 'external') {
    // ok: own stallion, a stud listing, or a stud already in the book
  } else reasons.push('sire_unavailable');
  if (s.stallion_last_cover_day[sire.uid] === Math.floor(nowDay)) reasons.push('sire_covered_today');
  for (const h of [sire, dam]) {
    if (!h) continue;
    if (h.species === 'mule' || h.species === 'hinny') reasons.push(`${h === sire ? 'sire' : 'dam'}_sterile`);
    if (h.flags.includes('downed') || h.flags.includes('lame')) reasons.push(`${h === sire ? 'sire' : 'dam'}_unsound`);
  }
  if (dam && !foalSpecies(sire.species, dam.species)) reasons.push('species_mismatch');
  if (sire.uid === damUid) reasons.push('same_horse');
  return { ok: reasons.length === 0, reasons: [...new Set(reasons)] };
}

// ------------------------------------------------------------------ planning and covering

export interface PairingPlan {
  eligibility: Eligibility;
  relatedness: PairingRelatedness;
  p_conception: number;
  fee_cents: number;
  stall_cents: number;
  free_rebooking: boolean;
  /** The forecast screen, from the player's current knowledge. */
  forecast: FoalForecast;
}

function withSire(s: StableState, sire: HorseRecord): StableState {
  return s.book[sire.uid] ? s : { ...s, book: { ...s.book, [sire.uid]: sire }, status: { ...s.status, [sire.uid]: 'external' } };
}

/** "Plan a pairing": eligibility, F and its warning, conception chance, fees and the foal forecast. */
export function planPairing(ctx: StableContext, s0: StableState, sire: HorseRecord, damUid: string, nowDay: number): PairingPlan {
  const s = withSire(s0, sire);
  const dam = s.book[damUid]!;
  const relatedness = pairingRelatedness(ctx.t.gen, pedigreeLookup(bookList(s)), sire.uid, damUid);
  const fs = statsOf(ctx, s, sire.uid, nowDay).fertility;
  const fd = statsOf(ctx, s, damUid, nowDay).fertility;
  const sp = foalSpecies(sire.species, dam.species);
  const p_conception = conceptionChance(ctx.t.gen.reproduction.base_conception_chance, fd, fs, relatedness.F, sp?.hinny ?? false);
  const pairKey = `${sire.uid}|${damUid}`;
  const free_rebooking = (s.rebook_credits[pairKey] ?? 0) > 0;
  const npc = s.status[sire.uid] !== 'owned';
  const fee_cents = npc && !free_rebooking ? studFeeCents(ctx, s, sire.uid, nowDay) : 0;
  const stall_cents = s.location[damUid] === 'paddock' ? 0 : ctx.ports.economy.priceCents('breeding_stall_day');
  const forecast = knowledgeForecast(ctx.t, ctx.breeds, ctx.coats, sire, dam, nowDay, { F: relatedness.F, pConception: p_conception });
  return { eligibility: breedingEligibility(ctx, s, sire, damUid, nowDay), relatedness, p_conception, fee_cents, stall_cents, free_rebooking, forecast };
}

/** The morning (06:00) after a cover made at `day`. */
export const coverResolveDay = (day: number): number => {
  const d = Math.floor(day);
  return day - d < 0.25 ? d + 0.25 : d + 1.25;
};

export interface CoverResult {
  ok: boolean;
  reasons: string[];
  effects: Effect[];
  cover?: Cover;
}

/**
 * Confirm a pairing. The dice are cast now: the cross key uses this pair's attempt index, so reloading and
 * re-breeding the same pair gives the same result; the result shows in the morning (advanceStable).
 */
export function bookCover(ctx: StableContext, s: StableState, sire: HorseRecord, damUid: string, nowDay: number): CoverResult {
  const elig = breedingEligibility(ctx, s, sire, damUid, nowDay);
  if (!elig.ok) return { ok: false, reasons: elig.reasons, effects: [] };
  const plan = planPairing(ctx, s, sire, damUid, nowDay);
  const cost = plan.fee_cents + plan.stall_cents;
  if (ctx.ports.money.balanceCents() < cost) return { ok: false, reasons: ['cannot_afford'], effects: [] };
  addExternal(s, sire);
  const pairKey = `${sire.uid}|${damUid}`;
  const attempt = s.pair_counts[pairKey] ?? 0;
  s.pair_counts[pairKey] = attempt + 1;
  if (plan.free_rebooking) s.rebook_credits[pairKey]! -= 1;
  s.stallion_last_cover_day[sire.uid] = Math.floor(nowDay);
  const cover: Cover = {
    sire_uid: sire.uid,
    dam_uid: damUid,
    key: crossKey(s.save_seed, sire.uid, damUid, attempt),
    attempt,
    day: nowDay,
    resolve_day: coverResolveDay(nowDay),
    fee_cents: plan.fee_cents,
    npc_stud: s.status[sire.uid] !== 'owned',
    p_conception: plan.p_conception,
    F: plan.relatedness.F,
  };
  s.covers.push(cover);
  const effects: Effect[] = [];
  if (plan.fee_cents) effects.push({ kind: 'money', cents: -plan.fee_cents, reason: `stud_fee:${sire.uid}` });
  if (plan.stall_cents) effects.push({ kind: 'money', cents: -plan.stall_cents, reason: 'breeding_stall' });
  emit(ctx, 'horse.pairing_made', { sire_uid: sire.uid, dam_uid: damUid, key: cover.key, attempt, fee_cents: plan.fee_cents, p_conception: plan.p_conception, F: plan.relatedness.F, day: nowDay });
  return { ok: true, reasons: [], effects, cover };
}

// ------------------------------------------------------------------ time passing

export interface AdvanceResult {
  effects: Effect[];
  born: string[];
}

/** Process everything due up to `nowDay`: cover results, births, growth stages, daily stud bookings and fees. */
export function advanceStable(ctx: StableContext, s: StableState, nowDay: number): AdvanceResult {
  const effects: Effect[] = [];
  const born: string[] = [];
  const gen = ctx.t.gen;
  // 1. covers resolve in the morning
  for (const c of s.covers.filter((x) => x.resolve_day <= nowDay)) {
    s.covers.splice(s.covers.indexOf(c), 1);
    const sire = s.book[c.sire_uid]!;
    const dam = s.book[c.dam_uid]!;
    const r = cross(ctx.t, sire.genome, dam.genome, c.key, { pConception: c.p_conception, damTreat: dam.favourite_treat });
    if (r.outcome === 'did_not_take') {
      const credit = c.npc_stud;
      if (credit) s.rebook_credits[`${c.sire_uid}|${c.dam_uid}`] = (s.rebook_credits[`${c.sire_uid}|${c.dam_uid}`] ?? 0) + 1;
      const lethalLoci = r.non_viable_id ? Object.keys(gen.non_viable.find((n) => n.id === r.non_viable_id)!.genotype) : [];
      const explains = r.reason === 'non_viable' && lethalLoci.every((l) => sire.knowledge?.tested[l] !== undefined && dam.knowledge?.tested[l] !== undefined);
      emit(ctx, 'horse.pairing_did_not_take', { sire_uid: c.sire_uid, dam_uid: c.dam_uid, key: c.key, reason: r.reason, non_viable_id: r.non_viable_id, doctor_explains: explains, rebooking_credit: credit, day: c.resolve_day });
    } else {
      s.pregnancies.push({ sire_uid: c.sire_uid, dam_uid: c.dam_uid, key: c.key, cover_day: c.day, due_day: c.day + gen.growth.gestation_game_days, F: c.F });
    }
  }
  // 2. births
  for (const p of s.pregnancies.filter((x) => x.due_day <= nowDay)) {
    s.pregnancies.splice(s.pregnancies.indexOf(p), 1);
    const uid = birth(ctx, s, p.sire_uid, p.dam_uid, p.key, p.due_day, p.F);
    if (uid) born.push(uid);
  }
  if (born.length) refreshBook(ctx, s, nowDay, 'pedigree');
  // 3. growth stages
  let greenNow = false;
  for (const h of bookList(s)) {
    if (s.status[h.uid] !== 'owned') continue;
    const st = growthStage(gen, ageDays(h, nowDay)).id;
    const was = s.stage_seen[h.uid];
    if (was !== undefined && was !== st) {
      emit(ctx, 'horse.foal_grew', { uid: h.uid, from: was, to: st, day: nowDay });
      if (st === 'green') {
        greenNow = true;
        if (h.flags.includes('raised_by_player')) h.bond_xp = Math.max(h.bond_xp, 300); // starts at bond 2 when green
      }
    }
    s.stage_seen[h.uid] = st;
  }
  if (greenNow) refreshBook(ctx, s, nowDay, 'observed'); // special traits show once ridden
  // 4. daily: hired-out stallions, stable hands, insurance premiums
  const today = Math.floor(nowDay);
  for (let d = s.last_daily_day + 1; d <= today; d++) effects.push(...daily(ctx, s, d));
  s.last_daily_day = Math.max(s.last_daily_day, today);
  return { effects, born };
}

function birth(ctx: StableContext, s: StableState, sireUid: string, damUid: string, key: string, day: number, F: number): string | null {
  const sire = s.book[sireUid]!;
  const dam = s.book[damUid]!;
  const r = cross(ctx.t, sire.genome, dam.genome, key, { damTreat: dam.favourite_treat });
  if (r.outcome !== 'foal') return null; // cannot happen: the same key passed in the morning
  const uid = newUid(s);
  const sp = foalSpecies(sire.species, dam.species)!;
  const foal: HorseRecord = {
    uid,
    name: '',
    species: sp.species,
    sex: r.sex,
    breed: mixBreeds(sire.breed, dam.breed),
    birth_day: day,
    sire_uid: sireUid,
    dam_uid: damUid,
    cross_key: key,
    origin: { kind: 'bred', papered: false },
    genome: r.genome,
    training: emptyTraining(),
    condition: freshCondition(),
    bond_xp: 0,
    favourite_treat: r.favourite_treat,
    flags: r.sport ? ['sport'] : [],
    records: emptyRecords(),
  };
  recordBirthCoat(ctx.t, foal);
  s.book[uid] = foal;
  s.status[uid] = 'owned';
  s.location[uid] = s.location[damUid] ?? 'roster'; // a foal follows its dam; it is never lost to capacity
  s.stage_seen[uid] = 'foal';
  dam.records.foals.push(uid);
  if (s.status[sireUid] === 'owned') sire.records.foals.push(uid);
  dam.bond_xp += 25;
  s.mare_rest_until[damUid] = day + ctx.t.gen.growth.mare_rest_after_foaling_days;
  const coat = coatPhenotype(ctx.t, foal.genome, 0);
  emit(ctx, 'horse.foal_born', { uid, sire_uid: sireUid, dam_uid: damUid, sex: foal.sex, coat_key: coat.key, coat_name: coatDisplayName(ctx.coats, coat, { book: true }), sport: r.sport, F, day });
  return uid;
}

function daily(ctx: StableContext, s: StableState, day: number): Effect[] {
  const effects: Effect[] = [];
  for (const card of s.stud_cards) {
    if (card.last_day_checked >= day) continue;
    card.last_day_checked = day;
    const st = s.book[card.stallion_uid];
    if (!st || s.status[card.stallion_uid] !== 'owned') continue;
    if (s.stallion_last_cover_day[st.uid] === day) continue;
    const p = bookingChance(ctx, s, card.stallion_uid, card.fee_cents, day);
    const u = hashString(`npcbook|${s.save_seed}|${st.uid}|${day}`) / 4294967296;
    if (u < p) {
      s.stallion_last_cover_day[st.uid] = day;
      const bookingIndex = card.bookings++;
      s.npc_foals.push({ key: npcFoalKey(s.save_seed, st.uid, bookingIndex), stallion_uid: st.uid, booking_index: bookingIndex, day, region: card.region });
      effects.push({ kind: 'money', cents: card.fee_cents, reason: `stud_earning:${st.uid}` });
    }
  }
  for (const [uid, on] of Object.entries(s.stable_hand)) if (on && s.status[uid] === 'owned') effects.push({ kind: 'money', cents: -ctx.ports.economy.priceCents('stable_hand_day'), reason: `stable_hand:${uid}` });
  if (s.hardcore)
    for (const [uid, ins] of Object.entries(s.insured)) {
      if (day - ins.last_premium_day >= 7) {
        ins.last_premium_day = day;
        const prem = Math.round(valueCents(ctx, s, uid, day) * ctx.ports.economy.insuranceRates().premium_per_week);
        effects.push({ kind: 'money', cents: -prem, reason: `horse_insurance_premium:${uid}` });
      }
    }
  return effects;
}

// ------------------------------------------------------------------ hiring out your stallion

/** reputation = 1 + 0.2 x wins + 0.1 x offspring wins */
export function studReputation(s: StableState, uid: string): number {
  return 1 + 0.2 * winsOf(s.book[uid]!) + 0.1 * offspringOf(s, uid).reduce((n, k) => n + winsOf(k), 0);
}

/** P(booking) per game day = clamp(0.5 x reputation / (fee / fair_fee), 0, 0.9). */
export function bookingChance(ctx: StableContext, s: StableState, uid: string, feeCents: number, nowDay: number): number {
  const fair = studFeeCents(ctx, s, uid, nowDay);
  return clamp((0.5 * studReputation(s, uid)) / (Math.max(1, feeCents) / Math.max(1, fair)), 0, 0.9);
}

export function postStudCard(s: StableState, stallionUid: string, stableId: string, region: string, feeCents: number, nowDay: number): boolean {
  const h = s.book[stallionUid];
  if (!h || s.status[stallionUid] !== 'owned' || h.sex !== 'male' || h.species === 'mule' || h.species === 'hinny') return false;
  s.stud_cards = s.stud_cards.filter((c) => c.stallion_uid !== stallionUid);
  s.stud_cards.push({ stallion_uid: stallionUid, stable_id: stableId, region, fee_cents: feeCents, bookings: 0, last_day_checked: Math.floor(nowDay) });
  return true;
}

export function withdrawStudCard(s: StableState, stallionUid: string): void {
  s.stud_cards = s.stud_cards.filter((c) => c.stallion_uid !== stallionUid);
}

/**
 * The foal an NPC mare had by your stallion (shops and stud listings in that region show these later).
 * The mare is a regional founder keyed from the booking; the cross uses `npcfoal|...`. null if it did not take.
 */
export function npcFoal(ctx: StableContext, s: StableState, rec: { key: string; stallion_uid: string; region: string; day: number }): HorseRecord | null {
  const stallion = s.book[rec.stallion_uid]!;
  const mix = regionalBreedMix(ctx, rec.region);
  const meta = rngForKey(`${rec.key}|mare`);
  const breedId = meta.weighted(Object.keys(mix), (k) => mix[k]!);
  const mare = createFounder(ctx.t, ctx.breeds, { uid: `npcmare_${hashString(rec.key).toString(36)}`, key: `${rec.key}|mare`, breedId, sex: 'female', birthDay: rec.day - 20 });
  const r = cross(ctx.t, stallion.genome, mare.genome, rec.key, { pConception: 0.85, damTreat: mare.favourite_treat });
  if (r.outcome !== 'foal') return null;
  return {
    uid: `npcfoal_${hashString(rec.key).toString(36)}`,
    name: '',
    species: 'horse',
    sex: r.sex,
    breed: mixBreeds(stallion.breed, mare.breed),
    birth_day: rec.day + ctx.t.gen.growth.gestation_game_days,
    sire_uid: stallion.uid,
    dam_uid: null,
    cross_key: rec.key,
    origin: { kind: 'npc_foal', papered: true },
    genome: r.genome,
    training: emptyTraining(),
    condition: freshCondition(),
    bond_xp: 0,
    favourite_treat: r.favourite_treat,
    flags: r.sport ? ['sport'] : [],
    records: emptyRecords(),
  };
}

// ------------------------------------------------------------------ the pedigree book

export interface PedigreeNode {
  uid: string;
  name: string;
  sex: 'male' | 'female';
  breed: string;
  status: string;
  /** Birth coat (the book always records it) and the current coat. */
  birth_coat: { key: string; name: string; swatch_hex: string };
  coat_now: { key: string; name: string };
  F: number;
  /** Badges per locus: tested / inferred_exact / inferred_carrier / unknown, with a label when exact. */
  loci: Record<string, { status: string; label?: string; carries: string[] }>;
  ebv: Record<string, string>;
  wins: number;
  starts: number;
  foals: number;
  flags: string[];
  health: string[];
  sire: PedigreeNode | null;
  dam: PedigreeNode | null;
}

/** A 4-generation tree (default) for the pedigree book screen. */
export function pedigreeTree(ctx: StableContext, s: StableState, uid: string, nowDay: number, generations = 4): PedigreeNode | null {
  const h = s.book[uid];
  if (!h) return null;
  const ci = indexCoats(ctx.coats);
  const birth = coatPhenotype(ctx.t, h.genome, 0);
  const birthColour = h.knowledge?.birth_colour;
  const now = coatPhenotype(ctx.t, h.genome, ageDays(h, nowDay));
  const unseen = h.flags.includes('unobserved');
  const birthKnown = !unseen && (birthColour !== undefined || now.grey === 'none' || ['greying', 'steel', 'dapple'].includes(now.grey));
  const loci: PedigreeNode['loci'] = {};
  for (const [id, k] of Object.entries(h.knowledge?.loci ?? {})) loci[id] = { status: k.status, ...(k.label ? { label: k.label } : {}), carries: k.carries };
  const ebv: Record<string, string> = {};
  for (const [id, e] of Object.entries(h.knowledge?.ebv ?? {})) if (e) ebv[id] = e.grade;
  const stats = statsOf(ctx, s, uid, nowDay);
  const all = [...h.records.races, ...h.records.shows];
  return {
    uid,
    name: h.name,
    sex: h.sex,
    breed: breedTag(h),
    status: s.status[uid] ?? 'external',
    birth_coat: birthKnown
      ? { key: birth.key, name: coatDisplayName(ctx.coats, birth, { book: true }), swatch_hex: String((ci.colours[birth.colour]?.recipe as Record<string, unknown>)?.['body_hex'] ?? '#888888') }
      : { key: '?', name: 'unknown', swatch_hex: '#888888' },
    coat_now: unseen ? { key: '?', name: 'unknown' } : { key: now.key, name: coatDisplayName(ctx.coats, now, { book: true }) },
    F: horseF(ctx, s, uid),
    loci,
    ebv,
    wins: all.filter((r) => r.place === 1).length,
    starts: all.length,
    foals: offspringOf(s, uid).length,
    flags: h.flags,
    health: stats.health_conditions.filter((c) => c !== 'grey_melanoma' || stats.age_years >= 15),
    sire: generations > 1 && h.sire_uid ? pedigreeTree(ctx, s, h.sire_uid, nowDay, generations - 1) : null,
    dam: generations > 1 && h.dam_uid ? pedigreeTree(ctx, s, h.dam_uid, nowDay, generations - 1) : null,
  };
}

/** "Get of sire": a stallion's recorded offspring and the NPC foals seen in the wild. */
export function getOfSire(s: StableState, uid: string): { foals: string[]; wins: number; npc_bookings: number } {
  const kids = offspringOf(s, uid).filter((k) => k.sire_uid === uid);
  return { foals: kids.map((k) => k.uid), wins: kids.reduce((n, k) => n + winsOf(k), 0), npc_bookings: s.npc_foals.filter((f) => f.stallion_uid === uid).length };
}
