/** Entry point: read URL params, load the WorldDef, start the game, expose a test/debug API. */
import { parseLaunchParams } from './engine/urlParams';
import { Game } from './game/game';
import { loadWorldDef } from './game/worldSource';
import { installFeatures } from './game/features';
import type { CameraMode } from './game/cameraRig';

declare global {
  interface Window {
    __game?: {
      game: Game;
      teleport(x: number, z: number, y?: number): void;
      setTime(hours: number): void;
      setCamera(mode: CameraMode, yawDeg?: number, pitchDeg?: number): void;
      stats(): ReturnType<Game['stats']>;
      settled(): boolean;
      exec(cmd: string): string;
    };
  }
}

async function boot(): Promise<void> {
  const app = document.getElementById('app')!;
  const loading = document.getElementById('loading')!;
  const params = parseLaunchParams(location.search);
  const world = await loadWorldDef(params.world, params.seed);
  if (world.warning) {
    const banner = document.getElementById('banner')!;
    banner.textContent = `World data problem, using the placeholder world:\n${world.warning}`;
    banner.style.display = 'block';
  }
  const game = await Game.create(app, params, world);
  const report = await installFeatures(game, new URLSearchParams(location.search));
  if (report.failed.length) {
    const banner = document.getElementById('banner')!;
    banner.textContent = (banner.textContent ? banner.textContent + '\n' : '') +
      report.failed.map((f) => `Feature "${f.name}" failed: ${f.error}`).join('\n');
    banner.style.display = 'block';
  }
  loading.remove();
  game.start();
  const crosshair = document.getElementById('crosshair')!;
  game.events.on('camera:mode', ({ mode }) => { crosshair.style.display = mode === 'fp' ? 'block' : 'none'; });
  crosshair.style.display = game.cameraRig.mode === 'fp' ? 'block' : 'none';

  window.__game = {
    game,
    teleport: (x, z, y) => game.teleport(x, z, y),
    setTime: (h) => { game.clock.hours = ((h % 24) + 24) % 24; },
    setCamera: (mode, yawDeg, pitchDeg) => {
      game.setCameraMode(mode);
      if (yawDeg !== undefined) game.cameraRig.yaw = (yawDeg * Math.PI) / 180;
      if (pitchDeg !== undefined) game.cameraRig.pitch = (pitchDeg * Math.PI) / 180;
    },
    stats: () => game.stats(),
    settled: () => game.settled,
    exec: (cmd) => game.console.exec(cmd),
  };
}

boot().catch((e: unknown) => {
  console.error(e);
  const loading = document.getElementById('loading');
  if (loading) { loading.classList.add('error'); loading.textContent = `Failed to start:\n${e instanceof Error ? e.stack ?? e.message : String(e)}`; }
});
