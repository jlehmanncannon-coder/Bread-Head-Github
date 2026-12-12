import { PAL, drawText, shade } from '../../core';
import type { Ctx } from './ctx';
import { ALL, FACE, NO_BACK, clockFace, clockHand, column, fan, lathe, pediment, rect, slab, slabMM } from './geom';

/** Hour and minute hands at 11:52, five minutes before the Convention opens. */
export const CLOCK_TIME = { hour: 11, minute: 52 };

/** Clock face plus hour/minute hands as parts, in a facade frame (face plane z = 0). */
export function clockWithHands(ctx: Ctx, cx: number, cy: number, r: number, suffix: string): void {
  clockFace(ctx.b, cx, cy, -0.02, r);
  const hour = ctx.part(`clock_hour${suffix}`, clockHand(r * 0.5, r * 0.09).build('clock_hour'), [cx, cy, -0.06]);
  const minute = ctx.part(`clock_minute${suffix}`, clockHand(r * 0.78, r * 0.06).build('clock_minute'), [cx, cy, -0.1]);
  hour.rotation.z = ((CLOCK_TIME.hour + CLOCK_TIME.minute / 60) / 12) * Math.PI * 2;
  minute.rotation.z = (CLOCK_TIME.minute / 60) * Math.PI * 2;
}

export interface ClockTowerOpts {
  x: number;
  y0: number;
  z: number;
  size: number;
  shaftH: number;
  wall: number;
  trim: number;
  roof: number;
  roofStyle: 'dome' | 'spire';
  /** Faces carrying a clock: front only, front+back, or all four. */
  faces: 1 | 2 | 4;
}

/** Square clock tower: shaft, clock stage (hands as parts), open belfry, dome or spire. Returns its top Y. */
export function clockTower(ctx: Ctx, o: ClockTowerOpts): number {
  const b = ctx.b;
  const s = o.size;
  const { x, z } = o;
  let y = o.y0;
  slabMM(b, [x - s / 2, y, z - s / 2], [x + s / 2, y + o.shaftH, z + s / 2], o.wall, ALL & ~FACE.ny);
  ctx.colMM([x - s / 2, y, z - s / 2], [x + s / 2, y + o.shaftH, z + s / 2], 'wall');
  // tall slit windows up the shaft on each face
  for (let k = 0; k < 4; k++) {
    ctx.at([x, 0, z], (k * Math.PI) / 2, () =>
      ctx.at([0, 0, -s / 2], 0, () => {
        for (let wy = y + 1.5; wy < y + o.shaftH - 3; wy += 3.6) {
          rect(b, -0.35, wy, 0.35, wy + 1.8, -0.01, shade(o.wall, -0.5));
          fan(b, 0, wy + 1.8, 0.35, 3, -0.01, shade(o.wall, -0.5));
        }
      }),
    );
  }
  y += o.shaftH;
  // clock stage
  const cs = s + 0.5;
  const ch = s * 0.95;
  slab(b, [cs + 0.3, 0.35, cs + 0.3], [x, y + 0.17, z], o.trim);
  slabMM(b, [x - cs / 2, y + 0.35, z - cs / 2], [x + cs / 2, y + ch, z + cs / 2], o.wall);
  ctx.colMM([x - cs / 2, y, z - cs / 2], [x + cs / 2, y + ch, z + cs / 2], 'wall');
  const names = ['', '_east', '_back', '_west'];
  for (let k = 0; k < 4; k++) {
    const has = o.faces === 4 || k === 0 || (o.faces === 2 && k === 2);
    if (!has) continue;
    // k=0 front (-Z), k=1 turns toward -X... use yaw so each face's frame looks outward
    const yaw = [0, -Math.PI / 2, Math.PI, Math.PI / 2][k]!;
    ctx.at([x, 0, z], yaw, () => ctx.at([0, 0, -cs / 2], 0, () => clockWithHands(ctx, 0, y + 0.35 + (ch - 0.35) / 2, Math.min(cs * 0.36, (ch - 0.35) * 0.45), names[k]!)));
  }
  y += ch;
  slab(b, [cs + 0.4, 0.3, cs + 0.4], [x, y + 0.15, z], o.trim);
  y += 0.3;
  // belfry: four corner piers and a bell
  const bh = s * 0.9;
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) slab(b, [0.6, bh, 0.6], [x + dx * (s / 2 - 0.3), y + bh / 2, z + dz * (s / 2 - 0.3)], o.wall);
  lathe(b, [[0.2, 0], [0.55, 0.1], [0.45, 0.8], [0.15, 1.0]], 8, [x, y + bh * 0.25, z], PAL.brass);
  slab(b, [s, 0.4, s], [x, y + bh + 0.2, z], o.trim);
  ctx.colMM([x - s / 2, y, z - s / 2], [x + s / 2, y + bh + 0.4, z + s / 2], 'wall');
  ctx.anchor('bell', [x, y + bh * 0.5, z]);
  y += bh + 0.4;
  if (o.roofStyle === 'dome') {
    const r = s * 0.5;
    lathe(b, [[r * 0.95, 0], [r * 0.95, 0.6], [r * 0.92, r * 0.4 + 0.6], [r * 0.75, r * 0.75 + 0.6], [r * 0.45, r * 0.95 + 0.6], [0.3, r * 1.02 + 0.6]], 8, [x, y, z], o.roof);
    y += r * 1.02 + 0.6;
    lathe(b, [[0.3, 0], [0.3, 0.8], [0.45, 0.85], [0, 1.4]], 6, [x, y, z], PAL.gold);
    y += 1.4;
  } else {
    const rr = (s / 2) * Math.SQRT2;
    lathe(b, [[rr, 0], [rr * 0.55, s * 0.6], [0, s * 2.2]], 4, [x, y, z], o.roof, { phase: Math.PI / 4, capTop: false });
    y += s * 2.2;
    slab(b, [0.08, 1.2, 0.08], [x, y + 0.5, z], PAL.gold);
    y += 1.1;
  }
  return y;
}

/** Big dome with a drum and lantern. Returns its top Y. */
export function dome(ctx: Ctx, x: number, y0: number, z: number, r: number, color: number, drum: number, drumH: number, sides = 12): number {
  const b = ctx.b;
  lathe(b, [[r * 1.08, 0], [r * 1.08, 0.4], [r, 0.4], [r, drumH]], sides, [x, y0, z], [shade(drum, 0.1), shade(drum, 0.1), drum], { capTop: false });
  // drum windows
  for (let i = 0; i < sides; i++) {
    const a = ((i + 0.5) / sides) * Math.PI * 2 + Math.PI / sides;
    ctx.at([x + Math.sin(a) * r * 0.985, y0, z + Math.cos(a) * r * 0.985], a + Math.PI, () => {
      rect(b, -0.4, drumH * 0.3, 0.4, drumH * 0.8, -0.03, shade(drum, -0.5));
      fan(b, 0, drumH * 0.8, 0.4, 3, -0.03, shade(drum, -0.5));
    });
  }
  const y = y0 + drumH;
  lathe(
    b,
    [[r * 1.04, 0], [r * 1.04, 0.3], [r, 0.3], [r * 0.95, r * 0.35], [r * 0.8, r * 0.68], [r * 0.55, r * 0.9], [r * 0.18, r * 1.0]],
    sides,
    [x, y, z],
    [shade(drum, 0.15), shade(drum, 0.15), color, color, color, color],
    { capTop: false },
  );
  const ly = y + r * 1.0;
  lathe(b, [[r * 0.2, 0], [r * 0.18, r * 0.25], [r * 0.24, r * 0.27], [0, r * 0.45]], 6, [x, ly, z], [PAL.paintWhite, PAL.paintWhite, color]);
  lathe(b, [[0.12, 0], [0.12, 1.0], [0.3, 1.1], [0, 1.5]], 6, [x, ly + r * 0.45, z], PAL.gold);
  ctx.colMM([x - r, y0, z - r], [x + r, y + r * 0.7, z + r], 'roof');
  return ly + r * 0.45 + 1.5;
}

export interface PorticoOpts {
  cx: number;
  /** Facade plane (the portico stands in front of it, at -Z). */
  zFace: number;
  span: number;
  depth: number;
  columns: number;
  colH: number;
  colR: number;
  stone: number;
  text: string;
  steps: number;
  skipCentre?: boolean;
}

/** Temple front: stepped platform, a row of columns, lettered entablature, pediment. Returns entablature top Y. */
export function portico(ctx: Ctx, o: PorticoOpts): number {
  const b = ctx.b;
  const zf = o.zFace;
  const zc = zf - o.depth + 0.7;
  const stepH = 0.18;
  for (let i = 0; i < o.steps; i++) {
    const out = (o.steps - i) * 0.4;
    slabMM(b, [o.cx - o.span / 2 - 0.8 - out, i * stepH, zf - o.depth - out], [o.cx + o.span / 2 + 0.8 + out, (i + 1) * stepH, zf], shade(PAL.stoneLight, -0.04 * (i % 2)), ALL & ~FACE.ny);
    ctx.colMM([o.cx - o.span / 2 - 0.8 - out, i * stepH, zf - o.depth - out], [o.cx + o.span / 2 + 0.8 + out, (i + 1) * stepH, zf], o.steps > 1 ? 'stairs' : 'floor');
  }
  const y0 = o.steps * stepH;
  for (let i = 0; i < o.columns; i++) {
    const x = o.cx - o.span / 2 + (o.span * i) / (o.columns - 1);
    column(b, x, y0, zc, o.colH, o.colR, o.stone, shade(o.stone, 0.12));
    ctx.col([x, y0 + o.colH / 2, zc], [o.colR * 2.2, o.colH, o.colR * 2.2], 'cover_high');
  }
  const ey = y0 + o.colH;
  const eh = Math.max(1.0, o.colH * 0.12);
  slabMM(b, [o.cx - o.span / 2 - 0.7, ey, zc - 0.7], [o.cx + o.span / 2 + 0.7, ey + eh, zf], o.stone);
  ctx.colMM([o.cx - o.span / 2 - 0.7, ey, zc - 0.7], [o.cx + o.span / 2 + 0.7, ey + eh, zf], 'roof');
  if (o.text) drawText(b, o.text, { height: eh * 0.45, center: [o.cx, ey + eh / 2, zc - 0.705], color: PAL.ink, maxWidth: o.span });
  ctx.anchor('sign', [o.cx, ey + eh / 2, zc - 0.8]);
  const pd = zf - (zc - 0.7);
  pediment(b, o.cx, ey + eh, zf - pd / 2, o.span + 1.6, Math.min(3.2, o.span * 0.16), pd, o.stone, shade(o.stone, -0.08));
  return ey + eh;
}

/** Big lettering on a lattice frame standing on a roof, facing -Z. */
export function roofSign(ctx: Ctx, text: string, cx: number, y: number, z: number, h: number, w: number, color: number): void {
  const b = ctx.b;
  const frameH = h * 1.6;
  for (let x = -w / 2; x <= w / 2 + 0.01; x += w / Math.max(1, Math.round(w / 3))) {
    slab(b, [0.12, frameH + 0.6, 0.12], [cx + x, y + (frameH + 0.6) / 2, z + 0.4], PAL.ironDark);
    b.box([0.08, 0.08, Math.hypot(1.2, frameH)], [cx + x, y + frameH / 2, z + 0.9], PAL.ironDark, { rot: [Math.atan2(1.2, frameH), 0, 0] });
  }
  for (const fy of [0.6, 0.6 + frameH * 0.5, 0.6 + frameH]) slab(b, [w, 0.1, 0.1], [cx, y + fy, z + 0.4], PAL.ironDark, NO_BACK);
  drawText(b, text, { height: h, center: [cx, y + 0.6 + frameH / 2, z + 0.3], color, maxWidth: w });
  slab(b, [w + 0.4, frameH * 0.82, 0.04], [cx, y + 0.6 + frameH / 2, z + 0.34], shade(color, -0.6), FACE.nz | FACE.pz);
  ctx.colMM([cx - w / 2, y, z + 0.3], [cx + w / 2, y + frameH + 0.6, z + 0.5], 'cover_high');
}

/** A gilded or bronze statue standing on a small pedestal. */
export function statueOnPedestal(ctx: Ctx, x: number, y: number, z: number, scale: number, color: number, pedestal: number): void {
  const b = ctx.b;
  slab(b, [0.9 * scale, 0.7 * scale, 0.9 * scale], [x, y + 0.35 * scale, z], pedestal);
  figureSimple(ctx, x, y + 0.7 * scale, z, scale, color);
}

function figureSimple(ctx: Ctx, x: number, y: number, z: number, s: number, color: number): void {
  const b = ctx.b;
  slab(b, [0.36 * s, 0.85 * s, 0.22 * s], [x, y + 0.42 * s, z], shade(color, -0.1));
  slab(b, [0.48 * s, 0.62 * s, 0.28 * s], [x, y + 1.15 * s, z], color);
  slab(b, [0.28 * s, 0.28 * s, 0.28 * s], [x, y + 1.6 * s, z], color);
  slab(b, [0.14 * s, 0.7 * s, 0.14 * s], [x + 0.3 * s, y + 1.65 * s, z], color);
}
