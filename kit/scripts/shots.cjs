/* eslint-disable */
// Headless screenshots of the kit gallery. Safe to run while other people are editing other
// areas: it uses its own dev server on its own port and loads only the area you name.
//
//   node scripts/shots.cjs --area rail                    sheet per category in that area
//   node scripts/shots.cjs --area rail --each             plus one image per entry
//   node scripts/shots.cjs --area rail --only vehicle/rail/loco   filter by category prefix
//   node scripts/shots.cjs --area rail --id rail_loco_american --view side --colliders --anchors
//   node scripts/shots.cjs --area rail --id some_id --variant some_variant
//   node scripts/shots.cjs                                 every area (fails if any area is broken)
//
// Views: iso (default), front, back, side, top. Images land in kit/screenshots/<area>/.
// Exits non-zero on any page error, console error, or area that fails to load.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('/opt/node-tools/node_modules/playwright');
}

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};

const area = value('area');
const PORT = Number(value('port') ?? 5300 + (process.pid % 600));
const BASE = `http://127.0.0.1:${PORT}/`;
const outDir = path.join(root, 'screenshots', area ?? 'all');

function waitForServer(timeoutMs) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(BASE, (res) => {
        res.resume();
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) reject(new Error('dev server did not start'));
        else setTimeout(tick, 250);
      });
    };
    tick();
  });
}

(async () => {
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: root,
    stdio: 'ignore',
    detached: true,
    env: { ...process.env, KIT_CACHE_DIR: `node_modules/.vite-shots-${PORT}` },
  });
  const stop = () => {
    try {
      process.kill(-server.pid);
    } catch {}
    try {
      fs.rmSync(path.join(root, `node_modules/.vite-shots-${PORT}`), { recursive: true, force: true });
    } catch {}
  };
  process.on('exit', stop);

  let failed = false;
  try {
    await waitForServer(60000);
    const browser = await playwright.chromium.launch({
      args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    });
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });

    const areaQuery = area ? `&areas=${encodeURIComponent(area)}` : '';
    const open = async (query) => {
      await page.goto(`${BASE}?shot=1${areaQuery}&${query}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__KIT__ && window.__KIT__.ready, null, { timeout: 120000 });
      await page.waitForTimeout(400);
      return page.evaluate(() => window.__KIT__);
    };
    const snap = async (file) => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file });
      console.log('  wrote', path.relative(root, file));
    };
    const safe = (s) => s.replace(/[^a-z0-9]+/gi, '_');

    const kit = await open('sheet=__none__');
    const only = value('only');
    const view = value('view') ?? 'iso';
    const extra = `view=${view}${flag('colliders') ? '&colliders=1' : ''}${flag('anchors') ? '&anchors=1' : ''}`;
    const allStats = [];

    if (value('id')) {
      const id = value('id');
      const variant = value('variant');
      const k = await open(`id=${encodeURIComponent(id)}${variant ? `&variant=${variant}` : ''}&${extra}`);
      allStats.push(...k.stats);
      await snap(path.join(outDir, 'single', `${id}${variant ? '.' + variant : ''}.${view}.png`));
    } else {
      const cats = [...new Set(kit.entries.map((e) => e.category))].filter((c) => !only || c.startsWith(only));
      for (const cat of cats) {
        const k = await open(`sheet=${encodeURIComponent(cat)}&${extra}`);
        allStats.push(...k.stats);
        await snap(path.join(outDir, 'sheets', `${safe(cat)}.${view}.png`));
      }
      if (flag('each')) {
        for (const e of kit.entries.filter((e) => !only || e.category.startsWith(only))) {
          await open(`id=${encodeURIComponent(e.id)}&${extra}`);
          await snap(path.join(outDir, 'each', safe(e.category), `${e.id}.${view}.png`));
        }
      }
    }

    console.log(`\n${kit.entries.length} entries loaded. Stats for what was rendered:`);
    console.log('id'.padEnd(44), 'tris'.padStart(7), 'meshes'.padStart(7), 'colliders'.padStart(10), '  size (m)');
    for (const s of allStats) {
      console.log(s.id.padEnd(44), String(s.triangles).padStart(7), String(s.meshes).padStart(7), String(s.colliders).padStart(10), ' ', s.size.join(' x '));
    }
    if (kit.error) errors.push(`gallery: ${kit.error}`);
    if (errors.length) {
      failed = true;
      console.error('\nERRORS:\n' + [...new Set(errors)].join('\n'));
    }
    await browser.close();
  } catch (e) {
    failed = true;
    console.error(e);
  } finally {
    stop();
  }
  process.exit(failed ? 1 : 0);
})();
