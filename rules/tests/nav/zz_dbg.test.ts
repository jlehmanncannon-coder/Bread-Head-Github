import { it } from 'vitest';
import { buildNavTile } from '../../src/nav/tileBuild';
import { cellAt, spanY } from '../../src/nav/tile';
import { flat, contents, twoStorey } from './fixtures';
it('dbg', () => {
  const h = twoStorey(10, 10, 10, { ladderToRoof: true });
  const t = buildNavTile({ tx: 0, tz: 0, contents: contents(h.boxes, h.anchors) }, flat(10));
  const row: string[] = [];
  for (let x = 10.25; x <= 12.25; x += 0.5) {
    const c = cellAt(t, x, 10.75);
    let s = c; const parts: string[] = [];
    while (true) { parts.push(`${spanY(t, s).toFixed(2)}/f${t.flags[s].toString(16)}/m${t.pmask[s]}/r${t.region[s]}/c${t.con[s].toString(8)}`); s = t.next[s]; if (!s) break; }
    row.push(x + ': ' + parts.join(' | '));
  }
  console.log(row.join('\n'));
  const g = cellAt(t, 17, 15); let s = g; const parts: string[] = [];
  while (true) { parts.push(`${spanY(t, s).toFixed(2)}/r${t.region[s]}`); s = t.next[s]; if (!s) break; }
  console.log('goal', parts.join(' | '), t.regionCount);
});
