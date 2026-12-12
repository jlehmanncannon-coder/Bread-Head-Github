import { PAL, shade } from '../../core';
import type { TownBuilding } from './building';
import { signBoard } from './features';
import { boxF, decal } from './prim';
import { drawTextMerged } from './lettering';

/** Small set dressing that makes a building type read at a glance. All write into b.pb. */

/** A coffin standing up, leaning on the wall (undertaker). */
export function coffin(b: TownBuilding, x: number, z: number, y = b.FL, lean = 0.12, color: number = PAL.woodDark): void {
  const { pb, m } = b;
  pb.push([x, y + 0.98, z], [-lean, 0, 0]);
  // tapered: wide shoulders, narrow feet
  boxF(pb, [0.62, 1.2, 0.3], [0, 0.32, 0], color, 'XxYZz');
  boxF(pb, [0.46, 0.76, 0.3], [0, -0.66, 0], color, 'XxyZz');
  boxF(pb, [0.66, 0.08, 0.32], [0, 0.94, 0], shade(color, 0.15), 'XxYZz');
  decal(pb, -0.04, 0.04, -0.8, 0.7, -0.153, PAL.brass);
  decal(pb, -0.18, 0.18, 0.4, 0.48, -0.153, PAL.brass);
  pb.pop();
  m.collider([x, y + 1.0, z], [0.66, 2.0, 0.45], 'cover_high');
}

/** Tailor's dress form on a stand. */
export function mannequin(b: TownBuilding, x: number, z: number, cloth: number): void {
  const { pb, m } = b;
  const y = b.FL;
  pb.prism(0.22, 0.05, 6, [x, y + 0.025, z], PAL.woodDark);
  boxF(pb, [0.04, 0.9, 0.04], [x, y + 0.5, z], PAL.woodDark, 'XxZz');
  pb.prism(0.2, 0.45, 8, [x, y + 1.15, z], cloth, { radiusTop: 0.15 });
  pb.prism(0.15, 0.25, 8, [x, y + 1.5, z], cloth, { radiusTop: 0.2 });
  pb.prism(0.07, 0.12, 6, [x, y + 1.68, z], PAL.woodPale, { radiusTop: 0.04 });
  m.collider([x, y + 0.85, z], [0.45, 1.7, 0.45], 'prop');
}

/** A-frame sandwich board with lettering on its street face. */
export function sandwichBoard(b: TownBuilding, x: number, z: number, text: string, sub?: string): void {
  const { pb, m } = b;
  const y = b.FL;
  for (const s of [-1, 1]) {
    pb.push([x, y + 0.5, z], [s * 0.2, 0, 0]);
    boxF(pb, [0.7, 1.0, 0.04], [0, 0, 0], PAL.ink, s < 0 ? 'XxYzZ' : 'XxYZ');
    if (s < 0) {
      drawTextMerged(pb, text, { height: 0.12, center: [0, 0.22, -0.025], color: PAL.chalk, maxWidth: 0.6 });
      if (sub) drawTextMerged(pb, sub, { height: 0.08, center: [0, 0.0, -0.025], color: PAL.chalk, maxWidth: 0.6 });
    }
    pb.pop();
  }
  m.collider([x, y + 0.5, z], [0.75, 1.0, 0.45], 'prop');
}

/** Telegraph pole with crossarms, glass insulators and a wire into the building. */
export function telegraphPole(b: TownBuilding, x: number, z: number, h = 7.5): void {
  const { pb, m } = b;
  pb.prism(0.13, h, 6, [x, h / 2, z], PAL.woodWeathered, { radiusTop: 0.1 });
  for (const [dy, w] of [
    [h - 0.4, 1.8],
    [h - 1.0, 1.4],
  ] as const) {
    boxF(pb, [w, 0.1, 0.1], [x, dy, z], PAL.woodDark, 'XxYyZz');
    for (const f of [-0.42, -0.14, 0.14, 0.42]) boxF(pb, [0.07, 0.1, 0.07], [x + f * w, dy + 0.1, z], PAL.paintTeal, 'XxYZz');
  }
  // drop wire to the wall
  const zw = b.zF, yw = b.FL + 3.0;
  const L = Math.hypot(zw - z, h - 1.0 - yw, b.W / 2 - 0.6 - x);
  const dx = b.W / 2 - 0.6 - x, dz = zw - z;
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(h - 1.0 - yw, Math.hypot(dx, dz));
  pb.push([x + dx / 2, (h - 1.0 + yw) / 2, z + dz / 2], [0, yaw, 0]);
  pb.box([0.02, 0.02, L], [0, 0, 0], PAL.ink, { rot: [pitch, 0, 0] });
  pb.pop();
  m.collider([x, h / 2, z], [0.28, h, 0.28], 'prop');
  b.top = Math.max(b.top, h);
}

/** Oversized rifle mounted on top of a false front (gunsmith). */
export function rifleSign(b: TownBuilding, y: number, len: number): void {
  const { pb } = b;
  const z = b.zF + b.t / 2;
  const x0 = -len / 2;
  boxF(pb, [len * 0.62, 0.14, 0.14], [x0 + len * 0.62 / 2 + len * 0.38, y + 0.32, z], PAL.gunBlue, 'XxYyZz');
  boxF(pb, [len * 0.5, 0.09, 0.12], [x0 + len * 0.25 + len * 0.5, y + 0.2, z], shade(PAL.woodWarm, -0.1), 'XxYyZz');
  boxF(pb, [len * 0.12, 0.32, 0.16], [x0 + len * 0.32, y + 0.28, z], PAL.gunBlue, 'XxYyZz');
  pb.box([len * 0.28, 0.3, 0.14], [x0 + len * 0.14, y + 0.18, z], PAL.woodWarm, { rot: [0, 0, 0.18] });
  boxF(pb, [0.06, 0.25, 0.06], [x0 + len * 0.3, y + 0.0, z], PAL.gunBlue, 'XxYyZz');
  boxF(pb, [len * 0.1, 0.05, 0.06], [x0 + len * 0.27, y - 0.1, z], PAL.gunBlue, 'XxYyZz');
  for (const fx of [0.2, 0.8]) boxF(pb, [0.06, 0.4, 0.06], [x0 + len * fx, y - 0.1, z], PAL.ironDark, 'XxZz');
  b.top = Math.max(b.top, y + 0.5);
}

/** Barber chair: iron pedestal, red leather seat. Faces -Z. */
export function barberChair(b: TownBuilding, x: number, z: number): void {
  const { pb, m } = b;
  const y = b.FL;
  pb.prism(0.25, 0.08, 8, [x, y + 0.04, z], PAL.iron);
  pb.prism(0.08, 0.4, 6, [x, y + 0.28, z], PAL.nickel);
  boxF(pb, [0.6, 0.18, 0.55], [x, y + 0.55, z], PAL.velvet, 'XxYyZz');
  boxF(pb, [0.6, 0.75, 0.14], [x, y + 0.95, z + 0.28], PAL.velvet, 'XxYyZz');
  boxF(pb, [0.1, 0.12, 0.5], [x - 0.33, y + 0.75, z], PAL.nickel, 'XxYyZz');
  boxF(pb, [0.1, 0.12, 0.5], [x + 0.33, y + 0.75, z], PAL.nickel, 'XxYyZz');
  boxF(pb, [0.45, 0.06, 0.25], [x, y + 0.3, z - 0.42], PAL.nickel, 'XxYyZz');
  m.collider([x, y + 0.65, z], [0.7, 1.3, 0.7], 'cover_low');
}

/** Printing press: iron frame, platen and a big roller. */
export function press(b: TownBuilding, x: number, z: number): void {
  const { pb, m } = b;
  const y = b.FL;
  boxF(pb, [1.6, 0.8, 1.0], [x, y + 0.4, z], PAL.ironDark, 'XxYZz');
  for (const s of [-1, 1]) boxF(pb, [0.14, 1.4, 0.9], [x + s * 0.7, y + 1.4, z], PAL.iron, 'XxYZz');
  pb.prism(0.25, 1.3, 8, [x, y + 1.7, z], PAL.steel, { rot: [0, 0, Math.PI / 2] });
  boxF(pb, [1.2, 0.05, 0.8], [x, y + 0.82, z], PAL.chalk, 'Y');
  pb.prism(0.45, 0.06, 8, [x + 0.85, y + 1.2, z], PAL.brass, { rot: [0, 0, Math.PI / 2] });
  m.collider([x, y + 1.05, z], [1.7, 2.1, 1.0], 'cover_high');
}

/** Stack of bundled newspapers (cover_low when stacked high enough to crouch behind... almost). */
export function paperBundles(b: TownBuilding, x: number, z: number): void {
  const { pb, m } = b;
  const y = b.FL;
  for (let i = 0; i < 3; i++) {
    boxF(pb, [0.55, 0.2, 0.4], [x + (i % 2) * 0.05, y + 0.1 + i * 0.2, z], PAL.chalk, 'XxYZz');
    boxF(pb, [0.56, 0.02, 0.06], [x + (i % 2) * 0.05, y + 0.12 + i * 0.2, z], PAL.rope, 'XxYZz');
  }
  m.collider([x, y + 0.3, z], [0.6, 0.6, 0.45], 'prop');
}

/** Bath tub (copper), for the bathhouse. */
export function tub(b: TownBuilding, x: number, z: number): void {
  const { pb, m } = b;
  const y = b.FL;
  pb.push([x, y + 0.32, z], [0, 0, 0], [1, 1, 1.7]);
  pb.prism(0.45, 0.6, 8, [0, 0, 0], PAL.copper, { capColor: PAL.glass });
  pb.pop();
  m.collider([x, y + 0.3, z], [0.9, 0.6, 1.5], 'cover_low');
}

/** Raised water tank on four legs. */
export function waterTank(b: TownBuilding, x: number, z: number, y0: number, r = 1.0, base = 0): void {
  const { pb, m } = b;
  const h = 1.4;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    boxF(pb, [0.14, y0 - base, 0.14], [x + sx * r * 0.6, (y0 + base) / 2, z + sz * r * 0.6], PAL.woodDark, 'XxZz');
  }
  boxF(pb, [r * 1.6, 0.12, r * 1.6], [x, y0 + 0.06, z], PAL.woodDark, 'XxYyZz');
  pb.prism(r, h, 10, [x, y0 + 0.12 + h / 2, z], PAL.woodWarm, { capColor: PAL.woodDark });
  for (const f of [0.25, 0.75]) pb.prism(r + 0.02, 0.06, 10, [x, y0 + 0.12 + h * f, z], PAL.iron);
  pb.prism(r + 0.1, 0.4, 10, [x, y0 + 0.12 + h + 0.2, z], PAL.shingle, { radiusTop: 0.05 });
  m.collider([x, (base + y0 + h + 0.5) / 2, z], [r * 2, y0 + h + 0.5 - base, r * 2], 'prop', undefined, 'wood');
  b.top = Math.max(b.top, y0 + h + 0.6);
}

/** A small framed notice board out front (land office maps, menus). */
export function noticeBoard(b: TownBuilding, x: number, z: number, text: string, sub?: string): void {
  const { pb, m } = b;
  for (const s of [-1, 1]) boxF(pb, [0.08, 1.6, 0.08], [x + s * 0.55, 0.8 + b.FL, z], PAL.woodDark, 'XxZz');
  signBoard(b, { text, sub, x, y: b.FL + 1.25, z: z - 0.05, w: 1.0, h: 0.6, anchor: 'notice' });
  m.collider([x, b.FL + 0.8, z], [1.2, 1.6, 0.15], 'prop');
}
