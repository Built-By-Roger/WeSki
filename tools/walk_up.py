#!/usr/bin/env python3
"""The part of a run that has to be climbed on foot, as a walk in the directions (config "walk_up").

usage: python3 tools/walk_up.py [--write] <map folder> [...]   e.g. public/data/cannon-mountain; without --write it changes nothing

The directions count every drawn run as skiing and never its climb: Cannon's The Saddle goes up 28 m on its way to Mittersill.
"walk_up": {"<way>": [[lon, lat], [lon, lat]]} names where the climb starts and ends, in the order the run is skied. The run stays
drawn whole; between the two points its edges become a plain walk, both ways, which every version of the app counts with its climb.
A walk that climbs 30 m or more also carries the `hike` of tools/hike_marks.py. tools/build_data.py does this for a new map, this
tool for a built one. "Joins" in docs/MAP_CONFIG.md.
"""
import json
import math
import os
import sys

import hike_marks
import ski_joins
from add_piece import to_map
from rejoin_starts import points, split

NEAR = 15   # metres from a point of the config to the run


def node_at(R, trail, p, elev):
    """The graph node of a run at its point nearest to p; cuts the run's edge there when it has none."""
    E = R["graph"]["edges"]
    off, i, k = min((math.dist(q, p), i, k) for i, e in enumerate(E) if e["k"] == "p" and e["r"] == trail["id"] for k, q in enumerate(points(e)))
    if off > NEAR:
        raise ValueError(f"walk_up: {p[0]:.0f}, {p[1]:.0f} is {off:.0f} m from the skied part of run {trail['osm']}")
    return split(R, E, i, k, elev)


def apply(R, walk_up, elev):
    """Turn the named parts into walks. Returns [(way, metres, metres climbed)]."""
    out = []
    for way, ends in walk_up.items():
        places = [to_map(R["proj"], *p) for p in ends]
        pieces = [t for t in R["trails"] if str(t.get("osm")) == way]
        if not pieces:
            raise ValueError(f"walk_up: no run of way {way} on this map")
        t = min(pieces, key=lambda t: max(min(math.dist(q, p) for q in points(t)) for p in places))
        here, last = (node_at(R, t, p, elev) for p in places)
        part = []
        while here != last:
            e = next((e for e in R["graph"]["edges"] if e["k"] == "p" and e["r"] == t["id"] and e["a"] == here), None)
            if not e or e in part:
                raise ValueError(f"walk_up: run {way} is not skied from the first point to the second (a walk already?)")
            part.append(e)
            here = e["b"]
        for e in part:
            e.update(k="w", r=-1, bi=True, **hike_marks.mark(e["pts"], elev, False))
        out.append((way, sum(e["len"] for e in part), sum(ski_joins.profile(e["pts"], elev)["up"] for e in part)))
    return out


def main(args):
    folders = [a for a in args if not a.startswith("-")]
    if not folders:
        raise SystemExit(__doc__)
    for folder in folders:
        R, cfg = hike_marks.load(folder)
        done = apply(R, cfg.get("walk_up", {}), ski_joins.ground(R, folder))
        for way, far, up in done:
            print(f"{R['id']}: {far:.0f} m of run {way} are a walk, {up:.0f} m up")
        if "--write" in args and done:
            with open(f"{folder}/resort.json.new", "w") as f:
                json.dump(R, f, ensure_ascii=False, separators=(",", ":"))
            os.replace(f"{folder}/resort.json.new", f"{folder}/resort.json")


if __name__ == "__main__":
    main(sys.argv[1:])
