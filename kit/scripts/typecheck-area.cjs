/* eslint-disable */
// Type-check the whole kit but report (and fail on) only YOUR area, plus core and gallery.
// Other owners' half-written areas never block you.
//
//   node scripts/typecheck-area.cjs rail
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const area = process.argv[2];
if (!area) {
  console.error('usage: node scripts/typecheck-area.cjs <area folder name>');
  process.exit(2);
}
const root = path.resolve(__dirname, '..');
const r = spawnSync('npx', ['tsc', '--noEmit', '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: root, encoding: 'utf8' });
const lines = (r.stdout + r.stderr).split('\n').filter(Boolean);
const mine = [`src/areas/${area}/`, `tests/${area}/`, 'src/core/', 'src/gallery/'];
const relevant = lines.filter((l) => mine.some((p) => l.startsWith(p)));
const others = lines.filter((l) => /^src\/areas\/|^tests\//.test(l) && !relevant.includes(l)).length;
if (relevant.length) {
  console.log(relevant.join('\n'));
  console.log(`\n${relevant.length} type error line(s) in area "${area}" (or core/gallery).`);
  process.exit(1);
}
console.log(`Area "${area}" type-checks cleanly.${others ? ` (${others} error line(s) in other areas ignored.)` : ''}`);
