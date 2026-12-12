import { describe, expect, it } from 'vitest';
import { extractChoiceBlocks, parseScriptChoices, parseScriptChoicesStrict, DialogueFormatError } from '../../src/dialogue';
import { checkExpression } from '../../src/missions';

const FILE = 'story/missions/ch9/ch9_test.md';
const check = (expr: string) => checkExpression(expr, { mode: 'writer' });

function script(yaml: string): string {
  return `# ch9_test: Test\n\nSome text.\n\n\`\`\`choice\n${yaml}\n\`\`\`\n`;
}

const GOOD = `id: ch9_test.ok
prompt: "CAPTAIN: Well?"
witnesses: [chr_captain]
options:
  - key: a
    label: "Yes."
    line: "CASH: Yes."
    reply: ["CAPTAIN: Good."]
    effects: {cover: 2}
  - key: b
    label: "No."
    line: "CASH: No."
    reply: ["CAPTAIN: Bad."]
    effects: {}`;

function errorsOf(yaml: string): string[] {
  return parseScriptChoices(script(yaml), { file: FILE, checkCondition: check }).errors;
}

describe('choice block parser: rejects what the bible forbids, with file and block id', () => {
  it('accepts a good block', () => {
    const r = parseScriptChoices(script(GOOD), { file: FILE, checkCondition: check });
    expect(r.errors).toEqual([]);
    expect(r.blocks[0]!.source).toEqual({ file: FILE, line: 5, index: 0 });
  });

  it('a choice with one option', () => {
    const yaml = GOOD.split('  - key: b')[0]!;
    expect(errorsOf(yaml)).toEqual([`${FILE}:5 [ch9_test.ok]: a choice needs at least 2 options, found 1`]);
  });

  it('more than four options', () => {
    const opt = (k: string) => `  - key: ${k}\n    label: "x"\n    line: "CASH: x"\n    reply: ["PIP: y"]\n    effects: {}`;
    const yaml = `id: ch9_test.many\nprompt: "x"\nwitnesses: []\noptions:\n${['a', 'b', 'c', 'd', 'a'].map(opt).join('\n')}`;
    const e = errorsOf(yaml);
    expect(e.some((m) => m.includes('at most 4 options, found 5'))).toBe(true);
    expect(e.some((m) => m.includes('duplicate key "a"'))).toBe(true);
  });

  it('timer without default, default that is not a key', () => {
    expect(errorsOf(GOOD.replace('witnesses:', 'timer_s: 5\nwitnesses:'))).toEqual([`${FILE}:5 [ch9_test.ok]: "default" is required when "timer_s" is set (it is chosen when the fuse runs out)`]);
    expect(errorsOf(GOOD.replace('witnesses:', 'timer_s: 5\ndefault: z\nwitnesses:'))).toEqual([`${FILE}:5 [ch9_test.ok]: "default: z" is not one of the option keys (a, b)`]);
  });

  it('unknown fields and effects, wrong id prefix, bad tag', () => {
    expect(errorsOf(GOOD.replace('effects: {cover: 2}', 'effects: {cover: 2, honour: 1}'))[0]).toContain('option a: unknown effect "honour"');
    expect(errorsOf(GOOD.replace('id: ch9_test.ok', 'id: ch8_other.ok'))[0]).toContain('must start with the mission id "ch9_test."');
    expect(errorsOf(GOOD.replace('    label: "Yes."', '    label: "Yes."\n    tag: sarcastic'))[0]).toContain('"tag" must be one of blame | deflect');
    expect(errorsOf(GOOD.replace('prompt:', 'promt:'))).toEqual([
      `${FILE}:5 [ch9_test.ok]: unknown field "promt" (allowed: id, prompt, witnesses, timer_s, default, condition, options)`,
      `${FILE}:5 [ch9_test.ok]: missing "prompt" (the line the player is answering)`,
    ]);
  });

  it('dead replies, missing replies, fractional cents, non-integer cover', () => {
    expect(errorsOf(GOOD.replace('reply: ["CAPTAIN: Good."]', 'reply: ["CAPTAIN: ..."]'))[0]).toContain('dead "..."');
    expect(errorsOf(GOOD.replace('    reply: ["CAPTAIN: Good."]\n', ''))[0]).toContain('missing "reply"');
    expect(errorsOf(GOOD.replace('{cover: 2}', '{money_usd: 0.005}'))[0]).toContain('not a whole number of cents');
    expect(errorsOf(GOOD.replace('{cover: 2}', '{cover: 2.5}'))[0]).toContain('"cover" must be an integer delta');
  });

  it('bad conditions are compile-checked', () => {
    const e = errorsOf(GOOD.replace('witnesses:', 'condition: "flag(x) &&"\nwitnesses:'));
    expect(e[0]).toContain('condition "flag(x) &&": unexpected end of expression');
  });

  it('YAML errors name the script line', () => {
    const e = errorsOf(GOOD.replace('    label: "Yes."', '    label: "Yes.\n'));
    expect(e[0]).toMatch(/ch9_test\.md:5 \[#1\]: YAML error/);
  });

  it('fences: unterminated, misspelt info string', () => {
    const r = extractChoiceBlocks('```choice\nid: x\n');
    expect(r.problems).toEqual([{ line: 1, message: 'choice block is never closed with ```' }]);
    expect(extractChoiceBlocks('```choices\nid: x\n```\n').problems[0]!.message).toContain('info string must be exactly "choice"');
  });

  it('strict mode throws one error listing everything', () => {
    expect(() => parseScriptChoicesStrict(script(GOOD.split('  - key: b')[0]!), { file: FILE })).toThrow(DialogueFormatError);
  });

  it('warns about cover that can never apply and gang speakers', () => {
    const r = parseScriptChoices(script(GOOD.replace('[chr_captain]', '[]')), { file: FILE });
    expect(r.warnings).toEqual([`${FILE}:5 [ch9_test.ok]: option a: cover 2 will never apply because "witnesses" is empty`]);
  });
});
