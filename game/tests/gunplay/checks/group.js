// Rested, aimed shots at the 25 m bullseye (re-aimed at the centre before each shot, steady breath held):
// every hit must land inside the cone the doc states (ADS spread + sway at 25 m).
const gp = lab.gunplay;
const res = {};
for (const id of ['bellweather_arbiter', 'thackeray_m73_homesteader', 'gristmill_trapdoor']) {
  lab.reset(); lab.select(id, true); lab.steps(60);
  const def = gp.arsenals.catalog.weapons[id];
  const before = gp.reports.length;
  lab.hold('aim', true); lab.hold('steady', true);
  for (let i = 0; i < 10; i++) {
    lab.aim('bull_25'); lab.steps(id === 'gristmill_trapdoor' ? 80 : 40);
    lab.aim('bull_25'); lab.press('fire'); lab.steps(12);
    if (lab.hud().loaded === 0) { lab.press('reload'); lab.steps(90); }
  }
  lab.hold('aim', false); lab.hold('steady', false);
  lab.steps(20);
  const c = lab.aimPoint('bull_25');
  const pts = gp.reports.slice(before).filter((r) => r.hit).map((r) => {
    const p = r.hit.point;
    return Math.hypot(p.x - c.x, p.y - c.y); // the face is perpendicular to z
  });
  const sway = (def.sway?.ads_amp_deg ?? 0) * 0.2; // steady breath ×0.2 (E.3)
  const coneDeg = def.spread.ads_deg + sway;
  res[id] = { shots: pts.length, maxRadiusM: +Math.max(...pts).toFixed(3), meanRadiusM: +(pts.reduce((a, b) => a + b, 0) / pts.length).toFixed(3),
    allowedM: +(Math.tan(coneDeg * Math.PI / 180) * 25 + 0.01).toFixed(3), adsSpreadDeg: def.spread.ads_deg, swayDeg: sway };
  res[id].pass = res[id].maxRadiusM <= res[id].allowedM;
}
return res;
