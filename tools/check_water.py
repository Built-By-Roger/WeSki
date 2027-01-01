#!/usr/bin/env python3
"""Do the straight links we made up, or the runs, lie over open water? Read-only: changes no map.

usage: python3 tools/check_water.py <id> [<id> ...] [--maps DIR] [--cache DIR] [--json FILE]

tools/build_data.py ties places to the nearest run or path, lift stations to each other and loose run ends to the next run
with a straight line, and OpenStreetMap's own paths carry a point every 12 m, so a straight link longer than that is ours.
Each is laid over ESA WorldCover's water (tools/water.py: what that can and cannot show). Reported is a link or a shown run
with 10 m or more over water in one piece, and a link with 6 m or more on a line 10 m to either side.

A map is read from DIR/<id>/resort.json (default public/data, `node tools/maps_r2.mjs pull <id>`) or DIR/<id>.json.gz.
"""
import argparse
import gzip
import json
import math
import os

import water

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WET = 10.0      # metres over water in one piece: about one square of the source
BESIDE = 6.0    # metres over water on a line 10 m to the side: a narrow river has gaps in the source, and lines are a bit off
OURS = 12.05    # a longer straight edge is not a piece of an OpenStreetMap path


def names_at(R):
    """What stands at a node of the graph: places and lift stations."""
    out = {}
    for P in R["pois"]:
        if P["kind"] not in ("lift", "lifttop") and P.get("n", -1) >= 0:
            out.setdefault(P["n"], []).append(("place", P["name"]))
    for e in R["graph"]["edges"]:
        if e["k"] == "l":
            nm = R["lifts"][e["r"]]["name"]
            for n, end in ((e["a"], "bottom"), (e["b"], "top")):
                if ("lift", f"{nm} ({end})") not in out.setdefault(n, []):
                    out[n].append(("lift", f"{nm} ({end})"))
    return out


def made_up(R):
    """(number of the edge, edge, what it is) for every straight link the build made."""
    at = names_at(R)
    for i, e in enumerate(R["graph"]["edges"]):
        if e["k"] not in ("w", "x") or e["r"] != -1 or len(e["pts"]) != 4 or e["len"] <= OURS:
            continue
        ends = [{k for k, _ in at.get(n, [])} for n in (e["a"], e["b"])]
        what = "place" if any("place" in s for s in ends) else "lift to lift" if all("lift" in s for s in ends) else \
            "walk" if e["k"] == "w" else "join"
        yield i, e, what


def shifted(p, d):
    """A straight link moved sideways by d metres."""
    n = math.dist(p[:2], p[2:]) or 1
    x, y = (p[1] - p[3]) / n * d, (p[2] - p[0]) / n * d
    return [p[0] + x, p[1] + y, p[2] + x, p[3] + y]


def check(R, w):
    """Finds, worst first within each kind: lift to lift, place, walk, join, run."""
    at, found = names_at(R), []

    def longest(pts):
        return max(water.stretches(pts, R["proj"], w), key=lambda t: t[1] - t[0], default=(0, 0))

    def add(what, name, pts, length, **more):
        a, b = longest(pts)
        wet, beside = b - a, 0
        if wet < WET and len(pts) == 4:
            sa, sb = max((longest(shifted(pts, d)) for d in (-10, 10)), key=lambda t: t[1] - t[0])
            beside = sb - sa
            if beside >= BESIDE:
                a, b = sa, sb
        if wet >= WET or beside >= BESIDE:
            found.append({"what": what, "name": name, "wet": round(wet), "beside": round(beside), "len": round(length),
                          "across": a > 0 and b < length - 1, "pts": pts if len(pts) == 4 else [], "from": round(a), **more})

    for i, e, what in made_up(R):
        add(what, " - ".join(at.get(n, [("", "path or run")])[0][1] for n in (e["a"], e["b"])), e["pts"], e["len"],
            edge=i, k=e["k"], a=e["a"], b=e["b"])
    for t in R["trails"]:
        if not t.get("hide") and len(t["pts"]) >= 4:
            add("run", t["name"] or f"#{t['osm']}", t["pts"], t.get("len", 0), osm=t["osm"], d=t["d"])
    order = ["lift to lift", "place", "walk", "join", "run"]
    return sorted(found, key=lambda f: (order.index(f["what"]), -f["wet"]))


def load(folder, rid):
    if os.path.exists(f"{folder}/{rid}.json.gz"):
        return json.load(gzip.open(f"{folder}/{rid}.json.gz"))
    return json.load(open(f"{folder}/{rid}/resort.json"))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--maps", default=f"{ROOT}/public/data")
    ap.add_argument("--cache", help="a folder to keep the water of each map in")
    ap.add_argument("--json", help="write every find to this file")
    a = ap.parse_args()
    out = {}
    for rid in a.ids:
        R = load(a.maps, rid)
        g = R["grid"]
        w = water.read(R["proj"], 0, 0, g["nx"] * g["cell"], g["ny"] * g["cell"], a.cache and f"{a.cache}/{rid}.npz")
        out[rid] = check(R, w)
        print(f"{rid}: {sum(1 for _ in made_up(R))} links of ours, {len(out[rid])} finds", flush=True)
        for f in out[rid]:
            print(f"  {f['what']}: {f['name']}, {f['wet']} of {f['len']} m over water{f' ({f["beside"]} m just beside it)' if f['beside'] else ''}{'' if f['across'] else ' (at its end)'}", flush=True)
    if a.json:
        json.dump(out, open(a.json, "w"), ensure_ascii=False)


if __name__ == "__main__":
    main()
