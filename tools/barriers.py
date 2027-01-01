"""What a straight walk must not cross: open water, a river, a railway, a cliff.

tools/build_data.py joins places, lift stations and loose run ends with straight lines. Until 2026-12 nothing looked at what
lies between, and the app led people through the Salzach at Wildkogel and across a lake at Obertauern (tools/bulk/ponds-austria.md).
The extract has all of it: natural=water, waterway=river, railway, natural=cliff. Streams are left alone (people step over them and
the source draws thousands). An extract without any water at all falls back on the 10 m land cover (tools/water.py).
"""
import heapq
import math

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

EDGE = 3.0      # metres: a station on the track, a hotel on the shore
RAILS = ("rail", "narrow_gauge", "light_rail", "tram", "subway")       # a funicular is a lift with stations on its track
OVERHEAD = ("tunnel", "bridge", "covered")


def _is_water(t):
    return (t.get("natural") == "water" or t.get("waterway") == "riverbank" or t.get("landuse") in ("reservoir", "basin")) \
        and t.get("intermittent") != "yes" and t.get("covered") != "yes" and t.get("location") != "underground"


def _line(t):
    if any(t.get(k, "no") != "no" for k in OVERHEAD):
        return None
    return "river" if t.get("waterway") in ("river", "canal") and t.get("intermittent") != "yes" else \
        "railway" if t.get("railway") in RAILS else "cliff" if t.get("natural") == "cliff" else None


class Barriers:
    def __init__(self, ways, nodes, relations=(), other=None):
        """ways [(id, node ids, tags)], nodes {id: (x, y)}, relations [(tags, ids of the member ways)]. other(): called when the
        extract knows no water at all; gives a function (a, b) -> wet, or None when there is no other source."""
        by_id, self.what, shapes, seen = {w: nd for w, nd, _ in ways}, [], [], False

        def add(what, shape):
            if not shape.is_empty:
                self.what.append(what)
                shapes.append(shape)

        for _, nd, t in ways:
            pts = [nodes[i] for i in nd]
            seen = seen or "waterway" in t or t.get("natural") == "water"
            if _is_water(t) and len(pts) > 3 and nd[0] == nd[-1]:
                p = Polygon(pts)
                add("water", p if p.is_valid else p.buffer(0))
            elif _line(t):
                add(_line(t), LineString(pts))
        for t, members in relations:
            if not _is_water(t):
                continue
            seen = True
            lines = [LineString([nodes[i] for i in by_id[m]]) for m in members if m in by_id]
            if lines:
                net = unary_union(lines)
                rings = list(polygonize(net))
                for p in rings:
                    add("water", p)
                shore = net.difference(unary_union([p.exterior for p in rings]).buffer(0.1)) if rings else net
                add("shore", shore)       # part of the lake is not in the extract: its shore still stops a walk
        self.other = None if seen or other is None else other()
        self.shapes, self.tree = shapes, STRtree(shapes) if shapes else None

    def between(self, a, b):
        """What a straight walk from a to b would cross ("water", "river", "railway", "cliff"), or None."""
        line, ends = LineString([a[:2], b[:2]]), (Point(a[:2]), Point(b[:2]))
        for i in self.tree.query(line) if self.tree else ():
            x = self.shapes[i].intersection(line)
            if x.is_empty:
                continue
            if self.what[i] == "water":
                if x.length > EDGE:
                    return "water"
            elif any(min(g.distance(p) for p in ends) > EDGE for g in getattr(x, "geoms", [x])):
                return "water" if self.what[i] == "shore" else self.what[i]
        return "water" if self.other and self.other(a, b) else None


def only_way(edges, left_out):
    """Of the links left out, those without which some lift is no longer reached from another: the shortest ones that mend it."""
    lifts = [e for e in edges if e["k"] == "l"]
    starts, wanted = {n for e in lifts for n in (e["a"], e["b"])}, {n for e in lifts for n in (e["a"], e["b"])}

    def reach(es):
        out = {}
        for e in es:
            out.setdefault(e["a"], []).append(e["b"])
            if e["bi"]:
                out.setdefault(e["b"], []).append(e["a"])
        got = {}
        for s in starts:
            seen, todo = {s}, [s]
            while todo:
                for n in out.get(todo.pop(), ()):
                    if n not in seen:
                        seen.add(n)
                        todo.append(n)
            got[s] = seen & wanted
        return got

    count = lambda es: sum(map(len, reach(es).values()))
    if not left_out or count(edges) == count(edges + left_out):
        return []
    keep = sorted(left_out, key=lambda e: e["len"])
    for e in sorted(left_out, key=lambda e: -e["len"]):      # take the longest out first, as long as nothing is lost
        rest = [k for k in keep if k is not e]
        if count(edges + rest) == count(edges + left_out):
            keep = rest
    return keep


def by_a_path(link, edges, paths, pts, new_node, between, most=2.0):
    """A link that would lead through water, led along mapped paths instead (over their bridge, round the lake), when that is at
    most `most` times as long. paths: those of the edges that are mapped walks; both lists are changed in place, and paths are
    cut where the way joins them. Its first and last piece are walks, like the path. Returns the length of the new way, or None with nothing changed."""
    pairs = lambda e: list(zip(e["pts"][::2], e["pts"][1::2]))
    a, b = pts[link["a"]][:2], pts[link["b"]][:2]
    limit = most * math.dist(a, b)
    near, on = [], {}
    for e in paths:
        line = LineString(pairs(e))
        if line.length > 0.5 and line.distance(Point(a)) <= limit:
            near.append((e, line))
            on.setdefault(e["a"], []).append((e["b"], line.length))
            on.setdefault(e["b"], []).append((e["a"], line.length))

    def joins(node, p):
        """[(walk to the path, edge or None, distance along it, point)], nearest first"""
        out = [(0.0, None, 0.0, p)] if node in on else []
        for e, line in near:
            at = line.project(Point(p))
            q = line.interpolate(at).coords[0]
            if math.dist(p, q) < limit and (math.dist(p, q) < 1 or not between(p, q)):
                out.append((math.dist(p, q), e, at, q))
        return sorted(out, key=lambda j: j[0])[:8]

    best, length = None, {id(e): line.length for e, line in near}
    ends = joins(link["b"], b)
    for start in joins(link["a"], a):
        walk, e, at, _ = start
        todo = [(walk, link["a"])] if e is None else [(walk + at, e["a"]), (walk + length[id(e)] - at, e["b"])]
        heapq.heapify(todo)
        far = {}
        while todo:
            d, n = heapq.heappop(todo)
            if n in far or d > limit:
                continue
            far[n] = d
            for m, l in on.get(n, ()):
                heapq.heappush(todo, (d + l, m))
        for end in ends:
            w2, f, at2, _ = end
            if f is None:
                d = far.get(link["b"], math.inf)
            else:
                d = min(far.get(f["a"], math.inf) + at2, far.get(f["b"], math.inf) + length[id(f)] - at2)
                if f is e:
                    d = min(d, walk + abs(at - at2))
            if d + w2 <= limit and (best is None or d + w2 < best[0]):
                best = (d + w2, start, end)
    if not best:
        return None

    def cut(e, at, q):
        P = pairs(e)
        whole = LineString(P).length
        if at < 1:
            return e["a"]
        if whole - at < 1:
            return e["b"]
        n, k, gone = new_node(q), 0, 0.0
        while k + 2 < len(P) and gone + math.dist(P[k], P[k + 1]) < at:
            gone += math.dist(P[k], P[k + 1])
            k += 1
        flat = lambda ps: [round(float(v), 1) for p in ps for v in p[:2]]
        rest = dict(e, a=n, pts=flat([q, *P[k + 1:]]), len=round(whole - at, 1))
        e.update(b=n, pts=flat([*P[:k + 1], q]), len=round(at, 1))
        edges.append(rest)
        paths.append(rest)
        return n

    total, (_, e, at, q), (_, f, at2, q2) = best
    if e is f and e is not None and at <= at2:      # the far cut first: what is left of the edge still holds the near one
        last, first = cut(f, at2, q2), cut(e, at, q)
    else:
        first = link["a"] if e is None else cut(e, at, q)
        last = link["b"] if f is None else cut(f, at2, q2)
    for m, n in ((link["a"], first), (last, link["b"])):
        if m != n:
            p, r = pts[m][:2], pts[n][:2]
            edges.append(dict(link, k="w", a=m, b=n, len=round(max(math.dist(p, r), 1), 1), pts=[round(float(v), 1) for v in (*p, *r)]))
    return total
