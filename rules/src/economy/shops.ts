/**
 * Shop types (systems.md 11.2) placed in world.json settlements, possible stock per shop, and the daily restock.
 *
 * Placement rules (settlement service -> shop type) are documented in README.md. Where the doc names
 * towns (jeweller, costumer, bookseller, grand hotels) the doc wins; gunsmith tiers follow gunplay.md H.6.
 */
import { Rng, seedFrom } from '../core';
import type { ItemDef } from '../inventory/types';
import type { Catalogue } from './catalogue';
import { canonicalRegions, normaliseRegionId, normaliseRegionMult, type EconomySources } from './data';

export type ShopType =
  | 'general_store'
  | 'gunsmith'
  | 'outfitter'
  | 'butcher'
  | 'trapper'
  | 'doctor'
  | 'saloon'
  | 'hotel'
  | 'barber'
  | 'post_office'
  | 'station'
  | 'fence'
  | 'jeweller'
  | 'costumer'
  | 'bookseller'
  | 'photographer_studio'
  | 'stable'
  | 'land_office';

export interface ShopDef {
  id: string;
  type: ShopType;
  settlement: string;
  region: string;
  /** Gunsmith tier 1..3 (gunplay.md H.6). 0 for other shops. */
  tier: number;
  /** Upper-tier flags: tailor, grand hotel, gunsmith showroom. */
  upper: boolean;
  signet_eligible: boolean;
  robbable: boolean;
  /** Mild Peril's fence also sells tier-2 gunsmith stock at x1.5 (gunplay.md H.6). */
  black_market: boolean;
  sells: string[];
  /** What it buys and the fraction of base it pays. Range = fence cut range. */
  buys: Record<string, number | [number, number]>;
  /** Every item that can ever be on its shelf (gates checked at restock). */
  possible: string[];
}

export interface ShopWorld {
  shops: ShopDef[];
  byId: Record<string, ShopDef>;
  /** item id -> shop ids whose possible stock includes it. */
  stockedAt: Record<string, string[]>;
  regionMult: Record<string, number>;
  regions: string[];
  settlements: Record<string, { id: string; name: string; region: string; population: number; has_station: boolean }>;
  report: { renamedRegions: [string, string][]; unknownRegions: string[]; placementNotes: string[] };
}

/** Gunsmith tiers from gunplay.md H.6 (proposal adopted). Other gunsmith towns are tier 1. */
export const GUNSMITH_TIERS: Record<string, number> = {
  adequate: 1,
  humble_pie: 1,
  splinter: 1,
  crawdad_landing: 1,
  pickaxe: 2,
  second_thoughts: 2,
  last_resort: 2,
  grand_terminus: 3,
};

/** Doc-named towns (11.2). */
const NAMED: Partial<Record<ShopType, string[]>> = {
  jeweller: ['grand_terminus', 'humble_pie', 'pickaxe'],
  costumer: ['grand_terminus', 'last_resort'],
  bookseller: ['grand_terminus', 'humble_pie'],
};
const GRAND_HOTEL_TOWNS = ['grand_terminus', 'last_resort', 'humble_pie'];

/** Settlement service -> shop type. */
const SERVICE_MAP: Record<string, ShopType> = {
  general_store: 'general_store',
  company_store: 'general_store',
  sutler: 'general_store',
  trading_post: 'trapper',
  gunsmith: 'gunsmith',
  tailor: 'outfitter',
  department_store: 'outfitter',
  butcher: 'butcher',
  fish_market: 'butcher',
  stockyards: 'butcher',
  cookhouse: 'butcher',
  doctor: 'doctor',
  saloon: 'saloon',
  casino: 'saloon',
  hotel: 'hotel',
  grand_hotel: 'hotel',
  grand_sanatorium: 'hotel',
  boarding_house: 'hotel',
  barber: 'barber',
  bathhouse: 'barber',
  post_office: 'post_office',
  telegraph: 'post_office',
  telegraph_exchange: 'post_office',
  train_station: 'station',
  fence: 'fence',
  stable: 'stable',
  livery: 'stable',
  land_office: 'land_office',
};

const UPPER_SIGNET: Partial<Record<ShopType, boolean>> = { jeweller: true, bookseller: true };

export function buildShopWorld(src: EconomySources, cat: Catalogue): ShopWorld {
  const regions = canonicalRegions(src.world);
  const rm = normaliseRegionMult(src.economy.region_mult, regions);
  const placementNotes: string[] = [];
  const settlements: ShopWorld['settlements'] = {};
  const unknownRegions = [...rm.unknown];
  for (const s of src.world.settlements) {
    const region = normaliseRegionId(s.region, regions);
    if (!region) {
      unknownRegions.push(`${s.id}:${s.region}`);
      continue;
    }
    settlements[s.id] = { id: s.id, name: s.name, region, population: s.population, has_station: s.has_station };
  }
  const shopData = Object.fromEntries(src.economy.shops.map((s) => [s.id, s]));
  const placed = new Map<string, Set<ShopType>>();
  const add = (settlement: string, type: ShopType, why?: string) => {
    if (!settlements[settlement]) return;
    const set = placed.get(settlement) ?? new Set<ShopType>();
    if (!set.has(type) && why) placementNotes.push(`${type} at ${settlement}: ${why}`);
    set.add(type);
    placed.set(settlement, set);
  };
  for (const s of src.world.settlements) {
    for (const svc of s.services) {
      const t = SERVICE_MAP[svc];
      if (t) add(s.id, t);
    }
    if (s.has_station && !s.services.includes('train_station') && s.services.some((x) => x.includes('station'))) add(s.id, 'station');
  }
  // Doc-named towns.
  for (const [type, towns] of Object.entries(NAMED) as [ShopType, string[]][]) for (const t of towns) add(t, type, 'named in systems.md 11.2');
  // Gunsmith tiers from gunplay H.6 (Crawdad Landing has no gunsmith in world.json).
  for (const t of Object.keys(GUNSMITH_TIERS)) add(t, 'gunsmith', 'gunplay.md H.6 lists a gunsmith here');
  // Outfitter in mid/large towns without a tailor (pop >= 400 with a general store).
  for (const s of Object.values(settlements)) {
    const set = placed.get(s.id);
    if (s.population >= 400 && set?.has('general_store') && !set.has('outfitter')) add(s.id, 'outfitter', 'mid/large town without a tailor (11.2 outfitter: mid/large)');
    if (s.population >= 200 && set?.has('general_store') && !set.has('butcher')) add(s.id, 'butcher', 'butcher in "most towns" (pop >= 200)');
  }
  // Photographer studio: the 3 largest towns.
  for (const s of Object.values(settlements).sort((a, b) => b.population - a.population).slice(0, 3)) add(s.id, 'photographer_studio', '3 largest towns');
  // One fence per region (11.2). Regions without one get it at the largest town with a barber or station.
  for (const r of regions) {
    const has = Object.values(settlements).some((s) => s.region === r && placed.get(s.id)?.has('fence'));
    if (has) continue;
    const host = Object.values(settlements)
      .filter((s) => s.region === r && (placed.get(s.id)?.has('barber') || s.has_station))
      .sort((a, b) => b.population - a.population)[0];
    if (host) add(host.id, 'fence', `region ${r} had no fence in world.json (11.2: one per region)`);
  }

  const shops: ShopDef[] = [];
  for (const [sid, types] of placed) {
    const s = settlements[sid]!;
    for (const type of types) {
      const d = shopData[type];
      const tier = type === 'gunsmith' ? GUNSMITH_TIERS[sid] ?? 1 : 0;
      const services = src.world.settlements.find((x) => x.id === sid)!.services;
      const upper =
        (type === 'gunsmith' && tier >= 3) ||
        (type === 'outfitter' && (services.includes('tailor') || services.includes('department_store'))) ||
        (type === 'hotel' && (GRAND_HOTEL_TOWNS.includes(sid) || services.includes('grand_hotel') || services.includes('grand_sanatorium'))) ||
        !!UPPER_SIGNET[type];
      const sells = [...(d?.sells ?? (type === 'stable' ? ['tack', 'horses'] : type === 'land_office' ? ['ranch'] : []))];
      if (type === 'outfitter' && upper) sells.push('outfits_tailor');
      if (type === 'hotel' && upper) sells.push('rooms_grand');
      if (type === 'butcher') sells.push('food');
      if (type === 'gunsmith') sells.push('tools');
      const black_market = type === 'fence' && sid === 'mild_peril';
      if (type === 'fence') sells.push('stolen_goods_market');
      if (type === 'trapper') sells.push('food', 'ammo_common');
      const buys: ShopDef['buys'] = { ...((d?.buys as ShopDef['buys']) ?? {}) };
      if (type === 'gunsmith') buys.upgrades = 0.5; // gunplay H.6: part trade-in at 50% from Regular (rep 2)
      if (type === 'fence') buys.stolen_goods ??= [0.55, 0.7];
      if (type === 'stable') buys.tack = 0.4;
      shops.push({
        id: `${sid}:${type}`,
        type,
        settlement: sid,
        region: s.region,
        tier,
        upper,
        signet_eligible: upper,
        robbable: !!d?.robbable,
        black_market,
        sells,
        buys,
        possible: [],
      });
    }
  }
  shops.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const byId = Object.fromEntries(shops.map((s) => [s.id, s]));
  const stockedAt: Record<string, string[]> = {};
  for (const shop of shops) {
    for (const item of Object.values(cat.items)) {
      if (couldStock(shop, item, regionsOfBreed(src, item.item_id))) {
        shop.possible.push(item.item_id);
        (stockedAt[item.item_id] ??= []).push(shop.id);
      }
    }
  }
  return { shops, byId, stockedAt, regionMult: rm.mult, regions, settlements, report: { renamedRegions: rm.renamed, unknownRegions, placementNotes } };
}

function regionsOfBreed(src: EconomySources, itemId: string): string[] | null {
  if (!itemId.startsWith('horse_')) return null;
  const id = itemId.slice(6);
  const b = [...src.breeds.breeds, ...src.breeds.other_mounts].find((x) => x.id === id);
  return b ? b.regions : [];
}

/** Static check: could this shop ever carry this item (ignoring chapter, flags and reputation)? */
export function couldStock(shop: ShopDef, item: ItemDef, breedRegions: string[] | null = null): boolean {
  const g = item.gate;
  if (g?.never_stocked) return false;
  const tagMatch = item.shop_tags.some((t) => shop.sells.includes(t));
  if (shop.black_market && item.source !== 'supplement' && (item.category === 'weapon' || item.category === 'ammo' || item.category === 'upgrade')) {
    // Black market: tier-2 gunsmith stock plus anything restricted to Grand Terminus.
    if ((g?.min_gunsmith_tier ?? 1) <= 2 || g?.shops?.includes('grand_terminus')) return true;
  }
  if (!tagMatch) return false;
  if (item.category === 'horse') return breedRegions ? breedRegions.includes(shop.region) || shop.settlement === 'grand_terminus' : true;
  if (item.source === 'weapons' || item.source === 'ammo' || item.source === 'upgrades') {
    if (shop.type === 'fence') return true; // dynamite and loot-only guns: the fence's own market
    if (g?.shops?.length) return g.shops.includes(shop.settlement) && shop.type === 'gunsmith';
    if (shop.type === 'gunsmith') return (g?.min_gunsmith_tier ?? 1) <= shop.tier;
    // General stores and trappers carry tier-1 common ammo only.
    return (g?.min_gunsmith_tier ?? 1) <= 1 && (g?.min_gunsmith_rep ?? 0) <= 1;
  }
  return true;
}

// ---- runtime stock ----------------------------------------------------------------------------

export interface ShopState {
  /** item id -> units on the shelf; -1 = unlimited (services). */
  stock: Record<string, number>;
  /** Today's sale, if any: a shop tag and the fraction off. */
  sale: { tag: string; frac: number } | null;
  last_restock_day: number;
}

export interface StockContext {
  chapter: number;
  storyFlag?: (flag: string) => boolean;
  worldSeed: number;
}

/** Sales: on 1 day in 7 a shop marks one of its categories down 10% (invented; the doc has no sales rule). */
export const SALE_CHANCE_PER_DAY = 1 / 7;
export const SALE_FRAC = 0.1;
/** The deepest discount a sale can give; used by the no-arbitrage cap. */
export const MAX_SALE_FRAC = SALE_FRAC;

export function gatePasses(item: ItemDef, shop: ShopDef, ctx: StockContext): boolean {
  const g = item.gate;
  if (!g) return true;
  if (g.never_stocked) return false;
  if (g.min_chapter && ctx.chapter < g.min_chapter) return false;
  if (g.story_flag && !(ctx.storyFlag?.(g.story_flag) ?? false)) return false;
  void shop;
  return true;
}

function quantityFor(item: ItemDef, rng: Rng): number {
  if (item.container === 'none') return -1;
  switch (item.category) {
    case 'weapon':
      return item.class === 'upper' ? 1 : rng.int(1, 3);
    case 'horse':
      return rng.int(1, 2);
    case 'ammo':
      return rng.int(10, 25);
    case 'upgrade':
      return rng.int(1, 3);
    case 'outfit':
    case 'disguise':
    case 'tack':
      return rng.int(1, 4);
    case 'gold':
    case 'trinket':
      return rng.int(2, 6);
    default:
      return rng.int(10, 30);
  }
}

const RARITY_IN_STOCK: Record<string, number> = { common: 0.9, uncommon: 0.6, rare: 0.3, very_rare: 0.15 };

/** Generate a shop's shelf for a day. Deterministic in (worldSeed, shop id, day). */
export function restockShop(shop: ShopDef, cat: Catalogue, day: number, ctx: StockContext, breedRarity?: (itemId: string) => string | undefined): ShopState {
  const rng = new Rng(seedFrom(ctx.worldSeed, 'shop', shop.id, day));
  const stock: Record<string, number> = {};
  for (const id of shop.possible) {
    const item = cat.items[id]!;
    if (!gatePasses(item, shop, ctx)) continue;
    if (item.category === 'horse') {
      const r = breedRarity?.(id) ?? 'common';
      if (!rng.chance(RARITY_IN_STOCK[r] ?? 0.5)) continue;
    }
    stock[id] = quantityFor(item, rng);
  }
  let sale: ShopState['sale'] = null;
  const tags = shop.sells.filter((t) => shop.possible.some((id) => cat.items[id]!.shop_tags.includes(t) && cat.items[id]!.container !== 'none'));
  if (tags.length && rng.chance(SALE_CHANCE_PER_DAY)) sale = { tag: rng.pick(tags), frac: SALE_FRAC };
  return { stock, sale, last_restock_day: day };
}
