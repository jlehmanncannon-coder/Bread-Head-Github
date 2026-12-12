// Every control-map action is registered with keyboard/mouse and gamepad bindings; no unintended duplicates;
// switching device swaps every visible glyph.
const hud = lab.hud, c = hud.controls, a = game.actions;
const CM = (id) => c.plan.parsed.find((e) => e.action === id) && { kbm: c.plan.parsed.find((e) => e.action === id).kbm.map((g) => g.text).join(' | ') || '-', pad: c.plan.parsed.find((e) => e.action === id).pad.map((g) => g.text).join(' | ') || '-' };
const isPad = (b) => 'padButton' in b || 'padAxis' in b || ('virtual' in b && /^(pocket|menu_tab):/.test(b.virtual));
const isKbm = (b) => 'key' in b || 'mouseButton' in b || 'mouseAxis' in b;
const devOfVirtual = (b) => { // gesture virtuals: look up the gesture's inputs
  const g = c.evaluator?.specs?.find((s) => s.name === b.virtual);
  return g ? (g.inputs.every((i) => 'padButton' in i || 'padAxis' in i) ? 'pad' : 'kbm') : null;
};
// per control-map action: every id it resolves to is registered, and between them they have a keyboard/mouse and a pad binding
const missing = [], registered = [], unregistered = [];
for (const e of c.plan.parsed) {
  const ids = c.plan.resolved.get(e.action) ?? [];
  let kbm = false, pad = false;
  for (const id of ids) {
    if (!a.has(id)) { unregistered.push(`${e.action} -> ${id}`); continue; }
    const d = a.definition(id);
    const all = [...d.bindings, ...(d.negative ?? [])];
    kbm ||= all.some((b) => isKbm(b) || ('virtual' in b && devOfVirtual(b) === 'kbm'));
    pad ||= all.some((b) => isPad(b) || ('virtual' in b && devOfVirtual(b) === 'pad'));
    registered.push(id);
  }
  if (!ids.length) unregistered.push(e.action);
  if (!kbm || !pad) missing.push(`${e.action}: ${kbm ? '' : 'no kbm '}${pad ? '' : 'no pad'} (map says kbm "${CM(e.action).kbm}", pad "${CM(e.action).pad}")`.trim());
}
// duplicates: two different registered actions with identical binding lists (not union parents)
// identical binding sets are only unintended when the two actions can be live at the same time
const ctxOverlap = (x, y) => { if (x === y) return true; const ex = (q) => q === 'menu' || q.startsWith('modal_') || q === 'fly'; if (ex(x) || ex(y)) return false; if (x === 'any' || y === 'any' || x === 'dev' || y === 'dev') return true; const par = (q) => (q === 'aiming' || q === 'melee' ? 'on_foot' : q); return par(x) === par(y); };
const sig = new Map();
const dup = [], dupByContext = [];
for (const id of a.ids()) {
  const p = c.plan.byId.get(id);
  if (p?.union) continue;
  const d = a.definition(id);
  const s = JSON.stringify([d.bindings, d.negative ?? []]);
  if (s === '[[],[]]') continue;
  const prev = sig.get(s);
  if (prev) {
    const pa = c.plan.byId.get(prev), pb = p;
    const sub = pa && pb && pa.context !== pb.context;
    (pa && pb && ctxOverlap(pa.context, pb.context) && !sub ? dup : dupByContext).push(`${prev} [${pa?.context}] == ${id} [${pb?.context}]`);
  } else sig.set(s, id);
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
  unregistered,
  duplicates: dup,
  sameBindingsDifferentContext: dupByContext,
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
