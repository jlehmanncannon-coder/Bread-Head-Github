/* eslint-disable */
// The HUD lab at any viewport size (scripts/lab.cjs is fixed at 1280x720). Same contract as lab.cjs --eval.
//   node tests/hud/shoot.cjs --size 1920x1080 --eval tests/hud/checks/shots.js [--query "..."]
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const http = require('node:http');
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }
const root = path.resolve(__dirname, '../..');
const args = process.argv.slice(2);
const val = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const [W, H] = val('size', '1920x1080').split('x').map(Number);
const PORT = 6900 + (process.pid % 90);
const BASE = `http://127.0.0.1:${PORT}/`;
const cache = `node_modules/.vite-hudshoot-${PORT}`;
const outDir = path.join(root, 'screenshots', 'labs', 'hud');
(async () => {
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true, env: { ...process.env, GAME_CACHE_DIR: cache } });
  const stop = () => { try { process.kill(-server.pid); } catch {} try { fs.rmSync(path.join(root, cache), { recursive: true, force: true }); } catch {} };
  process.on('exit', stop);
  let code = 0;
  try {
    const t0 = Date.now();
    await new Promise((res, rej) => { const tick = () => { const r = http.get(BASE, (x) => { x.resume(); res(); }); r.on('error', () => (Date.now() - t0 > 90000 ? rej(new Error('no server')) : setTimeout(tick, 250))); }; tick(); });
    const browser = await playwright.chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(240000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${BASE}?lab=hud&features=rules,hud&daylen=0&debug=0&res=${H}&${val('query', '')}`);
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 240000, polling: 250 });
    await page.waitForFunction(() => window.__game && window.__game.settled(), null, { timeout: 240000, polling: 250 }).catch(() => {});
    await page.waitForTimeout(600);
    await page.exposeFunction('__shot', async (name) => { fs.mkdirSync(outDir, { recursive: true }); await page.screenshot({ path: path.join(outDir, name), timeout: 180000 }); });
    for (let i = 0; i < args.length; i++) if (args[i] === '--eval') {
      const src = fs.readFileSync(path.resolve(args[i + 1]), 'utf8');
      const r = await page.evaluate(async (s) => { const F = Object.getPrototypeOf(async function () {}).constructor; return await new F('game', 'lab', 'sleep', 'shot', s)(window.__game.game, window.__lab, (ms) => new Promise((r) => setTimeout(r, ms)), window.__shot); }, src);
      console.log(`--- eval ${args[i + 1]}\n${JSON.stringify(r, null, 2)}`);
    }
    if (errors.length) { code = 1; console.error('ERRORS:\n' + [...new Set(errors)].join('\n')); }
    await browser.close();
  } catch (e) { code = 1; console.error(e); } finally { stop(); }
  process.exit(code);
})();
