import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { EventBus, Rng, advance, damp, gameDay, hourOfDay, seedFrom, wrapAngle } from '../../src/core';

describe('core', () => {
  it('rng is deterministic and restorable', () => {
    const a = new Rng(42);
    const first = [a.next(), a.next(), a.next()];
    const b = new Rng(42);
    expect([b.next(), b.next(), b.next()]).toEqual(first);
    const saved = a.state;
    const x = a.next();
    a.state = saved;
    expect(a.next()).toBe(x);
    expect(seedFrom('sire', 'dam', 3)).toBe(seedFrom('sire', 'dam', 3));
  });

  it('game clock: 48 real minutes is one day', () => {
    const t = advance(0, 48 * 60);
    expect(gameDay(t)).toBe(1);
    expect(hourOfDay(advance(0, 24 * 60))).toBeCloseTo(12, 6);
  });

  it('math helpers', () => {
    expect(wrapAngle(Math.PI * 3)).toBeCloseTo(Math.PI, 9);
    expect(damp(0, 10, 1, 1)).toBeCloseTo(5, 9);
  });

  it('event bus delivers in order', () => {
    const bus = new EventBus();
    const seen: number[] = [];
    bus.on('x', (p: number) => seen.push(p));
    const off = bus.on('x', (p: number) => seen.push(p * 10));
    bus.emit('x', 1);
    off();
    bus.emit('x', 2);
    expect(seen).toEqual([1, 10, 2]);
  });
});

/** Rules must stay pure: no rendering, no browser, no file system, no wall clock, no unseeded randomness. */
describe('purity', () => {
  const src = resolve(__dirname, '../../src');
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith('.ts')) files.push(p);
    }
  };
  walk(src);
  const banned: [RegExp, string][] = [
    [/from\s+['"]three['"]/, 'imports three'],
    [/from\s+['"]node:|from\s+['"]fs['"]|from\s+['"]path['"]/, 'imports a Node module'],
    [/\bMath\.random\s*\(/, 'uses Math.random (use Rng)'],
    [/\bDate\.now\s*\(|\bnew Date\s*\(|\bperformance\.now\s*\(/, 'reads the wall clock'],
    [/(?<![\w.$])(document|window|localStorage|navigator)\.[A-Za-z_$]/, 'touches the browser'],
  ];
  /** Comments are prose: "the mercy window." must not count as touching the browser. */
  const stripComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
  it('no rule module breaks the purity rules', () => {
    const problems: string[] = [];
    for (const f of files) {
      const text = stripComments(readFileSync(f, 'utf8'));
      for (const [re, why] of banned) if (re.test(text)) problems.push(`${f.slice(src.length + 1)}: ${why}`);
    }
    expect(problems).toEqual([]);
  });
});
