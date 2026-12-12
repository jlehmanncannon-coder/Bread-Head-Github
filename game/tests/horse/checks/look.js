// Side and three-quarter views of the paddock horses for judging the rig.
const w = lab.world;
const ids = [...w.horses.keys()];
const view = async (id, yawOff, dist, h, name) => {
  const he = w.horses.get(id);
  const f = he.components.horse.driver.frame;
  const H = he.components.horse.dims.H;
  const rig = game.cameraRig;
  const a = f.heading + yawOff; // camera direction from the horse
  rig.pos.x = f.pos.x - Math.sin(a) * dist; rig.pos.z = f.pos.z - Math.cos(a) * dist; rig.pos.y = f.pos.y + h * H;
  rig.yaw = a + Math.PI; rig.pitch = -Math.atan2(h * H - 0.8 * H, dist);
  await sleep(1500);
  await shot('/tmp/claude-0/s/908304630804/scratchpad/shots/' + name);
};
game.setCameraMode('fly');
const pp = game.player.transform.pos; game.player.components.avatar.root.visible = false;
game.overlay.setVisible(false);
await sleep(1500);
await view(ids[0], Math.PI / 2, 5.5, 0.75, 'side_mine.png');
await view(ids[0], -Math.PI / 2, 5.5, 0.75, 'side_mine_r.png');
await view(ids[0], Math.PI / 4, 5, 1.1, 'q_mine.png');
for (let i = 1; i < ids.length; i++) await view(ids[i], -Math.PI / 3 , 4.2 * w.horses.get(ids[i]).components.horse.dims.s, 1.0, `q_${i}.png`);
return { tris: w.horses.get(ids[0]).components.horse.rig.triangles };
