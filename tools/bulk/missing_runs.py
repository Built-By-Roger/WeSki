#!/usr/bin/env python3
"""Runs on the resort's list that the map does not show, and lines of ours that may be them under another name.

usage: python3 tools/bulk/missing_runs.py [--maps=<dir>] [--swapped] [<id> ...]     (default public/data, every rating-checked map)

Why: at Sunrise Park the green "Apache Pass" was really the blue Power Line. The check went by name: Apache Pass is on
the resort's list as green, so it passed, and Power Line was only noted as "not drawn". A wrong name in OpenStreetMap
shows only on the map picture, so this lists where to look. It decides nothing.

For each listed run that is not shown, rated blue or harder, the candidates are lines drawn easier than it:
  steep   a run with a listed name that is steeper than usual for its rating on this mountain, and at least as steep as
          the runs of the missing run's rating (the Sunrise case)
  guess   a run the resort's list does not have, or without a name, 150 m or longer

--swapped lists something else: two listed runs side by side where the steeper line has the easier name and colour, so
that the two names may be the wrong way round. Also only hints of where to look.
"""
import json
import os
import sys
from math import hypot
from statistics import median

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
import official_ratings as o  # noqa: E402


def level(off, v):
    return o.COLOUR_LEVEL[v] if off.get("scheme") == "colour" else v


def matched(R, off):
    """For each shown run the listed name it stands for (None: not on the list)."""
    find, out = o.lookup(off), {}
    for T in R["trails"]:
        if not T.get("hide"):
            hit = T.get("name") and (find(T["name"]) or o.by_number(off, T["name"], T.get("ref")))
            out[T["id"]] = bool(hit or T.get("ref") and o.by_number(off, None, T["ref"]))
    return out


def missing(R, off):
    """Listed runs no line of the map stands for, hidden ones included: {name: level}."""
    keys, looses, nums = set(), set(), set()
    alias = off.get("map_names", {})
    for T in R["trails"]:
        for n in [T.get("name"), *(T.get("also") or [])]:
            for m in (n, alias.get(n)) if n else ():
                keys.add(o.key(m))
                looses.add(o.loose(m))
                nums.add(o.number_of(m))
        nums.add(o.number_of(None, T.get("ref")))
    nums = {n.lstrip("0") for n in nums if n}
    skip = {n for k in ("same_as", "not_runs", "elsewhere", "hide") for n in off.get(k) or {}}
    return {n: level(off, v) for n, v in off["runs"].items()
            if n not in skip and o.key(n) not in keys and o.loose(n) not in looses
            and (o.number_of(n) or "-").lstrip("0") not in nums}


def steepness(R):
    """Steepest of a run's whole length and its pieces of 80 m or more between two junctions, as a share."""
    out = {T["id"]: (T["top"] - T["bot"]) / max(T["len"], 1) for T in R["trails"]}
    nodes = R["graph"]["nodes"] if R.get("graph") else []
    for e in R["graph"]["edges"] if nodes else ():
        if e["k"] == "p" and e["len"] >= 80:
            s = abs(nodes[e["a"]][2] - nodes[e["b"]][2]) / e["len"]
            out[e["r"]] = max(out.get(e["r"], 0), s)
    return out


def candidates(R, off):
    """[(missing run, its level, [(kind, run, steepness)])], only for missing runs of level 1 or harder."""
    lost, listed, steep = missing(R, off), matched(R, off), steepness(R)
    runs = [T for T in R["trails"] if T["id"] in listed and T["len"] >= 150]
    # lines someone already looked up one by one on the resort's map
    seen = {str(c.get("way")) for c in off.get("changes") or [] if isinstance(c, dict)} | set(off.get("way_ratings") or {})
    usual = {}
    for d in range(4):
        s = [steep[T["id"]] for T in runs if T["d"] == d and listed[T["id"]]]
        usual[d] = median(s) if len(s) >= 3 else None
    out = []
    for n, lv in sorted(lost.items(), key=lambda x: (-x[1], x[0])):
        rows = []
        for T in runs:
            s = steep[T["id"]]
            if lv < 1 or T["d"] >= lv:
                continue
            if not listed[T["id"]]:
                rows.append(("guess", T, s))
            elif str(T["osm"]) not in seen and usual[T["d"]] and usual[lv] and s >= usual[lv] and s >= 1.3 * usual[T["d"]]:
                rows.append(("steep", T, s))
        out.append((n, lv, sorted(rows, key=lambda r: (r[0] != "steep", -r[2]))))
    return out


def apart(A, B):
    """How far line A lies from line B on average: from each point of A to the nearest point of B, in metres."""
    p, q = (list(zip(T["pts"][::2], T["pts"][1::2])) for T in (A, B))
    return sum(min(hypot(x - u, y - v) for u, v in q) for x, y in p) / len(p)


def swapped(R, off):
    """[(easier run, harder run)] side by side (150 m or less) where the easier one is clearly the steeper: over its whole
    length and at its steepest at least 1.4 times, and as steep as the harder rating usually is on this mountain."""
    listed, steep = matched(R, off), steepness(R)
    runs = [T for T in R["trails"] if listed.get(T["id"]) and T["len"] >= 250 and T.get("pts")]
    whole = {T["id"]: (T["top"] - T["bot"]) / T["len"] for T in runs}
    usual = {d: median(s) for d in range(4) if len(s := [steep[T["id"]] for T in runs if T["d"] == d]) >= 3}
    return [(A, B) for A in runs for B in runs
            if A["d"] < B["d"] and A["name"] != B["name"] and steep[A["id"]] >= usual.get(B["d"], 9)
            and min(steep[A["id"]] / max(steep[B["id"]], 0.01), whole[A["id"]] / max(whole[B["id"]], 0.01)) >= 1.4
            and min(apart(A, B), apart(B, A)) <= 150]


def main(argv):
    root = next((a[7:] for a in argv if a.startswith("--maps=")), f"{HERE}/../../public/data")
    ids = [a for a in argv if not a.startswith("--")] or sorted(f[:-5] for f in os.listdir(f"{HERE}/../official"))
    for rid in ids:
        p, off = f"{root}/{rid}/resort.json", o.load(rid)
        if not os.path.exists(p) or not off or not off.get("runs"):
            continue
        with open(p) as f:
            R = json.load(f)
        if not R.get("graph") and os.path.exists(f"{root}/{rid}/graph.json"):
            with open(f"{root}/{rid}/graph.json") as f:
                R["graph"] = json.load(f)
        if "--swapped" in argv:
            for A, B in swapped(R, off):
                print(f"{rid}: {A['name']} ({A['osm']}, level {A['d']}, {round(100 * steepness(R)[A['id']])}%) beside "
                      f"{B['name']} ({B['osm']}, level {B['d']}, {round(100 * steepness(R)[B['id']])}%)")
            continue
        rows = candidates(R, off)
        if not rows:
            continue
        steep, guess = {}, {}
        for _, _, c in rows:
            for k, T, s in c:
                (steep if k == "steep" else guess)[T["osm"]] = (T, s)
        print(f"\n## {R['name']} ({rid})")
        print("- listed, not shown: " + ", ".join(f"{n} ({lv})" for n, lv, _ in rows))
        for title, d in (("steep for their rating", steep), ("not on the list", guess)):
            if d:
                print(f"- {title}: " + ", ".join(f"{T.get('name') or 'unnamed'} ({T['osm']}, level {T['d']}, {round(100 * s)}%)"
                                                for T, s in sorted(d.values(), key=lambda r: -r[1])))


if __name__ == "__main__":
    main(sys.argv[1:])
