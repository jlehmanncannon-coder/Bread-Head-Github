// Per-frame update cost with everything visible, and no DOM writes when nothing changes.
const hud = lab.hud;
await lab.show('prompt-world');
lab.setMounted(true);
hud.subtitle({ speaker: 'Lettie', text: 'Forty-one to forty. You son of a gun.', seconds: 999 });
hud.objective('Ride to Adequate.');
hud.crosshair(() => ({ visible: true, spread_rad: 0.02 }));
lab.fake.tier = 3; lab.fake.trail = 60;
lab.animate(true);
game.stop();
await sleep(100);
// warm up
for (let i = 0; i < 120; i++) hud.update(1 / 60);
const N = 1200;
let t0 = performance.now();
for (let i = 0; i < N; i++) { game.cameraRig.yaw += 0.003; hud.update(1 / 60); }
const animatedMs = (performance.now() - t0) / N;
// nothing changing: freeze the fake data and the camera, settle, then watch the DOM
lab.animate(false);
for (let i = 0; i < 600; i++) hud.update(1 / 60);
const before = lab.domWrites();
const muts = [];
const mo = new MutationObserver((recs) => muts.push(...recs.map((r) => `${r.type}:${r.target.className || r.target.nodeName}:${r.attributeName || ''}`)));
mo.observe(document.getElementById('hud'), { subtree: true, childList: true, attributes: true, characterData: true });
t0 = performance.now();
for (let i = 0; i < N; i++) hud.update(1 / 60);
const idleMs = (performance.now() - t0) / N;
await sleep(0);
mo.disconnect();
const writes = lab.domWrites() - before;
hud.crosshair(null);
game.start();
return { animatedMsPerFrame: Math.round(animatedMs * 1000) / 1000, idleMsPerFrame: Math.round(idleMs * 1000) / 1000, domWritesWhenIdle: writes, mutationsWhenIdle: muts.length, sample: [...new Set(muts)].slice(0, 10) };
