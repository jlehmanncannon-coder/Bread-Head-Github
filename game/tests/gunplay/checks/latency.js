// Input-to-shot latency in fixed steps for every weapon, from Ready (the doc's target: 0 frames, A.1).
// Charge weapons (bows, throws) are measured from the release, which is their trigger.
const gp = lab.gunplay, out = [];
for (const w of gp.arsenals.list) {
  if (!w.shoots) continue;
  try {
    lab.select(w.id, true);
    lab.steps(90); // finish any draw, cock or chamber
    lab.aim('bull_25');
    const n0 = gp.reports.length;
    let press = game.stepper.tick, shotTick = -1;
    if (w.category === 'bow' || w.category === 'thrown') {
      lab.hold('fire', true); gp.input.inject('fire');
      lab.steps(60);
      press = game.stepper.tick;
      lab.hold('fire', false);
      lab.steps(3);
    } else {
      lab.press('fire');
      lab.steps(3);
    }
    const r = gp.reports[n0];
    shotTick = r ? r.shotTick : -1;
    out.push({ id: w.id, steps: r ? shotTick - press : null, ms: r ? +r.inputToShotMs.toFixed(2) : null });
  } catch (e) { out.push({ id: w.id, error: String(e) }); }
}
const zero = out.filter((r) => r.steps === 0).length;
return { weapons: out.length, zeroStepShots: zero, notZero: out.filter((r) => r.steps !== 0), table: out.map((r) => `${r.id}:${r.steps}`).join(' ') };
