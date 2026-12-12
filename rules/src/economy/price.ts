/**
 * One price function used everywhere (systems.md 11.2, 5.4, 15.4):
 *
 *   legal shop:  base x region_mult x (1 - 0.001 x Decency) x town_talk_mult x polish_mult x difficulty_mult
 *                     x (1 - standing_discount) x (1 - sale) [x upgrade class factor]
 *   fence sells: base x region_mult x (1 + 0.0005 x Decency) x town_talk_mult x difficulty_mult [x 1.5 black market]
 *
 * Sell offers: base x buy fraction (shop table) x quality x condition x region_mult [fence: x (1 - 0.0005 x Decency)],
 * then capped one cent below the cheapest price anyone could buy the same item for in the same context,
 * so no buy-then-sell loop can ever profit (see README "no-arbitrage cap").
 */
import { clamp, hashString } from '../core';
import type { ItemDef } from '../inventory/types';
import type { Catalogue } from './catalogue';
import { MAX_SALE_FRAC, type ShopDef, type ShopWorld } from './shops';

export interface PriceContext {
  /** Decency, -100..+100. */
  decency: number;
  /** Cover's Polish 0..100; fancy (upper-tier) shops give 5% off at Polish >= 40. */
  polish?: number;
  /** Regional Standing in a region, -100..+100 (progression). */
  standingIn?: (region: string) => number;
  /** Town Talk price multiplier per settlement (Cover/Town Talk owns it). Default 1. */
  townTalk?: (settlement: string) => number;
  /** Price difficulty multiplier (the doc's difficulty_mult; default 1). */
  difficultyMult?: number;
  /** For upgrades: the category of the weapon it is for (class_cost_factor). */
  weaponCategory?: string;
  /** For selling used goods: 0..1. */
  condition?: number;
  /** Pelt quality 1..3. */
  quality?: number;
  /** Today's sale at this shop, from ShopState. */
  sale?: { tag: string; frac: number } | null;
  /** Gunsmith reputation level 1..5 at this shop (for part trade-in). */
  gunsmithLevel?: number;
  /** Selling a stolen stack. */
  stolen?: boolean;
}

export interface PriceTunables {
  decency_legal_per_point: number;
  decency_fence_per_point: number;
  polish_fancy_shop_mult: number;
  polish_fancy_shop_min: number;
  standing_discount_max: number;
  black_market_mult: number;
  quality_mult: Record<string, number>;
}

export const DEFAULT_TUNABLES: PriceTunables = {
  decency_legal_per_point: 0.001,
  decency_fence_per_point: 0.0005,
  polish_fancy_shop_mult: 0.95,
  polish_fancy_shop_min: 40,
  standing_discount_max: 0.05,
  black_market_mult: 1.5,
  quality_mult: { '1': 0.5, '2': 1.0, '3': 1.6 },
};

export interface Pricer {
  cat: Catalogue;
  world: ShopWorld;
  t: PriceTunables;
}

export function createPricer(cat: Catalogue, world: ShopWorld, t: Partial<PriceTunables> = {}): Pricer {
  return { cat, world, t: { ...DEFAULT_TUNABLES, ...t } };
}

const resolve = (p: Pricer, item: ItemDef | string): ItemDef => {
  const d = typeof item === 'string' ? p.cat.items[item] : item;
  if (!d) throw new Error(`unknown item ${String(item)}`);
  return d;
};

/** class_cost_factor for an upgrade bought for a weapon category; null if that category takes no upgrades. */
export function upgradeFactor(p: Pricer, weaponCategory: string | undefined): number | null {
  if (!weaponCategory) return 1;
  const f = p.cat.upgradeFactor[weaponCategory];
  if (f === undefined) return 1;
  return f > 0 ? f : null;
}

/** The decency multiplier on a shop's selling price. */
export function decencyMult(p: Pricer, shop: Pick<ShopDef, 'type'>, decency: number): number {
  const d = clamp(decency, -100, 100);
  return shop.type === 'fence' ? 1 + p.t.decency_fence_per_point * d : 1 - p.t.decency_legal_per_point * d;
}

export function standingDiscount(p: Pricer, standing: number): number {
  return (clamp(standing, -100, 100) / 100) * p.t.standing_discount_max;
}

/** The unrounded buy price. */
function rawBuy(p: Pricer, item: ItemDef, shop: ShopDef, ctx: PriceContext): number | null {
  let x = item.base_price_c;
  if (item.category === 'upgrade') {
    const f = upgradeFactor(p, ctx.weaponCategory);
    if (f === null) return null;
    x *= f;
  }
  x *= p.world.regionMult[shop.region] ?? 1;
  x *= decencyMult(p, shop, ctx.decency);
  x *= ctx.townTalk?.(shop.settlement) ?? 1;
  x *= ctx.difficultyMult ?? 1;
  if (shop.type === 'fence') {
    if (shop.black_market && item.category !== 'explosive' && item.shop_tags.every((t) => !shop.sells.includes(t))) x *= p.t.black_market_mult;
    return x;
  }
  if (shop.upper && (ctx.polish ?? 0) >= p.t.polish_fancy_shop_min) x *= p.t.polish_fancy_shop_mult;
  x *= 1 - standingDiscount(p, ctx.standingIn?.(shop.region) ?? 0);
  if (ctx.sale && item.shop_tags.includes(ctx.sale.tag)) x *= 1 - ctx.sale.frac;
  return x;
}

/** What the player pays for one unit at this shop. Integer cents, at least 1 for anything with a price. Null if not applicable. */
export function priceOf(p: Pricer, item: ItemDef | string, shop: ShopDef | string, ctx: PriceContext): number | null {
  const d = resolve(p, item);
  const s = typeof shop === 'string' ? p.world.byId[shop] : shop;
  if (!s) throw new Error(`unknown shop ${String(shop)}`);
  const x = rawBuy(p, d, s, ctx);
  if (x === null) return null;
  return d.base_price_c > 0 ? Math.max(1, Math.round(x)) : 0;
}

/** Catalogue price with no shop: base x region x Decency x Standing (for C.O.D., insurance values, quotes). */
export function listPrice(p: Pricer, item: ItemDef | string, region?: string): number {
  const d = resolve(p, item);
  return Math.round(d.base_price_c * (region ? p.world.regionMult[region] ?? 1 : 1));
}

/** Which buy-table key covers this item at this shop. */
export function buyKey(item: ItemDef, shop: ShopDef, stolen: boolean): string | null {
  const has = (k: string) => k in shop.buys;
  if (shop.type === 'fence') {
    if (['weapon', 'trinket', 'gold', 'valuable', 'upgrade', 'tack', 'pelt'].includes(item.category) && has('stolen_goods')) return 'stolen_goods';
    return null;
  }
  if (stolen) return null; // legal shops never knowingly buy stolen goods
  switch (item.category) {
    case 'pelt':
      return has('pelts') ? 'pelts' : null;
    case 'trinket':
      return has('trinkets') ? 'trinkets' : has('gold_jewellery_legal') ? 'gold_jewellery_legal' : null;
    case 'gold':
    case 'valuable':
      return has('gold_jewellery_legal') ? 'gold_jewellery_legal' : null;
    case 'weapon':
      return has('weapons') ? 'weapons' : null;
    case 'upgrade':
      return has('upgrades') ? 'upgrades' : null;
    case 'tack':
      return has('tack') ? 'tack' : null;
    default:
      return null;
  }
}

/** A fence's cut inside its [min,max] range, fixed per fence. */
export function fenceRate(shop: ShopDef, range: [number, number]): number {
  const f = (hashString(shop.id) % 1000) / 999;
  return range[0] + (range[1] - range[0]) * f;
}

/**
 * Cheapest price this item can be bought for anywhere in the shop world, in this context, with the deepest
 * possible sale and the fancy-shop Polish discount assumed. Null if no shop ever stocks it.
 */
export function minBuyAnywhere(p: Pricer, item: ItemDef, ctx: PriceContext): number | null {
  const shops = p.world.stockedAt[item.item_id];
  if (!shops?.length) return null;
  let best = Infinity;
  const cats = item.category === 'upgrade' ? Object.keys(p.cat.upgradeFactor).filter((c) => (p.cat.upgradeFactor[c] ?? 0) > 0) : [undefined];
  for (const id of shops) {
    const shop = p.world.byId[id]!;
    for (const wc of cats) {
      const c: PriceContext = { ...ctx, polish: 100, sale: { tag: item.shop_tags[0] ?? '', frac: MAX_SALE_FRAC } };
      if (wc) c.weaponCategory = wc;
      const x = rawBuy(p, item, shop, c);
      if (x !== null) best = Math.min(best, Math.max(1, Math.round(x)));
    }
  }
  return best === Infinity ? null : best;
}

export interface SellQuote {
  offer_c: number;
  key: string;
  frac: number;
  /** True when the no-arbitrage cap lowered the offer. */
  capped: boolean;
}

/** What this shop pays for one unit. Null if the shop does not buy it. */
export function sellQuote(p: Pricer, item: ItemDef | string, shop: ShopDef | string, ctx: PriceContext): SellQuote | null {
  const d = resolve(p, item);
  const s = typeof shop === 'string' ? p.world.byId[shop] : shop;
  if (!s) throw new Error(`unknown shop ${String(shop)}`);
  const key = buyKey(d, s, !!ctx.stolen);
  if (!key) return null;
  if (key === 'upgrades' && (ctx.gunsmithLevel ?? 1) < 2) return null; // trade-in from Regular
  const raw = s.buys[key]!;
  const frac = Array.isArray(raw) ? fenceRate(s, raw) : raw;
  let x = d.base_price_c * frac;
  if (d.category === 'pelt') x *= p.t.quality_mult[String(clamp(Math.round(ctx.quality ?? 2), 1, 3))] ?? 1;
  if (ctx.condition !== undefined) x *= 0.5 + 0.5 * clamp(ctx.condition, 0, 1);
  x *= p.world.regionMult[s.region] ?? 1;
  if (s.type === 'fence') x *= 1 - p.t.decency_fence_per_point * clamp(ctx.decency, -100, 100);
  let offer = Math.max(0, Math.floor(x));
  let capped = false;
  const floor = minBuyAnywhere(p, d, ctx);
  if (floor !== null && offer >= floor) {
    offer = Math.max(0, floor - 1);
    capped = true;
  }
  return { offer_c: offer, key, frac, capped };
}

/** Pelt price before the shop's cut: price index x quality (11.9). */
export function peltValue(p: Pricer, peltId: string, quality: number): number {
  const d = resolve(p, peltId);
  return Math.round(d.base_price_c * (p.t.quality_mult[String(clamp(Math.round(quality), 1, 3))] ?? 1));
}
