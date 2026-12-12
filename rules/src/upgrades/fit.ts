/** Fitting a build to a weapon instance, and the shop's test-fire ghost group (H.3 #2). */
import { Rng } from '../core';
import type { Catalog } from '../weapons/types';
import type { WeaponState } from '../weapons/state';
import { capacityOf, layoutOf } from '../weapons/state';
import { defaultEnv, spreadDeg, sampleBullet, anglesFromDir } from '../weapons/aim';
import type { AmmoSupply } from '../weapons/ports';
import type { UpgradeCatalog, BuildCheck, UnlockContext } from './upgrades';
import { deriveMods, validateBuild } from './upgrades';

/**
 * Fit parts to an owned gun (free refits, H.3 #6). Validates first; on success sets w.mods and w.parts and
 * resizes a revolver cylinder when capacity changes (removed live rounds go back to the supply).
 */
export function fitBuild(cat: Catalog, uc: UpgradeCatalog, w: WeaponState, parts: readonly string[], supply?: AmmoSupply, ctx?: UnlockContext): BuildCheck {
  const check = validateBuild(cat, uc, w.defId, parts, ctx);
  if (!check.ok) return check;
  w.mods = deriveMods(uc, parts);
  w.parts = [...parts];
  const def = cat.weapons[w.defId]!;
  const cap = capacityOf(def, w.mods);
  if (layoutOf(def) === 'cylinder') {
    while (w.chambers.length < cap) w.chambers.push({ r: 'E', a: null });
    while (w.chambers.length > cap) {
      const c = w.chambers.pop()!;
      if (c.r === 'L' && c.a) supply?.give(c.a, 1);
    }
    w.idx = Math.min(w.idx, cap - 1);
    if (w.mods.cylinder_swap && !w.spares) {
      w.spares = Array.from({ length: Math.max(1, w.mods.spare_cylinders ?? 1) }, () => 0);
      w.spareAmmo = w.ammoId;
    }
    if (w.mods.batch_insert && w.blockLoaded === undefined) w.blockLoaded = false;
  }
  if (layoutOf(def) === 'tube') {
    while (w.tube.length > cap) supply?.give(w.tube.pop()!, 1);
    if (def.preloaded_tubes_max !== undefined) {
      const n = def.preloaded_tubes_max + (w.mods.preloaded_tubes_add ?? 0);
      w.spares = Array.from({ length: n }, (_, i) => w.spares?.[i] ?? 0);
    }
  }
  return check;
}

export interface GroupPoint {
  /** Angular offsets from the aim point, degrees (yaw right +, pitch up +). */
  yaw: number;
  pitch: number;
  /** Offsets at the target distance, metres. */
  x_m: number;
  y_m: number;
}

/**
 * Test-fire (H.3 #2): `shots` aimed shots (ADS, standing, settled, no bloom carried between shots beyond the
 * weapon's own) at `distance_m`. Deterministic per seed. Compare a stock group with a fitted one: the
 * previous group is the ghost overlay.
 */
export function testFireGroup(cat: Catalog, uc: UpgradeCatalog, weaponId: string, parts: readonly string[], seed = 1, shots = 6, distance_m = 25, ammoId?: string): GroupPoint[] {
  const def = cat.weapons[weaponId]!;
  const mods = deriveMods(uc, parts);
  const ammo = cat.ammo[ammoId ?? def.default_ammo_id ?? ''] ?? null;
  const rng = new Rng(seed);
  const env = { ...defaultEnv(), ads: 1 };
  const out: GroupPoint[] = [];
  let bloom = 0;
  const aim = { x: 0, y: 0, z: -1 };
  for (let i = 0; i < shots; i++) {
    const sig = spreadDeg(def, mods, 100, bloom, env, ammo, { setTrigger: mods.set_trigger_time_s !== undefined });
    const d = sampleBullet(aim, sig, rng);
    const a = anglesFromDir(d);
    const yaw = (a.yaw * 180) / Math.PI;
    const pitch = (a.pitch * 180) / Math.PI;
    out.push({ yaw, pitch, x_m: Math.tan(a.yaw) * distance_m, y_m: Math.tan(a.pitch) * distance_m });
    // a deliberate shooter waits for bloom to settle between test shots
    bloom = 0;
  }
  return out;
}

/** Mean radius of a group in metres (smaller is tighter). */
export function groupRadius(g: readonly GroupPoint[]): number {
  if (!g.length) return 0;
  const cx = g.reduce((s, p) => s + p.x_m, 0) / g.length;
  const cy = g.reduce((s, p) => s + p.y_m, 0) / g.length;
  return g.reduce((s, p) => s + Math.hypot(p.x_m - cx, p.y_m - cy), 0) / g.length;
}
