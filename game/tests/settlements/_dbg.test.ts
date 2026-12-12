import { it } from 'vitest';
import { world } from './helpers';
import { closestOnPolyline, arcLengths, pointAt } from '../../src/features/settlements/geom';
it('dbg', () => {
  const { raw, ctx } = world();
  for (const id of ['second_thoughts', 'damp']) {
    const s = raw.settlements.find((x) => x.id === id)!;
    const rails = ctx.corridorsNear(s.centre[0], s.centre[1], s.radius_m).filter((c) => c.kind === 'rail' || c.kind === 'road');
    for (const r of rails) {
      const cp = closestOnPolyline(r.pts, s.centre[0], s.centre[1]);
      const arc = arcLengths(r.pts);
      const hs = [-60, -30, 0, 30, 60].map((o) => { const p = pointAt(r.pts, arc, cp.s + o).p; return `${o}:${ctx.height(p[0], p[1]).toFixed(1)}/${ctx.height(p[0] + 20, p[1]).toFixed(1)}/${ctx.isWater(p[0] + 15, p[1]) ? 'W' : ''}${ctx.isWater(p[0] - 15, p[1]) ? 'W' : ''}${ctx.isWater(p[0], p[1] + 15) ? 'W' : ''}${ctx.isWater(p[0], p[1] - 15) ? 'W' : ''}`; });
      console.log(id, r.id, r.kind, cp.d.toFixed(0), hs.join(' '));
    }
    let w = 0; for (let x = -200; x <= 200; x += 10) for (let z = -200; z <= 200; z += 10) if (ctx.isWater(s.centre[0] + x, s.centre[1] + z)) w++;
    console.log(id, 'water cells', w, 'centre h', ctx.height(s.centre[0], s.centre[1]));
  }
});
