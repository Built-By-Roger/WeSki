"""tools/barriers.py: no made-up walk through a river, a lake, over a railway or a cliff (Wildkogel and Obertauern, 2026-12)."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import barriers
    from test_lift_unloading import Invented, build_data
except ImportError:
    barriers = build_data = Invented = None

SQUARE = [(40, 0), (60, 0), (60, 100), (40, 100), (40, 0)]


def ways(*items):
    """[(tags, [(x, y), ...])] as build_data.py holds them: (ways, nodes)."""
    nodes, out = {}, []
    for i, (tags, pts) in enumerate(items):
        ids = [f"{i}_{p[0]}_{p[1]}" for p in pts]
        nodes.update(zip(ids, pts))
        out.append((str(i), ids, tags))
    return out, nodes


@unittest.skipUnless(barriers, "shapely is needed")
class Between(unittest.TestCase):
    def between(self, tags, pts, a=(0, 50), b=(100, 50)):
        return barriers.Barriers(*ways((tags, pts))).between(a, b)

    def test_what_stops_a_walk(self):
        up = [(50, 0), (50, 100)]
        for tags, pts, want in (({"natural": "water"}, SQUARE, "water"), ({"landuse": "reservoir"}, SQUARE, "water"),
                                ({"waterway": "riverbank"}, SQUARE, "water"), ({"waterway": "river"}, up, "river"),
                                ({"waterway": "canal"}, up, "river"), ({"railway": "rail"}, up, "railway"),
                                ({"natural": "cliff"}, up, "cliff")):
            self.assertEqual(self.between(tags, pts), want, tags)

    def test_what_does_not(self):
        up = [(50, 0), (50, 100)]
        for tags, pts in (({"waterway": "stream"}, up), ({"waterway": "river", "tunnel": "culvert"}, up), ({"railway": "rail", "tunnel": "yes"}, up),
                          ({"railway": "rail", "bridge": "yes"}, up), ({"railway": "abandoned"}, up), ({"railway": "funicular"}, up),
                          ({"natural": "water", "intermittent": "yes"}, SQUARE), ({"natural": "wood"}, SQUARE), ({}, up)):
            self.assertIsNone(self.between(tags, pts), tags)

    def test_a_walk_beside_it(self):
        self.assertIsNone(self.between({"natural": "water"}, SQUARE, (0, 120), (100, 120)))

    def test_a_station_on_the_track_or_the_shore(self):
        self.assertIsNone(self.between({"railway": "rail"}, [(50, 0), (50, 100)], (49, 50), (100, 50)))
        self.assertIsNone(self.between({"natural": "water"}, SQUARE, (59, 50), (100, 50)))

    def test_a_lake_drawn_in_pieces(self):
        """A large lake is a relation: its shore comes as separate ways without a tag."""
        w, n = ways(({}, SQUARE[:3]), ({}, SQUARE[2:]))
        lake = [({"type": "multipolygon", "natural": "water"}, ["0", "1"])]
        self.assertEqual(barriers.Barriers(w, n, lake).between((0, 50), (100, 50)), "water")
        self.assertEqual(barriers.Barriers(w[:1], n, lake).between((50, -20), (50, 50)), "water", "half of it is not in the extract")

    def test_land_cover_only_when_the_extract_has_no_water(self):
        wet = lambda a, b: True
        w, n = ways(({"waterway": "stream"}, [(0, 0), (1, 1)]))
        self.assertIsNone(barriers.Barriers(w, n, other=lambda: wet).between((0, 50), (100, 50)))
        self.assertEqual(barriers.Barriers([], {}, other=lambda: wet).between((0, 50), (100, 50)), "water")
        self.assertIsNone(barriers.Barriers([], {}, other=lambda: None).between((0, 50), (100, 50)))


@unittest.skipUnless(barriers, "shapely is needed")
class OnlyWay(unittest.TestCase):
    LIFT = [{"a": 0, "b": 1, "k": "l", "bi": False}, {"a": 2, "b": 3, "k": "l", "bi": False}]

    def test_a_link_that_is_the_only_way_between_lifts_comes_back(self):
        only, spare = {"a": 1, "b": 2, "k": "w", "bi": True, "len": 90}, {"a": 1, "b": 2, "k": "w", "bi": True, "len": 190}
        self.assertEqual(barriers.only_way(self.LIFT, [spare, only]), [only])
        self.assertEqual(barriers.only_way(self.LIFT + [spare], [only]), [])


@unittest.skipUnless(barriers, "shapely is needed")
class ByThePath(unittest.TestCase):
    """A lake between 40 and 60; the mapped path goes round it."""
    def setUp(self):
        self.pts = [(0, 50), (100, 50), (10, 40), (90, 40)]
        self.link = {"a": 0, "b": 1, "k": "x", "r": -1, "bi": False, "len": 100, "pts": [0, 50, 100, 50]}
        self.path = {"a": 2, "b": 3, "k": "w", "r": -1, "bi": True, "len": 130, "pts": [10, 40, 10, -5, 90, -5, 90, 40]}
        self.dry = barriers.Barriers(*ways(({"natural": "water"}, SQUARE))).between

    def by_path(self, path):
        edges = [path]
        return barriers.by_a_path(self.link, edges, [path], self.pts, lambda p: self.pts.append(p) or len(self.pts) - 1, self.dry), edges

    def test_the_link_follows_the_path_round_the_lake(self):
        length, edges = self.by_path(self.path)
        self.assertAlmostEqual(length, 170 + 2 * 14.14, delta=0.1)
        ours = [e for e in edges if len(e["pts"]) == 4 and {e["a"], e["b"]} & {0, 1}]
        self.assertEqual(([(e["k"], e["bi"]) for e in ours], ours[0]["a"], ours[-1]["b"]), ([("w", False)] * 2, 0, 1))
        self.assertFalse([e for e in ours if self.dry(e["pts"][:2], e["pts"][2:])])
        out, seen = {}, {0}
        for e in edges:
            out.setdefault(e["a"], []).append(e["b"])
            if e["bi"]:
                out.setdefault(e["b"], []).append(e["a"])
        for _ in range(9):
            seen |= {n for a in seen for n in out.get(a, ())}
        self.assertIn(1, seen, "the way leads all the way through")

    def test_a_path_more_than_twice_as_long_is_no_replacement(self):
        far = dict(self.path, pts=[10, 40, 10, -100, 90, -100, 90, 40])
        self.assertEqual(self.by_path(far), (None, [far]))

    def test_a_path_that_stops_at_the_water_is_none(self):
        stop = dict(self.path, pts=[10, 40, 10, 20, 30, 20])
        self.assertEqual(self.by_path(stop), (None, [stop]))


@unittest.skipUnless(build_data, "numpy, rasterio, shapely and pyproj are needed")
class Built(Invented or unittest.TestCase):
    """The invented hill with a hotel behind a river, and two lifts at a lake."""
    LIFTS = {1: ("Long Chair", "chair_lift", [(0, 0), (1500, 0)]), 2: ("Short Tow", "drag_lift", [(0, 200), (500, 200)])}
    RUNS = {11: ("Front Side", [(1500, 10), (1400, -700), (300, -700), (20, -20)]), 12: ("Tow Run", [(500, 205), (400, 300), (0, 205)]),
            13: ("Way Down", [(1500, 10), (900, 500), (400, 300)])}
    EXTRA = [({"waterway": "river"}, [(-60, -900), (-60, 600)]), ({"highway": "path"}, [(-190, 150), (-190, 300)]),
             ({"highway": "path"}, [(-240, 150), (-240, 300), (-240, 700), (100, 700), (400, 300)]),
             ({"natural": "water"}, [(-30, 60), (60, 60), (60, 140), (-30, 140), (-30, 60)]),
             ({"natural": "water"}, [(700, 80), (800, 80), (800, 130), (700, 130), (700, 80)]),
             ({"tourism": "hotel", "building": "hotel", "name": "River Inn"}, [(-90, 200), (-80, 200), (-80, 210), (-90, 210), (-90, 200)]),
             ({"tourism": "hotel", "building": "hotel", "name": "Island Inn"}, [(-90, -20), (-80, -20), (-80, -10), (-90, -10), (-90, -20)])]

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        text, k, add = open(f"{cls.tmp.name}/map.osm").read(), 10_000, []
        for wid, (tags, pts) in enumerate(cls.EXTRA, 500):
            refs = []
            for x, y in pts:
                if refs and (x, y) == pts[0]:       # closed, as the source writes it: the first point again
                    refs.append(refs[0])
                    continue
                k += 1
                lon, lat = cls.at(x, y)
                add.append(f'<node id="{k}" lon="{lon}" lat="{lat}"/>')
                refs.append(f'<nd ref="{k}"/>')
            add.append(f'<way id="{wid}">{"".join(refs)}{"".join(f"""<tag k="{a}" v="{b}"/>""" for a, b in tags.items())}</way>')
        with open(f"{cls.tmp.name}/map.osm", "w") as f:
            f.write(text.replace("</osm>", "".join(add) + "</osm>"))

    def test_no_walk_through_the_river_or_the_lake(self):
        R, said = self.build()
        with mock.patch.object(barriers.Barriers, "between", lambda *a: None):
            B, _ = self.build()
        at = lambda R, name: next(p for p in R["pois"] if p["name"] == name)
        x = lambda R, n: R["graph"]["nodes"][n][0] - R["lifts"][0]["pts"][0]
        links = lambda R, n: [e for e in R["graph"]["edges"] if n in (e["a"], e["b"])]
        far = lambda R, n: [round(x(R, e["b"] if e["a"] == n else e["a"])) for e in links(R, n)]
        self.assertEqual(far(B, at(B, "River Inn")["n"]), [0])
        self.assertEqual(far(R, at(R, "River Inn")["n"]), [-240],
                         "tied to the path on its own bank that leads to the lifts, not to the nearer one that leads nowhere")
        # nothing on its own bank: it stays on the map with a point nothing leads to. Without a point (n = -1) the app would
        # start from its position and walk straight through the river again
        self.assertEqual(far(B, at(B, "Island Inn")["n"]), [20])
        self.assertEqual((at(R, "Island Inn")["n"] >= 0, far(R, at(R, "Island Inn")["n"])), (True, []))
        base = lambda R: {e["a"] for e in R["graph"]["edges"] if e["k"] == "l"}
        tied = lambda R: [e for e in R["graph"]["edges"] if e["k"] == "w" and {e["a"], e["b"]} == base(R)]
        self.assertEqual((len(tied(B)), len(tied(R))), (1, 1), "the only way from the tow to the chair stays")
        self.assertIn("LOOK: the only way between two lifts leads through a water: 200 m", said)
        tow = next(p["name"] for p in R["pois"] if p["kind"] == "lift" and "Tow" in p["name"])
        R, said = self.build(links=[[tow, "trail:Front Side"]])        # another way, written by hand: kept, and said
        self.assertEqual(len(tied(R)), 0)
        self.assertIn("LOOK: a link of the config leads through a water", said)
        self.assertIn("joins left out: they lead through", said)

    def test_a_hike_goes_round_the_lake_when_the_config_says_how(self):
        tow = next(p["name"] for p in self.build()[0]["pois"] if p["kind"] == "lift" and "Tow" in p["name"])
        walk = [tow, "trail:Front Side", "hike"]
        _, said = self.build(links=[walk])
        self.assertIn("LOOK: a link of the config leads through a water", said)
        R, said = self.build(links=[[*walk, [self.at(690, 200), self.at(850, 200)]]])
        self.assertNotIn("LOOK: a link of the config", said)
        self.assertTrue([e for e in R["graph"]["edges"] if e["k"] == "w" and e["len"] > 1500 and len(e["pts"]) == 8])

    def test_a_hike_is_marked_for_the_directions_and_its_gate_too(self):
        tow = next(p["name"] for p in self.build()[0]["pois"] if p["kind"] == "lift" and "Tow" in p["name"])
        marks = lambda how: [(e.get("hike"), e.get("gate")) for e in self.build(links=[[tow, "trail:Front Side", how]])[0]["graph"]["edges"]
                             if e.get("hike") or e.get("gate")]
        self.assertEqual(marks("hike"), [(1, None)])
        self.assertEqual(marks("hike gate"), [(1, 1)])
        self.assertFalse([e for e in self.build()[0]["graph"]["edges"] if "hike" in e])

    def test_a_walk_the_config_draws_replaces_the_one_through_the_lake(self):
        """`walks`: over a bridge the source does not have. Its ends are tied by place: two lifts can carry one name."""
        text = open(f"{self.tmp.name}/map.osm").read()
        self.addCleanup(lambda: open(f"{self.tmp.name}/map.osm", "w").write(text))
        with open(f"{self.tmp.name}/map.osm", "w") as f:
            f.write(text.replace("Short Tow", "Long Chair"))
        R, said = self.build(walks=[[self.at(4, 197), self.at(100, 150), self.at(100, 40), self.at(3, 2)]])
        base = {e["a"] for e in R["graph"]["edges"] if e["k"] == "l"}
        tied = [e for e in R["graph"]["edges"] if e["k"] == "w" and {e["a"], e["b"]} == base]
        self.assertEqual([(len(e["pts"]), e["bi"], round(e["len"], -1)) for e in tied], [(8, True, 330)])
        self.assertNotIn("LOOK", said)
        run = self.build(walks=[[self.at(700, -710), self.at(700, -900), self.at(0, 0)]])[0]        # from the middle of a run
        self.assertTrue([e for e in run["graph"]["edges"] if e["k"] == "w" and len(e["pts"]) == 6 and e["len"] > 1000])
        with self.assertRaisesRegex(AssertionError, "walks: nothing within 25 m"):
            self.build(walks=[[self.at(-1500, 900), self.at(0, 0)]])


if __name__ == "__main__":
    unittest.main()
