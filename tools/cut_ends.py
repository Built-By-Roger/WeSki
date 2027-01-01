#!/usr/bin/env python3
"""Cut off the lower end of a run that goes on past the last run it meets, on a live map, without rebuilding it.

usage: node tools/maps_r2.mjs pull <id>                    start from the live copy
       python3 tools/cut_ends.py <id> <way> [<way> ...]    dry run: say what would be cut, write nothing
       ... --write                                         change public/data/<id>/resort.json
       node tools/check_lost_runs.mjs <before> <after>     then this, the tests, and the preview as always

Look at the place first, on the map and on the resort's own map: about half of the ends tools/run_ends.mjs finds are right.
The run then stops at its last junction: the last point it shares with another shown run that goes on down from there. The
piece below it leaves the drawing and the directions, with the made-up joins and walks at its end, and the run's length and
lowest height are worked out again. Nothing else changes. It refuses an end where something else hangs on the piece: another
run, a lift, a lodge or a car park, a mapped path, or a join to a place the junction does not lead to; and a cut of over 150 m.

The next rebuild draws the end again from OpenStreetMap (tests/run-ends.test.js then fails), so the row in
tools/bulk/rebuild-queue.md stays open. For a run drawn by us, shorten its `pts` in tools/resorts/<id>.json as well.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MOST = 150     # metres: more than this is no loose end (the same limit as in tools/run_ends.mjs)
OFF = 2.0      # metres the junction may lie beside the drawn line (the points are rounded)


class Refused(Exception):
    pass


def cut_line(flat, at):
    """The line `flat` ([x, y, x, y, ...]) up to the point `at`, looked for from its lower end. Returns (line, metres cut)."""
    pts = list(zip(flat[::2], flat[1::2]))
    gone = 0.0
    for i in range(len(pts) - 1, 0, -1):
        (ax, ay), (bx, by) = pts[i - 1], pts[i]
        dx, dy = bx - ax, by - ay
        d = math.hypot(dx, dy)
        t = max(0.0, min(1.0, ((at[0] - ax) * dx + (at[1] - ay) * dy) / (d * d or 1)))
        if math.hypot(ax + t * dx - at[0], ay + t * dy - at[1]) <= OFF:
            keep = pts[:i] if t * d > 0.05 else pts[:i - 1]
            return [v for p in [*keep, (at[0], at[1])] for v in p], gone + d * (1 - t)
        gone += d
    raise Refused("the drawn line does not pass its last junction")


def cut_end(R, way):
    """Cut the end of the run `way` in place. Returns {name, osm, cut, at, old: (len, bot), new: (len, bot), links}."""
    found = [r for r, T in enumerate(R["trails"]) if T.get("osm") == way and not T.get("hide")]
    if len(found) != 1:
        raise Refused(f"{len(found)} shown runs have this way number")
    r, N, E = found[0], R["graph"]["nodes"], R["graph"]["edges"]
    T = R["trails"][r]
    own = [e for e in E if e["k"] == "p" and e["r"] == r]
    if any(a["b"] != b["a"] for a, b in zip(own, own[1:])):
        raise Refused("its pieces do not follow each other in the directions")

    def lead_on(n):
        return {e["r"] for e in E if e["k"] == "p" and e["r"] != r and e["a"] == n and not R["trails"][e["r"]].get("hide")}
    k = next((i for i in range(len(own) - 1, 0, -1) if lead_on(own[i]["a"])), None)
    if k is None:
        raise Refused("no junction with a run that goes on from there")
    if lead_on(own[-1]["b"]):
        raise Refused("another run goes on from its end")
    at, off = own[k]["a"], own[k:]
    lost = {e["b"] for e in off}
    if lost & {p.get("n") for p in R.get("pois", [])}:
        raise Refused("a place (lodge, lift, car park) is reached from the piece")
    near = {n for e in E if e["k"] == "p" and (e["r"] == r or e["r"] in lead_on(at)) for n in (e["a"], e["b"])}
    cut, links = {id(e) for e in off}, []
    for e in E:
        if id(e) in cut or not {e["a"], e["b"]} & lost:
            continue
        if e["k"] in ("p", "l"):
            raise Refused("another run or a lift hangs on the piece")
        if not {e["a"], e["b"]} <= near:
            raise Refused("a path or a join leads from the piece to another place")
        cut.add(id(e))
        links.append(e)
    line, metres = cut_line(T["pts"], N[at])
    if metres > MOST:
        raise Refused(f"its last junction lies {metres:.0f} m back")
    old = (T["len"], T["bot"])
    T["pts"] = line
    T["len"], T["bot"] = max(1, round(T["len"] - metres)), round(N[at][2])
    R["graph"]["edges"] = [e for e in E if id(e) not in cut]      # the points stay, so every number keeps its meaning
    return {"name": T.get("name"), "osm": way, "cut": round(metres), "at": at, "old": old, "new": (T["len"], T["bot"]),
            "links": len(links)}


def main(argv):
    args = [a for a in argv if a != "--write"]
    if len(args) < 2 or not all(a.isdigit() for a in args[1:]):
        sys.exit(__doc__)
    p = f"{HERE}/../public/data/{args[0]}/resort.json"
    with open(p) as f:
        R = json.load(f)
    for way in map(int, args[1:]):
        try:
            c = cut_end(R, way)
        except Refused as why:
            sys.exit(f"{args[0]} {way}: not cut, nothing written: {why}")
        print(f"{args[0]}: {c['name'] or 'unnamed'} ({way}): {c['cut']} m cut off, length {c['old'][0]} -> {c['new'][0]} m, "
              f"lowest point {c['old'][1]} -> {c['new'][1]} m, {c['links']} made-up links at the old end taken out")
    if "--write" in argv:
        with open(p, "w") as f:
            json.dump(R, f, separators=(",", ":"), ensure_ascii=False)
        print(f"written: {os.path.relpath(p)}")
    else:
        print("dry run: nothing written (--write changes public/data)")


if __name__ == "__main__":
    main(sys.argv[1:])
