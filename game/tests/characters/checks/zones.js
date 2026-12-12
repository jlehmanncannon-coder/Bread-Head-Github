// Zone geometry against the live figures: centres hit their zone, gaps miss, zones follow the animation.
// Run: node scripts/lab.cjs characters --features rules,characters --eval tests/characters/checks/zones.js
const c = game.api.characters;
const out = { centre: {}, gaps: {}, raisedArm: null, failures: [] };
const fwdOf = (id) => { const y = c.rec(id).e.transform.yaw; return { x: -Math.sin(y), y: 0, z: -Math.cos(y) }; };
const rightOf = (id) => { const y = c.rec(id).e.transform.yaw; return { x: Math.cos(y), y: 0, z: -Math.sin(y) }; };
const seg = (p, d, back = 3, fwd = 3) => [{ x: p.x - d.x * back, y: p.y - d.y * back, z: p.z - d.z * back }, { x: p.x + d.x * fwd, y: p.y + d.y * fwd, z: p.z + d.z * fwd }];
// a fresh dummy with the rig's plain proportions, arms at rest
const P = game.player.transform.pos;
const id = c.spawn({ at: { x: P.x + 3, z: P.z + 6 }, yaw: Math.PI / 2, role: 'outlaw', holding: 'pistol', seed: 4242, outfit: null });
const r = c.rec(id);
r.f.looks.girth = 1; r.f.looks.belly = 1; r.f.rig.bones.armL.position.x = -0.305; r.f.rig.bones.armR.position.x = 0.305; r.f.rig.bones.legL.position.x = -0.11; r.f.rig.bones.legR.position.x = 0.11; r.f.rig.root.scale.setScalar(1);
c.addBrain(id, c.makeBrain('stand', { yaw: Math.PI / 2, skittish: false }));
await sleep(800);
const zones = lab.zones(id);
// each zone box centre, approached from the front, then from the side: the first figure zone met must be it
const pick = (zone, i = 0) => zones.filter((z) => z.zone === zone)[i];
for (const zone of ['head', 'hat', 'torso', 'buckle', 'arm_l', 'arm_r', 'hand_l', 'hand_r', 'leg_l', 'leg_r', 'weapon']) {
  const z = pick(zone);
  if (!z) { out.failures.push(`no box for ${zone}`); continue; }
  const p = { x: z.c[0], y: z.c[1], z: z.c[2] };
  const tries = [fwdOf(id), rightOf(id), { x: -rightOf(id).x, y: 0, z: -rightOf(id).z }, { x: 0, y: -1, z: 0 }];
  let got = null;
  for (const d of tries) {
    const [a, b] = seg(p, d);
    const h = c.sweep(a, b, c.playerId);
    if (h && h.entityId === id && h.zone === zone) { got = h.zone; break; }
    if (!got && h) got = got ?? `(${h.zone})`;
  }
  out.centre[zone] = got;
  if (got !== zone) out.failures.push(`centre of ${zone} reported ${got}`);
}
// gap between right forearm and the hips/torso, shot front to back at the forearm's centre height
{
  const fore = pick('arm_r', 1), hips = pick('torso', 1);
  const R = rightOf(id), F = fwdOf(id);
  const along = (z) => z.c[0] * R.x + z.c[2] * R.z;
  const reachH = hips.h[0];
  const inner = along(fore) - fore.h[0], outer = along(hips) + reachH;
  const mid = (inner + outer) / 2;
  const base = { x: fore.c[0] - R.x * (along(fore) - mid), y: fore.c[1], z: fore.c[2] - R.z * (along(fore) - mid) };
  const [a, b] = seg(base, F);
  const h = c.sweep(a, b, c.playerId);
  out.gaps.armTorso = { gap_m: +(inner - outer).toFixed(4), hit: h ? h.zone : null };
  if (h && h.entityId === id) out.failures.push(`arm-torso gap hit ${h.zone}`);
}
// between the legs at shin height
{
  const pel = pick('torso', 1);
  const F = fwdOf(id);
  const base = { x: pel.c[0], y: P.y + 0.5 + (r.e.transform.pos.y - P.y), z: pel.c[2] };
  const [a, b] = seg(base, F);
  const h = c.sweep(a, b, c.playerId);
  out.gaps.legs = h ? h.zone : null;
  if (h && h.entityId === id) out.failures.push(`between legs hit ${h.zone}`);
}
// zones follow the animation: the shooter raises its arm to aim; shoot that raised upper arm from the side
{
  const sid = lab.ids.shooter[0];
  const restArm = lab.zones(sid).filter((z) => z.zone === 'arm_r')[1];
  const brain = c.brains.get(sid);
  c.brains.delete(sid);
  c.setPose(sid, { aim: 1, aimPitch: 0 });
  await sleep(700);
  const up = lab.zones(sid).filter((z) => z.zone === 'arm_r')[1];
  const side = rightOf(sid);
  const [a, b] = seg({ x: up.c[0], y: up.c[1], z: up.c[2] }, side, 2, 2);
  const h = c.sweep(a, b);
  out.raisedArm = { restForearmY: +restArm.c[1].toFixed(3), aimForearmY: +up.c[1].toFixed(3), hit: h && h.entityId === sid ? h.zone : h };
  if (!(up.c[1] > restArm.c[1] + 0.2)) out.failures.push('forearm did not rise when aiming');
  if (!h || h.entityId !== sid || h.zone !== 'arm_r') out.failures.push('raised arm not hit');
  c.setPose(sid, { aim: 0 });
  c.brains.set(sid, brain);
}
c.despawn(id);
out.pass = out.failures.length === 0;
return out;
