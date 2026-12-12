/**
 * Stable state: the pedigree book (every horse ever recorded), what the player owns and where it stands,
 * capacity (§h.11), buying, selling (§h.11 Selling), the horse doctor (§h.9), vet and insurance (§d.8),
 * training and foal groundwork (§f, §h.11), naming. Plain JSON; functions mutate the state they are given
 * and return the Effects to apply.
 */
import { gameDay, type Effect, type GameTime } from '../core';
import {
  applyDoctorTest,
  BOND_THRESHOLDS,
  bondLevel,
  deriveStats,
  growthStage,
  ageDays,
  inbreedingCoefficient,
  kinshipOptions,
  marketValue,
  pedigreeLookup,
  refreshKnowledge,
  type Discovery,
  type DoctorServiceId,
  type HorseRecord,
  type TraitId,
} from '../genetics';
import type { StableContext } from './ports';
import { hashString } from '../core';

export type Location = 'roster' | 'paddock' | 'camp';
export type BookStatus = 'owned' | 'sold' | 'released' | 'external' | 'dead';

export interface Cover {
  sire_uid: string;
  dam_uid: string;
  key: string;
  attempt: number;
  /** Game day the cover was made, and the morning (06:00) its result shows. */
  day: number;
  resolve_day: number;
  fee_cents: number;
  /** Paid to an NPC stud (eligible for the live-foal guarantee). */
  npc_stud: boolean;
  p_conception: number;
  F: number;
}

export interface Pregnancy {
  sire_uid: string;
  dam_uid: string;
  key: string;
  cover_day: number;
  due_day: number;
  F: number;
}

export interface StudCard {
  stallion_uid: string;
  stable_id: string;
  region: string;
  fee_cents: number;
  bookings: number;
  last_day_checked: number;
}

export interface NpcFoalRecord {
  key: string;
  stallion_uid: string;
  booking_index: number;
  day: number;
  region: string;
}

export interface StableState {
  save_seed: string;
  world_seed: string;
  next_uid: number;
  /** The pedigree book: every horse recorded (owned, sold, ancestors on papers, NPC studs used). */
  book: Record<string, HorseRecord>;
  status: Record<string, BookStatus>;
  location: Record<string, Location>;
  /** Covers made per pair "sire|dam" (the attempt index n of the cross key). */
  pair_counts: Record<string, number>;
  covers: Cover[];
  pregnancies: Pregnancy[];
  mare_rest_until: Record<string, number>;
  stallion_last_cover_day: Record<string, number>;
  /** Live-foal guarantee credits: "sire|dam" -> free covers. */
  rebook_credits: Record<string, number>;
  stud_cards: StudCard[];
  npc_foals: NpcFoalRecord[];
  /** Last growth stage announced per owned horse. */
  stage_seen: Record<string, string>;
  /** Horses with a stable hand (charged daily). */
  stable_hand: Record<string, boolean>;
  /** Hardcore Horses mode (insurance only exists there). */
  hardcore: boolean;
  insured: Record<string, { since_day: number; last_premium_day: number }>;
  last_daily_day: number;
}

export function newStable(saveSeed: string, worldSeed: string, nowDay = 0): StableState {
  return {
    save_seed: saveSeed,
    world_seed: worldSeed,
    next_uid: 1,
    book: {},
    status: {},
    location: {},
    pair_counts: {},
    covers: [],
    pregnancies: [],
    mare_rest_until: {},
    stallion_last_cover_day: {},
    rebook_credits: {},
    stud_cards: [],
    npc_foals: [],
    stage_seen: {},
    stable_hand: {},
    hardcore: false,
    insured: {},
    last_daily_day: Math.floor(nowDay),
  };
}

export const dayOf = (t: GameTime): number => t / 86400;
export const newUid = (s: StableState): string => `h_${String(s.next_uid++).padStart(6, '0')}`;
export const owned = (s: StableState): HorseRecord[] => Object.values(s.book).filter((h) => s.status[h.uid] === 'owned');
export const bookList = (s: StableState): HorseRecord[] => Object.values(s.book);

export function emit<K extends keyof import('../core').RuleEvents & string>(ctx: StableContext, type: K, payload: import('../core').RuleEvents[K]): void {
  ctx.bus?.emit(type, payload);
}

/** F of a horse in the book. */
export function horseF(ctx: StableContext, s: StableState, uid: string): number {
  return inbreedingCoefficient(pedigreeLookup(bookList(s)), uid, kinshipOptions(ctx.t.gen));
}

export function statsOf(ctx: StableContext, s: StableState, uid: string, nowDay: number) {
  const h = s.book[uid]!;
  return deriveStats(ctx.t, { horse: h, nowDay, F: horseF(ctx, s, uid), otherMounts: ctx.breeds.other_mounts });
}

// ------------------------------------------------------------------ capacity (§h.11)

export const GLOBAL_CAP = 39;

export interface Capacity {
  roster_used: number;
  roster_slots: number;
  paddock_used: number;
  paddock_slots: number;
  /** Retired horses count 0.5 toward the global cap of 39. */
  global_weight: number;
  global_cap: number;
  camp: number;
}

export function capacity(ctx: StableContext, s: StableState, nowDay: number): Capacity {
  let roster = 0;
  let paddock = 0;
  let camp = 0;
  let weight = 0;
  for (const h of owned(s)) {
    const loc = s.location[h.uid] ?? 'roster';
    if (loc === 'paddock') paddock++;
    else roster++;
    if (loc === 'camp') camp++;
    weight += growthStage(ctx.t.gen, ageDays(h, nowDay)).id === 'retired' ? 0.5 : 1;
  }
  return {
    roster_used: roster,
    roster_slots: Math.min(15, ctx.ports.capacity.rosterSlots()),
    paddock_used: paddock,
    paddock_slots: Math.min(24, ctx.ports.capacity.paddockSlots()),
    global_weight: weight,
    global_cap: GLOBAL_CAP,
    camp,
  };
}

/** Where a new horse can go: roster first, then paddock; null when full. Foals follow their dam. */
export function freeLocation(ctx: StableContext, s: StableState, nowDay: number, prefer?: Location): Location | null {
  const c = capacity(ctx, s, nowDay);
  if (c.global_weight + 1 > c.global_cap) return null;
  const rosterFree = c.roster_used < c.roster_slots;
  const paddockFree = c.paddock_used < c.paddock_slots;
  if (prefer === 'paddock' && paddockFree) return 'paddock';
  if (rosterFree) return 'roster';
  return paddockFree ? 'paddock' : null;
}

/** Put a horse in the book as owned. Returns false (and records nothing) when there is no room. */
export function addOwned(ctx: StableContext, s: StableState, h: HorseRecord, nowDay: number, prefer?: Location): boolean {
  const loc = freeLocation(ctx, s, nowDay, prefer);
  if (!loc) return false;
  s.book[h.uid] = h;
  s.status[h.uid] = 'owned';
  s.location[h.uid] = loc;
  s.stage_seen[h.uid] = growthStage(ctx.t.gen, ageDays(h, nowDay)).id;
  return true;
}

/** Record a horse that is not owned (an ancestor on papers, an NPC stud). */
export function addExternal(s: StableState, h: HorseRecord): void {
  if (!s.book[h.uid]) {
    s.book[h.uid] = h;
    s.status[h.uid] = 'external';
  }
}

/** Move an owned horse. The camp picket line shows 2 roster horses; the paddock needs a ranch with room. */
export function moveHorse(ctx: StableContext, s: StableState, uid: string, to: Location, nowDay: number): { ok: boolean; reason?: string } {
  if (s.status[uid] !== 'owned') return { ok: false, reason: 'not_owned' };
  const c = capacity(ctx, s, nowDay);
  const from = s.location[uid] ?? 'roster';
  if (from === to) return { ok: true };
  if (to === 'camp' && c.camp >= 2) return { ok: false, reason: 'picket_line_full' };
  if (to === 'paddock' && c.paddock_used >= c.paddock_slots) return { ok: false, reason: c.paddock_slots === 0 ? 'no_ranch' : 'paddock_full' };
  if (to !== 'paddock' && from === 'paddock' && c.roster_used >= c.roster_slots) return { ok: false, reason: 'roster_full' };
  s.location[uid] = to;
  return { ok: true };
}

// ------------------------------------------------------------------ buying (§i.2) and taming results (§i.1)

export interface BuyResult {
  ok: boolean;
  reason?: 'no_room' | 'cannot_afford';
  effects: Effect[];
}

export function buyHorse(ctx: StableContext, s: StableState, h: HorseRecord, priceCents: number, nowDay: number, prefer?: Location): BuyResult {
  if (ctx.ports.money.balanceCents() < priceCents) return { ok: false, reason: 'cannot_afford', effects: [] };
  if (!addOwned(ctx, s, h, nowDay, prefer)) return { ok: false, reason: 'no_room', effects: [] };
  refreshBook(ctx, s, nowDay, 'observed');
  return { ok: true, effects: [{ kind: 'money', cents: -priceCents, reason: `horse_purchase:${h.uid}` }] };
}

/** Keep a tamed wild horse: bond 1 with 50 XP, or bond 0 with 30 XP if it was lassoed (§i.1). */
export function keepTamedHorse(ctx: StableContext, s: StableState, h: HorseRecord, lassoed: boolean, nowDay: number): boolean {
  h.bond_xp = lassoed ? 30 : BOND_THRESHOLDS[1]! + 50;
  if (!addOwned(ctx, s, h, nowDay)) return false;
  refreshBook(ctx, s, nowDay, 'observed');
  return true;
}

// ------------------------------------------------------------------ knowledge refresh

/** Re-run pedigree inference over the whole book and announce discoveries. */
export function refreshBook(ctx: StableContext, s: StableState, nowDay: number, source: 'pedigree' | 'doctor' | 'observed' = 'pedigree'): Discovery[] {
  const found = refreshKnowledge(ctx.t, ctx.breeds, bookList(s), nowDay);
  for (const d of found) if (s.status[d.uid] === 'owned') emit(ctx, 'horse.trait_discovered', { ...d, source, day: nowDay });
  return found;
}

// ------------------------------------------------------------------ the horse doctor (§h.9)

export function doctorVisit(ctx: StableContext, s: StableState, uid: string, service: DoctorServiceId, nowDay: number, locus?: string): { effects: Effect[]; discoveries: Discovery[]; revealed: { locus: string; label: string }[] } {
  const h = s.book[uid];
  if (!h) throw new Error(`unknown horse ${uid}`);
  const price = ctx.ports.economy.priceCents(`doctor_${service}`);
  const nOffspring = Object.values(s.book).filter((x) => x.sire_uid === uid || x.dam_uid === uid).length;
  const r = applyDoctorTest(ctx.t, h, service, { nowDay, nOffspring, ...(locus ? { locus } : {}) });
  h.knowledge = r.knowledge;
  const discoveries = refreshBook(ctx, s, nowDay, 'doctor');
  return { effects: [{ kind: 'money', cents: -price, reason: `horse_doctor:${service}` }], discoveries, revealed: r.revealed };
}

// ------------------------------------------------------------------ value, selling (§h.11), vet and insurance (§d.8)

export function valueCents(ctx: StableContext, s: StableState, uid: string, nowDay: number): number {
  const h = s.book[uid]!;
  const kids = Object.values(s.book).filter((x) => x.sire_uid === uid || x.dam_uid === uid);
  const offspringWins = kids.reduce((n, k) => n + [...k.records.races, ...k.records.shows].filter((r) => r.place === 1).length, 0);
  // papered: bought with papers, or bred by you with tests (§h.11)
  const bredTested = h.origin.kind === 'bred' && Object.keys(h.knowledge?.tested ?? {}).length > 0;
  return marketValue(ctx.t, ctx.breeds, { horse: h, nowDay, F: horseF(ctx, s, uid), papered: h.origin.papered || bredTested, offspringWins }).value_cents;
}

/** Bond never transfers: the buyer starts at bond 2 if the seller had bond 4+ ("well-mannered"), else 1. */
export const buyerBondLevel = (sellerBondXp: number): number => (bondLevel(sellerBondXp) >= 4 ? 2 : 1);

/** Seeded horse-fair offer: each of the fair's buyers pays 60 to 110% of value. */
export function fairOfferFraction(s: StableState, uid: string, fairDay: number, buyer: number): number {
  const h = hashString(`fair|${s.save_seed}|${Math.floor(fairDay)}|${uid}|${buyer}`);
  return 0.6 + 0.5 * (h / 4294967296);
}

export interface SaleQuote {
  value_cents: number;
  price_cents: number;
  buyer_bond_level: number;
}

export function saleQuote(ctx: StableContext, s: StableState, uid: string, nowDay: number, venue: { kind: 'stable'; stableId: string } | { kind: 'fair'; buyer: number }): SaleQuote {
  const value = valueCents(ctx, s, uid, nowDay);
  const rep = 1 + Math.min(0.25, Math.max(0, ctx.ports.economy.breederReputationBonus()));
  const frac = venue.kind === 'stable' ? ctx.ports.economy.vendorBuyRatio(venue.stableId) : fairOfferFraction(s, uid, nowDay, venue.buyer);
  return { value_cents: value, price_cents: Math.round(value * frac * rep), buyer_bond_level: buyerBondLevel(s.book[uid]!.bond_xp) };
}

export function sellHorse(ctx: StableContext, s: StableState, uid: string, nowDay: number, venue: { kind: 'stable'; stableId: string } | { kind: 'fair'; buyer: number; stableId: string }): { ok: boolean; reason?: string; effects: Effect[]; quote?: SaleQuote } {
  if (s.status[uid] !== 'owned') return { ok: false, reason: 'not_owned', effects: [] };
  if (s.pregnancies.some((p) => p.dam_uid === uid) || s.covers.some((c) => c.dam_uid === uid)) return { ok: false, reason: 'in_foal', effects: [] };
  const q = saleQuote(ctx, s, uid, nowDay, venue.kind === 'stable' ? venue : { kind: 'fair', buyer: venue.buyer });
  s.status[uid] = 'sold';
  delete s.location[uid];
  s.stud_cards = s.stud_cards.filter((c) => c.stallion_uid !== uid);
  delete s.insured[uid];
  delete s.stable_hand[uid];
  emit(ctx, 'horse.sold', { uid, price_cents: q.price_cents, venue: venue.kind, stable_id: venue.stableId, buyer_bond_level: q.buyer_bond_level, day: nowDay });
  return { ok: true, effects: [{ kind: 'money', cents: q.price_cents, reason: `horse_sale:${uid}` }], quote: q };
}

/** Release a horse (kept in the book). */
export function releaseHorse(s: StableState, uid: string): void {
  if (s.status[uid] === 'owned') {
    s.status[uid] = 'released';
    delete s.location[uid];
  }
}

/** Vet bill to fetch a carted horse at once: 5% of value, clamped to the min and max (doc $5 to $60). */
export function vetCartedBillCents(ctx: StableContext, value: number): number {
  const e = ctx.ports.economy;
  return Math.round(Math.min(e.priceCents('vet_carted_max'), Math.max(e.priceCents('vet_carted_min'), 0.05 * value)));
}
/** Vet heal: full HP and injuries cleared for base + 1% of value (§e.3). */
export const vetHealCents = (ctx: StableContext, value: number): number => Math.round(ctx.ports.economy.priceCents('vet_heal_base') + 0.01 * value);

/** Insure a horse (Hardcore Horses only). */
export function insure(s: StableState, uid: string, nowDay: number): boolean {
  if (!s.hardcore || s.status[uid] !== 'owned') return false;
  s.insured[uid] = { since_day: nowDay, last_premium_day: nowDay };
  return true;
}

/** Insurance payout when an insured horse dies; never for a horse its owner shot (§d.8). */
export function insuranceClaim(ctx: StableContext, s: StableState, uid: string, nowDay: number, shotByOwner: boolean): Effect[] {
  if (!s.insured[uid]) return [];
  const value = valueCents(ctx, s, uid, nowDay);
  s.status[uid] = 'dead';
  delete s.insured[uid];
  delete s.location[uid];
  if (shotByOwner) return [];
  return [{ kind: 'money', cents: Math.round(value * ctx.ports.economy.insuranceRates().payout), reason: `horse_insurance:${uid}` }];
}

// ------------------------------------------------------------------ training (§f) and groundwork (§h.11)

export const xpForNextPoint = (currentPoints: number): number => 40 * (1 + currentPoints);
export const TRAINING_CAP = 12;

/**
 * Add training XP to a trait (scaled by the willingness multiplier 0.7 + 0.006 willingness). Returns points gained.
 * Riding activities that train (km at gallop, jumps cleared, ...) are measured by the horse module.
 */
export function addTrainingXp(ctx: StableContext, s: StableState, uid: string, trait: TraitId, xp: number, nowDay: number): number {
  const h = s.book[uid]!;
  const mult = statsOf(ctx, s, uid, nowDay).training_rate_mult;
  let pts = h.training.points[trait] ?? 0;
  let have = (h.training.xp[trait] ?? 0) + xp * mult;
  let gained = 0;
  while (pts < TRAINING_CAP && have >= xpForNextPoint(pts)) {
    have -= xpForNextPoint(pts);
    pts++;
    gained++;
  }
  h.training.points[trait] = pts;
  h.training.xp[trait] = pts >= TRAINING_CAP ? 0 : have;
  return gained;
}

export type Groundwork = 'lead' | 'sack_out' | 'pick_up_feet' | 'pole_walk';
/** §h.11: Lead +willingness, Sack-out +calmness, Pick up feet +hoof-care tolerance, Pole walk +agility. */
export const GROUNDWORK_TRAIT: Record<Groundwork, TraitId | null> = { lead: 'willingness', sack_out: 'calmness', pick_up_feet: null, pole_walk: 'agility' };

/**
 * One groundwork session (30 to 60 s in the ranch ring, once per game day per foal): +1 training point
 * (cap +3 per trait from groundwork) and +15 bond XP. Foal, weanling and yearling stages; horse must be in the paddock.
 */
export function doGroundwork(ctx: StableContext, s: StableState, uid: string, activity: Groundwork, nowDay: number): { ok: boolean; reason?: string } {
  const h = s.book[uid];
  if (!h || s.status[uid] !== 'owned') return { ok: false, reason: 'not_owned' };
  const stage = growthStage(ctx.t.gen, ageDays(h, nowDay)).id;
  if (!['foal', 'weanling', 'yearling'].includes(stage)) return { ok: false, reason: 'not_a_foal' };
  if (s.location[uid] !== 'paddock') return { ok: false, reason: 'not_at_ranch' };
  const today = Math.floor(nowDay);
  if (h.training.last_groundwork_day === today) return { ok: false, reason: 'already_today' };
  const trait = GROUNDWORK_TRAIT[activity];
  if (trait) {
    const gw = h.training.groundwork[trait] ?? 0;
    if (gw < 3) {
      h.training.groundwork[trait] = gw + 1;
      h.training.points[trait] = Math.min(TRAINING_CAP, (h.training.points[trait] ?? 0) + 1);
    }
  } else h.training.hoof_tolerance = Math.min(3, h.training.hoof_tolerance + 1);
  h.training.last_groundwork_day = today;
  h.bond_xp += 15;
  if (!h.flags.includes('raised_by_player')) h.flags.push('raised_by_player');
  return { ok: true };
}

// ------------------------------------------------------------------ naming (§h.11)

const NAME_WORDS = [
  'Fortune', 'Folly', 'Fancy', 'Biscuit', 'Thunder', 'Dust', 'Penny', 'Lantern', 'Clover', 'Molasses', 'Ransom', 'Ruckus', 'Pride', 'Promise',
  'Patience', 'Mischief', 'Gamble', 'Gospel', 'Sundown', 'Sorrel', 'Whiskey', 'Waltz', 'Bramble', 'Bounty', 'Comet', 'Chance', 'Dandy', 'Decorum',
  'Liberty', 'Lark', 'Majesty', 'Mercy', 'Nugget', 'Oracle', 'Tempest', 'Tumbleweed', 'Velvet', 'Valor', 'Honey', 'Harmony', 'Scandal', 'Secret',
];

/** Name suggestions mixing the parents' names: "Fortitude" x "Biscuit" -> "Biscuit's Fortune". Seeded by the foal uid. */
export function nameSuggestions(sireName: string, damName: string, seedKey: string, count = 5): string[] {
  const out: string[] = [];
  const prefixScore = (a: string, b: string) => {
    let i = 0;
    while (i < Math.min(a.length, b.length) && a[i]!.toLowerCase() === b[i]!.toLowerCase()) i++;
    return i;
  };
  const near = (name: string) => [...NAME_WORDS].filter((w) => w.toLowerCase() !== name.toLowerCase()).sort((x, y) => prefixScore(y, name) - prefixScore(x, name) || x.localeCompare(y));
  const first = (n: string) => n.trim().split(/\s+/).pop() || n;
  if (damName && sireName) {
    out.push(`${first(damName)}'s ${near(first(sireName))[0]}`);
    out.push(`${first(sireName)}'s ${near(first(damName))[0]}`);
  }
  let h = hashString(`name|${seedKey}`);
  while (out.length < count) {
    const w = NAME_WORDS[h % NAME_WORDS.length]!;
    const owner = (out.length % 2 ? first(sireName) : first(damName)) || 'Calloway';
    const n = `${owner}'s ${w}`;
    if (!out.includes(n)) out.push(n);
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  }
  return out.slice(0, count);
}

export function nameHorse(s: StableState, uid: string, name: string): void {
  const h = s.book[uid];
  if (h && s.status[uid] === 'owned') h.name = name.trim().slice(0, 40);
}

/** Today's game day number from a GameTime (helper for daily processing). */
export const dayNumber = (t: GameTime): number => gameDay(t);

/** The current game day from the clock port (stable functions take `nowDay` explicitly so tests can pin time). */
export const nowDay = (ctx: StableContext): number => dayOf(ctx.ports.clock.now());
