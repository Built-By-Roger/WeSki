"""The joins build_data.py makes between runs and lifts that do not touch on the map (#657).

A join is a straight line over ground nobody marked or checked. Its two ends can be level with a ridge between them, or
a cliff, so it is judged along its whole line. The limits are those of src/routing.js (tools/test_joins.py compares them):
the build leaves out what no skier would be sent over, and the directions judge the rest for each skier's level.
"""
import math
import re

STEEP = (14, 22, 35, 45)   # steepest degrees that go with a green, blue, black and double black run
FREE = 25.0                # metres: shorter is the width of a run, not judged
NEAR = 150.0               # metres: as far as a lift end is joined to a run
WALK_UP = 60.0             # metres climbed on the way: more is not used, less is told as a walk
WALK_GRADE = 0.35          # and this steep on average, except that
WALK_STEEP_UP = 20.0       # metres may be steeper: up to a station beside a run or lift
GRADE = 0.15               # steeper than this a run or join is not climbed back (UP_BANDS[2], normal tolerance)
STEP = 2.0                 # unless the whole climb is a step this high


def ground(elev, a, b):
    """(metres climbed on the way from a to b, steepest degrees over about 24 m of it)"""
    d = math.dist(a, b)
    n = max(1, math.ceil(d / 8))
    z = [elev(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    span = min(3, n)
    up = sum(max(0.0, q - p) for p, q in zip(z, z[1:]))
    steep = max(abs(q - p) for p, q in zip(z, z[span:])) / max(span * d / n, 1.0)
    return up, math.degrees(math.atan(steep))


def few(d):
    """Metres of climb that still count as skiing across."""
    return max(3.0, 0.05 * min(d, 110.0))


def both_ways(elev, a, b, ok=0, bi=False):
    """(metres climbed on foot from a to b, and back from b to a) for an expert: 0 where the join is skied, None where
    directions send nobody that way. ok: the mark of a confirmed link (see confirmed); bi: the join goes both ways."""
    d = math.dist(a, b)
    up, down, deg = 0.0, 0.0, 0.0
    if d >= FREE:
        (up, deg), (down, _) = ground(elev, a, b), ground(elev, b, a)
        if ok < 2 and math.degrees(math.atan(abs(elev(*a) - elev(*b)) / d)) > STEEP[2]:
            return None, None
        if not ok and d > NEAR and deg > STEEP[3]:
            return None, None

    def across(climb):
        if climb <= few(d):
            return 0.0
        return climb if climb <= min(WALK_UP, max(WALK_STEEP_UP, WALK_GRADE * d)) else None

    if bi:
        back = across(down)
    else:
        back = max(elev(*a) - elev(*b), down, 0.0)
        if back >= GRADE * d and back > STEP:
            back = None
    return 0.0 if ok else across(up), back


def usable(elev, a, b, ok=0):
    """Could anyone be sent over this join, on skis or as a walk?"""
    return both_ways(elev, a, b, ok)[0] is not None


def skiable(elev, a, b, level):
    """Is this join skiing all the way, no steeper than a run of this level (0 green to 3 double black)?"""
    d = math.dist(a, b)
    if d < FREE:
        return True
    up, deg = ground(elev, a, b)
    return up <= few(d) and deg <= STEEP[level]


class Nearest:
    """The nearest point to join a run's end to, within reach: one skied all the way and no steeper than the run (level),
    or, where none lies within 100 m more, one that climbs on the way (directions tell it as a walk)."""

    def __init__(self, elev, level, reach):
        self.elev, self.level = elev, level
        self.clean = self.other = (reach + 1, None)

    def offer(self, a, b, what):
        d = math.dist(a, b)
        if d < self.clean[0] and skiable(self.elev, a, b, self.level):
            self.clean = (d, what)
        elif d < self.other[0] and usable(self.elev, a, b):
            self.other = (d, what)

    def best(self):
        """(metres, what), what None when there is nothing"""
        return self.clean if self.clean[1] is not None and self.clean[0] <= self.other[0] + 100 else self.other


def sort_joins(links, pts, elev):
    """The automatic links (a, b, kind, both ways) worth keeping: (links, number made walks, number left out).
    A one-way ski join whose far end is higher becomes a walk (up to 20 m) or is left out; one with a high ridge or a
    cliff on the way is left out too."""
    kept, walked, dropped = [], 0, 0
    for a, b, k, bi in links:
        if k == "x" and not bi:
            pa, pb = pts[a], pts[b]
            d = max(math.dist(pa, pb), 1.0)
            rise = elev(*pb) - elev(*pa)
            if rise > max(3.0, 0.05 * d):
                if rise <= 20 and rise / d <= WALK_GRADE and usable(elev, pa, pb):
                    kept.append((a, b, "w", True))
                    walked += 1
                else:
                    dropped += 1
                continue
            if not usable(elev, pa, pb):
                dropped += 1
                continue
        kept.append((a, b, k, bi))
    return kept, walked, dropped


def need_source(config_key, key, reason):
    if not isinstance(reason, str) or not re.match(r"\d{4}-\d\d-\d\d: \S.{15,}", reason):
        raise SystemExit(f'{config_key}: {key!r} needs "YYYY-MM-DD: which map or source of the resort shows it"')


def tunnels(cfg):
    """Config "tunnels": the walks that a resort's own source shows as a tunnel, {(from, to) of a config link, or the way id
    of a footpath: entry name}. Directions judge no slope there: the terrain only knows the hill above."""
    ours, found = {(a, b) for a, b, *_ in cfg.get("links", [])}, {}
    for key, reason in cfg.get("tunnels", {}).items():
        need_source("tunnels", key, reason)
        walk = key[1:] if re.fullmatch(r"#\d+", key) else tuple(key.split(" -> "))
        if isinstance(walk, tuple) and walk not in ours:
            raise SystemExit(f"tunnels: {key!r} is neither a link in links nor a footpath (\"#<way id>\")")
        found[walk] = key
    return found


def confirmed(cfg):
    """Config "links_confirmed": the links of our own that a resort's map or list shows as a real way, {(from, to): mark}.
    An entry is a text with the date and the source, or {"reason": text, "over_35": true} for ground over 35 degrees on
    average. Mark 1: directions never close it for its steepness or for a climb the terrain reads. 2: nor over 35."""
    ours, marks = {(a, b) for a, b, *how in cfg.get("links", []) if how != ["hike"]}, {}
    for key, entry in cfg.get("links_confirmed", {}).items():
        need_source("links_confirmed", key, entry.get("reason") if isinstance(entry, dict) else entry)
        link = tuple(key.split(" -> "))
        if link not in ours:
            raise SystemExit(f"links_confirmed: no ski link {key!r} in links")
        marks[link] = 2 if isinstance(entry, dict) and entry.get("over_35") is True else 1
    return marks



def unplaced(asked, links, edges):
    """The confirmed links that no ski join of the finished network carries the mark of, which would say nothing while
    directions go on closing the way. asked: (index in links of its first, mark or None, name) for each config link."""
    placed = {(e["a"], e["b"]) for e in edges if e["k"] == "x" and e.get("ok")}
    return [name for (i, mark, name), (j, *_) in zip(asked, asked[1:] + [(len(links),)])
            if mark and not any((a, b) in placed for a, b, _, _ in links[i:j])]


def drop_joins(edges, names, no_join, own):
    """Config "no_join": take the build's own joins between the named places out of edges. names: {node: the names a config
    may call it by}; own: (a, b) of the joins the config's links asked for, which stay. Returns the entries that matched."""
    hit = set()

    def named(e):
        if e["r"] != -1 or e["k"] not in ("x", "w") or (e["a"], e["b"]) in own:
            return False
        A, B = names.get(e["a"], ()), names.get(e["b"], ())
        found = {i for i, (f, t) in enumerate(no_join) if (f in A and t in B) or (e.get("bi") and f in B and t in A)}
        hit.update(found)
        return bool(found)

    edges[:] = [e for e in edges if not named(e)]
    return hit
