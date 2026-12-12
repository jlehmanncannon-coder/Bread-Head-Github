#!/usr/bin/env node
// Starts the demo dev server, opens it in headless Chromium, clicks "Start audio" and a few
// buttons, fails on any page error, and saves renders/demo.png. Port = 5900 + pid % 600.
const { spawn } = require('child_process');
const path = require('path');
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('/opt/node-tools/node_modules/playwright');
}
const ROOT = path.resolve(__dirname, '..');
const port = 5900 + (process.pid % 600);
(async () => {
  const srv = spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((res, rej) => {
    const to = setTimeout(() => rej(new Error('vite did not start')), 30000);
    srv.stdout.on('data', (d) => {
      if (String(d).includes('Local')) {
        clearTimeout(to);
        res();
      }
    });
  });
  const browser = await playwright.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  try {
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.click('#start');
    await page.waitForSelector('.weapon');
    const counts = await page.evaluate(() => ({ cards: document.querySelectorAll('.card').length, weapons: document.querySelectorAll('.weapon').length }));
    // Fire six shots from the first weapon, start a horse, start ambience and music.
    await page.click('.weapon button:nth-child(2)');
    await page.click('text=Start ambience');
    await page.click('text=Play >> nth=0');
    await page.waitForTimeout(1500);
    const meter = await page.textContent('#meter');
    await page.screenshot({ path: path.join(ROOT, 'renders', 'demo.png') });
    console.log(JSON.stringify({ port, ...counts, meter, errors }));
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    srv.kill();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
