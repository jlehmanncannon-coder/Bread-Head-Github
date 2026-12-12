import { describe, expect, it } from 'vitest';
import { entries } from '../../src/areas/props';

const byId = (id: string) => {
  const e = entries.find((x) => x.id === id);
  if (!e) throw new Error(`missing ${id}`);
  return e;
};

describe('range targets expose their gameplay parts and anchors', () => {
  it('bottle rail: one part per bottle', () => {
    const m = byId('prop_range_bottle_rail').build({ count: 6 } as never);
    for (let i = 1; i <= 6; i++) expect(m.parts[`bottle_${i}`]).toBeTruthy();
    expect(m.meta.shootable_parts).toHaveLength(6);
  });
  it('tin cans: one part per can', () => {
    const m = byId('prop_range_can_fence').build();
    expect(Object.keys(m.parts).filter((p) => p.startsWith('can_')).length).toBeGreaterThan(2);
  });
  it('bullseye: centre anchor and ring radii', () => {
    const m = byId('prop_range_bullseye').build();
    expect(m.anchors.centre).toBeTruthy();
    const radii = m.meta.ring_radii_m as number[];
    expect(radii.length).toBeGreaterThan(3);
    for (let i = 1; i < radii.length; i++) expect(radii[i]!).toBeLessThan(radii[i - 1]!);
  });
  it('gong: gong part pivoting at the chain, above the plate', () => {
    const m = byId('prop_range_gong').build();
    expect(m.parts.gong).toBeTruthy();
    expect(m.parts.gong!.position.y).toBeGreaterThan(m.anchors.centre!.getWorldPosition(m.anchors.centre!.position.clone()).y);
  });
  it('knock-down plates: hinged plate parts', () => {
    const m = byId('prop_range_knockdown_plates').build();
    for (let i = 1; i <= 5; i++) expect(m.parts[`plate_${i}`]).toBeTruthy();
  });
  it('pop-up target: arm part', () => {
    expect(byId('prop_range_popup_target').build().parts.arm).toBeTruthy();
  });
  it('clay launcher: arm part and launch anchor', () => {
    const m = byId('prop_range_clay_launcher').build();
    expect(m.parts.arm).toBeTruthy();
    expect(m.anchors.launch).toBeTruthy();
  });
  it('dummy: every hit zone is a separate part, hat on the head', () => {
    const m = byId('prop_range_dummy').build();
    for (const p of ['head', 'hat', 'torso', 'arm_l', 'arm_r', 'leg_l', 'leg_r']) expect(m.parts[p], p).toBeTruthy();
    expect(m.parts.hat!.parent).toBe(m.parts.head);
    m.root.updateWorldMatrix(true, true);
    const x = (n: string) => m.parts[n]!.getWorldPosition(m.parts[n]!.position.clone()).x;
    // the dummy faces -Z, so its own left is -X
    expect(x('arm_l')).toBeLessThan(0);
    expect(x('arm_r')).toBeGreaterThan(0);
  });
  it('distance markers come in 25, 50, 100, 200, 400', () => {
    const e = byId('prop_range_distance_marker');
    expect(e.variants!.map((v) => v.id)).toEqual(['d25', 'd50', 'd100', 'd200', 'd400']);
    expect(e.build({ distance: 400 } as never).meta.distance_m).toBe(400);
  });
  it('cover pieces carry cover tags', () => {
    for (const id of ['prop_range_sandbag_wall', 'prop_range_haybale_wall', 'prop_range_barricade', 'prop_range_overturned_table']) {
      const tags = byId(id).build().colliders.map((c) => c.tag);
      expect(tags.some((t) => t === 'cover_low' || t === 'cover_high'), id).toBe(true);
    }
    expect(byId('prop_range_barricade').build({ height: 1.8 } as never).colliders[0]!.tag).toBe('cover_high');
  });
});
