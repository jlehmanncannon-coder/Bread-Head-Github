import { it } from 'vitest';
import { buildNavTile } from '../../src/nav/tileBuild';
import { Navigator } from '../../src/nav/navigator';
import { RoadGraph } from '../../src/nav/roadGraph';
import { loadData } from '../helpers/data';
import { P, contents, flat } from './fixtures';
it('dbg', () => {
  const roads = RoadGraph.build(loadData('world/world.json'));
  const start = P(5600, 100, 6400); const goal = P(6600, 100, 3950);
  const nav = new Navigator({ roads });
  nav.addTile(buildNavTile({ tx: Math.floor(start.x / 64), tz: Math.floor(start.z / 64), contents: contents([]) }, flat(100)));
  const id = nav.requestPath({ start, goal, profile: 'rider' });
  nav.runUntilIdle();
  console.log(nav.status(id), nav.corridor(id).length, JSON.stringify(nav.corridor(id).slice(0, 6)));
  console.log(roads.route(start, goal, nav.profiles[1]!)?.points.length);
});
