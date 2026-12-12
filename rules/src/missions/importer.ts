/**
 * Script importer: a writers' mission script (story/missions/ch<N>/<id>.md, bible section 10) to a draft mission
 * data object. Lossless for choice blocks (the parsed blocks and their raw YAML are kept), best effort for the
 * rest, and it reports everything it could not map. The draft is a starting point for the mission data team:
 * run `validateMission` on it to see what is left to author.
 */
import {
  DEFAULT_TAG_TONES,
  globalFlagName,
  parseScriptChoices,
  parseScriptLine,
  type Deltas,
  type DialogueTree,
  type LineKind,
  type Tone,
  type TreeLine,
  type TreeOption,
  type WriterChoiceBlock,
  type WriterTag,
} from '../dialogue';
import type { ScriptFlow } from '../dialogue';
import { compile, DslError, printExpression, RAIL_DSL } from './dsl';
import type { ActionSpec, MissionData, ObjectiveSpec, StageSpec, TriggerSpec } from './types';
import { formatValidation, validateMission, type LintContext, type ValidationResult } from './validate';

export interface ImportOptions {
  file: string;
  /** Character ids (story/characters.md), for speaker and witness checks. */
  knownCharacters?: readonly string[];
  /** Mission ids from story/plot.md; the script id and header mission ids must be listed (as in tools/check_consistency.py). */
  knownMissions?: readonly string[];
  /** Gang member ids: only they count as Cover witnesses. */
  gangMembers?: readonly string[];
  /** Speaker display name -> character id where the name is not the id's suffix (e.g. "GUARD CAPTAIN": null). */
  speakerIds?: Record<string, string | null>;
  tagTones?: Record<WriterTag, Tone>;
  /** Tone given to options without a tag (the schema requires a tone). */
  untaggedTone?: Tone;
  /** When given, the draft is validated and the result included. */
  schema?: Record<string, unknown>;
  lint?: LintContext;
}

export interface ScriptLine {
  id: string;
  scene: string;
  speaker: string | null;
  speakerId: string | null;
  text: string | null;
  direction?: string;
  kind: LineKind | 'direction';
  line: number;
}

export interface ScriptScene {
  label: string;
  heading: string;
  line: number;
  objective: number | null;
  lines: number;
}

export interface ScriptObjective {
  n: string;
  title: string;
  optional: boolean;
  line: number;
}

export interface HabitCheck {
  raw: string;
  refined: string;
  rough: string;
  delta: number | null;
  witnesses: string;
  line: number;
}

export interface ImportProblem {
  line: number | null;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export interface ImportResult {
  scriptId: string;
  title: string;
  header: Record<string, string>;
  chapter: number | null;
  prerequisites: string[];
  unlocks: string[];
  objectives: ScriptObjective[];
  scenes: ScriptScene[];
  lines: ScriptLine[];
  choices: WriterChoiceBlock[];
  /** Block flow with goto labels resolved to block indices (for the dialogue `nextBlock` helper). */
  flow: ScriptFlow;
  habitChecks: HabitCheck[];
  failConditions: string[];
  coverTable: { event: string; cover: string; honor: string }[];
  rewards: string[];
  /** Story flags: set by choice options, read by conditions, and named in prose ("Sets flag `x`", `global.*`). */
  flags: { set: { flag: string; where: string }[]; read: { flag: string; where: string }[]; prose: { flag: string; line: number }[] };
  /** Line id -> text, for the story line table. */
  strings: Record<string, { speaker: string | null; text: string | null; direction?: string }>;
  draft: MissionData;
  validation: ValidationResult | null;
  problems: ImportProblem[];
}

const CONTENT_EXCLUDE = /^(fail conditions|optional and ambient lines|cover \/ honor|rewards|notes for builders)/i;
const REQUIRED_SECTIONS = ['fail conditions', 'optional and ambient lines', 'cover / honor', 'rewards'];

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function stripMd(s: string): string {
  return s.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').trim();
}

function unquote(s: string): string {
  const t = s.trim();
  const m = /^["“](.*)["”]$/s.exec(t);
  return m ? m[1]! : t;
}

/** Writer-mode condition to strict mission DSL text. */
export function writerConditionToStrict(src: string): { strict: string | null; error: string | null; extensions: string[] } {
  try {
    const c = compile(src, { mode: 'writer' });
    const ext = [...new Set(c.refs.functions.filter((f) => RAIL_DSL.functions[f]?.extension))];
    if (/\boutfit\b/.test(src) && !/player\.outfit/.test(src)) ext.push('outfit (alias of player.outfit)');
    return { strict: printExpression(c.ast), error: null, extensions: ext };
  } catch (e) {
    if (e instanceof DslError) return { strict: null, error: `${e.reason} (column ${e.pos + 1})`, extensions: [] };
    throw e;
  }
}

export function importScript(markdown: string, opts: ImportOptions): ImportResult {
  const lines = markdown.split(/\r?\n/);
  const problems: ImportProblem[] = [];
  const problem = (line: number | null, severity: ImportProblem['severity'], message: string) => problems.push({ line, severity, message });
  const known = opts.knownCharacters;
  const speakerId = (name: string): string | null => {
    if (opts.speakerIds && name in opts.speakerIds) return opts.speakerIds[name] ?? null;
    const id = `chr_${slug(name)}`;
    if (!known || known.includes(id)) return id;
    return null;
  };

  // Title.
  let scriptId = opts.file.split(/[\\/]/).pop()!.replace(/\.md$/i, '');
  let title = '';
  const h1 = lines.findIndex((l) => /^#\s/.test(l));
  if (h1 >= 0) {
    const m = /^#\s+([a-z0-9_]+)\s*:\s*(.+)$/.exec(lines[h1]!);
    if (m) {
      if (m[1] !== scriptId) problem(h1 + 1, 'warning', `title id "${m[1]}" differs from the file name "${scriptId}"`);
      scriptId = m[1]!;
      title = m[2]!.trim();
    } else problem(h1 + 1, 'warning', 'title line should read "# <mission_id>: <Title>"');
  } else problem(null, 'error', 'no "# <mission_id>: <Title>" line');

  // Header table.
  const header: Record<string, string> = {};
  for (let i = Math.max(0, h1 + 1); i < lines.length; i++) {
    const l = lines[i]!;
    if (/^##\s/.test(l)) break;
    const m = /^\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(l);
    if (m && !/^-+$/.test(m[1]!.replace(/[:\s]/g, '')) && m[1]!.toLowerCase() !== 'field') header[m[1]!.toLowerCase()] = m[2]!;
  }
  if (!Object.keys(header).length) problem(null, 'warning', 'no header table (| Field | Value |)');
  const chapterM = /(\d+)/.exec(header['chapter'] ?? '');
  const chapter = chapterM ? Number(chapterM[1]) : null;
  if (chapter === null) problem(null, 'warning', 'header has no Chapter number');
  const ids = (v: string | undefined) => [...(v ?? '').matchAll(/`([a-z0-9_]+)`/g)].map((x) => x[1]!);
  const prerequisites = ids(header['prerequisites']);
  const unlocks = ids(header['unlocks']);

  // Choice blocks (strict parse, writer-mode conditions).
  const parsed = parseScriptChoices(markdown, {
    file: opts.file,
    missionId: scriptId,
    checkCondition: (expr) => writerConditionToStrict(expr).error,
    ...(known ? { knownCharacters: known } : {}),
    ...(opts.knownMissions ? { knownMissions: opts.knownMissions } : {}),
  });
  if (opts.knownMissions) {
    // Same rule as tools/check_consistency.py: main-mission ids (ch1_.. ch7_, ep_) must be in plot.md.
    for (const id of [...prerequisites, ...unlocks]) {
      if (opts.knownMissions.includes(id)) continue;
      if (/^(ch[1-7]|ep)_/.test(id)) problem(null, 'error', `header names unknown mission "${id}" (not in plot.md)`);
      else problem(null, 'info', `header names "${id}", which is not a main mission (side content?)`);
    }
  }
  for (const e of parsed.errors) problem(lineOf(e), 'error', e);
  for (const w of parsed.warnings) problem(lineOf(w), 'warning', w);
  for (const w of parsed.leniencies) problem(lineOf(w), 'info', `leniency: ${w}`);

  // Walk the body: scenes, objectives, lines, directions, habit checks.
  const scenes: ScriptScene[] = [];
  const objectives: ScriptObjective[] = [];
  const out: ScriptLine[] = [];
  const habitChecks: HabitCheck[] = [];
  const failConditions: string[] = [];
  const coverTable: ImportResult['coverTable'] = [];
  const rewards: string[] = [];
  const sectionsSeen: string[] = [];
  let section = '';
  let scene: ScriptScene = { label: 'opening', heading: '(before any heading)', line: 1, objective: null, lines: 0 };
  scenes.push(scene);
  let objective: number | null = null;
  let inFence = false;
  let barkSpeaker: string | null = null;
  let pendingDir: { text: string; line: number } | null = null;
  const seenNumbers = new Map<string, number>();
  const sceneLabelAt: { label: string; line: number }[] = [];
  const counters = new Map<string, number>();
  const push = (speaker: string | null, text: string | null, direction: string | undefined, kind: ScriptLine['kind'], line: number) => {
    const n = (counters.get(scene.label) ?? 0) + 1;
    counters.set(scene.label, n);
    const l: ScriptLine = { id: `${scriptId}.${scene.label}.${n}`, scene: scene.label, speaker, speakerId: speaker ? speakerId(speaker) : null, text, kind, line };
    if (direction) l.direction = direction;
    if (speaker && !l.speakerId && known && !/^(ALL|GANG|MEN|TOWNSFOLK)$/.test(speaker)) {
      // Unknown named speakers are fine (bit parts), but worth listing once.
      if (!out.some((x) => x.speaker === speaker)) problem(line, 'info', `speaker "${speaker}" is not in characters.md (bit part?)`);
    }
    out.push(l);
    scene.lines++;
  };

  for (let i = h1 + 1; i < lines.length; i++) {
    const raw = lines[i]!;
    const lineNo = i + 1;
    if (/^\s*(```|~~~)/.test(raw)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const h = /^(#{2,4})\s+(.+?)\s*$/.exec(raw);
    if (h) {
      pendingDir = flushDir(pendingDir);
      const level = h[1]!.length;
      const text = h[2]!;
      barkSpeaker = null;
      if (level === 2) {
        section = text.toLowerCase();
        sectionsSeen.push(section);
      }
      const num = /^(\d+[a-z]?)\.\s+(.+)$/.exec(text);
      const inContent = !CONTENT_EXCLUDE.test(section);
      if (num && level === 3 && inContent) {
        const n = num[1]!;
        const titleText = num[2]!;
        if (seenNumbers.has(n)) problem(lineNo, 'warning', `objective number ${n} is used twice (also line ${seenNumbers.get(n)}): "${titleText}"`);
        seenNumbers.set(n, lineNo);
        objectives.push({ n, title: stripMd(titleText), optional: /^optional\b/i.test(titleText), line: lineNo });
        objective = objectives.length - 1;
      }
      const label = num ? slug(num[2]!) : slug(text);
      scene = { label: uniqueLabel(label, scenes), heading: stripMd(text), line: lineNo, objective, lines: 0 };
      scenes.push(scene);
      sceneLabelAt.push({ label: scene.label, line: lineNo });
      if (num) sceneLabelAt.push({ label: slug(num[1]!), line: lineNo });
      if (scene.label !== label) sceneLabelAt.push({ label, line: lineNo });
      continue;
    }
    // Non-content sections.
    if (/^fail conditions/.test(section)) {
      const t = raw.trim();
      const row = /^\|(.+)\|$/.exec(t);
      if (row) {
        const cells = row[1]!.split('|').map((c) => c.trim());
        if (!/^-+$/.test(cells[0]!.replace(/[:\s]/g, '')) && cells[0]!.toLowerCase() !== 'trigger') failConditions.push(cells.map(stripMd).join(' -> '));
      } else if (t && !/^none\b/i.test(t) && !failConditions.length && !/^\|/.test(t)) failConditions.push(stripMd(t));
      continue;
    }
    if (/^cover \/ honor/.test(section)) {
      const row = /^\|(.+)\|$/.exec(raw.trim());
      if (row) {
        const cells = row[1]!.split('|').map((c) => c.trim());
        if (cells.length >= 3 && !/^-+$/.test(cells[0]!.replace(/[:\s]/g, '')) && cells[0]!.toLowerCase() !== 'event') coverTable.push({ event: stripMd(cells[0]!), cover: cells[1]!, honor: cells[2]! });
      }
      continue;
    }
    if (/^rewards/.test(section)) {
      const m = /^\s*-\s+(.+)$/.exec(raw);
      if (m) rewards.push(stripMd(m[1]!));
      continue;
    }
    if (/^notes for builders/.test(section)) continue;

    // Body text.
    const body = raw.replace(/^\s*(?:[-*]\s+)?(?:>\s*)*/, '');
    const isQuote = /^\s*(?:[-*]\s+)?>/.test(raw);
    const ambient = /^optional and ambient lines/.test(section);
    // Multi-line bracket directions **[ ... ]**
    if (pendingDir) {
      pendingDir.text += ' ' + body.trim();
      if (/\]\*\*/.test(body)) pendingDir = flushDir(pendingDir);
      continue;
    }
    for (const hc of body.matchAll(/`?\[HABIT CHECK:\s*([^\]]+)\]`?/g)) {
      const inner = hc[1]!;
      const [choices, rest] = inner.split('|');
      const [refined, rough] = (choices ?? '').split(/\s+\/\s+rough\b/);
      const d = /(-?\d+)/.exec(rest ?? '');
      const wit = /witness(?:es)?:\s*(.+)$/.exec(rest ?? '');
      habitChecks.push({ raw: hc[0]!, refined: (refined ?? '').replace(/^refined\s*/, '').trim(), rough: ('rough' + (rough ?? '')).replace(/^rough\s*/, '').trim(), delta: d ? Number(d[1]) : null, witnesses: wit ? wit[1]!.trim() : '', line: lineNo });
    }
    const dirStart = body.indexOf('**[');
    if (dirStart >= 0 && !/\*\*[A-Z][A-Z .'&-]*:\*\*/.test(body.slice(0, dirStart))) {
      const restDir = body.slice(dirStart + 3);
      const end = restDir.indexOf(']**');
      if (end >= 0) {
        addDirection(restDir.slice(0, end), lineNo);
        const after = restDir.slice(end + 3);
        if (/\*\*[A-Z][A-Z .'&-]*:\*\*/.test(after)) parseSpeech(after, lineNo, isQuote, ambient);
      } else pendingDir = { text: restDir, line: lineNo };
      continue;
    }
    // Bark lists: "- **Company bull barks** (...):" then "  - "line"".
    const barkHead = /^\s*-\s+\*\*([^*]+?)\s+barks\*\*/i.exec(raw);
    if (barkHead) {
      barkSpeaker = barkHead[1]!.trim().toUpperCase();
      continue;
    }
    const quotedBark = /^\s{2,}-\s+(["“].+)$/.exec(raw);
    if (barkSpeaker && quotedBark) {
      push(barkSpeaker, unquote(stripMd(quotedBark[1]!)), undefined, 'bark', lineNo);
      continue;
    }
    if (/\*\*[A-Z][A-Z .'&’-]*(?::\*\*|\*\*\s*(?:\*\([^)]*\)\*\s*)?:)/.test(body)) {
      parseSpeech(body, lineNo, isQuote, ambient || !!barkSpeaker && /^\s{2,}-/.test(raw));
      continue;
    }
    if (/^\s{2,}-\s+\*\*[A-Z]/.test(raw) && barkSpeaker) continue;
    if (!/^\s{2,}-/.test(raw)) barkSpeaker = null;
  }
  flushDir(pendingDir);

  function addDirection(textRaw: string, lineNo: number) {
    const t = stripMd(textRaw).replace(/\s+/g, ' ').trim();
    const cut = /^CUTSCENE:\s*/i.test(t);
    push(null, null, cut ? t.replace(/^CUTSCENE:\s*/i, '') : t, cut ? 'cutscene' : 'direction', lineNo);
  }
  function flushDir(d: { text: string; line: number } | null): null {
    if (d) {
      const end = d.text.indexOf(']**');
      addDirection(end >= 0 ? d.text.slice(0, end) : d.text, d.line);
      if (end < 0) problem(d.line, 'warning', 'a **[direction]** is never closed with ]**');
    }
    return null;
  }
  function parseSpeech(body: string, lineNo: number, isQuote: boolean, bark: boolean) {
    const re = /\*\*([A-Z][A-Z .'&’-]*?)(?::\*\*|\*\*\s*(\*\([^)]*\)\*)?\s*:)/g;
    const marks = [...body.matchAll(re)];
    if (!marks.length) {
      problem(lineNo, 'warning', `could not parse a speaker in: ${body.trim().slice(0, 80)}`);
      return;
    }
    marks.forEach((mk, j) => {
      const start = mk.index! + mk[0].length;
      const end = j + 1 < marks.length ? marks[j + 1]!.index! : body.length;
      let seg = body.slice(start, end).trim();
      const speaker = mk[1]!.trim();
      let direction = mk[2] ? stripMd(mk[2]).replace(/^\(|\)$/g, '') : undefined;
      seg = seg.replace(/\s*\*\*$/, '');
      const p = parseScriptLine(`${speaker}: ${stripMd(seg)}`);
      if (p.direction) direction = direction ? `${direction}; ${p.direction}` : p.direction;
      const text = p.text !== undefined ? unquote(p.text) : null;
      if (!text && !direction) problem(lineNo, 'warning', `line for ${speaker} has no text`);
      push(speaker, text, direction, bark ? 'bark' : isQuote ? 'dialogue' : 'dialogue', lineNo);
    });
  }

  // Missing sections (bible section 10 order).
  for (const s of REQUIRED_SECTIONS) if (!sectionsSeen.some((x) => x.startsWith(s))) problem(null, 'warning', `missing section "## ${s}" (bible section 10)`);
  if (!objectives.length) problem(null, 'warning', 'no numbered objectives ("### 1. ...")');
  if (!parsed.found) problem(null, 'error', 'no choice block: every mission needs at least one (bible section 10, owner requirement)');

  // Map blocks to scenes and objectives, build the flow and resolve goto labels.
  const blockScene = parsed.blocks.map((b) => sceneAt(b.source.line));
  function sceneAt(line: number): ScriptScene {
    let s = scenes[0]!;
    for (const x of scenes) if (x.line <= line) s = x;
    return s;
  }
  const labels: Record<string, number> = {};
  for (const { label, line } of sceneLabelAt) {
    if (label in labels) continue;
    const idx = parsed.blocks.findIndex((b) => b.source.line > line);
    labels[label] = idx < 0 ? parsed.blocks.length : idx;
  }
  const flow: ScriptFlow = { missionId: scriptId, blocks: parsed.blocks, labels };
  for (const b of parsed.blocks) {
    for (const o of b.options) {
      if (o.goto && !(o.goto in labels)) problem(b.source.line, 'error', `${b.id} option ${o.key}: goto "${o.goto}" matches no heading (labels are heading slugs, e.g. "${Object.keys(labels).slice(0, 3).join('", "')}")`);
      else if (o.goto && labels[o.goto] === parsed.blocks.length) problem(b.source.line, 'info', `${b.id} option ${o.key}: goto "${o.goto}" jumps to a scene with no later choice block (the flow continues in the script)`);
    }
    for (const cond of [b.condition, ...b.options.map((o) => o.condition)]) {
      if (!cond) continue;
      const t = writerConditionToStrict(cond);
      if (t.extensions.length) problem(b.source.line, 'info', `${b.id}: condition "${cond}" uses ${t.extensions.join(', ')} (not in the systems doc's Rail DSL; supported as extensions)`);
      if (/\b(flag|stashed|has_item)\([a-z_]+\)|==\s*[a-z_]+\b/.test(cond)) problem(b.source.line, 'info', `${b.id}: condition "${cond}" uses unquoted names; mission data needs ${t.strict}`);
    }
    // Cover witnesses: only gang members count; reply speakers who are gang members should be listed.
    if (opts.gangMembers) {
      for (const w of b.witnesses) if (!opts.gangMembers.includes(w)) problem(b.source.line, 'warning', `${b.id}: witness ${w} is not a gang member (Cover is gang-facing)`);
      for (const o of b.options) {
        for (const r of o.reply) {
          const sp = parseScriptLine(r).speaker;
          const id = sp ? speakerId(sp) : null;
          const msg = `${b.id} option ${o.key}: ${sp} speaks in the reply but is not in witnesses`;
          if (id && opts.gangMembers.includes(id) && !b.witnesses.includes(id) && !problems.some((p) => p.message === msg)) problem(b.source.line, 'warning', `${b.id} option ${o.key}: ${sp} speaks in the reply but is not in witnesses`);
        }
      }
    }
  }

  // Flags.
  const flags: ImportResult['flags'] = { set: [], read: [], prose: [] };
  for (const b of parsed.blocks) {
    for (const o of b.options) for (const f of o.effects.flags_set ?? []) flags.set.push({ flag: f, where: `${b.id}/${o.key}` });
    const conds: [string, string][] = [];
    if (b.condition) conds.push([b.condition, b.id]);
    for (const o of b.options) if (o.condition) conds.push([o.condition, `${b.id}/${o.key}`]);
    for (const [cond, where] of conds) {
      try {
        const c = compile(cond, { mode: 'writer' });
        for (const a of c.refs.args) if (a.fn === 'flag' && typeof a.values[0] === 'string') flags.read.push({ flag: a.values[0], where });
      } catch {
        /* reported above */
      }
    }
  }
  lines.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) return;
    for (const m of l.matchAll(/global\.[a-z0-9_]+/g)) flags.prose.push({ flag: m[0], line: i + 1 });
    if (/\bflags?\b/i.test(l)) for (const m of l.matchAll(/`([a-z][a-z0-9_]*)`/g)) if (!/^(ch[1-7]|ep)_/.test(m[1]!) && !flags.prose.some((p) => p.flag === m[1] && p.line === i + 1)) flags.prose.push({ flag: m[1]!, line: i + 1 });
  });

  // Strings table.
  const strings: ImportResult['strings'] = {};
  for (const l of out) {
    const e: { speaker: string | null; text: string | null; direction?: string } = { speaker: l.speaker, text: l.text };
    if (l.direction) e.direction = l.direction;
    strings[l.id] = e;
  }
  const draft = buildDraft();
  const validation = opts.schema ? validateMission(draft, opts.schema, opts.lint ?? {}) : null;
  return { scriptId, title, header, chapter, prerequisites, unlocks, objectives, scenes, lines: out, choices: parsed.blocks, flow, habitChecks, failConditions, coverTable, rewards, flags, strings, draft, validation, problems };

  function buildDraft(): MissionData {
    const mid = `mission_${scriptId}`;
    const tagTones = opts.tagTones ?? DEFAULT_TAG_TONES;
    const roles = new Set<string>();
    const roleOf = (id: string) => {
      const r = id.replace(/^chr_/, '');
      roles.add(r);
      return r;
    };
    const dialogues: DialogueTree[] = [];
    parsed.blocks.forEach((b) => {
      const promptLine = parseScriptLine(b.prompt);
      const promptSpeaker = promptLine.speaker ? speakerId(promptLine.speaker) : null;
      strings[`${b.id}.prompt`] = { speaker: promptLine.speaker ?? null, text: promptLine.text ?? null, ...(promptLine.direction ? { direction: promptLine.direction } : {}) };
      const options: TreeOption[] = b.options.map((o) => {
        const reply: TreeLine[] = [];
        const say = (txt: string, lineId: string) => {
          const p = parseScriptLine(txt);
          const sid = p.speaker ? speakerId(p.speaker) : null;
          const role = p.speaker === 'CASH' ? 'player' : sid ? roleOf(sid) : 'narrator';
          if (role === 'narrator') roles.add('narrator');
          strings[lineId] = { speaker: p.speaker ?? null, text: p.text ?? null, ...(p.direction ? { direction: p.direction } : {}) };
          reply.push({ speaker_role: role, line_id: lineId });
        };
        say(o.line, `${b.id}.${o.key}.line`);
        o.reply.forEach((r, i) => say(r, `${b.id}.${o.key}.reply.${i}`));
        strings[`${b.id}.${o.key}.label`] = { speaker: null, text: o.label };
        const deltas: Deltas = {};
        if (o.effects.cover && b.witnesses.length) {
          deltas.hunch = {};
          for (const w of b.witnesses) deltas.hunch[roleOf(w)] = -o.effects.cover;
        }
        if (o.effects.honor) deltas.decency = o.effects.honor;
        if (o.effects.money_usd) deltas.cash_c = Math.round(o.effects.money_usd * 100);
        if (o.effects.loyalty) {
          deltas.fondness = {};
          for (const [m, v] of Object.entries(o.effects.loyalty)) deltas.fondness[roleOf(m)] = v;
        }
        if (o.effects.trust) problem(b.source.line, 'warning', `${b.id} option ${o.key}: "trust" has no field in the mission schema's deltas`);
        const opt: TreeOption = {
          option_id: o.key,
          text_id: `${b.id}.${o.key}.label`,
          tone: o.tag ? tagTones[o.tag] : (opts.untaggedTone ?? 'ask'),
          reply,
          next: 'end',
        };
        if (Object.keys(deltas).length) opt.deltas = deltas;
        if (o.effects.flags_set?.length) opt.set_flags = o.effects.flags_set.map((f) => `global.${globalFlagName(f)}`);
        if (o.condition) {
          const t = writerConditionToStrict(o.condition);
          if (t.strict) opt.requires = t.strict;
        }
        return opt;
      });
      const choice: DialogueTree['nodes'][number]['choice'] = { choice_id: b.id, prompt_line_id: `${b.id}.prompt`, options };
      if (b.timer_s) choice.timer_s = b.timer_s;
      if (b.default) choice.default_option = b.default;
      const participants = new Set<string>(['player']);
      if (promptSpeaker) participants.add(roleOf(promptSpeaker));
      for (const w of b.witnesses) participants.add(roleOf(w));
      for (const o of options) for (const r of o.reply ?? []) participants.add(r.speaker_role);
      dialogues.push({ id: `d_${b.id.split('.')[1]}`, participants: [...participants], entry: 'n_choice', nodes: [{ id: 'n_choice', choice }] });
    });

    // Stages: one per objective; blocks attach to the objective whose section holds them.
    const stageCount = Math.max(1, objectives.length);
    const usedObj = new Set<string>();
    const objId = (n: string) => {
      let id = `o${slug(n)}`;
      for (let k = 2; usedObj.has(id); k++) id = `o${slug(n)}_${k}`;
      usedObj.add(id);
      return id;
    };
    const stages: StageSpec[] = [];
    for (let i = 0; i < stageCount; i++) {
      const ob = objectives[i];
      const stage: StageSpec = {
        id: ob ? `s${slug(ob.n)}_${slug(ob.title).slice(0, 32).replace(/_+$/, '')}` : 's1_main',
        objectives_mode: 'all',
        objectives: [],
        next: null,
      };
      const o: ObjectiveSpec = { id: ob ? objId(ob.n) : 'o1', type: 'custom', params: { event: `${mid}.o${ob ? slug(ob.n) : '1'}` }, hud_text_id: `msn.${scriptId}.o${ob ? slug(ob.n) : '1'}` };
      if (ob?.optional) o.optional = true;
      stage.objectives.push(o);
      stages.push(stage);
    }
    stages.forEach((s, i) => (s.next = stages[i + 1]?.id ?? null));
    parsed.blocks.forEach((b, bi) => {
      const sc = blockScene[bi]!;
      const si = sc.objective ?? 0;
      const st = stages[Math.min(si, stages.length - 1)]!;
      const dlg = dialogues[bi]!;
      const obj: ObjectiveSpec = { id: `o_${dlg.id}`, type: 'dialogue', params: { dialogue_id: dlg.id } };
      const action: ActionSpec = { do: 'dialogue', dialogue_id: dlg.id };
      if (b.condition) {
        obj.optional = true;
        const t = writerConditionToStrict(b.condition);
        const trig: TriggerSpec = { id: `t_${dlg.id}`, when: t.strict ?? 'false', once: true, do: [action] };
        (st.triggers ??= []).push(trig);
      } else (st.on_enter ??= []).push(action);
      st.objectives.push(obj);
    });
    stages[stages.length - 1]!.on_complete = [{ do: 'complete' }];

    const cast: MissionData['cast'] = [{ role: 'player', bind: 'player' }];
    for (const r of [...roles].sort()) if (r !== 'player') cast.push(r === 'narrator' ? { role: r, bind: 'archetype:narrator' } : { role: r, bind: `story:chr_${r}` });
    const giver = header['giver'] ?? '';
    const giverId = known?.find((k) => new RegExp(`\\b${k.replace(/^chr_/, '')}\\b`, 'i').test(giver));
    const placeholders = [
      `start.when: event("start:${mid}") is a placeholder: author the real start trigger`,
      'objectives are custom events named after the script numbers: replace with typed objectives',
      'embellishments are placeholders: author three real ones',
      'writers\' cover deltas are approximated as -cover Hunch for each listed witness',
      ...parsed.blocks.flatMap((b) => b.options.filter((o) => o.goto).map((o) => `${b.id} option ${o.key}: goto "${o.goto}" is not representable in a dialogue tree; branch with a trigger on chose("${b.id}", "${o.key}")`)),
    ];
    const meta: MissionData['meta'] = { title_id: `msn.${scriptId}.title`, chapter: chapter ?? 0, type: 'story', summary: stripMd(header['reason to exist'] ?? title), placeholders };
    if (giverId) {
      meta.giver_role = roleOf(giverId);
      if (!cast.some((c) => c.role === meta.giver_role)) cast.push({ role: meta.giver_role, bind: `story:${giverId}` });
    }
    strings[`msn.${scriptId}.title`] = { speaker: null, text: title };
    objectives.forEach((ob) => (strings[`msn.${scriptId}.o${slug(ob.n)}`] = { speaker: null, text: ob.title }));
    const draft: MissionData = {
      schema_version: 1,
      id: mid,
      meta,
      cast,
      requirements: prerequisites.map((p) => `mission_done("mission_${p}")`),
      start: { when: `event("start:${mid}")` },
      stages,
      dialogues,
      rewards: {},
      embellishments: [1, 2, 3].map((n) => ({ id: `e${n}_placeholder`, name_id: `msn.${scriptId}.e${n}`, when: 'false', evaluate: 'on_complete' as const })),
      replay: { allowed: true, sandboxed: true },
    };
    if (!draft.requirements!.length) delete draft.requirements;
    return draft;
  }
}

function uniqueLabel(label: string, scenes: ScriptScene[]): string {
  let l = label || 'scene';
  let n = 2;
  while (scenes.some((s) => s.label === l)) l = `${label}_${n++}`;
  return l;
}

function lineOf(msg: string): number | null {
  const m = /\.md:(\d+)/.exec(msg);
  return m ? Number(m[1]) : null;
}

/** One-paragraph summary of an import, for the console and the snapshot. */
export function summarizeImport(r: ImportResult): string {
  const kinds: Record<string, number> = {};
  for (const l of r.lines) kinds[l.kind] = (kinds[l.kind] ?? 0) + 1;
  const spoken = r.lines.filter((l) => l.speaker).length;
  const optionCount = r.choices.reduce((n, b) => n + b.options.length, 0);
  const replyLines = r.choices.reduce((n, b) => n + b.options.reduce((k, o) => k + 1 + o.reply.length, 0), 0);
  const scenesWithLines = r.scenes.filter((s) => s.lines > 0).length;
  const counts = { error: 0, warning: 0, info: 0 };
  for (const p of r.problems) counts[p.severity]++;
  const out = [
    `${r.scriptId}: "${r.title}" (chapter ${r.chapter ?? '?'})`,
    `  prerequisites: ${r.prerequisites.join(', ') || 'none'}; unlocks: ${r.unlocks.join(', ') || 'none'}`,
    `  objectives: ${r.objectives.length} [${r.objectives.map((o) => `${o.n}. ${o.title}`).join(' | ')}]`,
    `  choices: ${r.choices.length} blocks, ${optionCount} options, ${replyLines} option/reply lines [${r.choices.map((b) => `${b.id.split('.')[1]}(${b.options.map((o) => o.key).join('')}${b.timer_s ? `, ${b.timer_s}s->${b.default}` : ''}${b.condition ? ', if' : ''})`).join(' ')}]`,
    `  lines: ${r.lines.length} in ${scenesWithLines} scenes (${spoken} spoken: ${kinds['dialogue'] ?? 0} dialogue, ${kinds['bark'] ?? 0} bark; ${(kinds['cutscene'] ?? 0) + (kinds['direction'] ?? 0)} directions: ${kinds['cutscene'] ?? 0} cutscene, ${kinds['direction'] ?? 0} stage)`,
    `  flags set: ${[...new Set(r.flags.set.map((f) => f.flag))].join(', ') || 'none'}; read: ${[...new Set(r.flags.read.map((f) => f.flag))].join(', ') || 'none'}; in prose only: ${[...new Set(r.flags.prose.map((f) => f.flag))].filter((f) => !r.flags.set.some((x) => x.flag === f)).join(', ') || 'none'}`,
    `  habit checks: ${r.habitChecks.length}; fail conditions: ${r.failConditions.length}; cover/honor rows: ${r.coverTable.length}; rewards: ${r.rewards.length}`,
    `  problems: ${counts.error} error(s), ${counts.warning} warning(s), ${counts.info} note(s)`,
    ...r.problems.map((p) => `    ${p.severity}${p.line ? ` L${p.line}` : ''}: ${p.message.replace(/^.*?\.md:\d+ /, '')}`),
  ];
  if (r.validation) {
    out.push(`  draft validation: ${r.validation.errors.length} error(s), ${r.validation.warnings.length} warning(s)`);
    for (const e of r.validation.errors) out.push(`    schema/lint error ${e.path}: ${e.message}`);
  }
  return out.join('\n');
}

export { formatValidation };
