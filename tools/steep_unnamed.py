#!/usr/bin/env python3
"""Lines that are steep for their level: where to look on the resort's own map, never a reason to change a rating.

  python3 tools/steep_unnamed.py <folder of <id>.json maps> <folder of <id>.bin terrains>            unnamed lines
  python3 tools/steep_unnamed.py <maps> <terrains> --named                                          lines with a name

A check by name cannot see a run that has no name on our map (Asarigawa Onsen's black Blue Course stood there green).
Listed: shown, unnamed, green or blue, 300 m or longer, and over a limit in LIMIT: the average along the line, or the
steepest 100 m. Mark is what the app already says about
the line: guess, or not on the resort's list.
With --named, a line is left out when the resort's own list has exactly that name with that level and the name (or
number) stands in one place only, or when a person settled the way (`way_ratings`); Mark then says what may be wrong:
the name or number in two places, a loose match of names, a list that rests on a skimap copy, or no match at all. Prints a Markdown table, the furthest above its limit first, the busiest mountain first among equals.
"""
import glob
import json
import math
import os
import re
import sys

import numpy as np

from official_ratings import by_number, key, lookup, number_of
from steepness import height_at

LIMIT = {0: (20, 35), 1: (30, 50)}   # colour: (average %, steepest 100 m %)
NAMED = {0: (20, 40), 1: (33, 55)}     # the match of the name itself is in doubt
COPY = {0: (25, 45), 1: (38, 60)}      # the name matches, but the list was read from a skimap copy
APART = 400                          # metres: two groups of one name further apart than this are two places
OFFICIAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "official")
STEP, WINDOW = 5.0, 100.0


def colour(R, t):
    """0 green, 1 blue, as the app draws it: maps in piste colours carry `c`, their level 0 is mostly blue (src/rating.js)."""
    return t.get("c", t["d"] + 1) if R.get("scheme", "us") != "us" else t["d"]


def profile(pts, H, cell):
    q = [(pts[i], pts[i + 1]) for i in range(0, len(pts) - 1, 2)]
    P = [q[0]]
    for a, b in zip(q, q[1:]):
        n = max(1, math.ceil(math.dist(a, b) / STEP))
        P += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
    s, z = [0.0], [height_at(H, cell, *P[0])]
    for a, b in zip(P, P[1:]):
        s.append(s[-1] + math.dist(a, b))
        z.append(height_at(H, cell, *b))
    best, j = 0.0, 0
    for i in range(len(s)):
        while j < len(s) and s[j] - s[i] < WINDOW:
            j += 1
        if j == len(s):
            break
        best = max(best, abs(z[j] - z[i]) / (s[j] - s[i]))
    return 100 * abs(z[-1] - z[0]) / s[-1], 100 * best


def places(lines):
    """How many places a name stands in: lines whose points come within APART of each other are one."""
    P = [[(t["pts"][i], t["pts"][i + 1]) for i in range(0, len(t["pts"]) - 1, 2)] for t in lines]
    group = list(range(len(P)))
    for a in range(len(P)):
        for b in range(a):
            if group[a] != group[b] and min(math.dist(p, q) for p in P[a] for q in P[b]) < APART:
                old, new = group[a], group[b]
                group = [new if g == old else g for g in group]
    return len(set(group))


def doubt(R, off, t):
    """Why a named line's level may be a wrong match, "" when the resort's own list settles it."""
    if str(t.get("osm")) in off.get("way_ratings", {}):
        return ""
    name, shown = t["name"], [u for u in R["trails"] if not u.get("hide")]
    out = []
    if places([u for u in shown if u.get("name") and key(u["name"]) == key(name)]) > 1:
        out.append("name in two places")
    n = number_of(name, t.get("ref")) if off.get("numbers") else None
    if n and places([u for u in shown if u.get("name") and number_of(u["name"], u.get("ref")) == n]) > 1:
        out.append("number in two places")
    exact = {key(m) for m in off.get("runs", {})}
    alias = {key(m) for m in off.get("map_names", {})}
    if key(name) not in exact | alias:
        out.append("loose match" if off.get("runs") and lookup(off)(name) else
                   "by number" if by_number(off, name, t.get("ref")) else "not on list")
    src = off.get("source", "")
    if re.search("skimap", src, re.I) and not re.search(r"\b(?!skimap)[\w-]+\.(?:com|ch|at|fr|it|jp|no|se|ca|de|es|org|ru)\b", src):
        out.append("skimap copy")
    return ", ".join(out)


def main(maps, terrains, named=False):
    limit = NAMED if named else LIMIT
    rows = []
    for f in sorted(glob.glob(f"{maps}/*.json")):
        R, rid = json.load(open(f)), os.path.basename(f)[:-5]
        off = {}
        if named and os.path.exists(f"{OFFICIAL}/{rid}.json"):
            off = json.load(open(f"{OFFICIAL}/{rid}.json"))
        T = [t for t in R["trails"] if bool(t.get("name")) == named and colour(R, t) in limit and t["len"] >= 300 and not t.get("hide")]
        if not T:
            continue
        G = R["grid"]
        H = np.fromfile(f"{terrains}/{rid}.bin", dtype="<u2").reshape(G["ny"], G["nx"]) / 10.0 + G["zmin"]
        for t in T:
            avg, top = profile(t["pts"], H, G["cell"])
            lim = limit[colour(R, t)]
            over = max(avg / lim[0], top / lim[1])
            why = doubt(R, off, t) if named and over >= 1 else "-"
            if why == "skimap copy":
                over = max(avg / COPY[colour(R, t)][0], top / COPY[colour(R, t)][1])
            if over >= 1 and why:
                rows.append((-round(over, 1), -len(R["lifts"]), -len(R["trails"]), rid, t, colour(R, t), avg, top, over, why))
    rows.sort(key=lambda r: r[:4])
    print("| Mountain | Way | Colour | Length m | Average % | Steepest 100 m % | Times the limit | Mark |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for *_, rid, t, c, avg, top, over, why in rows:
        way = f"{t['osm']} {t['name']}" if named else t["osm"]
        mark = [why] * named + ["guess"] * bool(t.get("u")) + ["not on list"] * (not named and not t.get("u") and bool(t.get("unl")))
        print(f"| {rid} | {way} | {('green', 'blue')[c]} | {t['len']} | {avg:.0f} | {top:.0f} | {over:.2f} "
              f"| {', '.join(mark)} |")


if __name__ == "__main__":
    main(*sys.argv[1:3], named="--named" in sys.argv)
