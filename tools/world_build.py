#!/usr/bin/env python3
"""world_build.py -- deterministic generator and verifier for data/world/world.json.

Off the Rails, world agent. Run:  python3 tools/world_build.py
All geography is built from the AUTHORED INPUTS sections below (control points,
ridges, mesas, coast, lakes, rivers, regions, settlements, rails, roads, POIs).
Nothing is random except through random.Random(SEED), so output is reproducible.
Requires numpy. Exits non-zero if any verification check fails.
"""
import json, math, os, sys, heapq, random, re
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "data", "world", "world.json")

SEED = 1893
XMAX, ZMAX = 14000.0, 12000.0
SP = 100.0                      # base grid spacing (m)
NX, NZ = int(XMAX / SP) + 1, int(ZMAX / SP) + 1   # 141 x 121

# ----------------------------------------------------------------------------
# geometry helpers
# ----------------------------------------------------------------------------

def chainage(pts):
    pts = np.asarray(pts, float)
    d = np.hypot(np.diff(pts[:, 0]), np.diff(pts[:, 1]))
    return np.concatenate([[0.0], np.cumsum(d)])


def polyline_dist(px, pz, pts):
    """distance from arrays (px,pz) to polyline; also chainage of nearest point."""
    pts = np.asarray(pts, float)
    cum = chainage(pts)
    best = np.full(np.shape(px), np.inf)
    bt = np.zeros(np.shape(px))
    for i in range(len(pts) - 1):
        ax, az = pts[i]
        bx, bz = pts[i + 1]
        dx, dz = bx - ax, bz - az
        L2 = dx * dx + dz * dz
        if L2 == 0:
            continue
        t = np.clip(((px - ax) * dx + (pz - az) * dz) / L2, 0.0, 1.0)
        d = np.hypot(px - (ax + t * dx), pz - (az + t * dz))
        m = d < best
        best = np.where(m, d, best)
        bt = np.where(m, cum[i] + t * math.sqrt(L2), bt)
    return best, bt


def pip(px, pz, poly):
    """vectorised point-in-polygon (even-odd)."""
    px = np.asarray(px, float)
    pz = np.asarray(pz, float)
    inside = np.zeros(px.shape, bool)
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, zi = poly[i]
        xj, zj = poly[j]
        cond = ((zi > pz) != (zj > pz)) & (px < (xj - xi) * (pz - zi) / ((zj - zi) if zj != zi else 1e-12) + xi)
        inside ^= cond
        j = i
    return inside


def poly_area(poly):
    a = 0.0
    for i in range(len(poly)):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % len(poly)]
        a += x1 * z2 - x2 * z1
    return abs(a) / 2.0


def resample(pts, step):
    pts = np.asarray(pts, float)
    cum = chainage(pts)
    n = max(2, int(math.ceil(cum[-1] / step)) + 1)
    s = np.linspace(0, cum[-1], n)
    return np.stack([np.interp(s, cum, pts[:, 0]), np.interp(s, cum, pts[:, 1])], 1), s


def densify(pts, maxseg):
    out = [tuple(pts[0])]
    for a, b in zip(pts[:-1], pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        k = max(1, int(math.ceil(L / maxseg)))
        for i in range(1, k + 1):
            t = i / k
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def seg_intersect(a, b, c, d):
    def cr(o, p, q):
        return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
    d1, d2, d3, d4 = cr(c, d, a), cr(c, d, b), cr(a, b, c), cr(a, b, d)
    if ((d1 > 0) != (d2 > 0)) and ((d3 > 0) != (d4 > 0)):
        t = d1 / (d1 - d2)
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), t
    return None


def polyline_crossings(p, q):
    """list of (point, chainage_on_p, chainage_on_q) where polylines p and q cross."""
    cp, cq = chainage(p), chainage(q)
    res = []
    for i in range(len(p) - 1):
        for j in range(len(q) - 1):
            r = seg_intersect(p[i], p[i + 1], q[j], q[j + 1])
            if r:
                pt, t = r
                lp = cp[i] + t * (cp[i + 1] - cp[i])
                lq = cq[j] + math.hypot(pt[0] - q[j][0], pt[1] - q[j][1])
                res.append((pt, lp, lq))
    return res


def ellipse_poly(cx, cz, rx, rz, n=24, wobble=0.0, seed=0, rot=0.0):
    rnd = random.Random(seed)
    pts = []
    cr, sr = math.cos(rot), math.sin(rot)
    for k in range(n):
        a = 2 * math.pi * k / n
        w = 1.0 + wobble * (rnd.random() * 2 - 1)
        x, z = rx * w * math.cos(a), rz * w * math.sin(a)
        pts.append((round(cx + x * cr - z * sr, 1), round(cz + x * sr + z * cr, 1)))
    return pts


def slug(s):
    s = s.lower().replace("'", "").replace("&", "and")
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    return s


def r1(v):
    return round(float(v), 1)


def rp(pts):
    return [[r1(x), r1(z)] for x, z in pts]

# ============================================================================
# AUTHORED INPUTS 1: terrain
# ============================================================================
# Broad elevation control points (x, z, elevation_m). Blended with a Gaussian
# kernel (sigma CONTROL_SIGMA) to make the regional "floor" of the land.
CONTROL_SIGMA = 950.0
CONTROL = [
    # Whisperpines (rolling forested upland draining east via the Shavings River)
    (300, 300, 600), (300, 2500, 560), (300, 4500, 450), (1500, 600, 480), (1300, 1500, 380),
    (2150, 2150, 255), (2750, 3000, 235), (1500, 3500, 330), (2500, 4300, 235), (3500, 3600, 215),
    (3600, 1200, 520), (3600, 4700, 195), (1200, 5000, 290), (2600, 1000, 430), (4100, 3200, 250),
    (1000, 2600, 420), (2300, 5000, 215),
    # Yonder Gap saddle (the low road west)
    (0, 5850, 205), (800, 5850, 190), (1700, 5870, 180), (2600, 5950, 165), (3400, 6050, 145),
    # Hollerhorn high country and foothills
    (4500, 1500, 620), (6000, 1800, 560), (7300, 1700, 480), (8580, 1800, 300), (9900, 1150, 880),
    (10000, 1700, 600), (11500, 1500, 650), (13000, 1300, 560), (13800, 600, 700), (5000, 600, 850),
    (7000, 600, 950), (9000, 500, 950), (11000, 500, 950), (12500, 400, 850), (7400, 1000, 1045),
    (4600, 2400, 330), (6000, 2600, 250), (7200, 2600, 190), (8500, 2600, 210), (10000, 2400, 380),
    (11500, 2300, 360), (13000, 2200, 330),
    # Buttermilk Valley
    (5000, 3400, 190), (6600, 3950, 118), (7100, 3600, 110), (8300, 3450, 165), (9100, 4300, 140),
    (7550, 4750, 100), (5500, 4600, 140), (4500, 4300, 200), (9400, 3200, 240), (6000, 3200, 170),
    (8000, 4200, 120), (7900, 3150, 175),
    # Big Lonesome
    (4300, 5600, 160), (5600, 6400, 95), (4300, 7000, 120), (5450, 7400, 78), (6800, 5800, 90),
    (7800, 5500, 78), (7000, 7000, 75), (8800, 6000, 75), (9500, 7500, 50), (8000, 8000, 55),
    (6500, 8200, 50), (5000, 8200, 70), (9600, 5600, 120), (3600, 6200, 150), (7300, 7600, 62),
    # Hickory Hollows
    (10500, 3200, 320), (11450, 4250, 98), (12800, 3300, 300), (13500, 4300, 180), (10300, 5000, 240),
    (11500, 5500, 160), (12500, 5600, 190), (10600, 6600, 100), (11800, 6800, 110), (12900, 6500, 80),
    (13400, 5200, 40), (10900, 7700, 50), (10450, 4550, 150), (13250, 4450, 110), (12000, 7600, 70),
    (13800, 3000, 300), (13900, 4600, 90),
    # Gilded Delta
    (10500, 8600, 25), (11750, 9150, 12), (12200, 8600, 30), (12650, 7600, 35), (13000, 8000, 18),
    (11000, 10200, 4), (11800, 10600, 3), (10400, 10900, 3), (12400, 9600, 5), (12000, 8400, 38),
    (11400, 8300, 35), (10450, 8250, 28), (12250, 10550, 4), (11600, 10050, 5),
    # Mudcat Bayou
    (5400, 9400, 10), (6200, 10100, 3), (7600, 10400, 4), (8800, 10000, 4), (9600, 9600, 7),
    (7000, 9300, 9), (8500, 9200, 12), (5600, 10800, 3), (8000, 11000, 2), (9500, 10800, 2),
    (4900, 9000, 30), (5450, 9550, 6), (9050, 10500, 3), (10000, 10200, 4), (10200, 9200, 10),
    # The Scorch
    (600, 6800, 390), (1600, 6600, 360), (2800, 6800, 330), (2900, 6500, 320), (3600, 7400, 260),
    (1000, 8000, 380), (2300, 8000, 330), (3400, 8400, 240), (4200, 8200, 140), (600, 9200, 330),
    (1500, 9400, 190), (2800, 9400, 130), (1900, 10400, 48), (3050, 10150, 62), (1000, 10800, 90),
    (300, 11000, 110), (1000, 11050, 95), (700, 11700, 180), (2200, 11600, 120), (3400, 11300, 110),
    (3800, 11800, 90), (4400, 9400, 90), (3600, 9000, 160), (300, 7800, 420),
]

# Ridges: crest polylines (x, z, crest_m), Gaussian half-width w (m).
# Contribution: h += max(0, crest - h) * exp(-(d/w)^2)
RIDGES = [
    {"id": "hollerhorn_main_crest", "name": "Hollerhorn Main Crest", "width_m": 1000, "pts": [
        (3900, 800, 800), (4800, 700, 1080), (5800, 600, 1250), (6600, 500, 1398), (7400, 350, 1260),
        (8200, 450, 1330), (9200, 700, 1220), (10300, 800, 1300), (11400, 700, 1180), (12500, 600, 1080),
        (13950, 500, 920)]},
    {"id": "pickaxe_spur", "name": "Pickaxe Spur", "width_m": 450, "pts": [(8200, 450, 1330), (8000, 1300, 900), (7850, 2000, 520)]},
    {"id": "thin_air_spur", "name": "Thin Air Spur", "width_m": 450, "pts": [(10300, 800, 1300), (10200, 1500, 950), (10100, 2300, 560)]},
    {"id": "grubstake_ridge", "name": "Grubstake Ridge", "width_m": 450, "pts": [(5800, 600, 1250), (5600, 1600, 850), (5450, 2400, 450)]},
    {"id": "whisperpine_ridge", "name": "Whisperpine Ridge", "width_m": 650, "pts": [(100, 200, 820), (300, 2000, 800), (200, 3800, 700), (300, 4900, 520)]},
    {"id": "tanbark_ridge", "name": "Tanbark Ridge", "width_m": 380, "pts": [(10000, 3900, 400), (11000, 3000, 460), (12000, 2600, 480)]},
    {"id": "moonshine_ridge", "name": "Moonshine Ridge", "width_m": 420, "pts": [(12200, 5200, 300), (12600, 4200, 400), (13300, 3200, 430)]},
    {"id": "coal_seam_ridge", "name": "Coal Seam Ridge", "width_m": 380, "pts": [(10200, 6300, 250), (10700, 5200, 360), (11100, 4300, 380)]},
    {"id": "hickory_bluffs", "name": "Hickory Bluffs", "width_m": 300, "pts": [(12800, 6600, 160), (13300, 5600, 200)]},
    {"id": "clinker_hills", "name": "Clinker Hills", "width_m": 420, "pts": [(3800, 9200, 230), (4300, 10000, 260), (4250, 10450, 70), (4200, 11000, 240), (4000, 11800, 200)]},
    {"id": "scorch_west_rim", "name": "Scorch West Rim", "width_m": 500, "pts": [(200, 6400, 480), (300, 8000, 520), (250, 9400, 430)]},
]

# Mesas / buttes: flat top, steep edge. Engine should add the sharp edge from
# this list (signed distance), the 100 m grid only carries the smoothed mass.
MESAS = [
    {"id": "old_sourpuss_mesa", "name": "Old Sourpuss Mesa", "c": (1100, 6750), "r_m": 380, "top_m": 500, "edge_m": 150},
    {"id": "the_anvil", "name": "The Anvil", "c": (3300, 7700), "r_m": 280, "top_m": 400, "edge_m": 120},
    {"id": "sulking_butte_east", "name": "Sulking Butte (East)", "c": (1250, 8850), "r_m": 150, "top_m": 420, "edge_m": 100},
    {"id": "sulking_butte_west", "name": "Sulking Butte (West)", "c": (900, 8600), "r_m": 170, "top_m": 440, "edge_m": 100},
    {"id": "pulpit_butte", "name": "Pulpit Butte", "c": (3900, 8000), "r_m": 150, "top_m": 300, "edge_m": 100},
    {"id": "two_hat_mesa", "name": "Two-Hat Mesa", "c": (500, 9800), "r_m": 300, "top_m": 320, "edge_m": 130},
    {"id": "table_manners_mesa", "name": "Table Manners Mesa", "c": (3300, 11500), "r_m": 330, "top_m": 220, "edge_m": 120},
    {"id": "lonesome_thumb", "name": "The Lonesome Thumb", "c": (7000, 6400), "r_m": 120, "top_m": 160, "edge_m": 100},
]

# Sea polygon (everything inside is ocean: Terminus Bay and the Gulf of Ennui).
SEA_POLY = [
    (14000, 5000), (13600, 5400), (13350, 6200), (13100, 7100), (12950, 8000), (12900, 8700),
    (12750, 9200), (12450, 9450), (12250, 9850), (12350, 10300), (12600, 10600), (12350, 10950),
    (11900, 11050), (11500, 11250), (11000, 11150), (10650, 11350), (10200, 11450), (9600, 11350),
    (9000, 11550), (8400, 11400), (7700, 11500), (7100, 11420), (6500, 11600), (5800, 11500),
    (5100, 11750), (4600, 11850), (4300, 12000), (14000, 12000)]
COAST_NAMES = {"sea": "Gulf of Ennui", "bay": "Terminus Bay"}

# Lakes: ellipse centre, radii, surface level, max depth.
LAKES = [
    {"id": "lake_hush", "name": "Lake Hush", "c": (2150, 2150), "rx": 450, "rz": 300, "rot": 0.3, "level_m": 240, "depth_m": 18, "type": "glacial_lake"},
    {"id": "chilblain_tarn", "name": "Chilblain Tarn", "c": (7400, 1000), "rx": 220, "rz": 160, "rot": 0.0, "level_m": 1040, "depth_m": 22, "type": "cirque_tarn"},
    {"id": "churn_lake", "name": "Churn Lake", "c": (7550, 4750), "rx": 380, "rz": 250, "rot": 0.5, "level_m": 95, "depth_m": 9, "type": "oxbow_lake"},
    {"id": "lake_murk", "name": "Lake Murk", "c": (6300, 10150), "rx": 650, "rz": 400, "rot": -0.2, "level_m": 1.5, "depth_m": 4, "type": "swamp_lake"},
    {"id": "sulky_flats", "name": "Sulky Flats", "c": (1900, 10400), "rx": 900, "rz": 500, "rot": 0.1, "level_m": 48, "depth_m": 1.2, "type": "salt_playa"},
]

# Rivers: vertices (x, z, authored_bed_m or None). The bed actually used is
# min(authored, terrain) made monotone (running minimum). d0 = flat valley
# half-width carved into the base grid, wall = valley wall slope (m/m).
RIVERS = [
    {"id": "dawdle_river", "name": "Dawdle River", "w": (6, 90), "depth": (0.8, 6.0), "d0": 120, "wall": 0.18, "into": "terminus_bay",
     "pts": [(7400, 1000, 1040), (7350, 1500, 700), (7250, 2200, 330), (7050, 2900, 150), (7050, 3600, 108), (7250, 4250, 100),
             (7550, 4750, 95), (7700, 5150, 88), (7820, 5550, 75), (8150, 6100, 64), (8500, 6600, 55), (8850, 7050, 46),
             (9200, 7500, 38), (9650, 7950, 28), (10050, 8250, 20), (10500, 8650, 12), (11100, 9250, 5), (11650, 9600, 2),
             (12250, 9900, -1), (12500, 10000, -3)]},
    {"id": "shavings_river", "name": "Shavings River", "w": (4, 30), "depth": (0.5, 2.5), "d0": 110, "wall": 0.2, "into": "dawdle_river",
     "pts": [(1150, 800, 520), (1500, 1300, 400), (1750, 1800, 270), (2150, 2150, 240), (2600, 2300, 238), (2850, 2650, 230),
             (3300, 3200, 200), (4000, 3700, 160), (4700, 4100, 130), (5500, 4650, 105), (6300, 5100, 88), (7000, 5400, 80), (7820, 5550, None)]},
    {"id": "pickaxe_creek", "name": "Pickaxe Creek", "w": (3, 10), "depth": (0.3, 1.0), "d0": 110, "wall": 0.25, "into": "dawdle_river",
     "pts": [(8750, 800, 900), (8700, 1300, 520), (8780, 1800, 280), (8650, 2250, 200), (8500, 2600, 165), (8250, 3000, 135),
             (7850, 3250, 118), (7450, 3500, 110), (7060, 3700, None)]},
    {"id": "holler_creek", "name": "Holler Creek", "w": (3, 22), "depth": (0.4, 1.6), "d0": 110, "wall": 0.22, "into": "dawdle_river",
     "pts": [(12500, 2700, 330), (12100, 3300, 190), (11750, 3900, 110), (11600, 4400, 92), (11450, 5000, 80), (11200, 5800, 62),
             (10950, 6600, 45), (10800, 7400, 30), (10850, 8200, 16), (10950, 8800, 9), (11100, 9250, None)]},
    {"id": "west_pass", "name": "West Pass (Dawdle distributary)", "w": (40, 70), "depth": (2.0, 3.0), "d0": 120, "wall": 0.1, "into": "gulf_of_ennui",
     "pts": [(11150, 9285, 4.5), (10950, 9800, 3), (10800, 10400, 1.5), (10700, 10900, 0.5), (10650, 11450, -2)]},
    {"id": "sulk_river", "name": "Sulk River", "w": (3, 12), "depth": (0.2, 0.8), "d0": 110, "wall": 0.9, "into": "sulky_flats", "intermittent": True,
     "pts": [(300, 7100, 400), (900, 7300, 370), (1500, 7600, 320), (2000, 7850, 275), (2350, 8150, 250), (2550, 8600, 220),
             (2600, 9000, 150), (2450, 9500, 80), (2200, 9950, None)]},
    {"id": "thistledown_creek", "name": "Thistledown Creek", "w": (3, 18), "depth": (0.3, 1.4), "d0": 110, "wall": 0.15, "into": "gulf_of_ennui",
     "pts": [(4500, 6600, 125), (4900, 7100, 95), (5250, 7650, 75), (5450, 8300, 50), (5600, 8900, 25), (5750, 9450, 6),
             (6000, 9850, 3), (6300, 10150, 1.5), (6750, 10550, 1.2), (7000, 11000, 0.5), (7100, 11500, -1.5)]},
    {"id": "bayou_lethargic", "name": "Bayou Lethargic", "w": (14, 35), "depth": (1.5, 3.0), "d0": 110, "wall": 0.08, "into": "gulf_of_ennui",
     "pts": [(8800, 9200, 10), (8500, 9800, 4), (7750, 10250, 2), (7900, 10900, 0.8), (8000, 11450, -1.5)]},
]
CARVE_ORDER = ["dawdle_river", "west_pass", "shavings_river", "pickaxe_creek", "holler_creek", "sulk_river", "thistledown_creek", "bayou_lethargic"]
WATERFALLS = [
    {"id": "chilblain_falls", "name": "Chilblain Falls", "river": "dawdle_river", "pos": (7370, 1250), "drop_m": 60},
    {"id": "peril_falls", "name": "Peril Falls", "river": "sulk_river", "pos": (2600, 9000), "drop_m": 35},
    {"id": "shavings_rapids", "name": "Shavings Rapids", "river": "shavings_river", "pos": (3650, 3450), "drop_m": 6},
]

# ============================================================================
# AUTHORED INPUTS 2: regions (a planar partition built from shared vertices)
# ============================================================================
RV = {
    "A": (0, 0), "B": (14000, 0), "C": (14000, 12000), "D": (0, 12000),
    "P1": (3700, 0), "P2": (4100, 1400), "P3": (4300, 2700), "P4": (6000, 2900), "P5": (7600, 2750),
    "P6": (9200, 2500), "P7": (9800, 2300), "P8": (11500, 2400), "P9": (14000, 2100), "P10": (4000, 4000),
    "P11": (3900, 5300), "P12": (2200, 5550), "P13": (0, 5650), "P15": (9700, 3800), "P16": (9900, 5100),
    "P17": (8000, 5300), "P18": (6000, 5100), "P19": (10100, 6400), "P20": (10200, 7800), "P21": (9600, 8700),
    "P22": (7500, 8800), "P23": (5600, 8700), "P24": (4600, 8000), "P25": (3900, 6600), "P26": (4800, 10000),
    "P27": (10300, 9600), "P28": (10600, 12000), "P29": (4200, 12000), "P30": (11500, 7700), "P31": (14000, 7300),
}
REGION_POLYS = {
    "hollerhorn_mountains": ["P1", "B", "P9", "P8", "P7", "P6", "P5", "P4", "P3", "P2"],
    "the_whisperpines": ["A", "P1", "P2", "P3", "P10", "P11", "P12", "P13"],
    "buttermilk_valley": ["P3", "P4", "P5", "P6", "P7", "P15", "P16", "P17", "P18", "P11", "P10"],
    "hickory_hollows": ["P7", "P8", "P9", "P31", "P30", "P20", "P19", "P16", "P15"],
    "big_lonesome": ["P11", "P18", "P17", "P16", "P19", "P20", "P21", "P22", "P23", "P24", "P25"],
    "the_scorch": ["P13", "P12", "P11", "P25", "P24", "P23", "P26", "P29", "D"],
    "mudcat_bayou": ["P23", "P22", "P21", "P27", "P28", "P29", "P26"],
    "the_gilded_delta": ["P20", "P30", "P31", "C", "P28", "P27", "P21"],
}


def V(c, a, b=None):
    return c if b is None else c


REGIONS = {
    "hollerhorn_mountains": {
        "name": "Hollerhorn Mountains", "biome": "alpine_mountain",
        "noise": {"octaves": 6, "amplitude_m": 110, "wavelength_m": 800, "type": "ridged", "warp_m": 250, "warp_wavelength_m": 1600, "persistence": 0.5, "lacunarity": 2.1},
        "climate": {"temperature_band": "cold", "summer_mean_c": 12, "winter_mean_c": -9, "rainfall_mm_per_year": 950, "snow_line_m": 1050, "fog": "valley fog at dawn"},
        "palette": {"grass": "#6f8f4e", "dirt": "#7a5c3e", "rock": "#8a8a8f", "scree": "#a39e93", "snow": "#f2f5f7", "spoil": "#9b7f5f"},
        "vegetation": [("lodgepole pine", 110, "below 1000 m", "2x2 brown post, three stacked dark-green cubes shrinking upward"),
                       ("subalpine fir", 60, "900-1150 m", "narrow 1x1 post, five thin green slabs"),
                       ("quaking aspen", 35, "below 700 m, creeks", "white 1x1 trunk with black dashes, yellow-green cube crown"),
                       ("alpine flower patch", 300, "meadows above 900 m", "0.3 m cubes in purple, yellow and white"),
                       ("boulder", 18, "anywhere slope > 30%", "grey 1-3 m cube, chipped corner"),
                       ("mine spoil heap", 2, "Pickaxe Gulch", "tan stepped pyramid of 2 m cubes")],
        "wildlife": [("mountain goat", 1.5, "cliffs above 900 m, flees uphill"), ("bighorn sheep", 1.0, "ridges, rams butt heads at dawn"),
                     ("elk", 2.0, "meadows below 900 m"), ("marmot", 20, "scree, whistles warnings"), ("golden eagle", 0.3, "soars, snatches rabbits"),
                     ("grizzly bear", 0.15, "avoid; charges when surprised"), ("cougar", 0.1, "stalks lone riders at dusk"), ("pika", 25, "scree, ambient")],
        "ambient": {"mood": "thin air, big silence broken by blasting powder and goat bells", "sounds": ["wind over rock", "distant dynamite", "stamp mill thud", "marmot whistle", "creek roar"], "light": "hard blue-white sun, early shadows"},
    },
    "the_whisperpines": {
        "name": "The Whisperpines", "biome": "giant_conifer_forest",
        "noise": {"octaves": 5, "amplitude_m": 40, "wavelength_m": 600, "type": "billow", "warp_m": 200, "warp_wavelength_m": 1200, "persistence": 0.5, "lacunarity": 2.0},
        "climate": {"temperature_band": "cool", "summer_mean_c": 17, "winter_mean_c": -2, "rainfall_mm_per_year": 1600, "snow_line_m": 900, "fog": "low ground fog most mornings"},
        "palette": {"grass": "#4f7a3a", "moss": "#5f8a3f", "dirt": "#5a4330", "needles": "#7b5a3a", "rock": "#6e6e66", "snow": "#eef2f2"},
        "vegetation": [("giant whisperpine", 8, "everywhere except clearcuts; 25/ha in Cathedral Grove", "3x3 m trunk, 55-70 m tall, crown of stacked 8 m green slabs starting at 25 m"),
                       ("douglas fir", 90, "everywhere", "1.5 m trunk, 35 m, tiered dark-green cubes"),
                       ("western redcedar", 40, "wet hollows, lake shores", "reddish 2 m trunk, drooping slab crown"),
                       ("sword fern", 600, "forest floor", "0.6 m green chevron cluster"),
                       ("huckleberry bush", 180, "edges, clearings", "0.8 m green cube with blue dots"),
                       ("fallen log", 20, "forest floor", "1x1x12 m brown bar, moss top"),
                       ("stump", 80, "Clearcut Flats only", "1-3 m wide, 1 m tall, pale top face")],
        "wildlife": [("black bear", 0.6, "berry patches"), ("roosevelt elk", 2.5, "meadows and clearcuts"), ("black-tailed deer", 6, "edges"),
                     ("lynx", 0.2, "rare, legendary variant exists"), ("beaver", 4, "creeks; builds dams over time"), ("great horned owl", 1, "night ambient"),
                     ("woodpecker", 10, "ambient, drums on telegraph poles too"), ("ruffed grouse", 8, "bursts from cover, scares horses")],
        "ambient": {"mood": "cathedral hush, everything sounds like it is whispering", "sounds": ["wind in needles", "distant axe", "saw whine from Splinter", "creek", "owl"], "light": "green-gold shafts through canopy"},
    },
    "buttermilk_valley": {
        "name": "Buttermilk Valley", "biome": "farmland_orchards",
        "noise": {"octaves": 4, "amplitude_m": 10, "wavelength_m": 700, "type": "billow", "warp_m": 120, "warp_wavelength_m": 1500, "persistence": 0.45, "lacunarity": 2.0},
        "climate": {"temperature_band": "mild", "summer_mean_c": 24, "winter_mean_c": 1, "rainfall_mm_per_year": 820, "snow_line_m": None, "fog": "river mist in autumn"},
        "palette": {"grass": "#8fb55a", "wheat": "#d9c06a", "dirt": "#8a6a44", "orchard_floor": "#6f9a46", "rock": "#9a8f80", "lawn": "#7fc25a"},
        "vegetation": [("apple and peach orchard tree", 110, "orchard patches (Orchard Bench)", "1x1 m trunk, 3 m round-ish crown of 6 cubes, pink cubes in spring"),
                       ("white oak", 6, "field corners, estate park", "2 m trunk, broad flat-topped cube crown"),
                       ("hedgerow", 0, "along fields, 1 per field edge", "1.5 m tall green bar"),
                       ("wheat field", 0, "fields 120x200 m between roads", "golden 0.9 m tall voxel carpet"),
                       ("sunflower", 40, "field margins", "1.8 m green post with yellow 0.6 m cube head"),
                       ("topiary", 0, "Harrowgate Estate only", "green spheres, rabbits and one regrettable bust of Grandfather")],
        "wildlife": [("ring-necked pheasant", 12, "fields; estate keepers object to shooting"), ("cottontail rabbit", 30, "fields"), ("whitetail deer", 3, "orchard edges"),
                     ("red fox", 0.8, "hen houses"), ("mute swan", 2, "Churn Lake; aggressive"), ("canada goose", 15, "Churn Lake, honks at trains"), ("dairy cow", 0, "domestic, fenced")],
        "ambient": {"mood": "pastoral, smug, church bells and lowing cattle", "sounds": ["church bell", "cowbell", "windmill creak", "estate brass band on Sundays", "geese"], "light": "warm butter-yellow afternoons"},
    },
    "big_lonesome": {
        "name": "Big Lonesome", "biome": "tallgrass_prairie",
        "noise": {"octaves": 3, "amplitude_m": 9, "wavelength_m": 1200, "type": "billow", "warp_m": 300, "warp_wavelength_m": 2500, "persistence": 0.5, "lacunarity": 2.0},
        "climate": {"temperature_band": "temperate_continental", "summer_mean_c": 27, "winter_mean_c": -4, "rainfall_mm_per_year": 560, "snow_line_m": None, "fog": "rare; dust storms in late summer"},
        "palette": {"grass": "#b5b65a", "tallgrass": "#c9b860", "dirt": "#9c7a4a", "rock": "#a89a7a", "trail_dust": "#c8a878"},
        "vegetation": [("tallgrass clump", 2500, "everywhere; sways, hides crouching players", "1.2-1.8 m tan-green blade cluster"),
                       ("cottonwood", 15, "within 80 m of creeks", "2 m trunk, ragged pale-green crown"),
                       ("wild sunflower", 120, "disturbed ground", "1.5 m, yellow cube head"),
                       ("sagebrush", 40, "western edge toward the Scorch", "0.8 m grey-green cube"),
                       ("bur oak", 2, "draws and ravines", "squat 2 m trunk, wide crown")],
        "wildlife": [("bison", 3, "herds of 20-60 roam a slow loop"), ("pronghorn", 4, "fast, spooks at 150 m"), ("prairie dog", 200, "towns; hazard for galloping horses"),
                     ("coyote", 0.8, "packs at night"), ("greater prairie chicken", 6, "leks at dawn, comic dance"), ("red-tailed hawk", 0.5, "screams in every establishing shot"),
                     ("longhorn cattle", 0, "domestic herds on ranges, rustlable")],
        "ambient": {"mood": "wide sky, wind, a lone meadowlark and the feeling someone is watching from very far away", "sounds": ["wind in grass", "meadowlark", "distant cattle", "train whistle across 5 km"], "light": "huge sunsets, long shadows"},
    },
    "hickory_hollows": {
        "name": "Hickory Hollows", "biome": "deciduous_hill_forest",
        "noise": {"octaves": 5, "amplitude_m": 45, "wavelength_m": 500, "type": "ridged", "warp_m": 220, "warp_wavelength_m": 1000, "persistence": 0.55, "lacunarity": 2.0},
        "climate": {"temperature_band": "humid_temperate", "summer_mean_c": 25, "winter_mean_c": 2, "rainfall_mm_per_year": 1250, "snow_line_m": None, "fog": "hollow fog every morning, burns off by 10:00"},
        "palette": {"grass": "#5f8a3a", "leaf_litter": "#8a5a2a", "dirt": "#6a4a30", "rock": "#77706a", "coal": "#2a2a2a", "autumn": "#c8742e"},
        "vegetation": [("shagbark hickory", 130, "everywhere", "1.5 m trunk with flaky plates, round green crown, orange in autumn"),
                       ("white oak", 70, "ridges", "broad crown"),
                       ("mountain laurel thicket", 280, "slopes > 20%", "1.5 m dense dark-green cube clusters, impassable to horses"),
                       ("dogwood", 25, "understory", "small tree with white cube blossoms in spring"),
                       ("pawpaw", 30, "creek bottoms", "slender, large leaves"),
                       ("coal outcrop", 3, "Coal Basin", "black 2 m cube seam in banks")],
        "wildlife": [("whitetail deer", 7, "everywhere"), ("black bear", 0.4, "ridges"), ("wild boar", 2, "creek bottoms, charge"), ("wild turkey", 10, "gobbles at gunfire"),
                     ("gray squirrel", 60, "ambient, throws nuts"), ("opossum", 8, "plays dead when shot at"), ("raccoon", 8, "raids camps"), ("copperhead", 1, "rocky slopes")],
        "ambient": {"mood": "close, green and suspicious; every cabin has a rifle and an opinion", "sounds": ["banjo drifting from somewhere", "cicadas", "distant blasting", "creek", "hound baying"], "light": "dappled; orange autumns"},
    },
    "the_gilded_delta": {
        "name": "The Gilded Delta", "biome": "river_delta_coast",
        "noise": {"octaves": 3, "amplitude_m": 2.5, "wavelength_m": 400, "type": "billow", "warp_m": 150, "warp_wavelength_m": 900, "persistence": 0.5, "lacunarity": 2.0},
        "climate": {"temperature_band": "warm_humid", "summer_mean_c": 29, "winter_mean_c": 10, "rainfall_mm_per_year": 1350, "snow_line_m": None, "fog": "sea fog rolls into Terminus Bay at dusk"},
        "palette": {"grass": "#7fae5a", "marsh": "#6f8f5a", "sand": "#e3d3a0", "mud": "#6b5a44", "rock": "#8e8a80", "cobble": "#7c7670"},
        "vegetation": [("live oak", 10, "levees and estates", "massive low 3 m trunk, wide flat crown with grey moss strands"),
                       ("cabbage palmetto", 120, "sand ridges", "1 m post with fan of green slabs"),
                       ("common reed", 3000, "marsh below 2 m", "2.5 m tan-green blade cluster"),
                       ("magnolia", 8, "Terminus Heights gardens", "glossy dark crown, white cube blossoms"),
                       ("street tree (plane)", 0, "city avenues every 12 m", "1x1 trunk, neat cube crown")],
        "wildlife": [("brown pelican", 10, "piers and spits"), ("great egret", 6, "marsh"), ("alligator", 0.3, "marsh channels only"), ("mallard", 20, "marsh"),
                     ("blue crab", 50, "shallows, fishable"), ("muskrat", 15, "marsh"), ("seagull", 40, "steals food from the player's hand")],
        "ambient": {"mood": "money, steam and brass bands; gulls over everything", "sounds": ["steam whistles", "gulls", "foghorn", "streetcar bell", "Exposition band", "hammering in the yards"], "light": "hazy gold, coal-smoke sunsets"},
    },
    "mudcat_bayou": {
        "name": "Mudcat Bayou", "biome": "cypress_swamp",
        "noise": {"octaves": 4, "amplitude_m": 1.4, "wavelength_m": 250, "type": "billow", "warp_m": 120, "warp_wavelength_m": 600, "persistence": 0.5, "lacunarity": 2.2},
        "climate": {"temperature_band": "hot_humid", "summer_mean_c": 31, "winter_mean_c": 11, "rainfall_mm_per_year": 1650, "snow_line_m": None, "fog": "steam mist at dawn and after rain"},
        "palette": {"mud": "#4e4a32", "swamp_grass": "#5a7a3a", "moss": "#6f7f4f", "shallow_water": "#3f5a3a", "sand": "#b8a878", "duckweed": "#7a9a3a"},
        "vegetation": [("bald cypress", 150, "everywhere, 300/ha in Cypress Maze", "flared 2 m base, knees as 0.4 m cubes around it, grey-green slab crown"),
                       ("tupelo", 60, "wet ground", "swollen base, sparse crown"),
                       ("hanging moss", 0, "on 70% of cypress and oak", "grey 0.2 m voxel strands"),
                       ("water hyacinth mat", 400, "still water", "flat green tiles with purple dots, floats"),
                       ("cattail", 800, "margins", "1.8 m green post, brown cube head")],
        "wildlife": [("american alligator", 3, "water and banks; drags horses that stand still too long"), ("great blue heron", 4, "shallows"),
                     ("alligator snapping turtle", 2, "bottom; fishing hazard"), ("cottonmouth", 3, "banks"), ("bullfrog", 300, "chorus at night"),
                     ("florida panther", 0.05, "very rare"), ("mosquito swarm", 0, "particle effect, everywhere at dusk")],
        "ambient": {"mood": "slow, wet, buzzing; something just slid into the water", "sounds": ["frog chorus", "insect drone", "drip", "accordion from a far porch", "gator bellow"], "light": "green murk, shafts through moss"},
    },
    "the_scorch": {
        "name": "The Scorch", "biome": "desert_mesa",
        "noise": {"octaves": 5, "amplitude_m": 30, "wavelength_m": 900, "type": "ridged", "warp_m": 400, "warp_wavelength_m": 2000, "persistence": 0.5, "lacunarity": 2.0, "terrace_step_m": 12},
        "climate": {"temperature_band": "hot_arid", "summer_mean_c": 36, "winter_mean_c": 8, "rainfall_mm_per_year": 220, "snow_line_m": None, "fog": "none; dust devils and heat shimmer"},
        "palette": {"sand": "#e0c08a", "redrock": "#b8643a", "dust": "#caa070", "rock": "#9a5a3a", "salt": "#f3efe2", "caliche": "#d8cbb0"},
        "vegetation": [("column cactus", 6, "slopes and plateau", "1x1 green post with two arm cubes, 4-8 m"),
                       ("prickly pear", 30, "everywhere", "stacked green 0.5 m slabs"),
                       ("creosote bush", 120, "flats", "0.9 m olive cube, evenly spaced"),
                       ("sagebrush", 150, "plateau above 250 m", "grey-green 0.8 m cube"),
                       ("ocotillo", 15, "rocky slopes", "cluster of thin 4 m sticks, red tip cubes"),
                       ("dead tree", 3, "anywhere", "bleached grey branching posts")],
        "wildlife": [("western diamondback rattlesnake", 4, "rocks; rattle audio cue"), ("coyote", 1, "packs"), ("turkey vulture", 2, "circles anything that is about to die, including the player"),
                     ("black-tailed jackrabbit", 25, "flats"), ("javelina", 2, "washes"), ("roadrunner", 3, "races the player's horse"), ("desert bighorn", 0.4, "mesa rims"), ("scorpion", 0, "ambient, boots")],
        "ambient": {"mood": "heat, distance, red light and the sense the landscape is mildly annoyed with you", "sounds": ["dry wind", "rattles", "hawk", "train whistle echoing in canyons", "cicada buzz"], "light": "white noon, red-gold evenings, huge starfield"},
    },
}

# Sub-regions: nested overrides blended over their parent (blend 150 m).
SUBREGIONS = [
    # id, name, parent, centre, rx, rz, rot, biome, noise override, note
    ("insufferable_massif", "Insufferable Massif", "hollerhorn_mountains", (6600, 700), 1500, 650, 0.0, "alpine_peaks", {"amplitude_m": 170, "type": "ridged"}, "highest peaks; snow above 1050 m all year"),
    ("pickaxe_gulch", "Pickaxe Gulch", "hollerhorn_mountains", (8600, 1900), 450, 900, 0.1, "mining_valley", {"amplitude_m": 35}, "spoil heaps, flumes, tailings ponds"),
    ("chilblain_basin", "Chilblain Basin", "hollerhorn_mountains", (7400, 1050), 450, 380, 0.0, "cirque", {"amplitude_m": 40}, "bowl around Chilblain Tarn"),
    ("cathedral_grove", "Cathedral Grove", "the_whisperpines", (1150, 3300), 850, 800, 0.2, "old_growth_giants", {"amplitude_m": 25}, "giant whisperpines at 25/ha, almost no undergrowth"),
    ("clearcut_flats", "Clearcut Flats", "the_whisperpines", (3450, 4400), 650, 600, 0.0, "logged_stumps", {"amplitude_m": 15}, "stumps, slash piles, skid roads, wild horses graze here"),
    ("lake_hush_shores", "Lake Hush Shores", "the_whisperpines", (2150, 2150), 700, 500, 0.3, "lakeshore_forest", {"amplitude_m": 15}, "reed beds, docks"),
    ("harrowgate_estate", "Harrowgate Estate Grounds", "buttermilk_valley", (8300, 3450), 600, 450, 0.0, "manicured_park", {"amplitude_m": 2}, "lawns, hedge maze, deer park, folly"),
    ("orchard_bench", "Orchard Bench", "buttermilk_valley", (7200, 4250), 800, 450, -0.3, "orchards", {"amplitude_m": 6}, "regular orchard rows 6 m spacing"),
    ("the_swells", "The Swells", "big_lonesome", (6600, 6000), 1500, 900, 0.2, "rolling_prairie", {"amplitude_m": 16, "wavelength_m": 900}, "long grassy swells that hide riders"),
    ("thistledown_breaks", "Thistledown Breaks", "big_lonesome", (6300, 8450), 1900, 380, 0.0, "eroded_breaks", {"amplitude_m": 14, "type": "ridged", "wavelength_m": 350}, "gullies where the prairie falls to the bayou"),
    ("coal_basin", "Coal Basin", "hickory_hollows", (10700, 4700), 700, 900, 0.3, "coal_country", {"amplitude_m": 30}, "black spoil, coke ovens, dead trees"),
    ("moonshine_hollow", "Moonshine Hollow", "hickory_hollows", (13100, 4500), 600, 800, 0.0, "deep_hollow", {"amplitude_m": 50}, "laurel hells, hidden stills"),
    ("hickory_bluffs_shore", "Hickory Bluffs Shore", "hickory_hollows", (13200, 6000), 400, 900, -0.3, "coastal_bluff", {"amplitude_m": 20}, "cliffs to the Gulf"),
    ("grand_terminus_urban", "Grand Terminus (urban)", "the_gilded_delta", (11800, 9150), 1000, 750, 0.0, "city", {"amplitude_m": 0.5}, "paved, flattened by the city generator"),
    ("exposition_island", "Exposition Island", "the_gilded_delta", (11600, 10050), 620, 400, 0.2, "exposition_grounds", {"amplitude_m": 0.3}, "lagoons, pavilions, midway"),
    ("delta_marshes", "Delta Marshes", "the_gilded_delta", (11300, 10800), 1000, 400, 0.0, "salt_marsh", {"amplitude_m": 1.2}, "reed islands and tidal channels"),
    ("pinkie_point_shore", "Pinkie Point Shore", "the_gilded_delta", (12700, 7650), 400, 500, 0.0, "resort_beach", {"amplitude_m": 3}, "beach, bathing machines, promenade"),
    ("lake_murk_basin", "Lake Murk Basin", "mudcat_bayou", (6300, 10150), 900, 650, -0.2, "swamp_lake", {"amplitude_m": 0.8}, "open water edged with cypress"),
    ("cypress_maze", "Cypress Maze", "mudcat_bayou", (8400, 9900), 900, 600, 0.4, "dense_swamp", {"amplitude_m": 1.6}, "channels 5-15 m wide between cypress islands"),
    ("saltmarsh_fringe", "Saltmarsh Fringe", "mudcat_bayou", (7400, 11200), 2000, 300, 0.0, "salt_marsh", {"amplitude_m": 0.6}, "open marsh to the Gulf"),
    ("mesa_country", "Mesa Country", "the_scorch", (1800, 7400), 1700, 900, 0.0, "mesa_plateau", {"amplitude_m": 35, "terrace_step_m": 10}, "red plateau with mesas and buttes"),
    ("mild_peril_canyon", "Mild Peril Canyon", "the_scorch", (2250, 8300), 450, 900, 0.3, "slot_canyon", {"amplitude_m": 20, "terrace_step_m": 6}, "deep canyon of the Sulk; walls 60-110 m"),
    ("sulky_flats_basin", "Sulky Flats Basin", "the_scorch", (1900, 10400), 1100, 700, 0.1, "salt_playa", {"amplitude_m": 0.5}, "dead flat salt crust, mirages"),
    ("clinker_hills_range", "Clinker Hills", "the_scorch", (4150, 10500), 420, 1300, 0.0, "volcanic_hills", {"amplitude_m": 25, "type": "ridged"}, "black clinker cones, cuts the Scorch off from the sea air"),
    ("yonder_gap_pass", "Yonder Gap", "the_scorch", (1300, 5850), 1200, 350, 0.0, "pass_scrub", {"amplitude_m": 8}, "the low saddle where pines give way to desert"),
]

# ============================================================================
# AUTHORED INPUTS 3: settlements
# ============================================================================
# id: (name, (x,z), radius_m, pad_radius_m, pad_elev_m or None, population, archetype,
#      motto, services, plan, axis_deg, region)
SETTLEMENTS = {
    "pickaxe": ("Pickaxe", (8580, 1800), 320, 230, 290, 420, "mining camp town", "Strike It Modest.",
                "general_store assay_office saloon saloon hotel doctor sheriff post_office train_station blacksmith gunsmith stable barber undertaker bathhouse fence church", "main_street", 165, "hollerhorn_mountains"),
    "thin_air": ("Thin Air", (9900, 1150), 180, 130, None, 60, "high mining camp", "You'll get used to it. Or faint.",
                 "general_store saloon assay_office incline_station bunkhouse doctor", "organic", 0, "hollerhorn_mountains"),
    "switchback": ("Switchback", (8300, 2600), 180, 140, None, 90, "railway camp", "We go back and forth on this.",
                   "train_station water_tower saloon general_store boarding_house blacksmith engine_shed", "main_street", 135, "hollerhorn_mountains"),
    "splinter": ("Splinter", (2700, 3050), 380, 280, 232, 650, "logging town", "Mind your fingers.",
                 "general_store saloon saloon hotel doctor sheriff post_office train_station sawmill blacksmith stable barber gunsmith church newspaper tailor bathhouse undertaker", "main_street", 40, "the_whisperpines"),
    "shush": ("Shush", (1300, 1500), 160, 120, None, 45, "hamlet", "Shhh.",
              "general_store trading_post stable chapel", "organic", 0, "the_whisperpines"),
    "clearcut": ("Clearcut", (3600, 4700), 200, 150, None, 140, "logging camp", "We'll grow it back. Eventually.",
                 "cookhouse bunkhouse general_store blacksmith stable saloon", "organic", 0, "the_whisperpines"),
    "adequate": ("Adequate", (5600, 6400), 450, 330, 95, 1100, "cattle town", "It'll do.",
                 "general_store gunsmith stable saloon saloon hotel doctor bank sheriff post_office train_station stockyards tailor barber fence blacksmith newspaper church butcher undertaker land_office bathhouse opera_house school livery", "grid", 10, "big_lonesome"),
    "tolerable": ("Tolerable", (5450, 7400), 350, 250, 78, 700, "cattle town (the rival)", "Slightly better than Adequate.",
                  "general_store gunsmith stable saloon hotel doctor bank sheriff post_office train_station stockyards barber blacksmith church newspaper", "main_street", 95, "big_lonesome"),
    "fair_to_middling": ("Fair to Middling", (8800, 6000), 160, 120, None, 80, "ranch hamlet", "Could be worse.",
                         "general_store stable blacksmith saloon post_office", "main_street", 30, "big_lonesome"),
    "dustup": ("Dustup", (7300, 7600), 150, 110, None, 55, "stagecoach stop", "Mind the dust.",
               "stage_station saloon stable general_store blacksmith", "main_street", 80, "big_lonesome"),
    "humble_pie": ("Humble Pie", (6600, 3950), 380, 270, 118, 900, "farm town", "Eat up.",
                   "general_store gunsmith stable saloon temperance_hall hotel doctor bank sheriff post_office train_station tailor barber blacksmith newspaper church grain_elevator feed_store school bakery", "grid", 0, "buttermilk_valley"),
    "harrowgate_hall": ("Harrowgate Hall", (8300, 3450), 350, 250, 165, 40, "family estate", "Ex Ferro, Pecunia. (From Iron, Money.)",
                        "private_station luxury_stable chapel carriage_house servants_quarters glasshouse kennels boathouse", "estate", 0, "buttermilk_valley"),
    "churnwood": ("Churnwood", (6950, 4750), 220, 160, None, 260, "orchard village", "Life is a churn of butter.",
                  "general_store creamery stable post_office train_station church cider_house doctor", "main_street", 0, "buttermilk_valley"),
    "doily": ("Doily", (9100, 4300), 220, 160, None, 180, "genteel village", "Elbows off the table.",
              "tea_room tailor general_store church post_office doctor finishing_school stable", "grid", 20, "buttermilk_valley"),
    "second_thoughts": ("Second Thoughts", (11400, 4250), 360, 260, 98, 750, "hill town", "Are you sure?",
                        "general_store gunsmith stable saloon hotel doctor bank sheriff post_office train_station barber blacksmith fence church newspaper undertaker company_store", "main_street", 165, "hickory_hollows"),
    "cousins": ("Cousins", (13250, 4450), 200, 150, None, 130, "moonshine hamlet", "Everybody's somebody.",
                "general_store church fence stable still", "organic", 0, "hickory_hollows"),
    "soot": ("Soot", (10450, 4550), 230, 170, None, 300, "coal company town", "Breathe responsibly.",
             "company_store saloon doctor train_station boarding_house bathhouse company_office church", "grid", 25, "hickory_hollows"),
    "grand_terminus": ("Grand Terminus", (11750, 9150), 1250, 650, 12, 48000, "metropolis and rail hub", "All Lines Lead Here.",
                       "general_store gunsmith stable saloon hotel doctor bank sheriff post_office train_station tailor barber fence blacksmith newspaper church department_store opera_house courthouse police_station fire_station telegraph_exchange stock_exchange customs_house fish_market dime_museum", "city", 0, "the_gilded_delta"),
    "pinkie_point": ("Pinkie Point", (12650, 7600), 250, 170, None, 220, "seaside resort", "Pinkies up.",
                     "grand_hotel bathhouse tailor tea_room yacht_club post_office doctor casino", "main_street", 160, "the_gilded_delta"),
    "pier_pressure": ("Pier Pressure", (12250, 10550), 200, 150, 4, 230, "fishing village", "Everybody's doing it.",
                      "fish_market general_store saloon boatwright chapel net_loft stable post_office", "organic", 0, "the_gilded_delta"),
    "slagton": ("Slagton", (10450, 8250), 260, 200, None, 600, "mill town", "Industry! (Cough.)",
                "iron_works company_store saloon doctor train_station boarding_house blacksmith gunsmith church", "grid", 40, "the_gilded_delta"),
    "crawdad_landing": ("Crawdad Landing", (7600, 10400), 260, 200, 4, 320, "bayou village", "Come on in, the water's fine.",
                        "general_store trading_post saloon doctor post_office train_station boat_dock stable fence church barber", "organic", 0, "mudcat_bayou"),
    "damp": ("Damp", (5450, 9550), 180, 130, None, 110, "bayou hamlet", "It's not the heat. It's the humidity.",
             "general_store saloon boat_dock train_station", "organic", 0, "mudcat_bayou"),
    "ninety_nine_stilts": ("Ninety-Nine Stilts", (9050, 10500), 220, 160, 3, 160, "stilt village", "Ninety-eight and counting.",
                           "general_store saloon boat_dock train_station chapel", "organic", 0, "mudcat_bayou"),
    "last_resort": ("Last Resort", (3050, 10150), 330, 250, 62, 140, "failed spa town", "Take the Waters! (Please.)",
                    "grand_sanatorium bathhouse doctor saloon general_store train_station post_office sheriff stable gunsmith undertaker", "main_street", 90, "the_scorch"),
    "mild_peril": ("Mild Peril", (2230, 8230), 150, 110, 255, 25, "canyon outlaw hideout", "It's only mildly perilous.",
                   "hideout_cabins corral fence still lookout", "organic", 0, "the_scorch"),
    "parched": ("Parched", (1000, 11050), 160, 120, None, 40, "railway water stop", "Bring your own.",
                "water_tower train_station saloon general_store stable", "main_street", 90, "the_scorch"),
    "fort_bluster": ("Fort Bluster", (2900, 6500), 220, 170, None, 180, "army fort", "Prepared for anything (within reason).",
                     "barracks armory stable sutler doctor parade_ground telegraph", "fort", 0, "the_scorch"),
    "yonder_gap": ("Yonder Gap", (1700, 5870), 230, 180, 180, 210, "railhead town", "Last stop before the next stop.",
                    "train_station water_tower saloon hotel general_store stable blacksmith sheriff telegraph gunsmith", "main_street", 92, "the_scorch"),
}

# Building footprints (width_m, depth_m, storeys) by service/kind.
FOOT = {
    "general_store": (14, 20, 2), "gunsmith": (10, 16, 1), "stable": (18, 26, 1), "livery": (18, 26, 1), "saloon": (16, 22, 2),
    "hotel": (18, 24, 3), "grand_hotel": (40, 26, 4), "doctor": (9, 14, 1), "bank": (14, 18, 2), "sheriff": (12, 16, 1),
    "post_office": (9, 12, 1), "train_station": (30, 12, 1), "private_station": (24, 10, 1), "tailor": (9, 14, 2), "barber": (8, 12, 1),
    "fence": (8, 10, 1), "blacksmith": (12, 14, 1), "newspaper": (10, 16, 2), "church": (14, 26, 1), "chapel": (9, 16, 1),
    "butcher": (9, 14, 1), "undertaker": (9, 14, 1), "trading_post": (14, 18, 1), "assay_office": (10, 14, 1), "sawmill": (24, 44, 1),
    "bathhouse": (12, 16, 1), "opera_house": (24, 36, 3), "school": (12, 18, 1), "land_office": (9, 12, 1), "stockyards": (80, 60, 0),
    "temperance_hall": (14, 20, 1), "grain_elevator": (14, 14, 6), "feed_store": (12, 18, 1), "bakery": (9, 12, 2),
    "company_store": (16, 22, 2), "company_office": (12, 14, 2), "boarding_house": (14, 20, 2), "bunkhouse": (10, 24, 1),
    "cookhouse": (12, 18, 1), "still": (8, 8, 1), "creamery": (16, 24, 2), "cider_house": (12, 16, 1), "tea_room": (10, 12, 1),
    "finishing_school": (18, 24, 2), "incline_station": (14, 20, 1), "water_tower": (6, 6, 3), "engine_shed": (12, 40, 1),
    "stage_station": (14, 20, 1), "iron_works": (40, 60, 2), "boarding": (14, 20, 2), "fish_market": (16, 24, 1), "boatwright": (14, 26, 1),
    "net_loft": (8, 14, 2), "boat_dock": (6, 30, 0), "yacht_club": (16, 20, 2), "casino": (20, 26, 2), "grand_sanatorium": (50, 22, 3),
    "hideout_cabins": (8, 10, 1), "corral": (20, 20, 0), "lookout": (4, 4, 3), "barracks": (12, 40, 1), "armory": (10, 14, 1),
    "sutler": (12, 16, 1), "parade_ground": (60, 60, 0), "telegraph": (7, 9, 1), "luxury_stable": (24, 40, 1), "carriage_house": (14, 20, 2),
    "servants_quarters": (12, 30, 2), "glasshouse": (14, 40, 1), "kennels": (8, 20, 1), "boathouse": (10, 16, 1),
    "department_store": (30, 40, 4), "courthouse": (30, 30, 3), "police_station": (16, 20, 2), "fire_station": (12, 18, 2),
    "telegraph_exchange": (12, 16, 3), "stock_exchange": (24, 30, 4), "customs_house": (24, 24, 3), "dime_museum": (12, 20, 3),
    "house": (8, 10, 1), "shack": (6, 7, 1), "stilt_house": (7, 8, 1), "cabin": (6, 8, 1), "tent": (4, 5, 1), "barn": (12, 18, 1),
}

# ---------------------------------------------------------------------------
# Grand Terminus: districts (absolute polygons) with generation rules.
# ---------------------------------------------------------------------------
GT_DISTRICTS = [
    # id, name, polygon, building kind mix, lot (frontage, depth), storeys (min,max), street axis deg, block (w,d), target count, note
    ("rail_yards", "Harrowgate Yards & Roundhouse", [(11050, 8550), (11500, 8550), (11500, 8880), (11100, 8930)],
     "freight_shed engine_shed coal_tipple sand_house yard_office", (20, 40), (1, 2), 75, (120, 90), 20, "24 tracks fan out from the throat at the west; roundhouse at the north-west corner"),
    ("the_bottoms", "The Bottoms (tenements)", [(11080, 8950), (11560, 8960), (11560, 9290), (11300, 9300), (11120, 9220)],
     "tenement tenement tenement saloon chop_house laundry pawn_shop", (10, 18), (3, 5), 0, (60, 50), 60, "flood-prone; washing lines across every alley"),
    ("haymarket", "Haymarket", [(11560, 8960), (11850, 8960), (11850, 9200), (11560, 9200)],
     "market_hall stall stall livery feed_store butcher grocer", (8, 12), (1, 2), 0, (50, 50), 30, "open market square 80 x 60 m at its centre"),
    ("financial_row", "Financial Row", [(11850, 8950), (12200, 8950), (12200, 9300), (11850, 9300)],
     "bank office_block office_block insurance_house club hotel", (18, 30), (4, 7), 0, (70, 60), 30, "the tallest blocks in the Territory; cornices, clocks"),
    ("civic_square", "Civic Square", [(11560, 9200), (11980, 9300), (11950, 9480), (11560, 9420)],
     "civic_hall office_block church", (24, 30), (2, 4), 0, (80, 60), 10, "lawn square with bandstand"),
    ("terminus_heights", "Terminus Heights (mansions)", [(11500, 8250), (12250, 8250), (12250, 8540), (11500, 8540)],
     "mansion mansion carriage_house gazebo", (50, 60), (2, 3), 0, (120, 100), 22, "on the 35-40 m bluff; walled gardens, wide lots"),
    ("waterfront_docks", "Bayside Docks", [(12200, 9000), (12650, 9000), (12700, 9180), (12430, 9430), (12250, 9720), (12150, 9600)],
     "warehouse warehouse chandlery sailors_home saloon fish_market", (16, 30), (2, 3), 30, (70, 50), 35, "piers every 60 m reaching 120 m into Terminus Bay"),
    ("slagside", "Slagside (industry)", [(12250, 8550), (12850, 8550), (12880, 8750), (12700, 9000), (12250, 9000)],
     "factory foundry gasworks warehouse chimney", (30, 50), (1, 3), 20, (100, 80), 25, "chimneys 30-45 m; the skyline's smoke"),
    ("exposition_grounds", "Exposition Grounds", [(11250, 9680), (11750, 9760), (12150, 9960), (12200, 10280), (11700, 10420), (11150, 10330), (11080, 9900)],
     "pavilion pavilion kiosk bandstand", (30, 40), (1, 3), 0, (150, 120), 25, "lagoons, midway, white pavilions; lit at night"),
]

# 30 individually placed landmarks: (name, kind, (x,z), (w,d) footprint, storeys/height_m, note)
GT_LANDMARKS = [
    ("Grand Terminus Union Station", "station", (11580, 8920), (140, 40), 4, "the H.T. flagship terminal; clock tower 48 m; 12 platforms"),
    ("The Great Roundhouse", "roundhouse", (11150, 8640), (110, 110), 1, "24 stalls around a 30 m turntable"),
    ("Harrowgate Transcontinental Building", "office", (11950, 9080), (40, 40), 9, "H.T. headquarters; tallest building in the Territory (40 m); family portrait in the lobby"),
    ("Convention Hall of the Grand Continental Railway Convention & Exposition", "hall", (11650, 10050), (120, 70), 3, "domed hall, 45 m dome; the Convention sits here"),
    ("The Revolving Observation Contraption", "attraction", (11900, 10200), (70, 10), 7, "a 70 m observation wheel; best view in the Territory"),
    ("Palace of Locomotion", "pavilion", (11400, 9900), (100, 50), 2, "locomotives on display, including one that has never moved"),
    ("Palace of Agriculture & Mild Surprises", "pavilion", (11450, 10250), (80, 40), 2, "the prize pumpkin's rival lives here"),
    ("Electric Tower", "tower", (11800, 9850), (14, 14), 12, "60 m, lit by 5,000 bulbs; occasionally lights the lagoon on fire"),
    ("Hall of Neighbouring Territories", "pavilion", (12050, 10050), (60, 40), 2, "everybody's pavilion is bigger than everybody else's"),
    ("Exposition Midway Gate", "gate", (11300, 9760), (40, 10), 3, "turnstiles, ticket booths, pickpockets"),
    ("Plunkett National Detective Agency, Field Office", "office", (12100, 9240), (16, 20), 3, "\"We Never Nap.\" lamps burn all night"),
    ("First Territorial Bank", "bank", (12020, 9000), (28, 24), 4, "vault in the basement; robbing it is a very bad idea, which is why people do it"),
    ("Territorial Stock & Cattle Exchange", "exchange", (11880, 9200), (30, 30), 4, "trading floor; cattle prices chalked on boards"),
    ("Terminus Opera House", "theatre", (11700, 9330), (40, 60), 4, "red velvet, 1,200 seats"),
    ("City Hall", "civic", (11800, 9400), (44, 30), 3, "the mayor's balcony faces Civic Square"),
    ("Courthouse & Jail", "civic", (11620, 9300), (36, 30), 3, "gallows yard round the back; currently used for storing bunting"),
    ("Gilt Bridge", "bridge", (11500, 9500), (20, 180), 0, "iron road-and-streetcar bridge to Exposition Island, gilded railings"),
    ("Exposition Bridge", "bridge", (11950, 9720), (24, 200), 0, "swing bridge; opens for steamboats at the worst moments"),
    ("Spite Street Depot", "station", (11300, 9880), (60, 24), 2, "S.S.&P. terminus, built 1 m taller than Union Station out of spite"),
    ("The Ostentatious Hotel", "hotel", (11720, 9050), (50, 40), 6, "gold-leaf lobby; doorman refuses anyone without a monocle"),
    ("The Extremely Private Club", "club", (12150, 9120), (24, 24), 3, "members only; members unknown; the hero is technically one"),
    ("Harrowgate Townhouse", "mansion", (11900, 8350), (50, 40), 3, "the family's city residence on the Heights; butler on duty"),
    ("Customs House", "civic", (12400, 9100), (30, 30), 3, "neoclassical; taxes everything except irony"),
    ("Terminus Light", "lighthouse", (12820, 8900), (10, 10), 9, "30 m lighthouse at the north arm of Terminus Bay"),
    ("Consolidated Slag & Iron Works", "factory", (12550, 8700), (120, 80), 3, "four 45 m chimneys"),
    ("Terminus Gasworks", "factory", (12350, 8620), (60, 60), 2, "two gas holders 30 m across"),
    ("The Terminus Daily Exaggerator", "newspaper", (11980, 9280), (20, 24), 4, "printing presses run all night"),
    ("St. Penelope's Cathedral", "church", (11700, 9450), (40, 70), 3, "spire 55 m, the second-tallest thing in town"),
    ("Bunting & Sons Emporium", "department_store", (11800, 9020), (40, 40), 5, "five floors, a hydraulic elevator, a returns department of legend"),
    ("Professor Quill's Dime Museum of Probable Wonders", "museum", (11400, 9150), (14, 24), 3, "a two-headed calf, a mermaid of doubtful provenance"),
    ("Steamboat Landing", "wharf", (12230, 9800), (80, 20), 0, "river steamers up the Dawdle as far as Slagton"),
    ("Harrowgate Yards Grain Elevator", "elevator", (11450, 8600), (20, 20), 10, "35 m; first thing you see from the prairie"),
]

GT_STREETCAR_LOOP = [(11580, 8960), (11900, 8960), (12150, 9100), (12120, 9400), (11950, 9600), (11900, 9900), (11650, 10180),
                     (11350, 10050), (11330, 9760), (11480, 9520), (11500, 9200), (11520, 8700), (11800, 8400), (12100, 8450),
                     (12000, 8800), (11800, 8960), (11580, 8960)]

# ============================================================================
# AUTHORED INPUTS 4: rails and roads
# ============================================================================
COMPANIES = {
    "harrowgate_transcontinental": {"name": "Harrowgate Transcontinental", "short": "H.T.", "livery": {"primary": "#1d2a44", "trim": "#c9a227"}, "map_style": "black_white_dash"},
    "pickaxe_and_peak": {"name": "Pickaxe & Peak Narrow Gauge (an H.T. subsidiary)", "short": "P.&P.", "livery": {"primary": "#5a2e1a", "trim": "#c9a227"}, "map_style": "thin_brown_dash"},
    "southern_spite_and_pacific": {"name": "Southern Spite & Pacific Railway", "short": "S.S.&P.", "livery": {"primary": "#8c1d1d", "trim": "#e8e0c8"}, "map_style": "red_ticked"},
    "terminus_street_railway": {"name": "Terminus Street Railway", "short": "T.S.R.", "livery": {"primary": "#3e6b3a", "trim": "#f0e6c0"}, "map_style": "purple_thin"},
}
GAUGE = {"standard": 1435, "narrow": 914}
GRADE_LIMIT = {"main": 0.022, "branch": 0.025, "narrow": 0.040, "streetcar": 0.060, "incline": 0.60}

# Waypoints may be (x, z) or a settlement id (resolved to a station point).
RAILS = [
    {"id": "ht_main_line", "name": "H.T. Main Line (Territory Division)", "company": "harrowgate_transcontinental", "class": "main", "gauge": "standard", "double_track": True,
     "pts": [(0, 5850), (800, 5860), (1700, 5900), (2600, 5980), (3400, 6060), (4300, 6200), (5000, 6320), (5600, 6450), (6400, 6620), (7200, 6850),
             (8000, 7050), (8900, 7230), (9600, 7650), (10000, 8000), (10380, 8380), (10700, 8620), (10950, 8720), (11250, 8800), (11580, 8880)],
     "stations": [("yonder_gap", "Yonder Gap"), ("adequate", "Adequate"), ("slagton", "Slagton"), ("grand_terminus", "Grand Terminus Union Station")],
     "halts": [((800, 5860), "West Portal Halt"), ((8000, 7050), "Thumbprint Siding")]},
    {"id": "ht_buttermilk_branch", "name": "H.T. Buttermilk Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(5600, 6450), (5750, 5900), (6000, 5300), (6250, 5000), (6700, 4850), (6950, 4600), (6900, 4300), (6650, 4050)],
     "stations": [("churnwood", "Churnwood"), ("humble_pie", "Humble Pie")], "halts": [((6000, 5300), "Shavings Crossing Halt")]},
    {"id": "ht_harrowgate_spur", "name": "Harrowgate Private Spur", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard", "private": True,
     "pts": [(6650, 4050), (7000, 3800), (7300, 3700), (7700, 3560), (8000, 3500), (8250, 3480)],
     "stations": [("harrowgate_hall", "Harrowgate Hall (private)")], "halts": []},
    {"id": "pp_narrow_gauge", "name": "Pickaxe & Peak Narrow Gauge", "company": "pickaxe_and_peak", "class": "narrow", "gauge": "narrow",
     "pts": [(6650, 4050), (7000, 3880), (7500, 3620), (7950, 3380), (8300, 3150), (8470, 2850), (8420, 2650), (8150, 2520), (7980, 2440),
             (8200, 2300), (8420, 2150), (8530, 1900)],
     "stations": [("humble_pie", "Humble Pie (P.&P. platform)"), ("switchback", "Switchback"), ("pickaxe", "Pickaxe")], "halts": [],
     "reversing_points": [(7980, 2440)]},
    {"id": "thin_air_incline", "name": "Thin Air Incline", "company": "pickaxe_and_peak", "class": "incline", "gauge": "narrow",
     "pts": [(8680, 1720), (9100, 1500), (9500, 1300), (9830, 1170)],
     "stations": [("pickaxe", "Incline Foot"), ("thin_air", "Incline Head")], "halts": []},
    {"id": "ht_whisperpine_branch", "name": "H.T. Whisperpine Logging Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(1700, 5900), (2050, 5400), (2350, 4700), (2550, 4000), (2650, 3500), (2780, 3150)],
     "stations": [("yonder_gap", "Yonder Gap"), ("splinter", "Splinter")], "halts": [((2350, 4700), "Mossbottom Halt")]},
    {"id": "ht_hollows_coal_branch", "name": "H.T. Hollows Coal Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(10700, 8620), (10720, 8000), (10660, 7400), (10780, 6650), (11000, 5850), (11230, 5050), (11330, 4500), (11350, 4250),
             (11100, 4330), (10800, 4420), (10480, 4520)],
     "stations": [("second_thoughts", "Second Thoughts"), ("soot", "Soot")], "halts": [((10780, 6650), "Catfish Halt")]},
    {"id": "ssp_spite_line", "name": "S.S.&P. Spite Line", "company": "southern_spite_and_pacific", "class": "main", "gauge": "standard",
     "pts": [(11300, 9880), (10950, 10050), (10200, 10150), (9500, 10350), (9050, 10450), (8300, 10500), (7650, 10330), (6900, 9900),
             (6100, 9650), (5450, 9600), (4950, 9950), (4550, 10300), (4250, 10450), (3700, 10350), (3100, 10250), (2700, 10650),
             (2200, 11000), (1600, 11080), (1000, 11080), (0, 11000)],
     "stations": [("grand_terminus", "Spite Street Depot"), ("ninety_nine_stilts", "Ninety-Nine Stilts"), ("crawdad_landing", "Crawdad Landing"),
                  ("damp", "Damp"), ("last_resort", "Last Resort"), ("parched", "Parched")], "halts": [((4250, 10450), "Clinker Gap Tank")]},
    {"id": "ssp_tolerable_branch", "name": "S.S.&P. Tolerable Cattle Branch", "company": "southern_spite_and_pacific", "class": "branch", "gauge": "standard",
     "pts": [(5450, 9600), (5900, 9350), (6250, 8950), (6200, 8500), (5900, 8150), (5550, 7900), (5450, 7500)],
     "stations": [("damp", "Damp"), ("tolerable", "Tolerable")], "halts": []},
    {"id": "tsr_streetcar_loop", "name": "Terminus Streetcar Loop", "company": "terminus_street_railway", "class": "streetcar", "gauge": "standard",
     "pts": GT_STREETCAR_LOOP, "stations": [], "halts": [((11580, 8960), "Union Station"), ((12150, 9100), "Bayside"), ((11900, 9900), "Exposition North"),
                                                           ((11350, 10050), "Exposition West"), ((11500, 9200), "Haymarket"), ((11800, 8400), "Terminus Heights")]},
]
TUNNEL_NAMES = ["The Gulp", "Fiddlesticks Tunnel", "The Keyhole", "Tunnel of Mild Regret", "The Snore", "Coal Seam Tunnel",
                "Long Dark", "The Hiccup", "Grubstake Bore", "The Burrow", "Tunnel No. 13", "The Sneeze"]

# Roads: (id, name, type, waypoints) -- waypoints may be settlement ids.
ROAD_WIDTH = {"main_road": 8, "wagon_trail": 5, "footpath": 2}
ROADS = [
    ("territorial_pike", "The Territorial Pike", "main_road", [(0, 5760), (900, 5780), "yonder_gap", (2600, 6120), (3400, 6180), (4400, 6330), "adequate", (6400, 6750),
                                                                (7000, 7200), "dustup", (8300, 7700), (9300, 7700), (9800, 7950), "slagton", (10900, 8780), "grand_terminus"]),
    ("buttermilk_road", "Buttermilk Road", "main_road", ["adequate", (5900, 5700), (6150, 5050), (6600, 4900), "churnwood", (6800, 4300), "humble_pie"]),
    ("hall_drive", "Harrowgate Hall Drive", "main_road", ["humble_pie", (7100, 3800), (7600, 3650), "harrowgate_hall"]),
    ("gulch_road", "Gulch Road", "wagon_trail", ["humble_pie", (7400, 3400), (7900, 3200), (8300, 3000), "switchback", (8450, 2200), "pickaxe"]),
    ("thin_air_trail", "Thin Air Trail", "footpath", ["pickaxe", (9000, 1900), (9400, 1550), (9700, 1350), "thin_air"]),
    ("doily_lane", "Doily Lane", "wagon_trail", ["harrowgate_hall", (8800, 3800), "doily", (9800, 4550), "soot", (11000, 4450), "second_thoughts"]),
    ("cousins_trail", "Cousins Trail", "wagon_trail", ["second_thoughts", (12000, 4150), (12700, 4500), "cousins"]),
    ("holler_road", "Holler Road", "main_road", ["second_thoughts", (11350, 5000), (11100, 5800), (10880, 6600), (10650, 7400), (10750, 8200), (10950, 8800), "grand_terminus"]),
    ("coast_road", "Coast Road", "main_road", ["grand_terminus", (12100, 8500), (12450, 8000), "pinkie_point"]),
    ("island_road", "Exposition Road", "main_road", ["grand_terminus", (11500, 9500), (11600, 9950), (12000, 10350), "pier_pressure"]),
    ("bayou_road", "Bayou Road", "wagon_trail", ["grand_terminus", (11200, 9600), (10700, 9500), (10000, 9800), "ninety_nine_stilts", (8400, 10650), "crawdad_landing",
                                                 (6900, 9700), (6100, 9500), "damp", (5400, 8800), "tolerable", (5550, 6950), "adequate"]),
    ("desert_road", "Desert Road", "wagon_trail", ["damp", (4900, 9850), (4450, 10250), (4200, 10350), (3700, 10200), "last_resort", (2700, 10750), (2100, 11150), "parched", (0, 11100)]),
    ("peril_trail", "Peril Trail", "footpath", ["last_resort", (3200, 9600), (2800, 9450), (2550, 9100), (2450, 8700), "mild_peril"]),
    ("anvil_trail", "Anvil Trail", "wagon_trail", ["tolerable", (4600, 7600), (3900, 7400), (3400, 7350), (2800, 7750), (2500, 8050), "mild_peril"]),
    ("fort_road", "Fort Road", "wagon_trail", ["yonder_gap", (2300, 6100), "fort_bluster", (3600, 6800), (4300, 7050), "tolerable"]),
    ("whisperpine_road", "Whisperpine Road", "wagon_trail", ["yonder_gap", (2150, 5100), (2450, 4100), "splinter", (2750, 2550), (2600, 1800), (1900, 1600), "shush"]),
    ("shavings_trail", "Shavings Trail", "wagon_trail", ["splinter", (3500, 3500), (4400, 3950), (5500, 4150), "humble_pie"]),
    ("clearcut_road", "Clearcut Road", "wagon_trail", ["splinter", (3250, 3800), "clearcut", (4400, 5100), (5300, 5450), (5900, 5700)]),
    ("middling_trail", "Middling Trail", "wagon_trail", ["adequate", (6700, 6150), (7600, 5950), (8200, 6000), "fair_to_middling", (9600, 5400), (10000, 4900), "soot"]),
    ("dustup_cutoff", "Dustup Cutoff", "wagon_trail", ["fair_to_middling", (8400, 6800), "dustup"]),
]
