/* eslint-disable */
// Type-check the whole package but report (and fail on) only YOUR area, plus core.
// Other owners' half-written areas never block you.
//
//   node scripts/typecheck-area.cjs ballistics
//   node scripts/typecheck-area.cjs ballistics damage      (several areas)
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const areas = process.argv.slice(2);
if (!areas.length) {
  console.error('usage: node scripts/typecheck-area.cjs <area> [<area> ...]');
  process.exit(2);
}
const root = path.resolve(__dirname, '..');
const r = spawnSync('npx', ['tsc', '--noEmit', '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: root, encoding: 'utf8' });
const lines = (r.stdout + r.stderr).split('\n').filter(Boolean);
const mine = ['src/core/', 'tests/core/', 'tests/helpers/'];
for (const a of areas) mine.push(`src/${a}/`, `tests/${a}/`);
const relevant = lines.filter((l) => mine.some((p) => l.startsWith(p)));
const others = lines.filter((l) => /^(src|tests)\//.test(l) && !relevant.includes(l)).length;
if (relevant.length) {
  console.log(relevant.join('\n'));
  console.log(`\n${relevant.length} type error line(s) in ${areas.join(', ')} (or core).`);
  process.exit(1);
}
console.log(`${areas.join(', ')}: type-checks cleanly.${others ? ` (${others} error line(s) in other areas ignored.)` : ''}`);
