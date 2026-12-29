#!/usr/bin/env python3
"""The straight ski joins the build makes up, measured on the terrain by the app's own rule (#657).

usage: python3 tools/ski_joins.py <map folder> [...]      e.g. public/data/jay-peak; changes nothing

Lists each ski join of a built map that is long, steep or climbing: where it leads, named as the config key "drop_links" wants
it, and what directions do with it. tools/build_data.py leaves out the joins directions never use and takes out those in
"drop_links"; tools/pipeline.py puts the list on the score card. The rule is explained under "Ski joins" in docs/MAPS.md.
"""
import json
import math
import os
import sys
from array import array

# The same names and numbers as src/routing.js; tools/test_ski_joins.py fails when they differ
JOIN_STEP, JOIN_WINDOW = 5, 30
JOIN_WALK_UP, JOIN_MAX_UP, JOIN_LONG = 5, 40, 100
JOIN_DEG = (25, 35, 45)
CLIMB = "climb"   # why a join was left out, beside "water", "river", "railway" and "cliff" of tools/barriers.py
LEVELS = ("green", "blue", "black", "double black")


def profile(pts, elev):
    """Router._joinProfile: metres climbed there (up) and back (down), the steepest 30 m in degrees, and the length."""
    P = list(zip(pts[::2], pts[1::2]))
    at = [0.0]
    for a, b in zip(P, P[1:]):
        at.append(at[-1] + math.dist(a, b))
    total = at[-1]
    if total <= 0:
        return None
    n, k, s, z = max(1, math.ceil(total / JOIN_STEP)), 0, [], []
    for i in range(n + 1):
        d = total * i / n
        while k < len(P) - 2 and at[k + 1] < d:
            k += 1
        f = min(1.0, (d - at[k]) / ((at[k + 1] - at[k]) or 1))
        s.append(d)
        z.append(elev(P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f))
    steep, w, j = 0.0, min(JOIN_WINDOW, total), 0
    for i in range(n + 1):
        while j <= n and s[j] - s[i] < w - 1e-6:
            j += 1
        if j > n:
            break
        steep = max(steep, abs(z[j] - z[i]) / (s[j] - s[i]))
    return {"up": sum(max(0.0, b - a) for a, b in zip(z, z[1:])), "down": sum(max(0.0, a - b) for a, b in zip(z, z[1:])),
            "pitch": math.degrees(math.atan(steep)), "len": total}


def climb(p, bi):
    """Metres climbed on a join, the easier way round when it is skied both ways."""
    return min(p["up"], p["down"]) if bi else p["up"]


def never_used(pts, bi, elev):
    """Does this join climb so much that directions never use it?"""
    p = profile(pts, elev)
    return p is not None and climb(p, bi) > JOIN_MAX_UP


def _words(T):
    """A run in the words of the config's "links": its name, and its way number, which means one piece of it only."""
    return [f"trail:{T['name']}"] * bool(T["name"]) + [f"trail:#{T['osm']}"] * (T.get("osm") is not None)


def places(edges, trails, pois):
    """({node: every word for what meets there}, {node: one lift end or run to show for it})."""
    at, show = {}, {}
    for P in pois:
        if P["kind"] in ("lift", "lifttop"):
            at.setdefault(P["n"], set()).add(P["name"])
            show.setdefault(P["n"], P["name"])
    for e in sorted((e for e in edges if e["k"] == "p"), key=lambda e: not trails[e["r"]]["name"]):
        for n in (e["a"], e["b"]):
            words = _words(trails[e["r"]])
            at.setdefault(n, set()).update(words)
            show.setdefault(n, " = ".join(words) or "a run without a name")
    return at, show


def sort_out(links, pts, between, elev):
    """The build's joins [(a, b, kind, both ways)] as (the usable, [(..., what lies between)], the climbing [(a, b, both ways)]).
    What lies between comes first: such a join may still be led over a bridge, where the depth of the gorge does not count."""
    fine, over, climbers = [], [], []
    for a, b, k, bi in links:
        if what := between(pts[a], pts[b]):
            over.append((a, b, k, bi, what))
        elif k == "x" and never_used([*pts[a][:2], *pts[b][:2]], bi, elev):
            climbers.append((a, b, bi))
        else:
            fine.append((a, b, k, bi))
    return fine, over, climbers


def cut_off(edges, elev):
    """(runs whose top no lift leads to, runs whose bottom leads to no lift), as numbers of the runs."""
    there, back, tops, ends = {}, {}, {}, {}
    for e in edges:
        for a, b in ((e["a"], e["b"]), (e["b"], e["a"]))[:2 if e["bi"] else 1]:
            there.setdefault(a, []).append(b)
            back.setdefault(b, []).append(a)
        if e["k"] == "p":
            za, zb = elev(*e["pts"][:2]), elev(*e["pts"][-2:])
            tops[e["r"]] = max(tops.get(e["r"], (za, e["a"])), (za, e["a"]))
            ends[e["r"]] = min(ends.get(e["r"], (zb, e["b"])), (zb, e["b"]))

    def reach(todo, near):
        seen = set(todo)
        while todo:
            new = [n for n in near.get(todo.pop(), ()) if n not in seen]
            seen.update(new)
            todo += new
        return seen

    lifts = [e for e in edges if e["k"] == "l"]
    up = reach([e["b"] for e in lifts] + [e["a"] for e in lifts if e["bi"]], there)
    down = reach([e["a"] for e in lifts] + [e["b"] for e in lifts if e["bi"]], back)
    return {r for r, (_, n) in tops.items() if n not in up}, {r for r, (_, n) in ends.items() if n not in down}


def _without(edges, gone):
    gone = {id(e) for e in gone}
    return [e for e in edges if id(e) not in gone]


def settle(edges, made, cand, trails, pois, wanted, elev, only_way):
    """Which of a new map's joins stay. Returns the edges and prints what was left out or taken out, with a LOOK line for a person.

    made: those edges the build made up itself; cand {(a, b): (edge, why)}: the joins left out so far; only_way:
    tools/barriers.py. First the made-up joins that climb too much are left out. Then what is the only way between two lifts
    comes back. A join through a barrier does so only where no climbing one joins the lifts either: directions never use the climbing
    one, but would lead people through the river. Last the config's "drop_links"
    [[from, to, why], ...] are taken out, so that nothing comes back in the place of one of them."""
    cand = {**cand, **{(e["a"], e["b"]): (e, CLIMB) for e in made if e["k"] == "x" and never_used(e["pts"], e["bi"], elev)}}
    left = [e for e, _ in cand.values()]
    edges = _without(edges, left)
    kinds = {id(e): why for e, why in cand.values()}
    climb, barred = ([e for e in left if (kinds[id(e)] == CLIMB) == c] for c in (True, False))
    back = only_way(edges + climb, barred)
    back = back + only_way(edges + back, climb)
    joins = _without(made, left) + back
    left = _without(left, back)
    edges = edges + back

    at, show = places(edges, trails, pois)
    where = lambda e: (f"{e['len']:.0f} m at " + ", ".join(f"{v:.0f}" for v in e["pts"][:2])
                       + f" ({show.get(e['a'], '?')} -> {show.get(e['b'], '?')})")
    through = [kinds[id(e)] for e in left if kinds[id(e)] != CLIMB]
    climb = [e for e in left if kinds[id(e)] == CLIMB]
    if through:
        print("joins left out: they lead through " + ", ".join(f"{through.count(w)} x {w}" for w in sorted(set(through))))
    if climb:
        print("ski joins left out, they climb too much on the way: " + "; ".join(map(where, climb)))
    for e in back:
        why = kinds[id(e)]
        print(f"LOOK: the only way between two lifts {'climbs too much' if why == CLIMB else 'leads through a ' + why}: {where(e)}")

    def leads(x, y, es):
        fits = lambda m, n: x in at.get(m, ()) and y in at.get(n, ())
        return [e for e in es if fits(e["a"], e["b"]) or (e["bi"] and fits(e["b"], e["a"]))]

    dropped = []
    for entry in [] if wanted is None else wanted if isinstance(wanted, list) else [wanted]:
        if not (isinstance(entry, list) and len(entry) in (2, 3) and all(isinstance(v, str) for v in entry)):
            print(f"LOOK: drop_links: {entry!r} is not [from, to] or [from, to, why]")
            continue
        a, b = entry[:2]
        if hit := leads(a, b, joins):
            print(f"joins taken out by hand (drop_links): {a} -> {b}, {', '.join(format(e['len'], '.0f') + ' m' for e in hit)}")
            dropped += _without(hit, dropped)
        else:
            print(f"LOOK: drop_links: the build makes no join from {a} to {b}: "
                  + ("it is left out without this line" if leads(a, b, left) else
                     "one leads the other way, swap the two" if leads(b, a, joins) else "check the names, or take the line out"))
    whole = edges + climb
    edges = _without(edges, dropped)
    for e in only_way(edges, dropped):
        print(f"LOOK: drop_links: a join taken out was the only way between two lifts: {where(e)}")
    if dropped or climb:
        for now, before, what in zip(cut_off(edges, elev), cut_off(whole, elev), ("no lift leads to the top of", "no way to a lift from the bottom of")):
            if now - before:
                print(f"LOOK: runs cut off by a join left or taken out: {what} "
                      + ", ".join(sorted({" = ".join(_words(trails[r])) for r in now - before})))
    return edges


def _level(T):
    return T["d"] + 0.5 if T.get("bb") else min(3, T["d"] + 1) if T.get("u") else T["d"]


def look(R, elev):
    """The ski joins of a built map worth a look, the worst first: [{from, to, len, up, pitch, what, never}]."""
    trails = R["trails"]
    edges = [e for e in R["graph"]["edges"] if not (e["k"] == "p" and trails[e["r"]].get("hide"))]
    (_, show), runs, pitches, out = places(edges, trails, R["pois"]), {}, {}, []
    for e in edges:
        if e["k"] == "p":
            for n in (e["a"], e["b"]):
                runs.setdefault(n, set()).add(e["r"])

    def pitch(r):
        if r not in pitches:
            pitches[r] = (profile(trails[r]["pts"], elev) or {"pitch": 0})["pitch"]
        return pitches[r]

    for e in edges:
        p = profile(e["pts"], elev) if e["k"] == "x" else None
        if not p:
            continue
        ra, rb = runs.get(e["a"], set()), runs.get(e["b"], set())
        same = lambda r, q: r == q or (bool(trails[r]["name"]) and trails[r]["name"] == trails[q]["name"])
        gap = {r for r in ra if any(same(r, q) for q in rb)}
        like = [_level(trails[r]) for r in ra | rb if r in gap or pitch(r) >= p["pitch"]]
        own = next((i for i, d in enumerate(JOIN_DEG) if p["pitch"] <= d), 3)
        lvl, up, what = min([own, *like]), climb(p, e.get("bi")), []
        if up > JOIN_MAX_UP:
            what.append("never used")
        elif up > JOIN_WALK_UP:
            what.append("walked")
        if not like and lvl > 0 and up <= JOIN_MAX_UP:
            what.append(f"left out below {LEVELS[lvl]}" if p["len"] > JOIN_LONG else f"counts as {LEVELS[lvl]}")
        if what or p["len"] > JOIN_LONG:
            out.append({"from": show.get(e["a"], "?"), "to": show.get(e["b"], "?"), "len": p["len"], "up": up,
                        "pitch": p["pitch"], "what": ", ".join(what) or "long", "never": up > JOIN_MAX_UP})
    return sorted(out, key=lambda j: (not j["never"], -j["up"] - j["len"] * math.tan(math.radians(j["pitch"]))))


def text(j):
    return f"{j['from']} -> {j['to']} {j['len']:.0f} m, climbs {j['up']:.0f} m, {j['pitch']:.0f} degrees: {j['what']}"


def ground(R, folder):
    """The height at a point of a built map, as Geo.elev in src/geo.js reads it."""
    G, h = R["grid"], array("H")
    with open(f"{folder}/terrain.bin", "rb") as f:
        h.frombytes(f.read())
    if sys.byteorder == "big":
        h.byteswap()
    nx, ny = G["nx"], G["ny"]

    def elev(x, y):
        fx, fy = min(max(x / G["cell"], 0), nx - 1.001), min(max(y / G["cell"], 0), ny - 1.001)
        i, j = int(fx), int(fy)
        u, v, o = fx - i, fy - j, j * nx + i
        return G["zmin"] + ((h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + nx] * (1 - u) + h[o + nx + 1] * u) * v) / 10
    return elev


def look_at(folder):
    with open(f"{folder}/resort.json") as f:
        R = json.load(f)
    if "edges" not in R.get("graph", {}):
        with open(f"{folder}/graph.json") as f:
            R["graph"] = json.load(f)
    return look(R, ground(R, folder))


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1].startswith("-"):
        raise SystemExit(__doc__)
    for folder in sys.argv[1:]:
        found = look_at(folder)
        print(f"{os.path.basename(os.path.normpath(folder))}: {len(found)} ski joins long, steep or climbing")
        for one in found:
            print("  " + text(one))
