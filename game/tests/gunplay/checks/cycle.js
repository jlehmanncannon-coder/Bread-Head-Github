// Every weapon: equip, fire until empty, reload, fire again, with no error.
const gp = lab.gunplay, out = [];
for (const w of gp.arsenals.list) {
  const rec = { id: w.id };
  try {
    lab.select(w.id, true);
    lab.steps(60);
    lab.aim('bull_25');
    const n0 = gp.reports.length;
    const charge = w.category === 'bow' || w.category === 'thrown';
    let guard = 0;
    const fireOnce = () => {
      if (charge) { lab.hold('fire', true); gp.input.inject('fire'); lab.steps(45); lab.hold('fire', false); lab.steps(40); }
      else { lab.press('fire'); lab.steps(2); lab.hold('fire', false); lab.steps(48); }
    };
    // empty it (melee and the lasso have no ammunition: just swing/throw twice)
    const cap = lab.hud().capacity;
    while (lab.hud().loaded > 0 && guard++ < 50) fireOnce();
    rec.firedDry = gp.reports.length - n0;
    rec.loadedAfter = lab.hud().loaded;
    lab.press('reload');
    let t = 0;
    while (t < 900 && (lab.hud().reloading || lab.hud().loaded === 0)) { lab.steps(10); t += 10; if (t === 20 && !lab.hud().reloading && lab.hud().loaded === 0) lab.press('reload'); }
    rec.reloadSteps = t;
    rec.loadedAfterReload = lab.hud().loaded;
    const n1 = gp.reports.length;
    fireOnce();
    rec.firedAgain = gp.reports.length - n1;
    rec.ok = w.shoots ? rec.firedDry >= Math.min(1, cap) && rec.firedAgain >= 1 : true;
  } catch (e) { rec.error = String(e && e.stack || e); rec.ok = false; }
  out.push(rec);
}
return { total: out.length, ok: out.filter((r) => r.ok).length, failed: out.filter((r) => !r.ok) };
