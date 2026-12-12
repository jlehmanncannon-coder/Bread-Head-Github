/** The original water (water=0): a flat sea plane that follows the camera, flat river ribbons and lake polygons. Kept verbatim as the off switch. */
import * as THREE from 'three';
import { TerrainSample, type Terrain } from '../../sim/terrain';
import type { FloatingOrigin } from '../../sim/origin';

const LAKE_VIEW_M = 3000;

export class LegacyWater {
  readonly group = new THREE.Group();
  private sea: THREE.Mesh;
  private rivers: { mesh: THREE.Mesh; ox: number; oz: number }[] = [];
  /** Lakes sit in basins the coarse far LODs can't resolve, so they are hidden beyond LAKE_VIEW_M. */
  private lakes: { mesh: THREE.Mesh; minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  private material: THREE.MeshPhongMaterial;

  constructor(terrain: Terrain, private origin: FloatingOrigin, size = 40000) {
    const c = terrain.def.colors;
    this.material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(c.water_deep).lerp(new THREE.Color(c.water_shallow), 0.35),
      specular: 0x99aabb, shininess: 60, transparent: true, opacity: 0.82, depthWrite: false,
    });
    const g = new THREE.PlaneGeometry(size, size, 1, 1);
    g.rotateX(-Math.PI / 2);
    this.sea = new THREE.Mesh(g, this.material);
    this.sea.name = 'sea';
    this.sea.position.y = terrain.seaLevel;
    this.sea.renderOrder = 1;
    this.sea.frustumCulled = false;
    this.group.add(this.sea);

    // river ribbons, split into pieces with local origins for float precision
    for (const sp of terrain.splines) {
      if (sp.def.kind !== 'river') continue;
      const half = sp.halfWidth + sp.def.falloff_m * 0.45;
      const n = sp.xs.length;
      const PIECE = 48;
      // samples that lie inside a lake: the lake surface covers them
      const inLake = new Uint8Array(n);
      if (terrain.lakes.length) {
        const ts = new TerrainSample(terrain.regions.length);
        for (let i = 0; i < n; i++) inLake[i] = terrain.sample(sp.xs[i], sp.zs[i], ts).lake > 0.99 ? 1 : 0;
      }
      for (let start = 0; start < n - 1; start += PIECE) {
        const end = Math.min(n - 1, start + PIECE);
        const ox = sp.xs[start], oz = sp.zs[start];
        const count = end - start + 1;
        const pos = new Float32Array(count * 2 * 3);
        for (let k = 0; k < count; k++) {
          const i = start + k;
          const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
          let tx = sp.xs[i1] - sp.xs[i0], tz = sp.zs[i1] - sp.zs[i0];
          const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
          const nx = -tz, nz = tx;
          const y = sp.water[i];
          pos.set([sp.xs[i] + nx * half - ox, y, sp.zs[i] + nz * half - oz, sp.xs[i] - nx * half - ox, y, sp.zs[i] - nz * half - oz], k * 6);
        }
        const idx: number[] = [];
        for (let k = 0; k < count - 1; k++) {
          // the sea plane takes over where the river reaches sea level
          if (sp.water[start + k] <= terrain.seaLevel + 0.01 && sp.water[start + k + 1] <= terrain.seaLevel + 0.01) continue;
          if (inLake[start + k] && inLake[start + k + 1]) continue;
          const a = k * 2;
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
        if (!idx.length) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, this.material);
        mesh.material.side = THREE.DoubleSide;
        mesh.renderOrder = 1;
        mesh.name = `river_${sp.def.id}`;
        this.rivers.push({ mesh, ox, oz });
        this.group.add(mesh);
      }
    }
    // lakes: flat polygons at their surface height (dry playas get none)
    for (const l of terrain.lakes) {
      if (l.def.has_water === false || l.def.polygon_m.length < 3) continue;
      const [ox, oz] = l.def.polygon_m[0];
      // grow the outline a little so the water meets the carved shore
      let cx = 0, cz = 0;
      for (const [x, z] of l.def.polygon_m) { cx += x; cz += z; }
      cx /= l.def.polygon_m.length; cz /= l.def.polygon_m.length;
      const pts = l.def.polygon_m.map(([x, z]) => {
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1;
        return new THREE.Vector2(x + (dx / d) * 6 - ox, z + (dz / d) * 6 - oz);
      });
      const tris = THREE.ShapeUtils.triangulateShape(pts, []);
      if (!tris.length) continue;
      const pos = new Float32Array(pts.length * 3);
      pts.forEach((p, i) => pos.set([p.x, l.def.surface_m, p.y], i * 3));
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(tris.flat());
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, this.material);
      mesh.renderOrder = 1;
      mesh.name = `lake_${l.def.id}`;
      this.rivers.push({ mesh, ox, oz });
      this.lakes.push({ mesh, minX: l.minX, maxX: l.maxX, minZ: l.minZ, maxZ: l.maxZ });
      this.group.add(mesh);
    }
    this.material.side = THREE.DoubleSide;
    this.rebase();
  }

  rebase(): void {
    for (const r of this.rivers) r.mesh.position.set(r.ox - this.origin.x, 0, r.oz - this.origin.z);
  }

  update(cameraLocal: THREE.Vector3): void {
    this.sea.position.x = Math.round(cameraLocal.x / 100) * 100;
    this.sea.position.z = Math.round(cameraLocal.z / 100) * 100;
    const cx = cameraLocal.x + this.origin.x, cz = cameraLocal.z + this.origin.z;
    for (const l of this.lakes) {
      const dx = Math.max(l.minX - cx, 0, cx - l.maxX), dz = Math.max(l.minZ - cz, 0, cz - l.maxZ);
      l.mesh.visible = dx * dx + dz * dz < LAKE_VIEW_M * LAKE_VIEW_M;
    }
  }
}
