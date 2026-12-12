/**
 * AI events on the core EventBus. Every hook in data/ai/barks_hooks.json is emitted under its own name (the bark
 * itself, if a line plays, is the separate `ai.bark` event); the rest are state facts the client, audio, HUD, law
 * and tests listen to. Payloads always carry `t` (world seconds) and usually `npc` (entity id).
 */
import type { Effect, Vec3 } from '../core';
import type { AwarenessState, CapturePhase, FireMode, IntentId, Lod, PlanId, QualityLevel, TelegraphKind, TokenKind } from './types';

/** Payload of every bark-hook event (barks_hooks.json `event`). */
export interface AiHookEvent {
  npc: string;
  squad: number;
  t: number;
  /** Position the bark refers to ({landmark}, {side}), if any. */
  ref: Vec3 | null;
  /** Entity whose memory the bark shares, if any. */
  entity: string | null;
  [extra: string]: unknown;
}

export interface AiBarkEvent {
  npc: string;
  category: string;
  hook: string;
  landmark: string | null;
  side: 'left' | 'right' | null;
  exploitable: boolean;
  /** Deterministic line-selection seed (rng 'barks'); writers' line pools pick with it, avoiding the last 3. */
  variant: number;
  squad: number;
  t: number;
}

export interface AiShotEvent {
  npc: string;
  target: string;
  shotId: number;
  mode: FireMode;
  /** Why a hit-intent became a miss: no_token, no_telegraph, interval, warning, not_visible, not_seen, spacing, roll. */
  reason: string;
  p: number;
  roll: number;
  terms: Record<string, number>;
  lethal: boolean;
  t: number;
  impactAt: number;
  offscreen: boolean;
}

export interface AiWitnessEvent {
  npc_id: string;
  deed_id: string;
  channel: 'sight' | 'sound' | 'told';
  clarity: number;
  identified: boolean;
  t: number;
}

type Generic = { t: number; [k: string]: unknown };

export const BARK_HOOK_EVENTS = [
  'ai.perception.first_contact',
  'ai.perception.lost_contact',
  'ai.weapon.reload_started',
  'ai.weapon.empty_switch',
  'ai.move.request_cover',
  'ai.move.bound_started',
  'ai.squad.flank_started',
  'ai.squad.plan_flank',
  'ai.squad.plan_hold',
  'ai.squad.plan_rush',
  'ai.squad.plan_fall_back',
  'ai.behaviour.rush_started',
  'ai.behaviour.explosive_lit',
  'ai.state.suppressed',
  'ai.damage.hit_survived',
  'ai.damage.near_miss',
  'ai.damage.hat_lost',
  'ai.damage.buckle',
  'ai.damage.disarmed',
  'ai.squad.ally_downed',
  'ai.squad.leader_down',
  'ai.squad.succession',
  'ai.behaviour.drag_started',
  'ai.state.surrender',
  'ai.state.flee',
  'ai.squad.taunt_window',
  'ai.squad.search_started',
  'ai.squad.search_ended',
  'ai.perception.player_reload_seen',
  'ai.squad.player_pinned',
  'ai.perception.player_peek_spot_repeat',
  'ai.perception.player_glint_seen',
  'ai.law.warning',
  'ai.law.surrender_accepted',
  'ai.law.arrest_approach',
  'ai.hunter.intro',
  'ai.hunter.alive_reminder',
  'ai.guard.alarm',
  'ai.plunkett.approach',
  'ai.plunkett.request_tick',
  'ai.plunkett.capture_windup',
  'ai.plunkett.stinger_hit',
  'ai.plunkett.first_lethal_shot',
  'ai.plunkett.agent_killed',
  'ai.plunkett.bureaucracy',
  'ai.plunkett.formation_change',
  'ai.plunkett.bagged',
  'ai.plunkett.escaped',
  'ai.companion.target_called',
  'ai.companion.move_request',
  'ai.companion.suppressing',
  'ai.companion.revive_started',
  'ai.companion.downed',
  'ai.companion.command_ack',
  'ai.companion.player_kill',
  'ai.civilian.panic',
  'ai.civilian.report_started',
  'ai.civilian.gawking',
  'ai.civilian.cowering',
  'ai.civilian.looting',
  'ai.duel.standoff',
  'ai.duel.nervous_tell',
  'ai.animal.threat_seen',
] as const;

declare module '../core/events' {
  interface RuleEvents {
    // --- bark hooks (barks_hooks.json) ---
    'ai.perception.first_contact': AiHookEvent;
    'ai.perception.lost_contact': AiHookEvent;
    'ai.weapon.reload_started': AiHookEvent;
    'ai.weapon.empty_switch': AiHookEvent;
    'ai.move.request_cover': AiHookEvent;
    'ai.move.bound_started': AiHookEvent;
    'ai.squad.flank_started': AiHookEvent;
    'ai.squad.plan_flank': AiHookEvent;
    'ai.squad.plan_hold': AiHookEvent;
    'ai.squad.plan_rush': AiHookEvent;
    'ai.squad.plan_fall_back': AiHookEvent;
    'ai.behaviour.rush_started': AiHookEvent;
    'ai.behaviour.explosive_lit': AiHookEvent;
    'ai.state.suppressed': AiHookEvent;
    'ai.damage.hit_survived': AiHookEvent;
    'ai.damage.near_miss': AiHookEvent;
    'ai.damage.hat_lost': AiHookEvent;
    'ai.damage.buckle': AiHookEvent;
    'ai.damage.disarmed': AiHookEvent;
    'ai.squad.ally_downed': AiHookEvent;
    'ai.squad.leader_down': AiHookEvent;
    'ai.squad.succession': AiHookEvent;
    'ai.behaviour.drag_started': AiHookEvent;
    'ai.state.surrender': AiHookEvent;
    'ai.state.flee': AiHookEvent;
    'ai.squad.taunt_window': AiHookEvent;
    'ai.squad.search_started': AiHookEvent;
    'ai.squad.search_ended': AiHookEvent;
    'ai.perception.player_reload_seen': AiHookEvent;
    'ai.squad.player_pinned': AiHookEvent;
    'ai.perception.player_peek_spot_repeat': AiHookEvent;
    'ai.perception.player_glint_seen': AiHookEvent;
    'ai.law.warning': AiHookEvent;
    'ai.law.surrender_accepted': AiHookEvent;
    'ai.law.arrest_approach': AiHookEvent;
    'ai.hunter.intro': AiHookEvent;
    'ai.hunter.alive_reminder': AiHookEvent;
    'ai.guard.alarm': AiHookEvent;
    'ai.plunkett.approach': AiHookEvent;
    'ai.plunkett.request_tick': AiHookEvent;
    'ai.plunkett.capture_windup': AiHookEvent;
    'ai.plunkett.stinger_hit': AiHookEvent;
    'ai.plunkett.first_lethal_shot': AiHookEvent;
    'ai.plunkett.agent_killed': AiHookEvent;
    'ai.plunkett.bureaucracy': AiHookEvent;
    'ai.plunkett.formation_change': AiHookEvent;
    'ai.plunkett.bagged': AiHookEvent;
    'ai.plunkett.escaped': AiHookEvent;
    'ai.companion.target_called': AiHookEvent;
    'ai.companion.move_request': AiHookEvent;
    'ai.companion.suppressing': AiHookEvent;
    'ai.companion.revive_started': AiHookEvent;
    'ai.companion.downed': AiHookEvent;
    'ai.companion.command_ack': AiHookEvent;
    'ai.companion.player_kill': AiHookEvent;
    'ai.civilian.panic': AiHookEvent;
    'ai.civilian.report_started': AiHookEvent;
    'ai.civilian.gawking': AiHookEvent;
    'ai.civilian.cowering': AiHookEvent;
    'ai.civilian.looting': AiHookEvent;
    'ai.duel.standoff': AiHookEvent;
    'ai.duel.nervous_tell': AiHookEvent;
    'ai.animal.threat_seen': AiHookEvent;
    // --- audio / subtitles ---
    'ai.bark': AiBarkEvent;
    'ai.bark.cut_off': Generic;
    // --- combat facts ---
    'ai.shot': AiShotEvent;
    'ai.telegraph': { npc: string; kind: TelegraphKind; duration_s: number; target: string | null; t: number };
    'ai.intent': { npc: string; from: IntentId; to: IntentId; t: number; scores: Partial<Record<IntentId, number>> };
    'ai.awareness': { npc: string; from: AwarenessState; to: AwarenessState; t: number };
    'ai.perception.engaged': Generic;
    'ai.seen_by_player': Generic;
    'ai.token.granted': { npc: string; token: TokenKind; t: number };
    'ai.token.revoked': { npc: string; token: TokenKind; t: number };
    'ai.squad.plan': { squad: number; from: PlanId; to: PlanId; t: number };
    'ai.squad.flank_aborted': Generic;
    'ai.squad.flank_executed': Generic;
    'ai.squad.headless': Generic;
    'ai.cover.settled': Generic;
    'ai.behaviour.explosive_thrown': Generic;
    'ai.behaviour.drag_done': Generic;
    'ai.sniper.relocate': Generic;
    'ai.ambush.tell': Generic;
    'ai.ambush.trigger': Generic;
    'ai.last_stand': Generic;
    'ai.mercy': Generic;
    'ai.npc.dead': Generic;
    'ai.npc.downed': Generic;
    'ai.npc.fled': Generic;
    'ai.npc.bleed_out': Generic;
    'ai.state.fake_surrender_rearm': Generic;
    'ai.lod': { npc: string; from: Lod; to: Lod; t: number };
    'ai.lod.place': Generic;
    'ai.quality': { level: QualityLevel; tick: number };
    'ai.debug.open_stand_violation': Generic;
    // --- law hand-off (l) ---
    'ai.witness': AiWitnessEvent;
    'ai.civilian.state': Generic;
    // --- agency (j.4) ---
    'ai.capture.phase': { squad: number; from: CapturePhase; to: CapturePhase; t: number };
    'ai.capture.effect': { effect: Effect; agent: string | null; t: number };
    'ai.plunkett.capture_throw': Generic;
    'ai.plunkett.protocol_c': Generic;
    'ai.plunkett.reinforce': Generic;
    'ai.plunkett.stalemate': Generic;
    'ai.plunkett.withdrawn': Generic;
    'ai.plunkett.business_card': Generic;
    // --- companions (k) ---
    'ai.companion.covering': Generic;
    'ai.companion.cut_free': Generic;
    'ai.companion.kill_share_limit': Generic;
    'ai.companion.revived': Generic;
    // --- duels (m) ---
    'ai.duel.early_draw': Generic;
    'ai.duel.shot': Generic;
  }
}

export {};
