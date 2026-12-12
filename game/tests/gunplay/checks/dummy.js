// Shooting the dummy reports the right zone; the hat flies off.
const gp = lab.gunplay, out = [];
lab.reset();
lab.select('gristmill_trapdoor', true); lab.steps(60);
lab.tuning.sway = 0; lab.applyTuning();
for (const part of ['hat', 'head', 'torso', 'arm_l', 'leg_r']) {
  lab.aim('dummy_10', part);
  lab.hold('aim', true); lab.steps(30);
  lab.aim('dummy_10', part);
  const before = gp.reports.length;
  lab.press('fire'); lab.steps(30);
  lab.press('reload'); lab.steps(90);
  const r = gp.reports[before];
  out.push({ aimed: part, hit: r && r.hit && r.hit.what, zone: r && r.hit && r.hit.zone });
}
lab.hold('aim', false);
lab.tuning.sway = 1; lab.applyTuning();
const t = lab.target('dummy_10');
return { shots: out, hat: t.parts.find((p) => p.name === 'hat') };
