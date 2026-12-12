/**
 * Slot rules and autosave rules as pure decisions (design/systems.md 18.2, data/systems/save.json).
 * The data file is passed in; the client asks these functions and then writes through the storage port.
 */
import type { SaveManifest, SlotKind } from './types';

/** data/systems/save.json (the parts these rules read). */
export interface SaveRulesData {
  slots: { manual: number; quicksave: number; autosave_ring: number; mission_start_per_active_mission: number };
  autosave_triggers: string[];
  safe_requires: string[];
  storage: { target_max_bytes: number };
}

/** The live facts the safety rule needs. The client fills it each time it asks. */
export interface SafetyState {
  in_combat: boolean;
  /** Law Response Tier in the current region. */
  law_tier: number;
  agency_encounter_active: boolean;
  in_capture_car: boolean;
  in_minigame: boolean;
  on_ground: boolean;
}

const SAFE_CHECKS: Record<string, (s: SafetyState) => boolean> = {
  not_in_combat: (s) => !s.in_combat,
  law_tier_0_current_region: (s) => s.law_tier === 0,
  no_agency_encounter: (s) => !s.agency_encounter_active,
  not_in_capture_car: (s) => !s.in_capture_car,
  not_in_minigame: (s) => !s.in_minigame,
  on_ground: (s) => s.on_ground,
};

/** "Safe" per save.json safe_requires. Unknown requirement ids fail closed and are named. */
export function isSafe(state: SafetyState, data: SaveRulesData): { safe: boolean; reasons: string[] } {
  const reasons: string[] = [];
  for (const r of data.safe_requires) {
    const f = SAFE_CHECKS[r];
    if (!f) reasons.push(`unknown safety rule "${r}"`);
    else if (!f(state)) reasons.push(r);
  }
  return { safe: reasons.length === 0, reasons };
}

export type SaveDecision = { save: true; slotKind: SlotKind } | { save: false; defer: boolean; reasons: string[] };

/** Manual save (and quicksave): only when safe; never in the capture car or during a pursuit (18.2). */
export function manualSaveDecision(state: SafetyState, data: SaveRulesData, kind: 'manual' | 'quicksave' = 'manual'): SaveDecision {
  const s = isSafe(state, data);
  return s.safe ? { save: true, slotKind: kind } : { save: false, defer: false, reasons: s.reasons };
}

export interface AutosaveContext {
  /** Real seconds of free roam since the last autosave of any kind. */
  real_s_since_last_autosave: number;
  /** True while a mission is active (free-roam autosaves are for free roam only). */
  in_mission: boolean;
}

/** "free_roam_every_10_real_min_if_safe" -> 600. */
export function freeRoamIntervalS(data: SaveRulesData): number | null {
  for (const t of data.autosave_triggers) {
    const m = /^free_roam_every_(\d+(?:\.\d+)?)_real_min/.exec(t);
    if (m) return Number(m[1]) * 60;
  }
  return null;
}

/**
 * Should this trigger autosave now?
 *  - `before_capture_fade` always saves (so a crash never loses the capture), even though the car disables saving.
 *  - Inside the capture car nothing else saves.
 *  - `free_roam_tick` saves when safe, outside missions, and the interval has passed.
 *  - Event triggers (mission_complete, stage_checkpoint, sleep, enter_camp, fast_travel) save unless the player is
 *    in a pursuit (law tier > 0 or an agency encounter): then they are deferred until it is safe, so saves cannot
 *    scum the comedy out of a capture. A deferred save should be retried by the client when it becomes safe.
 */
export function autosaveDecision(trigger: string, state: SafetyState, ctx: AutosaveContext, data: SaveRulesData): SaveDecision {
  if (trigger === 'free_roam_tick') {
    const every = freeRoamIntervalS(data);
    if (every === null) return { save: false, defer: false, reasons: ['no free-roam autosave rule in save.json'] };
    if (ctx.in_mission) return { save: false, defer: false, reasons: ['in a mission'] };
    if (ctx.real_s_since_last_autosave < every) return { save: false, defer: false, reasons: [`only ${Math.floor(ctx.real_s_since_last_autosave)} s of ${every} s`] };
    const s = isSafe(state, data);
    return s.safe ? { save: true, slotKind: 'autosave' } : { save: false, defer: true, reasons: s.reasons };
  }
  if (!data.autosave_triggers.includes(trigger)) return { save: false, defer: false, reasons: [`"${trigger}" is not an autosave trigger in save.json`] };
  if (trigger === 'before_capture_fade') return { save: true, slotKind: 'autosave' };
  if (state.in_capture_car) return { save: false, defer: false, reasons: ['not_in_capture_car'] };
  const pursuit: string[] = [];
  if (state.law_tier > 0) pursuit.push('law_tier_0_current_region');
  if (state.agency_encounter_active) pursuit.push('no_agency_encounter');
  if (pursuit.length) return { save: false, defer: true, reasons: pursuit };
  return { save: true, slotKind: 'autosave' };
}

/** Every slot id the rules allow, except mission-start slots (one per active mission). */
export function fixedSlotIds(data: SaveRulesData): string[] {
  const out: string[] = [];
  for (let i = 1; i <= data.slots.manual; i++) out.push(`manual_${i}`);
  for (let i = 1; i <= data.slots.quicksave; i++) out.push(data.slots.quicksave === 1 ? 'quicksave' : `quicksave_${i}`);
  for (let i = 1; i <= data.slots.autosave_ring; i++) out.push(`auto_${i}`);
  return out;
}

export function missionStartSlot(missionId: string): string {
  return `mission_start:${missionId}`;
}

export function slotKindOf(slotId: string): SlotKind | null {
  if (/^manual_\d+$/.test(slotId)) return 'manual';
  if (/^quicksave(_\d+)?$/.test(slotId)) return 'quicksave';
  if (/^auto_\d+$/.test(slotId)) return 'autosave';
  if (slotId.startsWith('mission_start:')) return 'mission_start';
  return null;
}

/** Is this a slot the rules allow? (Manual slot 4 is not.) */
export function isValidSlot(slotId: string, data: SaveRulesData): boolean {
  return fixedSlotIds(data).includes(slotId) || /^mission_start:mission_[a-z0-9_]+$|^mission_start:(ch[1-7]|ep)_[a-z0-9_]+$/.test(slotId);
}

/** The rolling autosave slot to write next: an empty one, else the oldest (lowest seq). */
export function nextAutosaveSlot(existing: readonly SaveManifest[], data: SaveRulesData): string {
  const ring = fixedSlotIds(data).filter((s) => s.startsWith('auto_'));
  const used = new Map(existing.filter((m) => ring.includes(m.slot_id)).map((m) => [m.slot_id, m]));
  const empty = ring.find((s) => !used.has(s));
  if (empty) return empty;
  return [...used.values()].sort((a, b) => a.seq - b.seq)[0]!.slot_id;
}

/** Mission-start slots of missions no longer active: delete them. */
export function staleMissionStartSlots(existing: readonly SaveManifest[], activeMissionIds: readonly string[]): string[] {
  return existing.filter((m) => m.kind === 'mission_start' && !activeMissionIds.some((id) => missionStartSlot(id) === m.slot_id)).map((m) => m.slot_id);
}

/** After a corrupt load: the newest other autosave to offer instead (18.2 Integrity). */
export function fallbackSlot(existing: readonly SaveManifest[], corruptSlot: string, isValid: (slot: string) => boolean): string | null {
  const autos = existing.filter((m) => m.kind === 'autosave' && m.slot_id !== corruptSlot).sort((a, b) => b.seq - a.seq);
  for (const m of autos) if (isValid(m.slot_id)) return m.slot_id;
  return null;
}

/** Slot list ordering for the load menu: newest first. */
export function sortForMenu(existing: readonly SaveManifest[]): SaveManifest[] {
  return [...existing].sort((a, b) => b.seq - a.seq);
}
