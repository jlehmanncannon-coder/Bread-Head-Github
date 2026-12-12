import { it } from 'vitest';
import { buildNavTile } from '../../src/nav/tileBuild';
import { flat, contents, wallWithDoor, prairie } from './fixtures';
it('smoke', () => {
  const acc: Record<string, number[]> = {};
  for (let k = 0; k < 30; k++) {
    for (const [name, cont, samp] of [['wall', contents(wallWithDoor(20, 10, 30, 1.2, { id: 'd1' })), flat(10)], ['prairie', contents([]), prairie]] as const) {
      let last = performance.now();
      const t0 = last;
      buildNavTile({ tx: 0, tz: 0, contents: cont, trace: (p) => { const now = performance.now(); (acc[name + '.' + p] ??= []).push(now - last); last = now; } }, samp);
      (acc[name] ??= []).push(performance.now() - t0);
    }
  }
  const med = (a: number[]) => a.slice().sort((x, y) => x - y)[a.length >> 1]!.toFixed(2);
  console.log(Object.entries(acc).map(([k, v]) => k + ' ' + med(v)).join('\n'));
});
