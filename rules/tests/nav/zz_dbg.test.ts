import { it } from 'vitest';
import { buildTrainNav, trainPath } from '../../src/nav/train';
import { dumpTileAscii } from '../../src/nav/debug';
import { box } from './fixtures';
it('dbg', () => {
  const car = (type: string) => ({ type, length_m: 14, floorY_m: 1.2, colliders: [
      box([-1.4, 1.0, -7], [1.4, 1.2, 7], 'floor'),
      box([-1.4, 1.2, -6], [-1.25, 3.4, 6], 'wall'),
      box([1.25, 1.2, -6], [1.4, 3.4, 6], 'wall'),
      box([-1.4, 1.2, -6], [-0.5, 3.4, -5.9], 'wall'),
      box([0.5, 1.2, -6], [1.4, 3.4, -5.9], 'wall'),
      box([-1.4, 1.2, 5.9], [-0.5, 3.4, 6], 'wall'),
      box([0.5, 1.2, 5.9], [1.4, 3.4, 6], 'wall'),
      box([-1.4, 3.4, -6], [1.4, 3.6, 6], 'roof')] });
  const train = buildTrainNav([car('coach'), car('coach')]);
  const pitch = train.pitch_m;
  console.log(pitch, train.world.loaded().map(r => [r.data.tx, r.data.tz, r.data.originX, r.data.originZ, r.data.n, r.data.cell_m]));
  const t = train.world.loaded()[0]!.data;
  console.log(dumpTileAscii(t, { layer: 1, x0: 4, x1: 12 }));
  const p = trainPath(train, { x: 0, y: 1.2, z: pitch / 2 - 4 }, { x: 0, y: 1.2, z: pitch + pitch / 2 + 4 });
  console.log(JSON.stringify(p));
});
