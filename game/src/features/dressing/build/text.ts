/** Lettering for signs: the kit's block font drawn into a mesh, then baked into a sink. */
import * as THREE from 'three';
import { PartBuilder, drawText, measureText } from '@kit/core';
import type { Sink } from './sink';

export { measureText };

/**
 * Draw lines of text centred on a board's face at a world transform. The text faces local -Z (the
 * board's front); `back` also draws it mirrored on the +Z face at `depth` behind.
 */
export function bakeText(sink: Sink, lines: string[], o: {
  x: number; y: number; z: number; yaw: number;
  /** Capital height, metres. */
  h: number; color: number; maxWidth: number;
  /** Local offset of the text block centre from the transform origin. */
  at?: [number, number, number];
  lineGap?: number;
  back?: number;
}): void {
  const pb = new PartBuilder();
  const [ax, ay, az] = o.at ?? [0, 0, 0];
  const gap = o.lineGap ?? 1.6;
  const n = lines.length;
  lines.forEach((line, i) => {
    const cy = ay + ((n - 1) / 2 - i) * o.h * gap;
    drawText(pb, line, { height: o.h, center: [ax, cy, az], color: o.color, maxWidth: o.maxWidth, facing: 'front' });
    if (o.back !== undefined) drawText(pb, line, { height: o.h, center: [ax, cy, az + o.back], color: o.color, maxWidth: o.maxWidth, facing: 'back' });
  });
  const mesh = pb.build('text');
  const root = new THREE.Group();
  root.add(mesh);
  sink.model(root, o.x, o.y, o.z, o.yaw);
  mesh.geometry.dispose();
}
