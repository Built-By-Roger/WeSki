"""Corrections by hand to the graph build_data.py makes, kept in the resort config (docs/MAP_CONFIG.md, "Joins"):

  path_joins   a run whose end lies beside a footpath it is not joined to
  drop_joins   made-up ski joins that are not there on the mountain
  join_levels  made-up ski joins that are a real way, but harder than the terrain shows
  real_ends    runs that really end away from any lift, for the app to say so

All stop the build when they no longer fit the map, so that a rebuild never loses a correction without a word.
"""
import math
import os

from shapely.geometry import Point

NEAR = 15.0   # metres an end may lie from the place given: a line redrawn a little is still the same join
SAME = 5.0    # metres two joins of the same runs may lie apart and still be the same one
SHORT = 25.0  # metres of made-up join that are only the gap between two lines, not a way down of its own,
LEVEL = (50.0, 0.25)    # and up to so many metres where the ends differ by no more than this share (a blue run's slope)


def reach(edges, starts, back=False):
    """The places that can be got to from `starts`, or (back) from which one of them can be got to."""
    out = {}
    for e in edges:
        for a, b in ((e["a"], e["b"]), (e["b"], e["a"]))[:2 if e["bi"] else 1]:
            out.setdefault(b if back else a, []).append(a if back else b)
    seen, todo = set(starts), list(starts)
    while todo:
        for n in out.get(todo.pop(), ()):
            if n not in seen:
                seen.add(n)
                todo.append(n)
    return seen


def hike(ca, cb, from_top=False):
    """A walk (config `links`, "hike") from run A to the top of run B, as (piece of A, place on it, piece of B, its top).
    From the point of A nearest to that top, or from the top of A: along a ridge the runs start one after another, and the
    nearest point of A is partway down it. The lines are drawn from the top."""
    top = lambda w: w["line"].coords[0][:2]
    away = lambda a, b: Point(top(a)).distance(Point(top(b))) if from_top else a["line"].distance(Point(top(b)))
    wa, wb = min(((a, b) for b in cb for a in ca), key=lambda ab: away(*ab))
    return wa, top(wa) if from_top else top(wb), wb, top(wb)


def _named(key, x, what):
    for k in ("reason", "source"):
        if not str(x.get(k) or "").strip():
            raise SystemExit(f"{key} {what}: no {k}")


def _nearest(line, p):
    """The point of a line ([(x, y), ...]) nearest to p."""
    best = line[0]
    for a, b in zip(line, line[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / ((dx * dx + dy * dy) or 1)))
        q = (a[0] + t * dx, a[1] + t * dy)
        if math.dist(q, p) < math.dist(best, p):
            best = q
    return best


def path_joins(entries, runs, walks, place, height):
    """The short walks to add: [(index in runs, end of the run, index in walks, place on the footpath)].
    runs: [(OpenStreetMap number, line)], walks: [line], height(x, y) in metres."""
    out = []
    for x in entries:
        way, at = x["run"], place(*x["at"])
        _named("path_joins", x, way)
        ends = [(math.dist(p, at), i, tuple(p[:2])) for i, (osm, line) in enumerate(runs) if str(osm) == str(way) for p in (line[0], line[-1])]
        if not ends or min(ends)[0] > NEAR:
            raise SystemExit(f"path_joins: run {way} has no end at {x['at']}. Look at the new map and correct the entry")
        _, i, p = min(ends)
        near = [(math.dist(q, p), j, q) for j, line in enumerate(walks) for q in [_nearest([c[:2] for c in line], p)]]
        if not near or min(near)[0] > NEAR:
            raise SystemExit(f"path_joins: no footpath within {NEAR:.0f} m of the end of run {way} at {x['at']}")
        _, j, q = min(near)
        if abs(height(*p) - height(*q)) > 5:
            raise SystemExit(f"path_joins: the footpath by run {way} is more than 5 m higher or lower than the run's end")
        out.append((i, p, j, q))
    return out


def _find(key, entries, pts, edges, trails, lifts, place):
    """The ski joins the entries name by their two ends: [(edge, entry)]. place(lon, lat) gives metres on the map."""
    touch = {}      # place on the graph: the OpenStreetMap numbers of the runs and lifts there
    for e in edges:
        if e["k"] in ("p", "l"):
            osm = str((trails if e["k"] == "p" else lifts)[e["r"]].get("osm"))
            touch.setdefault(e["a"], set()).add(osm)
            touch.setdefault(e["b"], set()).add(osm)
    found = []
    for x in entries:
        _named(key, x, x.get("ends"))
        (w1, p1), (w2, p2) = x["ends"]

        def is_at(n, way, p):
            return str(way) in touch.get(n, ()) and math.dist(pts[n], place(*p)) <= NEAR
        hit = [e for e in edges if e["k"] == "x" and (is_at(e["a"], w1, p1) and is_at(e["b"], w2, p2)
                                                      or is_at(e["a"], w2, p2) and is_at(e["b"], w1, p1))]
        if not hit:
            raise SystemExit(f"{key}: no made-up ski join between {w1} at {p1} and {w2} at {p2}. Look at the new map: "
                             "if the join is no longer made, take the entry out; if it moved, correct the places")
        def off(e):     # metres its ends lie from the places given
            return min(math.dist(pts[e["a"]], place(*p)) + math.dist(pts[e["b"]], place(*q)) for p, q in ((p1, p2), (p2, p1)))
        best = min(map(off, hit))
        hit = [e for e in hit if off(e) <= best + SAME]     # the join meant, not a neighbour of the same runs
        print(f"{key}: {w1} to {w2}, " + ", ".join(f"{e['len']:.0f} m" for e in hit))
        found += [(e, x) for e in hit]
    return found


def _named_way(x, trails):
    """Does the entry name the way the app finds, with the runs it needs still on the map and shown?"""
    if not str(x.get("way") or "").strip():
        return False
    shown = {str(T.get("osm")) for T in trails if not T.get("hide")}
    lost = [n for n in x.get("needs") or ["(none given)"] if str(n) not in shown]
    if lost:
        raise SystemExit(f'drop_joins {x["ends"]}: "way" rests on runs that are not on the map ("needs"): {lost}. '
                         "Try the way in the app again (tools/check_lost_runs.mjs) and correct the entry")
    return True


def _no_way(x):
    """Does the entry say that one of its two runs stays on the map without a way to it?"""
    if "no_way" not in x:
        return False
    if str(x["no_way"]) not in [str(w) for w, _ in x["ends"]]:
        raise SystemExit(f'drop_joins {x["ends"]}: "no_way" is the number of the run left without a way, one of the two ends')
    return True


def _gap(e, height):
    if e["len"] <= SHORT:
        return True
    return bool(height) and e["len"] <= LEVEL[0] and abs(height(e["a"]) - height(e["b"])) <= LEVEL[1] * e["len"]


def drop_joins(entries, pts, edges, trails, lifts, place, height=None):
    """Take the listed ski joins out of `edges`. A way round must be left: over runs and lifts that are shown, short or level
    gaps, and joins that carry a level given by hand; or one the entry names. Unless it says "no_way": the resort's own map
    shows none, and the run stays without directions."""
    gone = _find("drop_joins", entries, pts, edges, trails, lifts, place)
    ids = {id(e) for e, _ in gone}
    for e, x in gone:
        if "d" in e:
            raise SystemExit(f"drop_joins {x['ends']}: the same join is in join_levels too. Keep one of the two")
    edges[:] = [e for e in edges if id(e) not in ids]
    shown = [e for e in edges if e["k"] not in ("p", "l") or not (trails if e["k"] == "p" else lifts)[e["r"]].get("hide")]
    real = [e for e in shown if e["k"] != "x" or "d" in e or _gap(e, height)]
    for e, x in gone:
        named = _no_way(x) or _named_way(x, trails)
        for a, b in ((e["a"], e["b"]), (e["b"], e["a"]))[:2 if e["bi"] else 1]:
            if named or b in reach(real, [a]):
                continue
            (w1, _), (w2, _) = x["ends"]
            if b in reach(shown, [a]):
                raise SystemExit(f"drop_joins: without the join between {w1} and {w2}, the way there goes over another made-up join. "
                                 "Look at that one too: take it out or give it a level (join_levels), or name the way (\"way\", \"needs\")")
            raise SystemExit(f"drop_joins: the join between {w1} and {w2} is the only way there. Draw or link the real way "
                             "first (extra_trails, links), or name the way the app finds (\"way\", \"needs\") after trying it")
    if entries:
        print(f"ski joins taken out by hand: {len(ids)} ({len(entries)} entries)")


def app_code():
    """The app's directions beside this script, to see whether they read the level of a join."""
    return open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "routing.js"), encoding="utf-8").read()


def join_levels(entries, pts, edges, trails, lifts, place, app=None):
    """Write the level given by hand ("d") on the listed ski joins, for the directions to count and warn with."""
    if entries and "join_levels" not in (app_code() if app is None else app):
        raise SystemExit("join_levels: the app here (src/routing.js) does not read the level of a join yet, so skiers would lose "
                         "the warning. Merge the change to the directions first (#657)")
    for x in entries:
        if type(x.get("level")) is not int or not 1 <= x["level"] <= 3:
            raise SystemExit(f"join_levels {x.get('ends')}: level must be 1, 2 or 3, not {x.get('level')!r}")
    for e, x in _find("join_levels", entries, pts, edges, trails, lifts, place):
        e["d"] = max(e.get("d", 0), x["level"])


def mark_real_ends(names, notes, edges, trails, height):
    """Mark ("end": 1) the runs listed as really ending away from any lift. height(node) gives metres."""
    ok = reach(edges, [e["a"] for e in edges if e["k"] == "l"] + [e["b"] for e in edges if e["k"] == "l" and e["bi"]], back=True)
    low = {}
    for e in edges:
        if e["k"] == "p" and (e["r"] not in low or height(e["b"]) < height(low[e["r"]])):
            low[e["r"]] = e["b"]
    for name in names:
        if not str(notes.get(name) or "").strip():
            raise SystemExit(f"real_ends {name!r}: say why in dead_end_notes, with the source")
        ends = [T for T in trails if name in (T["name"], f"#{T.get('osm')}") and low.get(T["id"], -1) not in ok and T["id"] in low]
        if not ends:
            raise SystemExit(f"real_ends {name!r}: no run of that name ends away from the lifts on this map")
        for T in ends:
            T["end"] = 1


def apply(cfg, pts, edges, trails, lifts, place, height, app=None):
    join_levels(cfg.get("join_levels", []), pts, edges, trails, lifts, place, app)      # first: a join with a level is a way round
    drop_joins(cfg.get("drop_joins", []), pts, edges, trails, lifts, place, height)
    mark_real_ends(cfg.get("real_ends", []), cfg.get("dead_end_notes", {}), edges, trails, height)
