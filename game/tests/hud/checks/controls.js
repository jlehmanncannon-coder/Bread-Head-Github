// Every control-map action is registered with keyboard/mouse and gamepad bindings; no unintended duplicates;
// switching device swaps every visible glyph.
const hud = lab.hud, c = hud.controls, a = game.actions;
const isPad = (b) => 'padButton' in b || 'padAxis' in b || ('virtual' in b && /^(pocket|menu_tab):/.test(b.virtual));
const isKbm = (b) => 'key' in b || 'mouseButton' in b || 'mouseAxis' in b;
const devOfVirtual = (b) => { // gesture virtuals: look up the gesture's inputs
  const g = c.evaluator?.specs?.find((s) => s.name === b.virtual);
  return g ? (g.inputs.every((i) => 'padButton' in i || 'padAxis' in i) ? 'pad' : 'kbm') : null;
};
const missing = [], registered = [];
for (const e of c.plan.parsed) {
  const ids = c.plan.resolved.get(e.action) ?? [];
  for (const id of ids) {
    if (!a.has(id)) { missing.push(`${e.action} -> ${id} not registered`); continue; }
    const d = a.definition(id);
    const all = [...d.bindings, ...(d.negative ?? [])];
    const kbm = all.some((b) => isKbm(b) || ('virtual' in b && devOfVirtual(b) === 'kbm'));
    const pad = all.some((b) => isPad(b) || ('virtual' in b && devOfVirtual(b) === 'pad'));
    registered.push(id);
    if (!kbm || !pad) missing.push(`${e.action} -> ${id}: ${kbm ? '' : 'no kbm '}${pad ? '' : 'no pad'}`.trim());
  }
}
// duplicates: two different registered actions with identical binding lists (not union parents)
const sig = new Map();
const dup = [];
for (const id of a.ids()) {
  const p = c.plan.byId.get(id);
  if (p?.union) continue;
  const d = a.definition(id);
  const s = JSON.stringify([d.bindings, d.negative ?? []]);
  if (s === '[[],[]]') continue;
  if (sig.has(s)) dup.push(`${sig.get(s)} == ${id}`); else sig.set(s, id);
}
const conflicts = lab.conflicts();
// glyph swap
await lab.show('prompt-tap');
lab.device('kbm');
await sleep(200);
const visible = () => [...document.querySelectorAll('#hud .glyph[data-glyph]')].filter((el) => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');
const before = visible().map((el) => el.dataset.shown);
lab.device('pad', 'xbox');
await sleep(200);
const afterX = visible().map((el) => el.dataset.shown);
lab.device('pad', 'ps');
await sleep(200);
const afterP = visible().map((el) => el.dataset.shown);
await shot('glyphs-ps.png');
lab.device('kbm');
// the menus too: open settings (controls tab) and count glyphs per device
await lab.show('settings');
const menuK = visible().length;
lab.device('pad', 'xbox');
await sleep(100);
const menuPadOk = visible().every((el) => el.dataset.device || el.dataset.shown.startsWith('pad'));
lab.device('kbm');
await lab.show('clear');
return {
  controlMapActions: c.plan.parsed.length,
  registeredIds: registered.length,
  missing,
  duplicates: dup,
  conflicts: conflicts.filter((x) => x.kind === 'conflict').map((x) => `${x.device} ${x.input}: ${x.a} / ${x.b} (${x.detail})`),
  qualifiedShares: conflicts.filter((x) => x.kind === 'qualified').length,
  subcontextShares: conflicts.filter((x) => x.kind === 'subcontext').length,
  tapped: c.plan.tapped,
  rebinds: c.plan.rebinds,
  featureRebinds: c.featureRebinds,
  foreign: c.foreign,
  issues: c.plan.parsed.flatMap((e) => e.issues.map((i) => `${e.action}: ${i}`)),
  glyphs: { visible: before.length, kbm: before.every((s) => s.startsWith('kbm')), xbox: afterX.every((s) => s === 'pad:xbox'), ps: afterP.every((s) => s === 'pad:ps'), menuGlyphs: menuK, menuPadOk },
};
