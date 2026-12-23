"""The joins build_data.py makes between runs and lifts that do not touch on the map (#657).

A join is a straight line over ground nobody marked or checked. Its two ends can be level with a ridge between them, or
a cliff, so it is judged along its whole line. The limits are those of src/routing.js (tools/test_joins.py compares them):
the build leaves out what no skier would be sent over, and the directions judge the rest for each skier's level.
"""
import math

STEEP = (14, 22, 35, 45)   # steepest degrees that go with a green, blue, black and double black run
FREE = 25.0                # metres: shorter is the width of a run, not judged
NEAR = 150.0               # metres: as far as a lift end is joined to a run
WALK_UP = 60.0             # metres climbed on the way: more is not used, less is told as a walk
WALK_GRADE = 0.35          # and this steep on average, except that
WALK_STEEP_UP = 20.0       # metres may be steeper: up to a station beside a run or lift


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


def usable(elev, a, b):
    """Could anyone be sent over this join, on skis or as a walk?"""
    d = math.dist(a, b)
    if d < FREE:
        return True
    up, deg = ground(elev, a, b)
    if (d > NEAR and deg > STEEP[3]) or math.degrees(math.atan(abs(elev(*a) - elev(*b)) / d)) > STEEP[2]:
        return False
    return up <= few(d) or up <= min(WALK_UP, max(WALK_STEEP_UP, WALK_GRADE * d))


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
                if rise <= 20 and rise / d <= WALK_GRADE:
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
