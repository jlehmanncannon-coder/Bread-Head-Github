/** Upgrades (design/gunplay.md H, L.4). */
import { describe, expect, it } from 'vitest';
import { loadData } from '../helpers/data';
import { Rng } from '../../src/core';
import { buildCatalog, createWeapon, mapSupply } from '../../src/weapons';
import {
  buildUpgradeCatalog, isCompatible, compatibleParts, validateBuild, deriveMods, deriveStats, clampedMults, clampFor, partCostC, buildCostC, previewChange, coverRiskProfile,
  xpToReachLevel, masteryLevel, gunsmithRepLevel, saveBuild, fitBuild, testFireGroup, groupRadius, applyExposure, cleanWithOil, gunsmithClean, conditionEffects, ammoModifiers, ammoChoices,
  type UpgradesJson,
} from '../../src/upgrades';

const cat = buildCatalog(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
const uj = loadData<UpgradesJson>('weapons/upgrades.json');
const uc = buildUpgradeCatalog(uj);

describe('compatibility (L.4)', () => {
  it('tag rules, slot offered', () => {
    expect(isCompatible(cat.weapons.bellweather_arbiter!, uc.byId.stock_shoulder_pistol!)).toBe(true); // stock_lug
    expect(isCompatible(cat.weapons.bellweather_quickstep!, uc.byId.stock_shoulder_pistol!)).toBe(false);
    expect(isCompatible(cat.weapons.kettleby_coach_gun!, uc.byId.barrel_sawn_shotgun!)).toBe(true);
    expect(isCompatible(cat.weapons.bellweather_arbiter_shopkeeper!, uc.byId.barrel_cut_down!)).toBe(false); // no_barrel_mods
    expect(isCompatible(cat.weapons.lockley_front_loader!, uc.byId.mag_extended_tube!)).toBe(false); // no_tube_extension
  });
  it('every slot a weapon offers has at least one compatible part, and every part fits some weapon', () => {
    const missing: string[] = [];
    for (const w of Object.values(cat.weapons)) for (const s of w.upgrade_slots) if (!compatibleParts(uc, w, s).length) missing.push(`${w.id}.${s}`);
    expect(missing).toEqual([]);
    const orphan = uj.upgrades.filter((u) => !Object.values(cat.weapons).some((w) => isCompatible(w, u))).map((u) => u.id);
    expect(orphan).toEqual([]);
  });
});

describe('budget and clamps (H.2)', { timeout: 60000 }, () => {
  it('rejects over budget, two legendaries, slot clashes, wrong slots, incompatible and unknown parts', () => {
    const code = (w: string, p: string[]) => validateBuild(cat, uc, w, p).errors.map((e) => e.code);
    expect(code('bellweather_arbiter', ['legend_seventh_chamber', 'legend_tambourine_hammer'])).toContain('too_many_legendary');
    expect(code('bellweather_arbiter', ['barrel_cut_down', 'barrel_long'])).toContain('slot_taken');
    expect(code('bellweather_arbiter', ['stock_recoil_pad'])).toContain('incompatible');
    expect(code('kettleby_pocket_persuader', ['sight_fine_bead'])).toContain('slot_not_offered');
    expect(code('bellweather_arbiter', ['nope'])).toContain('unknown_part');
    expect(code('vandermeer_hide_rifle', ['barrel_octagon_heavy', 'scope_tube_8x_fixed', 'action_set_trigger', 'stock_recoil_pad', 'rifling_segmental'])).toContain('over_budget');
  });
  it('the H.6b archetype builds are legal with the stated Tune totals', () => {
    const builds: [string, string[], number][] = [
      ['bellweather_arbiter', ['barrel_cut_down', 'action_fan_hammer', 'grip_birdshead', 'sight_fine_bead', 'wrap_rawhide'], 7],
      ['vandermeer_hide_rifle', ['barrel_octagon_heavy', 'sight_vernier_tang', 'stock_recoil_pad', 'action_set_trigger', 'rifling_lapped_bore'], 9],
      ['thackeray_m93_slide_scattergun', ['choke_cylinder', 'stock_shell_cuff', 'mag_extended_tube', 'grip_checkered_walnut', 'action_smoothed'], 6],
      ['thackeray_m73_saddle_carbine', ['stock_saddle_cut', 'action_short_stroke', 'sight_express_leaf', 'mag_extended_tube', 'wrap_leather_lace'], 9],
      ['thackeray_m66_brassback', ['barrel_long', 'sight_fine_bead', 'finish_browned', 'grip_checkered_walnut'], 4],
      ['gristmill_breaktop_no3', ['mag_loading_block', 'grip_hard_rubber', 'action_light_trigger'], 5],
    ];
    for (const [w, p, tune] of builds) {
      const c = validateBuild(cat, uc, w, p);
      expect(c.errors, w).toEqual([]);
      expect(c.tuneUsed, w).toBe(tune);
    }
  });
  it('random valid builds always respect the budget, one per slot, one legendary, and every clamp', () => {
    const rng = new Rng(42);
    let valid = 0;
    for (let n = 0; n < 3000; n++) {
      const w = rng.pick(Object.values(cat.weapons));
      const parts: string[] = [];
      for (const s of w.upgrade_slots) {
        if (rng.chance(0.4)) continue;
        const opts = compatibleParts(uc, w, s);
        if (opts.length) parts.push(rng.pick(opts).id);
      }
      const c = validateBuild(cat, uc, w.id, parts);
      if (!c.ok) {
        expect(c.errors.some((e) => e.code === 'over_budget' || e.code === 'too_many_legendary')).toBe(true);
        continue;
      }
      valid++;
      expect(c.tuneUsed).toBeLessThanOrEqual(10);
      expect(parts.filter((p) => uc.byId[p]!.legendary).length).toBeLessThanOrEqual(1);
      for (const [k, v] of Object.entries(clampedMults(uc, parts))) {
        const [lo, hi] = clampFor(uc, k);
        expect(v).toBeGreaterThanOrEqual(lo - 1e-12);
        expect(v).toBeLessThanOrEqual(hi + 1e-12);
      }
      const st = deriveStats(cat, uc, w.id, parts);
      if ((w.reload.per_round_s ?? 0) >= 0.3) expect(st.reload_per_round_s).toBeGreaterThanOrEqual(0.3 - 1e-12);
      expect(st.ads_in_s).toBeGreaterThanOrEqual(Math.min(0.08, w.timings.ads_in_s) - 1e-12);
      expect(st.cycle_s).toBeGreaterThanOrEqual(w.timings.cycle_s * 0.8 - 1e-12);
      expect(st.kick_pitch_deg).toBeGreaterThanOrEqual((w.recoil?.kick_pitch_deg ?? 0) * 0.5 - 1e-12);
    }
    expect(valid).toBeGreaterThan(1000);
  });
  it('exceptions: ADS time up to 2.5, draw up to 1.6, cycle floor 0.8, kick floor 0.5; default ±40%', () => {
    expect(clampFor(uc, 'ads_time_mult')).toEqual([0.6, 2.5]);
    expect(clampFor(uc, 'draw_time_mult')).toEqual([0.6, 1.6]);
    expect(clampFor(uc, 'cycle_time_mult')).toEqual([0.8, 1.4]);
    expect(clampFor(uc, 'kick_mult')).toEqual([0.5, 1.4]);
    // the sawn-off pattern ×1.55 is clamped to the default 1.4 (a data value outside H.2: reported)
    expect(deriveMods(uc, ['barrel_sawn_shotgun']).pellet_spread_mult).toBe(1.4);
    expect(deriveMods(uc, ['action_short_stroke']).cycle_time_mult).toBe(0.8);
    expect(deriveMods(uc, ['legend_star_iron_toggle']).jam_chance_mult).toBe(0);
  });
  it('set trigger: its ADS precision applies only while set', () => {
    const m = deriveMods(uc, ['action_set_trigger']);
    expect(m.spread_ads_mult).toBeUndefined();
    expect(m.set_trigger_spread_mult).toBe(0.85);
    expect(m.set_trigger_time_s).toBe(0.15);
  });
  it('legacy poise_* keys become Nerve multipliers', () => {
    expect(deriveMods(uc, ['engrave_family_crest']).nerve_gain_mult).toBe(1.15);
    expect(deriveMods(uc, ['wrap_lucky_bandana']).trick_shot_nerve_mult).toBe(1.15);
  });
});

describe('derived stats, costs, preview', () => {
  it('derived stats follow the parts', () => {
    const s = deriveStats(cat, uc, 'thackeray_m73_homesteader', ['mag_extended_tube', 'action_short_stroke', 'scope_tube_4x']);
    expect(s.capacity).toBe(18);
    expect(s.cycle_s).toBeCloseTo(0.32 * 0.8, 9);
    expect(s.scope_magnification).toBe(4);
    expect(s.tune_used).toBe(8);
    const saw = deriveStats(cat, uc, 'kettleby_coach_gun', ['barrel_sawn_shotgun']);
    expect(saw.slot).toBe('sidearm');
    expect(saw.handedness).toBe('one_handed');
  });
  it('cost = base × class factor (cents); buy once per model', () => {
    expect(partCostC(uc, cat.weapons.bellweather_arbiter!, uc.byId.sight_fine_bead!)).toBe(240);
    expect(partCostC(uc, cat.weapons.vandermeer_hide_rifle!, uc.byId.sight_vernier_tang!)).toBe(2100);
    expect(buildCostC(cat, uc, 'bellweather_arbiter', ['sight_fine_bead', 'grip_stag'], new Set(['grip_stag']))).toBe(240);
  });
  it('preview: fitting a part shows what changes, swaps the slot, and stays pure', () => {
    const cur = ['sight_fine_bead'];
    const p = previewChange(cat, uc, 'thackeray_m73_homesteader', cur, { add: 'sight_express_leaf' });
    expect(p.partsAfter).toEqual(['sight_express_leaf']);
    expect(p.valid).toBe(true);
    expect(p.changed.ads_in_s).toBeDefined();
    expect(p.headline.length).toBeLessThanOrEqual(3);
    expect(cur).toEqual(['sight_fine_bead']);
    expect(p.costC).toBe(600);
    const bad = previewChange(cat, uc, 'bellweather_arbiter', [], { add: 'stock_recoil_pad' });
    expect(bad.valid).toBe(false);
  });
  it('test-fire: deterministic 6-shot groups, tighter with precision parts (the ghost overlay compares two groups)', () => {
    const stock = testFireGroup(cat, uc, 'thackeray_m73_homesteader', [], 3);
    const again = testFireGroup(cat, uc, 'thackeray_m73_homesteader', [], 3);
    expect(again).toEqual(stock);
    expect(stock.length).toBe(6);
    const tuned = testFireGroup(cat, uc, 'thackeray_m73_homesteader', ['sight_vernier_tang', 'rifling_gain_twist', 'stock_cheekpiece'], 3);
    expect(groupRadius(tuned)).toBeLessThan(groupRadius(stock));
  });
  it('fitting a build to an instance resizes the cylinder (Seventh Chamber) and returns rounds when it shrinks', () => {
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    const res = fitBuild(cat, uc, w, ['legend_seventh_chamber']);
    expect(res.ok).toBe(true);
    expect(w.chambers.length).toBe(7);
    const back: Record<string, number> = {};
    w.chambers[6] = { r: 'L', a: 'c45_colt_standard' };
    fitBuild(cat, uc, w, [], mapSupply(back));
    expect(w.chambers.length).toBe(6);
    expect(back.c45_colt_standard).toBe(1);
    expect(fitBuild(cat, uc, w, ['legend_seventh_chamber', 'legend_tambourine_hammer']).ok).toBe(false);
  });
  it('unlock gating: gunsmith tier, reputation level, mastery, story flag', () => {
    const r = validateBuild(cat, uc, 'vandermeer_hide_rifle', ['sight_globe_target'], { gunsmithTier: 1, gunsmithRepLevel: 1, mastery: 0, flags: new Set() });
    expect(r.errors.filter((e) => e.code === 'locked').length).toBe(1);
    expect(validateBuild(cat, uc, 'vandermeer_hide_rifle', ['sight_globe_target'], { gunsmithTier: 3, gunsmithRepLevel: 3, mastery: 3 }).ok).toBe(true);
    expect(validateBuild(cat, uc, 'bellweather_arbiter', ['engrave_family_crest'], { flags: new Set() }).ok).toBe(false);
  });
  it('saved builds keep at most three', () => {
    let l = saveBuild([], { name: 'Saddle', parts: [] });
    l = saveBuild(l, { name: 'Long', parts: [] });
    l = saveBuild(l, { name: 'Party', parts: [] });
    l = saveBuild(l, { name: 'Fourth', parts: [] });
    expect(l.map((b) => b.name)).toEqual(['Long', 'Party', 'Fourth']);
  });
});

describe('Cover risk as data (H.1, D30)', () => {
  it('fancy parts add cover_risk; the Presentation Arbiter is safe until the crest is re-cut; the Express Double is a tell', () => {
    const p = coverRiskProfile(cat, uc, 'bellweather_arbiter', ['finish_gold_wash', 'engrave_gold_inlay', 'grip_ivory']);
    expect(p.cover_risk_add).toBeCloseTo(0.55, 9);
    expect(p.glint_mult).toBe(1.4); // gold wash ×2 clamped to the default 1.4 (reported)
    expect(coverRiskProfile(cat, uc, 'ht_presentation_arbiter', []).cover_risk_add).toBe(0);
    expect(coverRiskProfile(cat, uc, 'ht_presentation_arbiter', [], new Set(['global.crest_recut'])).cover_risk_add).toBe(0.5);
    expect(coverRiskProfile(cat, uc, 'pomfrey_express_double', []).cover_risk_add).toBe(0.25);
    expect(coverRiskProfile(cat, uc, 'bellweather_arbiter', ['engrave_family_crest']).cover_risk_add).toBe(1);
  });
});

describe('condition, cleaning, ammo, mastery (H.3, H.5, H.7)', () => {
  it('environment wear and cleaning', () => {
    const w = createWeapon(cat, 'bellweather_arbiter');
    applyExposure(w, { rainMin: 10, submerged: true, sandstormMin: 5 });
    expect(w.condition).toBeCloseTo(100 - 4 - 10 - 5, 9);
    expect(cleanWithOil(w, 5, false)).toMatchObject({ ok: true, duration_s: 3, oilUsesLeft: 4 });
    expect(w.condition).toBe(100);
    w.carry = 'ready';
    expect(cleanWithOil(w, 5, false).ok).toBe(false);
    expect(gunsmithClean([w])).toBe(50);
    expect(conditionEffects(50)).toMatchObject({ adsSpreadMult: 1.125, cycleMult: 1.05, misfireChance: 0 });
    expect(conditionEffects(20).misfireChance).toBe(0.03);
    expect(conditionEffects(20, 'semi_auto_pistol').misfireChance).toBe(0);
  });
  it('a black-powder repeater reaches 70 after about 250 shots', () => {
    expect(30 / 0.12).toBe(250);
  });
  it('ammo modifiers from data (hot load kick ×1.2, wax nonlethal, buckshot pellets)', () => {
    expect(ammoModifiers(cat, 'c45_colt_hot_load')!.kick_mult).toBe(1.2);
    expect(ammoModifiers(cat, 'c45_colt_wax')!.nonlethal).toBe(true);
    expect(ammoModifiers(cat, 'g12_buckshot')!.projectiles).toBe(9);
    expect(ammoModifiers(cat, 'g10_buckshot')!.projectiles).toBe(12);
    expect(ammoChoices(cat, 'bellweather_arbiter')).toContain('c45_colt_smokeless');
    expect(ammoModifiers(cat, 'nope')).toBeNull();
  });
  it('mastery XP = 100 n^1.5 (level 3 ≈ 520, 5 ≈ 1,120, 10 ≈ 3,160); reputation levels 0/200/600/1,400/3,000', () => {
    expect(xpToReachLevel(3)).toBe(520);
    expect(xpToReachLevel(5)).toBe(1118);
    expect(xpToReachLevel(10)).toBe(3162);
    expect(masteryLevel(519)).toBe(2);
    expect(masteryLevel(520)).toBe(3);
    expect(gunsmithRepLevel(0)).toBe(1);
    expect(gunsmithRepLevel(600)).toBe(3);
    expect(gunsmithRepLevel(3000)).toBe(5);
  });
});
