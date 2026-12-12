/**
 * Draws the Territory on a canvas as a sepia survey map: shaded regions, sea, lakes and rivers, roads, rails in
 * each company's style, settlements, discovered points of interest, markers and the player arrow.
 * Returns what it drew, for checks.
 */
import type { CompassMarker } from '../api';
import type { MapData, XZ } from './mapData';
import { simplify } from './mapData';

export interface MapView { cx: number; cz: number; scale: number; w: number; h: number }
export interface MapLayers { roads: boolean; rails: boolean; pois: boolean; labels: boolean; regions: boolean }
export interface MapDrawStats { settlements: number; rails: number; railIds: string[]; pois: number; regions: number; rivers: number; roads: number; ms: number }

export const REGION_TINT: Record<string, string> = {
  hollerhorn_mountains: '#b9b8b0', the_whisperpines: '#9fae86', buttermilk_valley: '#e2d49a', hickory_hollows: '#b7ae80',
  big_lonesome: '#dccb93', the_scorch: '#d8a679', mudcat_bayou: '#a7ad8a', the_gilded_delta: '#d9c38a',
};
export const RAIL_STYLE: Record<string, { color: string; width: number; dash: number[]; tick?: boolean; casing?: string }> = {
  black_white_dash: { color: '#1c1712', width: 4, dash: [10, 8], casing: '#f6edd5' },
  thin_brown_dash: { color: '#5a2e1a', width: 2.5, dash: [6, 4] },
  red_ticked: { color: '#8c1d1d', width: 3, dash: [], tick: true },
  purple_thin: { color: '#5b3f78', width: 2, dash: [3, 3] },
};

const INK = '#1c1712', WATER = '#7d9fae', WATER_DEEP = '#6a8d9e', PAPER = '#ead9b0';

export function toScreen(v: MapView, x: number, z: number): [number, number] {
  return [(x - v.cx) * v.scale + v.w / 2, (z - v.cz) * v.scale + v.h / 2];
}
export function toWorld(v: MapView, sx: number, sy: number): [number, number] {
  return [(sx - v.w / 2) / v.scale + v.cx, (sy - v.h / 2) / v.scale + v.cz];
}

const simpCache = new WeakMap<XZ[], Map<number, XZ[]>>();
function simp(points: XZ[], scale: number): XZ[] {
  const tol = Math.max(2, 1.2 / scale);
  const bucket = Math.round(Math.log2(tol) * 2);
  let m = simpCache.get(points);
  if (!m) simpCache.set(points, (m = new Map()));
  let s = m.get(bucket);
  if (!s) m.set(bucket, (s = simplify(points, 2 ** (bucket / 2))));
  return s;
}

function path(ctx: CanvasRenderingContext2D, v: MapView, points: XZ[], close = false): void {
  const pts = simp(points, v.scale);
  ctx.beginPath();
  pts.forEach(([x, z], i) => { const [sx, sy] = toScreen(v, x, z); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); });
  if (close) ctx.closePath();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, fill: string, halo = PAPER, haloW = 4): void {
  ctx.font = font;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = halo;
  ctx.lineWidth = haloW;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function house(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string): void {
  ctx.fillStyle = INK;
  ctx.fillRect(x - s - 1, y - s * 0.2 - 1, s * 2 + 2, s * 1.2 + 2);
  ctx.beginPath(); ctx.moveTo(x - s - 2, y - s * 0.2); ctx.lineTo(x, y - s * 1.4); ctx.lineTo(x + s + 2, y - s * 0.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fill;
  ctx.fillRect(x - s + 1, y - s * 0.2 + 1, s * 2 - 2, s * 1.2 - 2);
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string): void {
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

function cross(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string): void {
  const t = s * 0.38;
  ctx.fillStyle = INK;
  ctx.fillRect(x - t - 2, y - s - 2, t * 2 + 4, s * 2 + 4); ctx.fillRect(x - s - 2, y - t - 2, s * 2 + 4, t * 2 + 4);
  ctx.fillStyle = fill;
  ctx.fillRect(x - t, y - s, t * 2, s * 2); ctx.fillRect(x - s, y - t, s * 2, t * 2);
}

export interface DrawOpts {
  layers: MapLayers;
  discovered: ReadonlySet<string>;
  markers: CompassMarker[];
  waypoint: { x: number; z: number } | null;
  player: { x: number; z: number; heading: number } | null;
  /** UI scale for sizes. */
  ui: number;
  font: { display: string; text: string };
  /** Pocket map: fewer labels. */
  pocket?: boolean;
}

export function drawMap(ctx: CanvasRenderingContext2D, data: MapData, v: MapView, o: DrawOpts): MapDrawStats {
  const t0 = performance.now();
  const u = o.ui;
  const stats: MapDrawStats = { settlements: 0, rails: 0, railIds: [], pois: 0, regions: 0, rivers: 0, roads: 0, ms: 0 };
  ctx.save();
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, v.w, v.h);
  // the world box (land base)
  const [bx0, by0] = toScreen(v, data.bounds.x0, data.bounds.z0);
  const [bx1, by1] = toScreen(v, data.bounds.x1, data.bounds.z1);
  ctx.fillStyle = '#e4d3a4';
  ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);

  // regions
  if (o.layers.regions) {
    for (const r of data.regions) {
      if (r.level !== 'region' || r.polygon.length < 3) continue;
      path(ctx, v, r.polygon, true);
      ctx.fillStyle = REGION_TINT[r.id] ?? '#d8c89a';
      ctx.fill();
      stats.regions++;
    }
    // hatching for texture
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -v.h; x < v.w; x += 7 * u) { ctx.moveTo(x, 0); ctx.lineTo(x + v.h, v.h); }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // sea
  if (data.sea.length > 2) {
    path(ctx, v, data.sea, true);
    ctx.fillStyle = WATER;
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = WATER_DEEP; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let y = 0; y < v.h; y += 9 * u) { ctx.moveTo(0, y); ctx.lineTo(v.w, y); }
    ctx.stroke();
    ctx.restore();
    path(ctx, v, data.sea, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  // region borders
  if (o.layers.regions) {
    ctx.setLineDash([2 * u, 5 * u]);
    ctx.strokeStyle = 'rgba(28,23,18,0.55)';
    ctx.lineWidth = 1.6 * u;
    for (const r of data.regions) if (r.level === 'region') { path(ctx, v, r.polygon, true); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  // lakes
  for (const l of data.lakes) {
    if (l.points.length < 3) continue;
    path(ctx, v, l.points, true);
    ctx.fillStyle = WATER; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // rivers
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const r of data.rivers) {
    if (r.points.length < 2) continue;
    const w = Math.max(1.2, Math.min(6, ((r.widths[r.widths.length >> 1] ?? 10) * v.scale) * 1.2 + 1.2));
    path(ctx, v, r.points);
    ctx.strokeStyle = INK; ctx.lineWidth = w + 2; ctx.stroke();
    ctx.strokeStyle = WATER; ctx.lineWidth = w; ctx.stroke();
    stats.rivers++;
  }
  // roads
  if (o.layers.roads) {
    for (const r of data.roads) {
      if (r.points.length < 2) continue;
      path(ctx, v, r.points);
      if (r.type === 'main_road') {
        ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 4 * u; ctx.stroke();
        ctx.strokeStyle = '#efd9a6'; ctx.lineWidth = 2 * u; ctx.stroke();
      } else {
        ctx.setLineDash(r.type === 'footpath' ? [2 * u, 4 * u] : [6 * u, 4 * u]);
        ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 1.6 * u; ctx.stroke();
        ctx.setLineDash([]);
      }
      stats.roads++;
    }
  }
  // rails, by company style
  if (o.layers.rails) {
    const company = new Map(data.companies.map((c) => [c.id, c]));
    for (const l of data.rails) {
      if (l.points.length < 2) continue;
      const st = RAIL_STYLE[company.get(l.company)?.style ?? ''] ?? RAIL_STYLE.black_white_dash!;
      const width = st.width * u * (l.cls === 'main' ? 1.15 : 1);
      path(ctx, v, l.points);
      ctx.lineCap = 'butt';
      if (st.casing) { ctx.strokeStyle = INK; ctx.lineWidth = width + 2.5 * u; ctx.setLineDash([]); ctx.stroke(); ctx.strokeStyle = st.casing; ctx.lineWidth = width; ctx.stroke(); }
      ctx.strokeStyle = st.color; ctx.lineWidth = st.casing ? width * 0.75 : width;
      ctx.setLineDash(st.dash.map((d) => d * u));
      ctx.stroke();
      ctx.setLineDash([]);
      if (st.tick) {
        const pts = simp(l.points, v.scale);
        ctx.strokeStyle = st.color; ctx.lineWidth = 1.5 * u;
        let acc = 0;
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = toScreen(v, pts[i - 1]![0], pts[i - 1]![1]);
          const [cx, cy] = toScreen(v, pts[i]![0], pts[i]![1]);
          const seg = Math.hypot(cx - ax, cy - ay);
          const nx = -(cy - ay) / (seg || 1), ny = (cx - ax) / (seg || 1);
          for (let d = (10 * u - acc); d < seg; d += 10 * u) {
            const px = ax + ((cx - ax) * d) / seg, py = ay + ((cy - ay) * d) / seg;
            ctx.beginPath(); ctx.moveTo(px - nx * 4 * u, py - ny * 4 * u); ctx.lineTo(px + nx * 4 * u, py + ny * 4 * u); ctx.stroke();
          }
          acc = (acc + seg) % (10 * u);
        }
      }
      stats.rails++;
      stats.railIds.push(l.id);
    }
    ctx.lineCap = 'round';
  }
  // region names
  if (o.layers.labels && o.layers.regions && !o.pocket) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const r of data.regions) {
      if (r.level !== 'region') continue;
      const [x, y] = toScreen(v, r.centroid[0], r.centroid[1]);
      const size = Math.max(12, Math.min(30, v.scale * 2600)) * u;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.letterSpacing = `${(size * 0.25).toFixed(1)}px`;
      label(ctx, r.name.toUpperCase(), x, y, `${size}px ${o.font.display}`, '#4a3c2c', 'rgba(234,217,176,0.7)', 3);
      ctx.restore();
    }
    if (v.scale > 0.16) {
      for (const r of data.regions) {
        if (r.level !== 'subregion') continue;
        const [x, y] = toScreen(v, r.centroid[0], r.centroid[1]);
        label(ctx, r.name, x, y + 18 * u, `italic 600 ${12 * u}px ${o.font.text}`, '#5d4c38', 'rgba(234,217,176,0.8)', 3);
      }
    }
  }
  // points of interest (discovered)
  if (o.layers.pois) {
    for (const p of data.pois) {
      if (!o.discovered.has(p.id)) continue;
      const [x, y] = toScreen(v, p.x, p.z);
      if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) continue;
      ctx.fillStyle = INK; ctx.fillRect(x - 3.5 * u, y - 3.5 * u, 7 * u, 7 * u);
      ctx.fillStyle = '#b4883a'; ctx.fillRect(x - 2 * u, y - 2 * u, 4 * u, 4 * u);
      if (o.layers.labels && v.scale > 0.3) { ctx.textAlign = 'left'; label(ctx, p.name, x + 7 * u, y, `600 ${11 * u}px ${o.font.text}`, '#3b3127', PAPER, 3); }
      stats.pois++;
    }
  }
  // settlements
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const s of data.settlements) {
    const [x, y] = toScreen(v, s.x, s.z);
    const big = s.population >= 5000 ? 1.8 : s.population >= 600 ? 1.3 : 1;
    house(ctx, x, y, 5 * u * big, s.id === 'harrowgate_hall' ? '#e1b843' : '#efe3c4');
    if (o.layers.labels && (!o.pocket || v.scale > 0.2)) {
      const fs = (big > 1.5 ? 17 : big > 1.1 ? 14 : 12) * u;
      label(ctx, s.name, x, y + 9 * u * big + fs * 0.9, `${big > 1.5 ? '' : '700 '}${fs}px ${big > 1.5 ? o.font.display : o.font.text}`, INK, PAPER, 4);
    }
    stats.settlements++;
  }
  // markers
  for (const m of o.markers) {
    if (m.onMap === false) continue;
    const [x, y] = toScreen(v, m.x, m.z);
    if (m.kind === 'mission') diamond(ctx, x, y, 8 * u, '#b0281d');
    else if (m.kind === 'camp') { ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x, y - 9 * u); ctx.lineTo(x + 9 * u, y + 6 * u); ctx.lineTo(x - 9 * u, y + 6 * u); ctx.fill(); }
    else if (m.kind !== 'waypoint') diamond(ctx, x, y, 5 * u, '#2e5a80');
  }
  if (o.waypoint) {
    const [x, y] = toScreen(v, o.waypoint.x, o.waypoint.z);
    cross(ctx, x, y, 9 * u, '#2e5a80');
  }
  // player arrow
  if (o.player) {
    const [x, y] = toScreen(v, o.player.x, o.player.z);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((o.player.heading * Math.PI) / 180);
    const s = 11 * u;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, s * 0.8); ctx.lineTo(0, s * 0.35); ctx.lineTo(-s * 0.7, s * 0.8); ctx.closePath();
    ctx.fillStyle = '#b0281d'; ctx.fill(); ctx.lineWidth = 2.5 * u; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  // border frame
  ctx.strokeStyle = INK; ctx.lineWidth = 3 * u;
  ctx.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
  ctx.restore();
  stats.ms = performance.now() - t0;
  return stats;
}
