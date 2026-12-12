#!/usr/bin/env node
/**
 * Smoke test: build, serve the build, boot the game headlessly (software WebGL2), wait for
 * the first chunks, fail on any console error or page error, take screenshots at 3 locations
 * x 2 times of day into game/screenshots/, and print engine stats.
 *
 *   npm run smoke                 full run (build + serve + shots)
 *   SMOKE_SKIP_BUILD=1 npm run smoke
 */
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'screenshots');
const PORT = Number(process.env.SMOKE_PORT || 4179);
const BASE = `http://127.0.0.1:${PORT}/`;
const WAIT_MS = Number(process.env.SMOKE_WAIT_MS || 240000);

// 3 locations x 2 times of day. Camera: third-person behind the cowboy unless noted.
const LOCATIONS = [
  { name: 'plains_to_mountains', x: 7150, z: 6050, yaw: 0, pitch: -8, cam: 'tp' },
  { name: 'scorch_mesas', x: 2200, z: 9200, yaw: 75, pitch: -4, cam: 'tp' },
  { name: 'hollerhorn_overlook', x: 6200, z: 3600, yaw: 20, pitch: -12, cam: 'fly', h: 140 },
];
const TIMES = [{ name: 'noon', hours: 12.5 }, { name: 'dusk', hours: 17.7 }];

function log(...a) { console.log('[smoke]', ...a); }

function waitForServer(url, timeoutMs) {
  const t0 = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      http.get(url, (res) => { res.resume(); resolve(); }).on('error', () => {
        if (Date.now() - t0 > timeoutMs) reject(new Error(`server did not start at ${url}`));
        else setTimeout(tryOnce, 250);
      });
    };
    tryOnce();
  });
}

async function main() {
  if (!process.env.SMOKE_SKIP_BUILD) {
    log('building...');
    const b = spawnSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
    if (b.status !== 0) throw new Error('build failed');
  }
  fs.mkdirSync(SHOTS, { recursive: true });

  log(`serving dist on ${BASE}`);
  const server = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stderr.on('data', (d) => process.stderr.write(`[preview] ${d}`));
  let browser;
  const errors = [];
  const warnings = [];
  try {
    await waitForServer(BASE, 30000);
    browser = await playwright.chromium.launch({
      args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('console', (m) => {
      const text = m.text();
      if (m.type() === 'error') errors.push(`console.error: ${text}`);
      else if (m.type() === 'warning') warnings.push(text);
    });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.stack || e.message}`));
    page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure() && r.failure().errorText}`));

    const first = LOCATIONS[0];
    const url = `${BASE}?x=${first.x}&z=${first.z}&time=${TIMES[0].hours}&daylen=0&yaw=${first.yaw}&pitch=${first.pitch}&cam=${first.cam}`;
    log(`boot ${url}`);
    const tBoot = Date.now();
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
    log(`game object ready in ${Date.now() - tBoot} ms`);

    const waitSettled = async () => {
      const t0 = Date.now();
      // settled twice in a row, a little apart (scatter rebuild happens a frame after data arrives)
      await page.waitForFunction(() => window.__game.settled(), null, { timeout: WAIT_MS, polling: 250 });
      await page.waitForTimeout(600);
      await page.waitForFunction(() => window.__game.settled(), null, { timeout: WAIT_MS, polling: 250 });
      return Date.now() - t0;
    };
    const firstMs = await waitSettled();
    log(`first chunks settled in ${firstMs} ms (${Date.now() - tBoot} ms after navigation)`);
    if (errors.length) throw new Error(`errors during boot:\n${errors.join('\n')}`);

    // ---- movement check: real keyboard input through the action map, physics and animation
    const pos = () => page.evaluate(() => { const g = window.__game.game; const p = g.player.transform.pos; const m = g.player.components.motor; return { x: p.x, y: p.y, z: p.z, agl: p.y - g.terrain.height(p.x, p.z), speed: Math.hypot(m.vel.x, m.vel.z), grounded: m.grounded, crouching: m.crouching }; });
    const p0 = await pos();
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1500);
    const p1 = await pos();
    await page.keyboard.down('ShiftLeft');
    await page.waitForTimeout(1200);
    const p2 = await pos();
    await page.screenshot({ path: path.join(SHOTS, 'sprinting.png') });
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.press('Space');
    let maxRise = 0;
    for (let i = 0; i < 10; i++) { await page.waitForTimeout(50); const p = await pos(); maxRise = Math.max(maxRise, p.agl); }
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(800);
    await page.keyboard.down('KeyC');
    await page.waitForTimeout(600);
    const pc = await pos();
    await page.keyboard.up('KeyC');
    const moved = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    log(`movement: walked ${moved.toFixed(2)} m north in 1.5 s (dz=${(p1.z - p0.z).toFixed(2)}), speed run=${p1.speed.toFixed(2)} sprint=${p2.speed.toFixed(2)} m/s, jump height above ground=${maxRise.toFixed(2)} m, crouching=${pc.crouching}, grounded=${pc.grounded}`);
    if (!(p1.z - p0.z < -3)) throw new Error('movement check failed: W did not move the player north');
    if (!(p2.speed > 6.5)) throw new Error('movement check failed: sprint speed not reached');
    if (!(maxRise > 0.3)) throw new Error('movement check failed: jump did not leave the ground');
    if (!pc.crouching) throw new Error('movement check failed: crouch');

    const results = [];
    for (const loc of LOCATIONS) {
      for (const t of TIMES) {
        await page.evaluate(({ loc, t }) => {
          const g = window.__game;
          g.setCamera(loc.cam === 'fly' ? 'fly' : 'tp', loc.yaw, loc.pitch);
          g.teleport(loc.x, loc.z, loc.cam === 'fly' ? g.game.terrain.height(loc.x, loc.z) + loc.h : undefined);
          g.setCamera(loc.cam, loc.yaw, loc.pitch);
          g.setTime(t.hours);
        }, { loc, t });
        const ms = await waitSettled();
        await page.waitForTimeout(400); // let the character settle onto the ground and animate
        const file = path.join(SHOTS, `${loc.name}_${t.name}.png`);
        await page.screenshot({ path: file });
        const stats = await page.evaluate(() => window.__game.stats());
        results.push({ shot: path.relative(ROOT, file), settleMs: ms, stats });
        log(`shot ${path.relative(ROOT, file)} (settled in ${ms} ms) region=${stats.region} draws=${stats.drawCalls} tris=${stats.triangles}`);
      }
    }

    // a close-up of the character in first and third person (not part of the 3x2 matrix)
    await page.evaluate(() => {
      const g = window.__game;
      g.setCamera('tp', 160, -6);
      g.teleport(7150, 6050);
      g.setTime(10);
      g.game.cameraRig.setZoom(2.3);
      // turn the cowboy to face the camera
      const p = g.game.player;
      p.components.motor.facing = p.transform.yaw = p.transform.prevYaw = (160 * Math.PI) / 180 - Math.PI;
    });
    await waitSettled();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SHOTS, 'character_closeup.png') });
    await page.evaluate(() => window.__game.setCamera('fp', 160, -30));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SHOTS, 'first_person_body.png') });

    const final = await page.evaluate(() => window.__game.stats());
    if (warnings.length) log(`console warnings (${warnings.length}):\n  ${warnings.slice(0, 10).join('\n  ')}`);
    if (errors.length) throw new Error(`errors:\n${errors.join('\n')}`);

    console.log('\n===== SMOKE STATS =====');
    for (const r of results) {
      const s = r.stats;
      console.log(`${r.shot}: region="${s.region}" settle=${r.settleMs}ms drawCalls=${s.drawCalls} triangles=${s.triangles} ` +
        `chunks=${s.terrain.loaded} terrainTris=${s.terrain.triangles} terrainMB=${(s.terrain.bytes / 1048576).toFixed(1)} ` +
        `scatterInst=${s.scatter.instances} scatterTris=${s.scatter.triangles} scatterCalls=${s.scatter.drawCalls}`);
    }
    console.log('final stats:', JSON.stringify(final, null, 1));
    console.log('SMOKE PASS');
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

main().catch((e) => { console.error('[smoke] FAIL:', e.message || e); process.exit(1); });
