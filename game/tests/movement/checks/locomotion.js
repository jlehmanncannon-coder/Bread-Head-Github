// node scripts/lab.cjs movement --eval tests/movement/checks/locomotion.js
// Speeds, acceleration and stop times, input latency, turns, jumps and gaps, measured in fixed steps (60 Hz).
const DT = 1 / 60;
const C = lab.course;
const out = { speeds: {}, accel: {}, stop: {}, latency: {}, turn180: {}, turn90: {}, jump: {}, gaps: [], errors: [] };
const spec = { walk: 1.5, jog: 3.5, run: 5, sprint: 7, crouch: 2.2, aim: 2.8 };
const inputs = {
  walk: { moveY: 1, walk: true }, jog: { moveY: 0.7 }, run: { moveY: 1 }, sprint: { moveY: 1, sprint: true },
  crouch: { moveY: 1, crouch: true }, aim: { moveY: 1, aim: true },
};
const lane = () => { lab.place(C.sprint.x, C.sprint.z0 + 4, 0); lab.refill(); };

for (const [k, inp] of Object.entries(inputs)) {
  lane();
  const s = lab.run(90, inp);
  const v = s[s.length - 1].speed;
  const top = spec[k];
  let n = s.findIndex((x) => x.speed >= top * 0.98);
  out.speeds[k] = { measured: +v.toFixed(3), spec: top, errPct: +((100 * (v - top)) / top).toFixed(2) };
  out.accel[k] = { steps: n + 1, s: +((n + 1) * DT).toFixed(3) };
  // stop
  const st = lab.run(60, {});
  const m = st.findIndex((x) => x.speed < 0.05);
  out.stop[k] = { steps: m + 1, s: +((m + 1) * DT).toFixed(3) };
}
// sprint from run (spec 0.25 s from run)
lane(); lab.run(60, { moveY: 1 });
{ const s = lab.run(60, { moveY: 1, sprint: true }); const n = s.findIndex((x) => x.speed >= 7 * 0.98); out.accel.sprint_from_run = { steps: n + 1, s: +((n + 1) * DT).toFixed(3) }; }

// latency: steps between a new direction input and the velocity changing
lane();
{ const s = lab.run(3, { moveY: 1 }); out.latency.from_rest = s.findIndex((x) => x.speed > 0.001) + 1; }
lane(); lab.run(60, { moveY: 1 });
{ const s = lab.run(5, { moveX: 1 }); out.latency.run_to_right = s.findIndex((x) => x.vx > 0.01) + 1; }
lane(); lab.run(60, { moveY: 1, sprint: true });
{ const s = lab.run(5, { moveY: -1, sprint: true }); out.latency.sprint_reverse = s.findIndex((x) => x.vz > 0.01) + 1; }
lane(); lab.run(60, { moveY: 1 });
{ const s = lab.run(5, {}); out.latency.run_release = s.findIndex((x) => x.speed < 4.99) + 1; }

// 180 and 90 degree turns at each pace: time until moving the new way at 90% of the pace's speed
for (const k of ['walk', 'jog', 'run', 'sprint']) {
  const inp = inputs[k];
  lane(); lab.run(60, inp);
  const back = { ...inp, moveY: -inp.moveY };
  const s = lab.run(60, back);
  const rev = s.findIndex((x) => x.vz > 0.01) + 1;
  const full = s.findIndex((x) => x.vz > spec[k] * 0.9) + 1;
  out.turn180[k] = { reverse_steps: rev, to90pct_s: +(full * DT).toFixed(3) };
  lab.place(C.turnPad.x, C.turnPad.z + 3, 0); lab.run(60, inp);
  const side = { ...inp, moveY: 0, moveX: inp.moveY };
  const s2 = lab.run(60, side);
  const f2 = s2.findIndex((x) => x.vx > spec[k] * 0.9 * (k === 'jog' ? 0.7 : 1)) + 1;
  out.turn90[k] = { to90pct_s: +(f2 * DT).toFixed(3) };
}

// jumps: standing full and tapped, then distance on the flat at run and sprint
const jumpH = (held) => {
  lane(); lab.run(5, {});
  const y0 = lab.state().y;
  const s = [...lab.run(1, { jump: true, jumpHeld: true }), ...lab.run(80, { jumpHeld: held })];
  const peak = Math.max(...s.map((x) => x.y)) - y0;
  const land = s.findIndex((x, i) => i > 2 && x.grounded);
  return { height: +peak.toFixed(3), airtime_s: +((land + 1) * DT).toFixed(3) };
};
out.jump.held = jumpH(true);
out.jump.tapped = jumpH(false);
for (const k of ['run', 'sprint']) {
  lane(); lab.run(60, inputs[k]);
  const z0 = lab.state().z;
  const s = [...lab.run(1, { ...inputs[k], jump: true, jumpHeld: true }), ...lab.run(80, { ...inputs[k], jumpHeld: true })];
  const land = s.findIndex((x, i) => i > 2 && x.grounded);
  out.jump[`distance_${k}`] = +(z0 - s[land].z).toFixed(3);
}
// coyote time: run off the 1.2 m platform edge and press jump a few steps late
{
  const g = C.gaps[3];
  lab.place(g.x, g.zFrom + 4, 0);
  const s = lab.run(200, { moveY: 1 }, 1);
  const off = s.findIndex((x) => !x.grounded);
  out.jump.coyote_note = `left the edge at step ${off}`;
}
const coyote = (late) => {
  const g = C.gaps[8];
  lab.place(g.x, g.zFrom + 3, 0);
  let steps = 0, s;
  for (;;) { s = lab.step(1, { moveY: 1 }); steps++; if (!s.grounded || steps > 200) break; }
  for (let i = 0; i < late - 1; i++) lab.step(1, { moveY: 1 });
  const r = lab.run(30, { moveY: 1, jump: true, jumpHeld: true });
  return r.some((x) => x.vy > 3);
};
out.jump.coyote = { at_4_steps: coyote(5), at_7_steps: coyote(7), at_9_steps: coyote(9) };
// jump buffer: press 0.1 s before landing
{
  lane(); lab.run(5, {});
  lab.run(1, { jump: true, jumpHeld: true }); let r = lab.run(200, { jumpHeld: true }).findIndex((x) => x.grounded);
  lane(); lab.run(5, {});
  lab.run(1, { jump: true, jumpHeld: true });
  const pre = lab.run(Math.max(1, r - 6), { jumpHeld: true });
  const after = lab.run(30, { jump: true, jumpHeld: true });
  out.jump.buffer_6_steps_early = after.some((x) => x.vy > 3);
}

// gaps: sprint and run along the platforms, jump at the edge
for (const pace of ['run', 'sprint']) {
  for (const g of C.gaps) {
    lab.place(g.x, g.zFrom + 4.5, 0, g.height);
    let jumped = false, s, n = 0;
    while (n++ < 240) {
      const st = lab.state();
      const jumpNow = !jumped && st.z <= g.zFrom + 0.2;
      s = lab.step(1, { ...inputs[pace], jump: jumpNow, jumpHeld: true });
      if (jumpNow) jumped = true;
      if (jumped && s.grounded && n > 10) break;
    }
    const ok = s.y > g.height - 0.2 && s.z < g.zTo;
    out.gaps.push({ pace, width: g.width, cleared: ok });
  }
}
const best = (pace) => Math.max(0, ...out.gaps.filter((x) => x.pace === pace && x.cleared).map((x) => x.width));
out.gapSummary = { run: best('run'), sprint: best('sprint'), spec: { run: 3.3, sprint: 4.5 } };
return out;
