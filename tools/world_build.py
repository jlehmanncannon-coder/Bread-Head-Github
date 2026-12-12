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
    (300, 300, 600), (300, 2500, 560), (300, 4500, 450), (1500, 600, 480), (950, 1550, 400),
    (2150, 2150, 255), (2750, 3000, 235), (1500, 3500, 330), (2500, 4300, 235), (3500, 3600, 215),
    (3600, 1200, 520), (3600, 4700, 195), (1200, 5000, 250), (2600, 1000, 430), (2000, 5400, 192), (2300, 4700, 210), (1900, 5600, 188), (2100, 5100, 198), (4100, 3200, 250),
    (1000, 2600, 420), (2300, 5000, 215),
    # Yonder Gap saddle (the low road west)
    (0, 5850, 200), (600, 5850, 192), (1200, 5880, 185), (2200, 5900, 175), (3000, 6000, 155), (800, 5850, 188), (1700, 5870, 180), (2150, 5950, 175), (2600, 5950, 165), (400, 5400, 230), (400, 6300, 240), (3400, 6050, 145),
    # Hollerhorn high country and foothills
    (4500, 1500, 620), (6000, 1800, 560), (7300, 1700, 480), (8470, 2120, 230), (9300, 1600, 700),
    (10000, 1700, 600), (11500, 1500, 650), (13000, 1300, 560), (13800, 600, 700), (5000, 600, 850),
    (7000, 600, 950), (9000, 500, 950), (11000, 500, 950), (12500, 400, 850), (7400, 1000, 1045),
    (4600, 2400, 330), (6000, 2600, 250), (7200, 2600, 190), (8500, 2600, 210), (10000, 2400, 380),
    (11500, 2300, 360), (13000, 2200, 330),
    # Buttermilk Valley
    (5000, 3400, 190), (6600, 3950, 118), (7100, 3600, 110), (8300, 3450, 140), (9100, 4300, 140),
    (7550, 4750, 100), (5500, 4600, 140), (4500, 4300, 200), (9400, 3200, 240), (6000, 3200, 170),
    (8000, 4200, 120), (7900, 3150, 175),
    # Big Lonesome
    (4300, 5600, 160), (5600, 6400, 95), (4300, 7000, 120), (5450, 7400, 78), (6800, 5800, 90),
    (7800, 5500, 78), (7000, 7000, 75), (8800, 6000, 75), (9500, 7500, 50), (8000, 8000, 55),
    (6500, 8200, 50), (5000, 8200, 70), (9600, 5600, 120), (3600, 6200, 150), (7300, 7600, 62),
    # Hickory Hollows
    (10500, 3200, 320), (11450, 4250, 98), (12800, 3300, 300), (13500, 4300, 180), (10300, 5000, 150),
    (11500, 5500, 160), (12500, 5600, 190), (10600, 6600, 100), (11800, 6800, 110), (12900, 6500, 80),
    (13400, 5200, 40), (10900, 7700, 50), (10150, 4650, 128), (13250, 4450, 110), (12000, 7600, 70),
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
    (3800, 11800, 90), (4400, 9400, 90), (4300, 10400, 45), (4800, 10350, 30), (3600, 9000, 160), (300, 7800, 420),
]

# Ridges: crest polylines (x, z, crest_m), Gaussian half-width w (m).
# Contribution: h += max(0, crest - h) * exp(-(d/w)^2)
RIDGES = [
    {"id": "hollerhorn_main_crest", "name": "Hollerhorn Main Crest", "width_m": 750, "pts": [
        (3900, 800, 800), (4800, 700, 1080), (5800, 600, 1250), (6600, 500, 1398), (7400, 350, 1260),
        (8200, 450, 1330), (9200, 700, 1220), (10300, 800, 1300), (11400, 700, 1180), (12500, 600, 1080),
        (13950, 500, 920)]},
    {"id": "pickaxe_spur", "name": "Pickaxe Spur", "width_m": 450, "pts": [(8200, 450, 1330), (8000, 1300, 900), (7850, 2000, 520)]},
    {"id": "thin_air_spur", "name": "Thin Air Spur", "width_m": 450, "pts": [(10300, 800, 1300), (10200, 1500, 950), (10100, 2300, 560)]},
    {"id": "grubstake_ridge", "name": "Grubstake Ridge", "width_m": 450, "pts": [(5800, 600, 1250), (5600, 1600, 850), (5450, 2400, 450)]},
    {"id": "whisperpine_ridge", "name": "Whisperpine Ridge", "width_m": 650, "pts": [(100, 200, 820), (300, 2000, 800), (200, 3800, 700), (300, 4500, 560)]},
    {"id": "tanbark_ridge", "name": "Tanbark Ridge", "width_m": 380, "pts": [(10000, 3900, 400), (11000, 3000, 460), (12000, 2600, 480)]},
    {"id": "moonshine_ridge", "name": "Moonshine Ridge", "width_m": 420, "pts": [(12200, 5200, 300), (12600, 4200, 400), (13300, 3200, 430)]},
    {"id": "coal_seam_ridge", "name": "Coal Seam Ridge", "width_m": 380, "pts": [(10200, 6300, 250), (10700, 5200, 360), (10900, 4800, 330)]},
    {"id": "hickory_bluffs", "name": "Hickory Bluffs", "width_m": 300, "pts": [(12800, 6600, 160), (13300, 5600, 200)]},
    {"id": "clinker_hills", "name": "Clinker Hills", "width_m": 420, "pts": [(3800, 9200, 230), (4300, 10000, 260), (4250, 10450, 40), (4200, 11000, 240), (4000, 11800, 200)]},
    {"id": "scorch_west_rim", "name": "Scorch West Rim", "width_m": 500, "pts": [(200, 6750, 480), (300, 8000, 520), (250, 9400, 430)]},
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
    {"id": "churn_lake", "name": "Churn Lake", "c": (7550, 4750), "rx": 380, "rz": 250, "rot": 0.5, "level_m": 87, "depth_m": 9, "type": "oxbow_lake"},
    {"id": "lake_murk", "name": "Lake Murk", "c": (6300, 10150), "rx": 650, "rz": 400, "rot": -0.2, "level_m": 1.0, "depth_m": 4, "type": "swamp_lake"},
    {"id": "sulky_flats", "name": "Sulky Flats", "c": (1900, 10400), "rx": 900, "rz": 500, "rot": 0.1, "level_m": 48, "depth_m": 1.2, "type": "salt_playa"},
]

# Rivers: vertices (x, z, authored_bed_m or None). The bed actually used is
# min(authored, terrain) made monotone (running minimum). d0 = flat valley
# half-width carved into the base grid, wall = valley wall slope (m/m).
RIVERS = [
    {"id": "dawdle_river", "name": "Dawdle River", "w": (6, 90), "depth": (0.8, 6.0), "d0": 120, "wall": 0.08, "into": "terminus_bay",
     "pts": [(7400, 1000, 1040), (7350, 1500, 700), (7250, 2200, 330), (7050, 2900, 150), (7050, 3600, 108), (7250, 4250, 100),
             (7550, 4750, 87), (7700, 5150, 85), (7820, 5550, 75), (8150, 6100, 64), (8500, 6600, 55), (8850, 7050, 46),
             (9200, 7500, 38), (9650, 7950, 28), (10050, 8250, 20), (10500, 8650, 12), (11100, 9250, 5), (11650, 9600, 2),
             (12250, 9900, -1), (12500, 10000, -3)]},
    {"id": "shavings_river", "name": "Shavings River", "w": (4, 30), "depth": (0.5, 2.5), "d0": 110, "wall": 0.2, "into": "dawdle_river",
     "pts": [(1150, 800, 520), (1500, 1300, 400), (1750, 1800, 270), (2150, 2150, 240), (2600, 2300, 238), (2850, 2650, 230),
             (3300, 3200, 200), (4000, 3700, 160), (4700, 4100, 130), (5500, 4650, 105), (6300, 5100, 88), (7000, 5400, 80), (7820, 5550, None)]},
    {"id": "pickaxe_creek", "name": "Pickaxe Creek", "w": (3, 10), "depth": (0.3, 1.0), "d0": 160, "wall": 0.25, "into": "dawdle_river",
     "pts": [(8750, 800, 900), (8700, 1300, 520), (8640, 1750, 300), (8610, 2000, 205), (8600, 2150, 190), (8500, 2600, 166), (8250, 3000, 140),
             (7850, 3250, 118), (7450, 3500, 110), (7060, 3700, None)]},
    {"id": "holler_creek", "name": "Holler Creek", "w": (3, 22), "depth": (0.4, 1.6), "d0": 110, "wall": 0.22, "into": "dawdle_river",
     "pts": [(12500, 2700, 330), (12100, 3300, 190), (11750, 3900, 110), (11600, 4400, 92), (11450, 5000, 80), (11200, 5800, 62),
             (10950, 6600, 45), (10800, 7400, 30), (10850, 8200, 16), (10950, 8800, 9), (11100, 9250, None)]},
    {"id": "west_pass", "name": "West Pass (Dawdle distributary)", "w": (40, 70), "depth": (2.0, 3.0), "d0": 120, "wall": 0.1, "into": "gulf_of_ennui",
     "pts": [(11150, 9285, 4.5), (10950, 9800, 3), (10800, 10400, 1.5), (10700, 10900, 0.5), (10650, 11450, -2)]},
    {"id": "sulk_river", "name": "Sulk River", "w": (3, 12), "depth": (0.2, 0.8), "d0": 110, "wall": 0.9, "into": "sulky_flats", "intermittent": True,
     "pts": [(300, 7100, 400), (900, 7300, 370), (1500, 7600, 320), (2000, 7850, 262), (2350, 8150, 252), (2550, 8600, 240),
             (2600, 9000, 150), (2450, 9500, 80), (2200, 9950, None)]},
    {"id": "thistledown_creek", "name": "Thistledown Creek", "w": (3, 18), "depth": (0.3, 1.4), "d0": 110, "wall": 0.15, "into": "gulf_of_ennui",
     "pts": [(4500, 6600, 125), (4900, 7100, 95), (5250, 7650, 75), (5450, 8300, 50), (5600, 8900, 25), (5750, 9450, 6),
             (6000, 9850, 3), (6300, 10150, 1.0), (6750, 10550, 1.2), (7000, 11000, 0.5), (7100, 11500, -1.5)]},
    # --- story rivers (Chapter 1 and Chapter 3) ---
    {"id": "coyote_creek", "name": "Coyote Creek", "w": (3, 28), "depth": (0.4, 3.0), "d0": 40, "wall": 0.3, "into": "dawdle_river",
     "pts": [(7150, 5800, 89), (7350, 5980, 85), (7600, 6120, 82), (7520, 6330, 79), (7680, 6520, 75), (7560, 6750, 67), (7520, 6930, 58),
             (7700, 7250, 55), (8100, 7450, 52), (8600, 7600, 47), (9320, 7620, None)]},
    {"id": "dry_creek", "name": "Dry Creek", "w": (2, 8), "depth": (0.1, 0.4), "d0": 25, "wall": 0.35, "into": "thistledown_creek", "intermittent": True,
     "pts": [(6600, 5800, 95), (6400, 6100, 89), (6250, 6350, 82), (6200, 6580, 75), (6200, 6850, 70), (6150, 7300, 64), (6000, 7800, 57),
             (5750, 8150, 52), (5470, 8330, None)]},
    {"id": "widowmaker_creek", "name": "Widowmaker Creek", "w": (3, 12), "depth": (0.3, 1.0), "d0": 150, "wall": 0.22, "into": "shavings_river",
     "pts": [(1050, 4350, 300), (1550, 4380, 232), (2000, 4380, 195), (2450, 4350, 168), (2950, 4250, 160), (3500, 4120, 153), (4000, 3980, 148), (4420, 3930, None)]},
    {"id": "bayou_lethargic", "name": "Bayou Lethargic", "w": (14, 35), "depth": (1.5, 3.0), "d0": 110, "wall": 0.08, "into": "gulf_of_ennui",
     "pts": [(8800, 9200, 10), (8500, 9800, 4), (7750, 10250, 2), (7900, 10900, 0.8), (8000, 11450, -1.5)]},
]
CARVE_ORDER = ["dawdle_river", "west_pass", "shavings_river", "pickaxe_creek", "holler_creek", "sulk_river", "thistledown_creek", "bayou_lethargic",
               "coyote_creek", "dry_creek", "widowmaker_creek"]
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
    "pickaxe": ("Pickaxe", (8560, 2200), 320, 230, None, 420, "mining camp town", "Strike It Modest.",
                "general_store assay_office saloon saloon hotel doctor sheriff post_office train_station blacksmith gunsmith stable barber undertaker bathhouse fence church company_office", "main_street", 165, "hollerhorn_mountains"),
    "thin_air": ("Thin Air", (9300, 1600), 180, 150, None, 60, "high mining camp", "You'll get used to it. Or faint.",
                 "general_store saloon assay_office incline_station bunkhouse doctor", "organic", 0, "hollerhorn_mountains"),
    "switchback": ("Switchback", (8560, 2560), 180, 150, 170, 90, "railway camp", "We go back and forth on this.",
                   "train_station water_tower saloon general_store boarding_house blacksmith engine_shed", "main_street", 135, "hollerhorn_mountains"),
    "splinter": ("Splinter", (2700, 3050), 380, 280, None, 650, "logging town", "Mind your fingers.",
                 "general_store saloon saloon hotel doctor sheriff post_office train_station sawmill blacksmith stable barber gunsmith church newspaper tailor bathhouse undertaker company_store boarding_house telegraph", "main_street", 40, "the_whisperpines"),
    "shush": ("Shush", (950, 1550), 160, 120, None, 45, "hamlet", "Shhh.",
              "general_store trading_post stable chapel", "organic", 0, "the_whisperpines"),
    "clearcut": ("Clearcut", (3600, 4700), 200, 150, None, 140, "logging camp", "We'll grow it back. Eventually.",
                 "cookhouse bunkhouse general_store blacksmith stable saloon", "organic", 0, "the_whisperpines"),
    "adequate": ("Adequate", (5600, 6400), 450, 330, None, 1100, "cattle town", "It'll do.",
                 "general_store gunsmith stable saloon saloon hotel doctor bank sheriff post_office train_station stockyards tailor barber fence blacksmith newspaper church butcher undertaker land_office bathhouse opera_house school livery", "grid", 10, "big_lonesome"),
    "tolerable": ("Tolerable", (5450, 7400), 350, 250, None, 700, "cattle town (the rival)", "Slightly better than Adequate.",
                  "general_store gunsmith stable saloon hotel doctor bank sheriff post_office train_station stockyards barber blacksmith church newspaper", "main_street", 95, "big_lonesome"),
    "fair_to_middling": ("Fair to Middling", (8800, 6000), 160, 120, None, 80, "ranch hamlet", "Could be worse.",
                         "general_store stable blacksmith saloon post_office", "main_street", 30, "big_lonesome"),
    "dustup": ("Dustup", (7300, 7600), 150, 110, None, 55, "stagecoach stop", "Mind the dust.",
               "stage_station saloon stable general_store blacksmith", "main_street", 80, "big_lonesome"),
    "humble_pie": ("Humble Pie", (6600, 3950), 380, 270, None, 900, "farm town", "Eat up.",
                   "general_store gunsmith stable saloon temperance_hall hotel doctor bank sheriff post_office train_station tailor barber blacksmith newspaper church grain_elevator feed_store school bakery company_office", "grid", 0, "buttermilk_valley"),
    "harrowgate_hall": ("Harrowgate Hall", (8300, 3450), 350, 250, 136, 40, "family estate", "Ex Ferro, Pecunia. (From Iron, Money.)",
                        "private_station luxury_stable chapel carriage_house servants_quarters glasshouse kennels boathouse", "estate", 0, "buttermilk_valley"),
    "churnwood": ("Churnwood", (6950, 4750), 220, 160, None, 260, "orchard village", "Life is a churn of butter.",
                  "general_store creamery stable post_office train_station church cider_house doctor", "main_street", 0, "buttermilk_valley"),
    "doily": ("Doily", (9100, 4300), 220, 160, None, 180, "genteel village", "Elbows off the table.",
              "tea_room tailor general_store church post_office doctor finishing_school stable", "grid", 20, "buttermilk_valley"),
    "second_thoughts": ("Second Thoughts", (11400, 4250), 360, 260, None, 750, "hill town", "Are you sure?",
                        "general_store gunsmith stable saloon hotel doctor bank sheriff post_office train_station barber blacksmith fence church newspaper undertaker company_store", "main_street", 165, "hickory_hollows"),
    "cousins": ("Cousins", (13250, 4450), 200, 150, None, 130, "moonshine hamlet", "Everybody's somebody.",
                "general_store church fence stable still", "organic", 0, "hickory_hollows"),
    "soot": ("Soot", (10150, 4650), 230, 170, None, 300, "coal company town", "Breathe responsibly.",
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
    "last_resort": ("Last Resort", (3050, 10150), 330, 250, None, 140, "failed spa town", "Take the Waters! (Please.)",
                    "grand_sanatorium bathhouse doctor saloon general_store train_station post_office sheriff stable gunsmith undertaker bank hotel telegraph", "main_street", 90, "the_scorch"),
    "mild_peril": ("Mild Peril", (2300, 8200), 150, 110, None, 25, "canyon outlaw hideout", "It's only mildly perilous.",
                   "hideout_cabins corral fence still lookout", "organic", 0, "the_scorch"),
    "parched": ("Parched", (1000, 11050), 160, 120, None, 40, "railway water stop", "Bring your own.",
                "water_tower train_station saloon general_store stable", "main_street", 90, "the_scorch"),
    "fort_bluster": ("Fort Bluster", (2900, 6500), 220, 170, None, 180, "army fort", "Prepared for anything (within reason).",
                     "barracks armory stable sutler doctor parade_ground telegraph", "fort", 0, "the_scorch"),
    "yonder_gap": ("Yonder Gap", (1700, 5870), 230, 180, None, 210, "railhead town", "Last stop before the next stop.",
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
    # --- story landmarks ---
    ("Sloane & Sons, Tailors", "shop", (11900, 9160), (12, 20), 3, "the family tailor since the christening gown; fitting rooms, a back door to the alley (ch7_measured)"),
    ("Fennimore & Vasey, Gunmakers & Engravers", "shop", (12060, 9180), (12, 18), 3, "the city master gunsmith; tier-3 upgrades and engraving (ch7_the_big_city)"),
    ("Terminus Park", "park", (11320, 8380), (320, 220), 0, "bridle paths, a bandstand and a boating pond below the Heights (ch7_mother)"),
    ("Iron Sovereign (display locomotive)", "locomotive", (11520, 8900), (24, 4), 1, "the H.T.'s biggest engine, on display at the Union Terminal's Exposition platform (ch7_union_terminal)"),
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
GRADE_LIMIT = {"main": 0.022, "branch": 0.025, "narrow": 0.040, "streetcar": 0.060, "incline": 0.75}

# Waypoints may be (x, z) or a settlement id (resolved to a station point).
RAILS = [
    {"id": "ht_main_line", "name": "H.T. Main Line (Territory Division)", "company": "harrowgate_transcontinental", "class": "main", "gauge": "standard", "double_track": True,
     "pts": [(0, 5850), (800, 5860), (1700, 5900), (2600, 5980), (3400, 6060), (4300, 6200), (5000, 6320), (5600, 6450), (6400, 6620), (7200, 6850),
             (8000, 7050), (8900, 7230), (9600, 7650), (10000, 8000), (10380, 8380), (10700, 8620), (10950, 8720), (11250, 8800), (11580, 8880)],
     "stations": [("yonder_gap", "Yonder Gap"), ("adequate", "Adequate"), ("slagton", "Slagton"), ("grand_terminus", "Grand Terminus Union Terminal")],
     "halts": [((800, 5860), "West Portal Halt"), ((8000, 7050), "Mile 40 Siding"), ((8630, 7176), "Halfway Tank")],
     "milepost_at_chainage_0": 35.0, "aliases": ["Big Lonesome mainline", "Big Lonesome Branch (story usage)"]},
    {"id": "ht_buttermilk_branch", "name": "H.T. Buttermilk Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(5600, 6450), (5750, 5900), (6000, 5300), (6250, 5000), (6700, 4850), (6950, 4600), (6900, 4300), (6650, 4050)],
     "stations": [("churnwood", "Churnwood"), ("humble_pie", "Humble Pie")], "halts": [((6000, 5300), "Shavings Crossing Halt")]},
    {"id": "ht_harrowgate_spur", "name": "Harrowgate Private Spur", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard", "private": True,
     "pts": [(6650, 4050), (7000, 3800), (7300, 3700), (7700, 3560), (8000, 3500), (8250, 3480)],
     "stations": [("harrowgate_hall", "Harrowgate Hall (private)")], "halts": []},
    {"id": "pp_narrow_gauge", "name": "Pickaxe & Peak Narrow Gauge", "company": "pickaxe_and_peak", "class": "narrow", "gauge": "narrow",
     "pts": [(6650, 4050), (7000, 3880), (7500, 3620), (7950, 3380), (8250, 3120), (8400, 2880), (8540, 2660), (8330, 2780), (8360, 2500), (8430, 2300), (8490, 2210)],
     "stations": [("humble_pie", "Humble Pie (P.&P. platform)"), ("switchback", "Switchback"), ("pickaxe", "Pickaxe")], "halts": [],
     "reversing_points": [(8330, 2780)]},
    {"id": "thin_air_incline", "name": "Thin Air Incline", "company": "pickaxe_and_peak", "class": "incline", "gauge": "narrow",
     "pts": [(8560, 2060), (8900, 1840), (9260, 1620)],
     "stations": [("pickaxe", "Incline Foot"), ("thin_air", "Incline Head")], "halts": []},
    {"id": "ht_whisperpine_branch", "name": "H.T. Whisperpine Logging Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(1700, 5900), (2050, 5400), (2350, 4700), (2550, 4000), (2650, 3500), (2780, 3150)],
     "stations": [("yonder_gap", "Yonder Gap"), ("splinter", "Splinter")], "halts": [((2350, 4700), "Mossbottom Halt")]},
    {"id": "ht_hollows_coal_branch", "name": "H.T. Hollows Coal Branch", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard",
     "pts": [(10700, 8620), (10720, 8000), (10660, 7400), (10780, 6650), (11000, 5850), (11230, 5050), (11330, 4500), (11350, 4250),
             (11050, 4450), (10650, 4600), (10200, 4660)],
     "stations": [("second_thoughts", "Second Thoughts"), ("soot", "Soot")], "halts": [((10780, 6650), "Catfish Halt")]},
    {"id": "ssp_spite_line", "name": "S.S.&P. Spite Line", "company": "southern_spite_and_pacific", "class": "main", "gauge": "standard",
     "pts": [(11300, 9880), (10950, 10050), (10200, 10150), (9500, 10350), (9050, 10450), (8300, 10500), (7650, 10330), (6900, 9900),
             (6100, 9650), (5450, 9600), (5100, 10100), (4700, 10400), (4250, 10450), (3700, 10350), (3100, 10250), (2700, 10650),
             (2200, 11000), (1600, 11080), (1000, 11080), (0, 11000)],
     "stations": [("grand_terminus", "Spite Street Depot"), ("ninety_nine_stilts", "Ninety-Nine Stilts"), ("crawdad_landing", "Crawdad Landing"),
                  ("damp", "Damp"), ("last_resort", "Last Resort"), ("parched", "Parched")], "halts": [((4250, 10450), "Clinker Gap Tank")]},
    {"id": "ssp_tolerable_branch", "name": "S.S.&P. Tolerable Cattle Branch", "company": "southern_spite_and_pacific", "class": "branch", "gauge": "standard",
     "pts": [(5450, 9600), (5900, 9350), (6250, 8950), (6200, 8500), (5900, 8150), (5550, 7900), (5450, 7500)],
     "stations": [("damp", "Damp"), ("tolerable", "Tolerable")], "halts": []},
    {"id": "tsr_streetcar_loop", "name": "Terminus Streetcar Loop", "company": "terminus_street_railway", "class": "streetcar", "gauge": "standard",
     "pts": GT_STREETCAR_LOOP, "stations": [], "halts": [((11580, 8960), "Union Terminal"), ((12150, 9100), "Bayside"), ((11900, 9900), "Exposition North"),
                                                           ((11350, 10050), "Exposition West"), ((11500, 9200), "Haymarket"), ((11800, 8400), "Terminus Heights")]},
]
RAILS += [
    # --- story lines ---
    {"id": "ht_sawdust_hollow_spur", "name": "Sawdust Hollow Logging Spur", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard", "private": True,
     "pts": [(2362, 4660), (2480, 4650), (2600, 4630), (2700, 4615)], "stations": [], "halts": [((2690, 4615), "Sawdust Hollow Yard")],
     "note": "Leaves the Whisperpine Branch by a switch at the south abutment of Widowmaker Trestle; the Gilded Comet is diverted onto it in ch3_gilded_comet."},
    {"id": "ht_exposition_line", "name": "H.T. Exposition Line", "company": "harrowgate_transcontinental", "class": "branch", "gauge": "standard", "private": True,
     "pts": [(11430, 8880), (11420, 9080), (11460, 9300), (11520, 9480), (11545, 9700), (11610, 9900), (11650, 10050)],
     "stations": [], "halts": [((11430, 8880), "Exposition Line throat (Harrowgate Yards)"), ((11650, 10050), "Palace of Progress (display floor)")],
     "note": "Exhibition track from Harrowgate Yards across the Gilt Bridge into the Palace of Progress; the last 35 m run INSIDE the hall to a 30 m display turntable."},
    {"id": "tsr_boulevard_line", "name": "Grand Boulevard Tramway", "company": "terminus_street_railway", "class": "streetcar", "gauge": "standard",
     "pts": [(11640, 8960), (11690, 9150), (11720, 9300), (11660, 9440), (11540, 9510), (11420, 9660), (11320, 9750)],
     "stations": [], "halts": [((11640, 8960), "Union Terminal (Boulevard)"), ((11720, 9300), "Civic Square"), ((11540, 9510), "Gilt Bridge"), ((11320, 9750), "Exposition Midway Gate")]},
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
    ("gulch_road", "Gulch Road", "wagon_trail", ["humble_pie", (7400, 3400), (7900, 3200), (8300, 3000), (8700, 2850), "switchback", (8560, 2350), "pickaxe"]),
    ("thin_air_trail", "Thin Air Trail", "footpath", ["pickaxe", (8700, 1900), (8900, 1750), (9100, 1700), "thin_air"]),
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
    ("whisperpine_road", "Whisperpine Road", "wagon_trail", ["yonder_gap", (2150, 5100), (2450, 4100), "splinter", (2750, 2550), (2600, 1800), (1900, 1550), (1400, 1650), "shush"]),
    ("shavings_trail", "Shavings Trail", "wagon_trail", ["splinter", (3500, 3500), (4400, 3950), (5500, 4150), "humble_pie"]),
    ("clearcut_road", "Clearcut Road", "wagon_trail", ["splinter", (3250, 3800), "clearcut", (4400, 5100), (5300, 5450), (5900, 5700)]),
    ("middling_trail", "Middling Trail", "wagon_trail", ["adequate", (6700, 6150), (7600, 5950), (8200, 6000), "fair_to_middling", (9600, 5400), (10000, 4900), "soot"]),
    ("dustup_cutoff", "Dustup Cutoff", "wagon_trail", ["fair_to_middling", (8400, 6800), "dustup"]),
    # --- story roads ---
    ("old_ore_road", "Old Ore Road", "wagon_trail", ["splinter", (3400, 2650), (4200, 2350), (4900, 2150), (5700, 2250), (6500, 2450), (7050, 2650),
                                                     (7700, 2350), (8200, 2250), "pickaxe"]),
    ("grand_boulevard", "The Grand Boulevard", "main_road", ["grand_terminus", (11690, 9150), (11720, 9300), (11660, 9440), (11540, 9510), (11420, 9660), (11320, 9750)]),
]

# ============================================================================
# AUTHORED INPUTS 5: points of interest
# ============================================================================
# (type, name, x, z, description, tags). Region is derived from position.
# Positions are authored intent; the build nudges each to the nearest valid
# spot (land, sane slope, off river channels) within 400 m and reports moves.
POIS = [
    # ---------------- The Whisperpines ----------------
    ("viewpoint", "Big Hush Overlook", 2450, 1700, "A granite knob above Lake Hush. Locals ask you to admire it quietly.", "lookout reveal_map"),
    ("legendary_animal", "The Gentleman Bear", 1000, 3300, "A 600 kg grizzly who only attacks people who are rude to him. Tip your hat.", "legendary hunt boss"),
    ("wild_horse_range", "Pine Shadow Range", 3300, 4250, "Feral logging horses grazing the clearcuts. They unionised in 1891.", "wild_horses breed:draft breed:mustang herd_size:5-8"),
    ("ranch", "Pinewhistle Ranch", 3850, 5050, "Meadow ranch with log barns and a creek. Smells of sap and opportunity.", "ownable_ranch horse_breeding paddocks:3"),
    ("camp_site", "Mossbottom Camp", 1700, 4250, "Flat mossy clearing under giant pines, with a spring. Excellent for brooding.", "gang_camp_candidate water"),
    ("hideout", "Beaver Dam Hideout", 700, 2800, "Outlaws living inside an enormous beaver lodge. The beavers charge rent.", "outlaw_hideout clearable"),
    ("mill", "Hush Falls Mill", 2650, 2450, "Water mill at the lake outlet. Sign: SAWING IN PROGRESS, PLEASE WHISPER.", "shop sound_beacon"),
    ("ruin", "The First Splinter", 2000, 3250, "Burned remains of the original town. Cause of fire: someone yelled TIMBER indoors.", "loot"),
    ("grave", "Grave of Unlucky Lars", 3250, 2500, "Here lies Lars. His last words: 'Which way will it fall?'", "grave lore"),
    ("shrine", "Stump of Contemplation", 1500, 2600, "A stump wide enough to dance on, with a tiny altar. Offerings: mostly pinecones.", "shrine"),
    ("fishing_spot", "Lake Hush North Shore", 2200, 1800, "Cold, clear and deep. Trout bite best when nobody speaks.", "fishing"),
    ("fishing_spot", "Shavings Rapids Pool", 3700, 3550, "Log-drive pool under the rapids, full of bruised but determined trout.", "fishing legendary_fish:the_hushed_one"),
    ("hunting_ground", "Elk Parlour", 900, 4350, "A sunny glade where elk loaf around like they own the place.", "hunting elk"),
    ("cave", "Bearded Cave", 550, 1600, "Moss hangs from the entrance like a beard. Smells like one too.", "cave loot bear_den"),
    ("lookout", "Fire Lookout Tower No. 3", 650, 3600, "Nos. 1 and 2 are a matter of public record.", "lookout reveal_map climbable"),
    ("homestead", "The Pruitt Place", 1100, 2050, "A tidy cabin, a goat and a man who has not left since 1880.", "homestead shop"),
    ("homestead", "Widow Fennimore's Cabin", 3500, 1300, "Pie on the sill. Shotgun behind the pie.", "homestead"),
    ("camp_site", "Loggers' Rest", 2650, 4600, "Abandoned skid-road camp with a cookstove that still works.", "camp"),
    ("wreck", "The Runaway Flume", 3950, 4100, "A log flume that ends abruptly in midair, 12 m up.", "oddity climbable"),
    ("oddity", "The Upside-Down Tree", 1800, 700, "Someone replanted it the wrong way up. It's thriving.", "oddity"),
    ("oddity", "The Treetop Locomotive", 900, 3000, "A logging engine wedged 30 m up a giant whisperpine. No track. No explanation.", "secret oddity climbable"),
    ("stranger", "The Whispering Surveyor", 2300, 3600, "A surveyor who measures everything twice and says it once, very softly.", "stranger"),
    ("ambush_site", "Snag Bend", 3150, 3350, "Where the Shavings Trail squeezes between a boulder and the river.", "ambush road"),
    ("treasure", "Lumber Baron's Strongbox", 600, 4750, "Buried under a stump with a brass plaque reading NOT HERE.", "treasure"),
    ("mill", "Charcoal Kilns", 2950, 4800, "Six beehive kilns smoking like gossips.", "sound_beacon cover"),
    ("viewpoint", "Whisperpine Ridge Saddle", 350, 3000, "On a clear day you can see the Hollerhorns. On a foggy day you can see fog.", "lookout reveal_map"),
    ("homestead", "Fern Hollow", 3900, 2400, "Moss-roofed cabin of a botanist who names ferns after creditors.", "homestead"),
    ("oddity", "Biggest Pinecone in the Territory", 1250, 3850, "Two metres tall, under guard by a very small dog.", "oddity"),
    ("hunting_ground", "Grouse Grove", 2200, 1150, "Grouse explode from underfoot here, to the delight of no horse ever.", "hunting birds"),
    ("stranger", "The Ghost Logger", 400, 1000, "A logger who swears he is not a ghost. Walks through one tree to prove it.", "stranger night_only"),
    # ---------------- Hollerhorn Mountains ----------------
    ("viewpoint", "Summit of Mount Insufferable", 6600, 550, "1,398 m. A brass plaque lists everyone who got here first.", "summit lookout reveal_map"),
    ("cave", "Chilblain Ice Cave", 7700, 950, "Blue ice cave above the tarn. Things are frozen in the walls; some of them wave.", "cave cave_system:chilblain_ice_cave"),
    ("mine", "The Bottomless Shaft", 8950, 1500, "Measured at 40 m. The name was retained for marketing.", "mine interior"),
    ("mine", "Lucky Strike Seven", 9300, 1950, "Strikes one through six were not lucky.", "mine interior"),
    ("mine", "Mother Lode? Mine", 8250, 1700, "The question mark is legally required.", "mine interior"),
    ("mine", "Thin Air Silver Works", 10150, 1000, "Silver mine at 900 m. Miners take breaks to remember how breathing works.", "mine interior"),
    ("mine", "Grubstake Diggings", 5500, 2050, "Placer workings on Grubstake Ridge. Someone still pans here out of spite.", "mine"),
    ("ruin", "Old Avalanche Camp", 6200, 1300, "A mining camp that was moved downhill in one afternoon.", "ruin loot"),
    ("hideout", "Snowed-In Lodge", 11200, 1400, "A hunting lodge where a gang has been 'waiting out the winter' since 1889.", "outlaw_hideout clearable"),
    ("wild_horse_range", "High Meadow Range", 12000, 1900, "Shaggy mountain ponies on alpine meadows. Sure-footed and smug about it.", "wild_horses breed:mountain_pony herd_size:4-6"),
    ("legendary_animal", "The Abominable Goat", 7000, 750, "A legendary mountain goat. Has headbutted a locomotive and won.", "legendary hunt boss"),
    ("lookout", "Pickaxe Gulch Lookout", 8300, 1300, "A tin hut on a crag where a boy rings a bell when the assayer is coming.", "lookout reveal_map"),
    ("grave", "Miner's Rest Cemetery", 8850, 2050, "Headstones carved with each miner's last assay result.", "grave lore"),
    ("shrine", "Lamp Shrine", 9100, 1300, "Miners leave lamps lit for the ones still down there. Also for luck.", "shrine"),
    ("camp_site", "Timberline Camp", 5000, 1950, "Sheltered bench at the treeline with firewood and a view.", "gang_camp_candidate"),
    ("camp_site", "Goat Ledge Camp", 12800, 1700, "Broad ledge reachable by one path. Goats object.", "gang_camp_candidate defensible"),
    ("stranger", "The Hermit of Hollerhorn", 4500, 1200, "Left society in 1871 and wants to tell you about it at length.", "stranger"),
    ("oddity", "The Frozen Prospector", 6900, 1100, "Thaws every July and asks what year it is.", "oddity seasonal"),
    ("wreck", "Runaway Ore Cart", 9550, 1650, "Derailed from the incline, still full of ore and one surprised marmot.", "loot"),
    ("fishing_spot", "Chilblain Tarn", 7450, 1150, "Alpine tarn, lake trout as long as your leg.", "fishing legendary_fish:old_glacier"),
    ("hunting_ground", "Bighorn Benches", 11800, 1100, "Rams head-butting on cliff benches at dawn.", "hunting bighorn"),
    ("hunting_ground", "Marmot Meadows", 4700, 2200, "Marmots whistle warnings at everything, including other marmots.", "hunting small_game"),
    ("viewpoint", "Mount Overbearing Shoulder", 10500, 1300, "Look down on Pickaxe, Thin Air and, morally, everyone.", "lookout reveal_map"),
    ("viewpoint", "Mount Probably", 12500, 800, "The summit has never been confirmed.", "summit lookout"),
    ("treasure", "Claim Jumper's Cache", 5900, 2300, "A cache under a cairn of three stones and a fourth, smugger stone.", "treasure"),
    ("ambush_site", "Dead Man's Switchback", 8330, 2760, "The P.&P. reverses up the Switchback zigzag at walking pace. Robbers love walking pace.", "ambush train_robbery rail"),
    ("stranger", "The Assayer Who Licks Rocks", 9000, 2200, "He is usually right. You do not want to know how.", "stranger"),
    ("ruin", "Fort Shiver", 13300, 1500, "Abandoned army post. The garrison's note: GONE SOMEWHERE WARMER.", "ruin fort loot"),
    ("mill", "Stamp Mill No. 2", 8950, 2300, "Deafening. Workers communicate by interpretive dance.", "sound_beacon cover"),
    ("cave", "Echo Chamber Cave", 4250, 1800, "Whisper inside and it whispers back, slightly ruder.", "cave"),
    ("shrine", "Cairn of Lost Mules", 10800, 2200, "Every mule lost on the pass gets a stone. It is a large cairn.", "shrine lore"),
    ("homestead", "Goatherd's Hut", 6400, 2400, "The goatherd is fine. The goats run the place.", "homestead"),
    ("oddity", "The Ceiling House", 9400, 2150, "A miner's shack with every stick of furniture nailed to the ceiling. He 'got tired of floors'.", "secret oddity"),
    ("oddity", "The Answering Cliff", 5300, 1300, "Shout at it and it echoes three times, then replies 'WHO ASKED?'", "secret oddity"),
    ("rail_feature", "Avalanche Sheds", 8500, 2300, "Timber snowsheds over the P.&P. Their roofs are walkable, and robbers know it.", "rail train_robbery"),
    # ---------------- Buttermilk Valley ----------------
    ("ranch", "Clover & Sons Horse Farm", 5400, 3700, "Rich bottomland paddocks. The sons left. The clover stayed.", "ownable_ranch horse_breeding paddocks:4"),
    ("homestead", "Gooseberry Farm", 5100, 4400, "Goose-guarded. Bring bread or regret.", "homestead"),
    ("mill", "Churnwood Creamery", 7300, 4550, "Butter churned by water power and, on Sundays, by the Reverend.", "shop"),
    ("mill", "Old Buttermilk Grist Mill", 6900, 3350, "Water-wheel mill on the Dawdle. Inside: gears big enough to hide a gang.", "outlaw_hideout clearable interior"),
    ("homestead", "Peach Cobbler Orchards", 7600, 4250, "Rows of peach trees and a farmer who counts them twice a day.", "homestead orchard"),
    ("wild_horse_range", "Runaway Carriage Horse Range", 9350, 3650, "Escaped carriage horses from the estates. They still trot in step.", "wild_horses breed:hackney breed:standardbred herd_size:4-7"),
    ("viewpoint", "Harrowgate Knoll Folly", 7950, 3150, "A Greek temple built new and already ruined, on purpose.", "lookout reveal_map"),
    ("grave", "Harrowgate Family Mausoleum", 8550, 3650, "Three generations of Harrowgates and one empty plot with a very pointed inscription.", "grave lore cover_trigger"),
    ("shrine", "The Wishing Churn", 6200, 4300, "Drop a coin in, turn the handle, receive butter.", "shrine"),
    ("fishing_spot", "Churn Lake Jetty", 7550, 4430, "Perch, pike and a swan that steals bait.", "fishing"),
    ("fishing_spot", "Dawdle Bend", 7000, 3150, "Slow brown water, slow fat catfish.", "fishing legendary_fish:the_magistrate"),
    ("hunting_ground", "Pheasant Preserve (Private)", 9000, 3500, "Posted: NO HUNTING. Posted underneath: EXCEPT BY US.", "hunting birds trespass"),
    ("camp_site", "Haystack Hollow Camp", 4700, 3300, "Hidden among haystacks big enough to hide wagons.", "gang_camp_candidate"),
    ("oddity", "The Prize-Winning Pumpkin", 6300, 3500, "Three tons. It has a fence, a name (Gerald) and a lawyer.", "oddity"),
    ("stranger", "The Etiquette Tutor", 8850, 4000, "Teaches farmhands which fork to use. Eyes you suspiciously when you already know.", "stranger cover_trigger"),
    ("ruin", "Pemberton Folly", 4600, 4800, "Half-built mansion abandoned when the owner learned what 'mortgage' meant.", "ruin loot"),
    ("treasure", "The Butler's Silver", 9500, 4600, "A dismissed butler buried the spoons. All of them.", "treasure"),
    ("ambush_site", "Hedge Maze", 8500, 3200, "The estate hedge maze. People go in. Some come out with their hats.", "ambush"),
    ("homestead", "Widow Applegate's Orchard", 5800, 3300, "Apples, cider and a widow who won't sell to anyone named Harrowgate.", "homestead shop cover_trigger"),
    ("bridge", "Old Stone Bridge", 7150, 4050, "Three-arch stone bridge, 1851. Trolls not included.", "bridge"),
    ("lookout", "Grain Silo Lookout", 5300, 4900, "Climb the silo for the whole valley and a lot of pigeons.", "lookout reveal_map climbable"),
    ("homestead", "The Quigley Dairy", 8200, 4750, "Forty cows, each with a name and a grudge.", "homestead"),
    ("wreck", "Overturned Hay Wagon", 6000, 4700, "The horse is fine. The hay is everywhere.", "loot"),
    ("legendary_animal", "Duchess of Churn Lake", 7800, 4900, "A legendary swan. Has broken two arms and a parasol.", "legendary hunt"),
    ("oddity", "The Napkin Swan Oak", 5700, 3900, "A lone oak hung with forty folded napkin swans. You know how to fold them. That is the problem.", "secret oddity cover_trigger"),
    # ---------------- Big Lonesome ----------------
    ("ranch", "Back Forty Ranch", 4500, 6250, "Forty acres in the back. The front is somebody else's problem.", "ownable_ranch horse_breeding paddocks:5"),
    ("ranch", "Wide Open Ranch", 9300, 6800, "So wide and open you can watch your horse run away for three days.", "ownable_ranch horse_breeding paddocks:6"),
    ("ranch", "Double Negative Ranch", 6300, 7650, "Brand: two crossed-out Ns. Nobody isn't confused.", "ranch shop"),
    ("ranch", "Lazy Eight Ranch", 8000, 6300, "Hands sleep in shifts. All shifts.", "ranch"),
    ("homestead", "Sodbuster Sod House", 4800, 5650, "A house made of dirt, kept immaculately clean.", "homestead"),
    ("homestead", "The Hapless Homestead", 6900, 8100, "Every misfortune in one farm: locusts, hail, and a cousin.", "homestead"),
    ("homestead", "Prairie Dog Cabin", 9600, 6250, "Built in the middle of a prairie dog town. The dogs won.", "homestead"),
    ("wild_horse_range", "Lonesome Mustang Range", 6250, 7100, "The biggest wild herd in the Territory, 10-14 mustangs.", "wild_horses breed:mustang herd_size:10-14"),
    ("wild_horse_range", "Thumb Meadows Range", 7600, 6500, "Quarter-type sprinters that race trains along the main line for fun.", "wild_horses breed:quarter_horse herd_size:6-9"),
    ("legendary_animal", "Big Brenda", 8400, 7800, "A legendary bison cow who has derailed two cattle trains and one marriage.", "legendary hunt boss"),
    ("camp_site", "Cottonwood Draw Camp", 4400, 7900, "Hidden in a creek draw under cottonwoods. Water, shade, three exits.", "gang_camp_candidate water"),
    ("camp_site", "Thumb Shadow Camp", 7250, 6250, "In the lee of the Lonesome Thumb. Lookout on the butte, all-round view.", "gang_camp_candidate defensible"),
    ("viewpoint", "The Lonesome Thumb", 7000, 6400, "A lone butte sticking up from the prairie like it's hitching a ride.", "landmark lookout reveal_map climbable"),
    ("hunting_ground", "Pronghorn Flats", 5700, 5650, "Fastest animals on the prairie. Your horse takes it personally.", "hunting pronghorn"),
    ("hunting_ground", "Prairie Chicken Leks", 9000, 7300, "At dawn the males dance and boom. Judges score them.", "hunting birds dawn"),
    ("fishing_spot", "Thistledown Creek Hole", 4950, 7300, "Catfish under a cutbank. Bring stink bait and no friends.", "fishing"),
    ("fishing_spot", "Middling Ford", 8150, 6150, "The Dawdle's shallowest crossing. Fish here or fall in here.", "fishing ford"),
    ("grave", "Boot Hill, Adequate", 6050, 6050, "Adequately maintained.", "grave lore"),
    ("grave", "Lone Grave of 'Probably Fine' Pete", 6600, 7950, "His last words: 'It's probably fine.'", "grave lore"),
    ("shrine", "Cattle Skull Cairn", 8700, 8200, "Drovers add a skull for luck. The skulls have opinions.", "shrine"),
    ("ruin", "Fort Unnecessary", 4250, 5850, "Built to defend the prairie from a threat no one could name.", "ruin fort loot"),
    ("ruin", "Burned Wagon Circle", 7900, 7450, "A wagon train that circled the wrong way.", "ruin loot"),
    ("wreck", "Derailed Cattle Car", 6800, 6750, "Overturned stock car beside the main line. The cattle are now free-range.", "loot rail"),
    ("oddity", "Giant Tumbleweed", 5300, 8100, "Fourteen metres wide. Moves when nobody's looking.", "oddity"),
    ("oddity", "The Signpost to Everywhere", 6400, 6100, "Every arm says 'Adequate, 1 mi'. Even the one pointing at Adequate.", "oddity"),
    ("oddity", "The Five-Ace Table", 8300, 6950, "A card table in the grass, mid-game of solitaire, with five aces in play.", "secret oddity"),
    ("stranger", "The Lonely Cowpoke", 5100, 5950, "Has been lonely so long he has started narrating himself.", "stranger"),
    ("stranger", "Salesman of Wind", 8600, 7100, "Sells bottled prairie wind to city folk. Business is breezy.", "stranger"),
    ("ambush_site", "Dry Wash Cut", 6650, 6700, "A cutting, a curve and no witnesses: prime train-robbing country on the H.T. main.", "ambush train_robbery rail"),
    ("ambush_site", "Stagecoach Bend", 7400, 7300, "The Pike dips into a gully here. So do bandits.", "ambush road stagecoach"),
    ("treasure", "Cattle Baron's Buried Payroll", 9800, 6850, "Three months of wages buried by a baron who preferred not to pay them.", "treasure"),
    ("hideout", "Back of Beyond Line Shack", 9600, 8350, "A rustlers' line shack in the breaks. The brand-changing irons are still warm.", "outlaw_hideout clearable"),
    ("mill", "Windmill Farm", 6000, 5450, "The windmill pumps water for exactly one very spoiled cow.", "sound_beacon"),
    ("camp_site", "Cattle Drive Bedground", 8600, 5700, "Where the drives bed down. Bring a harmonica or don't come.", "camp"),
    ("lookout", "Rimrock Lookout", 4100, 7650, "Sandstone rim on the edge of the Scorch, overlooking the whole prairie.", "lookout reveal_map"),
    ("homestead", "Picket Fence Farm", 6100, 5850, "The only picket fence for 20 km. They polish it.", "homestead"),
    ("homestead", "Hog Heaven Farm", 7100, 7950, "It is. For the hogs.", "homestead"),
    ("bridge", "Thistledown Footbridge", 5300, 7000, "Plank footbridge. Ninety per cent planks.", "bridge"),
    ("oddity", "The 1879 Convention Float", 6000, 8450, "A parade float from an earlier Railway Convention, 'RAILS FOREVER!', ditched in a gully. A wax baron still waves.", "secret oddity lore"),
    ("rail_feature", "Neck-and-Neck Curve", 7600, 6950, "A long reverse curve where the Pike runs 40 m from the H.T. main. Best horse-alongside-train stretch.", "rail train_robbery chase"),
    ("rail_feature", "Rattletrap Trestle", 4700, 6280, "Timber trestle over a dry wash. Horses can ride the wash beneath it.", "rail train_robbery"),
    # ---------------- Hickory Hollows ----------------
    ("mine", "Black Jack Coal Mine No. 1", 10700, 4850, "Drift mine with coal cars and a canary on salary.", "mine interior"),
    ("mine", "Hollow Point Drift", 10250, 5300, "Named for its shape. The ammunition joke came later.", "mine interior"),
    ("mine", "Seam Seventeen", 11000, 3700, "Seams one to sixteen are on fire. Gently.", "mine interior"),
    ("hideout", "The Still", 13000, 5000, "A moonshine operation so big it has a night shift.", "outlaw_hideout clearable"),
    ("hideout", "Possum Hole Hideout", 12100, 3050, "A hideout dug into a hillside. The door is a possum painted on a plank.", "outlaw_hideout clearable"),
    ("camp_site", "Hickory Knob Camp", 12000, 6200, "Flat knob with a spring and the best squirrel hunting in the Territory.", "gang_camp_candidate water"),
    ("camp_site", "Laurel Thicket Camp", 10300, 3600, "Inside a laurel thicket. Getting in takes a minute. So does getting found.", "gang_camp_candidate hidden"),
    ("ranch", "Hollow Tree Stables", 11300, 6800, "Horse barn built around a living hickory. The tree has opinions.", "ownable_ranch horse_breeding paddocks:3"),
    ("wild_horse_range", "Ridge Runner Range", 12700, 5900, "Small sure-footed hill ponies. They climb like goats and gossip like aunts.", "wild_horses breed:hill_pony herd_size:4-6"),
    ("legendary_animal", "Big Hamhock", 10600, 6100, "A legendary boar the size of a stove. Smells worse.", "legendary hunt boss"),
    ("cave", "Moonshine Cave", 12500, 4950, "Limestone cave where the good batch is aged. Guarded by the bad batch.", "cave cave_system:moonshine_cave"),
    ("cave", "Soot Bat Cave", 10900, 4150, "Old working broken into a natural cave. Bats, guano, black powder makings.", "cave"),
    ("grave", "Feud Cemetery", 12900, 4250, "Every stone reads 'Shot by a Cousin'. They are all Cousins.", "grave lore"),
    ("shrine", "Granny's Remedy Tree", 11900, 5300, "A tree hung with bottles. Cures nothing, flavours everything.", "shrine"),
    ("ruin", "Burned Covered Bridge", 11250, 5550, "Burned during a feud over whose turn it was to fix the roof.", "ruin"),
    ("bridge", "Kissing Bridge", 11500, 4900, "Covered bridge on Holler Creek. Courting couples and revenue agents share the bench.", "bridge"),
    ("viewpoint", "Tanbark Knob", 11000, 3050, "The highest point of Tanbark Ridge; you can see six stills smoking.", "lookout reveal_map"),
    ("viewpoint", "Hickory Bluffs", 13250, 5700, "Sheer bluffs over the Gulf of Ennui. Wind tries to take your hat; often succeeds.", "lookout reveal_map"),
    ("fishing_spot", "Catfish Pool", 11050, 6500, "Holler Creek's deepest hole, where whiskered things wait.", "fishing legendary_fish:old_reverend"),
    ("fishing_spot", "Bluff Cove", 13300, 6450, "Rock cove under the bluffs. Sea bass and the occasional boot.", "fishing"),
    ("hunting_ground", "Squirrel Heights", 12300, 4400, "So many squirrels the trees look upholstered.", "hunting small_game"),
    ("hunting_ground", "Turkey Ridge", 10300, 6700, "Gobblers answer gunshots. Rude, but useful.", "hunting turkey"),
    ("homestead", "Uncle Cousin's Cabin", 13600, 4200, "He is everybody's uncle and nobody is sure how.", "homestead shop"),
    ("homestead", "The Sprawling Shack", 11800, 3400, "Twelve additions, no plan, one door.", "homestead"),
    ("wreck", "Exploded Still", 12700, 3600, "Investigators ruled it 'an ambitious batch'.", "loot"),
    ("oddity", "Banjo Tree", 11700, 6000, "Wind through its hollow branches plays three chords. All of them.", "oddity sound_beacon"),
    ("stranger", "The Revenuer in a Fake Beard", 11000, 5600, "Fools nobody. Everybody plays along.", "stranger"),
    ("ambush_site", "Coal Grade Ambush", 11100, 5700, "Loaded coal trains crawl up Holler Creek at a jogging pace.", "ambush train_robbery rail"),
    ("treasure", "Moonshiner's Jar Cache", 13100, 5250, "Forty jars buried in a hollow. Three are money.", "treasure"),
    ("mill", "Hollows Tannery", 10800, 7000, "Smell it two hills away. That is the sound beacon.", "shop sound_beacon"),
    ("lookout", "Fire Tower on Moonshine Ridge", 12650, 4300, "Used to spot fires. Now spots revenuers.", "lookout reveal_map climbable"),
    ("homestead", "Kinfolk Corners", 13000, 6900, "Four cabins facing inward. Nobody looks out.", "homestead"),
    ("hideout", "Tide Door Cave", 13450, 5300, "Smugglers' sea cave under the bluffs; dry for two hours either side of low tide.", "outlaw_hideout cave tide_timed"),
    ("wreck", "The Ballroom Wreck", 13350, 6750, "An excursion steamer on the rocks, her saloon deck still set for a dance.", "secret wreck loot"),
    # ---------------- The Gilded Delta ----------------
    ("ranch", "Delta Downs Stud", 10100, 9000, "Thoroughbred stud with a racing oval and a resident disgraced jockey.", "ownable_ranch horse_breeding racetrack paddocks:6"),
    ("wild_horse_range", "Barrier Isle Ponies", 11950, 10850, "Salt-marsh ponies that swim between islands and steal picnics.", "wild_horses breed:marsh_pony herd_size:5-8"),
    ("legendary_animal", "Lord Gulliver", 12450, 10350, "A legendary pelican. Has swallowed a sheriff's badge, a pocket watch and a small dog (returned).", "legendary hunt"),
    ("lookout", "Pinkie Point Light", 12850, 7350, "Small light on the headland, kept by a man who speaks only in nautical terms.", "lookout reveal_map"),
    ("shrine", "Sailors' Chapel of Calm Seas", 12400, 10700, "Model ships hang from the rafters. One is a bathtub.", "shrine"),
    ("wreck", "Paddle Steamer Inevitable", 10750, 10600, "Ran aground on a West Pass sandbar on her maiden voyage. As named.", "wreck loot"),
    ("wreck", "Yacht 'Mine, Actually'", 12750, 8150, "A millionaire's sunken yacht in the shallows. The champagne survived.", "wreck loot dive"),
    ("hunting_ground", "Duck Blinds", 10300, 10600, "Rows of blinds built by bankers who never shoot anything.", "hunting birds"),
    ("fishing_spot", "Oyster Beds", 12100, 10800, "Oysters, redfish and the odd pearl.", "fishing legendary_fish:the_pearl_king"),
    ("camp_site", "Reed Island Camp", 11200, 10800, "Dry island in the reeds reachable on horseback at low water.", "gang_camp_candidate"),
    ("hideout", "Smugglers' Boathouse", 10400, 9800, "A boathouse that is mostly secret compartments.", "outlaw_hideout clearable"),
    ("ruin", "Old Toll House", 10650, 8350, "Toll house from when the Pike was a private road. The collector is still owed.", "ruin"),
    ("mill", "Delta Rice Mill", 10900, 10900, "Steam rice mill; the whistle sounds at noon and at random.", "sound_beacon"),
    ("oddity", "Millionaires' Bathing Machines", 12750, 7800, "Wheeled changing huts on the beach. One contains a duke.", "oddity"),
    ("grave", "Potter's Field", 10700, 8050, "Wooden markers, wildflowers, and a chess game cut into one stone.", "grave"),
    ("viewpoint", "Terminus Heights Overlook", 12300, 8300, "The best view of the skyline, and of the servants' quarters.", "lookout reveal_map"),
    ("stranger", "The Tycoon's Lost Valet", 12600, 8900, "Lost his employer at the Exposition. Asks if you have seen a top hat with a man under it.", "stranger cover_trigger"),
    ("ambush_site", "Toll Road Ambush", 10000, 8050, "Bandits collect their own toll where the Pike meets the river.", "ambush road"),
    ("treasure", "Embezzler's Buried Account", 11000, 8150, "A bank teller's savings plan, buried under a magnolia.", "treasure"),
    ("camp_site", "Fisherman's Spit", 12300, 11000, "Sand spit with a driftwood shelter.", "camp"),
    ("homestead", "Muskrat Farm", 10500, 10200, "Farms muskrats. Do not ask what for.", "homestead"),
    ("fort", "Fort Exorbitant", 12880, 8600, "Coastal battery guarding the bay, mostly from dignitaries' yachts.", "fort"),
    ("oddity", "Crab Court", 11550, 10900, "Crabs arranged as a jury around a tiny gavel on a marsh islet. Court is in session.", "secret oddity"),
    ("oddity", "Bathtub Islet", 11750, 11000, "A clawfoot tub alone on a reed islet, monogrammed 'C.P.H. IV'.", "secret oddity cover_trigger"),
    ("oddity", "Bottle Post No. 1", 12700, 7900, "A message in a bottle that leads to another bottle. Five bottles later, a letter worth reading.", "secret chain:bottle_post"),
    ("rail_feature", "Boxcar Chess", 10250, 8550, "Rusted boxcars on a scrap siding laid out as a chessboard, one game unfinished.", "secret rail"),
    # ---------------- Mudcat Bayou ----------------
    ("hideout", "Gator Bait Hideout", 8300, 9650, "A houseboat in a cypress maze. The gators are on retainer.", "outlaw_hideout clearable boat"),
    ("hideout", "The Sunk Showboat", 6800, 10800, "A half-sunk showboat; the outlaws live on the upper deck and the stage.", "outlaw_hideout clearable"),
    ("camp_site", "Cypress Knee Camp", 7000, 9600, "Dry hummock among cypress knees. Mosquitoes provided.", "gang_camp_candidate"),
    ("camp_site", "Moss-Curtain Camp", 5300, 10600, "Hidden behind hanging moss curtains so thick you can lean on them.", "gang_camp_candidate hidden"),
    ("wild_horse_range", "Marsh Pony Range", 8900, 11000, "Swamp ponies with no mud slowdown and no manners.", "wild_horses breed:marsh_tacky herd_size:4-6"),
    ("legendary_animal", "Old Lady Snapjaw", 6400, 10700, "A seven-metre alligator who has eaten two boats and the instructions for a third.", "legendary hunt boss"),
    ("fishing_spot", "Lake Murk Deep", 6000, 9800, "Gar, bowfin and things nobody has named yet.", "fishing legendary_fish:the_murk_monarch"),
    ("fishing_spot", "Crawfish Flats", 8100, 10650, "Shallow flats crawling with supper.", "fishing"),
    ("fishing_spot", "Catfish Throne", 9600, 10050, "A sunk armchair on the bayou bed where the biggest catfish sits.", "fishing"),
    ("hunting_ground", "Heron Rookery", 5000, 10250, "Hundreds of herons. Very judgemental.", "hunting birds"),
    ("hunting_ground", "Gator Wallow", 7300, 11100, "Where the gators sun themselves. Hunt carefully or be hunted carelessly.", "hunting gator"),
    ("shrine", "Lantern Tree", 7900, 9900, "A cypress strung with lanterns. Light one and the frogs go quiet.", "shrine"),
    ("grave", "Floating Cemetery", 8600, 10200, "Graves on rafts. Visiting hours depend on the tide.", "grave lore"),
    ("ruin", "Drowned Ferry Landing", 5600, 10300, "A landing whose river moved away in 1872.", "ruin"),
    ("wreck", "Sunk Steam Dredge Determined", 9900, 10650, "Dredged until it dredged itself.", "wreck loot"),
    ("oddity", "Swamp Gas Lights", 6250, 9250, "Blue lights dancing over the water at night. They follow lanterns.", "oddity night_only"),
    ("oddity", "The Sunk Bandstand", 7300, 9950, "A bandstand up to its railings in water. At full moon, gator eyes keep time.", "secret oddity night_only"),
    ("stranger", "The Gator Dentist", 8800, 10350, "Has all his fingers. Will not explain how.", "stranger"),
    ("ambush_site", "Trestle Fourteen", 8200, 10450, "The S.S.&P. crawls across a low pile trestle here. Canoes can follow; horses can't.", "ambush train_robbery rail"),
    ("treasure", "Riverboat Gambler's Lockbox", 9300, 9800, "Sunk with the gambler, who still owes everyone.", "treasure dive"),
    ("homestead", "Mama Thibodeaux's Stilt House", 6600, 9400, "Gumbo, gossip and a shotgun called Sugar.", "homestead shop"),
    ("homestead", "Frog Farm", 5600, 10000, "Ten thousand frogs, one deafened farmer.", "homestead"),
    ("mill", "Cypress Shingle Mill", 9500, 9500, "Steam mill splitting cypress shingles. Whistle carries for kilometres.", "sound_beacon"),
    ("lookout", "Heron Tower", 7700, 11000, "An old survey tower above the saltmarsh.", "lookout reveal_map climbable"),
    ("bridge", "Rickety Footbridge", 5900, 9700, "A rope bridge older than everyone's grandmother.", "bridge"),
    ("oddity", "Gator in a Top Hat", 7200, 10600, "Escaped from a travelling show. Still in costume. Still in character.", "oddity"),
    ("homestead", "Trapper's Raft", 8400, 11100, "A trapper who lives on a raft and visits land only to complain about it.", "homestead"),
    ("camp_site", "Moonlit Pirogue Camp", 9800, 9300, "A boat camp on a shell mound.", "camp"),
    ("rail_feature", "Spite Swing Bridge", 10950, 10050, "S.S.&P. swing bridge over West Pass. Opens for steamboats on a timer, stopping trains dead.", "rail train_robbery"),
    # ---------------- The Scorch ----------------
    ("cave", "Bellyrumble Caverns (Canyon Mouth)", 2000, 7900, "Main entrance of the Territory's largest cave system, in the wall of Mild Peril Canyon.", "cave cave_system:bellyrumble_caverns story_setpiece"),
    ("cave", "Bellyrumble Caverns (Skylight)", 1750, 7550, "A hole in the plateau; a rope drops 40 m into the Cathedral Chamber.", "cave cave_system:bellyrumble_caverns"),
    ("cave", "Bellyrumble Caverns (River Exit)", 2500, 8450, "Where the underground stream rejoins the Sulk. Swim out, or don't.", "cave cave_system:bellyrumble_caverns"),
    ("hideout", "Hole in the Anvil", 3300, 7650, "A hideout inside The Anvil, through a crack only skinny outlaws fit.", "outlaw_hideout clearable"),
    ("hideout", "Curtain Cave", 2650, 9050, "A ledge cave behind Peril Falls. The water curtain hides the lamps.", "outlaw_hideout cave"),
    ("hideout", "The Wagon Fort", 1500, 9850, "A ring of grounded wagons on the edge of the flats, fortified, shimmering in the heat.", "outlaw_hideout clearable"),
    ("camp_site", "Ocotillo Camp", 3800, 8600, "Camp in an ocotillo grove; the fence builds itself.", "gang_camp_candidate"),
    ("camp_site", "Dust Devil Camp", 1300, 11500, "Sheltered by a rock fin from the afternoon winds.", "gang_camp_candidate"),
    ("wild_horse_range", "Sulky Flats Mustang Range", 1300, 9700, "Pale desert mustangs on the playa edge, heat-shy and fast.", "wild_horses breed:mustang breed:arabian herd_size:4-6"),
    ("wild_horse_range", "Bluster Bench Range", 3600, 6950, "Dun mustangs on the bench below Fort Bluster. The cavalry has given up.", "wild_horses breed:mustang herd_size:6-8"),
    ("ranch", "Dry Creek Horse Ranch", 2000, 6250, "Beside the only reliable spring in thirty miles. Water rights included. Mostly.", "ownable_ranch horse_breeding paddocks:4"),
    ("legendary_animal", "Sir Rattlesworth", 1800, 8800, "A legendary rattlesnake as thick as a fence post. Rattles in Morse.", "legendary hunt"),
    ("mine", "Sulfur Pit", 2600, 10750, "Smells exactly like the spa's brochure promised.", "mine"),
    ("mine", "Turquoise Diggings", 500, 8250, "Shallow turquoise mine, lovingly abandoned.", "mine"),
    ("mine", "Salt Scrape Works", 1600, 11000, "Salt scraped from the flats and stacked like sugar loaves.", "mine shop"),
    ("ruin", "The Grand Bath Pavilion", 3350, 10400, "Once the jewel of Last Resort. Now a very large sandbox.", "ruin loot"),
    ("ruin", "Burnt Stage Station", 2200, 9200, "The stage line stopped here until the station stopped existing.", "ruin"),
    ("ruin", "Formerly", 600, 7400, "A ghost town (pop. formerly). The church bell tower is a sniper's dream.", "ruin ghost_town outlaw_hideout"),
    ("grave", "Boot Hill of Last Resort", 3300, 10000, "Every headstone: 'He came for the waters.'", "grave lore"),
    ("grave", "Lonely Cross at Thirst Point", 700, 7600, "A cross, a canteen, and the canteen is empty.", "grave"),
    ("shrine", "Roadside Saint of Shade", 2700, 6900, "A niche with a candle and a hat. The hat is the miracle.", "shrine"),
    ("oddity", "The Petrified Stagecoach", 1500, 8300, "Turned to stone, passengers included. One is still waiting for a refund.", "oddity"),
    ("viewpoint", "The Yawn", 3800, 8150, "A natural rock arch, wide open, looking bored.", "landmark lookout"),
    ("oddity", "Mirage Saloon", 1050, 10300, "A saloon visible only from a distance. Approach and it becomes a cactus.", "oddity heat_shimmer"),
    ("oddity", "The Mirage Mansion", 2300, 10500, "At noon in summer a shimmering copy of Harrowgate Hall hangs over the salt. Only one rider recognises it.", "secret oddity cover_trigger heat_shimmer"),
    ("oddity", "Telegraph to Nowhere", 1700, 10150, "A lone pole in the salt with a live key. Tap seven times and it replies: STOP TAPPING. STOP.", "secret oddity"),
    ("oddity", "Thunder-Lizard Bones", 600, 7150, "A fossil skeleton. A professor at the Exposition wants it; so does a dog.", "oddity collectible"),
    ("oddity", "Tea for None", 3900, 8000, "On top of unclimbable Pulpit Butte: a lace tablecloth, a warm teapot and a note, 'You're late.'", "secret oddity"),
    ("oddity", "The Impossible Pantry", 2350, 8700, "Deep in a dead-end side slot: a fully stocked pantry and a fresh scone.", "secret oddity"),
    ("treasure", "Jar of Spares", 2550, 8950, "A slot-canyon nook with thirty-one gold teeth in a jar labelled SPARES.", "treasure secret"),
    ("oddity", "The Shadow Clock", 1300, 6350, "A ring of standing stones. The sunset shadow points to a different hideout each in-game week.", "secret oddity"),
    ("wreck", "Crashed Balloon Ambition", 2100, 11000, "A gas balloon down on the flats, basket full of champagne and regrets.", "wreck loot"),
    ("wreck", "Prairie Schooner Graveyard", 3500, 9500, "A dozen wagons that turned back too late.", "wreck loot"),
    ("viewpoint", "Top of Old Sourpuss Mesa", 1100, 6750, "Flat top, sheer sides, the whole west at your feet.", "landmark lookout reveal_map"),
    ("viewpoint", "Peril Falls", 2600, 9000, "Where the Sulk drops 35 m out of the canyon in a burst of rainbow.", "landmark"),
    ("viewpoint", "Mild Peril Canyon Rim", 2650, 8000, "Look straight down into the hideout. They are looking back.", "lookout reveal_map"),
    ("lookout", "Heliograph Station", 3300, 7000, "Army mirror station; flashes messages to Fort Bluster, mostly complaints.", "lookout reveal_map"),
    ("hunting_ground", "Javelina Wash", 3800, 10900, "Javelinas in packs. Angry packs.", "hunting"),
    ("hunting_ground", "Quail Brush", 2500, 6750, "Coveys burst from every bush.", "hunting birds"),
    ("fishing_spot", "Sulk River Pool", 1300, 7450, "A deep pool in the canyon. The only fish in the Scorch live here and are insufferable about it.", "fishing legendary_fish:the_last_trout"),
    ("oddity", "Hot Springs of Last Resort", 2900, 10450, "Advertised as restorative. Restores nothing, poaches eggs.", "oddity bathing"),
    ("stranger", "The Prospector Who Is Definitely Not Lost", 900, 8000, "Not lost. Merely somewhere unfamiliar for eleven years.", "stranger"),
    ("stranger", "The Snake Oil Rival", 3200, 10700, "Sells water that cures snake oil.", "stranger"),
    ("ambush_site", "Yonder Gap Cutting", 1150, 5900, "A rock cutting on the H.T. main where the gap is narrowest.", "ambush train_robbery rail"),
    ("ambush_site", "Clinker Gap Ambush", 4300, 10330, "The S.S.&P. slows to a crawl on the climb through the gap.", "ambush train_robbery rail"),
    ("treasure", "Spa Founder's Safe", 3150, 10400, "Locked since the spa went bust. Contains the original brochure, priceless for comedy.", "treasure"),
    ("homestead", "Cactus Farm", 2300, 11450, "Grows cactus. Nobody knows who buys it.", "homestead"),
    ("homestead", "Waterless Homestead", 700, 10450, "A farmer who dug 41 wells. His optimism is unshaken.", "homestead"),
    ("mill", "Wind Pump at Dry Well", 1500, 8100, "Pumps air, enthusiastically.", "sound_beacon"),
    ("rail_feature", "Do Not Pull Lever", 1000, 11150, "On the Parched water tank, a lever painted DO NOT PULL. It soaks you.", "secret rail"),
    # ---------------- fill-ins so no square kilometre of land is dead ----------------
    ("viewpoint", "Whisperpine Crest Cairn", 500, 500, "The north-west corner of the Territory, marked by a cairn and a disappointed surveyor's hat.", "lookout reveal_map"),
    ("hunting_ground", "Owl Hollow", 2500, 500, "Owls in every tree, all of them looking at you.", "hunting night_only"),
    ("homestead", "Old Trapper's Line Cabin", 3500, 550, "A trapline cabin with a guest book. Last entry: 1884.", "homestead shelter"),
    ("viewpoint", "Mount Middling Summit", 4800, 750, "1,080 m. Neither the tallest nor the shortest. Locals are fine with it.", "summit lookout reveal_map"),
    ("oddity", "The Bowler Cornice", 5500, 450, "A snow cornice shaped exactly like a bowler hat. Shoot it and it becomes an avalanche.", "oddity hazard"),
    ("viewpoint", "Mount Fiddlesticks Summit", 8250, 500, "1,330 m. Whoever named it had just dropped something.", "summit lookout"),
    ("mine", "Lost Mule Mine", 9500, 650, "The mule found the silver. The mule is not telling.", "mine interior"),
    ("viewpoint", "Mount Overbearing Summit", 10300, 800, "1,300 m. It looks down on you, literally.", "summit lookout reveal_map"),
    ("hunting_ground", "Bighorn Lambing Ledges", 11500, 600, "High ledges where the bighorn raise lambs and suspicion.", "hunting bighorn"),
    ("viewpoint", "Mount Eventually Summit", 13500, 600, "920 m. You will get there. Eventually.", "summit lookout"),
    ("homestead", "Cold Spring Homestead", 13500, 2500, "A spring so cold the butter keeps itself.", "homestead water"),
    ("oddity", "Laurel Hell", 13500, 3500, "A laurel thicket so dense you need a map. The map is inside.", "oddity maze"),
    ("camp_site", "Tanbark Peelers' Camp", 11600, 2700, "Bark-peelers' camp on the ridge with stacked tanbark for cover.", "camp"),
    ("oddity", "Territory Ends Here (Approx.)", 450, 6450, "A surveyor's marker on the west rim. The 'approx.' was added later.", "oddity lore"),
    ("viewpoint", "Two-Hat Mesa Top", 500, 9800, "A mesa wearing two rock caps. Nobody wears two hats. Except this.", "landmark lookout"),
    ("hunting_ground", "Coyote Den Flats", 500, 11500, "Coyotes by day, louder coyotes by night.", "hunting"),
    ("viewpoint", "Table Manners Mesa", 3300, 11500, "A mesa with a perfectly flat top and an etiquette sign: NO ELBOWS.", "landmark lookout"),
    ("oddity", "The Hoodoo Choir", 4500, 8500, "Eroded hoodoos in the Thistledown Breaks that whistle in a west wind, in harmony.", "oddity sound_beacon"),
    ("viewpoint", "Clinker Cone", 4400, 9500, "A black cinder cone. Climb it to see the sea, the swamp and the Scorch in one turn.", "landmark lookout reveal_map"),
    ("oddity", "Obsidian Field", 4300, 11300, "Black glass in the Clinker Hills; sharp enough to shave with, if you dare.", "oddity harvest"),
    ("camp_site", "Saltmarsh Duck Camp", 5500, 11200, "Hunters' raft camp on the marsh edge.", "camp"),
    ("fishing_spot", "Pelican Spit", 6500, 11200, "Sand spit at the bayou mouth. Redfish, and pelicans who want your redfish.", "fishing"),
    ("viewpoint", "Dawdle Gorge", 7200, 2200, "The Dawdle tumbles out of the Hollerhorns in a narrow gorge below Chilblain Falls.", "landmark lookout"),
    ("oddity", "Confluence Picnic Ground", 7650, 5450, "The Shavings meets the Dawdle. Both pretend not to notice.", "oddity picnic"),
    ("hunting_ground", "Badger Setts", 7500, 8500, "Badgers in the Breaks. They have never lost an argument.", "hunting"),
    ("homestead", "Middling Windbreak", 9500, 5500, "A farm behind a row of poplars planted to stop wind; the wind went round.", "homestead"),
    ("mill", "Holler Mouth Sawpit", 11500, 7400, "Two men, one saw, forty years of disagreement about who pulls.", "sound_beacon"),
]

# Merged region extras: weather probabilities (% of 2-hour blocks), special
# weather, harvestables and one legendary fish per region.
REGION_EXTRAS = {
    "hollerhorn_mountains": {"weather": {"clear": 25, "cloudy": 20, "rain": 5, "storm": 5, "fog": 10, "snow": 30, "special": [5, "blizzard (sight 30 m, cold damage)"]},
                             "harvestables": ["glacier lily", "mountain mint (cold resist)", "wild onion"], "legendary_fish": "old_glacier"},
    "the_whisperpines": {"weather": {"clear": 30, "cloudy": 25, "rain": 25, "storm": 5, "fog": 15, "snow": 0, "special": [0, ""]},
                         "harvestables": ["huckleberry", "chanterelle", "birch sap"], "legendary_fish": "the_hushed_one"},
    "buttermilk_valley": {"weather": {"clear": 45, "cloudy": 25, "rain": 15, "storm": 10, "fog": 5, "snow": 0, "special": [0, ""]},
                          "harvestables": ["apple", "peach", "chamomile (calms horses)", "rosehip"], "legendary_fish": "the_magistrate"},
    "big_lonesome": {"weather": {"clear": 45, "cloudy": 20, "rain": 10, "storm": 10, "fog": 0, "snow": 0, "special": [15, "supercell with 1% tornado event; dust storm in late summer"]},
                     "harvestables": ["purple coneflower (health regen)", "wild sunflower seed (horse treat)", "prairie sage"], "legendary_fish": None},
    "hickory_hollows": {"weather": {"clear": 30, "cloudy": 25, "rain": 25, "storm": 5, "fog": 15, "snow": 0, "special": [0, ""]},
                        "harvestables": ["hickory nut", "pawpaw", "ginseng (sells high)"], "legendary_fish": "old_reverend"},
    "the_gilded_delta": {"weather": {"clear": 30, "cloudy": 30, "rain": 20, "storm": 5, "fog": 15, "snow": 0, "special": [0, "coal smog over the city after 21:00"]},
                         "harvestables": ["oyster pearl", "cattail root", "magnolia blossom"], "legendary_fish": "the_pearl_king"},
    "mudcat_bayou": {"weather": {"clear": 20, "cloudy": 20, "rain": 25, "storm": 10, "fog": 15, "snow": 0, "special": [10, "muggy (black powder misfire 3%, stamina regen -20%)"]},
                     "harvestables": ["swamp bay leaf", "hanging moss (bedroll)", "gator-tongue fern (mosquito repellent)"], "legendary_fish": "the_murk_monarch"},
    "the_scorch": {"weather": {"clear": 55, "cloudy": 15, "rain": 3, "storm": 7, "fog": 0, "snow": 0, "special": [20, "dust devils and heat shimmer; flash flood in Mild Peril Canyon during storms"]},
                   "harvestables": ["prickly pear fruit (stamina)", "desert sage (health)", "creosote resin"], "legendary_fish": "the_last_trout"},
}

# Cave systems (major story cave + two minor). Chamber offsets are metres from
# the system anchor; depth_m is floor depth below local terrain.
CAVE_SYSTEMS = [
    {"id": "bellyrumble_caverns", "name": "Bellyrumble Caverns", "anchor": (1950, 7750), "purpose": "major story shootout; replayable outlaw stronghold",
     "entrances": [("canyon_mouth", "Bellyrumble Caverns (Canyon Mouth)"), ("skylight", "Bellyrumble Caverns (Skylight)"), ("river_exit", "Bellyrumble Caverns (River Exit)")],
     "chambers": [
         {"id": "mouth_gallery", "offset_m": [50, 150], "size_m": [40, 25, 12], "depth_m": 5, "note": "wide entry, wagon parked inside, first firefight"},
         {"id": "the_gizzard", "offset_m": [-80, 60], "size_m": [60, 40, 18], "depth_m": 18, "note": "boulder field, multiple heights, rope bridges"},
         {"id": "cathedral_chamber", "offset_m": [-200, -200], "size_m": [90, 70, 45], "depth_m": 40, "note": "under the skylight; light shaft, stalagmite cover, two balconies"},
         {"id": "echo_lake", "offset_m": [150, 350], "size_m": [70, 50, 20], "depth_m": 35, "note": "underground lake, wade-able shallows, boat"},
         {"id": "powder_store", "offset_m": [-20, 260], "size_m": [25, 20, 8], "depth_m": 30, "note": "explosives; the chamber that ends the shootout"},
         {"id": "river_gallery", "offset_m": [480, 650], "size_m": [50, 15, 10], "depth_m": 25, "note": "stream channel to the River Exit"}],
     "tunnels": [["canyon_mouth", "mouth_gallery", 3], ["mouth_gallery", "the_gizzard", 4], ["the_gizzard", "cathedral_chamber", 3], ["skylight", "cathedral_chamber", 0],
                 ["the_gizzard", "powder_store", 2], ["powder_store", "echo_lake", 3], ["cathedral_chamber", "echo_lake", 2], ["echo_lake", "river_gallery", 3], ["river_gallery", "river_exit", 3]],
     "total_passage_m": 1450},
    {"id": "moonshine_cave", "name": "Moonshine Cave", "anchor": (12500, 4950), "purpose": "moonshiner stronghold and still",
     "entrances": [("main", "Moonshine Cave")], "chambers": [{"id": "aging_room", "offset_m": [40, 20], "size_m": [30, 20, 6], "depth_m": 10, "note": "barrels"},
                                                             {"id": "still_hall", "offset_m": [90, 60], "size_m": [40, 30, 10], "depth_m": 18, "note": "copper still, explosive"}],
     "tunnels": [["main", "aging_room", 3], ["aging_room", "still_hall", 3]], "total_passage_m": 260},
    {"id": "chilblain_ice_cave", "name": "Chilblain Ice Cave", "anchor": (7700, 950), "purpose": "legendary hunt arena and treasure",
     "entrances": [("main", "Chilblain Ice Cave")], "chambers": [{"id": "blue_hall", "offset_m": [30, -30], "size_m": [35, 25, 15], "depth_m": 12, "note": "ice columns, slippery"}],
     "tunnels": [["main", "blue_hall", 3]], "total_passage_m": 140},
]

# Region opening proposal (in-world blockers only, no invisible walls). Story
# agent decides chapters; the world provides the physical gates.
GATES = [
    {"id": "chilblain_pass_snow", "region": "hollerhorn_mountains", "pos": (8470, 2300), "blocker": "snow on the P.&P. above Switchback; telegram 'line cleared' opens it"},
    {"id": "shavings_bridge_out", "region": "the_whisperpines", "pos": (2550, 4000), "blocker": "logging branch washout plus a log jam on Whisperpine Road"},
    {"id": "hollows_quarantine", "region": "hickory_hollows", "pos": (11350, 5000), "blocker": "'mumps' quarantine fence on Holler Road and Doily Lane (it is a moonshine blockade)"},
    {"id": "spite_strike", "region": "mudcat_bayou", "pos": (10950, 10050), "blocker": "Spite Swing Bridge left open by a strike; Bayou Road ford flooded"},
    {"id": "clinker_gap_rockfall", "region": "the_scorch", "pos": (4250, 10450), "blocker": "rockfall in Clinker Gap; Yonder Gap guarded by Fort Bluster checkpoint"},
    {"id": "terminus_toll", "region": "the_gilded_delta", "pos": (10900, 8780), "blocker": "Exposition construction closes the Pike at the Holler Creek bridge; Plunkett checkpoint"},
]

# ============================================================================
# AUTHORED INPUTS 6: story locations (story/plot.md and story/missions/ch1)
# ============================================================================
# Places the story needs. Where the story names a place we already had, the
# story's name becomes the display name, the old id stays and the old name is
# kept in `aliases`. New places get new ids. Every story-critical site carries
# the tag "story" plus the mission ids that use it.
STORY_POIS = [
    # ---- Chapter 1: It'll Do (Big Lonesome, hub Adequate) ----
    ("story_site", "Dry Wash", 6330, 6200, "A dry bend of Dry Creek under a sandstone bank: a log, a row of bottles, tin cans and a scarecrow in a bowler. Lettie's shooting range, 1.2 km west of Coyote Elbow.",
     "story ch1_bottles_and_manners shooting_range"),
    ("hideout", "The Soddy", 8550, 5550, "A sod house half-buried in a swell east of Middling Ford: the Tallgrass Boys' 'horse relocation' office. Two-Fifty the goat eats the roof.",
     "story ch1_horse_sense outlaw_hideout interior"),
    ("camp_site", "Mile 40 Track Camp", 7960, 7110, "H.T. track-gang camp at the Mile 40 siding: two bunk cars, a cook tent and a pay table with nothing on it. Where the wage envelopes can be returned.",
     "story ch1_wages_of_sin camp owner:ht"),
    ("rail_feature", "Halfway Tank", 8630, 7200, "Water tower, coal stage and the tank tender's tin shack on the H.T. main, halfway between Adequate and Holler Junction. Long straight track east; to the west the line curves toward Coyote Bridge and Dry Creek Trestle.",
     "story ch1_the_mail_must_go rail water_tower train_robbery owner:ht"),
    ("ruin", "Thorne's Crossing", 6150, 5230, "The Thorne farm, seized in the 1888 Consolidation: a cold chimney and fence posts on good bottom land where the Shavings bends twice. The Buttermilk Branch runs straight through the family plot.",
     "story ch1_penny_ante ch3_receipts lore owner:ht"),
    ("grave", "Jacob Thorne's Grave", 6010, 5330, "A headstone wedged between the ties of the Buttermilk Branch. The railroad laid the track over it rather than move it.",
     "story ch1_penny_ante lore"),
    # ---- Chapter 2: Old Money (Buttermilk Valley, hub Humble Pie) ----
    ("camp_site", "Applejack Orchard", 5750, 4350, "An abandoned cider orchard west of Humble Pie: gnarled rows, a cider-press barn and a spring, with Shavings Trail for a way out. Burns in ch2_orchard_fire.",
     "story gang_camp_candidate chapter_2_camp ch2_humble_pie ch2_the_stud_book ch2_casing_the_hall ch2_clementine ch2_orchard_fire camp"),
    ("ranch", "Sweetbriar Stud", 6350, 4520, "The Widow Fairweather's stud south of Humble Pie: stallion barn for Sir Reginald, foaling boxes and the Territory Stud Book in the office.",
     "story ch2_the_stud_book horse_breeding interior"),
    ("homestead", "Pennywhistle Place", 5950, 5150, "An estate on the road into Buttermilk Valley. Eleven pugs. Lovely drainage.", "story ch2_greener_pastures"),
    ("bridge", "Buttermilk Covered Bridge", 6150, 5050, "Timber covered bridge where Buttermilk Road crosses the Shavings. Goldie can drop it behind the convoy.",
     "story ch2_greener_pastures destructible"),
    # ---- Chapter 3: Tall Timber (The Whisperpines, hub Splinter) ----
    ("mill", "Splinter Great Sawmill", 3060, 2990, "Water-driven sawmill on the Shavings: a 12 m wheel, log carriages on rails, the head saw and catwalks two storeys up. The High Flume ends in its log pond.",
     "story ch3_sawmill ch3_flume_ride interior sound_beacon owner:ht"),
    ("story_site", "Splinter Flume Head", 1350, 3700, "Top of the High Flume: a holding pond and a chute on stilts. Two kilometres down to the Great Sawmill over four trestles and a 9 m waterfall drop.",
     "story ch3_flume_ride flume owner:ht"),
    ("story_site", "Lumber Days Fairground", 2450, 3250, "Meadow on the west edge of Splinter: axe-throw butts, a log-rolling pond, a sawing stage and bunting.",
     "story ch3_splinter minigame"),
    # ---- Chapter 4: The Deep Dark (Hollerhorn Mountains, hub Pickaxe) ----
    ("camp_site", "Frostbite Ridge", 7700, 2350, "An abandoned stamp mill on a windy ridge above the Dawdle gorge, on the Old Ore Road: ore bins for walls and a spring under the snow.",
     "story gang_camp_candidate chapter_4_camp ch4_snow_tracks ch4_avalanche_season camp"),
    ("cave", "Glory Hole Lower Adit", 8440, 2460, "The Glory Hole's drainage and haulage adit, above Pickaxe Creek beside the P.&P. ore siding. The escape in ch4_down_the_mountain.",
     "story ch4_glory_hole ch4_down_the_mountain cave interior"),
    ("story_site", "The High Pass", 10000, 1050, "The supply trail over the crest east of Thin Air, with avalanche chutes on both sides and one rock to shelter under.",
     "story ch4_avalanche_season avalanche"),
    # ---- Chapter 5: Dry Spell (The Scorch, hub Last Resort, camp Mild Peril) ----
    ("fort", "Fort Contrition", 3300, 9150, "The Marshal's desert stockade between Mild Peril and Last Resort: log palisade, cell block, water tower, two gates and a chapel nobody uses.",
     "story ch5_fort_contrition interior jailbreak"),
    ("mine", "Red Shelf Quarry", 4150, 9250, "A red sandstone quarry on the Clinker Hills with a powder magazine and a switchback wagon road down to Desert Road.",
     "story ch5_dynamite_run quarry explosives"),
    # ---- Chapter 6: Low Water (Mudcat Bayou, hub Crawdad Landing) ----
    ("hideout", "Stiltwater", 8700, 9650, "A stilt village deep in the Cypress Maze: fourteen shacks on stilts joined by rope bridges, a boathouse and a dock. Boat access only. The gang's bayou hideout, besieged in ch6_stiltwater.",
     "story gang_camp_candidate chapter_6_camp outlaw_hideout ch6_the_prosperity ch6_stiltwater ch6_the_vote on_water"),
    ("story_site", "Wren's Houseboat", 7820, 10520, "A tidy houseboat moored at Crawdad Landing: lace curtains, a brass telescope and tea for six.",
     "story ch6_tea_with_wren on_water"),
    ("camp_site", "Bottomfeeders' Flatboat Camp", 6650, 10300, "The swamp pirates' raft town of lashed flatboats on the south shore of Lake Murk.",
     "story ch6_bottomfeeders ch6_stiltwater ch7_the_big_city on_water"),
    ("camp_site", "Marshal Bligh's Bayou Camp", 8600, 9700, "The Marshal's camp at the Bayou Road crossing: tents, a lantern table and a picket of very tired horses.",
     "story ch6_bligh"),
]

# id -> changes. "pos" may be (x, z) or ("structure", line_id, name).
STORY_RENAMES = {
    "thumb_shadow_camp": {"name": "Coyote Elbow", "pos": (7560, 6180),
                          "desc": "A double bend of Coyote Creek in the lee of the Lonesome Thumb: flat grass, cottonwoods, a shallow ford and three ways out. The gang's Chapter 1 camp, 2 km east-north-east of Adequate.",
                          "tags": "story chapter_1_camp ch1_where_have_you_been ch1_bottles_and_manners ch1_horse_sense ch1_fine_craftsmanship ch1_cordially_invited ch1_penny_ante ch1_the_mail_must_go ch2_greener_pastures"},
    "stagecoach_bend": {"name": "Coffin Bend", "tags": "story ch1_wages_of_sin ch1_fine_craftsmanship ch1_the_mail_must_go",
                        "desc": "The stage road (the Pike) dips into a gully and turns hard: the H.T. paymaster's coach must slow to a walk. Site of the payroll robbery."},
    "rattletrap_trestle": {"name": "Dry Creek Trestle", "pos": ("structure", "ht_main_line", "Dry Creek Trestle"),
                           "desc": "90 m timber trestle, 12 m over Dry Creek on the H.T. main, 2.5 km west of Halfway Tank. Horses can ride the wash beneath it.",
                           "tags": "story ch1_the_mail_must_go owner:ht"},
    "loggers_rest": {"name": "Sawdust Hollow", "pos": (2700, 4640),
                     "desc": "Abandoned logging camp with a working cookstove, a lookout post and the logging railway yard where the Shays sleep. Spur to Widowmaker Trestle. The gang's Chapter 3 camp.",
                     "tags": "story gang_camp_candidate chapter_3_camp ch3_footplate ch3_corny_on_watch ch3_receipts ch3_gilded_comet ch4_avalanche_season"},
    "mother_lode_mine": {"name": "Glory Hole Mine",
                         "desc": "Head-frame, cage shaft and company vault of the Glory Hole silver mine, on the mountainside 500 m north of Pickaxe. The cave battle of ch4_glory_hole runs through its workings.",
                         "tags": "story ch4_hard_currency ch4_glory_hole cave"},
    "the_still": {"name": "The Hollow Jug Still", "tags": "story ep_the_jug_line"},
    "pemberton_folly": {"name": "Mortgagewood Folly", "no_alias": True},
    "tanbark_knob": {"aliases": ["the hilltop above Second Thoughts"], "tags": "story ep_last_invitation"},
    "harrowgate_knoll_folly": {"aliases": ["the ridge above Harrowgate Hall"], "tags": "story ch2_casing_the_hall owner:ht"},
    "floating_cemetery": {"aliases": ["the flooded cemetery"], "tags": "story ch6_rain_check"},
    "the_sunk_showboat": {"aliases": ["Virgil's hiding place (the sunken paddle steamer)"], "tags": "story ch6_settling_accounts"},
    "middling_ford": {"tags": "story ch1_horse_sense"},
    "bellyrumble_caverns_canyon_mouth": {"aliases": ["Mild Peril hideout vault"], "tags": "story ch5_mild_peril"},
    "hot_springs_of_last_resort": {"tags": "story ch5_taking_the_waters"},
    "reed_island_camp": {"tags": "chapter_7_camp"},
    "laurel_thicket_camp": {"tags": "chapter_epilogue_camp"},
    "neck_and_neck_curve": {"tags": "ch1_the_mail_must_go owner:ht"},
    "harrowgate_family_mausoleum": {"tags": "owner:ht"},
    "pheasant_preserve_private": {"tags": "owner:ht"},
    "hedge_maze": {"tags": "owner:ht ch2_harvest_ball"},
    "spite_swing_bridge": {"tags": "owner:ssp"},
    "trestle_fourteen": {"tags": "owner:ssp"},
    "dead_mans_switchback": {"tags": "owner:ht ch4_down_the_mountain"},
    "avalanche_sheds": {"tags": "owner:ht ch4_down_the_mountain"},
    "humble_pie_engine_house": {"tags": "owner:ht"},
}

# Wild-horse breed tags: data/horses/breeds.json ids, pools from design/horses.md d.9.
HERD_TAGS = {
    "pine_shadow_range": ("herd_whisperpines_north", ["canadian_horse", "mustang"]),
    "high_meadow_range": ("herd_hollerhorn_spotted", ["appaloosa", "canadian_horse"]),
    "runaway_carriage_horse_range": ("herd_buttermilk_carriage", ["standardbred", "american_saddlebred", "morgan"]),
    "lonesome_mustang_range": ("herd_lonesome_main", ["mustang", "paint_horse", "quarter_horse"]),
    "thumb_meadows_range": ("herd_lonesome_bachelors", ["mustang", "quarter_horse"]),
    "ridge_runner_range": ("herd_hollows_strays", ["morgan", "mustang"]),
    "barrier_isle_ponies": ("herd_delta_isle_ponies", ["florida_cracker", "shetland_pony"]),
    "marsh_pony_range": ("herd_bayou_crackers", ["florida_cracker"]),
    "sulky_flats_mustang_range": ("herd_scorch_duns", ["mustang"]),
    "bluster_bench_range": ("herd_scorch_painted", ["paint_horse", "mustang"]),
}
BREEDS_FILE = os.path.join(ROOT, "data", "horses", "breeds.json")

# Rail structures that the story names: (line, river) -> override.
STRUCTURE_OVERRIDES = {
    ("ht_main_line", "coyote_creek"): {"name": "Coyote Bridge", "kind": "steel_truss", "length_m": 120.0,
                                       "story_missions": ["ch1_rude_awakening", "ch1_overdressed"], "aliases": ["Coyote Creek Bridge (H.T.)"]},
    ("ht_main_line", "dry_creek"): {"name": "Dry Creek Trestle", "type": "trestle", "kind": "timber_trestle", "length_m": 90.0,
                                    "story_missions": ["ch1_the_mail_must_go"], "aliases": ["Rattletrap Trestle"]},
    ("ht_whisperpine_branch", "widowmaker_creek"): {"name": "Widowmaker Trestle", "type": "trestle", "kind": "timber_trestle", "merge": True,
                                                    "story_missions": ["ch3_gilded_comet"], "switch_to": "ht_sawdust_hollow_spur",
                                                    "note": "timber trestle over Widowmaker Gorge; the switch at its south abutment sends trains onto the Sawdust Hollow Logging Spur"},
    ("ht_exposition_line", "dawdle_river"): {"name": "Gilt Bridge (Exposition Line)", "kind": "steel_truss", "story_missions": ["ch7_through_the_wall"]},
    ("tsr_boulevard_line", "dawdle_river"): {"name": "Gilt Bridge (Boulevard Tramway)", "kind": "steel_truss", "story_missions": ["ch7_terminus_by_night"]},
}
HALT_META = {
    "Halfway Tank": {"water_tower": True, "coal_stage": True, "story_missions": ["ch1_the_mail_must_go"]},
    "Mile 40 Siding": {"aliases": ["Thumbprint Siding"], "story_missions": ["ch1_wages_of_sin"]},
    "Sawdust Hollow Yard": {"engine_shed_stalls": 2, "story_missions": ["ch3_footplate", "ch3_gilded_comet"]},
    "Palace of Progress (display floor)": {"inside_building": "convention_hall_of_the_grand_continental_railway_convention_and_exposition",
                                           "story_missions": ["ch7_through_the_wall", "ch7_roll_call"]},
}
SIDING_ALIASES = {"Adequate passing siding": ["Adequate siding"]}
ROAD_CROSSING_NAMES = {
    ("buttermilk_road", "shavings_river"): ("Buttermilk Covered Bridge", ["ch2_greener_pastures"], {"covered": True}),
    ("bayou_road", "bayou_lethargic"): ("Bayou Crossing", ["ch6_bligh"], {}),
    ("old_ore_road", "dawdle_river"): ("Ore Road Bridge", ["ch3_sawmill"], {}),
}
STATION_BUILDING_NAMES = {"splinter": "Splinter Depot"}
# (kind, story name, missions, owner or None): the first building of that kind gets the name.
STORY_BUILDINGS = {
    "adequate": [("livery", "Crump's Livery", ["ch1_overdressed"], None),
                 ("general_store", "Haverty's General Store", ["ch1_overdressed"], None),
                 ("saloon", "The Reasonable Saloon", ["ch1_cordially_invited", "ch1_fine_craftsmanship"], None),
                 ("gunsmith", "Brandt's Gunsmithing", ["ch1_fine_craftsmanship"], None),
                 ("sheriff", "Adequate Sheriff's Office & Jail", ["ch1_overdressed", "ch1_the_mail_must_go"], None),
                 ("bathhouse", "Adequate Bathhouse", ["backstory"], None),
                 ("barber", "Adequate Barber Shop", ["ch1_fine_craftsmanship"], None),
                 ("land_office", "H.T. Land Office", [], "ht"),
                 ("stockyards", "Adequate Stockyards", [], "ht")],
    "humble_pie": [("company_office", "H.T. District Office", ["ch2_a_civic_donation"], "ht"),
                   ("bakery", "Humble Pie Bakery (Harvest Fair bake-off)", ["ch2_humble_pie"], None)],
    "splinter": [("company_store", "H.T. Company Store", ["ch3_company_town"], "ht"),
                 ("boarding_house", "Splinter Boarding House", ["ch3_the_bear_facts"], None),
                 ("telegraph", "Dispatcher's Office", ["ch3_the_timetable"], "ht"),
                 ("sawmill", "Splinter Great Sawmill", ["ch3_sawmill"], "ht")],
    "pickaxe": [("company_office", "Glory Hole Mining Co. Office", ["ch4_pickaxe", "ch4_dead_latin"], None),
                ("assay_office", "Glory Hole Assay Office", ["ch4_dead_latin"], None),
                ("church", "Pickaxe Chapel", ["ch4_mabels_wedding"], None)],
    "last_resort": [("grand_sanatorium", "Grand Thermal Spa", ["ch5_taking_the_waters", "ch5_one_last_job"], None),
                    ("bank", "Harrowgate Savings & Trust", ["ch5_mild_peril", "ch5_one_last_job"], "ht"),
                    ("hotel", "The Grand Hotel", ["ch5_nanny", "ch5_one_last_job"], None),
                    ("telegraph", "Last Resort Telegraph Office", ["ch5_dynamite_run"], None)],
    "crawdad_landing": [("boat_dock", "Crawfish Skiff Docks", ["ch6_crawdad_landing"], None),
                        ("trading_post", "Crawfish Buyer", ["ch6_crawdad_landing"], None)],
}
SETTLEMENT_STORY = {
    "adequate": ["ch1_overdressed", "ch1_fine_craftsmanship", "ch1_cordially_invited"],
    "humble_pie": ["ch2_humble_pie", "ch2_a_civic_donation"], "harrowgate_hall": ["ch2_below_stairs", "ch2_harvest_ball"],
    "churnwood": ["ch2_a_civic_donation"], "splinter": ["ch3_splinter", "ch3_company_town", "ch3_the_timetable", "ch3_sawmill"],
    "pickaxe": ["ch4_pickaxe", "ch4_mabels_wedding", "ch4_dead_latin"], "mild_peril": ["ch5_mild_peril", "ch5_the_long_ride"],
    "last_resort": ["ch5_taking_the_waters", "ch5_nanny", "ch5_high_noon_ish", "ch5_one_last_job"],
    "crawdad_landing": ["ch6_crawdad_landing", "ch6_tea_with_wren", "ch6_stiltwater"], "grand_terminus": ["ch7_the_big_city"],
    "second_thoughts": ["ep_second_thoughts"],
}
# Settlements whose every building belongs to the family / company.
OWNER_SETTLEMENTS = {"harrowgate_hall": "ht"}
# Owner codes: ht = Harrowgate Transcontinental (and its P.&P. subsidiary), ssp = Southern Spite & Pacific, tsr = Terminus Street Railway.
COMPANY_OWNER = {"harrowgate_transcontinental": "ht", "pickaxe_and_peak": "ht", "southern_spite_and_pacific": "ssp", "terminus_street_railway": "tsr"}

# Grand Terminus landmarks the story renames (ids stay the slug of the old name).
LANDMARK_RENAMES = {
    "Grand Terminus Union Station": ("Grand Terminus Union Terminal", ["ch7_union_terminal", "ch7_the_big_city"]),
    "Convention Hall of the Grand Continental Railway Convention & Exposition": ("Palace of Progress", ["ch7_through_the_wall", "ch7_roll_call"]),
    "Terminus Opera House": ("Imperial Opera House", ["ch7_the_velvet_hand"]),
    "The Extremely Private Club": ("The Railway Club", ["ch7_the_velvet_hand"]),
    "Courthouse & Jail": ("Territory Courthouse", ["ch7_the_courthouse"]),
}
LANDMARK_STORY = {"Harrowgate Townhouse": ["ch7_mother", "ch7_terminus_by_night"], "Terminus Park": ["ch7_mother"],
                  "Sloane & Sons, Tailors": ["ch7_measured"], "Fennimore & Vasey, Gunmakers & Engravers": ["ch7_the_big_city"],
                  "Iron Sovereign (display locomotive)": ["ch7_union_terminal", "ch7_through_the_wall"],
                  "Steamboat Landing": ["ch7_the_big_city"]}
LANDMARK_OWNER = {"Grand Terminus Union Station": "ht", "The Great Roundhouse": "ht", "Harrowgate Transcontinental Building": "ht",
                  "Harrowgate Townhouse": "ht", "Harrowgate Yards Grain Elevator": "ht", "Iron Sovereign (display locomotive)": "ht",
                  "Spite Street Depot": "ssp"}
DISTRICT_ALIASES = {"haymarket": ["Merchants' Quarter"], "waterfront_docks": ["the canal docks"]}
DISTRICT_STORY = {"haymarket": ["ch7_terminus_by_night"], "waterfront_docks": ["ch7_the_big_city", "ch7_terminus_by_night"],
                  "exposition_grounds": ["ch7_terminus_by_night", "ch7_through_the_wall", "ch7_roll_call"]}

# Final region gating (DECISIONS D51). Gate ids are kept (data/systems/progression.json refers to them).
GATE_CHAPTERS = {"shavings_bridge_out": (3, "the_whisperpines"), "chilblain_pass_snow": (4, "hollerhorn_mountains"),
                 "clinker_gap_rockfall": (5, "the_scorch"), "spite_strike": (6, "mudcat_bayou"),
                 "terminus_toll": (7, "the_gilded_delta"), "hollows_quarantine": ("epilogue", "hickory_hollows")}
REGION_OPENS = {"big_lonesome": 1, "buttermilk_valley": 1, "the_whisperpines": 3, "hollerhorn_mountains": 4, "the_scorch": 5,
                "mudcat_bayou": 6, "the_gilded_delta": 7, "hickory_hollows": 8}

STORY_CHAPTERS = [
    ("ch1", "It'll Do", "big_lonesome", "adequate", ("poi", "thumb_shadow_camp")),
    ("ch2", "Old Money", "buttermilk_valley", "humble_pie", ("poi", "applejack_orchard")),
    ("ch3", "Tall Timber", "the_whisperpines", "splinter", ("poi", "loggers_rest")),
    ("ch4", "The Deep Dark", "hollerhorn_mountains", "pickaxe", ("poi", "frostbite_ridge")),
    ("ch5", "Dry Spell", "the_scorch", "last_resort", ("settlement", "mild_peril")),
    ("ch6", "Low Water", "mudcat_bayou", "crawdad_landing", ("poi", "stiltwater")),
    ("ch7", "Roll Call", "the_gilded_delta", "grand_terminus", ("poi", "reed_island_camp")),
    ("epilogue", "Second Thoughts", "hickory_hollows", "second_thoughts", ("poi", "laurel_thicket_camp")),
]
# (missions, place as the story names it, kind, ref)
STORY_LOCATIONS = [
    ("ch1_rude_awakening", "The Courtesy on the H.T. 9:40 Express (Big Lonesome mainline)", "rail_line", "ht_main_line"),
    ("ch1_rude_awakening ch1_overdressed", "Coyote Bridge", "rail_structure", "ht_main_line/Coyote Bridge"),
    ("ch1_rude_awakening ch1_overdressed ch1_cordially_invited ch1_horse_sense", "Coyote Creek", "river", "coyote_creek"),
    ("ch1_overdressed ch1_fine_craftsmanship ch1_cordially_invited", "Adequate", "settlement", "adequate"),
    ("ch1_overdressed", "Crump's Livery", "building", "adequate/Crump's Livery"),
    ("ch1_overdressed", "Haverty's General Store", "building", "adequate/Haverty's General Store"),
    ("ch1_overdressed ch1_the_mail_must_go", "Sheriff's office (Sheriff Fitch)", "building", "adequate/Adequate Sheriff's Office & Jail"),
    ("ch1_cordially_invited ch1_fine_craftsmanship", "The Reasonable Saloon", "building", "adequate/The Reasonable Saloon"),
    ("ch1_fine_craftsmanship", "Brandt's Gunsmithing", "building", "adequate/Brandt's Gunsmithing"),
    ("ch1_fine_craftsmanship", "Adequate barber", "building", "adequate/Adequate Barber Shop"),
    ("backstory", "Adequate bathhouse", "building", "adequate/Adequate Bathhouse"),
    ("ch1_rude_awakening ch1_cordially_invited", "Adequate siding", "siding", "ht_main_line/Adequate passing siding"),
    ("ch1_where_have_you_been ch1_bottles_and_manners ch1_horse_sense ch1_penny_ante ch1_the_mail_must_go ch2_greener_pastures", "Coyote Elbow camp", "poi", "thumb_shadow_camp"),
    ("ch1_bottles_and_manners", "Dry Wash", "poi", "dry_wash"),
    ("ch1_horse_sense", "The Soddy", "poi", "the_soddy"),
    ("ch1_horse_sense", "Middling Ford (the chase crosses the Dawdle)", "poi", "middling_ford"),
    ("ch1_wages_of_sin ch1_fine_craftsmanship", "Coffin Bend", "poi", "stagecoach_bend"),
    ("ch1_wages_of_sin", "Mile 40 track camp", "poi", "mile_40_track_camp"),
    ("ch1_wages_of_sin", "Mile 40 Siding", "rail_halt", "ht_main_line/Mile 40 Siding"),
    ("ch1_the_mail_must_go", "Halfway Tank", "rail_halt", "ht_main_line/Halfway Tank"),
    ("ch1_the_mail_must_go", "Dry Creek Trestle", "rail_structure", "ht_main_line/Dry Creek Trestle"),
    ("ch1_penny_ante ch3_receipts", "Thorne's Crossing", "poi", "thornes_crossing"),
    ("ch1_penny_ante", "the family grave under the track", "poi", "jacob_thornes_grave"),
    ("ch2_greener_pastures", "covered bridge on the road into Buttermilk Valley", "road_crossing", "buttermilk_road/shavings_river"),
    ("ch2_greener_pastures", "the Pennywhistle place", "poi", "pennywhistle_place"),
    ("ch2_humble_pie", "Humble Pie town green (Harvest Fair)", "settlement", "humble_pie"),
    ("ch2_humble_pie", "Harvest Fair bake-off", "building", "humble_pie/Humble Pie Bakery (Harvest Fair bake-off)"),
    ("ch2_humble_pie ch2_clementine ch2_orchard_fire", "Applejack Orchard camp", "poi", "applejack_orchard"),
    ("ch2_the_stud_book", "Sweetbriar Stud", "poi", "sweetbriar_stud"),
    ("ch2_casing_the_hall", "ridge above Harrowgate Hall", "poi", "harrowgate_knoll_folly"),
    ("ch2_below_stairs ch2_harvest_ball", "Harrowgate Hall", "settlement", "harrowgate_hall"),
    ("ch2_below_stairs ch2_harvest_ball", "Harrowgate Hall interior", "interior", "harrowgate_hall_house"),
    ("ch2_below_stairs", "Harrowgate Hall kitchen garden", "interior_room", "harrowgate_hall_house/kitchen_garden"),
    ("ch2_harvest_ball", "Harvest Ball grounds and fireworks lawn", "interior_room", "harrowgate_hall_house/fireworks_lawn"),
    ("ch2_harvest_ball", "the poplar avenue (getaway)", "interior_room", "harrowgate_hall_house/poplar_avenue"),
    ("ch2_a_civic_donation", "H.T. office in Humble Pie", "building", "humble_pie/H.T. District Office"),
    ("ch2_a_civic_donation", "the river town where the silver is fenced", "settlement", "churnwood"),
    ("ch3_splinter", "Lumber Days fair", "poi", "lumber_days_fairground"),
    ("ch3_company_town", "H.T. company store", "building", "splinter/H.T. Company Store"),
    ("ch3_flume_ride", "the high flume", "poi", "splinter_flume_head"),
    ("ch3_the_timetable", "Splinter depot and dispatcher's office", "building", "splinter/Dispatcher's Office"),
    ("ch3_footplate ch3_corny_on_watch ch3_receipts", "Sawdust Hollow camp and logging yard", "poi", "loggers_rest"),
    ("ch3_footplate ch3_gilded_comet", "Sawdust Hollow logging spur", "rail_line", "ht_sawdust_hollow_spur"),
    ("ch3_the_bear_facts", "Splinter boarding house", "building", "splinter/Splinter Boarding House"),
    ("ch3_the_bear_facts", "the old-growth forest", "subregion", "cathedral_grove"),
    ("ch3_gilded_comet", "Widowmaker Trestle", "rail_structure", "ht_whisperpine_branch/Widowmaker Trestle"),
    ("ch3_sawmill", "Splinter's great sawmill", "poi", "splinter_great_sawmill"),
    ("ch3_sawmill", "the great sawmill (level)", "interior", "splinter_great_sawmill_floor"),
    ("ch3_sawmill", "the old ore road into the Hollerhorns", "road", "old_ore_road"),
    ("ch4_pickaxe ch4_dead_latin", "mine office (Penhallow)", "building", "pickaxe/Glory Hole Mining Co. Office"),
    ("ch4_dead_latin", "the mining company's assay office", "building", "pickaxe/Glory Hole Assay Office"),
    ("ch4_mabels_wedding", "Pickaxe chapel", "building", "pickaxe/Pickaxe Chapel"),
    ("ch4_snow_tracks ch4_avalanche_season", "Frostbite Ridge camp", "poi", "frostbite_ridge"),
    ("ch4_avalanche_season", "the high pass", "poi", "the_high_pass"),
    ("ch4_hard_currency ch4_glory_hole", "Glory Hole Mine head-frame", "poi", "mother_lode_mine"),
    ("ch4_hard_currency ch4_glory_hole", "Glory Hole cave system", "cave_system", "glory_hole_mine"),
    ("ch4_glory_hole ch4_down_the_mountain", "Glory Hole lower adit", "poi", "glory_hole_lower_adit"),
    ("ch4_down_the_mountain", "ore train down the switchbacks", "rail_line", "pp_narrow_gauge"),
    ("ch5_mild_peril ch5_the_long_ride", "Mild Peril hideout", "settlement", "mild_peril"),
    ("ch5_mild_peril", "the hideout vault", "cave_system", "bellyrumble_caverns"),
    ("ch5_fort_contrition", "Fort Contrition", "poi", "fort_contrition"),
    ("ch5_taking_the_waters ch5_one_last_job", "Last Resort Grand Thermal Spa", "building", "last_resort/Grand Thermal Spa"),
    ("ch5_taking_the_waters ch5_one_last_job", "steam tunnels under the bank", "cave_system", "last_resort_steam_tunnels"),
    ("ch5_mild_peril ch5_one_last_job", "Harrowgate Savings & Trust", "building", "last_resort/Harrowgate Savings & Trust"),
    ("ch5_nanny ch5_one_last_job", "the empty grand hotel", "building", "last_resort/The Grand Hotel"),
    ("ch5_nanny ch5_high_noon_ish", "Last Resort main street", "settlement", "last_resort"),
    ("ch5_dynamite_run", "Red Shelf Quarry", "poi", "red_shelf_quarry"),
    ("ch5_dynamite_run", "Last Resort telegraph office", "building", "last_resort/Last Resort Telegraph Office"),
    ("ch6_crawdad_landing", "Crawdad Landing skiff docks", "building", "crawdad_landing/Crawfish Skiff Docks"),
    ("ch6_tea_with_wren", "Wren's houseboat", "poi", "wrens_houseboat"),
    ("ch6_bottomfeeders", "the Bottomfeeders' flatboat camp", "poi", "bottomfeeders_flatboat_camp"),
    ("ch6_the_prosperity", "the Prosperity (Ironside riverboat) on the bayou channel", "riverboat", "prosperity"),
    ("ch6_the_prosperity", "the Prosperity (decks)", "interior", "the_prosperity"),
    ("ch6_rain_check", "the flooded cemetery", "poi", "floating_cemetery"),
    ("ch6_bligh", "Bligh's camp at the bayou crossing", "poi", "marshal_blighs_bayou_camp"),
    ("ch6_stiltwater ch6_the_vote", "Stiltwater", "poi", "stiltwater"),
    ("ch6_settling_accounts", "the sunken paddle steamer", "poi", "the_sunk_showboat"),
    ("ch7_the_big_city ch7_terminus_by_night", "the canal docks", "district", "waterfront_docks"),
    ("ch7_the_big_city", "master gunsmith", "landmark", "Fennimore & Vasey, Gunmakers & Engravers"),
    ("ch7_the_big_city ch7_terminus_by_night", "the tram routes (loop)", "rail_line", "tsr_streetcar_loop"),
    ("ch7_the_big_city ch7_terminus_by_night", "the tram routes (Grand Boulevard)", "rail_line", "tsr_boulevard_line"),
    ("ch7_the_velvet_hand", "the Imperial Opera House (Velvet Hand base)", "landmark", "Terminus Opera House"),
    ("ch7_the_velvet_hand", "the Railway Club", "landmark", "The Extremely Private Club"),
    ("ch7_measured", "Sloane & Sons, Tailors", "landmark", "Sloane & Sons, Tailors"),
    ("ch7_mother", "the Harrowgate townhouse", "landmark", "Harrowgate Townhouse"),
    ("ch7_mother", "the city park", "landmark", "Terminus Park"),
    ("ch7_terminus_by_night", "the Grand Boulevard", "road", "grand_boulevard"),
    ("ch7_terminus_by_night", "rooftops of the Merchants' Quarter", "district", "haymarket"),
    ("ch7_terminus_by_night", "Exposition fireworks rehearsal", "district", "exposition_grounds"),
    ("ch7_the_courthouse", "Territory Courthouse", "landmark", "Courthouse & Jail"),
    ("ch7_the_courthouse", "Territory Courthouse (records hall, courtroom)", "interior", "territory_courthouse"),
    ("ch7_union_terminal", "Grand Terminus Union Terminal", "landmark", "Grand Terminus Union Station"),
    ("ch7_union_terminal", "Union Terminal (concourse, platforms, roof)", "interior", "union_terminal"),
    ("ch7_union_terminal ch7_through_the_wall", "the Iron Sovereign", "landmark", "Iron Sovereign (display locomotive)"),
    ("ch7_through_the_wall", "the exhibition line", "rail_line", "ht_exposition_line"),
    ("ch7_through_the_wall ch7_roll_call", "Palace of Progress", "landmark", "Convention Hall of the Grand Continental Railway Convention & Exposition"),
    ("ch7_through_the_wall ch7_roll_call", "Palace of Progress (Convention floor, display spur, turntable)", "interior", "palace_of_progress"),
    ("ch7_the_ride", "the Big Lonesome Branch home", "rail_line", "ht_main_line"),
    ("ep_second_thoughts", "Second Thoughts", "settlement", "second_thoughts"),
    ("ep_the_jug_line", "the Hollow Jug still", "poi", "the_still"),
    ("ep_the_jug_line", "the jug train's line", "rail_line", "ht_hollows_coal_branch"),
    ("ep_last_invitation", "the hilltop above Second Thoughts", "poi", "tanbark_knob"),
]
# New POIs whose position comes from built geometry: id -> (source, a, b, (dx, dz)).
STORY_POS_FROM = {
    "buttermilk_covered_bridge": ("road_crossing", "buttermilk_road", "shavings_river", (0, 0)),
    "marshal_blighs_bayou_camp": ("road_crossing", "bayou_road", "bayou_lethargic", (90, -70)),
    "halfway_tank": ("halt", "ht_main_line", "Halfway Tank", (0, 22)),
    "mile_40_track_camp": ("halt", "ht_main_line", "Mile 40 Siding", (-30, 45)),
}

# Whole-level underground layouts (same shape as the other cave_systems, plus a
# node graph with sizes and a stage flow). Offsets are metres from the anchor
# (x east, z south); depth_m is below the anchor's ground level.
STORY_CAVES = [
    {"id": "glory_hole_mine", "name": "Glory Hole Mine", "kind": "mine_and_natural_caves", "anchor_poi": "mother_lode_mine",
     "purpose": "Chapter 4 set piece: scouting (ch4_hard_currency), the five-stage cave battle (ch4_glory_hole) and the escape (ch4_down_the_mountain)",
     "entrances": [("headframe", "Glory Hole Mine"), ("lower_adit", "Glory Hole Lower Adit")],
     "chambers": [
         {"id": "headframe_yard", "offset_m": [0, 0], "size_m": [60, 40, 25], "depth_m": 0, "note": "surface: head-frame, hoist house, dynamite store hut, ore bins; Ironside seals it in stage 1"},
         {"id": "cage_station", "offset_m": [0, 10], "size_m": [24, 14, 6], "depth_m": 120, "note": "bottom of the 120 m cage shaft: lamp room, timekeeper's hut, cart turntable"},
         {"id": "dynamite_store", "offset_m": [35, -20], "size_m": [18, 10, 4], "depth_m": 120, "note": "Goldie's happy place; explosive barrels"},
         {"id": "vault_gallery", "offset_m": [430, 330], "size_m": [70, 18, 7], "depth_m": 140, "note": "STAGE 1: company vault in a timbered gallery, a kilometre in along the haulage; lamp-light only, three firing positions, Goldie's optional shortcut charge into the haulage"},
         {"id": "main_haulage", "offset_m": [250, 180], "size_m": [600, 5, 5], "depth_m": 130, "note": "STAGE 2: 1 km of double cart track looping from the cage station to the vault; runaway ore-cart fight, side drifts as cover; Mr. Quiet's carved invitation is on the wall here"},
         {"id": "ore_pass_junction", "offset_m": [260, 520], "size_m": [30, 30, 14], "depth_m": 155, "note": "ore chutes and a cart switch; the haulage drops into natural cave here"},
         {"id": "crystal_caves", "offset_m": [-160, 560], "size_m": [130, 80, 30], "depth_m": 165, "note": "STAGE 3: natural cavern lined with quartz crystals; every shot echoes three times (audio delay 0.25/0.55/0.9 s); voice-throwing off crystals splits enemies"},
         {"id": "underground_lake", "offset_m": [-40, 820], "size_m": [160, 90, 25], "depth_m": 185, "note": "STAGE 4: lake 140 x 70 m, 6 m deep, cold; a cable barge crosses it under fire; the roof falls in sections"},
         {"id": "flooded_lower_workings", "offset_m": [130, 940], "size_m": [140, 40, 8], "depth_m": 200, "note": "STAGE 5: half-flooded stopes; the cave-in splits the gang; water rises 1 m per minute"},
         {"id": "sump_west", "offset_m": [40, 1000], "size_m": [25, 20, 5], "depth_m": 205, "note": "branch A: Hob and Pip trapped by rising water (cave_saved = hob_pip)"},
         {"id": "stope_east", "offset_m": [250, 920], "size_m": [30, 20, 8], "depth_m": 195, "note": "branch B: Virgil and Goldie pinned by Ironside (cave_saved = virgil_goldie)"},
         {"id": "adit_tunnel", "offset_m": [80, 800], "size_m": [180, 4, 4], "depth_m": 175, "note": "drainage adit rising gently to the portal; ore cars waiting on the P.&P. siding outside"},
         {"id": "lower_adit_portal", "offset_m": [65, 760], "size_m": [10, 10, 5], "depth_m": 175, "note": "the way out to Pickaxe Creek and the ore train (ch4_down_the_mountain)"}],
     "tunnels": [["headframe_yard", "cage_station", 4], ["cage_station", "dynamite_store", 3], ["cage_station", "main_haulage", 5],
                 ["main_haulage", "vault_gallery", 5], ["vault_gallery", "main_haulage", 2], ["main_haulage", "ore_pass_junction", 5],
                 ["ore_pass_junction", "crystal_caves", 4], ["crystal_caves", "underground_lake", 6], ["underground_lake", "flooded_lower_workings", 5],
                 ["flooded_lower_workings", "sump_west", 3], ["flooded_lower_workings", "stope_east", 3], ["underground_lake", "adit_tunnel", 4],
                 ["adit_tunnel", "lower_adit_portal", 4]],
     "edges": [
         {"from": "headframe_yard", "to": "cage_station", "length_m": 120, "type": "vertical_shaft", "note": "cage, 40 s ride; ladderway beside it"},
         {"from": "cage_station", "to": "main_haulage", "length_m": 60, "type": "cart_track"},
         {"from": "main_haulage", "to": "vault_gallery", "length_m": 1000, "type": "cart_track", "note": "the loop; 'a kilometre underground' is this distance"},
         {"from": "vault_gallery", "to": "main_haulage", "length_m": 25, "type": "blast_shortcut", "note": "exists only if Goldie tested her charge in ch4_hard_currency"},
         {"from": "main_haulage", "to": "ore_pass_junction", "length_m": 220, "type": "cart_track"},
         {"from": "ore_pass_junction", "to": "crystal_caves", "length_m": 380, "type": "natural_passage", "note": "crawl, climb, 25 m descent on rope ladders"},
         {"from": "crystal_caves", "to": "underground_lake", "length_m": 300, "type": "natural_passage"},
         {"from": "underground_lake", "to": "flooded_lower_workings", "length_m": 220, "type": "barge_then_wade"},
         {"from": "flooded_lower_workings", "to": "sump_west", "length_m": 110, "type": "flooded_drift"},
         {"from": "flooded_lower_workings", "to": "stope_east", "length_m": 130, "type": "drift"},
         {"from": "underground_lake", "to": "adit_tunnel", "length_m": 120, "type": "drift"},
         {"from": "adit_tunnel", "to": "lower_adit_portal", "length_m": 180, "type": "adit_with_rails"}],
     "stages": [
         {"stage": 1, "name": "Vault gallery", "nodes": ["vault_gallery"], "mission": "ch4_glory_hole", "goal": "hold against Ironside in the dark by lamp-light", "exit": "main_haulage"},
         {"stage": 2, "name": "Main haulage", "nodes": ["main_haulage", "ore_pass_junction"], "mission": "ch4_glory_hole", "goal": "fight from runaway ore carts", "exit": "crystal_caves"},
         {"stage": 3, "name": "Crystal caves", "nodes": ["crystal_caves"], "mission": "ch4_glory_hole", "goal": "echo confusion; throw your voice to split them", "exit": "underground_lake"},
         {"stage": 4, "name": "Underground lake", "nodes": ["underground_lake"], "mission": "ch4_glory_hole", "goal": "cross on the barge under fire as the roof falls", "exit": "flooded_lower_workings"},
         {"stage": 5, "name": "Flooded lower workings", "nodes": ["flooded_lower_workings", "sump_west", "stope_east"], "mission": "ch4_glory_hole",
          "goal": "cave-in splits the gang: reach Hob and Pip (sump_west) or Virgil and Goldie (stope_east); the other pair is captured", "exit": "adit_tunnel"},
         {"stage": 6, "name": "Lower adit (escape)", "nodes": ["adit_tunnel", "lower_adit_portal"], "mission": "ch4_down_the_mountain", "goal": "out to the ore train on the P.&P.", "exit": None}],
     "lake": {"node": "underground_lake", "size_m": [140, 70], "depth_m": 6, "surface_depth_m": 185},
     "total_passage_m": 0},
    {"id": "last_resort_steam_tunnels", "name": "Last Resort Steam Tunnels", "kind": "service_tunnels", "anchor_building": ["last_resort", "Grand Thermal Spa"],
     "purpose": "Chapter 5: casing the bank (ch5_taking_the_waters) and the heist that goes wrong (ch5_one_last_job); the hotel stairs (ch5_nanny)",
     "entrances": [("spa_boiler_room", "Grand Thermal Spa (boiler room)"), ("hot_spring_source", "Hot Springs of Last Resort"), ("hotel_laundry", "The Grand Hotel (laundry)")],
     "chambers": [
         {"id": "spa_bath_hall", "offset_m": [0, 0], "size_m": [40, 18, 9], "depth_m": 0, "note": "plunge pools, cubicles, a gallery; fog when the valves open"},
         {"id": "steam_rooms", "offset_m": [-18, 6], "size_m": [20, 12, 4], "depth_m": 0, "note": "three graded steam rooms; boiling-pipe hazards in ch5_one_last_job"},
         {"id": "spa_boiler_room", "offset_m": [10, -12], "size_m": [16, 12, 6], "depth_m": 5, "note": "boilers fed by the hot spring; the manager's key opens the tunnel door"},
         {"id": "tunnel_junction", "offset_m": [40, -20], "size_m": [8, 8, 3], "depth_m": 6, "note": "valve wheels for every pipe in town"},
         {"id": "valve_gallery", "offset_m": [80, -25], "size_m": [40, 3, 3], "depth_m": 6, "note": "brick tunnel lined with pipes, 3 m wide; Ironside floods it with steam"},
         {"id": "bank_vault_floor", "offset_m": [120, -30], "size_m": [10, 8, 3], "depth_m": 6, "note": "under the Harrowgate Savings & Trust vault; Goldie's charge goes up through here"},
         {"id": "bank_vault", "offset_m": [120, -30], "size_m": [10, 8, 3], "depth_m": 2, "note": "the outer vault: the Consolidation fund"},
         {"id": "trust_room", "offset_m": [128, -36], "size_m": [8, 6, 3], "depth_m": 2, "note": "inner door: gold labelled C.P.H. IV, a portrait, a christening silver set (the reveal)"},
         {"id": "bank_floor", "offset_m": [120, -30], "size_m": [14, 18, 6], "depth_m": -1, "note": "banking hall; Ironside comes through the front doors"},
         {"id": "hotel_laundry", "offset_m": [-60, 30], "size_m": [12, 10, 4], "depth_m": 4, "note": "bottom of the laundry chute (Nanny escape)"},
         {"id": "hotel_stairs", "offset_m": [-60, 30], "size_m": [12, 12, 18], "depth_m": -1, "note": "four-storey grand staircase of the empty hotel; Nanny always cuts you off"},
         {"id": "hot_spring_source", "offset_m": [-150, 300], "size_m": [25, 20, 8], "depth_m": 10, "note": "natural hot-spring cave; a second way out to the edge of town"}],
     "tunnels": [["spa_bath_hall", "steam_rooms", 2], ["spa_bath_hall", "spa_boiler_room", 2], ["spa_boiler_room", "tunnel_junction", 3],
                 ["tunnel_junction", "valve_gallery", 3], ["valve_gallery", "bank_vault_floor", 3], ["bank_vault_floor", "bank_vault", 1],
                 ["bank_vault", "trust_room", 1], ["bank_vault", "bank_floor", 2], ["tunnel_junction", "hotel_laundry", 2],
                 ["hotel_laundry", "hotel_stairs", 2], ["tunnel_junction", "hot_spring_source", 2]],
     "edges": [
         {"from": "spa_boiler_room", "to": "tunnel_junction", "length_m": 35, "type": "service_tunnel"},
         {"from": "tunnel_junction", "to": "valve_gallery", "length_m": 40, "type": "service_tunnel"},
         {"from": "valve_gallery", "to": "bank_vault_floor", "length_m": 45, "type": "service_tunnel", "note": "runs under Main Street"},
         {"from": "bank_vault_floor", "to": "bank_vault", "length_m": 4, "type": "blast_hole"},
         {"from": "tunnel_junction", "to": "hotel_laundry", "length_m": 110, "type": "service_tunnel"},
         {"from": "tunnel_junction", "to": "hot_spring_source", "length_m": 340, "type": "natural_passage", "note": "hot, wet, low"}],
     "stages": [
         {"stage": 1, "name": "Casing", "nodes": ["spa_bath_hall", "steam_rooms", "spa_boiler_room", "tunnel_junction", "valve_gallery"], "mission": "ch5_taking_the_waters", "goal": "pose as guests; find the tunnel under the bank"},
         {"stage": 2, "name": "In from below", "nodes": ["valve_gallery", "bank_vault_floor", "bank_vault", "trust_room"], "mission": "ch5_one_last_job", "goal": "four perfect minutes, then the reveal"},
         {"stage": 3, "name": "Bank shootout", "nodes": ["bank_floor"], "mission": "ch5_one_last_job", "goal": "Ironside at the doors; fight back down"},
         {"stage": 4, "name": "Steam baths", "nodes": ["valve_gallery", "spa_bath_hall", "steam_rooms"], "mission": "ch5_one_last_job", "goal": "fog and boiling pipes as Ironside floods the tunnels"},
         {"stage": 5, "name": "Empty hotel", "nodes": ["hotel_laundry", "hotel_stairs"], "mission": "ch5_one_last_job", "goal": "up through the hotel to the horses; then the chase out of town"}],
     "total_passage_m": 0},
]

# Building-scale interiors that are whole mission spaces (blocking notes for level builders).
INTERIORS = [
    {"id": "harrowgate_hall_house", "name": "Harrowgate Hall and the Harvest Ball grounds", "ref": {"kind": "settlement", "id": "harrowgate_hall"}, "owner": "ht",
     "missions": ["ch2_casing_the_hall", "ch2_below_stairs", "ch2_harvest_ball"], "floors": 4, "footprint_m": [70, 34],
     "rooms": [
         {"id": "servants_entrance", "floor": 0, "size_m": [8, 6], "note": "kitchen yard door; caterers come in here"},
         {"id": "kitchens", "floor": 0, "size_m": [24, 14], "note": "ranges, sculleries, the ice-swan cold room"},
         {"id": "servants_passages", "floor": "all", "size_m": [1.2, 260], "note": "hidden corridors and back stairs reaching every room; Grisewood's route"},
         {"id": "great_hall", "floor": 1, "size_m": [20, 14], "note": "double staircase"},
         {"id": "ballroom", "floor": 1, "size_m": [32, 18], "note": "dance minigame; champagne tower; french windows to the terrace"},
         {"id": "gallery", "floor": 2, "size_m": [40, 6], "note": "family portraits incl. Cornelius aged twelve"},
         {"id": "library", "floor": 1, "size_m": [18, 12], "note": "Latin inscriptions (Pratt Habit Check)"},
         {"id": "strongroom", "floor": -1, "size_m": [10, 8], "note": "family silver, Thaddeus's correspondence; reached during the fireworks"},
         {"id": "armoury", "floor": -1, "size_m": [10, 6], "note": "heirloom engraved rifle (reward)"},
         {"id": "kitchen_garden", "floor": "grounds", "size_m": [60, 40], "note": "walled garden; night entry in ch2_below_stairs; dogs who know him"},
         {"id": "fireworks_lawn", "floor": "grounds", "size_m": [140, 80], "note": "terrace and lawn above the Dawdle; marquee, band, fireworks barges"},
         {"id": "poplar_avenue", "floor": "grounds", "size_m": [12, 900], "note": "the getaway: landau chase down the avenue to Harrowgate Hall Drive"},
         {"id": "park_wall", "floor": "grounds", "size_m": [1, 2600], "note": "scouted on foot in ch2_casing_the_hall"}]},
    {"id": "splinter_great_sawmill_floor", "name": "Splinter Great Sawmill", "ref": {"kind": "poi", "id": "splinter_great_sawmill"}, "owner": "ht",
     "missions": ["ch3_sawmill"], "floors": 3, "footprint_m": [24, 70],
     "rooms": [{"id": "log_pond", "floor": 0, "size_m": [60, 40], "note": "flume outfall; logs as moving cover"},
               {"id": "carriage_floor", "floor": 1, "size_m": [20, 60], "note": "log carriages on 60 m of rail driving at the head saw"},
               {"id": "head_saw", "floor": 1, "size_m": [8, 8], "note": "spinning blade hazard"},
               {"id": "catwalks", "floor": 2, "size_m": [2, 120], "note": "two levels of catwalks; Ironside riflemen"},
               {"id": "water_wheel", "floor": 0, "size_m": [4, 12], "note": "12 m wheel; climbable"},
               {"id": "lumber_yard", "floor": 0, "size_m": [80, 60], "note": "stacks; exit to the Old Ore Road"}]},
    {"id": "the_prosperity", "name": "The Prosperity (Ironside riverboat)", "ref": {"kind": "riverboat", "id": "prosperity"},
     "missions": ["ch6_the_prosperity"], "floors": 3, "footprint_m": [60, 14],
     "rooms": [{"id": "paddle_wheel", "floor": 0, "size_m": [10, 8], "note": "stern wheel; cross it to board"},
               {"id": "boiler_deck", "floor": 1, "size_m": [40, 12], "note": "furnaces, crew"},
               {"id": "card_salon", "floor": 2, "size_m": [20, 10], "note": "Thaddeus and Virgil talk here"},
               {"id": "staterooms", "floor": 2, "size_m": [30, 10], "note": "the Consolidation Ledger is in Thaddeus's"},
               {"id": "pilot_house", "floor": 3, "size_m": [5, 5], "note": ""}]},
    {"id": "union_terminal", "name": "Grand Terminus Union Terminal", "ref": {"kind": "landmark", "id": "grand_terminus_union_station"}, "owner": "ht",
     "missions": ["ch7_union_terminal", "ch7_the_big_city"], "floors": 3, "footprint_m": [140, 40],
     "rooms": [{"id": "concourse", "floor": 0, "size_m": [120, 30], "note": "iron-and-glass hall; the concourse clock hangs in the middle"},
               {"id": "glass_roof", "floor": 3, "size_m": [140, 90], "note": "walkable iron ribs 30 m up; drop onto the Iron Sovereign"},
               {"id": "clock_tower", "floor": "tower", "size_m": [10, 10], "note": "48 m; the clock strikes during the fight"},
               {"id": "platforms", "floor": 0, "size_m": [12, 300], "note": "12 platforms, moving trains on 4 of them"},
               {"id": "exposition_platform", "floor": 0, "size_m": [12, 120], "note": "the Iron Sovereign on display, coupled to the Exposition Line"},
               {"id": "ticket_hall", "floor": 0, "size_m": [30, 20], "note": "Hob brings the horses through here"}]},
    {"id": "palace_of_progress", "name": "Palace of Progress (Convention floor)", "ref": {"kind": "landmark", "id": "convention_hall_of_the_grand_continental_railway_convention_and_exposition"},
     "missions": ["ch7_through_the_wall", "ch7_roll_call"], "floors": 2, "footprint_m": [120, 70],
     "rooms": [{"id": "north_wall", "floor": 0, "size_m": [120, 2], "note": "the Exposition Line runs up to it; the Iron Sovereign comes through here (blown or rammed)"},
               {"id": "display_spur", "floor": 0, "size_m": [4, 35], "note": "the last 35 m of the Exposition Line, inside the hall"},
               {"id": "convention_floor", "floor": 0, "size_m": [100, 50], "note": "delegates' benches by railroad; Judge Stroud's dais at the south end"},
               {"id": "turntable", "floor": 0, "size_m": [30, 30], "note": "30 m display turntable at the hall centre: the Coldwell duel"},
               {"id": "display_engines", "floor": 0, "size_m": [90, 40], "note": "six display locomotives as cover"},
               {"id": "galleries", "floor": 1, "size_m": [120, 8], "note": "press and public galleries under the 45 m dome"}]},
    {"id": "territory_courthouse", "name": "Territory Courthouse", "ref": {"kind": "landmark", "id": "courthouse_and_jail"},
     "missions": ["ch7_the_courthouse"], "floors": 3, "footprint_m": [36, 30],
     "rooms": [{"id": "records_hall", "floor": -1, "size_m": [30, 20], "note": "stacks of files; stealth section"},
               {"id": "courtroom", "floor": 1, "size_m": [24, 18], "note": "the in-absentia trial; shootout; Bligh in the gallery"},
               {"id": "judges_chambers", "floor": 1, "size_m": [8, 6], "note": ""},
               {"id": "cells", "floor": -1, "size_m": [12, 10], "note": "gallows yard round the back"}]},
    {"id": "railway_club", "name": "The Railway Club", "ref": {"kind": "landmark", "id": "the_extremely_private_club"},
     "missions": ["ch7_the_velvet_hand"], "floors": 3, "footprint_m": [24, 24],
     "rooms": [{"id": "members_lounge", "floor": 1, "size_m": [18, 12], "note": "the burglary during dinner"},
               {"id": "dining_room", "floor": 0, "size_m": [20, 10], "note": "every member recognises him"},
               {"id": "credentials_safe", "floor": 2, "size_m": [4, 3], "note": "Convention credentials"}]},
    {"id": "imperial_opera_house", "name": "Imperial Opera House (shuttered)", "ref": {"kind": "landmark", "id": "terminus_opera_house"},
     "missions": ["ch7_the_velvet_hand"], "floors": 4, "footprint_m": [40, 60],
     "rooms": [{"id": "auditorium", "floor": 0, "size_m": [30, 30], "note": "dust sheets over 1,200 seats"},
               {"id": "backstage", "floor": 0, "size_m": [36, 14], "note": "the Velvet Hand's base"},
               {"id": "fly_tower", "floor": 3, "size_m": [20, 14], "note": "ropes and catwalks"}]},
]
RIVERBOATS_STORY = [
    {"id": "prosperity", "name": "The Prosperity (Ironside riverboat)", "stops": [], "speed_mps": 3, "owner": "ironside",
     "route_river": "bayou_lethargic", "note": "patrols the bayou channel between Lake Murk's outlet and the Gulf; boardable in ch6_the_prosperity", "story_missions": ["ch6_the_prosperity"]},
]


# ============================================================================
# PIPELINE
# ============================================================================
xs = np.arange(NX) * SP
zs = np.arange(NZ) * SP
GX, GZ = np.meshgrid(xs, zs)          # shape (NZ, NX)


def sample(H, x, z):
    x = np.asarray(x, float); z = np.asarray(z, float)
    fx = np.clip(x / SP, 0, NX - 1.000001)
    fz = np.clip(z / SP, 0, NZ - 1.000001)
    i = np.floor(fx).astype(int); j = np.floor(fz).astype(int)
    tx = fx - i; tz = fz - j
    return (H[j, i] * (1 - tx) * (1 - tz) + H[j, i + 1] * tx * (1 - tz) + H[j + 1, i] * (1 - tx) * tz + H[j + 1, i + 1] * tx * tz)


def slope_at(H, x, z, d=50.0):
    gx = (sample(H, x + d, z) - sample(H, x - d, z)) / (2 * d)
    gz = (sample(H, x, z + d) - sample(H, x, z - d)) / (2 * d)
    return np.hypot(gx, gz)


def lake_poly(L):
    return ellipse_poly(L["c"][0], L["c"][1], L["rx"], L["rz"], n=28, wobble=0.06, seed=hash(L["id"]) % 1000 if False else sum(map(ord, L["id"])), rot=L["rot"])


PASSES = [
    # The Yonder Gap corridor: the H.T. surveyors' reason for choosing this saddle.
    {"id": "yonder_gap_corridor", "name": "Yonder Gap Corridor", "half_width_m": 260, "wall": 0.10, "falloff_m": 900,
     "pts": [(0, 5850, 212), (1700, 5870, 180), (3400, 6060, 145), (5000, 6320, 114), (5600, 6450, 105)]},
]


def build_terrain(log):
    # 1. Gaussian-blended control field
    num = np.zeros_like(GX); den = np.zeros_like(GX)
    for x, z, h in CONTROL:
        w = np.exp(-((GX - x) ** 2 + (GZ - z) ** 2) / (2 * CONTROL_SIGMA ** 2))
        num += w * h; den += w
    H = num / np.maximum(den, 1e-9)
    # 2. ridges
    for r in RIDGES:
        pts = np.array([(p[0], p[1]) for p in r["pts"]], float)
        crest = np.array([p[2] for p in r["pts"]], float)
        d, t = polyline_dist(GX, GZ, pts)
        c = np.interp(t, chainage(pts), crest)
        f = np.exp(-(d / r["width_m"]) ** 2)
        H = H + np.maximum(0, c - H) * f
    # 3. mesas
    for m in MESAS:
        d = np.hypot(GX - m["c"][0], GZ - m["c"][1])
        e = max(m["edge_m"], 150)
        t = np.clip((d - m["r_m"]) / e, 0, 1)
        f = 1 - (t * t * (3 - 2 * t))
        H = H + np.maximum(0, m["top_m"] - H) * f
    # 4. passes: gentle troughs that guarantee a graded corridor through high ground
    for r in PASSES:
        pts = np.array([(p[0], p[1]) for p in r["pts"]], float)
        lvl = np.array([p[2] for p in r["pts"]], float)
        d, t = polyline_dist(GX, GZ, pts)
        c = np.interp(t, chainage(pts), lvl)
        target = c + np.maximum(0, d - r["half_width_m"]) * r["wall"]
        t = np.clip((d - r["half_width_m"]) / r["falloff_m"], 0, 1)
        f = 1 - t * t * (3 - 2 * t)          # only reshapes ground near the corridor
        H = H - f * np.maximum(0, H - target)
    # 5. sea
    sea = pip(GX, GZ, SEA_POLY)
    coast_edges = [p for p in SEA_POLY if not (p[0] in (0, XMAX) or p[1] in (0, ZMAX))]
    coast_line = [SEA_POLY[0]] + coast_edges + [SEA_POLY[-2]]
    dc, _ = polyline_dist(GX, GZ, coast_line)
    H = np.where(sea, -np.minimum(35.0, 1.5 + dc * 0.025), np.maximum(H, 0.8))
    # 6. lakes
    for L in LAKES:
        poly = lake_poly(L)
        inside = pip(GX, GZ, poly)
        ca, sa = math.cos(-L["rot"]), math.sin(-L["rot"])
        dx, dz = GX - L["c"][0], GZ - L["c"][1]
        u = (dx * ca - dz * sa) / L["rx"]; v = (dx * sa + dz * ca) / L["rz"]
        rr = np.clip(u * u + v * v, 0, 1)
        bed = L["level_m"] - 0.4 - L["depth_m"] * np.sqrt(1 - rr)
        H = np.where(inside, np.minimum(H, bed), H)
        ring = (~inside) & (np.hypot(u, v) < 1.35)
        H = np.where(ring, np.maximum(H, L["level_m"] + 0.6), H)
    return H, sea


def in_any_lake(x, z):
    x = np.asarray(x, float); z = np.asarray(z, float)
    res = np.zeros(x.shape, bool); lev = np.full(x.shape, np.nan)
    for L in LAKES:
        m = pip(x, z, lake_poly(L))
        res |= m; lev = np.where(m, L["level_m"], lev)
    return res, lev


def river_profile(H, R):
    pts = [(p[0], p[1]) for p in R["pts"]]
    S, s = resample(pts, 20.0)
    cum = chainage(pts)
    h = sample(H, S[:, 0], S[:, 1])
    inl, lev = in_any_lake(S[:, 0], S[:, 1])
    h = np.where(inl, lev, h)
    auth = [(cum[i], p[2]) for i, p in enumerate(R["pts"]) if p[2] is not None]
    if auth:
        a = np.interp(s, [c for c, _ in auth], [e for _, e in auth])
        h = np.minimum(h, a)
    p = np.minimum.accumulate(h)
    return S, s, p, inl


PAD_ELEV = {}


VALLEY_REACH = 500.0


def carve_rivers(H, log):
    profiles = {}
    byid = {R["id"]: R for R in RIVERS}
    for rid in CARVE_ORDER:
        R = byid[rid]
        S, s, p, inl = river_profile(H, R)
        x0, x1 = S[:, 0].min() - 600, S[:, 0].max() + 600
        z0, z1 = S[:, 1].min() - 600, S[:, 1].max() + 600
        m = (GX >= x0) & (GX <= x1) & (GZ >= z0) & (GZ <= z1)
        nx_, nz_ = GX[m], GZ[m]
        best = np.full(nx_.shape, np.inf); bi = np.zeros(nx_.shape, int)
        for k in range(0, len(S), 200):
            blk = S[k:k + 200]
            d = np.hypot(nx_[:, None] - blk[None, :, 0], nz_[:, None] - blk[None, :, 1])
            a = d.argmin(1); dm = d[np.arange(len(a)), a]
            u = dm < best
            best = np.where(u, dm, best); bi = np.where(u, a + k, bi)
        tgt = p[bi] + np.maximum(0, best - R["d0"]) * R["wall"]
        lakenode, _ = in_any_lake(nx_, nz_)
        protect = np.zeros(nx_.shape, bool)
        cur = H[m]
        # the valley only reshapes ground within VALLEY_REACH of the channel; beyond that the
        # mountains keep their height (a global min() would shave every nearby peak)
        tt = np.clip((best - R["d0"]) / VALLEY_REACH, 0, 1)
        f = 1 - tt * tt * (3 - 2 * tt)
        H[m] = np.where(lakenode | protect, cur, cur - f * np.maximum(0, cur - tgt))
        profiles[rid] = (S, s, p, inl)
    # settlement pads, after the valleys exist; nodes on a channel floor are left alone
    for sid, S_ in SETTLEMENTS.items():
        (x, z), pr, pe = S_[1], max(S_[3], 200), S_[4]
        d = np.hypot(GX - x, GZ - z)
        near = np.zeros(GX.shape, bool); bedmin = None
        for rid2 in CARVE_ORDER:
            S2, s2, p2, _ = profiles[rid2]
            dd = np.hypot(S2[:, 0] - x, S2[:, 1] - z)
            k = int(dd.argmin())
            if dd[k] < pr + 150:
                bedmin = p2[k] if bedmin is None else min(bedmin, p2[k])
            if dd.min() < pr + 400:
                dn, _ = polyline_dist(GX, GZ, S2)
                near |= dn < byid[rid2]["d0"] + 30
        if pe is None:
            m = (d < pr) & ~near
            pe = float(np.median(H[m])) if m.any() else float(sample(H, x, z))
            if bedmin is not None:
                pe = min(pe, float(bedmin) + 4.0)
        PAD_ELEV[sid] = pe
        t = np.clip((d - pr * 0.8) / (pr * 0.6), 0, 1)
        w = 1 - (t * t * (3 - 2 * t))
        w = np.where(near, 0.0, w)
        H = H * (1 - w) + pe * w
    # joint fix loop: sampled terrain along every course must be non-increasing
    for it in range(80):
        nviol = 0
        for rid in CARVE_ORDER:
            S, s, p, inl = profiles[rid]
            S2, s2 = resample([(q[0], q[1]) for q in byid[rid]["pts"]], 10.0)
            h = sample(H, S2[:, 0], S2[:, 1])
            il, lev = in_any_lake(S2[:, 0], S2[:, 1])
            h = np.where(il, lev, h)
            r = np.minimum.accumulate(h)
            bad = np.where((h > r + 0.05) & ~il)[0]
            nviol += len(bad)
            for k in bad:
                fx, fz = S2[k, 0] / SP, S2[k, 1] / SP
                i, j = int(min(fx, NX - 2)), int(min(fz, NZ - 2))
                for jj, ii in ((j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)):
                    if not in_any_lake(np.array([ii * SP]), np.array([jj * SP]))[0][0]:
                        H[jj, ii] = min(H[jj, ii], r[k] - 0.01)
        if nviol == 0:
            break
    log.append("river fix iterations: %d" % (it + 1))
    # a lake on a river cannot stand above the bed that feeds it: lower its surface
    for rid in CARVE_ORDER:
        S2, s2 = resample([(q[0], q[1]) for q in byid[rid]["pts"]], 10.0)
        h = sample(H, S2[:, 0], S2[:, 1])
        for L in LAKES:
            il = pip(S2[:, 0], S2[:, 1], lake_poly(L))
            if il.any():
                k = int(np.argmax(il))
                upstream = float(h[:k].min()) if k > 0 else L["level_m"]
                if upstream < L["level_m"]:
                    log.append("lake %s surface lowered %.2f -> %.2f m to match its inflow" % (L["id"], L["level_m"], upstream - 0.05))
                    L["level_m"] = round(upstream - 0.05, 2)
    return H


def grade_profile(h, ds, g, q=None):
    """Formation level under a hard grade limit that minimises total |cut|+|fill|
    (L1, so the line hugs the ground where it can and concentrates the excess
    into a few tunnels or bridges). Dynamic programme over 0.1 m levels."""
    n = len(h)
    lo, hi = float(h.min()) - 40, float(h.max()) + 40
    k = 6
    q = g * ds / k
    lv = np.arange(lo, hi, q)
    C = np.abs(lv - h[0])
    back = np.zeros((n, len(lv)), np.int16)
    for i in range(1, n):
        best = C.copy(); arg = np.zeros(len(lv), np.int16)
        for sh in range(1, k + 1):
            up = np.concatenate([C[sh:], np.full(sh, np.inf)])     # came from level + sh
            dn = np.concatenate([np.full(sh, np.inf), C[:-sh]])    # came from level - sh
            m = up < best; best = np.where(m, up, best); arg = np.where(m, sh, arg)
            m = dn < best; best = np.where(m, dn, best); arg = np.where(m, -sh, arg)
        back[i] = arg
        C = best + np.abs(lv - h[i])
    idx = np.empty(n, int); idx[-1] = int(C.argmin())
    for i in range(n - 1, 0, -1):
        idx[i - 1] = idx[i] + back[i][idx[i]]
    p = lv[idx]
    pad = np.concatenate([np.full(3, p[0]), p, np.full(3, p[-1])])
    return np.convolve(pad, np.ones(7) / 7, mode="same")[3:-3]


def runs(mask):
    out = []; i = 0; n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j + 1 < n and mask[j + 1]:
                j += 1
            out.append((i, j)); i = j + 1
        else:
            i += 1
    return out


def resolve_pts(pts, stations_xy=None):
    out = []
    for p in pts:
        out.append(tuple(SETTLEMENTS[p][1]) if isinstance(p, str) else tuple(p))
    return out


def river_width_at(R, frac):
    return R["w"][0] + (R["w"][1] - R["w"][0]) * frac


def apply_structure_overrides(Rl, strs, S, s, prof, H):
    """Rename / reshape the river crossings the story names (STRUCTURE_OVERRIDES)."""
    for x in list(strs):
        if x["type"] != "bridge":
            continue
        ov = STRUCTURE_OVERRIDES.get((Rl["id"], x["crosses"]))
        if not ov:
            continue
        ch = x["chainage_m"]
        autos = [y for y in strs if y is not x and y["type"] in ("trestle", "embankment") and "km" in y["name"]
                 and y["chainage_m"] <= ch + 450 and y["chainage_m"] + y["length_m"] >= ch - 450]
        if ov.get("merge"):
            # the whole run where the formation stands > 10 m above the ground, around the crossing
            gr = sample(H, S[:, 0], S[:, 1])
            high = (prof - gr) > 10
            kc = int(np.clip(np.searchsorted(s, ch), 0, len(S) - 1))
            a_, b_ = kc, kc
            while a_ > 0 and high[a_ - 1]: a_ -= 1
            while b_ < len(S) - 1 and high[b_ + 1]: b_ += 1
            lo = min(s[a_], ch - 30); hi = max(s[b_], ch + 30)
        else:
            L_ = ov.get("length_m", x["length_m"])
            lo, hi = ch - L_ / 2, ch + L_ / 2
        for y in autos:
            if y["chainage_m"] <= hi + 50 and y["chainage_m"] + y["length_m"] >= lo - 50:
                strs.remove(y)
        k = int(np.clip(np.searchsorted(s, (lo + hi) / 2), 0, len(S) - 1))
        ka, kb = int(np.searchsorted(s, lo)), int(np.searchsorted(s, hi))
        ground = sample(H, S[ka:kb + 1, 0], S[ka:kb + 1, 1]) if kb > ka else sample(H, S[k:k + 1, 0], S[k:k + 1, 1])
        x.update({"type": ov.get("type", "bridge"), "kind": ov.get("kind", x["kind"]), "name": ov["name"],
                  "chainage_m": r1(lo) if ov.get("type") == "trestle" else x["chainage_m"], "length_m": r1(hi - lo),
                  "max_height_m": r1(float(np.max(prof[ka:kb + 1] - ground)) if kb > ka else 0.0)})
        if ov.get("type") == "trestle":
            x["pos"] = rp([S[k]])[0]
        for k_ in ("story_missions", "aliases", "switch_to", "note"):
            if k_ in ov:
                x[k_] = ov[k_]


def build_rails(H, sea, river_geo, log, checks):
    lines, structures = [], []
    tn = iter(TUNNEL_NAMES)
    total_km = 0.0
    all_ok = True
    for Rl in RAILS:
        pts = resolve_pts(Rl["pts"])
        g = GRADE_LIMIT[Rl["class"]]
        S, s = resample(pts, 20.0)
        h = sample(H, S[:, 0], S[:, 1])
        L_m = s[-1]
        total_km += L_m / 1000
        if Rl["class"] == "incline":
            prof = np.interp(s, [0, L_m], [h[0], h[-1]])
        else:
            prof = grade_profile(h, 20.0, g)
        grade = np.abs(np.diff(prof)) / 20.0
        maxg = float(grade.max())
        dev = h - prof
        strs = []
        # river / lake crossings -> bridges
        for rid, (rpts, R) in river_geo.items():
            for pt, lp, lq in polyline_crossings(pts, rpts):
                frac = lq / chainage(rpts)[-1]
                w = river_width_at(R, frac)
                length = max(30, w * 1.6 + 20)
                kind = "steel_truss" if w > 40 else ("timber_trestle" if Rl["company"] == "southern_spite_and_pacific" else "deck_girder" if w > 12 else "stone_arch")
                if Rl["id"] == "ssp_spite_line" and rid == "west_pass":
                    kind = "swing_bridge"
                strs.append({"type": "bridge", "kind": kind, "name": "%s Bridge (%s)" % (R["name"].split(" (")[0], COMPANIES[Rl["company"]]["short"]),
                             "pos": [r1(pt[0]), r1(pt[1])], "chainage_m": r1(lp), "length_m": r1(length), "crosses": rid,
                             "deck_elev_m": r1(np.interp(lp, s, prof))})
        # profile-driven structures
        if Rl["class"] not in ("incline", "streetcar"):
            for a, b in runs(dev > 20):
                a2, b2 = a, b
                while a2 > 0 and dev[a2 - 1] > 8: a2 -= 1
                while b2 < len(dev) - 1 and dev[b2 + 1] > 8: b2 += 1
                strs.append({"type": "tunnel", "kind": "rock_tunnel", "name": next(tn, "Tunnel"), "pos": rp([S[(a2 + b2) // 2]])[0],
                             "chainage_m": r1(s[a2]), "length_m": r1(s[b2] - s[a2]), "max_cover_m": r1(dev[a2:b2 + 1].max())})
            for a, b in runs((dev > 4) & (dev <= 20)):
                if s[b] - s[a] >= 60:
                    strs.append({"type": "cutting", "name": "Cutting at km %.1f" % (s[a] / 1000), "pos": rp([S[(a + b) // 2]])[0], "chainage_m": r1(s[a]),
                                 "length_m": r1(s[b] - s[a]), "max_depth_m": r1(dev[a:b + 1].max())})
            for a, b in runs(dev < -10):
                ch = s[a]
                if any(x["type"] == "bridge" and abs(x["chainage_m"] - ch) < 200 for x in strs):
                    continue
                strs.append({"type": "trestle", "kind": "timber_trestle" if Rl["company"] != "harrowgate_transcontinental" else "iron_viaduct",
                             "name": "%s Trestle km %.1f" % (COMPANIES[Rl["company"]]["short"], ch / 1000), "pos": rp([S[(a + b) // 2]])[0],
                             "chainage_m": r1(ch), "length_m": r1(max(40, s[b] - s[a])), "max_height_m": r1(-dev[a:b + 1].min())})
            for a, b in runs((dev < -3) & (dev >= -10)):
                if s[b] - s[a] >= 80:
                    strs.append({"type": "embankment", "name": "Embankment km %.1f" % (s[a] / 1000), "pos": rp([S[(a + b) // 2]])[0],
                                 "chainage_m": r1(s[a]), "length_m": r1(s[b] - s[a]), "max_fill_m": r1(-dev[a:b + 1].min())})
        # water: rail over sea/lake must be bridged
        inl, _ = in_any_lake(S[:, 0], S[:, 1])
        wet = inl | (h <= 0.3)
        for a, b in runs(wet):
            ch = s[a]
            if not any(x["type"] in ("bridge", "trestle") and x["chainage_m"] - 150 <= ch <= x["chainage_m"] + x["length_m"] + 150 for x in strs):
                strs.append({"type": "trestle", "kind": "pile_trestle", "name": "%s Water Trestle km %.1f" % (COMPANIES[Rl["company"]]["short"], ch / 1000),
                             "pos": rp([S[(a + b) // 2]])[0], "chainage_m": r1(ch), "length_m": r1(max(40, s[b] - s[a] + 40)), "max_height_m": 3.0})
        apply_structure_overrides(Rl, strs, S, s, prof, H)
        own = COMPANY_OWNER[Rl["company"]]
        for x in strs:
            x["owner"] = own
        strs.sort(key=lambda x: x["chainage_m"])
        tun_len = sum(x["length_m"] for x in strs if x["type"] == "tunnel")
        ok = maxg <= g + 1e-6 and (tun_len <= 0.20 * L_m and all(x["length_m"] <= 1500 for x in strs if x["type"] == "tunnel"))
        all_ok &= ok
        # stations
        sts = []
        cum = s
        for sid, nm in Rl["stations"]:
            c = np.array(SETTLEMENTS[sid][1], float)
            d = np.hypot(S[:, 0] - c[0], S[:, 1] - c[1]); k = int(d.argmin())
            sts.append({"settlement": sid, "name": nm, "pos": rp([S[k]])[0], "chainage_m": r1(cum[k]), "elev_m": r1(prof[k]),
                        "dist_from_centre_m": r1(d[k]), "platform_length_m": 120 if Rl["class"] in ("main",) else 80})
        for xy, nm in Rl.get("halts", []):
            d = np.hypot(S[:, 0] - xy[0], S[:, 1] - xy[1]); k = int(d.argmin())
            sts.append({"settlement": None, "name": nm, "pos": rp([S[k]])[0], "chainage_m": r1(cum[k]), "elev_m": r1(prof[k]), "platform_length_m": 40})
        sts.sort(key=lambda x: x["chainage_m"])
        for st in sts:
            st["owner"] = own
            meta = HALT_META.get(st["name"], {})
            for k_, v_ in meta.items():
                if k_ not in ("water_tower",):
                    st[k_] = v_
            if "milepost_at_chainage_0" in Rl:
                st["milepost"] = round(Rl["milepost_at_chainage_0"] + st["chainage_m"] / 1609.344, 2)
        # water towers: every station on non-streetcar lines + max spacing 6 km
        towers = []
        if Rl["class"] not in ("streetcar", "incline"):
            last = -1e9
            for st in sts:
                if st["settlement"]:
                    towers.append({"name": "%s Water Tower" % st["name"].split(" (")[0], "chainage_m": st["chainage_m"], "pos": st["pos"]})
                    last = st["chainage_m"]
            ch = 0.0
            while ch < L_m:
                if all(abs(ch - t["chainage_m"]) > 3000 for t in towers) and ch > 1500:
                    k = int(np.searchsorted(s, ch))
                    towers.append({"name": "%s Tank km %.1f" % (COMPANIES[Rl["company"]]["short"], ch / 1000), "chainage_m": r1(ch), "pos": rp([S[min(k, len(S) - 1)]])[0]})
                ch += 3000
            for st in sts:
                if HALT_META.get(st["name"], {}).get("water_tower"):
                    towers.append({"name": st["name"], "chainage_m": st["chainage_m"], "pos": st["pos"], "coal_stage": bool(HALT_META[st["name"]].get("coal_stage"))})
            for t in towers:
                t["owner"] = own
            towers.sort(key=lambda t: t["chainage_m"])
        sidings = [{"name": "%s passing siding" % st["name"], "chainage_m": st["chainage_m"], "length_m": 400 if Rl["class"] == "main" else 250, "owner": own}
                   for st in sts if Rl["class"] in ("main", "branch")]
        for sd in sidings:
            if sd["name"] in SIDING_ALIASES:
                sd["aliases"] = SIDING_ALIASES[sd["name"]]
        verts = densify(pts, 100.0)
        V = np.array(verts)
        vs = chainage(verts)
        ve = np.interp(vs, s, prof)
        lines.append({"id": Rl["id"], "name": Rl["name"], "company": Rl["company"], "class": Rl["class"], "gauge_mm": GAUGE[Rl["gauge"]],
                      "double_track": Rl.get("double_track", False), "private": Rl.get("private", False),
                      "max_grade_limit_pct": round(g * 100, 2), "max_grade_actual_pct": round(maxg * 100, 2), "length_m": r1(L_m),
                      "reversing_points": rp(Rl.get("reversing_points", [])),
                      "polyline": [[r1(x), r1(z), r1(e)] for (x, z), e in zip(verts, ve)],
                      "stations": sts, "structures": strs, "water_towers": towers, "sidings": sidings, "grade_ok": bool(ok), "owner": own,
                      **{k_: Rl[k_] for k_ in ("note", "aliases", "milepost_at_chainage_0") if k_ in Rl}})
        log.append("rail %-24s %6.2f km  max grade %.2f%% (limit %.1f%%)  tunnels %d (%.0f m)  bridges %d  trestles %d  %s" % (
            Rl["id"], L_m / 1000, maxg * 100, g * 100, sum(1 for x in strs if x["type"] == "tunnel"), tun_len,
            sum(1 for x in strs if x["type"] == "bridge"), sum(1 for x in strs if x["type"] == "trestle"), "OK" if ok else "FAIL"))
    checks.append(("rail grades within limits (tunnels <= 20% of a line, none > 1.5 km)", all_ok, "%.1f km of track" % total_km))
    return lines, total_km


def build_roads(H, river_geo, log, checks):
    roads, crossings = [], []
    total = 0.0
    for rid, name, typ, wps in ROADS:
        pts = resolve_pts(wps)
        L = chainage(pts)[-1]; total += L / 1000
        S, s = resample(pts, 25.0)
        h = sample(H, S[:, 0], S[:, 1])
        sm = np.convolve(np.pad(h, 4, mode="edge"), np.ones(9) / 9, mode="same")[4:-4]
        mg = float(np.max(np.abs(np.diff(sm)) / 25.0)) if len(sm) > 1 else 0.0
        verts = densify(pts, 100.0)
        for rv, (rpts, R) in river_geo.items():
            for pt, lp, lq in polyline_crossings(pts, rpts):
                w = river_width_at(R, lq / chainage(rpts)[-1])
                dep = R["depth"][0] + (R["depth"][1] - R["depth"][0]) * lq / chainage(rpts)[-1]
                if typ == "main_road" or w > 25 or dep > 1.2:
                    kind = "ferry" if w > 60 and typ != "main_road" else "bridge"
                else:
                    kind = "ford"
                crossings.append({"road": rid, "river": rv, "kind": kind, "pos": [r1(pt[0]), r1(pt[1])], "river_width_m": r1(w), "depth_m": r1(dep),
                                  "name": "%s %s" % (name.replace("The ", ""), {"ford": "Ford", "bridge": "Bridge", "ferry": "Ferry"}[kind])})
                if (rid, rv) in ROAD_CROSSING_NAMES:
                    nm_, ms_, extra_ = ROAD_CROSSING_NAMES[(rid, rv)]
                    crossings[-1].update({"aliases": [crossings[-1]["name"]], "name": nm_, "story_missions": ms_, **extra_})
        roads.append({"id": rid, "name": name, "type": typ, "width_m": ROAD_WIDTH[typ], "length_m": r1(L),
                      "max_terrain_grade_pct": round(mg * 100, 1),
                      "connects": [w for w in wps if isinstance(w, str)], "polyline": rp(verts)})
    # connectivity: union-find over settlements via roads
    parent = {k: k for k in SETTLEMENTS}

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for r in roads:
        c = r["connects"]
        for a, b in zip(c[:-1], c[1:]):
            parent[find(a)] = find(b)
        # also any settlement within its radius of the road
        P = np.array(r["polyline"])
        for sid, S_ in SETTLEMENTS.items():
            d, _ = polyline_dist(np.array([S_[1][0]]), np.array([S_[1][1]]), P)
            if d[0] <= S_[2] and c:
                parent[find(sid)] = find(c[0])
    comps = {find(k) for k in SETTLEMENTS}
    checks.append(("roads connect every settlement", len(comps) == 1, "%d component(s), %d roads, %.1f km" % (len(comps), len(roads), total)))
    log.append("road crossings: %d bridges, %d fords, %d ferries" % tuple(sum(1 for c in crossings if c["kind"] == k) for k in ("bridge", "ford", "ferry")))
    return roads, crossings, total


def plan_settlement(sid, S, rails_out, rnd):
    name, (cx, cz), rad, pr, pe, pop, arch, motto, services, plan, axis, reg = S
    svc = services.split()
    a = math.radians(axis)
    ux, uz = math.cos(a), math.sin(a)          # along-street
    vx, vz = -uz, ux                             # across-street
    out = []

    def put(kind, along, across, rot_deg, nm=None):
        w, d, st = FOOT.get(kind, (10, 12, 1))
        dx = along * ux + across * vx; dz = along * uz + across * vz
        out.append({"kind": kind, "name": nm or kind.replace("_", " ").title(), "footprint_m": [w, d], "storeys": st,
                    "offset_m": [r1(dx), r1(dz)], "rotation_deg": r1(rot_deg % 360)})
    # station: place where the rail actually passes
    station_off = None
    for L in rails_out:
        for st in L["stations"]:
            if st["settlement"] == sid:
                station_off = [st["pos"][0] - cx, st["pos"][1] - cz]
    ordered = [k for k in svc if k != "train_station" and k != "private_station"]
    if plan in ("main_street", "grid"):
        street_w = 20 if plan == "main_street" else 18
        slot = 0
        for k, kind in enumerate(ordered):
            w, d, st = FOOT.get(kind, (10, 12, 1))
            side = 1 if k % 2 == 0 else -1
            n = k // 2
            along = (n // 2 + 0.5) * 22 * (1 if n % 2 == 0 else -1)
            if plan == "grid" and n >= 6:     # spill to cross street
                along = ((n - 6) % 4 - 1.5) * 24
                side = side * (60 + (n - 6) // 4 * 50) / (street_w / 2 + d / 2)
            put(kind, along, side * (street_w / 2 + d / 2), axis + (90 if side > 0 else 270))
        nh = min(40, max(4, pop // 25))
        for k in range(nh):
            side = 1 if k % 2 else -1
            along = ((k // 2) - nh // 4) * 18
            across = side * (street_w / 2 + 50 + (k % 3) * 16)
            put("house", along, across, axis + (90 if side > 0 else 270), "House")
        if plan == "grid":
            grid = {"block_m": [80, 60], "street_width_m": street_w, "blocks_along": 4, "blocks_across": 3}
        else:
            grid = {"street_length_m": 2 * (len(ordered) // 4 + 2) * 22, "street_width_m": street_w}
    elif plan == "estate":
        put("mansion" if "mansion" in FOOT else "hotel", 0, 0, axis, "Harrowgate Hall (main house)")
        out[-1]["footprint_m"] = [70, 34]; out[-1]["storeys"] = 4
        for k, kind in enumerate(ordered):
            ang = 2 * math.pi * k / len(ordered)
            put(kind, 150 * math.cos(ang), 150 * math.sin(ang), math.degrees(ang) + 90)
        grid = {"forecourt_m": [120, 80], "formal_garden_m": [200, 140], "hedge_maze_m": [60, 60], "deer_park_radius_m": 300}
    elif plan == "fort":
        for k, kind in enumerate(ordered):
            ang = 2 * math.pi * k / len(ordered)
            put(kind, 55 * math.cos(ang), 55 * math.sin(ang), math.degrees(ang) + 90)
        grid = {"palisade_square_m": 160, "gates": ["east", "west"], "corner_blockhouses": 4, "parade_ground_m": [60, 60]}
    else:   # organic
        placed = []
        stilts = reg == "mudcat_bayou"
        kinds = ordered + (["stilt_house" if stilts else ("tent" if "camp" in arch else "cabin")] * min(30, max(4, pop // 8)))
        for kind in kinds:
            for _ in range(60):
                r = (0.15 + 0.75 * rnd.random()) * rad * (0.5 if kind in ordered else 0.85)
                ang = rnd.random() * 2 * math.pi
                x, z = r * math.cos(ang), r * math.sin(ang)
                if all(math.hypot(x - px, z - pz) > 16 for px, pz in placed):
                    placed.append((x, z)); break
            put(kind, x * ux + z * uz, x * vx + z * vz, rnd.random() * 360)
            if stilts:
                out[-1]["on_stilts_m"] = 2.0
        grid = {"path_network": "footpaths joining each building to its nearest two neighbours and the boat dock or main road"}
    if station_off:
        w, d, st = FOOT["train_station"]
        out.append({"kind": "train_station" if "private_station" not in svc else "private_station", "name": STATION_BUILDING_NAMES.get(sid, "%s Station" % name),
                    "footprint_m": [w, d], "storeys": st, "offset_m": [r1(station_off[0]), r1(station_off[1])], "rotation_deg": r1(axis), "aligned_to_rail": True})
    return {"type": plan, "axis_deg": axis, "layout": grid, "buildings": out, "building_count": len(out)}


def build_grand_terminus(H, rnd):
    districts, total = [], 0
    for did, nm, poly, kinds, lot, storeys, ax, block, target, note in GT_DISTRICTS:
        kl = kinds.split()
        xs_ = [p[0] for p in poly]; zs_ = [p[1] for p in poly]
        cand = []
        step_x = block[0] / 2.0; step_z = block[1] / 2.0
        x = min(xs_) + step_x / 2
        while x < max(xs_):
            z = min(zs_) + step_z / 2
            while z < max(zs_):
                cand.append((x, z)); z += step_z
            x += step_x
        cand = np.array(cand)
        ok = pip(cand[:, 0], cand[:, 1], poly)
        hh = sample(H, cand[:, 0], cand[:, 1])
        cand = cand[ok & (hh > 1.0)]
        # thin to target by deterministic shuffle, then fill with jittered extra points if short
        idx = list(range(len(cand))); rnd.shuffle(idx)
        pts = [tuple(cand[i]) for i in idx[:target]]
        tries = 0
        while len(pts) < target and tries < 2000:
            tries += 1
            x = rnd.uniform(min(xs_), max(xs_)); z = rnd.uniform(min(zs_), max(zs_))
            if pip(np.array([x]), np.array([z]), poly)[0] and sample(H, x, z) > 1.0 and all(math.hypot(x - a, z - b) > 22 for a, b in pts):
                pts.append((x, z))
        bl = []
        for k, (x, z) in enumerate(pts):
            kind = kl[k % len(kl)]
            bl.append({"kind": kind, "pos": [r1(x), r1(z)], "footprint_m": [lot[0], lot[1]], "storeys": storeys[0] + (k % (storeys[1] - storeys[0] + 1)), "rotation_deg": ax})
        total += len(bl)
        districts.append({"id": did, "name": nm, "polygon": rp(poly), "area_km2": round(poly_area(poly) / 1e6, 3),
                          "rules": {"kinds": kl, "lot_frontage_m": lot[0], "lot_depth_m": lot[1], "storeys": list(storeys), "street_axis_deg": ax,
                                    "block_m": list(block), "street_width_m": 16, "avenue_width_m": 24, "alley_width_m": 6},
                          "note": note, "buildings": bl})
    lms = [{"id": slug(n), "name": n, "kind": k, "pos": [r1(p[0]), r1(p[1])], "footprint_m": list(f), "storeys": st, "note": note}
           for n, k, p, f, st, note in GT_LANDMARKS]
    return districts, lms, total


def nudge(H, x, z, maxslope, avoid, settlements_xy):
    def ok(px, pz):
        if not (50 <= px <= XMAX - 50 and 50 <= pz <= ZMAX - 50):
            return False
        h = float(sample(H, px, pz))
        if h <= 0.6:
            return False
        if in_any_lake(np.array([px]), np.array([pz]))[0][0]:
            return False
        if float(slope_at(H, px, pz)) > maxslope:
            return False
        for (rpts, hw) in avoid:
            d, _ = polyline_dist(np.array([px]), np.array([pz]), rpts)
            if d[0] < hw:
                return False
        return True
    if ok(x, z):
        return x, z, 0.0
    for r in range(25, 825, 25):
        n = max(8, int(2 * math.pi * r / 25))
        for k in range(n):
            a = 2 * math.pi * k / n
            px, pz = x + r * math.cos(a), z + r * math.sin(a)
            if ok(px, pz):
                return px, pz, float(r)
    return x, z, -1.0


REGION_POLY_XY = {k: [RV[v] for v in vs] for k, vs in REGION_POLYS.items()}


def region_of(x, z):
    for k, poly in REGION_POLY_XY.items():
        if pip(np.array([x]), np.array([z]), poly)[0]:
            return k
    return None


def dijkstra(adj, src):
    dist = {src: 0.0}; pq = [(0.0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, 1e18):
            continue
        for v, w in adj.get(u, ()):
            nd = d + w
            if nd < dist.get(v, 1e18):
                dist[v] = nd; heapq.heappush(pq, (nd, v))
    return dist


def key(p):
    return (int(round(p[0])), int(round(p[1])))


def travel_matrix(roads, rails, majors):
    CANTER = 9.0
    adj = {}
    for r in roads:
        P = r["polyline"]
        for a, b in zip(P[:-1], P[1:]):
            w = math.hypot(b[0] - a[0], b[1] - a[1]) / CANTER
            adj.setdefault(key(a), []).append((key(b), w)); adj.setdefault(key(b), []).append((key(a), w))
    nodes = list(adj)
    NA = np.array(nodes, float)

    def near(p):
        return nodes[int(np.hypot(NA[:, 0] - p[0], NA[:, 1] - p[1]).argmin())]
    horse = {}
    for a in majors:
        d = dijkstra(adj, near(SETTLEMENTS[a][1]))
        horse[a] = {b: d.get(near(SETTLEMENTS[b][1])) for b in majors}
    # rail graph
    SPEED = {"main": 15.0, "branch": 11.0, "narrow": 7.0, "incline": 3.0, "streetcar": 5.0}
    radj = {}
    st_nodes = {}
    for L in rails:
        P = L["polyline"]
        sp = SPEED[L["class"]]
        for a, b in zip(P[:-1], P[1:]):
            w = math.hypot(b[0] - a[0], b[1] - a[1]) / sp
            radj.setdefault(key(a), []).append((key(b), w)); radj.setdefault(key(b), []).append((key(a), w))
        rn = list({key(p) for p in P}); RA = np.array(rn, float)
        for st in L["stations"]:
            if st["settlement"]:
                k = rn[int(np.hypot(RA[:, 0] - st["pos"][0], RA[:, 1] - st["pos"][1]).argmin())]
                st_nodes.setdefault(st["settlement"], []).append(k)
    for sid, ks in st_nodes.items():          # transfers within a settlement
        for a in ks:
            for b in ks:
                if a != b:
                    radj.setdefault(a, []).append((b, 240.0))
    # Grand Terminus: Union Station <-> Spite Street Depot by streetcar (10 min)
    train = {}
    for a in majors:
        train[a] = {}
        for b in majors:
            if a not in st_nodes or b not in st_nodes:
                train[a][b] = None; continue
            best = None
            for s0 in st_nodes[a]:
                d = dijkstra(radj, s0)
                for t in st_nodes[b]:
                    if t in d and (best is None or d[t] < best):
                        best = d[t]
            train[a][b] = best
    return horse, train


# ============================================================================
# STORY HELPERS
# ============================================================================
RENAMED_TO = {v["name"] for v in STORY_RENAMES.values() if "name" in v}


def apply_story_buildings(sid, plan, rails_out):
    used = set()
    for kind, nm, ms, owner in STORY_BUILDINGS.get(sid, []):
        for b in plan["buildings"]:
            if b["kind"] == kind and id(b) not in used:
                used.add(id(b))
                b["aliases"] = [b["name"]] if b["name"] != nm else []
                b["name"] = nm
                b["id"] = slug(sid + "_" + nm)
                if ms:
                    b["story_missions"] = ms
                if owner:
                    b["owner"] = owner
                break
    station_owner = {st["settlement"]: L["owner"] for L in rails_out for st in L["stations"] if st["settlement"]}
    for b in plan["buildings"]:
        if b["kind"] in ("train_station", "private_station") and sid in station_owner:
            b["owner"] = station_owner[sid]
        if sid in OWNER_SETTLEMENTS:
            b["owner"] = OWNER_SETTLEMENTS[sid]


def apply_city_story(districts, landmarks):
    for lm, (nm, kind, p, f, st, note) in zip(landmarks, GT_LANDMARKS):
        if nm in LANDMARK_RENAMES:
            new, ms = LANDMARK_RENAMES[nm]
            lm["aliases"] = [nm]
            lm["name"] = new
            lm["story_missions"] = ms
        if nm in LANDMARK_STORY:
            lm["story_missions"] = LANDMARK_STORY[nm]
        if nm in LANDMARK_OWNER:
            lm["owner"] = LANDMARK_OWNER[nm]
    for d in districts:
        if d["id"] in DISTRICT_ALIASES:
            d["aliases"] = DISTRICT_ALIASES[d["id"]]
        if d["id"] in DISTRICT_STORY:
            d["story_missions"] = DISTRICT_STORY[d["id"]]
        if d["id"] == "rail_yards":
            d["owner"] = "ht"


def story_positions(rails_out, crossings):
    out = {}
    for pid, (src, a, b, (dx, dz)) in STORY_POS_FROM.items():
        p = None
        if src == "road_crossing":
            p = next((c["pos"] for c in crossings if c["road"] == a and c["river"] == b), None)
        elif src == "halt":
            p = next((st["pos"] for L in rails_out if L["id"] == a for st in L["stations"] if st["name"] == b), None)
        if p is not None:
            out[pid] = (p[0] + dx, p[1] + dz)
    return out


def apply_poi_story(pois, rails_out, H, checks):
    byid = {p["id"]: p for p in pois}
    structs = {(L["id"], st["name"]): st for L in rails_out for st in L["structures"]}
    for pid, ch in STORY_RENAMES.items():
        p = byid.get(pid)
        if p is None:
            checks.append(("story rename target %s exists" % pid, False, "missing"))
            continue
        if "name" in ch and ch["name"] != p["name"]:
            if not ch.get("no_alias"):
                p.setdefault("aliases", []).append(p["name"])
            p["name"] = ch["name"]
        if "aliases" in ch:
            p.setdefault("aliases", []).extend(ch["aliases"])
        if "desc" in ch:
            p["description"] = ch["desc"]
        if "pos" in ch:
            pos = ch["pos"]
            if pos[0] == "structure":
                pos = structs[(pos[1], pos[2])]["pos"]
            p["pos"] = [r1(pos[0]), r1(pos[1])]
            p["elev_m"] = r1(sample(H, *pos))
            p["region"] = region_of(*pos)
        for t in ch.get("tags", "").split():
            if t not in p["tags"]:
                p["tags"].append(t)
    # wild-horse breed tags -> data/horses/breeds.json ids (pools from design/horses.md d.9)
    valid = None
    if os.path.exists(BREEDS_FILE):
        valid = {b["id"] for b in json.load(open(BREEDS_FILE, encoding="utf-8"))["breeds"]}
    bad = []
    for p in pois:
        if p["id"] in HERD_TAGS:
            herd, breeds = HERD_TAGS[p["id"]]
            p["tags"] = [t for t in p["tags"] if not t.startswith(("breed:", "herd:"))] + ["herd:" + herd] + ["breed:" + b for b in breeds]
            p["breeds"] = breeds
        for t in p["tags"]:
            if t.startswith("breed:") and valid is not None and t[6:] not in valid:
                bad.append("%s:%s" % (p["id"], t[6:]))
    checks.append(("wild-horse breed tags are data/horses/breeds.json ids", not bad and valid is not None,
                   "bad: %s" % bad if bad else ("%d ranges checked" % len(HERD_TAGS) if valid is not None else "breeds.json not found")))
    # owners: tag "owner:x" mirrored into an `owner` field
    for p in pois:
        own = [t[6:] for t in p["tags"] if t.startswith("owner:")]
        if own:
            p["owner"] = own[0]
        ms = sorted({t for t in p["tags"] if re.match(r"^(ch\d|ep)_", t)})
        if ms:
            p["story_missions"] = ms
        cam = [t for t in p["tags"] if t.startswith("chapter_") and t.endswith("_camp")]
        if cam:
            p["chapter_camp"] = cam[0][len("chapter_"):-len("_camp")]


def build_story_caves(pois, settle_out):
    byid = {p["id"]: p for p in pois}
    sby = {x["id"]: x for x in settle_out}
    out = []
    for c in STORY_CAVES:
        c = json.loads(json.dumps(c))
        if "anchor_poi" in c:
            anchor = byid[c.pop("anchor_poi")]["pos"]
        else:
            sid, bname = c.pop("anchor_building")
            S_ = sby[sid]
            b = next(b for b in S_["street_plan"]["buildings"] if b["name"] == bname)
            anchor = [r1(S_["centre"][0] + b["offset_m"][0]), r1(S_["centre"][1] + b["offset_m"][1])]
        c["anchor"] = anchor
        c["region"] = region_of(*anchor)
        c["total_passage_m"] = int(sum(e["length_m"] for e in c["edges"]))
        c["entrances"] = [list(e) for e in c["entrances"]]
        for ch_ in c["chambers"]:
            ch_["pos"] = [r1(anchor[0] + ch_["offset_m"][0]), r1(anchor[1] + ch_["offset_m"][1])]
        out.append(c)
    return out


def build_gates(roads_out, rails_out):
    """Final chapter gating (DECISIONS D51) plus every road/rail that enters a gated region from an earlier one."""
    entries = {}
    for kind, items in (("road", roads_out), ("rail", rails_out)):
        for it in items:
            P = [(q[0], q[1]) for q in it["polyline"]]
            V = densify(P, 25.0)
            regs = [region_of(x, z) for x, z in V]
            for (a, ra), (b, rb) in zip(zip(V[:-1], regs[:-1]), zip(V[1:], regs[1:])):
                if ra and rb and ra != rb and REGION_OPENS[rb] != REGION_OPENS[ra]:
                    late, early = (rb, ra) if REGION_OPENS[rb] > REGION_OPENS[ra] else (ra, rb)
                    entries.setdefault(late, []).append({"via": kind, "id": it["id"], "pos": [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)], "from_region": early})
    out = []
    for g in GATES:
        ch, reg = GATE_CHAPTERS[g["id"]]
        out.append({**g, "pos": list(g["pos"]), "region": reg, "opens_chapter": ch, "status": "final (DECISIONS D51)",
                    "blocks": entries.get(reg, [])})
    return out


def chapter_of(mission):
    m = re.match(r"^ch(\d)_", mission)
    if m:
        return int(m.group(1))
    return 8 if mission.startswith("ep_") else None


def build_story_index(world, checks):
    sby = {x["id"]: x for x in world["settlements"]}
    pby = {x["id"]: x for x in world["pois"]}
    lines = {x["id"]: x for x in world["rails"]["lines"]}
    lms = {x["id"]: x for x in world["grand_terminus"]["landmarks"]}
    dists = {x["id"]: x for x in world["grand_terminus"]["districts"]}
    regs = {x["id"]: x for x in world["regions"]}
    caves = {x["id"]: x for x in world["cave_systems"]}
    inter = {x["id"]: x for x in world["interiors"]}
    rivers = {x["id"]: x for x in world["rivers"]}
    roads = {x["id"]: x for x in world["roads"]}
    boats = {x["id"]: x for x in world["fast_travel"]["riverboats"]}

    def mid(poly):
        q = poly[len(poly) // 2]
        return [q[0], q[1]]

    def centroid(poly):
        return [r1(sum(q[0] for q in poly) / len(poly)), r1(sum(q[1] for q in poly) / len(poly))]

    def resolve(kind, ref):
        if kind == "settlement":
            return ref, sby[ref]["centre"]
        if kind == "poi":
            return ref, pby[ref]["pos"]
        if kind == "building":
            sid, nm = ref.split("/", 1)
            S_ = sby[sid]
            b = next(b for b in S_["street_plan"]["buildings"] if b["name"] == nm)
            return b["id"], [r1(S_["centre"][0] + b["offset_m"][0]), r1(S_["centre"][1] + b["offset_m"][1])]
        if kind == "landmark":
            lid = slug(ref)
            return lid, lms[lid]["pos"]
        if kind in ("rail_structure", "rail_halt", "siding"):
            lid, nm = ref.split("/", 1)
            L = lines[lid]
            if kind == "rail_structure":
                st = next(x for x in L["structures"] if x["name"] == nm)
                return "%s/%s" % (lid, slug(nm)), st["pos"]
            if kind == "rail_halt":
                st = next(x for x in L["stations"] if x["name"] == nm)
                return "%s/%s" % (lid, slug(nm)), st["pos"]
            sd = next(x for x in L["sidings"] if x["name"] == nm)
            st = next(x for x in L["stations"] if abs(x["chainage_m"] - sd["chainage_m"]) < 1)
            return "%s/%s" % (lid, slug(nm)), st["pos"]
        if kind == "rail_line":
            return ref, mid(lines[ref]["polyline"])
        if kind == "river":
            return ref, mid(rivers[ref]["polyline"])
        if kind == "road":
            return ref, mid(roads[ref]["polyline"])
        if kind == "road_crossing":
            rd, rv = ref.split("/")
            c = next(c for c in world["road_crossings"] if c["road"] == rd and c["river"] == rv)
            return "%s/%s" % (rd, rv), c["pos"]
        if kind == "district":
            return ref, centroid(dists[ref]["polygon"])
        if kind == "subregion":
            return ref, centroid(regs[ref]["polygon"])
        if kind == "cave_system":
            return ref, caves[ref]["anchor"]
        if kind in ("interior", "interior_room"):
            iid = ref.split("/")[0]
            r = inter[iid]["ref"]
            wid, pos = resolve(r["kind"], r["id"])
            return ref, pos
        if kind == "riverboat":
            return ref, mid(rivers[boats[ref]["route_river"]]["polyline"])
        raise KeyError(kind)

    rows, missing, closed = [], [], []
    for ms, place, kind, ref in STORY_LOCATIONS:
        try:
            wid, pos = resolve(kind, ref)
        except (KeyError, StopIteration) as e:
            missing.append("%s %s (%s)" % (kind, ref, e))
            continue
        reg = region_of(*pos)
        mlist = ms.split()
        rows.append({"missions": mlist, "place": place, "kind": kind, "world_id": wid, "pos": [r1(pos[0]), r1(pos[1])], "region": reg})
        chs = [c for c in (chapter_of(m) for m in mlist) if c]
        if chs and reg and REGION_OPENS[reg] > min(chs):
            closed.append("%s '%s' in %s (opens %s) for %s" % (kind, place, reg, REGION_OPENS[reg], min(chs)))
    checks.append(("story places resolve to world ids", not missing, "%d places; missing: %s" % (len(rows), missing or "none")))
    allowed = {"road 'the old ore road into the Hollerhorns' in hollerhorn_mountains (opens 4) for 3"}
    checks.append(("story places inside regions open by their chapter (D51)", set(closed) <= allowed,
                   "exceptions: %s" % (closed or "none")))
    chapters, far = [], []
    for cid, title, reg, hub, (ck, cref) in STORY_CHAPTERS:
        hubpos = sby[hub]["centre"]
        cpos = sby[cref]["centre"] if ck == "settlement" else pby[cref]["pos"]
        d = math.hypot(cpos[0] - hubpos[0], cpos[1] - hubpos[1])
        if d > 3500:
            far.append("%s %.0f m" % (cid, d))
        chapters.append({"id": cid, "title": title, "region": reg, "region_opens_chapter": REGION_OPENS[reg], "hub_settlement": hub,
                         "hub_region_ok": sby[hub]["region"] == reg,
                         "camp": {"kind": ck, "id": cref, "name": sby[cref]["name"] if ck == "settlement" else pby[cref]["name"], "pos": cpos, "km_from_hub": round(d / 1000, 2)}})
    checks.append(("each chapter has a camp candidate within 3.5 km of its hub", not far and all(c["hub_region_ok"] for c in chapters),
                   "camps: %s" % ", ".join("%s %.1f km" % (c["id"], c["camp"]["km_from_hub"]) for c in chapters)))
    # Chapter 1 heist geometry and other set-piece measurements
    L = lines["ht_main_line"]
    tank = next(x for x in L["stations"] if x["name"] == "Halfway Tank")
    dct = next(x for x in L["structures"] if x["name"] == "Dry Creek Trestle")
    cb = next(x for x in L["structures"] if x["name"] == "Coyote Bridge")
    between = [x["name"] for x in L["stations"] if x["settlement"] and dct["chainage_m"] < x["chainage_m"] < tank["chainage_m"]]
    run = tank["chainage_m"] - (dct["chainage_m"] + dct["length_m"])
    wm = next(x for x in lines["ht_whisperpine_branch"]["structures"] if x["name"] == "Widowmaker Trestle")
    gh = caves["glory_hole_mine"]["total_passage_m"]; br = caves["bellyrumble_caverns"]["total_passage_m"]
    ok = 2000 <= run <= 3000 and not between and dct["max_height_m"] >= 6 and wm["length_m"] >= 550 and gh >= br
    checks.append(("story set pieces fit (tank->trestle 2-3 km, Widowmaker >= 550 m, Glory Hole >= Bellyrumble)", ok,
                   "Halfway Tank to Dry Creek Trestle %.0f m (stations between: %s), trestle %.0f m x %.0f m high, Coyote Bridge %.0f m at km %.1f, "
                   "Widowmaker Trestle %.0f m x %.0f m high, Glory Hole %d m vs Bellyrumble %d m"
                   % (run, between or "none", dct["length_m"], dct["max_height_m"], cb["length_m"], cb["chainage_m"] / 1000,
                      wm["length_m"], wm["max_height_m"], gh, br)))
    return {"source": "story/plot.md and story/missions/ch1 (2026-12-12)", "chapters": chapters, "locations": rows,
            "region_opens_chapter": REGION_OPENS,
            "note": "world_id is the id to script against; place is the story's wording. Renamed sites keep their old id and list the old name in `aliases`."}


def main():
    log, checks = [], []
    rnd = random.Random(SEED)
    H, sea = build_terrain(log)
    H = carve_rivers(H, log)
    river_geo = {R["id"]: ([(p[0], p[1]) for p in R["pts"]], R) for R in RIVERS}

    # ---------------- rivers out + monotonic check
    rivers_out, mono_ok, mono_msgs = [], True, []
    for R in RIVERS:
        pts = [(p[0], p[1]) for p in R["pts"]]
        S2, s2 = resample(pts, 10.0)
        h = sample(H, S2[:, 0], S2[:, 1])
        il, lev = in_any_lake(S2[:, 0], S2[:, 1])
        h = np.where(il, lev, h)
        rises = np.diff(h)
        worst = float(rises.max())
        if worst > 0.1:
            mono_ok = False; mono_msgs.append("%s rises %.2f m" % (R["id"], worst))
        verts = densify(pts, 100.0)
        vs = chainage(verts); tot = vs[-1]
        bed = np.minimum.accumulate(np.interp(vs, s2, h))
        rivers_out.append({"id": R["id"], "name": R["name"], "flows_into": R["into"], "intermittent": R.get("intermittent", False),
                           "length_m": r1(tot), "source_elev_m": r1(bed[0]), "mouth_elev_m": r1(bed[-1]),
                           "polyline": [[r1(x), r1(z), r1(e), r1(river_width_at(R, c / tot)), r1(R["depth"][0] + (R["depth"][1] - R["depth"][0]) * c / tot)]
                                        for (x, z), e, c in zip(verts, bed, vs)],
                           "polyline_fields": ["x_m", "z_m", "bed_elev_m", "width_m", "depth_m"],
                           "carve": {"flat_valley_halfwidth_m": R["d0"], "valley_wall_slope": R["wall"]},
                           "max_rise_along_course_m": round(max(0.0, worst), 3)})
    checks.append(("rivers monotonically non-increasing (tol 0.1 m)", mono_ok, "; ".join(mono_msgs) or "%d rivers ok" % len(RIVERS)))

    rails_out, rail_km = build_rails(H, sea, river_geo, log, checks)
    roads_out, crossings, road_km = build_roads(H, river_geo, log, checks)

    # ---------------- land area
    fx = np.arange(12.5, XMAX, 25.0); fz = np.arange(12.5, ZMAX, 25.0)
    FX, FZ = np.meshgrid(fx, fz)
    FH = sample(H, FX, FZ)
    lakemask = np.zeros(FX.shape, bool)
    for L in LAKES:
        lakemask |= pip(FX, FZ, lake_poly(L))
    land = (FH > 0.5) & ~lakemask
    land_km2 = land.sum() * 625 / 1e6
    gy, gx = np.gradient(FH, 25.0)
    sl = np.hypot(gx, gy)
    edge = (FX > 100) & (FX < XMAX - 100) & (FZ > 100) & (FZ < ZMAX - 100)
    playable = land & edge & (sl < 1.0)
    play_km2 = playable.sum() * 625 / 1e6
    checks.append(("playable land >= 120 km2", play_km2 >= 120, "land %.1f km2, playable %.1f km2 (edge margin 100 m, slope < 100%%)" % (land_km2, play_km2)))

    # ---------------- region coverage
    cov = np.zeros(FX.shape, int)
    for k, poly in REGION_POLY_XY.items():
        cov += pip(FX, FZ, poly).astype(int)
    gaps = int((land & (cov == 0)).sum()); over = int((cov > 1).sum())
    checks.append(("region polygons tile the land (no gaps/overlaps)", gaps * 625 < 10000 and over * 625 < 10000,
                   "unassigned land %.4f km2, overlap %.4f km2" % (gaps * 625 / 1e6, over * 625 / 1e6)))

    # ---------------- settlements
    settle_out, s_ok, s_msgs = [], True, []
    for sid, S in SETTLEMENTS.items():
        (cx, cz) = S[1]
        h = float(sample(H, cx, cz)); sl_ = float(slope_at(H, cx, cz))
        reg = region_of(cx, cz)
        good = h > 0.6 and sl_ < 0.08 and reg == S[11] and not in_any_lake(np.array([cx]), np.array([cz]))[0][0]
        if not good:
            s_ok = False; s_msgs.append("%s h=%.1f slope=%.3f region=%s" % (sid, h, sl_, reg))
        if S[9] == "city":
            plan = {"type": "city", "note": "see grand_terminus block"}
        else:
            plan = plan_settlement(sid, S, rails_out, rnd)
            apply_story_buildings(sid, plan, rails_out)
        settle_out.append({"id": sid, "name": S[0], "region": reg, "centre": [cx, cz], "elev_m": r1(h), "radius_m": S[2], "pad_radius_m": S[3],
                           "population": S[5], "archetype": S[6], "motto": S[7], "services": sorted(set(S[8].split())),
                           "service_list": S[8].split(), "street_plan": plan, "slope_at_centre": round(sl_, 3),
                           "has_station": any(st["settlement"] == sid for L in rails_out for st in L["stations"]),
                           **({"story_missions": SETTLEMENT_STORY[sid]} if sid in SETTLEMENT_STORY else {}),
                           **({"owner": OWNER_SETTLEMENTS[sid]} if sid in OWNER_SETTLEMENTS else {})})
    checks.append(("settlements on land, slope < 8%, in their region", s_ok, "; ".join(s_msgs) or "%d settlements ok" % len(SETTLEMENTS)))

    districts, landmarks, gt_n = build_grand_terminus(H, rnd)
    apply_city_story(districts, landmarks)
    checks.append(("Grand Terminus >= 150 generated buildings and 30 landmarks", gt_n >= 150 and len(landmarks) >= 30, "%d district buildings, %d landmarks" % (gt_n, len(landmarks))))

    # ---------------- POIs
    settle_xy = [(S[1], S[2]) for S in SETTLEMENTS.values()]
    avoid = [([(p[0], p[1]) for p in R["pts"]], max(15, R["w"][1] / 2 + 10)) for R in RIVERS]
    steep_ok = {"cave", "lookout", "viewpoint", "mine", "hideout", "oddity", "legendary_animal", "treasure", "wreck", "rail_feature", "ambush_site", "bridge", "fishing_spot"}
    pois_out, moved, failed, ids = [], [], [], set()
    pos_from = story_positions(rails_out, crossings)
    for typ, nm, x, z, desc, tags in POIS + STORY_POIS:
        if slug(nm) in pos_from:
            x, z = pos_from[slug(nm)]
        ms = 0.9 if typ in steep_ok else 0.35
        av = [] if typ in ("fishing_spot", "bridge") or "on_water" in tags.split() else avoid
        px, pz, r = nudge(H, x, z, ms, av, settle_xy)
        if r < 0:
            failed.append(nm)
        elif r > 0:
            moved.append((nm, r))
        pid = slug(nm)
        while pid in ids:
            pid += "_2"
        ids.add(pid)
        pois_out.append({"id": pid, "name": nm, "type": typ, "pos": [r1(px), r1(pz)], "elev_m": r1(sample(H, px, pz)),
                         "region": region_of(px, pz), "description": desc, "tags": tags.split()})
    # auto rail-feature POIs (tunnels, big bridges, junctions, water towers, roundhouse)
    for L in rails_out:
        for st in L["structures"]:
            if st["type"] in ("tunnel", "trestle") or (st["type"] == "bridge" and st["length_m"] >= 60):
                nm = st["name"] if st["type"] != "tunnel" else "%s (%s)" % (st["name"], L["name"])
                pid = slug(nm)
                if pid in ids or nm in RENAMED_TO:
                    continue
                ids.add(pid)
                pois_out.append({"id": pid, "name": nm, "type": "rail_feature", "pos": st["pos"], "elev_m": r1(sample(H, *st["pos"])),
                                 "region": region_of(*st["pos"]), "description": "%s %s on the %s, %.0f m long." % (st.get("kind", st["type"]).replace("_", " ").capitalize(), st["type"], L["name"], st["length_m"]),
                                 "tags": ["rail", "auto", st["type"], "train_robbery" if st["type"] in ("tunnel", "trestle") else "landmark", "owner:" + L["owner"]]
                                 + (["story"] + st["story_missions"] if st.get("story_missions") else [])})
        for t in L["water_towers"]:
            pid = slug(t["name"])
            if pid in ids or "Tank" not in t["name"]:
                continue
            ids.add(pid)
            pois_out.append({"id": pid, "name": t["name"], "type": "rail_feature", "pos": t["pos"], "elev_m": r1(sample(H, *t["pos"])), "region": region_of(*t["pos"]),
                             "description": "Lineside water tank; every train stops 30 s here, which is exactly as long as a robbery takes.", "tags": ["rail", "auto", "water_tower", "train_robbery", "owner:" + L["owner"]]})
    for nm, pos, desc in [("Adequate Wye", (5600, 6450), "Junction of the H.T. main and the Buttermilk Branch; a wye for turning engines and stock pens for 2,000 head."),
                          ("Holler Junction", (10700, 8620), "Junction where the Hollows Coal Branch leaves the main line; signal tower with a bored signalman."),
                          ("Yonder Gap Junction", (1700, 5900), "Logging branch junction at the gap; log transfer dock."),
                          ("The Great Roundhouse", (11150, 8640), "24-stall roundhouse and 30 m turntable at Harrowgate Yards."),
                          ("The Ten-Tier Sleeping Car", (11300, 8750), "A prototype sleeping car with bunks ten high, parked on a yard siding. Climbable."),
                          ("Rivet Number One", (11720, 10120), "The first rivet driven on the H.T., gilded, behind Convention Hall. Prying it out is a terrible idea."),
                          ("Humble Pie Engine House", (6700, 4100), "Two-stall P.&P. engine house with a hand-turned turntable.")]:
        pid = slug(nm); ids.add(pid)
        pois_out.append({"id": pid, "name": nm, "type": "rail_feature", "pos": [pos[0], pos[1]], "elev_m": r1(sample(H, *pos)), "region": region_of(*pos),
                         "description": desc, "tags": ["rail", "landmark", "owner:ht"]})
    apply_poi_story(pois_out, rails_out, H, checks)
    tcount = {}
    for p in pois_out:
        tcount[p["type"]] = tcount.get(p["type"], 0) + 1
    whr = [p for p in pois_out if p["type"] == "wild_horse_range"]
    own = [p for p in pois_out if "ownable_ranch" in p["tags"]]
    camps = [p for p in pois_out if "gang_camp_candidate" in p["tags"]]
    hide = [p for p in pois_out if "outlaw_hideout" in p["tags"]]
    checks.append(("POIs placed on land at sane slope", not failed, "%d placed, %d nudged (max %.0f m), failed: %s" % (len(pois_out), len(moved), max([r for _, r in moved] or [0]), failed or "none")))
    checks.append((">= 250 POIs", len(pois_out) >= 250, "%d POIs" % len(pois_out)))
    checks.append((">= 8 wild horse ranges across regions", len(whr) >= 8, "%d ranges in %d regions" % (len(whr), len({p["region"] for p in whr}))))
    checks.append((">= 6 ownable ranch sites", len(own) >= 6, "%d sites" % len(own)))
    checks.append(("gang camp candidates in >= 6 regions", len({p["region"] for p in camps}) >= 6, "%d camps in %d regions" % (len(camps), len({p["region"] for p in camps}))))

    # ---------------- "no dead square kilometre" (merged density rule)
    things = [(p["pos"][0], p["pos"][1]) for p in pois_out] + [tuple(S[1]) for S in SETTLEMENTS.values()]
    dead = []
    for i in range(14):
        for j in range(12):
            tile = land[j * 40:(j + 1) * 40, i * 40:(i + 1) * 40]
            if tile.mean() < 0.5:
                continue
            if not any(i * 1000 <= x < (i + 1) * 1000 and j * 1000 <= z < (j + 1) * 1000 for x, z in things):
                dead.append((i, j))
    checks.append(("no dead km2 tile (>= 1 POI or settlement per land tile; <= 8 deliberate quiet tiles)", len(dead) <= 8, "%d quiet tiles: %s" % (len(dead), dead)))

    # ---------------- bounds check
    bad = []

    def walk(o, path):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("pos", "centre") and isinstance(v, list) and len(v) == 2:
                    if not (0 <= v[0] <= XMAX and 0 <= v[1] <= ZMAX): bad.append(path + "." + k)
                elif k in ("polyline", "polygon") and isinstance(v, list):
                    for q in v:
                        if not (0 <= q[0] <= XMAX and 0 <= q[1] <= ZMAX): bad.append(path + "." + k); break
                else:
                    walk(v, path + "." + k)
        elif isinstance(o, list):
            for i, v in enumerate(o[:5000]):
                walk(v, path)
    walk({"r": rivers_out, "l": rails_out, "d": roads_out, "s": settle_out, "p": pois_out, "g": districts, "m": landmarks}, "")
    checks.append(("all coordinates inside bounds", not bad, "%d out of bounds" % len(bad)))
    pk = float(H.max()); pj, pi = np.unravel_index(int(H.argmax()), H.shape)
    checks.append(("highest peak 1300..1450 m and sea floor <= 0", 1300 <= pk <= 1450 and float(H.min()) < 0,
                   "peak %.0f m at (%d, %d), lowest %.1f m" % (pk, GX[pj, pi], GZ[pj, pi], float(H.min()))))

    # ---------------- regions out
    regions_out = []
    area_land = {}
    for k, poly in REGION_POLY_XY.items():
        m = pip(FX, FZ, poly) & land
        area_land[k] = m.sum() * 625 / 1e6
        hv = FH[m]
        R = REGIONS[k]; E = REGION_EXTRAS[k]
        npoi = sum(1 for p in pois_out if p["region"] == k)
        regions_out.append({"id": k, "name": R["name"], "level": "region", "parent": None, "polygon": rp(poly),
                            "area_km2": round(poly_area(poly) / 1e6, 2), "land_area_km2": round(area_land[k], 2), "biome": R["biome"],
                            "elevation_band_m": [r1(hv.min()), r1(hv.max())], "noise": R["noise"], "climate": R["climate"],
                            "ground_palette": R["palette"],
                            "vegetation": [{"species": a, "density_per_ha": b, "where": c, "blocky": d} for a, b, c, d in R["vegetation"]],
                            "wildlife": [{"species": a, "density_per_km2": b, "behaviour": c} for a, b, c in R["wildlife"]],
                            "ambient": R["ambient"], "weather_pct_of_2h_blocks": E["weather"], "harvestables": E["harvestables"],
                            "legendary_fish": E["legendary_fish"], "border_blend_m": 250,
                            "poi_count": npoi, "poi_per_km2": round(npoi / max(area_land[k], 0.1), 2),
                            "anchor_settlements": [sid for sid, S in SETTLEMENTS.items() if S[11] == k]})
    for sid_, nm, parent, c, rx, rz, rot, biome, nz, note in SUBREGIONS:
        poly = ellipse_poly(c[0], c[1], rx, rz, n=16, wobble=0.08, seed=sum(map(ord, sid_)), rot=rot)
        poly = [(min(max(x, 0), XMAX), min(max(z, 0), ZMAX)) for x, z in poly]
        base = dict(REGIONS[parent]["noise"]); base.update(nz)
        if region_of(*c) != parent:
            checks.append(("subregion %s centre inside parent" % sid_, False, region_of(*c)))
        regions_out.append({"id": sid_, "name": nm, "level": "subregion", "parent": parent, "polygon": rp(poly), "area_km2": round(poly_area(poly) / 1e6, 2),
                            "biome": biome, "noise": base, "climate": REGIONS[parent]["climate"], "ground_palette": REGIONS[parent]["palette"],
                            "vegetation": "inherit_parent", "wildlife": "inherit_parent", "ambient": REGIONS[parent]["ambient"], "note": note, "border_blend_m": 150})

    # ---------------- lakes, coast
    lakes_out = [{"id": L["id"], "name": L["name"], "type": L["type"], "polygon": rp(lake_poly(L)), "surface_elev_m": L["level_m"],
                  "max_depth_m": L["depth_m"], "area_km2": round(poly_area(lake_poly(L)) / 1e6, 3)} for L in LAKES]
    coast_pts = [p for p in SEA_POLY if not (p[0] in (0, XMAX) or p[1] in (0, ZMAX))]
    coast_line = [SEA_POLY[0]] + coast_pts + [SEA_POLY[-2]]
    segs = []
    for a, b in zip(coast_line[:-1], coast_line[1:]):
        mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        reg = region_of(mx - 60, mz - 60) or region_of(mx, mz)
        landside = float(sample(H, mx - 120 if mx > 12000 else mx, mz - 120))
        kind = "bluff" if landside > 25 else ("marsh" if reg in ("mudcat_bayou",) or (reg == "the_gilded_delta" and mz > 10200) else ("wharf" if reg == "the_gilded_delta" and 9000 < mz < 9900 else "beach"))
        segs.append({"from": [a[0], a[1]], "to": [b[0], b[1]], "shore": kind, "region": reg})
    coast_out = {"sea_name": COAST_NAMES["sea"], "bay_name": COAST_NAMES["bay"], "sea_polygon": rp(SEA_POLY), "coastline": rp(coast_line),
                 "segments": segs, "depth_rule": "depth_m = min(35, 1.5 + 0.025 * distance_to_coast_m)", "tide_range_m": 0.8}
    waterfalls = [{"id": w["id"], "name": w["name"], "river": w["river"], "pos": list(w["pos"]), "drop_m": w["drop_m"]} for w in WATERFALLS]

    # ---------------- fast travel
    services = []
    svc_defs = [("territorial_limited", "The Territorial Limited", ["ht_main_line"], 4, 0.25),
                ("buttermilk_local", "Buttermilk Local", ["ht_buttermilk_branch"], 3, 0.5),
                ("harrowgate_private", "Harrowgate Private (family only, by invitation)", ["ht_harrowgate_spur"], 1, 0.0),
                ("pickaxe_mixed", "Pickaxe Mixed", ["pp_narrow_gauge"], 3, 0.4),
                ("thin_air_incline_car", "Thin Air Incline Car", ["thin_air_incline"], 12, 0.1),
                ("timber_shuttle", "Timber Shuttle", ["ht_whisperpine_branch"], 3, 0.4),
                ("coal_drag", "Coal Drag & Passenger", ["ht_hollows_coal_branch"], 3, 0.4),
                ("spite_express", "The Spite Express", ["ssp_spite_line"], 3, 0.2),
                ("spite_cattle_local", "Spite Cattle Local", ["ssp_tolerable_branch"], 2, 0.3),
                ("terminus_streetcar", "Terminus Streetcar Loop", ["tsr_streetcar_loop"], 30, 0.0),
                ("boulevard_tram", "Grand Boulevard Tram", ["tsr_boulevard_line"], 40, 0.0)]
    byline = {L["id"]: L for L in rails_out}
    SPEED = {"main": 15.0, "branch": 11.0, "narrow": 7.0, "incline": 3.0, "streetcar": 5.0}
    for sid_, nm, lids, per_day, fare in svc_defs:
        L = byline[lids[0]]
        stops = [{"station": st["name"], "settlement": st["settlement"], "chainage_m": st["chainage_m"],
                  "minutes_from_origin": round(st["chainage_m"] / SPEED[L["class"]] / 60 + 0.75 * k, 1)} for k, st in enumerate(L["stations"])]
        services.append({"id": sid_, "name": nm, "line": lids[0], "company": L["company"], "runs_per_game_day_each_way": per_day,
                         "fare_dollars_per_km": fare, "stops": stops, "owner": L["owner"]})
    stage = [("lonesome_stage", "Lonesome Stage", ["adequate", "tolerable", "dustup", "fair_to_middling", "adequate"]),
             ("hollows_stage", "Hollows Stage", ["humble_pie", "harrowgate_hall", "doily", "soot", "second_thoughts", "cousins"]),
             ("pines_stage", "Pines Stage", ["yonder_gap", "splinter", "shush"]),
             ("frontier_stage", "Frontier Stage", ["yonder_gap", "fort_bluster", "tolerable", "damp", "last_resort", "parched"]),
             ("terminus_coach", "Terminus Omnibus Coach", ["pinkie_point", "grand_terminus", "pier_pressure"]),
             ("bayou_mail", "Bayou Mail Coach", ["grand_terminus", "ninety_nine_stilts", "crawdad_landing", "damp"])]
    stage_out = [{"id": a, "name": b, "stops": c, "runs_per_game_day_each_way": 2, "robbable": True} for a, b, c in stage]
    boats = RIVERBOATS_STORY + [{"id": "dawdle_packet", "name": "Dawdle Packet (sternwheeler)", "stops": ["grand_terminus", "slagton"], "speed_mps": 5, "note": "Steamboat Landing to Slagton wharf"},
             {"id": "bayou_launch", "name": "Bayou Launch", "stops": ["crawdad_landing", "damp", "ninety_nine_stilts"], "speed_mps": 4, "note": "via Lake Murk and Bayou Lethargic"}]
    ft_rules = ["Fast travel only from a manned station, coach office or landing; never from the wild.",
                "A destination must have been visited on foot once before a ticket can be bought.",
                "The game clock advances by the real route time; riding in real time is always allowed.",
                "The horse travels in a stock car (train) or tied behind (coach).",
                "A railroad-police wanted level on a company closes that company's stations only."]

    majors = ["grand_terminus", "adequate", "humble_pie", "pickaxe", "splinter", "second_thoughts", "crawdad_landing", "last_resort", "tolerable", "yonder_gap"]
    horse, train = travel_matrix(roads_out, rails_out, majors)
    tm = {"settlements": majors, "horse_canter_mps": 9.0,
          "horse_minutes": [[None if horse[a][b] is None else round(horse[a][b] / 60, 1) for b in majors] for a in majors],
          "train_minutes": [[None if train[a][b] is None else round(train[a][b] / 60, 1) for b in majors] for a in majors],
          "note": "real-time minutes; train excludes waiting for the next departure; Grand Terminus Union Terminal to Spite Street Depot is a 10 minute streetcar ride (not in the rail graph)"}

    # ---------------- write
    world = {
        "meta": {"title": "The Territory, 1893", "generator": "tools/world_build.py", "schema_version": 1, "units": "metres, Y up, +X east, +Z south, origin NW corner"},
        "bounds": {"x_min_m": 0, "x_max_m": XMAX, "z_min_m": 0, "z_max_m": ZMAX},
        "sea_level_m": 0, "seed": SEED,
        "base_elevation": {"origin_m": [0, 0], "spacing_m": SP, "nx": NX, "nz": NZ, "layout": "rows = z from 0 (north) to 12000 (south); columns = x from 0 (west) to 14000 (east)",
                           "interpolation": "Catmull-Rom bicubic recommended (bilinear acceptable); then add region noise masked out of carve corridors",
                           "elevation_m": [[r1(v) for v in row] for row in H]},
        "terrain_features": {"ridges": [{"id": r["id"], "name": r["name"], "width_m": r["width_m"], "crest": [[x, z, h] for x, z, h in r["pts"]]} for r in RIDGES],
                             "mesas": [{"id": m["id"], "name": m["name"], "centre": list(m["c"]), "radius_m": m["r_m"], "top_elev_m": m["top_m"], "edge_width_m": m["edge_m"]} for m in MESAS],
                             "passes": [{"id": r["id"], "name": r["name"], "half_width_m": r["half_width_m"], "wall_slope": r["wall"], "falloff_m": r["falloff_m"], "floor": [list(q) for q in r["pts"]]} for r in PASSES],
                             "waterfalls": waterfalls,
                             "noise_mask_rule": "multiply region noise by smoothstep(0, 1, (d - corridor) / 60) where d is distance to the nearest river, rail, road or settlement pad and corridor = half-width + 10 m; also fade to 0 within 40 m of lake shores and the coastline"},
        "biome_rules": [{"if": "elev_m > climate.snow_line_m", "ground": "snow"},
                        {"if": "slope > 0.9", "ground": "rock"},
                        {"if": "slope > 0.45", "ground": "rock 50% / dirt 50% blocky dither"},
                        {"if": "elev_m < 2.0 and distance_to_sea_m < 80 and region != mudcat_bayou", "ground": "sand"},
                        {"if": "elev_m < 3.0 and region in [mudcat_bayou, the_gilded_delta]", "ground": "mud / marsh"},
                        {"if": "inside lake sulky_flats", "ground": "salt (walkable, no water plane)"},
                        {"if": "within road corridor", "ground": "dirt (main_road: packed, wagon_trail: two ruts, footpath: thin)"}],
        "regions": regions_out,
        "rivers": rivers_out, "lakes": lakes_out, "coast": coast_out,
        "rails": {"companies": COMPANIES, "grade_limits_pct": {k: v * 100 for k, v in GRADE_LIMIT.items()}, "lines": rails_out,
                  "yards": [{"id": "harrowgate_yards", "name": "Harrowgate Yards", "settlement": "grand_terminus", "polygon": rp(GT_DISTRICTS[0][2]), "tracks": 24, "roundhouse_stalls": 24, "turntable_m": 30},
                            {"id": "adequate_stockyards", "name": "Adequate Stockyards", "settlement": "adequate", "pos": [5700, 6520], "tracks": 6, "pens_head": 2000},
                            {"id": "spite_street_yard", "name": "Spite Street Yard", "settlement": "grand_terminus", "pos": [11250, 9950], "tracks": 6, "roundhouse_stalls": 6},
                            {"id": "sawdust_hollow_yard", "name": "Sawdust Hollow Logging Yard", "settlement": None, "pos": [2690, 4615], "tracks": 3, "engine_shed_stalls": 2,
                             "note": "Shay geared engines; ch3_footplate, ch3_gilded_comet"}],
                  "junctions": [{"name": "Adequate Wye", "pos": [5600, 6450], "lines": ["ht_main_line", "ht_buttermilk_branch"]},
                                {"name": "Humble Pie Junction", "pos": [6650, 4050], "lines": ["ht_buttermilk_branch", "ht_harrowgate_spur", "pp_narrow_gauge"], "note": "standard/narrow transfer platform"},
                                {"name": "Yonder Gap Junction", "pos": [1700, 5900], "lines": ["ht_main_line", "ht_whisperpine_branch"]},
                                {"name": "Holler Junction", "pos": [10700, 8620], "lines": ["ht_main_line", "ht_hollows_coal_branch"]},
                                {"name": "Damp Junction", "pos": [5450, 9600], "lines": ["ssp_spite_line", "ssp_tolerable_branch"]},
                                {"name": "Widowmaker Switch", "pos": [2362, 4660], "lines": ["ht_whisperpine_branch", "ht_sawdust_hollow_spur"], "note": "switch at the south abutment of Widowmaker Trestle (ch3_gilded_comet)"},
                                {"name": "Exposition Line Throat", "pos": [11430, 8880], "lines": ["ht_main_line", "ht_exposition_line"], "note": "from Harrowgate Yards"}],
                  "total_km": round(rail_km, 1)},
        "roads": roads_out, "road_crossings": crossings,
        "settlements": settle_out,
        "grand_terminus": {"settlement": "grand_terminus", "population": 48000, "districts": districts, "landmarks": landmarks,
                           "streetcar_loop": rp(GT_STREETCAR_LOOP), "district_building_count": gt_n,
                           "canal": {"name": "Ledger Canal", "polyline": [[11560, 9420], [11900, 9360], [12200, 9330], [12450, 9300]], "width_m": 20,
                                     "bridges": [{"name": "Tally Lift Bridge", "pos": [11760, 9385], "kind": "lift", "cycle_s": 360},
                                                 {"name": "Debit Swing Bridge", "pos": [12080, 9345], "kind": "swing", "cycle_s": 360}],
                                     "note": "links the Dawdle at Civic Square to the Bayside Docks; moving bridges drive chases"},
                           "heights_funicular": {"name": "Terminus Heights Funicular", "from": [11700, 8900], "to": [11750, 8560], "grade_pct": 9},
                           "rooftop_route": {"districts": ["financial_row", "haymarket", "civic_square", "the_bottoms"], "length_m": 2200, "note": "continuous rooftop path with planks and sign gantries"},
                           "skyline": [{"name": n, "pos": list(p), "height_m": h} for n, p, h in [
                               ("Revolving Observation Contraption", (11900, 10200), 70), ("Electric Tower", (11800, 9850), 60), ("St. Penelope's spire", (11700, 9450), 55),
                               ("Union Station clock tower", (11580, 8920), 48), ("Convention Hall dome", (11650, 10050), 45), ("Slag & Iron chimneys", (12550, 8700), 45),
                               ("Harrowgate Transcontinental Building", (11950, 9080), 40), ("Grain elevator", (11450, 8600), 35), ("Terminus Light", (12820, 8900), 30)]],
                           "skyline_rule": "no two skyline landmarks share a silhouette; read west to east: elevator, clock tower, H.T. Building, spire, dome, wheel, chimneys, light"},
        "pois": pois_out,
        "cave_systems": [{**c, "anchor": list(c["anchor"]), "region": region_of(*c["anchor"]), "kind": "natural_cave"} for c in CAVE_SYSTEMS] + build_story_caves(pois_out, settle_out),
        "interiors": INTERIORS,
        "region_gates_proposal": build_gates(roads_out, rails_out),
        "fast_travel": {"rules": ft_rules, "train_services": services, "stagecoach_routes": stage_out, "riverboats": boats},
        "travel_matrix": tm,
        "verification": {"checks": [{"check": c, "pass": bool(p), "detail": d} for c, p, d in checks],
                         "land_km2": round(land_km2, 1), "playable_km2": round(play_km2, 1), "rail_km": round(rail_km, 1), "road_km": round(road_km, 1),
                         "counts": {"regions": 8, "subregions": len(SUBREGIONS), "settlements": len(settle_out), "pois": len(pois_out), "poi_types": tcount,
                                    "rivers": len(rivers_out), "lakes": len(lakes_out), "rail_lines": len(rails_out), "roads": len(roads_out)}},
    }
    world["story"] = build_story_index(world, checks)
    for y_ in world["rails"]["yards"]:
        y_["owner"] = "ssp" if y_["id"] == "spite_street_yard" else "ht"
    for j_ in world["rails"]["junctions"]:
        j_["owner"] = "ssp" if j_["name"] == "Damp Junction" else "ht"
    world["rails"]["owner_codes"] = {"ht": "Harrowgate Transcontinental (and its P.&P. subsidiary)", "ssp": "Southern Spite & Pacific", "tsr": "Terminus Street Railway"}
    world["verification"]["checks"] = [{"check": c, "pass": bool(p), "detail": d} for c, p, d in checks]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(world, f, separators=(",", ":"), ensure_ascii=False)
    json.load(open(OUT, encoding="utf-8"))

    print("=" * 78)
    for l in log:
        print(l)
    print("-" * 78)
    allp = True
    for c, p, d in checks:
        allp &= bool(p)
        print("[%s] %s -- %s" % ("PASS" if p else "FAIL", c, d))
    print("-" * 78)
    print("land %.1f km2 | playable %.1f km2 | regions 8 + %d sub | settlements %d | POIs %d | rail %.1f km | roads %.1f km" % (
        land_km2, play_km2, len(SUBREGIONS), len(settle_out), len(pois_out), rail_km, road_km))
    print("POI types:", json.dumps(tcount, sort_keys=True))
    print("POIs per region:", {r["id"]: (r["poi_count"], r["poi_per_km2"]) for r in regions_out if r["level"] == "region"})
    if moved:
        print("nudged POIs (>150 m):", [(n, r) for n, r in moved if r > 150])
    print("wrote", OUT, "(%.0f KB)" % (os.path.getsize(OUT) / 1024))
    print("ALL CHECKS PASS" if allp else "SOME CHECKS FAILED")
    return 0 if allp else 1


if __name__ == "__main__":
    sys.exit(main())
