import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { EVENT_LIST, eventTable } from '../src/events';

describe('event table', () => {
  it('ids are unique snake_case', () => {
    const ids = EVENT_LIST.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9_]*$/);
  });
  it('every event documents bus, priority, trigger and params', () => {
    for (const e of EVENT_LIST) {
      expect(e.trigger.length, e.id).toBeGreaterThan(5);
      expect(e.priority).toBeGreaterThanOrEqual(0);
      expect(e.priority).toBeLessThanOrEqual(100);
      for (const p of e.params) {
        if (p.type === 'enum') expect(p.options, `${e.id}.${p.name}`).toContain(p.default);
        if (p.type === 'number') {
          expect(p.default as number).toBeGreaterThanOrEqual(p.min!);
          expect(p.default as number).toBeLessThanOrEqual(p.max!);
        }
      }
    }
  });
  it('audio/events.json is up to date (run npm run events if this fails)', () => {
    const file = path.resolve(__dirname, '../events.json');
    const onDisk = JSON.parse(fs.readFileSync(file, 'utf8'));
    expect(onDisk).toEqual(JSON.parse(JSON.stringify(eventTable())));
  });
});
