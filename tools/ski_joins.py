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


def places(edges, trails, pois):
    """{node: what meets there}, in the words of the config's "links": "trail:Name", "trail:#way", "<lift> (top)"."""
    at = {}
    for e in edges:
        if e["k"] == "p":
            T = trails[e["r"]]
            names = [f"trail:{T['name']}"] * bool(T["name"]) + [f"trail:#{T['osm']}"] * (T.get("osm") is not None)
            for n in (e["a"], e["b"]):
                at.setdefault(n, []).extend(x for x in names if x not in at.get(n, ()))
    for P in pois:
        if P["kind"] in ("lift", "lifttop"):
            at.setdefault(P["n"], []).insert(0, P["name"])
    return at


def settle(edges, made, cand, at, wanted, elev):
    """Take out of a new map's edges the joins that climb too much and those of the config's "drop_links" [[from, to, why], ...].

    made: those edges the build made up itself; cand {(a, b): (edge, why)}: the joins already left out, one of which may come
    back as the only way between two lifts. A climbing join moves there, one taken out by hand leaves it. Prints what it did
    and a LOOK line for an entry that takes nothing out. Returns (the edges that stay, those taken out by hand)."""
    for e in made:
        if e["k"] == "x" and never_used(e["pts"], e["bi"], elev):
            cand[e["a"], e["b"]] = (e, CLIMB)
    out = {id(e) for e, _ in cand.values()}
    joins, dropped = [e for e in made if id(e) not in out] + [e for e, _ in cand.values()], []

    def leads(x, y):
        fits = lambda m, n: x in at.get(m, ()) and y in at.get(n, ())
        return [e for e in joins if fits(e["a"], e["b"]) or (e["bi"] and fits(e["b"], e["a"]))]

    for entry in wanted:
        if not (isinstance(entry, list) and len(entry) in (2, 3) and all(isinstance(v, str) for v in entry)):
            print(f"LOOK: drop_links: {entry!r} is not [from, to] or [from, to, why]")
            continue
        a, b = entry[:2]
        if hit := leads(a, b):
            print(f"joins taken out by hand (drop_links): {a} -> {b}, {', '.join(format(e['len'], '.0f') + ' m' for e in hit)}")
            dropped += [e for e in hit if all(e is not d for d in dropped)]
        else:
            print(f"LOOK: drop_links: the build makes no join from {a} to {b}: "
                  + ("one leads the other way, swap the two" if leads(b, a) else "check the names, or take the line out"))
    gone = {id(e) for e in dropped}
    for ab in [ab for ab, (e, _) in cand.items() if id(e) in gone]:
        del cand[ab]
    return [e for e in edges if id(e) not in out | gone], dropped


def _level(T):
    return T["d"] + 0.5 if T.get("bb") else min(3, T["d"] + 1) if T.get("u") else T["d"]


def look(R, elev):
    """The ski joins of a built map worth a look, the worst first: [{from, to, len, up, pitch, what, never}]."""
    trails = R["trails"]
    edges = [e for e in R["graph"]["edges"] if not (e["k"] == "p" and trails[e["r"]].get("hide"))]
    at, runs, pitches, out = places(edges, trails, R["pois"]), {}, {}, []
    for e in edges:
        if e["k"] == "p":
            for n in (e["a"], e["b"]):
                runs.setdefault(n, set()).add(e["r"])

    def pitch(r):
        if r not in pitches:
            pitches[r] = (profile(trails[r]["pts"], elev) or {"pitch": 0})["pitch"]
        return pitches[r]

    # a run has a name and a way number: the number means one piece of it only
    called = lambda n: " = ".join(at[n][:2]) if at.get(n, [""])[0].startswith("trail:") else at.get(n, ["?"])[0]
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
            out.append({"from": called(e["a"]), "to": called(e["b"]), "len": p["len"], "up": up,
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
