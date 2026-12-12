/**
 * What each building kind is: the kit entry that models it, its usual lot, storeys, role and roof.
 * Pure data. The kit entry ids here are looked up at build time by catalog.ts; an id the kit does not
 * (yet) have falls back to a stand-in box building, so swapping in a new model is one line here.
 */
import type { BuildingPlan, StyleId } from './types';

export interface KindDef {
  /** Kit entry id, or 'standin:<shape>' (see standins.ts). */
  entry: string;
  /** Usual lot: frontage x depth (depth includes porch and street strip), metres. */
  lot: [number, number];
  storeys: number;
  role: BuildingPlan['role'];
  roof: BuildingPlan['roof'];
  /** Default sign lettering (deadpan names in names.ts override per town). */
  sign: string;
  /** Kit options merged in (the kit's own defaults otherwise). */
  options?: Record<string, unknown>;
  /** Depth the kit adds in front of the body (porch + street strip) for town-kit entries. */
  front?: number;
  /** Silhouette colour hint. */
  color?: number;
  /** A shop/front with a door on the street (gets boardwalk clutter). */
  shop?: boolean;
}

const T = (entry: string, lot: [number, number], storeys: number, sign: string, extra: Partial<KindDef> = {}): KindDef =>
  ({ entry, lot, storeys, role: 'service', roof: 'false_front', sign, front: 3.2, shop: true, ...extra });

/** Town and village kinds (the world data's `kind` vocabulary). */
export const KINDS: Record<string, KindDef> = {
  general_store: T('town_general_store', [12, 18], 2, 'GENERAL STORE'),
  saloon: T('town_saloon', [13, 19], 2, 'SALOON', { roof: 'flat' }),
  hotel: T('town_hotel', [14, 19], 3, 'HOTEL', { roof: 'flat' }),
  sheriff: T('town_sheriff', [10, 16], 1, 'SHERIFF', { roof: 'gable' }),
  bank: T('town_bank', [11, 16], 2, 'BANK', { roof: 'flat', front: 2.4 }),
  livery: T('town_livery', [14, 20], 1, 'LIVERY & FEED', { roof: 'gable', front: 1.6 }),
  stable: T('town_livery', [14, 20], 1, 'STABLE', { roof: 'gable', front: 1.6 }),
  blacksmith: T('town_blacksmith', [12, 12], 1, 'BLACKSMITH', { roof: 'gable', front: 1.2 }),
  gunsmith: T('town_gunsmith', [8, 15], 1, 'GUNSMITH'),
  doctor: T('town_doctor', [9, 14], 1, 'DOCTOR', { roof: 'gable' }),
  undertaker: T('town_undertaker', [8, 16], 1, 'UNDERTAKER'),
  barber: T('town_barber', [7, 13], 1, 'BARBER'),
  tailor: T('town_tailor', [8, 14], 1, 'TAILOR'),
  newspaper: T('town_newspaper', [10, 16], 1, 'NEWSPAPER'),
  post_office: T('town_post_telegraph', [9, 14], 1, 'POST OFFICE'),
  telegraph: T('town_post_telegraph', [9, 14], 1, 'TELEGRAPH'),
  church: T('town_church', [11, 20], 1, 'FIRST CHURCH', { role: 'civic', roof: 'spire', shop: false, front: 1.4 }),
  chapel: T('town_church', [10, 18], 1, 'CHAPEL', { role: 'civic', roof: 'spire', shop: false, front: 1.4 }),
  school: T('town_schoolhouse', [9, 15], 1, 'SCHOOL', { role: 'civic', roof: 'gable', shop: false, front: 2.6 }),
  finishing_school: T('town_house_fine', [13, 15], 2, 'FINISHING SCHOOL', { role: 'civic', roof: 'hip', shop: false, front: 3.4 }),
  assay_office: T('town_assay_office', [8, 12], 1, 'ASSAY OFFICE'),
  bathhouse: T('town_bathhouse', [10, 15], 1, 'BATHHOUSE'),
  land_office: T('town_land_office', [8, 13], 1, 'LAND OFFICE'),
  boarding_house: T('town_boarding_house', [11, 15], 2, 'BOARDING HOUSE', { roof: 'gable' }),
  bunkhouse: T('rural_bunkhouse', [14, 9], 1, 'BUNKHOUSE', { roof: 'gable', front: 0, shop: false }),
  chop_house: T('town_chop_house', [10, 17], 1, 'CHOP HOUSE'),
  // shops with no model of their own: a storefront with the right sign
  butcher: T('town_chop_house', [9, 15], 1, 'BUTCHER'),
  bakery: T('town_chop_house', [9, 15], 1, 'BAKERY'),
  tea_room: T('town_chop_house', [9, 15], 1, 'TEA ROOM'),
  cookhouse: T('rural_cookhouse', [16, 10], 1, 'COOKHOUSE', { roof: 'gable', front: 0 }),
  creamery: T('town_general_store', [11, 16], 1, 'CREAMERY'),
  cider_house: T('rural_cider_press_shed', [10, 12], 1, 'CIDER HOUSE', { roof: 'gable', front: 0 }),
  feed_store: T('town_general_store', [11, 16], 1, 'FEED & SEED'),
  company_store: T('town_general_store', [12, 18], 2, 'COMPANY STORE'),
  company_office: T('town_town_hall', [14, 17], 2, 'COMPANY OFFICE', { role: 'civic', roof: 'hip' }),
  temperance_hall: T('town_town_hall', [14, 17], 2, 'TEMPERANCE HALL', { role: 'civic', roof: 'hip' }),
  opera_house: T('town_town_hall', [15, 18], 2, 'OPERA HOUSE', { role: 'civic', roof: 'hip' }),
  town_hall: T('town_town_hall', [15, 18], 2, 'TOWN HALL', { role: 'civic', roof: 'hip' }),
  trading_post: T('town_general_store', [12, 17], 1, 'TRADING POST'),
  fence: T('town_land_office', [8, 13], 1, 'PAWN & SUNDRIES'),
  sutler: T('town_general_store', [11, 15], 1, 'SUTLER'),
  stage_station: T('town_post_telegraph', [10, 15], 1, 'STAGE STATION'),
  fish_market: T('town_chop_house', [10, 16], 1, 'FISH MARKET'),
  net_loft: T('rural_boathouse', [10, 14], 1, 'NET LOFT', { roof: 'gable', front: 0, shop: false }),
  boatwright: T('rural_boathouse', [10, 14], 1, 'BOATWRIGHT', { roof: 'gable', front: 0, shop: false }),
  grand_hotel: T('city_grand_hotel', [27, 21], 6, 'GRAND HOTEL', { roof: 'flat', front: 0 }),
  casino: T('city_gentlemens_club', [17, 19], 3, 'CASINO', { roof: 'flat', front: 0 }),
  yacht_club: T('city_gentlemens_club', [17, 19], 3, 'YACHT CLUB', { roof: 'flat', front: 0 }),
  grand_sanatorium: T('city_hospital', [47, 19], 4, 'GRAND SANATORIUM', { roof: 'flat', front: 0, role: 'civic' }),
  armory: T('town_sheriff', [10, 15], 1, 'ARMORY', { roof: 'gable', options: { style: 'hill_stone' } }),
  barracks: T('rural_bunkhouse', [27, 9], 1, 'BARRACKS', { roof: 'gable', front: 0, shop: false, role: 'civic', options: { w: 24, bunks: 10 } }),
  // homes
  house: { entry: 'town_house_family', lot: [10, 12], storeys: 1, role: 'house', roof: 'gable', sign: '', front: 3.0 },
  cabin: { entry: 'rural_log_cabin', lot: [8, 9], storeys: 1, role: 'house', roof: 'gable', sign: '', front: 0 },
  stilt_house: { entry: 'rural_stilt_shack', lot: [8, 13], storeys: 1, role: 'house', roof: 'gable', sign: '', front: 0 },
  tent: { entry: 'prop_camp_wall_tent', lot: [5, 6], storeys: 1, role: 'camp', roof: 'tent', sign: '', front: 0 },
  hideout_cabins: { entry: 'rural_log_cabin', lot: [10, 11], storeys: 1, role: 'house', roof: 'gable', sign: '', front: 0, options: { size: 'big' } },
  servants_quarters: T('town_boarding_house', [12, 15], 2, 'SERVANTS', { roof: 'gable', shop: false }),
  // industry, farm, mine, rail
  stockyards: { entry: 'standin:pens', lot: [60, 40], storeys: 0, role: 'industry', roof: 'none', sign: 'STOCKYARDS' },
  corral: { entry: 'standin:pens', lot: [24, 20], storeys: 0, role: 'yard', roof: 'none', sign: '' },
  parade_ground: { entry: 'standin:yard', lot: [50, 50], storeys: 0, role: 'yard', roof: 'none', sign: '' },
  sawmill: { entry: 'rural_sawmill', lot: [18, 24], storeys: 1, role: 'industry', roof: 'gable', sign: 'SAWMILL' },
  grain_elevator: { entry: 'city_grain_elevator', lot: [40, 20], storeys: 7, role: 'industry', roof: 'gable', sign: 'GRAIN' },
  iron_works: { entry: 'city_factory', lot: [40, 46], storeys: 2, role: 'industry', roof: 'gable', sign: 'IRON WORKS', options: { stacks: 3 } },
  still: { entry: 'standin:still', lot: [8, 8], storeys: 1, role: 'industry', roof: 'gable', sign: '' },
  lookout: { entry: 'rural_lookout_tower', lot: [6, 6], storeys: 3, role: 'yard', roof: 'gable', sign: '' },
  incline_station: { entry: 'standin:shed', lot: [12, 16], storeys: 1, role: 'rail', roof: 'gable', sign: 'INCLINE' },
  engine_shed: { entry: 'standin:engine_shed', lot: [12, 30], storeys: 2, role: 'rail', roof: 'gable', sign: 'ENGINE SHED' },
  water_tower: { entry: 'standin:water_tower', lot: [7, 7], storeys: 3, role: 'rail', roof: 'none', sign: '' },
  train_station: { entry: 'standin:depot', lot: [26, 10], storeys: 1, role: 'rail', roof: 'gable', sign: 'STATION' },
  private_station: { entry: 'standin:depot', lot: [24, 10], storeys: 1, role: 'rail', roof: 'gable', sign: 'PRIVATE STATION' },
  boat_dock: { entry: 'standin:dock', lot: [6, 30], storeys: 0, role: 'industry', roof: 'none', sign: '' },
  // estate (Harrowgate Hall)
  luxury_stable: { entry: 'rural_stable_block', lot: [26, 18], storeys: 1, role: 'service', roof: 'gable', sign: 'STABLES' },
  carriage_house: { entry: 'rural_small_barn', lot: [14, 14], storeys: 2, role: 'service', roof: 'gable', sign: '' },
  glasshouse: { entry: 'standin:glasshouse', lot: [14, 36], storeys: 1, role: 'service', roof: 'gable', sign: '' },
  kennels: { entry: 'standin:shed', lot: [8, 18], storeys: 1, role: 'service', roof: 'gable', sign: 'KENNELS' },
  boathouse: { entry: 'rural_boathouse', lot: [10, 16], storeys: 1, role: 'service', roof: 'gable', sign: '' },
  estate_house: { entry: 'city_harrowgate_hall', lot: [98, 84], storeys: 4, role: 'landmark', roof: 'hip', sign: '' },
};

/** Fallback for kinds the table does not know: a plain storefront with the kind as its sign. */
export function kindDef(kind: string): KindDef {
  return KINDS[kind] ?? T('town_general_store', [10, 15], 1, kind.replace(/_/g, ' ').toUpperCase());
}

/** Kinds that get a furnished interior in towns (Chapter 1 needs these in Adequate). */
export const ENTERABLE_KINDS = ['saloon', 'general_store', 'gunsmith', 'livery', 'sheriff', 'hotel', 'doctor', 'barber', 'bank', 'undertaker'];

/** Regional style: wall style for the town kit, paints, house models. */
export interface RegionStyle {
  style: StyleId;
  /** Town kit wall style actually passed to the kit (it has no adobe yet). */
  kitStyle: 'frontier_timber' | 'clapboard' | 'log' | 'hill_stone';
  paints: string[];
  houses: string[];
  ground: number;
}

export const REGION_STYLES: Record<string, RegionStyle> = {
  big_lonesome: { style: 'frontier_timber', kitStyle: 'frontier_timber', paints: ['red', 'mustard', 'natural', 'cream', 'white', 'teal', 'sage', 'natural'], houses: ['town_house_family', 'town_house_shotgun', 'town_house_cabin'], ground: 0xb79a6a },
  buttermilk_valley: { style: 'clapboard', kitStyle: 'clapboard', paints: ['white', 'cream', 'sage', 'blue', 'pink', 'mustard', 'white'], houses: ['town_house_family', 'town_house_fine', 'town_house_family'], ground: 0xa99a6e },
  hollerhorn_mountains: { style: 'log', kitStyle: 'log', paints: ['natural', 'red', 'natural', 'cream'], houses: ['town_house_cabin', 'rural_log_cabin', 'town_house_cabin'], ground: 0x8f8170 },
  the_whisperpines: { style: 'log', kitStyle: 'log', paints: ['natural', 'natural', 'red', 'sage'], houses: ['town_house_cabin', 'rural_log_cabin'], ground: 0x7d6e58 },
  hickory_hollows: { style: 'hill_stone', kitStyle: 'hill_stone', paints: ['cream', 'red', 'sage', 'teal', 'white'], houses: ['town_house_cabin', 'town_house_shotgun', 'town_house_family'], ground: 0x8e7d60 },
  the_scorch: { style: 'adobe', kitStyle: 'hill_stone', paints: ['cream', 'teal', 'red', 'white', 'mustard'], houses: ['town_house_cabin', 'town_house_shotgun'], ground: 0xc79a6a },
  mudcat_bayou: { style: 'stilt', kitStyle: 'frontier_timber', paints: ['teal', 'sage', 'natural', 'pink', 'mustard', 'blue'], houses: ['rural_stilt_shack'], ground: 0x7f7654 },
  the_gilded_delta: { style: 'clapboard', kitStyle: 'clapboard', paints: ['white', 'blue', 'pink', 'cream', 'teal', 'navy'], houses: ['town_house_shotgun', 'town_house_family', 'town_house_fine'], ground: 0xa49276 },
};

export function regionStyle(region: string): RegionStyle {
  return REGION_STYLES[region] ?? REGION_STYLES.big_lonesome!;
}

/** Silhouette body colours by paint name (close to the kit palette). */
export const PAINT_HEX: Record<string, number> = {
  cream: 0xe8dcb5, white: 0xeeeadf, red: 0x9c3b2b, mustard: 0xc9a13b, sage: 0x93a581, teal: 0x4f8f8a, blue: 0x5d7fa3,
  plum: 0x6e3f5a, pink: 0xd99aa0, navy: 0x2f3d5c, natural: 0x9a7650, log: 0x8a5a36, stone: 0xb8ab94, adobe: 0xc98e62, brick: 0x8e4a36,
};
