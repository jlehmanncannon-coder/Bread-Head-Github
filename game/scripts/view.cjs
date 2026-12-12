/* eslint-disable */
// Screenshots of the running game at any place, time and camera, with chosen features loaded.
// Uses its own dev server on its own port, so it is safe while other people are editing.
//
//   node scripts/view.cjs [--features rules,dressing] [--out screenshots/look] <name.png> "<query>" [<name.png> "<query>" ...]
//
// Query examples:  "x=7150&z=6050&time=17.5&cam=tp&yaw=20&pitch=-6"     "x=1950&z=7750&cam=fly&h=80&pitch=-25"
// Default features: none (the bare engine). Add `&debug=0` yourself if you want the overlay hidden (it is hidden by default here).
// Prints draw calls, triangles and CPU timings for each shot. Exits non-zero on any page or console error.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const root = path.resolve(__dirname, '..');
const raw = process.argv.slice(2);
const opt = {};
const rest = [];
for (let i = 0; i < raw.length; i++) {
  if (raw[i].startsWith('--')) { opt[raw[i].slice(2)] = raw[i + 1]; i++; } else rest.push(raw[i]);
}
if (rest.length < 2 || rest.length % 2) { console.error('usage: view.cjs [--features a,b] [--out dir] <name.png> "<query>" [...]'); process.exit(2); }

const PORT = Number(opt.port ?? 6900 + (process.pid % 700));
const BASE = `http://127.0.0.1:${PORT}/`;
const outDir = path.resolve(root, opt.out ?? 'screenshots/look');
const cache = `node_modules/.vite-view-${PORT}`;
const W = Number(opt.width ?? 1280), H = Number(opt.height ?? 720);

function waitForServer(timeoutMs) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(BASE, (res) => { res.resume(); resolve(); });
      req.on('error', () => (Date.now() - start > timeoutMs ? reject(new Error('dev server did not start')) : setTimeout(tick, 250)));
    };
    tick();
  });
}

(async () => {
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: root, stdio: 'ignore', detached: true, env: { ...process.env, GAME_CACHE_DIR: cache },
  });
  const stop = () => {
    try { process.kill(-server.pid); } catch {}
    try { fs.rmSync(path.join(root, cache), { recursive: true, force: true }); } catch {}
  };
  process.on('exit', stop);
  let failed = false;
  try {
    await waitForServer(120000);
    const browser = await playwright.chromium.launch({
      args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    });
    const features = encodeURIComponent(opt.features ?? 'none');
    for (let i = 0; i < rest.length; i += 2) {
      const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      const errors = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
      await page.goto(`${BASE}?daylen=0&debug=0&features=${features}&${rest[i + 1]}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__game && window.__game.settled(), null, { timeout: 420000, polling: 250 });
      await page.waitForTimeout(Number(opt.wait ?? 900));
      await page.waitForFunction(() => window.__game.settled(), null, { timeout: 420000, polling: 250 });
      const file = path.join(outDir, rest[i]);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file });
      const s = await page.evaluate(() => window.__game.stats());
      const f = await page.evaluate(() => window.__features);
      console.log(`${path.relative(root, file)}: ${s.region}  draws=${s.drawCalls} tris=${s.triangles} sim=${s.simMs.toFixed(2)}ms update=${s.updateMs.toFixed(2)}ms render(cpu)=${s.renderMs.toFixed(1)}ms features=[${f.installed.join(',')}]`);
      for (const x of f.failed) errors.push(`feature ${x.name}: ${x.error}`);
      if (errors.length) { failed = true; console.error('ERRORS:\n' + [...new Set(errors)].join('\n')); }
      await page.close();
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
