/**
 * The mission runtime (design/systems.md 17.5): availability, start, stages, objectives, triggers, fail states,
 * checkpoints and restart, timers, scripted action sequences issued as Director commands, dialogue hooks,
 * rewards and deltas as Effects, embellishments (medals), replay and the journal.
 *
 * All saved state is plain JSON (`MissionManager.serialize()`); data, ports and derived graphs are not saved.
 */
import { Rng, seedFrom, type Effect, type EffectSink, type EventBus } from '../core';
import {
  advanceDialogue,
  chooseOption,
  deliverLine,
  deltasToConsequences,
  fuseRemaining,
  resolveReflex as resolveDialogueReflex,
  skipToChoice,
  startDialogue,
  tickDialogue,
  treeFlag,
  treeToGraph,
  type DeliveredLine,
  type Deltas,
  type DialogueEnv,
  type DialogueGraph,
  type DialogueSession,
  type FlagChange,
  type LineTiming,
  type PresentedChoice,
  type ReflexOutcome,
  type Tone,
  type WriterTag,
} from '../dialogue';
import { ConditionError, truthy, worldDslEnv, type ConditionScope } from './conditions';
import { compile, DslError, test as testExpr, type CompiledExpr, type DslEnv, type Value } from './dsl';
import { resolveEncounterOutcome, type EncounterInstance, type EncounterTemplate } from './encounters';
import type { ObjectiveStatus } from './events';
import './events';
import type { JournalEntry, JournalKind } from './journal';
import type { Director, LineLibrary, WorldFacts } from './ports';
import type { ActionSpec, MissionData, MissionStatus, MissionType, ObjectiveSpec, StageSpec } from './types';

export interface MissionConfig {
  /** Slow tick period (1.2: 1 Hz). Fail states, triggers and objectives are evaluated on it and on events. */
  slow_tick_s: number;
  /** Fail card length (17.1: 2 s). */
  fail_card_s: number;
  /** A mission stays LOCKED while story.chapter < meta.chapter, even if its requirements forget to say so. */
  chapter_gate: boolean;
  /** Start AVAILABLE missions automatically when `start.when` becomes true. */
  auto_start: boolean;
  /** Undo standing changes made after the checkpoint when restarting from it (inverse Effects). */
  revert_on_restart: boolean;
  /** Embellishments needed for the dime novel cover (17.1: >= 2). */
  dime_novel_at: number;
  /** How many missions of each class can be ACTIVE at once. */
  max_active: { scripted: number; systemic: number; capture: number };
  journal_max: number;
  /**
   * Region -> chapter it opens (DECISIONS D51; build it with `regionOpenChapters`). A mission whose meta.region
   * is not open yet stays LOCKED, and `region_open(id)` reads this table. Empty = every region open.
   */
  region_open: Record<string, number>;
}

export const DEFAULT_MISSION_CONFIG: MissionConfig = {
  slow_tick_s: 1,
  fail_card_s: 2,
  chapter_gate: true,
  auto_start: true,
  revert_on_restart: true,
  dime_novel_at: 2,
  max_active: { scripted: 1, systemic: 8, capture: 1 },
  journal_max: 500,
  region_open: {},
};

export interface MissionHost {
  world: WorldFacts;
  director: Director;
  sink: EffectSink;
  bus?: EventBus;
  lines?: LineLibrary;
  /** World seed; mission rng streams derive from it (1.3). */
  worldSeed: number;
  /** Dialogue presentation knobs. */
  dialogue?: { coverMode?: 'meter' | 'hunch'; timing?: LineTiming; tagTones?: Record<WriterTag, Tone>; hard_dwell_s?: number; autoAdvance?: boolean };
}

interface ObjectiveState {
  id: string;
  status: ObjectiveStatus;
  optional: boolean;
  elapsed_s: number;
  timer_left_s: number | null;
  /** Objectives added at runtime carry their spec. */
  spec?: ObjectiveSpec;
}

interface PendingActions {
  actions: ActionSpec[];
  index: number;
  stageId: string | null;
  after: 'advance_stage' | null;
}

interface RunningDialogue {
  session: DialogueSession;
  blocking: boolean;
}

interface LedgerEntry {
  effect: Effect;
  prevFlag?: boolean | number | string | null;
}

interface Snapshot {
  /** Stage to (re-)enter on restore; null = resume mid-stage with `resume`. */
  reenter: string | null;
  resume: PendingActions | null;
  state: RunCore;
  world: unknown;
  ledgerAt: number;
}

/** The parts of a run a checkpoint restores. */
interface RunCore {
  stageId: string | null;
  vars: Record<string, Value>;
  flags: Record<string, boolean>;
  objectives: ObjectiveState[];
  doneObjectives: string[];
  fired: string[];
  timers: Record<string, { remaining_s: number; running: boolean; expired: boolean }>;
  dialogues: RunningDialogue[];
  dialoguesDone: string[];
  pending: PendingActions[];
  choices: Record<string, string>;
  earned: string[];
  rng: number;
  reports: Record<string, 'done' | 'failed'>;
  spawned: string[];
}

export interface MissionRun extends RunCore {
  id: string;
  status: MissionStatus;
  replay: boolean;
  elapsed_s: number;
  failCard: { failId: string; textId: string; remaining_s: number } | null;
  checkpoint: Snapshot | null;
  ledger: LedgerEntry[];
  attempts: number;
  completeRequested: boolean;
  warnings: string[];
}

export interface MissionRecord {
  status: MissionStatus;
  completions: number;
  /** Union of embellishments ever earned (replays included). */
  best: string[];
  dimeNovel: boolean;
  rewardsGranted: string[];
}

export interface ManagerState {
  version: 1;
  records: Record<string, MissionRecord>;
  runs: MissionRun[];
  encounters: EncounterInstance[];
  journal: JournalEntry[];
  slowAccum_s: number;
  encounterSeq: number;
}

export class MissionError extends Error {
  override name = 'MissionError';
}

const CONSTRAINT_TYPES = new Set(['stealth']);
const MARKER_PARAMS = ['to', 'target', 'center', 'role', 'zone', 'poi', 'area', 'from_role'];

function classOf(t: MissionType): 'scripted' | 'systemic' | 'capture' {
  return t === 'systemic' ? 'systemic' : t === 'capture' ? 'capture' : 'scripted';
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Inverse of an additive Effect, for restart-from-checkpoint. Flags restore their previous value. */
export function inverseEffect(e: Effect, prevFlag?: boolean | number | string | null): Effect | null {
  switch (e.kind) {
    case 'cover':
    case 'decency':
      return { kind: e.kind, delta: -e.delta, reason: 'checkpoint_restart' };
    case 'hunch':
      return { kind: 'hunch', member: e.member, delta: -e.delta, reason: 'checkpoint_restart' };
    case 'money':
      return { kind: 'money', cents: -e.cents, reason: 'checkpoint_restart' };
    case 'nerve':
    case 'health':
    case 'trust':
    case 'dossier':
    case 'snare':
      return { kind: e.kind, delta: -e.delta };
    case 'loyalty':
      return { kind: 'loyalty', member: e.member, delta: -e.delta };
    case 'trail':
      return { kind: 'trail', region: e.region, delta: -e.delta };
    case 'bounty':
      return { kind: 'bounty', region: e.region, cents: -e.cents };
    case 'item':
      return { kind: 'item', id: e.id, count: -e.count };
    case 'flag':
      return { kind: 'flag', key: e.key, value: prevFlag ?? false };
    case 'custom': {
      const d = e.data ?? {};
      const inv: Record<string, unknown> = { ...d, revert: true };
      if (typeof d.delta === 'number') inv.delta = -d.delta;
      if (typeof d.cents === 'number') inv.cents = -d.cents;
      return { kind: 'custom', type: e.type, data: inv };
    }
  }
}

export class MissionManager {
  readonly config: MissionConfig;
  private missions = new Map<string, MissionData>();
  private graphs = new Map<string, Map<string, DialogueGraph>>();
  private compiled = new Map<string, CompiledExpr>();
  private templates = new Map<string, EncounterTemplate>();
  /** Events visible to `event(name)` during the current evaluation pass. */
  private eventsNow: string[] = [];
  state: ManagerState;

  /** Saveable shape (see save/README.md): id, version, serialize, deserialize. */
  readonly id = 'missions';
  readonly version = 1;

  constructor(
    missions: readonly MissionData[],
    private host: MissionHost,
    config: Partial<MissionConfig> = {},
    encounterTemplates: readonly EncounterTemplate[] = [],
  ) {
    this.config = { ...DEFAULT_MISSION_CONFIG, ...config, max_active: { ...DEFAULT_MISSION_CONFIG.max_active, ...(config.max_active ?? {}) } };
    for (const m of missions) {
      if (this.missions.has(m.id)) throw new MissionError(`mission "${m.id}" given twice`);
      this.missions.set(m.id, m);
      const g = new Map<string, DialogueGraph>();
      for (const d of m.dialogues) g.set(d.id, treeToGraph(d, m.meta.region ? { region: m.meta.region } : {}));
      this.graphs.set(m.id, g);
    }
    for (const t of encounterTemplates) this.templates.set(t.id, t);
    this.state = { version: 1, records: {}, runs: [], encounters: [], journal: [], slowAccum_s: 0, encounterSeq: 0 };
    for (const m of missions) this.state.records[m.id] = { status: 'locked', completions: 0, best: [], dimeNovel: false, rewardsGranted: [] };
  }

  // ---------------------------------------------------------------- save

  serialize(): ManagerState {
    return clone(this.state);
  }

  deserialize(data: unknown, version: number): void {
    if (version !== 1) throw new MissionError(`missions save version ${version} is not supported`);
    const s = clone(data) as ManagerState;
    // Missions added since the save start locked; records of removed missions are kept (unknown data preserved).
    for (const id of this.missions.keys()) s.records[id] ??= { status: 'locked', completions: 0, best: [], dimeNovel: false, rewardsGranted: [] };
    this.state = s;
  }

  // ---------------------------------------------------------------- queries

  mission(id: string): MissionData {
    const m = this.missions.get(id);
    if (!m) throw new MissionError(`unknown mission "${id}"`);
    return m;
  }

  status(id: string): MissionStatus | undefined {
    return this.state.records[id]?.status;
  }

  run(id: string): MissionRun | undefined {
    return this.state.runs.find((r) => r.id === id);
  }

  activeRuns(): readonly MissionRun[] {
    return this.state.runs;
  }

  journal(): readonly JournalEntry[] {
    return this.state.journal;
  }

  /** What other directors must hold back while missions run (17.5, 8.6). */
  suppressions(): { agency: boolean; slips: boolean; bountyHunters: boolean; ambient: boolean } {
    let agency = false;
    let slips = false;
    let scripted = false;
    for (const r of this.state.runs) {
      const m = this.mission(r.id);
      if (m.meta.no_agency) agency = true;
      if (m.meta.no_slips) slips = true;
      if (classOf(m.meta.type) !== 'systemic') scripted = true;
    }
    return { agency, slips, bountyHunters: scripted, ambient: false };
  }

  // ---------------------------------------------------------------- availability and start

  /** Re-evaluate LOCKED/AVAILABLE for every mission. Called on each Slow tick; call it after loading too. */
  refreshAvailability(): void {
    for (const [id, m] of this.missions) {
      const rec = this.state.records[id]!;
      if (rec.status !== 'locked' && rec.status !== 'available') continue;
      const ok = this.requirementsMet(m);
      if (ok && rec.status === 'locked') {
        this.setStatus(id, 'available');
        this.host.bus?.emit('mission.available', m.start.at ? { mission_id: id, at: m.start.at } : { mission_id: id });
        if (m.start.at) this.host.director.setMarker(id, 'start', m.start.at);
        this.journalAdd(id, 'available', { textId: m.meta.title_id });
      } else if (!ok && rec.status === 'available') {
        this.setStatus(id, 'locked');
        if (m.start.at) this.host.director.setMarker(id, 'start', null);
        this.host.bus?.emit('mission.locked', { mission_id: id });
      }
    }
  }

  requirementsMet(m: MissionData): boolean {
    if (this.config.chapter_gate && this.host.world.chapter() < m.meta.chapter) return false;
    if (m.meta.region && !this.regionOpen(m.meta.region)) return false;
    return (m.requirements ?? []).every((r) => this.testFor(null, r));
  }

  /** Region gate (D51): open when story.chapter has reached the region's opening chapter. */
  regionOpen(regionId: string): boolean {
    const ch = this.config.region_open[regionId];
    return ch === undefined || this.host.world.chapter() >= ch;
  }

  /** Why a mission cannot start now, or null if it can. */
  canStart(id: string, replay = false): string | null {
    const m = this.mission(id);
    const rec = this.state.records[id]!;
    if (this.run(id)) return 'already active';
    if (replay) {
      if (rec.status !== 'completed') return 'only completed missions can be replayed';
      if (m.replay?.allowed === false) return 'replay is not allowed for this mission';
    } else if (rec.status !== 'available') return `mission is ${rec.status}`;
    const cls = classOf(m.meta.type);
    const active = this.state.runs.filter((r) => classOf(this.mission(r.id).meta.type) === cls).length;
    if (active >= this.config.max_active[cls]) return `too many ${cls} missions active (${active})`;
    if (cls !== 'capture' && this.state.runs.some((r) => classOf(this.mission(r.id).meta.type) === 'capture')) return 'a capture is in progress';
    return null;
  }

  /** Start (or replay) a mission. Throws a MissionError with the reason if it cannot start. */
  start(id: string, opts: { replay?: boolean } = {}): MissionRun {
    const replay = !!opts.replay;
    const why = this.canStart(id, replay);
    if (why) throw new MissionError(`cannot start "${id}": ${why}`);
    const m = this.mission(id);
    const rec = this.state.records[id]!;
    const run: MissionRun = {
      id,
      status: 'active',
      replay,
      elapsed_s: 0,
      failCard: null,
      checkpoint: null,
      ledger: [],
      attempts: 1,
      completeRequested: false,
      warnings: [],
      stageId: null,
      vars: { ...(m.vars ?? {}) },
      flags: {},
      objectives: [],
      doneObjectives: [],
      fired: [],
      timers: {},
      dialogues: [],
      dialoguesDone: [],
      pending: [],
      choices: {},
      earned: [],
      rng: new Rng(seedFrom('mission', id, this.host.worldSeed, rec.completions, replay ? 'replay' : 'story')).state,
      reports: {},
      spawned: [],
    };
    this.state.runs.push(run);
    if (!replay) this.setStatus(id, 'active');
    if (m.start.at) this.host.director.setMarker(id, 'start', null);
    for (const c of m.cast) {
      if (c.bind === 'player' || c.role === 'player' || !c.spawn_at) continue;
      const o: { bind?: string; count?: number; essential?: boolean } = {};
      if (c.bind) o.bind = c.bind;
      if (c.count) o.count = c.count;
      if (c.essential) o.essential = c.essential;
      this.host.director.spawn(id, c.role, c.spawn_at, o);
      run.spawned.push(c.role);
    }
    if (m.meta.music) this.host.director.music(m.meta.music);
    const first = m.stages[0]!;
    this.host.bus?.emit('mission.started', { mission_id: id, replay, stage_id: first.id });
    this.journalAdd(id, 'started', { textId: m.meta.title_id, replay });
    // Implicit checkpoint at the start: a failure before any checkpoint restarts the mission.
    this.takeCheckpoint(run, first.id, null);
    this.enterStage(run, first.id);
    this.evaluate(run);
    return run;
  }

  /** Leave a mission from the pause menu: back to AVAILABLE, restart from the start (17.5). */
  abandon(id: string): void {
    const run = this.run(id);
    if (!run) throw new MissionError(`"${id}" is not active`);
    if (run.dialogues.some((d) => d.blocking)) throw new MissionError(`cannot abandon "${id}" during a scripted scene`);
    if (this.config.revert_on_restart) this.revertLedger(run, 0);
    this.cleanup(run);
    this.state.runs = this.state.runs.filter((r) => r !== run);
    if (!run.replay) this.setStatus(id, 'available');
    this.host.bus?.emit('mission.abandoned', { mission_id: id });
    this.journalAdd(id, 'abandoned', {});
  }

  // ---------------------------------------------------------------- time and events

  /** Advance by dt seconds of play. Timers and dialogues advance every call; evaluation runs on the Slow tick. */
  tick(dt: number): void {
    if (dt < 0) throw new MissionError('dt must be >= 0');
    const capture = this.state.runs.some((r) => classOf(this.mission(r.id).meta.type) === 'capture');
    for (const run of [...this.state.runs]) {
      if (capture && classOf(this.mission(run.id).meta.type) !== 'capture') continue; // others are frozen during a capture
      this.tickRun(run, dt);
    }
    this.state.slowAccum_s += dt;
    while (this.state.slowAccum_s >= this.config.slow_tick_s - 1e-9) {
      this.state.slowAccum_s -= this.config.slow_tick_s;
      this.slowTick();
    }
  }

  /** One Slow tick: availability, auto-start, then fail states -> triggers -> objectives for each run. */
  slowTick(): void {
    this.refreshAvailability();
    this.autoStart();
    const capture = this.state.runs.some((r) => classOf(this.mission(r.id).meta.type) === 'capture');
    for (const run of [...this.state.runs]) {
      if (capture && classOf(this.mission(run.id).meta.type) !== 'capture') continue;
      this.evaluate(run);
    }
  }

  /**
   * An event fired (reflex_failed, use:soup_tureen_serve, accept_mission...). `event(name)` is true during the
   * evaluation pass this triggers. Objectives with a `count_var` count their matching events:
   * use -> "use:<interactable>", collect -> "collect:<item_tag or item>", stealth -> "detected:<zone>" or "detected".
   */
  notifyEvent(name: string): void {
    this.eventsNow = [name];
    try {
      for (const run of [...this.state.runs]) this.countEvent(run, name);
      // Reflex outcomes resolve a pending dialogue Reflex.
      if (name === 'reflex_failed' || name === 'reflex_stifled') {
        for (const run of [...this.state.runs]) {
          const d = run.dialogues.find((x) => x.session.phase === 'reflex');
          if (d) this.resolveReflex(run.id, name === 'reflex_stifled' ? 'stifled' : 'indulged');
        }
      }
      this.autoStart();
      for (const run of [...this.state.runs]) if (run.status === 'active') this.evaluate(run);
    } finally {
      this.eventsNow = [];
    }
  }

  /** The world reports an objective it simulates (goto reached, minigame won...). */
  reportObjective(missionId: string, objectiveId: string, status: 'done' | 'failed'): void {
    const run = this.run(missionId);
    if (!run) throw new MissionError(`"${missionId}" is not active`);
    run.reports[objectiveId] = status;
    this.evaluate(run);
  }

  /**
   * The world reports an activity's result (minigames: Keep It Down, poker, baking...). Fires the event
   * "activity:<id>:<result>", which completes `minigame` objectives whose params.win (default "won") matches.
   */
  reportActivity(missionId: string, activityId: string, result: string): void {
    if (!this.run(missionId)) throw new MissionError(`"${missionId}" is not active`);
    this.notifyEvent(`activity:${activityId}:${result}`);
  }

  // ---------------------------------------------------------------- dialogue control (client)

  /** The dialogue the client should present for a mission: blocking first, else the oldest async one. */
  dialogueView(missionId: string): { dialogueId: string; phase: string; line: DeliveredLine | null; choice: PresentedChoice | null; fuse_s: number | null } | null {
    const run = this.run(missionId);
    const d = run && this.foreground(run);
    if (!d) return null;
    const s = d.session;
    return { dialogueId: s.dialogueId, phase: s.phase, line: s.current, choice: s.choice, fuse_s: fuseRemaining(s) };
  }

  choose(missionId: string, optionKey: string): void {
    const { run, d } = this.needDialogue(missionId);
    chooseOption(d.session, this.graph(run.id, d.session.dialogueId), this.dialogueEnv(run), optionKey);
    this.afterDialogue(run, d);
  }

  advanceLine(missionId: string): void {
    const { run, d } = this.needDialogue(missionId);
    advanceDialogue(d.session, this.graph(run.id, d.session.dialogueId), this.dialogueEnv(run));
    this.afterDialogue(run, d);
  }

  skipLines(missionId: string): void {
    const { run, d } = this.needDialogue(missionId);
    skipToChoice(d.session, this.graph(run.id, d.session.dialogueId), this.dialogueEnv(run));
    this.afterDialogue(run, d);
  }

  resolveReflex(missionId: string, outcome: ReflexOutcome): void {
    const run = this.run(missionId);
    const d = run?.dialogues.find((x) => x.session.phase === 'reflex');
    if (!run || !d) throw new MissionError(`no Reflex is pending in "${missionId}"`);
    resolveDialogueReflex(d.session, this.graph(run.id, d.session.dialogueId), this.dialogueEnv(run), outcome);
    this.afterDialogue(run, d);
  }

  private needDialogue(missionId: string): { run: MissionRun; d: RunningDialogue } {
    const run = this.run(missionId);
    const d = run && this.foreground(run);
    if (!run || !d) throw new MissionError(`no dialogue is running in "${missionId}"`);
    return { run, d };
  }

  private foreground(run: MissionRun): RunningDialogue | undefined {
    return run.dialogues.find((d) => d.blocking) ?? run.dialogues[0];
  }

  private graph(missionId: string, dialogueId: string): DialogueGraph {
    const g = this.graphs.get(missionId)?.get(dialogueId);
    if (!g) throw new MissionError(`mission "${missionId}" has no dialogue "${dialogueId}"`);
    return g;
  }

  // ---------------------------------------------------------------- encounters (share the mission machinery)

  /** Start an ambient or agency encounter from a template (13.2). Agency templates respect `no_agency`. */
  startEncounter(templateId: string): EncounterInstance | null {
    const t = this.templates.get(templateId);
    if (!t) throw new MissionError(`unknown encounter template "${templateId}"`);
    const agency = !!t.gates.agency;
    if (agency && this.suppressions().agency) return null;
    const inst: EncounterInstance = { instanceId: `enc_${++this.state.encounterSeq}`, templateId, status: 'active', agency };
    this.state.encounters.push(inst);
    this.host.director.startEncounter(templateId, undefined, undefined);
    this.host.bus?.emit('encounter.started', { instance_id: inst.instanceId, template_id: templateId, agency });
    return inst;
  }

  resolveEncounter(instanceId: string, outcome: string, rng: Rng, region = 'current'): Effect[] {
    const inst = this.state.encounters.find((e) => e.instanceId === instanceId);
    if (!inst || inst.status !== 'active') throw new MissionError(`encounter "${instanceId}" is not active`);
    const t = this.templates.get(inst.templateId)!;
    const r = resolveEncounterOutcome(t, outcome, rng, region);
    for (const e of r.effects) this.host.sink.apply(e);
    inst.status = 'resolved';
    inst.outcome = outcome;
    this.host.bus?.emit('encounter.resolved', { instance_id: instanceId, template_id: t.id, outcome, effects: r.effects });
    return r.effects;
  }

  /** Despawn unresolved encounters (13.1: when the player is > 300 m away; the caller decides distance). */
  despawnEncounter(instanceId: string): void {
    const inst = this.state.encounters.find((e) => e.instanceId === instanceId);
    if (inst && inst.status === 'active') inst.status = 'despawned';
    this.state.encounters = this.state.encounters.filter((e) => e.status === 'active');
  }

  activeEncounters(): readonly EncounterInstance[] {
    return this.state.encounters.filter((e) => e.status === 'active');
  }

  // ---------------------------------------------------------------- internals: run loop

  private autoStart(): void {
    if (!this.config.auto_start) return;
    for (const [id, m] of this.missions) {
      if (this.state.records[id]!.status !== 'available') continue;
      if (this.canStart(id) !== null) continue;
      if (this.testFor(null, m.start.when)) this.start(id);
    }
  }

  private tickRun(run: MissionRun, dt: number): void {
    run.elapsed_s += dt;
    if (run.status === 'failed_card' && run.failCard) {
      run.failCard.remaining_s -= dt;
      if (run.failCard.remaining_s <= 1e-9) this.restartFromCheckpoint(run.id);
      return;
    }
    if (run.status !== 'active') return;
    for (const t of Object.values(run.timers)) {
      if (!t.running || t.expired) continue;
      t.remaining_s -= dt;
      if (t.remaining_s <= 1e-9) {
        t.remaining_s = 0;
        t.expired = true;
        t.running = false;
      }
    }
    for (const o of run.objectives) {
      if (o.status !== 'active') continue;
      o.elapsed_s += dt;
      if (o.timer_left_s !== null) {
        o.timer_left_s -= dt;
        if (o.timer_left_s <= 1e-9) {
          o.timer_left_s = 0;
          run.timers[o.id] = { remaining_s: 0, running: false, expired: true };
        }
      }
    }
    for (const d of [...run.dialogues]) {
      if (!run.dialogues.includes(d)) continue;
      tickDialogue(d.session, this.graph(run.id, d.session.dialogueId), this.dialogueEnv(run), dt);
      this.afterDialogue(run, d);
      if (run.status !== 'active') return;
    }
  }

  /** fail states -> triggers -> objectives -> stage completion -> continuous embellishments. */
  private evaluate(run: MissionRun): void {
    if (run.status !== 'active') return;
    const m = this.mission(run.id);
    for (const f of m.fail_states ?? []) {
      if (this.testFor(run, f.when)) return this.fail(run, f.id, f.fail_text_id);
    }
    const stage = this.stage(m, run.stageId);
    if (stage) {
      for (const t of stage.triggers ?? []) {
        if (run.status !== 'active' || run.stageId !== stage.id) break;
        const key = `${stage.id}/${t.id}`;
        if (t.once && run.fired.includes(key)) continue;
        if (!this.testFor(run, t.when)) continue;
        if (t.once) run.fired.push(key);
        this.runActions(run, t.do, null);
      }
    }
    if (run.status !== 'active') return;
    this.updateObjectives(run);
    if (run.status !== 'active') return;
    for (const e of m.embellishments) {
      if ((e.evaluate ?? 'on_complete') === 'continuous' && !run.earned.includes(e.id) && this.testFor(run, e.when)) this.earn(run, e.id);
    }
    if (run.completeRequested && !run.pending.length && !run.dialogues.some((d) => d.blocking)) this.completeMission(run);
  }

  private stage(m: MissionData, id: string | null): StageSpec | undefined {
    return id ? m.stages.find((s) => s.id === id) : undefined;
  }

  private objectiveSpec(run: MissionRun, o: ObjectiveState): ObjectiveSpec {
    if (o.spec) return o.spec;
    const st = this.stage(this.mission(run.id), run.stageId);
    const s = st?.objectives.find((x) => x.id === o.id);
    if (!s) throw new MissionError(`objective "${o.id}" not found in stage "${run.stageId}"`);
    return s;
  }

  private enterStage(run: MissionRun, stageId: string): void {
    const m = this.mission(run.id);
    const st = this.stage(m, stageId);
    if (!st) throw new MissionError(`mission "${run.id}": stage "${stageId}" does not exist`);
    for (const o of run.objectives) if (o.status === 'active') this.marker(run, o, false);
    if (st.checkpoint && run.stageId !== null) this.takeCheckpoint(run, stageId, null);
    run.stageId = stageId;
    run.objectives = st.objectives.map((o) => ({ id: o.id, status: 'inactive', optional: !!o.optional, elapsed_s: 0, timer_left_s: null }));
    this.host.bus?.emit('mission.stage', { mission_id: run.id, stage_id: stageId });
    this.activateObjectives(run);
    this.runActions(run, st.on_enter ?? [], null);
  }

  private activateObjectives(run: MissionRun): void {
    const st = this.stage(this.mission(run.id), run.stageId);
    const mode = st?.objectives_mode ?? 'all';
    let blocked = false;
    for (const o of run.objectives) {
      if (o.status === 'inactive' && !blocked) this.setObjective(run, o, 'active');
      if (mode === 'sequence' && !o.optional && o.status !== 'done') blocked = true;
    }
  }

  private setObjective(run: MissionRun, o: ObjectiveState, status: ObjectiveStatus): void {
    if (o.status === status) return;
    o.status = status;
    const spec = this.objectiveSpec(run, o);
    if (status === 'active') {
      o.elapsed_s = 0;
      o.timer_left_s = spec.timer_s ? spec.timer_s : null;
      this.marker(run, o, true);
      if (spec.type === 'minigame' && typeof spec.params?.activity_id === 'string') this.host.director.startActivity(spec.params.activity_id, { ...spec.params }, run.id);
    } else this.marker(run, o, false);
    if (status === 'done' && !run.doneObjectives.includes(o.id)) run.doneObjectives.push(o.id);
    const ev: { mission_id: string; stage_id: string; objective_id: string; status: ObjectiveStatus; optional: boolean; hud_text_id?: string } = { mission_id: run.id, stage_id: run.stageId ?? '', objective_id: o.id, status, optional: o.optional };
    if (spec.hud_text_id) ev.hud_text_id = spec.hud_text_id;
    this.host.bus?.emit('mission.objective', ev);
    const extra: Partial<JournalEntry> = { objectiveId: o.id, status };
    if (spec.hud_text_id) extra.textId = spec.hud_text_id;
    this.journalAdd(run.id, 'objective', extra);
  }

  private marker(run: MissionRun, o: ObjectiveState, on: boolean): void {
    const spec = this.objectiveSpec(run, o);
    const p = spec.params ?? {};
    const target = MARKER_PARAMS.map((k) => p[k]).find((v) => typeof v === 'string') as string | undefined;
    if (target) this.host.director.setMarker(run.id, o.id, on ? target : null);
  }

  private updateObjectives(run: MissionRun): void {
    const st = this.stage(this.mission(run.id), run.stageId);
    if (!st) return;
    for (const o of run.objectives) {
      if (o.status !== 'active') continue;
      const spec = this.objectiveSpec(run, o);
      let r = this.checkObjective(run, spec, o);
      if (!r && o.timer_left_s !== null && o.timer_left_s <= 0) r = 'failed';
      if (r === 'done') this.setObjective(run, o, 'done');
      else if (r === 'failed') {
        this.setObjective(run, o, 'failed');
        if (!o.optional) return this.fail(run, `objective:${o.id}`, spec.hud_text_id ?? `objective_failed.${o.id}`);
      }
    }
    this.activateObjectives(run);
    if (run.pending.some((p) => p.after === 'advance_stage')) return; // already completing
    if (run.dialogues.some((d) => d.blocking) || run.pending.length) return; // the stage waits for scripted scenes
    if (this.stageSatisfied(run, st)) this.completeStage(run, st);
  }

  private stageSatisfied(run: MissionRun, st: StageSpec): boolean {
    const mode = st.objectives_mode ?? 'all';
    const isConstraint = (o: ObjectiveState) => CONSTRAINT_TYPES.has(this.objectiveSpec(run, o).type);
    const required = run.objectives.filter((o) => !o.optional);
    if (!run.objectives.length) return true;
    if (mode === 'any') {
      const pool = required.length ? required : run.objectives;
      return pool.some((o) => o.status === 'done');
    }
    return required.every((o) => o.status === 'done' || (isConstraint(o) && o.status === 'active'));
  }

  private completeStage(run: MissionRun, st: StageSpec): void {
    for (const o of run.objectives) {
      if (o.status === 'active' || o.status === 'inactive') {
        const spec = this.objectiveSpec(run, o);
        this.setObjective(run, o, CONSTRAINT_TYPES.has(spec.type) && !o.optional ? 'done' : 'missed');
      }
    }
    this.runActions(run, st.on_complete ?? [], 'advance_stage');
  }

  private advanceStage(run: MissionRun): void {
    const st = this.stage(this.mission(run.id), run.stageId);
    if (!st) return;
    if (run.completeRequested) return this.evaluate(run);
    const next = st.next ?? null;
    if (next === null) return this.completeMission(run);
    this.enterStage(run, next);
    this.evaluate(run);
  }

  // ---------------------------------------------------------------- actions

  private runActions(run: MissionRun, actions: ActionSpec[], after: PendingActions['after'], start = 0): void {
    const stageAtStart = run.stageId;
    for (let i = start; i < actions.length; i++) {
      if (run.status !== 'active') return;
      const a = actions[i]!;
      const r = this.doAction(run, a, { actions, index: i, stageId: stageAtStart, after });
      if (r === 'block') {
        run.pending.push({ actions, index: i + 1, stageId: stageAtStart, after });
        return;
      }
      if (r === 'stop') {
        if (i + 1 < actions.length) this.warn(run, `actions after "${a.do}" in stage "${stageAtStart}" were skipped`);
        return;
      }
    }
    if (after === 'advance_stage' && run.status === 'active' && run.stageId === stageAtStart) this.advanceStage(run);
  }

  private resumePending(run: MissionRun): void {
    while (run.pending.length && run.status === 'active' && !run.dialogues.some((d) => d.blocking)) {
      const p = run.pending.pop()!;
      if (p.stageId !== run.stageId) continue; // the stage changed under it
      this.runActions(run, p.actions, p.after, p.index);
    }
  }

  private doAction(run: MissionRun, a: ActionSpec, at: PendingActions): 'ok' | 'block' | 'stop' {
    const d = this.host.director;
    const m = this.mission(run.id);
    const str = (k: string) => (typeof a[k] === 'string' ? (a[k] as string) : undefined);
    switch (a.do) {
      case 'set_var':
        run.vars[str('var')!] = a.value as Value;
        return 'ok';
      case 'inc_var': {
        const k = str('var')!;
        run.vars[k] = Number(run.vars[k] ?? 0) + (typeof a.by === 'number' ? a.by : 1);
        return 'ok';
      }
      case 'spawn': {
        const role = str('role')!;
        const c = m.cast.find((x) => x.role === role);
        const o: { bind?: string; count?: number; essential?: boolean } = {};
        if (c?.bind) o.bind = c.bind;
        const count = typeof a.count === 'number' ? a.count : c?.count;
        if (count) o.count = count;
        if (c?.essential) o.essential = true;
        d.spawn(run.id, role, str('at') ?? c?.spawn_at, o);
        if (!run.spawned.includes(role)) run.spawned.push(role);
        return 'ok';
      }
      case 'despawn':
        d.despawn(run.id, str('role')!);
        run.spawned = run.spawned.filter((r) => r !== a.role);
        return 'ok';
      case 'say': {
        const opts: { kind: 'bark'; timing?: LineTiming; lineText?: (id: string) => { text: string; speaker?: string } | undefined } = { kind: 'bark' };
        if (this.host.dialogue?.timing) opts.timing = this.host.dialogue.timing;
        if (this.host.lines) {
          const lib = this.host.lines;
          opts.lineText = (id) => lib.text(id);
        }
        const line = deliverLine({ speakerRole: str('role')!, lineId: str('line_id')! }, opts);
        d.playLine(line, run.id);
        this.host.bus?.emit('dialogue.line', { dialogue_id: `say:${run.id}`, line, mission_id: run.id });
        return 'ok';
      }
      case 'scene':
        d.startCutscene(str('scene_id')!, run.id);
        return 'ok';
      case 'objective_add': {
        const spec = a.objective as ObjectiveSpec;
        if (!run.objectives.some((o) => o.id === spec.id)) {
          const o: ObjectiveState = { id: spec.id, status: 'inactive', optional: !!spec.optional, elapsed_s: 0, timer_left_s: null, spec: clone(spec) };
          run.objectives.push(o);
          this.setObjective(run, o, 'active');
        }
        return 'ok';
      }
      case 'objective_complete':
      case 'objective_fail': {
        const id = str('id') ?? str('objective_id')!;
        const o = run.objectives.find((x) => x.id === id);
        if (!o) {
          this.warn(run, `${a.do}: objective "${id}" is not in the current stage`);
          return 'ok';
        }
        if (a.do === 'objective_complete') this.setObjective(run, o, 'done');
        else {
          this.setObjective(run, o, 'failed');
          if (!o.optional) {
            this.fail(run, `objective:${id}`, this.objectiveSpec(run, o).hud_text_id ?? `objective_failed.${id}`);
            return 'stop';
          }
        }
        return 'ok';
      }
      case 'stage_goto':
        for (const o of run.objectives) if (o.status === 'active' || o.status === 'inactive') this.setObjective(run, o, 'missed');
        run.pending = [];
        this.enterStage(run, str('stage')!);
        return 'stop';
      case 'checkpoint':
        this.takeCheckpoint(run, null, { ...at, index: at.index + 1 });
        return 'ok';
      case 'hud_text':
        d.hudText(str('text_id')!);
        return 'ok';
      case 'music':
        d.music(str('cue') ?? str('cue_id')!);
        return 'ok';
      case 'delta': {
        const { do: _verb, ...deltas } = a;
        void _verb;
        this.applyDeltas(run, deltas as Deltas, `mission:${run.id}/delta`);
        return 'ok';
      }
      case 'slip':
        d.slip(str('slip_id')!, str('severity') ?? 'minor', Array.isArray(a.witness_roles) ? (a.witness_roles as string[]) : [], run.id);
        return 'ok';
      case 'agency_encounter':
        d.startEncounter(str('template')!, str('at'), run.id);
        return 'ok';
      case 'law_alert':
        d.lawAlert(Number(a.tier), run.id);
        return 'ok';
      case 'give_item':
      case 'take_item': {
        if (this.sandboxed(run)) return 'ok';
        const count = typeof a.count === 'number' ? a.count : 1;
        if (a.do === 'give_item') d.giveItem(str('item')!, count);
        else d.takeItem(str('item')!, count);
        return 'ok';
      }
      case 'set_outfit':
        d.setOutfit(str('outfit')!);
        return 'ok';
      case 'timer_start':
        run.timers[str('id')!] = { remaining_s: Number(a.duration_s), running: true, expired: false };
        return 'ok';
      case 'timer_stop': {
        const t = run.timers[str('id')!];
        if (t) t.running = false;
        return 'ok';
      }
      case 'camera':
        d.camera(str('shot') ?? str('shot_id')!, run.id);
        return 'ok';
      case 'fade':
        d.fade(a.to === 'in' || a.direction === 'in' ? 'in' : 'out', typeof a.duration_s === 'number' ? a.duration_s : 1);
        return 'ok';
      case 'fail': {
        const id = str('fail_id') ?? 'scripted';
        const fs = m.fail_states?.find((f) => f.id === id);
        this.fail(run, id, str('fail_text_id') ?? fs?.fail_text_id ?? id);
        return 'stop';
      }
      case 'complete':
        run.completeRequested = true;
        if (!run.dialogues.some((x) => x.blocking) && !run.pending.length) this.completeMission(run);
        return 'stop';
      case 'embellish':
        this.earn(run, str('id')!);
        return 'ok';
      case 'dialogue': {
        const id = str('dialogue_id')!;
        const blocking = a.async !== true;
        const g = this.graph(run.id, id);
        const rd: RunningDialogue = { session: null as unknown as DialogueSession, blocking };
        run.dialogues.push(rd);
        rd.session = startDialogue(g, this.dialogueEnv(run));
        const ended = rd.session.phase === 'ended';
        if (ended) this.finishDialogue(run, rd, false, false);
        return blocking && !ended ? 'block' : 'ok';
      }
      case 'set_flag':
      case 'clear_flag':
        this.setFlag(run, treeFlag(str('name') ?? str('flag')!, a.do === 'set_flag'));
        return 'ok';
    }
    this.warn(run, `unknown action "${String((a as ActionSpec).do)}"`);
    return 'ok';
  }

  // ---------------------------------------------------------------- dialogue plumbing

  private dialogueEnv(run: MissionRun): DialogueEnv {
    const w = this.host.world;
    const m = this.mission(run.id);
    const env: DialogueEnv = {
      test: (expr) => this.testFor(run, expr),
      isPresent: (who) => (w.isPresent ? w.isPresent(who, run.id) : true),
      cash_c: () => Number(w.player('cash_c')),
      memberFor: (role) => memberFor(m, role),
      sink: this.runSink(run),
      setFlag: (f) => this.setFlag(run, f),
      onLine: (line) => this.host.director.playLine(line, run.id),
      coverRetired: () => truthy(w.flag('global.cover_retired')),
      missionId: run.id,
    };
    if (this.host.bus) env.bus = this.host.bus;
    if (this.host.lines) {
      const lib = this.host.lines;
      env.lineText = (id) => lib.text(id);
    }
    const o = this.host.dialogue;
    if (o?.coverMode) env.coverMode = o.coverMode;
    if (o?.timing) env.timing = o.timing;
    if (o?.tagTones) env.tagTones = o.tagTones;
    if (o?.hard_dwell_s !== undefined) env.hard_dwell_s = o.hard_dwell_s;
    if (o?.autoAdvance !== undefined) env.autoAdvance = o.autoAdvance;
    return env;
  }

  private afterDialogue(run: MissionRun, d: RunningDialogue): void {
    const s = d.session;
    if (s.phase === 'reflex') {
      const g = this.graph(run.id, s.dialogueId);
      const opt = g.nodes[s.nodeId]?.choice?.options.find((o) => o.key === s.pendingKey);
      const asked = `reflex:${s.dialogueId}:${s.pendingKey}`;
      if (opt?.reflex && !run.fired.includes(asked)) {
        run.fired.push(asked);
        this.host.director.slip(opt.reflex, 'moderate', g.participants.filter((p) => p !== 'player'), run.id);
      }
    }
    for (const [c, k] of Object.entries(s.choices)) {
      if (run.choices[c] !== k) {
        run.choices[c] = k;
        this.journalAdd(run.id, 'choice', { choiceId: c, optionKey: k });
      }
    }
    if (s.phase === 'ended') this.finishDialogue(run, d, true);
  }

  private finishDialogue(run: MissionRun, d: RunningDialogue, evaluate: boolean, resume = true): void {
    for (const [c, k] of Object.entries(d.session.choices)) run.choices[c] = k;
    run.dialogues = run.dialogues.filter((x) => x !== d);
    if (!run.dialoguesDone.includes(d.session.dialogueId)) run.dialoguesDone.push(d.session.dialogueId);
    if (d.blocking && resume) this.resumePending(run);
    if (evaluate && run.status === 'active') this.evaluate(run);
  }

  private setFlag(run: MissionRun, f: FlagChange): void {
    if (f.scope === 'mission') run.flags[f.name] = f.value;
    else if (!this.sandboxed(run)) this.runSink(run).apply({ kind: 'flag', key: f.name, value: f.value });
  }

  // ---------------------------------------------------------------- effects

  private sandboxed(run: MissionRun): boolean {
    return run.replay && this.mission(run.id).replay?.sandboxed !== false;
  }

  /** Every standing change from a run goes through here: dropped in sandboxed replays, ledgered for restarts. */
  private runSink(run: MissionRun): EffectSink {
    return {
      apply: (e: Effect) => {
        if (this.sandboxed(run)) return;
        const entry: LedgerEntry = { effect: clone(e) };
        if (e.kind === 'flag') entry.prevFlag = this.host.world.flag(e.key) ?? null;
        run.ledger.push(entry);
        this.host.sink.apply(e);
      },
    };
  }

  private applyDeltas(run: MissionRun, deltas: Deltas, reason: string): Effect[] {
    const m = this.mission(run.id);
    const c = deltasToConsequences(deltas, m.meta.region ? { region: m.meta.region, reason } : { reason });
    const out: Effect[] = [];
    for (const [role, delta] of Object.entries(c.hunch ?? {})) if (delta) out.push({ kind: 'hunch', member: memberFor(m, role), delta, reason });
    for (const e of c.effects) out.push(e.kind === 'loyalty' ? { ...e, member: memberFor(m, e.member) } : e);
    const sink = this.runSink(run);
    for (const e of out) sink.apply(e);
    return out;
  }

  private revertLedger(run: MissionRun, from: number): void {
    const undo = run.ledger.slice(from).reverse();
    run.ledger.length = from;
    for (const l of undo) {
      const inv = inverseEffect(l.effect, l.prevFlag);
      if (inv) this.host.sink.apply(inv);
    }
  }

  // ---------------------------------------------------------------- checkpoints, failure, completion

  private core(run: MissionRun): RunCore {
    return clone({
      stageId: run.stageId,
      vars: run.vars,
      flags: run.flags,
      objectives: run.objectives,
      doneObjectives: run.doneObjectives,
      fired: run.fired,
      timers: run.timers,
      dialogues: run.dialogues,
      dialoguesDone: run.dialoguesDone,
      pending: run.pending,
      choices: run.choices,
      earned: run.earned,
      rng: run.rng,
      reports: run.reports,
      spawned: run.spawned,
    });
  }

  private takeCheckpoint(run: MissionRun, reenter: string | null, resume: PendingActions | null): void {
    const snap: Snapshot = { reenter, resume: resume ? clone(resume) : null, state: this.core(run), world: this.host.director.captureSnapshot?.(run.id) ?? null, ledgerAt: run.ledger.length };
    run.checkpoint = snap;
    const stageId = reenter ?? run.stageId ?? '';
    if (run.stageId !== null) {
      this.host.bus?.emit('mission.checkpoint', { mission_id: run.id, stage_id: stageId, restart: false });
      this.journalAdd(run.id, 'checkpoint', { status: stageId });
    }
  }

  /** Restore the last checkpoint (after the fail card, or on request from a debug menu). */
  restartFromCheckpoint(missionId: string): void {
    const run = this.run(missionId);
    if (!run) throw new MissionError(`"${missionId}" is not active`);
    const snap = run.checkpoint;
    if (!snap) throw new MissionError(`"${missionId}" has no checkpoint`);
    if (this.config.revert_on_restart) this.revertLedger(run, snap.ledgerAt);
    const s = clone(snap.state);
    Object.assign(run, s);
    run.status = 'active';
    run.failCard = null;
    run.completeRequested = false;
    run.attempts++;
    if (snap.world !== null) this.host.director.restoreSnapshot?.(missionId, snap.world);
    this.host.bus?.emit('mission.checkpoint', { mission_id: missionId, stage_id: snap.reenter ?? run.stageId ?? '', restart: true });
    if (snap.reenter) {
      // Re-enter the stage exactly as the first time; the checkpoint is re-taken with identical state.
      run.stageId = s.stageId;
      const target = snap.reenter;
      run.checkpoint = snap;
      this.enterStageFromCheckpoint(run, target);
    } else if (snap.resume) this.runActions(run, snap.resume.actions, snap.resume.after, snap.resume.index);
    if (run.status === 'active') this.evaluate(run);
  }

  private enterStageFromCheckpoint(run: MissionRun, stageId: string): void {
    const m = this.mission(run.id);
    const st = this.stage(m, stageId)!;
    for (const o of run.objectives) if (o.status === 'active') this.marker(run, o, false);
    run.stageId = stageId;
    run.objectives = st.objectives.map((o) => ({ id: o.id, status: 'inactive', optional: !!o.optional, elapsed_s: 0, timer_left_s: null }));
    this.host.bus?.emit('mission.stage', { mission_id: run.id, stage_id: stageId });
    this.activateObjectives(run);
    this.runActions(run, st.on_enter ?? [], null);
  }

  private fail(run: MissionRun, failId: string, textId: string): void {
    if (run.status !== 'active') return;
    run.status = 'failed_card';
    run.failCard = { failId, textId, remaining_s: this.config.fail_card_s };
    run.dialogues = [];
    run.pending = [];
    this.host.director.failCard(textId, run.id);
    this.host.bus?.emit('mission.failed', { mission_id: run.id, fail_id: failId, fail_text_id: textId, stage_id: run.stageId });
    this.journalAdd(run.id, 'failed', { textId, status: failId });
  }

  private earn(run: MissionRun, id: string): void {
    if (run.earned.includes(id)) return;
    run.earned.push(id);
    const e = this.mission(run.id).embellishments.find((x) => x.id === id);
    this.journalAdd(run.id, 'embellishment', e ? { textId: e.name_id, status: id } : { status: id });
  }

  private completeMission(run: MissionRun): void {
    if (run.status !== 'active') return;
    const m = this.mission(run.id);
    for (const e of m.embellishments) if ((e.evaluate ?? 'on_complete') === 'on_complete' && !run.earned.includes(e.id) && this.testFor(run, e.when)) this.earn(run, e.id);
    const effects: Effect[] = [];
    const sink = this.runSink(run);
    const reason = `mission:${run.id}`;
    if (!this.sandboxed(run)) {
      const r = m.rewards;
      if (r.cash_c) effects.push({ kind: 'money', cents: r.cash_c, reason });
      if (r.kitty_c) effects.push({ kind: 'custom', type: 'kitty', data: { cents: r.kitty_c } });
      if (r.known_take && r.cash_c) effects.push({ kind: 'custom', type: 'known_take', data: { cents: r.cash_c } });
      for (const u of r.unlocks ?? []) effects.push({ kind: 'custom', type: 'unlock', data: { id: u } });
      for (const e of effects) sink.apply(e);
      for (const it of r.items ?? []) this.host.director.giveItem(it, 1);
      effects.push(...this.applyDeltas(run, m.deltas ?? {}, reason));
    }
    const rec = this.state.records[run.id]!;
    for (const id of run.earned) {
      if (!rec.best.includes(id)) rec.best.push(id);
      const e = m.embellishments.find((x) => x.id === id);
      if (e?.reward && !rec.rewardsGranted.includes(e.reward)) {
        rec.rewardsGranted.push(e.reward);
        const fx: Effect = { kind: 'custom', type: 'reward', data: { id: e.reward, embellishment: id } };
        this.host.sink.apply(fx); // embellishment rewards are recorded even in replays (17.1)
        effects.push(fx);
      }
    }
    const dimeNovel = rec.best.length >= this.config.dime_novel_at;
    if (dimeNovel && !rec.dimeNovel) {
      rec.dimeNovel = true;
      const fx: Effect = { kind: 'custom', type: 'unlock', data: { id: `dime_novel.${run.id}` } };
      this.host.sink.apply(fx);
      effects.push(fx);
      this.journalAdd(run.id, 'dime_novel', { textId: m.meta.title_id });
    }
    run.status = 'completed';
    if (!run.replay) {
      rec.completions++;
      this.setStatus(run.id, 'completed');
    } else rec.completions++;
    this.cleanup(run);
    this.state.runs = this.state.runs.filter((r) => r !== run);
    const rating = run.earned.length;
    this.host.bus?.emit('mission.complete', { mission_id: run.id, replay: run.replay, embellishments: [...run.earned], rating, dime_novel: rec.dimeNovel, effects });
    this.journalAdd(run.id, 'completed', { textId: m.meta.title_id, status: `${rating}/3`, replay: run.replay });
    this.refreshAvailability();
  }

  private cleanup(run: MissionRun): void {
    for (const o of run.objectives) if (o.status === 'active') this.marker(run, o, false);
    for (const role of run.spawned) this.host.director.despawn(run.id, role);
    run.spawned = [];
    run.dialogues = [];
    run.pending = [];
  }

  private setStatus(id: string, to: MissionStatus): void {
    const rec = this.state.records[id]!;
    const from = rec.status;
    if (from === to) return;
    rec.status = to;
    this.host.bus?.emit('mission.status', { mission_id: id, from, to });
  }

  private warn(run: MissionRun, msg: string): void {
    if (run.warnings.length < 50) run.warnings.push(msg);
  }

  private journalAdd(missionId: string, kind: JournalKind, extra: Partial<JournalEntry>): void {
    const t = this.host.world.time();
    const e: JournalEntry = { missionId, kind, day: t.day, hour: Math.round(t.hour * 100) / 100, ...extra };
    this.state.journal.push(e);
    if (this.state.journal.length > this.config.journal_max) this.state.journal.splice(0, this.state.journal.length - this.config.journal_max);
    this.host.bus?.emit('mission.journal', e);
  }

  // ---------------------------------------------------------------- conditions and objectives

  private compiledFor(src: string, missionId: string | null): CompiledExpr {
    const key = `${missionId ?? ''}\u0000${src}`;
    let c = this.compiled.get(key);
    if (!c) {
      const vars = missionId ? this.mission(missionId).vars : undefined;
      c = compile(src, vars ? { mode: 'strict', vars } : { mode: 'strict' });
      this.compiled.set(key, c);
    }
    return c;
  }

  /** Evaluate a condition for a run (or outside any run for requirements/start). Errors count as false and are logged. */
  private testFor(run: MissionRun | null, src: string): boolean {
    try {
      return testExpr(this.compiledFor(src, run?.id ?? null), this.dslEnv(run));
    } catch (e) {
      if (e instanceof DslError || e instanceof MissionError || e instanceof ConditionError) {
        if (run) this.warn(run, `condition "${src}" failed: ${e.message.split('\n')[0]}`);
        return false;
      }
      throw e;
    }
  }

  private dslEnv(run: MissionRun | null): DslEnv {
    const scope: ConditionScope = {
      event: (n) => this.eventsNow.includes(n),
      missionStatus: (id) => this.state.records[id]?.status,
      regionOpen: (id) => this.regionOpen(id),
    };
    if (run) {
      scope.missionId = run.id;
      scope.var = (n) => run.vars[n];
      scope.objectiveDone = (id) => run.doneObjectives.includes(id);
      scope.stageIs = (id) => run.stageId === id;
      scope.missionFlag = (n) => (n in run.flags ? run.flags[n] : undefined);
      scope.chose = (c, o) => run.choices[c] === o;
      scope.timerExpired = (id) => !!run.timers[id]?.expired;
      scope.chance = (p) => {
        const r = new Rng(1);
        r.state = run.rng;
        const v = r.chance(p);
        run.rng = r.state;
        return v;
      };
    }
    return worldDslEnv(this.host.world, scope);
  }

  private countEvent(run: MissionRun, name: string): void {
    if (run.status !== 'active') return;
    for (const o of run.objectives) {
      if (o.status !== 'active') continue;
      const spec = this.objectiveSpec(run, o);
      const p = spec.params ?? {};
      const cv = typeof p.count_var === 'string' ? p.count_var : null;
      if (!cv) continue;
      const keys =
        spec.type === 'use' ? [`use:${String(p.interactable ?? p.target ?? '')}`] :
        spec.type === 'collect' ? [`collect:${String(p.item_tag ?? p.item ?? '')}`] :
        spec.type === 'stealth' ? [`detected:${String(p.zone ?? '')}`, 'detected'] : [];
      if (keys.includes(name)) run.vars[cv] = Number(run.vars[cv] ?? 0) + 1;
    }
  }

  /** "done", "failed" or null for one active objective. World reports win; then built-in rules per type. */
  private checkObjective(run: MissionRun, spec: ObjectiveSpec, o: ObjectiveState): 'done' | 'failed' | null {
    const reported = run.reports[spec.id];
    if (reported) return reported;
    const w = this.host.world;
    const fromWorld = w.objectiveStatus?.(run.id, spec);
    if (fromWorld) return fromWorld;
    const p = spec.params ?? {};
    const num = (k: string, d: number) => (typeof p[k] === 'number' ? (p[k] as number) : d);
    const s = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : undefined);
    const varNum = (k: string) => Number(run.vars[k] ?? 0);
    switch (spec.type) {
      case 'dialogue':
      case 'talk': {
        const id = s('dialogue_id');
        if (!id) return null;
        if (!run.dialoguesDone.includes(id)) return null;
        const need = s('outcome_flag');
        return !need || this.testFor(run, `flag(${JSON.stringify(need)})`) ? 'done' : 'failed';
      }
      case 'wait':
        if (typeof p.until === 'string') return this.testFor(run, p.until) ? 'done' : null;
        return o.elapsed_s >= num('duration_s', 0) ? 'done' : null;
      case 'survive':
        return o.elapsed_s >= num('duration_s', 0) ? 'done' : null;
      case 'defend': {
        const t = s('target');
        if (t && !w.isAlive(t, run.id)) return 'failed';
        return o.elapsed_s >= num('duration_s', 0) ? 'done' : null;
      }
      case 'collect': {
        const cv = s('count_var');
        if (cv) return varNum(cv) >= num('count', 1) ? 'done' : null;
        const item = s('item');
        return item && w.itemCount(item) >= num('count', 1) ? 'done' : null;
      }
      case 'use': {
        const cv = s('count_var');
        if (cv) return varNum(cv) >= num('count', 1) ? 'done' : null;
        return this.eventsNow.includes(`use:${s('interactable') ?? ''}`) ? 'done' : null;
      }
      case 'stealth': {
        const cv = s('count_var');
        if (cv && varNum(cv) > num('max_detections', 0)) return 'failed';
        return null;
      }
      case 'custom':
        return s('event') && this.eventsNow.includes(s('event')!) ? 'done' : null;
      case 'disguise': {
        const tag = s('outfit_tag');
        return tag && w.player('outfit') === tag ? 'done' : null;
      }
      case 'goto': {
        const to = s('to') ?? s('area') ?? s('poi');
        if (!to) return null;
        return w.distance('player', to, run.id) <= num('radius_m', 5) ? 'done' : null;
      }
      case 'escape_area': {
        const c = s('center');
        return c && w.distance('player', c, run.id) > num('radius_m', 100) ? 'done' : null;
      }
      case 'ride_with': {
        const role = s('role');
        const to = s('to');
        if (!role || !to) return null;
        const close = w.distance('player', role, run.id) <= num('max_dist_m', 40);
        return close && truthy(w.player('mounted')) && w.distance('player', to, run.id) <= num('radius_m', 20) ? 'done' : null;
      }
      case 'lose_pursuit':
        return s('system') === 'law' ? (w.law('tier') === 0 ? 'done' : null) : null;
      case 'kill': {
        const targets = Array.isArray(p.targets) ? (p.targets as string[]) : s('target') ? [s('target')!] : [];
        return targets.length && targets.every((t) => !w.isAlive(t, run.id)) ? 'done' : null;
      }
      case 'minigame': {
        const id = s('activity_id');
        if (!id) return null;
        const win = s('win') ?? 'won';
        const ev = this.eventsNow.find((e) => e.startsWith(`activity:${id}:`));
        if (!ev) return null;
        return ev === `activity:${id}:${win}` ? 'done' : 'failed';
      }
      case 'reflex': {
        const slip = s('slip_id') ?? '';
        if (this.eventsNow.includes('reflex_stifled') || this.eventsNow.includes(`reflex_stifled:${slip}`)) return 'done';
        if (this.eventsNow.includes('reflex_failed') || this.eventsNow.includes(`reflex_failed:${slip}`)) return p.must_stifle ? 'failed' : 'done';
        return null;
      }
      default:
        return null; // follow, escort, palaver, deliver, subdue: the world reports them
    }
  }
}

/** Role -> member id for Hunch and loyalty: "story:<id>" binds give <id>; chr_ binds are used as-is. */
export function memberFor(m: MissionData, role: string): string {
  const c = m.cast.find((x) => x.role === role);
  if (!c?.bind) return role;
  if (c.bind.startsWith('story:')) return c.bind.slice(6);
  if (c.bind.startsWith('chr_')) return c.bind;
  return role;
}
