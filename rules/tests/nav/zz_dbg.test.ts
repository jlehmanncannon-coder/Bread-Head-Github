import { it } from 'vitest';
import { P, box, navWith, pathNow, flat } from './fixtures';
it('dbg', () => {
  const pen = [box([30, 5, 30], [40, 8, 30.3], 'wall'), box([30, 5, 39.7], [40, 8, 40], 'wall'), box([30, 5, 30], [30.3, 8, 40], 'wall'), box([39.7, 5, 30], [40, 8, 40], 'wall')];
  const nav = navWith(flat(5), [{ tx: 0, tz: 0, boxes: pen }]);
  const r = pathNow(nav, P(5, 5, 5), P(35, 5, 35));
  console.log(r.status, JSON.stringify(r.corridor));
});
