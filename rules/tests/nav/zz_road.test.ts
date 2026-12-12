import { it } from 'vitest';
import { RoadGraph } from '../../src/nav/roadGraph';
import { PROFILE_RIDER, PROFILE_WAGON } from '../../src/nav/config';
import { loadData } from '../helpers/data';
it('road', () => {
  const w = loadData('world/world.json');
  const t0 = performance.now();
  const g = RoadGraph.build(w);
  console.log('build', performance.now() - t0, g.nodes.length, g.edges.length);
  const tm = w.travel_matrix;
  const errs: string[] = [];
  for (let i = 0; i < tm.settlements.length; i++) for (let j = i + 1; j < tm.settlements.length; j++) {
    const a = g.settlementRoadNode(tm.settlements[i]); const b = g.settlementRoadNode(tm.settlements[j]);
    const r = g.nodePath(a, b, PROFILE_RIDER, { metric: 'length', roadsOnly: true });
    const ref = tm.horse_minutes[i][j] * 60 * 9;
    errs.push(`${tm.settlements[i]}-${tm.settlements[j]} ${r?.length_m.toFixed(0)} ${ref.toFixed(0)} ${(((r!.length_m - ref) / ref) * 100).toFixed(2)}%`);
  }
  console.log(errs.join('\n'));
  const comp = g.components(PROFILE_WAGON, true);
  console.log(w.settlements.map((s: any) => s.id + ':' + comp[g.settlementNode(s.id)]).join(' '));
});
