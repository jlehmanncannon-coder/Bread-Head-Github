/**
 * The choice runtime. One state machine for writers' blocks and systems-doc trees.
 * The session is plain JSON data (saveable); the graph and the environment are passed to every call.
 *
 *   startDialogue -> lines play (advance / tick) -> choice presented -> chooseOption (or fuse runs out)
 *     -> [reflex pending -> resolveReflex] -> effects applied -> option line + reply play -> next node | end
 */
import type { Effect } from '../core';
import { layoutDial } from './dial';
import type { PresentedChoice, PresentedOption } from './events';
import './events';
import { DEFAULT_TAG_TONES } from './graph';
import { deliverLine } from './lines';
import type { DialogueEnv } from './ports';
import type { ChoiceSpec, DeliveredLine, DialogueGraph, FlagChange, LineKind, LineSpec, OptionSpec } from './types';

export type DialoguePhase = 'line' | 'choice' | 'reflex' | 'ended';

interface QueuedLine {
  spec: LineSpec;
  kind: LineKind;
  ref: string;
}

type Continuation = { k: 'choice'; nodeId: string } | { k: 'node'; nodeId: string };

export type TranscriptEntry =
  | { t: number; kind: 'line'; line: DeliveredLine }
  | { t: number; kind: 'choice_presented'; choiceId: string; visible: string[]; hidden: string[] }
  | { t: number; kind: 'choice'; choiceId: string; key: string; timedOut: boolean; effects: Effect[]; flags: FlagChange[]; witnessesPresent: string[] }
  | { t: number; kind: 'reflex'; choiceId: string; key: string; slipId: string; outcome: ReflexOutcome }
  | { t: number; kind: 'skipped'; choiceId: string; reason: string };

export type ReflexOutcome = 'stifled' | 'indulged';

export interface DialogueSession {
  dialogueId: string;
  source: 'script' | 'tree';
  phase: DialoguePhase;
  nodeId: string;
  queue: QueuedLine[];
  current: DeliveredLine | null;
  lineElapsed_s: number;
  then: Continuation | null;
  choice: PresentedChoice | null;
  choiceElapsed_s: number;
  pendingKey: string | null;
  elapsed_s: number;
  /** choice id -> option key, for `chose(choice_id, option_id)`. */
  choices: Record<string, string>;
  /** Writers' goto label of the last option taken, if any. */
  goto: string | null;
  /** Mission-scoped flags set when no setFlag hook was provided. */
  localFlags: Record<string, boolean>;
  transcript: TranscriptEntry[];
}

export class DialogueRuntimeError extends Error {
  override name = 'DialogueRuntimeError';
}

function playerSpeaker(env: DialogueEnv): string {
  return env.playerSpeaker ?? 'CASH';
}

export function startDialogue(graph: DialogueGraph, env: DialogueEnv): DialogueSession {
  const s: DialogueSession = {
    dialogueId: graph.id,
    source: graph.source,
    phase: 'line',
    nodeId: graph.entry,
    queue: [],
    current: null,
    lineElapsed_s: 0,
    then: null,
    choice: null,
    choiceElapsed_s: 0,
    pendingKey: null,
    elapsed_s: 0,
    choices: {},
    goto: null,
    localFlags: {},
    transcript: [],
  };
  enterNode(s, graph, env, graph.entry);
  return s;
}

function node(graph: DialogueGraph, id: string) {
  const n = graph.nodes[id];
  if (!n) throw new DialogueRuntimeError(`dialogue "${graph.id}": node "${id}" does not exist`);
  return n;
}

function enterNode(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, id: string): void {
  if (id === 'end') return end(s, graph, env);
  const n = node(graph, id);
  s.nodeId = id;
  const kind: LineKind = 'dialogue';
  s.queue = n.lines.map((spec, i) => ({ spec, kind, ref: `${graph.id}/${id}/line/${i}` }));
  if (n.choice) {
    const c = n.choice;
    if (c.condition && !env.test(c.condition)) {
      s.transcript.push({ t: s.elapsed_s, kind: 'skipped', choiceId: c.id, reason: `condition "${c.condition}" is false` });
      s.then = { k: 'node', nodeId: n.next };
    } else {
      if (c.prompt && !c.promptIsDisplayOnly) s.queue.push({ spec: c.prompt, kind, ref: `${graph.id}/${id}/prompt` });
      s.then = { k: 'choice', nodeId: id };
    }
  } else s.then = { k: 'node', nodeId: n.next };
  nextLine(s, graph, env);
}

function nextLine(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv): void {
  const q = s.queue.shift();
  if (q) {
    const line = deliverLine(q.spec, { kind: q.kind, ref: q.ref, ...(env.timing ? { timing: env.timing } : {}), ...(env.lineText ? { lineText: env.lineText } : {}) });
    s.phase = 'line';
    s.current = line;
    s.lineElapsed_s = 0;
    s.transcript.push({ t: s.elapsed_s, kind: 'line', line });
    env.onLine?.(line);
    env.bus?.emit('dialogue.line', env.missionId ? { dialogue_id: s.dialogueId, line, mission_id: env.missionId } : { dialogue_id: s.dialogueId, line });
    return;
  }
  s.current = null;
  const then = s.then;
  s.then = null;
  if (!then) return end(s, graph, env);
  if (then.k === 'choice') presentChoice(s, graph, env, node(graph, then.nodeId).choice!);
  else enterNode(s, graph, env, then.nodeId);
}

function visibleOptions(c: ChoiceSpec, env: DialogueEnv): { visible: OptionSpec[]; hidden: string[] } {
  const visible: OptionSpec[] = [];
  const hidden: string[] = [];
  for (const o of c.options) (o.condition && !env.test(o.condition) ? hidden.push(o.key) : visible.push(o));
  return { visible, hidden };
}

function presentChoice(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, c: ChoiceSpec): void {
  const { visible, hidden } = visibleOptions(c, env);
  if (!visible.length) {
    s.transcript.push({ t: s.elapsed_s, kind: 'skipped', choiceId: c.id, reason: 'every option is hidden by its condition' });
    return enterNode(s, graph, env, node(graph, s.nodeId).next);
  }
  const tagTones = env.tagTones ?? DEFAULT_TAG_TONES;
  const toned = visible.map((o) => ({ key: o.key, tone: o.tone ?? (o.tag ? tagTones[o.tag] : undefined) }));
  const placements = layoutDial(toned, env.hard_dwell_s !== undefined ? { hard_dwell_s: env.hard_dwell_s } : {});
  const options: PresentedOption[] = visible.map((o, i) => {
    const p: PresentedOption = { key: o.key, placement: placements[i]! };
    if (o.label !== undefined) p.label = o.label;
    if (o.textId !== undefined) p.textId = o.textId;
    const tone = toned[i]!.tone;
    if (tone) p.tone = tone;
    if (o.tag) p.tag = o.tag;
    if (o.reflex) p.reflex = o.reflex;
    return p;
  });
  const defaultKey = c.timer_s > 0 ? (visible.find((o) => o.key === c.defaultKey) ?? visible[0]!).key : (c.defaultKey && visible.some((o) => o.key === c.defaultKey) ? c.defaultKey : null);
  const prompt = c.prompt ? (c.promptIsDisplayOnly ? deliverLine(c.prompt, env.timing ? { timing: env.timing } : {}) : s.transcript.slice().reverse().find((e): e is Extract<TranscriptEntry, { kind: 'line' }> => e.kind === 'line')?.line ?? null) : null;
  const presented: PresentedChoice = { dialogueId: s.dialogueId, choiceId: c.id, prompt, options, hidden, timer_s: c.timer_s, defaultKey };
  if (env.missionId) presented.missionId = env.missionId;
  s.phase = 'choice';
  s.choice = presented;
  s.choiceElapsed_s = 0;
  s.transcript.push({ t: s.elapsed_s, kind: 'choice_presented', choiceId: c.id, visible: visible.map((o) => o.key), hidden });
  env.bus?.emit('choice.presented', env.missionId ? { dialogue_id: s.dialogueId, choice_id: c.id, choice: presented, mission_id: env.missionId } : { dialogue_id: s.dialogueId, choice_id: c.id, choice: presented });
}

function currentChoice(s: DialogueSession, graph: DialogueGraph): ChoiceSpec {
  const c = node(graph, s.nodeId).choice;
  if (!c) throw new DialogueRuntimeError(`dialogue "${graph.id}": node "${s.nodeId}" has no choice`);
  return c;
}

/** Pick an option. Throws if no choice is open or the key is not offered. */
export function chooseOption(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, key: string, timedOut = false): DialogueSession {
  if (s.phase !== 'choice' || !s.choice) throw new DialogueRuntimeError(`dialogue "${s.dialogueId}": no choice is open (phase ${s.phase})`);
  if (!s.choice.options.some((o) => o.key === key)) {
    throw new DialogueRuntimeError(`dialogue "${s.dialogueId}": option "${key}" is not offered in ${s.choice.choiceId} (offered: ${s.choice.options.map((o) => o.key).join(', ')})`);
  }
  const c = currentChoice(s, graph);
  const opt = c.options.find((o) => o.key === key)!;
  if (opt.reflex) {
    s.phase = 'reflex';
    s.pendingKey = key;
    // The fuse no longer matters once an option is picked.
    return s;
  }
  applyOption(s, graph, env, c, opt, timedOut);
  return s;
}

/**
 * Resolve the Reflex fired by a POSH option with a slip id (17.6). The Cover system scores the slip itself;
 * the option's deltas apply either way, and the outcome is recorded for `event("reflex_failed")`-style hooks.
 */
export function resolveReflex(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, outcome: ReflexOutcome): DialogueSession {
  if (s.phase !== 'reflex' || !s.pendingKey) throw new DialogueRuntimeError(`dialogue "${s.dialogueId}": no Reflex is pending`);
  const c = currentChoice(s, graph);
  const opt = c.options.find((o) => o.key === s.pendingKey)!;
  s.transcript.push({ t: s.elapsed_s, kind: 'reflex', choiceId: c.id, key: opt.key, slipId: opt.reflex!, outcome });
  s.pendingKey = null;
  applyOption(s, graph, env, c, opt, false);
  return s;
}

function isPresent(env: DialogueEnv, who: string): boolean {
  return env.isPresent ? env.isPresent(who) : true;
}

/** Witness gating, member mapping and spending caps. Returns the effects actually emitted. */
export function resolveConsequences(opt: OptionSpec, c: ChoiceSpec, env: DialogueEnv): { effects: Effect[]; witnessesPresent: string[] } {
  const cons = opt.consequences;
  const out: Effect[] = [];
  const member = (id: string) => (env.memberFor ? env.memberFor(id) : id);
  const reason = `choice:${c.id}/${opt.key}`;
  const witnessesPresent = (c.witnesses ?? []).filter((w) => isPresent(env, w));
  const retired = env.coverRetired ? env.coverRetired() : null;
  if (cons.cover && retired !== true) {
    if (witnessesPresent.length) {
      if ((env.coverMode ?? 'hunch') === 'meter') out.push({ kind: 'cover', delta: cons.cover, reason });
      else for (const w of witnessesPresent) out.push({ kind: 'hunch', member: member(w), delta: -cons.cover, reason });
    }
  }
  const playerRole = env.playerRole ?? 'player';
  for (const [role, delta] of Object.entries(retired === true ? {} : cons.hunch ?? {})) {
    if (!delta || role === playerRole) continue;
    // Members who are not present get nothing directly (6.2).
    if (isPresent(env, role)) out.push({ kind: 'hunch', member: member(role), delta, reason });
  }
  for (const e of cons.effects) {
    if (e.kind === 'trust' && retired === false) continue; // Trust is live only after the reveal (D26)
    if (e.kind === 'loyalty') out.push({ ...e, member: member(e.member) });
    else if (e.kind === 'money' && e.cents < 0 && env.cash_c) {
      const cents = Math.max(e.cents, -Math.max(0, env.cash_c()));
      if (cents !== 0) out.push({ ...e, cents });
    } else out.push(e);
  }
  if (!c.witnesses) {
    for (const p of Object.keys(cons.hunch ?? {})) if (p !== playerRole && isPresent(env, p)) witnessesPresent.push(p);
  }
  return { effects: out, witnessesPresent };
}

function applyOption(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, c: ChoiceSpec, opt: OptionSpec, timedOut: boolean): void {
  const { effects, witnessesPresent } = resolveConsequences(opt, c, env);
  for (const e of effects) env.sink.apply(e);
  const emitted = [...effects];
  for (const f of opt.consequences.flags) {
    if (env.setFlag) env.setFlag(f);
    else if (f.scope === 'global') {
      const fe: Effect = { kind: 'flag', key: f.name, value: f.value };
      env.sink.apply(fe);
      emitted.push(fe);
    } else s.localFlags[f.name] = f.value;
  }
  s.choices[c.id] = opt.key;
  if (opt.goto) s.goto = opt.goto;
  s.transcript.push({ t: s.elapsed_s, kind: 'choice', choiceId: c.id, key: opt.key, timedOut, effects: emitted, flags: [...opt.consequences.flags], witnessesPresent });
  const made = { choice_id: c.id, option_key: opt.key, dialogue_id: s.dialogueId, timed_out: timedOut, effects: emitted, flags: [...opt.consequences.flags], witnesses_present: witnessesPresent };
  env.bus?.emit('choice.made', env.missionId ? { ...made, mission_id: env.missionId } : made);
  s.choice = null;
  s.choiceElapsed_s = 0;
  const lines: QueuedLine[] = [];
  if (opt.line) {
    const spec = opt.line.speaker || opt.line.text === undefined ? opt.line : { ...opt.line, speaker: playerSpeaker(env) };
    lines.push({ spec, kind: 'dialogue', ref: `${graph.id}/${c.id}/${opt.key}/line` });
  }
  opt.reply.forEach((r, i) => lines.push({ spec: r, kind: 'dialogue', ref: `${graph.id}/${c.id}/${opt.key}/reply/${i}` }));
  s.queue = lines;
  s.then = { k: 'node', nodeId: opt.next };
  nextLine(s, graph, env);
}

function end(s: DialogueSession, _graph: DialogueGraph, env: DialogueEnv): void {
  if (s.phase === 'ended') return;
  s.phase = 'ended';
  s.current = null;
  s.choice = null;
  s.queue = [];
  s.then = null;
  const p = { dialogue_id: s.dialogueId, goto: s.goto };
  env.bus?.emit('dialogue.ended', env.missionId ? { ...p, mission_id: env.missionId } : p);
}

/** The client finished (or skipped) the current line. */
export function advanceDialogue(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv): DialogueSession {
  if (s.phase !== 'line') throw new DialogueRuntimeError(`dialogue "${s.dialogueId}": no line is playing (phase ${s.phase})`);
  nextLine(s, graph, env);
  return s;
}

/** Skip every remaining line up to the next choice or the end. */
export function skipToChoice(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv): DialogueSession {
  let guard = 10000;
  while (s.phase === 'line' && guard-- > 0) nextLine(s, graph, env);
  return s;
}

/**
 * Advance time. Lines auto-advance after their duration (unless env.autoAdvance is false);
 * a timed choice takes its default when the fuse runs out. A pending Reflex is never timed here.
 */
export function tickDialogue(s: DialogueSession, graph: DialogueGraph, env: DialogueEnv, dt: number): DialogueSession {
  let remaining = dt;
  let guard = 1000;
  while (remaining > 0 && s.phase !== 'ended' && guard-- > 0) {
    if (s.phase === 'line' && s.current) {
      if (env.autoAdvance === false) {
        s.lineElapsed_s += remaining;
        s.elapsed_s += remaining;
        return s;
      }
      const left = s.current.duration_s - s.lineElapsed_s;
      if (remaining < left) {
        s.lineElapsed_s += remaining;
        s.elapsed_s += remaining;
        return s;
      }
      s.elapsed_s += left;
      remaining -= left;
      nextLine(s, graph, env);
    } else if (s.phase === 'choice' && s.choice) {
      if (s.choice.timer_s <= 0) {
        s.choiceElapsed_s += remaining;
        s.elapsed_s += remaining;
        return s;
      }
      const left = s.choice.timer_s - s.choiceElapsed_s;
      if (remaining < left) {
        s.choiceElapsed_s += remaining;
        s.elapsed_s += remaining;
        return s;
      }
      s.elapsed_s += left;
      remaining -= left;
      chooseOption(s, graph, env, s.choice.defaultKey ?? s.choice.options[0]!.key, true);
    } else {
      s.elapsed_s += remaining;
      return s;
    }
  }
  return s;
}

/** Fuse time left on the open choice, or null. */
export function fuseRemaining(s: DialogueSession): number | null {
  if (s.phase !== 'choice' || !s.choice || s.choice.timer_s <= 0) return null;
  return Math.max(0, s.choice.timer_s - s.choiceElapsed_s);
}

/** Run a dialogue to the end, answering each choice with `pick` (tests, simulations, auto-play). */
export function runDialogue(
  graph: DialogueGraph,
  env: DialogueEnv,
  pick: (choice: PresentedChoice) => string | null,
  reflex: (slipId: string) => ReflexOutcome = () => 'indulged',
): DialogueSession {
  const s = startDialogue(graph, env);
  let guard = 10000;
  while (s.phase !== 'ended' && guard-- > 0) {
    if (s.phase === 'line') advanceDialogue(s, graph, env);
    else if (s.phase === 'choice') {
      const k = pick(s.choice!);
      if (k === null) tickDialogue(s, graph, env, s.choice!.timer_s > 0 ? s.choice!.timer_s : 1);
      else chooseOption(s, graph, env, k);
      if (k === null && s.phase === 'choice' && s.choice!.timer_s <= 0) throw new DialogueRuntimeError('runDialogue: pick returned null on an untimed choice');
    } else if (s.phase === 'reflex') {
      const opt = currentChoice(s, graph).options.find((o) => o.key === s.pendingKey)!;
      resolveReflex(s, graph, env, reflex(opt.reflex!));
    }
  }
  if (s.phase !== 'ended') throw new DialogueRuntimeError(`runDialogue: "${graph.id}" did not end`);
  return s;
}
