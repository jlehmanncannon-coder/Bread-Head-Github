import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { win } from './house';
import { Bld, barrel, beam, crate, deck, door, fence, ladder, shedRoof, shell, steps, table } from './lib';
import type { Opening } from './lib';
import { rock } from './mine';

const CAT = 'building/rural/desert';
const ADOBES = [PAL.adobe, shade(PAL.adobe, 0.08), shade(PAL.adobe, -0.06), PAL.plaster] as const;

/** Flat adobe roof: slab, parapet, vigas poking out of the front and back, canales. */
function flatRoof(B: Bld, w: number, d: number, y: number, wall: number, o: { parapet?: number; vigas?: boolean; canales?: boolean } = {}): void {
  const p = o.parapet ?? 0.45;
  const t = 0.3;
  B.box([w, 0.25, d], [0, y + 0.125, 0], shade(wall, -0.08), 'roof', undefined, 'adobe');
  for (const s of [-1, 1]) {
    B.b.box([w, p, t], [0, y + 0.25 + p / 2, s * (d / 2 - t / 2)], wall);
    B.b.box([t, p, d - 2 * t], [s * (w / 2 - t / 2), y + 0.25 + p / 2, 0], wall);
  }
  B.col([0, y + 0.25 + p / 2, -d / 2 + t / 2], [w, p, t], 'cover_low', undefined, 'adobe');
  B.col([0, y + 0.25 + p / 2, d / 2 - t / 2], [w, p, t], 'cover_low', undefined, 'adobe');
  if (o.vigas !== false) {
    const n = Math.max(2, Math.round(w / 1.1));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (w * (i + 0.5)) / n;
      B.b.prism(0.1, 0.5, 6, [x, y - 0.12, -d / 2 - 0.2], PAL.woodWarm, { rot: [Math.PI / 2, 0, 0], capColor: PAL.woodPale });
    }
  }
  if (o.canales !== false) {
    for (const x of [-w / 3, w / 3]) B.b.box([0.18, 0.14, 0.7], [x, y + 0.3, d / 2 + 0.3], PAL.woodWeathered);
  }
}

/** A string of red chillies hanging from y down 0.8 m. */
function ristra(pb: PartBuilder, x: number, y: number, z: number): void {
  for (let i = 0; i < 6; i++) pb.box([0.12, 0.12, 0.1], [x + (i % 2 ? 0.03 : -0.03), y - i * 0.13, z], i % 3 ? PAL.signRed : PAL.paintRed);
}

/** Ramada: posts with a roof of latillas (thin poles) for shade. */
function ramada(B: Bld, cx: number, cz: number, w: number, d: number, h: number): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.post(cx + sx * (w / 2 - 0.1), cz + sz * (d / 2 - 0.1), 0, h, 0.16, PAL.woodWeathered, 'prop');
  for (const sz of [-1, 1]) B.b.box([w + 0.3, 0.16, 0.16], [cx, h + 0.08, cz + sz * (d / 2 - 0.1)], PAL.woodWarm);
  const n = Math.round(w / 0.3);
  for (let i = 0; i < n; i++) B.b.box([0.08, 0.08, d + 0.3], [cx - w / 2 + (i + 0.5) * (w / n), h + 0.2, cz], i % 2 ? PAL.woodPale : PAL.woodHoney);
  B.col([cx, h + 0.15, cz], [w, 0.25, d], 'roof', undefined, 'wood');
}

interface AdobeOpts {
  w: number;
  d: number;
  doorOpen: number;
}

// ------------------------------------------------------------------ adobe house

const adobeHouse: KitEntry<AdobeOpts> = {
  id: 'rural_adobe_house',
  name: 'Adobe house',
  category: CAT,
  tags: ['desert', 'scorch', 'adobe', 'enterable'],
  variants: [{ id: 'big', name: 'Bigger', options: { w: 9, d: 6 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_adobe_house', seed);
    const rng = B.rng;
    const w = options.w ?? 7;
    const d = options.d ?? 5;
    const H = 2.8;
    const t = 0.4;
    const wall = rng.pick(ADOBES);
    const trim = rng.pick([PAL.paintBlue, PAL.paintTeal, PAL.paintGreen, PAL.woodWarm]);
    B.box([w - 2 * t, 0.05, d - 2 * t], [0, 0.025, 0], PAL.brickBrown, 'floor');
    shell(B, {
      w,
      d,
      h: H,
      t,
      color: wall,
      siding: 'plain',
      frame: trim,
      glass: PAL.glassDark,
      openings: [{ side: 'front', at: -w * 0.12, w: 1.0, h: 2.1, kind: 'door' }, win('front', w * 0.28, 1.0, 0.7, 0.8), win('left', 0, 1.0, 0.6, 0.7), win('back', 0, 1.1, 0.6, 0.6)],
    });
    // a darker skirt where the rain splashes
    for (const [sx, sz, ww, dd] of [
      [0, -d / 2 - 0.01, w + 0.02, 0.02],
      [-w / 2 - 0.01, 0, 0.02, d],
      [w / 2 + 0.01, 0, 0.02, d],
    ] as const)
      B.b.box([ww, 0.35, dd], [sx, 0.175, sz], shade(wall, -0.15));
    flatRoof(B, w, d, H, wall);
    door(B, { w, d, t, at: -w * 0.12, y0: 0, color: trim, style: 'plank', open: options.doorOpen ?? 0 });
    ristra(B.b, -w * 0.12 + 0.7, 2.2, -d / 2 - 0.08);
    // ramada over the door, horno oven, water olla
    ramada(B, -w * 0.12, -d / 2 - 1.3, 3.0, 2.4, 2.3);
    const hx = w / 2 + 1.0;
    B.b.prism(0.75, 0.9, 8, [hx, 0.45, d / 4], PAL.adobe, { radiusTop: 0.5 });
    B.b.prism(0.5, 0.35, 8, [hx, 1.07, d / 4], PAL.adobe, { radiusTop: 0.15 });
    B.b.box([0.36, 0.36, 0.05], [hx, 0.4, d / 4 - 0.72], PAL.ink);
    B.col([hx, 0.6, d / 4], [1.4, 1.2, 1.4], 'cover_low', undefined, 'adobe');
    B.b.prism(0.22, 0.45, 8, [w * 0.28 - 0.8, 0.22, -d / 2 - 0.35], PAL.brickRed, { radiusTop: 0.12 });
    table(B, w * 0.1, 0.3, 0.05, 1.1, 0.7);
    B.anchor('door', [-w * 0.12, 0, -d / 2 - 0.7]);
    B.anchor('interior', [0, 0.05, 0]);
    B.anchor('roof', [w * 0.2, H + 0.25, 0]);
    ladder(B, w / 2 + 0.15, -d / 4, 0, H + 0.9, PAL.woodWeathered, true);
    return B.finish({ footprint_m: [w + 2, d + 2.6], storeys: 1, type: 'adobe_house', region_style: 'scorch', enterable: true, material: 'adobe', roof_walkable: true });
  },
};

// ------------------------------------------------------------------ rest house (way station, rooms not trade)

const restHouse: KitEntry<AdobeOpts & { rooms: number }> = {
  id: 'rural_adobe_rest_house',
  name: 'Adobe rest house (way station)',
  category: CAT,
  tags: ['desert', 'scorch', 'adobe', 'rest', 'enterable'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_adobe_rest_house', seed);
    const rng = B.rng;
    const rooms = Math.max(2, Math.min(5, Math.round(options.rooms ?? 3)));
    const roomW = 3.4;
    const hallW = 5;
    const w = hallW + rooms * roomW;
    const d = 6;
    const H = 3.0;
    const t = 0.45;
    const wall = rng.pick(ADOBES);
    const trim = rng.pick([PAL.paintTeal, PAL.paintBlue, PAL.paintRed]);
    B.box([w - 2 * t, 0.05, d - 2 * t], [0, 0.025, 0], PAL.brickBrown, 'floor');
    const x0 = -w / 2;
    const openings: Opening[] = [{ side: 'front', at: x0 + hallW / 2, w: 1.4, h: 2.3, kind: 'door' }, win('front', x0 + 1.0, 1.0, 0.8, 0.9)];
    for (let i = 0; i < rooms; i++) {
      const cx = x0 + hallW + roomW * (i + 0.5);
      openings.push({ side: 'front', at: cx - 0.6, w: 0.9, h: 2.1, kind: 'door' });
      openings.push(win('front', cx + 0.8, 1.1, 0.6, 0.7));
      openings.push(win('back', cx, 1.2, 0.5, 0.5));
    }
    openings.push(win('left', 0, 1.0, 0.8, 0.9));
    shell(B, { w, d, h: H, t, color: wall, siding: 'plain', frame: trim, openings });
    flatRoof(B, w, d, H, wall);
    // main hall double door, room doors
    const open = options.doorOpen ?? 0;
    door(B, { name: 'door_l', w, d, t, at: x0 + hallW / 2 - 0.35, y0: 0, dw: 0.7, dh: 2.3, color: trim, style: 'panel', hinge: 'min', open, noCollider: true });
    door(B, { name: 'door_r', w, d, t, at: x0 + hallW / 2 + 0.35, y0: 0, dw: 0.7, dh: 2.3, color: trim, style: 'panel', hinge: 'max', open, noCollider: true });
    B.col([x0 + hallW / 2, 1.15, -d / 2 + t / 2], [1.4, 2.3, t], 'door', undefined, 'wood');
    for (let i = 0; i < rooms; i++) {
      const cx = x0 + hallW + roomW * (i + 0.5);
      door(B, { name: `room_door_${i + 1}`, w, d, t, at: cx - 0.6, y0: 0, dw: 0.9, color: shade(trim, -0.15), open });
      B.anchor(`room_${i + 1}`, [cx, 0.05, 0.4]);
      B.anchor(`room_${i + 1}_door`, [cx - 0.6, 0, -d / 2 - 2.0]);
      B.doorMeta(`room_${i + 1}_door`, 0.9, 'room');
      // interior partition
      if (i >= 0) B.box([0.3, H, d - 2 * t], [x0 + hallW + roomW * i, H / 2, 0], wall, 'wall', undefined, 'adobe');
      B.b.box([0.9, 0.4, 1.9], [cx + 0.9, 0.3, d / 2 - t - 1.0], PAL.woodDark);
      B.b.box([0.85, 0.1, 1.5], [cx + 0.9, 0.52, d / 2 - t - 0.85], rng.pick([PAL.paintRed, PAL.paintBlue, PAL.cloth]));
      // room number painted by the door
      drawText(B.b, String(i + 1), { height: 0.22, center: [cx - 0.6, 2.4, -d / 2 - 0.006], color: PAL.ink });
    }
    // portal (colonnade) along the front: posts with corbels and a latilla roof
    const pz = -d / 2 - 1.4;
    const np = Math.round(w / 2.4) + 1;
    for (let i = 0; i < np; i++) {
      const x = x0 + 0.2 + ((w - 0.4) * i) / (np - 1);
      B.post(x, pz, 0, 2.5, 0.2, PAL.woodWarm, 'prop');
      B.b.box([0.7, 0.14, 0.22], [x, 2.43, pz], PAL.woodDark);
    }
    B.b.box([w, 0.2, 0.24], [0, 2.6, pz], PAL.woodWarm);
    B.b.box([w, 0.1, 1.6], [0, 2.75, pz + 0.65], PAL.woodHoney);
    B.col([0, 2.7, pz + 0.65], [w, 0.3, 1.6], 'roof', undefined, 'wood');
    B.b.box([w, 0.08, 1.6], [0, 0.04, pz + 0.65], PAL.brickRed);
    // hall: long table, a hearth; sign; well and hitch out front
    table(B, x0 + hallW / 2, 0.6, 0.05, 2.6, 0.9);
    B.box([1.4, 1.2, 0.6], [x0 + hallW / 2, 0.6, d / 2 - t - 0.3], PAL.plaster, 'prop', undefined, 'adobe');
    B.b.box([0.8, 0.6, 0.04], [x0 + hallW / 2, 0.45, d / 2 - t - 0.62], PAL.coal);
    B.b.box([4.0, 0.6, 0.06], [x0 + hallW / 2 + 0.6, H - 0.35, -d / 2 - 0.04], PAL.paintCream);
    drawText(B.b, 'BEDS - BATHS - SHADE', { height: 0.24, center: [x0 + hallW / 2 + 0.6, H - 0.35, -d / 2 - 0.075], color: PAL.ink, maxWidth: 3.8 });
    const wx = w / 2 + 2.0;
    const wz = -d / 2 - 2.6;
    B.b.prism(0.8, 0.8, 8, [wx, 0.4, wz], PAL.stoneLight, { capColor: PAL.ink });
    for (const s of [-1, 1]) B.b.box([0.1, 1.6, 0.1], [wx + s * 0.6, 1.2, wz], PAL.woodDark);
    B.b.box([1.4, 0.1, 0.1], [wx, 2.0, wz], PAL.woodDark);
    B.b.prism(0.14, 0.22, 6, [wx, 1.5, wz], PAL.woodWarm);
    B.col([wx, 0.4, wz], [1.5, 0.8, 1.5], 'cover_low', undefined, 'stone');
    B.anchor('well', [wx, 0, wz - 1.0]);
    B.anchor('door', [x0 + hallW / 2, 0, -d / 2 - 2.0]);
    B.anchor('interior', [x0 + hallW / 2, 0.05, 0]);
    return B.finish({ footprint_m: [w + 3.4, d + 4.4], storeys: 1, type: 'rest_house', region_style: 'scorch', enterable: true, material: 'adobe', rooms });
  },
};

// ------------------------------------------------------------------ mission chapel

const missionChapel: KitEntry<AdobeOpts & { bellSwing: number }> = {
  id: 'rural_mission_chapel',
  name: 'Mission chapel with bell',
  category: CAT,
  tags: ['desert', 'scorch', 'adobe', 'chapel', 'landmark', 'enterable'],
  variants: [{ id: 'ringing', name: 'Bell swinging', options: { bellSwing: 0.6, doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_mission_chapel', seed);
    const rng = B.rng;
    const w = options.w ?? 7;
    const d = options.d ?? 13;
    const H = 5.2;
    const t = 0.6;
    const wall = rng.pick([PAL.plaster, PAL.adobe, PAL.paintCream]);
    B.box([w - 2 * t, 0.06, d - 2 * t], [0, 0.03, 0], PAL.brickRed, 'floor');
    shell(B, {
      w,
      d,
      h: H,
      t,
      color: wall,
      siding: 'plain',
      frame: PAL.woodDark,
      glass: PAL.glassDark,
      openings: [{ side: 'front', at: 0, w: 1.8, h: 2.9, kind: 'door' }, win('left', -d * 0.2, 2.6, 0.6, 1.3), win('left', d * 0.2, 2.6, 0.6, 1.3), win('right', -d * 0.2, 2.6, 0.6, 1.3), win('right', d * 0.2, 2.6, 0.6, 1.3)],
    });
    // low-pitched timber roof behind a parapet
    flatRoof(B, w, d, H, wall, { parapet: 0.5, vigas: false });
    // buttresses at the corners and along the sides
    for (const sx of [-1, 1]) {
      for (const z of [-d / 2 + 0.6, 0, d / 2 - 0.6]) {
        B.b.wedge([0.9, H * 0.7, 0.9], [sx * (w / 2 + 0.45), H * 0.35, z], shade(wall, -0.05), { rot: [0, sx * Math.PI / 2, 0] });
        B.col([sx * (w / 2 + 0.3), H * 0.25, z], [0.6, H * 0.5, 0.9], 'cover_high', undefined, 'adobe');
      }
    }
    // the bell gable (espadaña): a stepped wall above the front with an opening for the bell
    const fz = -d / 2 + t / 2;
    const gy = H + 0.25;
    B.box([w, 1.3, t], [0, gy + 0.65, fz], wall, 'wall', undefined, 'adobe');
    B.box([w * 0.62, 1.2, t], [0, gy + 1.9, fz], wall, 'wall', undefined, 'adobe');
    for (const s of [-1, 1]) B.box([0.55, 1.5, t], [s * 0.85, gy + 3.25, fz], wall, 'wall', undefined, 'adobe');
    B.box([2.25, 0.5, t], [0, gy + 4.25, fz], wall, 'wall', undefined, 'adobe');
    B.b.prism(0.6, t, 8, [0, gy + 4.45, fz], wall, { rot: [Math.PI / 2, 0, 0] });
    // cross on top
    B.b.box([0.1, 0.9, 0.1], [0, gy + 5.4, fz], PAL.woodDark);
    B.b.box([0.5, 0.1, 0.1], [0, gy + 5.6, fz], PAL.woodDark);
    // the bell (part): hangs from a yoke between the piers, swings about X
    B.b.box([1.2, 0.14, 0.14], [0, gy + 3.85, fz], PAL.woodDark);
    const bell = new PartBuilder();
    bell.prism(0.32, 0.55, 8, [0, -0.45, 0], PAL.brass, { radiusTop: 0.2, capColor: shade(PAL.brass, -0.3) });
    bell.prism(0.36, 0.08, 8, [0, -0.72, 0], shade(PAL.brass, -0.1));
    bell.box([0.06, 0.25, 0.06], [0, -0.75, 0], PAL.iron);
    bell.box([0.12, 0.12, 0.12], [0, -0.86, 0], PAL.iron);
    bell.box([0.1, 0.16, 0.1], [0, -0.12, 0], PAL.iron);
    const bp = B.part('bell', bell, [0, gy + 3.78, fz], { kind: 'hinge', axis: 'x', open_rad: 0.6 });
    bp.rotation.x = options.bellSwing ?? 0;
    B.anchor('bell', [0, gy + 3.3, fz]);
    beam(B.b, [0.1, gy + 3.0, fz + 0.05], [0.35, 1.1, d / 2 * -1 + 0.9], 0.02, PAL.rope);
    B.anchor('bell_rope', [0.35, 0.05, -d / 2 + 0.9]);
    // round choir window above the door
    B.b.prism(0.45, 0.06, 8, [0, 4.0, -d / 2 - 0.02], PAL.woodDark, { rot: [Math.PI / 2, 0, 0] });
    B.b.prism(0.36, 0.08, 8, [0, 4.0, -d / 2 - 0.025], PAL.glassLit, { rot: [Math.PI / 2, 0, 0] });
    // big double doors in a recessed frame
    const open = options.doorOpen ?? 0;
    door(B, { name: 'door_l', w, d, t, at: -0.45, y0: 0, dw: 0.9, dh: 2.9, color: PAL.woodDark, style: 'panel', hinge: 'min', open, noCollider: true });
    door(B, { name: 'door_r', w, d, t, at: 0.45, y0: 0, dw: 0.9, dh: 2.9, color: PAL.woodDark, style: 'panel', hinge: 'max', open, noCollider: true });
    B.col([0, 1.45, -d / 2 + t / 2], [1.8, 2.9, t], 'door', undefined, 'wood');
    B.b.box([2.4, 0.3, 0.12], [0, 3.05, -d / 2 - 0.05], shade(wall, -0.12));
    steps(B, 0, -d / 2 - 0.84, 0.0001 + 0.4, 3.0, PAL.brickRed);
    // pews and altar
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B.box([2.2, 0.5, 0.45], [s * 1.5, 0.3, -d / 2 + 2.5 + i * 1.3], PAL.woodWarm, 'cover_low');
    B.box([1.8, 1.0, 0.8], [0, 0.5, d / 2 - t - 1.2], PAL.paintWhite, 'cover_low', undefined, 'stone');
    for (const s of [-1, 1]) B.b.prism(0.04, 0.4, 6, [s * 0.6, 1.2, d / 2 - t - 1.2], PAL.chalk);
    // little cemetery fence
    fence(B, -w / 2 - 3.6, d / 2 - 4, -w / 2 - 3.6, d / 2, 0.8, PAL.woodWeathered);
    for (let i = 0; i < 3; i++) {
      const gz = d / 2 - 3.2 + i * 1.3;
      B.b.box([0.08, 0.7, 0.08], [-w / 2 - 2.3, 0.35, gz], PAL.woodWeathered);
      B.b.box([0.4, 0.08, 0.08], [-w / 2 - 2.3, 0.55, gz], PAL.woodWeathered);
      B.b.box([0.6, 0.12, 1.4], [-w / 2 - 2.3, 0.06, gz + 0.5], shade(PAL.adobe, -0.15));
    }
    B.anchor('door', [0, 0, -d / 2 - 1.4]);
    B.anchor('interior', [0, 0.06, 0]);
    return B.finish({ footprint_m: [w + 5, d + 1.6], storeys: 1, type: 'mission_chapel', region_style: 'scorch', enterable: true, material: 'adobe', storey_height_m: H });
  },
};

// ------------------------------------------------------------------ ruined adobe

const ruinedAdobe: KitEntry<AdobeOpts> = {
  id: 'rural_adobe_ruin',
  name: 'Ruined adobe',
  category: CAT,
  tags: ['desert', 'scorch', 'adobe', 'ruin', 'cover', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_adobe_ruin', seed);
    const rng = B.rng;
    const w = options.w ?? 8;
    const d = options.d ?? 6;
    const t = 0.45;
    const wall = shade(PAL.adobe, rng.range(-0.08, 0.04));
    // walls as stepped blocks: each wall run made of segments of random height
    const runs: [number, number, number, number, boolean][] = [
      [-w / 2, -d / 2, w / 2, -d / 2, true],
      [-w / 2, d / 2, w / 2, d / 2, false],
      [-w / 2, -d / 2, -w / 2, d / 2, false],
      [w / 2, -d / 2, w / 2, d / 2, false],
    ];
    for (const [ax, az, bx, bz, front] of runs) {
      const alongX = az === bz;
      const L = alongX ? bx - ax : bz - az;
      const nseg = Math.round(L / 1.0);
      for (let i = 0; i < nseg; i++) {
        const u0 = (L * i) / nseg;
        const u1 = (L * (i + 1)) / nseg;
        const um = (u0 + u1) / 2 - L / 2;
        if (front && Math.abs(um - 0.5) < 0.7) continue; // the doorway
        if (!front && rng.chance(0.12)) continue; // a collapsed gap
        const hh = rng.chance(0.25) ? rng.range(0.3, 0.9) : rng.range(1.2, 2.8);
        const c: Vec3 = alongX ? [ax + (u0 + u1) / 2, hh / 2, az] : [ax, hh / 2, az + (u0 + u1) / 2];
        const s: Vec3 = alongX ? [u1 - u0 + 0.02, hh, t] : [t, hh, u1 - u0 + 0.02];
        B.box(s, c, shade(wall, rng.range(-0.05, 0.05)), hh < 1.0 ? 'cover_low' : 'wall', undefined, 'adobe');
        if (hh > 1.0 && rng.chance(0.4)) B.b.box([alongX ? 0.4 : t + 0.02, 0.25, alongX ? t + 0.02 : 0.4], [c[0], hh - 0.3, c[2]], shade(PAL.brickBrown, 0.1));
      }
    }
    // rubble, fallen vigas, a lonely door frame
    const rr = rng.fork('rubble');
    for (let i = 0; i < 5; i++) rock(B.b, rr, [rr.range(-w / 2, w / 2), 0.15, rr.range(-d / 2, d / 2)], [0.7, 0.3, 0.6], PAL.adobe, 2);
    for (let i = 0; i < 3; i++) beam(B.b, [rr.range(-w / 2, w / 2), 0.1, rr.range(-d / 2, 0)], [rr.range(-w / 2, w / 2), rr.range(0.1, 1.6), rr.range(0, d / 2)], 0.18, PAL.woodWeathered);
    for (const s of [-1, 1]) B.b.box([0.14, 2.2, 0.5], [0.5 + s * 0.6, 1.1, -d / 2], PAL.woodWeathered);
    B.b.box([1.4, 0.16, 0.5], [0.5, 2.25, -d / 2], PAL.woodWeathered);
    B.b.box([0.8, 0.05, 0.6], [0.5, 0.03, -d / 2 - 0.5], PAL.brickRed);
    B.box([w - 2 * t, 0.04, d - 2 * t], [0, 0.02, 0], shade(PAL.adobe, -0.1), 'floor', undefined, 'dirt');
    B.anchor('door', [0.5, 0, -d / 2 - 0.8]);
    B.anchor('interior', [0, 0.04, 0]);
    return B.finish({ footprint_m: [w + 0.5, d + 0.5], storeys: 1, type: 'adobe_ruin', region_style: 'scorch', enterable: true, material: 'adobe', ruin: true });
  },
};

// ------------------------------------------------------------------ the Last Resort spa hotel

const spaHotel: KitEntry<{ doorOpen: number; wings: boolean }> = {
  id: 'rural_spa_hotel',
  name: 'Grand Mineral Spa Hotel (Last Resort, faded)',
  category: CAT,
  tags: ['desert', 'scorch', 'last_resort', 'hotel', 'landmark', 'enterable', 'comedy'],
  variants: [{ id: 'open', name: 'Doors open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_spa_hotel', seed);
    const rng = B.rng;
    const w = 22;
    const d = 9;
    const sh = 3.4;
    const H = sh * 2;
    const t = 0.35;
    const wall = rng.pick([shade(PAL.paintPink, 0.25), shade(PAL.paintMustard, 0.35), shade(PAL.paintSage, 0.3)]);
    const trim = PAL.paintWhite;
    const fy = 0.5;
    B.box([w + 0.2, fy, d + 0.2], [0, fy / 2, 0], PAL.stoneLight, 'floor', undefined, 'stone');
    const openings: Opening[] = [{ side: 'front', at: 0, w: 2.0, h: 2.8, kind: 'door' }];
    const xs = [-9, -6.5, -4, 4, 6.5, 9];
    for (const x of xs) {
      openings.push(win('front', x, 0.9, 1.0, 1.8));
      openings.push(win('front', x, sh + 0.9, 1.0, 1.6));
    }
    for (const x of [-7, -2.5, 2.5, 7]) openings.push(win('back', x, sh + 0.9, 1.0, 1.6));
    for (const s of ['left', 'right'] as const) openings.push(win(s, 0, 0.9, 1.0, 1.8), win(s, 0, sh + 0.9, 1.0, 1.6));
    shell(B, { w, d, h: H, y0: fy, t, color: wall, siding: 'plain', frame: trim, glass: PAL.glassDark, openings });
    // boarded-up windows (the faded part)
    for (const x of [-6.5, 9]) {
      B.b.box([1.1, 0.18, 0.03], [x, fy + sh + 1.4, -d / 2 - 0.02], PAL.woodWeathered, { rot: [0, 0, 0.4] });
      B.b.box([1.1, 0.18, 0.03], [x, fy + sh + 1.8, -d / 2 - 0.03], PAL.woodWeathered, { rot: [0, 0, -0.3] });
    }
    // floor 2, cornice and balustrade on the roof
    B.box([w - 2 * t, 0.2, d - 2 * t], [0, fy + sh, 0], PAL.woodWarm, 'floor');
    B.box([w, 0.3, d], [0, fy + H + 0.15, 0], shade(wall, -0.1), 'roof', undefined, 'wood');
    B.b.box([w + 0.6, 0.3, d + 0.6], [0, fy + H + 0.35, 0], trim);
    for (const s of [-1, 1]) {
      B.b.box([w + 0.4, 0.12, 0.2], [0, fy + H + 1.15, s * (d / 2 + 0.1)], trim);
      for (let x = -w / 2; x <= w / 2 + 0.01; x += 1.0) B.b.box([0.12, 0.6, 0.12], [x, fy + H + 0.8, s * (d / 2 + 0.1)], trim);
    }
    B.col([0, fy + H + 0.8, -d / 2 - 0.1], [w, 0.8, 0.25], 'cover_low', undefined, 'stone');
    // the central tower with an onion-ish dome (ridiculous) and a flag
    const tw = 4.2;
    B.b.box([tw, 3.2, tw], [0, fy + H + 2.1, -0.5], wall);
    B.b.box([tw + 0.4, 0.3, tw + 0.4], [0, fy + H + 3.8, -0.5], trim);
    for (const s of [-1, 1]) B.b.box([0.9, 1.6, 0.05], [s * 0.9, fy + H + 2.2, -0.5 - tw / 2 - 0.02], PAL.glassDark);
    B.b.prism(1.8, 1.2, 8, [0, fy + H + 4.5, -0.5], PAL.copper, { radiusTop: 2.0 });
    B.b.prism(2.0, 1.0, 8, [0, fy + H + 5.6, -0.5], shade(PAL.copper, 0.1), { radiusTop: 1.0 });
    B.b.prism(1.0, 0.9, 8, [0, fy + H + 6.55, -0.5], shade(PAL.copper, -0.1), { radiusTop: 0.08 });
    B.b.box([0.06, 1.6, 0.06], [0, fy + H + 7.6, -0.5], PAL.iron);
    B.b.box([0.9, 0.5, 0.02], [0.47, fy + H + 8.1, -0.5], PAL.paintRed);
    B.col([0, fy + H + 2.1, -0.5], [tw, 3.2, tw], 'wall', undefined, 'wood');
    // the sign, missing a letter
    B.b.box([10, 1.3, 0.12], [0, fy + H + 1.15, -d / 2 - 0.3], PAL.paintCream);
    drawText(B.b, 'THE LAST RESORT', { height: 0.62, center: [0, fy + H + 1.3, -d / 2 - 0.37], color: PAL.paintNavy, maxWidth: 9.4 });
    drawText(B.b, 'MINERAL SPA & HOTE', { height: 0.24, center: [-0.15, fy + H + 0.73, -d / 2 - 0.37], color: PAL.signRed, maxWidth: 9.4 });
    B.b.box([0.24, 0.32, 0.03], [3.2, fy + H + 0.42, -d / 2 - 0.37], PAL.signRed, { rot: [0, 0, 0.9] });
    // double-height veranda colonnade across the front
    const vz = -d / 2 - 2.4;
    deck(B, 0, -d / 2 - 1.2, w * 0.7, 2.4, fy, PAL.stoneLight, fy, false);
    const ncol = 7;
    for (let i = 0; i < ncol; i++) {
      const x = -w * 0.35 + 0.3 + ((w * 0.7 - 0.6) * i) / (ncol - 1);
      B.b.prism(0.22, H - 0.2, 8, [x, fy + (H - 0.2) / 2, vz + 0.3], trim);
      B.b.box([0.55, 0.25, 0.55], [x, fy + H - 0.2, vz + 0.3], trim);
      B.b.box([0.5, 0.25, 0.5], [x, fy + 0.12, vz + 0.3], trim);
      B.col([x, fy + H / 2, vz + 0.3], [0.45, H, 0.45], 'cover_high', undefined, 'stone');
    }
    B.b.box([w * 0.7, 0.4, 0.4], [0, fy + H, vz + 0.3], trim);
    B.b.box([w * 0.7, 0.12, 2.4], [0, fy + H + 0.05, -d / 2 - 1.2], shade(wall, -0.05));
    // upper veranda floor
    B.box([w * 0.7, 0.2, 2.3], [0, fy + sh, -d / 2 - 1.15], PAL.woodWeathered, 'floor');
    B.b.box([w * 0.7, 0.1, 0.1], [0, fy + sh + 0.95, vz + 0.3], trim);
    B.col([0, fy + sh + 0.5, vz + 0.3], [w * 0.7, 1.0, 0.15], 'cover_low', undefined, 'wood');
    // doors
    const open = options.doorOpen ?? 0;
    door(B, { name: 'door_l', w, d, t, at: -0.5, y0: fy, dw: 1.0, dh: 2.8, color: PAL.paintNavy, style: 'panel', hinge: 'min', open, noCollider: true });
    door(B, { name: 'door_r', w, d, t, at: 0.5, y0: fy, dw: 1.0, dh: 2.8, color: PAL.paintNavy, style: 'panel', hinge: 'max', open, noCollider: true });
    B.col([0, fy + 1.4, -d / 2 + t / 2], [2.0, 2.8, t], 'door', undefined, 'wood');
    steps(B, 0, vz - 0.28 * 2.5 + 0.0, fy, 4.0, PAL.stoneLight);
    // grand staircase inside, lobby desk
    for (let i = 0; i < 12; i++) {
      const y = fy + ((i + 1) * sh) / 12;
      B.box([1.6, 0.12, 0.3], [w / 2 - t - 1.0, y - 0.06, -d / 2 + t + 1.0 + i * 0.3], PAL.velvet, 'stairs');
    }
    B.stairRun([w / 2 - t - 1.0, fy, -d / 2 + t + 0.5], [w / 2 - t - 1.0, fy + sh, -d / 2 + t + 4.8]);
    B.box([3.0, 1.1, 0.7], [-3, fy + 0.55, 1.5], PAL.woodRed, 'cover_low');
    // the dry fountain in front: basin, tiered column, cracked, a tumbleweed
    const fz = vz - 6.5;
    B.b.prism(3.0, 0.7, 12, [0, 0.35, fz], PAL.stoneLight, { capColor: shade(PAL.adobe, -0.1) });
    B.b.prism(2.7, 0.08, 12, [0, 0.66, fz], shade(PAL.adobe, -0.12));
    B.col([0, 0.35, fz], [5.6, 0.7, 5.6], 'cover_low', undefined, 'stone');
    B.b.prism(0.35, 1.8, 8, [0, 1.3, fz], PAL.stoneLight);
    B.b.prism(1.2, 0.3, 8, [0, 2.2, fz], PAL.stoneLight, { radiusTop: 1.4 });
    B.b.prism(0.2, 0.9, 8, [0, 2.8, fz], PAL.stoneLight);
    B.b.prism(0.6, 0.25, 8, [0, 3.3, fz], PAL.stoneLight, { radiusTop: 0.7 });
    B.b.box([0.3, 0.5, 0.3], [0, 3.65, fz], PAL.stoneGrey);
    B.col([0, 1.9, fz], [0.8, 3.8, 0.8], 'cover_high', undefined, 'stone');
    B.b.box([1.6, 0.02, 0.06], [0.8, 0.71, fz - 0.5], PAL.stoneDark, { rot: [0, 0.6, 0] });
    B.b.box([1.0, 0.02, 0.06], [-1.2, 0.71, fz + 0.6], PAL.stoneDark, { rot: [0, -0.9, 0] });
    B.b.prism(0.4, 0.6, 6, [2.2, 0.3, fz - 3.0], shade(PAL.hay, -0.25), { radiusTop: 0.2 });
    B.anchor('fountain', [0, 0.7, fz]);
    // a sun-bleached bath-chair on the veranda
    B.b.box([0.7, 0.1, 1.6], [-5, fy + 0.4, -d / 2 - 1.2], PAL.canvas, { rot: [0.2, 0.3, 0] });
    B.anchor('door', [0, fy, -d / 2 - 1.0]);
    B.anchor('interior', [0, fy, 0]);
    B.anchor('upstairs', [0, fy + sh, 0]);
    B.anchor('tower', [0, fy + H + 0.5, -0.5]);
    return B.finish({ footprint_m: [w + 0.6, d + 2.4 + 10], storeys: 2, storey_height_m: sh, type: 'spa_hotel', region_style: 'scorch', enterable: true, material: 'adobe', rooms: 16, vacancy: 'extremely' });
  },
};

// ------------------------------------------------------------------ Mild Peril canyon hideout

const hideout: KitEntry<{ levels: number }> = {
  id: 'rural_canyon_hideout',
  name: 'Canyon hideout shacks (Mild Peril)',
  category: CAT,
  tags: ['desert', 'scorch', 'mild_peril', 'hideout', 'outlaw', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_canyon_hideout', seed);
    const rng = B.rng;
    const levels = Math.max(2, Math.min(3, Math.round(options.levels ?? 3)));
    const cliffC = rng.pick([PAL.brickRed, shade(PAL.adobe, -0.15), PAL.woodRed]);
    const W = 16;
    // the canyon wall at the back, stepped with ledges
    const rr = rng.fork('cliff');
    const ledgeY = [0, 4.2, 8.2];
    const ledgeZ = [2.5, 4.5, 6.0];
    for (let i = 0; i < levels; i++) {
      const y0 = ledgeY[i]!;
      const y1 = i + 1 < levels ? ledgeY[i + 1]! : y0 + 5;
      const z0 = ledgeZ[i]!;
      B.box([W, y1 - y0, 5], [0, (y0 + y1) / 2, z0 + 2.5], shade(cliffC, -0.05 * i), 'wall', undefined, 'stone');
      for (let k = 0; k < 2; k++) rock(B.b, rr, [rr.range(-W / 2, W / 2), y1 - 0.3, z0 + rr.range(0.5, 2)], [rr.range(1.5, 3), 1.0, 1.5], shade(cliffC, 0.05), 2);
      if (i > 0) B.col([0, y0 - 0.05, z0 + 0.3], [W, 0.1, 0.6], 'floor', undefined, 'stone');
    }
    // strata stripes
    for (let k = 0; k < 4; k++) B.b.box([W + 0.02, 0.12, 0.02], [0, 1.2 + k * 2.1, ledgeZ[Math.min(levels - 1, Math.floor((1.2 + k * 2.1) / 4.2))]! - 0.01], shade(cliffC, 0.15));
    // shacks: one at the canyon floor, others perched on scaffolding at the ledges
    const shack = (cx: number, base: number, frontZ: number, sw: number, sd: number, name: string, wallC: number) => {
      const cz = frontZ + sd / 2;
      const y0 = base;
      B.b.push([cx, y0, cz]);
      shell(B, { w: sw, d: sd, h: 2.3, t: 0.1, color: wallC, siding: 'plank', frame: PAL.woodDark, openings: [{ side: 'front', at: -sw * 0.2, w: 0.9, h: 1.9, kind: 'door' }, win('front', sw * 0.25, 1.0, 0.6, 0.5)], noCollide: true });
      shedRoof(B, { w: sw, d: sd, yLow: 2.3, yHigh: 2.7, color: rng.pick([PAL.rust, PAL.tinRoof, PAL.woodGrey]), over: 0.3, noCollide: true, flip: true });
      B.b.pop();
      const dx = cx - sw * 0.2;
      B.col([cx - sw / 2 + (sw * 0.3 - 0.45) / 2, y0 + 1.15, frontZ + 0.05], [sw * 0.3 - 0.45, 2.3, 0.1], 'wall', undefined, 'wood');
      B.col([(dx + 0.45 + cx + sw / 2) / 2, y0 + 1.15, frontZ + 0.05], [cx + sw / 2 - dx - 0.45, 2.3, 0.1], 'wall', undefined, 'wood');
      for (const s of [-1, 1]) B.col([cx + s * (sw / 2 - 0.05), y0 + 1.15, cz], [0.1, 2.3, sd], 'wall', undefined, 'wood');
      B.col([cx, y0 + 2.5, cz], [sw, 0.4, sd], 'roof', undefined, 'metal');
      door(B, { name, w: sw, d: sd, t: 0.1, at: -sw * 0.2, y0, dw: 0.9, dh: 1.9, color: PAL.woodDark, noCollider: true });
      B.m.parts[name]!.position.x += cx;
      B.m.parts[name]!.position.z += cz;
      B.col([dx, y0 + 0.95, frontZ + 0.05], [0.9, 1.9, 0.1], 'door', undefined, 'wood');
      return dx;
    };
    const walls = [PAL.woodWeathered, PAL.woodGrey, PAL.woodHoney];
    const dx0 = shack(-3.5, 0.05, -1.0, 4.2, 3.4, 'door', walls[0]!);
    B.box([4.4, 0.05, 3.6], [-3.5, 0.025, 0.7], PAL.woodWarm, 'floor');
    // level 2: scaffold platform jutting out from the ledge
    const p2y = ledgeY[1]!;
    const p2z0 = ledgeZ[1]! - 3.4;
    deck(B, 3.0, (p2z0 + ledgeZ[1]! + 0.4) / 2, 6.0, ledgeZ[1]! + 0.4 - p2z0, p2y, PAL.woodWeathered, 0.16, true);
    for (const x of [0.2, 3.0, 5.8]) {
      B.post(x, p2z0 + 0.15, 0, p2y - 0.16, 0.2, PAL.woodWeathered, 'prop');
      beam(B.b, [x, 0.3, p2z0 + 0.15], [x, p2y - 0.4, ledgeZ[0]! + 0.1], 0.1, PAL.woodDark);
    }
    beam(B.b, [0.2, 0.4, p2z0 + 0.05], [5.8, p2y - 0.4, p2z0 + 0.05], 0.1, PAL.woodDark);
    const dx1 = shack(3.6, p2y, p2z0 + 0.6, 4.0, 3.2, 'door_2', walls[1]!);
    ladder(B, 0.6, p2z0 - 0.2, 0, p2y + 0.9, PAL.woodDark);
    // level 3: a lookout shack on the top ledge with a rope bridge-ish plank to it
    let dx2 = 0;
    if (levels > 2) {
      const p3y = ledgeY[2]!;
      const p3z0 = ledgeZ[2]! - 2.6;
      deck(B, -4.0, (p3z0 + ledgeZ[2]! + 0.4) / 2, 5.0, ledgeZ[2]! + 0.4 - p3z0, p3y, PAL.woodGrey, 0.16, true);
      for (const x of [-6.3, -1.7]) {
        B.post(x, p3z0 + 0.15, p2y, p3y - 0.16, 0.18, PAL.woodGrey, 'prop');
        beam(B.b, [x, p2y + 0.2, p3z0 + 0.15], [x, p3y - 0.4, ledgeZ[1]! + 0.3], 0.1, PAL.woodDark);
      }
      B.box([1.0, 0.3, ledgeZ[1]! - p3z0], [-1.8, p2y - 0.15, (ledgeZ[1]! + p3z0) / 2], PAL.woodGrey, 'floor');
      dx2 = shack(-4.2, p3y, p3z0 + 0.5, 3.2, 2.6, 'door_3', walls[2]!);
      ladder(B, -1.0, p3z0 + 0.1, p2y, p3y + 0.9, PAL.woodDark);
      B.b.box([0.08, 1.8, 0.08], [-6.3, p3y + 0.9, p3z0 + 0.15], PAL.woodDark);
      B.b.box([0.9, 0.6, 0.02], [-5.85, p3y + 1.5, p3z0 + 0.15], PAL.signRed);
      B.anchor('lookout', [-4.0, p3y, p3z0 + 0.3]);
      B.anchor('door_3', [dx2, p3y, p3z0 + 0.05]);
    }
    // the welcome sign, a pulley hoist, crates of loot
    B.post(-7.4, -3.0, 0, 2.2, 0.12, PAL.woodDark, 'prop');
    B.b.box([2.0, 0.6, 0.06], [-7.4, 1.95, -3.05], PAL.woodWeathered);
    drawText(B.b, 'MILD PERIL', { height: 0.3, center: [-7.4, 1.95, -3.09], color: PAL.ink, maxWidth: 1.8 });
    B.b.box([0.16, 0.16, 2.0], [5.6, p2y + 3.0, p2z0 - 0.4], PAL.woodDark);
    B.b.box([0.12, 3.0, 0.12], [5.6, p2y + 1.5, p2z0 + 0.5], PAL.woodDark);
    B.b.box([0.02, p2y + 2.0, 0.02], [5.6, (p2y + 2.0) / 2 + 1.0, p2z0 - 1.3], PAL.rope);
    crate(B, 5.6, p2z0 - 1.3, 0, 0.7);
    crate(B, 1.0, -2.0, 0, 0.7, PAL.woodWarm, 0.3);
    crate(B, 1.7, -2.2, 0, 0.6);
    barrel(B, -0.6, -1.6);
    B.anchor('door', [dx0, 0, -1.7]);
    B.anchor('interior', [-3.5, 0.05, 0.7]);
    B.anchor('door_2', [dx1, p2y, p2z0]);
    B.doorMeta('door_2', 0.9, 'outside');
    return B.finish({ footprint_m: [W, 14], storeys: levels, storey_height_m: 4.1, type: 'canyon_hideout', region_style: 'scorch', enterable: true, material: 'wood', gang_hideout: true });
  },
};

export const desertEntries: KitEntry<any>[] = [adobeHouse, restHouse, missionChapel, ruinedAdobe, spaHotel, hideout];
