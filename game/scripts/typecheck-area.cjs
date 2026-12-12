/* eslint-disable */
// Type-check the client but report (and fail on) only YOUR feature folders, plus the engine.
// Other owners' half-written features, and the sibling rules/ kit/ audio/ packages, never block you.
//
//   node scripts/typecheck-area.cjs gunplay
//   node scripts/typecheck-area.cjs gunplay npc
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const areas = process.argv.slice(2);
if (!areas.length) {
  console.error('usage: node scripts/typecheck-area.cjs <feature> [<feature> ...]');
  process.exit(2);
}
const root = path.resolve(__dirname, '..');
const r = spawnSync('npx', ['tsc', '--noEmit', '-p', 'tsconfig.json', '--pretty', 'false'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const lines = (r.stdout + r.stderr).split('\n').filter(Boolean);
const engine = ['src/sim/', 'src/engine/', 'src/physics/', 'src/render/', 'src/game/', 'src/main.ts', 'tests/engine/'];
const mine = [...engine];
for (const a of areas) mine.push(`src/features/${a}/`, `tests/${a}/`);
const isDiag = (l) => /^(src|tests|bench|\.\.)\//.test(l) || l.startsWith('vite.config');
const relevant = lines.filter((l) => mine.some((p) => l.startsWith(p)));
const others = lines.filter((l) => isDiag(l) && !relevant.includes(l));
if (relevant.length) {
  console.log(relevant.join('\n'));
  console.log(`\n${relevant.length} type error line(s) in ${areas.join(', ')} (or the engine).`);
  process.exit(1);
}
const byWhere = {};
for (const l of others) { const k = l.startsWith('../') ? l.split('/').slice(0, 4).join('/') : l.split('/').slice(0, 3).join('/'); byWhere[k] = (byWhere[k] || 0) + 1; }
const note = others.length ? ` (${others.length} error line(s) elsewhere ignored: ${Object.entries(byWhere).map(([k, n]) => `${k} ${n}`).join(', ')})` : '';
console.log(`${areas.join(', ')}: type-checks cleanly.${note}`);
