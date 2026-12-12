import { test } from 'vitest';
import { PartBuilder, drawText } from '../../src/core';
test('profile text', () => {
  for (const t of ['HARROWGATE', 'COACH', '45', 'H.T.', 'C.& W.', 'BUTTERMILK']) {
    const pb = new PartBuilder();
    drawText(pb, t, { height: 0.2, center: [0, 0, 0], color: 0 });
    process.stdout.write(`${t} ${pb.triangleCount}\n`);
  }
});
