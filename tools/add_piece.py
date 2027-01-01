#!/usr/bin/env python3
"""Draw the missing piece between two parts of one easy run, on a live map, without rebuilding it.

usage: node tools/maps_r2.mjs pull <id>                        start from the live copy
       add the piece to "extra_trails" in tools/resorts/<id>.json, its points [lon, lat] from top to bottom, with "piece": true and
       where and when it was read, and the run's name to "keep_traced"
       python3 tools/add_piece.py <id> <number> <upper way> <lower way>    dry run: say what would be added, write nothing
                                                               (number: its place in "extra_trails", from 0)
       ... --write                                             change public/data/<id>/resort.json
       ... --last                                              the LAST piece of a run instead, which comes out on another run
                                                               or, in an open area, at a lift's station (see below)
       node tools/check_lost_runs.mjs <before> <after>         then this, the tests, and the preview as always

Only for a hole the resort's own map draws as one line; look at the ground first. The line comes from the config, so the map
and the next rebuild draw the same piece. It takes the name, level and colour of the two parts, which must be the same, is
marked as drawn by us, and joins the first point to the upper part and the last to the lower one, and nothing in between.

It refuses a piece that is too steep for its colour over any 30 m (green 18 degrees, blue 25), one that climbs more than
5 m, and one of over 200 m: then the hole stays, and somebody has to look. The heights come from the map's own terrain.
A longer piece needs "long_ok" in its config entry: who looked at it on the aerial photo, when, and why it is right (Telluride's
Lower Galloping Goose). The other limits hold all the same.

With --last the piece goes on from the end of the upper run, down to where the resort's map shows that run coming out: another
run (<lower way> is its way number) or an open area beside a lift (<lower way> is the lift's way number; the piece ends at
the station it comes to, where the lift and the runs from there begin). Name, level, colour and limits are the upper run's,
whatever the run below is rated. A red run may be up to 35 degrees; a black one is refused.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from rejoin_starts import flat, points, split  # noqa: E402

GREEN, BLUE, RED = 18, 25, 35  # degrees, the steepest 30 m along the line (red: only with --last)
MOST_UP, MOST = 5, 200         # metres of climb, metres of length
REACH = 15                     # metres from the config's end point to the run it joins
WINDOW, STEP = 30.0, 5.0
SAME = ("name", "d", "c", "ok", "unl")


class Refused(Exception):
    pass


def to_map(P, lon, lat):
    """Map metres of a place: the map's own metres-to-degrees formula, turned round step by step."""
    def deg(x, y):
        a, b = x - P["xm"], y - P["ym"]
        v = [1, a, b, a * a, a * b, b * b, a ** 3, a * a * b, a * b * b, b ** 3]
        return P["lon0"] + sum(c * w for c, w in zip(P["clon"], v)), P["lat0"] + sum(c * w for c, w in zip(P["clat"], v))
    x, y = P["xm"], P["ym"]
    for _ in range(12):
        (l0, b0), (l1, b1), (l2, b2) = deg(x, y), deg(x + 1, y), deg(x, y + 1)
        a, b, c, d = l1 - l0, l2 - l0, b1 - b0, b2 - b0
        e, f, det = lon - l0, lat - b0, a * d - b * c
        x, y = x + (e * d - b * f) / det, y + (a * f - e * c) / det
    return x, y


def densify(pts, step):
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = max(1, math.ceil(math.dist(a, b) / step))
        out += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
    return out


def ground(line, elev):
    """(length, metres climbed, steepest 30 m in degrees) along the line."""
    pts = densify(line, STEP)
    s, z = [0.0], [elev(*p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        s.append(s[-1] + math.dist(a, b))
    window, steep = min(WINDOW, s[-1]), 0.0
    for i in range(len(s)):
        j = next((j for j in range(i + 1, len(s)) if s[j] - s[i] >= window - 1e-6), None)
        if j is None:
            break
        steep = max(steep, abs(z[j] - z[i]) / (s[j] - s[i]))
    return s[-1], sum(max(0.0, b - a) for a, b in zip(z, z[1:])), math.degrees(math.atan(steep))


def station(R, way, p):
    """(metres, node) of the end of the shown lift with this way number that lies nearest to p; None when there is no such lift."""
    L, N = R["lifts"], R["graph"]["nodes"]
    return min(((math.dist(p, N[n][:2]), n) for e in R["graph"]["edges"] if e["k"] == "l" and not e.get("off") and "f" not in e
                and L[e["r"]].get("osm") == way and not L[e["r"]].get("hide") for n in (e["a"], e["b"])), default=None)


def add_piece(R, new, upper, lower, line, elev, last=False, long_ok=False):
    """Add the piece in place. new: its way number; line: [(x, y), ...] in map metres, top to bottom. last: it is the last
    piece of the upper run and comes out on another run or at a lift's station. Returns what was added."""
    T, E = R["trails"], R["graph"]["edges"]
    if any(t.get("osm") == new for t in T):
        raise Refused("this piece is already on the map")
    ends, stop = [], station(R, lower, line[-1]) if last else None
    for way in (upper,) if stop else (upper, lower):
        found = [r for r, t in enumerate(T) if t.get("osm") == way and not t.get("hide")]
        if len(found) != 1:
            raise Refused(f"{len(found)} shown runs have the way number {way}")
        ends.append(found[0])
    a, b = T[ends[0]], T[ends[-1]]
    if last:
        if not a["name"]:
            raise Refused("the upper run has no name")
        if not stop and a["name"] == b["name"]:
            raise Refused("both are the same run: a hole in it, so without --last")
    elif not a["name"] or a["name"] != b["name"]:
        raise Refused(f"the two parts have other names: {a['name']}, {b['name']}")
    elif any(a.get(k) != b.get(k) for k in SAME):
        raise Refused("the two parts have another level or colour")
    limit = {0: GREEN, 1: BLUE, **({2: RED} if last and "c" in a else {})}.get(a["c"] if "c" in a else a["d"])
    if limit is None:
        raise Refused("only runs up to red" if last else "only easy runs (green or blue)")

    def nearest(r, p):
        """Where the run r passes nearest to p: (metres, which piece of it, which point of that)."""
        return min((math.dist(p, q), i, k) for i, e in enumerate(E) if e["k"] == "p" and e["r"] == r for k, q in enumerate(points(e)))
    at = [nearest(r, p) for r, p in zip(ends, (line[0], line[-1]))]
    for d, which in zip([d for d, *_ in at] + ([stop[0]] if stop else []), ("upper", "lower")):
        if d > REACH:
            raise Refused(f"the line stays {d:.0f} m from the {which} part")
    if last:
        own = [i for i, e in enumerate(E) if e["k"] == "p" and e["r"] == ends[0]]
        foot = [i for i in own if not any(E[j]["a"] == E[i]["b"] for j in own)]
        if at[0][1] not in foot or at[0][2] != len(points(E[at[0][1]])) - 1:
            raise Refused("the line does not start at the end of the upper run")
    line = [points(E[at[0][1]])[at[0][2]], *line[1:-1], tuple(R["graph"]["nodes"][stop[1]][:2]) if stop else points(E[at[1][1]])[at[1][2]]]
    length, up, steep = ground(line, elev)
    if steep > limit:
        raise Refused(f"{steep:.1f} degrees over its steepest 30 m, more than {limit}")
    if up > MOST_UP:
        raise Refused(f"it climbs {up:.0f} m")
    if length > MOST and not long_ok:
        raise Refused(f"{length:.0f} m long: no hole in a run")

    # the later piece in the list first, so that cutting it does not move the other
    nodes = [None, stop and stop[1]]
    for w in sorted(range(len(at)), key=lambda w: -at[w][1]):
        nodes[w] = split(R, E, at[w][1], at[w][2], elev)
    pts = flat(densify(line, 10.0))
    T.append({"id": len(T), "osm": new, **{k: a[k] for k in SAME if k in a}, "glade": a["glade"], "groom": None, "slow": a["slow"], "bridge": False,
              "len": round(length), "top": round(elev(*line[0])), "bot": round(elev(*line[-1])), "pts": pts, "traced": True})
    E.append({"a": nodes[0], "b": nodes[1], "k": "p", "r": len(T) - 1, "len": round(length, 1), "bi": False, "pts": pts[:]})
    return {"name": a["name"], "len": round(length), "drop": round(elev(*line[0]) - elev(*line[-1])), "climb": round(up), "steep": round(steep, 1),
            "limit": limit, "from": nodes[0], "to": nodes[1]}


def main(argv):
    from line_checks import Terrain
    args = [a for a in argv if a not in ("--write", "--last")]
    if len(args) != 4 or not all(a.isdigit() for a in args[1:]):
        sys.exit(__doc__)
    rid, (k, upper, lower) = args[0], map(int, args[1:])
    folder = os.path.join(os.environ.get("MAPS_DIR") or os.path.join(HERE, "..", "public", "data"), rid)
    path = os.path.join(folder, "resort.json")
    with open(path, encoding="utf-8") as f:
        R = json.load(f)
    with open(os.path.join(HERE, "resorts", f"{rid}.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    x = cfg["extra_trails"][k]
    try:
        if x["name"] not in cfg.get("keep_traced", []) or not x.get("piece"):
            raise Refused(f"a rebuild would leave the piece out: it needs \"piece\": true, and {x['name']} in keep_traced")
        if any(t["name"] != x["name"] for t in R["trails"] if t["osm"] == upper):
            raise Refused("the piece in the config has another name")
        c = add_piece(R, 9_000_000_000 + k, upper, lower, [to_map(R["proj"], *p) for p in x["pts"]], Terrain(R, os.path.join(folder, "terrain.bin")), "--last" in argv, bool(x.get("long_ok")))
    except Refused as why:
        sys.exit(f"{rid} {x['name']}: not drawn, nothing written: {why}")
    print(f"{rid}: {c['name']}: {c['len']} m drawn between {upper} and {lower}, {c['drop']} m down, climbs {c['climb']} m, "
          f"steepest 30 m {c['steep']} degrees (limit {c['limit']})")
    if "--write" in argv:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(R, f, separators=(",", ":"), ensure_ascii=False)
        print(f"written: {os.path.relpath(path)}")
    else:
        print("dry run: nothing written (--write changes public/data)")


if __name__ == "__main__":
    main(sys.argv[1:])
