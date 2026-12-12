// Drop at 100 m and 200 m fired level (bore level: no zero, no sight offset), read on the tall boards,
// compared with rules/tests/ballistics/__snapshots__/arsenal-table.txt. Also the zeroed POI at 100 m.
const gp = lab.gunplay, out = [];
const table = { bellweather_arbiter: { 100: 0.72, 200: 3.05 }, thackeray_m73_homesteader: { 100: 0.40, 200: 1.79 }, gristmill_trapdoor: { 100: 0.33, 200: 1.44 } };
const flight = { bellweather_arbiter: { 100: 0.388, 200: 0.813 }, thackeray_m73_homesteader: { 100: 0.293, 200: 0.632 }, gristmill_trapdoor: { 100: 0.264, 200: 0.564 } };
lab.tuning.sway = 0; lab.applyTuning();
for (const id of Object.keys(table)) {
  for (const d of [100, 200]) {
    lab.select(id, true); lab.steps(120);
    lab.tuning.sway = 0; lab.applyTuning();
    const b = lab.board(`board_${d}`);
    const eye = game.cameraRig.pos;
    // level aim at the board, a couple of metres up so the drop lands on it
    lab.aim({ x: b.x, y: eye.y, z: b.z });
    game.cameraRig.pitch = 0;
    lab.hold('aim', true); lab.steps(40);
    lab.setBoreLevel(true);
    const before = gp.reports.length;
    lab.press('fire'); lab.steps(2);
    lab.setBoreLevel(false);
    lab.steps(Math.ceil(flight[id][d] * 60) + 10);
    lab.hold('aim', false);
    const r = gp.reports[before];
    const h = r && r.hit;
    // the line of sight starts at the eye; in bore-level mode the bullet starts there too
    out.push({ id, d, what: h && h.what, range: h && +h.distanceM.toFixed(1), dropM: h && +h.dropM.toFixed(3), table: table[id][d], flightS: h && +h.flightS.toFixed(3), tableFlight: flight[id][d], energyJ: h && Math.round(h.energyJ) });
  }
}
lab.tuning.sway = 1; lab.applyTuning();
return out;
