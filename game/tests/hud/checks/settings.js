// Settings persist (localStorage) and apply live through the engine.
const hud = lab.hud, a = game.actions;
const scale = () => a.definition('look_x').bindings.find((b) => 'mouseAxis' in b).scale;
const before = { scale: scale(), padRate: a.definition('look_x').padRate, dz: a.getDeadzone(), fov: game.cameraRig.settings.fov, invert: game.cameraRig.settings.invertY };
hud.settings.set({ mouseSensitivity: 2, padSensitivity: 1.5, padDeadzone: 0.25, fov: 85, invertY: true, uiScale: 1.25, textScale: 1.5, palette: 'orange_blue', toggleSprint: true, subtitleSize: 'XL' });
await sleep(300);
const after = { scale: scale(), padRate: a.definition('look_x').padRate, dz: a.getDeadzone(), fov: game.cameraRig.settings.fov, invert: game.cameraRig.settings.invertY,
  ui: getComputedStyle(document.getElementById('hud')).getPropertyValue('--ui'), t: getComputedStyle(document.getElementById('hud')).getPropertyValue('--t'),
  palette: document.getElementById('hud').classList.contains('pal-orange_blue'), sub: getComputedStyle(document.getElementById('hud')).getPropertyValue('--sub'),
  sprintToggle: a.definition('sprint').bindings.some((b) => 'virtual' in b && b.virtual.includes('toggle:ShiftLeft')) };
const stored = JSON.parse(localStorage.getItem('otr.settings.v1'));
// a fresh store reads the same values back (what a reload does)
const Store = hud.store.constructor;
const fresh = new Store(localStorage).get();
hud.settings.reset();
await sleep(100);
hud.settings.set({ mouseSensitivity: 2, fov: 85, uiScale: 1.25, textScale: 1.5, palette: 'orange_blue' });
// rebinding persists too
hud.controls.rebind('reload', 'kbm', [{ key: 'KeyT' }]);
const reboundT = a.definition('reload').bindings.some((b) => ('key' in b && b.key === 'KeyT') || ('virtual' in b && b.virtual.includes('KeyT')));
const storedBinds = JSON.parse(localStorage.getItem('otr.controls.v1'));
const clashT = hud.controls.clashes('reload', 'kbm', [{ key: 'KeyT' }]);
hud.controls.resetBindings();
await shot('settings-applied.png');
hud.settings.reset();
await sleep(200);
const reset = { scale: scale(), fov: game.cameraRig.settings.fov, invert: game.cameraRig.settings.invertY };
return { before, after, storedMouse: stored.mouseSensitivity, storedFov: stored.fov, freshFov: fresh.fov, freshUi: fresh.uiScale, reboundT, storedReload: !!storedBinds.overrides.reload, clashWithBandana: clashT, reset };
