#!/usr/bin/env python3
"""Off the Rails: horse genetics coherence check.

Loads data/horses/genetics.json and data/horses/coats.json (and breeds.json if present),
then:
  1. exhaustively enumerates colour-locus and pattern-locus genotypes and checks that the
     set of producible colour/pattern ids equals the ids in coats.json (both directions);
  2. simulates random crosses (default 20,000) through the canonical seeded draw order and
     checks every viable offspring maps to exactly one phenotype key whose components all
     exist in coats.json;
  3. re-runs the worked examples from design/horses.md and prints observed vs expected;
  4. validates breeds.json allele frequency tables.
This file is a reference implementation of the genotype->phenotype function and the cross
for the TypeScript port; keep them in step. Exit code 0 = pass.
Usage: python3 tools/horse_genetics_check.py [n_crosses]
"""
import itertools
import json
import math
import os
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "horses")


# ---------------------------------------------------------------- PRNG (canonical)
def fnv1a32(s):
    h = 0x811C9DC5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


class Mulberry32:
    def __init__(self, seed):
        self.a = seed & 0xFFFFFFFF

    def next(self):
        self.a = (self.a + 0x6D2B79F5) & 0xFFFFFFFF
        t = self.a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0

    def gauss(self):
        u1 = max(self.next(), 1e-12)
        u2 = self.next()
        return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)


# ---------------------------------------------------------------- data
def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as f:
        return json.load(f)


GEN = load("genetics.json")
COATS = load("coats.json")
LOCI = GEN["coat_loci"] + GEN["performance_loci"] + GEN["special_trait_loci"]
LOCUS = {L["id"]: L for L in LOCI}
ALLELES = {L["id"]: [a["id"] for a in L["alleles"]] for L in LOCI}
POLY = GEN["polygenic_traits"]
MUT = GEN["mutation"]
NONVIABLE = GEN["non_viable"]
PR = GEN["phenotype_rules"]

COAT_IDS = {
    "colour": {c["id"] for c in COATS["colours"]},
    "pattern": {p["id"] for p in COATS["patterns"]},
    "face": {x["id"] for x in COATS["face_markings"]},
    "legs": {x["id"] for x in COATS["leg_markings"]},
    "primitive": {x["id"] for x in COATS["primitive_marks"]},
    "grey": {x["id"] for x in COATS["grey_stages"]},
    "finish": {x["id"] for x in COATS["finishes"]},
}


# ---------------------------------------------------------------- phenotype function
def has(g, locus, allele):
    return allele in g[locus]


def count(g, locus, allele):
    return sum(1 for a in g[locus] if a == allele)


def colour_parts(g):
    if not has(g, "extension", "extension_black"):
        base = "chestnut"
    elif has(g, "agouti", "agouti_bay"):
        base = "bay"
    elif has(g, "agouti", "agouti_seal"):
        base = "seal_brown"
    else:
        base = "black"
    cr, prl = count(g, "cream", "cream_cream"), count(g, "cream", "cream_pearl")
    cream_state = None
    for row in PR["cream_states"]:
        if row["cream_count"] == cr and row["pearl_count"] == prl:
            cream_state = row["state"]
    assert cream_state is not None, (cr, prl)
    dun = has(g, "dun", "dun_dun")
    primitive = "faint" if (not dun and has(g, "dun", "dun_nd1")) else "none"
    ch = has(g, "champagne", "champagne_ch")
    silver = has(g, "silver", "silver_z") and base != "chestnut"
    parts = (["silver"] if silver else []) + (["dun"] if dun else []) + (["champagne"] if ch else []) \
        + ([cream_state] if cream_state != "none" else []) + [base]
    return "_".join(parts), base, primitive


SPOT_GENES = [("tobiano", "tobiano_to", "tobiano"), ("frame", "frame_o", "frame"),
              ("kit", "kit_sb1", "sabino"), ("splash", "splash_sw1", "splash")]


def pattern_parts(g, pattern_mod_score):
    w = PR["spotting"]["weights"]
    if has(g, "kit", "kit_w"):
        return "dominant_white", "dominant_white"
    if count(g, "kit", "kit_sb1") == 2:
        return "sabino_white", "sabino_white"
    present = [name for loc, al, name in SPOT_GENES if has(g, loc, al)]
    whiteness = sum(w[al] * count(g, loc, al) for loc, al, _ in SPOT_GENES) + w["kit_w20"] * count(g, "kit", "kit_w20")
    if not present:
        spotting = "none"
    elif len(present) == 1:
        spotting = present[0]
    elif whiteness >= 0.95:
        spotting = "medicine_hat"
    elif "tobiano" in present:
        spotting = "tovero"
    else:
        spotting = "overo_mix"
    roan = has(g, "roan", "roan_rn")
    lp = count(g, "leopard", "leopard_lp")
    patn = has(g, "patn1", "patn1_patn1")
    if lp == 0:
        leo = "none"
    elif lp == 1:
        leo = "leopard" if patn else ("blanket" if pattern_mod_score >= 50 else "varnish")
    else:
        leo = "fewspot" if patn else ("snowcap" if pattern_mod_score >= 50 else "varnish")
    parts = [spotting if spotting != "none" else "solid"] + (["roan"] if roan else []) + ([leo] if leo != "none" else [])
    return "_".join(parts), spotting


def markings(g, base, spotting, white_marking_score):
    m = white_marking_score / 100.0 + 0.25 * count(g, "kit", "kit_sb1") + 0.12 * count(g, "kit", "kit_w20") \
        + 0.08 * count(g, "splash", "splash_sw1") + (0.10 if base == "chestnut" else 0.0)
    mk = PR["markings"]
    face = next(lbl for thr, lbl in mk["face_thresholds"] if m < thr)
    legs = next(lbl for thr, lbl in mk["leg_thresholds"] if m < thr)
    mins = mk["pattern_minimums"].get(spotting, {})
    if "face" in mins and mk["face_order"].index(mins["face"]) > mk["face_order"].index(face):
        face = mins["face"]
    if "legs" in mins and mk["leg_order"].index(mins["legs"]) > mk["leg_order"].index(legs):
        legs = mins["legs"]
    return face, legs


def age_years(day):
    return day * 0.6 if day <= 5 else 3 + (day - 5) * 0.3


def grey_stage(g, day):
    gc = count(g, "grey", "grey_g")
    gr = PR["grey"]
    if gc == 0:
        return "none"
    yrs = age_years(day)
    mult = gr["homozygous_threshold_mult"] if gc == 2 else 1.0
    idx = sum(1 for t in gr["thresholds_years_heterozygous"] if t * mult <= yrs)
    stage = gr["stage_ids"][idx]
    if gc == 2 and gr["stage_ids"].index(stage) > gr["stage_ids"].index(gr["homozygous_max_stage"]):
        stage = gr["homozygous_max_stage"]
    return stage


def poly_score(h, trait):
    t = next(p for p in POLY if p["id"] == trait)
    G = sum(a + b for a, b in h["poly"][trait])
    E = h["env"][trait] * t["environment_sd_allele_units"]
    return max(0.0, min(100.0, t["score_points_per_plus_allele"] * (G + E)))


def phenotype(h, day):
    g = h["g"]
    colour, base, primitive = colour_parts(g)
    pattern, spotting = pattern_parts(g, poly_score(h, "pattern_mod"))
    face, legs = markings(g, base, spotting, poly_score(h, "white_marking"))
    grey = grey_stage(g, day)
    finish = "metallic" if count(g, "sheen", "sheen_r") == 2 else "matte"
    return (colour, pattern, face, legs, primitive, grey, finish)


def viable(g):
    for nv in NONVIABLE:
        for loc, pair in nv["genotype"].items():
            if sorted(g[loc]) == sorted(pair):
                return False, nv["id"]
    return True, None


# ---------------------------------------------------------------- cross (canonical draw order)
def cross(sire, dam, key):
    rng = Mulberry32(fnv1a32(key))
    u_conceive = rng.next()  # conception draw (fertility applied by caller)
    sex = "female" if rng.next() < 0.5 else "male"
    g = {}
    for L in LOCI:
        lid = L["id"]
        a_s = sire["g"][lid][0 if rng.next() < 0.5 else 1]
        a_d = dam["g"][lid][0 if rng.next() < 0.5 else 1]
        mut = []
        for a in (a_s, a_d):
            u = rng.next()
            if lid in MUT["coat_mutation_targets"] and u < MUT["coat_locus_rate_per_gamete"]:
                a = MUT["coat_mutation_targets"][lid]
            elif L in GEN["special_trait_loci"] and u < MUT["special_trait_rate_per_gamete"]:
                a = ALLELES[lid][1]
            mut.append(a)
        g[lid] = mut
    poly = {}
    flip = MUT["polygenic_flip_rate_per_locus_slot"]
    for t in POLY:
        loci = []
        for i in range(t["loci_count"]):
            s = sire["poly"][t["id"]][i][0 if rng.next() < 0.5 else 1]
            d = dam["poly"][t["id"]][i][0 if rng.next() < 0.5 else 1]
            u = rng.next()
            if u < flip * 2:
                if int(u * 1e6) % 2 == 0:
                    s = 1 - s
                else:
                    d = 1 - d
            loci.append([s, d])
        poly[t["id"]] = loci
    env = {t["id"]: rng.gauss() for t in POLY}
    return {"g": g, "poly": poly, "env": env, "sex": sex, "u_conceive": u_conceive}


def founder(rng, freqs=None, plus_freq=None):
    g = {}
    for L in LOCI:
        ids = ALLELES[L["id"]]
        if freqs and L["id"] in freqs:
            fr = freqs[L["id"]]
            weights = [fr[a] for a in ids]
        else:
            weights = [1.0 / len(ids)] * len(ids)  # uniform: maximum coverage stress test
        pair = []
        for _ in range(2):
            u, acc = rng.next(), 0.0
            pick = ids[-1]
            for a, w in zip(ids, weights):
                acc += w
                if u < acc:
                    pick = a
                    break
            pair.append(pick)
        g[L["id"]] = pair
    poly = {}
    for t in POLY:
        p = plus_freq.get(t["id"], 0.5) if plus_freq else 0.5
        poly[t["id"]] = [[1 if rng.next() < p else 0, 1 if rng.next() < p else 0] for _ in range(t["loci_count"])]
    env = {t["id"]: rng.gauss() for t in POLY}
    return {"g": g, "poly": poly, "env": env}


# ---------------------------------------------------------------- checks
def exhaustive_component_check():
    def genos(lid):
        return list(itertools.combinations_with_replacement(ALLELES[lid], 2))

    colour_loci = ["extension", "agouti", "cream", "dun", "champagne", "silver"]
    made = set()
    for combo in itertools.product(*[genos(l) for l in colour_loci]):
        g = {l: list(p) for l, p in zip(colour_loci, combo)}
        made.add(colour_parts(g)[0])
    pat_loci = ["roan", "tobiano", "frame", "kit", "splash", "leopard", "patn1"]
    made_p = set()
    for combo in itertools.product(*[genos(l) for l in pat_loci]):
        g = {l: list(p) for l, p in zip(pat_loci, combo)}
        if not viable({**g})[0]:
            continue
        for pm in (10.0, 90.0):
            made_p.add(pattern_parts(g, pm)[0])
    return made, made_p


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
    ok = True
    print("== 1. exhaustive component coverage")
    made_c, made_p = exhaustive_component_check()
    for label, made, have in (("colours", made_c, COAT_IDS["colour"]), ("patterns", made_p, COAT_IDS["pattern"])):
        missing, unused = made - have, have - made
        print(f"  {label}: producible={len(made)} in coats.json={len(have)} missing={len(missing)} unreachable={len(unused)}")
        if missing or unused:
            ok = False
            print("   missing:", sorted(missing)[:10], " unreachable:", sorted(unused)[:10])

    print(f"== 2. random crosses: {n}")
    rng = Mulberry32(fnv1a32("founders|check"))
    breeds = None
    if os.path.exists(os.path.join(DATA, "breeds.json")):
        breeds = load("breeds.json")["breeds"]
    pop = []
    for i in range(400):  # half uniform stress founders, half breed-realistic founders
        if breeds and i % 2:
            b = breeds[i % len(breeds)]
            pop.append(founder(rng, b["coat_allele_freq"] | {k: {ALLELES[k][0]: 1 - v, ALLELES[k][1]: v}
                                                            for k, v in b["special_trait_recessive_freq"].items()},
                               b["polygenic_plus_allele_freq"]))
        else:
            pop.append(founder(rng))
    seen, keys, nonviable, mutations_seen = Counter(), set(), Counter(), 0
    bad = 0
    for i in range(n):
        s = pop[int(rng.next() * len(pop))]
        d = pop[int(rng.next() * len(pop))]
        foal = cross(s, d, f"cross|check|{i}|{id(s) % 997}|{id(d) % 997}")
        v, why = viable(foal["g"])
        if not v:
            nonviable[why] += 1
            continue
        day = rng.next() * 120.0
        ph = phenotype(foal, day)
        comps = dict(zip(["colour", "pattern", "face", "legs", "primitive", "grey", "finish"], ph))
        for k, val in comps.items():
            if val not in COAT_IDS[k]:
                bad += 1
                ok = False
                if bad < 10:
                    print("  UNMAPPED", k, val)
        key = "|".join(ph)
        keys.add(key)
        seen["colour:" + ph[0]] += 1
        seen["pattern:" + ph[1]] += 1
        if i % 3 == 0:  # grow a multi-generation population
            pop[int(rng.next() * len(pop))] = foal
    viable_n = n - sum(nonviable.values())
    print(f"  viable foals={viable_n} non-viable (did not take)={dict(nonviable)} unmapped components={bad}")
    print(f"  distinct full phenotype keys={len(keys)} distinct colours={sum(1 for k in seen if k.startswith('colour:'))}"
          f"/{len(COAT_IDS['colour'])} distinct patterns={sum(1 for k in seen if k.startswith('pattern:'))}/{len(COAT_IDS['pattern'])}")

    print("== 3. worked examples (40,000 crosses each)")

    def mk(spec, **poly):
        h = founder(Mulberry32(1))
        for L in LOCI:
            h["g"][L["id"]] = [ALLELES[L["id"]][0 if L in GEN["special_trait_loci"] else -1]] * 2
        # defaults: wild-type everywhere (index -1 = recessive/none for coat loci), then apply spec
        for lid in ("extension",):
            h["g"][lid] = ["extension_black", "extension_black"]
        h["g"]["agouti"] = ["agouti_black", "agouti_black"]
        h["g"]["cream"] = ["cream_none", "cream_none"]
        h["g"]["dun"] = ["dun_nd2", "dun_nd2"]
        h["g"]["kit"] = ["kit_n", "kit_n"]
        for lid in ("champagne", "silver", "grey", "roan", "tobiano", "frame", "splash", "leopard", "patn1"):
            h["g"][lid] = [ALLELES[lid][0], ALLELES[lid][0]]
        for lid, pair in spec.items():
            h["g"][lid] = list(pair)
        for t, plus in poly.items():
            h["poly"][t] = [[1 if j < plus else 0, 1 if j + 10 < plus else 0] for j in range(10)]
        return h

    examples = [
        ("A buckskin E/e A/a Cr/n x palomino e/e A/a Cr/n",
         mk({"extension": ["extension_black", "extension_red"], "agouti": ["agouti_bay", "agouti_black"], "cream": ["cream_cream", "cream_none"]}),
         mk({"extension": ["extension_red", "extension_red"], "agouti": ["agouti_bay", "agouti_black"], "cream": ["cream_cream", "cream_none"]}),
         {"chestnut": 1/8, "cream_chestnut": 1/4, "double_cream_chestnut": 1/8, "bay": 3/32, "cream_bay": 3/16,
          "double_cream_bay": 3/32, "black": 1/32, "cream_black": 1/16, "double_cream_black": 1/32}, "colour"),
        ("B bay tovero TO/n O/n x chestnut frame O/n (all frames)",
         mk({"extension": ["extension_black", "extension_black"], "agouti": ["agouti_bay", "agouti_bay"], "tobiano": ["tobiano_to", "tobiano_none"], "frame": ["frame_o", "frame_none"]}),
         mk({"extension": ["extension_red", "extension_red"], "frame": ["frame_o", "frame_none"]}),
         {"solid": 1/8, "frame": 1/4, "tobiano": 1/8, "tovero": 1/4, "__did_not_take": 1/4}, "pattern"),
        ("C palomino Cr/n x chestnut carrying pearl n/prl",
         mk({"extension": ["extension_red", "extension_red"], "cream": ["cream_cream", "cream_none"]}),
         mk({"extension": ["extension_red", "extension_red"], "cream": ["cream_pearl", "cream_none"]}),
         {"chestnut": 1/2, "cream_chestnut": 1/4, "cream_pearl_chestnut": 1/4}, "colour"),
        ("D appaloosa LP/n PATN1/n x LP/n n/n (pattern_mod low)",
         mk({"leopard": ["leopard_lp", "leopard_none"], "patn1": ["patn1_patn1", "patn1_none"]}, pattern_mod=4),
         mk({"leopard": ["leopard_lp", "leopard_none"]}, pattern_mod=4),
         {"solid": 1/4, "solid_leopard": 1/4, "solid_varnish": 3/8, "solid_fewspot": 1/8}, "pattern"),
    ]
    for title, s, d, expected, comp in examples:
        c, dt = Counter(), 0
        N = 40000
        for i in range(N):
            f = cross(s, d, f"example|{title[0]}|{i}")
            if not viable(f["g"])[0]:
                dt += 1
                continue
            ph = phenotype(f, 0.0)
            c[ph[0] if comp == "colour" else ph[1]] += 1
        print(" ", title)
        if dt:
            print(f"    did_not_take observed={dt / N:.3f} expected={expected.get('__did_not_take', 0):.3f}")
        for k, v in sorted(c.items(), key=lambda kv: -kv[1]):
            exp = expected.get(k)
            share = v / N  # expected tables are shares of all conceptions
            if exp is None and share < 0.005:
                continue  # rare mutation / environment outliers
            print(f"    {k:28s} observed={share:.3f} expected={exp if exp is None else round(exp, 3)}")
            if exp is not None and abs(share - exp) > 0.015:
                ok = False
                print("    ^ MISMATCH")

    print("== 4. breeds.json allele tables")
    if breeds:
        errs = 0
        for b in breeds:
            for lid, fr in b["coat_allele_freq"].items():
                if set(fr) != set(ALLELES[lid]) or abs(sum(fr.values()) - 1) > 1e-6:
                    errs += 1
                    print("  bad freq table", b["id"], lid)
            for t in POLY:
                if t["id"] not in b["polygenic_plus_allele_freq"]:
                    errs += 1
        print(f"  breeds checked={len(breeds)} errors={errs}")
        ok = ok and errs == 0
    print("RESULT:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
