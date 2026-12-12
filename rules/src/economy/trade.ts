/**
 * Runtime economy: shop shelves, buying, selling, fences, signet credit, Fresh H.T. Notes, gunsmith reputation,
 * and the daily tick. Money only moves through the wallet, with a reason string:
 *   buy:<shop type>:<item category>:<item id>      sell:<shop type>:<item category>:<item id>
 */
import type { Effect } from '../core';
import { gameDay } from '../core';
import { addItem, canAdd, countItem, findWeapon, removeItem, removeUpgrade, removeWeapon } from '../inventory/inventory';
import type { InventoryPorts } from '../inventory/ports';
import type { InventoryState, ItemDef } from '../inventory/types';
import { canAfford, credit, debit } from '../inventory/wallet';
import { buildCatalogue, type Catalogue } from './catalogue';
import type { EconomySources } from './data';
import './events';
import type { EconomyPorts } from './ports';
import { createPricer, priceOf, sellQuote, type PriceContext, type Pricer, type PriceTunables } from './price';
import { buildShopWorld, restockShop, type ShopDef, type ShopState, type ShopWorld } from './shops';

/** Static rules built once from data. */
export interface EconomyRules {
  src: EconomySources;
  cat: Catalogue;
  world: ShopWorld;
  pricer: Pricer;
  invPorts: (ports: Pick<EconomyPorts, 'bus' | 'now'>) => InventoryPorts;
}

export function createEconomyRules(src: EconomySources, tunables: Partial<PriceTunables> = {}): EconomyRules {
  const cat = buildCatalogue(src);
  const world = buildShopWorld(src, cat);
  const qm = src.economy.hunting?.quality_mult;
  const pricer = createPricer(cat, world, { ...(qm ? { quality_mult: qm } : {}), ...tunables });
  return { src, cat, world, pricer, invPorts: (p) => ({ items: cat.lookup, ...(p.bus ? { bus: p.bus } : {}), now: p.now }) };
}

/**
 * Gunsmith reputation (DECISIONS D19): one Territory-wide value, 1 point per $1 spent at any gunsmith; levels
 * 1 Customer, 2 Regular, 3 Friend, 4 Partner, 5 Family. Gunplay owns levels and gating; systems records spend.
 * Integration may override the level with EconomyPorts-style `gunsmithLevel` from gunplay.
 */
export const GUNSMITH_REP_LEVELS = [0, 200, 600, 1400, 3000];

export interface PendingLaunder {
  id: string;
  method: 'jeweller_route';
  notes_c: number;
  cash_c: number;
  ready_day: number;
}

export interface EconomyState {
  /** Day index of the last daily tick (restock day, 04:00 boundary). */
  day: number;
  shops: Record<string, ShopState>;
  /** Territory-wide gunsmith rep points (1 per $1 spent at gunsmiths). */
  gunsmith_rep: number;
  /** target id -> day robbed (stores, banks, train lines, coaches). */
  robbed: Record<string, number>;
  /** Hunter deliveries per region on the current day (8.6 exploit fix); absent in older saves. */
  hunter_deliveries?: Record<string, { day: number; n: number }>;
  /** Store robberies per region (days), for the regional repeat rule; absent in older saves. */
  store_robberies?: Record<string, number[]>;
  posters: Record<string, { week: number; targets: import('./bounty').Poster[] }>;
  pending_launder: PendingLaunder[];
  /** Fresh Notes spent, for Trail +5 per $100 without rounding loss. */
  notes_spent_acc_c: number;
  signet_log: { t: number; shop: string; item: string; price_c: number }[];
  next_id: number;
}

export function createEconomyState(): EconomyState {
  return { day: -1, shops: {}, gunsmith_rep: 0, robbed: {}, posters: {}, pending_launder: [], notes_spent_acc_c: 0, signet_log: [], next_id: 1 };
}

/** The economy's day: game days counted from 04:00 (1.2 daily tick). */
export const economyDay = (t: number): number => gameDay(t - 4 * 3600);

export function gunsmithLevel(state: EconomyState, _shopId?: string): number {
  const rep = state.gunsmith_rep;
  let lvl = 1;
  for (let i = 0; i < GUNSMITH_REP_LEVELS.length; i++) if (rep >= GUNSMITH_REP_LEVELS[i]!) lvl = i + 1;
  return lvl;
}

function stockCtx(ports: EconomyPorts) {
  return { chapter: ports.chapter(), worldSeed: ports.worldSeed, ...(ports.storyFlag ? { storyFlag: (f: string) => ports.storyFlag!(f) } : {}) };
}

function breedRarity(rules: EconomyRules) {
  const all = [...rules.src.breeds.breeds, ...rules.src.breeds.other_mounts];
  return (itemId: string) => all.find((b) => `horse_${b.id}` === itemId)?.rarity;
}

/** The shelf for a shop today, restocking lazily if the daily tick has not reached it yet. */
export function shelf(rules: EconomyRules, state: EconomyState, shopId: string, ports: EconomyPorts): ShopState {
  const day = economyDay(ports.now());
  const cur = state.shops[shopId];
  if (cur && cur.last_restock_day >= day) return cur;
  const shop = rules.world.byId[shopId];
  if (!shop) throw new Error(`unknown shop ${shopId}`);
  const fresh = restockShop(shop, rules.cat, day, stockCtx(ports), breedRarity(rules));
  state.shops[shopId] = fresh;
  return fresh;
}

/** The daily tick (04:00): restock every shop, settle laundering that is ready. Idempotent within a day. */
export function economyDailyTick(rules: EconomyRules, state: EconomyState, inv: InventoryState | null, ports: EconomyPorts): void {
  const day = economyDay(ports.now());
  if (day <= state.day) return;
  state.day = day;
  for (const shop of rules.world.shops) {
    const s = restockShop(shop, rules.cat, day, stockCtx(ports), breedRarity(rules));
    state.shops[shop.id] = s;
    ports.bus?.emit('shop_restocked', { shop: shop.id, day, sale: s.sale });
  }
  if (inv) {
    const ready = state.pending_launder.filter((p) => p.ready_day <= day);
    state.pending_launder = state.pending_launder.filter((p) => p.ready_day > day);
    for (const p of ready) credit(inv.wallet, p.cash_c, 'launder:jeweller_route', ports);
  }
}

/** Build a PriceContext from the ports for a shop. */
export function priceContext(rules: EconomyRules, state: EconomyState, shop: ShopDef, ports: EconomyPorts, extra: Partial<PriceContext> = {}): PriceContext {
  const ctx: PriceContext = { decency: ports.decency(), sale: state.shops[shop.id]?.sale ?? null, ...extra };
  if (ports.polish) ctx.polish = ports.polish();
  if (ports.standing) ctx.standingIn = (r) => ports.standing!(r);
  if (ports.townTalk) ctx.townTalk = (s) => ports.townTalk!(s);
  if (shop.type === 'gunsmith') ctx.gunsmithLevel = gunsmithLevel(state, shop.id);
  void rules;
  return ctx;
}

export type PayWith = 'cash' | 'notes' | 'signet';

export interface BuyOptions {
  count?: number;
  payWith?: PayWith;
  /** For upgrades: price by the class_cost_factor of this weapon category. */
  weaponCategory?: string;
}

export interface BuyResult {
  ok: boolean;
  reason?: 'unknown_shop' | 'not_in_stock' | 'needs_rep' | 'no_room' | 'cannot_afford' | 'not_signet_shop' | 'signet_limit' | 'not_applicable';
  price_c: number;
  total_c: number;
  /** For services and consumables: what using it does (the client hands this to the player module). */
  use?: ItemDef['use'];
  /** Effects for other modules: Trail and Polish from signet or Fresh Notes, Cover deeds when seen. */
  effects: Effect[];
  weapon_uids?: string[];
}

/** A quote for the shop screen: price, stock, lock reason. */
export function quote(rules: EconomyRules, state: EconomyState, shopId: string, itemId: string, ports: EconomyPorts, opts: BuyOptions = {}) {
  const shop = rules.world.byId[shopId]!;
  const sh = shelf(rules, state, shopId, ports);
  const item = rules.cat.items[itemId]!;
  const price = priceOf(rules.pricer, item, shop, priceContext(rules, state, shop, ports, opts.weaponCategory ? { weaponCategory: opts.weaponCategory } : {}));
  const needRep = shop.type === 'gunsmith' ? item.gate?.min_gunsmith_rep ?? 0 : 0;
  return { price_c: price, stock: sh.stock[itemId] ?? 0, locked: needRep > gunsmithLevel(state, shopId) ? `rep ${needRep}` : null, on_sale: !!(sh.sale && item.shop_tags.includes(sh.sale.tag)) };
}

/** What the shop screen lists: every item on today's shelf with its price. */
export function listShop(rules: EconomyRules, state: EconomyState, shopId: string, ports: EconomyPorts) {
  const sh = shelf(rules, state, shopId, ports);
  return Object.keys(sh.stock)
    .sort()
    .map((id) => ({ item: rules.cat.items[id]!, ...quote(rules, state, shopId, id, ports) }));
}

export function buy(rules: EconomyRules, state: EconomyState, inv: InventoryState, shopId: string, itemId: string, ports: EconomyPorts, opts: BuyOptions = {}): BuyResult {
  const count = opts.count ?? 1;
  const payWith = opts.payWith ?? 'cash';
  const fail = (reason: BuyResult['reason']): BuyResult => ({ ok: false, reason, price_c: 0, total_c: 0, effects: [] });
  if (!Number.isInteger(count) || count <= 0) throw new RangeError('count must be a positive integer');
  const shop = rules.world.byId[shopId];
  if (!shop) return fail('unknown_shop');
  const sh = shelf(rules, state, shopId, ports);
  const item = rules.cat.items[itemId];
  if (!item || sh.stock[itemId] === undefined) return fail('not_in_stock');
  if (sh.stock[itemId] !== -1 && sh.stock[itemId]! < count) return fail('not_in_stock');
  if (shop.type === 'gunsmith' && (item.gate?.min_gunsmith_rep ?? 0) > gunsmithLevel(state, shopId)) return fail('needs_rep');
  const price = priceOf(rules.pricer, item, shop, priceContext(rules, state, shop, ports, opts.weaponCategory ? { weaponCategory: opts.weaponCategory } : {}));
  if (price === null) return fail('not_applicable');
  const total = price * count;
  const iports = rules.invPorts(ports);
  const data = rules.src.economy.satchel;
  if (item.container !== 'none' && !canAdd(inv, itemId, count, iports, data)) return fail('no_room');
  const effects: Effect[] = [];
  const watching = ports.gangWatching?.() ?? [];
  const reason = `buy:${shop.type}:${item.category}:${itemId}`;
  if (payWith === 'signet') {
    if (!shop.signet_eligible && !(shop.type === 'stable' && item.signet_eligible)) return fail('not_signet_shop');
    if (total > SIGNET_MAX_C) return fail('signet_limit');
    effects.push(...signetEffects(shop, total, watching));
    // "On the Account" (D13): billed to the family, not the wallet; the ledger still shows it, net zero.
    credit(inv.wallet, total, `on_the_account:${shop.type}:${item.category}:${itemId}`, ports);
    debit(inv.wallet, total, `on_the_account:${shop.type}:${item.category}:${itemId}`, ports);
    effects.push({ kind: 'custom', type: 'fortune_drawn', data: { amount_c: total } });
    state.signet_log.push({ t: ports.now(), shop: shopId, item: itemId, price_c: total });
  } else if (payWith === 'notes') {
    if (!debit(inv.wallet, total, reason, ports, 'notes')) return fail('cannot_afford');
    const before = Math.floor(state.notes_spent_acc_c / 10000);
    state.notes_spent_acc_c += total;
    const trail = (Math.floor(state.notes_spent_acc_c / 10000) - before) * NOTES_TRAIL_PER_100;
    if (trail > 0) effects.push({ kind: 'trail', region: shop.region, delta: trail });
    if (watching.length) effects.push({ kind: 'custom', type: 'cover_money_deed', data: { what: 'fresh_notes_spent', members: watching, amount_c: total } });
  } else {
    if (!canAfford(inv.wallet, total)) return fail('cannot_afford');
    debit(inv.wallet, total, reason, ports);
    if (watching.length) effects.push({ kind: 'custom', type: 'cover_money_deed', data: { what: 'purchase', members: watching, amount_c: total } });
  }
  if (sh.stock[itemId] !== -1) sh.stock[itemId]! -= count;
  if (shop.type === 'gunsmith' && payWith !== 'signet') state.gunsmith_rep += Math.floor(total / 100);
  const res: BuyResult = { ok: true, price_c: price, total_c: total, effects };
  if (item.container !== 'none') {
    const r = addItem(inv, itemId, count, iports, data, { reason: `bought:${shopId}` });
    if (r.weapon_uids) res.weapon_uids = r.weapon_uids;
  }
  if (item.use) res.use = item.use;
  ports.bus?.emit('purchase', { shop: shopId, item: itemId, count, price_c: price, total_c: total, paid_with: payWith });
  return res;
}

/** 7.2 signet credit: purchases up to $500 at upper-tier shops. */
export const SIGNET_MAX_C = 50000;
/** 7.3: Trail +5 per $100 of Fresh Notes spent. */
export const NOTES_TRAIL_PER_100 = 5;

/** 7.2: Trail +20 +1 per $10, Polish +10, a ledger mark; Major money + recognition deeds if gang within 30 m. */
export function signetEffects(shop: ShopDef, total_c: number, watching: string[]): Effect[] {
  const out: Effect[] = [
    { kind: 'trail', region: shop.region, delta: 20 + Math.floor(total_c / 1000) },
    { kind: 'custom', type: 'polish', data: { delta: 10, source: 'signet' } },
    { kind: 'custom', type: 'signet_ledger_mark', data: { shop: shop.id, amount_c: total_c } },
  ];
  if (watching.length) {
    out.push({ kind: 'custom', type: 'cover_deed', data: { category: 'money', tier: 'major', members: watching } });
    out.push({ kind: 'custom', type: 'cover_deed', data: { category: 'recognition', members: watching } });
  }
  return out;
}

export interface SellOptions {
  count?: number;
  stolen?: boolean;
  quality?: number;
  /** Sell this particular weapon (its fitted parts go back to loose parts first). */
  weaponUid?: string;
}

export interface SellResult {
  ok: boolean;
  reason?: 'unknown_shop' | 'not_bought_here' | 'none_owned' | 'not_wanted';
  price_c: number;
  total_c: number;
  capped: boolean;
}

export function sellQuoteAt(rules: EconomyRules, state: EconomyState, shopId: string, itemId: string, ports: EconomyPorts, opts: SellOptions = {}, condition?: number) {
  const shop = rules.world.byId[shopId]!;
  const extra: Partial<PriceContext> = { stolen: !!opts.stolen };
  if (opts.quality !== undefined) extra.quality = opts.quality;
  if (condition !== undefined) extra.condition = condition;
  return sellQuote(rules.pricer, itemId, shop, priceContext(rules, state, shop, ports, extra));
}

export function sell(rules: EconomyRules, state: EconomyState, inv: InventoryState, shopId: string, itemId: string, ports: EconomyPorts, opts: SellOptions = {}): SellResult {
  const fail = (reason: SellResult['reason']): SellResult => ({ ok: false, reason, price_c: 0, total_c: 0, capped: false });
  const shop = rules.world.byId[shopId];
  if (!shop) return fail('unknown_shop');
  const item = rules.cat.items[itemId];
  if (!item) return fail('not_bought_here');
  const iports = rules.invPorts(ports);
  let count = opts.count ?? 1;
  let condition: number | undefined;
  let stolen = !!opts.stolen;
  if (item.container === 'weapon') {
    const w = opts.weaponUid ? findWeapon(inv, opts.weaponUid) : inv.weapons.find((x) => x.weapon_id === itemId && (opts.stolen === undefined || x.stolen === opts.stolen));
    if (!w || w.weapon_id !== itemId) return fail('none_owned');
    condition = w.condition;
    stolen = w.stolen;
    count = 1;
    const q = sellQuoteAt(rules, state, shopId, itemId, ports, { ...opts, stolen }, condition);
    if (!q) return fail('not_wanted');
    for (const part of [...w.fitted]) removeUpgrade(inv, w.uid, part, iports);
    removeWeapon(inv, w.uid, iports, `sold:${shopId}`);
    return finishSale(rules, inv, shop, item, 1, q.offer_c, q.capped, stolen, ports);
  }
  const have = countItem(inv, itemId, iports, { stolen, ...(opts.quality !== undefined ? { quality: opts.quality } : {}) });
  if (have <= 0) return fail('none_owned');
  count = Math.min(count, have);
  const q = sellQuoteAt(rules, state, shopId, itemId, ports, { ...opts, stolen });
  if (!q) return fail('not_wanted');
  removeItem(inv, itemId, count, iports, { stolen, ...(opts.quality !== undefined ? { quality: opts.quality } : {}), reason: `sold:${shopId}` });
  return finishSale(rules, inv, shop, item, count, q.offer_c, q.capped, stolen, ports);
}

function finishSale(rules: EconomyRules, inv: InventoryState, shop: ShopDef, item: ItemDef, count: number, each: number, capped: boolean, stolen: boolean, ports: EconomyPorts): SellResult {
  const total = each * count;
  credit(inv.wallet, total, `sell:${shop.type}:${item.category}:${item.item_id}`, ports);
  ports.bus?.emit('sale', { shop: shop.id, item: item.item_id, count, price_c: each, total_c: total, stolen });
  void rules;
  return { ok: true, price_c: each, total_c: total, capped };
}

/** Find the shops in a settlement, by type. */
export function shopsIn(rules: EconomyRules, settlement: string, type?: ShopDef['type']): ShopDef[] {
  return rules.world.shops.filter((s) => s.settlement === settlement && (!type || s.type === type));
}

export type { Catalogue };
export { buildCatalogue };
