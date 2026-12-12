import { it } from 'vitest';
import { buildNavTile } from '../../src/nav/tileBuild';
import { flat, contents, townBlock, cityBlock } from './fixtures';
it('smoke', () => {
  for (const [name, boxes] of [['town', townBlock(0, 0, 10)], ['city', cityBlock(0, 0, 10)]] as const) {
    const acc: Record<string, number[]> = {};
    for (let k = 0; k < 5; k++) {
      let last = performance.now();
      buildNavTile({ tx: 0, tz: 0, contents: contents(boxes), trace: (p) => { const now = performance.now(); (acc[p] ??= []).push(now - last); last = now; } }, flat(10));
    }
    const med = (a: number[]) => a.slice().sort((x, y) => x - y)[a.length >> 1]!.toFixed(1);
    console.log(name, Object.entries(acc).map(([k, v]) => k + ' ' + med(v)).join(', '));
  }
}, 60000);
