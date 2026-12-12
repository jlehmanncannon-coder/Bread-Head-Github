#!/usr/bin/env python3
"""Cross-spec consistency checker for OFF THE RAILS.

Owner: continuity editor (docs/DECISIONS.md, docs/INTERFACES.md).
Standard library only. Run from anywhere:

    python3 tools/check_consistency.py            # errors + warnings, exit 1 on any error
    python3 tools/check_consistency.py --quiet    # errors only

What it checks (see docs/INTERFACES.md section 4 for the namespaces):
  1. every JSON file under data/ (and story/barks.json) parses
  2. cross-file id references resolve (weapons, ammo, calibres, upgrades, manufacturers,
     crafting materials, breeds, tack, activities, encounters, slips, bark contexts)
  3. region and settlement ids are the canonical ones in data/world/world.json
  4. no duplicate ids inside a namespace
  5. chapter indices are 1..7 or the epilogue; chapter-indexed arrays have 7 entries
  6. prices are positive (zero allowed only for starter / story / loot / legendary / world items)
  7. story/missions/**/*.md `choice` blocks: id prefix = mission id from plot.md, witnesses and
     loyalty keys are cast ids from characters.md, effect keys are known; mission ids named in
     script headers exist in plot.md
  8. docs this project may edit do not use non-canonical region ids in code spans
  9. data/systems/controls.json: no key bound to two actions in the same context (warning)
"""
from __future__ import annotations

import glob
import json
import os
import re
import sys
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUIET = "--quiet" in sys.argv

errors: list[str] = []
warnings: list[str] = []


def err(msg: str) -> None:
    errors.append(msg)


def warn(msg: str) -> None:
    warnings.append(msg)


def rel(path: str) -> str:
    return os.path.relpath(path, ROOT)


# ---------------------------------------------------------------- 1. parse
DATA: dict[str, object] = {}
json_files = sorted(glob.glob(os.path.join(ROOT, "data", "**", "*.json"), recursive=True))
json_files.append(os.path.join(ROOT, "story", "barks.json"))
for path in json_files:
    if not os.path.exists(path):
        err(f"missing file {rel(path)}")
        continue
    try:
        with open(path, encoding="utf-8") as fh:
            DATA[rel(path)] = json.load(fh)
    except Exception as exc:  # noqa: BLE001
        err(f"unparseable JSON {rel(path)}: {exc}")


def get(name: str):
    return DATA.get(name) or {}


def dupes(ns: str, ids: list[str], where: str) -> set[str]:
    for i, n in Counter(ids).items():
        if n > 1:
            err(f"duplicate id '{i}' in namespace {ns} ({where})")
    return set(ids)


# ---------------------------------------------------------------- 2. namespaces
world = get("data/world/world.json")
REGIONS = dupes("region", [r["id"] for r in world.get("regions", [])], "world.json regions")
TOP_REGIONS = {r["id"] for r in world.get("regions", []) if not r.get("parent")}
SETTLEMENTS = dupes("settlement", [s["id"] for s in world.get("settlements", [])], "world.json settlements")
POIS = dupes("poi", [p["id"] for p in world.get("pois", [])], "world.json pois")
PSEUDO_REGIONS = {"any", "any_large_town", "ht_trains"}  # documented in INTERFACES.md 4

weapons = get("data/weapons/weapons.json")
ammo = get("data/weapons/ammo.json")
upgrades = get("data/weapons/upgrades.json")
WEAPONS = dupes("weapon", [w["id"] for w in weapons.get("weapons", [])], "weapons.json")
MANUF = dupes("manufacturer", [m["id"] for m in weapons.get("manufacturers", [])], "weapons.json")
CALIBRES = dupes("calibre", [c["id"] for c in ammo.get("calibers", [])], "ammo.json")
AMMO = dupes("ammo", [a["id"] for a in ammo.get("ammo", [])], "ammo.json")
VARIANTS = set(ammo.get("variants", {}).keys())
MATERIALS = dupes("crafting_material", list(ammo.get("crafting_materials", [])), "ammo.json")
UPGRADES = dupes("upgrade", [u["id"] for u in upgrades.get("upgrades", [])], "upgrades.json")
UPG_SLOTS = set(upgrades.get("slots", []))
STAT_KEYS = set(upgrades.get("stat_keys", []))

breeds = get("data/horses/breeds.json")
tack = get("data/horses/tack.json")
coats = get("data/horses/coats.json")
BREEDS = dupes("breed", [b["id"] for b in breeds.get("breeds", []) + breeds.get("other_mounts", [])], "breeds.json")
BREED_NAMES = {b.get("display_name", "").lower(): b["id"] for b in breeds.get("breeds", []) + breeds.get("other_mounts", [])}
TACK_LISTS = ["saddles", "stirrups", "bridles", "blankets", "saddlebags", "horseshoes"]
TACK = dupes("tack", [i["id"] for k in TACK_LISTS for i in tack.get(k, [])], "tack.json")
COLOURS = dupes("coat_colour", [c["id"] for c in coats.get("colours", [])], "coats.json")
PATTERNS = dupes("coat_pattern", [c["id"] for c in coats.get("patterns", [])], "coats.json")

sysd = "data/systems/"
ACTIVITIES = dupes("activity", [a["id"] for a in get(sysd + "activities.json").get("activities", [])], "activities.json")
ENCOUNTERS = dupes("encounter", [t["id"] for t in get(sysd + "encounters.json").get("templates", [])], "encounters.json")
cover = get(sysd + "cover.json")
SLIPS = dupes("slip", [s["id"] for s in cover.get("slips", [])], "cover.json slips")
dupes("excuse", [s["id"] for s in cover.get("excuses", [])], "cover.json excuses")
LEGENDS = dupes("legend", [s["id"] for s in cover.get("legends", {}).get("list", [])], "cover.json legends")
agency = get(sysd + "agency.json")
AGENCY_ARCH = dupes("agency_archetype", [a["id"] for a in agency.get("archetypes", [])], "agency.json")
TRAPS = dupes("trap", [t["id"] for t in agency.get("traps", [])], "agency.json traps")
law = get(sysd + "law.json")
CRIMES = dupes("crime", [c["id"] for c in law.get("crimes", [])], "law.json crimes")
econ = get(sysd + "economy.json")
PRICE_INDEX = dupes("price_index", [p["id"] for p in econ.get("price_index", [])], "economy.json")
SHOPS = dupes("shop_type", [s["id"] for s in econ.get("shops", [])], "economy.json shops")
prog = get(sysd + "progression.json")
dupes("habit", [h["id"] for h in prog.get("habits", [])], "progression.json")
dupes("feat", [f["id"] for f in prog.get("feats", [])], "progression.json")
controls = get(sysd + "controls.json")
dupes("control_action", [b["action"] for b in controls.get("bindings", [])], "controls.json")
barks = get("story/barks.json")
BARK_CONTEXTS = set((barks.get("contexts") or {}).keys())

# story namespaces from Markdown
def read(path: str) -> str:
    try:
        with open(os.path.join(ROOT, path), encoding="utf-8") as fh:
            return fh.read()
    except FileNotFoundError:
        err(f"missing file {path}")
        return ""


characters_md = read("story/characters.md")
plot_md = read("story/plot.md")
CAST = set(re.findall(r"`(chr_[a-z0-9_]+)`", characters_md))
STORY_HORSES = set(re.findall(r"`(horse_[a-z0-9_]+)`", characters_md))
MISSIONS = list(re.findall(r"^#### (?:★ )?`((?:ch[1-7]|ep)_[a-z0-9_]+)`", plot_md, re.M))
dupes("mission", MISSIONS, "plot.md")
MISSIONS_SET = set(MISSIONS)
if len(MISSIONS) != 67:
    err(f"plot.md lists {len(MISSIONS)} main missions; BRIEF section 10 says 67")

# ---------------------------------------------------------------- 3. region / settlement refs
REGION_KEYS = {"region", "regions", "home_turf_regions"}


def walk(obj, path, fn):
    if isinstance(obj, dict):
        for k, v in obj.items():
            fn(k, v, path)
            walk(v, path + [str(k)], fn)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            walk(v, path + [str(i)], fn)


def check_region_value(val, where):
    vals = val if isinstance(val, list) else [val]
    for v in vals:
        if not isinstance(v, str):
            continue
        if v in REGIONS or v in PSEUDO_REGIONS:
            continue
        hint = ""
        if "the_" + v in REGIONS:
            hint = f" (canonical: the_{v})"
        err(f"non-canonical region id '{v}' at {where}{hint}")


for name, doc in DATA.items():
    if name.startswith("data/world/") or name.startswith("data/ai/") or name.startswith("data/nature/"):
        continue  # read-only for this checker's owner; problems are reported in DECISIONS.md

    def fn(k, v, path, name=name):
        where = f"{name}:{'.'.join(path + [k])}"
        if k in REGION_KEYS:
            check_region_value(v, where)
        if k == "region_mult" and isinstance(v, dict):
            check_region_value(list(v.keys()), where)
            missing = TOP_REGIONS - set(v)
            if missing:
                err(f"{where} has no multiplier for {sorted(missing)}")
        if k == "shops" and isinstance(v, list):
            for s in v:
                if isinstance(s, str) and s not in SETTLEMENTS:
                    err(f"unknown settlement id '{s}' at {where}")
        if k == "where" and isinstance(v, str) and ";" in v:
            for s in v.split(";"):
                if s not in SETTLEMENTS:
                    err(f"unknown settlement id '{s}' at {where}")
        if k in ("settlement", "settlement_id", "town") and isinstance(v, str) and v not in SETTLEMENTS:
            err(f"unknown settlement id '{v}' at {where}")

    walk(doc, [], fn)

# law regions are keyed by id
for r in law.get("regions", []):
    check_region_value(r.get("id"), "data/systems/law.json:regions[].id")
lawregs = {r.get("id") for r in law.get("regions", [])}
if TOP_REGIONS - lawregs:
    err(f"law.json regions missing {sorted(TOP_REGIONS - lawregs)}")

# ---------------------------------------------------------------- 4. weapons / ammo / upgrades refs
for w in weapons.get("weapons", []):
    wid = w["id"]
    if w.get("manufacturer_id") and w["manufacturer_id"] not in MANUF:
        err(f"weapon {wid}: manufacturer '{w['manufacturer_id']}' unknown")
    if w.get("caliber_id") and w["caliber_id"] not in CALIBRES:
        err(f"weapon {wid}: caliber '{w['caliber_id']}' unknown")
    if w.get("default_ammo_id") and w["default_ammo_id"] not in AMMO:
        err(f"weapon {wid}: default_ammo '{w['default_ammo_id']}' unknown")
    for a in w.get("compatible_ammo_ids") or []:
        if a not in AMMO:
            err(f"weapon {wid}: compatible ammo '{a}' unknown")
    if w.get("default_ammo_id") and w["default_ammo_id"] not in (w.get("compatible_ammo_ids") or []):
        warn(f"weapon {wid}: default ammo not listed in compatible_ammo_ids")
    for s in w.get("upgrade_slots") or []:
        if s not in UPG_SLOTS:
            err(f"weapon {wid}: upgrade slot '{s}' unknown")
    sec = w.get("secondary") or {}
    for key in ("ammo_id", "default_ammo_id"):
        if isinstance(sec, dict) and sec.get(key) and sec[key] not in AMMO:
            err(f"weapon {wid}: secondary {key} '{sec[key]}' unknown")
    for a in (sec.get("compatible_ammo_ids") if isinstance(sec, dict) else None) or []:
        if a not in AMMO:
            err(f"weapon {wid}: secondary ammo '{a}' unknown")

for a in ammo.get("ammo", []):
    if a.get("caliber_id") not in CALIBRES:
        err(f"ammo {a['id']}: caliber '{a.get('caliber_id')}' unknown")
    if a.get("variant") not in VARIANTS:
        err(f"ammo {a['id']}: variant '{a.get('variant')}' unknown")
    for m in (a.get("craft_inputs") or {}):
        if m not in MATERIALS:
            err(f"ammo {a['id']}: crafting material '{m}' unknown")

weapon_tags = set()
for w in weapons.get("weapons", []):
    weapon_tags.update(w.get("tags") or [])
for u in upgrades.get("upgrades", []):
    if u.get("slot") not in UPG_SLOTS:
        err(f"upgrade {u['id']}: slot '{u.get('slot')}' unknown")
    comp = u.get("compat") or {}
    for key in ("requires_any_tag", "requires_all_tags", "excludes_tags"):
        for t in comp.get(key) or []:
            if t not in weapon_tags:
                warn(f"upgrade {u['id']}: compat tag '{t}' is on no weapon")
    for k in (u.get("effects") or {}):
        if STAT_KEYS and k not in STAT_KEYS:
            err(f"upgrade {u['id']}: effect key '{k}' not in upgrades.stat_keys")

# ---------------------------------------------------------------- 5. horses refs
for b in breeds.get("breeds", []) + breeds.get("other_mounts", []):
    check_region_value(b.get("regions", []), f"breeds.json:{b['id']}.regions")
for name in re.findall(r"\| `horse_[a-z_]+` \| [^|]+\| ([^|]+?)\s*\|", characters_md):
    low = name.strip().lower()
    if low == "pug":
        continue
    if not any(low.startswith(n) for n in BREED_NAMES if n):
        err(f"characters.md horse breed '{name.strip()}' has no matching breeds.json display_name")

# ---------------------------------------------------------------- 6. chapters
VALID_CH = set(range(1, 8))
CH_ARRAY_KEYS = re.compile(r"(_by_chapter$|^chapter_mult$)")


def is_valid_ch(v):
    if isinstance(v, bool):
        return False
    if isinstance(v, int):
        return v in VALID_CH
    if isinstance(v, str):
        return v in {str(i) for i in VALID_CH} or v in ("epilogue", "ep")
    return False


for name, doc in DATA.items():
    if not name.startswith(("data/systems/", "data/weapons/", "data/horses/")):
        continue

    def fn(k, v, path, name=name):
        where = f"{name}:{'.'.join(path + [k])}"
        chapter_scalar = k in ("chapter", "chapter_min", "chapter_max", "unlock_chapter", "player_choice_from_chapter")
        chapter_scalar = chapter_scalar or (path[-1:] in (["chapter_unlocks"], ["region_gates"]) and not isinstance(v, (dict, list)) and not k.endswith("_note"))
        if k == "region_gates" and isinstance(v, dict):
            gates = {g["id"] for g in world.get("region_gates_proposal", [])}
            for gid in v:
                if gid not in gates:
                    err(f"unknown region gate '{gid}' at {where}")
        if chapter_scalar and not isinstance(v, (dict, list)):
            if v is not None and not is_valid_ch(v):
                err(f"chapter index {v!r} outside 1..7/epilogue at {where}")
        if k in ("chapter_floor_cap", "wire_home_tiers", "legends_available", "availability_by_chapter") and isinstance(v, dict):
            for ck in v:
                if not is_valid_ch(ck):
                    err(f"chapter key {ck!r} outside 1..7/epilogue at {where}")
            if k == "chapter_floor_cap" and set(v) != {str(i) for i in VALID_CH}:
                err(f"{where} must have an entry for each of chapters 1..7 (has {sorted(v)})")
        if CH_ARRAY_KEYS.search(k) and isinstance(v, list) and len(v) not in (7, 8):
            err(f"chapter-indexed array {where} has {len(v)} entries; expected 7 (or 8 with epilogue)")
        if k == "money_curve" and isinstance(v, list):
            chs = [row.get("chapter") for row in v]
            if [c for c in chs if c != "epilogue"] != list(range(1, 8)):
                err(f"{where} chapters are {chs}; expected 1..7 (+ optional epilogue)")
        if isinstance(v, str):
            for m in re.finditer(r"chapter_(\d+)", v):
                if int(m.group(1)) not in VALID_CH:
                    err(f"story flag '{v}' names chapter {m.group(1)} at {where}")

    walk(doc, [], fn)

# ---------------------------------------------------------------- 7. prices
FREE_UNLOCKS = {"starter", "story", "loot", "legendary", "world", "mastery"}
PRICE_KEY = re.compile(r"(^price|_price|^cost|_cost|fee)(_usd|_c|_usd_base|_usd_per_box|_c_per_[a-z_]+)?$|_c$")


def price_ok(v, rec):
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        if v > 0:
            return True
        if v == 0 and isinstance(rec, dict):
            unlock = rec.get("unlock") or {}
            if isinstance(unlock, dict) and unlock.get("type") in FREE_UNLOCKS:
                return True
            if rec.get("starter") or rec.get("legendary"):
                return True
        return False
    if isinstance(v, dict):
        return all(price_ok(x, rec) for x in v.values() if isinstance(x, (int, float)))
    if isinstance(v, list):
        return all(price_ok(x, rec) for x in v if isinstance(x, (int, float)))
    return True


def scan_prices(obj, path, name, parent=None):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if (k.startswith("price") or k in ("cost_usd_base", "price_c")) and not price_ok(v, obj):
                err(f"non-positive price {v!r} at {name}:{'.'.join(path + [k])}")
            scan_prices(v, path + [k], name, obj)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            scan_prices(v, path + [str(i)], name, parent)


for name, doc in DATA.items():
    if name.startswith(("data/weapons/", "data/horses/", "data/systems/")):
        scan_prices(doc, [], name)

# ---------------------------------------------------------------- 8. example mission refs
for mpath in glob.glob(os.path.join(ROOT, "data", "systems", "missions", "*.json")) + glob.glob(os.path.join(ROOT, "data", "missions", "**", "*.json"), recursive=True):
    m = DATA.get(rel(mpath)) or {}

    def fn(k, v, path, name=rel(mpath)):
        where = f"{name}:{'.'.join(path + [k])}"
        if k == "slip_id" and isinstance(v, str) and v not in SLIPS:
            err(f"unknown slip id '{v}' at {where}")
        if k == "activity_id" and isinstance(v, str) and v not in ACTIVITIES:
            err(f"unknown activity id '{v}' at {where}")
        if k in ("template", "template_id") and isinstance(v, str) and v not in ENCOUNTERS and v not in AGENCY_ARCH and v not in TRAPS:
            err(f"unknown encounter/agency template '{v}' at {where}")
        if k == "bind" and isinstance(v, str) and v.startswith("story:") and v[6:].startswith("chr_") and v[6:] not in CAST:
            err(f"unknown cast id '{v}' at {where}")

    walk(m, [], fn)

# ---------------------------------------------------------------- 9. story choice blocks
EFFECT_KEYS = {"cover", "honor", "trust", "money_usd", "flags_set", "loyalty"}
CHOICE_RE = re.compile(r"```choice\n(.*?)```", re.S)
for path in sorted(glob.glob(os.path.join(ROOT, "story", "missions", "**", "*.md"), recursive=True)):
    stem = os.path.splitext(os.path.basename(path))[0]
    text = read(rel(path))
    if stem not in MISSIONS_SET:
        err(f"{rel(path)}: mission id '{stem}' is not in plot.md")
    header = text.split("\n---", 1)[0]
    for mid in re.findall(r"`((?:ch[1-7]|ep)_[a-z0-9_]+)`", header):
        if mid not in MISSIONS_SET:
            err(f"{rel(path)}: header names unknown mission '{mid}'")
    blocks = CHOICE_RE.findall(text)
    if not blocks:
        err(f"{rel(path)}: no choice block (BRIEF 10: every mission has one)")
    for blk in blocks:
        m = re.search(r"^id:\s*([A-Za-z0-9_.]+)", blk, re.M)
        if not m:
            err(f"{rel(path)}: choice block without id")
            continue
        cid = m.group(1)
        if not cid.startswith(stem + "."):
            err(f"{rel(path)}: choice id '{cid}' must start with '{stem}.'")
        wm = re.search(r"^witnesses:\s*\[(.*?)\]", blk, re.M)
        if wm:
            for w in [x.strip() for x in wm.group(1).split(",") if x.strip()]:
                if w not in CAST:
                    err(f"{rel(path)}: {cid} witness '{w}' not in characters.md")
        for lm in re.finditer(r"loyalty:\s*\{([^}]*)\}", blk):
            for pair in lm.group(1).split(","):
                key = pair.split(":")[0].strip()
                if key and key not in CAST:
                    err(f"{rel(path)}: {cid} loyalty key '{key}' not in characters.md")
        for em in re.finditer(r"effects:\s*\{", blk):
            depth, i = 1, em.end()
            while i < len(blk) and depth:
                depth += {"{": 1, "}": -1}.get(blk[i], 0)
                i += 1
            body = blk[em.end():i - 1]
            while re.search(r"\{[^{}]*\}", body):
                body = re.sub(r"\{[^{}]*\}", "", body)
            body = re.sub(r"\[[^\]]*\]", "", body)
            for key in re.findall(r"([a-z_]+)\s*:", body):
                if key not in EFFECT_KEYS:
                    err(f"{rel(path)}: {cid} unknown effect key '{key}'")
        for em in re.finditer(r"^\s+effects:\s*\n((?:\s{6,}[a-z_]+:.*\n)+)", blk, re.M):
            for key in re.findall(r"^\s+([a-z_]+):", em.group(1), re.M):
                if key not in EFFECT_KEYS:
                    err(f"{rel(path)}: {cid} unknown effect key '{key}'")
        if re.search(r"^timer_s:", blk, re.M) and not re.search(r"^default:", blk, re.M):
            err(f"{rel(path)}: {cid} has timer_s but no default")
    for ctx in re.findall(r"barks\.json`? `([a-z_]+)`", text):
        if ctx not in BARK_CONTEXTS:
            err(f"{rel(path)}: bark context '{ctx}' not in barks.json")

for ctx in re.findall(r"`barks\.json` `([a-z_]+)`", characters_md):
    if ctx not in BARK_CONTEXTS:
        err(f"characters.md: bark context '{ctx}' not in barks.json")

# ---------------------------------------------------------------- 10. docs: non-canonical region ids
BAD_REGION = re.compile(r"`(?:[a-z_]*[:.=\s\"])?(?<!the_)(whisperpines|gilded_delta|scorch)\b[^`]*`")
for doc in ["design/gunplay.md", "design/horses.md", "design/systems.md", "story/bible.md",
            "story/characters.md", "story/plot.md", "docs/INTERFACES.md"]:
    text = read(doc)
    for i, line in enumerate(text.splitlines(), 1):
        for m in re.finditer(r"`([^`]+)`", line):
            span = m.group(1)
            for bad in re.finditer(r"(?<![a-z_])(?<!the_)(whisperpines|gilded_delta|scorch)(?![a-z_])", span):
                err(f"{doc}:{i}: non-canonical region id '{bad.group(1)}' in `{span}` (use the_{bad.group(1)})")

# ---------------------------------------------------------------- 11. controls conflicts (warnings)
by_ctx = defaultdict(lambda: defaultdict(list))
for b in controls.get("bindings", []):
    kbm = b.get("kbm") or ""
    base = re.sub(r"\(.*?\)", "", kbm)
    for tok in re.split(r"[,/]| or ", base):
        tok = tok.strip()
        tok = re.sub(r"\s+(tap|hold.*|double-tap.*|alternate.*)$", "", tok)
        if not tok or tok == "-" or " " in tok and tok not in ("W A S D",):
            continue
        by_ctx[b.get("context")][tok].append(b["action"])
for ctx, keys in by_ctx.items():
    for key, actions in keys.items():
        raws = [next(b.get("kbm", "") for b in controls.get("bindings", []) if b["action"] == a) for a in actions]
        if len(set(actions)) > 1 and not any(re.search(r"hold|tap|\+|toggle|while", r) for r in raws):
            warn(f"controls.json: key '{key}' in context '{ctx}' bound to {sorted(set(actions))} (check tap/hold split)")

# ---------------------------------------------------------------- report
print("OFF THE RAILS consistency check")
print(f"  JSON files parsed: {len(DATA)}  regions: {len(REGIONS)}  settlements: {len(SETTLEMENTS)}  "
      f"weapons: {len(WEAPONS)}  ammo: {len(AMMO)}  upgrades: {len(UPGRADES)}  breeds: {len(BREEDS)}  "
      f"tack: {len(TACK)}  cast: {len(CAST)}  missions: {len(MISSIONS)}")
if warnings and not QUIET:
    print(f"\nWARNINGS ({len(warnings)})")
    for w in warnings:
        print("  - " + w)
if errors:
    print(f"\nERRORS ({len(errors)})")
    for e in errors:
        print("  - " + e)
    sys.exit(1)
print("\nOK: no errors.")
