/** Every weapon in the data runs a fire-until-empty-then-reload cycle; the rhythm table is a snapshot file. */
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { catalog } from './helpers';
import { runScript, defaultReserve, mashPolicy, readyToFire, rhythmTable, rhythmMarkdown, roundsInGun, familyFor, createWeapon } from '../../src/weapons';

const cat = catalog();

describe('arsenal', { timeout: 60000 }, () => {
  it('every action_type in weapons.json has a state machine', () => {
    for (const id of cat.weaponIds) expect(() => familyFor(cat.weapons[id]!.action_type)).not.toThrow();
  });

  it('every weapon fires until empty, reloads, and fires again, without error', () => {
    for (const id of cat.weaponIds) {
      const def = cat.weapons[id]!;
      const reserve = defaultReserve(cat, id, 60);
      const tl = runScript(cat, id, [], 40, { poses: false, policy: mashPolicy(cat), reserve });
      if (def.action_type === 'melee') {
        expect(tl.cues.filter((c) => c.type === 'melee_active').length, id).toBeGreaterThan(5);
        continue;
      }
      const cap = Math.max(1, def.capacity);
      expect(tl.shots.length, id).toBeGreaterThan(cap);
      if (!['lasso', 'thrown', 'bow'].includes(def.action_type)) {
        expect(tl.events.some((e) => e.type === 'reload_started') || def.action_type === 'single_shot_block' || def.action_type === 'muzzleloader', id).toBe(true);
        expect(tl.events.some((e) => e.type === 'round_loaded'), id).toBe(true);
      }
      for (const s of tl.shots) {
        expect(s.projectiles.length, id).toBeGreaterThan(0);
        for (const p of s.projectiles) expect(Number.isFinite(p.dir.x + p.dir.y + p.dir.z + p.speed_mps), id).toBe(true);
      }
    }
  });

  it('round accounting: rounds fired + rounds in the gun + reserve is conserved', () => {
    for (const id of cat.weaponIds) {
      const def = cat.weapons[id]!;
      if (['melee', 'lasso'].includes(def.action_type)) continue;
      const w = createWeapon(cat, id, { drawn: true });
      const reserve = defaultReserve(cat, id, 30);
      const total0 = Object.values(reserve).reduce((a, b) => a + b, 0) + roundsInGun(w) + (w.sec?.ch.r === 'L' ? 1 : 0) + (w.spares ?? []).reduce((a, b) => a + b, 0);
      const tl = runScript(cat, id, [], 30, { state: w, poses: false, policy: mashPolicy(cat), reserve });
      const fired = tl.shots.length + tl.events.filter((e) => e.type === 'jam' && e.cause === 'misfire').length;
      const total1 = Object.values(reserve).reduce((a, b) => a + b, 0) + roundsInGun(w) + (w.sec?.ch.r === 'L' ? 1 : 0) + (w.spares ?? []).reduce((a, b) => a + b, 0) + fired + (w.rl?.holding ? (w.act === 'batch' ? w.rl.target : 1) : 0); // a round in the hand mid-insert
      // the muzzleloader takes its ball at the 'bullet' phase: a partly loaded gun holds one not counted as live
      const partial = def.action_type === 'muzzleloader' && w.muzzle!.phase >= 2 && w.chambers[0]!.r !== 'L' ? 1 : 0;
      expect(total1 + partial, id).toBe(total0);
      void readyToFire;
    }
  });

  it('rhythm table snapshot (tests/weapons/arsenal-rhythm.md)', async () => {
    const rows = rhythmTable(cat);
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
    expect(byId.bellweather_arbiter!.fullReload_s).toBeCloseTo(3.25, 6);
    expect(byId.thackeray_m73_homesteader!.fullReload_s).toBeCloseTo(6.57, 6);
    expect(byId.kettleby_coach_gun!.fullReload_s).toBeCloseTo(1.52, 6);
    expect(byId.pomfrey_hexbore!.fullReload_s).toBeCloseTo(9.1, 6);
    await expect(rhythmMarkdown(rows)).toMatchFileSnapshot(resolve(__dirname, 'arsenal-rhythm.md'));
  });
});
