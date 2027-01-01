#!/usr/bin/env python3
"""The mark directions read to call a walk a hike, from the "hike" and "hike gate" lines of a config's "links".

usage: python3 tools/hike_marks.py [--write] <map folder> [...]   e.g. public/data/alyeska; without --write it changes nothing
       python3 tools/hike_marks.py --names [<map folder> ...]     every name in "links" looked up as the build does (default: all)

A walk that climbs HIKE_UP metres or more on its way to the run gets `hike` on its graph edge; one
that climbs less stays a walk. "hike gate" puts `gate` on it either way. tools/build_data.py does this for a new map; this tool does it for a built one, and changes
nothing else in it, so no way, distance or time changes. "Hikes" in docs/MAPS.md, "Joins" in docs/MAP_CONFIG.md.
"""
import glob
import json
import math
import os
import sys

import ski_joins

HIKE_UP = 30            # metres climbed in all on the way to the run
SHORT = 50              # metres: a walk shorter than this, which starts elsewhere than the config says, is another join
HIKES = (["hike"], ["hike gate"])
CONFIGS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "resorts")


def run_is(T, ref):
    """A config link names a run by its name, or an unnamed OpenStreetMap piece by its way id ("trail:#123")."""
    return T["name"] == ref or (ref.startswith("#") and T.get("osm") is not None and str(T["osm"]) == ref[1:])


def lift_ends(pois, lifts=(), edges=()):
    """{"<lift> (base)" or "<lift> (top)": its place}. A built map leaves out the places of a hidden lift: lifts and edges give them."""
    ends = {}
    for i, L in enumerate(lifts):
        ride = [e for e in edges if e["k"] == "l" and e["r"] == i]
        for end, here, there in (("base", "a", "b"), ("top", "b", "a")):
            n = next((e[here] for e in ride if e[here] not in {o[there] for o in ride}), None)
            ends.setdefault(f"{L['name']} ({end})", {"n": n})
    return {**ends, **{P["name"]: P for P in pois if P["kind"] in ("lift", "lifttop")}}


def unknown_names(links, trails, ends):
    """The names in a config's "links" the build would stop on: no run, or no lift end, is called that."""
    bad = []
    for a, b, *how in links:
        if how[:1] in HIKES and not b.startswith("trail:"):
            bad.append(b)
        for word, first in ((a, True), (b, False)):
            ref = word[6:] if word.startswith("trail:") else None
            if ref and first and ref.endswith(" (bottom)") and how[:1] not in HIKES:
                ref = ref[:-9]
            if not (any(run_is(T, ref) for T in trails) if ref else word in ends):
                bad.append(word)
    return bad


def back(pts):
    """A line [x, y, x, y, ...] the other way round."""
    return [v for q in zip(pts[-2::-2], pts[::-2]) for v in q]


def mark(pts, elev, gate):
    """The mark of a walk, given the way it goes to the run."""
    p = ski_joins.profile(pts, elev)
    return {**({"hike": 1} if p and p["up"] >= HIKE_UP else {}), **({"gate": 1} if gate else {})}


def find(R, links):
    """[(config link, graph edge or None, its points on the way to the run, does it start where the config says)]"""
    T, edges, ends, found = R["trails"], R["graph"]["edges"], lift_ends(R["pois"], R["lifts"], R["graph"]["edges"]), []
    runs = {}
    for e in edges:
        if e["k"] == "p":
            for n in (e["a"], e["b"]):
                runs.setdefault(n, set()).add(e["r"])
    walks = [e for e in edges if e["k"] == "w" and e["r"] < 0]
    on = lambda n, ref: any(run_is(T[r], ref) for r in runs.get(n, ()))
    for link in links:
        a, b, *how = link
        if how[:1] not in HIKES:
            continue
        starts = (lambda n: on(n, a[6:])) if a.startswith("trail:") else (lambda n: a in ends and n == ends[a]["n"])
        tops = [t["pts"][:2] for t in T if run_is(t, b[6:])]
        here = []
        for e in walks:
            for m, n, p in ((e["a"], e["b"], e["pts"]), (e["b"], e["a"], back(e["pts"]))):
                if on(n, b[6:]) and m != n:
                    top = min((math.dist(p[-2:], q) for q in tops), default=math.inf) > 1
                    here.append((top, e["len"], id(e), e, p, starts(m)))
        exact = sorted(h for h in here if h[5])
        other = [h for h in here if not h[5] and not h[0] and h[1] >= SHORT]
        best = exact[0] if exact else other[0] if len(other) == 1 else None
        found.append((link, best and best[3], best and best[4], bool(exact)))
    return found


def load(folder):
    with open(f"{folder}/resort.json") as f:
        R = json.load(f)
    if "edges" not in (R.get("graph") or {}):
        with open(f"{folder}/graph.json") as f:
            R["graph"] = json.load(f)
    with open(f"{CONFIGS}/{R['id']}.json") as f:
        return R, json.load(f)


def put(R, links, elev):
    """Mark the walks of a built map. Returns [(link, edge or None, metres up, the mark, does it start where the config says)]."""
    out = []
    for link, e, pts, exact in find(R, links):
        m = mark(pts, elev, link[2] == "hike gate") if e else {}
        if e:
            e.update(m)
        out.append((link, e, ski_joins.profile(pts, elev)["up"] if e else None, m, exact))
    return out


def names(folders):
    bad = 0
    for folder in folders:
        R, cfg = load(folder)
        for word in dict.fromkeys(unknown_names(cfg.get("links", []), R["trails"], lift_ends(R["pois"], R["lifts"]))):
            bad += 1
            print(f"{R['id']}: links: nothing on the map is called {word!r}")
    print(f"{len(folders)} maps looked up, {bad} names not found")
    return bad


def main(args):
    write, folders = "--write" in args, [a for a in args if not a.startswith("-")]
    if "--names" in args:
        here = [f"public/data/{os.path.basename(p)[:-5]}" for p in sorted(glob.glob(f"{CONFIGS}/*.json"))]
        raise SystemExit(1 if names(folders or [f for f in here if os.path.exists(f"{f}/resort.json")]) else 0)
    if not folders:
        raise SystemExit(__doc__)
    for folder in folders:
        R, cfg = load(folder)
        done = put(R, cfg.get("links", []), ski_joins.ground(R, folder))
        marked = {id(e): m for _, e, _, m, _ in done if m}
        print(f"{R['id']}: {len(marked)} walks marked, {sum('gate' in m for m in marked.values())} of them with a gate; {len(done)} hike links in the config")
        for (a, b, how, *_), e, up, m, exact in done:
            says = "no such walk on this map" if not e else f"{e['len']:.0f} m, climbs {up:.0f} m: " + (("hike" if "hike" in m else "stays a walk") + (", gate" if "gate" in m else ""))
            print(f"  {a} -> {b} ({how}) {says}" + ("" if exact or not e else " (starts elsewhere than the config says)"))
        if write and marked:
            with open(f"{folder}/resort.json.new", "w") as f:
                json.dump(R, f, ensure_ascii=False, separators=(",", ":"))
            os.replace(f"{folder}/resort.json.new", f"{folder}/resort.json")


if __name__ == "__main__":
    main(sys.argv[1:])
