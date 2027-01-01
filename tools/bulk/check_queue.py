#!/usr/bin/env python3
"""Check the entries prepared for the next rebuild (tools/bulk/rebuild-queue.json, table in rebuild-queue.md).

usage: python3 tools/bulk/check_queue.py [<id> ...]           before the rebuild: the config and ratings files hold every
                                                              entry, each cut lies on the run it is meant for, and a line
                                                              left out as doubled lies on runs at least as hard
       python3 tools/bulk/check_queue.py --built <id> [...]   after the rebuild, on public/data/<id>: both parts are there,
                                                              the upper part is really the upper one, every rating and
                                                              name came out as planned, doubled lines are gone, and
                                                              the runs that led nowhere lead on, and no easier line
                                                              still lies on a harder run it shares the ground with,
                                                              and no run in "ends" goes on past its last junction,
                                                              and every run in "gaps" reaches another run or a lift,
                                                              and every run and lift in "reach" can be reached and left
                                                              (tools/bulk/reach.mjs, by the app's own directions),
                                                              and no made-up join runs between the places in "no_join"
                                                              and no made-up walk between those in "no_walk"

Why --built matters: a cut gives the first part the way's own number, in the order OpenStreetMap drew the way. If a way
is drawn uphill, the first part is the lower one and the two ratings would be the wrong way round. That cannot be seen
without an OpenStreetMap extract, so it is checked on the rebuilt map. Reads files only, changes nothing.
"""
import json
import math
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SECOND = 20_000_000_000     # build_data.py: the second part of a cut way gets this plus the way's number
ON_LINE, END = 15, 25       # metres: how far a cut may lie from the run, and how near to its end
sys.path.insert(0, os.path.join(ROOT, "tools"))
SAME, SHARED = 9, 40       # metres: an easier line this near a harder run for this long shares its ground
REACHES = 15                # metres: a run this near another run or a lift station reaches it
COVERED = 0.9               # share of a doubled line that must lie on the runs that stay (within 20 m)


def load(*path):
    p = os.path.join(ROOT, *path)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None


def lonlat(proj, x, y):
    a, b = x - proj["xm"], y - proj["ym"]
    v = [1, a, b, a * a, a * b, b * b, a**3, a * a * b, a * b * b, b**3]
    return (proj["lon0"] + sum(c * z for c, z in zip(proj["clon"], v)),
            proj["lat0"] + sum(c * z for c, z in zip(proj["clat"], v)))


def shown(T, colour):
    return T.get("c") if colour else T["d"]


def cut_place(R, T, cut):
    """(metres from the cut to the run, metres along the run from its top, length of the run)."""
    pts = [lonlat(R["proj"], x, y) for x, y in zip(T["pts"][::2], T["pts"][1::2])]
    kx, ky = 111_320 * math.cos(math.radians(cut[1])), 110_574
    pts = [((lo - cut[0]) * kx, (la - cut[1]) * ky) for lo, la in pts]
    along, best = 0, (math.inf, 0)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        dx, dy = bx - ax, by - ay
        n = math.hypot(dx, dy)
        t = max(0, min(1, -(ax * dx + ay * dy) / (n * n))) if n else 0
        best = min(best, (math.hypot(ax + t * dx, ay + t * dy), along + t * n))
        along += n
    return best[0], best[1], along


def doubled(runs, way, keep, colour):
    """Problems with leaving out a line drawn twice: the runs that stay must lie under it and be at least as hard."""
    gone = [w for w in [way, *keep] if w not in runs or runs[w].get("hide")]
    if gone:
        return [f"{w}: not on the map, or hidden" for w in gone]
    def points(T):
        return list(zip(T["pts"][::2], T["pts"][1::2]))
    def away(p, line):
        best = math.inf
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / ((dx * dx + dy * dy) or 1)))
            best = min(best, math.hypot(ax + t * dx - p[0], ay + t * dy - p[1]))
        return best
    lines, pts = [points(runs[w]) for w in keep], points(runs[way])
    on = sum(min(away(p, line) for line in lines) <= 20 for p in pts) / len(pts)
    bad = [] if on >= COVERED else [f"{way}: only {on:.0%} of it lies on {', '.join(keep)}"]
    if runs[way].get("u"):      # its own level is only a guess
        return bad
    return bad + [f"{way}: {w}, which stays, is easier" for w in keep if shown(runs[w], colour) < shown(runs[way], colour)]


def past_junction(R, T, at):
    """Metres the run T goes on below the junction `at` [lon, lat], or None when it does not pass there."""
    away, along, length = cut_place(R, T, at)
    return length - along if away <= ON_LINE else None


def short_of(R, T):
    """Metres from the lower end of the run T to the nearest other shown run or lift station."""
    x, y = T["pts"][-2:]
    lines = [list(zip(t["pts"][::2], t["pts"][1::2])) for t in R["trails"] if t is not T and not t.get("hide")]
    ends = [tuple(L["pts"][k:k + 2]) for L in R["lifts"] if not L.get("hide") for k in (0, len(L["pts"]) - 2)]
    best = min((math.dist((x, y), e) for e in ends), default=math.inf)
    for (ax, ay), (bx, by) in (pair for line in lines for pair in zip(line, line[1:])):
        dx, dy = bx - ax, by - ay
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / ((dx * dx + dy * dy) or 1)))
        best = min(best, math.hypot(ax + t * dx - x, ay + t * dy - y))
    return best


def easier_on(R, way, on, colour):
    """Longest unbroken stretch, in metres, of the line `way` (both parts, once cut) on the harder run `on` with an easier level."""
    def parts(w):
        return [T for T in R["trails"] if T.get("osm") in (int(w), SECOND + int(w)) and not T.get("hide")]
    def places(T):
        line = list(zip(T["pts"][::2], T["pts"][1::2]))
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            n = max(1, math.ceil(math.dist((ax, ay), (bx, by)) / 5))
            for i in range(n):
                yield (ax + (bx - ax) * (i + .5) / n, ay + (by - ay) * (i + .5) / n), math.dist((ax, ay), (bx, by)) / n
    def near(p, T):
        line = list(zip(T["pts"][::2], T["pts"][1::2]))
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / ((dx * dx + dy * dy) or 1)))
            if math.hypot(ax + t * dx - p[0], ay + t * dy - p[1]) <= SAME:
                return True
        return False
    longest = 0
    for T in parts(way):
        harder, here = [H for H in parts(on) if shown(T, colour) < shown(H, colour)], 0
        for p, m in places(T):
            here = here + m if any(near(p, H) for H in harder) else 0
            longest = max(longest, here)
    return longest


def plain(end):
    """'trail:Billabong (bottom)' -> 'Billabong'"""
    return end.removeprefix("trail:").removesuffix(" (bottom)")


def before(rid, q):
    """Problems in the prepared entries, and notes on what could not be checked."""
    bad, note = [], []
    off, cfg, R = load("tools", "official", f"{rid}.json"), load("tools", "resorts", f"{rid}.json"), \
        load("public", "data", rid, "resort.json")
    if not cfg or not off and any(q[k] for k in ("splits", "easier", "pins")):
        return [f"no ratings file or no config for {rid}"], note
    off = off or {}
    rated, changes = off.get("way_ratings") or {}, [c for c in off.get("changes") or [] if isinstance(c, dict)]
    runs = {str(T.get("osm")): T for T in R["trails"]} if R else {}
    if not R:
        note.append("map not downloaded: the places of the cuts are not checked")
    for s in q["splits"]:
        w, second = str(s["way"]), str(SECOND + s["way"])
        cut = (cfg.get("split_ways") or {}).get(w)
        if not cut or cut[0] != s["cut"]:
            bad.append(f"{w}: the config does not cut it at {s['cut']}")
        for way, want in ((w, s["upper"]), (second, s["lower"])):
            if rated.get(way) != want:
                bad.append(f"{way}: way_ratings has {rated.get(way)}, planned {want}")
        if R and second not in runs:
            if w not in runs:
                bad.append(f"{w}: not on the map")
                continue
            away, at, length = cut_place(R, runs[w], s["cut"])
            if away > ON_LINE or min(at, length - at) < END:
                bad.append(f"{w}: the cut is {away:.0f} m from the run and {at:.0f} m along its {length:.0f} m")
    for way, want in q["easier"].items():
        if not any(str(c.get("way")) == way and c.get("to") == want for c in changes):
            bad.append(f"{way}: no \"changes\" entry to {want}, so check_easier.py would stop the push")
    # a run held at its live colour: "keep_live", which the build reads on colour maps only, after the list
    held = {**rated, **(off.get("keep_live") or {})} if off.get("scheme") == "colour" else rated
    for way, want in q["pins"].items():
        if held.get(way) != want:
            bad.append(f"{way}: must stay at {want}, the ratings file has {held.get(way)}")
    for way, name in q["names"].items():
        if (cfg.get("way_names") or {}).get(way) != name:
            bad.append(f"{way}: way_names does not call it {name}")
    later = q.get("comes_with")
    for join in q.get("joins", []):
        if join not in (cfg.get("links") or []):
            (note if later else bad).append(f"{' -> '.join(join)}: not in links" + (f" yet: comes with the merge of {later}" if later else ""))
    if R:
        names = {T.get("name") for T in R["trails"]}
        want = [plain(e) for j in q.get("joins", []) for e in j if e.startswith("trail:")] + q.get("way_out", [])
        bad += [f"{n}: no run of that name on the map" for n in dict.fromkeys(want) if n not in names]
    for way, keep in q.get("drops", {}).items():
        if way not in (cfg.get("drop_ways") or {}):
            (note if later else bad).append(
                f"{way}: not in drop_ways" + (f" yet: comes with the merge of {later}" if later else ""))
        if R:
            bad += doubled(runs, way, keep, off.get("scheme") == "colour")
    for way, at in q.get("ends", []) if R else []:
        m = past_junction(R, runs[way], at) if way in runs else None
        if m is None:
            bad.append(f"{way}: not on the map, or not at this junction")
        elif m < 10:
            note.append(f"{way}: already cut off here (tools/cut_ends.py); the rebuild must not bring the end back")
    for way in q.get("gaps", []) if R else []:
        if way not in runs:
            bad.append(f"{way}: not on the map")
        elif short_of(R, runs[way]) <= REACHES:
            note.append(f"{way}: already reaches another run or a lift")
    for way, on in q.get("shared", []) if R else []:
        gone = [w for w in (way, on) if w not in runs]
        if gone:
            bad += [f"{w}: not on the map" for w in gone]
        elif easier_on(R, way, on, off.get("scheme") == "colour") < SHARED:
            note.append(f"{way}: no longer easier than {on} where they share the ground")
    if R:
        there = {str(x.get("osm")) for x in R["trails"] + R["lifts"]}
        bad += [f"{w}: not on the map" for w in q.get("reach", []) if w not in there]
        for lift in q.get("boards", []):
            bad += boarding_faults(R, cfg, lift, [runs[w] for w in q["reach"] if w in runs])
    if q.get("needs"):
        note.append(f"needs a change to the build first: {q['needs']}")
    return bad, note


def boarding_faults(R, cfg, lift, runs):
    """Problems with a "lift_boarding" entry, by the build's own limits, seen from the map as it is now."""
    b = (cfg.get("lift_boarding") or {}).get(lift)
    L = next((x for x in R["lifts"] if str(x.get("osm")) == lift), None)
    if not b or not L:
        return [f"{lift}: " + ("not in lift_boarding" if L else "not on the map")]
    off, along, length = cut_place(R, L, b["at"])
    bad = [] if off <= 60 and 20 <= along <= length - 20 else [f"{lift}: boarding point {off:.0f} m off the lift, {along:.0f} m along it"]
    if not any(cut_place(R, T, b["at"])[0] < b.get("reach", 110) for T in runs):
        bad.append(f"{lift}: no run passes near the boarding point")
    return bad


def joined(R, a, b, kind="x", reach=REACHES):
    """Whether a made-up join (kind "x" on skis, "w" on foot: a straight line of two points) runs between these two
    places ([longitude, latitude]), either way round."""
    kx, ky = 111_320 * math.cos(math.radians(a[1])), 110_574
    at = [lonlat(R["proj"], *n[:2]) for n in R["graph"]["nodes"]]
    def near(n, p):
        return math.hypot((at[n][0] - p[0]) * kx, (at[n][1] - p[1]) * ky) <= reach
    return any(e["k"] == kind and (kind == "x" or len(e["pts"]) == 4) and (near(e["a"], a) and near(e["b"], b) or near(e["a"], b) and near(e["b"], a))
               for e in R["graph"]["edges"])


def out_of_reach(rid, ways):
    """Which of these runs and lifts (OpenStreetMap numbers) a skier still cannot reach or leave on the built map."""
    out = subprocess.run(["node", os.path.join(ROOT, "tools", "bulk", "reach.mjs"), rid], capture_output=True, text=True, check=True)
    found = json.loads(out.stdout)[rid]
    bad = []
    for w in ways:
        run, lift = found["runs"].get(w), found["lifts"].get(w)
        for key, text in (("in", "no lift leads to it"), ("out", "no lift can be reached from it")):
            if run and run[key] >= min(100, max(30, run["len"] / 2)):
                bad.append(f"{w}: {text} ({run[key]} of {run['len']} m)")
        if lift:
            bad.append(f"{w}: no run " + ("can be reached from its top" if lift["top"] else "leads to its foot"))
    return bad


def still_skied(R, lift, run):
    """Is there a made-up ski join straight from this lift to this run?"""
    edges = R["graph"]["edges"]
    def touches(kind, items, name):
        return {n for e in edges if e["k"] == kind and items[e["r"]].get("name") == name for n in (e["a"], e["b"])}
    a, b = touches("l", R["lifts"], lift), touches("p", R["trails"], run)
    return any(e["k"] == "x" and e["a"] in a and e["b"] in b for e in edges)


def after(rid, q):
    """Problems on the rebuilt map in public/data."""
    R, off = load("public", "data", rid, "resort.json"), load("tools", "official", f"{rid}.json") or {}
    if not R:
        return ["map not in public/data"], []
    colour, bad = off.get("scheme") == "colour", []
    runs = {str(T.get("osm")): T for T in R["trails"]}
    want = {**q["easier"], **q["pins"]}
    for s in q["splits"]:
        w, second = str(s["way"]), str(SECOND + s["way"])
        want.update({w: s["upper"], second: s["lower"]})
        if w in runs and second in runs and runs[w]["top"] + runs[w]["bot"] <= runs[second]["top"] + runs[second]["bot"]:
            bad.append(f"{w}: OpenStreetMap draws it uphill, so its first part is the lower one: swap the two ratings (and "
                       "names, and the \"changes\" entries), then rebuild")
    for way, v in want.items():
        if way not in runs:
            bad.append(f"{way}: not on the rebuilt map")
        elif shown(runs[way], colour) != v:
            bad.append(f"{way}: shows {shown(runs[way], colour)}, planned {v}")
    for way, name in q["names"].items():
        if way not in runs or runs[way].get("name") != name:
            bad.append(f"{way}: not called {name}")
    for way, keep in q.get("drops", {}).items():
        bad += [f"{way}: still on the rebuilt map"] if way in runs else []
        bad += [f"{w}: should have stayed, not on the rebuilt map" for w in keep if w not in runs]
    for way, at in q.get("ends", []):
        m = past_junction(R, runs[way], at) if way in runs else None
        if m is None or m >= 10:
            bad.append(f"{way}: " + ("no longer reaches its last junction, or gone" if m is None else f"still goes on {m:.0f} m past its last junction"))
    for way in q.get("gaps", []):
        m = short_of(R, runs[way]) if way in runs else None
        if m is None or m > REACHES:
            bad.append(f"{way}: " + ("not on the rebuilt map" if m is None else f"still stops {m:.0f} m short of the next run"))
    for way, on in q.get("shared", []):
        m = easier_on(R, way, on, colour)
        if m >= SHARED:
            bad.append(f"{way}: still easier than {on} for {m:.0f} m where they share the ground")
        if not any(w in runs for w in (on, str(SECOND + int(on)))):
            bad.append(f"{on}: not on the rebuilt map")
    out = [plain(j[0]) for j in q.get("joins", []) if j[0].endswith(" (bottom)")] + q.get("way_out", [])
    if out:
        import check_connections
        dead = check_connections.check(rid, os.path.join(ROOT, "public", "data"))[0]["dead_end"]
        names = {T.get("name") for T in R["trails"]}
        bad += [f"{n}: not on the rebuilt map" if n not in names else f"{n}: still leads nowhere"
                for n in out if n not in names or n in dead]
    for a, b, *how in q.get("joins", []):
        lift = a.removesuffix(" (top)").removesuffix(" (base)")
        if how == ["hike"] and still_skied(R, lift, plain(b)):
            bad.append(f"{a} -> {b}: still a ski join, should be a walk")
    for a, b in q.get("no_join", []):
        if joined(R, a, b):
            bad.append(f"the made-up join {a} -> {b} is back")
    for a, b in q.get("no_walk", []):
        if joined(R, a, b, "w", 8):
            bad.append(f"the made-up walk {a} -> {b} is back")
    if q.get("reach"):
        there = {str(x.get("osm")) for x in R["trails"] + R["lifts"]}
        bad += [f"{w}: not on the rebuilt map" for w in q["reach"] if w not in there] + out_of_reach(rid, q["reach"])
    return bad, []


def main(args):
    built, ids = "--built" in args, [a for a in args if not a.startswith("--")]
    queue = load("tools", "bulk", "rebuild-queue.json")
    unknown = [i for i in ids if i not in queue]
    if unknown or built and not ids:
        sys.exit(f"not in rebuild-queue.json: {', '.join(unknown)}" if unknown else __doc__)
    failed = 0
    for rid in ids or queue:
        bad, note = (after if built else before)(rid, queue[rid])
        failed += bool(bad)
        print(f"{'WRONG' if bad else 'ok   '} {rid}" + "".join(f"\n      {x}" for x in bad + note))
    print(f"{len(ids or queue) - failed} of {len(ids or queue)} right" + ("" if built else "; the maps are not rebuilt yet"))
    return failed


if __name__ == "__main__":
    sys.exit(1 if main(sys.argv[1:]) else 0)
