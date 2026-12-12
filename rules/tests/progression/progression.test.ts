import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  addStanding, advanceFeats, attachProgression, capBonuses, chapterUnlocks, createProgression, decayStanding, FEAT_RULES, featReward,
  fibPlausibilityBonus, hasUnlock, habitRank, listUnlocks, lockpickTimeMult, noteDecencyBand, peltFloor, recordActivity, roughDailyCap,
  standingEffects, standingOf, struggleStrength, tillRobberySeconds,
} from '../../src/progression';
import { loadData } from '../helpers/data';

const data = loadData('systems/progression.json');
const honor = loadData('systems/honor.json');

describe('Habits (15.1)', () => {
  it('ranks at the data thresholds', () => {
    expect(habitRank(data, 'hide', 4.99)).toBe(0);
    expect(habitRank(data, 'hide', 5)).toBe(1);
    expect(habitRank(data, 'hide', 15)).toBe(2);
    expect(habitRank(data, 'hide', 35)).toBe(3);
    expect(habitRank(data, 'cool_head', 100)).toBe(3);
  });
  it('Hide counts damage survived /100 HP plus meals; pool caps reach 180 / 150 / 150 at full ranks', () => {
    const s = createProgression();
    for (let i = 0; i < 4; i++) recordActivity(data, s, { type: 'meal_eaten' });
    recordActivity(data, s, { type: 'damage_survived', hp: 100 });
    expect(s.ranks.hide).toBe(1);
    expect(capBonuses(data, s).health).toBe(10);
    recordActivity(data, s, { type: 'damage_survived', hp: 3000 });
    for (let i = 0; i < 25; i++) recordActivity(data, s, { type: 'sprint_m', m: 1000 });
    for (let i = 0; i < 100; i++) recordActivity(data, s, { type: 'focus_used' });
    const caps = capBonuses(data, s);
    expect({ h: 150 + caps.health, st: 100 + caps.stamina, nv: 100 + caps.nerve }).toEqual({ h: data.pool_caps_at_full_ranks.health, st: data.pool_caps_at_full_ranks.stamina, nv: data.pool_caps_at_full_ranks.nerve });
  });
  it('Lungs: sprint km + swim km x3', () => {
    const s = createProgression();
    recordActivity(data, s, { type: 'swim_m', m: 1000 });
    expect(s.habits.lungs).toBe(3);
    expect(s.ranks.lungs).toBe(1);
  });
  it('rank rewards are queryable facts and convenience reads', () => {
    const s = createProgression();
    for (let i = 0; i < 40; i++) recordActivity(data, s, { type: 'lockpick' });
    for (let i = 0; i < 10; i++) recordActivity(data, s, { type: 'animal_skinned', species: 'deer', size: 'medium', quality: 2 });
    for (let i = 0; i < 30; i++) recordActivity(data, s, { type: 'fib_success' });
    for (let i = 0; i < 8; i++) recordActivity(data, s, { type: 'agency_escape', kind: 'encounter' });
    for (let i = 0; i < 10; i++) recordActivity(data, s, { type: 'rough_act_in_camp' });
    expect(lockpickTimeMult(s)).toBe(0.5);
    expect(tillRobberySeconds(s)).toBe(4);
    expect(peltFloor(s)).toBe(2);
    expect(fibPlausibilityBonus(s)).toBe(0.1);
    expect(struggleStrength(s)).toBe(-11);
    expect(roughDailyCap(s)).toBe(-14);
    expect(hasUnlock(data, s, 'habit:trail_sense:pelt_floor_2star')).toBe(true);
    expect(hasUnlock(data, s, 'habit:trail_sense:tracks_visible_30m')).toBe(false);
  });
  it('no grind: every threshold is modest (<= 100 uses; most rank 2 by mid-game)', () => {
    for (const h of data.habits) {
      expect(h.ranks_at.length).toBe(3);
      expect(Math.max(...h.ranks_at)).toBeLessThanOrEqual(100);
    }
    for (const r of Object.values(FEAT_RULES)) if (r.key !== 'table_laundered_c') expect(r.target).toBeLessThanOrEqual(12);
  });
  it('emits skill_unlocked once per rank', () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('skill_unlocked', (e) => seen.push(`${e.habit}:${e.rank}`));
    const s = createProgression();
    recordActivity(data, s, { type: 'damage_survived', hp: 1500 }, { bus });
    expect(seen).toEqual(['hide:1', 'hide:2']);
  });
});

describe('Feats (15.2)', () => {
  it('every Feat in the data has a rule; 38 feats in 12 categories', () => {
    expect(data.feats.length).toBe(38);
    expect(new Set(data.feats.map((f: { category: string }) => f.category)).size).toBe(12);
    for (const f of data.feats) expect(FEAT_RULES[f.id]).toBeTruthy();
    for (const r of Object.values(FEAT_RULES)) expect(data.feat_reward_types).toContain(r.reward_type);
  });
  it('progress and completion with events; shared keys (Return to Sender 1/5/10)', () => {
    const bus = new EventBus();
    const done: string[] = [];
    let progressed = 0;
    bus.on('challenge_completed', (e) => done.push(e.feat));
    bus.on('challenge_progressed', () => progressed++);
    const s = createProgression();
    for (let i = 0; i < 5; i++) advanceFeats(data, s, 'return_to_sender', 1, undefined, { bus });
    expect(done).toEqual(['return_to_sender_1', 'return_to_sender_5']);
    expect(s.feats.return_to_sender_10!.progress).toBe(5);
    expect(progressed).toBe(1 + 5 + 5);
    expect(s.unlocks).toContain(featReward('return_to_sender_5'));
  });
  it('distinct-count feats and implicit feats from ordinary activity', () => {
    const s = createProgression();
    for (const size of ['small', 'small', 'medium', 'large'] as const) recordActivity(data, s, { type: 'animal_skinned', species: 'x', size, quality: 3 });
    expect(s.feats.three_star_pelt_each_size!.done).toBe(true);
    recordActivity(data, s, { type: 'bounty_delivered', region: 'the_scorch', alive: true, gimmick: 'a_mime' });
    expect(s.feats.deliver_the_mime!.done).toBe(true);
    expect(standingOf(s, 'the_scorch')).toBe(5);
    recordActivity(data, s, { type: 'robbery', kind: 'train', ht: true });
    expect(s.feats.rob_ht_train!.done).toBe(true);
    for (let i = 0; i < 3; i++) recordActivity(data, s, { type: 'feat', key: 'faro_beat_bank_night', tag: 'night1' });
    expect(s.feats.beat_the_bank_three_nights!.progress).toBe(1);
  });
  it('the bus wiring: progression_activity, camp_upgraded, gunplay.gilded_hour_start', () => {
    const bus = new EventBus();
    const s = createProgression();
    const off = attachProgression(bus, data, s);
    bus.emit('progression_activity', { type: 'brawl_won' });
    bus.emit('gunplay.gilded_hour_start', { tier: 1, world_scale: 0.3 });
    for (const u of ['a', 'b', 'a']) bus.emit('camp_upgraded', { upgrade: u, tier: 1, cost_c: 100 });
    expect(s.habits.brawler).toBe(1);
    expect(s.habits.cool_head).toBe(1);
    expect(s.feats.all_upgrades_tier1!.progress).toBe(2);
    off();
    bus.emit('progression_activity', { type: 'brawl_won' });
    expect(s.habits.brawler).toBe(1);
  });
});

describe('Regional Standing (15.4)', () => {
  it('+2 lawful job / help, +5 bounty, -5 crime severity >= 3; clamp -100..100; heals 1/day', () => {
    const s = createProgression();
    recordActivity(data, s, { type: 'lawful_job', region: 'big_lonesome' });
    recordActivity(data, s, { type: 'help_encounter', region: 'big_lonesome' });
    recordActivity(data, s, { type: 'crime', region: 'big_lonesome', severity: 2 });
    expect(standingOf(s, 'big_lonesome')).toBe(4);
    recordActivity(data, s, { type: 'crime', region: 'big_lonesome', severity: 3 });
    expect(standingOf(s, 'big_lonesome')).toBe(-1);
    addStanding(data, s, 'the_scorch', 500);
    expect(standingOf(s, 'the_scorch')).toBe(100);
    decayStanding(data, s, 10);
    expect(standingOf(s, 'the_scorch')).toBe(90);
    expect(standingOf(s, 'big_lonesome')).toBe(0);
    expect(standingEffects(data, 100)).toEqual({ palaver: 20, shop_discount: 0.05, unique_jobs: true });
    expect(standingEffects(data, -50)).toMatchObject({ palaver: -10, shop_discount: -0.025, unique_jobs: false });
  });
});

describe('unlocks as facts', () => {
  it('chapter unlocks (15.3): Wire Home tiers 1/2/3 at Ch1/2/4; legends 2, 4, all from Ch4; relocation and banks Ch3; Gilded Limited Ch4', () => {
    expect(chapterUnlocks(data, 1)).toEqual({ wire_home_tiers: 1, legends_available: 0, camp_relocation: false, small_banks: false, gilded_limited: false });
    expect(chapterUnlocks(data, 3)).toMatchObject({ wire_home_tiers: 2, legends_available: 4, camp_relocation: true, small_banks: true });
    expect(chapterUnlocks(data, 4)).toMatchObject({ wire_home_tiers: 3, legends_available: 'all', gilded_limited: true });
  });
  it('Decency band 7 and band 1 unlock outfits and perks (honor.json) and keep them', () => {
    const s = createProgression();
    expect(noteDecencyBand(s, 7, honor.effects.unlocks)).toEqual(honor.effects.unlocks.band7);
    expect(noteDecencyBand(s, 7, honor.effects.unlocks)).toEqual([]);
    noteDecencyBand(s, 4, honor.effects.unlocks);
    expect(listUnlocks(data, s, 3)).toEqual(expect.arrayContaining(['perk_benefit_of_doubt', 'chapter:camp_relocation']));
    expect(hasUnlock(data, s, 'outfit_white_hat')).toBe(true);
  });
  it('state survives a JSON round trip', () => {
    const s = createProgression();
    recordActivity(data, s, { type: 'animal_skinned', species: 'rabbit', size: 'small', quality: 3 });
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
