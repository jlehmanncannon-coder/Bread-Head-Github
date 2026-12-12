#!/usr/bin/env python3
"""Nature data cross-checker (owner: nature designer).

Usage:  python3 tools/nature_check.py            (from the repository root, or anywhere)

Checks every file in data/nature/ parses, that every id referenced across files exists, that every
region id and name matches docs/BRIEF.md exactly, that the weather Markov chains are valid and hit
their targets, and that each region has a sensible spread of life. Exit code 0 = pass, 1 = fail.
Warnings (mismatches with the world designer's data that are deliberate proposals) do not fail.
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
NAT = os.path.join(ROOT, "data", "nature")
FILES = ["species.json", "behaviour_classes.json", "spawn_tables.json", "legendary.json", "fish.json", "plants.json", "weather.json", "ambient.json"]
errors, warnings, info = [], [], []
def err(m): errors.append(m)
def warn(m): warnings.append(m)

# ---------------------------------------------------------------- parse
D = {}
for f in FILES:
    p = os.path.join(NAT, f)
    try:
        with open(p, encoding="utf-8") as fh: D[f] = json.load(fh)
    except Exception as e:
        err(f"{f}: does not parse ({e})")
if errors:
    print("\n".join("FAIL " + e for e in errors)); sys.exit(1)

# ---------------------------------------------------------------- regions from the brief
brief = open(os.path.join(ROOT, "docs", "BRIEF.md"), encoding="utf-8").read()
sec = brief[brief.index("### Regions"):]
names = []
for line in sec.splitlines():
    m = re.match(r"^\|\s*([^|]+?)\s*\|\s*(north|northwest|centre|north-centre|east|southeast coast|south|southwest)\s*\|", line)
    if m: names.append(m.group(1))
def snake(n): return re.sub(r"[^a-z0-9]+", "_", n.lower()).strip("_")
REGION = {snake(n): n for n in names}
if len(REGION) != 8: err(f"BRIEF.md: expected 8 regions, parsed {len(REGION)}: {names}")
def chk_region(rid, where):
    if rid not in REGION: err(f"{where}: unknown region id '{rid}'")
def chk_region_name(rid, name, where):
    if REGION.get(rid) != name: err(f"{where}: region name '{name}' for '{rid}' does not match the brief ('{REGION.get(rid)}')")

# optional world data
WORLD = None
wp = os.path.join(ROOT, "data", "world", "world.json")
if os.path.exists(wp):
    try: WORLD = json.load(open(wp, encoding="utf-8"))
    except Exception as e: warn(f"world.json present but unreadable: {e}")
WPOIS = {p["id"]: p for p in WORLD["pois"]} if WORLD else {}
WBIOMES = {}
if WORLD:
    for r in WORLD["regions"]:
        top = r["id"] if r.get("parent") is None else r["parent"]
        WBIOMES.setdefault(top, set()).add(r["biome"])

# ---------------------------------------------------------------- species and classes
SP = D["species.json"]; BC = D["behaviour_classes.json"]
CLASSES = {c["id"]: c for c in BC["classes"]}
PROFILES = SP["hit_zone_profiles"]; GOODS = SP["goods"]; PLANS = SP["body_plans"]
SPECIES = {}
for s in SP["species"]:
    if s["id"] in SPECIES: err(f"species.json: duplicate id {s['id']}")
    SPECIES[s["id"]] = s
HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
def walk_hex(obj, where):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str) and v.startswith("#") and not HEX.match(v): err(f"{where}.{k}: bad colour '{v}'")
            else: walk_hex(v, f"{where}.{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj): walk_hex(v, f"{where}[{i}]")
for gid, g in GOODS.items():
    if g["id"] != gid: err(f"goods key {gid} != id {g['id']}")
    if not isinstance(g["base_price_c"], int) or g["base_price_c"] < 0: err(f"goods {gid}: price must be a non-negative integer of cents")
for s in SP["species"]:
    w = f"species.{s['id']}"
    if s["behaviour_class"] not in CLASSES: err(f"{w}: unknown behaviour_class {s['behaviour_class']}")
    if s["hit_zone_profile"] not in PROFILES: err(f"{w}: unknown hit_zone_profile {s['hit_zone_profile']}")
    lo, hi = PROFILES[s["hit_zone_profile"]]["hp_range"]
    if s["hit_zone_profile"] != "swarm" and not (lo <= s["hp"] <= hi): err(f"{w}: hp {s['hp']} outside gunplay range {lo}-{hi}")
    for r in s["regions"]: chk_region(r, w)
    if not s["regions"]: err(f"{w}: no regions")
    for d in s["drops"]:
        if d["item"] not in GOODS: err(f"{w}: drop item {d['item']} not in goods")
    for p in s["prey"]:
        if p not in SPECIES: err(f"{w}: prey {p} not a species")
    m = s["model"]
    if m["plan"] not in PLANS: err(f"{w}: model plan {m['plan']} not in body_plans")
    for k in ("primary", "secondary", "belly"):
        if not HEX.match(m["colours"].get(k, "")): err(f"{w}: model colour {k} missing or bad")
    walk_hex(m, w + ".model")
    if s["activity"] not in SP["activity_curves"]: err(f"{w}: activity {s['activity']} has no curve")
    if len(s["season_mult"]) != 4: err(f"{w}: season_mult must have 4 entries")
for cid, c in CLASSES.items():
    sids = {st["id"] for st in c["states"]}
    for t in c["transitions"]:
        for end in (t["from"], t["to"]):
            if end != "*" and end not in sids: err(f"behaviour_classes.{cid}: transition references unknown state '{end}'")
for curve, v in SP["activity_curves"].items():
    if len(v) != 24: err(f"activity curve {curve} must have 24 values")

# ---------------------------------------------------------------- spawn tables
ST = D["spawn_tables.json"]
seen_regions = set()
for r in ST["regions"]:
    w = f"spawn_tables.{r['id']}"
    chk_region(r["id"], w); chk_region_name(r["id"], r["name"], w); seen_regions.add(r["id"])
    for e in r["entries"]:
        if e["species"] not in SPECIES: err(f"{w}: species {e['species']} unknown")
        elif r["id"] not in SPECIES[e["species"]]["regions"]: err(f"{w}: {e['species']} spawns here but its species record does not list this region")
        for b in e.get("biome_mult", {}):
            if b not in r["biomes"]: err(f"{w}: biome '{b}' (for {e['species']}) not one of this region's biomes {r['biomes']}")
    if WORLD:
        for b in r["biomes"]:
            if b not in WBIOMES.get(r["id"], set()): err(f"{w}: biome '{b}' not in world.json for this region")
if seen_regions != set(REGION): err(f"spawn_tables: regions {sorted(seen_regions)} do not cover the brief's 8")
for anchor, lst in ST["anchored"].items():
    for a in lst:
        if a["species"] not in SPECIES: err(f"spawn_tables.anchored.{anchor}: species {a['species']} unknown")
        for rr in a.get("regions", []): chk_region(rr, f"spawn_tables.anchored.{anchor}")
for wst in ST["weather_mult"]:
    for cls in ST["weather_mult"][wst]:
        if cls != "*" and cls not in CLASSES: err(f"spawn_tables.weather_mult.{wst}: unknown class {cls}")
for s in SP["species"]:
    spawned = any(e["species"] == s["id"] for r in ST["regions"] for e in r["entries"]) or any(a["species"] == s["id"] for l in ST["anchored"].values() for a in l)
    if not spawned: err(f"species {s['id']} never spawns (no spawn table or anchored entry)")

# ---------------------------------------------------------------- legendary
LG = D["legendary.json"]["legendaries"]
for l in LG:
    w = f"legendary.{l['id']}"
    if l["base_species"] not in SPECIES: err(f"{w}: base_species {l['base_species']} unknown")
    if l["hit_zone_profile"] not in PROFILES: err(f"{w}: hit_zone_profile unknown")
    chk_region(l["region"], w)
    if l["base_species"] in SPECIES and l["region"] not in SPECIES[l["base_species"]]["regions"]:
        warn(f"{w}: base species {l['base_species']} does not normally live in {l['region']} (legend exception)")
    if WORLD:
        if l["poi"] not in WPOIS: err(f"{w}: poi {l['poi']} not in world.json")
        elif WPOIS[l["poi"]]["region"] != l["region"]: err(f"{w}: poi region {WPOIS[l['poi']]['region']} != {l['region']}")
legs_per_region = {r: sum(1 for l in LG if l["region"] == r) for r in REGION}

# ---------------------------------------------------------------- fish
FD = D["fish.json"]
WAT = {w["id"]: w for w in FD["waters"]}
FISH = {f["id"]: f for f in FD["fish"]}
BAITS = {b["id"] for b in FD["tackle"]["baits"]}
for w in FD["waters"]:
    for r in w["regions"]: chk_region(r, f"fish.waters.{w['id']}")
for f in FD["fish"]:
    w = f"fish.{f['id']}"
    for x in f["waters"]:
        if x not in WAT: err(f"{w}: water {x} unknown")
    for r in f["regions"]:
        chk_region(r, w)
        if not any(r in WAT[x]["regions"] for x in f["waters"] if x in WAT): err(f"{w}: listed in {r} but none of its waters are")
    for b in f["preferred_bait"]:
        if b not in BAITS: err(f"{w}: bait {b} not in tackle.baits")
    walk_hex(f["model"], w + ".model")
for s in FD["shellfish"]:
    for x in s["waters"]:
        if x not in WAT: err(f"fish.shellfish.{s['id']}: water {x} unknown")
for l in FD["legendary_fish"]:
    w = f"fish.legendary.{l['id']}"
    if l["base_species"] not in FISH: err(f"{w}: base_species unknown")
    if l["water"] not in WAT: err(f"{w}: water unknown")
    chk_region(l["region"], w)
    if WORLD and l["poi"] not in WPOIS: err(f"{w}: poi {l['poi']} not in world.json")
for sp in FD["spots"]:
    if sp["water"] not in WAT: err(f"fish.spots.{sp['poi']}: water unknown")
    for x in sp["featured"]:
        if x not in FISH: err(f"fish.spots.{sp['poi']}: featured {x} unknown")
    if WORLD and sp["poi"] not in WPOIS: err(f"fish.spots: poi {sp['poi']} not in world.json")
if WORLD:
    wlf = {r["id"]: r.get("legendary_fish") for r in WORLD["regions"] if r.get("parent") is None}
    ours = {l["id"]: l["region"] for l in FD["legendary_fish"]}
    for rid, lf in wlf.items():
        if lf and ours.get(lf) != rid: err(f"world legendary_fish '{lf}' for {rid} missing or misplaced in fish.json")

# ---------------------------------------------------------------- plants
PL = D["plants.json"]["plants"]
for p in PL:
    for r in p["regions"]: chk_region(r, f"plants.{p['id']}")
    walk_hex(p["look"], f"plants.{p['id']}.look")

# ---------------------------------------------------------------- weather
WD = D["weather.json"]
STATES = {s["id"] for s in WD["states"]}
def stationary(P, n):
    v = [1.0 / n] * n
    for _ in range(5000):
        v = [sum(v[i] * P[i][j] for i in range(n)) for j in range(n)]
        t = sum(v) or 1.0
        v = [x / t for x in v]
    return v
def irreducible(P, n):
    for start in range(n):
        seen = {start}; stack = [start]
        while stack:
            i = stack.pop()
            for j in range(n):
                if P[i][j] > 0 and j not in seen: seen.add(j); stack.append(j)
        if len(seen) != n: return False
    return True
WORLD_W = {}
if WORLD:
    for r in WORLD["regions"]:
        if r.get("parent") is None and "weather_pct_of_2h_blocks" in r: WORLD_W[r["id"]] = r["weather_pct_of_2h_blocks"]
for r in WD["regions"]:
    w = f"weather.{r['id']}"
    chk_region(r["id"], w); chk_region_name(r["id"], r["name"], w)
    annual = {}
    for sn in WD["seasons"]["order"]:
        se = r["seasons"][sn]; ids = se["states"]; P = se["transition"]; n = len(ids)
        for x in ids:
            if x not in STATES: err(f"{w}.{sn}: unknown state {x}")
        if len(P) != n or any(len(row) != n for row in P): err(f"{w}.{sn}: transition matrix not {n}x{n}"); continue
        for i, row in enumerate(P):
            if abs(sum(row) - 1) > 1e-3 or min(row) < 0: err(f"{w}.{sn}: row {ids[i]} sums to {sum(row):.4f} or has a negative")
        if not irreducible(P, n): err(f"{w}.{sn}: chain is not irreducible")
        pi = stationary(P, n)
        for i, x in enumerate(ids):
            if abs(100 * pi[i] - se["stationary_pct"][x]) > 0.5: err(f"{w}.{sn}: stationary {x} {100*pi[i]:.2f}% != declared {se['stationary_pct'][x]}%")
            annual[x] = annual.get(x, 0) + 100 * pi[i] / 4
    for x, tgt in r["annual_target_pct"].items():
        if abs(annual.get(x, 0) - tgt) > 1.0: err(f"{w}: annual {x} {annual.get(x,0):.1f}% vs target {tgt}%")
    if r["id"] in WORLD_W:
        ww = WORLD_W[r["id"]]
        ours = dict(clear=annual.get("clear", 0), cloudy=annual.get("cloudy", 0) + annual.get("overcast", 0), rain=annual.get("rain", 0), storm=annual.get("storm", 0),
                    fog=annual.get("fog", 0), snow=annual.get("snow", 0))
        special = sum(annual.get(k, 0) for k in ("blizzard", "dust_storm", "supercell", "scorching", "muggy"))
        for k, v in ours.items():
            if abs(v - ww.get(k, 0)) > 3.0: warn(f"{w}: annual {k} {v:.1f}% vs world.json {ww.get(k,0)}% (deliberate; see design/nature.md l.2)")
        ws = ww.get("special", [0])[0]
        if abs(special - ws) > 3.0: warn(f"{w}: special states {special:.1f}% vs world.json special {ws}%")
for e in WD["events"]:
    for rr in e["regions"]: chk_region(rr, f"weather.events.{e['id']}")

# ---------------------------------------------------------------- ambient
AM = D["ambient.json"]
for r in AM["regions"]:
    w = f"ambient.{r['id']}"
    chk_region(r["id"], w); chk_region_name(r["id"], r["name"], w)
    for l in r["layers"]:
        if l["recipe"] not in AM["recipes"]: err(f"{w}: recipe {l['recipe']} unknown")
        for t in l["times"]:
            if t not in AM["time_bands"]: err(f"{w}: time band {t} unknown")
        for x in l.get("weather_mute", []):
            if x not in STATES: err(f"{w}: weather_mute state {x} unknown")

# ---------------------------------------------------------------- per-region spread
PRED = {"ambush_predator", "pursuit_predator", "pack_hunter", "territorial_bruiser"}
def is_pred(s): return s["behaviour_class"] in PRED or (s["prey"] and s["taxon"] in ("mammal", "reptile") and not s["domestic"])
rows = []
for r in ST["regions"]:
    rid = r["id"]
    sp = {e["species"] for e in r["entries"]}
    sp |= {a["species"] for l in ST["anchored"].values() for a in l if rid in a.get("regions", list(REGION))}
    wild = [SPECIES[x] for x in sp if x in SPECIES]
    preds = sorted(s["id"] for s in wild if is_pred(s))
    birds = sorted(s["id"] for s in wild if s["taxon"] == "bird" and not s["domestic"])
    fish = sorted(f["id"] for f in FD["fish"] if rid in f["regions"])
    has_water = any(rid in w["regions"] for w in FD["waters"])
    ok = len(sp) >= 12 and len(preds) >= 2 and len(birds) >= 3 and (not has_water or len(fish) >= 4)
    if len(sp) < 12: err(f"{rid}: only {len(sp)} species")
    if len(preds) < 2: err(f"{rid}: only {len(preds)} predators {preds}")
    if len(birds) < 3: err(f"{rid}: only {len(birds)} wild birds")
    if has_water and len(fish) < 4: err(f"{rid}: has water but only {len(fish)} fish")
    rows.append((rid, len(sp), len(preds), len(birds), len(fish), legs_per_region[rid], "ok" if ok else "FAIL"))

# ---------------------------------------------------------------- totals
n_species = len(SP["species"]); n_fish = len(FD["fish"])
if not (70 <= n_species + n_fish <= 90): err(f"roster species + fish = {n_species + n_fish}, outside 70-90")
if not (25 <= n_fish <= 35): err(f"fish species {n_fish} outside 25-35")
if not (14 <= len(LG) <= 18): err(f"legendary animals {len(LG)} outside 14-18")
if not (30 <= len(PL) <= 40): err(f"plants {len(PL)} outside 30-40")

# ---------------------------------------------------------------- report
print("nature_check: data/nature/")
print(f"  files parsed: {len(FILES)}")
print(f"  species {n_species} (+ fish {n_fish} = roster {n_species + n_fish}); behaviour classes {len(CLASSES)}; goods {len(GOODS)}; body plans {len(PLANS)}")
print(f"  legendary animals {len(LG)}; legendary fish {len(FD['legendary_fish'])}; plants {len(PL)}; weather states {len(STATES)}; ambient recipes {len(AM['recipes'])}")
print(f"  {'region':22s} species preds birds fish legends")
for row in rows: print(f"  {row[0]:22s} {row[1]:7d} {row[2]:5d} {row[3]:5d} {row[4]:4d} {row[5]:7d}  {row[6]}")
for w in warnings: print("  WARN " + w)
for e in errors: print("  FAIL " + e)
print("RESULT: " + ("PASS" if not errors else f"FAIL ({len(errors)} errors)") + f", {len(warnings)} warnings")
sys.exit(1 if errors else 0)
