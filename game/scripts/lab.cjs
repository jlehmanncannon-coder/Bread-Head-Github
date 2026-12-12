/* eslint-disable */
// Run a feature's lab (test scene) headlessly: screenshots and scripted checks.
// Uses its own dev server on its own port, and loads only the features you name, so it is safe
// to run while other people are editing other features.
//
//   node scripts/lab.cjs gunplay                              boot the lab, fail on any error
//   node scripts/lab.cjs gunplay --shot range.png             screenshot (repeatable; saved in screenshots/labs/gunplay/)
//   node scripts/lab.cjs gunplay --query "cam=fp&time=17"     extra URL parameters
//   node scripts/lab.cjs gunplay --features gunplay,npc       features to install (default: just the lab's, plus its requires)
//   node scripts/lab.cjs gunplay --eval checks/fire.js        run a script in the page and print its JSON result
//   node scripts/lab.cjs gunplay --wait 1500                  let the scene run this many ms before shots/eval
//
// An --eval file is the BODY of an async function. It runs in the page with `game` (the Game),
// `lab` (window.__lab), and `sleep(ms)` available, and must `return` something JSON-serialisable.
// To take pictures part-way through, call `await shot('name.png')`.
// Headless pages have no pointer lock and software rendering: drive the lab through helpers you
// publish on window.__lab, and measure in simulation steps or milliseconds of CPU, not frame rate.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const lab = args[0];
if (!lab || lab.startsWith('--')) { console.error('usage: node scripts/lab.cjs <feature> [options]'); process.exit(2); }
const values = (name) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const value = (name) => values(name)[0] ?? null;

const PORT = Number(value('port') ?? 6100 + (process.pid % 700));
const BASE = `http://127.0.0.1:${PORT}/`;
const outDir = path.join(root, 'screenshots', 'labs', lab);
const cache = `node_modules/.vite-lab-${PORT}`;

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
    await waitForServer(90000);
    const browser = await playwright.chromium.launch({
      args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

    const features = value('features') ?? lab;
    const query = `lab=${encodeURIComponent(lab)}&features=${encodeURIComponent(features)}&daylen=0&${value('query') ?? ''}`;
    await page.goto(`${BASE}?${query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 240000, polling: 250 });
    await page.waitForFunction(() => window.__game && window.__game.settled(), null, { timeout: 240000, polling: 250 }).catch(() => errors.push('world never settled'));
    await page.waitForTimeout(Number(value('wait') ?? 600));

    const snap = async (name) => {
      const file = path.isAbsolute(name) ? name : path.join(outDir, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await page.screenshot({ path: file });
      console.log('  wrote', path.relative(root, file));
    };
    await page.exposeFunction('__shot', snap);

    const report = await page.evaluate(() => ({ features: window.__features, labError: window.__lab.error ?? null }));
    console.log(`installed: ${report.features.installed.join(', ') || '(none)'}`);
    for (const f of report.features.failed) errors.push(`feature ${f.name}: ${f.error}`);
    if (report.labError) errors.push(`lab: ${report.labError}`);

    for (const file of values('eval')) {
      const body = fs.readFileSync(path.resolve(file), 'utf8');
      const result = await page.evaluate(async (src) => {
        const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const fn = new AsyncFunction('game', 'lab', 'sleep', 'shot', src);
        return await fn(window.__game.game, window.__lab, sleep, window.__shot);
      }, body);
      console.log(`--- eval ${file}\n${JSON.stringify(result, null, 2)}`);
    }
    for (const name of values('shot')) await snap(name);

    const s = await page.evaluate(() => window.__game.stats());
    console.log(`stats: sim ${s.simMs.toFixed(2)} ms, update ${s.updateMs.toFixed(2)} ms, draws ${s.drawCalls}, tris ${s.triangles}`);
    if (errors.length) { failed = true; console.error('\nERRORS:\n' + [...new Set(errors)].join('\n')); }
    await browser.close();
  } catch (e) {
    failed = true;
    console.error(e);
  } finally {
    stop();
  }
  process.exit(failed ? 1 : 0);
})();
