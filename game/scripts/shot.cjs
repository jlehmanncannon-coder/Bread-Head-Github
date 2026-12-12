#!/usr/bin/env node
/**
 * Take screenshots of the built game at arbitrary URL parameters (serves dist/ itself).
 *   node scripts/shot.cjs out.png "x=7150&z=6050&time=12&cam=tp&yaw=0&pitch=-8" ["x=...&z=..." out2.png ...]
 * Pairs of (output path, query string). Waits until terrain + scatter are streamed in.
 */
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.SHOT_PORT || 4181);
const args = process.argv.slice(2);
if (args.length < 2 || args.length % 2) { console.error('usage: shot.cjs <out.png> <query> [<out.png> <query> ...]'); process.exit(2); }

(async () => {
  const server = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const up = () => new Promise((res) => http.get(`http://127.0.0.1:${PORT}/`, (r) => { r.resume(); res(true); }).on('error', () => res(false)));
  for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250));
  const browser = await playwright.chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let failed = false;
  try {
    for (let i = 0; i < args.length; i += 2) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { console.log(`[${m.type()}] ${m.text()}`); if (m.type() === 'error') failed = true; } });
      page.on('pageerror', (e) => { console.log(`[pageerror] ${e.message}`); failed = true; });
      await page.goto(`http://127.0.0.1:${PORT}/?daylen=0&${args[i + 1]}`);
      await page.waitForFunction(() => window.__game && window.__game.settled(), null, { timeout: 240000, polling: 250 });
      await page.waitForTimeout(800);
      await page.waitForFunction(() => window.__game.settled(), null, { timeout: 240000, polling: 250 });
      await page.screenshot({ path: args[i] });
      const s = await page.evaluate(() => window.__game.stats());
      console.log(`${args[i]}: ${s.region} draws=${s.drawCalls} tris=${s.triangles} chunks=${s.terrain.loaded} scatter=${s.scatter.instances}`);
      await page.close();
    }
  } finally { await browser.close(); server.kill(); }
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
