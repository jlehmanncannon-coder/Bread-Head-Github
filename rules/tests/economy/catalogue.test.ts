import { describe, expect, it } from 'vitest';
import { loadData } from '../helpers/data';
import { rules } from './fixtures';
import { GUNSMITH_TIERS } from '../../src/economy';

const r = rules();
const exempt = new Set(r.cat.report.exemptFromStock.map((e) => e.id));

describe('catalogue covers every item source', () => {
  const check = (ids: string[], label: string) => {
    it(`${label}: every item has a positive integer price and appears in at least one shop's possible stock`, () => {
      const unpriced: string[] = [];
      const unstocked: string[] = [];
      for (const id of ids) {
        const d = r.cat.items[id];
        if (!d) {
          unpriced.push(`${id} (missing)`);
          continue;
        }
        if (!(Number.isInteger(d.base_price_c) && d.base_price_c > 0) && !exempt.has(id)) unpriced.push(id);
        if (!r.world.stockedAt[id]?.length && !exempt.has(id)) unstocked.push(id);
      }
      expect(unpriced).toEqual([]);
      expect(unstocked).toEqual([]);
    });
  };
  check(loadData('weapons/weapons.json').weapons.map((w: { id: string }) => w.id), 'weapons.json');
  check(loadData('weapons/ammo.json').ammo.map((w: { id: string }) => w.id), 'ammo.json');
  check(loadData('weapons/upgrades.json').upgrades.map((w: { id: string }) => w.id), 'upgrades.json');
  const tack = loadData('horses/tack.json');
  check(['saddles', 'stirrups', 'bridles', 'blankets', 'saddlebags', 'horseshoes'].flatMap((g) => tack[g].map((t: { id: string }) => `${t.id}`)), 'tack.json');
  const breeds = loadData('horses/breeds.json');
  check([...breeds.breeds, ...breeds.other_mounts].map((b: { id: string }) => `horse_${b.id}`), 'breeds.json');

  it('exemptions are few and each has a reason (legendary parts, the emplaced battery gun, barefoot, reward outfits, loot units, heirlooms)', () => {
    for (const e of r.cat.report.exemptFromStock) expect(e.why.length).toBeGreaterThan(5);
    const fromGunData = r.cat.report.exemptFromStock.filter((e) => ['weapons', 'upgrades', 'ammo', 'tack'].includes(r.cat.items[e.id]!.source));
    expect(fromGunData.map((e) => e.id).sort()).toEqual(
      ['crankworth_battery_gun', 'legend_convention_gavel', 'legend_hide_hunter_barrel', 'legend_plunkett_form_7b', 'legend_seventh_chamber', 'legend_star_iron_toggle', 'legend_tambourine_hammer', 'shoes_barefoot'].sort(),
    );
  });

  it('item interface fields (11.2) are on every record', () => {
    for (const d of Object.values(r.cat.items)) {
      expect(typeof d.item_id).toBe('string');
      expect(Array.isArray(d.shop_tags)).toBe(true);
      expect(['low', 'middle', 'upper']).toContain(d.class);
      expect(typeof d.legal).toBe('boolean');
      expect(typeof d.signet_eligible).toBe('boolean');
      expect(Number.isInteger(d.base_price_c)).toBe(true);
    }
  });

  it('price index rows become items at their index price', () => {
    expect(r.cat.items.beer_glass!.base_price_c).toBe(5);
    expect(r.cat.items.fine_dining!.base_price_c).toBe(300);
    expect(r.cat.items.tonic_fine!.base_price_c).toBe(250);
    expect(r.cat.items.dynamite_stick!.legal).toBe(false);
    expect(r.cat.items.pelt_bear!.base_price_c).toBe(1000);
    expect(r.cat.items.outfit_white_tie!.base_price_c).toBe(6000);
    expect(r.cat.reference.cowhand_day_wage).toBe(100);
  });
  it('weapon prices convert price_usd x 100', () => {
    expect(r.cat.items.bellweather_arbiter!.base_price_c).toBe(1700);
    expect(r.cat.items.c45_colt_standard!.base_price_c).toBe(110);
    expect(r.cat.items.c45_colt_standard!.rounds_per_box).toBe(50);
    expect(r.cat.items.barrel_cut_down!.base_price_c).toBe(400);
  });
  it('dynamite (blasting sticks) is fences-only', () => {
    for (const id of ['dynamite_stick', 'territory_blasting_stick', 'thrown_blasting_stick'])
      for (const s of r.world.stockedAt[id]!) expect(r.world.byId[s]!.type).toBe('fence');
  });
});

describe('shops in the world', () => {
  it('region ids are canonical (world.json) and every region has a fence', () => {
    for (const s of r.world.shops) expect(r.world.regions).toContain(s.region);
    for (const reg of r.world.regions) expect(r.world.shops.some((s) => s.type === 'fence' && s.region === reg)).toBe(true);
    expect(r.world.report.unknownRegions).toEqual([]);
  });
  it('doc-named towns get their shops; gunsmith tiers follow gunplay H.6', () => {
    for (const t of ['grand_terminus', 'humble_pie', 'pickaxe']) expect(r.world.byId[`${t}:jeweller`]).toBeTruthy();
    for (const t of ['grand_terminus', 'last_resort']) expect(r.world.byId[`${t}:costumer`]).toBeTruthy();
    for (const [t, tier] of Object.entries(GUNSMITH_TIERS)) expect(r.world.byId[`${t}:gunsmith`]!.tier).toBe(tier);
    expect(r.world.byId['grand_terminus:gunsmith']!.signet_eligible).toBe(true);
    expect(r.world.byId['mild_peril:fence']!.black_market).toBe(true);
  });
  it('a tier-1 gunsmith never stocks tier-2 items; listed shops only stock in their towns', () => {
    const t1 = r.world.byId['adequate:gunsmith']!;
    for (const id of t1.possible) {
      const g = r.cat.items[id]!.gate;
      if (g?.shops) expect(g.shops).toContain('adequate');
      else expect(g?.min_gunsmith_tier ?? 1).toBeLessThanOrEqual(1);
    }
    expect(r.world.stockedAt.ostrander_m93!.map((s) => r.world.byId[s]!.settlement).sort()).toEqual(['grand_terminus', 'mild_peril']);
  });
});
