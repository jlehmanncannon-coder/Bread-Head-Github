import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { countMeshes, countTriangles, createSurfaceMaterial, setKitMaterial, surfaceQualityFromQuery, surfaceUniforms } from '../core';
import type { KitArea, KitEntry, KitModel } from '../core';

/**
 * Gallery and screenshot harness.
 *
 * URL parameters:
 *   id=<entry id>          show one entry        variant=<variant id>   seed=<int>
 *   sheet=<category prefix> show every entry whose category starts with the prefix, in a grid
 *   view=iso|front|back|side|top                 colliders=1   anchors=1
 *   shot=1                 hide the UI (used by scripts/shots.cjs)
 *   materials=0            the old flat look (no surface patterns)    quality=low|medium|high (default high)
 *   night=1                lit windows glow                            wear=<0..2> multiplies every model's wear
 */

const params = new URLSearchParams(location.search);

// Kit surface material (plank lines, brick courses, shingles...). Set before any model is built.
const surfaceQuality = surfaceQualityFromQuery(params, 'high');
setKitMaterial(createSurfaceMaterial({ quality: surfaceQuality }));
const surfU = surfaceUniforms();
surfU.kitNight.value = Number(params.get('night') ?? 0);
surfU.kitWear.value = Number(params.get('wear') ?? 1);
surfU.kitSky.value.set(0xcfe3f2);

// Areas load lazily and independently, so one owner's half-written area never breaks another's view.
// ?areas=rail,weapons limits loading to those folders.
const loaders = import.meta.glob<KitArea>('../areas/*/index.ts');
const wanted = (params.get('areas') ?? '').split(',').filter(Boolean);
const entries: KitEntry<any>[] = [];
const loadErrors: string[] = [];
const seen = new Set<string>();
for (const [path, load] of Object.entries(loaders)) {
  const area = path.split('/').slice(-2)[0]!;
  if (wanted.length && !wanted.includes(area)) continue;
  try {
    const mod = await load();
    for (const e of mod.entries ?? []) {
      if (seen.has(e.id)) throw new Error(`Duplicate kit entry id "${e.id}"`);
      seen.add(e.id);
      entries.push(e);
    }
  } catch (e) {
    loadErrors.push(`area "${area}" failed to load: ${e instanceof Error ? e.message : String(e)}`);
  }
}
entries.sort((a, b) => (a.category + a.id).localeCompare(b.category + b.id));

const shot = params.get('shot') === '1';
if (shot) document.body.classList.add('shot');

const view = document.getElementById('view')!;
const info = document.getElementById('info')!;
const side = document.getElementById('side')!;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = false;
view.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe3f2);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8a37f, 1.7));
const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
sun.position.set(-6, 10, -4);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xdfe9ff, 1.0);
fill.position.set(7, 3, 8);
scene.add(fill);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2000, 2000),
  new THREE.MeshLambertMaterial({ color: 0xcdb58a }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.002;
scene.add(ground);

const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 4000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = false;

const stage = new THREE.Group();
scene.add(stage);

function label(text: string, scale: number): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(244,234,216,0.92)';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#2b2118';
  ctx.font = '600 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.length > 30 ? text.slice(0, 29) + '…' : text, 256, 34);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthTest: false }));
  sprite.scale.set(scale * 8, scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function debugOverlays(model: KitModel): THREE.Group {
  const g = new THREE.Group();
  if (params.get('colliders') === '1') {
    for (const c of model.colliders) {
      const box = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(...c.size)),
        new THREE.LineBasicMaterial({ color: 0xff2bd6 }),
      );
      box.position.set(...c.center);
      box.rotation.y = c.rotY ?? 0;
      g.add(box);
    }
  }
  if (params.get('anchors') === '1') {
    model.root.updateWorldMatrix(true, true);
    for (const a of Object.values(model.anchors)) {
      const axes = new THREE.AxesHelper(0.25);
      a.add(axes);
    }
  }
  return g;
}

interface Placed {
  entry: KitEntry<any>;
  model: KitModel;
  box: THREE.Box3;
}

function buildEntry(entry: KitEntry<any>, variantId: string | null, seed: number): Placed {
  const variant = entry.variants?.find((v) => v.id === variantId);
  const model = entry.build(variant?.options ?? {}, seed);
  model.root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(model.root);
  // Hand-held items have their origin at the grip, so part of them hangs below y = 0. Lift them onto the ground for viewing.
  if (box.min.y < -0.002) {
    const lift = -box.min.y;
    model.root.position.y += lift;
    model.root.updateWorldMatrix(true, true);
    box.translate(new THREE.Vector3(0, lift, 0));
  }
  return { entry, model, box };
}

function frame(box: THREE.Box3, which: string): void {
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const radius = Math.max(size.length() / 2, 0.05);
  const dist = radius / Math.sin((camera.fov * Math.PI) / 360);
  const dirs: Record<string, [number, number, number]> = {
    iso: [-0.62, 0.45, -0.78],
    front: [0, 0.12, -1],
    back: [0, 0.12, 1],
    side: [1, 0.12, 0],
    top: [0, 1, -0.001],
  };
  const d = new THREE.Vector3(...(dirs[which] ?? dirs.iso!)).normalize();
  camera.position.copy(centre).addScaledVector(d, dist * 0.8);
  camera.near = Math.max(dist / 200, 0.005);
  // A preview is judged at its framing distance: start fading pattern contrast beyond it.
  surfU.kitFadeNear.value = Math.max(30, dist * 1.3);
  surfU.kitFadeFar.value = surfU.kitFadeNear.value * 5;
  camera.far = dist * 20 + 100;
  camera.updateProjectionMatrix();
  controls.target.copy(centre);
  controls.update();
}

function clearStage(): void {
  while (stage.children.length) stage.remove(stage.children[0]!);
}

const stats: { id: string; category: string; triangles: number; meshes: number; size: number[]; colliders: number; anchors: string[]; parts: string[] }[] = [];

function record(p: Placed): void {
  const s = p.box.getSize(new THREE.Vector3());
  stats.push({
    id: p.entry.id,
    category: p.entry.category,
    triangles: countTriangles(p.model.root),
    meshes: countMeshes(p.model.root),
    size: [s.x, s.y, s.z].map((v) => Math.round(v * 100) / 100),
    colliders: p.model.colliders.length,
    anchors: Object.keys(p.model.anchors),
    parts: Object.keys(p.model.parts),
  });
}

function showOne(id: string): void {
  clearStage();
  const entry = entries.find((e) => e.id === id);
  if (!entry) {
    info.textContent = `No entry "${id}"`;
    return;
  }
  const p = buildEntry(entry, params.get('variant'), Number(params.get('seed') ?? 1));
  stage.add(p.model.root);
  stage.add(debugOverlays(p.model));
  record(p);
  frame(p.box, params.get('view') ?? 'iso');
  const st = stats[stats.length - 1]!;
  info.textContent =
    `${entry.name}  (${entry.id})\n${entry.category}\n` +
    `${st.triangles} tris · ${st.meshes} meshes · ${st.size.join(' × ')} m\n` +
    `parts: ${st.parts.join(', ') || 'none'}\nanchors: ${st.anchors.join(', ') || 'none'}`;
}

function showSheet(prefix: string): void {
  clearStage();
  const list = entries.filter((e) => e.category.startsWith(prefix));
  const placed = list.map((e) => buildEntry(e, null, 1));
  let cell = 0.2;
  for (const p of placed) {
    const s = p.box.getSize(new THREE.Vector3());
    cell = Math.max(cell, s.x, s.z);
  }
  cell *= 1.25;
  const cols = Math.max(1, Math.ceil(Math.sqrt(placed.length * 1.6)));
  const all = new THREE.Box3();
  placed.forEach((p, i) => {
    const cx = (i % cols) * cell;
    const cz = Math.floor(i / cols) * cell * 1.15;
    const c = p.box.getCenter(new THREE.Vector3());
    p.model.root.position.set(cx - c.x, p.model.root.position.y, cz - c.z);
    stage.add(p.model.root);
    const tag = label(p.entry.id, cell * 0.075);
    tag.position.set(cx, Math.max(p.box.max.y, 0) + cell * 0.09, cz);
    stage.add(tag);
    record(p);
    all.expandByPoint(new THREE.Vector3(cx - cell / 2, Math.min(p.box.min.y, 0), cz - cell / 2));
    all.expandByPoint(new THREE.Vector3(cx + cell / 2, p.box.max.y + cell * 0.15, cz + cell / 2));
  });
  if (placed.length) frame(all, params.get('view') ?? 'iso');
  info.textContent = `${prefix || 'everything'}: ${placed.length} entries`;
}

function buildSidebar(): void {
  const cats = new Map<string, KitEntry<any>[]>();
  for (const e of entries) {
    if (!cats.has(e.category)) cats.set(e.category, []);
    cats.get(e.category)!.push(e);
  }
  for (const [cat, list] of cats) {
    const h = document.createElement('h2');
    h.textContent = `${cat} (${list.length})`;
    h.title = 'Show this category as a sheet';
    h.onclick = () => (location.search = `?sheet=${encodeURIComponent(cat)}`);
    side.appendChild(h);
    for (const e of list) {
      const a = document.createElement('a');
      a.href = `?id=${encodeURIComponent(e.id)}`;
      a.textContent = e.name;
      if (params.get('id') === e.id) a.className = 'on';
      side.appendChild(a);
    }
  }
}

function resize(): void {
  const w = view.clientWidth || window.innerWidth;
  const h = view.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

buildSidebar();
resize();
window.addEventListener('resize', resize);

let error: string | null = loadErrors.length ? loadErrors.join('\n') : null;
if (error) console.error(error);
try {
  const sheet = params.get('sheet');
  const id = params.get('id');
  if (sheet !== null) showSheet(sheet);
  else if (id) showOne(id);
  else if (entries[0]) showSheet(entries[0].category);
} catch (e) {
  const msg = e instanceof Error ? `${e.message}\n${e.stack ?? ''}` : String(e);
  error = error ? `${error}\n${msg}` : msg;
  console.error(msg);
}
if (error) info.textContent = error;

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

// Hook for scripts/shots.cjs
(window as unknown as { __KIT__: unknown }).__KIT__ = {
  ready: true,
  error,
  entries: entries.map((e) => ({ id: e.id, name: e.name, category: e.category, variants: (e.variants ?? []).map((v) => v.id) })),
  stats,
};
