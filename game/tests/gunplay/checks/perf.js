// Allocation over 500 shots (heap after vs before, steady state) and simulation cost per step with 100+
// projectiles in flight. CPU only: headless frame rate means nothing on a shared machine.
const gp = lab.gunplay;
const mem = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
lab.select('ostrander_m93', true); lab.steps(60);
lab.aim('bull_100');
// warm up (zero cache, load cache, pools)
for (let i = 0; i < 60; i++) { lab.press('fire'); lab.steps(8); if (lab.hud().loaded === 0) { gp.refill(gp.player); lab.press('reload'); lab.steps(110); } }
await sleep(500);
const h0 = mem();
let shots = 0; const t0 = performance.now();
const before = gp.reports.length;
while (shots < 500) {
  lab.press('fire'); lab.steps(8);
  if (lab.hud().loaded === 0) { gp.refill(gp.player); lab.press('reload'); lab.steps(110); }
  shots = gp.reports.length - before;
}
const simMs = performance.now() - t0;
await sleep(1500);
const h1 = mem();
// 100+ projectiles in flight: shotgun pellets fired up and away (long flights)
lab.select('kettleby_coach_gun', true); lab.steps(60);
game.cameraRig.pitch = 0.5;
let live = 0, guard = 0;
while (live < 100 && guard++ < 40) { lab.press('fire'); lab.steps(2); gp.refill(gp.player); if (lab.hud().loaded === 0) { lab.press('reload'); lab.steps(100); } live = gp.stats().live; }
const samples = [], ball = [];
for (let i = 0; i < 30; i++) {
  const t = performance.now(); lab.steps(1); samples.push(performance.now() - t); ball.push(gp.lastBallisticsMs);
}
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
return {
  shots, heapBeforeMB: +(h0 / 1048576).toFixed(2), heapAfterMB: +(h1 / 1048576).toFixed(2), heapGrowthKB: Math.round((h1 - h0) / 1024),
  msPerShotIncludingSteps: +(simMs / shots).toFixed(3), liveProjectiles: live, liveAtEnd: gp.stats().live,
  fullStepMsMedian: +med(samples).toFixed(3), ballisticsMsMedian: +med(ball).toFixed(3),
};
