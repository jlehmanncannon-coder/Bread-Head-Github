import { beforeAll, describe, expect, it } from 'vitest';
import { world } from './helpers';
import { planAll } from '../../src/features/settlements/plans';
import { Catalog } from '../../src/features/settlements/catalog';
import { collectMeshes, mergeItems, type MergeItem } from '../../src/features/settlements/merge';
import { buildStandin } from '../../src/features/settlements/standins';
import type { SettlementPlan } from '../../src/features/settlements/types';

let plans: SettlementPlan[] = [];
const cat = new Catalog();

beforeAll(async () => {
  const { raw, ctx } = world();
  plans = planAll(raw, ctx).filter((p) => p.id !== 'grand_terminus');
  await cat.load();
}, 120000);

describe('settlement models', () => {
  it('builds every town building, and the kit footprint fits its lot', () => {
    const over: string[] = [];
    const seen = new Set<string>();
    for (const p of plans) {
      for (const b of p.buildings) {
        const key = `${b.entry}:${b.kind}:${Math.round(b.w)}x${Math.round(b.d)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const m = cat.building(b, { interior: b.interior, lit: false });
        expect(m.root.children.length, b.id).toBeGreaterThan(0);
        const fp = m.meta.footprint_m as [number, number] | undefined;
        if (fp && (fp[0] > b.w + 0.35 || fp[1] > b.d + 0.35)) over.push(`${b.id} ${b.entry} kit ${fp[0].toFixed(1)}x${fp[1].toFixed(1)} > lot ${b.w}x${b.d}`);
      }
    }
    expect(over).toEqual([]);
    expect([...cat.broken.keys()]).toEqual([]);
  }, 120000);

  it('builds every stand-in shape', () => {
    for (const s of ['depot', 'depot_city', 'union_station', 'platform', 'dock', 'bridge', 'water_tower', 'engine_shed', 'shed', 'glasshouse', 'tipple', 'still', 'roundhouse', 'pens', 'office_tower', 'electric_tower', 'chimney', 'cathedral', 'grain_elevator', 'lighthouse', 'wheel', 'dome_hall', 'palisade', 'blockhouse', 'hedge', 'fountain', 'gazebo', 'kiosk', 'yard', 'box']) {
      const m = buildStandin(s, { w: 12, d: 16, storeys: 2, signText: 'TEST' }, 3);
      let tris = 0;
      m.root.traverse((o) => { const g = (o as { geometry?: { getAttribute(n: string): { count: number } } }).geometry; if (g) tris += g.getAttribute('position').count / 3; });
      expect(tris, s).toBeGreaterThan(0);
      expect(tris, s).toBeLessThan(12000);
    }
  });

  it('merges a whole town into one geometry per material', () => {
    const a = plans.find((p) => p.id === 'adequate')!;
    const items: MergeItem[] = [];
    for (const b of a.buildings.slice(0, 20)) {
      const m = cat.building(b, { interior: b.interior, lit: false });
      m.root.position.set(b.x - a.centre[0], b.y, b.z - a.centre[1]);
      m.root.rotation.y = b.yaw;
      collectMeshes(m.root, items);
    }
    const merged = mergeItems(items);
    expect(merged.length).toBeLessThanOrEqual(3);
    const tris = merged.reduce((n, m) => n + m.triangles, 0);
    expect(tris).toBeGreaterThan(10000);
    for (const m of merged) expect(m.geometry.getAttribute('position').count).toBe(m.triangles * 3);
  }, 120000);
});
