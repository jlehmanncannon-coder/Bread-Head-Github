/**
 * Outfits and what they do. No data file defines outfits yet, so this table is built from the doc:
 * price index (11.1: work shirt/hat/boots, everyday suit, white tie, disguises), outfit classes (6.3.1),
 * formal wear (8.4, 10.6), disguises (8.4), trapper pieces (11.9), ruined_formal (16.2), weather (2.2),
 * and the Decency band 7 / band 1 unlocks named in honor.json. Prices of the invented pieces are flagged.
 * Pass your own table to every function if a data file appears.
 */
import type { ItemClass } from '../inventory/types';

export type Climate = 'cold' | 'hot' | 'mild';

export interface OutfitDef {
  id: string;
  name: string;
  class: ItemClass;
  price_c: number;
  /** How the price was set: a price-index id, or 'assumed'. */
  price_from: string;
  /** Which climates it suits; wrong climate = shivers or sweat (stamina regen x0.75, never damage). */
  suits: Climate[];
  /** 0..1 as in the price index (disguise kit 0.3, theatrical 0.7). */
  disguise: number;
  /** Recognition time multiplier (8.4): disguise kit x2, theatrical x4. */
  recognition_mult: number;
  /** Limited uses (theatrical disguise: 3). */
  uses?: number;
  grime_proof: boolean;
  /** White tie: never matches Cash's wanted description, adds agency Trail. */
  formal: boolean;
  /** Where it is sold; empty = reward only. */
  shop_tags: string[];
  /** Unlock gate for reward outfits. */
  unlock?: string;
}

const o = (p: Partial<OutfitDef> & Pick<OutfitDef, 'id' | 'name' | 'class' | 'price_c' | 'price_from'>): OutfitDef => ({
  suits: ['mild'],
  disguise: 0,
  recognition_mult: 1,
  grime_proof: false,
  formal: false,
  shop_tags: ['outfits'],
  ...p,
});

export const DEFAULT_OUTFITS: OutfitDef[] = [
  o({ id: 'outfit_work_clothes', name: 'Work Shirt, Hat and Boots', class: 'low', price_c: 800, price_from: 'work_shirt+hat+boots', suits: ['mild', 'hot'] }),
  o({ id: 'outfit_sheepskin_coat', name: 'Sheepskin Coat', class: 'low', price_c: 600, price_from: 'assumed', suits: ['cold', 'mild'] }),
  o({ id: 'outfit_linen_duster', name: 'Linen Duster', class: 'middle', price_c: 500, price_from: 'assumed', suits: ['hot', 'mild'] }),
  o({ id: 'outfit_everyday_suit', name: 'Everyday Suit', class: 'middle', price_c: 1500, price_from: 'everyday_suit', suits: ['mild', 'cold'] }),
  o({ id: 'outfit_white_tie', name: 'White Tie and Tails', class: 'upper', price_c: 6000, price_from: 'white_tie_tails', formal: true, shop_tags: ['outfits_tailor'] }),
  o({ id: 'outfit_disguise_kit', name: 'Disguise Kit (moustache, spectacles)', class: 'middle', price_c: 200, price_from: 'disguise_kit', disguise: 0.3, recognition_mult: 2, shop_tags: ['outfits', 'disguises'] }),
  o({ id: 'outfit_theatrical_disguise', name: 'Theatrical Disguise', class: 'middle', price_c: 2500, price_from: 'theatrical_disguise', disguise: 0.7, recognition_mult: 4, uses: 3, shop_tags: ['disguises', 'actor_outfits'] }),
  o({ id: 'outfit_trapper_buckskins', name: 'Trapper Buckskins', class: 'low', price_c: 1200, price_from: 'assumed', grime_proof: true, suits: ['mild', 'cold'], shop_tags: ['trapper_outfits', 'trapper_crafting'] }),
  o({ id: 'outfit_trapper_fur_hat', name: 'Fur Hat', class: 'low', price_c: 400, price_from: 'assumed', grime_proof: true, suits: ['cold'], shop_tags: ['trapper_outfits', 'trapper_crafting'] }),
  o({ id: 'outfit_ruined_formal', name: 'Ruined Formal (Fitting Room Dash)', class: 'middle', price_c: 6000, price_from: 'white_tie_tails', grime_proof: true, shop_tags: [], unlock: 'first_capture' }),
  o({ id: 'outfit_preachers_coat', name: "Preacher's Coat", class: 'middle', price_c: 1500, price_from: 'everyday_suit', shop_tags: [], unlock: 'decency_band_7' }),
  o({ id: 'outfit_white_hat', name: 'White Hat', class: 'middle', price_c: 300, price_from: 'hat', shop_tags: [], unlock: 'decency_band_7' }),
  o({ id: 'outfit_rattler_duster', name: 'Rattler Duster', class: 'low', price_c: 1500, price_from: 'everyday_suit', shop_tags: [], unlock: 'decency_band_1' }),
  o({ id: 'outfit_black_hat', name: 'Black Hat', class: 'low', price_c: 300, price_from: 'hat', shop_tags: [], unlock: 'decency_band_1' }),
];

export interface OutfitEffects {
  class: ItemClass;
  recognition_mult: number;
  never_matches_description: boolean;
  adds_agency_trail: boolean;
  grime_proof: boolean;
  /** Cover: upper-class clothes worn in camp raise Hunch 1/game h (6.3.1). Cover applies it. */
  cover_risk_in_camp: boolean;
  stamina_regen_mult: number;
  wrong_for_weather: boolean;
}

export function outfitById(id: string | null, table: readonly OutfitDef[] = DEFAULT_OUTFITS): OutfitDef | undefined {
  return id ? table.find((x) => x.id === id) : undefined;
}

export function wrongForWeather(outfit: OutfitDef | undefined, climate: Climate): boolean {
  if (!outfit) return climate !== 'mild';
  return !outfit.suits.includes(climate);
}

export function outfitEffects(outfit: OutfitDef | undefined, climate: Climate = 'mild', wrongMult = 0.75): OutfitEffects {
  const wrong = wrongForWeather(outfit, climate);
  return {
    class: outfit?.class ?? 'low',
    recognition_mult: outfit?.recognition_mult ?? 1,
    never_matches_description: !!outfit?.formal,
    adds_agency_trail: !!outfit?.formal,
    grime_proof: !!outfit?.grime_proof,
    cover_risk_in_camp: outfit?.class === 'upper',
    stamina_regen_mult: wrong ? wrongMult : 1,
    wrong_for_weather: wrong,
  };
}
