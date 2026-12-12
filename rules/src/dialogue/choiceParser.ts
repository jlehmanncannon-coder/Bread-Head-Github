/**
 * Parser and strict validator for the writers' fenced `choice` blocks (story/bible.md section 10).
 * Pure: takes the script text, returns data and problems. Never throws on bad input unless asked to.
 */
import { parseDocument } from 'yaml';
import type { Effect } from '../core';
import { parseScriptLine } from './lines';
import {
  DialogueFormatError,
  WRITER_TAGS,
  type FlagChange,
  type OptionConsequences,
  type WriterChoiceBlock,
  type WriterEffects,
  type WriterOption,
  type WriterTag,
} from './types';

export interface RawChoiceBlock {
  /** YAML body without the fences. */
  text: string;
  /** 1-based line of the opening fence in the script. */
  line: number;
  /** 0-based order in the file. */
  index: number;
}

export interface ScriptFenceProblem {
  line: number;
  message: string;
}

/** Find every fenced `choice` block. Unterminated fences are reported, not swallowed. */
export function extractChoiceBlocks(markdown: string): { blocks: RawChoiceBlock[]; problems: ScriptFenceProblem[] } {
  const lines = markdown.split(/\r?\n/);
  const blocks: RawChoiceBlock[] = [];
  const problems: ScriptFenceProblem[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i]!;
    const open = /^(\s*)(`{3,}|~{3,})\s*choice\b(.*)$/.exec(l);
    if (open) {
      const fence = open[2]!;
      if (open[3]!.trim()) problems.push({ line: i + 1, message: `text after the "choice" info string is ignored: "${open[3]!.trim()}"` });
      const start = i;
      const body: string[] = [];
      i++;
      let closed = false;
      while (i < lines.length) {
        const t = lines[i]!.trim();
        if (t.startsWith(fence[0]!.repeat(3)) && t.replace(/[`~]/g, '') === '') {
          closed = true;
          break;
        }
        if (/^(`{3,}|~{3,})\s*\w/.test(t)) break; // another fence opens: this one was never closed
        body.push(lines[i]!);
        i++;
      }
      if (!closed) problems.push({ line: start + 1, message: 'choice block is never closed with ```' });
      else blocks.push({ text: body.join('\n'), line: start + 1, index: blocks.length });
      i++;
      continue;
    }
    // A fence that looks like a misspelt choice block.
    if (/^\s*```\s*(choices|Choice|CHOICE|yaml\s+choice)\s*$/.test(l)) problems.push({ line: i + 1, message: `fence "${l.trim()}" looks like a choice block but the info string must be exactly "choice"` });
    i++;
  }
  return { blocks, problems };
}

export interface ChoiceParseOptions {
  file: string;
  /** Mission id the block ids must start with, e.g. "ch1_wages_of_sin". Derived from the file name if omitted. */
  missionId?: string;
  /** Compile-check a condition; return an error message or null. Wire the missions DSL here (writer mode). */
  checkCondition?: (expr: string) => string | null;
  /** Known character ids (story/characters.md); unknown witnesses or loyalty ids are errors (as in tools/check_consistency.py). */
  knownCharacters?: readonly string[];
  /** Known mission ids (story/plot.md); a script whose id is not listed is an error. */
  knownMissions?: readonly string[];
}

export interface ChoiceParseResult {
  block: WriterChoiceBlock | null;
  errors: string[];
  warnings: string[];
  /** Places where the parser accepted something the bible does not strictly allow. */
  leniencies: string[];
}

const ID_RE = /^[a-z0-9_]+$/;
const BLOCK_KEYS = new Set(['id', 'prompt', 'witnesses', 'timer_s', 'default', 'condition', 'options']);
const OPTION_KEYS = new Set(['key', 'label', 'tag', 'line', 'reply', 'effects', 'goto', 'condition']);
const EFFECT_KEYS = new Set(['cover', 'honor', 'trust', 'money_usd', 'flags_set', 'loyalty']);
const OPTION_LETTERS = ['a', 'b', 'c', 'd'];

export function missionIdFromFile(file: string): string {
  const base = file.split(/[\\/]/).pop() ?? file;
  return base.replace(/\.md$/i, '');
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Parse and validate one block. Errors name the file, block id and fence line. */
export function parseChoiceBlock(raw: RawChoiceBlock, opts: ChoiceParseOptions): ChoiceParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const leniencies: string[] = [];
  const missionId = opts.missionId ?? missionIdFromFile(opts.file);
  let blockId = `#${raw.index + 1}`;
  const where = () => `${opts.file}:${raw.line} [${blockId}]`;
  const err = (m: string) => errors.push(`${where()}: ${m}`);
  const warn = (m: string) => warnings.push(`${where()}: ${m}`);
  const lenient = (m: string) => leniencies.push(`${where()}: ${m}`);

  const doc = parseDocument(raw.text, { uniqueKeys: true, prettyErrors: false });
  if (doc.errors.length) {
    for (const e of doc.errors) {
      const lp = e.linePos?.[0];
      const at = lp ? ` (block line ${lp.line}, script line ${raw.line + lp.line})` : '';
      errors.push(`${opts.file}:${raw.line} [${blockId}]: YAML error${at}: ${e.message.split('\n')[0]}`);
    }
    return { block: null, errors, warnings, leniencies };
  }
  const data: unknown = doc.toJS();
  if (!isPlainObject(data)) {
    err('the block must be a YAML mapping (id:, prompt:, witnesses:, options: ...)');
    return { block: null, errors, warnings, leniencies };
  }
  if (typeof data.id === 'string' && data.id) blockId = data.id;

  for (const k of Object.keys(data)) if (!BLOCK_KEYS.has(k)) err(`unknown field "${k}" (allowed: ${[...BLOCK_KEYS].join(', ')})`);

  // id
  let id = '';
  if (typeof data.id !== 'string' || !data.id) err('missing "id" (required, "<mission_id>.<slug>")');
  else {
    id = data.id;
    const parts = id.split('.');
    if (parts.length !== 2 || !ID_RE.test(parts[0]!) || !ID_RE.test(parts[1]!)) err(`id "${id}" must be "<mission_id>.<slug>" in snake_case`);
    else if (parts[0] !== missionId) err(`id "${id}" must start with the mission id "${missionId}."`);
  }

  // prompt
  let prompt = '';
  if (typeof data.prompt !== 'string' || !data.prompt.trim()) err('missing "prompt" (the line the player is answering)');
  else prompt = data.prompt;

  // witnesses
  let witnesses: string[] = [];
  if (data.witnesses === undefined) err('missing "witnesses" (use [] when no gang member is in earshot)');
  else if (!Array.isArray(data.witnesses)) err('"witnesses" must be a list, e.g. [chr_captain, chr_lettie]');
  else {
    for (const w of data.witnesses) {
      if (typeof w !== 'string' || !ID_RE.test(w)) err(`witness ${JSON.stringify(w)} must be a snake_case character id`);
      else {
        if (!w.startsWith('chr_')) warn(`witness "${w}" does not look like a character id (chr_...)`);
        if (opts.knownCharacters && !opts.knownCharacters.includes(w)) err(`witness "${w}" is not in characters.md`);
        if (witnesses.includes(w)) warn(`witness "${w}" is listed twice`);
        else witnesses.push(w);
      }
    }
  }

  // timer and default
  let timer_s: number | undefined;
  if (data.timer_s !== undefined) {
    if (typeof data.timer_s !== 'number' || !(data.timer_s > 0)) err(`"timer_s" must be a positive number of seconds, got ${JSON.stringify(data.timer_s)}`);
    else timer_s = data.timer_s;
  }
  let def: string | undefined;
  if (data.default !== undefined) {
    if (typeof data.default !== 'string') err(`"default" must be an option key (a to d), got ${JSON.stringify(data.default)}`);
    else def = data.default;
  }
  if (timer_s !== undefined && def === undefined) err('"default" is required when "timer_s" is set (it is chosen when the fuse runs out)');
  if (timer_s === undefined && def !== undefined) warn('"default" has no effect without "timer_s"');

  // condition
  let condition: string | undefined;
  if (data.condition !== undefined) {
    if (typeof data.condition !== 'string' || !data.condition.trim()) err('"condition" must be a non-empty quoted string');
    else {
      condition = data.condition;
      const m = opts.checkCondition?.(condition);
      if (m) err(`condition "${condition}": ${m}`);
    }
  }

  // options
  const options: WriterOption[] = [];
  if (!Array.isArray(data.options)) err('missing "options" (a list of 2 to 4 options)');
  else {
    if (data.options.length < 2) err(`a choice needs at least 2 options, found ${data.options.length}`);
    if (data.options.length > 4) err(`a choice allows at most 4 options, found ${data.options.length}`);
    const seen = new Set<string>();
    data.options.forEach((o: unknown, i: number) => {
      const opt = parseOption(o, i, seen, { err, warn, lenient, check: opts.checkCondition, known: opts.knownCharacters, witnesses, missionId });
      if (opt) options.push(opt);
    });
    const keys = options.map((o) => o.key);
    const expected = OPTION_LETTERS.slice(0, keys.length);
    if (keys.length === data.options.length && keys.join() !== expected.join()) warn(`option keys are ${keys.join(', ')}; expected ${expected.join(', ')} in order`);
    if (def !== undefined && !keys.includes(def)) err(`"default: ${def}" is not one of the option keys (${keys.join(', ')})`);
    if (def !== undefined && condition === undefined) {
      const d = options.find((o) => o.key === def);
      if (d?.condition) warn(`the default option "${def}" has its own condition; if it is hidden when the fuse runs out, the first visible option is used`);
    }
    if (options.length && options.every((o) => o.condition)) warn('every option has a condition; the choice can end up with nothing to pick');
  }

  if (errors.length) return { block: null, errors, warnings, leniencies };
  const block: WriterChoiceBlock = {
    id,
    prompt,
    witnesses,
    options,
    source: { file: opts.file, line: raw.line, index: raw.index },
    raw: raw.text,
  };
  if (timer_s !== undefined) block.timer_s = timer_s;
  if (def !== undefined) block.default = def;
  if (condition !== undefined) block.condition = condition;
  return { block, errors, warnings, leniencies };
}

interface OptCtx {
  err: (m: string) => void;
  warn: (m: string) => void;
  lenient: (m: string) => void;
  check: ((expr: string) => string | null) | undefined;
  known: readonly string[] | undefined;
  witnesses: string[];
  missionId: string;
}

function parseOption(o: unknown, i: number, seen: Set<string>, c: OptCtx): WriterOption | null {
  const label0 = `option ${i + 1}`;
  if (!isPlainObject(o)) {
    c.err(`${label0} must be a mapping with key:, label:, line:, reply:, effects:`);
    return null;
  }
  const name = typeof o.key === 'string' ? `option ${o.key}` : label0;
  let ok = true;
  const bad = (m: string) => {
    ok = false;
    c.err(`${name}: ${m}`);
  };
  for (const k of Object.keys(o)) if (!OPTION_KEYS.has(k)) bad(`unknown field "${k}" (allowed: ${[...OPTION_KEYS].join(', ')})`);
  let key = '';
  if (typeof o.key !== 'string' || !OPTION_LETTERS.includes(o.key)) bad(`"key" must be one of a, b, c, d (got ${JSON.stringify(o.key)})`);
  else if (seen.has(o.key)) bad(`duplicate key "${o.key}"`);
  else {
    key = o.key;
    seen.add(key);
  }
  let label = '';
  if (typeof o.label !== 'string' || !o.label.trim()) bad('missing "label" (short on-screen text)');
  else {
    label = o.label;
    const words = label.trim().split(/\s+/).length;
    if (words > 6) c.warn(`${name}: label "${label}" is ${words} words; the bible asks for about 5`);
  }
  let tag: WriterTag | undefined;
  if (o.tag !== undefined) {
    if (typeof o.tag !== 'string' || !(WRITER_TAGS as readonly string[]).includes(o.tag)) bad(`"tag" must be one of ${WRITER_TAGS.join(' | ')} (got ${JSON.stringify(o.tag)})`);
    else tag = o.tag as WriterTag;
  }
  let line = '';
  if (typeof o.line !== 'string' || !o.line.trim()) bad('missing "line" (what Cash actually says or does)');
  else line = o.line;
  let reply: string[] = [];
  if (o.reply === undefined) bad('missing "reply": every option gets its own reply (bible rule 2)');
  else if (typeof o.reply === 'string') {
    c.lenient(`${name}: "reply" is a single string; treated as a one-line list`);
    reply = [o.reply];
  } else if (!Array.isArray(o.reply)) bad('"reply" must be a list of "SPEAKER: text" lines');
  else {
    o.reply.forEach((r: unknown, j: number) => {
      if (typeof r !== 'string' || !r.trim()) bad(`reply line ${j + 1} must be a non-empty string`);
      else reply.push(r);
    });
    if (!o.reply.length) bad('"reply" is empty: every option gets its own reply (bible rule 2)');
  }
  for (const r of reply) {
    const p = parseScriptLine(r);
    const body = (p.text ?? '').replace(/[.…\s]/g, '');
    if (!p.direction && !body) bad(`reply "${r}" is a dead "..." with no response (bible rule 2)`);
  }
  let effects: WriterEffects = {};
  if (o.effects === undefined) bad('missing "effects" (write effects: {} for a flavour choice)');
  else if (o.effects === null) {
    c.lenient(`${name}: "effects:" is empty; treated as {}`);
  } else if (!isPlainObject(o.effects)) bad('"effects" must be a mapping, e.g. {cover: 5, honor: -1}');
  else {
    const e = validateEffects(o.effects, (m) => bad(m), c, name);
    if (e) effects = e;
  }
  let goto: string | undefined;
  if (o.goto !== undefined) {
    if (typeof o.goto !== 'string' || !ID_RE.test(o.goto)) bad(`"goto" must be a snake_case label (got ${JSON.stringify(o.goto)})`);
    else goto = o.goto;
  }
  let condition: string | undefined;
  if (o.condition !== undefined) {
    if (typeof o.condition !== 'string' || !o.condition.trim()) bad('"condition" must be a non-empty quoted string');
    else {
      condition = o.condition;
      const m = c.check?.(condition);
      if (m) bad(`condition "${condition}": ${m}`);
    }
  }
  if (!ok) return null;
  const opt: WriterOption = { key, label, line, reply, effects };
  if (tag) opt.tag = tag;
  if (goto) opt.goto = goto;
  if (condition) opt.condition = condition;
  return opt;
}

function validateEffects(e: Record<string, unknown>, bad: (m: string) => void, c: OptCtx, name: string): WriterEffects | null {
  const out: WriterEffects = {};
  let ok = true;
  const fail = (m: string) => {
    ok = false;
    bad(m);
  };
  for (const k of Object.keys(e)) if (!EFFECT_KEYS.has(k)) fail(`unknown effect "${k}" (allowed: ${[...EFFECT_KEYS].join(', ')})`);
  for (const k of ['cover', 'honor', 'trust'] as const) {
    const v = e[k];
    if (v === undefined) continue;
    if (typeof v !== 'number' || !Number.isInteger(v)) fail(`effect "${k}" must be an integer delta (got ${JSON.stringify(v)})`);
    else out[k] = v;
  }
  if (out.cover !== undefined && Math.abs(out.cover) > 20) c.warn(`${name}: cover ${out.cover} is bigger than a Disaster (bible 6.1 sizes go to 20)`);
  if (out.cover && !c.witnesses.length) c.warn(`${name}: cover ${out.cover} will never apply because "witnesses" is empty`);
  if (out.trust && /^ch[1-5]_/.test(c.missionId)) c.warn(`${name}: trust is post-reveal only (Chapter 6 on)`);
  if (e.money_usd !== undefined) {
    const v = e.money_usd;
    if (typeof v !== 'number' || !Number.isFinite(v)) fail(`effect "money_usd" must be a number of dollars (got ${JSON.stringify(v)})`);
    else if (Math.abs(Math.round(v * 100) - v * 100) > 1e-6) fail(`effect "money_usd" ${v} is not a whole number of cents`);
    else out.money_usd = v;
  }
  if (e.flags_set !== undefined) {
    if (!Array.isArray(e.flags_set)) fail('effect "flags_set" must be a list of flag names');
    else {
      const flags: string[] = [];
      for (const f of e.flags_set) {
        if (typeof f !== 'string' || !/^(global\.)?[a-z0-9_]+$/.test(f)) fail(`flag ${JSON.stringify(f)} must be a snake_case name`);
        else flags.push(f);
      }
      out.flags_set = flags;
    }
  }
  if (e.loyalty !== undefined) {
    if (!isPlainObject(e.loyalty)) fail('effect "loyalty" must be a mapping of character id to delta, e.g. {chr_pip: 1}');
    else {
      const loy: Record<string, number> = {};
      for (const [m, v] of Object.entries(e.loyalty)) {
        if (!ID_RE.test(m)) fail(`loyalty member "${m}" must be a snake_case character id`);
        else if (typeof v !== 'number' || !Number.isInteger(v)) fail(`loyalty for ${m} must be an integer (got ${JSON.stringify(v)})`);
        else {
          loy[m] = v;
          if (c.known && !c.known.includes(m)) fail(`loyalty member "${m}" is not in characters.md`);
        }
      }
      out.loyalty = loy;
    }
  }
  return ok ? out : null;
}

export interface ScriptChoices {
  file: string;
  missionId: string;
  blocks: WriterChoiceBlock[];
  errors: string[];
  warnings: string[];
  leniencies: string[];
  /** Number of fenced blocks found, valid or not. */
  found: number;
}

/** Extract, parse and validate every choice block of one script. */
export function parseScriptChoices(markdown: string, opts: ChoiceParseOptions): ScriptChoices {
  const missionId = opts.missionId ?? missionIdFromFile(opts.file);
  const { blocks: raws, problems } = extractChoiceBlocks(markdown);
  const out: ScriptChoices = { file: opts.file, missionId, blocks: [], errors: [], warnings: [], leniencies: [], found: raws.length };
  for (const p of problems) out.errors.push(`${opts.file}:${p.line}: ${p.message}`);
  if (opts.knownMissions && !opts.knownMissions.includes(missionId)) out.errors.push(`${opts.file}: mission id "${missionId}" is not in plot.md`);
  if (!raws.length) out.errors.push(`${opts.file}: no choice block (every mission needs at least one)`);
  const ids = new Set<string>();
  for (const raw of raws) {
    const r = parseChoiceBlock(raw, { ...opts, missionId });
    out.errors.push(...r.errors);
    out.warnings.push(...r.warnings);
    out.leniencies.push(...r.leniencies);
    if (r.block) {
      if (ids.has(r.block.id)) out.errors.push(`${opts.file}:${raw.line} [${r.block.id}]: duplicate block id in this script`);
      ids.add(r.block.id);
      out.blocks.push(r.block);
    }
  }
  return out;
}

/** Like parseScriptChoices but throws a DialogueFormatError listing every problem. */
export function parseScriptChoicesStrict(markdown: string, opts: ChoiceParseOptions): WriterChoiceBlock[] {
  const r = parseScriptChoices(markdown, opts);
  if (r.errors.length) throw new DialogueFormatError(`${r.errors.length} problem(s) in ${opts.file}:\n${r.errors.join('\n')}`, { file: opts.file }, r.errors);
  return r.blocks;
}

/** Strip an optional "global." prefix. */
export function globalFlagName(name: string): string {
  return name.startsWith('global.') ? name.slice(7) : name;
}

/**
 * The Effect key of a story-wide flag: always "global.<name>" (docs/INTERFACES.md section 3).
 * Writers' `flags_set` names are unprefixed but are read across missions, so they are story-wide.
 */
export function storyFlag(name: string): string {
  return `global.${globalFlagName(name)}`;
}

/**
 * Convert a writers' effects map into consequences: cover stays witness-gated, the rest become core Effects.
 *   honor -> decency, money_usd -> money (integer cents), loyalty -> one loyalty Effect per member, trust -> trust,
 *   flags_set -> story-wide flag changes keyed "global.<name>" (writers' flags are read across missions).
 */
export function convertWriterEffects(e: WriterEffects, reason?: string): OptionConsequences {
  const effects: Effect[] = [];
  if (e.honor) effects.push(reason ? { kind: 'decency', delta: e.honor, reason } : { kind: 'decency', delta: e.honor });
  if (e.money_usd) {
    const cents = Math.round(e.money_usd * 100);
    effects.push(reason ? { kind: 'money', cents, reason } : { kind: 'money', cents });
  }
  if (e.trust) effects.push({ kind: 'trust', delta: e.trust });
  for (const [member, delta] of Object.entries(e.loyalty ?? {})) if (delta) effects.push({ kind: 'loyalty', member, delta });
  const flags: FlagChange[] = (e.flags_set ?? []).map((f) => ({ name: storyFlag(f), value: true, scope: 'global' }));
  const out: OptionConsequences = { effects, flags };
  if (e.cover) out.cover = e.cover;
  return out;
}

/**
 * Every Effect an option would emit, assuming its witnesses are present.
 * coverMode "hunch" (default, DECISIONS D21) emits a `hunch` Effect per listed witness with delta = -cover;
 * "meter" emits one bare `cover` Effect (which the Cover system spreads over every active member).
 */
export function writerEffectsToCore(e: WriterEffects, witnesses: readonly string[], opts: { reason?: string; coverMode?: 'meter' | 'hunch' } = {}): Effect[] {
  const c = convertWriterEffects(e, opts.reason);
  const out: Effect[] = [];
  if (c.cover && witnesses.length) {
    if ((opts.coverMode ?? 'hunch') === 'meter') out.push(opts.reason ? { kind: 'cover', delta: c.cover, reason: opts.reason } : { kind: 'cover', delta: c.cover });
    else for (const w of witnesses) out.push(opts.reason ? { kind: 'hunch', member: w, delta: -c.cover, reason: opts.reason } : { kind: 'hunch', member: w, delta: -c.cover });
  }
  out.push(...c.effects);
  for (const f of c.flags) out.push({ kind: 'flag', key: f.name, value: f.value });
  return out;
}
