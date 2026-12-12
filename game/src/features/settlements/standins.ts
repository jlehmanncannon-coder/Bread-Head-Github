/**
 * Stand-in models, built with @kit/core, for everything the kit does not have yet: depots and
 * platforms, water towers, engine sheds, stock pens, the Grand Terminus landmarks (Union Station's
 * clock tower, the cathedral spire, the Electric Tower, the roundhouse, bridges) and a generic box
 * building. Same KitModel shape and conventions as the kit (front is -Z, origin on the ground at the
 * footprint centre), so swapping a stand-in for a kit model is a one-line change in kinds.ts / city.ts.
 */
import { drawText, ModelBuilder, PAL, PartBuilder, shade, type KitModel, type Vec3 } from '@kit/core';
import { Prng } from './geom';
import { PAINT_HEX } from './kinds';

type O = Record<string, unknown>;
const num = (o: O, k: string, d: number) => (typeof o[k] === 'number' ? (o[k] as number) : d);
const str = (o: O, k: string, d: string) => (typeof o[k] === 'string' ? (o[k] as string) : d);

function finish(m: ModelBuilder, pb: PartBuilder, meta: O, extra: PartBuilder[] = []): KitModel {
  m.add(pb.build('body'));
  for (const e of extra) if (e.triangleCount) m.add(e.build('detail'));
  return m.finish({ standin: true, ...meta });
}

/** Wall colour for a style + paint. */
function wallColor(style: string, paint: string): number {
  if (style === 'adobe') return PAL.adobe;
  if (style === 'log') return PAL.woodWarm;
  if (style === 'hill_stone') return PAL.stoneLight;
  if (style === 'brick') return PAL.brickRed;
  return PAINT_HEX[paint] ?? PAL.paintCream;
}

/** Windows on a wall plane facing -Z at z, across width w, rows by storey. */
function windows(pb: PartBuilder, w: number, z: number, storeys: number, storeyH: number, y0: number, glass: number, frame: number, skipCentre = false, facing: 'front' | 'back' = 'front'): void {
  const n = Math.max(1, Math.floor(w / 3.2));
  const dz = facing === 'front' ? -0.03 : 0.03;
  for (let s = 0; s < storeys; s++) {
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (w / n) * (i + 0.5);
      if (skipCentre && s === 0 && Math.abs(x) < 1.4) continue;
      const y = y0 + s * storeyH + storeyH * 0.55;
      pb.box([1.1, 1.5, 0.06], [x, y, z + dz], frame);
      pb.box([0.85, 1.25, 0.06], [x, y, z + dz * 2], glass);
    }
  }
}

function sign(pb: PartBuilder, text: string, w: number, y: number, z: number, board: number = PAL.paintCream, ink: number = PAL.signRed): void {
  if (!text) return;
  const sw = Math.min(w - 0.4, Math.max(3, text.length * 0.42));
  pb.box([sw + 0.3, 1.0, 0.12], [0, y, z - 0.06], PAL.woodDark);
  pb.box([sw, 0.8, 0.06], [0, y, z - 0.14], board);
  drawText(pb, text, { height: 0.5, center: [0, y, z - 0.18], color: ink, maxWidth: sw - 0.3 });
}

function doorway(m: ModelBuilder, pb: PartBuilder, zFront: number, y0: number, color: number): void {
  pb.box([1.4, 2.3, 0.08], [0, y0 + 1.15, zFront - 0.04], color);
  m.anchor('door', [0, y0, zFront - 0.6]);
  m.collider([0, y0 + 1.15, zFront], [1.4, 2.3, 0.2], 'door', 0, 'wood');
}

/** A plain building: body, roof, windows, door, sign. */
function boxBuilding(o: O, seed: number): KitModel {
  const rng = new Prng(seed);
  const w = num(o, 'w', 10), d = num(o, 'd', 12), storeys = Math.max(1, num(o, 'storeys', 1));
  const style = str(o, 'style', 'frontier_timber'), paint = str(o, 'paint', 'cream');
  const roof = str(o, 'roof', 'gable');
  const H = storeys * 3.2 + 0.3;
  const m = new ModelBuilder('standin_box');
  const pb = new PartBuilder();
  const wall = wallColor(style, paint);
  const trim = style === 'adobe' ? PAL.woodDark : shade(wall, -0.35);
  pb.box([w, 0.3, d], [0, 0.15, 0], PAL.stoneGrey);
  pb.box([w, H - 0.3, d], [0, 0.3 + (H - 0.3) / 2, 0], wall);
  const roofC = style === 'adobe' ? shade(PAL.adobe, -0.15) : rng.pick([PAL.shingle, PAL.shingleRed, PAL.tinRoof, PAL.slate]);
  if (roof === 'flat' || style === 'adobe') {
    pb.box([w + 0.3, 0.4, d + 0.3], [0, H + 0.2, 0], roofC);
    if (style === 'adobe') for (let i = 0; i < Math.floor(w / 2); i++) pb.box([0.22, 0.22, 0.6], [-w / 2 + 1 + i * 2, H - 0.6, -d / 2 - 0.25], PAL.woodDark); // vigas
  } else {
    pb.gable([w + 0.6, Math.min(4, w * 0.35), d + 0.6], [0, H + Math.min(4, w * 0.35) / 2, 0], roofC, { rot: [0, Math.PI / 2, 0], endColor: wall });
  }
  const glass = PAL.glassDark;
  windows(pb, w, -d / 2, storeys, 3.2, 0.3, glass, trim, true);
  windows(pb, w, d / 2, storeys, 3.2, 0.3, glass, trim, false, 'back');
  doorway(m, pb, -d / 2, 0.3, PAL.woodWarm);
  sign(pb, str(o, 'signText', ''), w, Math.min(H - 0.6, 3.0), -d / 2);
  m.collider([0, H / 2, 0], [w, H, d], 'wall', 0, style === 'adobe' ? 'adobe' : style === 'hill_stone' ? 'stone' : 'wood');
  m.anchor('sign', [0, 3.0, -d / 2 - 0.2]);
  m.anchor('chimney_smoke', [w * 0.25, H + 2.5, d * 0.2]);
  return finish(m, pb, { footprint_m: [w, d], storeys, height_m: H + 2, type: 'standin_box', material: 'wood' });
}

function depot(o: O, seed: number, big = false): KitModel {
  const w = num(o, 'w', 26), d = num(o, 'd', 10);
  const m = new ModelBuilder('standin_depot');
  const pb = new PartBuilder();
  const wall = big ? PAL.brickRed : PAL.paintMustard;
  const trim = big ? PAL.stoneLight : PAL.woodDark;
  const H = big ? 9 : 4.2;
  const bodyD = d * 0.8;
  pb.box([w, 0.4, d], [0, 0.2, 0], PAL.stoneGrey);
  pb.box([w - 2, H, bodyD], [0, 0.4 + H / 2, 0], wall);
  // deep eaves on both long sides (the platform side is +Z)
  pb.gable([w + 1.2, 2.4, d + 3.2], [0, 0.4 + H + 1.2, 0], PAL.paintBarn, { rot: [0, 0, 0], endColor: wall });
  for (let i = 0; i < Math.floor(w / 4); i++) {
    const x = -w / 2 + 2 + i * 4;
    pb.box([0.2, H, 0.2], [x, 0.4 + H / 2, d / 2 + 1.2], trim);
  }
  windows(pb, w - 2, -bodyD / 2, big ? 2 : 1, big ? 4.2 : 3.2, 0.4, PAL.glassDark, trim, true);
  windows(pb, w - 2, bodyD / 2, big ? 2 : 1, big ? 4.2 : 3.2, 0.4, PAL.glassDark, trim, false, 'back');
  doorway(m, pb, -bodyD / 2, 0.4, PAL.woodWarm);
  // name boards on both sides and the gable ends
  const name = str(o, 'signText', 'STATION');
  sign(pb, name, w - 4, 0.4 + H - 0.7, -bodyD / 2, PAL.paintCream, PAL.ink);
  pb.push([0, 0, 0], [0, Math.PI, 0]);
  sign(pb, name, w - 4, 0.4 + H - 0.7, -bodyD / 2, PAL.paintCream, PAL.ink);
  pb.pop();
  // a bay window for the telegrapher on the platform side
  pb.box([3, 2.4, 1.2], [w * 0.2, 1.9, bodyD / 2 + 0.6], wall);
  pb.box([2.4, 1.2, 0.05], [w * 0.2, 2.2, bodyD / 2 + 1.23], PAL.glassDark);
  m.collider([0, 0.4 + H / 2, 0], [w - 2, H, bodyD], 'wall', 0, big ? 'brick' : 'wood');
  m.collider([0, 0.2, 0], [w, 0.4, d], 'floor', 0, 'stone');
  m.anchor('sign', [0, H, -bodyD / 2 - 0.2]);
  m.anchor('platform', [0, 0.4, d / 2 + 2]);
  m.anchor('chimney_smoke', [w * 0.3, H + 3, 0]);
  void seed;
  return finish(m, pb, { footprint_m: [w, d], storeys: 1, height_m: H + 2.8, type: 'depot', material: 'wood' });
}

function unionStation(o: O): KitModel {
  const w = num(o, 'w', 140), d = num(o, 'd', 40);
  const m = new ModelBuilder('standin_union_station');
  const pb = new PartBuilder();
  const brick = PAL.brickRed, stone = PAL.stoneLight;
  pb.box([w, 16, d * 0.45], [0, 8, -d * 0.275], brick);
  pb.box([w + 1, 1.2, d * 0.45 + 1], [0, 16.6, -d * 0.275], stone);
  // train shed: a long barrel-ish roof behind
  pb.gable([w - 6, 10, d * 0.55], [0, 13 + 5, d * 0.22], PAL.tinRoof, { endColor: PAL.glass });
  pb.box([w - 6, 13, 0.6], [0, 6.5, d / 2 - 0.3], PAL.ironDark);
  windows(pb, w - 10, -d / 2, 3, 4.6, 1.5, PAL.glassDark, stone, true);
  // clock tower at the west end, 48 m
  const tx = -w / 2 + 10;
  pb.box([10, 40, 10], [tx, 20, -d * 0.3], brick);
  pb.box([11, 1.2, 11], [tx, 40.6, -d * 0.3], stone);
  pb.prism(7.2, 8, 4, [tx, 45, -d * 0.3], PAL.slate, { radiusTop: 0.2, phase: Math.PI / 4 });
  for (const [fx, fz, ry] of [[0, -5.06, 0], [0, 5.06, Math.PI], [-5.06, 0, Math.PI / 2], [5.06, 0, -Math.PI / 2]] as [number, number, number][]) {
    pb.push([tx + fx, 34, -d * 0.3 + fz], [0, ry, 0]);
    pb.prism(2.2, 0.1, 12, [0, 0, 0], PAL.chalk, { rot: [Math.PI / 2, 0, 0] });
    pb.box([0.15, 1.6, 0.05], [0, 0.6, -0.08], PAL.ink);
    pb.box([1.2, 0.15, 0.05], [0.5, 0, -0.08], PAL.ink);
    pb.pop();
  }
  sign(pb, 'GRAND TERMINUS UNION STATION', 40, 14.6, -d / 2, PAL.paintCream, PAL.ink);
  doorway(m, pb, -d / 2, 0, PAL.woodDark);
  m.collider([0, 8, -d * 0.275], [w, 16, d * 0.45], 'wall', 0, 'brick');
  m.collider([tx, 20, -d * 0.3], [10, 40, 10], 'wall', 0, 'brick');
  m.anchor('clock', [tx, 34, -d * 0.3 - 5.2]);
  return finish(m, pb, { footprint_m: [w, d], storeys: 4, height_m: 49, type: 'union_station', material: 'brick' });
}

function tower(o: O, kind: 'office' | 'electric' | 'chimney' | 'cathedral' | 'elevator' | 'lighthouse'): KitModel {
  const w = num(o, 'w', 14), d = num(o, 'd', 14), h = num(o, 'height', 40);
  const m = new ModelBuilder(`standin_${kind}`);
  const pb = new PartBuilder();
  const ex = new PartBuilder();
  if (kind === 'office') {
    const c = PAL.stoneLight;
    pb.box([w, h - 3, d], [0, (h - 3) / 2, 0], c);
    pb.box([w + 1, 1, d + 1], [0, h - 2.5, 0], shade(c, -0.2));
    pb.box([w * 0.5, 2.5, d * 0.5], [0, h - 0.75, 0], PAL.slate);
    for (const face of [0, 1, 2, 3]) {
      pb.push([0, 0, 0], [0, (face * Math.PI) / 2, 0]);
      windows(pb, (face % 2 ? d : w) - 2, -(face % 2 ? w : d) / 2, Math.floor((h - 6) / 4), 4, 1.5, PAL.glassDark, shade(c, -0.3));
      pb.pop();
    }
    sign(pb, str(o, 'signText', 'H.T.').slice(0, 24), w, 4.5, -d / 2, PAL.paintNavy, PAL.signGold);
    doorway(m, pb, -d / 2, 0, PAL.woodDark);
  } else if (kind === 'electric') {
    // a tapering lattice-ish tower with a crown of bulbs
    const levels = 6;
    for (let i = 0; i < levels; i++) {
      const r0 = (w / 2) * (1 - i / (levels + 1)), r1 = (w / 2) * (1 - (i + 1) / (levels + 1));
      const y0 = (i * h * 0.85) / levels, hh = (h * 0.85) / levels;
      pb.prism(r0, hh * 0.92, 4, [0, y0 + hh * 0.46, 0], PAL.paintWhite, { radiusTop: r1, phase: Math.PI / 4 });
      pb.box([r1 * 2.6, 0.5, r1 * 2.6], [0, y0 + hh, 0], PAL.brass);
      for (let k = 0; k < 8; k++) ex.box([0.5, 0.5, 0.5], [Math.sin(k) * r1 * 1.3, y0 + hh + 0.5, Math.cos(k) * r1 * 1.3], PAL.lampGlow);
    }
    pb.prism(1.2, h * 0.15, 6, [0, h * 0.925, 0], PAL.brass, { radiusTop: 0.05 });
    m.collider([0, h * 0.4, 0], [w * 0.8, h * 0.8, d * 0.8], 'wall', 0, 'metal');
  } else if (kind === 'chimney') {
    pb.box([w, 2, d], [0, 1, 0], PAL.brickBrown);
    pb.prism(Math.min(w, d) * 0.48, h - 2, 8, [0, 2 + (h - 2) / 2, 0], PAL.brickRed, { radiusTop: Math.min(w, d) * 0.3 });
    pb.prism(Math.min(w, d) * 0.36, 1.2, 8, [0, h - 0.4, 0], PAL.ironDark);
    m.anchor('smoke', [0, h + 0.5, 0]);
  } else if (kind === 'cathedral') {
    const c = PAL.stoneLight;
    pb.box([w * 0.6, 18, d], [0, 9, d * 0.05], c);
    pb.gable([w * 0.6 + 0.8, 8, d + 0.8], [0, 22, d * 0.05], PAL.slate, { rot: [0, Math.PI / 2, 0], endColor: c });
    pb.box([w * 0.95, 12, d * 0.25], [0, 6, d * 0.1], shade(c, -0.08)); // transept
    // west front tower and spire
    pb.box([w * 0.36, 34, w * 0.36], [0, 17, -d / 2 + w * 0.18], c);
    pb.prism(w * 0.26, h - 34, 8, [0, 34 + (h - 34) / 2, -d / 2 + w * 0.18], PAL.slate, { radiusTop: 0.1 });
    // rose window
    pb.prism(2.6, 0.1, 12, [0, 13, -d / 2 + w * 0.18 - w * 0.18 - 0.06], PAL.glassDark, { rot: [Math.PI / 2, 0, 0] });
    doorway(m, pb, -d / 2, 0, PAL.woodDark);
    m.collider([0, 9, d * 0.05], [w * 0.6, 18, d], 'wall', 0, 'stone');
    m.collider([0, 17, -d / 2 + w * 0.18], [w * 0.36, 34, w * 0.36], 'wall', 0, 'stone');
    m.anchor('bell', [0, 30, -d / 2 + w * 0.18]);
  } else if (kind === 'elevator') {
    for (let i = 0; i < 4; i++) pb.prism(w * 0.14, h * 0.75, 8, [-w * 0.3 + i * w * 0.2, h * 0.375, d * 0.1], PAL.stoneLight);
    pb.box([w * 0.35, h, d * 0.5], [w * 0.2, h / 2, -d * 0.2], PAL.woodWeathered);
    pb.gable([w * 0.4, 3, d * 0.55], [w * 0.2, h + 1.5, -d * 0.2], PAL.tinRoof);
    drawText(pb, 'GRAIN', { height: 2.2, center: [w * 0.2, h - 4, -d * 0.45 - 0.05], color: PAL.paintCream });
    m.collider([0, h / 2, 0], [w, h, d], 'wall', 0, 'wood');
  } else {
    pb.prism(w * 0.45, h * 0.85, 8, [0, h * 0.425, 0], PAL.paintWhite, { radiusTop: w * 0.3 });
    pb.box([w * 0.8, 0.5, w * 0.8], [0, h * 0.85, 0], PAL.ironDark);
    ex.prism(w * 0.25, h * 0.1, 8, [0, h * 0.9, 0], PAL.lampGlow);
    pb.prism(w * 0.3, h * 0.05, 8, [0, h * 0.975, 0], PAL.paintRed, { radiusTop: 0.05 });
  }
  if (kind !== 'electric' && kind !== 'cathedral' && kind !== 'elevator') m.collider([0, h / 2, 0], [w * 0.8, h, d * 0.8], 'wall', 0, kind === 'office' ? 'stone' : 'brick');
  return finish(m, pb, { footprint_m: [w, d], storeys: Math.round(h / 4), height_m: h, type: kind, material: 'stone' }, [ex]);
}

function shed(o: O, kind: 'engine' | 'shed' | 'glasshouse' | 'tipple' | 'still' | 'roundhouse'): KitModel {
  const w = num(o, 'w', 12), d = num(o, 'd', 20);
  const m = new ModelBuilder(`standin_${kind}`);
  const pb = new PartBuilder();
  if (kind === 'roundhouse') {
    // 24 stalls in an arc round a turntable
    const R = Math.min(w, d) / 2, inner = R * 0.45;
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.15 + (i / (n - 1)) * Math.PI * 1.2;
      const x = Math.sin(a) * (inner + R) / 2, z = Math.cos(a) * (inner + R) / 2;
      pb.push([x, 0, z], [0, a, 0]);
      pb.box([(R - inner) * 0.5, 9, R - inner], [0, 4.5, 0], PAL.brickRed);
      pb.box([(R - inner) * 0.5 + 0.5, 0.6, R - inner + 0.5], [0, 9.3, 0], PAL.tinRoof);
      pb.box([3.6, 5.5, 0.1], [0, 2.75, -(R - inner) / 2 - 0.05], PAL.woodDark);
      pb.pop();
      m.collider([x, 4.5, z], [(R - inner) * 0.5, 9, R - inner], 'wall', a, 'brick');
    }
    pb.prism(15, 0.6, 12, [0, 0.3, 0], PAL.ironDark);
    pb.box([30, 0.8, 3], [0, 0.6, 0], PAL.iron);
    return finish(m, pb, { footprint_m: [w, d], storeys: 1, height_m: 10, type: 'roundhouse', material: 'brick' });
  }
  if (kind === 'still') {
    pb.box([3, 2.4, 3], [-1.5, 1.2, 0], PAL.woodWeathered);
    pb.gable([3.4, 1.2, 3.4], [-1.5, 3, 0], PAL.tinRoof);
    pb.prism(0.8, 1.4, 8, [1.2, 0.9, 0], PAL.copper, { radiusTop: 0.4 });
    pb.prism(0.15, 1.6, 6, [1.2, 2.4, 0], PAL.copper);
    pb.box([1.6, 0.15, 0.15], [0.4, 3.1, 0], PAL.copper);
    for (let i = 0; i < 5; i++) pb.prism(0.25, 0.7, 6, [2 + (i % 3) * 0.5, 0.35, 1 + Math.floor(i / 3) * 0.5], PAL.chalk);
    m.collider([0, 1.2, 0], [w * 0.8, 2.4, d * 0.6], 'cover_high', 0, 'wood');
    m.anchor('chimney_smoke', [1.2, 3.4, 0]);
    return finish(m, pb, { footprint_m: [w, d], storeys: 1, height_m: 3.6, type: 'still', material: 'wood' });
  }
  const glass = kind === 'glasshouse';
  const H = kind === 'engine' ? 8 : kind === 'tipple' ? 14 : glass ? 3.4 : 3.6;
  const wall = glass ? PAL.paintWhite : kind === 'engine' ? PAL.brickRed : kind === 'tipple' ? PAL.woodWeathered : PAL.woodHoney;
  pb.box([w, H, d], [0, H / 2, 0], glass ? PAL.glass : wall);
  if (glass) for (let i = 0; i <= Math.floor(d / 2); i++) pb.box([w + 0.1, 0.12, 0.12], [0, H * 0.5, -d / 2 + i * 2], PAL.paintWhite);
  pb.gable([w + 0.6, Math.min(4, w * 0.4), d + 0.6], [0, H + Math.min(4, w * 0.4) / 2, 0], glass ? PAL.glass : kind === 'engine' ? PAL.slate : PAL.tinRoof, { rot: [0, Math.PI / 2, 0], endColor: wall });
  if (kind === 'engine') {
    pb.box([4.4, 6, 0.1], [0, 3, -d / 2 - 0.05], PAL.woodDark);
    for (let i = 0; i < 3; i++) pb.prism(0.5, 2.2, 6, [-w / 4 + i * (w / 4), H + 4, d * 0.1], PAL.ironDark);
    m.anchor('chimney_smoke', [0, H + 5.5, 0]);
  }
  if (kind === 'tipple') pb.box([w * 0.6, 4, d * 0.5], [0, H + 4, 0], PAL.woodWeathered);
  const sig = str(o, 'signText', '');
  if (sig) sign(pb, sig, w, Math.min(H - 0.7, 3), -d / 2);
  doorway(m, pb, -d / 2, 0, PAL.woodWarm);
  m.collider([0, H / 2, 0], [w, H, d], 'wall', 0, glass ? 'glass' : kind === 'engine' ? 'brick' : 'wood');
  return finish(m, pb, { footprint_m: [w, d], storeys: 1, height_m: H + 3, type: kind, material: 'wood' });
}

function waterTower(): KitModel {
  const m = new ModelBuilder('standin_water_tower');
  const pb = new PartBuilder();
  for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) pb.box([0.35, 6.5, 0.35], [x!, 3.25, z!], PAL.woodWeathered);
  pb.box([4.4, 0.25, 0.2], [0, 3.2, -1.8], PAL.woodWeathered);
  pb.box([4.4, 0.25, 0.2], [0, 3.2, 1.8], PAL.woodWeathered);
  pb.prism(2.8, 4.2, 10, [0, 8.6, 0], PAL.woodHoney);
  for (const y of [7.0, 8.6, 10.2]) pb.prism(2.86, 0.14, 10, [0, y, 0], PAL.iron);
  pb.prism(3.1, 1.4, 10, [0, 11.4, 0], PAL.shingle, { radiusTop: 0.2 });
  pb.box([0.4, 0.4, 3.2], [0, 7.2, -3.6], PAL.iron);
  m.collider([0, 3.25, 0], [4, 6.5, 4], 'cover_high', 0, 'wood');
  m.collider([0, 8.6, 0], [5.6, 4.2, 5.6], 'wall', 0, 'wood');
  m.anchor('spout', [0, 7.2, -5.2]);
  return finish(m, pb, { footprint_m: [7, 7], storeys: 3, height_m: 12, type: 'water_tower', material: 'wood' });
}

/** A low deck: station platforms, docks, piers. `drop` is how far the deck sits above its lowest ground. */
function deck(o: O, kind: 'platform' | 'dock' | 'bridge'): KitModel {
  const isBridge = kind === 'bridge';
  const L = kind === 'platform' ? num(o, 'length', 40) : num(o, isBridge ? 'd' : 'd', 30);
  const W = kind === 'platform' ? num(o, 'depth', 4.5) : num(o, 'w', 6);
  const drop = num(o, 'drop', kind === 'platform' ? 0.6 : 2.5);
  const m = new ModelBuilder(`standin_${kind}`);
  const pb = new PartBuilder();
  // platform: length along X; dock/bridge: length along Z
  const sx = kind === 'platform' ? L : W, sz = kind === 'platform' ? W : L;
  const top = kind === 'platform' ? 0.05 : 0.6;
  const deckC = kind === 'platform' ? PAL.woodWeathered : isBridge ? PAL.iron : PAL.woodHoney;
  pb.box([sx, 0.3, sz], [0, top - 0.15, 0], deckC);
  if (kind === 'platform') {
    pb.box([sx, drop, sz - 0.2], [0, top - 0.3 - drop / 2, 0.1], PAL.stoneGrey);
    pb.box([sx, 0.08, 0.3], [0, top + 0.04, sz / 2 - 0.15], PAL.paintCream); // edge line
  } else {
    const n = Math.max(2, Math.floor(L / (isBridge ? 30 : 4)));
    for (let i = 0; i <= n; i++) {
      const z = -sz / 2 + (sz * i) / n;
      for (const x of [-sx / 2 + 0.3, sx / 2 - 0.3]) pb.box([isBridge ? 2 : 0.3, drop + 1.5, isBridge ? 2 : 0.3], [x, top - 0.3 - (drop + 1.5) / 2, z], isBridge ? PAL.stoneGrey : PAL.woodDark);
    }
    for (const x of [-sx / 2 + 0.1, sx / 2 - 0.1]) pb.box([0.12, 1.0, sz], [x, top + 0.5, 0], isBridge ? PAL.gold : PAL.woodWeathered);
    if (isBridge) for (let i = 0; i < Math.floor(L / 20); i++) pb.box([sx, 3, 0.3], [0, top + 1.5, -sz / 2 + 10 + i * 20], PAL.ironDark);
  }
  m.collider([0, top - 0.15, 0], [sx, 0.3, sz], 'floor', 0, isBridge ? 'metal' : 'wood');
  if (kind !== 'platform') for (const x of [-sx / 2 + 0.1, sx / 2 - 0.1]) m.collider([x, top + 0.5, 0], [0.15, 1.0, sz], 'cover_low', 0, isBridge ? 'metal' : 'wood');
  return finish(m, pb, { footprint_m: [sx, sz], storeys: 0, height_m: 1.5, type: kind, material: 'wood' });
}

function pens(o: O): KitModel {
  const w = num(o, 'w', 60), d = num(o, 'd', 40);
  const m = new ModelBuilder('standin_pens');
  const pb = new PartBuilder();
  const rail = PAL.woodWeathered;
  const nx = Math.max(1, Math.round(w / 15)), nz = Math.max(1, Math.round(d / 12));
  const line = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const a = Math.atan2(x1 - x0, z1 - z0);
    pb.push([(x0 + x1) / 2, 0, (z0 + z1) / 2], [0, a, 0]);
    for (const y of [0.5, 0.95, 1.4]) pb.box([0.08, 0.14, L], [0, y, 0], rail);
    for (let i = 0; i <= Math.floor(L / 3); i++) pb.box([0.16, 1.6, 0.16], [0, 0.8, -L / 2 + i * 3], PAL.woodDark);
    pb.pop();
    m.collider([(x0 + x1) / 2, 0.8, (z0 + z1) / 2], [0.2, 1.6, L], 'cover_low', a, 'wood');
  };
  for (let i = 0; i <= nx; i++) line(-w / 2 + (w * i) / nx, -d / 2, -w / 2 + (w * i) / nx, d / 2);
  for (let j = 0; j <= nz; j++) { const z = -d / 2 + (d * j) / nz; line(-w / 2, z, -w / 2 + w * 0.45, z); line(-w / 2 + w * 0.55, z, w / 2, z); }
  // a loading chute and a sign
  pb.box([2, 1.2, 6], [w / 2 - 3, 0.6, -d / 2 - 2], PAL.woodWarm);
  const sg = str(o, 'signText', '');
  if (sg) {
    pb.box([0.2, 3, 0.2], [-2, 1.5, -d / 2 - 1], PAL.woodDark); pb.box([0.2, 3, 0.2], [2, 1.5, -d / 2 - 1], PAL.woodDark);
    pb.box([5, 0.9, 0.1], [0, 2.6, -d / 2 - 1.1], PAL.paintCream);
    drawText(pb, sg, { height: 0.5, center: [0, 2.6, -d / 2 - 1.17], color: PAL.signRed, maxWidth: 4.6 });
  }
  m.anchor('door', [0, 0, -d / 2 - 0.6]);
  return finish(m, pb, { footprint_m: [w, d], storeys: 0, height_m: 1.6, type: 'pens', material: 'wood' });
}

function small(kind: string, o: O): KitModel {
  const m = new ModelBuilder(`standin_${kind}`);
  const pb = new PartBuilder();
  if (kind === 'palisade') {
    const L = num(o, 'length', 8);
    for (let i = 0; i < Math.round(L / 0.4); i++) pb.prism(0.2, 4.4, 5, [-L / 2 + 0.2 + i * 0.4, 2.2, 0], PAL.woodWarm, { radiusTop: 0.02 + (i % 2) * 0.05 });
    pb.box([L, 0.2, 0.2], [0, 3.2, 0.2], PAL.woodDark);
    m.collider([0, 2.2, 0], [L, 4.4, 0.45], 'wall', 0, 'wood');
  } else if (kind === 'blockhouse') {
    pb.box([7, 4, 7], [0, 2, 0], PAL.woodWarm);
    pb.box([8.5, 3.2, 8.5], [0, 5.6, 0], PAL.woodHoney);
    pb.prism(6.6, 2.6, 4, [0, 8.5, 0], PAL.shingle, { radiusTop: 0.2, phase: Math.PI / 4 });
    for (let i = 0; i < 4; i++) { pb.push([0, 0, 0], [0, (i * Math.PI) / 2, 0]); pb.box([0.6, 0.3, 0.1], [0, 5.8, -4.3], PAL.ink); pb.pop(); }
    m.collider([0, 2, 0], [7, 4, 7], 'wall', 0, 'wood'); m.collider([0, 5.6, 0], [8.5, 3.2, 8.5], 'wall', 0, 'wood');
  } else if (kind === 'hedge') {
    const L = num(o, 'length', 10);
    pb.box([1.6, 1.6, L], [0, 0.8, 0], 0x4f7d4a);
    pb.box([1.2, 0.3, L - 0.4], [0, 1.75, 0], 0x5c9e3c);
    m.collider([0, 0.8, 0], [1.6, 1.6, L], 'cover_low', 0, 'straw');
  } else if (kind === 'fountain') {
    pb.prism(3, 0.7, 12, [0, 0.35, 0], PAL.stoneLight);
    pb.prism(2.6, 0.1, 12, [0, 0.66, 0], PAL.glass);
    pb.prism(0.5, 2.2, 8, [0, 1.6, 0], PAL.stoneLight);
    pb.prism(1.2, 0.3, 8, [0, 2.8, 0], PAL.stoneLight);
    m.collider([0, 0.35, 0], [6, 0.7, 6], 'cover_low', 0, 'stone');
  } else if (kind === 'gazebo' || kind === 'kiosk' || kind === 'bandstand') {
    const r = kind === 'kiosk' ? 1.8 : 4;
    pb.prism(r, 0.5, 8, [0, 0.25, 0], PAL.stoneLight);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; pb.box([0.2, 3, 0.2], [Math.sin(a) * r * 0.9, 2, Math.cos(a) * r * 0.9], PAL.paintWhite); }
    pb.prism(r * 1.15, 2, 8, [0, 4.4, 0], kind === 'kiosk' ? PAL.paintRed : PAL.paintTeal, { radiusTop: 0.2 });
    m.collider([0, 0.25, 0], [r * 2, 0.5, r * 2], 'floor', 0, 'wood');
  } else {
    // 'yard': nothing but a flagpole
    pb.prism(0.1, 9, 6, [0, 4.5, 0], PAL.paintWhite);
    pb.box([1.6, 1, 0.02], [0.8, 8.4, 0], PAL.paintRed);
  }
  return finish(m, pb, { footprint_m: [num(o, 'w', 4), num(o, 'd', 4)], type: kind, material: 'wood' });
}

function wheel(o: O): KitModel {
  const R = num(o, 'height', 70) / 2 - 2;
  const m = new ModelBuilder('standin_wheel');
  const pb = new PartBuilder();
  const hub: Vec3 = [0, R + 4, 0];
  for (const zz of [-3, 3]) {
    pb.push([hub[0], hub[1], zz], [0, 0, 0]);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2;
      const x0 = Math.sin(a) * R, y0 = Math.cos(a) * R, x1 = Math.sin(b) * R, y1 = Math.cos(b) * R;
      const L = Math.hypot(x1 - x0, y1 - y0);
      pb.box([L, 0.6, 0.6], [(x0 + x1) / 2, (y0 + y1) / 2, 0], PAL.paintWhite, { rot: [0, 0, -Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2 - Math.PI / 2] });
      if (i % 2 === 0) pb.box([0.3, R, 0.3], [Math.sin(a) * R / 2, Math.cos(a) * R / 2, 0], PAL.iron, { rot: [0, 0, -a] });
    }
    pb.pop();
  }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pb.box([2.4, 2.2, 3.4], [Math.sin(a) * R, hub[1] + Math.cos(a) * R - 2, 0], i % 2 ? PAL.paintRed : PAL.paintMustard); }
  // A-frame legs
  for (const zz of [-4, 4]) for (const s of [-1, 1]) pb.box([1, R + 6, 1], [s * R * 0.28, (R + 4) / 2, zz], PAL.ironDark, { rot: [0, 0, s * 0.3] });
  pb.prism(1.6, 9, 8, hub, PAL.brass, { rot: [Math.PI / 2, 0, 0] });
  pb.box([22, 3, 12], [0, 1.5, 0], PAL.paintWhite);
  m.collider([0, 1.5, 0], [22, 3, 12], 'wall', 0, 'wood');
  return finish(m, pb, { footprint_m: [num(o, 'w', 74), num(o, 'd', 16)], height_m: 2 * R + 4, type: 'wheel', material: 'metal' });
}

function domeHall(o: O): KitModel {
  const w = num(o, 'w', 120), d = num(o, 'd', 70), h = num(o, 'height', 45);
  const m = new ModelBuilder('standin_dome_hall');
  const pb = new PartBuilder();
  const c = PAL.paintWhite;
  pb.box([w, 16, d], [0, 8, 0], c);
  pb.box([w + 1, 1.4, d + 1], [0, 16.7, 0], PAL.stoneLight);
  pb.prism(d * 0.32, 8, 12, [0, 21, 0], c);
  pb.prism(d * 0.34, h - 25, 12, [0, 25 + (h - 25) * 0.4, 0], PAL.brass, { radiusTop: d * 0.05 });
  for (let i = 0; i < 8; i++) pb.prism(0.8, 14, 8, [-w / 3 + (i * w) / 10.5, 7, -d / 2 - 2], c);
  windows(pb, w - 4, -d / 2, 2, 7, 1, PAL.glassDark, PAL.stoneLight, true);
  doorway(m, pb, -d / 2, 0, PAL.woodDark);
  m.collider([0, 8, 0], [w, 16, d], 'wall', 0, 'stone');
  return finish(m, pb, { footprint_m: [w, d], height_m: h, type: 'hall', material: 'stone' });
}

/** Build a stand-in by shape name ('standin:<shape>'). */
export function buildStandin(shape: string, options: O = {}, seed = 1): KitModel {
  switch (shape) {
    case 'depot': return depot(options, seed);
    case 'depot_city': return depot({ ...options, w: num(options, 'w', 60), d: num(options, 'd', 24) }, seed, true);
    case 'union_station': return unionStation(options);
    case 'platform': return deck(options, 'platform');
    case 'dock': return deck(options, 'dock');
    case 'bridge': return deck(options, 'bridge');
    case 'water_tower': return waterTower();
    case 'engine_shed': return shed(options, 'engine');
    case 'shed': return shed(options, 'shed');
    case 'glasshouse': return shed(options, 'glasshouse');
    case 'tipple': return shed(options, 'tipple');
    case 'still': return shed(options, 'still');
    case 'roundhouse': return shed(options, 'roundhouse');
    case 'pens': return pens(options);
    case 'office_tower': return tower(options, 'office');
    case 'electric_tower': return tower(options, 'electric');
    case 'chimney': return tower(options, 'chimney');
    case 'cathedral': return tower(options, 'cathedral');
    case 'grain_elevator': return tower(options, 'elevator');
    case 'lighthouse': return tower(options, 'lighthouse');
    case 'wheel': return wheel(options);
    case 'dome_hall': return domeHall(options);
    case 'palisade': case 'blockhouse': case 'hedge': case 'fountain': case 'gazebo': case 'kiosk': case 'bandstand': case 'yard': return small(shape, options);
    default: return boxBuilding(options, seed);
  }
}
