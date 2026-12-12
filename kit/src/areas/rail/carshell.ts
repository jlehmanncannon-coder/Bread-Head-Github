import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { ColorInput, KitModel, Vec3 } from '../../core';
import { COUPLER_Y, WHEEL_W, WHEEL_X, addBogie, addCoupler, bar, boxF, ladder, railing, round3, sideText, triN, wheelset } from './common';
import type { BogieOpts, LadderMeta } from './common';

/**
 * Generic railway car shell: underframe, trucks, couplers, floor, side walls with window and door
 * openings, end walls with doors (parts), roof (clerestory / gable / flat), end platforms with
 * railings and steps, ladders and a roof walkway, plus all their colliders.
 * Interiors are added afterwards by each car into `ctx.b` (the same static mesh).
 */

export interface SideDoor {
  /** Centre z of the opening. */
  z: number;
  w: number;
  /** Sliding door part on each side (names `${name}_l`, `${name}_r`), slides toward +Z by default. */
  name?: string;
  slideDir?: 1 | -1;
  color?: number;
  /** Opening height above the floor (default: up to the window head). */
  h?: number;
}

export interface ShellOpts {
  id: string;
  bodyLen: number;
  /** Open end platform depth (0 = none). */
  platformLen?: number;
  /** Platform depth at the rear only (observation car). */
  rearPlatformLen?: number;
  width?: number;
  floorY?: number;
  /** Floor to eave. */
  wallH?: number;
  roof?: 'clerestory' | 'gable' | 'flat' | 'none';
  windows?: { count: number; w: number; sill: number; top: number; z0?: number; z1?: number; glass?: 'transom' | 'full' | 'none'; bars?: boolean } | null;
  sideDoors?: SideDoor[];
  endDoors?: boolean;
  /** Freight cars: no end door, no platform, but ladders at the corners. */
  freight?: boolean;
  body: number;
  trim: number;
  roofCol: number;
  under?: number;
  interiorWall?: number;
  floorCol?: number;
  ceiling?: number;
  bogie?: BogieOpts & { centre?: number };
  /** Ladders on the side walls at diagonal corners (passenger) or all four corners (freight). */
  ladders?: 'diagonal' | 'corners' | 'ends' | 'none';
  roofWalk?: boolean;
  /** Paint lining strips along the sill and belt. */
  lining?: boolean;
  doorCol?: number;
  railCol?: number;
  /** Leave the roof off (interior views, cut-scenes). */
  cutaway?: boolean;
  /** Underframe, trucks, couplers, deck and steps only (flat, gondola, tank, hopper). */
  noBody?: boolean;
  /** Skip the side walls only (stock car slats are built by the car). */
  noSides?: boolean;
  /** One rigid four-wheel truck under the middle (streetcars): wheel parts axle_1, axle_2. */
  singleTruck?: { wheelbase: number };
  /** Solid dash panel instead of an end railing (streetcars). */
  dash?: boolean;
  /** Bullet / sound material and surface hint for the whole car (default 'wood': 1893 cars are timber). */
  material?: string;
}

export interface ShellCtx {
  m: ModelBuilder;
  b: PartBuilder;
  o: Required<Pick<ShellOpts, 'bodyLen' | 'width' | 'floorY' | 'wallH'>> & ShellOpts;
  floorY: number;
  eaveY: number;
  roofTopY: number;
  /** Inner face of the side walls. */
  innerX: number;
  /** Inside faces of the end walls. */
  zIn0: number;
  zIn1: number;
  halfLen: number;
  ladders: LadderMeta[];
  couplerFront: number;
  couplerRear: number;
  bogieCentres: number[];
  windowZs: number[];
  wallT: number;
}

export function carShell(o: ShellOpts): ShellCtx {
  const width = o.width ?? 2.95;
  const floorY = o.floorY ?? 1.2;
  const wallH = o.wallH ?? 2.45;
  const pl = o.platformLen ?? 0;
  const plRear = o.rearPlatformLen ?? pl;
  const L = o.bodyLen;
  const hz = L / 2;
  const w2 = width / 2;
  const t = 0.08;
  const eaveY = floorY + wallH;
  const m = new ModelBuilder(o.id);
  const b = new PartBuilder();
  const under = o.under ?? PAL.ironDark;
  const inner = o.interiorWall ?? PAL.woodHoney;
  const floorCol = o.floorCol ?? PAL.woodDark;
  const ceiling = o.ceiling ?? PAL.paintCream;
  const frontEnd = -hz - pl;
  const rearEnd = hz + plRear;
  const railCol = o.railCol ?? PAL.ironDark;

  // ---- underframe ---------------------------------------------------------------------------
  b.box([width - 0.1, 0.14, rearEnd - frontEnd], [0, floorY - 0.07, (frontEnd + rearEnd) / 2], floorCol, {
    faceColors: [under, under, floorCol, under, under, under],
  });
  for (const s of [-1, 1]) b.box([0.14, 0.24, rearEnd - frontEnd], [s * (w2 - 0.12), floorY - 0.26, (frontEnd + rearEnd) / 2], under);
  // end sills
  b.box([width, 0.28, 0.18], [0, floorY - 0.2, frontEnd + 0.09], under);
  b.box([width, 0.28, 0.18], [0, floorY - 0.2, rearEnd - 0.09], under);
  // truss rods and queen posts
  const qz = Math.min(1.6, L * 0.12);
  const trussY = floorY - 0.62;
  for (const s of [-1, 1]) {
    const x = s * (w2 - 0.35);
    bar(b, [x, floorY - 0.25, -hz + 0.6], [x, trussY, -qz], 0.04, under);
    bar(b, [x, trussY, -qz], [x, trussY, qz], 0.04, under);
    bar(b, [x, trussY, qz], [x, floorY - 0.25, hz - 0.6], 0.04, under);
  }
  // brake cylinder and battery box
  b.box([0.35, 0.35, 0.7], [0.3, floorY - 0.48, 1.2], PAL.iron);
  b.box([0.7, 0.45, 0.9], [-0.5, floorY - 0.52, -1.0], o.freight ? under : shade(o.body, -0.2));
  m.collider([0, floorY - 0.12, (frontEnd + rearEnd) / 2], [width - 0.1, 0.24, rearEnd - frontEnd], 'floor');

  // ---- trucks and couplers ---------------------------------------------------------------------
  const bc = o.bogie?.centre ?? Math.max(2.0, hz - 2.3);
  if (o.singleTruck) {
    // one rigid truck: frame is static, wheelsets are parts axle_1, axle_2
    const r = o.bogie?.wheelR ?? 0.42;
    const wb = o.singleTruck.wheelbase;
    const fx = WHEEL_X + WHEEL_W / 2 + 0.07;
    for (const sx of [-1, 1]) {
      b.box([0.1, 0.28, wb + 0.8], [sx * fx, r + 0.05, 0], under);
      b.box([0.16, 0.14, wb * 0.4], [sx * fx, r + 0.26, 0], PAL.steel);
    }
    for (const az of [-wb / 2, wb / 2]) {
      const wpb = new PartBuilder();
      wheelset(wpb, r, { sides: 8, wheel: PAL.iron });
      m.part(`axle_${az < 0 ? 1 : 2}`, wpb.build('axle'), [0, r, az]);
    }
  } else {
    addBogie(m, 'bogie_front', -bc, { style: o.freight ? 'freight' : 'passenger', ...o.bogie });
    addBogie(m, 'bogie_rear', bc, { style: o.freight ? 'freight' : 'passenger', ...o.bogie });
  }
  const couplerFront = frontEnd - 0.3;
  const couplerRear = rearEnd + 0.3;
  addCoupler(b, m, couplerFront, -1, frontEnd + 0.2, under);
  addCoupler(b, m, couplerRear, 1, rearEnd - 0.2, under);

  // ---- floor --------------------------------------------------------------------------------
  // (top of the underframe slab is the floor; platform decks are painted separately)
  if (pl > 0) b.box([width - 0.12, 0.02, pl], [0, floorY + 0.01, -hz - pl / 2], PAL.woodWeathered);
  if (plRear > 0) b.box([width - 0.12, 0.02, plRear], [0, floorY + 0.01, hz + plRear / 2], PAL.woodWeathered);

  // ---- side walls -----------------------------------------------------------------------------
  const win = o.windows ?? null;
  const doors = o.sideDoors ?? [];
  const sill = floorY + (win?.sill ?? wallH);
  const winTop = floorY + (win?.top ?? wallH);
  const windowZs: number[] = [];
  if (win && win.count > 0) {
    const z0 = win.z0 ?? -hz + 0.9;
    const z1 = win.z1 ?? hz - 0.9;
    const step = (z1 - z0) / win.count;
    for (let i = 0; i < win.count; i++) windowZs.push(z0 + step * (i + 0.5));
  }
  type Iv = [number, number];
  const subtract = (ivs: Iv[], cut: Iv): Iv[] => {
    const out: Iv[] = [];
    for (const [a, c] of ivs) {
      if (cut[1] <= a || cut[0] >= c) out.push([a, c]);
      else {
        if (cut[0] > a) out.push([a, cut[0]]);
        if (cut[1] < c) out.push([cut[1], c]);
      }
    }
    return out;
  };
  const doorTop = (d: SideDoor) => floorY + (d.h ?? Math.max(win?.top ?? 2.0, 2.0));
  for (const s of (o.noBody || o.noSides ? [] : [-1, 1]) as (1 | -1)[]) {
    const x = s * (w2 - t / 2);
    const fc: (ColorInput | undefined)[] = s > 0 ? [undefined, inner] : [inner, undefined];
    const wallBox = (y0: number, y1: number, za: number, zb: number, tag: string, skip: string[] = [], outer?: number) => {
      if (zb - za < 0.01 || y1 - y0 < 0.01) return;
      const f = [...fc];
      if (outer !== undefined) f[s > 0 ? 0 : 1] = outer;
      boxF(b, [t, y1 - y0, zb - za], [x, (y0 + y1) / 2, (za + zb) / 2], o.body, skip, f);
      m.collider([x, (y0 + y1) / 2, (za + zb) / 2], [t, y1 - y0, zb - za], tag);
    };
    // the wall is cut into bands; doors cut through the lower bands
    let full: Iv[] = [[-hz, hz]];
    for (const d of doors) full = subtract(full, [d.z - d.w / 2, d.z + d.w / 2]);
    // lower band
    for (const [a, c] of full) wallBox(floorY - 0.02, Math.min(sill, eaveY), a, c, 'wall', [], win && !o.freight ? shade(o.body, -0.12) : undefined);
    if (win && win.count > 0) {
      let band: Iv[] = full;
      for (const wz of windowZs) band = subtract(band, [wz - win.w / 2, wz + win.w / 2]);
      for (const [a, c] of band) wallBox(sill, winTop, a, c, 'wall', ['+y', '-y']);
      // above the windows: full length, except doors taller than the window head
      let upper: Iv[] = [[-hz, hz]];
      for (const d of doors) if (doorTop(d) > winTop + 0.01) upper = subtract(upper, [d.z - d.w / 2, d.z + d.w / 2]);
      for (const [a, c] of upper) wallBox(winTop, eaveY, a, c, 'wall', [], o.freight ? undefined : shade(o.body, 0.12));
      for (const d of doors) {
        if (doorTop(d) > winTop + 0.01 && doorTop(d) < eaveY) wallBox(doorTop(d), eaveY, d.z - d.w / 2, d.z + d.w / 2, 'wall');
      }
      // window glass, sashes and sills
      for (const wz of windowZs) {
        const glassMode = win.glass ?? 'transom';
        if (glassMode !== 'none') {
          const gy0 = glassMode === 'full' ? sill : winTop - (winTop - sill) * 0.36;
          for (const n of [1, -1] as const) quadSide(b, x, n, gy0, winTop, wz - win.w / 2, wz + win.w / 2, PAL.glass);
        }
        if (win.bars) {
          m.collider([x, (sill + winTop) / 2, wz], [t, winTop - sill, win.w], 'window');
          for (let k = 1; k < 3; k++) {
            const bz = wz - win.w / 2 + (k * win.w) / 3;
            for (const n of [1, -1] as const) quadSide(b, x + s * 0.03 + n * 0.012, n, sill, winTop, bz - 0.018, bz + 0.018, PAL.brass);
          }
        }
      }
    } else {
      // full-height wall where there are no windows (sill = eave)
      for (const d of doors) if (doorTop(d) < eaveY) wallBox(doorTop(d), eaveY, d.z - d.w / 2, d.z + d.w / 2, 'wall');
    }
    // lining strips
    if (o.lining !== false && win) {
      b.box([0.06, 0.05, L], [s * (w2 + 0.02), sill - 0.02, 0], o.trim);
      b.box([0.012, 0.05, L], [s * (w2 + 0.006), winTop + 0.06, 0], o.trim);
      b.box([0.012, 0.05, L], [s * (w2 + 0.006), floorY + 0.06, 0], o.trim);
    }
    // sliding doors
    for (const d of doors) {
      if (!d.name) continue;
      const dp = new PartBuilder();
      const dh = doorTop(d) - floorY;
      const dc = d.color ?? shade(o.body, -0.08);
      dp.box([0.06, dh + 0.06, d.w + 0.1], [0, dh / 2, 0], dc);
      dp.box([0.07, 0.06, d.w + 0.1], [0, dh * 0.5, 0], shade(dc, -0.25));
      bar(dp, [0, 0.1, -d.w / 2 + 0.05], [0, dh - 0.1, d.w / 2 - 0.05], 0.07, shade(dc, -0.25));
      dp.box([0.05, 0.2, 0.05], [s * 0.05, dh * 0.5, -d.w / 2 + 0.12], PAL.iron);
      m.part(`${d.name}_${s < 0 ? 'l' : 'r'}`, dp.build(`${d.name}_${s < 0 ? 'l' : 'r'}`), [s * (w2 + 0.05), floorY, d.z]);
      // door track
      b.box([0.06, 0.06, d.w * 2 + 0.2], [s * (w2 + 0.04), doorTop(d) + 0.06, d.z + (d.slideDir ?? 1) * d.w / 2], PAL.iron);
      m.anchor(`${d.name}_${s < 0 ? 'l' : 'r'}`, [s * (w2 + 0.5), floorY, d.z], [0, s < 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
    }
  }

  // ---- end walls with doors ----------------------------------------------------------------
  const endDoorW = 0.8;
  const endDoorH = Math.min(2.05, wallH - 0.15);
  for (const e of (o.noBody ? [] : [-1, 1]) as (1 | -1)[]) {
    const z = e * (hz - t / 2);
    const fcE: (ColorInput | undefined)[] = e > 0 ? [undefined, undefined, undefined, undefined, undefined, inner] : [undefined, undefined, undefined, undefined, inner, undefined];
    const box = (x0: number, x1: number, y0: number, y1: number, tag = 'wall') => {
      b.box([x1 - x0, y1 - y0, t], [(x0 + x1) / 2, (y0 + y1) / 2, z], o.body, { faceColors: fcE });
      m.collider([(x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, t], tag);
    };
    if (o.endDoors !== false && !o.freight) {
      box(-w2, -endDoorW / 2, floorY - 0.02, eaveY);
      box(endDoorW / 2, w2, floorY - 0.02, eaveY);
      box(-endDoorW / 2, endDoorW / 2, floorY + endDoorH, eaveY);
      // door part, hinged on its -X edge, swings inward
      const dp = new PartBuilder();
      dp.box([endDoorW - 0.02, endDoorH - 0.02, 0.05], [(endDoorW - 0.02) / 2, (endDoorH - 0.02) / 2, 0], o.doorCol ?? shade(o.body, -0.12), {
        faceColors: e > 0 ? [undefined, undefined, undefined, undefined, undefined, inner] : [undefined, undefined, undefined, undefined, inner],
      });
      dp.box([endDoorW * 0.6, endDoorH * 0.3, 0.06], [endDoorW / 2, endDoorH * 0.68, 0], PAL.glass);
      dp.box([0.05, 0.05, 0.12], [endDoorW - 0.12, endDoorH * 0.47, 0], PAL.brass);
      const name = e < 0 ? 'door_front' : 'door_rear';
      m.part(name, dp.build(name), [-endDoorW / 2 + 0.01, floorY, z]);
      m.collider([0, floorY + endDoorH / 2, z], [endDoorW, endDoorH, t], 'door');
      m.anchor(name, [0, floorY, z + e * 0.6], [0, e < 0 ? 0 : Math.PI, 0]);
    } else {
      box(-w2, w2, floorY - 0.02, eaveY);
    }
  }

  // ---- roof ---------------------------------------------------------------------------------
  const roof = o.cutaway || o.noBody ? 'none' : o.roof ?? 'clerestory';
  const roofLen = L + (pl > 0 ? pl - 0.05 : 0.1) + (plRear > 0 ? plRear - 0.05 : 0.1);
  const roofMid = ((plRear > 0 ? plRear - 0.05 : 0.1) - (pl > 0 ? pl - 0.05 : 0.1)) / 2;
  let roofTopY = eaveY;
  const ov = 0.1;
  if (roof === 'clerestory') {
    const cx = 0.85;
    const lowRise = 0.26;
    const clH = 0.4;
    const ang = Math.atan2(lowRise, w2 + ov - cx);
    const slab = Math.hypot(lowRise, w2 + ov - cx);
    for (const s of [-1, 1]) {
      b.box([slab, 0.06, roofLen], [s * (cx + (w2 + ov - cx) / 2), eaveY + lowRise / 2, roofMid], o.roofCol, {
        rot: [0, 0, -s * ang],
        faceColors: [undefined, undefined, undefined, ceiling],
      });
      // clerestory wall with a strip of small glazing (body length only)
      b.box([0.06, clH, L - 0.6], [s * cx, eaveY + lowRise + clH / 2 - 0.02, 0], o.body, { faceColors: s > 0 ? [undefined, ceiling] : [ceiling] });
      // clerestory lights: outward faces only (from inside the ceiling-coloured wall reads fine)
      const nl = Math.max(1, Math.floor((L - 1) / 2.0));
      for (let k = 0; k < nl; k++) {
        const z = -((nl - 1) * 2.0) / 2 + k * 2.0;
        quadSide(b, s * (cx + 0.032), s as 1 | -1, eaveY + lowRise + 0.08, eaveY + lowRise + clH - 0.1, z - 0.45, z + 0.45, PAL.glassDark);
      }
      m.collider([s * (cx + (w2 - cx) / 2), eaveY + 0.12, roofMid], [w2 - cx, 0.24, roofLen - 0.02], 'roof');
    }
    // upper deck
    b.box([cx * 2 + 0.24, 0.07, L - 0.4], [0, eaveY + lowRise + clH, 0], o.roofCol, { faceColors: [undefined, undefined, undefined, ceiling] });
    b.gable([L - 0.4, 0.1, cx * 2 + 0.2], [0, eaveY + lowRise + clH + 0.085, 0], o.roofCol, { rot: [0, Math.PI / 2, 0] });
    // sloped clerestory ends ("duckbills") down onto the platform hoods
    for (const e of [-1, 1]) {
      b.wedge([cx * 2 + 0.24, clH, 0.7], [0, eaveY + lowRise + clH / 2 - 0.01, e * (L / 2 - 0.2 + 0.35)], o.roofCol, { rot: [0, e < 0 ? Math.PI : 0, 0] });
    }
    // end-wall gable fill between the eave and the clerestory roof (both faces)
    for (const e of [-1, 1] as const) {
      const z = e * (hz - t / 2);
      const prof: [number, number][] = [
        [-w2, eaveY],
        [-cx, eaveY + lowRise],
        [-cx, eaveY + lowRise + clH],
        [cx, eaveY + lowRise + clH],
        [cx, eaveY + lowRise],
        [w2, eaveY],
      ];
      fillProfile(b, z + e * 0.04, e, prof, o.body);
      fillProfile(b, z - e * 0.04, (-e) as 1 | -1, prof, ceiling);
    }
    roofTopY = eaveY + lowRise + clH + 0.135;
    m.collider([0, eaveY + lowRise + clH / 2 + 0.07, 0], [cx * 2 + 0.24, clH + 0.14, L - 0.4], 'roof');
  } else if (roof === 'gable') {
    const rise = 0.35;
    const ang = Math.atan2(rise, w2 + ov);
    const slab = Math.hypot(rise, w2 + ov);
    for (const s of [-1, 1]) {
      b.box([slab, 0.06, roofLen], [s * (w2 + ov) / 2, eaveY + rise / 2, roofMid], o.roofCol, { rot: [0, 0, -s * ang], faceColors: [undefined, undefined, undefined, ceiling] });
    }
    for (const e of [-1, 1] as const) {
      const z = e * (hz - t / 2);
      const prof: [number, number][] = [[-w2, eaveY], [0, eaveY + rise], [w2, eaveY]];
      fillProfile(b, z + e * 0.04, e, prof, o.body);
      fillProfile(b, z - e * 0.04, (-e) as 1 | -1, prof, ceiling);
    }
    roofTopY = eaveY + rise + 0.04;
    m.collider([0, eaveY + rise / 2 + 0.05, roofMid], [width, rise + 0.1, roofLen - 0.02], 'roof');
  } else if (roof === 'flat') {
    b.box([width + ov * 2, 0.1, roofLen], [0, eaveY + 0.05, roofMid], o.roofCol, { faceColors: [undefined, undefined, undefined, ceiling] });
    roofTopY = eaveY + 0.1;
    m.collider([0, eaveY + 0.05, roofMid], [width + ov * 2, 0.1, roofLen - 0.02], 'roof');
  }
  if (o.roofWalk !== false && roof !== 'none') {
    b.box([0.5, 0.05, (roof === 'clerestory' ? L - 0.4 : roofLen) - 0.02], [0, roofTopY + 0.02, roof === 'clerestory' ? 0 : roofMid], PAL.woodWeathered);
    roofTopY += 0.045;
  }

  // ---- end platforms: railings, steps ---------------------------------------------------------
  const plats: [number, number][] = [];
  if (pl > 0) plats.push([-1, pl]);
  if (plRear > 0) plats.push([1, plRear]);
  for (const [e, len] of plats) {
    const zEnd = e * (hz + len - 0.04);
    const gap = 0.45;
    const railH = 1.0;
    if (o.dash) {
      // streetcar dash: a solid waist-high panel across the platform end, open at the sides
      boxF(b, [width - 0.1, railH, 0.06], [0, floorY + railH / 2, zEnd], o.body, ['-y'], [undefined, undefined, o.trim]);
      m.collider([0, floorY + railH / 2, zEnd], [width - 0.1, railH, 0.08], 'cover_low');
    } else {
      railing(b, [-w2 + 0.06, zEnd], [-gap, zEnd], floorY, railH, 2, railCol, 0.045, false);
      railing(b, [gap, zEnd], [w2 - 0.06, zEnd], floorY, railH, 2, railCol, 0.045, false);
    }
    for (const s of [-1, 1]) {
      // gate post and grab iron by the steps
      bar(b, [s * (w2 - 0.06), floorY, e * (hz + 0.08)], [s * (w2 - 0.06), floorY + railH + 0.5, e * (hz + 0.08)], 0.045, PAL.brass);
      if (!o.dash) m.collider([s * (w2 - 0.05 - (w2 - gap) / 2 + 0.0), floorY + railH / 2, zEnd], [w2 - gap - 0.06, railH, 0.08], 'cover_low');
      // three steps down at the platform side
      const stepZ = e * (hz + len / 2 + 0.02);
      const stepD = Math.min(len - 0.15, 0.7);
      for (let k = 0; k < 2; k++) b.box([0.36, 0.05, stepD], [s * (w2 - 0.2), floorY - 0.36 - k * 0.36, stepZ], PAL.iron);
      b.box([0.04, 0.8, stepD + 0.04], [s * (w2 - 0.02), floorY - 0.5, stepZ], PAL.iron);
      m.collider([s * (w2 - 0.2), floorY - 0.55, stepZ], [0.36, 0.6, stepD], 'stairs');
      const nm = `step_${e < 0 ? 'f' : 'r'}${s < 0 ? 'l' : 'r'}`;
      m.anchor(nm, [s * (w2 + 0.35), 0.2, stepZ], [0, s < 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
    }
    // diaphragm hint: a plank across the gap (crossing plate)
    b.box([0.85, 0.03, 0.25], [0, floorY + 0.015, e * (hz + len + 0.1)], PAL.iron);
    m.anchor(e < 0 ? 'platform_front' : 'platform_rear', [0, floorY, e * (hz + len / 2)]);
  }
  if (o.freight || pl === 0) {
    // freight / closed ends: end sill steps and grab irons at the corners
    for (const e of [-1, 1]) for (const s of [-1, 1]) {
      // sill step: a stirrup hanging under the side sill near each corner
      const sz = e * (hz + (e < 0 ? pl : plRear) - 0.3);
      b.box([0.3, 0.04, 0.28], [s * (w2 - 0.1), 0.5, sz], PAL.iron);
      for (const dz of [-0.13, 0.13]) b.box([0.04, floorY - 0.5, 0.04], [s * (w2 - 0.03), (floorY + 0.5) / 2 - 0.1, sz + dz], PAL.iron);
      m.anchor(`step_${e < 0 ? 'f' : 'r'}${s < 0 ? 'l' : 'r'}`, [s * (w2 + 0.35), 0.2, e * (hz - 0.3)], [0, s < 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
    }
  }

  // ---- ladders ------------------------------------------------------------------------------
  const ladders: LadderMeta[] = [];
  const lmode = o.ladders ?? (o.freight ? 'corners' : 'diagonal');
  let li = 1;
  const topY = roof === 'clerestory' ? eaveY + 0.3 : roof === 'gable' ? eaveY + 0.12 : roofTopY - 0.02;
  if (lmode === 'diagonal' || lmode === 'corners') {
    const spots: [number, number][] = lmode === 'diagonal' ? [[-1, -1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [s, e] of spots) {
      ladders.push(ladder(b, m, `ladder_${li++}`, s * w2, e * (hz - 0.45), 0.45, topY, s < 0 ? 'x-' : 'x+', railCol, 0.42, 0.06));
    }
  } else if (lmode === 'ends') {
    for (const e of [-1, 1]) {
      ladders.push(ladder(b, m, `ladder_${li++}`, e * 0.9, e * hz, 0.45, topY, e < 0 ? 'z-' : 'z+', railCol, 0.42, 0.06));
    }
  }
  // roof grab rails along the eaves help the roof read as walkable
  if (roof !== 'none') m.anchor('roof_walk', [0, roofTopY, 0]);

  return {
    m,
    b,
    o: { ...o, width, floorY, wallH, bodyLen: L },
    floorY,
    eaveY,
    roofTopY,
    innerX: w2 - t,
    zIn0: -hz + t,
    zIn1: hz - t,
    halfLen: hz,
    ladders,
    couplerFront,
    couplerRear,
    bogieCentres: o.singleTruck ? [] : [-bc, bc],
    windowZs,
    wallT: t,
  };
}

/** Finish a car: build the static mesh and assemble the standard vehicle meta. */
export function finishCar(ctx: ShellCtx, kind: string, seats: number, extra: Record<string, unknown> = {}): KitModel {
  ctx.m.add(ctx.b.build('body'));
  const pl = ctx.o.platformLen ?? 0;
  const plR = ctx.o.rearPlatformLen ?? pl;
  return ctx.m.finish({
    kind,
    material: ctx.o.material ?? 'wood',
    length_m: round3(ctx.o.bodyLen + pl + plR),
    coupler_spacing_m: round3(ctx.couplerRear - ctx.couplerFront),
    bogie_centres_m: ctx.bogieCentres.map(round3),
    wheel_radius_m: ctx.o.bogie?.wheelR ?? 0.42,
    seats,
    floor_y_m: ctx.floorY,
    eave_y_m: round3(ctx.eaveY),
    roof_walk_y_m: round3(ctx.roofTopY),
    coupler_y_m: COUPLER_Y,
    interior: { x_half_m: round3(ctx.innerX), z_from_m: round3(ctx.zIn0), z_to_m: round3(ctx.zIn1) },
    ladders: ctx.ladders,
    ...extra,
  });
}

/** Single-sided rectangle on an X-facing plane. */
export function quadSide(pb: PartBuilder, x: number, n: 1 | -1, y0: number, y1: number, z0: number, z1: number, color: ColorInput): void {
  const a: Vec3 = [x, y0, z0];
  const b: Vec3 = [x, y0, z1];
  const c: Vec3 = [x, y1, z1];
  const d: Vec3 = [x, y1, z0];
  triN(pb, a, b, c, color, [n, 0, 0]);
  triN(pb, a, c, d, color, [n, 0, 0]);
}

/** Fill a star-shaped (x,y) profile on a Z-facing plane as a fan from its centroid. */
export function fillProfile(pb: PartBuilder, z: number, n: 1 | -1, prof: [number, number][], color: ColorInput): void {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of prof) {
    cx += x;
    cy += y;
  }
  cx /= prof.length;
  cy /= prof.length;
  // close along the base
  const pts = [...prof];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    triN(pb, [cx, cy, z], [p[0], p[1], z], [q[0], q[1], z], color, [0, 0, n]);
  }
}

/** A bench seat (seat box + back). Faces -Z when `dir` is -1 (sitter looks toward the front). */
export function bench(pb: PartBuilder, x: number, z: number, floorY: number, w: number, dir: 1 | -1, seat: number, frame: number, backH = 0.62): void {
  boxF(pb, [w, 0.5, 0.48], [x, floorY + 0.25, z], seat, ['-y'], [frame, frame, undefined, undefined, frame, frame]);
  boxF(pb, [w, backH, 0.1], [x, floorY + 0.5 + backH / 2, z - dir * 0.24], seat, ['-y']);
}

export function lamp(pb: PartBuilder, x: number, y: number, z: number, glow: number = PAL.lampGlow, metal: number = PAL.brass): void {
  pb.box([0.05, 0.25, 0.05], [x, y + 0.2, z], metal);
  pb.box([0.2, 0.22, 0.2], [x, y, z], glow, { faceColors: [undefined, undefined, metal, metal] });
}

export { sideText };
