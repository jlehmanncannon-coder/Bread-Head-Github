/**
 * Perception (c): vision with build-up and partial visibility of blocky body parts, light and weather terms;
 * hearing by sound kind and loudness with cheap room/ridge occlusion; near misses; ally communication by bark;
 * alarm propagation. Formulas are exported pure; `runPerception` and `intakeSounds` are the budgeted services.
 */
import type { Vec3 } from '../core';
import { bark } from './barks';
import { activeNpc, aliveNpc, arch, castRay, emit, type AiContext } from './context';
import type { ArchetypeDef, PerceptionFile } from './data';
import { angleBetweenDeg, datan2, dclamp, dcos, dsin, hdist, vdist, vsub } from './detMath';
import { isAllyStance, mayFire, npcRelation, type StanceId } from './factions';
import { ensureSlot, findSlot, lkpUncertainty, observe } from './memory';
import type { Figure, SoundEvent } from './ports';
import type { AwarenessState, LightKey, MemorySlot, NpcState } from './types';

// ------------------------------------------------------------------------------------------------- yaw helpers

/** Forward XZ direction for a yaw (radians). Convention shared with the client: yaw 0 faces +Z, yaw +PI/2 faces +X. */
export function yawToDir(yaw: number): { x: number; z: number } {
  return { x: dsin(yaw), z: dcos(yaw) };
}

// ------------------------------------------------------------------------------------------------- pure formulas

export function awarenessStateOf(p: PerceptionFile, a: number): AwarenessState {
  let s: AwarenessState = 'unaware';
  for (const st of p.awareness.states) if (a >= st.min) s = st.id as AwarenessState;
  return s;
}

export function isNight(light: LightKey): boolean {
  return light === 'night_moon' || light === 'night_dark';
}

export interface SightRangeInput {
  light: LightKey;
  targetLit: boolean;
  weather: string;
  profileSightMult: number;
  archetypeSightMult: number;
  state: AwarenessState;
  /** Binocular bonus applies (keen/sentry profile, target inside the 8° cone, alerted or engaged). */
  binoculars: number;
}

/** Sight range (c.2): notice range when unaware/suspicious (×2 alerted), engaged track range when engaged. */
export function sightRange(p: PerceptionFile, i: SightRangeInput): number {
  const key = isNight(i.light) && i.targetLit ? 'night_target_lit' : i.light;
  const w = p.sight.weather_range_mult[i.weather] ?? 1;
  let base: number;
  if (i.state === 'engaged') base = p.sight.engaged_track_range_m[key] ?? p.sight.engaged_track_range_m[i.light]!;
  else base = (p.sight.notice_range_m[key] ?? p.sight.notice_range_m[i.light]!) * (i.state === 'alerted' ? p.sight.alerted_range_mult : 1);
  return base * i.profileSightMult * i.archetypeSightMult * w * (i.binoculars > 0 ? i.binoculars : 1);
}

/** F(d): 60/s at 5 m falling to 10/s at the range edge, 0 beyond. */
export function distanceFill(p: PerceptionFile, d: number, range: number): number {
  if (d > range) return 0;
  const t = dclamp((d - 5) / Math.max(1e-6, range - 5), 0, 1);
  return p.awareness.fill_at_5m_per_s + (p.awareness.fill_at_edge_per_s - p.awareness.fill_at_5m_per_s) * t;
}

/** Cone multiplier by angle off the observer's facing; peripheral only inside 10 m by day, 5 m by night. */
export function coneMult(p: PerceptionFile, angleDeg: number, d: number, night: boolean): number {
  const c = p.sight.cones_deg_half;
  if (angleDeg <= c.focus) return p.sight.cone_mult.focus;
  if (angleDeg <= c.main) return p.sight.cone_mult.main;
  if (angleDeg <= c.peripheral && d <= (night ? p.sight.peripheral_max_range_m.night : p.sight.peripheral_max_range_m.day)) return p.sight.cone_mult.peripheral;
  return 0;
}

export interface FillTerms {
  d: number;
  range: number;
  visFrac: number;
  light: number;
  stance: number;
  motion: number;
  size: number;
  cone: number;
  fillMult: number;
}

/** fill_per_s = F(d) × vis_frac × light × stance × motion × size × cone × profile.fill_mult, capped at 160/s (c.2). */
export function fillRate(p: PerceptionFile, f: FillTerms): number {
  const v = distanceFill(p, f.d, f.range) * f.visFrac * f.light * f.stance * f.motion * f.size * f.cone * f.fillMult;
  return v > 160 ? 160 : v;
}

/** Body-part sample points in world space (perception.json offsets, rotated by yaw, scaled for stance). */
export function bodyPartPoints(p: PerceptionFile, fig: Figure): Vec3[] {
  if (fig.parts && fig.parts.length === p.sight.body_parts.length) return fig.parts;
  const fwd = yawToDir(fig.yaw);
  // right vector = forward rotated -90° about Y
  const rx = fwd.z;
  const rz = -fwd.x;
  const crouch = fig.stance === 'crouch' || fig.stance === 'kneel' ? 0.65 : fig.stance === 'prone' ? 0.2 : 1;
  const lift = fig.mounted ? 1.0 : 0;
  return p.sight.body_parts.map((bp) => ({
    x: fig.pos.x + rx * bp.sample_offset_m[0],
    y: fig.pos.y + bp.sample_offset_m[1] * crouch + lift,
    z: fig.pos.z + rz * bp.sample_offset_m[0],
  }));
}

export function visFracOf(p: PerceptionFile, parts: readonly number[]): number {
  let v = 0;
  for (let i = 0; i < p.sight.body_parts.length; i++) v += p.sight.body_parts[i]!.weight * (parts[i] ?? 0);
  return v;
}

/**
 * Which parts to sample this update: head and torso every update plus one limb in rotation (3 rays inside 30 m);
 * beyond 30 m 2 rays: torso plus one of (head, limbs) in rotation. Returns part indices.
 */
export function partsToSample(cursor: number, near: boolean): { parts: number[]; next: number } {
  if (near) return { parts: [0, 1, 2 + (cursor % 4)], next: cursor + 1 };
  const others = [0, 2, 3, 4, 5];
  return { parts: [1, others[cursor % others.length]!], next: cursor + 1 };
}

/** Light multiplier for the target (c.2). */
export function lightMult(p: PerceptionFile, light: LightKey, interior: 'lit' | 'dark' | null, targetLit: boolean): number {
  const lm = p.sight.light_mult;
  if (targetLit) return lm['target_lantern_or_lit'] ?? 1;
  if (interior === 'lit') return lm['interior_lit'] ?? 0.9;
  if (interior === 'dark') return lm['interior_dark'] ?? 0.35;
  return lm[light] ?? 1;
}

export function eyeHeight(p: PerceptionFile, stance: string, mounted: boolean): number {
  if (mounted) return p.sight.eye_height_m.mounted;
  return stance === 'crouch' || stance === 'kneel' || stance === 'prone' ? p.sight.eye_height_m.crouched : p.sight.eye_height_m.standing;
}

/** Hearing radius after multipliers (c.3). */
export function hearingRadius(radius: number, hearingMult: number, masking: number, occlusion: number): number {
  return radius * hearingMult * masking * occlusion;
}

/** Room / ridge occlusion multiplier (c.3); no rays. */
export function soundOcclusion(p: PerceptionFile, roomA: number, roomB: number, buildingOf: (room: number) => number, ridge: boolean): number {
  const o = p.hearing.occlusion;
  let m = 1;
  if (roomA !== roomB) {
    if (roomA === 0 || roomB === 0) m *= o.inside_vs_outside_mult;
    else if (buildingOf(roomA) === buildingOf(roomB)) m *= o.different_room_mult;
    else m *= o.inside_vs_outside_mult * o.inside_vs_outside_mult;
  } else m *= o.same_building_room_mult;
  if (ridge) m *= o.ridge_block_mult;
  return m;
}

// ------------------------------------------------------------------------------------------------- awareness helpers

export function npcAwareness(n: NpcState): number {
  let a = n.alarm;
  for (const s of n.memory) if (s.threat > 0 && s.awareness > a) a = s.awareness;
  return a;
}

/** Raise an NPC to engaged on a slot (engaged_on events, c.1). */
export function engage(ctx: AiContext, n: NpcState, slot: MemorySlot): void {
  slot.awareness = 100;
  slot.threat = Math.max(slot.threat, 1);
  slot.engagedUntil = ctx.t + ctx.data.perception.awareness.hold_engaged_after_contact_lost_s;
  slot.lastStimulusTime = ctx.t;
  if (n.stats.engagedAt < 0) n.stats.engagedAt = ctx.t;
}

function partCount(ctx: AiContext): number {
  return ctx.data.perception.sight.body_parts.length;
}

/** Memory slot for a figure, created on demand. */
export function slotFor(ctx: AiContext, n: NpcState, fig: Figure, source: MemorySlot['source'], unc0: number): MemorySlot {
  return ensureSlot(n, fig.id, fig.kind === 'player' ? 'player' : fig.faction, fig.kind === 'player', fig.pos, ctx.t, source, unc0, ctx.data.perception.memory, partCount(ctx));
}

// ------------------------------------------------------------------------------------------------- vision service

interface PairWork {
  n: NpcState;
  fig: Figure;
  stance: StanceId;
  force: boolean;
}

function targetStanceMult(p: PerceptionFile, ctx: AiContext, fig: Figure): number {
  const sm = p.sight.stance_mult;
  if (fig.kind === 'player' && ctx.player) {
    const cs = ctx.player.coverState;
    if (cs === 'in_cover') return sm['in_cover_hidden'] ?? 0;
    if (cs === 'peeking' || cs === 'leaning' || cs === 'blind_firing') return sm['in_cover_peeking'] ?? 0.5;
  } else {
    const npc = ctx.npcById[fig.id];
    if (npc && npc.flags.inCover) return npc.flags.peeking ? (sm['in_cover_peeking'] ?? 0.5) : (sm['in_cover_hidden'] ?? 0);
  }
  if (fig.stance === 'swimming') return sm['swimming'] ?? 0.3;
  if (fig.stance === 'underwater') return sm['underwater'] ?? 0;
  if (fig.stance === 'crouch' || fig.stance === 'kneel' || fig.stance === 'prone') return sm['crouched'] ?? 0.6;
  return sm['standing'] ?? 1;
}

/**
 * The hidden-in-cover stance multiplier must not stop the brain tracking someone who is visibly exposed by the rays,
 * so it scales the fill only (detection build-up), never the visibility test itself.
 */
function updatePair(ctx: AiContext, w: PairWork, simplified: boolean): void {
  const p = ctx.data.perception;
  const { n, fig } = w;
  const a = arch(ctx, n);
  const prof = p.profiles[a.perception.profile] ?? p.profiles['standard']!;
  const slot = findSlot(n, fig.id);
  const awareness = slot ? slot.awareness : 0;
  const state = awarenessStateOf(p, Math.max(awareness, n.alarm >= 70 && awareness >= 30 ? 70 : awareness));
  const light = ctx.ports.env.light();
  const night = isNight(light);
  const targetLit = fig.lit || !!fig.firedRecently;
  const d = vdist(n.pos, fig.pos);
  const fwd = yawToDir(n.yaw);
  const angle = angleBetweenDeg({ x: fwd.x, y: 0, z: fwd.z }, { x: fig.pos.x - n.pos.x, y: 0, z: fig.pos.z - n.pos.z });
  const binoc = prof.binoculars && (state === 'alerted' || state === 'engaged') && angle <= (prof.binocular_cone_half_deg ?? 8) ? (prof.binocular_range_mult ?? 2) : 0;
  let range = sightRange(p, {
    light,
    targetLit,
    weather: ctx.ports.env.weather(),
    profileSightMult: prof.sight_mult,
    archetypeSightMult: a.perception.sight_mult,
    state,
    binoculars: binoc,
  });
  if (simplified) range *= 0.5;
  if (d > range) return; // costs nothing (distance check first)
  const cone = coneMult(p, angle, d, night);
  // Engaged observers keep tracking a target they know about even outside the cone (they turn toward it).
  const tracking = state === 'engaged' && slot && slot.lastSeenTime >= 0 && ctx.t - slot.lastSeenTime < 2;
  if (cone <= 0 && !tracking) return; // cone check second
  if (slot && ctx.tick < slot.nextVisTick) return;
  // Rays last.
  const near = d < 30;
  const pts = bodyPartPoints(p, fig);
  const eye = { x: n.pos.x, y: n.pos.y + eyeHeight(p, n.stance, n.flags.mounted), z: n.pos.z };
  const sel = simplified ? { parts: [1], next: (slot?.partCursor ?? 0) + 1 } : partsToSample(slot?.partCursor ?? 0, near);
  const need = sel.parts.length;
  if (!w.force && ctx.used.rays + need > ctx.budget.rays) return; // slips to the next tick
  const sl = slot ?? slotFor(ctx, n, fig, 'sight', p.memory.lkp_uncertainty_m.cap);
  const foliage = fig.inFoliage && (fig.stance === 'crouch' || fig.stance === 'prone') ? p.sight.foliage_mult_crouched : 1;
  for (const pi of sel.parts) {
    const r = castRay(ctx, eye, pts[pi]!, 'rays', true)!;
    let v = r.blocked ? 0 : 1;
    if (v > 0 && r.smoke > 0) for (let k = 0; k < r.smoke; k++) v *= p.sight.smoke_transmission_per_puff;
    sl.parts[pi] = v * foliage;
  }
  if (simplified) for (let i = 0; i < sl.parts.length; i++) sl.parts[i] = sl.parts[1]!;
  sl.partCursor = sel.next;
  sl.visFrac = visFracOf(p, sl.parts);
  const elapsed = Math.max(ctx.dt, ctx.t - sl.lastVisT);
  sl.lastVisT = ctx.t;
  const st2 = awarenessStateOf(p, sl.awareness);
  const interval = simplified
    ? 0.5
    : st2 === 'engaged'
      ? p.sight.update_interval_s.engaged
      : st2 === 'alerted'
        ? p.sight.update_interval_s.alerted
        : d <= range / (st2 === 'unaware' || st2 === 'suspicious' ? 1 : 2)
          ? p.sight.update_interval_s.unaware_near
          : p.sight.update_interval_s.unaware_far;
  sl.nextVisTick = ctx.tick + Math.max(1, Math.round(interval / ctx.dt));
  const visible = sl.visFrac >= p.sight.visible_threshold;
  if (!visible) {
    if (sl.visibleSince >= 0) {
      sl.lostAt = ctx.t;
      sl.trackBeforeLoss = ctx.t - sl.visibleSince;
      sl.visibleSince = -1;
    }
    return;
  }
  // Visible.
  const firstSight = sl.lastSeenTime < 0;
  observe(sl, fig.pos, fig.vel, ctx.t, elapsed, p.memory);
  if (sl.visibleSince < 0) sl.visibleSince = ctx.t;
  sl.threat = mayFire(w.stance) ? 1 : w.stance === 'wary' ? 0.3 : 0;
  sl.inCover = fig.kind === 'player' && !!ctx.player && ctx.player.coverState !== 'none';
  if (sl.inCover && ctx.player?.coverNormal) sl.coverNormal = { ...ctx.player.coverNormal };
  const terms: FillTerms = {
    d,
    range,
    visFrac: sl.visFrac,
    light: lightMult(p, light, ctx.ports.env.interior(fig.pos), targetLit),
    stance: targetStanceMult(p, ctx, fig),
    motion: p.sight.motion_mult[fig.motion] ?? 1,
    size: fig.mounted ? (p.sight.target_size_mult['mounted'] ?? 1.5) : 1,
    cone: cone > 0 ? cone : p.sight.cone_mult.peripheral,
    fillMult: prof.fill_mult,
  };
  // A target already fully visible to an alerted observer is tracked even if its stance term is 0 (peeking out).
  const fill = fillRate(p, { ...terms, stance: Math.max(terms.stance, 0.5) });
  const before = sl.awareness;
  sl.awareness = Math.min(100, sl.awareness + fill * elapsed);
  sl.lastStimulusTime = ctx.t;
  if (sl.awareness >= 100) {
    sl.engagedUntil = ctx.t + p.awareness.hold_engaged_after_contact_lost_s;
    if (n.stats.engagedAt < 0 && sl.threat >= 1) n.stats.engagedAt = ctx.t;
  }
  if (firstSight && fig.kind === 'animal' && w.stance === 'predator_threat') bark(ctx, n, 'ai.animal.threat_seen', { refPos: fig.pos });
  if (before < 100 && sl.awareness >= 100 && sl.threat >= 1) {
    emit(ctx, 'ai.perception.engaged', { npc: n.id, target: fig.id, t: ctx.t, firstSight });
  }
}

/** Stage 2: vision for every full NPC (and a reduced pass for simplified ones), within the ray budget. */
export function runPerception(ctx: AiContext): void {
  const work: PairWork[] = [];
  const forced: PairWork[] = [];
  const civHalf = ctx.st.quality >= 1;
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n) || n.flags.downed || n.lod > 1) continue;
    if (n.lod === 1 && (ctx.tick + n.slot) % 30 !== 0) continue; // one torso ray per 0.5 s
    const a = arch(ctx, n);
    if (civHalf && a.class === 'civilian' && (ctx.tick + n.slot) % 2 === 1) continue;
    const holdsToken = n.tokens.fire || n.tokens.capture;
    for (const fig of ctx.figs) {
      if (fig.id === n.id || !fig.alive) continue;
      const s = npcRelation(ctx, n, fig);
      if (isAllyStance(s) || (s === 'neutral' && fig.kind !== 'player')) continue;
      const pw = { n, fig, stance: s, force: holdsToken && n.lod === 0 };
      (pw.force ? forced : work).push(pw);
    }
  }
  for (const w of forced) updatePair(ctx, w, false);
  for (const w of work) updatePair(ctx, w, w.n.lod === 1);
}

/** Awareness drain and engaged hold for every slot (no rays). Called once per step after vision. */
export function decayAwareness(ctx: AiContext): void {
  const p = ctx.data.perception;
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n)) continue;
    for (const s of n.memory) {
      if (s.lastSeenTime === ctx.t) continue;
      if (s.engagedUntil > ctx.t) {
        s.awareness = 100;
        continue;
      }
      if (ctx.t - s.lastStimulusTime > p.awareness.drain_delay_s && s.awareness > 0) s.awareness = Math.max(0, s.awareness - p.awareness.drain_per_s * ctx.dt);
    }
    if (n.alarm > 0 && n.alarmHoldUntil < ctx.t) n.alarm = Math.max(0, n.alarm - p.awareness.drain_per_s * 0.25 * ctx.dt);
    const prev = n.awarenessState;
    n.awarenessState = awarenessStateOf(p, npcAwareness(n));
    if ((prev === 'unaware' || prev === 'suspicious') && (n.awarenessState === 'alerted' || n.awarenessState === 'engaged') && n.alarmRelayTick < 0) {
      n.alarmRelayTick = ctx.tick + Math.round(ctx.data.perception.communication.alarm.hop_delay_s / ctx.dt);
    }
    if (prev !== n.awarenessState) emit(ctx, 'ai.awareness', { npc: n.id, from: prev, to: n.awarenessState, t: ctx.t });
  }
}

// ------------------------------------------------------------------------------------------------- hearing

function soundKindRadiusKey(s: SoundEvent): 'gunshot' | 'other' {
  return s.kind === 'gunshot' || s.kind === 'explosion' ? 'gunshot' : 'other';
}

/** Stage 1 (part): sounds heard this step (c.3). */
export function intakeSounds(ctx: AiContext): void {
  const p = ctx.data.perception;
  for (const s of ctx.inputs.sounds) {
    const srcFig = s.sourceId ? (ctx.figById[s.sourceId] ?? null) : null;
    const roomS = ctx.ports.nav.roomId(s.pos);
    for (const n of ctx.st.npcs) {
      if (!aliveNpc(n) || n.lod > 1 || n.id === s.sourceId) continue;
      const d = vdist(n.pos, s.pos);
      if (d > s.radius * 1.6) continue; // cheap reject before any port call (1.6 = max hearing mult × surface)
      const a = arch(ctx, n);
      const prof = p.profiles[a.perception.profile] ?? p.profiles['standard']!;
      const roomN = ctx.ports.nav.roomId(n.pos);
      const mid = { x: (s.pos.x + n.pos.x) / 2, z: (s.pos.z + n.pos.z) / 2 };
      const midLineY = (s.pos.y + n.pos.y) / 2 + 1;
      const ridge = ctx.ports.world.terrainHeight(mid.x, mid.z) > midLineY + 2;
      const occ = soundOcclusion(p, roomS, roomN, (r) => Math.floor(r / 16), ridge);
      let r = hearingRadius(s.radius, prof.hearing_mult * a.perception.hearing_mult, ctx.ports.env.masking(n.pos), occ);
      if (soundKindRadiusKey(s) === 'gunshot' && roomS !== roomN) r = Math.min(r, p.hearing.gunshot.through_walls_cap_m);
      if (d > r) continue;
      hearSound(ctx, n, a, s, srcFig, d, r);
    }
  }
}

function hearSound(ctx: AiContext, n: NpcState, _a: ArchetypeDef, s: SoundEvent, src: Figure | null, d: number, r: number): void {
  const p = ctx.data.perception;
  const stance = src ? npcRelation(ctx, n, src) : 'neutral';
  const hostile = src && (mayFire(stance) || stance === 'wary');
  if (s.kind === 'gunshot' || s.kind === 'explosion') {
    const close = d <= r * p.hearing.gunshot.alert_within_frac;
    if (src && hostile) {
      const sl = slotFor(ctx, n, src, 'sound', close ? p.hearing.gunshot.position_error_frac_of_distance * d : d * 0.5);
      if (sl.source !== 'sight' || ctx.t - sl.lastSeenTime > 0.5) {
        sl.lkp = { ...s.pos };
        sl.lkpTime = ctx.t;
        sl.lkpUnc0 = close ? p.hearing.gunshot.position_error_frac_of_distance * d : d * 0.5;
        sl.source = 'sound';
      }
      sl.threat = Math.max(sl.threat, mayFire(stance) ? 1 : 0.3);
      sl.awareness = Math.max(sl.awareness, close ? 70 : 30);
      sl.lastStimulusTime = ctx.t;
    } else {
      // An ally's or unknown shot: alarm without a position.
      n.alarm = Math.max(n.alarm, close ? 70 : 30);
      n.alarmHoldUntil = ctx.t + 10;
    }
    if (close) interrupt(ctx, n);
    return;
  }
  if (s.kind === 'bell' || s.kind === 'whistle') {
    n.alarm = Math.max(n.alarm, 70);
    n.alarmHoldUntil = ctx.t + 30;
    return;
  }
  // Footsteps and other sounds: +25 × (1 − d/r) once.
  const add = 25 * (1 - d / r);
  if (src && hostile) {
    const sl = slotFor(ctx, n, src, 'sound', Math.max(2, d * 0.3));
    sl.awareness = Math.min(100, sl.awareness + add);
    sl.threat = Math.max(sl.threat, mayFire(stance) ? 1 : 0.3);
    sl.lastStimulusTime = ctx.t;
    if (sl.source !== 'sight') {
      sl.lkp = { ...s.pos };
      sl.lkpTime = ctx.t;
      sl.lkpUnc0 = Math.max(2, d * 0.3);
    }
  } else {
    n.alarm = Math.min(100, n.alarm + add);
    n.alarmHoldUntil = ctx.t + 3;
  }
}

/** Schedule a think on the next tick (interrupt, b.3), at most once per 0.2 s. */
export function interrupt(ctx: AiContext, n: NpcState): void {
  const gapTicks = Math.round(ctx.cfg.interruptMinGap_s / ctx.dt);
  if (ctx.tick - n.lastInterruptTick < gapTicks) return;
  n.lastInterruptTick = ctx.tick;
  if (n.nextThinkTick > ctx.tick + 1) n.nextThinkTick = ctx.tick + 1;
}

// ------------------------------------------------------------------------------------------------- communication

/** Share the speaker's memory of `entity` with allies in shout range (c.5); called when a PendingShare comes due. */
export function deliverShares(ctx: AiContext): void {
  const p = ctx.data.perception;
  const keep: typeof ctx.st.pendingShares = [];
  for (const ps of ctx.st.pendingShares) {
    if (ps.dueAt > ctx.t) {
      keep.push(ps);
      continue;
    }
    const sp = ctx.npcById[ps.speaker];
    // Killable: the share only lands if the speaker survives the bark (c.5, g.3 rule 4).
    if (!sp || !activeNpc(sp)) {
      emit(ctx, 'ai.bark.cut_off', { npc: ps.speaker, t: ctx.t });
      continue;
    }
    const src = findSlot(sp, ps.entity);
    const roomS = ctx.ports.nav.roomId(sp.pos);
    for (const n of ctx.st.npcs) {
      if (n === sp || !activeNpc(n) || n.lod > 1) continue;
      if (n.faction !== sp.faction && n.squad !== sp.squad) continue;
      const roomN = ctx.ports.nav.roomId(n.pos);
      const shout = roomS === 0 && roomN === 0 ? p.communication.shout_radius_m.outdoor : roomS === roomN ? p.communication.shout_radius_m.indoor_same_room : p.communication.shout_radius_m.indoor_other_room;
      const radius = ps.alarmOnly ? ps.radius : Math.min(ps.radius, shout);
      if (hdist(n.pos, sp.pos) > radius) continue;
      if (ps.alarmOnly || !src) {
        n.alarm = Math.max(n.alarm, 70);
        n.alarmHoldUntil = ctx.t + 20;
        continue;
      }
      const fig = ctx.figById[ps.entity];
      if (!fig) continue;
      const sl = slotFor(ctx, n, fig, 'told', lkpUncertainty(src, ctx.t, p.memory) + 2);
      if (sl.source !== 'sight' || ctx.t - sl.lastSeenTime > 1) {
        sl.lkp = { ...src.lkp };
        sl.lkpTime = ctx.t;
        sl.lkpUnc0 = lkpUncertainty(src, ctx.t, p.memory) + 2;
        sl.vel = { ...src.vel };
        sl.source = 'told';
      }
      sl.inCover = src.inCover;
      sl.coverNormal = { ...src.coverNormal };
      sl.threat = Math.max(sl.threat, src.threat);
      engage(ctx, n, sl); // told_with_position -> engaged (c.1)
      interrupt(ctx, n);
    }
  }
  ctx.st.pendingShares = keep;
}

/** Alarm relay hops (c.5): each alerted NPC relays to allies within 40 m after 0.8 s. Bells and whistles too. */
export function propagateAlarms(ctx: AiContext): void {
  const al = ctx.data.perception.communication.alarm;
  for (const n of ctx.st.npcs) {
    if (n.alarmRelayTick < 0 || n.alarmRelayTick > ctx.tick) continue;
    n.alarmRelayTick = -2; // relayed (−2 = done until calm again)
    if (!activeNpc(n)) continue;
    for (const m of ctx.st.npcs) {
      if (m === n || !aliveNpc(m) || m.lod > 1 || m.faction !== n.faction) continue;
      if (hdist(m.pos, n.pos) > al.hop_radius_m) continue;
      if (m.alarm < 70) {
        m.alarm = 70;
        m.alarmHoldUntil = ctx.t + 20;
      }
    }
  }
  for (const sig of ctx.inputs.signals) {
    const radius = sig.kind === 'bell' ? al.bell_radius_m : sig.kind === 'whistle' ? ctx.data.perception.communication.leader_whistle_radius_m : sig.radius;
    for (const m of ctx.st.npcs) {
      if (!aliveNpc(m)) continue;
      if (sig.faction && m.faction !== sig.faction) continue;
      if (hdist(m.pos, sig.pos) <= radius) {
        m.alarm = Math.max(m.alarm, 70);
        m.alarmHoldUntil = ctx.t + 30;
      }
    }
  }
}

/** Distance helper used by other modules: is p within the player's camera frustum expanded by `expandDeg`? */
export function inPlayerFrustum(ctx: AiContext, p: Vec3, expandDeg = 0): boolean {
  const pl = ctx.player;
  if (!pl) return false;
  const cam = pl.camera;
  const v = vsub(p, cam.pos);
  const fx = cam.forward;
  // Horizontal and vertical angles relative to forward.
  const fh = Math.sqrt(fx.x * fx.x + fx.z * fx.z);
  if (fh < 1e-9) return false;
  const hx = fx.x / fh;
  const hz = fx.z / fh;
  const along = v.x * hx + v.z * hz;
  if (along <= 0) return false;
  const lateral = -v.x * hz + v.z * hx;
  const hAng = (Math.abs(datan2(lateral, along)) * 180) / Math.PI;
  const vAng = (Math.abs(datan2(v.y - (fx.y / Math.max(1e-9, fh)) * along, along)) * 180) / Math.PI;
  return hAng <= cam.hFovDeg / 2 + expandDeg && vAng <= cam.vFovDeg / 2 + expandDeg;
}
