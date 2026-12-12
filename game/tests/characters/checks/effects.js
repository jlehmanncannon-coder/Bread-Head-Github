// Each hit zone produces its specified effect (gunplay C.2/C.3/C.6), through the damage rules.
const c = game.api.characters;
const g = lab.ids.gallery, L = lab.ids.lineup;
const out = { failures: [] };
const ev = {};
for (const k of ['figure:hat_off', 'figure:disarmed', 'figure:downed', 'figure:died', 'figure:hit']) { ev[k] = 0; game.events.on(k, () => ev[k]++); }
const check = (cond, msg) => { if (!cond) out.failures.push(msg); };
// hat: comes off, no health lost
{ const before = c.status(g[0]).health; const s = lab.hit(g[0], 'hat', 500); out.hat = { before, after: s.health, hatOn: s.wounds.hatOn, loose: c.looseHats().length };
  check(!s.wounds.hatOn && s.health === before && c.looseHats().length >= 1, 'hat hit should remove the hat and not health'); }
// hand: disarm
{ const s = lab.hit(g[1], 'hand_r', 500); out.hand = { holdsWeapon: s.wounds.holdsWeapon }; check(!s.wounds.holdsWeapon, 'hand hit should disarm'); }
// held weapon: disarm
{ const s = lab.hit(g[5], 'weapon', 500); out.weapon = { holdsWeapon: s.wounds.holdsWeapon, health: s.health, max: s.maxHealth }; check(!s.wounds.holdsWeapon && s.health === s.maxHealth, 'weapon hit should disarm without harm'); }
// torso: stagger (>= 25 damage)
{ const s = lab.hit(g[3], 'torso', 500); out.torso = { health: s.health, staggerS: +s.wounds.staggerS.toFixed(2) }; check(s.wounds.staggerS > 0 && s.alive, 'torso hit should stagger'); }
// arm: arm wing
{ const s = lab.hit(g[4], 'arm_r', 500); out.arm = { armWingS: s.wounds.armWingS, holds: s.wounds.holdsWeapon }; check(s.wounds.armWingS > 0, 'arm hit should wing'); }
// buckle: trousers
{ const s = lab.hit(g[2], 'buckle', 300); out.buckle = { trousersDown: s.wounds.trousersDown, stunS: s.wounds.stunS }; check(s.wounds.trousersDown, 'buckle hit should drop trousers'); }
// leg: limp, and the figure really moves slower
{
  const id = L[2];
  const r = c.rec(id);
  c.brains.delete(id);
  const run = async () => {
    const p0 = { ...r.e.transform.pos };
    for (let i = 0; i < 40; i++) { const inp = r.e.components.motorInput; inp.moveX = 0; inp.moveY = 1; inp.walk = false; inp.sprint = false; inp.viewYaw = 0; await sleep(25); }
    const p1 = { ...r.e.transform.pos };
    const t0 = performance.now(); const q0 = { ...r.e.transform.pos };
    for (let i = 0; i < 40; i++) { const inp = r.e.components.motorInput; inp.moveX = 0; inp.moveY = 1; inp.walk = false; inp.sprint = false; inp.viewYaw = 0; await sleep(25); }
    const dt = (performance.now() - t0) / 1000;
    void p0; void p1;
    return Math.hypot(r.e.transform.pos.x - q0.x, r.e.transform.pos.z - q0.z) / dt;
  };
  const healthy = await run();
  const s = lab.hit(id, 'leg_l', 500);
  const hurt = await run();
  out.leg = { limpS: +s.wounds.limpS.toFixed(2), moveSpeedMult: s.wounds.moveSpeedMult, healthySpeed: +healthy.toFixed(2), limpSpeed: +hurt.toFixed(2) };
  check(s.wounds.limpS > 0 && hurt < healthy * 0.8, 'leg hit should limp and slow the figure');
}
// head: a strong round kills
{ const s = lab.hit(L[4], 'head', 900); out.head = { alive: s.alive }; check(!s.alive, 'a 900 J head shot should kill a townsman'); }
// downed: body hit that just empties HP (overflow < 25), then revive gets him up
{
  const id = L[5];
  const max = c.status(id).maxHealth;
  // energy so that one torso hit deals max + 5 damage: E = ((max + 5) / 2.25)^2
  const E = Math.pow((max + 5) / 2.25, 2);
  const s = lab.hit(id, 'torso', E);
  out.downed = { maxHp: max, downed: s.downed, alive: s.alive };
  check(s.downed && s.alive, 'a body hit just past 0 HP should down, not kill');
  await sleep(1200);
  const rv = lab.revive(id);
  out.downed.revived = { alive: rv.alive, downed: rv.downed, health: rv.health };
  check(rv.alive && !rv.downed, 'revive should get him up');
}
// nonlethal never kills
{
  const id = L[6];
  let s;
  for (let i = 0; i < 25; i++) s = c.damage({ targetId: id, sourceId: c.playerId, zone: 'head', energy_j: 3000, kind: 'blunt', damage: 80, nonlethal: true, point: game.player.transform.pos, direction: { x: 0, y: 0, z: -1 } });
  for (let i = 0; i < 10; i++) s = lab.hit(id, 'torso', 3000, undefined, { nonlethal: true });
  out.nonlethal = { alive: s.alive, health: s.health, knockdownS: s.wounds.knockdownS };
  check(s.alive && s.health >= 1, 'nonlethal damage must never kill');
}
// death: the body topples, settles and frees its physics
{
  const id = L[7];
  const r = c.rec(id);
  const colliders = () => { let n = 0; game.physics.world.forEachCollider(() => n++); return n; };
  const hadBody = !!r.e.components.body;
  const n0 = colliders();
  lab.kill(id);
  const n1 = colliders();
  await sleep(2500);
  const d = r.f.react.death;
  out.death = { hadBody, collidersBefore: n0, collidersAfter: n1, bodyGone: !r.e.components.body && !r.e.components.motor, settled: !!(d && d.settled), theta: d ? +d.theta.toFixed(2) : null, variant: d ? d.variant : null };
  check(out.death.bodyGone && (!hadBody || n1 < n0) && out.death.settled, 'death should leave a settled body and free its physics');
}
// the player: hurt by an NPC (difficulty scale), regenerates after the delay, Knocked Flat and back up
{
  const pid = c.playerId, sid = lab.ids.shooter[0];
  const h0 = c.status(pid).health;
  const s = c.damage({ targetId: pid, sourceId: sid, zone: 'torso', energy_j: 500, kind: 'bullet', point: game.player.transform.pos, direction: { x: 0, y: 0, z: 1 } });
  const ind = c.hitIndicators();
  out.player = { before: h0, after: +s.health.toFixed(1), indicators: ind.length, angle: ind[0] ? +ind[0].angle.toFixed(2) : null, limp: s.wounds.limpS };
  check(s.health < h0 && ind.length === 1, 'player should lose health and get a hit indicator');
  await sleep(6500);
  out.player.regen = +c.status(pid).health.toFixed(1);
  check(out.player.regen > s.health, 'player health should regenerate after the delay');
  lab.kill(pid);
  await sleep(300);
  out.player.flat = lab.playerHealth();
  await sleep(4800);
  out.player.back = lab.playerHealth();
  check(out.player.back.flat <= 0 && out.player.back.health === out.player.back.cap && c.status(pid).alive, 'player should be Knocked Flat then get up');
}
out.events = ev;
out.pass = out.failures.length === 0;
return out;
