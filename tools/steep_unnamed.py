#!/usr/bin/env python3
"""Unnamed lines that are steep for their level: where to look on the resort's own map, never a reason to change a rating.

  python3 tools/steep_unnamed.py <folder of <id>.json maps> <folder of <id>.bin terrains>

A check by name cannot see a run that has no name on our map (Asarigawa Onsen's black Blue Course stood there green).
Listed: shown, unnamed, green or blue, 300 m or longer, and over a limit in LIMIT: the average along the line, or the
steepest 100 m. Mark is what the app already says about
the line: guess, or not on the resort's list. Prints a Markdown table, the furthest above its limit first, the busiest mountain first among equals.
"""
import glob
import json
import math
import os
import sys

import numpy as np

from steepness import height_at

LIMIT = {0: (20, 35), 1: (30, 50)}   # colour: (average %, steepest 100 m %)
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


def main(maps, terrains):
    rows = []
    for f in sorted(glob.glob(f"{maps}/*.json")):
        R, rid = json.load(open(f)), os.path.basename(f)[:-5]
        T = [t for t in R["trails"] if not t.get("name") and colour(R, t) in LIMIT and t["len"] >= 300 and not t.get("hide")]
        if not T:
            continue
        G = R["grid"]
        H = np.fromfile(f"{terrains}/{rid}.bin", dtype="<u2").reshape(G["ny"], G["nx"]) / 10.0 + G["zmin"]
        for t in T:
            avg, top = profile(t["pts"], H, G["cell"])
            lim = LIMIT[colour(R, t)]
            over = max(avg / lim[0], top / lim[1])
            if over >= 1:
                rows.append((-round(over, 1), -len(R["lifts"]), -len(R["trails"]), rid, t, colour(R, t), avg, top, over))
    rows.sort(key=lambda r: r[:4])
    print("| Mountain | Way | Colour | Length m | Average % | Steepest 100 m % | Times the limit | Mark |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for *_, rid, t, c, avg, top, over in rows:
        print(f"| {rid} | {t['osm']} | {('green', 'blue')[c]} | {t['len']} | {avg:.0f} | {top:.0f} | {over:.2f} "
              f"| {'guess' if t.get('u') else 'not on list' if t.get('unl') else ''} |")


if __name__ == "__main__":
    main(*sys.argv[1:3])
