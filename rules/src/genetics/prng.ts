/**
 * Canonical seeding for genetics (design/horses.md §h.10, genetics.json prng):
 * mulberry32 seeded by FNV-1a 32 of the UTF-8 bytes of a key string. The generator itself is core's Rng
 * (mulberry32, Box-Muller cosine branch with two draws), so draws match tools/horse_genetics_check.py exactly.
 */
import { Rng } from '../core';

/** FNV-1a 32 over the UTF-8 encoding of `s` (core's hashString hashes UTF-16 units; identical for ASCII). */
export function fnv1a32(s: string): number {
  let h = 0x811c9dc5;
  const byte = (b: number) => {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  };
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
        i++;
      }
    }
    if (c < 0x80) byte(c);
    else if (c < 0x800) {
      byte(0xc0 | (c >> 6));
      byte(0x80 | (c & 63));
    } else if (c < 0x10000) {
      byte(0xe0 | (c >> 12));
      byte(0x80 | ((c >> 6) & 63));
      byte(0x80 | (c & 63));
    } else {
      byte(0xf0 | (c >> 18));
      byte(0x80 | ((c >> 12) & 63));
      byte(0x80 | ((c >> 6) & 63));
      byte(0x80 | (c & 63));
    }
  }
  return h >>> 0;
}

/** A fresh mulberry32 stream for a key. */
export function rngForKey(key: string): Rng {
  const r = new Rng(1);
  r.state = fnv1a32(key); // set state directly so a hash of 0 is not remapped by the constructor
  return r;
}

/** `cross|{save_seed}|{sire_uid}|{dam_uid}|{n}`; n counts covers of this exact pair (attempt index). */
export const crossKey = (saveSeed: string | number, sireUid: string, damUid: string, n: number): string =>
  `cross|${saveSeed}|${sireUid}|${damUid}|${n}`;
/** `wild|{world_seed}|{herd_id}|{slot}|{respawn_generation}` */
export const wildKey = (worldSeed: string | number, herdId: string, slot: number, respawnGeneration: number): string =>
  `wild|${worldSeed}|${herdId}|${slot}|${respawnGeneration}`;
/** `shop|{world_seed}|{vendor_id}|{stock_day}|{slot}` */
export const shopKey = (worldSeed: string | number, vendorId: string, stockDay: number, slot: number): string =>
  `shop|${worldSeed}|${vendorId}|${stockDay}|${slot}`;
/** `npcfoal|{save_seed}|{stallion_uid}|{booking_index}` */
export const npcFoalKey = (saveSeed: string | number, stallionUid: string, bookingIndex: number): string =>
  `npcfoal|${saveSeed}|${stallionUid}|${bookingIndex}`;
/** `legend|{world_seed}|{legend_id}|{slot}|{respawn_generation}` (our extension of the wild key for §h.11 legends). */
export const legendKey = (worldSeed: string | number, legendId: string, slot: number, respawnGeneration: number): string =>
  `legend|${worldSeed}|${legendId}|${slot}|${respawnGeneration}`;
