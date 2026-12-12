/**
 * The paddock lab (/?lab=horse): a corral, a 400 m straight, slalom, jumps, a ditch, a slope,
 * a mud patch and a shallow ford, hitching posts and horses of several breeds standing about.
 * Scripts drive it through window.__lab (see README.md).
 */
import type { Game } from '../../game/game';
import type { HorseWorld } from './horses';
import { SAMPLE_COATS } from './coat';

export async function buildPaddock(game: Game, w: HorseWorld, query: URLSearchParams): Promise<void> {
  const p = game.player.transform.pos;
  const base = { x: p.x, z: p.z };
  game.cameraRig.yaw = 0;
  game.cameraRig.pitch = -0.12;
  // the player's saddled horse, right beside the spawn point, facing north
  const mine = w.spawn({ at: { x: base.x + 1.6, z: base.z - 0.4 }, yaw: 0, breedId: query.get('breed') ?? 'quarter_horse', seed: 11, owned: true, name: 'Biscuit' }, { coatKey: query.get('coat') ?? SAMPLE_COATS.bay_blaze });
  const others: [string, string, number, number][] = [
    ['thoroughbred', SAMPLE_COATS.chestnut_star!, -4, -6],
    ['paint_horse', SAMPLE_COATS.bay_tobiano!, -7, -2],
    ['appaloosa', SAMPLE_COATS.blanket!, 5, -7],
    ['percheron', SAMPLE_COATS.dapple_grey!, 8, -2],
    ['shetland_pony', SAMPLE_COATS.palomino!, -3, 3],
    ['mustang', SAMPLE_COATS.grullo!, 6, 4],
  ];
  others.forEach(([breed, coat, dx, dz], i) => w.spawn({ at: { x: base.x + dx, z: base.z + dz }, yaw: i * 1.1, breedId: breed, seed: 100 + i }, { coatKey: coat }));
  const lab = window.__lab!;
  lab.horse = mine;
  lab.world = w;
  lab.mount = (instant = true) => w.mount(game.player.id, mine, instant);
  lab.dismount = (instant = false) => w.dismount(game.player.id, instant);
  lab.state = () => {
    const he = w.horses.get(mine)!;
    const f = he.components.horse!.driver.frame;
    return { x: f.pos.x, y: f.pos.y, z: f.pos.z, heading: f.heading, speed: f.speed, gait: f.gait, selected: f.selectedGait, stamina: f.stamina, fear: f.fear, action: f.action, rider: f.rider.phase };
  };
}
