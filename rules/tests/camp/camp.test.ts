import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  buyUpgrade, campDailyTick, campFacts, campSites, claimFree, companionOffers, completeCompanionActivity, contribute, createCamp, doChore,
  duesExpected, moveCamp, nextUpgradeCost, noteKnownTake, receiveKitty, resolveCampEvent, setCampSuspended, spiritsBand, spiritsEffects,
} from '../../src/camp';
import { createInventory, createWallet } from '../../src/inventory';
import { loadData } from '../helpers/data';

const data = loadData('systems/economy.json').camp;
const world = loadData('world/world.json');
const quiet = { members: ['a', 'b'], region_tier: 0, region_trail: 0 };

describe('Spirits (12.1)', () => {
  it('start 55; decays 4 per game day; bands >= 70 high, < 40 low', () => {
    const c = createCamp(data, 'big_lonesome');
    expect(c.spirits).toBe(55);
    campDailyTick(data, c, 1, quiet, 1);
    expect(c.spirits).toBe(51);
    expect(spiritsBand(data, c)).toBe('normal');
    c.spirits = 70;
    expect(spiritsEffects(data, c)).toMatchObject({ band: 'high', companion_offers_mult: 1.5, party_gossip_mult: 1.6 });
    c.spirits = 39;
    expect(spiritsEffects(data, c)).toMatchObject({ band: 'low', hunch_gain_mult: 1.1, members_bicker: true });
  });
  it('chores: +2 each, max +10 per day, +1 fondness for whoever asked; the cap resets daily', () => {
    const c = createCamp(data, 'big_lonesome');
    let gained = 0;
    for (let i = 0; i < 7; i++) gained += doChore(data, c, 'chop_wood').spirits;
    expect(gained).toBe(10);
    expect(doChore(data, c, 'haul_water', 'chr_a').effects).toEqual([{ kind: 'loyalty', member: 'chr_a', delta: 1 }]);
    expect(doChore(data, c, 'nap').ok).toBe(false);
    campDailyTick(data, c, 1, quiet, 1);
    expect(doChore(data, c, 'chop_wood').spirits).toBe(2);
  });
});

describe('the Kitty (12.2)', () => {
  it('contributions come from cash, are logged, refuse Fresh Notes, and emit contribution_made', () => {
    const bus = new EventBus();
    const seen: number[] = [];
    bus.on('contribution_made', (e) => seen.push(e.amount_c));
    const c = createCamp(data, 'big_lonesome');
    const inv = createInventory(10000);
    expect(contribute(c, inv, 2000, [], { bus }).ok).toBe(true);
    expect(c.kitty_c).toBe(2000);
    expect(inv.wallet.cash_c).toBe(8000);
    expect(inv.wallet.ledger.at(-1)!.reason).toBe('kitty:contribution');
    expect(c.kitty_ledger.at(-1)).toMatchObject({ delta_c: 2000, balance_c: 2000, reason: 'contribution' });
    expect(contribute(c, inv, 100, [], {}, 'notes').reason).toBe('fresh_notes_refused');
    expect(contribute(c, inv, 99999, []).reason).toBe('cannot_afford');
    expect(seen).toEqual([2000]);
  });
  it('excess over 1.2 x Known Take since the last gift: each member present +min(15, excess/$10) Hunch', () => {
    const c = createCamp(data, 'big_lonesome');
    const inv = createInventory(100000);
    noteKnownTake(c, 10000);
    expect(contribute(c, inv, 12000, ['a']).excess_c).toBe(0);
    const r = contribute(c, inv, 5000, ['a', 'b']);
    expect(r.excess_c).toBe(5000);
    expect(r.effects).toEqual([
      { kind: 'hunch', member: 'a', delta: 5, reason: 'kitty_excess' },
      { kind: 'hunch', member: 'b', delta: 5, reason: 'kitty_excess' },
      { kind: 'custom', type: 'gossip', data: { delta: 5, reason: 'kitty_excess' } },
    ]);
    expect(contribute(c, inv, 50000, ['a']).effects[0]).toMatchObject({ delta: 15 });
  });
  it('weekly dues: 10% of the week\'s Known Take; met +5 Spirits and +1 fondness each; missed -8', () => {
    const c = createCamp(data, 'big_lonesome');
    const inv = createInventory(100000);
    noteKnownTake(c, 20000);
    expect(duesExpected(data, c)).toBe(2000);
    contribute(c, inv, 2000, []);
    const r = campDailyTick(data, c, 7, quiet, 1);
    expect(r.dues).toEqual({ expected_c: 2000, paid_c: 2000, met: true });
    expect(r.effects).toEqual(expect.arrayContaining([{ kind: 'loyalty', member: 'a', delta: 1 }]));
    const d = createCamp(data, 'big_lonesome');
    noteKnownTake(d, 20000);
    const before = d.spirits;
    const r2 = campDailyTick(data, d, 7, quiet, 1);
    expect(r2.dues!.met).toBe(false);
    expect(d.spirits).toBeLessThanOrEqual(before - 7 * 4 - 8 + 10); // decay, the -8, and any ambient party
  });
});

describe('upgrades (12.3)', () => {
  it('tier costs match the 12.3 table ($3,670 in all: the doc total row of about 2,800 dollars is wrong, reported); buying spends the Kitty, +3 Spirits, emits camp_upgraded', () => {
    const total = data.upgrades.reduce((a: number, u: { tiers_c: number[] }) => a + u.tiers_c.reduce((x, y) => x + y, 0), 0);
    expect(total).toBe(367000);
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('camp_upgraded', (e) => seen.push(`${e.upgrade}:${e.tier}:${e.cost_c}`));
    const c = createCamp(data, 'big_lonesome');
    expect(buyUpgrade(data, c, 'provisions').reason).toBe('kitty_short');
    receiveKitty(c, 60000, 'gang_job');
    expect(buyUpgrade(data, c, 'provisions', {}, { bus })).toMatchObject({ ok: true, cost_c: 15000, tier: 1 });
    expect(c.spirits).toBe(58);
    expect(nextUpgradeCost(data, c, 'provisions')).toBe(35000);
    expect(nextUpgradeCost(data, c, 'provisions', true)).toBe(33250);
    const r = buyUpgrade(data, c, 'provisions', { balanceBooks: true, memberLooking: 'chr_v' }, { bus });
    expect(r.cost_c).toBe(33250);
    expect(r.effects[0]).toMatchObject({ kind: 'custom', type: 'cover_deed' });
    expect(buyUpgrade(data, c, 'provisions').reason).toBe('maxed');
    expect(seen).toEqual(['provisions:1:15000', 'provisions:2:33250']);
    expect(c.kitty_c).toBe(60000 - 15000 - 33250);
  });
  it('what upgrades unlock, as facts; daily allowances', () => {
    const c = createCamp(data, 'big_lonesome');
    receiveKitty(c, 1000000, 'x');
    expect(claimFree(data, c, 'stew')).toBe(false);
    for (const id of ['provisions', 'medicine_chest', 'medicine_chest', 'cot_tent_wagon', 'cot_tent_wagon', 'cot_tent_wagon', 'lookout_post', 'map_table', 'dog_house', 'ammo_crate', 'music_games_box']) buyUpgrade(data, c, id);
    const f = campFacts(data, c);
    expect(f).toMatchObject({ free_stew: true, free_coffee: true, bacon_and_beans: false, free_tonics_per_day: 4, stash_slots: 40, satchel_search_chance_cut: 0.3, lookout_alert_m: 400, camp_region_trail_decay_mult: 1.5, fast_travel_per_day: 1, dog_barks_at_agents_m: 200, dominoes_and_cards: true });
    campDailyTick(data, c, 1, quiet, 1);
    let tonics = 0;
    while (claimFree(data, c, 'tonic')) tonics++;
    expect(tonics).toBe(4);
    expect(claimFree(data, c, 'ammo_refill')).toBe(true);
    expect(claimFree(data, c, 'ammo_refill')).toBe(false);
  });
});

describe('camp events (12.5) and the daily tick', () => {
  it('triggered events: lawmen at Tier >= 2, newspaper, birthday; poker weekly; tinker weekly', () => {
    const c = createCamp(data, 'big_lonesome');
    const r = campDailyTick(data, c, 1, { ...quiet, region_tier: 2, newspaper: true, birthday: 'chr_a' }, 1);
    expect(r.events).toEqual(expect.arrayContaining(['lawmen_nearby', 'newspaper_day', 'birthday']));
    const w = campDailyTick(data, c, 8, quiet, 1);
    expect(w.events).toEqual(expect.arrayContaining(['poker_night', 'visiting_tinker']));
  });
  it('close call: Trail >= 80 for 3 days, Spirits -10, move within 2 days or a raid', () => {
    const c = createCamp(data, 'big_lonesome');
    const hot = { ...quiet, region_trail: 85 };
    expect(campDailyTick(data, c, 2, hot, 1).events).not.toContain('agency_close_call');
    expect(campDailyTick(data, c, 3, hot, 1).events).toContain('agency_close_call');
    expect(c.forced_move_by).toBe(5);
    const raid = campDailyTick(data, c, 6, quiet, 1);
    expect(raid.events).toContain('agency_raid');
    expect(raid.effects).toEqual(expect.arrayContaining([{ kind: 'custom', type: 'agency_raid', data: { region: 'big_lonesome' } }]));
  });
  it('low Spirits brings arguments, high Spirits sing-alongs; events are deterministic per seed', () => {
    const run = (spirits: number, seed: number) => {
      const c = createCamp(data, 'big_lonesome');
      const seen: string[] = [];
      for (let d = 1; d <= 60; d++) {
        c.spirits = spirits + 4;
        seen.push(...campDailyTick(data, c, d, { ...quiet, members: ['a', 'b', 'c'] }, seed).events);
      }
      return seen;
    };
    expect(run(20, 1)).toContain('argument');
    expect(run(20, 1)).not.toContain('sing_along');
    expect(run(80, 1)).toContain('sing_along');
    expect(run(80, 1)).not.toContain('argument');
    expect(run(80, 1)).toEqual(run(80, 1));
  });
  it('choices: join the sing-along Nerve +20; adopt the stray Spirits +5', () => {
    const c = createCamp(data, 'big_lonesome');
    expect(resolveCampEvent(data, c, 'sing_along', 'join')).toEqual([{ kind: 'nerve', delta: 20 }]);
    resolveCampEvent(data, c, 'stray_animal', 'adopt');
    expect(c.spirits).toBe(60);
  });
  it('companion activities: offers scale with Spirits; finishing one is +5 fondness', () => {
    const c = createCamp(data, 'big_lonesome');
    const members = ['a', 'b', 'c', 'd', 'e', 'f'];
    c.spirits = 80;
    const high = companionOffers(data, c, members, 1).length;
    c.spirits = 20;
    const low = companionOffers(data, c, members, 1).length;
    expect(high).toBeGreaterThan(low);
    expect(completeCompanionActivity(data, 'a')).toEqual([{ kind: 'loyalty', member: 'a', delta: 5 }]);
  });
});

describe('moving camp (12.7)', () => {
  it('player moves from Ch3 for $150 from the Kitty, only to gang_camp_candidate sites; story moves are free; Trail resets', () => {
    const c = createCamp(data, 'big_lonesome');
    const sites = campSites(world, 'the_scorch');
    expect(sites.length).toBeGreaterThan(0);
    expect(moveCamp(data, c, { region: 'the_scorch', site: sites[0]! }, { chapter: 2 }).reason).toBe('too_early');
    expect(moveCamp(data, c, { region: 'the_scorch', site: sites[0]! }, { chapter: 3 }).reason).toBe('kitty_short');
    receiveKitty(c, 20000, 'x');
    expect(moveCamp(data, c, { region: 'the_scorch', site: 'nope' }, { chapter: 3, sites }).reason).toBe('not_a_camp_site');
    expect(moveCamp(data, c, { region: 'mudcat_bayou', site: null }, { chapter: 3, allowedRegions: ['the_scorch'] }).reason).toBe('region_not_allowed');
    const r = moveCamp(data, c, { region: 'the_scorch', site: sites[0]! }, { chapter: 3, sites });
    expect(r).toMatchObject({ ok: true, cost_c: 15000, effects: [{ kind: 'custom', type: 'trail_reset', data: { region: 'the_scorch' } }] });
    expect(c.kitty_c).toBe(5000);
    expect(moveCamp(data, c, { region: 'the_whisperpines', site: null }, { chapter: 4, story: true }).cost_c).toBe(0);
    expect(campSites(world, 'big_lonesome').every((id: string) => world.pois.find((p: { id: string }) => p.id === id).tags.includes('gang_camp_candidate'))).toBe(true);
  });
  it('Chapter 6 exile: camp suspended (no ticks, no contributions, no upgrades), kept intact', () => {
    const c = createCamp(data, 'big_lonesome');
    receiveKitty(c, 50000, 'x');
    setCampSuspended(c, true, 10);
    const s = c.spirits;
    expect(campDailyTick(data, c, 20, quiet, 1).events).toEqual([]);
    expect(c.spirits).toBe(s);
    expect(contribute(c, createInventory(1000), 100, []).reason).toBe('no_camp');
    expect(buyUpgrade(data, c, 'dog_house').reason).toBe('no_camp');
    setCampSuspended(c, false, 20);
    expect(buyUpgrade(data, c, 'dog_house').ok).toBe(true);
  });
  it('kitty is integer cents and never negative; state survives a JSON round trip', () => {
    const c = createCamp(data, 'big_lonesome');
    expect(() => receiveKitty(c, 1.5, 'x')).toThrow();
    expect(() => receiveKitty(c, -1, 'x')).toThrow();
    campDailyTick(data, c, 9, quiet, 3);
    expect(JSON.parse(JSON.stringify(c))).toEqual(c);
    void createWallet;
  });
});
