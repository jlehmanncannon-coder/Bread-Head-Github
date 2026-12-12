#!/usr/bin/env python3
"""Off the Rails -- world map renderer.

Reads data/world/world.json and writes design/world_map.svg (hillshade + tint
embedded as a PNG, vector overlays for everything else). If cairosvg is
installed it also writes design/world_map.png. Stdlib + numpy only otherwise.

    python3 tools/world_render.py
"""
import base64
import json
import math
import os
import struct
import sys
import zlib

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "world", "world.json")
OUT_SVG = os.path.join(ROOT, "design", "world_map.svg")
OUT_PNG = os.path.join(ROOT, "design", "world_map.png")

S = 0.1            # px per metre (1 px = 10 m)
MX, MY = 40, 70    # map origin inside the canvas
LEG_W = 330

REGION_TINT = {
    "hollerhorn_mountains": "#8f8aa8", "the_whisperpines": "#2f6b45", "buttermilk_valley": "#c9c25a",
    "hickory_hollows": "#7a5a2e", "big_lonesome": "#c8a46a", "the_scorch": "#d0703a",
    "mudcat_bayou": "#4f7a5a", "the_gilded_delta": "#d4b04a",
}

POI_STYLE = {   # type -> (shape, fill)
    "cave": ("tri", "#3a2a1a"), "mine": ("tri", "#6b4a2a"), "hideout": ("diamond", "#8c1d1d"),
    "ambush_site": ("x", "#8c1d1d"), "ranch": ("square", "#7a4f1f"), "homestead": ("square", "#a88a5a"),
    "mill": ("square", "#5f6f7f"), "fort": ("square", "#334"), "wild_horse_range": ("horse", "#6b3d12"),
    "oddity": ("star", "#7a2f8f"), "treasure": ("star", "#c9a227"), "viewpoint": ("circle", "#ffffff"),
    "lookout": ("circle", "#ffffff"), "camp_site": ("tri_up", "#3e6b3a"), "fishing_spot": ("circle", "#2a6fa8"),
    "hunting_ground": ("circle", "#3e6b3a"), "legendary_animal": ("star", "#b33"), "grave": ("cross", "#444"),
    "shrine": ("cross", "#7a2f8f"), "ruin": ("square", "#777"), "wreck": ("x", "#555"),
    "rail_feature": ("circle", "#1d2a44"), "stranger": ("circle", "#c06"), "bridge": ("circle", "#555"),
}


def esc(t):
    return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def X(x):
    return MX + x * S


def Y(z):
    return MY + z * S


def path(pts, close=False):
    if not pts:
        return ""
    d = "M%.1f,%.1f" % (X(pts[0][0]), Y(pts[0][1])) + "".join("L%.1f,%.1f" % (X(p[0]), Y(p[1])) for p in pts[1:])
    return d + ("Z" if close else "")


def png_bytes(rgb):
    h, w, _ = rgb.shape
    raw = b"".join(b"\x00" + rgb[r].tobytes() for r in range(h))

    def chunk(tag, data):
        c = tag + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def relief(w):
    b = w["base_elevation"]
    E = np.array(b["elevation_m"], float)
    if E.ndim == 1:
        E = E.reshape(b["nz"], b["nx"])
    sp = b["spacing_m"]
    W = int(w["bounds"]["x_max_m"] * S) if "x_max_m" in w["bounds"] else 1400
    Hh = int(w["bounds"]["z_max_m"] * S) if "z_max_m" in w["bounds"] else 1200
    xs = (np.arange(W) + 0.5) / S / sp
    zs = (np.arange(Hh) + 0.5) / S / sp
    i0 = np.clip(xs.astype(int), 0, E.shape[1] - 2); tx = (xs - i0)[None, :]
    j0 = np.clip(zs.astype(int), 0, E.shape[0] - 2); tz = (zs - j0)[:, None]
    A = E[j0][:, i0]; B = E[j0][:, i0 + 1]; C = E[j0 + 1][:, i0]; D = E[j0 + 1][:, i0 + 1]
    Z = A * (1 - tx) * (1 - tz) + B * tx * (1 - tz) + C * (1 - tx) * tz + D * tx * tz
    # soften the bilinear facets of the 100 m grid (three box passes ~ gaussian, sigma ~ 45 m)
    for _ in range(3):
        P = np.pad(Z, 4, mode="edge")
        c = np.cumsum(P, axis=1); c = np.concatenate([np.zeros((P.shape[0], 1)), c], 1)
        P = (c[:, 9:] - c[:, :-9]) / 9
        c = np.cumsum(P, axis=0); c = np.concatenate([np.zeros((1, P.shape[1])), c], 0)
        Z = (c[9:, :] - c[:-9, :]) / 9
    cell = 1 / S
    gz, gx = np.gradient(Z, cell)
    # light from the north-west (top-left), sun 45 deg
    az, alt = math.radians(315), math.radians(40)
    lx, lz, ly = math.sin(az) * math.cos(alt), -math.cos(az) * math.cos(alt), math.sin(alt)
    nx_, nz_, ny_ = -gx * 2.2, -gz * 2.2, np.ones_like(Z)
    n = np.sqrt(nx_ ** 2 + nz_ ** 2 + 1)
    shade = np.clip((nx_ * lx + nz_ * lz + ny_ * ly) / n, 0, 1)
    stops = [(0, (176, 196, 140)), (60, (196, 204, 150)), (150, (214, 206, 160)), (300, (204, 180, 140)),
             (550, (178, 156, 128)), (850, (160, 150, 140)), (1100, (200, 198, 200)), (1300, (245, 245, 250))]
    hs = np.array([s[0] for s in stops], float)
    rgb = np.zeros(Z.shape + (3,))
    for c in range(3):
        rgb[..., c] = np.interp(Z, hs, [s[1][c] for s in stops])
    rgb *= (0.55 + 0.6 * shade)[..., None]
    sea = Z < 0
    depth = np.clip(-Z / 35, 0, 1)
    sea_rgb = np.stack([120 - 60 * depth, 170 - 60 * depth, 200 - 40 * depth], -1)
    rgb = np.where(sea[..., None], sea_rgb, rgb)
    return png_bytes(np.clip(rgb, 0, 255).astype(np.uint8)), W, Hh


def poi_symbol(x, y, shape, fill, r=3.2):
    st = 'fill="%s" stroke="#111" stroke-width="0.6"' % fill
    if shape == "circle":
        return '<circle cx="%.1f" cy="%.1f" r="%.1f" %s/>' % (x, y, r * 0.8, st)
    if shape == "square":
        return '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" %s/>' % (x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6, st)
    if shape in ("tri", "tri_up"):
        return '<path d="M%.1f,%.1fL%.1f,%.1fL%.1f,%.1fZ" %s/>' % (x, y - r, x + r, y + r * 0.8, x - r, y + r * 0.8, st)
    if shape == "diamond":
        return '<path d="M%.1f,%.1fL%.1f,%.1fL%.1f,%.1fL%.1f,%.1fZ" %s/>' % (x, y - r * 1.2, x + r, y, x, y + r * 1.2, x - r, y, st)
    if shape == "star":
        pts = []
        for k in range(10):
            a = -math.pi / 2 + k * math.pi / 5
            rr = r * 1.25 if k % 2 == 0 else r * 0.5
            pts.append("%.1f,%.1f" % (x + rr * math.cos(a), y + rr * math.sin(a)))
        return '<polygon points="%s" %s/>' % (" ".join(pts), st)
    if shape == "x":
        return ('<path d="M%.1f,%.1fL%.1f,%.1fM%.1f,%.1fL%.1f,%.1f" stroke="%s" stroke-width="1.8"/>'
                % (x - r, y - r, x + r, y + r, x - r, y + r, x + r, y - r, fill))
    if shape == "cross":
        return ('<path d="M%.1f,%.1fL%.1f,%.1fM%.1f,%.1fL%.1f,%.1f" stroke="%s" stroke-width="1.6"/>'
                % (x, y - r, x, y + r, x - r * 0.7, y - r * 0.3, x + r * 0.7, y - r * 0.3, fill))
    if shape == "horse":
        return ('<g><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#f3e3c0" stroke="%s" stroke-width="1.2"/>'
                '<text x="%.1f" y="%.1f" font-size="7" font-weight="bold" text-anchor="middle" fill="%s">H</text></g>'
                % (x, y, r * 1.5, fill, x, y + 2.5, fill))
    return ""


def label(x, y, text, size=11, anchor="start", weight="normal", fill="#111", italic=False, halo="#fffbe8", spacing=0):
    # halo drawn as a separate element: paint-order is not supported by every SVG rasteriser
    common = ('x="%.1f" y="%.1f" font-size="%s" text-anchor="%s" font-weight="%s"%s%s'
              % (x, y, size, anchor, weight, ' font-style="italic"' if italic else "",
                 ' letter-spacing="%s"' % spacing if spacing else ""))
    return ('<text %s fill="none" stroke="%s" stroke-width="3" stroke-linejoin="round" stroke-opacity="0.9">%s</text>'
            '<text %s fill="%s">%s</text>' % (common, halo, esc(text), common, fill, esc(text)))


# hand-tuned label placements (dx, dy in px, anchor) to keep the crowded areas legible
LABEL_NUDGE = {
    "grand_terminus": (16, -14, "start"), "pinkie_point": (8, -6, "start"), "pier_pressure": (8, 12, "start"),
    "slagton": (-8, -6, "end"), "harrowgate_hall": (8, -6, "start"), "humble_pie": (-9, -6, "end"),
    "churnwood": (8, 4, "start"), "switchback": (-8, 4, "end"), "pickaxe": (8, 4, "start"),
    "thin_air": (8, -4, "start"), "tolerable": (8, 10, "start"), "adequate": (9, -8, "start"),
    "damp": (-8, 4, "end"), "ninety_nine_stilts": (0, 16, "middle"), "crawdad_landing": (0, -10, "middle"),
    "yonder_gap": (-6, -9, "end"), "fort_bluster": (8, 4, "start"), "mild_peril": (8, 4, "start"),
    "soot": (8, 4, "start"), "doily": (8, 4, "start"), "second_thoughts": (8, -6, "start"),
}


def main():
    w = json.load(open(SRC))
    png, W, Hh = relief(w)
    CW, CH = MX + W + 20 + LEG_W, MY + Hh + 60
    o = []
    o.append('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="%d" height="%d" '
             'viewBox="0 0 %d %d" font-family="Georgia, \'Times New Roman\', serif">' % (CW, CH, CW, CH))
    o.append('<rect width="100%" height="100%" fill="#f4ecd6"/>')
    o.append('<text x="%d" y="40" font-size="30" font-weight="bold" fill="#2a1d10">The Territory, 1893</text>' % MX)
    o.append('<text x="%d" y="60" font-size="13" font-style="italic" fill="#5a4630">Surveyed for the Grand Continental Railway Convention &amp; Exposition '
             '-- 1 km grid, north up, 14 x 12 km</text>' % (MX + 290))
    o.append('<image x="%d" y="%d" width="%d" height="%d" xlink:href="data:image/png;base64,%s"/>'
             % (MX, MY, W, Hh, base64.b64encode(png).decode()))
    # km grid
    g = []
    for k in range(0, 15):
        g.append("M%.1f,%dL%.1f,%d" % (X(k * 1000), MY, X(k * 1000), MY + Hh))
    for k in range(0, 13):
        g.append("M%d,%.1fL%d,%.1f" % (MX, Y(k * 1000), MX + W, Y(k * 1000)))
    o.append('<path d="%s" stroke="#000" stroke-opacity="0.08" stroke-width="0.6"/>' % "".join(g))
    for k in range(0, 14):
        o.append('<text x="%.1f" y="%d" font-size="8" fill="#6a5a40" text-anchor="middle">%d</text>' % (X(k * 1000 + 500), MY - 3, k))
    for k in range(0, 12):
        o.append('<text x="%d" y="%.1f" font-size="8" fill="#6a5a40" text-anchor="end">%s</text>' % (MX - 3, Y(k * 1000 + 500) + 3, chr(65 + k)))

    # regions
    regs = [r for r in w["regions"] if r["level"] == "region"]
    subs = [r for r in w["regions"] if r["level"] == "subregion"]
    for r in regs:
        c = REGION_TINT.get(r["id"], "#999")
        o.append('<path d="%s" fill="%s" fill-opacity="0.16" stroke="%s" stroke-opacity="0.75" stroke-width="2.2" '
                 'stroke-dasharray="10,5"/>' % (path(r["polygon"], True), c, c))
    # lakes, rivers
    for L in w["lakes"]:
        fill = "#e6d7a8" if L["type"] == "playa" else "#7fb0d6"
        o.append('<path d="%s" fill="%s" stroke="#3d6f99" stroke-width="0.8"/>' % (path(L["polygon"], True), fill))
    o.append('<path d="%s" fill="none" stroke="#3d6f99" stroke-width="1.4"/>' % path(w["coast"]["coastline"]))
    for R in w["rivers"]:
        pl = R["polyline"]
        dash = ' stroke-dasharray="5,3"' if R.get("intermittent") else ""
        for a, b in zip(pl[:-1], pl[1:]):
            sw = max(1.0, min(5.5, b[3] * S * 1.6))
            o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3d78b0" stroke-width="%.2f" stroke-linecap="round"%s/>'
                     % (X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), sw, dash))
    # Grand Terminus districts and canal
    gt = w["grand_terminus"]
    for d in gt["districts"]:
        o.append('<path d="%s" fill="#6a4e3a" fill-opacity="0.28" stroke="#4a3626" stroke-width="0.6"/>' % path(d["polygon"], True))
    o.append('<path d="%s" fill="none" stroke="#2d6ea8" stroke-width="2.2"/>' % path(gt["canal"]["polyline"]))
    # roads
    RS = {"main_road": ("#7a5a30", 2.2, ""), "wagon_trail": ("#8a6a40", 1.4, ' stroke-dasharray="6,3"'),
          "footpath": ("#8a6a40", 1.0, ' stroke-dasharray="2,3"')}
    for rd in w["roads"]:
        c, sw, da = RS[rd["type"]]
        if rd["type"] == "main_road":
            o.append('<path d="%s" fill="none" stroke="#fff4d8" stroke-width="%.1f" stroke-linejoin="round"/>' % (path(rd["polyline"]), sw + 1.6))
        o.append('<path d="%s" fill="none" stroke="%s" stroke-width="%.1f" stroke-linejoin="round"%s/>' % (path(rd["polyline"]), c, sw, da))
    for cr in w["road_crossings"]:
        if cr["kind"] == "ford":
            o.append('<circle cx="%.1f" cy="%.1f" r="2.4" fill="none" stroke="#2d6ea8" stroke-width="1"/>' % (X(cr["pos"][0]), Y(cr["pos"][1])))
        elif cr["kind"] == "ferry":
            o.append('<rect x="%.1f" y="%.1f" width="5" height="5" fill="#fff" stroke="#2d6ea8"/>' % (X(cr["pos"][0]) - 2.5, Y(cr["pos"][1]) - 2.5))
    # rails
    for Lr in w["rails"]["lines"]:
        d = path([(p[0], p[1]) for p in Lr["polyline"]])
        comp, cls = Lr["company"], Lr["class"]
        if cls == "incline":
            o.append('<path d="%s" fill="none" stroke="#222" stroke-width="2" stroke-dasharray="1.5,2.5" stroke-linecap="round"/>' % d)
        elif comp == "harrowgate_transcontinental":
            sw = 4.2 if cls == "main" else 3.2
            o.append('<path d="%s" fill="none" stroke="#111" stroke-width="%.1f" stroke-linejoin="round"/>' % (d, sw))
            o.append('<path d="%s" fill="none" stroke="#fff" stroke-width="%.1f" stroke-dasharray="7,7" stroke-linejoin="round"/>' % (d, sw - 2.2))
        elif comp == "southern_spite_and_pacific":
            o.append('<path d="%s" fill="none" stroke="#a51d1d" stroke-width="8" stroke-dasharray="1.2,6"/>' % d)
            o.append('<path d="%s" fill="none" stroke="#a51d1d" stroke-width="2.4" stroke-linejoin="round"/>' % d)
        elif comp == "pickaxe_and_peak":
            o.append('<path d="%s" fill="none" stroke="#5a2e1a" stroke-width="2" stroke-dasharray="4,2.5"/>' % d)
        else:
            o.append('<path d="%s" fill="none" stroke="#7a2f8f" stroke-width="2"/>' % d)
        for st in Lr["structures"]:
            if st["type"] == "tunnel":
                ch0 = st["chainage_m"]; ch1 = ch0 + st["length_m"]
                seg = [(p[0], p[1]) for p in Lr["polyline"]]
                cum = [0.0]
                for a, b in zip(seg[:-1], seg[1:]):
                    cum.append(cum[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
                sub = [p for p, c in zip(seg, cum) if ch0 <= c <= ch1]
                if len(sub) > 1:
                    o.append('<path d="%s" fill="none" stroke="#f4ecd6" stroke-width="4" stroke-dasharray="3,3"/>' % path(sub))
                    o.append(label(X(sub[len(sub) // 2][0]) + 6, Y(sub[len(sub) // 2][1]) + 3, st["name"] if "tunnel" in st["name"].lower() else st["name"] + " (tunnel)", 8, italic=True))
        for st in Lr["stations"]:
            if not st.get("settlement"):
                o.append('<rect x="%.1f" y="%.1f" width="4" height="4" fill="#fff" stroke="#111" stroke-width="0.8"/>' % (X(st["pos"][0]) - 2, Y(st["pos"][1]) - 2))
    for y_ in [q for q in w["rails"]["yards"] if "polygon" in q]:
        o.append('<path d="%s" fill="#333" fill-opacity="0.35" stroke="#111" stroke-width="0.6"/>' % path(y_["polygon"], True))

    # POIs
    for p in w["pois"]:
        shape, fill = POI_STYLE.get(p["type"], ("circle", "#999"))
        if "gang_camp_candidate" in p["tags"] and p["type"] != "hideout":
            shape, fill = "diamond", "#c43"
        if "ownable_ranch" in p["tags"]:
            shape, fill = "square", "#d08a2a"
        o.append(poi_symbol(X(p["pos"][0]), Y(p["pos"][1]), shape, fill))
    # caves
    byname = {p["name"]: p for p in w["pois"]}
    for cs in w["cave_systems"]:
        for e in cs["entrances"]:
            if e[1] not in byname:
                continue
            pos = byname[e[1]]["pos"]
            o.append('<circle cx="%.1f" cy="%.1f" r="5" fill="none" stroke="#3a2a1a" stroke-width="1.5"/>' % (X(pos[0]), Y(pos[1])))
    # waterfalls
    for wf in w["terrain_features"]["waterfalls"]:
        o.append(label(X(wf["pos"][0]) + 5, Y(wf["pos"][1]) - 4, wf["name"], 8, italic=True, fill="#1f4f80"))

    # region labels
    for r in regs:
        pts = np.array(r["polygon"], float)
        cx, cz = pts[:, 0].mean(), pts[:, 1].mean()
        off = {"the_gilded_delta": (900, 1700), "hollerhorn_mountains": (-2400, 200), "mudcat_bayou": (-600, 1050),
               "the_scorch": (-500, -650), "big_lonesome": (200, 350), "hickory_hollows": (800, 900),
               "buttermilk_valley": (0, 0), "the_whisperpines": (-200, 900)}.get(r["id"], (0, 0))
        ABS = {"buttermilk_valley": (5150, 3450), "big_lonesome": (8700, 8250), "the_gilded_delta": (11650, 11500)}
        if r["id"] in ABS:                      # absolute spots in open ground, clear of story labels
            cx, cz = ABS[r["id"]]; off = (0, 0)
        o.append(label(X(cx + off[0]), Y(cz + off[1]), r["name"].upper(), 19, "middle", "bold",
                       fill="#3a2f22" if r["id"] == "buttermilk_valley" else REGION_TINT[r["id"]], halo="#fffbe8", spacing=3))
    for r in subs:
        pts = np.array(r["polygon"], float)
        o.append('<text x="%.1f" y="%.1f" font-size="8.5" font-style="italic" text-anchor="middle" fill="#3a2f22" fill-opacity="0.75">%s</text>'
                 % (X(pts[:, 0].mean()), Y(pts[:, 1].mean()), esc(r["name"])))
    # water labels
    o.append(label(X(13000), Y(11300), w["coast"]["sea_name"], 16, "middle", italic=True, fill="#1f4f80", halo="#cfe3f0"))
    o.append(label(X(12300), Y(9900), w["coast"]["bay_name"], 11, "middle", italic=True, fill="#1f4f80", halo="#cfe3f0"))
    for L in w["lakes"]:
        pts = np.array(L["polygon"], float)
        o.append(label(X(pts[:, 0].mean()), Y(pts[:, 1].max()) + 11, L["name"], 9, "middle", italic=True, fill="#1f4f80"))
    for R in w["rivers"]:
        pl = R["polyline"]; m = pl[len(pl) // 3]; n = pl[len(pl) // 3 + 2]
        ang = math.degrees(math.atan2(Y(n[1]) - Y(m[1]), X(n[0]) - X(m[0])))
        if ang > 90: ang -= 180
        if ang < -90: ang += 180
        o.append('<g transform="rotate(%.1f %.1f %.1f)">%s</g>' % (ang, X(m[0]), Y(m[1]) - 4,
                 label(X(m[0]), Y(m[1]) - 4, R["name"], 9, "middle", italic=True, fill="#1f4f80", halo="#eaf3fa")))
    # peaks
    for r in w["terrain_features"]["ridges"]:
        top = max(r["crest"], key=lambda q: q[2])
        if top[2] >= 900:
            o.append('<path d="M%.1f,%.1fl4,7h-8z" fill="#222"/>' % (X(top[0]), Y(top[1]) - 4))
    for pk in [p for p in w["pois"] if "summit" in p["tags"]]:
        nm = pk["name"].replace("Summit of ", "").replace(" Summit", "")
        right = pk["pos"][0] > 12800
        o.append(label(X(pk["pos"][0]) + (-6 if right else 6), Y(pk["pos"][1]) + 10, "%s %d m" % (nm, round(pk["elev_m"])), 9,
                       "end" if right else "start", italic=True, fill="#222"))

    # settlements
    for s in sorted(w["settlements"], key=lambda q: q["population"]):
        x, y = X(s["centre"][0]), Y(s["centre"][1])
        pop = s["population"]
        r = 3.5 if pop < 300 else 5 if pop < 1500 else 7 if pop < 10000 else 10
        big = s["id"] in ("grand_terminus",)
        if big:
            o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#1d2a44" stroke="#c9a227" stroke-width="2.5"/>' % (x, y, r))
        else:
            o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fffbe8" stroke="#111" stroke-width="1.6"/>' % (x, y, r))
            if s.get("has_station"):
                o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#111"/>' % (x, y, r * 0.45))
        dx, dy, an = LABEL_NUDGE.get(s["id"], (r + 4, 4, "start"))
        size = 17 if big else 13 if pop >= 1500 else 11.5 if pop >= 300 else 10.5
        o.append(label(x + dx, y + dy, s["name"], size, an, "bold" if pop >= 1500 else "normal"))

    # story layer: chapter camps, key story sites, chapter gates
    gold = "#b8860b"
    for g in w.get("region_gates_proposal", []):
        chl = "Ep" if g["opens_chapter"] == "epilogue" else "Ch%s" % g["opens_chapter"]
        for b in g.get("blocks", []):
            x, y = X(b["pos"][0]), Y(b["pos"][1])
            o.append('<rect x="%.1f" y="%.1f" width="9" height="9" fill="#a51d1d" stroke="#fff" stroke-width="1" transform="rotate(45 %.1f %.1f)"/>' % (x - 4.5, y - 4.5, x, y))
            o.append(label(x + 7, y - 5, chl, 8, weight="bold", fill="#a51d1d"))
    key_story = {"halfway_tank", "mother_lode_mine", "fort_contrition", "the_soddy", "dry_wash", "thornes_crossing", "sweetbriar_stud",
                 "red_shelf_quarry", "splinter_flume_head", "stagecoach_bend", "mile_40_track_camp", "glory_hole_lower_adit"}
    for p in w["pois"]:
        if "story" not in p["tags"]:
            continue
        x, y = X(p["pos"][0]), Y(p["pos"][1])
        cc = p.get("chapter_camp")
        if cc:
            o.append('<circle cx="%.1f" cy="%.1f" r="7.5" fill="none" stroke="%s" stroke-width="2.4"/>' % (x, y, gold))
            o.append(label(x + 9, y + 12, "%s (%s camp)" % (p["name"], "Ep" if cc == "epilogue" else "Ch" + cc), 9.5, weight="bold", fill="#5a3d00"))
        else:
            o.append('<circle cx="%.1f" cy="%.1f" r="5" fill="none" stroke="%s" stroke-width="1.6"/>' % (x, y, gold))
            if p["id"] in key_story:
                o.append(label(x + 7, y + 11, p["name"], 8.5, italic=True, fill="#5a3d00"))
    for p in w["pois"]:   # gang camps of chapters 7 and epilogue are not "story" sites but are chapter camps
        if p.get("chapter_camp") and "story" not in p["tags"]:
            x, y = X(p["pos"][0]), Y(p["pos"][1])
            o.append('<circle cx="%.1f" cy="%.1f" r="7.5" fill="none" stroke="%s" stroke-width="2.4"/>' % (x, y, gold))
            o.append(label(x + 9, y + 12, "%s (%s camp)" % (p["name"], "Ep" if p["chapter_camp"] == "epilogue" else "Ch" + p["chapter_camp"]), 9.5, weight="bold", fill="#5a3d00"))
    for Lr in w["rails"]["lines"]:
        for st in Lr["structures"]:
            if st.get("story_missions") and st["type"] in ("bridge", "trestle") and "Gilt" not in st["name"]:
                x, y = X(st["pos"][0]), Y(st["pos"][1])
                o.append('<circle cx="%.1f" cy="%.1f" r="5" fill="none" stroke="%s" stroke-width="1.6"/>' % (x, y, gold))
                o.append(label(x + 7, y - 6, st["name"], 9, weight="bold", fill="#5a3d00"))

    # scale bar and north arrow (bottom-left of map)
    bx, by = MX + 20, MY + Hh - 30
    for k in range(4):
        o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="6" fill="%s" stroke="#111" stroke-width="0.8"/>'
                 % (bx + k * 500 * S, by, 500 * S, "#111" if k % 2 == 0 else "#fff"))
    for k, t in enumerate(["0", "500 m", "1 km", "1.5 km", "2 km"]):
        o.append(label(bx + k * 500 * S, by - 4, t, 9, "middle"))
    o.append(label(bx, by + 20, "1 px = 10 m.  A canter (9 m/s) covers 1 km in ~2 min.", 9))
    nx_, ny_ = bx + 250, by - 50
    o.append('<path d="M%.1f,%.1fl10,28l-10,-7l-10,7z" fill="#111"/>' % (nx_, ny_ - 18))
    o.append(label(nx_, ny_ - 22, "N", 14, "middle", "bold"))

    # legend column
    lx = MX + W + 25
    ly = MY + 10
    o.append('<rect x="%d" y="%d" width="%d" height="%d" fill="#fffbe8" stroke="#5a4630" stroke-width="1"/>' % (lx - 10, MY, LEG_W - 10, Hh))
    def head(t):
        nonlocal ly
        ly += 22
        o.append('<text x="%d" y="%d" font-size="13" font-weight="bold" fill="#2a1d10">%s</text>' % (lx, ly, esc(t)))
        ly += 6
    def item(svg, t):
        nonlocal ly
        ly += 16
        o.append(svg.replace("@X", str(lx + 12)).replace("@Y", str(ly - 4)))
        o.append('<text x="%d" y="%d" font-size="10.5" fill="#222">%s</text>' % (lx + 34, ly, esc(t)))
    def line_item(styles, t):
        nonlocal ly
        ly += 16
        for st in styles:
            o.append('<path d="M%d,%dh26" fill="none" %s/>' % (lx, ly - 4, st))
        o.append('<text x="%d" y="%d" font-size="10.5" fill="#222">%s</text>' % (lx + 34, ly, esc(t)))
    head("Railroads")
    line_item(['stroke="#111" stroke-width="4.2"', 'stroke="#fff" stroke-width="2" stroke-dasharray="7,7"'], "Harrowgate Transcontinental (H.T.)")
    line_item(['stroke="#a51d1d" stroke-width="8" stroke-dasharray="1.2,6"', 'stroke="#a51d1d" stroke-width="2.4"'], "Southern Spite & Pacific (rival)")
    line_item(['stroke="#5a2e1a" stroke-width="2" stroke-dasharray="4,2.5"'], "Pickaxe & Peak Narrow Gauge")
    line_item(['stroke="#222" stroke-width="2" stroke-dasharray="1.5,2.5"'], "Thin Air cable incline")
    line_item(['stroke="#7a2f8f" stroke-width="2"'], "Terminus Street Railway (streetcar)")
    line_item(['stroke="#f4ecd6" stroke-width="4" stroke-dasharray="3,3"'], "Tunnel")
    head("Roads & water")
    line_item(['stroke="#fff4d8" stroke-width="3.8"', 'stroke="#7a5a30" stroke-width="2.2"'], "Main road")
    line_item(['stroke="#8a6a40" stroke-width="1.4" stroke-dasharray="6,3"'], "Wagon trail")
    line_item(['stroke="#8a6a40" stroke-width="1" stroke-dasharray="2,3"'], "Footpath")
    line_item(['stroke="#3d78b0" stroke-width="3"'], "River (width to scale x1.6)")
    item('<circle cx="@X" cy="@Y" r="2.4" fill="none" stroke="#2d6ea8"/>', "Ford")
    head("Settlements")
    item('<circle cx="@X" cy="@Y" r="10" fill="#1d2a44" stroke="#c9a227" stroke-width="2.5"/>', "Grand Terminus (pop. 48,000)")
    item('<circle cx="@X" cy="@Y" r="7" fill="#fffbe8" stroke="#111" stroke-width="1.6"/>', "Town 1,500+")
    item('<circle cx="@X" cy="@Y" r="5" fill="#fffbe8" stroke="#111" stroke-width="1.6"/>', "Village 300+")
    item('<circle cx="@X" cy="@Y" r="3.5" fill="#fffbe8" stroke="#111" stroke-width="1.6"/>', "Hamlet / camp")
    item('<g><circle cx="@X" cy="@Y" r="5" fill="#fffbe8" stroke="#111" stroke-width="1.6"/><circle cx="@X" cy="@Y" r="2.2" fill="#111"/></g>', "Has a station")
    head("Points of interest (%d)" % len(w["pois"]))
    for t, lab in [("cave", "Cave / (ring) cave-system mouth"), ("mine", "Mine"), ("hideout", "Outlaw hideout"),
                   ("gang", "Gang camp candidate"), ("ranch_own", "Ownable ranch site"), ("homestead", "Homestead / ruin / mill"),
                   ("wild_horse_range", "Wild horse range"), ("oddity", "Oddity / secret"), ("treasure", "Treasure"),
                   ("legendary_animal", "Legendary animal"), ("viewpoint", "Viewpoint / lookout"), ("camp_site", "Camp site"),
                   ("fishing_spot", "Fishing spot"), ("ambush_site", "Ambush site / wreck"), ("grave", "Grave / shrine"),
                   ("rail_feature", "Rail feature"), ("stranger", "Stranger")]:
        if t == "gang":
            sh, f = "diamond", "#c43"
        elif t == "ranch_own":
            sh, f = "square", "#d08a2a"
        else:
            sh, f = POI_STYLE[t]
        ly += 15
        o.append(poi_symbol(lx + 12, ly - 4, sh, f))
        o.append('<text x="%d" y="%d" font-size="10.5" fill="#222">%s</text>' % (lx + 34, ly, esc(lab)))
    head("Story")
    item('<circle cx="@X" cy="@Y" r="7.5" fill="none" stroke="#b8860b" stroke-width="2.4"/>', "Chapter camp")
    item('<circle cx="@X" cy="@Y" r="5" fill="none" stroke="#b8860b" stroke-width="1.6"/>', "Story site (%d)" % sum(1 for p in w["pois"] if "story" in p["tags"]))
    item('<rect x="@X" y="@Y" width="8" height="8" fill="#a51d1d" stroke="#fff" transform="translate(-4,-4)"/>', "Region gate (opens in chapter)")
    head("Regions")
    for r in regs:
        ly += 15
        o.append('<rect x="%d" y="%d" width="22" height="10" fill="%s" fill-opacity="0.5" stroke="%s"/>' % (lx, ly - 9, REGION_TINT[r["id"]], REGION_TINT[r["id"]]))
        o.append('<text x="%d" y="%d" font-size="10.5" fill="#222">%s</text>' % (lx + 34, ly, esc(r["name"])))
    ly += 22
    v = w.get("verification", {})
    for t in ["Land %.1f km2, rail %.1f km, roads %.1f km" % (v.get("land_km2", 0), v.get("rail_km", 0), v.get("road_km", 0)) if v else "",
              "Grid squares: columns 0-13 (west to east),", "rows A-L (north to south), 1 km each."]:
        if t:
            o.append('<text x="%d" y="%d" font-size="10" font-style="italic" fill="#5a4630">%s</text>' % (lx, ly, esc(t)))
            ly += 14
    o.append('<rect x="%d" y="%d" width="%d" height="%d" fill="none" stroke="#2a1d10" stroke-width="2"/>' % (MX, MY, W, Hh))
    o.append("</svg>")
    os.makedirs(os.path.dirname(OUT_SVG), exist_ok=True)
    open(OUT_SVG, "w").write("\n".join(o))
    print("wrote %s (%d KB)" % (OUT_SVG, os.path.getsize(OUT_SVG) // 1024))
    try:
        import cairosvg
        cairosvg.svg2png(url=OUT_SVG, write_to=OUT_PNG, output_width=CW * 1.5)
        print("wrote %s" % OUT_PNG)
    except Exception as e:   # optional
        print("PNG skipped (%s)" % e)


if __name__ == "__main__":
    sys.exit(main())
