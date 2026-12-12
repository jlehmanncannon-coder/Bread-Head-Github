// Recoil: the transient view kick must recover at least 85 % within the weapon's recovery_time_s, with no
// overshoot; the view then rests at the original aim plus the permanent residual (the player pulls that down).
const gp = lab.gunplay, out = {};
for (const id of ['bellweather_arbiter', 'thackeray_m73_homesteader', 'gristmill_trapdoor', 'kettleby_coach_gun']) {
  lab.select(id, true); lab.steps(60);
  lab.tuning.sway = 0; lab.applyTuning();
  lab.aim('bull_25'); lab.steps(30);
  const def = gp.arsenals.catalog.weapons[id];
  const p0 = game.cameraRig.pitch;
  lab.press('fire'); lab.steps(1);
  const residual = game.cameraRig.pitch - p0;
  const trace = [];
  let peak = 0, overshoot = 0, recoveredAt = null;
  for (let i = 0; i < 60; i++) {
    const tr = gp.player.out.aimOffset.pitch; // transient + sway (sway is 0 here), degrees
    if (i === 0) peak = tr;
    if (recoveredAt === null && tr <= peak * 0.15) recoveredAt = i / 60;
    overshoot = Math.min(overshoot, tr);
    if (i % 5 === 0) trace.push(+tr.toFixed(3));
    lab.steps(1);
  }
  out[id] = { kickDeg: +peak.toFixed(2), residualDeg: +(residual * 180 / Math.PI).toFixed(2), recovery_time_s: def.recoil.recovery_time_s,
    recovered85At_s: recoveredAt, overshootDeg: +overshoot.toFixed(4), pass: recoveredAt !== null && recoveredAt <= def.recoil.recovery_time_s + 1 / 60 && overshoot > -0.01, trace };
}
lab.tuning.sway = 1; lab.applyTuning();
return out;
