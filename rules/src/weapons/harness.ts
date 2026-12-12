/**
 * Scripted-input harness for tests and tuning: feed a timeline of inputs, get a timeline of shots, cues,
 * events and poses. Also builds the arsenal rhythm table (time to first shot from holster, time between
 * shots, full reload, shots per ten seconds) for every weapon.
 */
import { Rng, SIM_DT } from '../core';
import type { Catalog } from './types';
import type { Cue, Shot, WeaponEvent, WeaponPose } from './output';
import type { WeaponState, CreateWeaponOptions } from './state';
import { createWeapon, layoutOf } from './state';
import type { HandlingSettings, WeaponInput, WeaponContext } from './kit';
import { stepWeapon } from './engine';
import type { AmmoSupply } from './ports';
import { defaultEnv } from './aim';

/** Held inputs change at `t`; `tap` presses and releases inside one step. */
export interface ScriptItem {
  t: number;
  fire?: boolean;
  alt?: boolean;
  reload?: boolean;
  ads?: boolean;
  tap?: ('fire' | 'alt' | 'reload' | 'cock' | 'altReload' | 'interact')[];
  draw?: boolean;
  drawFire?: boolean;
  holster?: boolean;
  interrupt?: WeaponInput['interrupt'];
  lasso?: WeaponInput['lasso'];
  sprinting?: boolean;
  mounted?: boolean;
}

export interface RunOptions {
  dt?: number;
  seed?: number;
  /** Reserve per ammo id (default 999 of every compatible ammo). */
  reserve?: Record<string, number>;
  settings?: Partial<HandlingSettings>;
  weapon?: CreateWeaponOptions;
  /** Start from this state instead of a new weapon. */
  state?: WeaponState;
  ctx?: Partial<WeaponContext>;
  /** Record a pose every step (default true). */
  poses?: boolean;
  /** Per-step input policy, applied after the script (auto-shooters). */
  policy?: (w: WeaponState, t: number, inp: WeaponInput) => void;
  /** Called after each step. */
  onStep?: (w: WeaponState, t: number) => void;
}

export interface Timeline {
  state: WeaponState;
  shots: (Shot & { t: number })[];
  cues: (Cue & { t: number })[];
  events: (WeaponEvent & { t: number })[];
  poses: { t: number; pose: WeaponPose }[];
  supply: Record<string, number>;
}

export function mapSupply(m: Record<string, number>): AmmoSupply {
  return {
    count: (id) => m[id] ?? 0,
    take: (id, n) => {
      const h = m[id] ?? 0;
      const t = Math.max(0, Math.min(h, Math.floor(n)));
      m[id] = h - t;
      return t;
    },
    give: (id, n) => {
      m[id] = (m[id] ?? 0) + n;
    },
  };
}

export function defaultReserve(cat: Catalog, weaponId: string, n = 999): Record<string, number> {
  const def = cat.weapons[weaponId]!;
  const r: Record<string, number> = {};
  for (const id of def.compatible_ammo_ids) r[id] = n;
  if (def.default_ammo_id) r[def.default_ammo_id] = n;
  if (def.secondary) r[def.secondary.default_ammo_id] = n;
  return r;
}

/** Run a script for `duration` seconds. */
export function runScript(cat: Catalog, weaponId: string, script: ScriptItem[], duration: number, o: RunOptions = {}): Timeline {
  const dt = o.dt ?? SIM_DT;
  const rng = new Rng(o.seed ?? 1);
  const reserve = o.reserve ?? defaultReserve(cat, weaponId);
  const supply = mapSupply(reserve);
  const w = o.state ?? createWeapon(cat, weaponId, { drawn: true, ...o.weapon });
  const items = [...script].sort((a, b) => a.t - b.t);
  const held = { fire: false, alt: false, reload: false, ads: false, sprinting: false, mounted: false };
  const tl: Timeline = { state: w, shots: [], cues: [], events: [], poses: [], supply: reserve };
  const steps = Math.round(duration / dt);
  let next = 0;
  for (let i = 0; i < steps; i++) {
    const t = i * dt;
    const inp: WeaponInput = { fire: false };
    const taps = new Set<string>();
    while (next < items.length && items[next]!.t <= t + dt * 0.5) {
      const it = items[next++]!;
      if (it.fire !== undefined) held.fire = it.fire;
      if (it.alt !== undefined) held.alt = it.alt;
      if (it.reload !== undefined) held.reload = it.reload;
      if (it.ads !== undefined) held.ads = it.ads;
      if (it.sprinting !== undefined) held.sprinting = it.sprinting;
      if (it.mounted !== undefined) held.mounted = it.mounted;
      for (const k of it.tap ?? []) taps.add(k);
      if (it.draw) inp.draw = true;
      if (it.drawFire) inp.drawFire = true;
      if (it.holster) inp.holster = true;
      if (it.interrupt) inp.interrupt = it.interrupt;
      if (it.lasso) inp.lasso = it.lasso;
    }
    inp.fire = held.fire;
    inp.alt = held.alt;
    inp.reload = held.reload;
    inp.ads = held.ads;
    if (taps.has('fire')) inp.firePressed = true;
    if (taps.has('alt')) inp.altPressed = true;
    if (taps.has('reload')) inp.reloadPressed = true;
    if (taps.has('cock')) inp.cockPressed = true;
    if (taps.has('altReload')) inp.altReloadPressed = true;
    if (taps.has('interact')) inp.interactPressed = true;
    o.policy?.(w, t, inp);
    const env = { ...defaultEnv(), ads: held.ads ? 1 : 0 };
    const out = stepWeapon(w, inp, dt, {
      catalog: cat,
      rng,
      supply,
      shooter: 'test',
      origin: { x: 0, y: 1.6, z: 0 },
      dir: { x: 0, y: 0, z: -1 },
      env,
      settings: o.settings ?? {},
      sprinting: held.sprinting,
      mounted: held.mounted,
      ...o.ctx,
    });
    for (const s of out.shots) tl.shots.push({ ...s, t: t + s.tOffset_s });
    for (const c of out.cues) tl.cues.push({ ...c, t: t + c.tOffset_s });
    for (const e of out.events) tl.events.push({ ...e, t });
    if (o.poses !== false) tl.poses.push({ t, pose: out.pose });
    o.onStep?.(w, t + dt);
  }
  return tl;
}

/** Is the weapon able to fire on the next trigger press with no further action? */
export function readyToFire(cat: Catalog, w: WeaponState): boolean {
  const def = cat.weapons[w.defId]!;
  if (w.carry !== 'ready' || w.reloading || w.actDur >= 0 || w.jammed || w.open) return false;
  if (w.act === 'needs_cycle' || w.needsCycle) return false;
  switch (layoutOf(def)) {
    case 'cylinder':
      if (w.sec?.active) return w.sec.ch.r === 'L';
      return w.chambers[w.idx]?.r === 'L' && (def.action_type !== 'single_action_revolver' || w.hammer >= 1);
    case 'barrels':
      return w.chambers.some((c) => c.r === 'L');
    case 'tube':
      return def.action_type === 'crank_gun' ? w.tube.length > 0 : w.chambers[0]?.r === 'L';
    case 'single':
      return w.chambers[0]?.r === 'L' && (def.action_type !== 'single_shot_block' || w.hammer >= 1);
    default:
      return true;
  }
}

/** Families that shoot on release of a held trigger. */
const HOLD_RELEASE = new Set(['bow', 'thrown', 'lasso']);

/**
 * Auto-shooter: for trigger guns, a fresh press every step with the trigger released on odd steps (so a bolt
 * cycles on release); for bows and throws, hold to full draw then release.
 */
export function mashPolicy(cat: Catalog): (w: WeaponState, t: number, inp: WeaponInput) => void {
  let step = 0;
  return (w, _t, inp) => {
    const def = cat.weapons[w.defId]!;
    step++;
    if (HOLD_RELEASE.has(def.action_type)) {
      const f = w.bow?.f ?? w.thrown?.f ?? (w.act === 'twirl' ? 1 : 0);
      const drawing = w.act === 'draw' || w.act === 'windup' || w.act === 'twirl' || w.act === 'twirl_up';
      inp.fire = !(drawing && f >= 1);
      if (inp.fire && !drawing) inp.firePressed = true;
      if (def.action_type === 'lasso' && w.lasso?.stage === 'thrown') inp.lasso = { missed: true };
      return;
    }
    if (def.action_type === 'crank_gun') {
      inp.fire = true;
      return;
    }
    if (w.reloading && def.action_type !== 'single_shot_block' && def.action_type !== 'muzzleloader') {
      // a player who wants the gun full lets the reload run (mashing would interrupt it at each round)
      inp.fire = false;
      return;
    }
    if (def.action_type === 'muzzleloader' && w.reloading) {
      inp.fire = false;
      inp.reload = true;
      return;
    }
    inp.firePressed = true;
    inp.fire = step % 2 === 0;
  };
}

export interface RhythmRow {
  id: string;
  action: string;
  capacity: number;
  /** Holstered → first shot, fire pressed and held as the draw starts (quick draw). */
  firstShotFromHolster_s: number | null;
  /** Mean interval between consecutive shots with the trigger mashed, before the gun runs dry. */
  betweenShots_s: number | null;
  /** Empty gun, reload pressed: until it can fire (includes the closing cycle). */
  fullReload_s: number | null;
  /** Drawn and loaded, trigger mashed for 10 s with auto-reload on empty. */
  shotsPer10s: number;
}

function firstShotFromHolster(cat: Catalog, id: string): number | null {
  const tl = runScript(cat, id, [{ t: 0, draw: true, drawFire: true, fire: true, tap: ['fire'] }], 3, { weapon: { drawn: false }, poses: false, policy: mashPolicy(cat) });
  return shotTimes(cat, tl, id)[0] ?? null;
}

function shotTimes(cat: Catalog, tl: Timeline, id: string): number[] {
  if (cat.weapons[id]!.action_type === 'melee') return tl.cues.filter((c) => c.type === 'melee_active').map((c) => c.t);
  return tl.shots.map((x) => x.t);
}

function betweenShots(cat: Catalog, id: string): number | null {
  const def = cat.weapons[id]!;
  const single = def.capacity <= 1;
  const tl = runScript(cat, id, [], 30, { poses: false, policy: mashPolicy(cat), reserve: defaultReserve(cat, id, single ? 4 : 0) });
  const s = shotTimes(cat, tl, id);
  if (s.length < 2) return null;
  // multi-shot guns: only gaps inside one load (the reserve is empty so the gun runs dry and stops);
  // single-shot guns reload between every shot: that IS their rhythm.
  const n = single ? s.length : Math.min(s.length, Math.max(2, def.capacity));
  const gaps: number[] = [];
  for (let i = 1; i < n; i++) gaps.push(s[i]! - s[i - 1]!);
  return gaps.reduce((a, b) => a + b, 0) / gaps.length;
}

/** Fire a full gun dry (no reserve, so it cannot reload), then give it ammo and press reload. */
export function fullReload(cat: Catalog, id: string): number | null {
  const def = cat.weapons[id]!;
  if (def.action_type === 'melee' || def.action_type === 'lasso') return null;
  const reserve = defaultReserve(cat, id, 0);
  const dry = runScript(cat, id, [], 20, { poses: false, policy: mashPolicy(cat), reserve, settings: { autoReloadOnEmpty: false } });
  const w = runScript(cat, id, [], 1, { state: dry.state, reserve, poses: false, settings: { autoReloadOnEmpty: false } }).state; // settle to idle
  for (const k of Object.keys(reserve)) reserve[k] = 999;
  let readyAt: number | null = null;
  let started = false;
  const holdReload = def.action_type === 'muzzleloader';
  const tl = runScript(cat, id, [{ t: 0, tap: ['reload'], reload: holdReload }], 15, {
    state: w,
    reserve,
    poses: false,
    onStep: (s, t) => {
      if (s.reloading || s.actDur >= 0) started = true;
      if (started && readyAt === null && readyToFire(cat, s)) readyAt = t;
    },
  });
  if (readyAt === null) return null;
  const ra = readyAt as number;
  // exact: the last cue at or before the step where it became ready
  return tl.cues.filter((c) => c.t <= ra + 1e-9).reduce((m, c) => Math.max(m, c.t), 0);
}

function shotsPer10s(cat: Catalog, id: string): number {
  const tl = runScript(cat, id, [], 10, { poses: false, policy: mashPolicy(cat) });
  return shotTimes(cat, tl, id).length;
}

export function rhythmTable(cat: Catalog): RhythmRow[] {
  return cat.weaponIds.map((id) => {
    const def = cat.weapons[id]!;
    return {
      id,
      action: def.action_type,
      capacity: def.capacity,
      firstShotFromHolster_s: firstShotFromHolster(cat, id),
      betweenShots_s: betweenShots(cat, id),
      fullReload_s: fullReload(cat, id),
      shotsPer10s: shotsPer10s(cat, id),
    };
  });
}

export function rhythmMarkdown(rows: RhythmRow[]): string {
  const f = (v: number | null) => (v === null ? '–' : v.toFixed(2));
  const lines = [
    '# Arsenal rhythm (generated by rules/src/weapons/harness.ts; do not edit by hand)',
    '',
    'Simulated at 60 Hz with sub-step timing. First shot: holstered, fire pressed as the draw starts (quick draw).',
    'Between shots: trigger mashed, mean gap until the gun runs dry (single-shot guns include their reload cycle).',
    'Full reload: empty gun, reload pressed, until it can fire. Shots/10 s: mashed with auto-reload on empty.',
    'Bows and throws: hold to full draw, then release. Melee: light swings (chain of 3). Crank gun: fire held.',
    '',
    '| Weapon | Action | Cap | First shot (s) | Between shots (s) | Full reload (s) | Shots / 10 s |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const r of rows) lines.push(`| ${r.id} | ${r.action} | ${r.capacity} | ${f(r.firstShotFromHolster_s)} | ${f(r.betweenShots_s)} | ${f(r.fullReload_s)} | ${r.shotsPer10s} |`);
  return lines.join('\n') + '\n';
}
