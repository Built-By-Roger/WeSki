"""What a straight walk must not cross: open water, a river, a railway, a cliff.

tools/build_data.py joins places, lift stations and loose run ends with straight lines. Until 2026-12 nothing looked at what
lies between, and the app led people through the Salzach at Wildkogel and across a lake at Obertauern (tools/bulk/ponds-austria.md).
The extract has all of it: natural=water, waterway=river, railway, natural=cliff. Streams are left alone (people step over them and
the source draws thousands). An extract without any water at all falls back on the 10 m land cover (tools/water.py).
"""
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
