import { test } from 'vitest';
import { PartBuilder } from '../../src/core';
import { entries } from '../../src/areas/rail';
test('profile', () => {
  const ids = (process.env.PROF ?? 'rail_car_coach').split(',');
  const proto = PartBuilder.prototype as any;
  const tally = new Map<string, number>();
  const origTri = proto.tri;
  let depth = 0;
  proto.tri = function (...a: any[]) {
    const before = this.triangleCount;
    const r = origTri.apply(this, a);
    if (depth === 0) {
      const st = (new Error().stack ?? '').split('\n').filter((l) => l.includes('areas/rail') && !l.includes('common.ts:1')).slice(0, 2).map((l) => l.replace(/.*areas\/rail\//, '').replace(/\)$/, '')).join(' < ');
      tally.set(st, (tally.get(st) ?? 0) + this.triangleCount - before);
    }
    return r;
  };
  for (const id of ids) {
    tally.clear();
    const e = entries.find((x) => x.id === id)!;
    e.build(JSON.parse(process.env.OPTS ?? "{}"));
    const agg = new Map<string, number>();
    for (const [k, v] of tally) {
      const key = k.split(' < ').pop()!.replace(/:\d+$/, '');
      agg.set(key, (agg.get(key) ?? 0) + v);
    }
    const rows = [...agg].sort((a, b) => b[1] - a[1]).slice(0, 40);
    process.stdout.write(`== ${id}\n` + rows.map(([k, v]) => `${String(v).padStart(5)} ${k}`).join('\n') + '\n');
  }
});
