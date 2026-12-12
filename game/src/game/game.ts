/**
 * Game: owns services and the frame loop. Systems receive the Game as their context.
 *
 * Frame order:
 *   input snapshot -> actions -> press latch -> per-frame toggles -> camera look (no lag)
 *   -> fixed steps (60 Hz): world.fixedUpdate (player input, character movement, physics) + clock
 *   -> world.frameUpdate (avatar interpolation + animation, then any registered render systems)
 *   -> camera placement -> floating origin -> streaming (terrain, scatter) -> sky/water -> render
 */
import * as THREE from 'three';
import { ActionMap, PressLatch, type BindingSet } from '../sim/actions';
import { DayClock } from '../sim/dayNight';
import { EntityWorld, type Entity } from '../sim/entities';
import { EventBus } from '../sim/events';
import { FixedStepper } from '../sim/fixedStep';
import { FloatingOrigin } from '../sim/origin';
import { Terrain } from '../sim/terrain';
import type { WorldDef } from '../sim/worldDef';
import type { Vec3 } from '../sim/math';
import { InputManager } from '../engine/input';
import { DebugOverlay } from '../engine/debugOverlay';
import type { LaunchParams } from '../engine/urlParams';
import { initRapier, PhysicsWorld } from '../physics/physicsWorld';
import { WorkerPool } from '../render/workerPool';
import { TerrainStreamer } from '../render/terrainStreamer';
import { ScatterRenderer } from '../render/scatterRenderer';
import { VegetationRenderer } from '../render/vegetation/vegetationRenderer';
import { Sky } from '../render/sky';
import { PostChain } from '../render/post/postChain';
import { Water } from '../render/water';
import { CameraRig, type CameraMode } from './cameraRig';
import { DebugConsole } from './console';
import { AvatarSystem, CharacterMovementSystem, interpolatedFeet, PlayerInputSystem, spawnPlayer } from './player';
import type { FeatureApis } from './features';
import bindingsJson from '../data/bindings.json';

/** Default spawn: the Big Lonesome plains, looking north toward the Hollerhorns. */
export const DEFAULT_SPAWN = { x: 7150, z: 6050 };

export class Game {
  readonly events = new EventBus();
  readonly stepper = new FixedStepper(1 / 60);
  readonly clock: DayClock;
  readonly world = new EntityWorld<Game>();
  readonly actions: ActionMap;
  readonly latch: PressLatch;
  readonly input: InputManager;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  /**
   * Parent for anything placed at fixed WORLD coordinates (buildings, props, targets, tracks).
   * It is shifted with the floating origin, so children simply use world metres for their position.
   */
  readonly worldRoot = new THREE.Group();
  readonly cameraRig: CameraRig;
  readonly streamer: TerrainStreamer;
  readonly scatter: ScatterRenderer | VegetationRenderer;
  /**
   * Plants, trees, rocks and grass (src/render/vegetation), or null with `?veg=0` (old scatter).
   * Gameplay query: `game.vegetation?.solidsNear(x, z, radius)` (also `game.api.vegetation`).
   */
  readonly vegetation: VegetationRenderer | null;
  readonly sky: Sky;
  /** Post-processing chain (tone map, grade, bloom), or null with post=0 or sky=0. */
  readonly post: PostChain | null = null;
  readonly water: Water;
  readonly overlay: DebugOverlay;
  readonly console: DebugConsole;
  player!: Entity;
  /**
   * Scales simulated time (1 = normal). Slow motion sets it below 1. Camera look and input sampling
   * stay in real time, so aiming never feels slowed.
   */
  timeScale = 1;
  /**
   * While true the fixed-step simulation (and the game clock) does not advance; rendering, camera placement and
   * streaming continue. Set by the HUD's pause menu. Independent of `timeScale`, so slow motion can stay as it was.
   */
  paused = false;
  /** Objects that features publish for each other (see src/game/features.ts). */
  readonly api: FeatureApis = {};
  /** Names of installed features, in install order. */
  readonly features: string[] = [];
  /**
   * Extra render passes run after the main scene each frame, in order (for example a first-person
   * viewmodel drawn over a cleared depth buffer so it never clips into walls). Additive hook.
   */
  readonly afterRender: ((renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) => void)[] = [];
  /**
   * Extra "still streaming in" checks from features (dressing, settlements...). `settled` is true only
   * when every one returns true, so screenshots and tests wait for them. Additive hook.
   */
  readonly settleChecks: (() => boolean)[] = [];
  private lastFrame = 0;
  private running = false;
  private perf = { frameMs: 16, simMs: 0, renderMs: 0, updateMs: 0, steps: 0, drawCalls: 0, triangles: 0, frames: 0 };
  private feet: Vec3 = { x: 0, y: 0, z: 0 };

  private constructor(
    readonly container: HTMLElement,
    readonly params: LaunchParams,
    readonly worldDef: WorldDef,
    readonly worldSource: string,
    readonly terrain: Terrain,
    readonly physics: PhysicsWorld,
    readonly pool: WorkerPool,
    readonly origin: FloatingOrigin,
  ) {
    this.clock = new DayClock(params.time ?? 10, params.dayLength ?? 24 * 60);
    this.actions = new ActionMap(bindingsJson as BindingSet);
    this.latch = new PressLatch(['jump']);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = params.shadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.id = 'game-canvas';
    container.appendChild(this.renderer.domElement);
    this.input = new InputManager(this.renderer.domElement);

    this.cameraRig = new CameraRig(container.clientWidth / container.clientHeight, params.fov ? { fov: params.fov } : {});
    this.scene.add(this.cameraRig.camera);
    this.sky = new Sky(this.scene);
    // art pipeline: atmosphere gets the terrain (region moods, valley fog); the post chain grades the frame
    this.sky.attach(terrain, this.origin);
    this.sky.pixelRatio = this.renderer.getPixelRatio();
    const art = this.sky.options;
    if (art.post && this.sky.atmosphere) {
      this.post = new PostChain(this.renderer, { quality: art.quality, bloom: art.bloom, aa: art.aa, outline: art.outline });
      this.sky.grade = this.post.grade;
    }
    this.streamer = new TerrainStreamer(pool, this.origin);
    this.scene.add(this.streamer.group);
    this.vegetation = new URLSearchParams(location.search).get('veg') === '1' ? new VegetationRenderer(this) : null;
    this.scatter = this.vegetation ?? new ScatterRenderer(pool, this.origin);
    this.scene.add(this.scatter.group);
    this.water = new Water(terrain, this.origin);
    this.scene.add(this.water.group);
    this.water.bind(this); // water: sky fallback, splash event, wading splashes

    this.overlay = new DebugOverlay(container);
    this.overlay.setVisible(params.debug);
    this.console = new DebugConsole(container, this);

    this.worldRoot.name = 'world_root';
    this.scene.add(this.worldRoot);
    this.events.on('origin:rebased', ({ dx, dz, originX, originZ }) => {
      this.worldRoot.position.set(-originX, 0, -originZ);
      this.streamer.rebase();
      this.scatter.rebase();
      this.water.rebase();
      this.physics.rebase(dx, dz);
    });
    window.addEventListener('resize', () => this.resize());
  }

  /** Load everything and return a running game. */
  static async create(container: HTMLElement, params: LaunchParams, world: { def: WorldDef; source: string }): Promise<Game> {
    const terrain = new Terrain(world.def);
    const R = await initRapier();
    const origin = new FloatingOrigin();
    const physics = new PhysicsWorld(R, terrain, origin);
    const workers = Math.max(1, Math.min(params.workers ?? (navigator.hardwareConcurrency || 4) - 1, 6));
    const pool = new WorkerPool(world.def, workers);
    await pool.ready;
    const g = new Game(container, params, world.def, world.source, terrain, physics, pool, origin);

    g.world.addSystem(new PlayerInputSystem());
    g.world.addSystem(new CharacterMovementSystem());
    g.world.addSystem(new AvatarSystem());

    const sx = params.x ?? DEFAULT_SPAWN.x, sz = params.z ?? DEFAULT_SPAWN.z;
    const shift0 = g.origin.set(sx, sz);
    // nothing is streamed yet, but static meshes (rivers, lakes) must follow the spawn origin
    g.events.emit('origin:rebased', { ...shift0, originX: g.origin.x, originZ: g.origin.z });
    physics.updateTiles(sx, sz, Infinity);
    g.player = spawnPlayer(g, { x: sx, y: terrain.height(sx, sz) + 0.05, z: sz });
    physics.refresh();
    if (params.yaw !== null) g.cameraRig.yaw = (params.yaw * Math.PI) / 180;
    if (params.pitch !== null) g.cameraRig.pitch = (params.pitch * Math.PI) / 180;
    g.player.components.motor!.facing = g.cameraRig.yaw;
    g.player.transform.yaw = g.player.transform.prevYaw = g.cameraRig.yaw;
    g.setCameraMode(params.cam ?? 'tp');
    if (params.cam === 'fly') g.cameraRig.pos.y = terrain.height(sx, sz) + (params.h ?? 60);
    g.events.emit('world:loaded', { id: world.def.id, source: world.source });
    return g;
  }

  get consoleOpen(): boolean { return this.console.open; }

  /** The plain-DOM HUD layer; features append their own elements. */
  get hud(): HTMLElement { return document.getElementById('hud')!; }

  setCameraMode(mode: CameraMode): void {
    const rig = this.cameraRig;
    if (mode === 'fly' && rig.mode !== 'fly') {
      // start flying from the current view
      const f = this.player.transform.pos;
      if (rig.pos.y === 0 && rig.pos.x === 0) { rig.pos.x = f.x; rig.pos.y = f.y + 2; rig.pos.z = f.z; }
    }
    rig.mode = mode;
    if (mode === 'tp') rig.pitch = Math.max(rig.pitch, -1.25);
    this.events.emit('camera:mode', { mode });
  }

  /** Teleport the player (or the fly camera) to world (x, z). */
  teleport(x: number, z: number, y?: number): void {
    const shift = this.origin.set(x, z);
    if (shift.dx || shift.dz) this.events.emit('origin:rebased', { ...shift, originX: this.origin.x, originZ: this.origin.z });
    const ground = this.terrain.height(x, z);
    if (this.cameraRig.mode === 'fly') {
      this.cameraRig.pos.x = x; this.cameraRig.pos.z = z; this.cameraRig.pos.y = y ?? ground + 60;
    } else {
      this.physics.updateTiles(x, z, Infinity);
      const feet = { x, y: ground + 0.05, z };
      const e = this.player;
      e.components.body!.teleport(feet);
      this.physics.refresh();
      const m = e.components.motor!;
      m.vel.x = m.vel.y = m.vel.z = 0;
      m.facing = this.cameraRig.yaw; // arrive facing the view direction
      e.transform.yaw = e.transform.prevYaw = m.facing;
      e.transform.pos = { ...feet };
      e.transform.prevPos = { ...feet };
    }
    this.streamer.invalidate();
    this.events.emit('player:teleported', { x, y: ground, z });
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stop(): void { this.running = false; }

  private resize(): void {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.cameraRig.camera.aspect = w / h;
    this.cameraRig.camera.updateProjectionMatrix();
  }

  private handleToggles(): void {
    const a = this.actions;
    if (a.pressed('toggle_console')) this.console.toggle();
    if (this.consoleOpen) return;
    if (a.pressed('toggle_debug')) this.overlay.setVisible(!this.overlay.visible);
    if (a.pressed('toggle_camera') && this.cameraRig.mode !== 'fly') this.setCameraMode(this.cameraRig.mode === 'tp' ? 'fp' : 'tp');
    if (a.pressed('toggle_fly')) this.setCameraMode(this.cameraRig.mode === 'fly' ? 'tp' : 'fly');
    if (a.pressed('toggle_shoulder') && this.cameraRig.mode === 'tp') this.cameraRig.shoulder *= -1;
    if (a.pressed('time_forward')) this.clock.hours = (this.clock.hours + 1) % 24;
    if (a.pressed('time_back')) this.clock.hours = (this.clock.hours + 23) % 24;
  }

  /** One rendered frame. Public so tests/tools can drive the loop manually. */
  frame(now: number): void {
    const dt = Math.min(Math.max((now - this.lastFrame) / 1000, 0), 0.25);
    this.lastFrame = now;
    const tFrame = performance.now();

    this.actions.update(this.input.snapshot(), dt);
    this.latch.capture(this.actions);
    this.handleToggles();
    if (!this.consoleOpen) this.cameraRig.applyLook(this.actions);

    const tSim = performance.now();
    const steps = this.stepper.advance(this.paused ? 0 : dt * this.timeScale, (h) => {
      this.world.fixedUpdate(this, h);
      this.clock.advance(h);
    });
    const simMs = performance.now() - tSim;
    const alpha = this.stepper.alpha;
    this.world.frameUpdate(this, dt, alpha);

    // camera
    const rig = this.cameraRig;
    if (rig.mode === 'fly') rig.updateFly(dt, this.actions, this.terrain);
    else {
      interpolatedFeet(this.player, alpha, this.feet);
      const crouch = this.player.components.animator?.crouch ?? 0;
      rig.updateFollow(dt, this.feet, crouch, this.terrain, this.physics, this.player.components.body?.collider);
    }
    const shift = this.origin.update(rig.pos.x, rig.pos.z);
    if (shift) this.events.emit('origin:rebased', { ...shift, originX: this.origin.x, originZ: this.origin.z });
    rig.apply(this.origin);

    // streaming + environment
    const agl = Math.max(0, rig.pos.y - this.terrain.height(rig.pos.x, rig.pos.z));
    this.streamer.update(rig.pos.x, rig.pos.z, agl);
    this.scatter.update(rig.pos.x, rig.pos.z);
    this.water.update(rig.camera.position);
    const focus = rig.mode === 'fly' ? rig.camera.position : this.player.components.avatar!.root.position;
    this.sky.update(this.clock.hours, rig.camera, focus);
    const updateMs = performance.now() - tFrame;

    const tRender = performance.now();
    if (this.post) this.post.render(this.scene, rig.camera);
    else this.renderer.render(this.scene, rig.camera);
    for (const pass of this.afterRender) pass(this.renderer, rig.camera);
    const renderMs = performance.now() - tRender;

    const p = this.perf, k = 0.1;
    p.frameMs += (dt * 1000 - p.frameMs) * k;
    p.simMs += (simMs - p.simMs) * k;
    p.updateMs += (updateMs - p.updateMs) * k;
    p.renderMs += (renderMs - p.renderMs) * k;
    p.steps = steps;
    p.drawCalls = this.renderer.info.render.calls;
    p.triangles = this.renderer.info.render.triangles;
    p.frames++;
    this.overlay.update(now, () => this.debugLines());
  }

  /** Name of the region under the player (or the fly camera). */
  regionAt(x: number, z: number): string { return this.terrain.biome(x, z).name; }

  private debugLines(): string[] {
    const s = this.stats();
    const t = s.terrain;
    const lods = Object.entries(t.buildMsByLod).map(([l, v]) => `L${l}:${v.avg}`).join(' ');
    return [
      `frame ${s.frameMs.toFixed(1)} ms  sim ${s.simMs.toFixed(2)} ms (${s.steps} steps)  update ${s.updateMs.toFixed(2)} ms  render(cpu) ${s.renderMs.toFixed(1)} ms`,
      `draw calls ${s.drawCalls}  triangles ${(s.triangles / 1000).toFixed(0)}k`,
      `chunks ${t.loaded} live / ${t.pending} pending / ${t.inflight} building  ${(t.bytes / 1048576).toFixed(1)} MB  build ms ${lods}`,
      `scatter ${s.scatter.instances} inst  ${(s.scatter.triangles / 1000).toFixed(0)}k tris  ${s.scatter.drawCalls} calls  rebuild ${s.scatter.rebuildMs.toFixed(1)} ms`,
      `physics tiles ${s.physicsTiles}`,
      `pos ${s.player.x.toFixed(1)}, ${s.player.y.toFixed(1)}, ${s.player.z.toFixed(1)} m  [${s.region}]`,
      `cam ${s.camera} ${s.cameraPos.x.toFixed(0)}, ${s.cameraPos.y.toFixed(0)}, ${s.cameraPos.z.toFixed(0)}  origin ${this.origin.x}, ${this.origin.z}`,
      `time ${formatHours(s.time)}  world ${s.world}`,
      `[F3] debug  [V] camera  [F4] fly  [\`] console  [ / ] time`,
    ];
  }

  stats() {
    const p = this.player.transform.pos;
    const focus = this.cameraRig.mode === 'fly' ? this.cameraRig.pos : p;
    return {
      frameMs: this.perf.frameMs, simMs: this.perf.simMs, updateMs: this.perf.updateMs, renderMs: this.perf.renderMs,
      steps: this.perf.steps, frames: this.perf.frames,
      drawCalls: this.perf.drawCalls, triangles: this.perf.triangles,
      terrain: this.streamer.stats(),
      scatter: {
        instances: this.scatter.visibleInstances, triangles: this.scatter.visibleTriangles, drawCalls: this.scatter.drawCalls,
        rebuildMs: this.scatter.lastRebuildMs, pendingTiles: this.scatter.pendingTiles,
        tileBuildAvgMs: this.scatter.tileBuildMs.n ? this.scatter.tileBuildMs.total / this.scatter.tileBuildMs.n : 0,
        counts: this.scatter.counts(),
      },
      physicsTiles: this.physics.tileCount,
      player: { x: p.x, y: p.y, z: p.z },
      cameraPos: { ...this.cameraRig.pos },
      camera: this.cameraRig.mode,
      region: this.regionAt(focus.x, focus.z),
      time: this.clock.hours,
      world: this.worldSource,
      workers: this.pool.size,
    };
  }

  /** Everything near the camera is streamed in. */
  get settled(): boolean {
    return this.streamer.settled && this.scatter.pendingTiles === 0 && this.pool.inflight === 0 && this.settleChecks.every((f) => f());
  }
}

export function formatHours(h: number): string {
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
