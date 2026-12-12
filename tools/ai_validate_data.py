#!/usr/bin/env python3
"""Validate data/ai/*.json: parse every file and cross-check ids against data/weapons and each other.
Usage: python3 tools/ai_validate_data.py   (from the repo root). Exit code 1 on any error."""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AI = os.path.join(ROOT, "data", "ai")
errors = []

def load(p):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:  # noqa
        errors.append(f"{p}: parse error {e}")
        return None

files = ["archetypes", "factions", "squads", "difficulty", "perception", "cover", "accuracy", "barks_hooks"]
D = {f: load(os.path.join(AI, f + ".json")) for f in files}
W = load(os.path.join(ROOT, "data", "weapons", "weapons.json"))
AM = load(os.path.join(ROOT, "data", "weapons", "ammo.json"))
if errors:
    print("\n".join(errors)); sys.exit(1)

for f, d in D.items():
    for k in ("schema_version", "file", "owner", "doc"):
        if k not in d: errors.append(f"{f}: missing header key {k}")
    if d.get("owner") != "ai": errors.append(f"{f}: owner must be 'ai'")

weapons = {w["id"]: w for w in W["weapons"]}
ammo = {a["id"] for a in AM["ammo"]}
arch = {a["id"]: a for a in D["archetypes"]["archetypes"]}
factions = {f["id"] for f in D["factions"]["factions"]}
behaviours = {b["id"] for b in D["archetypes"]["behaviour_catalog"]}
tool_requests = set(D["archetypes"]["tool_requests"])
bark_sets = set(D["barks_hooks"]["bark_sets"])
bark_cats = {c["id"] for c in D["barks_hooks"]["categories"]}
cover_profiles = set(D["cover"]["profiles"])
perc_profiles = set(D["perception"]["profiles"])
roles = set(D["squads"]["roles"])

if len(arch) != len(D["archetypes"]["archetypes"]): errors.append("archetypes: duplicate ids")
for aid, a in arch.items():
    if a["faction"] not in factions: errors.append(f"{aid}: unknown faction {a['faction']}")
    lo = a["loadout"]
    for slot in ("primary", "secondary"):
        wid = lo[slot]
        if wid is not None and wid not in weapons: errors.append(f"{aid}: unknown weapon {wid}")
    if lo["thrown"]:
        if lo["thrown"]["id"] not in weapons: errors.append(f"{aid}: unknown thrown {lo['thrown']['id']}")
        elif weapons[lo["thrown"]["id"]]["category"] != "thrown": errors.append(f"{aid}: thrown item is not category thrown")
    for wid, amid in lo["ammo_overrides"].items():
        if wid not in weapons: errors.append(f"{aid}: ammo override for unknown weapon {wid}")
        elif amid not in ammo: errors.append(f"{aid}: unknown ammo {amid}")
        elif amid not in weapons[wid]["compatible_ammo_ids"]: errors.append(f"{aid}: ammo {amid} not compatible with {wid}")
        if wid not in (lo["primary"], lo["secondary"]): errors.append(f"{aid}: ammo override for weapon not carried {wid}")
    for t in lo["tools"]:
        if t not in weapons and t not in tool_requests: errors.append(f"{aid}: tool {t} neither a weapon id nor in tool_requests")
    for b in a["behaviours"]:
        if b not in behaviours: errors.append(f"{aid}: unknown behaviour {b}")
    for r in a["roles"]:
        if r not in roles: errors.append(f"{aid}: unknown role {r}")
    if a["bark_set"] not in bark_sets: errors.append(f"{aid}: unknown bark_set {a['bark_set']}")
    if a["cover_profile"] not in cover_profiles: errors.append(f"{aid}: unknown cover_profile {a['cover_profile']}")
    if a["perception"]["profile"] not in perc_profiles: errors.append(f"{aid}: unknown perception profile")
    if a["faction"] == "plunkett_agency" and a["lethality"] != "nonlethal": errors.append(f"{aid}: Plunkett agents must be nonlethal")
    if a["lethality"] == "nonlethal":
        for slot in ("primary", "secondary"):
            wid = lo[slot]
            if wid and "nonlethal" not in weapons[wid].get("tags", []) and wid not in lo["ammo_overrides"] and weapons[wid]["category"] not in ("melee",):
                errors.append(f"{aid}: nonlethal archetype carries lethal {wid} without nonlethal ammo override")
            if wid in lo["ammo_overrides"]:
                am = next(x for x in AM["ammo"] if x["id"] == lo["ammo_overrides"][wid])
                if "nonlethal" not in am.get("effects", []): errors.append(f"{aid}: override ammo {am['id']} is not nonlethal")
        if lo["thrown"]: errors.append(f"{aid}: nonlethal archetype carries a lethal thrown weapon")
    if a["mounted"] and a["loadout"]["primary"] and not weapons[a["loadout"]["primary"]]["mounted"]["allowed"]:
        errors.append(f"{aid}: mounted archetype primary not allowed mounted")

# factions matrix
F = D["factions"]
cols = F["columns"]
if set(cols) != factions: errors.append("factions: columns != factions")
stances = set(F["stances"])
for row, vals in F["relations"].items():
    if row not in factions: errors.append(f"factions: unknown row {row}")
    if len(vals) != len(cols): errors.append(f"factions: row {row} length {len(vals)} != {len(cols)}")
    for v in vals:
        if v.startswith("dyn:"):
            if v[4:] not in F["dynamic_rules"]: errors.append(f"factions: unknown dynamic rule {v}")
        elif v not in stances: errors.append(f"factions: unknown stance {v}")
    if row in cols and vals[cols.index(row)] not in ("ally",): errors.append(f"factions: {row} self relation must be ally")
if F["relations"]["plunkett_agency"][cols.index("player")] != "capture": errors.append("factions: Plunkett must be in capture stance to the player")

# squads
for t in D["squads"]["templates"]:
    if t["faction"] not in factions: errors.append(f"squad {t['id']}: unknown faction")
    for m in t["members"]:
        if m["archetype"] not in arch: errors.append(f"squad {t['id']}: unknown archetype {m['archetype']}")
        elif arch[m["archetype"]]["faction"] != t["faction"] and not (t["faction"] == "bounty_hunters" and m["archetype"] == "outlaw_sharpshooter") and not (t["faction"] == "town_security" and m["archetype"].startswith("civilian_")) and not (t["faction"] == "rival_gang" and m["archetype"].startswith("outlaw_")):
            errors.append(f"squad {t['id']}: member {m['archetype']} faction mismatch")
        if m["role"] not in roles: errors.append(f"squad {t['id']}: unknown role {m['role']}")
    for p in t["plans"]:
        if p not in D["squads"]["plans"]: errors.append(f"squad {t['id']}: unknown plan {p}")

# barks
for hk in D["barks_hooks"]["hooks"]:
    if hk["category"] not in bark_cats: errors.append(f"bark hook {hk['event']}: unknown category")
    bs = hk["bark_sets"]
    if bs != "all":
        for s in bs:
            if s not in bark_sets: errors.append(f"bark hook {hk['event']}: unknown bark set {s}")

# difficulty sanity
ids = [p["id"] for p in D["difficulty"]["presets"]]
if ids != ["relaxed", "standard", "hard", "legend"]: errors.append("difficulty: preset order")
gp_tokens = [2, 3, 4, 5]
for p, gt in zip(D["difficulty"]["presets"], gp_tokens):
    if p["tokens"]["fire"] != gt: errors.append(f"difficulty {p['id']}: fire tokens differ from gunplay K.3")

# cover weights
for name, w in D["cover"]["profiles"].items():
    for k in ("travel", "exposure", "danger", "crowd", "aimed_at"):
        if w[k] > 0: errors.append(f"cover profile {name}: {k} must be a penalty (<= 0)")

# accuracy reference table recomputation
acc = D["accuracy"]
std = next(p for p in D["difficulty"]["presets"] if p["id"] == "standard")
for row in acc["reference_table"]["rows"]:
    a = arch[row["archetype"]]
    wid = row["weapon"].split(" ")[0]
    eff = weapons[wid]["effective_range_m"]
    r0 = 40.0 * eff / 45.0
    sk = a["combat"]["accuracy_skill"]; tau = a["combat"]["aim_settle_s"] * std["aim_settle_mult"]
    for i, d in enumerate(acc["reference_table"]["ranges_m"]):
        pb = 0.55 * math.exp(-d / r0)
        settled = 1 - 0.5 * math.exp(-2.0 / tau)
        first = 1 - 0.5 * math.exp(-0.6 / tau)
        exp = {"standing": pb * sk * settled, "running": pb * sk * settled * 0.5, "peeking": pb * sk * settled * 0.35, "first": pb * sk * first * 0.6}
        for k, v in exp.items():
            v = min(std["p_hit_cap"], v)
            if abs(v - row[k][i]) > acc["reference_table"]["tolerance"]:
                errors.append(f"accuracy table {row['archetype']} {k} @{d} m: file {row[k][i]} vs computed {v:.3f}")
    if wid != a["loadout"]["primary"]: errors.append(f"accuracy table weapon {wid} is not {row['archetype']}'s primary")

if errors:
    print("FAIL"); print("\n".join(errors)); sys.exit(1)
print(f"OK: {len(files)} files, {len(arch)} archetypes, {len(factions)} factions, {len(D['squads']['templates'])} squad templates, "
      f"{len(D['barks_hooks']['categories'])} bark categories, {len(D['barks_hooks']['hooks'])} bark hooks, {len(behaviours)} behaviours")
