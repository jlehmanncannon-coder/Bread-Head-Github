/**
 * The catalogue: one ItemDef per thing a shop can sell or buy, built from
 * economy.json `price_index`, weapons.json, ammo.json, upgrades.json, tack.json, breeds.json,
 * the outfit table (player/outfits.ts) and a short supplement of items the doc names without a price.
 * Every record says where its price came from; `price_assigned` marks prices the economy had to set.
 */
import type { ItemCategory, ItemClass, ItemDef, ItemUse, StockGate, ContainerClass } from '../inventory/types';
import { DEFAULT_OUTFITS, type OutfitDef } from '../player/outfits';
import { chapterFromFlag, toCents, type EconomySources, type PriceC } from './data';

/** How each price-index row becomes an item (or a service, or stays a reference price). */
interface IndexRole {
  kind: 'item' | 'service' | 'reference';
  category?: ItemCategory;
  container?: ContainerClass;
  tags?: string[];
  class?: ItemClass;
  legal?: boolean;
  use?: ItemUse;
  stack?: number;
  rough?: boolean;
}

const PRICE_INDEX_ROLES: Record<string, IndexRole> = {
  beer_glass: { kind: 'item', category: 'drink', tags: ['drink'], class: 'low', rough: true },
  whiskey_shot: { kind: 'item', category: 'drink', tags: ['drink'], class: 'low', rough: true },
  whiskey_bottle: { kind: 'item', category: 'drink', tags: ['drink', 'food'], class: 'low', rough: true },
  coffee_cup: { kind: 'item', category: 'drink', tags: ['drink', 'meals'], class: 'low', use: { nerve: 35 } },
  newspaper: { kind: 'item', category: 'document', container: 'document', tags: ['food', 'telegram'], class: 'middle', stack: 60 },
  saloon_meal: { kind: 'service', category: 'food', tags: ['meals'], class: 'low', use: { fed: 70 } },
  fine_dining: { kind: 'service', category: 'food', tags: ['fine_dining'], class: 'upper', use: { fed: 100, polish: 8 } },
  beans_tin: { kind: 'item', category: 'food', tags: ['food'], class: 'low', use: { fed: 25 } },
  jerky: { kind: 'item', category: 'food', tags: ['food', 'meat'], class: 'low', use: { fed: 25 } },
  bath_hotel: { kind: 'service', category: 'service', tags: ['baths', 'bath'], class: 'middle', use: { grime_set: 0 } },
  hotel_room: { kind: 'service', category: 'service', tags: ['rooms'], class: 'middle' },
  grand_hotel_suite: { kind: 'service', category: 'service', tags: ['rooms_grand'], class: 'upper' },
  shave_haircut: { kind: 'service', category: 'service', tags: ['shave', 'haircut'], class: 'middle', use: { polish: 3 } },
  telegram: { kind: 'service', category: 'service', tags: ['telegram'], class: 'middle' },
  stable_boarding_day: { kind: 'service', category: 'service', tags: ['tack'], class: 'low' },
  tonic_common: { kind: 'item', category: 'tonic', tags: ['tonics'], class: 'low', use: { health: 50 } },
  tonic_fine: { kind: 'item', category: 'tonic', tags: ['tonics'], class: 'upper', use: { health: 100, health_cap_bonus_frac: 0.1, health_cap_bonus_game_h: 1, polish: 4 } },
  cigar_cheap: { kind: 'item', category: 'tobacco', tags: ['drink', 'food'], class: 'low', use: { nerve: 20, nerve_regen_per_s: 0.6, nerve_regen_s: 60 } },
  cigar_havana: { kind: 'item', category: 'tobacco', tags: ['drink', 'trinkets'], class: 'upper', use: { nerve: 20, nerve_regen_per_s: 0.6, nerve_regen_s: 60 } },
  dynamite_stick: { kind: 'item', category: 'explosive', tags: ['dynamite'], class: 'low', legal: false },
  lockpick_set: { kind: 'item', category: 'tool', tags: ['lockpicks'], class: 'low', use: { uses: 5 } },
};

/** Items the doc names without a price-index row. Prices are assumptions (reported). */
interface Supplement {
  id: string;
  name: string;
  category: ItemCategory;
  container: ContainerClass;
  price_c: number;
  why: string;
  tags: string[];
  class: ItemClass;
  legal?: boolean;
  use?: ItemUse;
  stack?: number;
  rough?: boolean;
  never_stocked?: boolean;
}

export const SUPPLEMENT_ITEMS: Supplement[] = [
  { id: 'chewing_tobacco', name: 'Chewing Tobacco', category: 'tobacco', container: 'consumable', price_c: 10, why: '2.1 Nerve +25, Grime +3; priced like jerky', tags: ['food', 'drink'], class: 'low', use: { nerve: 25, grime: 3 }, rough: true },
  { id: 'gun_oil', name: 'Gun Oil (5 uses)', category: 'tool', container: 'consumable', price_c: 25, why: 'gunplay.md H.5: $0.25', tags: ['tools', 'ammo'], class: 'low', use: { uses: 5 } },
  { id: 'game_meat', name: 'Game Meat', category: 'meat', container: 'consumable', price_c: 10, why: 'butcher stock; priced like beans', tags: ['meat'], class: 'low', use: { fed: 25 } },
  { id: 'trinket_silver_spoon', name: 'Silver Spoon', category: 'trinket', container: 'valuable', price_c: 150, why: 'jeweller trinket, assumed', tags: ['trinkets'], class: 'middle', stack: 5 },
  { id: 'trinket_pocket_watch', name: 'Pocket Watch', category: 'trinket', container: 'valuable', price_c: 600, why: 'jeweller trinket, assumed', tags: ['trinkets'], class: 'middle', stack: 5 },
  { id: 'gold_ring', name: 'Gold Ring', category: 'gold', container: 'valuable', price_c: 1200, why: 'jeweller gold, assumed', tags: ['gold'], class: 'upper', stack: 5 },
  { id: 'gold_bar_small', name: 'Small Gold Bar', category: 'gold', container: 'valuable', price_c: 5000, why: 'jeweller gold, assumed', tags: ['gold'], class: 'upper', stack: 5 },
  { id: 'jewellery_haul', name: 'Assorted Jewellery', category: 'valuable', container: 'valuable', price_c: 1000, why: 'stagecoach/train/mansion loot unit, assumed $10 each', tags: [], class: 'upper', stack: 10, never_stocked: true },
  { id: 'book_etiquette', name: "A Gentleman's Etiquette", category: 'book', container: 'document', price_c: 100, why: 'bookseller (Polish +), assumed', tags: ['books'], class: 'upper', use: { polish: 5 } },
  { id: 'book_dime_novel', name: 'Dime Novel', category: 'book', container: 'document', price_c: 10, why: 'bookseller, assumed', tags: ['books'], class: 'low' },
  { id: 'legend_prop_playbill', name: 'Travelling Players Playbill (Legend prop)', category: 'document', container: 'document', price_c: 50, why: 'bookseller legend prop, assumed', tags: ['legend_props'], class: 'middle' },
  { id: 'portrait_sitting', name: 'Portrait Sitting', category: 'service', container: 'none', price_c: 100, why: 'photographer; Trail +25, assumed $1', tags: ['portraits'], class: 'middle' },
  { id: 'satchel_upgrade_1', name: 'Satchel Upgrade I', category: 'tool', container: 'none', price_c: 300, why: 'trapper crafting tier 1, assumed', tags: ['trapper_crafting'], class: 'low' },
  { id: 'satchel_upgrade_2', name: 'Satchel Upgrade II', category: 'tool', container: 'none', price_c: 800, why: 'trapper crafting tier 2, assumed', tags: ['trapper_crafting'], class: 'low' },
  { id: 'satchel_upgrade_3', name: 'Satchel Upgrade III', category: 'tool', container: 'none', price_c: 2000, why: 'trapper crafting tier 3, assumed', tags: ['trapper_crafting'], class: 'low' },
  { id: 'heirloom_watch', name: 'Christening Repeater Watch (heirloom)', category: 'keepsake', container: 'keepsake', price_c: 25000, why: 'reference value only; never sold (glance: Nerve +15, Cover risk)', tags: [], class: 'upper', never_stocked: true },
  { id: 'gold_cufflinks', name: 'Gold Cufflinks, C.P.H. IV', category: 'trinket', container: 'valuable', price_c: 1000, why: 'plot ch1_overdressed: pawned at the general store; assumed $10', tags: [], class: 'upper', stack: 1, never_stocked: true },
  // DECISIONS gaps (systems owns these prices; all assumed and reported):
  { id: 'ranch_deed', name: 'Ranch Deed (one ownable_ranch POI)', category: 'document', container: 'document', price_c: 100000, why: 'D32 gap: assumed $1,000 (Ch6 "the ranch" sits under the $1,300 wallet target)', tags: ['ranch'], class: 'middle' },
  { id: 'ranch_upgrade_1', name: 'Ranch Upgrade: Paddocks (capacity 12)', category: 'service', container: 'none', price_c: 40000, why: 'D32 gap: assumed $400', tags: ['ranch'], class: 'middle' },
  { id: 'ranch_upgrade_2', name: 'Ranch Upgrade: Barn and Stud Yard (capacity 24)', category: 'service', container: 'none', price_c: 90000, why: 'D32 gap: assumed $900', tags: ['ranch'], class: 'middle' },
  { id: 'ranch_upkeep_week', name: 'Ranch Upkeep (one game week)', category: 'service', container: 'none', price_c: 700, why: 'D32 gap: assumed $1 per game day', tags: ['ranch'], class: 'low' },
  { id: 'stable_slot', name: 'Extra Stable Roster Slot (6th to 15th)', category: 'service', container: 'none', price_c: 2500, why: 'horses.md h.11 gap: assumed $25 per slot (price index horse_common is $60)', tags: ['horses'], class: 'middle' },
  { id: 'horse_insurance_week', name: 'Equine Insurance (one horse, one game week)', category: 'service', container: 'none', price_c: 100, why: 'gap: assumed $1/week flat; integration may price 1% of value_c per week instead', tags: ['horses'], class: 'middle' },
  { id: 'card_case', name: 'Silver Card Case', category: 'keepsake', container: 'keepsake', price_c: 1500, why: 'heirloom (DECISIONS gap list); reference value only', tags: [], class: 'upper', never_stocked: true },
];

/** Pelts (11.1 price index, 11.9 quality). Size decides the satchel slot. */
export const PELT_SIZES: Record<string, 'pelt_small' | 'pelt_medium' | 'pelt_large'> = {
  pelt_rabbit: 'pelt_small',
  pelt_deer: 'pelt_medium',
  pelt_wolf: 'pelt_medium',
  pelt_bear: 'pelt_large',
  pelt_legendary: 'pelt_large',
};

/** Items the data marks as never sellable, kept out of the "every item is stocked" rule (reported). */
export interface CatalogueReport {
  assignedPrices: { id: string; price_c: number; why: string }[];
  exemptFromStock: { id: string; why: string }[];
  outOfBand: { id: string; price_c: number; band: [number, number]; ref: string }[];
  dataOverrides: { id: string; what: string }[];
}

export interface Catalogue {
  items: Record<string, ItemDef>;
  /** Reference prices from the index that are not items (cowhand wage, typical bounty, horse bands, ...). */
  reference: Record<string, PriceC>;
  /** upgrades.json class_cost_factor, for upgrade prices by weapon category. */
  upgradeFactor: Record<string, number>;
  report: CatalogueReport;
  lookup: (id: string) => ItemDef | undefined;
}

const mid = (p: PriceC): number => (Array.isArray(p) ? Math.round((p[0] + p[1]) / 2) : p);

function def(p: Partial<ItemDef> & Pick<ItemDef, 'item_id' | 'name' | 'category' | 'container' | 'base_price_c' | 'source'>): ItemDef {
  return { shop_tags: [], class: 'low', legal: true, signet_eligible: false, stack_size: 1, ...p };
}

export function buildCatalogue(src: EconomySources, outfits: readonly OutfitDef[] = DEFAULT_OUTFITS): Catalogue {
  const items: Record<string, ItemDef> = {};
  const reference: Record<string, PriceC> = {};
  const report: CatalogueReport = { assignedPrices: [], exemptFromStock: [], outOfBand: [], dataOverrides: [] };
  const idx: Record<string, PriceC> = {};
  for (const row of src.economy.price_index) idx[row.id] = row.price_c;
  const stackSize = src.economy.satchel.stack_size;

  // 1. Price index rows.
  for (const row of src.economy.price_index) {
    const role = PRICE_INDEX_ROLES[row.id];
    if (!role || role.kind === 'reference') {
      reference[row.id] = row.price_c;
      continue;
    }
    if (row.id.startsWith('pelt_')) continue;
    const isService = role.kind === 'service';
    items[row.id] = def({
      item_id: row.id,
      name: row.id.replace(/_/g, ' '),
      category: role.category ?? 'food',
      container: isService ? 'none' : role.container ?? 'consumable',
      base_price_c: mid(row.price_c),
      source: 'price_index',
      shop_tags: role.tags ?? [],
      class: role.class ?? 'low',
      legal: role.legal ?? true,
      stack_size: role.stack ?? (isService ? 1 : stackSize),
      ...(role.use ? { use: role.use } : {}),
      ...(role.rough ? { rough: true } : {}),
    });
  }
  // Price-index reference rows for other agents' items.
  for (const id of Object.keys(idx)) if (!items[id] && !id.startsWith('pelt_')) reference[id] = idx[id]!;

  // 2. Pelts.
  for (const [id, size] of Object.entries(PELT_SIZES)) {
    const p = idx[id];
    if (p === undefined) continue;
    items[id] = def({ item_id: id, name: id.replace('pelt_', '') + ' pelt', category: 'pelt', container: size, base_price_c: mid(p), source: 'pelts', shop_tags: [], stack_size: 1 });
  }

  // 3. Supplement.
  for (const s of SUPPLEMENT_ITEMS) {
    items[s.id] = def({
      item_id: s.id,
      name: s.name,
      category: s.category,
      container: s.container,
      base_price_c: s.price_c,
      source: 'supplement',
      shop_tags: s.tags,
      class: s.class,
      legal: s.legal ?? true,
      stack_size: s.stack ?? (s.container === 'consumable' ? stackSize : 1),
      price_assigned: s.why,
      ...(s.use ? { use: s.use } : {}),
      ...(s.rough ? { rough: true } : {}),
      ...(s.never_stocked ? { gate: { never_stocked: true } } : {}),
    });
    if (s.never_stocked) report.exemptFromStock.push({ id: s.id, why: s.why });
  }

  // 4. Outfits.
  for (const o of outfits) {
    const gate: StockGate | undefined = o.shop_tags.length ? undefined : { never_stocked: true };
    items[o.id] = def({
      item_id: o.id,
      name: o.name,
      category: o.disguise > 0 ? 'disguise' : 'outfit',
      container: 'outfit',
      base_price_c: o.price_c,
      source: 'outfits',
      shop_tags: o.shop_tags,
      class: o.class,
      signet_eligible: o.class === 'upper',
      outfit_class: o.class,
      disguise: o.disguise,
      ...(o.price_from === 'assumed' ? { price_assigned: 'outfit price assumed' } : {}),
      ...(gate ? { gate } : {}),
    });
    if (gate) report.exemptFromStock.push({ id: o.id, why: `reward outfit (${o.unlock ?? 'reward'}), not sold` });
  }

  // 5. Weapons.
  const fineMin = Array.isArray(idx.firearm_fine) ? idx.firearm_fine[0] : 6000;
  const fineMax = Array.isArray(idx.firearm_fine) ? idx.firearm_fine[1] : 25000;
  const commonRef: Record<string, string> = { sidearm: 'revolver_common', repeater: 'rifle_common', rifle: 'rifle_common', long_rifle: 'rifle_common', shotgun: 'shotgun_common' };
  for (const w of src.weapons.weapons) {
    let price = toCents(w.price_usd);
    const u = w.unlock;
    const gate: StockGate = {};
    if (u.min_gunsmith_tier) gate.min_gunsmith_tier = u.min_gunsmith_tier;
    if (u.shops) gate.shops = [...u.shops];
    const ch = chapterFromFlag(u.story_flag);
    if (ch) gate.min_chapter = ch;
    else if (u.story_flag && u.type !== 'starter') gate.story_flag = u.story_flag;
    let tags = ['weapons'];
    let legal = true;
    if (u.type === 'world') {
      gate.never_stocked = true;
      report.exemptFromStock.push({ id: w.id, why: `unlock.type world: ${u.note ?? 'not carriable'}` });
    }
    if (u.type === 'loot') {
      tags = ['stolen_goods_market'];
      legal = false;
      report.dataOverrides.push({ id: w.id, what: 'loot-only weapon: stocked by fences (black market), not gunsmiths' });
    }
    if (u.type === 'starter' && w.price_usd <= 0) {
      gate.min_gunsmith_tier = 3;
      report.dataOverrides.push({ id: w.id, what: 'starter with no price: a same-model replacement is stocked at tier-3 showrooms' });
    }
    if (u.type === 'story') {
      gate.min_gunsmith_tier = 3;
      report.dataOverrides.push({ id: w.id, what: `story weapon: a replacement is stocked at tier-3 showrooms once ${u.story_flag} is set` });
    }
    if (w.id === 'territory_blasting_stick') {
      tags = ['dynamite'];
      legal = false;
      report.dataOverrides.push({ id: w.id, what: 'dynamite is "restricted: fences only" (11.1); data had it at tier-1 gunsmiths' });
    }
    if (price <= 0) {
      const presentation = w.id.startsWith('ht_');
      const refId = w.category === 'special' && !presentation ? null : commonRef[w.category] ?? 'rifle_common';
      price = presentation ? fineMin : refId ? mid(idx[refId] ?? 2500) : fineMax;
      const why = presentation ? 'presentation piece: firearm_fine band bottom' : refId ? `price_usd 0: ${refId} reference` : 'special with no price: firearm_fine band top';
      report.assignedPrices.push({ id: w.id, price_c: price, why });
    }
    const fine = price >= fineMin;
    items[w.id] = def({
      item_id: w.id,
      name: w.name,
      category: 'weapon',
      container: 'weapon',
      base_price_c: price,
      source: 'weapons',
      shop_tags: tags,
      class: fine ? 'upper' : price >= 2500 ? 'middle' : 'low',
      legal,
      signet_eligible: fine || (gate.min_gunsmith_tier ?? 1) >= 3,
      weapon_category: w.category,
      gate,
    });
    const ref = commonRef[w.category];
    const band: [number, number] | undefined = fine ? [fineMin, fineMax] : ref === 'revolver_common' ? [1000, 2500] : ref ? [1500, 4500] : undefined;
    if (band && (price < band[0] || price > band[1]) && w.price_usd > 0) report.outOfBand.push({ id: w.id, price_c: price, band, ref: fine ? 'firearm_fine' : ref! });
  }

  // 6. Ammo.
  for (const a of src.ammo.ammo) {
    const gate: StockGate = {};
    const u = a.unlock;
    if (u.min_gunsmith_tier) gate.min_gunsmith_tier = u.min_gunsmith_tier;
    if (u.min_gunsmith_rep) gate.min_gunsmith_rep = u.min_gunsmith_rep;
    if (u.shops) gate.shops = [...u.shops];
    if (u.story_flag) gate.story_flag = u.story_flag;
    if (u.type === 'craft_only') {
      gate.min_gunsmith_tier = 3;
      gate.min_gunsmith_rep = u.min_gunsmith_rep ?? 4;
      report.dataOverrides.push({ id: a.id, what: 'craft_only ammo also sold over the counter to Partner-rep (4) customers at tier-3 gunsmiths' });
    }
    let tags = ['ammo'];
    let legal = true;
    if (a.id === 'thrown_blasting_stick') {
      tags = ['dynamite'];
      legal = false;
      report.dataOverrides.push({ id: a.id, what: 'blasting sticks are fences-only (11.1)' });
    } else if ((u.min_gunsmith_tier ?? 1) === 1 && ['standard', 'buckshot', 'birdshot', 'broadhead', 'self'].includes(a.variant)) tags.push('ammo_common');
    const price = toCents(a.price_usd_per_box);
    items[a.id] = def({
      item_id: a.id,
      name: `${a.name} (box of ${a.rounds_per_box})`,
      category: 'ammo',
      container: 'ammo',
      base_price_c: price,
      source: 'ammo',
      shop_tags: tags,
      class: 'low',
      legal,
      stack_size: 1,
      rounds_per_box: a.rounds_per_box,
      gate,
    });
    if (a.variant === 'standard') {
      const rifle = a.rounds_per_box <= 20;
      const per = rifle ? 75 / 20 : 100 / 50;
      const band: [number, number] = [Math.round(per * a.rounds_per_box * 0.5), Math.round(per * a.rounds_per_box * 1.5)];
      if (price < band[0] || price > band[1]) report.outOfBand.push({ id: a.id, price_c: price, band, ref: rifle ? 'rifle_cartridges_20 +-50%' : 'pistol_cartridges_50 +-50%' });
    }
  }

  // 7. Upgrades. Base price at factor 1.0; priceOf scales by the target weapon's class_cost_factor.
  const upBand: [number, number] = Array.isArray(idx.gun_upgrade_part) ? idx.gun_upgrade_part : [300, 4000];
  for (const up of src.upgrades.upgrades) {
    let price = toCents(up.cost_usd_base);
    const gate: StockGate = {};
    const u = up.unlock;
    if (u.min_gunsmith_tier) gate.min_gunsmith_tier = u.min_gunsmith_tier;
    if (u.min_gunsmith_rep) gate.min_gunsmith_rep = u.min_gunsmith_rep;
    else gate.min_gunsmith_rep = up.tier; // gunplay H.6: rep level 1/2/3 unlocks tier 1/2/3 parts
    if (u.shops) gate.shops = [...u.shops];
    if (u.story_flag) gate.story_flag = u.story_flag;
    if (u.mastery_level) gate.story_flag = `mastery_${u.mastery_level}`;
    if (up.legendary) {
      gate.never_stocked = true;
      report.exemptFromStock.push({ id: up.id, why: 'legendary part (gunplay H.6a): unique find, never on a shelf' });
    }
    if (price <= 0) {
      price = up.legendary ? upBand[1] : upBand[0];
      report.assignedPrices.push({ id: up.id, price_c: price, why: up.legendary ? 'legendary: reference value = gun_upgrade_part band top' : 'cost 0: gun_upgrade_part band bottom' });
    } else if (price < upBand[0] || price > upBand[1]) report.outOfBand.push({ id: up.id, price_c: price, band: upBand, ref: 'gun_upgrade_part' });
    items[up.id] = def({
      item_id: up.id,
      name: up.name,
      category: 'upgrade',
      container: 'upgrade',
      base_price_c: price,
      source: 'upgrades',
      shop_tags: ['upgrades'],
      class: up.tier >= 3 ? 'upper' : 'middle',
      signet_eligible: up.tier >= 3,
      upgrade_slot: up.slot,
      gate,
    });
  }

  // 8. Tack.
  const slotOf: Record<keyof EconomySources['tack'], string> = { saddles: 'saddle', stirrups: 'stirrups', bridles: 'bridle', blankets: 'blanket', saddlebags: 'saddlebags', horseshoes: 'shoes' };
  const saddleBand: [number, number] = [2000, 15000];
  for (const group of Object.keys(slotOf) as (keyof EconomySources['tack'])[]) {
    const list = src.tack[group];
    if (!Array.isArray(list)) continue;
    const priced = list.filter((t) => t.price_usd > 0).map((t) => toCents(t.price_usd));
    for (const t of list) {
      let price = toCents(t.price_usd);
      const gate: StockGate = {};
      if (price <= 0) {
        if (t.id === 'shoes_barefoot') {
          gate.never_stocked = true;
          report.exemptFromStock.push({ id: t.id, why: 'barefoot is the absence of shoes, not an item' });
          price = 0;
        } else {
          price = group === 'saddles' ? saddleBand[0] : Math.min(...priced);
          report.assignedPrices.push({ id: t.id, price_c: price, why: group === 'saddles' ? 'starter saddle: saddle band bottom ($20)' : `starter: cheapest priced ${slotOf[group]}` });
        }
      }
      if (group === 'saddles' && price > 0 && (price < saddleBand[0] || price > saddleBand[1])) report.outOfBand.push({ id: t.id, price_c: price, band: saddleBand, ref: 'saddle' });
      items[t.id] = def({
        item_id: t.id,
        name: t.display_name,
        category: 'tack',
        container: 'tack',
        base_price_c: price,
        source: 'tack',
        shop_tags: ['tack'],
        class: price >= 9000 || t.cover_leak_tag ? 'upper' : 'middle',
        signet_eligible: price >= 9000,
        tack_slot: slotOf[group],
        ...(t.effects?.inventory_slots ? { inventory_slots: t.effects.inventory_slots } : {}),
        ...(gate.never_stocked ? { gate } : {}),
      });
    }
  }

  // 9. Horses (breeds): list price = mid of the breed's range; the stable sells, the horse agent owns the animal.
  const prize = Array.isArray(idx.horse_rare_breed) ? idx.horse_rare_breed[1] : typeof idx.horse_prize === 'number' ? idx.horse_prize : 90000;
  for (const b of [...src.breeds.breeds, ...src.breeds.other_mounts]) {
    const price = Math.round(((b.price_usd.min + b.price_usd.max) / 2) * 100);
    items[`horse_${b.id}`] = def({
      item_id: `horse_${b.id}`,
      name: b.display_name,
      category: 'horse',
      container: 'none',
      base_price_c: price,
      source: 'supplement',
      shop_tags: ['horses'],
      class: price >= 50000 ? 'upper' : price >= 20000 ? 'middle' : 'low',
      signet_eligible: price >= 50000,
      gate: { min_chapter: b.rarity === 'very_rare' ? 3 : 1 },
    });
    if (toCents(b.price_usd.max) > prize) report.outOfBand.push({ id: `horse_${b.id}`, price_c: toCents(b.price_usd.max), band: [6000, prize], ref: 'horse_common..horse_rare_breed' });
  }

  const upgradeFactor = { ...src.upgrades.class_cost_factor };
  return { items, reference, upgradeFactor, report, lookup: (id) => items[id] };
}
