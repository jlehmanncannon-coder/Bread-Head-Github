/**
 * Tack loadout resolution (design/horses.md §i.4, data/horses/tack.json).
 * Multipliers multiply, adds add, then loadout caps apply. Broken tack keeps half its effects.
 */
import type { SurfaceId } from './ports';
import { SHOE_SURFACE_FALLBACK } from './tunables';

export interface TackItemData {
  id: string;
  display_name?: string;
  price_usd?: number;
  mass_kg?: number;
  effects: Record<string, number | Record<string, number> | boolean | undefined>;
  weapon_slots_long?: number;
  saddlebag_mounts?: number;
  lasso_horn?: boolean;
  starter?: boolean;
  race_legal?: boolean;
  requires?: string;
  sealed?: boolean;
  wear_life_km?: number | null;
  cover_leak_tag?: string;
  durability?: number;
}

export interface TackData {
  loadout_caps: {
    gallop_speed_mult_max: number;
    stamina_drain_mult_min: number;
    turn_rate_mult_max: number;
    accel_mult_max: number;
    rider_throw_resist_add_max: number;
  };
  saddles: TackItemData[];
  stirrups: TackItemData[];
  bridles: TackItemData[];
  blankets: TackItemData[];
  saddlebags: TackItemData[];
  horseshoes: TackItemData[];
}

export type TackSlot = 'saddle' | 'stirrups' | 'bridle' | 'blanket' | 'saddlebags' | 'shoes';
const SLOT_KEYS: Record<TackSlot, keyof TackData> = {
  saddle: 'saddles',
  stirrups: 'stirrups',
  bridle: 'bridles',
  blanket: 'blankets',
  saddlebags: 'saddlebags',
  shoes: 'horseshoes',
};

/** What is fitted, by tack id. Missing slots mean nothing fitted (no saddle = bareback, no shoes = barefoot). */
export type TackLoadout = Partial<Record<TackSlot, string | null>>;

/** Resolved, capped tack effects the simulation reads every step. Plain data. */
export interface TackEffects {
  gallopSpeedMult: number;
  accelMult: number;
  turnRateMult: number;
  turnTauMult: number;
  staminaDrainMult: number;
  staminaDrainHotMult: number;
  staminaDrainColdMult: number;
  staminaRegenMult: number;
  throwResistAdd: number;
  spookFearMult: number;
  peripheralFearMult: number;
  bondGainMult: number;
  calmRateMult: number;
  brakeDecelMult: number;
  skidCostAdd: number;
  fearOnSkidBelowBond4: number;
  carryAddKg: number;
  jumpHeightAddM: number;
  maxJumpHeightM: number | null;
  hoofWearMult: number;
  mountTimeMult: number;
  autoAvoidProbeMult: number;
  healthRegenMult: number;
  lamenessRecoverMult: number;
  noiseMult: number;
  brushDamageMult: number;
  showPresentationAdd: number;
  tamingSettleMult: number;
  riderAllowed: boolean;
  surfaceSpeedMult: Partial<Record<string, number>>;
  surfaceGripMult: Partial<Record<string, number>>;
  massKg: number;
  /** Rider-kit mass (saddle, stirrups, blanket, bags) for the load multiplier. */
  weaponSlotsLong: number;
  inventorySlots: number;
  volumeL: number;
  sealedBags: boolean;
  shoeWearLifeKm: number | null;
  shoesId: string | null;
  coverLeakTags: string[];
}

export function neutralTack(): TackEffects {
  return {
    gallopSpeedMult: 1,
    accelMult: 1,
    turnRateMult: 1,
    turnTauMult: 1,
    staminaDrainMult: 1,
    staminaDrainHotMult: 1,
    staminaDrainColdMult: 1,
    staminaRegenMult: 1,
    throwResistAdd: 0,
    spookFearMult: 1,
    peripheralFearMult: 1,
    bondGainMult: 1,
    calmRateMult: 1,
    brakeDecelMult: 1,
    skidCostAdd: 0,
    fearOnSkidBelowBond4: 0,
    carryAddKg: 0,
    jumpHeightAddM: 0,
    maxJumpHeightM: null,
    hoofWearMult: 1,
    mountTimeMult: 1,
    autoAvoidProbeMult: 1,
    healthRegenMult: 1,
    lamenessRecoverMult: 1,
    noiseMult: 1,
    brushDamageMult: 1,
    showPresentationAdd: 0,
    tamingSettleMult: 1,
    riderAllowed: true,
    surfaceSpeedMult: {},
    surfaceGripMult: {},
    massKg: 0,
    weaponSlotsLong: 0,
    inventorySlots: 0,
    volumeL: 0,
    sealedBags: false,
    shoeWearLifeKm: null,
    shoesId: null,
    coverLeakTags: [],
  };
}

/** Map from tack.json effect key to the TackEffects field and how it stacks. */
const MULTS: Record<string, keyof TackEffects> = {
  gallop_speed_mult: 'gallopSpeedMult',
  accel_mult: 'accelMult',
  turn_rate_mult: 'turnRateMult',
  turn_response_tau_mult: 'turnTauMult',
  stamina_drain_mult: 'staminaDrainMult',
  stamina_drain_mult_hot: 'staminaDrainHotMult',
  stamina_drain_mult_cold: 'staminaDrainColdMult',
  stamina_regen_mult: 'staminaRegenMult',
  spook_fear_mult: 'spookFearMult',
  peripheral_fear_mult: 'peripheralFearMult',
  peripheral_spook_mult: 'peripheralFearMult',
  bond_gain_mult: 'bondGainMult',
  calm_rate_mult: 'calmRateMult',
  brake_decel_mult: 'brakeDecelMult',
  hoof_wear_mult: 'hoofWearMult',
  mount_time_mult: 'mountTimeMult',
  auto_avoid_probe_mult: 'autoAvoidProbeMult',
  health_regen_mult: 'healthRegenMult',
  lameness_recover_mult: 'lamenessRecoverMult',
  noise_mult: 'noiseMult',
  brush_damage_mult: 'brushDamageMult',
  taming_settle_mult: 'tamingSettleMult',
};
const ADDS: Record<string, keyof TackEffects> = {
  rider_throw_resist_add: 'throwResistAdd',
  skid_stamina_cost_add: 'skidCostAdd',
  fear_on_skid_add_below_bond_4: 'fearOnSkidBelowBond4',
  carry_capacity_add_kg: 'carryAddKg',
  jump_height_add_m: 'jumpHeightAddM',
  show_presentation_add: 'showPresentationAdd',
  inventory_slots: 'inventorySlots',
  volume_l: 'volumeL',
  weapon_slots_long_add: 'weaponSlotsLong',
};

export function findTack(data: TackData, slot: TackSlot, id: string): TackItemData | undefined {
  const list = data[SLOT_KEYS[slot]] as TackItemData[];
  return list.find((t) => t.id === id);
}

/**
 * Resolve a loadout into capped effects.
 * @param shoeWornOut when the fitted shoes reached their wear life the horse is barefoot (§e.3 thrown shoe).
 * @param broken ids of items that are broken: they keep half their effects (tack.json durability_note).
 */
export function resolveTack(data: TackData, loadout: TackLoadout, opts: { shoeWornOut?: boolean; broken?: readonly string[] } = {}): TackEffects {
  const out = neutralTack();
  const slots: TackSlot[] = ['saddle', 'stirrups', 'bridle', 'blanket', 'saddlebags', 'shoes'];
  for (const slot of slots) {
    let id = loadout[slot] ?? null;
    if (slot === 'shoes') {
      if (!id || opts.shoeWornOut) id = 'shoes_barefoot';
    }
    if (!id) continue;
    const item = findTack(data, slot, id);
    if (!item) continue;
    const half = opts.broken?.includes(id) ?? false;
    const soften = (v: number, neutral: number) => (half ? neutral + (v - neutral) / 2 : v);
    out.massKg += item.mass_kg ?? 0;
    if (item.cover_leak_tag) out.coverLeakTags.push(item.cover_leak_tag);
    if (slot === 'saddle') out.weaponSlotsLong += item.weapon_slots_long ?? 0;
    if (slot === 'saddlebags' && item.sealed) out.sealedBags = true;
    if (slot === 'shoes') {
      out.shoesId = id;
      out.shoeWearLifeKm = item.wear_life_km ?? null;
    }
    for (const [key, raw] of Object.entries(item.effects)) {
      if (key === 'rider_allowed') {
        if (raw === false) out.riderAllowed = false;
        continue;
      }
      if (key === 'max_jump_height_m' && typeof raw === 'number') {
        out.maxJumpHeightM = out.maxJumpHeightM === null ? raw : Math.min(out.maxJumpHeightM, raw);
        continue;
      }
      if ((key === 'surface_speed_mult' || key === 'surface_grip_mult') && raw && typeof raw === 'object') {
        const target = key === 'surface_speed_mult' ? out.surfaceSpeedMult : out.surfaceGripMult;
        for (const [s, m] of Object.entries(raw)) target[s] = (target[s] ?? 1) * soften(m, 1);
        continue;
      }
      if (typeof raw !== 'number') continue;
      const mk = MULTS[key];
      if (mk) {
        (out[mk] as number) *= soften(raw, 1);
        continue;
      }
      const ak = ADDS[key];
      if (ak) (out[ak] as number) += soften(raw, 0);
      // drag_on_throw_chance_mult, lasso_hold_strength_mult, ammo_capacity_mult, open_time_add_s, cold/heat_resist_c,
      // saddle_sore_mult, sore_hooves_after_road_km_per_day: owned by other systems or not modelled here.
    }
  }
  const caps = data.loadout_caps;
  out.gallopSpeedMult = Math.min(out.gallopSpeedMult, caps.gallop_speed_mult_max);
  out.staminaDrainMult = Math.max(out.staminaDrainMult, caps.stamina_drain_mult_min);
  out.turnRateMult = Math.min(out.turnRateMult, caps.turn_rate_mult_max);
  out.accelMult = Math.min(out.accelMult, caps.accel_mult_max);
  out.throwResistAdd = Math.min(out.throwResistAdd, caps.rider_throw_resist_add_max);
  return out;
}

export function shoeGripMult(tack: TackEffects, surface: SurfaceId): number {
  const direct = tack.surfaceGripMult[surface];
  if (direct !== undefined) return direct;
  const fb = SHOE_SURFACE_FALLBACK[surface];
  if (fb && tack.surfaceGripMult[fb] !== undefined) return tack.surfaceGripMult[fb]!;
  return 1;
}

export function shoeSpeedMult(tack: TackEffects, surface: SurfaceId): number {
  const direct = tack.surfaceSpeedMult[surface];
  if (direct !== undefined) return direct;
  const fb = SHOE_SURFACE_FALLBACK[surface];
  if (fb && tack.surfaceSpeedMult[fb] !== undefined) return tack.surfaceSpeedMult[fb]!;
  return 1;
}
