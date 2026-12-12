/**
 * Wild herds (design/horses.md §d.9). Two levels of detail:
 * - far: the herd is a single point walking a baked migration route (graze, water, bed-down) by time of day;
 *   it costs almost nothing and the herd is where the player expects it to be;
 * - near: members are materialised from their seeds and move with cheap boids, flight distances, alarm spread,
 *   a fleeing gallop led by the lead mare with the stallion last, and the stallion's charge at lone wolves.
 * Individual genomes are the genetics area's job; members carry a seed for it.
 */
import { clamp, hourOfDay, seedFrom, Rng } from '../core';
import { HORSE_TUNABLES, type HorseTunables } from './tunables';
import { fwd, yawOf } from './geom';

export type HerdRole = 'stallion' | 'lead_mare' | 'mare' | 'foal' | 'yearling' | 'bachelor';

export interface HerdMember {
  id: string;
  /** Seed for the genetics area to generate this individual. */
  seed: number;
  role: HerdRole;
  x: number;
  z: number;
  heading: number;
  speed: number;
  alarmed: boolean;
  alarmT: number;
}

export interface HerdNode {
  x: number;
  z: number;
  kind: 'graze' | 'water' | 'bed';
}

export interface HerdState {
  id: string;
  kind: 'family' | 'bachelor';
  legendary: boolean;
  /** Far-simulation point and current node index on the route. */
  x: number;
  z: number;
  node: number;
  mode: 'graze' | 'travel' | 'flee' | 'regroup';
  fleeTo: { x: number; z: number } | null;
  loaded: boolean;
  members: HerdMember[];
  /** Target size and the generation counter for respawned members. */
  size: number;
  respawnGeneration: number;
  respawnDays: number;
  lastRespawnDay: number;
  rng: number;
  t: number;
}

export interface HerdSpec {
  id: string;
  kind: 'family' | 'bachelor';
  size: number;
  x: number;
  z: number;
  respawnDays: number;
  legendary?: boolean;
  seed: number;
}

export function createHerd(spec: HerdSpec): HerdState {
  return {
    id: spec.id,
    kind: spec.kind,
    legendary: !!spec.legendary,
    x: spec.x,
    z: spec.z,
    node: 0,
    mode: 'graze',
    fleeTo: null,
    loaded: false,
    members: [],
    size: spec.size,
    respawnGeneration: 0,
    respawnDays: spec.respawnDays,
    lastRespawnDay: 0,
    rng: spec.seed >>> 0,
    t: 0,
  };
}

/** Which kind of node the herd wants at this hour: water morning and evening, bed at night, graze otherwise. */
export function wantedNode(gameTime: number): HerdNode['kind'] {
  const hr = hourOfDay(gameTime);
  if (hr >= 21 || hr < 5) return 'bed';
  if ((hr >= 6 && hr < 8) || (hr >= 17 && hr < 19)) return 'water';
  return 'graze';
}

/**
 * Far simulation: walk the point toward the nearest route node of the wanted kind. Grazing herds drift at 30%
 * of walking pace (70% of their time is grazing). Call with real seconds `dt` and the game time.
 */
export function stepHerdFar(herd: HerdState, route: readonly HerdNode[], gameTime: number, dt: number): HerdState {
  const h: HerdState = { ...herd, members: herd.members };
  if (!route.length) return h;
  const want = wantedNode(gameTime);
  let best = h.node;
  let bestD = Infinity;
  route.forEach((n, i) => {
    if (n.kind !== want) return;
    const d = Math.hypot(n.x - h.x, n.z - h.z);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  h.node = best;
  const n = route[best]!;
  const d = Math.hypot(n.x - h.x, n.z - h.z);
  const pace = 1.7 * (1 - HORSE_TUNABLES.herd.grazeFrac * (d < 50 ? 1 : 0.4));
  const step = Math.min(d, pace * dt);
  if (d > 1e-6) {
    h.x += ((n.x - h.x) / d) * step;
    h.z += ((n.z - h.z) / d) * step;
  }
  h.mode = d < 50 ? 'graze' : 'travel';
  h.t += dt;
  return h;
}

const ROLE_SPEED: Record<HerdRole, number> = { stallion: 1, lead_mare: 1, mare: 1, foal: 0.9, yearling: 1, bachelor: 1 };

/** Materialise individuals around the point when the herd streams in. Deterministic from the herd id and member index. */
export function materializeHerd(herd: HerdState): HerdState {
  const h: HerdState = { ...herd, loaded: true, members: [] };
  const rng = new Rng(seedFrom(herd.id, herd.respawnGeneration));
  for (let i = 0; i < herd.size; i++) {
    let role: HerdRole;
    if (herd.kind === 'bachelor') role = 'bachelor';
    else if (i === 0) role = 'stallion';
    else if (i === 1) role = 'lead_mare';
    else role = rng.chance(0.25) ? 'foal' : rng.chance(0.2) ? 'yearling' : 'mare';
    const ang = rng.range(-Math.PI, Math.PI);
    const r = rng.range(2, 12);
    h.members.push({
      id: `${herd.id}_${i}`,
      seed: seedFrom(herd.id, i, herd.respawnGeneration),
      role,
      x: herd.x + Math.sin(ang) * r,
      z: herd.z - Math.cos(ang) * r,
      heading: rng.range(-Math.PI, Math.PI),
      speed: 0,
      alarmed: false,
      alarmT: 0,
    });
  }
  return h;
}

/** Collapse back to a point (centroid) when the herd streams out. */
export function dematerializeHerd(herd: HerdState): HerdState {
  if (!herd.members.length) return { ...herd, loaded: false };
  const cx = herd.members.reduce((s, m) => s + m.x, 0) / herd.members.length;
  const cz = herd.members.reduce((s, m) => s + m.z, 0) / herd.members.length;
  return { ...herd, loaded: false, x: cx, z: cz, size: herd.members.length, members: [], mode: 'graze', fleeTo: null };
}

export interface HerdThreat {
  id: string;
  x: number;
  z: number;
  /** player_walk, player_crouch, player_gallop (rider), wolf (lone), predator. */
  kind: 'player_walk' | 'player_crouch' | 'player_gallop' | 'wolf' | 'predator';
}

export interface HerdCue {
  type: 'alarm' | 'flee' | 'stallion_charge' | 'regroup';
  member?: string;
  bluff?: boolean;
  target?: string;
}

export function flightDistance(kind: HerdThreat['kind'], legendary: boolean, tun: HorseTunables = HORSE_TUNABLES): number {
  const t = tun.herd;
  const base = kind === 'player_crouch' ? t.flightCrouch : kind === 'player_gallop' ? t.flightGallop : t.flightWalk;
  return base * (legendary ? t.legendaryMult : 1);
}

/**
 * Near simulation, one step: boids (separation 2.5 m, alignment 0.6, cohesion within 20 m), flight distances, alarm
 * spread within 40 m after 0.3 s, flight of 300 to 500 m at gallop (lead mare in front, stallion last), regroup.
 * The stallion charges a lone wolf within 30 m instead of fleeing (a bluff 70% of the time, seeded).
 */
export function stepHerdNear(herd: HerdState, threats: readonly HerdThreat[], dt: number, gallopMps = 14, tun: HorseTunables = HORSE_TUNABLES): { herd: HerdState; cues: HerdCue[] } {
  const t = tun.herd;
  const h: HerdState = { ...herd, members: herd.members.map((m) => ({ ...m })), fleeTo: herd.fleeTo ? { ...herd.fleeTo } : null };
  const cues: HerdCue[] = [];
  const rng = new Rng(h.rng);
  h.t += dt;
  // alarm: a member past its flight distance alarms; others within 40 m follow after 0.3 s
  let source: HerdThreat | null = null;
  for (const m of h.members) {
    for (const th of threats) {
      if (th.kind === 'wolf' && m.role === 'stallion') continue;
      const d = Math.hypot(th.x - m.x, th.z - m.z);
      const fd = th.kind === 'wolf' || th.kind === 'predator' ? t.flightWalk : flightDistance(th.kind, h.legendary, tun);
      if (d < fd && !m.alarmed) {
        m.alarmed = true;
        m.alarmT = t.alarmDelay;
        source = th;
        cues.push({ type: 'alarm', member: m.id });
      }
    }
  }
  for (const m of h.members) {
    if (!m.alarmed) continue;
    m.alarmT = Math.max(0, m.alarmT - dt);
    if (m.alarmT > 0) continue;
    for (const o of h.members) if (!o.alarmed && Math.hypot(o.x - m.x, o.z - m.z) <= t.alarmRadius) {
      o.alarmed = true;
      o.alarmT = t.alarmDelay;
    }
  }
  // stallion vs a lone wolf
  const stallion = h.members.find((m) => m.role === 'stallion');
  const wolves = threats.filter((th) => th.kind === 'wolf');
  let chargeTarget: HerdThreat | null = null;
  if (stallion && wolves.length === 1) {
    const w = wolves[0]!;
    if (Math.hypot(w.x - stallion.x, w.z - stallion.z) <= t.stallionChargeRadius) {
      chargeTarget = w;
      if (h.mode !== 'flee') cues.push({ type: 'stallion_charge', member: stallion.id, bluff: rng.chance(t.stallionBluff), target: w.id });
    }
  }
  const anyAlarm = h.members.some((m) => m.alarmed && m.alarmT <= 0);
  if (anyAlarm && h.mode !== 'flee') {
    const src = source ?? threats[0] ?? null;
    const cx = h.members.reduce((s, m) => s + m.x, 0) / Math.max(1, h.members.length);
    const cz = h.members.reduce((s, m) => s + m.z, 0) / Math.max(1, h.members.length);
    const away = src ? yawOf(cx - src.x, cz - src.z) : rng.range(-Math.PI, Math.PI);
    const dist = rng.range(t.fleeMin, t.fleeMax);
    const f = fwd(away);
    h.fleeTo = { x: cx + f.x * dist, z: cz + f.z * dist };
    h.mode = 'flee';
    cues.push({ type: 'flee' });
  }
  // movement
  const lead = h.members.find((m) => m.role === 'lead_mare') ?? h.members[0];
  for (const m of h.members) {
    let gx = 0;
    let gz = 0;
    let n = 0;
    let ax = 0;
    let az = 0;
    let sx = 0;
    let sz = 0;
    for (const o of h.members) {
      if (o === m) continue;
      const dx = o.x - m.x;
      const dz = o.z - m.z;
      const d = Math.hypot(dx, dz);
      if (d < t.cohesionRadius) {
        gx += o.x;
        gz += o.z;
        n++;
        ax += Math.sin(o.heading);
        az += -Math.cos(o.heading);
      }
      if (d < t.separation && d > 1e-6) {
        sx -= dx / d;
        sz -= dz / d;
      }
    }
    let tx = 0;
    let tz = 0;
    let speed = 0;
    if (h.mode === 'flee' && h.fleeTo) {
      // lead mare in front, stallion last (aims 12 m short)
      const back = m.role === 'stallion' ? 12 : m === lead ? -6 : 0;
      const dx = h.fleeTo.x - m.x;
      const dz = h.fleeTo.z - m.z;
      const d = Math.hypot(dx, dz) || 1;
      tx = dx / d;
      tz = dz / d;
      speed = gallopMps * ROLE_SPEED[m.role] * (d < back + 5 ? 0.2 : 1);
    } else if (chargeTarget && m === stallion) {
      const dx = chargeTarget.x - m.x;
      const dz = chargeTarget.z - m.z;
      const d = Math.hypot(dx, dz) || 1;
      tx = dx / d;
      tz = dz / d;
      speed = d > 3 ? gallopMps * 0.8 : 0;
    } else {
      // grazing: slow drift toward the cohesion centre
      if (n) {
        tx = gx / n - m.x;
        tz = gz / n - m.z;
      }
      const l = Math.hypot(tx, tz);
      if (l > 1e-6) {
        tx /= l;
        tz /= l;
      }
      speed = l > 8 ? 1.6 : 0.3 * (1 - t.grazeFrac);
    }
    if (n) {
      tx += (ax / n) * t.alignment * 0.5;
      tz += (az / n) * t.alignment * 0.5;
    }
    tx += sx * 1.5;
    tz += sz * 1.5;
    const l = Math.hypot(tx, tz);
    if (l > 1e-6) m.heading = yawOf(tx / l, tz / l);
    m.speed = speed;
    const f = fwd(m.heading);
    m.x += f.x * speed * dt;
    m.z += f.z * speed * dt;
  }
  if (h.mode === 'flee' && h.fleeTo && lead && Math.hypot(h.fleeTo.x - lead.x, h.fleeTo.z - lead.z) < 15) {
    h.mode = 'regroup';
    h.fleeTo = null;
    for (const m of h.members) m.alarmed = false;
    cues.push({ type: 'regroup' });
  } else if (h.mode === 'regroup') h.mode = 'graze';
  h.rng = rng.state;
  return { herd: h, cues };
}

/** A member was tamed or died. */
export function removeMember(herd: HerdState, memberId: string): HerdState {
  return { ...herd, members: herd.members.filter((m) => m.id !== memberId), size: Math.max(0, herd.size - 1) };
}

/** Regain one member per respawn period (game days), drawn with respawn_generation + 1. */
export function respawnHerd(herd: HerdState, gameDay: number, targetSize: number): HerdState {
  if (herd.size >= targetSize || gameDay - herd.lastRespawnDay < herd.respawnDays) return herd;
  return { ...herd, size: clamp(herd.size + 1, 0, targetSize), respawnGeneration: herd.respawnGeneration + 1, lastRespawnDay: gameDay };
}
