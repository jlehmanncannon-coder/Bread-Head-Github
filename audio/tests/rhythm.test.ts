import { describe, expect, it } from 'vitest';
import { beatPhases, footfallPattern, footfallTimes, HoofTracker, strideFrequency, V_REF, type Gait } from '../src/sounds/gait';

describe('gait rhythm (horses.md c.3)', () => {
  it('has the right number of audible beats per stride', () => {
    expect(beatPhases('walk').length).toBe(4);
    expect(beatPhases('trot').length).toBe(2);
    expect(beatPhases('canter').length).toBe(3);
    expect(beatPhases('gallop').length).toBe(4);
    expect(beatPhases('amble').length).toBe(4);
  });

  it('walk is an even four-beat lateral sequence LH LF RH RF', () => {
    expect(footfallPattern('walk').map((f) => f.leg)).toEqual(['LH', 'LF', 'RH', 'RF']);
    expect(beatPhases('walk')).toEqual([0, 0.25, 0.5, 0.75]);
  });

  it('trot pairs diagonals', () => {
    const p = footfallPattern('trot');
    const at0 = p.filter((f) => f.phase === 0).map((f) => f.leg).sort();
    const atHalf = p.filter((f) => f.phase === 0.5).map((f) => f.leg).sort();
    expect(at0).toEqual(['LH', 'RF']);
    expect(atHalf).toEqual(['LF', 'RH']);
  });

  it('canter (right lead) is hind, diagonal pair, leading fore, then suspension', () => {
    expect(beatPhases('canter')).toEqual([0, 0.3, 0.55]);
    const lead = footfallPattern('canter').at(-1)!;
    expect(lead.leg).toBe('RF');
    // left lead mirrors
    expect(footfallPattern('canter', 'left').at(-1)!.leg).toBe('LF');
  });

  it('gallop is four beats with a suspension gap', () => {
    const b = beatPhases('gallop');
    expect(b).toEqual([0, 0.12, 0.42, 0.54]);
    expect(1 - b[3]).toBeGreaterThan(0.4); // suspension
  });

  it('intervals scale with stride frequency', () => {
    const f = 2.0;
    const t = footfallTimes('walk', f, 2.0);
    const iv = t.slice(1).map((x, i) => x.t - t[i].t);
    for (const d of iv) expect(d).toBeCloseTo(0.25 / f, 9);
    const g = footfallTimes('gallop', 2.2, 1 / 2.2 - 1e-9);
    expect(g.map((x) => +(x.t * 2.2).toFixed(6))).toEqual([0, 0.12, 0.42, 0.54]);
  });

  it('stride frequency follows the doc formula', () => {
    expect(strideFrequency('gallop', V_REF.gallop, 1.6)).toBeCloseTo(2.2, 9);
    expect(strideFrequency('trot', V_REF.trot * 2, 1.6)).toBeCloseTo(1.4 * Math.pow(2, 0.35), 9);
    expect(strideFrequency('walk', V_REF.walk, 1.6 * 1.21)).toBeCloseTo(0.95 / 1.1, 9);
  });

  it('HoofTracker emits each footfall exactly once as the animation phase advances', () => {
    for (const gait of ['walk', 'trot', 'canter', 'gallop'] as Gait[]) {
      const tr = new HoofTracker(gait);
      const hits: string[] = [];
      tr.update(0.999);
      // three strides in uneven frame steps
      let ph = 0.999;
      for (let i = 0; i < 400; i++) {
        ph += 0.0075 + (i % 3) * 0.001;
        for (const h of tr.update(ph)) hits.push(h.leg);
      }
      const strides = Math.floor(ph - 0.999);
      const perStride = footfallPattern(gait).length;
      expect(hits.length).toBeGreaterThanOrEqual(strides * perStride);
      expect(hits.length).toBeLessThanOrEqual((strides + 1) * perStride);
    }
  });
});
