// choose() resolves by mouse, by keys, by gamepad navigation and by time-out to the default.
const hud = lab.hud;
const opts = [{ key: 'a', label: 'Robbed an undertaker.', tag: 'blame' }, { key: 'b', label: 'A wedding. Not mine.', tag: 'half_truth' }, { key: 'c', label: 'Locked.', disabled: true, reason: 'Not today' }, { key: 'd', label: '[Stare at the horizon.]', tag: 'deflect' }];
const key = (code, ms = 600) => new Promise((r) => { window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); setTimeout(() => { window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); setTimeout(r, 300); }, ms); });
const out = {};
// mouse
let p = hud.choose('CAPTAIN: Where have you been?', opts, { witnesses: ['chr_captain', 'chr_lettie'] });
await sleep(500);
document.querySelectorAll('.choice .opt')[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
out.mouse = await p;
await sleep(700);
// mouse on a disabled option does nothing; then keys: number key 4
p = hud.choose('CAPTAIN: And?', opts, {});
await sleep(500);
document.querySelectorAll('.choice .opt')[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
await sleep(200);
out.disabledIgnored = hud.openChoice !== null;
await key('Digit4');
out.keysNumber = await Promise.race([p, sleep(4000).then(() => 'timeout')]);
await sleep(700);
// keys: arrow down twice (skips the disabled one) then Enter
p = hud.choose('CAPTAIN: Well?', opts, {});
await sleep(500);
await key('ArrowDown');
await key('ArrowDown');
out.selectedAfterArrows = hud.openChoice?.selected;
await key('Enter');
out.keysNav = await Promise.race([p, sleep(4000).then(() => 'timeout')]);
await sleep(700);
// gamepad: d-pad down then A
const pad = { id: 'Lab pad (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false, touched: false })), axes: [0, 0, 0, 0] };
const real = navigator.getGamepads.bind(navigator);
navigator.getGamepads = () => [pad];
const press = (i, ms = 600) => new Promise((r) => { pad.buttons[i].value = 1; pad.buttons[i].pressed = true; setTimeout(() => { pad.buttons[i].value = 0; pad.buttons[i].pressed = false; setTimeout(r, 400); }, ms); });
p = hud.choose('LETTIE: Where’d you learn that.', opts, {});
await sleep(500);
await press(13);
out.deviceAfterPad = hud.controls.device;
out.glyphsShownPad = [...document.querySelectorAll('.choice .glyph')].filter((el) => el.offsetParent).map((el) => el.dataset.shown).every((s) => s.startsWith('pad'));
await press(0);
out.gamepad = await Promise.race([p, sleep(4000).then(() => 'timeout')]);
navigator.getGamepads = real;
await sleep(700);
hud.controls.force(null);
hud.controls.setDevice('kbm');
// time-out to the default
const t0 = performance.now();
out.timeout = await hud.choose('LETTIE: Where’d you learn that.', opts, { timer_s: 1.5, defaultKey: 'd' });
out.timeoutAfterS = Math.round((performance.now() - t0) / 100) / 10;
await sleep(700);
// a real script block, parsed by the rules package, answered by key
p = lab.runChoice(1);
await sleep(600);
await shot('choice-script.png');
await key('Digit3');
out.scriptChoice = await Promise.race([p, sleep(5000).then(() => 'timeout')]);
out.feedToasts = [...document.querySelectorAll('.toast')].map((t) => t.textContent);
return out;
