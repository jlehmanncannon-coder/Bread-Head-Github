import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { blockToGraph, nextBlock, parseScriptChoices } from '../../src/dialogue';
import { importScript, summarizeImport, validateMission, type ImportResult } from '../../src/missions';
import { loadData, readRepoFile, REPO } from '../helpers/data';

const DIR = 'story/missions/ch1';
const files = readdirSync(resolve(REPO, DIR)).filter((f) => f.endsWith('.md')).sort();
const characters = readRepoFile('story/characters.md');
const plot = readRepoFile('story/plot.md');
/** The same id lists tools/check_consistency.py builds. */
export const CAST = [...new Set([...characters.matchAll(/`(chr_[a-z0-9_]+)`/g)].map((m) => m[1]!))];
export const MISSIONS = [...plot.matchAll(/^#### (?:★ )?`((?:ch[1-7]|ep)_[a-z0-9_]+)`/gm)].map((m) => m[1]!);
export const GANG = ['chr_captain', 'chr_lettie', 'chr_deacon', 'chr_pratt', 'chr_hob', 'chr_dee', 'chr_pip', 'chr_virgil', 'chr_goldie', 'chr_rufus', 'chr_amos', 'chr_absalom', 'chr_nell', 'chr_corny', 'chr_wick', 'chr_hen'];
const schema = loadData('systems/mission_schema.json');

const results: ImportResult[] = files.map((f) =>
  importScript(readRepoFile(`${DIR}/${f}`), { file: `${DIR}/${f}`, knownCharacters: CAST, knownMissions: MISSIONS, gangMembers: GANG, schema }),
);

describe('script importer over all ten Chapter 1 scripts', () => {
  it('agrees with tools/check_consistency.py on ids (cast and missions)', () => {
    expect(MISSIONS).toHaveLength(67);
    expect(CAST.length).toBeGreaterThan(40);
    for (const f of files) {
      const r = parseScriptChoices(readRepoFile(`${DIR}/${f}`), { file: f, knownCharacters: CAST, knownMissions: MISSIONS });
      expect(r.errors).toEqual([]);
    }
  });

  it('finds the objectives, all 28 choices (losslessly), lines and problems; summary snapshot', async () => {
    const summary = results.map(summarizeImport).join('\n\n') + '\n';
    console.log(summary);
    await expect(summary).toMatchFileSnapshot('./ch1_import_summary.txt');
    expect(results.reduce((n, r) => n + r.choices.length, 0)).toBe(28);
    for (const r of results) {
      expect(r.objectives.length).toBeGreaterThanOrEqual(3);
      expect(r.lines.length).toBeGreaterThan(20);
      expect(r.problems.filter((p) => p.severity === 'error')).toEqual([]);
    }
  });

  it('choice blocks are lossless: the importer keeps exactly what the parser reads, raw YAML included', () => {
    for (const [i, f] of files.entries()) {
      const direct = parseScriptChoices(readRepoFile(`${DIR}/${f}`), { file: `${DIR}/${f}` }).blocks;
      expect(results[i]!.choices).toEqual(direct);
      for (const b of results[i]!.choices) expect(readRepoFile(`${DIR}/${f}`)).toContain(b.raw);
    }
  });

  it('resolves goto labels to headings (wages_of_sin: goto mile_40)', () => {
    const r = results.find((x) => x.scriptId === 'ch1_wages_of_sin')!;
    expect(r.flow.labels.mile_40).toBe(3);
    const step = nextBlock(r.flow, 2, () => true, 'mile_40');
    expect(step).toEqual({ index: 3, block: null });
    expect(r.problems.some((p) => p.message.includes('goto "mile_40" jumps to a scene with no later choice block'))).toBe(true);
    expect(blockToGraph(r.choices[2]!).nodes.choice!.choice!.options[0]!.goto).toBe('mile_40');
  });

  it('lines are grouped by scene with speakers, directions and kinds', () => {
    const r = results.find((x) => x.scriptId === 'ch1_where_have_you_been')!;
    const first = r.lines.find((l) => l.speaker === 'CORNY')!;
    expect(first).toMatchObject({ scene: 'ride_into_camp', speakerId: 'chr_corny', direction: 'without moving', text: 'Evening, Cash.', kind: 'dialogue' });
    expect(r.lines.some((l) => l.kind === 'cutscene' && l.direction!.startsWith('the camp turns to look'))).toBe(true);
    expect(r.lines.filter((l) => l.kind === 'bark').length).toBeGreaterThan(3);
    expect(r.habitChecks.map((h) => h.delta)).toEqual([-5, -5]);
    expect(r.strings[first.id]).toEqual({ speaker: 'CORNY', text: 'Evening, Cash.', direction: 'without moving' });
  });

  it('builds a draft mission that passes the schema apart from what only authors can add', () => {
    for (const r of results) {
      const v = validateMission(r.draft, schema);
      // The draft is structurally valid; its placeholders are listed in meta.placeholders.
      expect([r.scriptId, v.errors]).toEqual([r.scriptId, []]);
      expect(r.draft.dialogues.length).toBe(r.choices.length);
      expect(r.draft.meta.placeholders!.length).toBeGreaterThanOrEqual(4);
    }
    const w = results.find((x) => x.scriptId === 'ch1_where_have_you_been')!;
    const tails = w.draft.dialogues[0]!.nodes[0]!.choice!;
    expect(tails.options[0]).toMatchObject({ option_id: 'a', tone: 'wry', set_flags: ['global.told_undertaker_story'] });
    expect(tails.options[0]!.deltas!.hunch).toMatchObject({ captain: -5, lettie: -5 });
    expect(w.draft.stages[1]!.triggers![0]).toMatchObject({ when: 'player.outfit == "evening_dress"', once: true });
  });

  it('reports the story flags it finds', () => {
    const all = results.flatMap((r) => r.flags.set.map((f) => `${f.flag}@${f.where}`));
    expect(all).toContain('wages_kept@ch1_wages_of_sin.wages/c');
    const read = results.flatMap((r) => r.flags.read.map((f) => f.flag));
    expect(read).toEqual(['told_undertaker_story', 'kept_card_case']);
  });
});
