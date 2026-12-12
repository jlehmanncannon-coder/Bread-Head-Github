import { test } from 'vitest';
import { makePlaceholderWorld } from '../src/sim/placeholderWorld';
import { Terrain } from '../src/sim/terrain';
const log = (s: string) => process.stderr.write(s + '\n');
test('probe', () => {
  const t = new Terrain(makePlaceholderWorld());
  let out = '     ' + Array.from({length: 28}, (_, i) => String(Math.floor(i*200/1000))).join('') + '\n';
  for (let z = 6000; z <= 12000; z += 200) {
    let line = String(z).padStart(5);
    for (let x = 0; x < 5600; x += 200) { const h = t.height(x, z); line += h < 0 ? '~' : String.fromCharCode(97 + Math.min(25, Math.floor(h / 20))); }
    out += line + '\n';
  }
  log(out);
}, 100000);
