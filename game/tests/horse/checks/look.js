// Side views of the paddock horses for judging the rig.
const w = lab.world;
const h = w.horses.get(lab.horse);
const f = h.components.horse.driver.frame;
const rig = game.cameraRig;
game.setCameraMode('fly');
rig.pos.x = f.pos.x + 5.5; rig.pos.y = f.pos.y + 1.4; rig.pos.z = f.pos.z;
rig.yaw = Math.PI / 2; rig.pitch = -0.08;
await sleep(800);
await shot('side_halt.png');
rig.pos.x = f.pos.x + 5; rig.pos.y = f.pos.y + 2.2; rig.pos.z = f.pos.z - 5;
rig.yaw = Math.atan2(5, -5) ; rig.pitch = -0.22;
await sleep(300);
await shot('threequarter.png');
rig.pos.x = f.pos.x + 2; rig.pos.y = f.pos.y + 6; rig.pos.z = f.pos.z + 14;
rig.yaw = 0.05; rig.pitch = -0.32;
await sleep(300);
await shot('herd.png');
return { tris: h.components.horse.rig.triangles, stats: game.stats().drawCalls };
