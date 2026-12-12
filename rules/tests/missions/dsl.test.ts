import { describe, expect, it } from 'vitest';
import { checkExpression, compile, DslError, evaluate, printExpression, test, worldDslEnv, type DslEnv, type Value } from '../../src/missions';
import { MockWorld } from './mockWorld';

/** Env with fixed reads: var.a=2, var.b=3, var.s="x", var.t=true, player.hp=150, flag("f")=true. */
const env: DslEnv = {
  path: (root, field) => {
    const table: Record<string, Value> = { 'var.a': 2, 'var.b': 3, 'var.s': 'x', 'var.t': true, 'var.f': false, 'player.hp': 150, 'player.masked': false, 'story.chapter': 2, 'time.hour': 10 };
    return table[`${root}.${field}`]!;
  },
  call: (name, args) => {
    if (name === 'flag') return args[0] === 'f';
    if (name === 'dist') return 7;
    if (name === 'alive') return args[0] !== 'dead_guy';
    return false;
  },
};
const ev = (src: string) => evaluate(compile(src, { boolean: false }), env);
const err = (src: string, opts = {}) => {
  try {
    compile(src, opts);
  } catch (e) {
    if (e instanceof DslError) return e.reason;
    throw e;
  }
  return 'no error';
};

describe('Rail DSL: precedence and operators', () => {
  it('arithmetic precedence and associativity', () => {
    expect(ev('1 + 2 * 3')).toBe(7);
    expect(ev('(1 + 2) * 3')).toBe(9);
    expect(ev('10 - 4 - 3')).toBe(3);
    expect(ev('12 / 3 / 2')).toBe(2);
    expect(ev('2 * 3 + 4 * 5')).toBe(26);
    expect(ev('-var.a + 5')).toBe(3);
    expect(ev('- - 4')).toBe(4);
    expect(ev('.5 * 4')).toBe(2);
  });

  it('comparisons bind tighter than ! / && / ||, and && tighter than ||', () => {
    expect(ev('var.a + 1 == var.b')).toBe(true);
    expect(ev('var.a < var.b && var.b <= 3')).toBe(true);
    expect(ev('true || false && false')).toBe(true); // && first
    expect(ev('(true || false) && false')).toBe(false);
    expect(ev('!var.t || var.t')).toBe(true);
    expect(ev('!var.a == 2')).toBe(false); // "!" applies to the whole comparison (grammar: not := "!" not | cmp)
    expect(ev('!!var.t')).toBe(true);
  });

  it('every operator', () => {
    const cases: [string, Value][] = [
      ['var.a == 2', true], ['var.a != 2', false], ['var.a < 3', true], ['var.a <= 2', true], ['var.a > 2', false], ['var.a >= 2', true],
      ['var.a + var.b', 5], ['var.b - var.a', 1], ['var.a * var.b', 6], ['var.b / var.a', 1.5],
      ['var.t && var.f', false], ['var.t || var.f', true], ['!var.f', true],
      ['var.s == "x"', true], ["var.s == 'x'", true], ['var.s != "y"', true], ['"a\\"b" == "a\\"b"', true],
      ['flag("f")', true], ['flag("g")', false], ['dist("player", "matron") < 10', true], ['!alive("dead_guy")', true],
      ['story.chapter >= 2 && time.hour >= 9', true], ['true', true], ['false', false],
    ];
    for (const [src, want] of cases) expect([src, ev(src)]).toEqual([src, want]);
  });

  it('short-circuits (the right side is never evaluated)', () => {
    let calls = 0;
    const e: DslEnv = { path: () => 0, call: () => (calls++, true) };
    test(compile('false && chance(0.5)'), e);
    test(compile('true || chance(0.5)'), e);
    expect(calls).toBe(0);
    test(compile('true && chance(0.5)'), e);
    expect(calls).toBe(1);
  });
});

describe('Rail DSL: errors are readable', () => {
  it('unknown identifiers, fields, functions and vars, with suggestions', () => {
    expect(err('playr.hp > 0')).toBe('unknown root "playr" (did you mean "player"?) (known: story, player, cover, agency, law, time, var)');
    expect(err('player.hpp > 0')).toBe('unknown field "player.hpp" (did you mean "hp"?) (known: hp, stamina, nerve, cash_c, polish, grime, decency, masked, mounted, outfit_class, in_combat, outfit)');
    expect(err('alvie("x")')).toBe('unknown function "alvie" (did you mean "alive"?)');
    expect(err('matron == 1')).toBe('unknown name "matron"; quote it if it is a string');
    expect(err('var.jewelz > 1', { vars: { jewels: 0 } })).toBe('unknown mission var "jewelz" (did you mean "jewels"?) (declared: jewels)');
    expect(err('player > 1')).toBe('"player" needs a field, e.g. player.hp');
    expect(err('alive > 1')).toBe('"alive" is a function: call it as alive(...)');
  });

  it('malformed input', () => {
    expect(err('')).toBe('empty expression');
    expect(err('var.a >= (3')).toBe('expected ")" to close "(" but found end of input');
    expect(err('var.a = 3')).toBe('single "=" is not allowed: use "==" to compare');
    expect(err('true & false')).toBe('single "&" is not allowed: use "&&"');
    expect(err('true | false')).toBe('single "|" is not allowed: use "||"');
    expect(err('var.a > 1 > 0')).toBe('comparisons cannot be chained; use "&&" (found ">")');
    expect(err('"open')).toBe('unterminated string');
    expect(err('var.a $ 2')).toBe('unexpected character "$"');
    expect(err('true true')).toBe('unexpected "true" after a complete expression');
    expect(err('alive("a",)')).toBe('unexpected ")"');
    expect(err('var.a.b == 1')).toBe('paths have two parts (root.field); "var.a." goes too deep');
    expect(err('3abc == 1')).toBe('a number cannot run into a name ("3a")');
    expect(err('var.a == -!true')).toBe('"!" binds looser than comparisons and arithmetic here; wrap it in parentheses');
  });

  it('static types', () => {
    expect(err('player.masked > 1')).toBe('">" needs numbers, got a boolean');
    expect(err('player.hp && true')).toBe('"&&" needs true/false values, got a number');
    expect(err('player.hp == "x"')).toBe('"==" compares a number with a string; that is never equal');
    expect(err('player.hp + 1')).toBe('a condition must be true or false, but this is a number');
    expect(err('alive(3)')).toBe('argument 1 of alive() must be a string, got a number');
    expect(err('dist("a")')).toBe('dist() takes 2 argument(s), got 1');
    expect(err('chance(1.5)')).toBe('chance(p) needs 0 <= p <= 1, got 1.5');
    expect(err('!player.hp')).toBe('"!" needs a true/false value, got a number');
  });

  it('error messages carry a caret', () => {
    try {
      compile('var.a >= (3');
    } catch (e) {
      expect((e as Error).message).toBe('expected ")" to close "(" but found end of input (column 12)\n  var.a >= (3\n             ^');
    }
  });

  it('runtime errors: division by zero, missing values, wrong runtime types', () => {
    expect(() => ev('var.a / 0 > 1')).toThrow(/division by zero/);
    const bad: DslEnv = { path: () => 'oops', call: () => 1 };
    expect(() => test(compile('var.x > 1'), bad)).toThrow(/needs numbers/);
    expect(() => test(compile('var.x'), bad)).toThrow(/not true\/false/);
  });

  it('checkExpression returns null or a message', () => {
    expect(checkExpression('var.a > 1')).toBeNull();
    expect(checkExpression('var.a >')).toBe('unexpected end of expression (column 8)');
  });
});

describe('Rail DSL: writer mode (script conditions)', () => {
  it('bare words are symbols and `outfit` is player.outfit', () => {
    const w = new MockWorld();
    w.flags.told_undertaker_story = true;
    w.playerState.outfit = 'evening_dress';
    const e = worldDslEnv(w);
    const t = (src: string) => test(compile(src, { mode: 'writer' }), e);
    expect(t('outfit == evening_dress')).toBe(true);
    expect(t('outfit != evening_dress')).toBe(false);
    expect(t('flag(told_undertaker_story)')).toBe(true);
    expect(t('flag(kept_card_case) && !stashed(card_case)')).toBe(false);
    w.flags.kept_card_case = true;
    expect(t('flag(kept_card_case) && !stashed(card_case)')).toBe(true);
    w.stashedItems.add('card_case');
    expect(t('flag(kept_card_case) && !stashed(card_case)')).toBe(false);
    expect(compile('flag(kept_card_case) && !stashed(card_case)', { mode: 'writer' }).symbols).toEqual(['kept_card_case', 'card_case']);
  });

  it('prints back as strict DSL', () => {
    const p = (src: string) => printExpression(compile(src, { mode: 'writer' }).ast);
    expect(p('outfit == evening_dress')).toBe('player.outfit == "evening_dress"');
    expect(p('flag(kept_card_case) && !stashed(card_case)')).toBe('flag("kept_card_case") && !stashed("card_case")');
    expect(p('(1 + 2) * 3 > 4 || !(a == b)')).toBe('(1 + 2) * 3 > 4 || !("a" == "b")');
    for (const src of ['var.a - (var.b - 1) == 0', '!(var.t && var.f) || var.t', '1 - -2 == 3']) {
      const strict = printExpression(compile(src, { boolean: false }).ast);
      expect(ev(strict)).toBe(ev(src));
    }
  });

  it('story flags: global.* names (bare or quoted) and the unprefixed fallback', () => {
    const w = new MockWorld();
    const e = worldDslEnv(w);
    const t = (src: string, mode: 'writer' | 'strict' = 'writer') => test(compile(src, { mode }), e);
    expect(t('flag(global.cover_retired)')).toBe(false);
    w.flags['global.cover_retired'] = true;
    expect(t('flag(global.cover_retired)')).toBe(true);
    expect(t('flag("global.cover_retired")', 'strict')).toBe(true);
    w.flags['global.told_undertaker_story'] = true;
    expect(t('flag(told_undertaker_story)')).toBe(true);
    expect(t('!flag(global.on_the_account)')).toBe(true);
    expect(() => compile('flag(global.on_the_account)')).toThrow(/unknown root "global"/);
  });
});
