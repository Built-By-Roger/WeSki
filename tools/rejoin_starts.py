#!/usr/bin/env python3
"""Join the loose start of a run the way the build does today, on a live map, without rebuilding it.

usage: node tools/maps_r2.mjs pull <id>                       start from the live copy
       python3 tools/rejoin_starts.py <id> <way> [<way> ...]  dry run: say what would change, write nothing
       ... --write                                            change public/data/<id>/resort.json
       node tools/check_lost_runs.mjs <before> <after>        then this, the tests, and the preview as always

Older builds joined such a start to the nearest point, whatever the climb. Directions take a walk that climbs over 25 m only when nothing else is left.
The made-up walk to the top of the run gives way to the one tools/loose_start.py picks (rebuild: join_cut_off in
tools/build_data.py). Nothing else changes: no rating, no drawn line, no other link. It refuses a run whose top directions can
already walk to by that link, and one without a usable way.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import loose_start as ls  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


class Refused(Exception):
    pass


def points(e):
    return list(zip(e["pts"][::2], e["pts"][1::2]))


def flat(pts):
    return [round(v, 1) for p in pts for v in p]


def reached(R, edges, d):
    """Every node a skier who may use runs up to level d gets to from the lifts, by links directions accept at normal uphill."""
    T, N, on = R["trails"], R["graph"]["nodes"], {}
    start = []
    for e in edges:
        if e["k"] == "l":
            if R["lifts"][e["r"]].get("hide"):
                continue
            start += [e["b"]] + ([e["a"]] if e.get("bi") else [])
        if e["k"] == "p" and (T[e["r"]].get("hide") or T[e["r"]].get("unof") or T[e["r"]]["d"] > d):
            continue
        rise = N[e["b"]][2] - N[e["a"]][2]
        if e["k"] == "p" or rise <= ls.MOST_UP:
            on.setdefault(e["a"], []).append(e["b"])
        if e.get("bi") and -rise <= ls.MOST_UP:
            on.setdefault(e["b"], []).append(e["a"])
    seen = set(start)
    while start:
        for n in on.get(start.pop(), ()):
            if n not in seen:
                seen.add(n)
                start.append(n)
    return seen


def rejoin(R, way, elev):
    """Change R in place. Returns what was done: {name, osm, how, d, up, steep, from, old: [(metres, climb)]}."""
    T, N, E = R["trails"], R["graph"]["nodes"], R["graph"]["edges"]
    found = [r for r, t in enumerate(T) if t.get("osm") == way and not t.get("hide")]
    if len(found) != 1:
        raise Refused(f"{len(found)} shown runs have this way number")
    r = found[0]
    top = max((e["a"] for e in E if e["k"] == "p" and e["r"] == r), key=lambda n: N[n][2])
    pt = tuple(N[top][:2])

    def refused_walk(e):
        """A made-up walk (a straight line) to the top that climbs more than directions allow."""
        if e["k"] != "w" or e["r"] != -1 or len(e["pts"]) != 4 or top not in (e["a"], e["b"]):
            return False
        return ls.measure(N[e["a"] if e["b"] == top else e["b"]][:2], pt, elev)[0] > ls.MOST_UP
    old = [e for e in E if refused_walk(e)]
    if not old:
        raise Refused("no made-up walk to its top climbs too much")
    rest = [e for e in E if not any(e is o for o in old)]
    ok = reached(R, rest, T[r]["d"])
    if top in ok:
        raise Refused("its top is reached already")
    cands = []
    for i, e in enumerate(rest):
        if e["k"] == "p" and e["a"] in ok and not any(T[e["r"]].get(k) for k in ("hide", "unof", "join")):
            cands += [(q, ("p", i, k), T[e["r"]]["d"] > T[r]["d"]) for k, q in enumerate(points(e))]
        elif e["k"] == "l" and e["b"] in ok and not R["lifts"][e["r"]].get("hide"):
            cands.append((tuple(N[e["b"]][:2]), ("n", e["b"]), False))
    stations = [tuple(q) for l in R["lifts"] for q in (l["pts"][:2], l["pts"][-2:])]
    barred = [list(zip(t["pts"][::2], t["pts"][1::2])) for t in T if t.get("hide")]
    how, d, at = ls.pick(cands, pt, elev, stations, barred)
    if not how:
        raise Refused("nothing reached lies near enough")
    q = N[at[1]][:2] if at[0] == "n" else points(rest[at[1]])[at[2]]
    up, steep = ls.measure(q, pt, elev)
    if next(hard for _, where, hard in cands if where == at):
        raise Refused("the only way there starts on a harder run")
    if up > ls.MOST_UP or steep > ls.STEEPEST:
        raise Refused(f"no usable way: the best climbs {up:.0f} m and is {steep:.0f} degrees steep")
    if at[0] == "n":
        n = at[1]
        run = next(R["lifts"][e["r"]]["name"] for e in rest if e["k"] == "l" and e["b"] == n)
    else:
        n, run = split(R, rest, at[1], at[2], elev), T[rest[at[1]]["r"]]
        run = f"{run['name'] or 'unnamed'} {run['osm']}"
    rest.append({"a": n, "b": top, "k": "x" if how == "ski" else "w", "r": -1, "len": round(max(d, 1), 1), "bi": how == "walk", "pts": flat([q, pt])})
    R["graph"]["edges"] = rest
    return {"name": T[r]["name"], "osm": way, "d": T[r]["d"], "how": how, "len": round(d), "up": round(up), "steep": round(steep), "drop": round(elev(*q) - elev(*pt)),
            "from": run, "old": [round(e["len"]) for e in old]}


def split(R, edges, i, k, elev):
    """The node at point k of the run piece edges[i], which is cut in two there unless it is an end."""
    e = edges[i]
    P = points(e)
    if k in (0, len(P) - 1):
        return e["a"] if k == 0 else e["b"]
    R["graph"]["nodes"].append([*P[k], round(elev(*P[k]), 1)])
    n = len(R["graph"]["nodes"]) - 1
    along = [sum(math.dist(a, b) for a, b in zip(p, p[1:])) for p in (P[:k + 1], P[k:])]
    share = e["len"] / (sum(along) or 1)
    edges[i] = dict(e, b=n, pts=flat(P[:k + 1]), len=round(along[0] * share, 1))
    edges.insert(i + 1, dict(e, a=n, pts=flat(P[k:]), len=round(along[1] * share, 1)))
    return n


def main():
    from line_checks import Terrain
    args = [a for a in sys.argv[1:] if a != "--write"]
    if len(args) < 2:
        sys.exit(__doc__)
    folder = os.path.join(os.environ.get("MAPS_DIR") or os.path.join(HERE, "..", "public", "data"), args[0])
    path = os.path.join(folder, "resort.json")
    raw = open(path, encoding="utf-8").read()
    R = json.loads(raw)
    elev = Terrain(R, os.path.join(folder, "terrain.bin"))
    bad = 0
    for way in map(int, args[1:]):
        try:
            c = rejoin(R, way, elev)
            print(f"{args[0]}: {c['name'] or 'unnamed'} {way} (level {c['d']}): {c['how']} {c['len']} m from {c['from']}, height {-c['drop']:+d} m, climbs {c['up']} m, "
                  f"steepest {c['steep']} degrees; instead of the walk of {', '.join(map(str, c['old']))} m")
        except Refused as e:
            bad += 1
            print(f"{args[0]}: {way} refused: {e}")
    if "--write" in sys.argv and not bad:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(R, f, separators=(",", ":"), ensure_ascii=False)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
