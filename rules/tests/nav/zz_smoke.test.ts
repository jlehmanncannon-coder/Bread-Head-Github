import { it } from 'vitest';
import { buildNavTile } from '../../src/nav/tileBuild';
import { flat, contents, wallWithDoor, prairie } from './fixtures';
it('smoke', () => {
  for (let k = 0; k < 5; k++) {
    for (const [name, cont, samp] of [['wall', contents(wallWithDoor(20, 10, 30, 1.2, { id: 'd1' })), flat(10)], ['prairie', contents([]), prairie]] as const) {
      let last = performance.now();
      const ph: string[] = [];
      buildNavTile({ tx: 0, tz: 0, contents: cont, trace: (p) => { const now = performance.now(); ph.push(p + ' ' + (now - last).toFixed(1)); last = now; } }, samp);
      if (k >= 3) console.log(name, ph.join(', '));
    }
  }
});
