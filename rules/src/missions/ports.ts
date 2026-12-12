/**
 * Ports: everything the missions runtime needs from the rest of the game, declared here, implemented by
 * integration (and by mocks in tests). Missions never import another rules area.
 */
import type { DeliveredLine } from '../dialogue';
import type { Value } from './dsl';
import type { MissionStatus, ObjectiveSpec } from './types';

export type PlayerField =
  | 'hp'
  | 'stamina'
  | 'nerve'
  | 'cash_c'
  | 'polish'
  | 'grime'
  | 'decency'
  | 'masked'
  | 'mounted'
  | 'outfit_class'
  | 'in_combat'
  | 'outfit';

/**
 * Read-only queries for the Rail DSL and objective checks. Role names are a mission's cast roles;
 * `missionId` says whose cast (several missions can be active).
 */
export interface WorldFacts {
  chapter(): number;
  player(field: PlayerField): Value;
  cover(field: 'display' | 'gossip'): number;
  /** Hunch of the member bound to a role (or a member id). */
  hunch(roleOrMember: string, missionId?: string): number;
  agency(field: 'tier' | 'trail'): number;
  law(field: 'tier' | 'bounty_c'): number;
  /** Game hour (0..24, fractional) and day number. */
  time(): { hour: number; day: number };
  inArea(areaId: string, missionId?: string): boolean;
  /** Metres between two roles / POIs ("player" is the player). */
  distance(a: string, b: string, missionId?: string): number;
  isAlive(role: string, missionId?: string): boolean;
  isDetectedBy(role: string, missionId?: string): boolean;
  seenByGang(): boolean;
  /** A flag by its Effect key: story-wide flags carry the "global." prefix (global.cover_retired). */
  flag(key: string): boolean | number | string | undefined;
  itemCount(itemId: string): number;
  isStashed(itemId: string): boolean;
  /**
   * For objectives the world simulates (goto, follow, escort, kill, minigame...): "done", "failed" or undefined
   * (= still going). The runtime asks this only for types it cannot decide from its own state.
   */
  objectiveStatus?(missionId: string, objective: ObjectiveSpec): 'done' | 'failed' | undefined;
  /** Is this witness or role in earshot right now (dialogue witnesses, Hunch gating)? Default true. */
  isPresent?(who: string, missionId?: string): boolean;
  /** Anything else by key, e.g. "agency.ledger_marks" (encounter gates). */
  stat?(key: string): number | undefined;
}

/** Everything a mission asks the world to do. Fire-and-forget commands; results come back as events. */
export interface Director {
  spawn(missionId: string, role: string, at: string | undefined, opts: { bind?: string; count?: number; essential?: boolean }): void;
  despawn(missionId: string, role: string): void;
  moveTo(missionId: string, role: string, to: string): void;
  teleport(missionId: string, role: string, to: string): void;
  playLine(line: DeliveredLine, missionId?: string): void;
  startCutscene(sceneId: string, missionId: string): void;
  /** Show (target) or clear (null) an objective marker. */
  setMarker(missionId: string, markerId: string, target: string | null): void;
  giveItem(itemId: string, count: number): void;
  takeItem(itemId: string, count: number): void;
  setOutfit(outfit: string): void;
  startGunfight(missionId: string, params: Record<string, unknown>): void;
  fade(direction: 'out' | 'in', duration_s: number): void;
  camera(shotId: string, missionId: string): void;
  music(cueId: string): void;
  hudText(textId: string): void;
  /** Forced Reflex (Cover system); results come back as events "reflex_failed" / "reflex_stifled". */
  slip(slipId: string, severity: string, witnessRoles: string[], missionId: string): void;
  lawAlert(tier: number, missionId: string): void;
  startEncounter(templateId: string, at: string | undefined, missionId: string | undefined): void;
  /**
   * Start an activity or minigame by id (activities.json; Keep It Down, baking, dance... once they exist).
   * The world reports the result with MissionManager.reportActivity(missionId, activityId, result).
   */
  startActivity(activityId: string, params: Record<string, unknown>, missionId: string | undefined): void;
  /** The 2 s fail card. */
  failCard(textId: string, missionId: string): void;
  /** Opaque world snapshot for checkpoints (cast positions, loadout). Optional. */
  captureSnapshot?(missionId: string): unknown;
  restoreSnapshot?(missionId: string, snapshot: unknown): void;
}

/** Text for line ids, if the story's line table is loaded. Improves line durations. */
export interface LineLibrary {
  text(lineId: string): { text: string; speaker?: string } | undefined;
}

/** Mission status of other missions, for `mission_done(id)` (the manager provides it). */
export type MissionStatusLookup = (missionId: string) => MissionStatus | undefined;

/** A Director that does nothing (headless runs). */
export function nullDirector(): Director {
  const noop = () => undefined;
  return {
    spawn: noop,
    despawn: noop,
    moveTo: noop,
    teleport: noop,
    playLine: noop,
    startCutscene: noop,
    setMarker: noop,
    giveItem: noop,
    takeItem: noop,
    setOutfit: noop,
    startGunfight: noop,
    fade: noop,
    camera: noop,
    music: noop,
    hudText: noop,
    slip: noop,
    lawAlert: noop,
    startEncounter: noop,
    startActivity: noop,
    failCard: noop,
  };
}

export interface DirectorCall {
  cmd: keyof Director;
  args: unknown[];
}

/** A Director that records every command, for tests and replays. */
export function recordingDirector(log: DirectorCall[] = []): Director & { log: DirectorCall[] } {
  const base = nullDirector();
  const rec = {} as Director & { log: DirectorCall[] };
  for (const k of Object.keys(base) as (keyof Director)[]) {
    (rec as unknown as Record<string, unknown>)[k] = (...args: unknown[]) => {
      log.push({ cmd: k, args: JSON.parse(JSON.stringify(args)) as unknown[] });
    };
  }
  rec.log = log;
  return rec;
}
