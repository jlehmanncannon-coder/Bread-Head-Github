import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { PAL, PALETTE_SURFACE, PartBuilder, SURF, ModelBuilder, shade, surfaceOf, wearableSurfaceOf, drawText } from '../../src/core';
import type { PaletteName, Vec3 } from '../../src/core';
import { PartBuilder as OriginalPartBuilder } from './builderOriginal.fixture';
import { entries as sample } from '../../src/areas/sample';
import { entries as materials } from '../../src/areas/materials';

/** The same sequence of calls on any builder-like object. */
function script(b: any): void {
  b.box([2, 1, 0.2], [0, 0.5, 0], PAL.paintRed, { faceColors: [PAL.ink], rot: [0.1, 0.2, 0.3] });
  b.push([1, 2, 3], [0, 1, 0], [1, -1, 2]);
  b.prism(0.3, 1, 7, [0, 0, 0], '#a0b0c0', { radiusTop: 0.1, capColor: PAL.brass, phase: 0.2 });
  b.prism(0.3, 1, 6, [0, 0, 0], PAL.iron, { radiusTop: 0 });
  b.wedge([1, 0.5, 2], [0.2, 0, 0], new THREE.Color(0.2, 0.4, 0.6), { rot: [0, Math.PI, 0] });
  b.pop();
  b.gable([3, 1, 2], [0, 2, 0], PAL.shingle, { endColor: PAL.woodWarm });
  b.quad([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], PAL.glass);
  b.tri([0, 0, 0], [0, 0, 0], [1, 1, 1], PAL.ink); // degenerate: skipped
  b.tri([0, 0, 1], [1, 0, 1], [0, 1, 1], 0x123456);
  drawText(b, 'IT DO', { height: 0.3, center: [0, 1, -0.2], color: PAL.signRed, depth: 0.02 });
}

const arr = (m: THREE.Mesh, k: string) => Array.from((m.geometry.getAttribute(k) as THREE.BufferAttribute).array as Float32Array);

describe('existing builder API is unaffected', () => {
  it('produces byte-identical position, normal and colour data and triangle count', () => {
    const a = new PartBuilder();
    const b = new OriginalPartBuilder();
    script(a);
    script(b);
    expect(a.triangleCount).toBe(b.triangleCount);
    const ma = a.build('x');
    const mb = b.build('x');
    for (const k of ['position', 'normal', 'color']) expect(arr(ma, k)).toEqual(arr(mb, k));
    expect(ma.name).toBe(mb.name);
  });

  it('adds only the three surface attributes, one entry per vertex', () => {
    const a = new PartBuilder();
    script(a);
    const g = a.build().geometry;
    expect(Object.keys(g.attributes).sort()).toEqual(['color', 'kitEdge', 'kitFrame', 'kitSurf', 'normal', 'position']);
    const n = g.getAttribute('position').count;
    for (const k of ['kitSurf', 'kitFrame', 'kitEdge']) expect(g.getAttribute(k).count).toBe(n);
  });

  it('an empty builder still builds', () => {
    const m = new PartBuilder().build();
    expect(m.geometry.getAttribute('position').count).toBe(0);
  });

  it('sample and materials entries build with surface data', () => {
    for (const e of [...sample, ...materials]) {
      const model = e.build({}, 1);
      model.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) expect(mesh.geometry.getAttribute('kitSurf')).toBeTruthy();
      });
    }
  });
});

describe('surface classes', () => {
  it('every palette colour has a class and maps to it exactly', () => {
    for (const k of Object.keys(PAL) as PaletteName[]) {
      expect(PALETTE_SURFACE[k], k).toBeDefined();
      expect(surfaceOf(PAL[k]), k).toBe(PALETTE_SURFACE[k]);
    }
  });

  it('shades of a palette colour keep its family', () => {
    expect(surfaceOf(shade(PAL.brickRed, -0.12))).toBe(SURF.brick);
    expect(surfaceOf(shade(PAL.woodWarm, -0.1))).toBe(SURF.timber);
    expect(surfaceOf(shade(PAL.paintCream, -0.05))).toBe(SURF.paint);
    expect(surfaceOf(shade(PAL.tinRoof, -0.1))).toBe(SURF.tin);
  });

  it('dark timber on a building-sized part is timber, not leather', () => {
    const b = new PartBuilder();
    b.box([6, 3, 0.2], [0, 1.5, 0], shade(PAL.woodWarm, -0.3));
    const s = b.build().geometry.getAttribute('kitSurf') as THREE.BufferAttribute;
    expect(Math.round(s.getX(0) * 255)).toBe(SURF.timber);
  });

  it('wearables are never boards or bricks', () => {
    expect(wearableSurfaceOf(0xeab48c)).toBe(SURF.skin);
    expect(wearableSurfaceOf(0x46658f)).toBe(SURF.cloth);
    expect(wearableSurfaceOf(PAL.woodWarm)).toBe(SURF.cloth);
    expect(wearableSurfaceOf(0x8c5a34)).toBe(SURF.leather);
  });

  it('explicit overrides beat the colour', () => {
    const b = new PartBuilder();
    b.box([1, 1, 1], [0, 0, 0], PAL.paintRed, { material: SURF.canvas });
    b.withMaterial(SURF.leather, () => b.box([1, 1, 1], [2, 0, 0], PAL.paintRed));
    b.box([1, 1, 1], [4, 0, 0], PAL.paintRed);
    const s = b.build().geometry.getAttribute('kitSurf') as THREE.BufferAttribute;
    const cls = (i: number) => Math.round(s.getX(i) * 255);
    expect(cls(0)).toBe(SURF.canvas);
    expect(cls(36)).toBe(SURF.leather);
    expect(cls(72)).toBe(SURF.paint);
  });

  it('finds convex box edges and concave joins', () => {
    const b = new PartBuilder();
    b.box([4, 0.2, 4], [0, 0.1, 0], PAL.woodWarm); // floor
    b.box([4, 2, 0.2], [0, 1.2, 1.9], PAL.woodWarm); // wall standing on it
    const g = b.build().geometry;
    const f = g.getAttribute('kitSurf') as THREE.BufferAttribute;
    const flags = (i: number) => Math.round(f.getY(i) * 255);
    // the wall's front face (-z, 6th quad of the second box) meets the floor along its bottom edge,
    // and its top edge is a convex outer edge
    expect(flags(36 + 30) & 0xf0).not.toBe(0);
    expect(flags(36 + 30) & 0x0f).not.toBe(0);
  });

  it('meta.wear and meta.detailScale reach every mesh', () => {
    const m = new ModelBuilder('t');
    const b = new PartBuilder();
    b.box([1, 1, 1], [0, 0.5, 0] as Vec3, PAL.woodPale);
    m.add(b.build());
    const model = m.finish({ wear: 1, detailScale: 0.5 });
    const g = (model.root.children[0] as THREE.Mesh).geometry;
    const s = g.getAttribute('kitSurf') as THREE.BufferAttribute;
    expect(Math.round(s.getW(0) * 255) & 127).toBe(127);
    const fr = g.getAttribute('kitFrame') as THREE.BufferAttribute;
    expect(Math.pow(2, fr.getW(0) * 4)).toBeCloseTo(0.5, 1);
  });
});
