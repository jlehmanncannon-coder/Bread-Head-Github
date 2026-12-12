/**
 * The atmosphere director: each frame it samples the lighting recipe by sun elevation, blends the
 * region moods around the camera and the weather, then drives the lights, the fitted shadow, the
 * sky dome, clouds, particles, the shared `atmo` uniform (haze, height fog, cloud shadows, rim) and
 * the post grade.
 */
import * as THREE from 'three';
import { daylight, sunDirection } from '../../sim/dayNight';
import type { Terrain } from '../../sim/terrain';
import type { FloatingOrigin } from '../../sim/origin';
import { ATMO, atmosphere } from './shared';
import { blendMoods, newLightState, newMoodState, sampleLight, type RGB } from './recipe';
import { SkyDome, makeSkyUniforms } from './skyDome';
import { Clouds } from './clouds';
import { Particles } from './particles';
import { WeatherBlender } from './weather';
import type { ArtOptions } from './options';
import type { Grade } from '../post/postChain';

const FIREFLIES: Record<string, number> = { mudcat_bayou: 1, hickory_hollows: 0.8, buttermilk_valley: 0.7, the_gilded_delta: 0.35, big_lonesome: 0.25 };
const MOTES: Record<string, number> = { big_lonesome: 0.7, buttermilk_valley: 0.8, the_scorch: 0.55, the_whisperpines: 0.6, hickory_hollows: 0.5, mudcat_bayou: 0.6, the_gilded_delta: 0.4, hollerhorn_mountains: 0.3 };
const MOTE_COLOR: Record<string, number> = { the_scorch: 0xf0c890, mudcat_bayou: 0xe8f0b0, the_whisperpines: 0xffe0a0 };
const DUST_COLOR: Record<string, number> = { the_scorch: 0xd09058, big_lonesome: 0xc8a070 };

/** Ambient multiplier so shaded faces keep their colour (design/art.md, shadow readability rule). */
export const AMBIENT_SCALE = 2.6;

const lum = (c: RGB | THREE.Color): number => {
  const r = Array.isArray(c) ? c[0] : c.r, g = Array.isArray(c) ? c[1] : c.g, b = Array.isArray(c) ? c[2] : c.b;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const setC = (c: THREE.Color, v: RGB) => c.setRGB(v[0], v[1], v[2]);
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export interface AtmosphereLights {
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  fill: THREE.DirectionalLight;
}

export class Atmosphere {
  readonly group = new THREE.Group();
  readonly skyU = makeSkyUniforms();
  readonly dome: SkyDome;
  readonly clouds: Clouds | null;
  readonly particles: Particles | null;
  readonly weather: WeatherBlender;
  private light = newLightState();
  private mood = newMoodState();
  private moodTarget = newMoodState();
  private terrain: Terrain | null = null;
  private origin: FloatingOrigin | null = null;
  private weights: Float64Array | null = null;
  private regionClock = 1e9;
  private fogBase = 0;
  private fogBaseTarget = 0;
  private fogClock = 1e9;
  private cloudOffX = 0;
  private cloudOffZ = 0;
  private flash = 0;
  private flashTimer = 3;
  private moonPhase: number;
  private elapsed = 0;
  private firstFrame = true;
  private tmpV = new THREE.Vector3();
  private tmpV2 = new THREE.Vector3();
  private tmpMoon = new THREE.Vector3();
  private tmpFwd = new THREE.Vector3();
  private dir = { x: 0, y: 0, z: 0 };
  private mc = new THREE.Color();
  private dc = new THREE.Color();
  private lc = new THREE.Color();
  readonly shadowRadius: number;
  readonly shadowSize: number;
  stats = { updateMs: 0, cloudInstances: 0, cloudBuildMs: 0 };

  constructor(readonly lights: AtmosphereLights, readonly opts: ArtOptions) {
    const q = opts.quality;
    this.dome = new SkyDome(this.skyU, q === 'low' ? 1200 : 2400);
    this.group.add(this.dome.group);
    this.clouds = opts.clouds
      ? new Clouds(this.skyU, { cell: 200, radius: q === 'low' ? 6000 : q === 'high' ? 11000 : 9000, height: 1650, maxInstances: q === 'low' ? 2500 : q === 'high' ? 9000 : 6000 })
      : null;
    if (this.clouds) this.group.add(this.clouds.mesh);
    this.particles = opts.particles ? new Particles(q === 'low' ? 0.4 : q === 'high' ? 1.2 : 0.8) : null;
    if (this.particles) this.group.add(this.particles.group);
    this.weather = new WeatherBlender(opts.weather ?? 'clear');
    this.moonPhase = opts.moon ?? 0.58;
    this.shadowRadius = opts.shadowDist ?? (q === 'low' ? 45 : q === 'high' ? 150 : 100);
    this.shadowSize = q === 'low' ? 1024 : q === 'high' ? 4096 : 2048;
    const sun = lights.sun;
    sun.shadow.mapSize.set(this.shadowSize, this.shadowSize);
    sun.shadow.radius = q === 'low' ? 1 : 2.5;
    sun.shadow.blurSamples = 8;
    const sc = sun.shadow.camera;
    sc.left = -this.shadowRadius; sc.right = this.shadowRadius; sc.top = this.shadowRadius; sc.bottom = -this.shadowRadius;
    sc.near = 1; sc.far = 2400;
    sc.updateProjectionMatrix();
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = (2 * this.shadowRadius / this.shadowSize) * 1.4;
    lights.fill.castShadow = false;
    ATMO[0 * 4 + 3] = 1;
    atmosphere.enabled = true;
    atmosphere.quality = q;
  }

  attach(terrain: Terrain, origin: FloatingOrigin): void {
    this.terrain = terrain;
    this.origin = origin;
    this.weights = new Float64Array(terrain.regions.length);
  }

  setWeather(id: string, transition_s = 20): boolean { return this.weather.set(id, transition_s); }
  setMoonPhase(phase: number): void { this.moonPhase = ((phase % 1) + 1) % 1; }

  private sampleRegions(wx: number, wz: number): void {
    const t = this.terrain, w = this.weights;
    if (!t || !w) { this.moodTarget = blendMoods({ big_lonesome: 1 }, this.moodTarget); return; }
    const acc: Record<string, number> = {};
    const R = 450;
    const pts = [[0, 0, 2], [R, 0, 1], [-R, 0, 1], [0, R, 1], [0, -R, 1]];
    let best = '', bestW = -1;
    for (const [dx, dz, k] of pts) {
      t.regionWeights(wx + dx, wz + dz, w);
      for (let i = 0; i < w.length; i++) {
        if (w[i] <= 0) continue;
        const id = t.regions[i].def.id;
        acc[id] = (acc[id] ?? 0) + w[i] * k;
      }
    }
    for (const id in acc) if (acc[id] > bestW) { bestW = acc[id]; best = id; }
    let total = 0;
    for (const id in acc) total += acc[id];
    for (const id in acc) acc[id] /= total;
    atmosphere.regionWeights = acc;
    atmosphere.regionId = best;
    this.moodTarget = blendMoods(acc, this.moodTarget);
  }

  private sampleFogBase(wx: number, wz: number, camY: number): void {
    const t = this.terrain;
    if (!t) { this.fogBaseTarget = 0; return; }
    let lo = t.height(wx, wz);
    for (const r of [200, 500, 1000, 1800]) {
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2 + r * 0.001;
        lo = Math.min(lo, t.height(wx + Math.cos(ang) * r, wz + Math.sin(ang) * r));
      }
    }
    this.fogBaseTarget = Math.max(Math.min(lo, camY), 0) + 4;
  }

  /**
   * @param hours time of day
   * @param camera the render camera (origin-relative)
   * @param focus origin-relative point the shadow follows (player or camera)
   * @param dt real seconds since the last frame
   * @param grade post grade to fill (or null when post is off)
   */
  update(hours: number, camera: THREE.PerspectiveCamera, focus: THREE.Vector3, dt: number, grade: Grade | null, pixelRatio: number): void {
    const t0 = performance.now();
    if (this.firstFrame) dt = 0;
    this.elapsed += dt;
    const ox = this.origin?.x ?? 0, oz = this.origin?.z ?? 0;
    const camWX = camera.position.x + ox, camWZ = camera.position.z + oz, camY = camera.position.y;

    // regions and valley fog base, a few times a second, smoothed
    this.regionClock += dt; this.fogClock += dt;
    if (this.regionClock > 0.25) { this.regionClock = 0; this.sampleRegions(camWX, camWZ); }
    if (this.fogClock > 0.5) { this.fogClock = 0; this.sampleFogBase(camWX, camWZ, camY); }
    const kM = this.firstFrame ? 1 : 1 - Math.exp(-dt / 1.5);
    const m = this.mood, mt = this.moodTarget;
    for (let i = 0; i < 3; i++) { m.haze[i] += (mt.haze[i] - m.haze[i]) * kM; m.shadow[i] += (mt.shadow[i] - m.shadow[i]) * kM; m.tint[i] += (mt.tint[i] - m.tint[i]) * kM; }
    m.humidity += (mt.humidity - m.humidity) * kM; m.fog += (mt.fog - m.fog) * kM; m.warmth += (mt.warmth - m.warmth) * kM;
    m.tintAmt += (mt.tintAmt - m.tintAmt) * kM; m.sat += (mt.sat - m.sat) * kM; m.clouds += (mt.clouds - m.clouds) * kM;
    this.fogBase += (this.fogBaseTarget - this.fogBase) * (this.firstFrame ? 1 : 1 - Math.exp(-dt / 3));

    // sun, moon and the table
    const d = sunDirection(hours, this.dir);
    const sunDir = this.tmpV.set(d.x, d.y, d.z);
    const e = d.y;
    const morning = hours < 12 ? 1 : 0;
    const L = sampleLight(e, morning, this.light);
    const W = this.weather.update(dt);
    const night = 1 - daylight(hours);
    const moonDir = this.tmpMoon.set(-d.x, -d.y, -d.z + 0.25).normalize();
    const moonIllum = (1 - Math.cos(this.moonPhase * Math.PI * 2)) / 2;

    // key light: the sun, or the moon once the sun is down
    const { sun, hemi, fill } = this.lights;
    let keyI: number;
    const keyDir = atmosphere.keyDir;
    if (e > -0.02) {
      keyDir.copy(sunDir);
      keyI = L.sunI * ss(-0.02, 0.05, e) * W.sunMul;
    } else {
      keyDir.copy(moonDir);
      keyI = L.sunI * ss(0.02, 0.2, moonDir.y) * (0.45 + 0.55 * moonIllum) * (0.4 + 0.6 * W.sunMul);
    }
    setC(sun.color, L.sun);
    sun.intensity = keyI;

    // shadow frustum: centred ahead of the camera, texel-snapped in light space so it never swims
    const R = this.shadowRadius;
    const fwd = camera.getWorldDirection(this.tmpFwd);
    const fl = Math.hypot(fwd.x, fwd.z) || 1;
    const cx = focus.x + (fwd.x / fl) * R * 0.45, cz = focus.z + (fwd.z / fl) * R * 0.45, cy = focus.y;
    const f = new THREE.Vector3(-keyDir.x, -keyDir.y, -keyDir.z);
    const right = new THREE.Vector3().crossVectors(f, Math.abs(f.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, f);
    const texel = (2 * R) / this.shadowSize;
    // snap in world-anchored light space (absolute world coords so origin shifts don't swim)
    const pr = (cx + ox) * right.x + cy * right.y + (cz + oz) * right.z;
    const pu = (cx + ox) * up.x + cy * up.y + (cz + oz) * up.z;
    const dr = Math.round(pr / texel) * texel - pr, du = Math.round(pu / texel) * texel - pu;
    const centre = new THREE.Vector3(cx + right.x * dr + up.x * du, cy + right.y * dr + up.y * du, cz + right.z * dr + up.z * du);
    sun.position.copy(centre).addScaledVector(keyDir, 1200);
    sun.target.position.copy(centre);
    sun.target.updateMatrixWorld();
    sun.castShadow = keyI > 0.02;

    // ambient: cool sky from above (leaning to the region's shadow colour), warm bounce from below
    const ambI = L.ambI * W.ambMul;
    hemi.color.setRGB(L.skyAmb[0], L.skyAmb[1], L.skyAmb[2]).lerp(this.mc.setRGB(m.shadow[0], m.shadow[1], m.shadow[2]).multiplyScalar(lum(L.skyAmb) / Math.max(0.02, lum(m.shadow))), 0.08);
    hemi.groundColor.setRGB(L.groundAmb[0], L.groundAmb[1], L.groundAmb[2]);
    this.flashTimer -= dt;
    if (W.lightning > 0 && this.flashTimer <= 0) {
      this.flash = 1;
      this.flashTimer = (60 / W.lightning) * (0.3 + Math.random() * 1.4);
    }
    this.flash = Math.max(0, this.flash - dt * 7);
    const flash = this.flash * (this.flash > 0.55 || this.flash < 0.3 ? 1 : 0.2);
    // three.js divides ambient by PI like direct light; AMBIENT_SCALE keeps shade at >= 45% of lit (art.md 3)
    hemi.intensity = ambI * AMBIENT_SCALE * (1 + flash * 3);
    fill.color.setRGB(L.skyAmb[0], L.skyAmb[1], L.skyAmb[2]);
    fill.intensity = keyI * 0.22 + 0.1 * ambI;
    fill.position.set(focus.x - keyDir.x * 100, focus.y + 60, focus.z - keyDir.z * 100);
    fill.target.position.copy(focus);
    fill.target.updateMatrixWorld();

    // haze: table colour, leaning toward the region's own haze by day, then the weather's fog colour
    const dayness = ss(0.05, 0.5, e);
    const lt = lum(L.haze), lm = Math.max(0.02, lum(m.haze));
    const haze: RGB = [0, 0, 0];
    for (let i = 0; i < 3; i++) haze[i] = L.haze[i] + (m.haze[i] * (lt / lm) - L.haze[i]) * 0.6 * dayness;
    const fogLight = Math.min(1, Math.max(0.06, lt / 0.62));
    for (let i = 0; i < 3; i++) haze[i] += (W.fog[i] * fogLight - haze[i]) * W.fogAmt;
    let hazeDens = (L.hazeKm / 1000) * m.humidity * W.hazeMul * this.opts.haze;
    if (W.visM > 0) hazeDens = Math.max(hazeDens, 3 / W.visM);
    // sun in-scatter: the haze glows with the sun's colour toward the sun, strongest when it is low
    const low = 1 - ss(0.05, 0.45, e);
    const sunVis = ss(-0.1, 0.02, e) * (1 - W.overcast * 0.8);
    const sunHaze: RGB = [0, 0, 0];
    const lh = lum(haze);
    for (let i = 0; i < 3; i++) sunHaze[i] = haze[i] + (L.sun[i] * lh * (1.6 + 1.4 * low) - haze[i]) * (0.25 + 0.55 * low) * sunVis;

    // height fog: valley/water fog strongest at dawn
    const morningBoost = hours > 3.5 && hours < 10.5 ? 1 - ss(8.5, 10.5, hours) : 0.3;
    const hf = 0.004 * L.heightFog * m.fog * morningBoost * W.heightFog + (W.heightFog > 1 ? 0.002 : 0);
    const fogCol: RGB = [haze[0] * 1.04 + L.skyAmb[0] * 0.06, haze[1] * 1.04 + L.skyAmb[1] * 0.06, haze[2] * 1.04 + L.skyAmb[2] * 0.06];

    // clouds
    const windDir = Math.atan2(0.35, 1);
    const wind = W.wind;
    atmosphere.windX = Math.cos(windDir) * wind; atmosphere.windZ = Math.sin(windDir) * wind;
    if (this.firstFrame) { this.cloudOffX = hours * 977; this.cloudOffZ = hours * 331; }
    this.cloudOffX += atmosphere.windX * 3 * dt; this.cloudOffZ += atmosphere.windZ * 3 * dt;
    let cover = Math.min(1, Math.max(0, W.cover + (m.clouds - 0.16) * (1 - W.cover)));
    if (this.opts.cover !== null) cover = this.opts.cover;
    if (!this.clouds) cover = 0;
    const cloudH = 1650;
    if (this.clouds) {
      this.clouds.update(camWX, camWZ, this.cloudOffX, this.cloudOffZ, cover, ox, oz);
      const cu = this.clouds.material.uniforms;
      cu.uSunI.value = Math.max(L.sunI, 0.5) * W.sunMul;
      cu.uKeyDir.value.copy(keyDir);
      cu.uShade.value.setRGB(m.shadow[0], m.shadow[1], m.shadow[2]);
      cu.uDark.value = W.dark;
      this.stats.cloudInstances = this.clouds.count;
      this.stats.cloudBuildMs = this.clouds.lastBuildMs;
    }

    // shared uniform block
    const A = ATMO;
    A[0] = keyDir.x; A[1] = keyDir.y; A[2] = keyDir.z; A[3] = 1;
    A[4] = haze[0]; A[5] = haze[1]; A[6] = haze[2]; A[7] = hazeDens;
    A[8] = sunHaze[0]; A[9] = sunHaze[1]; A[10] = sunHaze[2]; A[11] = 120;
    A[12] = camWX; A[13] = camY; A[14] = camWZ; A[15] = this.elapsed;
    A[16] = fogCol[0]; A[17] = fogCol[1]; A[18] = fogCol[2]; A[19] = hf;
    A[20] = this.fogBase; A[21] = 1 / 24; A[22] = 0.62 * (1 - W.overcast * 0.6) * ss(0.0, 0.15, e); A[23] = cover;
    A[24] = this.cloudOffX; A[25] = this.cloudOffZ; A[26] = 200; A[27] = cloudH;
    const rimK = 0.9 * Math.min(1.2, keyI / 2.4) * (1 - W.overcast * 0.7);
    A[28] = L.sun[0] * rimK; A[29] = L.sun[1] * rimK; A[30] = L.sun[2] * rimK; A[31] = 1;
    A[32] = ox; A[33] = oz; A[34] = night; A[35] = Math.max(W.rain, W.snow * 0.3);
    A[36] = flash; A[37] = 120; A[38] = 0; A[39] = 0;

    // sky dome
    const u = this.skyU;
    u.uZenith.value.setRGB(L.zenith[0], L.zenith[1], L.zenith[2]);
    u.uHorizon.value.setRGB(haze[0], haze[1], haze[2]);
    u.uSunHaze.value.setRGB(sunHaze[0], sunHaze[1], sunHaze[2]);
    u.uSunColor.value.setRGB(L.sun[0], L.sun[1], L.sun[2]).multiplyScalar(Math.max(0.6, L.sunI / 2.4));
    u.uSunDir.value.copy(sunDir);
    u.uMoonDir.value.copy(moonDir);
    u.uNight.value = night;
    u.uMoonPhase.value = this.moonPhase;
    u.uOvercast.value = W.overcast;
    u.uFlash.value = flash * 0.5;
    u.uTime.value = this.elapsed;
    this.dome.update(camera, night, W.overcast, hours, pixelRatio);

    // particles
    if (this.particles) {
      const rid = atmosphere.regionId;
      const light = this.lc.setRGB(L.sun[0], L.sun[1], L.sun[2]).multiplyScalar(Math.min(1, keyI / 2.5) + 0.25).add(this.mc.setRGB(L.skyAmb[0], L.skyAmb[1], L.skyAmb[2]).multiplyScalar(0.3 * ambI));
      this.particles.update(camera.position, dt, atmosphere.windX, atmosphere.windZ, pixelRatio, {
        motes: (MOTES[rid] ?? 0.4) * ss(0.05, 0.3, e) * (1 - W.rain) * (1 - W.snow) * (1 - W.dust),
        moteColor: this.mc.setHex(MOTE_COLOR[rid] ?? 0xfff0c0).clone(),
        fireflies: (FIREFLIES[rid] ?? 0) * ss(0.5, 0.9, night) * (1 - W.rain) * (1 - W.cover * 0.5),
        rain: W.rain, snow: W.snow, dust: W.dust,
        dustColor: this.dc.setHex(DUST_COLOR[rid] ?? 0xc8935a).multiplyScalar(Math.max(0.15, lt)),
        lightColor: light,
      });
    }

    // shared JS values
    atmosphere.sunDir.copy(sunDir);
    atmosphere.sunColor.setRGB(L.sun[0], L.sun[1], L.sun[2]);
    atmosphere.sunIntensity = keyI;
    atmosphere.skyAmbient.copy(hemi.color);
    atmosphere.groundAmbient.copy(hemi.groundColor);
    atmosphere.ambientIntensity = ambI;
    atmosphere.shadowTint.setRGB(L.shadow[0], L.shadow[1], L.shadow[2]);
    atmosphere.hazeColor.setRGB(haze[0], haze[1], haze[2]);
    atmosphere.hazeDensity = hazeDens;
    atmosphere.heightFogDensity = hf;
    atmosphere.zenithColor.setRGB(L.zenith[0], L.zenith[1], L.zenith[2]);
    atmosphere.night = night;
    atmosphere.hours = hours;
    atmosphere.time = this.elapsed;
    atmosphere.cloudCoverage = cover;
    atmosphere.precipitation = Math.max(W.rain, W.snow);
    atmosphere.wetness = W.rain;
    atmosphere.weather = W.id;

    // post grade
    if (grade) {
      grade.exposure = L.exposure * (1 + W.dark * 0.15);
      grade.saturation = L.sat * m.sat * (1 - W.overcast * 0.22);
      grade.contrast = L.contrast * (1 - W.overcast * 0.03);
      grade.warmth = m.warmth * (0.4 + 0.6 * dayness) * (1 - night);
      const st = grade.shadowTint.setRGB(L.gradeShadow[0], L.gradeShadow[1], L.gradeShadow[2]);
      const tintW = m.tintAmt / Math.max(0.001, m.tintAmt + L.gradeShadowAmt);
      st.lerp(this.mc.setRGB(m.tint[0], m.tint[1], m.tint[2]), tintW);
      grade.shadowAmt = L.gradeShadowAmt + m.tintAmt;
      grade.highTint.setRGB(L.gradeHigh[0], L.gradeHigh[1], L.gradeHigh[2]);
      grade.highAmt = L.gradeHighAmt;
      grade.vignette = 0.12 + 0.06 * night;
      grade.bloom = 0.22 + 0.16 * low + 0.1 * night;
      grade.bloomThreshold = 1.0;
      const scorch = atmosphere.regionWeights.the_scorch ?? 0;
      grade.heat = Math.max(W.heat, scorch * ss(0.45, 0.75, e) * (1 - cover)) * (this.opts.quality === 'low' ? 0 : 1);
      const p = this.tmpV2.set(camera.position.x + (fwd.x / fl) * 4000, camera.position.y, camera.position.z + (fwd.z / fl) * 4000).project(camera);
      grade.horizonY = p.y * 0.5 + 0.5;
      grade.time = this.elapsed;
    }
    this.firstFrame = false;
    this.stats.updateMs = performance.now() - t0;
  }
}
