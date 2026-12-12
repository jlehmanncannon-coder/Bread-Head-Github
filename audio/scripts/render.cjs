#!/usr/bin/env node
/**
 * Render every sound in the event table (plus scenes) through an OfflineAudioContext in
 * headless Chromium, write WAVs, measure them, make spectrograms and contact sheets, and run
 * the audible checks. Usage:
 *
 *   npm run render                      # build the library, render everything, check
 *   node scripts/render.cjs --only gun  # regex filter on job names (skips global checks)
 *   node scripts/render.cjs --no-images # skip spectrograms and sheets
 *
 * Output: renders/wav/<family>/<name>.wav, renders/spectrograms/<family>/<name>.png,
 * renders/sheets/<family>.png, renders/metrics.json, renders/checks.json.
 */
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('/opt/node-tools/node_modules/playwright');
}

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'renders');
const BUNDLE = path.join(ROOT, 'dist', 'otr-audio.iife.js');
const args = process.argv.slice(2);
const arg = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const ONLY = arg('--only') ? new RegExp(arg('--only')) : null;
const IMAGES = !args.includes('--no-images');
const PAGES = Number(arg('--pages') || 2);

// ---------------------------------------------------------------- analysis
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -200);

function analyse(chs, sr) {
  const n = chs[0].length;
  const mono = new Float32Array(n);
  for (let c = 0; c < chs.length; c++) for (let i = 0; i < n; i++) mono[i] += chs[c][i] / chs.length;
  let peak = 0, sum = 0, clipped = 0;
  for (const ch of chs) for (let i = 0; i < n; i++) {
    const a = Math.abs(ch[i]);
    if (a > peak) peak = a;
    if (a >= 0.99) clipped++;
  }
  for (let i = 0; i < n; i++) sum += mono[i];
  const dc = sum / Math.max(1, n);
  // 1 ms envelope (RMS)
  const hop = Math.max(1, Math.round(sr / 1000));
  const env = [];
  for (let i = 0; i < n; i += hop) {
    let s = 0;
    const e = Math.min(n, i + hop);
    for (let k = i; k < e; k++) s += mono[k] * mono[k];
    env.push(Math.sqrt(s / (e - i)));
  }
  let envPeak = 0, envPeakIdx = 0;
  env.forEach((v, i) => {
    if (v > envPeak) {
      envPeak = v;
      envPeakIdx = i;
    }
  });
  const onsetIdx = env.findIndex((v) => v > envPeak * 0.01);
  let lastIdx = 0;
  // 10 ms windows above -60 dB relative to the loudest 10 ms window
  const w10 = [];
  for (let i = 0; i < env.length; i += 10) {
    let s = 0, k = 0;
    for (let j = i; j < Math.min(env.length, i + 10); j++, k++) s += env[j] * env[j];
    w10.push(Math.sqrt(s / k));
  }
  const w10max = Math.max(...w10, 1e-12);
  w10.forEach((v, i) => {
    if (v > w10max * 0.001) lastIdx = i * 10 + 10;
  });
  const onset = Math.max(0, onsetIdx) / 1000;
  const duration = Math.max(0, lastIdx / 1000 - onset);
  // attack: onset to the first envelope point within 1 dB of the peak
  const atkIdx = env.findIndex((v) => v >= envPeak * 0.89);
  const attackMs = Math.max(0, atkIdx - onsetIdx);
  // loudness: RMS over the active region, and max 50 ms window RMS ("short-term")
  const a0 = Math.floor(onset * sr), a1 = Math.min(n, Math.floor((onset + Math.max(duration, 0.01)) * sr));
  let ss = 0;
  for (let i = a0; i < a1; i++) ss += mono[i] * mono[i];
  const rms = Math.sqrt(ss / Math.max(1, a1 - a0));
  let st = 0;
  for (let i = 0; i + 50 <= env.length; i += 5) {
    let s = 0;
    for (let j = i; j < i + 50; j++) s += env[j] * env[j];
    st = Math.max(st, Math.sqrt(s / 50));
  }
  if (env.length < 50) st = Math.sqrt(env.reduce((a, v) => a + v * v, 0) / Math.max(1, env.length));
  // spectrum over the active region
  const N = 2048;
  const re = new Float64Array(N), im = new Float64Array(N);
  const spec = new Float64Array(N / 2);
  let frames = 0;
  for (let s0 = a0; s0 + N <= Math.max(a1, a0 + N) && s0 + N <= n; s0 += N / 2) {
    for (let i = 0; i < N; i++) {
      re[i] = mono[s0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
      im[i] = 0;
    }
    fft(re, im);
    for (let k = 0; k < N / 2; k++) spec[k] += re[k] * re[k] + im[k] * im[k];
    frames++;
    if (frames > 400) break;
  }
  let tot = 0, cen = 0, lo = 0, mid = 0, hi = 0;
  for (let k = 1; k < N / 2; k++) {
    const f = (k * sr) / N;
    tot += spec[k];
    cen += f * spec[k];
    if (f < 250) lo += spec[k];
    else if (f < 4000) mid += spec[k];
    else hi += spec[k];
  }
  tot = tot || 1;
  // end of file: last 10 ms level relative to peak, and the largest step in the last 20 ms
  const e10 = Math.floor(0.01 * sr);
  let endS = 0, endStep = 0;
  for (let i = n - e10; i < n; i++) endS += mono[i] * mono[i];
  for (let i = n - 2 * e10; i < n - 1; i++) endStep = Math.max(endStep, Math.abs(mono[i + 1] - mono[i]));
  const endRms = Math.sqrt(endS / e10);
  // onsets (2 ms hop, rise of 8 dB over the minimum of the previous 30 ms, above -35 dB re peak)
  const onsets = [];
  const e2 = [];
  for (let i = 0; i + 1 < env.length; i += 2) e2.push(Math.sqrt((env[i] ** 2 + env[i + 1] ** 2) / 2));
  let lastOn = -1;
  for (let i = 15; i < e2.length; i++) {
    let mn = Infinity;
    for (let j = i - 15; j < i - 1; j++) mn = Math.min(mn, e2[j]);
    if (e2[i] > envPeak * 0.018 && e2[i] > mn * 2.5 && (lastOn < 0 || i - lastOn > 20)) {
      // refine onset to the sample where |x| first exceeds 25 % of the local max
      onsets.push((i * 2) / 1000);
      lastOn = i;
    }
  }
  return {
    peak_dbfs: +db(peak).toFixed(2),
    rms_dbfs: +db(rms).toFixed(2),
    loudness_short_dbfs: +db(st).toFixed(2),
    duration_s: +duration.toFixed(3),
    onset_s: +onset.toFixed(3),
    attack_ms: attackMs,
    spectral_centroid_hz: Math.round(cen / tot),
    band_low_lt250: +(lo / tot).toFixed(3),
    band_mid_250_4k: +(mid / tot).toFixed(3),
    band_high_gt4k: +(hi / tot).toFixed(3),
    dc_offset: +dc.toFixed(6),
    clipped_samples: clipped,
    end_level_db_re_peak: +(db(endRms) - db(peak)).toFixed(1),
    end_step_db_re_peak: +(db(endStep) - db(peak)).toFixed(1),
    onsets_s: onsets.slice(0, 64).map((x) => +x.toFixed(3)),
    file_seconds: +(n / sr).toFixed(3),
  };
}

// ---------------------------------------------------------------- WAV
function writeWav(file, chs, sr) {
  const n = chs[0].length, nc = chs.length;
  const buf = Buffer.alloc(44 + n * nc * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * nc * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(nc, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * nc * 2, 28);
  buf.writeUInt16LE(nc * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * nc * 2, 40);
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < nc; c++) {
      const v = Math.max(-1, Math.min(1, chs[c][i]));
      buf.writeInt16LE(Math.round(v * 32767), o);
      o += 2;
    }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

function run(cmd, argv) {
  return new Promise((res, rej) => execFile(cmd, argv, { maxBuffer: 1 << 24 }, (e, so, se) => (e ? rej(new Error(se || e.message)) : res(so))));
}

async function spectrogram(wav, png) {
  fs.mkdirSync(path.dirname(png), { recursive: true });
  await run('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', wav, '-filter_complex',
    '[0:a]aformat=channel_layouts=mono,asplit[a][b];[a]showspectrumpic=s=640x220:legend=0:scale=log:color=intensity:drange=90[s];[b]showwavespic=s=640x70:colors=0x7fd3ff:scale=sqrt[w];[w][s]vstack',
    '-frames:v', '1', png,
  ]);
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) {
      const k = i++;
      await fn(items[k], k);
    }
  }));
}

// ---------------------------------------------------------------- main
(async () => {
  if (!fs.existsSync(BUNDLE)) {
    console.error('Missing dist bundle; run `npm run build` first (npm run render does it).');
    process.exit(2);
  }
  const browser = await playwright.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const pages = [];
  for (let i = 0; i < PAGES; i++) {
    const p = await browser.newPage();
    p.on('pageerror', (e) => console.error('pageerror', e.message));
    await p.addScriptTag({ path: BUNDLE });
    pages.push(p);
  }
  let page = pages[0];
  let jobs = await page.evaluate(() => window.OTRAudio.renderJobs());
  const weaponTable = await page.evaluate(() => window.OTRAudio.WEAPONS.map((w) => ({ id: w.id, energy: w.muzzle_energy_j, kind: window.OTRAudio.fireKind(w), category: w.category })));
  if (ONLY) jobs = jobs.filter((j) => ONLY.test(j.name));
  console.log(`rendering ${jobs.length} jobs on ${PAGES} pages...`);
  fs.mkdirSync(OUT, { recursive: true });
  const metricsPath = path.join(OUT, 'metrics.json');
  const metrics = ONLY && fs.existsSync(metricsPath) ? JSON.parse(fs.readFileSync(metricsPath, 'utf8')) : {};
  if (!ONLY) {
    for (const d of ['wav', 'spectrograms', 'sheets']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
  }
  const t0 = Date.now();
  let done = 0;
  const raw = {};
  // Pages are recycled every 30 jobs (and on a crash) to keep renderer memory bounded.
  const used = pages.map(() => 0);
  const freshPage = async (slot) => {
    try {
      await pages[slot].close();
    } catch {}
    const p = await browser.newPage();
    p.on('pageerror', (e) => console.error('pageerror', e.message));
    await p.addScriptTag({ path: BUNDLE });
    pages[slot] = p;
    used[slot] = 0;
  };
  let slotTurn = 0;
  await pool(jobs, pages.length, async (job) => {
    const slot = slotTurn++ % pages.length;
    let r;
    for (let attempt = 0; attempt < 2 && !r; attempt++) {
      if (used[slot] >= 30) await freshPage(slot);
      used[slot]++;
      try {
        r = await pages[slot].evaluate((j) => window.OTRAudio.runJobB64(j), job);
      } catch (e) {
        if (attempt === 1 || !/crash|closed/i.test(e.message)) {
          console.error(`FAIL render ${job.name}: ${e.message.split('\n')[0]}`);
          metrics[job.name] = { family: job.family, error: e.message };
          if (/crash|closed/i.test(e.message)) await freshPage(slot);
          return;
        }
        await freshPage(slot);
      }
    }
    const skip = Math.round(r.startAt * r.sampleRate);
    const chs = r.channels.map((b64) => {
      const b = Buffer.from(b64, 'base64');
      const f = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
      return Float32Array.from(f.subarray(skip));
    });
    const m = analyse(chs, r.sampleRate);
    m.family = job.family;
    m.event = job.event || null;
    m.scene = job.scene || null;
    m.params = job.params || {};
    m.kind = job.kind || 'sound';
    m.render_ms = Math.round(r.renderMs);
    m.realtime_factor = +((m.file_seconds * 1000) / Math.max(1, r.renderMs)).toFixed(1);
    m.sha = require('crypto').createHash('sha1').update(Buffer.from(chs[0].buffer)).digest('hex').slice(0, 12);
    metrics[job.name] = m;
    raw[job.name] = job.scene || job.name === 'weapon_fire__bellweather_arbiter' ? { chs, sr: r.sampleRate } : { sr: r.sampleRate };
    const wav = path.join(OUT, 'wav', job.family, job.name + '.wav');
    writeWav(wav, chs, r.sampleRate);
    done++;
    if (done % 20 === 0) console.log(`  ${done}/${jobs.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  });

  await freshPage(0);
  const page2 = pages[0];
  // ------------------------------------------------ determinism: render the first job again
  const checks = [];
  const check = (name, pass, detail) => {
    checks.push({ name, pass: !!pass, detail });
    if (!pass) console.log(`  CHECK FAIL ${name}: ${JSON.stringify(detail)}`);
  };
  const det = jobs.find((j) => j.event === 'weapon_fire') || jobs[0];
  if (det) {
    const r = await page2.evaluate((j) => window.OTRAudio.runJobB64(j), det);
    const b = Buffer.from(r.channels[0], 'base64');
    const f = Float32Array.from(new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4).subarray(Math.round(r.startAt * r.sampleRate)));
    // Chromium's DSP is deterministic to float rounding (about 1e-7); compare with a tolerance.
    const a = raw[det.name].chs[0];
    let maxDiff = 0;
    for (let i = 0; i < Math.min(a.length, f.length); i++) maxDiff = Math.max(maxDiff, Math.abs(a[i] - f[i]));
    check('determinism_same_seed_same_output', a.length === f.length && maxDiff < 1e-4, { job: det.name, max_abs_diff: maxDiff });
    // a different seed must differ
    const r2 = await page2.evaluate((j) => window.OTRAudio.runJobB64({ ...j, opts: { ...(j.opts || {}), seed: 99 } }), det);
    check('variation_different_seed_differs', r2.channels[0] !== r.channels[0], { job: det.name });
  }

  // ------------------------------------------------ per-sound checks
  for (const [name, m] of Object.entries(metrics)) {
    if (m.error) {
      check(`renders:${name}`, false, m.error);
      continue;
    }
    if (ONLY && !ONLY.test(name)) continue;
    const isCheck = m.kind === 'check';
    check(`non_silent:${name}`, m.peak_dbfs > -45, m.peak_dbfs);
    check(`unclipped:${name}`, m.peak_dbfs < -0.1 && m.clipped_samples === 0, m.peak_dbfs);
    if (!isCheck) {
      check(`sane_duration:${name}`, m.duration_s >= 0.02 && m.duration_s <= 40, m.duration_s);
      check(`no_dc:${name}`, Math.abs(m.dc_offset) < 0.002, m.dc_offset);
      check(`clean_end:${name}`, m.end_level_db_re_peak < -45, m.end_level_db_re_peak);
    }
  }

  // ------------------------------------------------ global checks (only on full runs)
  if (!ONLY) {
    // Weapons: louder weapons measure louder.
    const fw = weaponTable.filter((w) => w.kind === 'firearm' && metrics[`weapon_fire__${w.id}`]);
    const xs = fw.map((w) => w.energy), ys = fw.map((w) => metrics[`weapon_fire__${w.id}`].loudness_short_dbfs);
    const rank = (a) => {
      const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]);
      const r = new Array(a.length);
      idx.forEach(([, i], k) => (r[i] = k));
      return r;
    };
    const rx = rank(xs), ry = rank(ys), nn = xs.length;
    let d2 = 0;
    for (let i = 0; i < nn; i++) d2 += (rx[i] - ry[i]) ** 2;
    const spearman = 1 - (6 * d2) / (nn * (nn * nn - 1));
    check('weapons_energy_vs_loudness_spearman_gt_0.8', spearman > 0.8, { spearman: +spearman.toFixed(3), n: nn });
    const cmp = (a, b) => {
      const A = metrics[`weapon_fire__${a}`], B = metrics[`weapon_fire__${b}`];
      return { a, b, loud: [A.loudness_short_dbfs, B.loudness_short_dbfs], centroid: [A.spectral_centroid_hz, B.spectral_centroid_hz], low: [A.band_low_lt250, B.band_low_lt250], dur: [A.duration_s, B.duration_s] };
    };
    for (const rifle of ['thackeray_m86_buffalo', 'gristmill_trapdoor', 'thackeray_m73_homesteader']) {
      const c = cmp(rifle, 'kettleby_pocket_persuader');
      check(`rifle_louder_lower_longer_than_pocket_pistol:${rifle}`, c.loud[0] > c.loud[1] && c.centroid[0] < c.centroid[1] && c.dur[0] > c.dur[1], c);
    }
    check('express_rifle_louder_than_22', metrics['weapon_fire__pomfrey_express_double'].loudness_short_dbfs > metrics['weapon_fire__kettleby_sparrow_22'].loudness_short_dbfs + 4, cmp('pomfrey_express_double', 'kettleby_sparrow_22'));
    // Every weapon distinct: no two weapon renders share a hash.
    const shas = fw.map((w) => metrics[`weapon_fire__${w.id}`].sha);
    check('every_weapon_distinct', new Set(shas).size === shas.length, { unique: new Set(shas).size, n: shas.length });
    // Mixer stays under full scale with forty voices.
    const st = metrics['stress_forty_voices'];
    if (st) check('forty_voices_never_exceed_full_scale', st.peak_dbfs < 0 && st.clipped_samples === 0, { peak_dbfs: st.peak_dbfs });
    // Slow motion at 0.3x: longer by about 1/sqrt(0.3) and darker.
    const s3 = metrics['slowmo_0p3__weapon_fire_arbiter'], s1 = metrics['slowmo_1p0__weapon_fire_arbiter'];
    if (s3 && s1) {
      const ratio = s3.duration_s / s1.duration_s;
      check('slow_motion_0.3x_stretches_and_darkens', ratio > 1.3 && ratio < 2.6 && s3.spectral_centroid_hz < s1.spectral_centroid_hz * 0.75, { ratio: +ratio.toFixed(2), expected: +(1 / Math.sqrt(0.3)).toFixed(2), centroid: [s3.spectral_centroid_hz, s1.spectral_centroid_hz] });
    }
    // Distance: farther is quieter and darker.
    for (const wid of ['bellweather_arbiter', 'thackeray_m86_buffalo']) {
      const ds = [60, 250, 800].map((d) => metrics[`weapon_fire_distance__${wid}__${d}m`]).filter(Boolean);
      if (ds.length === 3) check(`distance_quieter_and_darker:${wid}`, ds[0].loudness_short_dbfs > ds[1].loudness_short_dbfs && ds[1].loudness_short_dbfs > ds[2].loudness_short_dbfs && ds[0].spectral_centroid_hz > ds[2].spectral_centroid_hz, ds.map((m) => [m.loudness_short_dbfs, m.spectral_centroid_hz, m.onset_s]));
    }
    // Scene-provided checks (rhythm, tick) are evaluated in the page from raw data.
    const extra = await page2.evaluate(() => (window.OTRAudio.sceneChecks ? Object.keys(window.OTRAudio.sceneChecks()) : []));
    for (const nm of extra) {
      if (!raw[nm]) continue;
      const ch0 = raw[nm].chs[0];
      const res = await page2.evaluate(
        ([n, b64, sr]) => {
          const bin = atob(b64);
          const u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          return window.OTRAudio.sceneChecks()[n](new Float32Array(u8.buffer), sr);
        },
        [nm, Buffer.from(ch0.buffer).toString('base64'), raw[nm].sr],
      );
      for (const c of res) check(`${c.name}`, c.pass, c.detail);
    }
  }

  // ------------------------------------------------ performance summary
  const perf = Object.values(metrics).filter((m) => m.render_ms);
  const totalAudio = perf.reduce((a, m) => a + m.file_seconds, 0), totalMs = perf.reduce((a, m) => a + m.render_ms, 0);
  const summary = {
    rendered: perf.length,
    audio_seconds: +totalAudio.toFixed(1),
    render_seconds: +(totalMs / 1000).toFixed(1),
    overall_realtime_factor: +((totalAudio * 1000) / totalMs).toFixed(1),
    stress_forty_voices: metrics['stress_forty_voices'] ? { render_ms: metrics['stress_forty_voices'].render_ms, realtime_factor: metrics['stress_forty_voices'].realtime_factor } : null,
  };
  fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 1) + '\n');
  const failed = checks.filter((c) => !c.pass);
  fs.writeFileSync(path.join(OUT, 'checks.json'), JSON.stringify({ summary, passed: checks.length - failed.length, failed: failed.length, checks }, null, 1) + '\n');
  console.log(`rendered ${perf.length} in ${((Date.now() - t0) / 1000).toFixed(0)} s; realtime x${summary.overall_realtime_factor}`);
  console.log(`checks: ${checks.length - failed.length} passed, ${failed.length} failed`);

  // ------------------------------------------------ spectrograms and sheets
  if (IMAGES) {
    const names = Object.keys(raw);
    // Spectrograms: numpy/PIL helper in batches (log-frequency); ffmpeg fallback if python is missing.
    const lists = [[], [], []];
    names.forEach((nm, i) => {
      const m = metrics[nm];
      const png = path.join(OUT, 'spectrograms', m.family, nm + '.png');
      fs.mkdirSync(path.dirname(png), { recursive: true });
      lists[i % 3].push(`${path.join(OUT, 'wav', m.family, nm + '.wav')}\t${png}`);
    });
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'otr-spec-'));
    try {
      await Promise.all(lists.map((l, i) => {
        const f = path.join(tmp, `list${i}.txt`);
        fs.writeFileSync(f, l.join('\n') + '\n');
        return run('python3', ['-I', path.join(__dirname, 'spectro.py'), f]);
      }));
    } catch (e) {
      console.error('python spectrograms failed, using ffmpeg:', e.message.split('\n')[0]);
      await pool(names, 3, async (nm) => {
        const m = metrics[nm];
        await spectrogram(path.join(OUT, 'wav', m.family, nm + '.wav'), path.join(OUT, 'spectrograms', m.family, nm + '.png')).catch((er) => console.error('spectrogram', nm, er.message));
      });
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const families = [...new Set(Object.values(metrics).map((m) => m.family))];
    fs.mkdirSync(path.join(OUT, 'sheets'), { recursive: true });
    for (const fam of families) {
      const items = Object.entries(metrics).filter(([n, m]) => m.family === fam && fs.existsSync(path.join(OUT, 'spectrograms', fam, n + '.png')));
      if (!items.length) continue;
      const cards = items
        .map(([n, m]) => `<div class=c><img src="../spectrograms/${fam}/${n}.png"><div class=t><b>${n}</b><br>pk ${m.peak_dbfs} dB · st ${m.loudness_short_dbfs} dB · ${m.duration_s}s · cen ${m.spectral_centroid_hz}Hz · L/M/H ${m.band_low_lt250}/${m.band_mid_250_4k}/${m.band_high_gt4k} · atk ${m.attack_ms}ms</div></div>`)
        .join('');
      const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#111;color:#ddd;font:11px monospace}.g{display:grid;grid-template-columns:repeat(3,440px);gap:6px;padding:6px}.c{background:#1c1c1c}.c img{width:440px;display:block}.t{padding:3px}h1{font-size:14px;margin:6px}</style><h1>${fam} (${items.length})</h1><div class=g>${cards}</div>`;
      const hp = path.join(OUT, 'sheets', `${fam}.html`);
      fs.writeFileSync(hp, html);
      await page2.setViewportSize({ width: 1360, height: 800 });
      await page2.goto('file://' + hp);
      await page2.screenshot({ path: path.join(OUT, 'sheets', `${fam}.png`), fullPage: true });
    }
  }
  await browser.close();
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
