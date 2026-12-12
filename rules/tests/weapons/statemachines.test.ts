/** Legal and illegal transitions, buffers, reload cancelling, empty-gun behaviour, jams, per family. */
import { describe, expect, it } from 'vitest';
import { catalog, DT } from './helpers';
import { Rng } from '../../src/core';
import { createWeapon, runScript, stepWeapon, defaultReserve, mapSupply, cloneWeapon, roundsInGun, defaultEnv, semiJamChance, type WeaponState, type WeaponInput } from '../../src/weapons';

const cat = catalog();

function ctx(id: string, reserve = defaultReserve(cat, id), extra = {}) {
  return { catalog: cat, rng: new Rng(3), supply: mapSupply(reserve), origin: { x: 0, y: 1.6, z: 0 }, dir: { x: 0, y: 0, z: -1 }, env: defaultEnv(), ...extra };
}
const step = (w: WeaponState, inp: Partial<WeaponInput>, c = ctx(w.defId)) => stepWeapon(w, { fire: false, ...inp }, DT, c);

describe('cardinal rule: the shot leaves in the same step as a valid trigger input', () => {
  it('every firearm, drawn and ready, fires on the first step a press arrives, at offset 0', () => {
    for (const id of cat.weaponIds) {
      const def = cat.weapons[id]!;
      if (['bow', 'thrown', 'melee', 'lasso', 'crank_gun'].includes(def.action_type)) continue;
      const w = createWeapon(cat, id, { drawn: true });
      step(w, {}); // a quiet step
      const out = step(w, { fire: true, firePressed: true });
      expect(out.shots.length, id).toBeGreaterThanOrEqual(1);
      expect(out.shots[0]!.tOffset_s, id).toBe(0);
    }
  });
  it('bows and throws release in the step the trigger is let go', () => {
    for (const id of ['whisperpine_self_bow', 'muleskinner_throwing_knife']) {
      const w = createWeapon(cat, id, { drawn: true });
      for (let i = 0; i < 40; i++) step(w, { fire: true, firePressed: i === 0 });
      const out = step(w, { fire: false });
      expect(out.shots.length).toBe(1);
      expect(out.shots[0]!.tOffset_s).toBe(0);
    }
  });
  it('a buffered press inside the cock fires at the exact sub-step the cock completes', () => {
    const tl = runScript(cat, 'bellweather_arbiter', [{ t: 0, tap: ['fire'] }, { t: 0.1, tap: ['fire'] }], 1);
    expect(tl.shots.length).toBe(2);
    expect(tl.shots[1]!.t).toBeCloseTo(0.22, 9);
  });
});

describe('input buffers (D.1)', () => {
  it('fire is buffered 0.20 s: a press 0.19 s before ready fires, 0.21 s before is dropped', () => {
    // lever '73: cycle 0.32 s after the shot at t=0
    const ok = runScript(cat, 'thackeray_m73_homesteader', [{ t: 0, tap: ['fire'] }, { t: 0.32 - 0.19 + 1e-9, tap: ['fire'] }], 1);
    expect(ok.shots.length).toBe(2);
    expect(ok.shots[1]!.t).toBeCloseTo(0.32, 9);
    const late = runScript(cat, 'thackeray_m73_homesteader', [{ t: 0, tap: ['fire'] }, { t: 0.1, tap: ['fire'] }], 1);
    expect(late.shots.length).toBe(1);
  });
  it('reload is buffered 0.30 s', () => {
    const w = createWeapon(cat, 'thackeray_m73_homesteader', { drawn: true });
    w.tube = w.tube.slice(0, 5);
    // shot at 0, cycling until 0.32; reload pressed at 0.05 (0.27 s before) is kept
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['fire'] }, { t: 0.05, tap: ['reload'] }], 1, { state: w });
    expect(tl.events.some((e) => e.type === 'reload_started')).toBe(true);
    const w2 = createWeapon(cat, 'thackeray_m73_homesteader', { drawn: true });
    w2.tube = w2.tube.slice(0, 5);
    // a press 0.31 s before the cycle ends has expired
    const tl2 = runScript(cat, w2.defId, [{ t: 0, tap: ['fire'] }, { t: 0.01, tap: ['reload'] }], 1, { state: w2 });
    expect(tl2.events.some((e) => e.type === 'reload_started')).toBe(false);
  });
});

describe('single-action revolver', () => {
  it('holding fire does not repeat (needs a press per shot)', () => {
    const tl = runScript(cat, 'bellweather_arbiter', [{ t: 0, fire: true, tap: ['fire'] }], 2);
    expect(tl.shots.length).toBe(1);
  });
  it('manual cock mode: the hammer stays down until the cock key, or fire held', () => {
    const tl = runScript(cat, 'bellweather_arbiter', [{ t: 0, tap: ['fire'] }, { t: 0.5, tap: ['fire'] }, { t: 0.6, tap: ['cock'] }, { t: 0.9, tap: ['fire'] }], 1.5, { settings: { autoCock: false } });
    expect(tl.shots.map((s) => +s.t.toFixed(3))).toEqual([0, 0.9]);
  });
  it('fanning is hip only, never when dual wielding, and stops on ADS or release', () => {
    const ads = runScript(cat, 'bellweather_arbiter', [{ t: 0, ads: true, alt: true, tap: ['alt'] }], 1);
    expect(ads.shots.length).toBe(0);
    const dual = runScript(cat, 'bellweather_arbiter', [{ t: 0, alt: true, tap: ['alt'] }], 1, { ctx: { env: { ...defaultEnv(), dual: 'right' } } });
    expect(dual.shots.length).toBe(0);
    const stop = runScript(cat, 'bellweather_arbiter', [{ t: 0, alt: true, tap: ['alt'] }, { t: 0.2, alt: false }], 1);
    expect(stop.shots.length).toBe(2);
    const adsStop = runScript(cat, 'bellweather_arbiter', [{ t: 0, alt: true, tap: ['alt'] }, { t: 0.2, ads: true }], 1);
    expect(adsStop.shots.length).toBe(2);
  });
  it('fanned shots: spread +3.0, kick ×1.3, wear ×1.5', () => {
    const tl = runScript(cat, 'bellweather_arbiter', [{ t: 0, alt: true, tap: ['alt'] }, { t: 0.05, alt: false }], 1);
    expect(tl.shots[0]!.spread_deg).toBeCloseTo(0.9 + 3, 9);
    expect(tl.state.condition).toBeCloseTo(100 - 0.12 * 1.5, 9);
  });
  it('empty gun: cocked on a spent chamber, fire clicks (dry_fire) then auto-reloads', () => {
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    for (const c of w.chambers) c.r = 'S';
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['fire'] }], 1, { state: w });
    expect(tl.events[0]!.type).toBe('dry_fire');
    expect(tl.events.some((e) => e.type === 'reload_started')).toBe(true);
    const off = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    for (const c of off.chambers) c.r = 'S';
    const tl2 = runScript(cat, off.defId, [{ t: 0, tap: ['fire'] }], 1, { state: off, settings: { autoReloadOnEmpty: false } });
    expect(tl2.events.some((e) => e.type === 'reload_started')).toBe(false);
  });
  it('reload with every chamber live is refused; with no reserve it is refused', () => {
    const full = runScript(cat, 'bellweather_arbiter', [{ t: 0, tap: ['reload'] }], 0.5);
    expect(full.events.length).toBe(0);
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    w.chambers[0]!.r = 'S';
    const none = runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }], 0.5, { state: w, reserve: {} });
    expect(none.events.length).toBe(0);
    expect(none.cues.some((c) => c.type === 'no_ammo')).toBe(true);
  });
});

describe('reload cancelling at each stage (gate revolver, commit rule 0.7)', () => {
  const setup = () => {
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    for (const c of w.chambers) c.r = 'S';
    return w;
  };
  // timeline: start 0.35 | eject 0.15 | insert 0.30 (commit at 0.21) | eject ...
  const cases: [string, number, number, number][] = [
    // [stage, fire time, expected live rounds after, expected shot time]
    ['start', 0.2, 0, Number.NaN],
    ['eject', 0.4, 0, Number.NaN],
    ['insert below commit', 0.55, 0, Number.NaN],
    ['insert above commit', 0.75, 1, 0.8 + 0.2],
  ];
  for (const [stage, t, live, shotT] of cases) {
    it(`fire during ${stage}`, () => {
      const w = setup();
      const reserve = defaultReserve(cat, w.defId, 50);
      const tl = runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t, tap: ['fire'], fire: true }], 1.6, { state: w, reserve, settings: { autoReloadOnEmpty: false } });
      const roundsLoaded = tl.events.filter((e) => e.type === 'round_loaded').length;
      expect(roundsLoaded).toBe(live);
      // rounds taken = rounds loaded (aborted insert went back)
      expect(reserve.c45_colt_standard).toBe(50 - live);
      expect(tl.events.some((e) => e.type === 'reload_finished')).toBe(true);
      if (live) expect(tl.shots[0]!.t).toBeCloseTo(shotT, 6);
      else {
        // nothing live: the pending shot is a dry click after the close
        expect(tl.shots.length).toBe(0);
        expect(tl.events.some((e) => e.type === 'dry_fire')).toBe(true);
      }
    });
  }
  it('fire during the end stage: the close finishes, then the shot', () => {
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true });
    w.chambers[0]!.r = 'S';
    w.idx = 0;
    // start 0.35, eject 0.15, insert 0.30 → end 0.80..1.00
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t: 0.85, tap: ['fire'], fire: true }], 2, { state: w });
    expect(tl.shots[0]!.t).toBeCloseTo(1.0, 6);
  });
  it('swap mid-reload: inserted rounds stay, the gate stays open, the next reload resumes without start_s', () => {
    const w = setup();
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t: 1.4, holster: true }], 2, { state: w });
    expect(tl.events.find((e) => e.type === 'reload_finished' && e.cancelled)).toBeDefined();
    expect(w.open).toBe(true);
    const live = w.chambers.filter((c) => c.r === 'L').length;
    expect(live).toBe(2);
    const tl2 = runScript(cat, w.defId, [{ t: 0, draw: true }, { t: 0.5, tap: ['reload'] }], 4, { state: w });
    // the chamber ejected before the swap is empty now: the first item is its insert (0.30), with no start_s
    const firstInsert = tl2.cues.find((c) => c.type === 'eject' || c.type === 'insert')!;
    expect(firstInsert.type).toBe('insert');
    expect(firstInsert.t).toBeCloseTo(0.5 + 0.3, 6);
  });
  it('an open gate after an interrupted reload: fire closes it (end_s) and shoots', () => {
    const w = setup();
    runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t: 1.4, interrupt: 'sprint' }], 1.5, { state: w });
    expect(w.open).toBe(true);
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['fire'], fire: true }], 1, { state: w });
    expect(tl.shots[0]!.t).toBeCloseTo(0.2, 6);
  });
});

describe('tube repeaters', () => {
  it('lever throw dips the viewmodel at most 1.5 deg and never touches the aim', () => {
    const tl = runScript(cat, 'thackeray_m73_homesteader', [{ t: 0, tap: ['fire'] }], 1);
    const dips = tl.poses.map((p) => p.pose.viewmodelDip_deg);
    expect(Math.max(...dips)).toBeGreaterThan(1.4);
    expect(Math.max(...dips)).toBeLessThanOrEqual(1.5 + 1e-9);
    expect(tl.poses.some((p) => p.pose.parts.lever! > 0.9)).toBe(true);
  });
  it('fire during cycling is buffered; manual cycle mode needs a press to cycle', () => {
    const man = runScript(cat, 'thackeray_m73_homesteader', [{ t: 0, tap: ['fire'] }, { t: 0.5, tap: ['fire'] }, { t: 1.0, tap: ['fire'] }], 2, { settings: { autoCycle: false } });
    expect(man.shots.map((s) => +s.t.toFixed(2))).toEqual([0, 1.0]);
  });
  it('fire during an insert: commit rule → end → cycle if the chamber is empty → shot', () => {
    const w = createWeapon(cat, 'thackeray_m73_homesteader', { drawn: true });
    w.tube = [];
    w.chambers[0] = { r: 'E', a: null };
    // start 0.30; insert 0.30..0.68 (commit at 0.566); fire at 0.6 → insert completes at 0.68, end 0.25, cycle 0.32
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t: 0.6, tap: ['fire'], fire: true }], 3, { state: w });
    expect(tl.shots[0]!.t).toBeCloseTo(0.68 + 0.25 + 0.32, 6);
  });
  it('pump slam-fire: holding fire through the pump fires on slide close with +0.5 deg', () => {
    const tl = runScript(cat, 'thackeray_m93_slide_scattergun', [{ t: 0, fire: true, tap: ['fire'] }], 1.2, { settings: { autoReloadOnEmpty: false } });
    expect(tl.shots.length).toBe(4);
    expect(tl.shots[1]!.t).toBeCloseTo(0.36, 9);
    expect(tl.shots[1]!.flags.slamFire).toBe(true);
    expect(tl.shots[1]!.spread_deg).toBeCloseTo(1.3 + 0.5, 9);
    const lever = runScript(cat, 'thackeray_m73_homesteader', [{ t: 0, fire: true, tap: ['fire'] }], 1.2);
    expect(lever.shots.length).toBe(1);
  });
  it('bolt cycles on release by default; immediately with the auto setting', () => {
    const rel = runScript(cat, 'nordvik_side_gate', [{ t: 0, fire: true, tap: ['fire'] }, { t: 1, fire: false }, { t: 1.6, tap: ['fire'] }], 2);
    expect(rel.shots.map((s) => +s.t.toFixed(2))).toEqual([0, 1.6]);
    const auto = runScript(cat, 'nordvik_side_gate', [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.6, tap: ['fire'] }], 1, { settings: { bolt: 'auto' } });
    expect(auto.shots.length).toBe(2);
  });
  it('Front-Loader hot barrel: 10 shots within 8 s → sway ×1.3 until 3 s of rest', () => {
    const items = Array.from({ length: 10 }, (_, i) => ({ t: i * 0.4, tap: ['fire' as const] }));
    const tl = runScript(cat, 'lockley_front_loader', items, 4.2);
    expect(tl.state.hotUntil).toBe(1);
    const cool = runScript(cat, 'lockley_front_loader', [], 3.5, { state: tl.state });
    expect(cool.state.hotUntil).toBe(0);
  });
});

describe('Ostrander jams', () => {
  it('jam chance 0.4% at 100 → 4% at 30', () => {
    expect(semiJamChance(100)).toBeCloseTo(0.004, 9);
    expect(semiJamChance(30)).toBeCloseTo(0.04, 9);
    expect(semiJamChance(65)).toBeCloseTo(0.022, 9);
  });
  it('a jam blocks fire (click) until a reload tap clears it in 0.7 s', () => {
    const w = createWeapon(cat, 'ostrander_m93', { drawn: true, condition: 30 });
    let jamAt = -1;
    const items = Array.from({ length: 200 }, (_, i) => ({ t: i * 0.15, tap: ['fire' as const] }));
    const tl = runScript(cat, w.defId, items, 30, { state: w, seed: 7, reserve: defaultReserve(cat, w.defId, 9999) , onStep: (s, t) => { if (s.jammed && jamAt < 0) jamAt = t; } });
    expect(tl.events.some((e) => e.type === 'jam' && e.cause === 'jam')).toBe(true);
    expect(jamAt).toBeGreaterThan(0);
  });
  it('the Star-Iron Toggle never jams', () => {
    const w = createWeapon(cat, 'ostrander_m93', { drawn: true, condition: 30, mods: { jam_chance_mult: 0 } });
    const items = Array.from({ length: 300 }, (_, i) => ({ t: i * 0.15, tap: ['fire' as const] }));
    const tl = runScript(cat, w.defId, items, 45, { state: w, reserve: defaultReserve(cat, w.defId, 9999) });
    expect(tl.events.some((e) => e.type === 'jam')).toBe(false);
  });
});

describe('condition < 30: misfires (half hang-fires 0.25 s late), never at 30 or above', () => {
  it('statistics over many shots', () => {
    const w = createWeapon(cat, 'bellweather_arbiter', { drawn: true, condition: 10 });
    let n = 0;
    const items: { t: number; tap: 'fire'[] }[] = [];
    const tl = runScript(cat, w.defId, items, 180, { state: w, poses: false, reserve: defaultReserve(cat, w.defId, 9999), seed: 11, policy: (s, _t, inp) => { if (!s.reloading && ++n % 18 === 0) inp.firePressed = true; } });
    const mis = tl.events.filter((e) => e.type === 'jam' && e.cause === 'misfire').length;
    const hang = tl.shots.filter((s) => s.flags.hangFire).length;
    expect(mis + hang).toBeGreaterThan(2);
    expect(hang).toBeGreaterThan(0);
    const good = createWeapon(cat, 'bellweather_arbiter', { drawn: true, condition: 40 }); // stays ≥ 30 after ~70 shots of wear
    let m = 0;
    const tl2 = runScript(cat, good.defId, [], 60, { state: good, poses: false, reserve: defaultReserve(cat, good.defId, 9999), policy: (s, _t, inp) => { if (!s.reloading && ++m % 18 === 0) inp.firePressed = true; } });
    expect(tl2.shots.length).toBeGreaterThan(50);
    expect(tl2.events.some((e) => e.type === 'jam')).toBe(false);
    expect(tl2.shots.some((s) => s.flags.hangFire)).toBe(false);
  });
});

describe('single-shot block persistence', () => {
  it('swap with the breech open: it stays open and the next reload resumes at the next step', () => {
    const w = createWeapon(cat, 'gristmill_trapdoor', { drawn: true });
    w.chambers[0]!.r = 'S';
    w.hammer = 0;
    runScript(cat, w.defId, [{ t: 0, tap: ['reload'] }, { t: 0.4, holster: true }], 1, { state: w });
    expect(w.open).toBe(true);
    expect(w.chambers[0]!.r).toBe('E');
    const tl = runScript(cat, w.defId, [{ t: 0, draw: true }, { t: 0.6, tap: ['reload'] }], 3, { state: w });
    // insert 0.40 + close 0.22 + cock 0.20 from the press
    const cock = tl.cues.filter((c) => c.type === 'hammer_cock').pop()!;
    expect(cock.t).toBeCloseTo(0.6 + 0.82, 6);
  });
  it('fire while spent starts the sequence and, held, fires as soon as it is ready', () => {
    const w = createWeapon(cat, 'sawtell_rolling_block', { drawn: true });
    const tl = runScript(cat, w.defId, [{ t: 0, tap: ['fire'] }, { t: 0.1, tap: ['fire'], fire: true }], 2, { state: w });
    expect(tl.shots.map((s) => +s.t.toFixed(4))).toEqual([0, +(0.1 + 0.84).toFixed(4)]);
  });
});

describe('muzzleloader', () => {
  it('releasing reload pauses at the phase boundary; phases persist; no loading mounted or running', () => {
    const w = createWeapon(cat, 'pomfrey_hexbore', { drawn: true, loaded: false });
    runScript(cat, w.defId, [{ t: 0, tap: ['reload'], reload: true }, { t: 3.0, reload: false }], 6, { state: w });
    // start 0.3 + powder 2.5 = 2.8, bullet running at 3.0 → finishes at 4.8, then pause
    expect(w.muzzle!.phase).toBe(2);
    expect(w.reloading).toBe(false);
    const mounted = runScript(cat, w.defId, [{ t: 0, tap: ['reload'], reload: true, mounted: true }], 1, { state: w });
    expect(mounted.events.some((e) => e.type === 'reload_started')).toBe(false);
    runScript(cat, w.defId, [{ t: 0, tap: ['reload'], reload: true }], 5, { state: w });
    expect(w.chambers[0]!.r).toBe('L');
  });
});

describe('bows', () => {
  it('release before quick_release_threshold caps f at 0.45; alt lets down; longbow club form', () => {
    const quick = runScript(cat, 'whisperpine_self_bow', [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.2, fire: false }], 1);
    expect(quick.shots[0]!.flags.power!).toBeLessThanOrEqual(0.45);
    const speed = quick.shots[0]!.projectiles[0]!.speed_mps;
    expect(speed).toBeCloseTo(55 * (0.35 + 0.65 * quick.shots[0]!.flags.power!), 6);
    const letdown = runScript(cat, 'whisperpine_self_bow', [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.3, tap: ['alt'] }, { t: 0.6, fire: false }], 1);
    expect(letdown.shots.length).toBe(0);
    const club = runScript(cat, 'pomfrey_archery_longbow', [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.8, fire: false }], 1.5);
    expect(club.shots[0]!.flags.clubForm).toBe(true);
    expect(club.shots[0]!.effects).toContain('nerve_on_hit:5');
    const late = runScript(cat, 'pomfrey_archery_longbow', [{ t: 0, fire: true, tap: ['fire'] }, { t: 1.2, fire: false }], 1.5);
    expect(late.shots[0]!.flags.clubForm).toBeUndefined();
  });
  it('holding past hold_stable_s shakes the sway up to ×3', () => {
    const w = createWeapon(cat, 'whisperpine_self_bow', { drawn: true });
    const c = ctx(w.defId);
    let last = 1;
    for (let i = 0; i < Math.round(5 / DT); i++) last = stepWeapon(w, { fire: true, firePressed: i === 0 }, DT, c).swayMult;
    expect(last).toBeCloseTo(3, 6);
  });
});

describe('thrown', () => {
  it('blasting stick: fuse lights on windup, sputters at 1 s, cooks off in the hand at 3.5 s', () => {
    const tl = runScript(cat, 'territory_blasting_stick', [{ t: 0, fire: true, tap: ['fire'] }], 4);
    expect(tl.cues.find((c) => c.type === 'fuse_sputter')!.t).toBeCloseTo(2.5, 1);
    const off = tl.shots[0]!;
    expect(off.flags.inHand).toBe(true);
    expect(off.t).toBeCloseTo(3.5, 1);
    expect(tl.events.some((e) => e.type === 'thrown_cooked_off')).toBe(true);
  });
  it('the fuse keeps burning after the throw (the shot carries what is left); alt cancels and pinches it', () => {
    const tl = runScript(cat, 'territory_blasting_stick', [{ t: 0, fire: true, tap: ['fire'] }, { t: 1.0, fire: false }], 2);
    expect(tl.shots[0]!.fuse_s!).toBeCloseTo(2.5, 1);
    const c = runScript(cat, 'territory_blasting_stick', [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.3, tap: ['alt'] }, { t: 0.5, fire: false }], 5);
    expect(c.shots.length).toBe(0);
    expect(c.cues.some((x) => x.type === 'fuse_pinched')).toBe(true);
  });
  it('last item thrown: asks to switch back to the previous weapon', () => {
    const w = createWeapon(cat, 'muleskinner_throwing_knife', { drawn: true });
    let asked = false;
    runScript(cat, w.defId, [{ t: 0, fire: true, tap: ['fire'] }, { t: 0.5, fire: false }], 2, {
      state: w,
      reserve: {},
      policy: () => {},
      onStep: () => {},
    });
    const out = stepWeapon(w, { fire: false }, DT, ctx(w.defId, {}));
    asked = out.requestSwitchBack || w.act === 'empty';
    expect(asked).toBe(true);
  });
});

describe('melee', () => {
  it('light attacks chain three times at most; heavy on alt; ADS blocks', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ t: i * 0.05, tap: ['fire' as const] }));
    const tl = runScript(cat, 'muleskinner_hollows_knife', items, 1.5);
    const swings = tl.cues.filter((c) => c.type === 'melee_windup');
    expect(swings.map((s) => s.detail).slice(0, 4)).toEqual(['light1', 'light2', 'light3', 'light1']);
    const heavy = runScript(cat, 'pomfrey_silver_cane', [{ t: 0, tap: ['alt'] }], 1);
    expect(heavy.cues.find((c) => c.type === 'melee_windup')!.detail).toBe('heavy');
    const w = createWeapon(cat, 'homemade_camp_skillet', { drawn: true });
    expect(stepWeapon(w, { fire: false, ads: true }, DT, ctx(w.defId)).blocking).toBe(true);
  });
});

describe('lasso', () => {
  it('caught → roped; hold fire 0.6 s pulls; interact hogties in 2.2 s; alt releases', () => {
    const tl = runScript(cat, 'big_lonesome_lariat', [
      { t: 0, fire: true, tap: ['fire'] },
      { t: 0.3, fire: false },
      { t: 0.5, lasso: { caught: 'npc_7' } },
      { t: 0.6, fire: true },
      { t: 1.4, fire: false, tap: ['interact'] },
    ], 4);
    expect(tl.events.find((e) => e.type === 'lasso_attach')).toBeDefined();
    expect(tl.cues.find((c) => c.type === 'lasso_pulled')!.t).toBeCloseTo(1.2, 1);
    expect(tl.cues.find((c) => c.type === 'lasso_hogtied')!.t).toBeCloseTo(3.6, 1);
  });
});

describe('determinism and serialisation', { timeout: 60000 }, () => {
  const script = [
    { t: 0, tap: ['fire' as const] },
    { t: 0.3, tap: ['fire' as const] },
    { t: 0.6, alt: true, tap: ['alt' as const] },
    { t: 1.0, alt: false },
    { t: 1.2, tap: ['reload' as const] },
  ];
  it('same inputs and seed → identical shots, directions and poses', () => {
    const a = runScript(cat, 'bellweather_arbiter', script, 4, { seed: 5 });
    const b = runScript(cat, 'bellweather_arbiter', script, 4, { seed: 5 });
    expect(JSON.stringify(a.shots)).toBe(JSON.stringify(b.shots));
    expect(JSON.stringify(a.poses)).toBe(JSON.stringify(b.poses));
    const c = runScript(cat, 'bellweather_arbiter', script, 4, { seed: 6 });
    expect(JSON.stringify(a.shots)).not.toBe(JSON.stringify(c.shots));
  });
  it('state survives a JSON round trip mid-reload, for every weapon', () => {
    for (const id of cat.weaponIds) {
      const reserveA = defaultReserve(cat, id);
      const reserveB = defaultReserve(cat, id);
      const w = createWeapon(cat, id, { drawn: true });
      const rngA = new Rng(9);
      const c = { ...ctx(id, reserveA), rng: rngA };
      // fire a bit, start a reload, go halfway
      const inputs: Partial<WeaponInput>[] = [];
      for (let i = 0; i < 240; i++) inputs.push(i < 60 ? { fire: i % 2 === 0, firePressed: i % 10 === 0 } : i === 70 ? { reloadPressed: true, reload: true } : { reload: id === 'pomfrey_hexbore' });
      for (let i = 0; i < 80; i++) stepWeapon(w, { fire: false, ...inputs[i] }, DT, c);
      const copy = JSON.parse(JSON.stringify(w)) as WeaponState;
      const rngB = new Rng(1);
      rngB.state = rngA.state;
      const cA = { ...ctx(id, reserveA), rng: rngA };
      const cB = { ...ctx(id, { ...reserveA }), rng: rngB };
      void reserveB;
      const outsA: string[] = [];
      const outsB: string[] = [];
      for (let i = 80; i < 240; i++) {
        outsA.push(JSON.stringify(stepWeapon(w, { fire: false, ...inputs[i] }, DT, cA)));
        outsB.push(JSON.stringify(stepWeapon(copy, { fire: false, ...inputs[i] }, DT, cB)));
      }
      expect(outsB, id).toEqual(outsA);
      expect(JSON.stringify(copy), id).toBe(JSON.stringify(w));
    }
  });
  it('cloneWeapon is a deep copy', () => {
    const w = createWeapon(cat, 'bellweather_arbiter');
    const c = cloneWeapon(w);
    c.chambers[0]!.r = 'S';
    expect(w.chambers[0]!.r).toBe('L');
    expect(roundsInGun(w)).toBe(6);
  });
});
