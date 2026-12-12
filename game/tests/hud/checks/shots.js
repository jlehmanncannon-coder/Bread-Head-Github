// Screenshot gallery: every state with keyboard and gamepad glyphs, the core HUD over bright and dark scenes.
// Query: shotset=all|core|menus|dialogue  res=720|1080 (label only; the viewport comes from the runner)
const q = new URLSearchParams(location.search);
const set = q.get('shotset') ?? 'all';
const res = q.get('res') ?? `${innerHeight}`;
const sets = {
  core: ['core', 'core-mounted', 'core-gilded', 'prompt-tap', 'prompt-hold', 'prompt-world', 'prompt-disabled', 'toasts', 'subtitle', 'pocket'],
  dialogue: ['choice-1', 'choice-2', 'choice-3', 'reflex', 'fib'],
  menus: ['pause', 'map', 'journal', 'satchel', 'horse', 'settings', 'settings-camera', 'settings-access', 'title', 'firstrun'],
};
const states = set === 'all' ? [...sets.core, ...sets.dialogue, ...sets.menus] : sets[set];
const written = [];
lab.animate(false);
for (const scene of set === 'core' || set === 'all' ? ['bright', 'dark'] : ['bright']) {
  lab.scene(scene);
  for (const dev of ['kbm', 'pad']) {
    lab.device(dev, 'xbox');
    for (const s of states) {
      if (scene === 'dark' && !s.startsWith('core') && !s.startsWith('prompt') && s !== 'subtitle') continue;
      await lab.show(s);
      await sleep(s === 'map' ? 900 : 450);
      const name = `${res}-${scene}-${dev}-${s}.png`;
      await shot(name);
      written.push(name);
    }
  }
}
lab.device(null);
return { written: written.length };
