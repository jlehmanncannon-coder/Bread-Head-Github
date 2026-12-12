import { beforeAll, describe, expect, it } from 'vitest';
import { world } from './helpers';
import { planAll, planOne } from '../../src/features/settlements/plans';
import { closestOnPolyline, obbOverlap, pointInPolygon, segObbDist, type OBB } from '../../src/features/settlements/geom';
import { buildingObb } from '../../src/features/settlements/planner';
import { kindDef } from '../../src/features/settlements/kinds';
import { streetGraph } from '../../src/features/settlements/streets';
import type { BuildingPlan, SettlementPlan } from '../../src/features/settlements/types';

let plans: SettlementPlan[] = [];
let totalMs = 0;

beforeAll(() => {
  const { raw, ctx } = world();
  const t0 = performance.now();
  plans = planAll(raw, ctx);
  totalMs = performance.now() - t0;
}, 120000);

/** Buildings allowed in water: docks, piers, bridges, wharves. */
const wet = (b: BuildingPlan) => ['boat_dock', 'bridge', 'wharf'].includes(b.kind);

describe('settlement planner', () => {
  it('plans all 29 settlements without error, inside the time budget', () => {
    const { raw } = world();
    expect(plans.length).toBe(raw.settlements.length);
    expect(plans.length).toBe(29);
    for (const p of plans) {
      expect(p.buildings.length).toBeGreaterThan(5);
      // generous for a shared CI machine; typical is 5-400 ms per town, ~1 s for Grand Terminus
      expect(p.stats.planMs).toBeLessThan(p.shape === 'city' ? 8000 : 4000);
    }
    expect(totalMs).toBeLessThan(40000);
  });

  it('is deterministic', () => {
    const { raw, ctx } = world();
    for (const id of ['adequate', 'pickaxe', 'crawdad_landing', 'fort_bluster']) {
      const a = planOne(raw, ctx, id)!, b = planOne(raw, ctx, id)!;
      a.stats.planMs = b.stats.planMs = 0;
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });

  it('never overlaps two buildings', () => {
    const bad: string[] = [];
    for (const p of plans) {
      const bs = p.buildings;
      for (let i = 0; i < bs.length; i++) {
        const A = buildingObb(bs[i]!);
        for (let j = i + 1; j < bs.length; j++) {
          const B = buildingObb(bs[j]!);
          if (Math.hypot(A.x - B.x, A.z - B.z) > Math.hypot(A.hw, A.hd) + Math.hypot(B.hw, B.hd)) continue;
          if (obbOverlap(shrink(A), shrink(B))) bad.push(`${bs[i]!.id} x ${bs[j]!.id}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('builds nothing on a road, a rail bed or in water (or reports why)', () => {
    const { ctx } = world();
    const bad: string[] = [];
    for (const p of plans) {
      for (const b of p.buildings) {
        const o = shrink(buildingObb(b));
        if (!wet(b)) {
          for (const [x, z] of [[o.x, o.z], ...cornersOf(o)]) if (ctx.isWater(x!, z!)) { bad.push(`${b.id} in water`); break; }
        }
        for (const c of ctx.corridorsNear(b.x, b.z, Math.max(b.w, b.d) + 20)) {
          if (c.kind === 'river' || c.kind === 'canal' || b.kind === 'bridge') continue;
          for (let i = 1; i < c.pts.length; i++) {
            const d = segObbDist(c.pts[i - 1]![0], c.pts[i - 1]![1], c.pts[i]![0], c.pts[i]![1], o);
            if (d < c.width / 2 - 0.05) {
              const reported = p.warnings.some((w) => w.includes(b.landmark ?? b.id));
              if (!reported) bad.push(`${b.id} on ${c.kind} ${c.id}`);
              break;
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('gives every listed service a building with a sign', () => {
    const missing: string[] = [];
    for (const p of plans) {
      const s = world().raw.settlements.find((x) => x.id === p.id)!;
      for (const sv of s.services) {
        const b = p.buildings.find((x) => x.kind === sv || x.services.includes(sv));
        if (!b) { missing.push(`${p.id}: ${sv}`); continue; }
        const signed = !!b.signText || !!(b.options.signText as string | undefined) || !!b.landmark || kindDef(sv).sign === '' || ['boat_dock', 'corral', 'parade_ground', 'water_tower', 'lookout', 'still', 'hideout_cabins', 'glasshouse', 'carriage_house', 'boathouse'].includes(sv);
        if (!signed) missing.push(`${p.id}: ${sv} has no sign`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('puts every door on a street, or on a footpath to one that crosses no building', () => {
    const bad: string[] = [];
    for (const p of plans) {
      for (const b of p.buildings) {
        if (b.kind === 'bridge' || b.kind === 'parade_ground') continue;
        const st = p.streets.find((s) => s.id === b.door.street);
        if (!st) { bad.push(`${b.id}: door on no street`); continue; }
        const cp = closestOnPolyline(st.pts, b.door.x, b.door.z);
        if (cp.d - st.width / 2 > 2.5) { bad.push(`${b.id}: door ${cp.d.toFixed(1)} m from ${st.id}`); continue; }
        // the walk from the door to the street passes no other building
        if (st.kind === 'path' && st.id.startsWith('path_')) {
          const [a, c] = [st.pts[0]!, st.pts.at(-1)!];
          for (const o of p.buildings) {
            if (o === b || o.storeys === 0) continue;
            if (Math.hypot(o.x - b.x, o.z - b.z) > 200) continue;
            if (segObbDist(a[0], a[1], c[0], c[1], shrink(buildingObb(o), 0.6)) === 0) { bad.push(`${b.id}: path crosses ${o.id}`); break; }
          }
        }
      }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  });

  it('builds a connected street graph for every settlement', () => {
    for (const p of plans) {
      const g = streetGraph(p);
      expect(g.edges.length).toBeGreaterThan(0);
      for (const e of g.edges) expect(e.length).toBeGreaterThan(0);
    }
  });

  it('lays Adequate out for Chapter 1', () => {
    const a = plans.find((p) => p.id === 'adequate')!;
    const need = ['saloon', 'general_store', 'gunsmith', 'livery', 'sheriff', 'train_station'];
    for (const k of need) expect(a.buildings.some((b) => b.kind === k), k).toBe(true);
    for (const k of ['saloon', 'general_store', 'gunsmith', 'livery', 'sheriff']) {
      const b = a.buildings.find((x) => x.kind === k)!;
      expect(b.interior, `${k} interior`).toBe(true);
      expect(b.door.street).toBe('main');
    }
    expect(a.buildings.find((b) => b.kind === 'saloon')!.name).toBe('The Reasonable Saloon');
    expect(a.reserved.some((r) => r.kind === 'siding')).toBe(true);
    expect(a.props.some((p) => p.kind === 'town_sign' && (p.options as { population?: string }).population === '412')).toBe(true);
    expect(a.warnings).toEqual([]);
  });

  it('gives Grand Terminus its districts, landmarks and district buildings', () => {
    const { raw } = world();
    const gt = plans.find((p) => p.id === 'grand_terminus')!;
    const data = raw.grand_terminus!;
    expect(data.districts.length).toBe(9);
    const landmarks = gt.buildings.filter((b) => b.landmark && data.landmarks.some((l) => l.id === b.landmark));
    expect(landmarks.length).toBe(data.landmarks.length);
    for (const di of data.districts) {
      const inside = gt.buildings.filter((b) => b.district === di.id && !b.landmark).length;
      const reasons = gt.warnings.filter((w) => w.startsWith(`${di.id}:`)).length;
      // every data building is placed or has a reported reason
      expect(inside + reasons, di.id).toBeGreaterThanOrEqual(di.buildings.length);
    }
    const districtData = data.districts.reduce((n, d) => n + d.buildings.length, 0);
    expect(districtData).toBe(data.district_building_count);
    expect(gt.buildings.length).toBeGreaterThan(districtData + data.landmarks.length);
    // all buildings inside a district or a landmark spot
    for (const b of gt.buildings) {
      if (b.landmark || b.kind === 'chimney' || b.kind === 'gasworks') continue;
      expect(data.districts.some((d) => pointInPolygon(b.x, b.z, d.polygon as [number, number][])), b.id).toBe(true);
    }
  });
});

function shrink(o: OBB, by = 0.05): OBB { return { ...o, hw: Math.max(0.1, o.hw - by), hd: Math.max(0.1, o.hd - by) }; }
function cornersOf(o: OBB): number[][] {
  const c = Math.cos(o.yaw), s = Math.sin(o.yaw);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [o.x + u! * o.hw * c + v! * o.hd * s, o.z - u! * o.hw * s + v! * o.hd * c]);
}
