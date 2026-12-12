/**
 * Buying (§i.2): shop stock and purchase pricing by breed, quality and coat rarity. Every anchor town stocks 4 to 8
 * horses from the regional breed mix, seeded per vendor per 2 game days (`shop|{world_seed}|{vendor}|{stock_day}|{slot}`).
 * Papered breeders (Grand Terminus, Humble Pie) stock rare breeds with papers.
 */
import { hashString } from '../core';
import { createFounder, marketValue, rngForKey, shopKey, type HorseRecord } from '../genetics';
import type { StableContext } from './ports';
import { regionalBreedMix } from './breeding';

export const PAPERED_BREEDERS = ['grand_terminus', 'humble_pie'];

export interface ShopHorse {
  horse: HorseRecord;
  price_cents: number;
  value_cents: number;
  rarity_bits: number;
}

/** Purchase price: market value (breed, stats, coat rarity, age, papers) x the vendor's markup. */
export function purchasePriceCents(ctx: StableContext, h: HorseRecord, nowDay: number, vendorId: string): { price_cents: number; value_cents: number; rarity_bits: number } {
  const v = marketValue(ctx.t, ctx.breeds, { horse: h, nowDay });
  return { price_cents: Math.round(v.value_cents * ctx.ports.economy.vendorSellMarkup(vendorId)), value_cents: v.value_cents, rarity_bits: v.rarity_bits };
}

export function shopStock(ctx: StableContext, worldSeed: string, vendorId: string, region: string, nowDay: number): ShopHorse[] {
  const stockDay = Math.floor(nowDay / 2) * 2;
  const meta = rngForKey(`shop|${worldSeed}|${vendorId}|${stockDay}`);
  const n = meta.int(4, 8);
  const papered = PAPERED_BREEDERS.includes(vendorId);
  let mix = regionalBreedMix(ctx, region);
  if (papered) {
    const rare: Record<string, number> = {};
    for (const b of ctx.breeds.breeds) if (b.rarity === 'rare' || b.rarity === 'very_rare') rare[b.id] = 1;
    mix = { ...mix, ...rare };
  }
  const out: ShopHorse[] = [];
  for (let slot = 0; slot < n; slot++) {
    const key = shopKey(worldSeed, vendorId, stockDay, slot);
    const r = rngForKey(`${key}|meta`);
    const breedId = r.weighted(Object.keys(mix), (k) => mix[k]!);
    const h = createFounder(ctx.t, ctx.breeds, {
      uid: `shop_${hashString(key).toString(36)}`,
      key,
      breedId,
      birthDay: stockDay - r.range(6, 40),
      origin: { kind: 'shop', papered },
    });
    out.push({ horse: h, ...purchasePriceCents(ctx, h, nowDay, vendorId) });
  }
  return out;
}
