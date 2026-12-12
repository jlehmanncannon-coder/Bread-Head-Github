/**
 * The range lab: scene, weapon rack (on-screen list and keys), automatic ammunition refills, the tuning panel,
 * the last-shot readout, and helpers on window.__lab for scripted checks (headless pages have no pointer lock).
 *
 * Keys: 1-7 Draw Points, , and . previous/next weapon in the arsenal, P refill and reset targets,
 *       O tuning panel, V first/third person, Z the Gilded Hour, R reload (hold: alternate reload).
 */
import type { Game } from '../../../game/game';
import type { Gunplay, ShotReport } from '../gunplay';
import { buildRange, type RangeLayout } from './range';
import { mountPanel, type LabPanel } from './panel';
import type { Vec3 } from '../../../sim/math';
import type RAPIER from '@dimforge/rapier3d-compat';

export async function installLab(game: Game, gp: Gunplay, query: URLSearchParams): Promise<void> {
  const layout = buildRange(game, gp.fx);
  gp.targets = layout.targets;
  layout.targets.onReact = (kind, p) => gp.sound.play(`target_${kind}`, {}, p);
  // range steel rings; tin cans are sheet iron; bottles shatter
  gp.worldQuery.resolveMaterial = (c: RAPIER.Collider, kit, data) => {
    const part = data?.part as string | undefined;
    if (!part) return null;
    if (part === 'gong' || part.startsWith('plate_') || part === 'arm') return 'steel';
    if (part.startsWith('can_')) return 'sheet_iron';
    if (part.startsWith('bottle_')) return 'bottle';
    if (part === 'hat') return 'cloth';
    void c; void kit;
    return null;
  };
  game.cameraRig.yaw = 0;
  game.cameraRig.pitch = -0.02;
  if (!query.get('cam')) game.setCameraMode('fp');
  const time = query.get('time');
  if (time === null) game.clock.hours = 11;

  const list = gp.arsenals.list;
  let index = Math.max(0, list.findIndex((w) => w.id === (query.get('weapon') ?? 'bellweather_arbiter')));
  const select = (i: number, drawn = false): string => {
    index = ((i % list.length) + list.length) % list.length;
    const id = list[index]!.id;
    gp.giveWeapon(gp.player, id, { select: !drawn, drawn });
    gp.refill(gp.player);
    panel.setWeapon(id);
    return id;
  };
  const panel: LabPanel = mountPanel(game, gp, list, (id) => select(list.findIndex((w) => w.id === id)));
  select(index);

  // keys: , . cycle the rack; P refill + reset; O panel
  window.addEventListener('keydown', (e) => {
    if (game.consoleOpen || e.repeat) return;
    if (e.code === 'Comma') select(index - 1);
    else if (e.code === 'Period') select(index + 1);
    else if (e.code === 'KeyP') { gp.refill(gp.player); layout.targets.reset(); gp.fx.clear(); }
    else if (e.code === 'KeyO') panel.toggle();
  });
  // automatic refills: the range never runs dry
  game.events.on('weapon:reload', ({ shooterId }) => { if (shooterId === gp.player.id) gp.refill(gp.player); });

  // readout, a few times per second
  setInterval(() => panel.readout(gp.lastReport, gp), 150);

  publishHelpers(game, gp, layout, select);
}

function publishHelpers(game: Game, gp: Gunplay, layout: RangeLayout, select: (i: number, drawn?: boolean) => string): void {
  const lab = window.__lab!;
  const rig = game.cameraRig;
  const step = () => game.frame(performance.now() + 0); // never used: scripts advance by fixed steps below
  void step;
  /** Run n fixed steps right now (same path as the frame loop: steps then one frameUpdate). */
  const runSteps = (n: number) => {
    for (let i = 0; i < n; i++) {
      game.actions.update(emptyRaw, 1 / 60);
      game.latch.capture(game.actions);
      game.world.fixedUpdate(game, 1 / 60);
      game.stepper.tick++;
      game.stepper.simTime += 1 / 60;
      game.world.frameUpdate(game, 1 / 60, 0);
    }
  };
  const aimAt = (p: Vec3) => {
    const e = rig.mode === 'tp' ? null : rig.pos;
    const o = e ?? { x: game.player.transform.pos.x, y: game.player.transform.pos.y + 1.62, z: game.player.transform.pos.z };
    const dx = p.x - o.x, dy = p.y - o.y, dz = p.z - o.z;
    rig.yaw = Math.atan2(-dx, -dz);
    rig.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    return { yaw: rig.yaw, pitch: rig.pitch };
  };
  Object.assign(lab, {
    gunplay: gp,
    layout,
    weapons: () => gp.arsenals.list.map((w) => w.id),
    /** Select a weapon by id (drawn instantly when `drawn`), refilled. */
    select: (id: string, drawn = true) => select(gp.arsenals.list.findIndex((w) => w.id === id), drawn),
    /** Aim the camera at a target key's anchor ('centre', a part name) or a world point. */
    aim: (target: string | Vec3, anchor = 'centre') => {
      const p = typeof target === 'string' ? layout.targets.aimPoint(target, anchor) : target;
      if (!p) throw new Error(`no target ${String(target)}`);
      return aimAt(p);
    },
    aimPoint: (key: string, anchor = 'centre') => layout.targets.aimPoint(key, anchor),
    board: (key: string) => layout.boards.get(key) ?? null,
    lanes: () => layout.lanes,
    /** Press the trigger (a tap through the same input path as the mouse) and hold it for n steps. */
    pull: (holdSteps = 1, steps = 1) => {
      gp.input.inject('fire');
      gp.input.scripted.fire = holdSteps > 1;
      let held = holdSteps;
      for (let i = 0; i < Math.max(steps, holdSteps); i++) {
        if (held-- <= 0) gp.input.scripted.fire = false;
        runSteps(1);
      }
      gp.input.scripted.fire = false;
      return gp.lastReport;
    },
    press: (id: string) => gp.input.inject(id),
    hold: (what: 'fire' | 'aim' | 'alt' | 'reload' | 'steady', on: boolean) => { gp.input.scripted[what] = on; },
    steps: (n: number) => runSteps(n),
    report: (): ShotReport | null => gp.lastReport,
    reports: (n = 20) => gp.reports.slice(-n),
    hud: () => gp.hudState(),
    stats: () => gp.stats(),
    latency: () => gp.latency.samples.slice(),
    pose: () => gp.player.pose,
    ads: () => gp.player.out?.ads ?? 0,
    offsets: () => ({ pitch: rig.pitch, yaw: rig.yaw, offsetPitch: rig.offsetPitch, offsetYaw: rig.offsetYaw, fovScale: rig.fovScale, lookScale: rig.lookScale }),
    reset: () => { gp.refill(gp.player); layout.targets.reset(); gp.fx.clear(); },
    target: (key: string) => {
      const t = layout.targets.targets.get(key);
      return t ? { hits: t.hits, marks: t.marks.slice(), parts: [...t.parts.values()].map((p) => ({ name: p.name, mode: p.mode })) } : null;
    },
    setBoreLevel: (on: boolean) => { gp.boreLevel = on; },
    tuning: gp.tuning,
    applyTuning: () => gp.applyTuning(),
    camera: (mode: 'fp' | 'tp') => game.setCameraMode(mode),
  });
}

const emptyRaw = { keys: new Set<string>(), mouseButtons: new Set<number>(), mouseDx: 0, mouseDy: 0, wheel: 0, padButtons: [], padAxes: [] };
